import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { GROUND_MAP, ROAD_NE, ROAD_SW, TOWN_RADIUS, closestOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  switch (q.level) {
    case 'low':
      return { spacing: 4.2, coreHalf: 260, growth: 1.07, extent: 7000 };
    case 'medium':
      return { spacing: 3.2, coreHalf: 260, growth: 1.05, extent: 7000 };
    default:
      return { spacing: 2.5, coreHalf: 260, growth: 1.04, extent: 7000 };
  }
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex).
const SOIL = C(0xb79c78);
const SOIL_PALE = C(0xcdb894);
const DRY_GRASS = C(0xa89a68);
const SCRUB = C(0x8a8458);
const ROCK = C(0x9a8d7c);
const ROCK_DARK = C(0x75695c);
const MOUNTAIN = C(0x9d8f82);
const ROAD = C(0xc0a882);

/**
 * The ground: one adaptive grid from the town to the horizon. The fragment
 * shader paints streets, roads, paving and the abandoned fields, greens the
 * grassland with uLife (symbolic, see the information panels) and covers
 * the resting place with drifting sand as the years pass (uYears).
 */
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; detail: THREE.Texture; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const geometry = this.buildGeometry(this.grid);
    const shared = opts.shared;
    const extra = {
      uDetail: { value: opts.detail },
      uGroundMap: { value: opts.groundMap },
      uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uLife: shared.uLife, uYears: shared.uYears, uTime: shared.uTime, ...extra });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float aGreen;\nvarying vec2 vWorldXZ;\nvarying float vGreen;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvWorldXZ = position.xz;\nvGreen = aGreen;`);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          uniform float uLife;
          uniform float uYears;
          varying vec2 vWorldXZ;
          varying float vGreen;
          float th21(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec2 w = vWorldXZ;
            vec4 dA = texture2D(uDetail, w / 4.5);
            vec4 dB = texture2D(uDetail, w / 33.0);
            vec4 dC = texture2D(uDetail, w / 1.3);
            vec3 col = diffuseColor.rgb;
            col *= 0.8 + 0.3 * dA.r + 0.22 * (dB.g - 0.5);
            col *= 1.0 - 0.2 * dA.b;
            // Life returning: grassland turns green, patchily (symbolic).
            float greenable = vGreen * smoothstep(0.25, 0.75, dB.g * 0.6 + dA.r * 0.5);
            vec3 green = mix(vec3(0.16, 0.24, 0.07), vec3(0.28, 0.33, 0.1), dA.g) * (0.8 + 0.4 * dC.r);
            col = mix(col, green, clamp(uLife * greenable * 1.15, 0.0, 0.92));
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Streets and roads: compacted, paler earth with scattered grit.
              vec3 streetCol = vec3(0.50, 0.42, 0.31) * (0.84 + 0.26 * dA.r + 0.12 * dC.r);
              col = mix(col, streetCol, smoothstep(0.05, 0.75, gm.r) * 0.85);
              // Paving: irregular, worn flagstones, many broken and dusted with earth.
              vec2 fp = w / vec2(0.95, 0.66);
              float row = floor(fp.y);
              vec2 fs = vec2(fp.x + th21(vec2(row, 3.0)) * 3.0, fp.y);
              vec2 fi = floor(fs);
              vec2 ff = fract(fs);
              float joint = 1.0 - smoothstep(0.02, 0.08, min(min(ff.x, 1.0 - ff.x), min(ff.y, 1.0 - ff.y) * 1.4));
              float missing = step(0.72, th21(fi + 7.0));
              vec3 pave = vec3(0.42, 0.38, 0.32) * (0.84 + 0.26 * th21(fi)) * (0.85 + 0.25 * dA.r) * (1.0 - 0.3 * joint);
              pave = mix(pave, streetCol * 0.9, 0.2 + 0.3 * dB.g + missing * 0.6);
              col = mix(col, pave, smoothstep(0.1, 0.9, gm.b));
              // Abandoned fields: fallow earth with faint old furrows; green when life returns.
              float field = smoothstep(0.2, 0.5, gm.g);
              if (field > 0.0) {
                float furrow = smoothstep(0.62, 0.95, gm.g);
                vec3 fallow = vec3(0.38, 0.30, 0.20) * (0.8 + 0.3 * furrow) * (0.8 + 0.35 * dC.r);
                vec3 sprout = vec3(0.14, 0.22, 0.06) * (0.75 + 0.45 * furrow) * (0.8 + 0.35 * dC.r);
                col = mix(col, mix(fallow, sprout, clamp(uLife * 1.2, 0.0, 1.0)), field * 0.8);
              }
              // Drifting sand around the resting place as the years pass.
              float drift = gm.a * smoothstep(0.0, 1.0, uYears) * (0.65 + 0.45 * dB.g);
              vec3 sand = vec3(0.62, 0.52, 0.38) * (0.88 + 0.2 * dA.r);
              float ripple = 0.92 + 0.08 * sin(dot(w, vec2(2.1, 1.3)) + dB.g * 6.0);
              col = mix(col, sand * ripple, clamp(drift * 1.3, 0.0, 0.85));
            }
            diffuseColor.rgb = col;
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.name = 'Terrain';
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
  }

  private buildGeometry(g: HeightGrid): THREE.BufferGeometry {
    const nx = g.xs.length;
    const nz = g.zs.length;
    const pos = new Float32Array(nx * nz * 3);
    const nor = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
    const green = new Float32Array(nx * nz);
    const at = (i: number, j: number) => g.h[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    const c = new THREE.Color();
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = g.xs[i];
        const z = g.zs[j];
        const y = g.h[k];
        pos[k * 3] = x;
        pos[k * 3 + 1] = y;
        pos[k * 3 + 2] = z;
        const il = Math.max(0, i - 1);
        const ir = Math.min(nx - 1, i + 1);
        const jd = Math.max(0, j - 1);
        const ju = Math.min(nz - 1, j + 1);
        const dx = (at(ir, j) - at(il, j)) / (g.xs[ir] - g.xs[il]);
        const dz = (at(i, ju) - at(i, jd)) / (g.zs[ju] - g.zs[jd]);
        const l = Math.hypot(dx, 1, dz);
        nor[k * 3] = -dx / l;
        nor[k * 3 + 1] = 1 / l;
        nor[k * 3 + 2] = -dz / l;
        green[k] = this.groundColor(x, z, y, 1 / l, c);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
      }
    }
    const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let p = 0;
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const cc = a + nx;
        const d = cc + 1;
        // Triangles (a, c, b) and (b, c, d) — must match sampleGrid().
        idx[p++] = a;
        idx[p++] = cc;
        idx[p++] = b;
        idx[p++] = b;
        idx[p++] = cc;
        idx[p++] = d;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aGreen', new THREE.BufferAttribute(green, 1));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /** Macro ground colour (linear) from height, slope and noise. Returns how much grass can green here (0..1). */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): number {
    const r = Math.hypot(x, z);
    const n1 = fbm2(x / 140, z / 140, 3, 401);
    const n2 = fbm2(x / 37, z / 37, 2, 402);
    out.copy(SOIL).lerp(SOIL_PALE, clamp01((n1 - 0.45) * 2.2));
    // Dry grassland and scrub on the plain and the slopes.
    const grass = clamp01((n2 - 0.38) * 2.4) * smoothstep(TOWN_RADIUS - 10, TOWN_RADIUS + 40, r) * (1 - smoothstep(60, 160, y));
    out.lerp(DRY_GRASS, grass * 0.75);
    out.lerp(SCRUB, clamp01((n1 - 0.55) * 3) * 0.4 * (1 - smoothstep(1500, 3000, r)));
    // Rock on steep slopes and high ground.
    const steep = smoothstep(0.93, 0.75, ny);
    const rocky = clamp01(steep + smoothstep(60, 160, y) * 0.6);
    out.lerp(ROCK, rocky);
    out.lerp(ROCK_DARK, clamp01((n1 - 0.55) * 3) * steep);
    out.lerp(MOUNTAIN, smoothstep(2200, 4200, r));
    // Roads beyond the painted ground map.
    if (r > 380 && r < 2600) {
      const d = Math.min(closestOnPolyline(ROAD_SW.pts, x, z).d, closestOnPolyline(ROAD_NE.pts, x, z).d);
      out.lerp(ROAD, (1 - smoothstep(2, 6, d)) * 0.7);
    }
    // Inside the town only weeds among the stones can green.
    const inTown = 1 - smoothstep(TOWN_RADIUS - 6, TOWN_RADIUS + 6, r);
    return clamp01((0.35 + grass) * (1 - rocky) * (1 - smoothstep(1800, 3200, r))) * (1 - inTown * 0.65);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

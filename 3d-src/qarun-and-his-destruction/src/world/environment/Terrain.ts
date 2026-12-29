import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { CRACK_REACH, GLSL_RUIN, HOLLOW_GROW } from '../destruction';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { ESTATE, GROUND_MAP, PLAN, WALL_RADIUS, closestOnPolyline, WEST_ROAD } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  switch (q.level) {
    case 'low':
      return { spacing: 4.6, coreHalf: 320, growth: 1.07, extent: 7000 };
    case 'medium':
      return { spacing: 3.5, coreHalf: 320, growth: 1.05, extent: 7000 };
    default:
      return { spacing: 2.8, coreHalf: 320, growth: 1.04, extent: 7000 };
  }
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex).
const SAND = C(0xc7ad84);
const SAND_PALE = C(0xd8c4a0);
const SCRUB = C(0x8f8758);
const SOIL = C(0xa88a66);
const ROCK = C(0x8e7a66);
const ROCK_DARK = C(0x6e5e50);
const MOUNTAIN = C(0x9b8676);
const ROAD = C(0xb59a78);

/**
 * The ground: one adaptive grid from the town to the horizon. The vertex
 * shader applies the sunken ground where the dwelling stood (from the shared
 * ruin map) and the trembling; the fragment shader paints streets, paving,
 * the dwelling's floors and garden, fields, detail, the spreading fissures and
 * the bare, broken earth of the hollow.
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
      // Dwelling: centre x, z, inner half-width, inner half-depth.
      uEstate: { value: new THREE.Vector4(ESTATE.x, ESTATE.z, ESTATE.hw - 0.2, ESTATE.hd - 0.2) },
      uCrack: shared.uCrack,
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uRuinMap: shared.uRuinMap,
        uRuinBounds: shared.uRuinBounds,
        uRuin: shared.uRuin,
        uTime: shared.uTime,
        uShake: shared.uShake,
        ...extra,
      });
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          ${GLSL_RUIN}
          uniform float uRuin;
          uniform float uTime;
          uniform float uShake;
          varying vec2 vWorldXZ;
          varying float vSoil;
          varying float vBroken;`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `vec4 rs = ruinSample(position.xz);
          vec3 objectNormal = normal;
          if (uRuin > 0.0001) {
            float ny = max(normal.y, 0.05);
            vec2 g0 = -normal.xz / ny;
            vec2 g = g0 + rs.yz * uRuin;
            objectNormal = normalize(vec3(-g.x, 1.0, -g.y));
          }`,
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = position;
          transformed.y += rs.x * uRuin;
          transformed.y += uShake * tremorShape(position.xz) * 0.14 * sin(uTime * 37.0 + position.x * 0.21 + position.z * 0.17);
          vWorldXZ = position.xz;
          vSoil = rs.w * uRuin;
          vBroken = clamp(length(rs.yz) * 0.8, 0.0, 1.0) * uRuin;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          uniform vec4 uEstate;
          uniform float uCrack;
          uniform float uRuin;
          varying vec2 vWorldXZ;
          varying float vSoil;
          varying float vBroken;
          float th21(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }
          vec2 th22(vec2 p) {
            return vec2(th21(p), th21(p + vec2(17.3, 41.9)));
          }
          // Distance to the nearest Voronoi edge (cell borders form the fissure network).
          float crackEdge(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            float d1 = 8.0;
            float d2 = 8.0;
            for (int y = -1; y <= 1; y++) {
              for (int x = -1; x <= 1; x++) {
                vec2 g = vec2(float(x), float(y));
                vec2 o = th22(i + g);
                float d = length(g + o - f);
                if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
              }
            }
            return d2 - d1;
          }
          float hollowSdfF(vec2 xz) {
            vec2 q = abs(xz - uEstate.xy) - (uEstate.zw + vec2(${(HOLLOW_GROW + 0.2 - 14).toFixed(2)}));
            return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 14.0;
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
            col *= 1.0 - 0.18 * dA.b;
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Streets and roads: compacted, paler earth with foot wear.
              vec3 streetCol = vec3(0.47, 0.38, 0.27) * (0.86 + 0.24 * dA.r + 0.12 * dC.r);
              col = mix(col, streetCol, smoothstep(0.05, 0.75, gm.r) * 0.9);
              // Paving: irregular, worn flagstones of varied size, dusted with earth.
              vec2 fp = w / vec2(0.9, 0.62);
              float row = floor(fp.y);
              vec2 fs = vec2(fp.x + th21(vec2(row, 3.0)) * 3.0, fp.y);
              vec2 fi = floor(fs);
              vec2 ff = fract(fs);
              float joint = 1.0 - smoothstep(0.02, 0.07, min(min(ff.x, 1.0 - ff.x), min(ff.y, 1.0 - ff.y) * 1.4));
              vec3 pave = vec3(0.30, 0.25, 0.19) * (0.84 + 0.26 * th21(fi)) * (0.85 + 0.25 * dA.r) * (1.0 - 0.28 * joint);
              pave = mix(pave, streetCol, 0.25 + 0.3 * dB.g);
              col = mix(col, pave, smoothstep(0.1, 0.9, gm.b));
              // Fields with furrows: young crop, ripening grain or ploughed earth.
              float field = smoothstep(0.2, 0.5, gm.g);
              if (field > 0.0) {
                float furrow = smoothstep(0.62, 0.95, gm.g);
                vec3 green = vec3(0.10, 0.17, 0.045);
                vec3 grain = vec3(0.50, 0.38, 0.14);
                vec3 plough = vec3(0.24, 0.16, 0.10);
                float crop = gm.a;
                vec3 cropCol = mix(green, grain, smoothstep(0.25, 0.4, crop));
                cropCol = mix(cropCol, plough, smoothstep(0.75, 0.9, crop));
                cropCol *= (0.72 + 0.4 * furrow) * (0.8 + 0.35 * dC.r + 0.2 * dA.g);
                col = mix(col, cropCol, field);
              }
            }
            // The dwelling's floors: polished limestone slabs in two tones; a lawn and paths in the garden.
            vec2 el = w - uEstate.xy;
            if (abs(el.x) < uEstate.z && abs(el.y) < uEstate.w) {
              vec2 sp = el / 1.6;
              vec2 si = floor(sp);
              vec2 sf = fract(sp);
              float joint = 1.0 - smoothstep(0.015, 0.05, min(min(sf.x, 1.0 - sf.x), min(sf.y, 1.0 - sf.y)));
              float chk = mod(si.x + si.y, 2.0);
              vec3 slab = mix(vec3(0.62, 0.55, 0.44), vec3(0.58, 0.42, 0.34), chk * 0.55) * (0.9 + 0.12 * th21(si) + 0.1 * dA.r);
              slab *= 1.0 - 0.35 * joint;
              vec3 floorCol = slab;
              if (el.x > ${PLAN.garden.x0.toFixed(1)} && el.y > ${PLAN.garden.z0.toFixed(1)}) {
                vec3 lawn = vec3(0.16, 0.22, 0.07) * (0.75 + 0.35 * dB.g + 0.25 * dC.r);
                float path = 1.0 - smoothstep(1.4, 1.7, abs(el.x - ${PLAN.fountain.lx.toFixed(1)}));
                path = max(path, 1.0 - smoothstep(1.4, 1.7, abs(el.y - ${PLAN.fountain.lz.toFixed(1)})));
                floorCol = mix(lawn, slab, path);
              }
              col = floorCol;
            }
            // Fissures: spreading outwards from under the dwelling as uCrack rises, and left in the ground afterwards.
            if (uCrack > 0.001) {
              float hd = hollowSdfF(w);
              float reach = ${CRACK_REACH.toFixed(1)};
              if (hd < reach) {
                float front = mix(-40.0, reach, uCrack);
                float reveal = smoothstep(0.0, 8.0, front - hd) * (1.0 - smoothstep(reach * 0.55, reach, hd));
                vec2 cp = w / 6.5 + vec2(dB.g, dB.r) * 0.6;
                float e = crackEdge(cp);
                float width = mix(0.015, 0.1, uCrack) * (1.0 - 0.7 * smoothstep(0.0, reach, hd));
                float crack = (1.0 - smoothstep(width * 0.6, width, e)) * reveal;
                // Inside the hollow the earth is churned rather than cracked.
                crack *= 1.0 - 0.75 * uRuin * smoothstep(-2.0, -10.0, hd);
                col = mix(col, vec3(0.045, 0.032, 0.024), crack * 0.92);
                // Disturbed, darker earth along the lip.
                col *= 1.0 - 0.18 * uRuin * (1.0 - smoothstep(0.0, 10.0, abs(hd)));
              }
            }
            // The hollow: bare, broken subsoil on the banks and churned, dark earth on the floor.
            vec3 subsoil = vec3(0.34, 0.22, 0.14) * (0.75 + 0.5 * dB.g) * (0.85 + 0.3 * dA.r);
            vec3 churned = vec3(0.17, 0.12, 0.085) * (0.7 + 0.6 * dA.r) * (0.85 + 0.3 * dC.r);
            col = mix(col, subsoil, clamp(vBroken, 0.0, 1.0) * 0.85);
            col = mix(col, churned, clamp(vSoil, 0.0, 1.0) * 0.8);
            diffuseColor.rgb = col;
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.name = 'Terrain';
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    // The vertex shader moves vertices (destruction); keep it always drawn.
    this.mesh.frustumCulled = false;
  }

  private buildGeometry(g: HeightGrid): THREE.BufferGeometry {
    const nx = g.xs.length;
    const nz = g.zs.length;
    const pos = new Float32Array(nx * nz * 3);
    const nor = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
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
        this.groundColor(x, z, y, 1 / l, c);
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
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /** Macro ground colour (linear) from height, slope and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
    const r = Math.hypot(x, z);
    const n1 = fbm2(x / 140, z / 140, 3, 401);
    const n2 = fbm2(x / 37, z / 37, 2, 402);
    out.copy(SAND).lerp(SAND_PALE, clamp01((n1 - 0.45) * 2.2));
    // Patches of dry scrub on the plain.
    out.lerp(SCRUB, clamp01((n2 - 0.52) * 3) * 0.55 * smoothstep(WALL_RADIUS + 20, WALL_RADIUS + 140, r) * (1 - smoothstep(30, 90, y)));
    // Trampled earth around the town.
    out.lerp(SOIL, (1 - smoothstep(WALL_RADIUS - 10, WALL_RADIUS + 70, r)) * 0.55);
    // Rock on steep slopes and high ground.
    const steep = smoothstep(0.93, 0.75, ny);
    out.lerp(ROCK, clamp01(steep + smoothstep(40, 110, y) * 0.6));
    out.lerp(ROCK_DARK, clamp01((n1 - 0.55) * 3) * steep);
    out.lerp(MOUNTAIN, smoothstep(2200, 4200, r));
    // The western road beyond the painted ground map.
    if (r > 380 && r < 2600 && x < 0) {
      const d = closestOnPolyline(WEST_ROAD, x, z).d;
      out.lerp(ROAD, (1 - smoothstep(2, 7, d)) * 0.7);
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

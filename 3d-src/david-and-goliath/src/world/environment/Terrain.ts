import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { GROUND_MAP, RIVER_HALF, RIVER_LEVEL, SETTLEMENT, WALK_BOUNDS, riverX } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  const core = { x: { min: WALK_BOUNDS.minX - 60, max: WALK_BOUNDS.maxX + 60 }, z: { min: WALK_BOUNDS.minZ - 60, max: WALK_BOUNDS.maxZ + 60 } };
  switch (q.level) {
    case 'low':
      return { spacing: 6, ...core, growth: 1.08, extent: 7000 };
    case 'medium':
      return { spacing: 4.4, ...core, growth: 1.06, extent: 7000 };
    default:
      return { spacing: 3.4, ...core, growth: 1.05, extent: 7000 };
  }
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex): dry early-summer land.
const GRASS_DRY = C(0xb9a06a);
const GRASS_PALE = C(0xcdb98a);
const SCRUB = C(0x7d7f4e);
const GREEN = C(0x6f7f3e);
const LUSH = C(0x56692e);
const SOIL = C(0x9c7a58);
const TERRA = C(0x9a6446); // terra rossa between the limestone
const ROCK = C(0xa49a88);
const ROCK_DARK = C(0x7e7666);
const MUD = C(0x6a5a44);
const MOUNTAIN = C(0x9c8e80);

/**
 * The ground: one adaptive grid from the settlement to Jalut's camp and on to
 * the horizon. Vertex colours give the broad palette (dry grass, scrub, the
 * green river valley, limestone on the ridges); the fragment shader adds
 * roads, trampled ground, fields and detail.
 */
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; detail: THREE.Texture; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const geometry = this.buildGeometry(this.grid);
    const extra = {
      uDetail: { value: opts.detail },
      uGroundMap: { value: opts.groundMap },
      uGroundBounds: { value: new THREE.Vector4(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.sizeX, GROUND_MAP.sizeZ) },
      uRiverLevel: { value: RIVER_LEVEL },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, extra);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vWorldP;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvWorldP = position;`);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec4 uGroundBounds;
          uniform float uRiverLevel;
          varying vec3 vWorldP;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec2 w = vWorldP.xz;
            vec4 dA = texture2D(uDetail, w / 4.5);
            vec4 dB = texture2D(uDetail, w / 33.0);
            vec4 dC = texture2D(uDetail, w / 1.3);
            vec3 col = diffuseColor.rgb;
            col *= 0.8 + 0.3 * dA.r + 0.22 * (dB.g - 0.5);
            col *= 1.0 - 0.16 * dA.b;
            // Tufts of grass: slightly darker, greener specks.
            col = mix(col, col * vec3(0.78, 0.86, 0.62), dC.a * 0.35);
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.zw;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Trampled ground: bare, compacted earth.
              vec3 bare = vec3(0.42, 0.33, 0.23) * (0.86 + 0.26 * dA.r + 0.14 * dC.r);
              col = mix(col, bare, smoothstep(0.08, 0.9, gm.b) * 0.8);
              // Roads and tracks: paler, worn earth with wheel and foot wear.
              vec3 road = vec3(0.50, 0.41, 0.29) * (0.86 + 0.24 * dA.r + 0.12 * dC.r);
              col = mix(col, road, smoothstep(0.05, 0.75, gm.r) * 0.9);
              // Fields with furrows: young crop, ripening grain or ploughed earth.
              float field = smoothstep(0.2, 0.5, gm.g);
              if (field > 0.0) {
                float furrow = smoothstep(0.62, 0.95, gm.g);
                vec3 green = vec3(0.12, 0.17, 0.05);
                vec3 grain = vec3(0.55, 0.42, 0.16);
                vec3 plough = vec3(0.28, 0.17, 0.10);
                float crop = gm.a;
                vec3 cropCol = mix(green, grain, smoothstep(0.25, 0.4, crop));
                cropCol = mix(cropCol, plough, smoothstep(0.75, 0.9, crop));
                cropCol *= (0.72 + 0.4 * furrow) * (0.8 + 0.35 * dC.r + 0.2 * dA.g);
                col = mix(col, cropCol, field);
              }
            }
            // Wet, dark mud at the water's edge and on the river bed.
            float wet = 1.0 - smoothstep(uRiverLevel + 0.05, uRiverLevel + 0.6, vWorldP.y);
            col = mix(col, vec3(0.16, 0.13, 0.09) * (0.8 + 0.4 * dA.r), wet * 0.75);
            diffuseColor.rgb = col;
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.name = 'Terrain';
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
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

  /** Macro ground colour (linear) from height, slope, the river and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
    const n1 = fbm2(x / 140, z / 140, 3, 401);
    const n2 = fbm2(x / 37, z / 37, 2, 402);
    out.copy(GRASS_DRY).lerp(GRASS_PALE, clamp01((n1 - 0.45) * 2.2));
    out.lerp(SCRUB, clamp01((n2 - 0.5) * 3) * 0.5);
    // The river valley: green grass and lush growth near the water.
    const d = Math.abs(x - riverX(z));
    out.lerp(GREEN, (1 - smoothstep(RIVER_HALF + 10, 150, d)) * 0.85);
    out.lerp(LUSH, (1 - smoothstep(RIVER_HALF + 2, RIVER_HALF + 26, d)) * 0.7);
    out.lerp(MUD, 1 - smoothstep(RIVER_HALF - 1, RIVER_HALF + 2.5, d));
    // Trampled, earthy ground around the settlement.
    const e = Math.hypot((x - SETTLEMENT.x) / SETTLEMENT.a, (z - SETTLEMENT.z) / SETTLEMENT.b);
    out.lerp(SOIL, (1 - smoothstep(0.9, 1.6, e)) * 0.45);
    // Terra rossa and limestone on slopes and ridges.
    const steep = smoothstep(0.95, 0.78, ny);
    out.lerp(TERRA, clamp01((n2 - 0.55) * 2.5) * smoothstep(14, 40, y) * 0.45);
    out.lerp(ROCK, clamp01(steep * 1.1 + smoothstep(45, 120, y) * 0.5));
    out.lerp(ROCK_DARK, clamp01((n1 - 0.55) * 3) * steep);
    out.lerp(MOUNTAIN, smoothstep(2000, 4200, Math.hypot(x * 0.75, z)));
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

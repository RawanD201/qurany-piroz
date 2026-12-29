import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { GROUND_MAP, ROADS, WADI, WALL_RADIUS, closestOnPolyline, duneMask, hillMask, oasisMask } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_DRIFT, GLSL_WIND } from '../storm';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  switch (q.level) {
    case 'low':
      return { spacing: 5.2, coreHalf: 440, growth: 1.12, extent: 7000 };
    case 'medium':
      return { spacing: 4, coreHalf: 440, growth: 1.09, extent: 7000 };
    default:
      return { spacing: 3.2, coreHalf: 440, growth: 1.07, extent: 7000 };
  }
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex). Artistic choices.
const DESERT = C(0xc9a67a);
const DESERT_PALE = C(0xdcc29a);
const DUNE = C(0xd9a568);
const DUNE_LIGHT = C(0xe8bf86);
const GRAVEL = C(0xa88c6c);
const SCRUB = C(0x948a5c);
const SOIL = C(0xae8e68);
const OASIS = C(0x6e7a3c);
const OASIS_DARK = C(0x55602e);
const WADI_SILT = C(0xd6c4a2);
const ROCK = C(0x8e7b6a);
const ROCK_DARK = C(0x6a5a4e);
const MOUNTAIN = C(0xa08470);
const ROAD = C(0xc0a27c);

/**
 * The ground: one adaptive grid from the settlement to the horizon. The
 * vertex shader raises the sand drifts as the storm goes on; the fragment
 * shader paints streets, paving and fields, detail, the sand blown across the
 * ground in the wind and the sand that covers everything afterwards.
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
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uDriftMap: shared.uDriftMap,
        uDriftBounds: shared.uDriftBounds,
        uSand: shared.uSand,
        uTime: shared.uTime,
        uWindDir: shared.uWindDir,
        uFront: shared.uFront,
        uWindPre: shared.uWindPre,
        uWindIn: shared.uWindIn,
        uGust: shared.uGust,
        uDust: shared.uDust,
        ...extra,
      });
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          ${GLSL_DRIFT}
          uniform float uSand;
          varying vec2 vWorldXZ;
          varying vec2 vDrift;`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `vec2 dr = driftSample(position.xz);
          vec3 objectNormal = normal;
          if (uSand > 0.001) {
            vec2 dx1 = driftSample(position.xz + vec2(2.0, 0.0));
            vec2 dz1 = driftSample(position.xz + vec2(0.0, 2.0));
            float ny = max(normal.y, 0.05);
            vec2 g0 = -normal.xz / ny;
            vec2 g = g0 + vec2(dx1.x - dr.x, dz1.x - dr.x) * 0.5 * uSand;
            objectNormal = normalize(vec3(-g.x, 1.0, -g.y));
          }`,
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = position;
          transformed.y += dr.x * uSand;
          vWorldXZ = position.xz;
          vDrift = dr * uSand;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          ${GLSL_WIND}
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          uniform float uSand;
          uniform float uDust;
          varying vec2 vWorldXZ;
          varying vec2 vDrift;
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
            col *= 0.82 + 0.28 * dA.r + 0.2 * (dB.g - 0.5);
            col *= 1.0 - 0.16 * dA.b;
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              vec3 streetCol = vec3(0.52, 0.41, 0.29) * (0.86 + 0.24 * dA.r + 0.12 * dC.r);
              col = mix(col, streetCol, smoothstep(0.05, 0.75, gm.r) * 0.85);
              // Paving: large stone slabs, worn and dusted.
              vec2 fp = w / vec2(1.4, 1.0);
              float row = floor(fp.y);
              vec2 fs = vec2(fp.x + th21(vec2(row, 3.0)) * 3.0, fp.y);
              vec2 fi = floor(fs);
              vec2 ff = fract(fs);
              float joint = 1.0 - smoothstep(0.02, 0.06, min(min(ff.x, 1.0 - ff.x), min(ff.y, 1.0 - ff.y) * 1.4));
              vec3 pave = vec3(0.56, 0.48, 0.38) * (0.84 + 0.22 * th21(fi)) * (0.86 + 0.22 * dA.r) * (1.0 - 0.3 * joint);
              col = mix(col, pave, smoothstep(0.1, 0.9, gm.b));
              // Irrigated fields with furrows.
              float field = smoothstep(0.2, 0.5, gm.g);
              if (field > 0.0) {
                float furrow = smoothstep(0.62, 0.95, gm.g);
                vec3 green = vec3(0.11, 0.17, 0.05);
                vec3 grain = vec3(0.42, 0.34, 0.13);
                vec3 cropCol = mix(green, grain, smoothstep(0.25, 0.4, gm.a));
                cropCol *= (0.72 + 0.4 * furrow) * (0.8 + 0.35 * dC.r + 0.2 * dA.g);
                col = mix(col, cropCol, field);
              }
            }
            // Sand blown along the ground by the wind: fast streaks that follow it.
            float wind = windAt(w);
            float inStorm = stormFactor(w);
            if (wind > 0.3) {
              vec2 along = vec2(dot(w, uWindDir), dot(w, vec2(-uWindDir.y, uWindDir.x)));
              float s1 = texture2D(uDetail, vec2(along.x * 0.045 - uTime * (0.6 + 1.6 * wind), along.y * 0.42)).g;
              float s2 = texture2D(uDetail, vec2(along.x * 0.11 - uTime * (1.4 + 2.8 * wind), along.y * 1.3 + 0.37)).r;
              float streak = smoothstep(0.5, 0.82, s1 * 0.6 + s2 * 0.5);
              col = mix(col, vec3(0.66, 0.5, 0.33), streak * smoothstep(0.3, 0.8, wind) * (0.25 + 0.4 * inStorm));
            }
            // Sand covering the ground as it accumulates, with wind ripples.
            float ripple = 0.5 + 0.5 * sin(dot(w, uWindDir) * 4.2 + dB.r * 6.0);
            vec3 sandCol = vec3(0.52, 0.37, 0.23) * (0.9 + 0.12 * ripple + 0.1 * dA.r);
            col = mix(col, sandCol, clamp(uSand * (0.45 + 0.55 * vDrift.y / max(uSand, 0.001)), 0.0, 0.95));
            diffuseColor.rgb = col;
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.name = 'Terrain';
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    // The vertex shader moves vertices (sand drifts); keep it always drawn.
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

  /** Macro ground colour (linear) from height, slope, dunes, the oasis and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
    const r = Math.hypot(x, z);
    const n1 = fbm2(x / 140, z / 140, 3, 401);
    const n2 = fbm2(x / 37, z / 37, 2, 402);
    out.copy(DESERT).lerp(DESERT_PALE, clamp01((n1 - 0.45) * 2.2));
    out.lerp(GRAVEL, clamp01((n2 - 0.6) * 3) * 0.5 * smoothstep(WALL_RADIUS + 20, WALL_RADIUS + 140, r));
    out.lerp(SCRUB, clamp01((n2 - 0.55) * 3) * 0.35 * smoothstep(WALL_RADIUS + 40, WALL_RADIUS + 180, r) * (1 - smoothstep(40, 100, y)));
    // Trampled earth around the settlement.
    out.lerp(SOIL, (1 - smoothstep(WALL_RADIUS - 10, WALL_RADIUS + 70, r)) * 0.5);
    // The wadi's pale silt.
    if (r < 3200) {
      const wd = closestOnPolyline(WADI, x, z).d;
      out.lerp(WADI_SILT, (1 - smoothstep(10, 60, wd)) * 0.7);
    }
    // Dunes: warmer, brighter sand.
    const dm = duneMask(x, z);
    if (dm > 0) out.lerp(DUNE, dm * 0.9).lerp(DUNE_LIGHT, dm * clamp01((n2 - 0.4) * 1.5) * 0.4);
    // Rock on steep slopes and high ground (not on the dunes).
    const steep = smoothstep(0.93, 0.75, ny) * (1 - dm);
    out.lerp(ROCK, clamp01(steep + smoothstep(45, 120, y) * 0.6 * (1 - dm)));
    out.lerp(ROCK_DARK, clamp01((n1 - 0.55) * 3) * steep);
    // The rocky hills of the high places.
    const hm = hillMask(x, z);
    if (hm > 0) out.lerp(ROCK, smoothstep(0.02, 0.35, hm) * 0.8).lerp(ROCK_DARK, smoothstep(0.1, 0.5, hm) * clamp01((n2 - 0.4) * 2) * 0.5);
    out.lerp(MOUNTAIN, smoothstep(2400, 4400, r));
    // The oasis: irrigated green ground.
    const om = oasisMask(x, z);
    if (om > 0) out.lerp(OASIS, om * 0.85).lerp(OASIS_DARK, om * clamp01((n2 - 0.5) * 2) * 0.6);
    // Roads beyond the painted ground map.
    if (r > 420 && r < 2400) {
      for (const p of ROADS) {
        const d = closestOnPolyline(p, x, z).d;
        if (d < 8) out.lerp(ROAD, (1 - smoothstep(2, 6, d)) * 0.55);
      }
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

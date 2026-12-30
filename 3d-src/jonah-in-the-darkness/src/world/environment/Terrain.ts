import * as THREE from 'three';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { HARBOR_Z, REST, SHORE_Z, coastX, inland, terrainHeight } from '../layout';
import { addRelief } from '../../gfx/relief';
import { type Body, convex } from '../solids';

/**
 * Coordinates along one axis: fine spacing inside `dense` ranges, growing
 * steadily with distance outside them.
 */
export function buildAxis(min: number, max: number, dense: Array<[number, number, number]>, base: number, density: number): number[] {
  const step = (v: number): number => {
    let best = Infinity;
    for (const [a, b, s] of dense) {
      if (v >= a && v <= b) return s / density;
      const d = v < a ? a - v : v - b;
      best = Math.min(best, (s + d * 0.075) / density);
    }
    return Math.min(best, base / density, 420);
  };
  const out: number[] = [];
  for (let v = min; v < max; v += step(v)) out.push(v);
  out.push(max);
  return out;
}

/** The cell of an axis in which a value lies. */
function cellOf(axis: readonly number[], v: number): number {
  let lo = 0;
  let hi = axis.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (axis[mid] <= v) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export interface TerrainOptions {
  quality: QualityProfile;
  time: THREE.IUniform<number>;
  daylight: THREE.IUniform<number>;
}

/**
 * The coast: a bare sandy shore ("al-'ara'", open land without shade, 37:145),
 * low dunes and rocky hills, the shelf and the deep seabed. Geometry follows
 * layout.terrainHeight; colour is decided per pixel from height and slope.
 */
export class Terrain implements WorldSystem {
  readonly object = new THREE.Group();
  private readonly mesh: THREE.Mesh;
  private readonly rocks: THREE.InstancedMesh;
  /** The rocks, which nobody can pass through. */
  readonly solids: Body[] = [];
  private readonly xs: number[];
  private readonly zs: number[];
  private readonly heights: Float32Array;

  constructor(opts: TerrainOptions) {
    this.object.name = 'Terrain';
    const d = opts.quality.terrainDensity;
    const xs = buildAxis(-1700, 4200, [[460, 1060, 4]], 60, d);
    const zs = buildAxis(-3600, 2200, [[SHORE_Z - 160, SHORE_Z + 140, 4], [HARBOR_Z - 240, HARBOR_Z + 200, 8], [-1400, 150, 16]], 40, d);
    const nx = xs.length;
    const nz = zs.length;
    this.xs = xs;
    this.zs = zs;
    this.heights = new Float32Array(nx * nz);
    const pos = new Float32Array(nx * nz * 3);
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = (j * nx + i) * 3;
        pos[k] = xs[i];
        pos[k + 1] = this.heights[j * nx + i] = terrainHeight(xs[i], zs[j]);
        pos[k + 2] = zs[j];
      }
    }
    const index = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let n = 0;
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const c = a + nx;
        const e = c + 1;
        index[n++] = a;
        index[n++] = c;
        index[n++] = b;
        index[n++] = b;
        index[n++] = c;
        index[n++] = e;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
    mat.name = 'Terrain';
    const uniforms = { uTime: opts.time, uDaylight: opts.daylight, uDetail: { value: opts.quality.detail ? 1 : 0 } };
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;\nvarying vec3 vWorldNormal;')
        .replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWorldNormal = normalize(mat3(modelMatrix) * objectNormal);',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `#include <common>
          uniform float uTime;
          uniform float uDaylight;
          uniform float uDetail;
          varying vec3 vWorldPos;
          varying vec3 vWorldNormal;
          float th21(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }
          float tvn(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(th21(i), th21(i + vec2(1.0, 0.0)), u.x), mix(th21(i + vec2(0.0, 1.0)), th21(i + vec2(1.0, 1.0)), u.x), u.y);
          }
          float caustic(vec2 p, float t) {
            float c = 0.0;
            c += abs(sin(p.x * 0.9 + sin(p.y * 0.7 + t * 0.8) * 1.6 + t * 0.6));
            c += abs(sin(p.y * 1.1 + sin(p.x * 0.6 - t * 0.7) * 1.4 - t * 0.5));
            return pow(1.0 - c * 0.5, 6.0);
          }`,
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `#include <color_fragment>
          {
            float h = vWorldPos.y;
            float slope = 1.0 - clamp(vWorldNormal.y, 0.0, 1.0);
            float n1 = tvn(vWorldPos.xz * 0.08);
            float n2 = tvn(vWorldPos.xz * 0.9) * uDetail + (1.0 - uDetail) * 0.5;
            vec3 drySand = vec3(0.62, 0.53, 0.38);
            vec3 wetSand = vec3(0.36, 0.31, 0.24);
            vec3 rock = vec3(0.34, 0.31, 0.28);
            vec3 seabed = vec3(0.3, 0.29, 0.25);
            vec3 c = mix(wetSand, drySand, smoothstep(0.25, 1.4, h));
            c *= 0.9 + 0.2 * n1 + 0.08 * (n2 - 0.5);
            c = mix(c, rock * (0.8 + 0.4 * n1), smoothstep(0.16, 0.38, slope + (n1 - 0.5) * 0.2) * smoothstep(1.0, 4.0, h));
            c = mix(c, rock * 0.9, smoothstep(8.0, 30.0, h) * 0.6);
            if (h < 0.0) {
              c = mix(c, seabed * (0.8 + 0.3 * n1), smoothstep(0.0, -2.0, h));
              // Sunlit shallows: moving caustics (daylight only).
              float caus = caustic(vWorldPos.xz * 0.35, uTime) * uDaylight * exp(h * 0.12) * smoothstep(0.0, -0.6, h);
              c += vec3(0.5, 0.55, 0.45) * caus * 0.45;
              // Light is absorbed with depth.
              c *= exp(h * 0.07);
            }
            diffuseColor.rgb = c;
          }`,
        );
    };
    addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.name = 'TerrainMesh';
    this.mesh.frustumCulled = false;
    this.object.add(this.mesh);

    // Scattered rocks on the beach, the dunes and in the shallows (none at the resting place).
    const rng = createRng(4471);
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6a6052, roughness: 0.95, flatShading: true });
    rockMat.name = 'Rocks';
    const count = Math.round(260 * Math.max(0.4, opts.quality.terrainDensity));
    this.rocks = new THREE.InstancedMesh(rockGeo, rockMat, count);
    this.rocks.name = 'Rocks';
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    let placed = 0;
    for (let tries = 0; tries < count * 6 && placed < count; tries++) {
      const z = SHORE_Z - 700 + rng() * 1500 + (rng() < 0.3 ? HARBOR_Z - SHORE_Z + 500 : 0);
      const x = coastX(z) - 60 + rng() * 380;
      if (Math.hypot(x - REST.x, z - REST.z) < 26) continue;
      const din = inland(x, z);
      if (din > -45 && din < 6 && rng() < 0.7) continue; // keep the waterline mostly clear
      const size = din < 0 ? 0.6 + rng() * 1.6 : 0.25 + rng() * rng() * 1.6;
      p.set(x, terrainHeight(x, z) - size * 0.35, z);
      e.set(rng() * 3, rng() * 6.28, rng() * 3);
      q.setFromEuler(e);
      s.set(size * (0.8 + rng() * 0.5), size * (0.5 + rng() * 0.4), size * (0.8 + rng() * 0.5));
      m.compose(p, q, s);
      this.rocks.setMatrixAt(placed++, m);
      this.solids.push(convex(rockGeo, m));
    }
    this.rocks.count = placed;
    this.rocks.instanceMatrix.needsUpdate = true;
    this.rocks.computeBoundingSphere();
    this.object.add(this.rocks);
  }

  /** Height of the ground as it is drawn: far from the coast its mesh is coarse, and metres above or below `terrainHeight`. */
  heightAt(x: number, z: number): number {
    const { xs, zs, heights: h } = this;
    const i = cellOf(xs, x);
    const j = cellOf(zs, z);
    const u = clamp01((x - xs[i]) / (xs[i + 1] - xs[i]));
    const v = clamp01((z - zs[j]) / (zs[j + 1] - zs[j]));
    const a = j * xs.length + i;
    const c = a + xs.length;
    // Each cell is two triangles, cut from its north-east to its south-west corner.
    return u + v < 1 ? h[a] + u * (h[a + 1] - h[a]) + v * (h[c] - h[a]) : h[c + 1] + (1 - u) * (h[c] - h[c + 1]) + (1 - v) * (h[a + 1] - h[c + 1]);
  }

  update(_ctx: FrameContext): void {
    /* static */
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.rocks.geometry.dispose();
    (this.rocks.material as THREE.Material).dispose();
    this.rocks.dispose();
    this.object.removeFromParent();
  }
}

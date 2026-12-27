/**
 * Ground of a stage on land, drawn from the real relief of the place (relief.ts). The survey has a
 * point every 27 m; what is smaller (gullies, ledges, ripples) is added here and is artistic. A few
 * places are levelled a little, so that people and tents stand well.
 */
import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { worldNoise } from '../../core/simplex';
import type { QualityProfile } from '../../core/types';
import { GROUND_GLSL } from '../../gfx/ground';
import { buildAxisRegions } from '../gridAxis';
import { type HeightGrid, buildHeightGrid, sampleGrid } from '../heightGrid';
import type { XZ } from '../layout';
import { patchStandardMaterial } from '../shaders/standardPatch';
import type { SharedUniforms } from '../sharedUniforms';
import { Relief, type ReliefData } from './relief';

type RGB = readonly [number, number, number];

/** A place levelled to one height. */
export interface Pad extends XZ {
  r: number;
  /** Metres over which it runs out into the slope around it. */
  soft: number;
  /** Raised (or lowered) by this much. */
  lift?: number;
}

export interface LandLook {
  soilA: RGB;
  soilB: RGB;
  sand: RGB;
  dark: RGB;
  pale: RGB;
  green: RGB;
  /** How the beds of the rock lean, eastward and southward (metres a metre). */
  dip?: readonly [number, number];
}

export interface LandDefinition {
  relief: ReliefData;
  look: LandLook;
  pads: readonly Pad[];
  /** Trodden ways. */
  paths: ReadonlyArray<ReadonlyArray<XZ>>;
  /** How broken the slopes are (1 = usual). */
  rough: number;
  /** How much grows on level ground (0..1), and where more does. */
  growth: number;
  oases?: ReadonlyArray<XZ & { r: number }>;
  /** Places kept free of boulders and trees, because something of the story happens there. */
  clear?: ReadonlyArray<XZ & { r: number }>;
  /** Places where nothing at all grows, because the story is watched from there. */
  bare?: ReadonlyArray<XZ & { r: number }>;
  /** A mountain that is levelled in the story: its middle, how far it reaches, and the height it is brought down to. */
  falls?: XZ & { r: number; to: number };
}

const REACH = 21000;

function segment(x: number, z: number, a: XZ, b: XZ): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = clamp01(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1));
  return Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
}

const PARS = /* glsl */ `
varying vec3 vGN;
varying vec4 vSurf; // open sky, rock, growth, sand
varying float vTrod;
float gRough;
vec3 windRipples(vec2 q) {
  const vec2 dir = vec2(0.5524, -0.8336);
  float ph = dot(q, dir) * 23.0 + gdPatchy.r * 7.0 + (gd2.b - 0.5) * 4.5 + texture2D(uNoiseTex, q * 0.19).g * 4.0;
  float k = smoothstep(0.44, 0.7, gdPatchy.g * 0.6 + gd2.r * 0.4) * (1.0 - smoothstep(0.7, 2.2, fwidth(ph)));
  return vec3(dir * (cos(ph) + 0.35 * cos(ph * 2.0 + 0.8)) * 0.15, 0.5 + 0.5 * sin(ph)) * k;
}
`;

const VERTEX = /* glsl */ `
attribute vec4 aSurf;
attribute vec2 aFall; // height once the mountain has been levelled (0 = stays), when it goes (0..1)
uniform float uFall;
varying vec3 vGN;
varying vec4 vSurf;
varying float vTrod;
`;

const vec = (c: RGB): string => `vec3(${c.map((v) => v.toFixed(4)).join(', ')})`;

const colour = (l: LandLook): string => /* glsl */ `
{
  vec3 wp = vCrossWorldPos;
  vec3 N = normalize(vGN);
  float camD = length(vViewPosition);
  gdInit(wp, camD);
  gRough = 0.97;
  float grass = smoothstep(0.34, 0.64, vSurf.z * 0.95 + (gdPatchy.g - 0.5) * 1.1 + (gd2.b - 0.5) * 0.5) * (1.0 - vTrod);
  vec3 ground = gdSoil(diffuseColor.rgb, ${vec(l.soilA)}, ${vec(l.soilB)}, grass, vSurf.z);
  float sandy = smoothstep(0.35, 0.7, vSurf.w + (gdPatchy.r - 0.5) * 0.7 + (gdBroad.b - 0.5) * 0.5) * (1.0 - grass * 0.8);
  vec3 rip = windRipples(wp.xz) * (1.0 - vTrod);
  vec3 sand = ${vec(l.sand)} * mix(vec3(0.84, 0.83, 0.81), vec3(1.12, 1.11, 1.09), smoothstep(0.25, 0.75, gdBroad.g)) * (0.9 + 0.2 * gdPatchy.g);
  sand *= (1.0 + (gd0.b - 0.5) * 0.24 * gdClose + (gd1.b - 0.5) * 0.12 * gdNear) * (1.0 - 0.09 * rip.z);
  // Gravel swept together by floods and wind.
  float grit = gd1.a * gdNear * smoothstep(0.5, 0.7, gdPatchy.a);
  sand = mix(sand, mix(${vec(l.dark)}, ${vec(l.pale)}, step(0.5, gdTussock)) * (0.8 + gd1.b * 0.6), grit * 0.6);
  vec3 sandBump = vec3(rip.x, 0.0, rip.y) + vec3(gd1.r - 0.5, 0.0, gd1.g - 0.5) * gdNear * (0.2 + 0.5 * grit) + vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * gdMid * 0.25;
  ground = mix(ground, sand, sandy);
  gdBump = mix(gdBump, sandBump, sandy);
  // Where many feet have passed the ground is finer, paler and dusty.
  float trod = smoothstep(0.15, 0.8, vTrod + (gdPatchy.g - 0.5) * 0.5) * 0.8;
  ground = mix(ground, ${vec(l.sand)} * (0.92 + gd2.b * 0.24) * (0.9 + 0.2 * gd0.b), trod);
  gdBump *= 1.0 - 0.45 * trod;
  float rock = smoothstep(0.36, 0.62, vSurf.y + (gdPatchy.r - 0.5) * 0.7 + (gd2.b - 0.5) * 0.45);
  // The beds are tilted and bent, as they are in such mountains.
  vec3 bent = wp;
  bent.y += dot(wp.xz, vec2(${(l.dip ?? [0, 0]).map((v) => v.toFixed(3)).join(', ')})) + (texture2D(uNoiseTex, wp.xz * 0.0011).r - 0.5) * 130.0 + (texture2D(uNoiseTex, wp.xz * 0.0052 + 0.3).g - 0.5) * 26.0;
  gdRock(bent, N, rock, ${vec(l.dark)}, ${vec(l.pale)}, ground);
  diffuseColor.rgb = ground * vSurf.x;
}
`;

export class LandGround {
  readonly mesh = new THREE.Group();
  private grid!: HeightGrid;
  private readonly relief: Relief;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly fall = { value: 0 };
  private readonly padY: number[];

  constructor(shared: SharedUniforms, quality: QualityProfile, readonly def: LandDefinition, name: string) {
    this.relief = new Relief(def.relief);
    this.mesh.name = `Ground ${name}`;
    this.padY = def.pads.map((p) => this.relief.height(p.x, p.z) + (p.lift ?? 0));
    this.material = patchStandardMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0, name: 'Land' }), shared, {
      key: `land-${name}`,
      passageLighting: false,
      vertexPars: VERTEX,
      vertexTransform: /* glsl */ `
vGN = normal;
vSurf = aSurf;
vTrod = color.a < 0.999 ? 1.0 - color.a : 0.0;
if (aFall.x != 0.0 && uFall > 0.0) {
  float f = clamp((uFall * 1.7 - aFall.y) / 0.7, 0.0, 1.0);
  f = f * f * (3.0 - 2.0 * f);
  transformed.y = mix(transformed.y, aFall.x, f);
  vGN = normalize(mix(normal, vec3(normal.x * 0.12, 1.0, normal.z * 0.12), f));
  vSurf.y *= 1.0 - 0.9 * f;
  vSurf.w = max(vSurf.w, f);
}`,
      fragmentPars: GROUND_GLSL + PARS,
      colorFragment: colour(def.look),
      roughnessFragment: 'roughnessFactor = gRough;',
      normalFragment: 'crossWorldNormalOffset = gdBump;',
      uniforms: { uFall: this.fall },
    });
    this.build(quality);
  }

  /** How far the mountain of the story has been levelled (0..1). */
  setFall(k: number): void {
    this.fall.value = k;
  }

  /** Height of the ground as it is drawn. */
  readonly ground = (x: number, z: number): number => sampleGrid(this.grid, x, z);

  /** Height of the land; `cell`: metres between the points of the mesh there. */
  private height(x: number, z: number, cell: number): number {
    const { def, relief } = this;
    let h = relief.height(x, z);
    const e = 14;
    const sx = (relief.height(x + e, z) - h) / e;
    const sz = (relief.height(x, z + e) - h) / e;
    const steep = Math.min(1.3, Math.hypot(sx, sz));
    // Gullies and ribs on the slopes, larger where it is steeper.
    if (steep > 0.05) {
      let wave = 110;
      let sum = 0;
      for (let o = 0; o < 5 && wave > cell * 2.6; o++) {
        const n = 1 - Math.abs(worldNoise.noise(x / wave + o * 7.1, z / wave - o * 3.7));
        sum += (n * n - 0.52) * wave;
        wave *= 0.47;
      }
      h += sum * 0.27 * def.rough * smoothstep(0.05, 0.5, steep);
    }
    h += worldNoise.noise(x * 0.021, z * 0.021) * 0.5 + (cell < 6 ? worldNoise.noise(x * 0.083 + 9, z * 0.083) * 0.12 : 0);
    def.pads.forEach((p, i) => {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < p.r + p.soft) h += (this.padY[i] + worldNoise.noise(x * 0.06, z * 0.06) * 0.1 - h) * (1 - smoothstep(p.r, p.r + p.soft, d));
    });
    return h;
  }

  private build(quality: QualityProfile): void {
    const q = quality.terrainSpacing;
    const axis = buildAxisRegions([[-1700, -170, 13 * q], [-170, 170, 2.4 * q], [170, 1700, 13 * q]], 1 + 0.06 * q, -REACH, REACH);
    const cellAt = (v: number): number => (Math.abs(v) < 170 ? 2.4 * q : Math.abs(v) < 1700 ? 13 * q : 13 * q + (Math.abs(v) - 1700) * 0.06 * q);
    this.grid = buildHeightGrid(axis, axis, (x, z) => this.height(x, z, Math.max(cellAt(x), cellAt(z))));
    for (const g of cut(this.geometry(), this.grid, 7)) {
      const mesh = new THREE.Mesh(g, this.material);
      mesh.name = 'Land';
      mesh.receiveShadow = true;
      mesh.renderOrder = 1;
      this.mesh.add(mesh);
    }
  }

  private geometry(): THREE.BufferGeometry {
    const { grid: g, def } = this;
    const { look } = def;
    const n = g.xs.length;
    const count = n * n;
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    const col = new Uint8Array(count * 4);
    const surf = new Uint8Array(count * 4);
    const fall = new Float32Array(count * 2);
    const byte = (v: number): number => Math.round(clamp01(v) * 255);
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const k = j * n + i;
        const x = g.xs[i];
        const z = g.zs[j];
        const y = g.h[k];
        pos.set([x, y, z], k * 3);
        const [il, ir, jd, ju] = [Math.max(0, i - 1), Math.min(n - 1, i + 1), Math.max(0, j - 1), Math.min(n - 1, j + 1)];
        const dx = (g.h[j * n + ir] - g.h[j * n + il]) / (g.xs[ir] - g.xs[il]);
        const dz = (g.h[ju * n + i] - g.h[jd * n + i]) / (g.zs[ju] - g.zs[jd]);
        const l = Math.hypot(dx, 1, dz);
        nor.set([-dx / l, 1 / l, -dz / l], k * 3);
        const n1 = 0.5 + 0.5 * worldNoise.noise(x * 0.008, z * 0.008);
        const n2 = 0.5 + 0.5 * worldNoise.noise(x * 0.031 + 5, z * 0.031);
        const rock = smoothstep(0.05, 0.17, 1 - 1 / l + (n2 - 0.5) * 0.07);
        let grass = def.growth * clamp01((n1 - 0.4) * 2.2 + (n2 - 0.5));
        for (const o of def.oases ?? []) grass = Math.max(grass, (1 - smoothstep(o.r * 0.5, o.r, Math.hypot(x - o.x, z - o.z) + (n2 - 0.5) * o.r * 0.5)) * 0.85);
        let trod = 0;
        if (Math.abs(x) < 700 && Math.abs(z) < 700) {
          for (const path of def.paths) for (let s = 1; s < path.length; s++) trod = Math.max(trod, 1 - smoothstep(1.2, 5.5, segment(x, z, path[s - 1], path[s]) + (n2 - 0.5) * 2));
          for (const p of def.pads) trod = Math.max(trod, 0.7 * (1 - smoothstep(p.r * 0.5, p.r, Math.hypot(x - p.x, z - p.z) + (n2 - 0.5) * 14)));
        }
        trod *= 1 - rock;
        const g3 = grass * (1 - rock);
        const c = look.soilB.map((v, m) => (v * (0.86 + 0.24 * n1)) * (1 - g3) + look.green[m] * g3);
        col.set([byte(c[0]), byte(c[1]), byte(c[2]), byte(1 - trod)], k * 4);
        let blocked = 0;
        for (const [ax, az] of dirs) {
          let rise = 0;
          for (const r of [2, 6, 14]) {
            const ii = Math.min(n - 1, Math.max(0, i + ax * r));
            const jj = Math.min(n - 1, Math.max(0, j + az * r));
            const d = Math.hypot(g.xs[ii] - x, g.zs[jj] - z);
            if (d > 0) rise = Math.max(rise, (g.h[jj * n + ii] - y) / d);
          }
          blocked += rise / Math.sqrt(1 + rise * rise);
        }
        surf.set([byte(0.45 + 0.55 * smoothstep(0.42, 0.97, 1 - blocked / 8)), byte(rock), byte(g3), byte((1 - rock) * (0.35 + 0.5 * n1))], k * 4);
        const f = def.falls;
        if (f) {
          const d = Math.hypot(x - f.x, z - f.z) + (n1 - 0.5) * 120;
          const low = f.to + n2 * 5;
          const share = 1 - smoothstep(f.r * 0.72, f.r, d);
          if (share > 0 && y > low) {
            const down = y + (low - y) * share;
            // From the summit downward, with ragged edges.
            fall.set([down || 0.01, clamp01(0.75 - (y - low) / 330 + n2 * 0.35 + d / (f.r * 4))], k * 2);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
    geo.setAttribute('aSurf', new THREE.BufferAttribute(surf, 4, true));
    geo.setAttribute('aFall', new THREE.BufferAttribute(fall, 2));
    return geo;
  }

  setQuality(q: QualityProfile): void {
    this.clear();
    this.build(q);
  }

  private clear(): void {
    for (const m of [...this.mesh.children]) {
      (m as THREE.Mesh).geometry.dispose();
      m.removeFromParent();
    }
  }

  dispose(): void {
    this.clear();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

/** The grid cut into blocks that share its vertices, so that those out of view are not drawn. */
function cut(all: THREE.BufferGeometry, g: HeightGrid, parts: number): THREE.BufferGeometry[] {
  const n = g.xs.length;
  const out: THREE.BufferGeometry[] = [];
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const at = (b: number): number => Math.floor((b * (n - 1)) / parts);
  for (let bj = 0; bj < parts; bj++) {
    for (let bi = 0; bi < parts; bi++) {
      const [i0, i1, j0, j1] = [at(bi), at(bi + 1), at(bj), at(bj + 1)];
      const idx = new Uint32Array((i1 - i0) * (j1 - j0) * 6);
      let p = 0;
      box.makeEmpty();
      for (let j = j0; j < j1; j++) {
        for (let i = i0; i < i1; i++) {
          const a = j * n + i;
          idx.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], p);
          p += 6;
          box.expandByPoint(v.set(g.xs[i], g.h[a], g.zs[j]));
        }
      }
      box.expandByPoint(v.set(g.xs[i1], g.h[j1 * n + i1], g.zs[j1]));
      const geo = new THREE.BufferGeometry();
      for (const name of Object.keys(all.attributes)) geo.setAttribute(name, all.getAttribute(name));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.boundingBox = box.clone();
      geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      out.push(geo);
    }
  }
  return out;
}

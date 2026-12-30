/**
 * Plants and loose stones, all instanced:
 *   - date palms in the walled gardens of the map, in three degrees of detail,
 *   - acacias, low desert shrubs and grass tufts on the plain,
 *   - black basalt boulders on the lava fields (harra) and on Mount Sal'.
 * Crowns sway in the wind (uWind) — strongly in the storm.
 */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Color,
} from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { distToSegment, mulberry32 } from '../core/math';
import { worldNoise } from '../core/noise';
import {
  BELIEVERS_CAMP,
  DHUBAB,
  FORTS,
  GARDENS,
  GHATAFAN_CAMP,
  HOUSES,
  MOSQUE,
  PATHS,
  QURAYSH_CAMP,
  SAL,
  SETTLEMENT,
  STRONGHOLDS,
  TRENCH,
  beyondPlay,
} from './layout';
import { bedEdge, groveMask, harraMask, hillAt, reckonHeight, terrainHeight, trenchDistance, wayAt } from './terrainHeight';
import { GeoBuilder, tint } from './geo';
import { BASALT_GLSL, patchSurface } from './shaders';
import { perPoint, smoothNormals } from '../gfx/whole';

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const SWAY = /* glsl */ `
#ifdef USE_INSTANCING
vec2 btBase = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
#else
vec2 btBase = vec2(0.0);
#endif
float btH = max(transformed.y, 0.0);
float btK = btH * btH * SWAY_STIFF;
float btPh = uTime * (1.3 + uStorm * 2.2) + btBase.x * 0.07 + btBase.y * 0.05;
float btG = length(uWind);
transformed.x += btK * (0.6 * uWind.x + (0.25 + uStorm * 0.35) * sin(btPh) * btG);
transformed.z += btK * (0.6 * uWind.y + (0.25 + uStorm * 0.35) * cos(btPh * 0.8) * btG);
`;

/** Curved palm frond: rachis plus leaflets in a shallow V, as one strip. */
function frond(builder: GeoBuilder, len: number, droop: number, yaw: number, pitch: number, top: number, cx: number, color: Color): void {
  const segs = 5;
  const pos: number[] = [];
  const dir = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const side = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const pts: Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = pitch - droop * t * t;
    pts.push(new Vector3(cx, top, 0).addScaledVector(dir, Math.cos(a) * len * t).add(new Vector3(0, Math.sin(a) * len * t, 0)));
  }
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const w0 = 0.55 * Math.sin(Math.PI * Math.min(1, t0 * 1.1 + 0.08));
    const w1 = 0.55 * Math.sin(Math.PI * Math.min(1, t1 * 1.1 + 0.08));
    const p0 = pts[i];
    const p1 = pts[i + 1];
    for (const s of [-1, 1]) {
      const e0 = p0.clone().addScaledVector(side, s * w0).add(new Vector3(0, w0 * 0.25, 0));
      const e1 = p1.clone().addScaledVector(side, s * w1).add(new Vector3(0, w1 * 0.25, 0));
      pos.push(p0.x, p0.y, p0.z, e0.x, e0.y, e0.z, p1.x, p1.y, p1.z);
      pos.push(p1.x, p1.y, p1.z, e0.x, e0.y, e0.z, e1.x, e1.y, e1.z);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  builder.add(g, color);
}

/** Height of the crown of a palm of unit size. */
const palmHeight = (rand: () => number): number => 7 + rand() * 3;

function buildPalm(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const H = palmHeight(rand);
  const segs = 7;
  let x = 0;
  const lean = 0.03 + rand() * 0.05;
  for (let i = 0; i < segs; i++) {
    const y = (i + 0.5) * (H / segs);
    const r = 0.22 - (i / segs) * 0.05;
    x += lean * (H / segs) * (i / segs);
    // Open-ended segments: the caps would never be seen.
    b.cylinder(x, y, 0, r * 0.96, r, H / segs + 0.02, 6, tint(i % 2 ? 0x6e5a44 : 0x5d4b39, 0.95 + rand() * 0.1), 0, 0, 0, true);
  }
  const green = [0x5b7334, 0x687f3e, 0x50672e];
  const n = 12;
  for (let i = 0; i < n; i++) {
    const yaw = (i / n) * Math.PI * 2 + rand() * 0.3;
    frond(b, 3.3 + rand() * 0.8, 1.3 + rand() * 0.7, yaw, 0.45 + rand() * 0.55, H + 0.1, x, tint(green[i % 3], 0.9 + rand() * 0.2));
  }
  for (let i = 0; i < 3; i++) frond(b, 2.6, 0.6, rand() * 6.28, -1.0 - rand() * 0.3, H - 0.2, x, tint(0x8a6d45, 0.9 + rand() * 0.2));
  b.cylinder(x, H + 0.05, 0, 0.24, 0.2, 0.45, 6, 0x6b5a3a);
  return b.build()!;
}

/** A cheap palm for distant orchards: short trunk and seven coarse fronds. */
function buildPalmFar(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const H = 8;
  b.cylinder(0.15, H / 2, 0, 0.17, 0.22, H, 5, tint(0x63503d), 0, 0, -0.035, true);
  const green = [0x5b7334, 0x687f3e, 0x50672e];
  for (let i = 0; i < 7; i++) {
    const yaw = (i / 7) * Math.PI * 2 + rand() * 0.4;
    frondCoarse(b, 3.6, 1.5, yaw, 0.55 + rand() * 0.4, H, 0.3, tint(green[i % 3], 0.9 + rand() * 0.2));
  }
  return b.build()!;
}

/** A palm on the horizon: a trunk and a crown of a few leaves. */
function buildPalmMark(): BufferGeometry {
  const b = new GeoBuilder();
  const H = 8;
  for (const yaw of [0, Math.PI / 2]) b.quad(0, H / 2, 0, 0.42, H, yaw, 0x63503d);
  const pos: number[] = [];
  for (let i = 0; i < 6; i++) {
    const [a, c] = [(i / 6) * Math.PI * 2, ((i + 1.25) / 6) * Math.PI * 2];
    pos.push(0, H + 1, 0, Math.sin(c) * 3.3, H - 0.6 - (i % 2), Math.cos(c) * 3.3, Math.sin(a) * 3.3, H - 0.6 - (i % 2), Math.cos(a) * 3.3);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  b.add(g, tint(0x5b7334, 0.95));
  return b.build()!;
}

/** A frond with three segments (for distant palms). */
function frondCoarse(builder: GeoBuilder, len: number, droop: number, yaw: number, pitch: number, top: number, cx: number, color: Color): void {
  const segs = 3;
  const pos: number[] = [];
  const dir = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const side = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const pts: Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = pitch - droop * t * t;
    pts.push(new Vector3(cx, top, 0).addScaledVector(dir, Math.cos(a) * len * t).add(new Vector3(0, Math.sin(a) * len * t, 0)));
  }
  for (let i = 0; i < segs; i++) {
    const w0 = 0.6 * Math.sin(Math.PI * Math.min(1, (i / segs) * 1.1 + 0.1));
    const w1 = 0.6 * Math.sin(Math.PI * Math.min(1, ((i + 1) / segs) * 1.1 + 0.1));
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const e0 = p0.clone().addScaledVector(side, w0);
    const e1 = p1.clone().addScaledVector(side, w1);
    const f0 = p0.clone().addScaledVector(side, -w0);
    const f1 = p1.clone().addScaledVector(side, -w1);
    pos.push(f0.x, f0.y, f0.z, e0.x, e0.y, e0.z, f1.x, f1.y, f1.z, f1.x, f1.y, f1.z, e0.x, e0.y, e0.z, e1.x, e1.y, e1.z);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  builder.add(g, color);
}

function buildAcacia(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const trunk = 0x4f3d2c;
  b.cylinder(0, 0.9, 0, 0.13, 0.19, 1.8, 6, trunk);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rand();
    b.cylinder(Math.cos(a) * 0.5, 2.2, Math.sin(a) * 0.5, 0.06, 0.1, 1.4, 5, trunk, a, 0, 0.55);
  }
  for (let i = 0; i < 7; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 1.8;
    const g = new IcosahedronGeometry(1, 1);
    const p = g.getAttribute('position');
    const rough = perPoint(g, rand);
    for (let k = 0; k < p.count; k++) {
      const j = 0.8 + rough(k) * 0.4;
      p.setXYZ(k, p.getX(k) * j, p.getY(k) * j, p.getZ(k) * j);
    }
    smoothNormals(g);
    g.scale(1.0 + rand() * 0.6, 0.36 + rand() * 0.2, 0.9 + rand() * 0.6);
    g.translate(Math.cos(a) * r, 2.75 + rand() * 0.5 - r * 0.08, Math.sin(a) * r);
    b.add(g, tint([0x5f6836, 0x69713c, 0x565f30][i % 3], 0.85 + rand() * 0.3));
  }
  return b.build()!;
}

function buildShrub(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  for (let i = 0; i < 6; i++) {
    const g = new IcosahedronGeometry(0.22 + rand() * 0.16, 1);
    const p = g.getAttribute('position');
    const rough = perPoint(g, rand);
    for (let k = 0; k < p.count; k++) {
      const j = 0.75 + rough(k) * 0.5;
      p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 0.7, p.getZ(k) * j);
    }
    smoothNormals(g);
    const a = (i / 6) * Math.PI * 2 + rand();
    const r = 0.15 + rand() * 0.35;
    g.translate(Math.cos(a) * r, 0.18 + rand() * 0.28, Math.sin(a) * r);
    b.add(g, tint([0x8c8a5e, 0x7a7c50, 0x9a9268, 0x84874f][i % 4], 0.9 + rand() * 0.3));
  }
  return b.build()!;
}

function buildTuft(seed: number, tall: number, color: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  for (let i = 0; i < 6; i++) {
    const a = rand() * 6.28;
    b.cylinder(Math.cos(a) * 0.08, tall / 2, Math.sin(a) * 0.08, 0.004, 0.03, tall * (0.7 + rand() * 0.5), 3, tint(color, 0.85 + rand() * 0.3), a, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5, true);
  }
  return b.build()!;
}

function buildBoulder(seed: number, detail = 1): BufferGeometry {
  const g = new IcosahedronGeometry(1, detail);
  g.deleteAttribute('uv');
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const n = 0.78 + 0.38 * worldNoise.noise(p.getX(i) * 1.6 + seed, p.getZ(i) * 1.6 + p.getY(i) * 1.2);
    p.setXYZ(i, p.getX(i) * n, p.getY(i) * n * 0.62, p.getZ(i) * n);
  }
  smoothNormals(g);
  g.setAttribute('color', new BufferAttribute(new Float32Array(p.count * 3).fill(0.95), 3));
  return g;
}

interface Placement {
  x: number;
  z: number;
  s: number;
  yaw: number;
}

/** The palms of one square of land: from afar they are drawn together, from near each by its own distance. */
interface Orchard {
  x: number;
  z: number;
  /** How far its palms stand from its middle. */
  r: number;
  palms: number[];
  coarse: InstancedMesh;
  mark: InstancedMesh;
}
const SQUARE = 300;

export class Vegetation implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  private readonly plantMat: MeshStandardMaterial;
  private readonly stiffMat: MeshStandardMaterial;
  private readonly rockMat: MeshStandardMaterial;
  private readonly geometries: BufferGeometry[] = [];
  private readonly meshes: InstancedMesh[] = [];
  private palms: Placement[] = [];
  private palmMatrices: Matrix4[] = [];
  private readonly orchards: Orchard[] = [];
  private palmNear: InstancedMesh[] = [];
  private palmFar!: InstancedMesh;
  private nearRadius = 220;
  /** Beyond this palms are only marks. */
  private coarseRadius = 700;
  private readonly lodAt = new Vector3(1e9, 0, 0);
  /** What is built, in squares of 40 m: middle, radius to keep clear. */
  private readonly built = new Map<number, Array<readonly [number, number, number]>>();

  constructor(opts: VegetationOptions) {
    this.object.name = 'vegetation';
    const q = opts.quality;
    const U = opts.uniforms;
    const plant = (stiff: number) => {
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: DoubleSide });
      patchSurface(m, {
        uniforms: U,
        key: `bt-plant-${stiff}`,
        functions: '',
        albedo: 'thAlbedo = vec3(0.9 + 0.18 * bt_vnoise(vThWorld * 1.7));',
        bumpScale: 0,
        detailOctaves: 1,
        vertexHeader: `#define SWAY_STIFF ${stiff.toFixed(4)}`,
        vertexBody: SWAY,
        dustAmount: 0.55,
      });
      return m;
    };
    this.plantMat = plant(0.0032);
    this.stiffMat = plant(0.011);
    this.rockMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 });
    patchSurface(this.rockMat, {
      uniforms: U,
      key: 'bt-basalt',
      functions: BASALT_GLSL,
      albedo: 'float hh; thAlbedo = bt_basalt(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.9,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
    });

    const rand = mulberry32(2027);
    const density = q.vegetationDensity;

    for (const h of HOUSES) if (h.near) this.keepClear(h.x, h.z, Math.hypot(h.halfX, h.halfZ) + (h.yard ? h.yard + 1 : 2));
    for (const f of FORTS) this.keepClear(f.x, f.z, f.size * 1.6 + 3);

    // ---- Palms: in rows in the walled gardens of the map ---------------------------------
    const palms: Placement[] = [];
    for (const g of GARDENS) {
      const c = Math.cos(g.yaw);
      const sn = Math.sin(g.yaw);
      const step = (g.near ? 6.2 : 7.6) + rand() * 0.8;
      const [across, along] = [g.w - 7, g.d - 7];
      const skip = 1 - (g.near ? 0.9 : 0.8) * density;
      for (let u = -across / 2; u <= across / 2; u += step) {
        for (let v = -along / 2; v <= along / 2; v += step) {
          const [ju, jv] = [(rand() - 0.5) * 1.6, (rand() - 0.5) * 1.6];
          if (rand() < skip) continue;
          const lx = u + ju;
          const lz = v + jv;
          palms.push({ x: g.x + lx * c + lz * sn, z: g.z - lx * sn + lz * c, s: 0.8 + rand() * 0.5, yaw: rand() * 6.28 });
        }
      }
    }
    // A few single palms by the houses.
    const near = HOUSES.filter((h) => h.near);
    const single: Placement[] = [];
    for (let i = 0; i < 3000 && single.length < Math.round(70 * density); i++) {
      const h = near[Math.floor(rand() * near.length)];
      const a = rand() * Math.PI * 2;
      const r = Math.hypot(h.halfX, h.halfZ) + h.yard + 4 + rand() * 7;
      const [x, z] = [h.x + Math.cos(a) * r, h.z + Math.sin(a) * r];
      if (!this.clear(x, z, 2) || groveMask(x, z) > 0.05 || single.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 64)) continue;
      single.push({ x, z, s: 0.8 + rand() * 0.5, yaw: rand() * 6.28 });
    }
    palms.push(...single);
    this.palms = palms;
    this.nearRadius = q.level === 'low' ? 110 : q.level === 'medium' ? 170 : 240;
    this.coarseRadius = q.level === 'low' ? 420 : q.level === 'medium' ? 700 : 1000;
    // Full palms near the viewer, coarse ones beyond, and marks as far as the horizon.
    const nearGeos = [buildPalm(1), buildPalm(2), buildPalm(3)];
    const farGeo = buildPalmFar(9);
    const markGeo = buildPalmMark();
    this.geometries.push(...nearGeos, farGeo, markGeo);
    const up = new Vector3(0, 1, 0);
    const grounds = palms.map((p) => (beyondPlay(p.x, p.z) < 60 ? terrainHeight : reckonHeight)(p.x, p.z));
    this.palmMatrices = palms.map((p, i) => new Matrix4().compose(new Vector3(p.x, grounds[i] - 0.1, p.z), new Quaternion().setFromAxisAngle(up, p.yaw), new Vector3(p.s, p.s, p.s)));
    const squares = new Map<string, number[]>();
    palms.forEach((p, i) => {
      const key = `${Math.floor(p.x / SQUARE)},${Math.floor(p.z / SQUARE)}`;
      const list = squares.get(key);
      if (list) list.push(i);
      else squares.set(key, [i]);
    });
    for (const list of squares.values()) {
      const x = list.reduce((sum, i) => sum + palms[i].x, 0) / list.length;
      const z = list.reduce((sum, i) => sum + palms[i].z, 0) / list.length;
      const coarse = this.orchard(farGeo, list);
      const mark = this.orchard(markGeo, list);
      // Both show the same palms.
      mark.instanceMatrix = coarse.instanceMatrix;
      this.orchards.push({ x, z, r: Math.max(...list.map((i) => Math.hypot(palms[i].x - x, palms[i].z - z))), palms: list, coarse, mark });
    }
    // As many as ever stand near the viewer at once.
    let most = 1;
    for (const o of this.orchards) most = Math.max(most, this.orchards.reduce((sum, b) => sum + (Math.hypot(b.x - o.x, b.z - o.z) < this.nearRadius + b.r + o.r ? b.palms.length : 0), 0));
    const pool = (g: BufferGeometry): InstancedMesh => {
      const m = new InstancedMesh(g, this.plantMat, most);
      m.count = 0;
      m.receiveShadow = true;
      m.frustumCulled = false;
      this.meshes.push(m);
      this.object.add(m);
      return m;
    };
    this.palmNear = nearGeos.map(pool);
    for (const m of this.palmNear) m.castShadow = q.level === 'high';
    this.palmFar = pool(farGeo);
    const crowns = [1, 2, 3].map((seed) => palmHeight(mulberry32(seed)));
    palms.forEach((p, i) => {
      if (beyondPlay(p.x, p.z) > 60) return;
      const g = grounds[i];
      const H = crowns[i % 3];
      this.obstacles.push(
        { kind: 'circle', x: p.x, z: p.z, r: 0.28 * p.s + 0.05, top: g + H * p.s },
        { kind: 'circle', x: p.x, z: p.z, r: 3.8 * p.s, from: g + (H - 4.1) * p.s, top: g + (H + 1.7) * p.s },
      );
    });

    // ---- Acacias, shrubs and grass on the plain ------------------------------------------
    const acacias: Placement[] = [];
    for (let i = 0; i < 4000 && acacias.length < Math.round(110 * density) + 14; i++) {
      const [x, z] = this.anywhere(rand);
      if (!this.clear(x, z, 6) || harraMask(x, z) > 0.3) continue;
      if (acacias.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 900)) continue;
      acacias.push({ x, z, s: 0.8 + rand() * 0.5, yaw: rand() * 6.28 });
    }
    const acaciaGeos = [buildAcacia(11), buildAcacia(12)];
    this.geometries.push(...acaciaGeos);
    acaciaGeos.forEach((g, k) => {
      const list = acacias.filter((_, i) => i % 2 === k);
      this.addInstances(g, this.stiffMat, list, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.05, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s, p.s)), q.shadows);
    });
    // The boughs spread low: one walks round a young tree, and under a tall one.
    for (const p of acacias) {
      const g = terrainHeight(p.x, p.z) - 0.05;
      this.obstacles.push(
        { kind: 'circle', x: p.x, z: p.z, r: 0.22 * p.s + 0.03, top: g + 2 * p.s },
        { kind: 'circle', x: p.x, z: p.z, r: 1.05 * p.s, from: g + 1.5 * p.s, top: g + 3 * p.s },
        { kind: 'circle', x: p.x, z: p.z, r: 3.4 * p.s, from: g + 2.15 * p.s, top: g + 3.9 * p.s },
      );
    }

    const shrubs: Placement[] = [];
    for (let i = 0; i < 12000 && shrubs.length < Math.round(1300 * density) + 100; i++) {
      const [x, z] = this.anywhere(rand);
      if (!this.clear(x, z, 1.4)) continue;
      shrubs.push({ x, z, s: 0.55 + rand() * 0.8, yaw: rand() * 6.28 });
    }
    const shrubGeo = buildShrub(21);
    this.geometries.push(shrubGeo);
    this.addInstances(shrubGeo, this.stiffMat, shrubs, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.1, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s * 0.85, p.s)), false);

    // What is lower than the knee is stepped over; the others one walks round.
    for (const p of shrubs) if (p.s > 0.7) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.6 * p.s, top: terrainHeight(p.x, p.z) + 0.52 * p.s });

    const tufts: Placement[] = [];
    const green = GARDENS.filter((g) => g.near && (Math.hypot(g.x - SETTLEMENT.center[0], g.z - SETTLEMENT.center[1]) < 480 || Math.hypot(g.x - STRONGHOLDS.center[0], g.z - STRONGHOLDS.center[1]) < 420 || Math.hypot(g.x, g.z) < 1300));
    for (let i = 0; i < 12000 && tufts.length < Math.round(1300 * density); i++) {
      // Grass in the gardens and beside their walls.
      const g = green[Math.floor(rand() * green.length)];
      const x = g.x + (rand() - 0.5) * (g.w + 6);
      const z = g.z + (rand() - 0.5) * (g.d + 6);
      if (!this.clear(x, z, 0.6)) continue;
      tufts.push({ x, z, s: 0.7 + rand() * 0.7, yaw: rand() * 6.28 });
    }
    const tuftGeo = buildTuft(32, 0.55, 0x8a8a4c);
    this.geometries.push(tuftGeo);
    this.addInstances(tuftGeo, this.plantMat, tufts, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.02, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s, p.s)), false);
    this.meshes[this.meshes.length - 1].name = 'grass';

    // ---- Basalt boulders --------------------------------------------------------------
    const stones: Placement[] = [];
    // On the lava to the east and beside the strongholds, on Mount Sal' and on Dhubab.
    for (const [[cx, cz], reach, many] of [[[1420, -240], 440, 560], [STRONGHOLDS.center, 420, 640], [SAL.center, 400, 460], [DHUBAB.center, 52, 40]] as ReadonlyArray<readonly [readonly [number, number], number, number]>) {
      const enough = stones.length + Math.round(many * density) + 30;
      for (let i = 0; i < 9000 && stones.length < enough; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * reach;
        const [x, z] = [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
        if (rand() > Math.max(harraMask(x, z), hillAt(x, z) * 0.6)) continue;
        if (!this.clear(x, z, 1.5, true)) continue;
        stones.push({ x, z, s: 0.3 + rand() * rand() * 2.4, yaw: rand() * 6.28 });
      }
    }
    // Large stones get the finer shape; small ones (most of them) a coarse one.
    const stoneGeos = [buildBoulder(3), buildBoulder(17), buildBoulder(5, 0), buildBoulder(23, 0)];
    this.geometries.push(...stoneGeos);
    stoneGeos.forEach((g, k) => {
      const list = stones.filter((p, i) => (k < 2 ? p.s >= 0.9 : p.s < 0.9) && i % 2 === k % 2);
      this.addInstances(g, this.rockMat, list, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) + p.s * 0.12, p.z), new Quaternion().setFromAxisAngle(new Vector3(0.3, 1, 0.2).normalize(), p.yaw), new Vector3(p.s, p.s, p.s)), q.shadows);
    });
    for (const p of stones) if (p.s > 0.5) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: p.s * 1.08, top: terrainHeight(p.x, p.z) + p.s * 0.75 });
  }

  /** Somewhere on the land one can walk over. */
  private anywhere(rand: () => number): readonly [number, number] {
    for (;;) {
      const [x, z] = [-1250 + rand() * 5700, -950 + rand() * 4850];
      if (beyondPlay(x, z) < 40) return [x, z];
    }
  }

  private keepClear(x: number, z: number, r: number): void {
    const key = Math.floor(x / 40) * 4096 + Math.floor(z / 40);
    const list = this.built.get(key);
    if (list) list.push([x, z, r]);
    else this.built.set(key, [[x, z, r]]);
  }

  /** True if (x, z) is free for a plant of radius r (away from structures, the trench, tracks and camps). */
  private clear(x: number, z: number, r: number, rocky = false): boolean {
    // The trench corridor and the space either side of it.
    if (x > TRENCH.x0 - 10 && x < TRENCH.x1 + 10) {
      const d = trenchDistance(x, z);
      if (d > -28 - r && d < 34 + r) return false;
    }
    if (!rocky && (harraMask(x, z) > 0.4 || hillAt(x, z) > 0.2)) return false;
    if (bedEdge(x, z) < 6 + r || wayAt(x, z) < 1.4 + r) return false;
    if (Math.abs(x - MOSQUE.center[0]) < MOSQUE.halfX + 6 + r && Math.abs(z - MOSQUE.center[1]) < MOSQUE.halfZ + 6 + r) return false;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [bx, bz, br] of this.built.get((Math.floor(x / 40) + i) * 4096 + Math.floor(z / 40) + j) ?? []) if (Math.hypot(x - bx, z - bz) < br + r) return false;
    const S = STRONGHOLDS;
    if (Math.hypot(x - S.center[0], z - S.center[1]) < Math.max(S.halfX, S.halfZ) * 1.25 + r) return false;
    for (const p of PATHS) {
      for (let i = 0; i < p.length - 1; i++) {
        if (distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]) < 2.4 + r) return false;
      }
    }
    const C = BELIEVERS_CAMP;
    if (Math.abs(x - C.center[0]) < C.halfX + 10 + r && Math.abs(z - C.center[1]) < C.halfZ + 12 + r) return false;
    for (const cp of [QURAYSH_CAMP, GHATAFAN_CAMP]) if (Math.hypot(x - cp.center[0], z - cp.center[1]) < cp.radius * 1.3 + r) return false;
    return true;
  }

  /** The palms of one square in one degree of detail. */
  private orchard(geo: BufferGeometry, list: readonly number[]): InstancedMesh {
    const mesh = new InstancedMesh(geo, this.plantMat, list.length);
    list.forEach((k, i) => mesh.setMatrixAt(i, this.palmMatrices[k]));
    mesh.computeBoundingSphere();
    mesh.visible = false;
    this.meshes.push(mesh);
    this.object.add(mesh);
    return mesh;
  }

  private addInstances(geo: BufferGeometry, mat: MeshStandardMaterial, list: readonly Placement[], matrix: (p: Placement, m: Matrix4) => void, shadows: boolean): void {
    if (!list.length) return;
    const mesh = new InstancedMesh(geo, mat, list.length);
    const m = new Matrix4();
    list.forEach((p, i) => {
      matrix(p, m);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    this.meshes.push(mesh);
    this.object.add(mesh);
  }

  /** Chooses again how finely each palm is drawn when the viewer has moved. */
  update(ctx: FrameContext): void {
    const cam = ctx.camera.position;
    if (this.lodAt.distanceToSquared(cam) < 15 * 15) return;
    this.lodAt.copy(cam);
    const r2 = this.nearRadius * this.nearRadius;
    const counts = [0, 0, 0];
    let far = 0;
    for (const o of this.orchards) {
      const d = Math.hypot(o.x - cam.x, o.z - cam.z);
      const each = d < this.nearRadius + o.r;
      o.coarse.visible = !each && d < this.coarseRadius;
      o.mark.visible = !each && !o.coarse.visible;
      if (!each) continue;
      for (const i of o.palms) {
        const p = this.palms[i];
        if ((p.x - cam.x) ** 2 + (p.z - cam.z) ** 2 < r2) {
          const k = i % 3;
          this.palmNear[k].setMatrixAt(counts[k]++, this.palmMatrices[i]);
        } else {
          this.palmFar.setMatrixAt(far++, this.palmMatrices[i]);
        }
      }
    }
    this.palmNear.forEach((m, k) => {
      m.count = counts[k];
      m.instanceMatrix.needsUpdate = true;
    });
    this.palmFar.count = far;
    this.palmFar.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.meshes) m.dispose();
    this.plantMat.dispose();
    this.stiffMat.dispose();
    this.rockMat.dispose();
    this.object.clear();
  }
}

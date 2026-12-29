/**
 * Plants and loose stones, all instanced:
 *   - date palms in the groves around the settlement and the strongholds,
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
  FORTS,
  GHATAFAN_CAMP,
  GROVES,
  HOUSES,
  MOSQUE,
  PATHS,
  QURAYSH_CAMP,
  SAL,
  STRONGHOLDS,
  TRENCH,
  WORLD,
} from './layout';
import { harraMask, salRadius, terrainHeight, trenchDistance } from './terrainHeight';
import { groveMask } from './Terrain';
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

function buildPalm(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const H = 7 + rand() * 3;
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
  private palmNear: InstancedMesh[] = [];
  private palmFar!: InstancedMesh;
  private nearRadius = 220;
  private readonly lodAt = new Vector3(1e9, 0, 0);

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

    // ---- Palms: orchards (walled plots of trees in rows) around the town ----------------
    const palms: Placement[] = [];
    const cell = new Map<number, Placement[]>();
    const tooClose = (x: number, z: number, gap: number) => {
      const cx = Math.floor(x / 8);
      const cz = Math.floor(z / 8);
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          for (const p of cell.get((cx + i) * 10000 + cz + j) ?? []) if ((p.x - x) ** 2 + (p.z - z) ** 2 < gap * gap) return true;
        }
      }
      return false;
    };
    const addPalm = (x: number, z: number) => {
      const p = { x, z, s: 0.8 + rand() * 0.5, yaw: rand() * 6.28 };
      palms.push(p);
      const k = Math.floor(x / 8) * 10000 + Math.floor(z / 8);
      const list = cell.get(k);
      if (list) list.push(p);
      else cell.set(k, [p]);
    };
    const palmTarget = Math.round(1700 * density);
    for (let plot = 0; plot < 400 && palms.length < palmTarget; plot++) {
      const g = GROVES[Math.floor(rand() * GROVES.length)];
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const px = g.c[0] + Math.cos(a) * r * g.rx;
      const pz = g.c[1] + Math.sin(a) * r * g.rz;
      if (groveMask(px, pz) < 0.5) continue;
      const w = 26 + rand() * 30;
      const d = 22 + rand() * 26;
      const yaw = (rand() - 0.5) * 0.5;
      const c = Math.cos(yaw);
      const sn = Math.sin(yaw);
      const step = 5.6 + rand() * 1.2;
      for (let u = -w / 2; u <= w / 2; u += step) {
        for (let v = -d / 2; v <= d / 2; v += step) {
          if (rand() < 0.12) continue;
          const lx = u + (rand() - 0.5) * 1.6;
          const lz = v + (rand() - 0.5) * 1.6;
          const x = px + lx * c + lz * sn;
          const z = pz - lx * sn + lz * c;
          if (!this.clear(x, z, 2.5) || tooClose(x, z, 4.4)) continue;
          addPalm(x, z);
        }
      }
    }
    // A few single palms by the houses.
    for (let i = 0; i < 3000 && palms.length < palmTarget + 60; i++) {
      const h = HOUSES[Math.floor(rand() * HOUSES.length)];
      const a = rand() * Math.PI * 2;
      const x = h.x + Math.cos(a) * (Math.max(h.halfX, h.halfZ) + 6 + rand() * 6);
      const z = h.z + Math.sin(a) * (Math.max(h.halfX, h.halfZ) + 6 + rand() * 6);
      if (!this.clear(x, z, 2) || tooClose(x, z, 6)) continue;
      addPalm(x, z);
    }
    this.palms = palms;
    // Two levels of detail per variant: full palms near the viewer, coarse ones beyond.
    const nearGeos = [buildPalm(1), buildPalm(2), buildPalm(3)];
    const farGeo = buildPalmFar(9);
    this.geometries.push(...nearGeos, farGeo);
    this.palmNear = nearGeos.map((g) => {
      const m = new InstancedMesh(g, this.plantMat, Math.max(1, palms.length));
      m.count = 0;
      m.castShadow = q.level === 'high';
      m.receiveShadow = true;
      m.frustumCulled = false;
      this.meshes.push(m);
      this.object.add(m);
      return m;
    });
    this.palmFar = new InstancedMesh(farGeo, this.plantMat, Math.max(1, palms.length));
    this.palmFar.count = 0;
    this.palmFar.receiveShadow = true;
    this.palmFar.frustumCulled = false;
    this.meshes.push(this.palmFar);
    this.object.add(this.palmFar);
    this.palmMatrices = palms.map((p) =>
      new Matrix4().compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.1, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s, p.s)),
    );
    this.nearRadius = q.level === 'low' ? 140 : q.level === 'medium' ? 220 : 320;
    for (const p of palms) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.28 * p.s + 0.05 });

    // ---- Acacias, shrubs and grass on the plain ------------------------------------------
    const acacias: Placement[] = [];
    for (let i = 0; i < 2000 && acacias.length < Math.round(70 * density) + 10; i++) {
      const x = (rand() * 2 - 1) * 1050;
      const z = -1000 + rand() * 1300;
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
    for (const p of acacias) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.22 * p.s });

    const shrubs: Placement[] = [];
    for (let i = 0; i < 9000 && shrubs.length < Math.round(700 * density) + 60; i++) {
      const x = (rand() * 2 - 1) * 1100;
      const z = -1100 + rand() * 1500;
      if (Math.hypot(x, z) > WORLD.playRadius + 80) continue;
      if (!this.clear(x, z, 1.4)) continue;
      shrubs.push({ x, z, s: 0.55 + rand() * 0.8, yaw: rand() * 6.28 });
    }
    const shrubGeo = buildShrub(21);
    this.geometries.push(shrubGeo);
    this.addInstances(shrubGeo, this.stiffMat, shrubs, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.1, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s * 0.85, p.s)), false);

    const tufts: Placement[] = [];
    for (let i = 0; i < 12000 && tufts.length < Math.round(800 * density); i++) {
      // Grass mostly in and around the groves and along the tracks.
      const g = GROVES[Math.floor(rand() * GROVES.length)];
      const a = rand() * 6.28;
      const r = Math.sqrt(rand()) * 1.1;
      const x = g.c[0] + Math.cos(a) * r * g.rx;
      const z = g.c[1] + Math.sin(a) * r * g.rz;
      if (!this.clear(x, z, 0.6)) continue;
      tufts.push({ x, z, s: 0.7 + rand() * 0.7, yaw: rand() * 6.28 });
    }
    const tuftGeo = buildTuft(32, 0.55, 0x8a8a4c);
    this.geometries.push(tuftGeo);
    this.addInstances(tuftGeo, this.plantMat, tufts, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.02, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s, p.s)), false);

    // ---- Basalt boulders --------------------------------------------------------------
    const stones: Placement[] = [];
    for (let i = 0; i < 30000 && stones.length < Math.round(1500 * density) + 200; i++) {
      const x = (rand() * 2 - 1) * 1150;
      const z = -700 + rand() * 1900;
      if (Math.hypot(x, z) > WORLD.terrainRadius - 40) continue;
      const h = harraMask(x, z);
      const sal = 1 - Math.min(1, Math.max(0, (salRadius(x, z) - 0.6) / 0.6));
      const p = Math.max(h, sal * 0.6);
      if (rand() > p) continue;
      if (!this.clear(x, z, 1.5, true)) continue;
      stones.push({ x, z, s: 0.3 + rand() * rand() * 2.4, yaw: rand() * 6.28 });
    }
    // Large stones get the finer shape; small ones (most of them) a coarse one.
    const stoneGeos = [buildBoulder(3), buildBoulder(17), buildBoulder(5, 0), buildBoulder(23, 0)];
    this.geometries.push(...stoneGeos);
    stoneGeos.forEach((g, k) => {
      const list = stones.filter((p, i) => (k < 2 ? p.s >= 0.9 : p.s < 0.9) && i % 2 === k % 2);
      this.addInstances(g, this.rockMat, list, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) + p.s * 0.12, p.z), new Quaternion().setFromAxisAngle(new Vector3(0.3, 1, 0.2).normalize(), p.yaw), new Vector3(p.s, p.s, p.s)), q.shadows);
    });
    for (const p of stones) if (p.s > 0.7) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: p.s * 0.8 });
  }

  /** True if (x, z) is free for a plant of radius r (away from structures, the trench, tracks and camps). */
  private clear(x: number, z: number, r: number, rocky = false): boolean {
    if (Math.hypot(x, z) > WORLD.terrainRadius) return false;
    // The trench corridor and the space either side of it.
    if (x > TRENCH.x0 - 10 && x < TRENCH.x1 + 10) {
      const d = trenchDistance(x, z);
      if (d > -28 - r && d < 34 + r) return false;
    }
    if (!rocky && harraMask(x, z) > 0.4) return false;
    if (!rocky && salRadius(x, z) < 1.05) return false;
    if (Math.abs(x - MOSQUE.center[0]) < MOSQUE.halfX + 6 + r && Math.abs(z - MOSQUE.center[1]) < MOSQUE.halfZ + 6 + r) return false;
    for (const h of HOUSES) if (Math.hypot(x - h.x, z - h.z) < Math.max(h.halfX, h.halfZ) * 1.45 + (h.yard ? 9 : 2) + r) return false;
    for (const f of FORTS) if (Math.hypot(x - f.x, z - f.z) < f.size * 1.6 + 4 + r) return false;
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
    if (Math.hypot(x - SAL.center[0], z - (SAL.center[1] - SAL.rz)) < 8 + r) return false;
    return true;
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

  /** Re-sorts the palms into near (full) and far (coarse) meshes when the viewer has moved. */
  update(ctx: FrameContext): void {
    const cam = ctx.camera.position;
    if (this.lodAt.distanceToSquared(cam) < 15 * 15) return;
    this.lodAt.copy(cam);
    const r2 = this.nearRadius * this.nearRadius;
    const counts = [0, 0, 0];
    let far = 0;
    this.palms.forEach((p, i) => {
      const d2 = (p.x - cam.x) ** 2 + (p.z - cam.z) ** 2;
      if (d2 < r2) {
        const k = i % 3;
        this.palmNear[k].setMatrixAt(counts[k]++, this.palmMatrices[i]);
      } else {
        this.palmFar.setMatrixAt(far++, this.palmMatrices[i]);
      }
    });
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

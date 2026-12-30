/**
 * Plants and loose stones, all instanced:
 *   - date palms with hanging fruit clusters in the gardens and around the well
 *     ("heavy-sheathed palm-trees", 26:148),
 *   - umbrella acacias and low shrubs on the pasture (where she grazes),
 *   - reeds and grass at the spring and along the field edges,
 *   - boulders scattered at the foot of the rocks.
 * Crowns sway in the wind (uWind) and shake with the ground (uQuake).
 */
import type {
  Color} from 'three';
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
} from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { distToSegment, mulberry32 } from '../core/math';
import { worldNoise } from '../core/noise';
import { CAMEL_ROUTE, CAMEL_STOPS, EXODUS_ROUTE, FIELDS, FOLD, GROVE, HOUSES, PASTURE, PATHS, SPRING, SQUARE, WELL } from './layout';
import { MASSIF_SHAPES, terrainHeight } from './terrainHeight';
import { fieldMask } from './Terrain';
import { GeoBuilder, tint } from './geo';
import { ROCK_GLSL, patchSurface } from './shaders';
import { perPoint, smoothNormals } from '../gfx/whole';

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const SWAY = /* glsl */ `
#ifdef USE_INSTANCING
vec2 thBase = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
#else
vec2 thBase = vec2(0.0);
#endif
float thH = max(transformed.y, 0.0);
float thK = thH * thH * SWAY_STIFF;
float thPh = uTime * 1.3 + thBase.x * 0.07 + thBase.y * 0.05;
transformed.x += thK * (0.6 * uWind.x + 0.25 * sin(thPh) * length(uWind) + uQuake * 0.4 * sin(uTime * 23.0 + thBase.x));
transformed.z += thK * (0.6 * uWind.y + 0.25 * cos(thPh * 0.8) * length(uWind) + uQuake * 0.4 * sin(uTime * 19.0 + thBase.y));
`;

/** Curved palm frond: rachis plus leaflets in a shallow V, as one strip. */
function frond(builder: GeoBuilder, len: number, droop: number, yaw: number, pitch: number, top: number, color: Color): void {
  const segs = 7;
  const pos: number[] = [];
  const col: number[] = [];
  const dir = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const side = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const pts: Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = pitch - droop * t * t;
    pts.push(new Vector3(0, top, 0).addScaledVector(dir, Math.cos(a) * len * t).add(new Vector3(0, Math.sin(a) * len * t, 0)));
  }
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const w0 = 0.55 * Math.sin(Math.PI * Math.min(1, t0 * 1.1 + 0.08));
    const w1 = 0.55 * Math.sin(Math.PI * Math.min(1, t1 * 1.1 + 0.08));
    const p0 = pts[i];
    const p1 = pts[i + 1];
    for (const s of [-1, 1]) {
      // Leaflets angle slightly upward from the rachis (V cross-section).
      const e0 = p0.clone().addScaledVector(side, s * w0).add(new Vector3(0, w0 * 0.25, 0));
      const e1 = p1.clone().addScaledVector(side, s * w1).add(new Vector3(0, w1 * 0.25, 0));
      pos.push(p0.x, p0.y, p0.z, e0.x, e0.y, e0.z, p1.x, p1.y, p1.z);
      pos.push(p1.x, p1.y, p1.z, e0.x, e0.y, e0.z, e1.x, e1.y, e1.z);
      for (let k = 0; k < 6; k++) col.push(color.r, color.g, color.b);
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
  const H = 8;
  const segs = 10;
  // Trunk with a slight lean and ring bands.
  let x = 0;
  const z = 0;
  const lean = 0.03 + rand() * 0.04;
  for (let i = 0; i < segs; i++) {
    const y = (i + 0.5) * (H / segs);
    const r = 0.23 - (i / segs) * 0.06;
    x += lean * (H / segs) * (i / segs);
    b.cylinder(x, y, z, r * 0.96, r, H / segs + 0.02, 7, tint(i % 2 ? 0x6e5a44 : 0x5d4b39, 0.95 + rand() * 0.1));
  }
  // Fronds.
  const green = [0x5d7536, 0x6b8340, 0x536b30];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const yaw = (i / n) * Math.PI * 2 + rand() * 0.3;
    const pitch = 0.45 + rand() * 0.55;
    frond(b, 3.4 + rand() * 0.8, 1.4 + rand() * 0.6, yaw, pitch, H + 0.1, tint(green[i % 3], 0.9 + rand() * 0.2));
  }
  for (let i = 0; i < 4; i++) {
    frond(b, 2.6, 0.6, rand() * 6.28, -1.0 - rand() * 0.3, H - 0.2, tint(0x8a6d45, 0.9 + rand() * 0.2));
  }
  // Date clusters hanging under the crown.
  for (let i = 0; i < 4; i++) {
    const a = rand() * 6.28;
    const g = new IcosahedronGeometry(0.28, 1);
    g.scale(1, 1.5, 1);
    g.translate(x + Math.cos(a) * 0.45, H - 0.75, z + Math.sin(a) * 0.45);
    b.add(g, tint(i % 2 ? 0xb5672c : 0x9c4f22));
  }
  b.cylinder(x, H + 0.05, z, 0.25, 0.2, 0.5, 7, 0x6b5a3a);
  const g = b.build()!;
  // Move the crown to the top of the leaning trunk (x offset already applied to trunk).
  return g;
}

function buildAcacia(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const trunk = 0x4f3d2c;
  b.cylinder(0, 0.9, 0, 0.14, 0.2, 1.8, 6, trunk);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rand();
    b.cylinder(Math.cos(a) * 0.55, 2.3, Math.sin(a) * 0.55, 0.06, 0.11, 1.5, 5, trunk, a, 0, 0.55);
  }
  // An umbrella-shaped crown built from several irregular clumps at slightly different heights.
  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 2.0;
    const g = new IcosahedronGeometry(1, 1);
    const p = g.getAttribute('position');
    const rough = perPoint(g, rand);
    for (let k = 0; k < p.count; k++) {
      const j = 0.8 + rough(k) * 0.4;
      p.setXYZ(k, p.getX(k) * j, p.getY(k) * j, p.getZ(k) * j);
    }
    smoothNormals(g);
    g.scale(1.0 + rand() * 0.6, 0.38 + rand() * 0.2, 0.9 + rand() * 0.6);
    g.translate(Math.cos(a) * r, 2.85 + rand() * 0.55 - r * 0.08, Math.sin(a) * r);
    b.add(g, tint([0x5c6834, 0x67733b, 0x535f2e][i % 3], 0.85 + rand() * 0.3));
  }
  return b.build()!;
}

function buildShrub(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  // A low, open desert shrub: several irregular clumps and a few bare twigs.
  const n = 7;
  for (let i = 0; i < n; i++) {
    const g = new IcosahedronGeometry(0.22 + rand() * 0.16, 1);
    const p = g.getAttribute('position');
    const rough = perPoint(g, rand);
    for (let k = 0; k < p.count; k++) {
      const j = 0.75 + rough(k) * 0.5;
      p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 0.7, p.getZ(k) * j);
    }
    smoothNormals(g);
    const a = (i / n) * Math.PI * 2 + rand();
    const r = 0.15 + rand() * 0.35;
    g.translate(Math.cos(a) * r, 0.18 + rand() * 0.28, Math.sin(a) * r);
    b.add(g, tint([0x8c8c5e, 0x7a7d50, 0x9a9268, 0x84874f][i % 4], 0.9 + rand() * 0.3));
  }
  for (let i = 0; i < 5; i++) {
    const a = rand() * 6.28;
    b.cylinder(Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25, 0.006, 0.014, 0.6, 3, 0x5d4e3c, a, 0.5 + rand() * 0.4, 0.2);
  }
  return b.build()!;
}

function buildTuft(seed: number, tall: number, color: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  for (let i = 0; i < 7; i++) {
    const a = rand() * 6.28;
    b.cylinder(Math.cos(a) * 0.08, tall / 2, Math.sin(a) * 0.08, 0.004, 0.03, tall * (0.7 + rand() * 0.5), 3, tint(color, 0.85 + rand() * 0.3), a, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5);
  }
  return b.build()!;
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
  /** Shrub positions (the she-camel grazes among them). */
  readonly shrubs: Placement[] = [];
  private readonly plantMat: MeshStandardMaterial;
  private readonly stiffMat: MeshStandardMaterial;
  private readonly rockMat: MeshStandardMaterial;
  private readonly geometries: BufferGeometry[] = [];
  private readonly meshes: InstancedMesh[] = [];

  constructor(opts: VegetationOptions) {
    this.object.name = 'vegetation';
    const q = opts.quality;
    const U = opts.uniforms;
    const plant = (stiff: number) => {
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: DoubleSide });
      patchSurface(m, {
        uniforms: U,
        key: `th-plant-${stiff}`,
        functions: '',
        albedo: 'thAlbedo = vec3(0.9 + 0.18 * th_vnoise(vThWorld * 1.7));',
        bumpScale: 0,
        detailOctaves: 1,
        vertexHeader: `uniform vec2 uWind;\n#define SWAY_STIFF ${stiff.toFixed(4)}`,
        vertexBody: SWAY,
        dustAmount: 0.55,
      });
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (shader, renderer) => {
        shader.uniforms.uWind = U.uWind;
        prev.call(m, shader, renderer);
      };
      return m;
    };
    this.plantMat = plant(0.0035);
    this.stiffMat = plant(0.012);
    this.rockMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 });
    patchSurface(this.rockMat, {
      uniforms: U,
      key: 'th-rock',
      functions: ROCK_GLSL,
      albedo: 'float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.9,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
    });

    const rand = mulberry32(2024);
    const density = q.vegetationDensity;

    // ---- Palms ---------------------------------------------------------------
    const palms: Placement[] = [];
    const tryPalm = (x: number, z: number, minGap: number) => {
      if (!this.clear(x, z, 3)) return;
      if (fieldMask(x, z) > 0.05) return;
      for (const p of palms) if ((p.x - x) ** 2 + (p.z - z) ** 2 < minGap * minGap) return;
      palms.push({ x, z, s: 0.8 + rand() * 0.55, yaw: rand() * 6.28 });
    };
    const palmTarget = Math.round(150 * density);
    for (let i = 0; i < 4000 && palms.length < palmTarget; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * GROVE.radius;
      const x = GROVE.center[0] + Math.cos(a) * r;
      const z = GROVE.center[1] + Math.sin(a) * r * 0.9;
      // Denser along field edges and around the spring.
      const nearField = FIELDS.some((f) => Math.abs(x - f.x) < f.halfX + 6 && Math.abs(z - f.z) < f.halfZ + 6);
      const nearSpring = Math.hypot(x - SPRING.center[0], z - SPRING.center[1]) < SPRING.radius + 16;
      if (!nearField && !nearSpring && rand() > 0.45) continue;
      tryPalm(x, z, 5.5);
    }
    // A few palms around the well and the square.
    for (const [x, z] of [[27, 31], [44, 29], [41, 12], [-22, -18], [24, -20], [-26, 22], [52, 36]] as const) tryPalm(x, z, 3);
    const palmGeos = [buildPalm(1), buildPalm(2), buildPalm(3)];
    this.geometries.push(...palmGeos);
    palmGeos.forEach((g, k) => {
      const list = palms.filter((_, i) => i % palmGeos.length === k);
      this.addInstances(g, this.plantMat, list, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.1, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s, p.s)), q.shadows);
    });
    for (const p of palms) {
      const g = terrainHeight(p.x, p.z);
      this.obstacles.push(
        { kind: 'circle', x: p.x, z: p.z, r: 0.3 * p.s + 0.05, top: g + 8 * p.s },
        // The crown, with the dry fronds that hang from it.
        { kind: 'circle', x: p.x, z: p.z, r: 3.8 * p.s, from: g + 4.9 * p.s, top: g + 9.7 * p.s },
      );
    }

    // ---- Acacias and shrubs on the pasture and around the valley ------------------
    const acacias: Placement[] = [];
    for (let i = 0; i < 600 && acacias.length < Math.round(34 * density) + 6; i++) {
      const onPasture = i % 3 !== 0;
      const a = rand() * 6.28;
      const r = onPasture ? 18 + rand() * 60 : 120 + rand() * 260;
      const x = (onPasture ? PASTURE.center[0] : 0) + Math.cos(a) * r;
      const z = (onPasture ? PASTURE.center[1] : 30) + Math.sin(a) * r;
      if (!this.clear(x, z, 6)) continue;
      if (acacias.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 140)) continue;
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
        { kind: 'circle', x: p.x, z: p.z, r: 1.15 * p.s, from: g + 1.5 * p.s, top: g + 3 * p.s },
        { kind: 'circle', x: p.x, z: p.z, r: 3.6 * p.s, from: g + 2.2 * p.s, top: g + 4 * p.s },
      );
    }

    for (let i = 0; i < 4000 && this.shrubs.length < Math.round(320 * density) + 30; i++) {
      const onPasture = i % 2 === 0;
      const a = rand() * 6.28;
      const r = onPasture ? Math.sqrt(rand()) * PASTURE.radius : 60 + rand() * 340;
      const x = (onPasture ? PASTURE.center[0] : 20) + Math.cos(a) * r;
      const z = (onPasture ? PASTURE.center[1] : 20) + Math.sin(a) * r;
      if (!this.clear(x, z, 1.6, onPasture)) continue;
      if (fieldMask(x, z) > 0.05) continue;
      this.shrubs.push({ x, z, s: 0.6 + rand() * 0.8, yaw: rand() * 6.28 });
    }
    // Shrubs right where she grazes, on either side of her way over the pasture.
    for (const [ahead, side, yaw] of [[2.3, -1.3, 0], [4.1, -1.45, 1.5], [2.9, 1.3, -1.6]]) {
      const at: [number, number] = [0, 0];
      const way = CAMEL_ROUTE.at(CAMEL_STOPS.pasture + ahead, at);
      this.shrubs.push({ x: at[0] + Math.cos(way) * side, z: at[1] - Math.sin(way) * side, s: 1.1, yaw });
    }
    const shrubGeo = buildShrub(21);
    this.geometries.push(shrubGeo);
    this.addInstances(shrubGeo, this.stiffMat, this.shrubs, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) - 0.1, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s * 0.9, p.s)), q.shadows);
    // What is lower than the knee is stepped over; the others one walks round.
    for (const p of this.shrubs) if (p.s > 0.7) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.6 * p.s, top: terrainHeight(p.x, p.z) + 0.55 * p.s });

    // ---- Reeds and grass -----------------------------------------------------------
    const reeds: Placement[] = [];
    for (let i = 0; i < Math.round(220 * density); i++) {
      const a = rand() * 6.28;
      const r = SPRING.radius - 0.5 + rand() * 3.5;
      reeds.push({ x: SPRING.center[0] + Math.cos(a) * r, z: SPRING.center[1] + Math.sin(a) * r, s: 0.7 + rand() * 0.6, yaw: rand() * 6.28 });
    }
    const grass: Placement[] = [];
    for (let i = 0; i < 6000 && grass.length < Math.round(900 * density); i++) {
      const x = 30 + (rand() - 0.5) * 260;
      const z = 90 + (rand() - 0.5) * 220;
      const edge = FIELDS.some((f) => {
        const dx = Math.abs(x - f.x) - f.halfX;
        const dz = Math.abs(z - f.z) - f.halfZ;
        return Math.max(dx, dz) > -0.5 && Math.max(dx, dz) < 3;
      });
      const nearSpring = Math.hypot(x - SPRING.center[0], z - SPRING.center[1]) < SPRING.radius + 14;
      const pasture = Math.hypot(x - PASTURE.center[0], z - PASTURE.center[1]) < PASTURE.radius;
      if (!edge && !nearSpring && !(pasture && rand() > 0.6)) continue;
      if (!this.clear(x, z, 0.8, true)) continue;
      grass.push({ x, z, s: 0.7 + rand() * 0.7, yaw: rand() * 6.28 });
    }
    const reedGeo = buildTuft(31, 1.9, 0x6f7a3e);
    const grassGeo = buildTuft(32, 0.55, 0x8a8a4c);
    this.geometries.push(reedGeo, grassGeo);
    const tuftMatrix = (y0: number) => (p: Placement, m: Matrix4) =>
      m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) + y0, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.yaw), new Vector3(p.s, p.s, p.s));
    this.addInstances(reedGeo, this.plantMat, reeds, tuftMatrix(-0.05), false, 'grass');
    this.addInstances(grassGeo, this.plantMat, grass, tuftMatrix(-0.02), false, 'grass');

    // ---- Boulders at the foot of the rocks ---------------------------------------
    const stones: Placement[] = [];
    for (const s of MASSIF_SHAPES) {
      if (s.def.tier !== 'near') continue;
      const count = Math.round((s.def.radius / 2.2) * density);
      for (let i = 0; i < count; i++) {
        const th = rand() * Math.PI * 2;
        const r = s.groundRadius(th) + 0.5 + rand() * rand() * 14;
        const x = s.cx + Math.cos(th) * r;
        const z = s.cz + Math.sin(th) * r;
        if (s.facadeClearance(th) < 1) continue;
        if (!this.clear(x, z, 2)) continue;
        stones.push({ x, z, s: 0.3 + rand() * rand() * 2.2, yaw: rand() * 6.28 });
      }
    }
    const stoneGeo = new IcosahedronGeometry(1, 1);
    stoneGeo.deleteAttribute('uv');
    {
      const p = stoneGeo.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const n = 0.8 + 0.35 * worldNoise.noise(p.getX(i) * 1.7 + 3, p.getZ(i) * 1.7 + p.getY(i));
        p.setXYZ(i, p.getX(i) * n, p.getY(i) * n * 0.7, p.getZ(i) * n);
      }
      smoothNormals(stoneGeo);
      stoneGeo.setAttribute('color', new BufferAttribute(new Float32Array(p.count * 3).fill(0.93), 3));
    }
    this.geometries.push(stoneGeo);
    this.addInstances(stoneGeo, this.rockMat, stones, (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) + p.s * 0.15, p.z), new Quaternion().setFromAxisAngle(new Vector3(0.3, 1, 0.2).normalize(), p.yaw), new Vector3(p.s, p.s, p.s)), q.shadows);
    for (const p of stones) if (p.s > 0.5) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: p.s * 1.08, top: terrainHeight(p.x, p.z) + p.s * 0.95 });
  }

  /** True if (x, z) is free for a plant of radius r (away from structures, tracks and routes). */
  private clear(x: number, z: number, r: number, allowPasture = false): boolean {
    if (Math.hypot(x, z) > 430) return false;
    if (Math.hypot(x - SQUARE.center[0], z - SQUARE.center[1]) < SQUARE.radius + r) return false;
    if (Math.hypot(x - WELL.center[0], z - WELL.center[1]) < 12 + r) return false;
    if (Math.hypot(x - SPRING.center[0], z - SPRING.center[1]) < SPRING.radius + r) return false;
    if (Math.hypot(x - FOLD.center[0], z - FOLD.center[1]) < FOLD.radius + 2 + r) return false;
    for (const h of HOUSES) {
      if (Math.hypot(x - h.x, z - h.z) < Math.max(h.halfX, h.halfZ) * 1.5 + (h.style === 2 ? 9 : 2) + r) return false;
    }
    for (const p of PATHS) {
      for (let i = 0; i < p.length - 1; i++) {
        if (distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]) < 2.2 + r) return false;
      }
    }
    // Keep the she-camel's route and the road out of the valley clear.
    const xz: [number, number] = [0, 0];
    for (let d = 0; d <= CAMEL_ROUTE.length; d += 3) {
      CAMEL_ROUTE.at(d, xz);
      if (Math.hypot(x - xz[0], z - xz[1]) < (allowPasture && d > 170 ? 1.2 : 3.5) + r) return false;
    }
    for (let d = 0; d <= EXODUS_ROUTE.length; d += 6) {
      EXODUS_ROUTE.at(d, xz);
      if (Math.hypot(x - xz[0], z - xz[1]) < 3 + r) return false;
    }
    for (const s of MASSIF_SHAPES) {
      if (s.def.tier !== 'near') continue;
      const dx = x - s.cx;
      const dz = z - s.cz;
      if (dx * dx + dz * dz > (s.maxRadius + r + 4) ** 2) continue;
      const th = Math.atan2(dz, dx);
      if (Math.hypot(dx, dz) < s.groundRadius(th) + r + 0.5) return false;
      // Keep the ground in front of carved facades open.
      if (s.facades.length && s.facadeClearance(th) < 1 && Math.hypot(dx, dz) < s.groundRadius(th) + 14) return false;
    }
    return true;
  }

  private addInstances(geo: BufferGeometry, mat: MeshStandardMaterial, list: readonly Placement[], matrix: (p: Placement, m: Matrix4) => void, shadows: boolean, name = ''): void {
    if (!list.length) return;
    const mesh = new InstancedMesh(geo, mat, list.length);
    mesh.name = name;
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

  update(_ctx: FrameContext): void {
    // Animated entirely in the vertex shader.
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


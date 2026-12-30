/**
 * Plants and loose stones, all instanced (artistic reconstruction):
 *   - a few date palms by the wells,
 *   - umbrella acacias and low desert shrubs scattered over the valley floor
 *     and the slopes, kept clear of the roads, the camps, the lines and the field,
 *   - boulders and scree at the foot of the hills.
 * Crowns sway in the wind (uWind).
 */
import type { Color } from 'three';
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
import { BASIN, CARAVAN_ROUTE, FAR_CAMP, FIELD, FIRES, LINES, MECCA_ROAD, MEDINA_ROAD, NEAR_CAMP, ROUT_ROUTE, SHELTER, TENTS, WELLS, WORLD } from './layout';
import { duneMask, hillFactor, terrainHeight } from './terrainHeight';
import { CAIRNS } from './Camps';
import { GeoBuilder, tint } from './geo';
import { ROCK_GLSL, patchSurface } from './shaders';
import type { PathXZ } from './path';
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
transformed.x += thK * (0.6 * uWind.x + 0.25 * sin(thPh) * length(uWind));
transformed.z += thK * (0.6 * uWind.y + 0.25 * cos(thPh * 0.8) * length(uWind));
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

interface Placement {
  x: number;
  z: number;
  s: number;
  yaw: number;
}

function sampleRoute(p: PathXZ, step: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const xz: [number, number] = [0, 0];
  for (let d = 0; d <= p.length; d += step) {
    p.at(d, xz);
    out.push([xz[0], xz[1]]);
  }
  return out;
}

const KEEP_CLEAR = [sampleRoute(MEDINA_ROAD, 8), sampleRoute(MECCA_ROAD, 8), sampleRoute(ROUT_ROUTE, 10)];

export class Vegetation implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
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
        key: `bd-plant-${stiff}`,
        functions: '',
        albedo: 'thAlbedo = vec3(0.9 + 0.18 * th_vnoise(vThWorld * 1.7));',
        bumpScale: 0,
        detailOctaves: 1,
        vertexHeader: `uniform vec2 uWind;\n#define SWAY_STIFF ${stiff.toFixed(4)}`,
        vertexBody: SWAY,
        dustAmount: 0.55,
        wetAmount: 0.15,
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
      key: 'bd-rock',
      functions: ROCK_GLSL,
      albedo: 'float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.9,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
      wetAmount: 0.4,
    });

    const rand = mulberry32(WORLD.seed + 7);
    const density = q.vegetationDensity;
    const Y = new Vector3(0, 1, 0);
    const upright = (y0: number, sy = 1) => (p: Placement, m: Matrix4) =>
      m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) + y0, p.z), new Quaternion().setFromAxisAngle(Y, p.yaw), new Vector3(p.s, p.s * sy, p.s));

    // ---- A few palms by the wells ----------------------------------------------------
    const palms: Placement[] = [];
    for (const w of WELLS) {
      const n = w.main ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2;
        const r = 7 + rand() * 9;
        const x = w.x + Math.cos(a) * r;
        const z = w.z + Math.sin(a) * r;
        if (!this.clear(x, z, 2)) continue;
        palms.push({ x, z, s: 0.75 + rand() * 0.4, yaw: rand() * 6.28 });
      }
    }
    const palmGeos = [buildPalm(1), buildPalm(2)];
    this.geometries.push(...palmGeos);
    palmGeos.forEach((g, k) => this.addInstances(g, this.plantMat, palms.filter((_, i) => i % 2 === k), upright(-0.1), q.shadows));
    for (const p of palms) {
      const g = terrainHeight(p.x, p.z);
      this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.3 * p.s + 0.05, top: g + 8.4 * p.s }, { kind: 'circle', x: p.x, z: p.z, r: 3.6 * p.s, from: g + 3.9 * p.s, top: g + 9.3 * p.s });
    }

    // ---- Acacias and shrubs -----------------------------------------------------------
    const acacias: Placement[] = [];
    const acaciaTarget = Math.round(90 * density) + 10;
    for (let i = 0; i < 5000 && acacias.length < acaciaTarget; i++) {
      const a = rand() * 6.28;
      const r = 40 + Math.sqrt(rand()) * 760;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (hillFactor(x, z) > 0.35) continue;
      if (!this.clear(x, z, 6)) continue;
      if (acacias.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 400)) continue;
      acacias.push({ x, z, s: 0.75 + rand() * 0.55, yaw: rand() * 6.28 });
    }
    const acaciaGeos = [buildAcacia(11), buildAcacia(12)];
    this.geometries.push(...acaciaGeos);
    acaciaGeos.forEach((g, k) => this.addInstances(g, this.stiffMat, acacias.filter((_, i) => i % 2 === k), upright(-0.05), q.shadows));
    // The boughs spread low: one walks round a young tree, and under a tall one.
    for (const p of acacias) {
      const g = terrainHeight(p.x, p.z) - 0.05;
      this.obstacles.push(
        { kind: 'circle', x: p.x, z: p.z, r: 0.25 * p.s + 0.03, top: g + 2 * p.s },
        { kind: 'circle', x: p.x, z: p.z, r: 1.05 * p.s, from: g + 1.55 * p.s, top: g + 3 * p.s },
        { kind: 'circle', x: p.x, z: p.z, r: 3.4 * p.s, from: g + 2.25 * p.s, top: g + 3.9 * p.s },
      );
    }

    const shrubs: Placement[] = [];
    for (let i = 0; i < 9000 && shrubs.length < Math.round(700 * density) + 40; i++) {
      const a = rand() * 6.28;
      const r = 20 + Math.sqrt(rand()) * 820;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (hillFactor(x, z) > 0.6 || duneMask(x, z) > 0.3) continue;
      if (!this.clear(x, z, 1.4)) continue;
      shrubs.push({ x, z, s: 0.55 + rand() * 0.8, yaw: rand() * 6.28 });
    }
    // What is lower than the knee is stepped over; the others one walks round.
    for (const p of shrubs) if (p.s > 0.7) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.55 * p.s, top: terrainHeight(p.x, p.z) + 0.52 * p.s });
    // Sparse shrubs and a few acacias on the coastal plain around the caravan's route.
    const plainShrubs: Placement[] = [];
    const plainTrees: Placement[] = [];
    const route = sampleRoute(CARAVAN_ROUTE, 20);
    const nearRoute = (x: number, z: number, r: number) => route.some(([rx, rz]) => Math.abs(rx - x) < r && Math.abs(rz - z) < r && Math.hypot(rx - x, rz - z) < r);
    for (let i = 0; i < 6000 && plainShrubs.length < Math.round(420 * density) + 40; i++) {
      const x = -1050 - rand() * 750;
      const z = -1700 + rand() * 2500;
      if (nearRoute(x, z, 5)) continue;
      (rand() < 0.07 ? plainTrees : plainShrubs).push({ x, z, s: 0.6 + rand() * 0.9, yaw: rand() * 6.28 });
    }
    // None stands in the caravan's way: a loaded camel, and the driver beside it.
    const way = sampleRoute(CARAVAN_ROUTE, 6);
    for (const p of [...plainShrubs, ...plainTrees]) {
      let [near, nx, nz] = [Infinity, 0, 0];
      for (const [x, z] of way) if (Math.hypot(p.x - x, p.z - z) < near) [near, nx, nz] = [Math.hypot(p.x - x, p.z - z), x, z];
      const room = plainTrees.includes(p) ? 6 : 4;
      if (near >= room) continue;
      p.x = nx + ((p.x - nx) / Math.max(near, 1e-3)) * (room + 0.5);
      p.z = nz + ((p.z - nz) / Math.max(near, 1e-3)) * (room + 0.5);
    }
    const shrubGeo = buildShrub(21);
    this.geometries.push(shrubGeo);
    this.addInstances(shrubGeo, this.stiffMat, [...shrubs, ...plainShrubs], upright(-0.1, 0.9), q.shadows);
    this.addInstances(acaciaGeos[0], this.stiffMat, plainTrees, upright(-0.05), false);

    // ---- Boulders and scree at the foot of the hills ---------------------------------
    const stones: Placement[] = [];
    const stoneTarget = Math.round(420 * density) + 40;
    for (let i = 0; i < 12000 && stones.length < stoneTarget; i++) {
      const a = rand() * 6.28;
      const r = 300 + rand() * 600;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const hf = hillFactor(x, z);
      if (hf < 0.02 && rand() > 0.12) continue;
      if (hf > 0.75) continue;
      if (!this.clear(x, z, 2.5)) continue;
      stones.push({ x, z, s: 0.3 + rand() * rand() * (1 + hf * 3), yaw: rand() * 6.28 });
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
    this.addInstances(
      stoneGeo,
      this.rockMat,
      stones,
      (p, m) => m.compose(new Vector3(p.x, terrainHeight(p.x, p.z) + p.s * 0.15, p.z), new Quaternion().setFromAxisAngle(new Vector3(0.3, 1, 0.2).normalize(), p.yaw), new Vector3(p.s, p.s, p.s)),
      q.shadows,
    );
    for (const p of stones) if (p.s > 0.5) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: p.s * 1.08, top: terrainHeight(p.x, p.z) + p.s * 0.72 });
  }

  /** True if (x, z) is free for a plant or stone of radius r. */
  private clear(x: number, z: number, r: number): boolean {
    if (Math.hypot(x, z) > WORLD.terrainRadius + 40) return false;
    // The lines, the field and the space between them stay open.
    if (Math.abs(x - FIELD.center[0]) < 110 + r && z > LINES.near.center[1] - 14 - r && z < LINES.far.center[1] + 16 + r) return false;
    if (Math.hypot(x - NEAR_CAMP.center[0], z - NEAR_CAMP.center[1]) < NEAR_CAMP.radius + 30 + r) return false;
    if (Math.hypot((x - FAR_CAMP.center[0]) * 0.8, z - FAR_CAMP.center[1]) < FAR_CAMP.radius + 20 + r) return false;
    if (Math.hypot(x - SHELTER.center[0], z - SHELTER.center[1]) < 26 + r) return false;
    if (Math.hypot(x - BASIN.center[0], z - BASIN.center[1]) < 8 + r) return false;
    for (const w of WELLS) if (Math.hypot(x - w.x, z - w.z) < 5 + r) return false;
    for (const t of TENTS) if (Math.hypot(x - t.x, z - t.z) < 6 + r) return false;
    for (const f of FIRES) if (Math.hypot(x - f.x, z - f.z) < 4 + r) return false;
    for (const [cx, cz] of Object.values(CAIRNS)) if (Math.hypot(x - cx, z - cz) < 4 + r) return false;
    if (duneMask(x, z) > 0.5) return false;
    for (const pts of KEEP_CLEAR) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i];
        const [bx, bz] = pts[i + 1];
        if (Math.abs(x - ax) > 40 && Math.abs(x - bx) > 40) continue;
        if (distToSegment(x, z, ax, az, bx, bz) < 6 + r) return false;
      }
    }
    // The space between the camp and the lines, where everyone walks.
    if (Math.abs(x - LINES.near.center[0]) < 80 && z < LINES.near.center[1] && z > NEAR_CAMP.center[1]) return false;
    if (Math.abs(x - LINES.far.center[0]) < 120 && z > LINES.far.center[1] && z < FAR_CAMP.center[1]) return false;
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

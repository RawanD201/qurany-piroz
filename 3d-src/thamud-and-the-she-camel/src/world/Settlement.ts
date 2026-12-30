/**
 * The settlement on the valley floor:
 *   - "castles in the plains" (7:74): stone and plaster houses with parapets,
 *     towers and walled courtyards; ruined versions replace them once env.ruin
 *     passes one half (the swap happens behind the dust of the event, 27:52),
 *   - the well, its stone troughs and their water (26:155, 54:28),
 *   - a pen of dry brushwood for the flocks (cf. 54:31),
 *   - a low ledge of rock at the edge of the square,
 *   - market awnings, jars, hearths.
 * Structures shake with the ground (uQuake). Everything here is reconstruction.
 */
import {
  BoxGeometry,
  BufferAttribute,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Object3D,
  type ShaderMaterial,
} from 'three';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { EXODUS_ROUTE, FIELDS, FOLD, HOUSES, LEDGE, PASTURE, SPRING, SQUARE, TROUGHS, WELL, type HouseDef } from './layout';
import { terrainHeight } from './terrainHeight';
import { BUILD_GLSL, ROCK_GLSL, patchSurface } from './shaders';
import { GeoBuilder, tint } from './geo';
import { createWaterMaterial } from './waterMaterial';
import { wellShaft } from './wellShaft';

export interface SettlementOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const COL = {
  plaster: 0xcfb48f,
  plaster2: 0xc4a47c,
  stone: 0xb59672,
  stoneDark: 0x8f7457,
  wood: 0x4a3324,
  woodLight: 0x7a5a3c,
  door: 0x2e2018,
  cloth: 0xa77f52,
  cloth2: 0x8c5a3a,
  clay: 0xa8653f,
  clay2: 0xb97b4f,
  ash: 0x2b2622,
  brush: 0x8a7a62,
  brushDark: 0x6b5d4a,
};

/** Shaking of free-standing structures during the earthquake (world-space geometry). */
const SHAKE_VERTEX = /* glsl */ `
float thAmp = uQuake * clamp(transformed.y * 0.12 + 0.2, 0.0, 1.2);
transformed.x += thAmp * 0.07 * sin(uTime * 33.0 + transformed.z * 0.31);
transformed.z += thAmp * 0.07 * sin(uTime * 29.0 + transformed.x * 0.27 + 1.3);
`;

export class Settlement implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  readonly obstacles: Obstacle[] = [];

  private readonly buildMat: MeshStandardMaterial;
  private readonly rockMat: MeshStandardMaterial;
  private readonly waterMat: ShaderMaterial;
  private readonly glowMat = new MeshBasicMaterial({ color: 0x050302 });
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly geometries: BufferGeometry[] = [];
  private shaft: ReturnType<typeof wellShaft> | null = null;
  private readonly intact = new Group();
  /** The houses have fallen in: what stands there now is solid instead of them. */
  private fallen = false;
  private readonly ruined = new Group();
  private readonly fold: InstancedMesh;
  private readonly troughWater: Mesh;
  private readonly glowColor = new Color();

  constructor(opts: SettlementOptions) {
    this.object.name = 'settlement';
    const q = opts.quality;
    const U = opts.uniforms;
    this.buildMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    patchSurface(this.buildMat, {
      uniforms: U,
      key: 'th-build',
      functions: BUILD_GLSL,
      albedo: 'float hh; thAlbedo = th_build(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.6,
      detailOctaves: Math.min(3, q.detailOctaves),
      vertexBody: SHAKE_VERTEX,
      dustAmount: 0.6,
    });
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
    this.waterMat = createWaterMaterial(U);
    const rand = mulberry32(31337);

    const intactGeo = new GeoBuilder();
    const ruinGeo = new GeoBuilder();
    const commonGeo = new GeoBuilder();
    const glowGeo = new GeoBuilder();
    const houseProxies: Object3D[] = [];

    for (const h of HOUSES) {
      this.addHouse(h, intactGeo, ruinGeo, glowGeo, rand);
      const proxy = this.proxyBox(h.x, terrainHeight(h.x, h.z) + h.height / 2, h.z, h.halfX * 2, h.height, h.halfZ * 2, h.yaw);
      houseProxies.push(proxy);
    }
    this.addWell(commonGeo);
    this.addMarket(commonGeo, rand);
    this.addHearths(commonGeo, rand);

    const add = (g: BufferGeometry | null, parent: Object3D, mat: MeshStandardMaterial | MeshBasicMaterial, shadows: boolean) => {
      if (!g) return;
      this.geometries.push(g);
      const m = new Mesh(g, mat);
      m.castShadow = shadows && q.shadows;
      m.receiveShadow = q.shadows;
      parent.add(m);
    };
    add(intactGeo.build(), this.intact, this.buildMat, true);
    add(glowGeo.build(), this.intact, this.glowMat, false);
    add(ruinGeo.build(), this.ruined, this.buildMat, true);
    add(commonGeo.build(), this.object, this.buildMat, true);
    this.ruined.visible = false;
    this.object.add(this.intact, this.ruined);

    // The ledge of rock at the north edge of the square.
    {
      const g = new IcosahedronGeometry(1, 3);
      g.deleteAttribute('uv');
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const y = p.getY(i);
        const z = p.getZ(i);
        const n = worldNoise.noise(x * 2.1 + 5, z * 2.1 - 3) * 0.12;
        p.setXYZ(i, x * LEDGE.halfX * (1 + n), Math.max(-0.4, y) * LEDGE.height * (y > 0 ? 1.4 : 1) + (y > 0.6 ? -0.15 * (y - 0.6) : 0), z * LEDGE.halfZ * (1 + n));
      }
      g.computeVertexNormals();
      g.setAttribute('color', new BufferAttribute(new Float32Array(p.count * 3).fill(0.95), 3));
      g.translate(LEDGE.center[0], terrainHeight(LEDGE.center[0], LEDGE.center[1]) + 0.05, LEDGE.center[1]);
      this.geometries.push(g);
      const m = new Mesh(g, this.rockMat);
      m.castShadow = q.shadows;
      m.receiveShadow = q.shadows;
      this.object.add(m);
      // An oval, as two boxes laid across one another.
      const top = terrainHeight(LEDGE.center[0], LEDGE.center[1]) + 1;
      for (const [kx, kz] of [[1.02, 0.6], [0.72, 0.98]]) this.obstacles.push({ kind: 'box', x: LEDGE.center[0], z: LEDGE.center[1], halfX: LEDGE.halfX * kx, halfZ: LEDGE.halfZ * kz, yaw: 0, top });
    }

    // Water in the well and the troughs, and the spring pool.
    {
      const tw = new GeoBuilder();
      for (const t of TROUGHS) {
        const y = terrainHeight(t.x, t.z) + t.height - 0.12;
        const g = new PlaneGeometry(t.length - 0.3, t.width - 0.3);
        g.rotateX(-Math.PI / 2);
        g.rotateY(t.yaw);
        g.translate(t.x, y, t.z);
        tw.add(g, 0xffffff);
      }
      this.shaft = wellShaft({ x: WELL.center[0], y: terrainHeight(WELL.center[0], WELL.center[1]), z: WELL.center[1] }, WELL.radius - 0.39, 7, tint(COL.stone), 0.2);
      this.object.add(this.shaft.object);
      const pool = new CircleGeometry(SPRING.radius + 0.5, 40);
      pool.rotateX(-Math.PI / 2);
      pool.translate(SPRING.center[0], terrainHeight(SPRING.center[0] + SPRING.radius, SPRING.center[1]) - 0.32, SPRING.center[1]);
      tw.add(pool, 0xffffff);
      const g = tw.build()!;
      this.geometries.push(g);
      this.troughWater = new Mesh(g, this.waterMat);
      this.troughWater.receiveShadow = false;
      this.object.add(this.troughWater);
    }

    // The fold of dry brushwood.
    {
      const b = new GeoBuilder();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI;
        b.cylinder(0, 0.55, 0, 0.025, 0.04, 1.4, 4, k % 2 ? COL.brush : COL.brushDark, a, 0.5 + k * 0.12, 0.3);
      }
      b.cylinder(0, 0.35, 0, 0.18, 0.28, 0.7, 6, COL.brushDark);
      const bundle = b.build()!;
      this.geometries.push(bundle);
      const circ = 2 * Math.PI * FOLD.radius;
      const count = Math.floor(circ / 0.5);
      this.fold = new InstancedMesh(bundle, this.buildMat, count);
      const m4 = new Matrix4();
      let n = 0;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        let da = a - FOLD.gapAngle;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 0.16) continue;
        const r = FOLD.radius + (rand() - 0.5) * 0.4;
        const x = FOLD.center[0] + Math.cos(a) * r;
        const z = FOLD.center[1] + Math.sin(a) * r;
        const s = 0.8 + rand() * 0.5;
        m4.compose(
          new Vector3(x, terrainHeight(x, z), z),
          new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rand() * 6.28),
          new Vector3(s, s * (0.8 + rand() * 0.5), s),
        );
        this.fold.setMatrixAt(n++, m4);
        this.obstacles.push({ kind: 'circle', x, z, r: 0.5 * s, top: terrainHeight(x, z) + 1.5 * s });
      }
      this.fold.count = n;
      this.fold.castShadow = q.shadows;
      this.fold.receiveShadow = q.shadows;
      this.object.add(this.fold);
    }

    // ---- Interactables --------------------------------------------------------
    const big = HOUSES[1];
    this.interactables.push({
      id: 'castles',
      targets: houseProxies,
      maxDistance: 150,
      isAvailable: (env) => env.ruin < 0.5,
      anchor: (out) => {
        out.set(big.x, terrainHeight(big.x, big.z) + big.height + 2, big.z);
        return true;
      },
    });
    this.interactables.push({
      id: 'ruins',
      targets: houseProxies,
      maxDistance: 150,
      isAvailable: (env) => env.ruin >= 0.5,
      anchor: (out) => {
        out.set(big.x, terrainHeight(big.x, big.z) + big.height * 0.6 + 1, big.z);
        return true;
      },
    });
    const wy = terrainHeight(WELL.center[0], WELL.center[1]);
    this.interactables.push({
      id: 'well',
      targets: [
        this.proxyCylinder(WELL.center[0], wy + 1.4, WELL.center[1], WELL.radius + 0.4, 2.8),
        ...TROUGHS.map((t) => this.proxyBox(t.x, terrainHeight(t.x, t.z) + 0.4, t.z, t.length, 0.8, t.width, t.yaw)),
      ],
      maxDistance: 90,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(WELL.center[0], wy + 4.2, WELL.center[1]);
        return true;
      },
    });
    const sy = terrainHeight(SQUARE.center[0], SQUARE.center[1]);
    this.interactables.push({
      id: 'square',
      targets: [
        this.proxyCylinder(SQUARE.center[0], sy + 0.1, SQUARE.center[1], SQUARE.radius - 3, 0.4),
        this.proxyBox(LEDGE.center[0], sy + 0.5, LEDGE.center[1], LEDGE.halfX * 2, 1, LEDGE.halfZ * 2, 0),
      ],
      maxDistance: 120,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(LEDGE.center[0], sy + 3, LEDGE.center[1]);
        return true;
      },
    });
    const fy = terrainHeight(FOLD.center[0], FOLD.center[1]);
    this.interactables.push({
      id: 'fold',
      targets: [this.proxyCylinder(FOLD.center[0], fy + 0.7, FOLD.center[1], FOLD.radius + 0.5, 1.4)],
      maxDistance: 80,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(FOLD.center[0], fy + 3, FOLD.center[1]);
        return true;
      },
    });
    this.interactables.push({
      id: 'gardens',
      targets: [
        ...FIELDS.map((f) => this.proxyBox(f.x, terrainHeight(f.x, f.z) + 0.15, f.z, f.halfX * 2, 0.3, f.halfZ * 2, f.yaw)),
        this.proxyCylinder(SPRING.center[0], terrainHeight(SPRING.center[0], SPRING.center[1]) + 0.3, SPRING.center[1], SPRING.radius + 1, 1.2),
      ],
      maxDistance: 160,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(SPRING.center[0], terrainHeight(SPRING.center[0], SPRING.center[1]) + 4, SPRING.center[1]);
        return true;
      },
    });
    const py = terrainHeight(PASTURE.center[0], PASTURE.center[1]);
    this.interactables.push({
      id: 'pasture',
      targets: [this.proxyCylinder(PASTURE.center[0] + 4, py + 0.1, PASTURE.center[1], 26, 0.3)],
      maxDistance: 140,
      isAvailable: (env) => env.camelGraze > 0.3 || env.camelFall > 0.2 || env.plot > 0 || env.camel < 0.5,
      anchor: (out, env) => {
        if (env.camel > 0.5 && env.camelFall < 0.2) return false;
        out.set(PASTURE.center[0] + 4, py + 2.5, PASTURE.center[1] + 1);
        return true;
      },
    });
    const ex: [number, number] = [0, 0];
    EXODUS_ROUTE.at(EXODUS_ROUTE.length * 0.5, ex);
    this.interactables.push({
      id: 'deliverance',
      targets: [this.proxyCylinder(ex[0], terrainHeight(ex[0], ex[1]) + 1, ex[1], 16, 2)],
      maxDistance: 220,
      isAvailable: (env) => env.exodus > 0.2,
      anchor: (out, env) => {
        if (env.exodus < 0.2) return false;
        out.set(ex[0], terrainHeight(ex[0], ex[1]) + 3, ex[1]);
        return true;
      },
    });
  }

  // ---------------------------------------------------------------------------
  // Builders
  // ---------------------------------------------------------------------------

  private addHouse(h: HouseDef, geo: GeoBuilder, ruin: GeoBuilder, glow: GeoBuilder, rand: () => number): void {
    const c = Math.cos(h.yaw);
    const s = Math.sin(h.yaw);
    const W = (lx: number, lz: number): [number, number] => [h.x + lx * c + lz * s, h.z - lx * s + lz * c];
    const g0 = Math.min(
      terrainHeight(...W(-h.halfX, -h.halfZ)),
      terrainHeight(...W(h.halfX, -h.halfZ)),
      terrainHeight(...W(-h.halfX, h.halfZ)),
      terrainHeight(...W(h.halfX, h.halfZ)),
    );
    const y0 = g0 - 0.4;
    const H = h.height + 0.4;
    const plaster = tint(rand() > 0.5 ? COL.plaster : COL.plaster2, 0.95 + rand() * 0.1);
    const stone = tint(COL.stone, 0.95 + rand() * 0.1);
    const box = (b: GeoBuilder, lx: number, y: number, lz: number, sx: number, sy: number, sz: number, col: Color | number, yawOff = 0) => {
      const [x, z] = W(lx, lz);
      b.box(x, y, z, sx, sy, sz, h.yaw + yawOff, col);
    };
    // The same box as something solid, for as long as the house stands or once it has fallen in.
    const stands = () => !this.fallen;
    const lies = () => this.fallen;
    const solid = (lx: number, lz: number, sx: number, sz: number, top: number, when?: () => boolean, yawOff = 0) => {
      const [x, z] = W(lx, lz);
      this.obstacles.push({ kind: 'box', x, z, halfX: sx / 2, halfZ: sz / 2, yaw: h.yaw + yawOff, top, when });
    };
    const quad = (b: GeoBuilder, lx: number, y: number, lz: number, w: number, hh: number, face: number, col: Color | number) => {
      const [x, z] = W(lx, lz);
      b.quad(x, y, z, w, hh, h.yaw + face, col);
    };

    // --- intact
    box(geo, 0, y0 + 0.45, 0, h.halfX * 2 + 0.5, 0.9, h.halfZ * 2 + 0.5, stone);
    box(geo, 0, y0 + H / 2, 0, h.halfX * 2, H, h.halfZ * 2, plaster);
    const pt = 0.3;
    const py = y0 + H + 0.3;
    box(geo, 0, py, h.halfZ - pt / 2, h.halfX * 2, 0.6, pt, plaster);
    box(geo, 0, py, -h.halfZ + pt / 2, h.halfX * 2, 0.6, pt, plaster);
    box(geo, h.halfX - pt / 2, py, 0, pt, 0.6, h.halfZ * 2, plaster);
    box(geo, -h.halfX + pt / 2, py, 0, pt, 0.6, h.halfZ * 2, plaster);
    // Beam ends under the parapet and a wooden lintel over the door.
    for (let k = -2; k <= 2; k++) box(geo, k * (h.halfX / 2.6), y0 + H - 0.35, h.halfZ + 0.15, 0.16, 0.16, 0.35, COL.wood);
    box(geo, 0, y0 + 0.4 + 2.35, h.halfZ + 0.06, 1.7, 0.22, 0.14, COL.wood);
    quad(geo, 0, g0 + 1.15, h.halfZ + 0.015, 1.2, 2.3, 0, COL.door);
    // Windows (glow at night).
    for (const lx of [-h.halfX * 0.55, h.halfX * 0.55]) quad(glow, lx, y0 + H * 0.7, h.halfZ + 0.02, 0.6, 0.8, 0, 0xffffff);
    quad(glow, 0, y0 + H * 0.7, -h.halfZ - 0.02, 0.6, 0.8, Math.PI, 0xffffff);
    quad(glow, h.halfX + 0.02, y0 + H * 0.68, 0, 0.6, 0.8, Math.PI / 2, 0xffffff);
    // An outside stair along the left wall up to the roof.
    for (let k = 0; k < 9; k++) {
      const t = k / 9;
      box(geo, -h.halfX - 0.55, y0 + 0.4 + t * (H - 0.4) / 2 + 0.2, -h.halfZ + 1 + t * (h.halfZ * 2 - 2.4), 1.0, 0.4 + t * (H - 0.4), 0.6, stone);
      // No gaps are left between the steps.
      solid(-h.halfX - 0.55, -h.halfZ + 1 + t * (h.halfZ * 2 - 2.4), 1.05, (h.halfZ * 2 - 2.4) / 9 + 0.05, y0 + 0.8 + t * (H - 0.4), k < 4 ? undefined : stands);
    }
    if (h.style === 1) {
      const tx = h.halfX - 1.6;
      const tz = -h.halfZ + 1.6;
      box(geo, tx, y0 + (H + 3.5) / 2, tz, 3.2, H + 3.5, 3.2, plaster);
      for (const [mx, mz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3], [0, -1.3], [0, 1.3], [-1.3, 0], [1.3, 0]]) {
        box(geo, tx + mx, y0 + H + 3.85, tz + mz, 0.6, 0.7, 0.6, plaster);
      }
      quad(glow, tx, y0 + H + 2.2, tz + 1.62, 0.5, 0.7, 0, 0xffffff);
      solid(tx, tz, 3.3, 3.3, y0 + H + 4.2, stands);
    }
    if (h.style === 2) {
      const d = 9;
      const wh = 2.4;
      const t = 0.45;
      box(geo, -h.halfX + t / 2, y0 + wh / 2 + 0.2, h.halfZ + d / 2, t, wh + 0.4, d, stone);
      box(geo, h.halfX - t / 2, y0 + wh / 2 + 0.2, h.halfZ + d / 2, t, wh + 0.4, d, stone);
      const gap = 2.4;
      const side = (h.halfX * 2 - gap) / 2;
      box(geo, -h.halfX + side / 2, y0 + wh / 2 + 0.2, h.halfZ + d - t / 2, side, wh + 0.4, t, stone);
      box(geo, h.halfX - side / 2, y0 + wh / 2 + 0.2, h.halfZ + d - t / 2, side, wh + 0.4, t, stone);
      // Courtyard walls block walking (the gate stays open).
      const high = y0 + wh + 0.4;
      solid(-h.halfX + t / 2, h.halfZ + d / 2, t, d, high, stands);
      solid(h.halfX - t / 2, h.halfZ + d / 2, t, d, high, stands);
      solid(-h.halfX + side / 2, h.halfZ + d - t / 2, side, t, high, stands);
      solid(h.halfX - side / 2, h.halfZ + d - t / 2, side, t, high, stands);
      // Ruined courtyard: breaches in the walls.
      for (let k = 0; k < 6; k++) {
        const lz = h.halfZ + 0.75 + k * 1.5;
        const hh2 = 0.6 + rand() * 1.8;
        box(ruin, -h.halfX + t / 2, y0 + hh2 / 2 + 0.2, lz, t, hh2 + 0.4, 1.5, stone);
        solid(-h.halfX + t / 2, lz, t, 1.5, y0 + hh2 + 0.4, lies);
        const hh3 = 0.6 + rand() * 1.8;
        box(ruin, h.halfX - t / 2, y0 + hh3 / 2 + 0.2, lz, t, hh3 + 0.4, 1.5, stone);
        solid(h.halfX - t / 2, lz, t, 1.5, y0 + hh3 + 0.4, lies);
      }
    }
    solid(0, 0, h.halfX * 2 + 0.5, h.halfZ * 2 + 0.5, y0 + H + 0.65, stands);
    // The beam ends.
    this.obstacles.push({ kind: 'box', x: W(0, h.halfZ + 0.2)[0], z: W(0, h.halfZ + 0.2)[1], halfX: h.halfX, halfZ: 0.2, yaw: h.yaw, from: y0 + H - 0.5, top: y0 + H, when: stands });
    // One does not climb about in what is left of it.
    solid(0, 0, h.halfX * 2 + 0.5, h.halfZ * 2 + 0.5, y0 + 0.9, lies);

    // --- ruined: broken walls of uneven height, the roof fallen in.
    box(ruin, 0, y0 + 0.45, 0, h.halfX * 2 + 0.5, 0.9, h.halfZ * 2 + 0.5, stone);
    const wt = 0.55;
    const segs = 4;
    const wall = (lx0: number, lz0: number, lx1: number, lz1: number) => {
      for (let k = 0; k < segs; k++) {
        const a = k / segs;
        const b = (k + 1) / segs;
        const cx = lx0 + (lx1 - lx0) * (a + b) / 2;
        const cz = lz0 + (lz1 - lz0) * (a + b) / 2;
        const len = Math.hypot(lx1 - lx0, lz1 - lz0) / segs;
        const hh2 = H * (0.2 + rand() * 0.5);
        const along = Math.abs(lx1 - lx0) > Math.abs(lz1 - lz0);
        box(ruin, cx, y0 + hh2 / 2, cz, along ? len : wt, hh2, along ? wt : len, plaster);
        solid(cx, cz, along ? len : wt, along ? wt : len, y0 + hh2, lies);
      }
    };
    wall(-h.halfX, h.halfZ - wt / 2, h.halfX, h.halfZ - wt / 2);
    wall(-h.halfX, -h.halfZ + wt / 2, h.halfX, -h.halfZ + wt / 2);
    wall(h.halfX - wt / 2, -h.halfZ, h.halfX - wt / 2, h.halfZ);
    wall(-h.halfX + wt / 2, -h.halfZ, -h.halfX + wt / 2, h.halfZ);
    // Heaps of fallen stone and broken beams inside and around.
    for (let k = 0; k < 14; k++) {
      const inside = k < 8;
      const lx = (rand() - 0.5) * (inside ? h.halfX * 1.6 : h.halfX * 2.8);
      const lz = (rand() - 0.5) * (inside ? h.halfZ * 1.6 : h.halfZ * 2.8);
      const sz = 0.5 + rand() * 0.9;
      const col = tint(COL.stone, 0.85 + rand() * 0.2);
      const turn = rand() * 3;
      box(ruin, lx, g0 + sz * 0.3, lz, sz * 1.4, sz * 0.7, sz, col, turn);
      solid(lx, lz, sz * 1.4, sz, g0 + sz * 0.65, lies, turn);
    }
    for (let k = 0; k < 3; k++) {
      const [lx, lz] = [(rand() - 0.5) * h.halfX * 1.4, (rand() - 0.5) * h.halfZ * 1.4];
      const [x, z] = W(lx, lz);
      const y = g0 + 0.5 + rand() * 0.6;
      const len = 2.6 + rand() * 1.5;
      const turn = rand() * 3;
      const pitch = 0.3 + rand() * 0.5;
      ruin.box(x, y, z, 0.18, 0.18, len, h.yaw + turn, COL.wood, pitch, rand() * 0.4);
      solid(lx, lz, 0.4, len * Math.cos(pitch) + 0.2, y + (len / 2) * Math.sin(pitch) + 0.15, lies, turn);
    }
    if (h.style === 1) {
      const tx = h.halfX - 1.6;
      const tz = -h.halfZ + 1.6;
      box(ruin, tx, y0 + 1.6, tz, 3.2, 3.2, 3.2, plaster);
      solid(tx, tz, 3.2, 3.2, y0 + 3.2, lies);
    }
    for (let k = 0; k < 4; k++) {
      const t = k / 9;
      box(ruin, -h.halfX - 0.55, y0 + 0.4 + t * (H - 0.4) / 2 + 0.2, -h.halfZ + 1 + t * (h.halfZ * 2 - 2.4), 1.0, 0.4 + t * (H - 0.4), 0.6, stone);
    }
  }

  private addWell(geo: GeoBuilder): void {
    const [wx, wz] = WELL.center;
    const g = terrainHeight(wx, wz);
    const R = WELL.radius;
    // Parapet: outer wall, rounded top, inner wall down into the shaft (see wellShaft.ts).
    geo.lathe(wx, g - 0.3, wz, [
      [R - 0.38, -1.6],
      [R - 0.38, WELL.height + 0.25],
      [R - 0.3, WELL.height + 0.34],
      [R - 0.05, WELL.height + 0.34],
      [R, WELL.height + 0.25],
      [R + 0.08, 0],
    ], 28, COL.stone);
    // Timber frame with a pulley, rope and bucket.
    for (const s of [-1, 1]) geo.cylinder(wx + s * (R - 0.15), g + 1.35, wz, 0.08, 0.1, 2.7, 6, COL.wood);
    geo.cylinder(wx, g + 2.65, wz, 0.07, 0.07, R * 2 + 0.2, 6, COL.wood, 0, 0, Math.PI / 2);
    geo.cylinder(wx, g + 2.45, wz, 0.22, 0.22, 0.1, 12, COL.woodLight, 0, 0, Math.PI / 2);
    geo.cylinder(wx + 0.22, g + 1.7, wz, 0.012, 0.012, 1.5, 4, 0x9a8460);
    geo.cylinder(wx + 0.22, g + 0.95, wz, 0.17, 0.13, 0.3, 10, COL.woodLight);
    // Stone troughs.
    for (const t of TROUGHS) {
      const y = terrainHeight(t.x, t.z);
      const c = Math.cos(t.yaw);
      const s = Math.sin(t.yaw);
      const W = (lx: number, lz: number): [number, number] => [t.x + lx * c + lz * s, t.z - lx * s + lz * c];
      const wallT = 0.14;
      geo.box(t.x, y + 0.1, t.z, t.length, 0.3, t.width, t.yaw, COL.stoneDark);
      for (const sz of [-1, 1]) {
        const [x, z] = W(0, sz * (t.width / 2 - wallT / 2));
        geo.box(x, y + t.height / 2, z, t.length, t.height, wallT, t.yaw, COL.stone);
      }
      for (const sx of [-1, 1]) {
        const [x, z] = W(sx * (t.length / 2 - wallT / 2), 0);
        geo.box(x, y + t.height / 2, z, wallT, t.height, t.width, t.yaw, COL.stone);
      }
      this.obstacles.push({ kind: 'box', x: t.x, z: t.z, halfX: t.length / 2, halfZ: t.width / 2, yaw: t.yaw, top: y + t.height });
    }
    this.obstacles.push(
      { kind: 'circle', x: wx, z: wz, r: R + 0.1, top: g + WELL.height + 0.1 },
      // The timber frame, its rope and its bucket.
      { kind: 'box', x: wx, z: wz, halfX: R + 0.1, halfZ: 0.25, yaw: 0, from: g + 0.7, top: g + 2.75 },
    );
    // Jars set down by the well.
    const jars: Array<[number, number]> = [[3.2, -1.4], [3.6, -0.6], [-2.8, 2.6], [-3.4, 1.8], [1.6, 3.4]];
    for (const [dx, dz] of jars) this.jar(geo, wx + dx, wz + dz, 0.55, 0.2, COL.clay);
  }

  private jar(geo: GeoBuilder, x: number, z: number, hgt: number, r: number, color: number): void {
    geo.lathe(x, terrainHeight(x, z), z, [
      [0.001, 0],
      [r * 0.6, 0],
      [r, hgt * 0.35],
      [r * 0.85, hgt * 0.78],
      [r * 0.4, hgt * 0.92],
      [r * 0.5, hgt],
      [r * 0.35, hgt * 0.98],
    ], 9, color);
    this.obstacles.push({ kind: 'circle', x, z, r, top: terrainHeight(x, z) + hgt });
  }

  private addMarket(geo: GeoBuilder, rand: () => number): void {
    const stalls: Array<[number, number, number]> = [
      [19, -10, 0.3],
      [-18, 13, -0.4],
      [14, 19, 0.9],
    ];
    for (const [x, z, yaw] of stalls) {
      const g = terrainHeight(x, z);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      for (const [lx, lz] of [[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]]) {
        const px = x + lx * c + lz * s;
        const pz = z - lx * s + lz * c;
        geo.cylinder(px, g + 1.25, pz, 0.06, 0.07, 2.5, 6, COL.wood);
        this.obstacles.push({ kind: 'circle', x: px, z: pz, r: 0.08, top: g + 2.5 });
      }
      geo.box(x, g + 2.55, z, 4.1, 0.08, 3.1, yaw, rand() > 0.5 ? COL.cloth : COL.cloth2, 0.06);
      geo.box(x, g + 0.4, z - 0.6 * c, 3.2, 0.12, 0.9, yaw, COL.woodLight);
      this.obstacles.push(
        { kind: 'box', x, z, halfX: 2.05, halfZ: 1.55, yaw, from: g + 2.4, top: g + 2.7 },
        { kind: 'box', x, z: z - 0.6 * c, halfX: 1.6, halfZ: 0.45, yaw, top: g + 0.46 },
      );
      for (let k = 0; k < 4; k++) {
        const lx = -1.3 + k * 0.85;
        this.jar(geo, x + lx * c + 1.0 * s, z - lx * s + 1.0 * c, 0.4 + rand() * 0.3, 0.16 + rand() * 0.06, rand() > 0.5 ? COL.clay : COL.clay2);
      }
    }
  }

  private addHearths(geo: GeoBuilder, rand: () => number): void {
    for (const h of HOUSES) {
      if (rand() < 0.35) continue;
      const c = Math.cos(h.yaw);
      const s = Math.sin(h.yaw);
      const lx = h.halfX * 0.5;
      const lz = h.halfZ + (h.style === 2 ? 4.5 : 2.4);
      const x = h.x + lx * c + lz * s;
      const z = h.z - lx * s + lz * c;
      const g = terrainHeight(x, z);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        geo.box(x + Math.cos(a) * 0.55, g + 0.1, z + Math.sin(a) * 0.55, 0.28, 0.22, 0.22, a, COL.stoneDark);
      }
      geo.cylinder(x, g + 0.03, z, 0.45, 0.45, 0.04, 10, COL.ash);
      this.hearths.push(new Vector3(x, g + 0.3, z));
      this.obstacles.push({ kind: 'circle', x, z, r: 0.7, top: g + 0.25 });
    }
  }

  /** Hearth positions (for smoke). */
  readonly hearths: Vector3[] = [];

  private proxyBox(x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw: number): Mesh {
    const g = new BoxGeometry(sx, sy, sz);
    this.geometries.push(g);
    const m = new Mesh(g, this.proxyMat);
    m.position.set(x, y, z);
    m.rotation.y = yaw;
    m.updateMatrixWorld(true);
    this.object.add(m);
    return m;
  }

  private proxyCylinder(x: number, y: number, z: number, r: number, h: number): Mesh {
    const g = new CylinderGeometry(r, r, h, 16);
    this.geometries.push(g);
    const m = new Mesh(g, this.proxyMat);
    m.position.set(x, y, z);
    m.updateMatrixWorld(true);
    this.object.add(m);
    return m;
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const ruined = env.ruin >= 0.5;
    this.fallen = ruined;
    this.intact.visible = !ruined;
    this.ruined.visible = ruined;
    const lamp = this.lampLevel(env);
    this.glowColor.setRGB(0.02 + 0.9 * lamp, 0.016 + 0.48 * lamp, 0.012 + 0.18 * lamp);
    this.glowMat.color.copy(this.glowColor);
    // Rings in the trough where she drinks.
    const r = this.waterMat.uniforms.uRipple.value as Vector3;
    const t0 = TROUGHS[0];
    r.set(t0.x, t0.z - 0.1, smoothstep(0.75, 1, env.camelDrink) * env.camel);
  }

  private lampLevel(env: Readonly<EnvState>): number {
    const night = smoothstep(4, -8, env.sunElevation);
    return night * env.life * (1 - smoothstep(0.05, 0.3, env.blast));
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.buildMat.dispose();
    this.rockMat.dispose();
    this.waterMat.dispose();
    this.glowMat.dispose();
    this.proxyMat.dispose();
    this.shaft?.dispose();
    this.fold.dispose();
    this.object.clear();
  }
}

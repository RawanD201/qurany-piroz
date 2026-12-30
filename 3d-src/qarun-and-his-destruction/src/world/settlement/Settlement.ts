import * as THREE from 'three';
import type { Obstacle } from '../../controls/Collision';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { DestructionState, FrameContext, QualityProfile } from '../../core/types';
import type { CollapseSource } from '../effects/Effects';
import { palmGeometry } from '../environment/Vegetation';
import { GLSL_RUIN, HOLLOW_DEPTH } from '../destruction';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import {
  type Block,
  type Building,
  ESTATE,
  LOCATIONS,
  PLAN,
  buildings,
  enclosure,
  estateWalls,
  gardenPalms,
  gateTowers,
  oldRuins,
  storeroomInterior,
  storeroomStacks,
  storeroomWalls,
  toWorld,
} from '../layout';
import { rimFragments } from '../ruins';
import type { SharedUniforms } from '../sharedUniforms';
import { createFlames } from '../characters/figures';
import { GLSL_SINK_PARS, MeshBuilder, STILL, type SinkParams } from './MeshBuilder';
import { addRelief } from '../../gfx/relief';

export interface SettlementOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  /** Worn plaster for the town, smooth plaster for the dwelling. */
  wallMap: THREE.Texture;
  wallNormal: THREE.Texture;
  fineMap: THREE.Texture;
  fineNormal: THREE.Texture;
  /** Reflections for gold, water and polished surfaces. */
  envMap: THREE.Texture | null;
  grid: HeightGrid;
}

const C = (hex: number) => new THREE.Color(hex);
/** Town plaster tints (multiplied with the plaster texture). Reconstruction. */
const TINTS = [0xffffff, 0xfff4e6, 0xfbe9d6, 0xf3dfc6, 0xeee6da, 0xe6cfb4, 0xd9bf9f, 0xf6e2cc].map(C);
const COPING = C(0xfff6ea);
const WOOD = C(0x5a4230);
const DOOR = C(0x3e2c20);
const OPENING = C(0x120d0a);
const WINDOW = C(0x1a130e);
const CLOTH = [0x8a5a3a, 0x6f7a5a, 0x9a8a6a, 0x7a4a3a, 0x5a6578].map(C);

// The dwelling: richer materials and warm, saturated colours (all reconstruction).
const E_PLASTER = C(0xffe8c6);
const E_PLASTER_2 = C(0xf9d9ab);
const STONE = C(0xf0e2c6);
const STONE_DARK = C(0xcdb894);
const LAPIS = C(0x274b92);
const TURQUOISE = C(0x24978f);
const RED_OCHRE = C(0xa8452c);
const CEDAR = C(0x7a4526);
const CEDAR_DARK = C(0x4a2816);
const GOLD = C(0xf2c25c);
const GOLD_PALE = C(0xf6dc96);
const SILVER = C(0xdcdde0);
const BRONZE = C(0xc58a52);
const WATER = C(0x2b6e84);
const BASIN = C(0x3c8fa0);
const TERRACOTTA = C(0xb0663e);
const SOIL = C(0x4a3424);
const LEAF = C(0x55722e);
const FABRICS = [0x9c1f2a, 0xd9962a, 0x2c2f6e, 0x5b2a5e, 0xefe5d0, 0x1f6b5a].map(C);
const RUIN_STONE = C(0xb8a88e);
const RUIN_BRICK = C(0x9a7a5c);
const RUIN_EARTH = C(0x4e3a2c);

type Side = 0 | 1 | 2 | 3;

interface FaceInfo {
  cx: number;
  cz: number;
  nx: number;
  nz: number;
  /** Tangent is x when true, z otherwise. */
  tx: boolean;
  len: number;
}

function face(r: Pick<Block, 'lx' | 'lz' | 'w' | 'd'>, side: Side): FaceInfo {
  switch (side) {
    case 0:
      return { cx: r.lx, cz: r.lz - r.d / 2, nx: 0, nz: -1, tx: true, len: r.w };
    case 1:
      return { cx: r.lx + r.w / 2, cz: r.lz, nx: 1, nz: 0, tx: false, len: r.d };
    case 2:
      return { cx: r.lx, cz: r.lz + r.d / 2, nx: 0, nz: 1, tx: true, len: r.w };
    default:
      return { cx: r.lx - r.w / 2, cz: r.lz, nx: -1, nz: 0, tx: false, len: r.d };
  }
}

/** Doorway of a building in world space, with the outward normal. */
export function doorWorld(b: Building): { x: number; z: number; nx: number; nz: number } {
  const f = face({ lx: 0, lz: 0, w: b.w, d: b.d }, b.doorSide);
  const lx = f.cx + (f.tx ? b.doorOffset : 0);
  const lz = f.cz + (f.tx ? 0 : b.doorOffset);
  const [x, z] = toWorld(b, lx, lz);
  const [ex, ez] = toWorld(b, lx + f.nx, lz + f.nz);
  return { x, z, nx: ex - x, nz: ez - z };
}

/** Uniforms every sinking material needs. */
function sinkUniforms(shared: SharedUniforms) {
  return {
    uRuinMap: shared.uRuinMap,
    uRuinBounds: shared.uRuinBounds,
    uSink: shared.uSink,
    uShake: shared.uShake,
    uTime: shared.uTime,
    uWindowGlow: shared.uWindowGlow,
  };
}

/**
 * Patches a standard material (and returns a matching shadow depth material)
 * so that every vertex follows its unit's sinking (GLSL_SINK_PARS). With
 * `glow`, vertices flagged aGlow light up as windows at dusk, and the
 * dwelling's windows go dark as it sinks.
 */
function makeSinking(mat: THREE.MeshStandardMaterial, shared: SharedUniforms, glow: boolean): THREE.MeshDepthMaterial {
  const uniforms = sinkUniforms(shared);
  const pars = `${GLSL_RUIN}\n${GLSL_SINK_PARS}`;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${pars}\nattribute float aGlow;\nvarying float vGlow;`)
      .replace('#include <beginnormal_vertex>', 'float lt = sinkProgress();\nmat3 R = sinkRotation(lt);\nvec3 objectNormal = R * normal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = sinkPosition(position, lt, R);\nvGlow = aGlow * (aOver.w > 0.0 ? 1.0 - smoothstep(0.0, 0.1, uSink) : 1.0);');
    if (glow) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vGlow;\nuniform float uWindowGlow;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += vec3(1.0, 0.55, 0.22) * 2.6 * vGlow * uWindowGlow;`,
        );
    }
  };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${pars}`)
      .replace('#include <begin_vertex>', 'float lt = sinkProgress();\nmat3 R = sinkRotation(lt);\nvec3 transformed = sinkPosition(position, lt, R);');
  };
  return depth;
}

/** A lathe profile helper: points (radius, height). */
function lathe(points: Array<[number, number]>, segments = 12): THREE.BufferGeometry {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}

/** The same surface seen from its other side: faces and light turned inward (the inside of a ring). */
function inward(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const index = g.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const b = index.getX(i + 1);
    index.setX(i + 1, index.getX(i + 2));
    index.setX(i + 2, b);
  }
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}

/**
 * The town (houses, courtyard compounds, the enclosure and the well) and
 * Qarun's dwelling (outer wall and gateway, colonnaded forecourt with a pool,
 * the hall, the storerooms and their goods, the household rooms and the
 * garden). Everything of the dwelling sinks into the ground during the
 * destruction; the town stands. Architecture, materials and possessions are an
 * artistic reconstruction: the Quran mentions Qarun's treasures (28:76), his
 * pomp (28:79) and his dwelling (28:81) without describing them.
 */
export class Settlement {
  readonly object = new THREE.Group();
  /** Rooftops where hearth smoke rises in the daytime. */
  readonly smokeSources: THREE.Vector3[] = [];
  /** Every unit of the dwelling, for the dust it raises as it sinks. */
  readonly collapseSources: CollapseSource[] = [];
  /** What stands about in the town besides its houses and walls: rooms on roofs, awnings, jars, benches … */
  readonly solids: Obstacle[] = [];
  /** Warm light inside the storeroom nearest the camera. */
  readonly storeLight: THREE.PointLight;
  private readonly meshes: THREE.Mesh[] = [];
  private readonly ruinsMesh: THREE.Mesh;
  private readonly lamps: THREE.InstancedMesh;
  private readonly props: THREE.InstancedMesh[] = [];
  private readonly disposables: Array<{ dispose(): void }> = [];
  private readonly detail: boolean;
  private readonly gold: THREE.MeshStandardMaterial;
  private readonly water: THREE.MeshStandardMaterial;
  private readonly rng = createRng(2876);
  private readonly storeCentres: THREE.Vector3[] = [];

  constructor(opts: SettlementOptions) {
    this.object.name = 'Settlement';
    this.detail = opts.quality.detail;
    const shared = opts.shared;
    const med = opts.quality.level !== 'low';

    // ------------------------------------------------------------ the town
    const town = new MeshBuilder();
    for (const b of buildings()) this.addBuilding(town, b);
    this.addEnclosure(town, opts.grid);
    this.addWell(town, opts.grid);
    this.addOldRuins(town, opts.grid);
    const townMat = new THREE.MeshStandardMaterial({ map: opts.wallMap, normalMap: opts.wallNormal, vertexColors: true, roughness: 0.93, metalness: 0 });
    townMat.name = 'Town';
    townMat.normalScale.set(0.85, 0.85);
    this.addMesh('Town', town, townMat, makeSinking(townMat, shared, true), true);
    addRelief(townMat, { kind: 'wall', level: opts.quality.level });

    // ------------------------------------------------------------ the dwelling
    const est = new MeshBuilder();
    const gold = new MeshBuilder();
    const decor = new MeshBuilder();
    const water = new MeshBuilder();
    this.buildEstate(est, gold, decor, water, med);
    const estMat = new THREE.MeshStandardMaterial({ map: opts.fineMap, normalMap: opts.fineNormal, vertexColors: true, roughness: 0.78, metalness: 0 });
    estMat.name = 'Dwelling';
    estMat.normalScale.set(0.5, 0.5);
    this.addMesh('Dwelling', est, estMat, makeSinking(estMat, shared, true), true);

    this.gold = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.92, envMap: opts.envMap, envMapIntensity: 1.1 });
    this.gold.name = 'Gold';
    // A faint warmth so gold still reads in the shade of the storerooms.
    this.gold.emissive.set(0x2a1a05);
    this.addMesh('Gold', gold, this.gold, makeSinking(this.gold, shared, false), true);

    const decorMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: THREE.DoubleSide });
    decorMat.name = 'DwellingDecor';
    this.addMesh('DwellingDecor', decor, decorMat, makeSinking(decorMat, shared, false), true);

    this.water = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.2, envMap: opts.envMap, envMapIntensity: 0.9 });
    this.water.name = 'Water';
    this.addMesh('Water', water, this.water, makeSinking(this.water, shared, false), false);

    // ------------------------------------------------------------ what remains at the rim
    const rb = new MeshBuilder();
    for (const f of rimFragments()) {
      const col = f.tone === 0 ? RUIN_STONE : f.tone === 1 ? RUIN_BRICK : RUIN_EARTH;
      rb.orientedBox(f.x, f.y, f.z, f.w, f.h, f.t, f.yaw, f.tilt, f.roll, col.clone().multiplyScalar(0.8 + this.rng() * 0.3));
    }
    const ruinGeo = rb.build();
    const ruinMat = new THREE.MeshStandardMaterial({ map: opts.wallMap, normalMap: opts.wallNormal, vertexColors: true, roughness: 0.97, metalness: 0 });
    ruinMat.name = 'RimFragments';
    this.ruinsMesh = new THREE.Mesh(ruinGeo, ruinMat);
    this.ruinsMesh.name = 'RimFragments';
    this.ruinsMesh.castShadow = true;
    this.ruinsMesh.receiveShadow = true;
    this.ruinsMesh.visible = false;
    this.disposables.push(ruinGeo, ruinMat);

    // ------------------------------------------------------------ lamps in the storerooms and at the hall door
    const lampPts: THREE.Vector3[] = [];
    for (let i = 0; i < PLAN.storeCount; i++) {
      const r = storeroomInterior(i);
      const cx = ESTATE.x + (r.x0 + r.x1) / 2;
      const cz = ESTATE.z + (r.z0 + r.z1) / 2;
      this.storeCentres.push(new THREE.Vector3(cx, ESTATE.y + 3.2, cz));
      lampPts.push(new THREE.Vector3(ESTATE.x + r.x0 + 1.9, ESTATE.y + 1.55, ESTATE.z + r.z1 - 0.7));
      lampPts.push(new THREE.Vector3(ESTATE.x + r.x1 - 1.9, ESTATE.y + 1.55, ESTATE.z + r.z1 - 0.7));
    }
    for (const z of [-3.4, 3.4]) lampPts.push(new THREE.Vector3(ESTATE.x - 7.4, ESTATE.y + 1.95, ESTATE.z + z));
    this.lamps = createFlames(shared, lampPts.length);
    const m4 = new THREE.Matrix4();
    lampPts.forEach((p, i) => {
      m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(0.45, 0.45, 0.45));
      this.lamps.setMatrixAt(i, m4);
    });
    this.lamps.count = lampPts.length;
    this.lamps.instanceMatrix.needsUpdate = true;
    this.disposables.push(this.lamps.geometry, this.lamps.material as THREE.Material);

    this.storeLight = new THREE.PointLight(0xffb15a, 0, 15, 1.7);
    this.storeLight.name = 'StoreroomLight';

    // ------------------------------------------------------------ town props
    this.buildProps(opts.grid);

    this.object.add(...this.meshes, this.ruinsMesh, this.lamps, this.storeLight, ...this.props);
  }

  private addMesh(name: string, mb: MeshBuilder, mat: THREE.MeshStandardMaterial, depth: THREE.MeshDepthMaterial, castShadow: boolean): void {
    const geo = mb.build();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.customDepthMaterial = depth;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    // The vertex shader moves vertices; keep it always drawn.
    mesh.frustumCulled = false;
    this.meshes.push(mesh);
    this.disposables.push(geo, mat, depth);
  }

  // ---------------------------------------------------------------- the dwelling

  /**
   * Sinking parameters of one unit of the dwelling. Units near the hall go
   * first, the outer wall and the gateway last; each leans a little towards
   * the centre as it sinks.
   */
  private unit(lx: number, lz: number, size: number, height: number, lean = 1): SinkParams {
    const rng = this.rng;
    const x = ESTATE.x + lx;
    const z = ESTATE.z + lz;
    const dist = Math.hypot(lx - PLAN.hall.lx, lz - PLAN.hall.lz) / Math.hypot(ESTATE.hw + 10, ESTATE.hd);
    const delay = clamp01(0.04 + dist * 0.42 + rng() * 0.08);
    this.collapseSources.push({ x, y: ESTATE.y, z, delay, size });
    // Horizontal axis perpendicular to the direction to the centre: lean inwards.
    const toC = Math.atan2(-lz, -lx);
    return {
      pivot: [x, ESTATE.y, z],
      axisAngle: toC + Math.PI / 2 + (rng() - 0.5) * 0.5,
      maxTilt: (0.05 + rng() * 0.16) * lean,
      delay,
      sink: height + HOLLOW_DEPTH + 3 + rng() * 2,
    };
  }

  /** Sets the dwelling frame on every builder for a unit. */
  private at(builders: MeshBuilder[], p: SinkParams, lx = 0, lz = 0, rot = 0): void {
    for (const b of builders) b.frame(ESTATE.x + lx, ESTATE.y, ESTATE.z + lz, rot, p);
  }

  private buildEstate(est: MeshBuilder, gold: MeshBuilder, decor: MeshBuilder, water: MeshBuilder, med: boolean): void {
    const all = [est, gold, decor, water];
    const { hw, hd, wallH } = ESTATE;
    const geos: THREE.BufferGeometry[] = [];
    const shaft = new THREE.CylinderGeometry(0.4, 0.46, 1, 14, 1).translate(0, 0.5, 0);
    const band = new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, true).translate(0, 0.5, 0);
    const capital = lathe([
      [0.42, 0],
      [0.5, 0.12],
      [0.72, 0.45],
      [0.86, 0.62],
      [0.86, 0.7],
      [0, 0.7],
    ], 14);
    geos.push(shaft, band, capital);
    const M = new THREE.Matrix4();
    const Q = new THREE.Quaternion();
    const V = new THREE.Vector3();
    const S = new THREE.Vector3();
    const place = (b: MeshBuilder, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number, color: THREE.Color, rotY = 0, rotX = 0, rotZ = 0) => {
      Q.setFromEuler(new THREE.Euler(rotX, rotY, rotZ, 'YXZ'));
      M.compose(V.set(ESTATE.x + lx, ESTATE.y + ly, ESTATE.z + lz), Q, S.set(sx, sy, sz));
      b.geometry(g, M, color);
    };
    /** A painted column with a gilded capital. */
    const column = (lx: number, lz: number, h: number, r = 1) => {
      est.box(lx, 0.22, lz, 1.25 * r, 0.44, 1.25 * r, STONE);
      place(est, shaft, lx, 0.44, lz, r, h - 1.3, r, E_PLASTER);
      place(est, band, lx, h - 1.55, lz, 0.98 * r, 0.22, 0.98 * r, LAPIS);
      place(est, band, lx, h - 1.33, lz, 0.98 * r, 0.12, 0.98 * r, RED_OCHRE);
      place(gold, capital, lx, h - 0.86, lz, r, 1, r, GOLD);
      est.box(lx, h - 0.08, lz, 1.9 * r, 0.16, 1.9 * r, STONE);
    };
    /** Stepped merlons along the top of a wall running along x (horiz) or z. */
    const merlons = (cx: number, cz: number, len: number, horiz: boolean, y: number, t: number, color: THREE.Color) => {
      const n = Math.floor(len / 1.9);
      for (let i = 0; i < n; i++) {
        const off = ((i + 0.5) / n - 0.5) * len;
        const x = horiz ? cx + off : cx;
        const z = horiz ? cz : cz + off;
        est.box(x, y + 0.35, z, horiz ? 0.95 : t * 0.7, 0.7, horiz ? t * 0.7 : 0.95, color);
        est.box(x, y + 0.85, z, horiz ? 0.5 : t * 0.5, 0.3, horiz ? t * 0.5 : 0.5, color);
      }
    };

    // ---------------- outer wall
    for (const w of estateWalls()) {
      const horiz = w.w > w.d;
      this.at(all, this.unit(w.lx, w.lz, Math.max(w.w, w.d), wallH, 0.6));
      est.box(w.lx, (w.h - 1) / 2, w.lz, w.w, w.h + 1, w.d, E_PLASTER_2, { grime: 0.12 });
      // A red-ochre dado at the foot of the wall, a painted band and a gilded fillet on both faces, then a cornice.
      est.box(w.lx, 0.45, w.lz, w.w + (horiz ? 0 : 0.06), 0.9, w.d + (horiz ? 0.06 : 0), RED_OCHRE, { top: false });
      est.box(w.lx, w.h - 1.1, w.lz, w.w + (horiz ? 0 : 0.08), 0.55, w.d + (horiz ? 0.08 : 0), LAPIS, { top: false });
      gold.box(w.lx, w.h - 0.75, w.lz, w.w + (horiz ? 0 : 0.1), 0.1, w.d + (horiz ? 0.1 : 0), GOLD, { top: false });
      est.box(w.lx, w.h + 0.06, w.lz, w.w + (horiz ? 0 : 0.3), 0.14, w.d + (horiz ? 0.3 : 0), STONE);
      if (med) merlons(w.lx, w.lz, horiz ? w.w : w.d, horiz, w.h + 0.13, w.d > w.w ? w.w : w.d, E_PLASTER_2);
    }

    // ---------------- the gateway: two towers, a bridge over the gate, open cedar doors, banners
    for (const t of gateTowers()) {
      this.at(all, this.unit(t.lx, t.lz, t.w, t.h, 0.8));
      est.box(t.lx, (t.h - 1) / 2, t.lz, t.w, t.h + 1, t.d, E_PLASTER, { grime: 0.1 });
      est.box(t.lx, 0.6, t.lz, t.w + 0.06, 1.2, t.d + 0.06, RED_OCHRE, { top: false });
      for (const [y, c] of [
        [t.h - 2.4, TURQUOISE],
        [t.h - 1.6, LAPIS],
      ] as Array<[number, THREE.Color]>) {
        est.box(t.lx, y, t.lz, t.w + 0.08, 0.55, t.d + 0.08, c, { top: false });
      }
      gold.box(t.lx, t.h - 1.2, t.lz, t.w + 0.12, 0.12, t.d + 0.12, GOLD, { top: false });
      est.box(t.lx, t.h + 0.1, t.lz, t.w + 0.5, 0.2, t.d + 0.5, STONE);
      if (med) {
        merlons(t.lx, t.lz - t.d / 2 + 0.3, t.w, true, t.h + 0.2, 0.6, E_PLASTER);
        merlons(t.lx, t.lz + t.d / 2 - 0.3, t.w, true, t.h + 0.2, 0.6, E_PLASTER);
      }
      // Long banners on the outer face (crimson with a gold border).
      const bx = t.lx - t.w / 2 - 0.06;
      decor.box(bx, t.h - 5.6, t.lz, 0.04, 6.2, 2.3, FABRICS[0], { top: false });
      gold.box(bx - 0.02, t.h - 2.6, t.lz, 0.04, 0.18, 2.4, GOLD, { top: false });
      gold.box(bx - 0.02, t.h - 8.6, t.lz, 0.04, 0.18, 2.4, GOLD, { top: false });
    }
    {
      const gx = -hw + 0.6;
      const span = ESTATE.gateHalf * 2 + 0.4;
      this.at(all, this.unit(gx, 0, span, 9.6, 0.8));
      est.box(gx, 8.4, 0, 6.6, 2.4, span, E_PLASTER);
      est.box(gx, 7.35, 0, 6.8, 0.5, span, E_PLASTER, { top: false, bottom: true });
      decor.box(gx, 7.09, 0, 6.2, 0.02, span - 0.6, TURQUOISE, { top: false, bottom: true });
      for (const s of [-1, 1]) est.box(gx + s * 3.36, 7.45, 0, 0.1, 0.55, span, LAPIS, { top: false });
      gold.box(gx - 3.42, 8.5, 0, 0.06, 0.22, span, GOLD, { top: false });
      // The doors, swung open against the passage.
      for (const s of [-1, 1]) {
        const dz = s * (ESTATE.gateHalf - 0.12);
        est.box(gx + 1.6, 3.2, dz, 3.4, 6.4, 0.2, CEDAR);
        for (let k = 0; k < 5; k++) gold.box(gx + 0.3 + k * 0.65, 3.2, dz - s * 0.12, 0.08, 6.1, 0.05, GOLD, { top: false });
      }
    }

    // ---------------- forecourt: colonnades, pool, palms' planters, incense stands
    for (const sz of [-1, 1]) {
      const z = sz * PLAN.colonnadeZ;
      const backZ = sz * (hd - ESTATE.wallT);
      for (const x of PLAN.colonnadeX) {
        this.at(all, this.unit(x, z, 2, 5.6, 0.9));
        column(x, z, 5.1);
      }
      // Roof of the colonnade: one unit spanning the row.
      const x0 = PLAN.colonnadeX[0] - 3;
      const x1 = PLAN.colonnadeX[PLAN.colonnadeX.length - 1] + 3;
      const cx = (x0 + x1) / 2;
      const depth = Math.abs(backZ - z) + 1;
      const czr = (z + backZ) / 2 - sz * 0.1;
      this.at(all, this.unit(cx, czr, x1 - x0, 6, 0.4));
      est.box(cx, 5.35, czr, x1 - x0, 0.5, depth, E_PLASTER, { bottom: true });
      est.box(cx, 5.35, z - sz * 0.45, x1 - x0, 0.56, 0.12, TURQUOISE, { top: false });
      gold.box(cx, 5.62, z - sz * 0.5, x1 - x0, 0.08, 0.08, GOLD);
      // Painted ceiling under the colonnade.
      decor.box(cx, 5.08, czr, x1 - x0 - 0.2, 0.02, depth - 0.4, LAPIS, { top: false, bottom: true });
    }
    {
      const p = PLAN.pool;
      this.at(all, this.unit(p.lx, p.lz, p.w, 1.5, 0.4));
      const t = 0.6;
      est.box(p.lx, p.h / 2 - 0.1, p.lz - p.d / 2 + t / 2, p.w, p.h + 0.2, t, STONE);
      est.box(p.lx, p.h / 2 - 0.1, p.lz + p.d / 2 - t / 2, p.w, p.h + 0.2, t, STONE);
      est.box(p.lx - p.w / 2 + t / 2, p.h / 2 - 0.1, p.lz, t, p.h + 0.2, p.d - 2 * t, STONE);
      est.box(p.lx + p.w / 2 - t / 2, p.h / 2 - 0.1, p.lz, t, p.h + 0.2, p.d - 2 * t, STONE);
      decor.box(p.lx, -0.15, p.lz, p.w - 2 * t, 0.1, p.d - 2 * t, BASIN);
      water.box(p.lx, p.h - 0.18, p.lz, p.w - 2 * t, 0.04, p.d - 2 * t, WATER);
    }
    // Planters for the palms by the gate, and tall incense stands by the hall door.
    for (const pl of gardenPalms()) {
      if (pl.x > 0) continue;
      this.at(all, this.unit(pl.x, pl.z, 2, 8, 0.8));
      est.box(pl.x, 0.4, pl.z, 2, 0.8, 2, STONE_DARK);
      decor.box(pl.x, 0.8, pl.z, 1.7, 0.04, 1.7, SOIL);
    }
    const stand = lathe([
      [0.3, 0],
      [0.32, 0.08],
      [0.08, 0.2],
      [0.06, 1.55],
      [0.32, 1.7],
      [0.36, 1.85],
      [0, 1.85],
    ], 10);
    geos.push(stand);
    for (const z of [-3.4, 3.4]) {
      this.at(all, this.unit(-7.4, z, 1, 2, 1));
      place(gold, stand, -7.4, 0, z, 1, 1, 1, BRONZE);
    }

    // ---------------- the hall
    {
      const h = PLAN.hall;
      const u = PLAN.upper;
      this.at(all, this.unit(h.lx, h.lz, h.w, h.h + u.h, 0.35));
      est.box(h.lx, (h.h - 1) / 2, h.lz, h.w, h.h + 1, h.d, E_PLASTER, { grime: 0.08 });
      est.box(h.lx, 0.55, h.lz, h.w + 0.06, 1.1, h.d + 0.06, RED_OCHRE, { top: false });
      // Frieze: turquoise, lapis and a gold fillet, then a stone cornice and merlons.
      est.box(h.lx, h.h - 1.6, h.lz, h.w + 0.08, 0.5, h.d + 0.08, TURQUOISE, { top: false });
      est.box(h.lx, h.h - 1.05, h.lz, h.w + 0.08, 0.6, h.d + 0.08, LAPIS, { top: false });
      gold.box(h.lx, h.h - 0.68, h.lz, h.w + 0.12, 0.12, h.d + 0.12, GOLD, { top: false });
      est.box(h.lx, h.h + 0.1, h.lz, h.w + 0.7, 0.24, h.d + 0.7, STONE);
      if (med) {
        merlons(h.lx, h.lz - h.d / 2 - 0.1, h.w + 0.6, true, h.h + 0.22, 0.5, E_PLASTER);
        merlons(h.lx, h.lz + h.d / 2 + 0.1, h.w + 0.6, true, h.h + 0.22, 0.5, E_PLASTER);
        merlons(h.lx + h.w / 2 + 0.1, h.lz, h.d - 1, false, h.h + 0.22, 0.5, E_PLASTER);
      }
      // Tall windows in two rows (lit at dusk) on the north, south and east sides.
      for (const s of [0, 1, 2] as Side[]) {
        const f = face(h, s);
        const n = Math.floor(f.len / 3.4);
        for (const [y, hh] of [
          [3.3, 2.4],
          [6.3, 1.2],
        ]) {
          for (let i = 0; i < n; i++) {
            const off = ((i + 0.5) / n - 0.5) * f.len * 0.88;
            const cx = f.cx + (f.tx ? off : 0) + f.nx * 0.03;
            const cz = f.cz + (f.tx ? 0 : off) + f.nz * 0.03;
            est.box(cx, y, cz, f.tx ? 0.9 : 0.1, hh, f.tx ? 0.1 : 0.9, WINDOW, { glow: 1, top: false });
            gold.box(cx + f.nx * 0.03, y + hh / 2 + 0.08, cz + f.nz * 0.03, f.tx ? 1.2 : 0.08, 0.12, f.tx ? 0.08 : 1.2, GOLD_PALE, { top: false });
          }
        }
      }
      // Main door on the west front: cedar with gilded studs and frame.
      const dx = h.lx - h.w / 2 - 0.06;
      est.box(dx, 2.6, 0, 0.14, 5.2, 4, CEDAR_DARK, { top: false });
      gold.box(dx - 0.05, 5.32, 0, 0.12, 0.3, 4.6, GOLD);
      gold.box(dx - 0.05, 2.6, -2.15, 0.12, 5.2, 0.25, GOLD);
      gold.box(dx - 0.05, 2.6, 2.15, 0.12, 5.2, 0.25, GOLD);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) gold.box(dx - 0.09, 0.8 + i * 0.8, -1.5 + j, 0.06, 0.12, 0.12, GOLD);
      // Upper storey with an awning on the roof terrace.
      est.box(u.lx, h.h + u.h / 2, u.lz, u.w, u.h, u.d, E_PLASTER_2);
      est.box(u.lx, h.h + u.h - 0.5, u.lz, u.w + 0.06, 0.4, u.d + 0.06, RED_OCHRE, { top: false });
      gold.box(u.lx, h.h + u.h - 0.24, u.lz, u.w + 0.1, 0.08, u.d + 0.1, GOLD, { top: false });
      est.box(u.lx, h.h + u.h + 0.08, u.lz, u.w + 0.4, 0.16, u.d + 0.4, STONE);
      for (const s of [0, 1, 2, 3] as Side[]) {
        const f = face(u, s);
        const n = Math.floor(f.len / 3);
        for (let i = 0; i < n; i++) {
          const off = ((i + 0.5) / n - 0.5) * f.len * 0.85;
          est.box(f.cx + (f.tx ? off : 0) + f.nx * 0.03, h.h + 2.1, f.cz + (f.tx ? 0 : off) + f.nz * 0.03, f.tx ? 0.8 : 0.1, 1.6, f.tx ? 0.1 : 0.8, WINDOW, { glow: 1, top: false });
        }
      }
      const ax = h.lx - h.w / 2 + 3.2;
      decor.box(ax, h.h + 3.3, 0, 5, 0.06, 10, FABRICS[1], { bottom: true });
      for (const [px, pz] of [
        [ax - 2.3, -4.8],
        [ax - 2.3, 4.8],
        [ax + 2.3, -4.8],
        [ax + 2.3, 4.8],
      ]) {
        est.box(px, h.h + 1.65, pz, 0.14, 3.3, 0.14, CEDAR);
        gold.box(px, h.h + 3.42, pz, 0.24, 0.24, 0.24, GOLD);
      }
    }
    // The portico in front of the hall.
    for (let i = 0; i < 7; i++) {
      const z = -12 + i * 4;
      this.at(all, this.unit(PLAN.porticoX, z, 2, 8.6, 0.8));
      column(PLAN.porticoX, z, 8.1, 1.15);
    }
    {
      const x = PLAN.porticoX;
      const xr = PLAN.hall.lx - PLAN.hall.w / 2;
      this.at(all, this.unit((x + xr) / 2, 0, 30, 9.4, 0.4));
      est.box((x - 1 + xr) / 2, 8.55, 0, xr - x + 1.6, 0.9, 30, E_PLASTER, { bottom: true });
      est.box(x - 0.78, 8.5, 0, 0.1, 0.62, 30, LAPIS, { top: false });
      gold.box(x - 0.84, 8.95, 0, 0.08, 0.1, 30, GOLD);
      decor.box((x + xr) / 2, 8.08, 0, xr - x, 0.02, 29.4, TURQUOISE, { top: false, bottom: true });
    }

    // ---------------- the storerooms and their goods
    const chestW = 1.25;
    for (let i = 0; i < PLAN.storeCount; i++) {
      const x0 = PLAN.storeX0 + i * PLAN.storeW;
      const x1 = x0 + PLAN.storeW;
      const r = storeroomInterior(i);
      const p = this.unit((x0 + x1) / 2, (r.z0 + r.z1) / 2, PLAN.storeW, PLAN.storeH + 1, 0.5);
      this.at(all, p);
      for (const w of storeroomWalls(i)) est.box(w.lx, (w.h - 1) / 2, w.lz, w.w, w.h + 1, w.d, E_PLASTER_2, { grime: 0.15 });
      const back = -(ESTATE.hd - ESTATE.wallT);
      const front = PLAN.storeFront;
      // Roof slab, painted fascia, lintel and a cedar frame round the doorway.
      est.box((x0 + x1) / 2, PLAN.storeH + 0.2, (back + front) / 2, PLAN.storeW + 0.02, 0.4, front - back + 0.3, E_PLASTER, { bottom: true });
      est.box((x0 + x1) / 2, PLAN.storeH - 0.15, front + 0.16, PLAN.storeW, 0.5, 0.06, i % 2 ? TURQUOISE : RED_OCHRE, { top: false });
      const mid = (x0 + x1) / 2;
      const dh = 3.2;
      est.box(mid, dh + (PLAN.storeH - dh) / 2, front - 0.27, PLAN.storeDoor, PLAN.storeH - dh, 0.55, E_PLASTER_2);
      est.box(mid, dh + 0.12, front + 0.03, PLAN.storeDoor + 0.6, 0.24, 0.12, CEDAR);
      for (const s of [-1, 1]) est.box(mid + s * (PLAN.storeDoor / 2 + 0.06), dh / 2, front + 0.03, 0.16, dh, 0.12, CEDAR);
      // Lamp stands either side of the aisle near the doorway.
      for (const lx of [r.x0 + 1.9, r.x1 - 1.9]) {
        est.box(lx, 0.7, r.z1 - 0.7, 0.12, 1.4, 0.12, CEDAR_DARK);
        gold.box(lx, 1.42, r.z1 - 0.7, 0.34, 0.06, 0.34, BRONZE);
      }
      this.fillStoreroom(i, p, est, gold, decor, chestW);
    }

    // ---------------- household rooms along the south wall
    for (const b of PLAN.south) {
      this.at(all, this.unit(b.lx, b.lz, b.w, b.h, 0.5));
      est.box(b.lx, (b.h - 1) / 2, b.lz, b.w, b.h + 1, b.d, E_PLASTER_2, { grime: 0.12 });
      est.box(b.lx, b.h - 0.6, b.lz, b.w + 0.06, 0.4, b.d + 0.06, TURQUOISE, { top: false });
      est.box(b.lx, b.h + 0.08, b.lz, b.w + 0.3, 0.16, b.d + 0.3, STONE);
      const f = face(b, 0);
      est.box(f.cx, 1.25, f.cz - 0.05, 1.3, 2.5, 0.1, CEDAR_DARK, { top: false });
      for (const off of [-4, 4]) est.box(f.cx + off, 2.6, f.cz - 0.04, 0.8, 1.4, 0.08, WINDOW, { glow: 1, top: false });
      // A striped awning over the door.
      decor.box(f.cx, 2.9, f.cz - 1.1, 3.6, 0.05, 2.1, FABRICS[(b.lx > 10 ? 3 : 2)], { bottom: true });
    }

    // ---------------- the garden: beds, palms, fountain, pavilion
    const shrub = new THREE.IcosahedronGeometry(0.5, 0);
    geos.push(shrub);
    for (const bed of PLAN.beds) {
      this.at(all, this.unit(bed.lx, bed.lz, bed.w, 2, 0.6));
      est.box(bed.lx, bed.h / 2, bed.lz, bed.w, bed.h, bed.d, STONE_DARK);
      decor.box(bed.lx, bed.h + 0.01, bed.lz, bed.w - 0.4, 0.04, bed.d - 0.4, SOIL);
      const n = Math.floor((bed.w * bed.d) / 3);
      for (let k = 0; k < n; k++) {
        const x = bed.lx + (this.rng() - 0.5) * (bed.w - 1);
        const z = bed.lz + (this.rng() - 0.5) * (bed.d - 1);
        const s = 0.5 + this.rng() * 0.6;
        place(decor, shrub, x, bed.h + 0.2 * s, z, s, s * 0.8, s, LEAF.clone().multiplyScalar(0.8 + this.rng() * 0.4), this.rng() * 6);
        if (this.rng() < 0.55) decor.box(x + 0.2, bed.h + 0.55 * s, z - 0.1, 0.18, 0.18, 0.18, FABRICS[[0, 1, 4, 3][k % 4]]);
      }
    }
    const palm = palmGeometry();
    palm.deleteAttribute('aSway');
    geos.push(palm);
    for (const pl of gardenPalms()) {
      this.at(all, this.unit(pl.x, pl.z, 3, 10, 1.2));
      place(decor, palm, pl.x, pl.x > 0 ? 0.2 : 0.75, pl.z, pl.scale, pl.scale, pl.scale, new THREE.Color(1, 1, 1), pl.rot);
    }
    {
      const f = PLAN.fountain;
      this.at(all, this.unit(f.lx, f.lz, f.r * 2, 3, 0.5));
      const ring = new THREE.CylinderGeometry(f.r, f.r + 0.15, 0.6, 24, 1, true).translate(0, 0.3, 0);
      const inner = inward(new THREE.CylinderGeometry(f.r - 0.3, f.r - 0.3, 0.6, 24, 1, true)).translate(0, 0.3, 0);
      const cap = new THREE.RingGeometry(f.r - 0.3, f.r + 0.02, 24).rotateX(-Math.PI / 2).translate(0, 0.6, 0);
      const disc = new THREE.CircleGeometry(f.r - 0.3, 24).rotateX(-Math.PI / 2);
      const spout = lathe([
        [0.5, 0],
        [0.18, 0.3],
        [0.14, 1.2],
        [0.6, 1.35],
        [0.62, 1.45],
        [0.1, 1.5],
        [0.08, 1.85],
        [0, 1.9],
      ], 12);
      geos.push(ring, inner, cap, disc, spout);
      place(est, ring, f.lx, 0, f.lz, 1, 1, 1, STONE);
      place(est, inner, f.lx, 0, f.lz, 1, 1, 1, BASIN);
      place(est, cap, f.lx, 0, f.lz, 1, 1, 1, STONE);
      place(water, disc, f.lx, 0.45, f.lz, 1, 1, 1, WATER);
      place(gold, spout, f.lx, 0, f.lz, 1, 1, 1, GOLD);
    }
    {
      const pv = PLAN.pavilion;
      this.at(all, this.unit(pv.lx, pv.lz, pv.size, pv.h + 2, 0.8));
      est.box(pv.lx, 0.2, pv.lz, pv.size + 0.6, 0.4, pv.size + 0.6, STONE);
      const hs = pv.size / 2 - 0.4;
      for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) column(pv.lx + sx * hs, pv.lz + sz * hs, pv.h, 0.8);
      est.box(pv.lx, pv.h + 0.15, pv.lz, pv.size + 0.4, 0.3, pv.size + 0.4, E_PLASTER, { bottom: true });
      const roof = new THREE.ConeGeometry(pv.size * 0.72, 2.2, 4, 1).rotateY(Math.PI / 4);
      const finial = lathe([
        [0.22, 0],
        [0.3, 0.2],
        [0.12, 0.45],
        [0.05, 0.9],
        [0, 1],
      ], 8);
      geos.push(roof, finial);
      place(decor, roof, pv.lx, pv.h + 1.4, pv.lz, 1, 1, 1, TURQUOISE);
      place(gold, finial, pv.lx, pv.h + 2.45, pv.lz, 1, 1, 1, GOLD);
      // Cushions and a low table under the pavilion.
      decor.box(pv.lx, 0.62, pv.lz, 2.6, 0.45, 1.4, CEDAR_DARK);
      gold.box(pv.lx, 0.86, pv.lz, 1.2, 0.04, 0.6, GOLD_PALE);
      for (const s of [-1, 1]) decor.box(pv.lx, 0.55, pv.lz + s * 1.6, 3, 0.3, 0.9, FABRICS[s > 0 ? 0 : 3]);
    }

    for (const g of geos) g.dispose();
  }

  /** Goods stacked along the walls of storeroom i (chests, jars, bales of cloth, gold and silver vessels). */
  private fillStoreroom(i: number, p: SinkParams, est: MeshBuilder, gold: MeshBuilder, decor: MeshBuilder, chestW: number): void {
    const rng = createRng(100 + i * 31);
    const [backStrip, leftStrip, rightStrip] = storeroomStacks(i);
    const geos: THREE.BufferGeometry[] = [];
    const jar = lathe([
      [0.0, 0],
      [0.14, 0.02],
      [0.3, 0.22],
      [0.34, 0.5],
      [0.26, 0.8],
      [0.12, 0.95],
      [0.13, 1.08],
      [0.0, 1.08],
    ], 10);
    const ewer = lathe([
      [0.0, 0],
      [0.1, 0.0],
      [0.14, 0.12],
      [0.12, 0.26],
      [0.05, 0.36],
      [0.08, 0.45],
      [0.0, 0.45],
    ], 10);
    const bowl = lathe([
      [0.0, 0],
      [0.12, 0],
      [0.2, 0.08],
      [0.23, 0.13],
      [0.0, 0.13],
    ], 12);
    const bale = new THREE.CylinderGeometry(0.27, 0.27, 1.25, 10).rotateZ(Math.PI / 2);
    const heap = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    geos.push(jar, ewer, bowl, bale, heap);
    const M = new THREE.Matrix4();
    const Q = new THREE.Quaternion();
    const put = (b: MeshBuilder, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, s: number, color: THREE.Color, rot = 0, sx = s, sz = s) => {
      Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
      M.compose(new THREE.Vector3(ESTATE.x + lx, ESTATE.y + ly, ESTATE.z + lz), Q, new THREE.Vector3(sx, s, sz));
      b.geometry(g, M, color);
    };
    const chest = (lx: number, lz: number, rot: number, open: boolean, y0 = 0) => {
      const builders = [est, gold, decor];
      for (const b of builders) b.frame(ESTATE.x + lx, ESTATE.y + y0, ESTATE.z + lz, rot, p);
      est.box(0, 0.33, 0, chestW, 0.66, 0.78, rng() < 0.5 ? CEDAR : CEDAR_DARK, { bottom: true });
      for (const s of [-1, 0, 1]) gold.box(s * (chestW / 2 - 0.12), 0.34, 0, 0.07, 0.7, 0.82, GOLD);
      gold.box(0, 0.64, 0, chestW + 0.04, 0.05, 0.82, GOLD);
      if (!open) {
        est.box(0, 0.76, 0, chestW + 0.02, 0.2, 0.8, CEDAR);
        gold.box(0, 0.78, 0.41, 0.16, 0.16, 0.04, GOLD);
      } else {
        // Lid standing open towards the wall, and the chest heaped with gold.
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const ox = -0.42 * s;
        const oz = -0.42 * c;
        est.orientedBox(ESTATE.x + lx + ox, ESTATE.y + y0 + 1.02, ESTATE.z + lz + oz, chestW + 0.02, 0.76, 0.1, rot, -0.22, 0, CEDAR);
        put(gold, heap, lx, y0 + 0.6, lz, 0.18, rng() < 0.75 ? GOLD : SILVER, rot, chestW * 0.46, 0.36);
      }
      for (const b of builders) b.frame(ESTATE.x, ESTATE.y, ESTATE.z, 0, p);
    };
    // Back wall: a row of chests, some open (they face the doorway, +z).
    const nb = Math.floor(backStrip.w / (chestW + 0.25));
    for (let k = 0; k < nb; k++) {
      const lx = backStrip.lx + ((k + 0.5) / nb - 0.5) * backStrip.w;
      chest(lx, backStrip.lz + 0.08, 0, (k + i) % 3 === 1);
      if (i % 2 === 0 && k % 2 === 0) chest(lx, backStrip.lz + 0.08, 0, false, 0.96);
    }
    // Side walls: a different arrangement in each room.
    const sides = [leftStrip, rightStrip];
    sides.forEach((strip, si) => {
      const kind = (i + si * 2) % 4;
      const along = strip.d;
      const z0 = strip.lz - along / 2;
      const facing = si === 0 ? -Math.PI / 2 : Math.PI / 2;
      if (kind === 0) {
        // Tall storage jars.
        const n = Math.floor(along / 0.82);
        for (let k = 0; k < n; k++) put(est, jar, strip.lx + (rng() - 0.5) * 0.25, 0, z0 + (k + 0.5) * (along / n), 0.95 + rng() * 0.2, TERRACOTTA.clone().multiplyScalar(0.85 + rng() * 0.3), rng() * 6);
      } else if (kind === 1) {
        // Bales of dyed cloth stacked in a pyramid.
        const n = Math.floor(along / 1.35);
        for (let k = 0; k < n; k++) {
          const z = z0 + (k + 0.5) * (along / n);
          for (let row = 0; row < 3; row++) {
            for (let c = 0; c < 3 - row; c++) {
              const x = strip.lx + (c - (2 - row) / 2) * 0.56 * (si === 0 ? 1 : -1) * 0.75;
              put(decor, bale, x, 0.27 + row * 0.47, z, 1, FABRICS[(k * 3 + row + c) % FABRICS.length], Math.PI / 2);
            }
          }
        }
      } else {
        // Cedar shelving with gold and silver vessels (kind 2), or chests with ingots stacked on top (kind 3).
        if (kind === 2) {
          for (const y of [0.55, 1.15, 1.75]) est.box(strip.lx, y, strip.lz, strip.w - 0.15, 0.06, along, CEDAR);
          for (const zz of [z0 + 0.1, z0 + along - 0.1]) est.box(strip.lx, 0.9, zz, strip.w - 0.15, 1.8, 0.08, CEDAR_DARK);
          for (const y of [0.58, 1.18, 1.78]) {
            const n = Math.floor(along / 0.45);
            for (let k = 0; k < n; k++) {
              const z = z0 + (k + 0.5) * (along / n);
              const metal = rng() < 0.7 ? GOLD : SILVER;
              if (rng() < 0.55) put(gold, ewer, strip.lx + (rng() - 0.5) * 0.4, y, z, 0.9 + rng() * 0.4, metal, rng() * 6);
              else put(gold, bowl, strip.lx + (rng() - 0.5) * 0.4, y, z, 0.9 + rng() * 0.3, metal, rng() * 6);
            }
          }
        } else {
          const n = Math.floor(along / (chestW + 0.3));
          for (let k = 0; k < n; k++) {
            const z = z0 + (k + 0.5) * (along / n);
            chest(strip.lx, z, facing, false);
            // Ingots stacked crosswise.
            for (let row = 0; row < 3; row++) {
              for (let c = 0; c < 3; c++) {
                const rot = row % 2 ? 0 : Math.PI / 2;
                const ox = row % 2 ? (c - 1) * 0.22 : 0;
                const oz = row % 2 ? 0 : (c - 1) * 0.22;
                gold.frame(ESTATE.x + strip.lx + ox, ESTATE.y + 0.88 + row * 0.1, ESTATE.z + z + oz, rot, p);
                gold.box(0, 0.05, 0, 0.42, 0.1, 0.18, GOLD);
              }
            }
            gold.frame(ESTATE.x, ESTATE.y, ESTATE.z, 0, p);
          }
        }
      }
    });
    for (const g of geos) g.dispose();
  }

  // ---------------------------------------------------------------- town geometry

  /** A solid part of a building: a block in its frame, from `from` to `to` metres above its foot. */
  private part(b: Building, lx: number, lz: number, w: number, d: number, from: number, to: number): void {
    const [x, z] = toWorld(b, lx, lz);
    this.solids.push({ kind: 'rect', tag: 'part', x, z, hw: w / 2, hd: d / 2, rot: b.rot, y0: b.baseY + from, y1: b.baseY + to });
  }

  private addBuilding(mb: MeshBuilder, b: Building): void {
    const rng = createRng(Math.floor(b.seed * 1e9) + b.id * 7919);
    const tint = TINTS[Math.floor(rng() * TINTS.length)];
    // Town units never sink; the pivot lets those near the dwelling tremble.
    mb.frame(b.x, b.baseY, b.z, b.rot, { ...STILL, pivot: [b.x, b.baseY, b.z] });
    if (b.kind === 'house') {
      this.addRoom(mb, b, b.rooms[0], tint, rng, b.doorSide, b.doorOffset);
      if (rng() < 0.32 && b.rooms[0].h < 5.5) {
        // A small room on the roof.
        const r = b.rooms[0];
        const rw = r.w * 0.42;
        const rd = r.d * 0.45;
        const sx = rng() < 0.5 ? -1 : 1;
        const sz = rng() < 0.5 ? -1 : 1;
        const roof: Block = { lx: r.lx + sx * (r.w / 2 - rw / 2 - 0.25), lz: r.lz + sz * (r.d / 2 - rd / 2 - 0.25), w: rw, d: rd, h: 2.3 };
        mb.box(roof.lx, r.h + roof.h / 2, roof.lz, roof.w, roof.h, roof.d, tint, { grime: 0.1 });
        this.part(b, roof.lx, roof.lz, roof.w + 0.3, roof.d + 0.3, r.h, r.h + roof.h);
        const f = face(roof, (sz < 0 ? 2 : 0) as Side);
        this.doorAt(mb, b, f, 0, r.h, 0.9, 1.8);
      }
      if (rng() < 0.16) this.addAwning(mb, b, rng);
    } else {
      for (const w of b.walls) {
        mb.box(w.lx, (w.h - 0.7) / 2, w.lz, w.w, w.h + 0.7, w.d, tint, { grime: 0.28 });
        mb.box(w.lx, w.h + 0.05, w.lz, w.w + 0.1, 0.12, w.d + 0.1, COPING.clone().multiply(tint));
      }
      // Lintel over the compound doorway.
      const df = face({ lx: 0, lz: 0, w: b.w, d: b.d }, b.doorSide);
      const lh = b.walls[0]?.h ?? 2.5;
      const dx = df.cx + (df.tx ? b.doorOffset : 0) - df.nx * 0.25;
      const dz = df.cz + (df.tx ? 0 : b.doorOffset) - df.nz * 0.25;
      mb.box(dx, lh - 0.12, dz, df.tx ? 2.3 : 0.7, 0.24, df.tx ? 0.7 : 2.3, WOOD);
      this.part(b, dx, dz, df.tx ? 2.3 : 0.7, df.tx ? 0.7 : 2.3, lh - 0.24, lh + 0.1);
      for (const r of b.rooms) {
        // Rooms open onto the courtyard.
        const inward: Side = Math.abs(r.lz) > Math.abs(r.lx) ? (r.lz > 0 ? 0 : 2) : r.lx > 0 ? 3 : 1;
        this.addRoom(mb, b, r, tint, rng, inward, (rng() - 0.5) * Math.max(0, (inward % 2 === 0 ? r.w : r.d) - 2.5) * 0.6);
      }
      if (this.smokeSources.length < 16 && rng() < 0.3) {
        const r = b.rooms[0];
        const [x, z] = toWorld(b, r.lx, r.lz);
        this.smokeSources.push(new THREE.Vector3(x, b.baseY + r.h + 0.6, z));
      }
    }
  }

  private addRoom(mb: MeshBuilder, b: Building, r: Block, tint: THREE.Color, rng: () => number, doorSide: Side, doorOffset: number): void {
    const t = tint.clone().multiplyScalar(0.94 + rng() * 0.08);
    mb.box(r.lx, (r.h - 0.7) / 2, r.lz, r.w, r.h + 0.7, r.d, t, { grime: 0.3 });
    // Parapet around the flat roof.
    if (rng() < 0.85) {
      const ph = 0.42;
      const pt = 0.22;
      const y = r.h + ph / 2;
      mb.box(r.lx, y, r.lz - r.d / 2 + pt / 2, r.w, ph, pt, t);
      mb.box(r.lx, y, r.lz + r.d / 2 - pt / 2, r.w, ph, pt, t);
      mb.box(r.lx - r.w / 2 + pt / 2, y, r.lz, pt, ph, r.d - 2 * pt, t);
      mb.box(r.lx + r.w / 2 - pt / 2, y, r.lz, pt, ph, r.d - 2 * pt, t);
    }
    // Doorway.
    const f = face(r, doorSide);
    this.doorAt(mb, b, f, doorOffset, 0, 1.05, Math.min(2.05, r.h - 0.6));
    // Small windows high on the walls; some are lit at night.
    for (let s = 0 as Side; s < 4; s = (s + 1) as Side) {
      const fs = face(r, s);
      const n = Math.min(2, Math.floor(fs.len / 3.6));
      const rows = r.h > 5.4 ? [1.9, r.h - 1.2] : [Math.min(r.h - 1.0, 2.25)];
      for (const y of rows) {
        for (let i = 0; i < n; i++) {
          if (rng() < 0.45) continue;
          const off = ((i + 0.5) / n - 0.5) * fs.len * 0.8;
          if (s === doorSide && y < 2.4 && Math.abs(off - doorOffset) < 1.4) continue;
          const glow = rng() < 0.5 ? 1 : 0;
          const cx = fs.cx + (fs.tx ? off : 0) + fs.nx * 0.02;
          const cz = fs.cz + (fs.tx ? 0 : off) + fs.nz * 0.02;
          mb.box(cx, y, cz, fs.tx ? 0.46 : 0.08, 0.56, fs.tx ? 0.08 : 0.46, glow ? WINDOW : OPENING, { glow, top: false });
        }
      }
    }
    // Roof beams projecting below the parapet (high quality only).
    if (this.detail && rng() < 0.55) {
      const long: Side[] = r.w >= r.d ? [0, 2] : [1, 3];
      for (const s of long) {
        const fs = face(r, s);
        const n = Math.floor(fs.len / 1.1);
        this.part(b, fs.cx + fs.nx * 0.22, fs.cz + fs.nz * 0.22, fs.tx ? fs.len : 0.44, fs.tx ? 0.44 : fs.len, r.h - 0.4, r.h - 0.24);
        for (let i = 0; i < n; i++) {
          const off = ((i + 0.5) / n - 0.5) * fs.len;
          const cx = fs.cx + (fs.tx ? off : 0) + fs.nx * 0.22;
          const cz = fs.cz + (fs.tx ? 0 : off) + fs.nz * 0.22;
          mb.box(cx, r.h - 0.32, cz, fs.tx ? 0.14 : 0.44, 0.14, fs.tx ? 0.44 : 0.14, WOOD, { top: true });
        }
      }
    }
  }

  private doorAt(mb: MeshBuilder, b: Building, f: FaceInfo, offset: number, y0: number, width: number, height: number): void {
    const cx = f.cx + (f.tx ? offset : 0) + f.nx * 0.04;
    const cz = f.cz + (f.tx ? 0 : offset) + f.nz * 0.04;
    mb.box(cx, y0 + height / 2, cz, f.tx ? width : 0.1, height, f.tx ? 0.1 : width, DOOR, { top: false });
    mb.box(cx + f.nx * 0.05, y0 + height + 0.1, cz + f.nz * 0.05, f.tx ? width + 0.5 : 0.22, 0.18, f.tx ? 0.22 : width + 0.5, WOOD);
    this.part(b, cx + f.nx * 0.05, cz + f.nz * 0.05, f.tx ? width + 0.5 : 0.24, f.tx ? 0.24 : width + 0.5, y0 + height, y0 + height + 0.2);
  }

  private addAwning(mb: MeshBuilder, b: Building, rng: () => number): void {
    const f = face({ lx: 0, lz: 0, w: b.w, d: b.d }, b.doorSide);
    const cloth = CLOTH[Math.floor(rng() * CLOTH.length)];
    const depth = 1.5;
    const width = 2.6;
    const cx = f.cx + (f.tx ? b.doorOffset : 0) + (f.nx * depth) / 2;
    const cz = f.cz + (f.tx ? 0 : b.doorOffset) + (f.nz * depth) / 2;
    mb.box(cx, 2.55, cz, f.tx ? width : depth, 0.05, f.tx ? depth : width, cloth);
    this.part(b, cx, cz, f.tx ? width : depth, f.tx ? depth : width, 2.5, 2.6);
    for (const s of [-1, 1]) {
      const px = f.cx + (f.tx ? b.doorOffset + s * (width / 2 - 0.1) : 0) + f.nx * (depth - 0.1);
      const pz = f.cz + (f.tx ? 0 : b.doorOffset + s * (width / 2 - 0.1)) + f.nz * (depth - 0.1);
      mb.box(px, 1.25, pz, 0.08, 2.5, 0.08, WOOD);
      this.part(b, px, pz, 0.08, 0.08, 0, 2.5);
    }
  }

  private addEnclosure(mb: MeshBuilder, grid: HeightGrid): void {
    const { segments, towers } = enclosure();
    const tint = C(0xeadcc6);
    for (const s of segments) {
      const y = sampleGrid(grid, s.x, s.z) - 0.2;
      mb.frame(s.x, y, s.z, s.rot, { ...STILL, pivot: [s.x, y, s.z] });
      mb.box(0, (s.height - 1) / 2, 0, s.length, s.height + 1, s.thickness, tint, { grime: 0.3 });
      mb.box(0, s.height + 0.08, 0, s.length, 0.16, s.thickness + 0.14, COPING.clone().multiply(tint));
    }
    for (const t of towers) {
      const y = sampleGrid(grid, t.x, t.z) - 0.2;
      mb.frame(t.x, y, t.z, t.rot, { ...STILL, pivot: [t.x, y, t.z] });
      mb.box(0, (t.height - 1) / 2, 0, t.size, t.height + 1, t.size, tint, { grime: 0.3 });
      const ph = 0.6;
      for (const [x, z, w, d] of [
        [0, -t.size / 2 + 0.15, t.size, 0.3],
        [0, t.size / 2 - 0.15, t.size, 0.3],
        [-t.size / 2 + 0.15, 0, 0.3, t.size - 0.6],
        [t.size / 2 - 0.15, 0, 0.3, t.size - 0.6],
      ]) {
        mb.box(x, t.height + ph / 2, z, w, ph, d, tint);
      }
    }
  }

  private addWell(mb: MeshBuilder, grid: HeightGrid): void {
    const w = LOCATIONS.well;
    const y = sampleGrid(grid, w.x, w.z);
    mb.frame(w.x, y, w.z, 0, STILL);
    const ring = new THREE.CylinderGeometry(1.25, 1.35, 0.9, 32, 1, true);
    const m = new THREE.Matrix4().makeTranslation(w.x, y + 0.45, w.z);
    mb.geometry(ring, m, C(0xd8c6a8));
    const inner = inward(new THREE.CylinderGeometry(1.0, 1.0, 0.9, 32, 1, true));
    mb.geometry(inner, m, C(0x5a4a3a));
    const cap = new THREE.RingGeometry(1.0, 1.26, 32).rotateX(-Math.PI / 2);
    mb.geometry(cap, new THREE.Matrix4().makeTranslation(w.x, y + 0.91, w.z), C(0xe2d2b6));
    const waterDisc = new THREE.CircleGeometry(1.0, 32).rotateX(-Math.PI / 2);
    mb.geometry(waterDisc, new THREE.Matrix4().makeTranslation(w.x, y + 0.2, w.z), C(0x0e0c0a));
    for (const g of [ring, inner, cap, waterDisc]) g.dispose();
    mb.box(-1.25, 1.3, 0, 0.16, 2.6, 0.16, WOOD);
    mb.box(1.25, 1.3, 0, 0.16, 2.6, 0.16, WOOD);
    mb.box(0, 2.55, 0, 2.8, 0.16, 0.16, WOOD);
  }

  /** Weathered remains of an older settlement on the hill (symbolic reminder of 28:78; reconstruction). */
  private addOldRuins(mb: MeshBuilder, grid: HeightGrid): void {
    const rng = createRng(78);
    const stone = C(0xb7a68a);
    const drum = new THREE.CylinderGeometry(0.62, 0.66, 1, 12).translate(0, 0.5, 0);
    for (const r of oldRuins()) {
      const y = sampleGrid(grid, r.x, r.z) - 0.35;
      mb.frame(r.x, y, r.z, r.rot, STILL);
      const col = stone.clone().multiplyScalar(0.8 + rng() * 0.25);
      if (r.kind === 0) {
        // A broken wall stub with an uneven top.
        const n = Math.max(1, Math.round(r.w / 1.2));
        for (let i = 0; i < n; i++) {
          const h = r.h * (0.5 + rng() * 0.6);
          mb.box(((i + 0.5) / n - 0.5) * r.w, h / 2, 0, r.w / n + 0.02, h, r.d, col, { grime: 0.35 });
        }
      } else {
        const m = new THREE.Matrix4().compose(new THREE.Vector3(r.x, y, r.z), new THREE.Quaternion(), new THREE.Vector3(1, r.h, 1));
        mb.geometry(drum, m, col);
      }
    }
    drum.dispose();
  }

  // ---------------------------------------------------------------- town props

  private buildProps(grid: HeightGrid): void {
    const rng = createRng(2468);
    const jarPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const r = 0.06 + Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.26 + (t > 0.85 ? 0.05 : 0);
      jarPts.push(new THREE.Vector2(r, t * 0.8));
    }
    const jarGeo = new THREE.LatheGeometry(jarPts, 9);
    const basketGeo = new THREE.CylinderGeometry(0.32, 0.26, 0.34, 10).translate(0, 0.17, 0);
    const woodGeo = new THREE.BoxGeometry(1.2, 0.5, 0.6).translate(0, 0.25, 0);
    const ovenGeo = new THREE.SphereGeometry(0.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const benchGeo = new THREE.BoxGeometry(1.6, 0.45, 0.45).translate(0, 0.225, 0);
    const troughGeo = new THREE.BoxGeometry(2.2, 0.5, 0.7).translate(0, 0.25, 0);
    const kinds = [
      { geo: jarGeo, color: 0xb0704a, list: [] as THREE.Matrix4[] },
      { geo: basketGeo, color: 0xa88a5a, list: [] as THREE.Matrix4[] },
      { geo: woodGeo, color: 0x6a5038, list: [] as THREE.Matrix4[] },
      { geo: ovenGeo, color: 0xb89a7a, list: [] as THREE.Matrix4[] },
      { geo: benchGeo, color: 0x7a5a40, list: [] as THREE.Matrix4[] },
      { geo: troughGeo, color: 0x9a8a72, list: [] as THREE.Matrix4[] },
    ];
    const put = (k: number, x: number, z: number, rot: number, s = 1) => {
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(x, sampleGrid(grid, x, z) - 0.02, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot),
        new THREE.Vector3(s, s, s),
      );
      kinds[k].list.push(m);
      const geo = kinds[k].geo;
      geo.computeBoundingBox();
      const { min, max } = geo.boundingBox as THREE.Box3;
      const y = sampleGrid(grid, x, z);
      // A basket is no higher than a step, but nobody walks through it.
      const y1 = y + Math.max(0.45, max.y * s);
      if (k >= 2 && k !== 3) this.solids.push({ kind: 'rect', tag: 'prop', x, z, hw: max.x * s, hd: max.z * s, rot, y0: y - 1, y1 });
      else this.solids.push({ kind: 'circle', tag: 'prop', x, z, r: Math.max(max.x, -min.x) * s, y0: y - 1, y1 });
    };
    for (const b of buildings()) {
      const d = doorWorld(b);
      const tx = -d.nz;
      const tz = d.nx;
      const rot = -Math.atan2(d.nz, d.nx);
      if (rng() < 0.55) {
        const n = 1 + Math.floor(rng() * 3);
        const side = rng() < 0.5 ? -1 : 1;
        for (let i = 0; i < n; i++) put(0, d.x + d.nx * 0.55 + tx * side * (1.0 + i * 0.55), d.z + d.nz * 0.55 + tz * side * (1.0 + i * 0.55), rng() * 6, 0.85 + rng() * 0.3);
      }
      if (rng() < 0.25) put(1, d.x + d.nx * 0.7 - tx * 1.3, d.z + d.nz * 0.7 - tz * 1.3, rng() * 6);
      if (rng() < 0.18) put(2, d.x + d.nx * 0.6 + tx * 2.0, d.z + d.nz * 0.6 + tz * 2.0, rot + Math.PI / 2);
      if (rng() < 0.15) put(4, d.x + d.nx * 0.5 - tx * 2.0, d.z + d.nz * 0.5 - tz * 2.0, rot + Math.PI / 2);
      if (b.kind !== 'house' && rng() < 0.7) {
        const [ox, oz] = toWorld(b, (rng() - 0.5) * b.w * 0.3, (rng() - 0.5) * b.d * 0.3);
        put(3, ox, oz, rng() * 6);
        const [jx, jz] = toWorld(b, (rng() - 0.5) * b.w * 0.4, (rng() - 0.5) * b.d * 0.4);
        put(0, jx, jz, rng() * 6, 1.1);
      }
    }
    // Around the well and the west gate.
    const w = LOCATIONS.well;
    for (let i = 0; i < 6; i++) put(0, w.x + Math.cos(i * 1.1) * 2.4, w.z + Math.sin(i * 1.1) * 2.4, rng() * 6, 1.1);
    put(5, w.x + 3.2, w.z - 1.5, 0.4);
    put(5, LOCATIONS.westGate.x + 9, LOCATIONS.westGate.z + 6, 0.1);
    for (const k of kinds) {
      const mat = new THREE.MeshStandardMaterial({ color: k.color, roughness: 0.9, metalness: 0 });
      const im = new THREE.InstancedMesh(k.geo, mat, Math.max(1, k.list.length));
      k.list.forEach((m, i) => im.setMatrixAt(i, m));
      im.count = k.list.length;
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = false;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      im.name = 'Props';
      this.props.push(im);
      this.disposables.push(k.geo, mat);
    }
  }

  // ---------------------------------------------------------------- frame

  update(ctx: FrameContext, d: Readonly<DestructionState>, daylight: number): void {
    const gone = d.sink >= 0.999;
    for (const m of this.meshes) if (m.name !== 'Town') m.visible = !gone;
    this.ruinsMesh.visible = d.ruin >= 0.92;
    this.lamps.visible = d.sink < 0.01 && d.phase !== 'done';
    // Gold and water reflect a neutral studio environment: dim it in low light.
    const env = 0.25 + 0.95 * daylight;
    this.gold.envMapIntensity = env * (1 - 0.5 * d.dust);
    this.water.envMapIntensity = env * 0.8;
    // A warm light inside the storeroom nearest the camera (one light for all five).
    const cam = ctx.camera.position;
    let best = -1;
    let bd = 13;
    this.storeCentres.forEach((c, i) => {
      const dd = Math.hypot(cam.x - c.x, cam.z - c.z);
      if (dd < bd && cam.y < c.y + 5) {
        bd = dd;
        best = i;
      }
    });
    const target = best >= 0 && d.sink < 0.01 ? 14 * clamp01((13 - bd) / 5) : 0;
    if (best >= 0) this.storeLight.position.copy(this.storeCentres[best]);
    this.storeLight.intensity += (target - this.storeLight.intensity) * Math.min(1, ctx.realDt * 6);
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    for (const p of this.props) p.dispose();
    this.lamps.dispose();
    this.storeLight.dispose();
    this.object.removeFromParent();
  }
}

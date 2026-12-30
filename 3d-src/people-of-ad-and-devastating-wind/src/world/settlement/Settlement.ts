import * as THREE from 'three';
import { clamp } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, StormState } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import {
  type Block,
  type Building,
  CISTERN,
  GATE_ANGLES,
  HALL,
  HALL_COLUMN,
  SPRINGS,
  WALL,
  WALL_RADIUS,
  WIND_DIR,
  buildingHeight,
  buildings,
  cityWall,
  hallColumns,
  monuments,
  stronghold,
  toWorld,
} from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_WIND } from '../storm';
import type { Fall, Solid } from '../../controls/solid/solids';
import { Heaps } from './heaps';
import { GLSL_FALL_PARS, type FallParams, MeshBuilder, STILL, type SolidBox, type WindowSpec, fallAxis, fallProgress } from './MeshBuilder';
import { addRelief } from '../../gfx/relief';

export interface SettlementOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  wallMap: THREE.Texture;
  wallNormal: THREE.Texture;
  grid: HeightGrid;
}

/** A unit that gives way during the storm (for dust bursts and sound). */
export interface CollapseSource {
  x: number;
  y: number;
  z: number;
  delay: number;
  size: number;
}

/** Final resting place of a fallen column or column drum (for collision in the aftermath). */
export interface FallenPiece {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
  y0: number;
  y1: number;
}

const C = (hex: number) => new THREE.Color(hex);
/** Mud-brick and plaster tints (multiplied with the wall texture). Reconstruction. */
const TINTS = [0xffffff, 0xf8eadb, 0xf2dcc4, 0xead2b4, 0xe2c6a2, 0xd9b994, 0xf6e4cc, 0xe8d6bc].map(C);
const LIME = C(0xfff8ee);
const STONE = C(0xf0e2c8);
const STONE_DARK = C(0xd6c2a0);
const WOOD = C(0x5a4230);
const DOOR = C(0x3a2a1e);
const OPENING = C(0x100c09);

type Side = 0 | 1 | 2 | 3;

interface FaceInfo {
  cx: number;
  cz: number;
  nx: number;
  nz: number;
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
  const room = b.kind === 'compound' ? { lx: 0, lz: 0, w: b.w, d: b.d } : b.rooms[0];
  const f = face(room, b.doorSide);
  const lx = f.cx + (f.tx ? b.doorOffset : 0);
  const lz = f.cz + (f.tx ? 0 : b.doorOffset);
  const [x, z] = toWorld(b, lx, lz);
  const [ex, ez] = toWorld(b, lx + f.nx, lz + f.nz);
  return { x, z, nx: ex - x, nz: ez - z };
}

/** A noted box as something to keep out of, following it through its fall. */
function solidOf(b: SolidBox, damage: () => number): Solid {
  const { x, z, hw, hd, rot, y0, y1, unit } = b;
  if (unit.maxTilt <= 0) return { kind: 'rect', x, z, hw, hd, rot, y0, y1 };
  const { pivot, maxTilt, delay, drop } = unit;
  const fall: Fall = { pivot, axis: fallAxis(unit.fallAngle), tilt: maxTilt, drop, at: () => fallProgress(damage(), delay) };
  const reach = Math.hypot(Math.hypot(x - pivot[0], z - pivot[2]) + Math.hypot(hw, hd), Math.max(Math.abs(y0 - pivot[1]), Math.abs(y1 - pivot[1])));
  return { kind: 'falling', x, z, hw, hd, rot, y0, y1, fall, reach };
}

/** Direction the wind blows towards, as an angle in the x/z plane. */
const WIND_ANGLE = Math.atan2(WIND_DIR[1], WIND_DIR[0]);

/**
 * The settlement: tower houses, courtyard compounds, the city wall with its
 * towers and gates, the columned hall, the monuments on the high places, the
 * stronghold and the cistern — one merged mesh whose vertex shader lets each
 * damaged unit tip over and fall during the storm. Water surfaces are separate.
 * Architecture, materials and the pattern of damage are artistic reconstruction.
 */
export class Settlement {
  readonly object = new THREE.Group();
  readonly collapseSources: CollapseSource[] = [];
  readonly fallenPieces: FallenPiece[] = [];
  /** What one cannot pass through besides the layout's walls: gates, lintels, and all that falls, wherever it is by now. */
  readonly solids: Solid[];
  /** The heaps of rubble as ground to walk over. */
  readonly heaps: Heaps;
  /** Heaps of rubble that appear where masonry gives way. */
  private readonly rubble: Array<{ x: number; z: number; y: number; r: number; h: number; delay: number }> = [];
  private readonly mesh: THREE.Mesh;
  private readonly water: THREE.Mesh;
  private readonly rubbleMesh: THREE.InstancedMesh;
  private readonly disposables: Array<{ dispose(): void }> = [];
  private readonly rng = createRng(4747);
  private readonly merlonStep: number;
  private readonly detail: boolean;
  private lastDamage = 0;
  /** Called when a unit starts to fall (x, z, size). */
  onCollapse: ((x: number, y: number, z: number, size: number) => void) | null = null;

  constructor(opts: SettlementOptions) {
    this.object.name = 'Settlement';
    this.detail = opts.quality.detail;
    this.merlonStep = opts.quality.level === 'high' ? 1.5 : opts.quality.level === 'medium' ? 2.1 : 3.4;
    const mb = new MeshBuilder();
    for (const b of buildings()) this.addBuilding(mb, b);
    this.addCityWall(mb, opts.grid);
    this.addHall(mb, opts.grid);
    this.addMonuments(mb);
    this.addStronghold(mb);
    const waterGeo = this.addWaterworks(mb, opts.grid);
    const geo = mb.build();

    const shared = opts.shared;
    this.solids = mb.solids.map((b) => solidOf(b, () => shared.uDamage.value));
    const mat = new THREE.MeshStandardMaterial({ map: opts.wallMap, normalMap: opts.wallNormal, vertexColors: true, roughness: 0.94, metalness: 0 });
    mat.name = 'Settlement';
    mat.normalScale.set(0.8, 0.8);
    const uniforms = {
      uDamage: shared.uDamage,
      uTime: shared.uTime,
      uSand: shared.uSand,
      uWindDir: shared.uWindDir,
      uFront: shared.uFront,
      uWindPre: shared.uWindPre,
      uWindIn: shared.uWindIn,
      uGust: shared.uGust,
    };
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          ${GLSL_FALL_PARS}
          attribute vec4 aFace;
          varying vec4 vFace;
          varying vec3 vWNormal;
          varying vec3 vWPos;
          varying float vSeed;`,
        )
        .replace('#include <beginnormal_vertex>', 'float lt = fallProgress();\nmat3 R = fallRotation(lt);\nvec3 objectNormal = R * normal;')
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = fallPosition(position, lt, R);
          vFace = aFace;
          vWNormal = objectNormal;
          vWPos = transformed;
          vSeed = floor(aPivot.x * 0.37) + floor(aPivot.z * 0.53);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uSand;
          uniform vec2 uWindDir;
          varying vec4 vFace;
          varying vec3 vWNormal;
          varying vec3 vWPos;
          varying float vSeed;
          float sh21(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          // Procedural windows with lime-washed frames on walls that carry a window pattern.
          if (vFace.w > 0.5) {
            float first = floor(vFace.w / 100.0);
            float sh = vFace.w - first * 100.0;
            float storey = floor(vFace.y / sh);
            float fy = vFace.y / sh - storey;
            float n = max(1.0, floor(vFace.z / 2.6));
            float u = (vFace.x / max(vFace.z, 0.1) + 0.5) * n;
            float cell = floor(u);
            float fx = u - cell;
            float r = sh21(vec2(cell + vSeed, storey * 1.7 + vSeed * 0.3));
            float open = step(first, storey) * step(0.32, r) * step(0.0, vFace.y);
            float wx = smoothstep(0.33, 0.35, fx) * (1.0 - smoothstep(0.65, 0.67, fx));
            float wy = smoothstep(0.38, 0.4, fy) * (1.0 - smoothstep(0.76, 0.78, fy));
            float fxF = smoothstep(0.27, 0.29, fx) * (1.0 - smoothstep(0.71, 0.73, fx));
            float fyF = smoothstep(0.33, 0.35, fy) * (1.0 - smoothstep(0.83, 0.85, fy));
            float frameM = fxF * fyF * open * (1.0 - wx * wy) * step(0.55, r);
            float band = (1.0 - smoothstep(0.03, 0.06, fy)) * step(1.0, storey) * 0.35;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.9, 0.84), max(frameM * 0.9, band));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.024, 0.02), wx * wy * open);
          }
          // Sand settling on ledges and driven onto the windward faces.
          {
            vec3 nn = normalize(vWNormal);
            float up = clamp(nn.y, 0.0, 1.0);
            float windward = clamp(-dot(nn.xz, uWindDir), 0.0, 1.0);
            float grain = sh21(floor(vWPos.xz * 3.0) + floor(vWPos.y * 3.0));
            float amt = uSand * clamp(0.75 * up + 0.42 * windward * (0.6 + 0.4 * grain), 0.0, 0.9);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.48, 0.32), amt);
          }`,
        );
    };
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    depth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLSL_FALL_PARS}`)
        .replace('#include <begin_vertex>', 'float lt = fallProgress();\nmat3 R = fallRotation(lt);\nvec3 transformed = fallPosition(position, lt, R);');
    };
    addRelief(mat, { kind: 'wall', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.name = 'SettlementMesh';
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.disposables.push(geo, mat, depth);

    // Water of the cistern and the springs: a darker, glossy surface with a slight ripple from the wind.
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x2e4a46, roughness: 0.12, metalness: 0.05 });
    waterMat.name = 'Water';
    waterMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uTime: shared.uTime, uWindDir: shared.uWindDir, uFront: shared.uFront, uWindPre: shared.uWindPre, uWindIn: shared.uWindIn, uGust: shared.uGust, uSand: shared.uSand });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = transformed;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vWP;\nuniform float uSand;\n${GLSL_WIND.replace('uniform float uTime;', 'uniform float uTime;')}`)
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          {
            float w = windAt(vWP.xz);
            vec2 p = vWP.xz;
            float a = sin(dot(p, uWindDir) * 2.1 - uTime * (2.0 + 6.0 * w)) * 0.5 + sin(dot(p, vec2(0.7, -0.4)) * 3.3 + uTime * 1.3) * 0.5;
            normal = normalize(normal + vec3(uWindDir.x, 0.0, uWindDir.y) * a * (0.04 + 0.25 * w));
          }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.33, 0.22), clamp(uSand * 1.4 - 0.2, 0.0, 1.0));`,
        );
    };
    this.water = new THREE.Mesh(waterGeo, waterMat);
    this.water.name = 'Water';
    this.water.receiveShadow = true;
    this.disposables.push(waterGeo, waterMat);

    // Rubble heaps where masonry gave way; each grows from nothing as its unit collapses.
    const heap = new THREE.IcosahedronGeometry(1, 1);
    {
      const hp = heap.attributes.position;
      const hr = createRng(31);
      for (let i = 0; i < hp.count; i++) {
        const k = 0.7 + hr() * 0.55;
        hp.setXYZ(i, hp.getX(i) * k, Math.max(-0.2, hp.getY(i)) * k, hp.getZ(i) * k);
      }
      heap.computeVertexNormals();
    }
    const delays = new Float32Array(Math.max(1, this.rubble.length));
    this.rubble.forEach((r, i) => (delays[i] = r.delay));
    heap.setAttribute('aDelay', new THREE.InstancedBufferAttribute(delays, 1));
    const rubbleMat = new THREE.MeshStandardMaterial({ map: opts.wallMap, roughness: 1, metalness: 0, color: 0xc8a882 });
    rubbleMat.name = 'Rubble';
    rubbleMat.onBeforeCompile = (shader) => {
      shader.uniforms.uDamage = shared.uDamage;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aDelay;\nuniform float uDamage;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= smoothstep(aDelay, aDelay + 0.09, uDamage);');
    };
    this.rubbleMesh = new THREE.InstancedMesh(heap, rubbleMat, Math.max(1, this.rubble.length));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const hr = createRng(32);
    this.heaps = new Heaps(heap);
    this.rubble.forEach((r, i) => {
      const turn = hr() * 6.28;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn);
      const size = new THREE.Vector3(r.r, r.r * r.h, r.r * (0.7 + hr() * 0.5));
      m4.compose(new THREE.Vector3(r.x, r.y - r.r * 0.25, r.z), q, size);
      this.rubbleMesh.setMatrixAt(i, m4);
      this.heaps.add({ x: r.x, y: r.y - r.r * 0.25, z: r.z, turn, sx: size.x, sy: size.y, sz: size.z, delay: r.delay });
    });
    this.rubbleMesh.count = this.rubble.length;
    this.rubbleMesh.instanceMatrix.needsUpdate = true;
    this.rubbleMesh.receiveShadow = true;
    this.rubbleMesh.frustumCulled = false;
    this.rubbleMesh.name = 'Rubble';
    this.disposables.push(heap, rubbleMat);

    this.object.add(this.mesh, this.water, this.rubbleMesh);
  }

  // ---------------------------------------------------------------- unit parameters

  /** A unit that falls downwind (± spread) when the damage reaches `delay`. */
  private unit(x: number, y: number, z: number, size: number, delay: number, tilt: number, drop: number, spread = 0.45): FallParams {
    const rng = this.rng;
    const fallAngle = WIND_ANGLE + (rng() - 0.5) * 2 * spread;
    this.collapseSources.push({ x, y, z, delay, size });
    return { pivot: [x, y, z], fallAngle, maxTilt: tilt, delay, drop };
  }

  /**
   * Mud-brick masonry giving way: the unit leans a little downwind and sinks
   * into the structure below (or the sand), leaving a stump, with a heap of
   * rubble appearing on the downwind side at ground level.
   */
  private collapse(x: number, y: number, z: number, size: number, delay: number, height: number, groundY: number): FallParams {
    const rng = this.rng;
    const p = this.unit(x, y, z, size, delay, 0.22 + rng() * 0.3, height + 0.8, 0.35);
    if (size > 1.5) {
      const d = 1.2 + rng() * 2.4;
      this.rubble.push({
        x: x + WIND_DIR[0] * d + (rng() - 0.5) * 2,
        z: z + WIND_DIR[1] * d + (rng() - 0.5) * 2,
        y: groundY,
        r: Math.min(5, 0.9 + size * 0.22 + height * 0.06),
        h: 0.35 + rng() * 0.25,
        delay: delay + 0.02,
      });
    }
    return p;
  }

  /** Pivot on the downwind edge of a footprint at height y (so a block tips over that edge). */
  private edgePivot(b: Pick<Building, 'x' | 'z' | 'rot'>, r: Pick<Block, 'lx' | 'lz' | 'w' | 'd'>): [number, number] {
    const [cx, cz] = toWorld(b, r.lx, r.lz);
    const ext = (Math.abs(Math.cos(b.rot) * WIND_DIR[0] - Math.sin(b.rot) * WIND_DIR[1]) * r.w) / 2 + (Math.abs(Math.sin(b.rot) * WIND_DIR[0] + Math.cos(b.rot) * WIND_DIR[1]) * r.d) / 2;
    return [cx + WIND_DIR[0] * ext, cz + WIND_DIR[1] * ext];
  }

  // ---------------------------------------------------------------- buildings

  private addBuilding(mb: MeshBuilder, b: Building): void {
    const rng = createRng(Math.floor(b.seed * 1e9) + b.id * 7919);
    const tint = TINTS[Math.floor(rng() * TINTS.length)];
    mb.frame(b.x, b.baseY, b.z, b.rot, STILL);
    if (b.kind === 'compound') {
      this.addCompound(mb, b, tint, rng);
      return;
    }
    const r = b.rooms[0];
    const H = r.h;
    const exposure = clamp((b.x * -WIND_DIR[0] + b.z * -WIND_DIR[1]) / WALL_RADIUS * 0.5 + 0.5, 0, 1);
    // Taller buildings lose their upper storeys more often; the windward side of the settlement suffers first.
    const tall = b.storeys >= 4;
    const breaks = tall && rng() < 0.45 + 0.25 * exposure;
    const keep = breaks ? Math.max(2, b.storeys - 1 - Math.floor(rng() * Math.min(3, b.storeys - 2))) : b.storeys;
    const splitH = keep * b.storeyH;
    const win: WindowSpec = { storeyH: b.storeyH, base: 0, firstStorey: b.kind === 'house' ? 0 : 1 };
    const t = tint.clone().multiplyScalar(0.94 + rng() * 0.08);
    // Lower part (always standing): footings below ground so slopes and sand never show a gap.
    mb.box(r.lx, (splitH - 0.8) / 2, r.lz, r.w, splitH + 0.8, r.d, t, { grime: 0.32, windows: win });
    this.door(mb, r, b.doorSide, b.doorOffset, b.kind === 'palace' ? 1.8 : 1.15, b.kind === 'palace' ? 2.8 : 2.15);
    let upper: FallParams | null = null;
    if (breaks) {
      const [px, pz] = this.edgePivot(b, r);
      const delay = clamp(0.12 + (1 - exposure) * 0.45 + rng() * 0.38, 0.05, 0.92);
      const extra = b.kind === 'palace' || (b.kind === 'tower' && b.storeys >= 4) ? b.storeyH + 2.4 : 1.8;
      upper = this.collapse(px, b.baseY + splitH, pz, Math.max(r.w, r.d), delay, H - splitH + extra, b.baseY);
      mb.setUnit(upper);
      mb.box(r.lx, (splitH + H) / 2, r.lz, r.w, H - splitH, r.d, t, { windows: win });
      mb.solid(r.lx, (splitH + H) / 2, r.lz, r.w, H - splitH, r.d);
    }
    // Lime-washed frieze below the roof line and the parapet with merlons.
    mb.setUnit(upper ?? this.parapetUnit(b, r, H, rng, exposure));
    mb.box(r.lx, H - 0.45, r.lz, r.w + 0.12, 0.38, r.d + 0.12, LIME.clone().multiply(t).lerp(LIME, 0.6));
    this.parapet(mb, r, H, t, b.kind === 'palace' ? 1.2 : 0.9);
    if (b.kind === 'palace' || (b.kind === 'tower' && rng() < 0.35 && b.storeys >= 4)) {
      // A smaller room on the roof.
      mb.setUnit(upper ?? STILL);
      const rw = r.w * (b.kind === 'palace' ? 0.55 : 0.45);
      const rd = r.d * (b.kind === 'palace' ? 0.55 : 0.45);
      const sx = (rng() - 0.5) * (r.w - rw) * 0.6;
      const sz = (rng() - 0.5) * (r.d - rd) * 0.6;
      const hh = b.storeyH * 0.9;
      mb.box(r.lx + sx, H + hh / 2, r.lz + sz, rw, hh, rd, t, { windows: { storeyH: hh, base: H, firstStorey: 0 } });
      mb.solid(r.lx + sx, H + hh / 2, r.lz + sz, rw, hh, rd);
      this.parapet(mb, { lx: r.lx + sx, lz: r.lz + sz, w: rw, d: rd }, H + hh, t, 0.7);
    }
    // Projecting beam ends below the frieze (high quality).
    if (this.detail && rng() < 0.6) {
      mb.setUnit(upper ?? STILL);
      for (const sd of [0, 2] as Side[]) {
        const fs = face(r, sd);
        const n = Math.floor(fs.len / 1.2);
        mb.solid(fs.cx + fs.nx * 0.22, H - 0.95, fs.cz + fs.nz * 0.22, fs.tx ? fs.len : 0.44, 0.14, fs.tx ? 0.44 : fs.len);
        for (let i = 0; i < n; i++) {
          const off = ((i + 0.5) / n - 0.5) * fs.len;
          mb.box(fs.cx + (fs.tx ? off : 0) + fs.nx * 0.22, H - 0.95, fs.cz + (fs.tx ? 0 : off) + fs.nz * 0.22, fs.tx ? 0.14 : 0.44, 0.14, fs.tx ? 0.44 : 0.14, WOOD);
        }
      }
    }
    mb.setUnit(STILL);
  }

  private parapetUnit(b: Building, r: Block, y: number, rng: () => number, exposure: number): FallParams {
    if (rng() > 0.55 + 0.3 * exposure) return STILL;
    const [px, pz] = this.edgePivot(b, r);
    const delay = clamp(0.02 + (1 - exposure) * 0.3 + rng() * 0.3, 0.01, 0.8);
    return this.collapse(px, b.baseY + y, pz, 2, delay, 1.7, b.baseY);
  }

  /** Parapet walls around a flat roof, with merlons. */
  private parapet(mb: MeshBuilder, r: Pick<Block, 'lx' | 'lz' | 'w' | 'd'>, y: number, tint: THREE.Color, ph: number): void {
    const pt = 0.32;
    const yy = y + ph / 2;
    mb.box(r.lx, yy, r.lz - r.d / 2 + pt / 2, r.w, ph, pt, tint);
    mb.box(r.lx, yy, r.lz + r.d / 2 - pt / 2, r.w, ph, pt, tint);
    mb.box(r.lx - r.w / 2 + pt / 2, yy, r.lz, pt, ph, r.d - 2 * pt, tint);
    mb.box(r.lx + r.w / 2 - pt / 2, yy, r.lz, pt, ph, r.d - 2 * pt, tint);
    const step = this.merlonStep;
    const mh = 0.62;
    const my = y + ph + mh / 2;
    // As solid as if it had no gaps between the merlons.
    mb.solid(r.lx, yy + mh / 2, r.lz - r.d / 2 + pt / 2, r.w, ph + mh, pt);
    mb.solid(r.lx, yy + mh / 2, r.lz + r.d / 2 - pt / 2, r.w, ph + mh, pt);
    mb.solid(r.lx - r.w / 2 + pt / 2, yy + mh / 2, r.lz, pt, ph + mh, r.d);
    mb.solid(r.lx + r.w / 2 - pt / 2, yy + mh / 2, r.lz, pt, ph + mh, r.d);
    for (const s of [0, 1, 2, 3] as Side[]) {
      const f = face(r, s);
      const n = Math.max(2, Math.floor(f.len / step));
      for (let i = 0; i <= n; i++) {
        const off = (i / n - 0.5) * (f.len - 0.5);
        if (step > 3 && i !== 0 && i !== n) continue;
        const cx = f.cx + (f.tx ? off : 0) - f.nx * pt / 2;
        const cz = f.cz + (f.tx ? 0 : off) - f.nz * pt / 2;
        mb.box(cx, my, cz, f.tx ? 0.46 : pt, mh, f.tx ? pt : 0.46, tint);
      }
    }
  }

  private door(mb: MeshBuilder, r: Block, side: Side, offset: number, width: number, height: number): void {
    const f = face(r, side);
    const cx = f.cx + (f.tx ? offset : 0) + f.nx * 0.04;
    const cz = f.cz + (f.tx ? 0 : offset) + f.nz * 0.04;
    mb.box(cx, height / 2, cz, f.tx ? width : 0.1, height, f.tx ? 0.1 : width, DOOR, { top: false });
    mb.box(cx + f.nx * 0.06, height + 0.12, cz + f.nz * 0.06, f.tx ? width + 0.6 : 0.24, 0.22, f.tx ? 0.24 : width + 0.6, WOOD);
    // The sand can rise as high as a door's lintel.
    mb.solid(cx + f.nx * 0.06, height + 0.12, cz + f.nz * 0.06, f.tx ? width + 0.6 : 0.24, 0.22, f.tx ? 0.24 : width + 0.6);
  }

  private addCompound(mb: MeshBuilder, b: Building, tint: THREE.Color, rng: () => number): void {
    const exposure = clamp((b.x * -WIND_DIR[0] + b.z * -WIND_DIR[1]) / WALL_RADIUS * 0.5 + 0.5, 0, 1);
    for (const w of b.walls) {
      // Windward walls may be pushed over (artistic).
      const [cx, cz] = toWorld(b, w.lx, w.lz);
      const facing = (cx - b.x) * -WIND_DIR[0] + (cz - b.z) * -WIND_DIR[1];
      let params = STILL;
      if (facing > 0.5 && rng() < 0.35 + 0.3 * exposure) {
        const delay = clamp(0.2 + rng() * 0.65, 0, 0.95);
        params = this.unit(cx, b.baseY, cz, Math.max(w.w, w.d), delay, 1.2 + rng() * 0.3, 0.2, 0.2);
      }
      mb.setUnit(params);
      mb.box(w.lx, (w.h - 0.8) / 2, w.lz, w.w, w.h + 0.8, w.d, tint, { grime: 0.3 });
      mb.box(w.lx, w.h + 0.06, w.lz, w.w + 0.1, 0.14, w.d + 0.1, LIME.clone().multiply(tint).lerp(LIME, 0.5));
      if (params !== STILL) mb.solid(w.lx, (w.h - 0.8) / 2, w.lz, w.w, w.h + 1, w.d);
    }
    mb.setUnit(STILL);
    // Lintel over the doorway.
    const df = face({ lx: 0, lz: 0, w: b.w, d: b.d }, b.doorSide);
    const lh = b.walls[0]?.h ?? 3.6;
    const dx = df.cx + (df.tx ? b.doorOffset : 0) - df.nx * 0.35;
    const dz = df.cz + (df.tx ? 0 : b.doorOffset) - df.nz * 0.35;
    mb.box(dx, lh - 0.15, dz, df.tx ? 2.8 : 0.9, 0.3, df.tx ? 0.9 : 2.8, WOOD);
    mb.solid(dx, lh - 0.15, dz, df.tx ? 2.8 : 0.9, 0.3, df.tx ? 0.9 : 2.8);
    for (const r of b.rooms) {
      const inward: Side = Math.abs(r.lz) > Math.abs(r.lx) ? (r.lz > 0 ? 0 : 2) : r.lx > 0 ? 3 : 1;
      const t = tint.clone().multiplyScalar(0.94 + rng() * 0.08);
      mb.box(r.lx, (r.h - 0.8) / 2, r.lz, r.w, r.h + 0.8, r.d, t, { grime: 0.3, windows: { storeyH: b.storeyH, base: 0, firstStorey: 1 } });
      this.door(mb, r, inward, (rng() - 0.5) * Math.max(0, (inward % 2 === 0 ? r.w : r.d) - 2.5) * 0.6, 1.1, 2.1);
      mb.setUnit(this.parapetUnit(b, r, r.h, rng, exposure));
      this.parapet(mb, r, r.h, t, 0.8);
      mb.setUnit(STILL);
    }
  }

  // ---------------------------------------------------------------- city wall, towers, gates

  private addCityWall(mb: MeshBuilder, grid: HeightGrid): void {
    const rng = createRng(555);
    const { segments, towers } = cityWall();
    const tint = C(0xead6b8);
    for (const s of segments) {
      const y = sampleGrid(grid, s.x, s.z) - 0.4;
      // Facing the wind: segments on the west-south-west side take the brunt.
      const nx = Math.cos(s.angle);
      const nz = -Math.sin(s.angle);
      const facing = -(nx * WIND_DIR[0] + nz * WIND_DIR[1]);
      mb.frame(s.x, y, s.z, s.rot, STILL);
      const breach = facing > 0.35 && rng() < 0.4;
      const lowH = breach ? s.height * (0.35 + rng() * 0.25) : s.height;
      mb.box(0, (lowH - 1) / 2, 0, s.length, lowH + 1, s.thickness, tint, { grime: 0.35 });
      if (breach) {
        const delay = clamp(0.25 + rng() * 0.6, 0, 0.95);
        mb.setUnit(this.collapse(s.x + WIND_DIR[0] * s.thickness / 2, y + lowH, s.z + WIND_DIR[1] * s.thickness / 2, s.length, delay, s.height - lowH + 1, y));
        mb.box(0, (lowH + s.height) / 2, 0, s.length, s.height - lowH, s.thickness, tint, { grime: 0 });
        mb.solid(0, (lowH + s.height) / 2, 0, s.length, s.height - lowH, s.thickness);
      }
      // Merlons along the outer edge.
      if (!breach && facing > 0.1 && rng() < 0.7) {
        mb.setUnit(this.collapse(s.x + WIND_DIR[0] * s.thickness / 2, y + s.height, s.z + WIND_DIR[1] * s.thickness / 2, 1, clamp(0.03 + rng() * 0.5, 0, 0.9), 1.1, y));
      }
      const n = Math.max(2, Math.floor(s.length / (this.merlonStep * 1.3)));
      for (let i = 0; i < n; i++) {
        const off = ((i + 0.5) / n - 0.5) * s.length;
        mb.box(off, s.height + 0.45, s.thickness / 2 - 0.25, 0.7, 0.9, 0.5, tint);
      }
      mb.setUnit(STILL);
    }
    for (const t of towers) {
      const y = sampleGrid(grid, t.x, t.z) - 0.4;
      mb.frame(t.x, y, t.z, t.rot, STILL);
      const nx = t.x / WALL_RADIUS;
      const nz = t.z / WALL_RADIUS;
      const facing = -(nx * WIND_DIR[0] + nz * WIND_DIR[1]);
      const topBreaks = rng() < (t.gate ? 0.35 : 0.3 + 0.3 * Math.max(0, facing));
      const split = topBreaks ? t.height * (0.62 + rng() * 0.15) : t.height;
      mb.box(0, (split - 1) / 2, 0, t.size, split + 1, t.size, tint, { grime: 0.35, windows: { storeyH: 4.2, base: 0, firstStorey: 1 } });
      if (topBreaks) {
        mb.setUnit(this.collapse(t.x + WIND_DIR[0] * t.size / 2, y + split, t.z + WIND_DIR[1] * t.size / 2, t.size, clamp(0.15 + rng() * 0.7, 0, 0.95), t.height - split + 1.6, y));
        mb.box(0, (split + t.height) / 2, 0, t.size, t.height - split, t.size, tint, { windows: { storeyH: 4.2, base: 0, firstStorey: 1 } });
        mb.solid(0, (split + t.height) / 2, 0, t.size, t.height - split, t.size);
      }
      mb.box(0, t.height - 0.5, 0, t.size + 0.14, 0.4, t.size + 0.14, LIME.clone().multiply(tint).lerp(LIME, 0.5));
      this.parapet(mb, { lx: 0, lz: 0, w: t.size, d: t.size }, t.height, tint, 0.9);
      mb.setUnit(STILL);
    }
    // Gate lintels spanning each gateway, and open wooden gate leaves.
    for (const a of GATE_ANGLES) {
      const gx = Math.cos(a) * WALL_RADIUS;
      const gz = -Math.sin(a) * WALL_RADIUS;
      const y = sampleGrid(grid, gx, gz) - 0.4;
      const rot = a + Math.PI / 2;
      mb.frame(gx, y, gz, rot, STILL);
      const span = WALL.gateHalf * 2 + 1.2;
      mb.box(0, 12.2, 0, span, 2.6, WALL.thickness + 1, tint, { bottom: true });
      mb.box(0, 13.9, 0, span + 0.3, 0.6, WALL.thickness + 1.3, LIME.clone().multiply(tint).lerp(LIME, 0.5));
      mb.solid(0, 12.55, 0, span + 0.3, 3.3, WALL.thickness + 1.3);
      mb.setUnit(STILL);
      for (const sgn of [-1, 1]) {
        // Leaves stand open against the inner face of the gateway.
        mb.orientedBox(sgn * (WALL.gateHalf - 0.3), 4.6, -WALL.thickness / 2 - 2.1, 0.32, 9.2, 4.2, 0, 0, 0, DOOR);
        mb.solid(sgn * (WALL.gateHalf - 0.3), 4.6, -WALL.thickness / 2 - 2.1, 0.32, 9.2, 4.2);
      }
    }
  }

  // ---------------------------------------------------------------- the columned hall

  private addHall(mb: MeshBuilder, grid: HeightGrid): void {
    const rng = createRng(897);
    const y0 = sampleGrid(grid, HALL.x, HALL.z) - 0.6;
    const top = sampleGrid(grid, HALL.x, HALL.z) + HALL.height;
    mb.frame(HALL.x, 0, HALL.z, 0, STILL);
    // Platform and steps on the plaza side.
    mb.box(0, (y0 + top) / 2, 0, HALL.hw * 2, top - y0, HALL.hd * 2, STONE_DARK, { grime: 0.2 });
    mb.solid(0, (y0 + top) / 2, 0, HALL.hw * 2, top - y0, HALL.hd * 2);
    for (let i = 0; i < 3; i++) {
      const h = (HALL.height * (3 - i)) / 4;
      const ground = top - HALL.height;
      mb.box(0, ground + h / 2 - 0.2, HALL.hd + 0.7 + i * 0.7, HALL.hw * 1.4, h + 0.4, 0.7, STONE_DARK);
      mb.solid(0, ground + h / 2 - 0.2, HALL.hd + 0.7 + i * 0.7, HALL.hw * 1.4, h + 0.4, 0.7);
    }
    const cyl = new THREE.CylinderGeometry(HALL_COLUMN.radius * 0.9, HALL_COLUMN.radius, 1, 14, 1, true);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    const H = HALL_COLUMN.height;
    const R = HALL_COLUMN.radius;
    for (const c of hallColumns()) {
      const fallAngle = WIND_ANGLE + (rng() - 0.5) * 0.8;
      const d: [number, number] = [Math.cos(fallAngle), Math.sin(fallAngle)];
      const roll = rng();
      // About half the columns fall whole, some break part-way, the rest stand.
      const kind = roll < 0.42 ? 'fall' : roll < 0.68 ? 'break' : 'stand';
      const breakH = kind === 'break' ? H * (0.3 + rng() * 0.35) : kind === 'fall' ? 0 : H;
      const delay = clamp(0.1 + rng() * 0.8, 0, 0.95);
      const tint = STONE.clone().multiplyScalar(0.92 + rng() * 0.1);
      // Standing part and the plinth.
      mb.frame(c.x, top, c.z, 0, STILL);
      mb.box(0, 0.25, 0, R * 2.5, 0.5, R * 2.5, STONE_DARK);
      mb.solid(0, 0.3, 0, R * 2.5, 0.6, R * 2.5);
      if (breakH > 0) {
        mb.solid(0, breakH / 2, 0, R * 2, breakH, R * 2);
        m.compose(new THREE.Vector3(c.x, top + breakH / 2, c.z), q.identity(), sc.set(1, breakH, 1));
        mb.geometry(cyl, m, tint);
      }
      if (kind === 'stand') {
        mb.box(0, H + 0.35, 0, R * 2.6, 0.7, R * 2.6, tint);
        mb.solid(0, H + 0.35, 0, R * 2.6, 0.7, R * 2.6);
        continue;
      }
      // Falling part: tips over about its downwind edge at the break and comes to rest on the platform.
      const len = H - breakH;
      const px = c.x + d[0] * R;
      const pz = c.z + d[1] * R;
      const params: FallParams = { pivot: [px, top + breakH, pz], fallAngle, maxTilt: Math.PI / 2 - 0.02 + (rng() - 0.5) * 0.1, delay, drop: breakH };
      this.collapseSources.push({ x: c.x, y: top + breakH, z: c.z, delay, size: len * 0.5 });
      mb.setUnit(params);
      m.compose(new THREE.Vector3(c.x, top + breakH + len / 2, c.z), q.identity(), sc.set(1, len, 1));
      mb.geometry(cyl, m, tint);
      mb.box(0, H + 0.35, 0, R * 2.6, 0.7, R * 2.6, tint);
      mb.solid(0, breakH + len / 2, 0, R * 2, len, R * 2);
      mb.solid(0, H + 0.35, 0, R * 2.6, 0.7, R * 2.6);
      // Where it comes to rest (for collision in the aftermath).
      const restLen = len + 0.7;
      this.fallenPieces.push({
        x: px + (d[0] * restLen) / 2,
        z: pz + (d[1] * restLen) / 2,
        hw: restLen / 2,
        hd: R * 1.1,
        rot: -fallAngle,
        y0: top - 0.5,
        y1: top + R * 2,
      });
      mb.setUnit(STILL);
    }
    cyl.dispose();
    // Stone beams along the rows of columns; they come down early.
    mb.frame(HALL.x, 0, HALL.z, 0, STILL);
    const rows = [...new Set(hallColumns().map((c) => c.z))];
    for (const z of rows) {
      for (let k = 0; k < 3; k++) {
        const x0 = HALL.x - 22.5 + k * 15;
        const cx = x0 + 7.5;
        const delay = clamp(0.04 + rng() * 0.4, 0, 0.9);
        mb.setUnit(this.unit(cx, top + H + 0.7, z, 15, delay, 0.25 + rng() * 0.5, H + 0.4, 0.8));
        mb.box(cx - HALL.x, top + H + 1.25, z - HALL.z, 15.4, 1.1, 1.5, STONE);
        mb.solid(cx - HALL.x, top + H + 1.25, z - HALL.z, 15.4, 1.1, 1.5);
      }
    }
    mb.setUnit(STILL);
  }

  // ---------------------------------------------------------------- monuments, stronghold, waterworks

  private addMonuments(mb: MeshBuilder): void {
    const rng = createRng(1280);
    const cap = new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4);
    const m = new THREE.Matrix4();
    for (const mo of monuments()) {
      const s = mo.size;
      const H = mo.height;
      mb.frame(mo.x, mo.baseY, mo.z, mo.rot, STILL);
      const tint = STONE.clone().multiplyScalar(0.88 + rng() * 0.1);
      mb.box(0, H * 0.06 - 0.5, 0, s * 1.6, H * 0.12 + 1, s * 1.6, STONE_DARK, { grime: 0.2 });
      mb.box(0, H * 0.12 + H * 0.25, 0, s, H * 0.5, s, tint, { grime: 0.2 });
      const breaks = rng() < 0.7;
      const top0 = H * 0.62;
      if (breaks) mb.setUnit(this.collapse(mo.x + WIND_DIR[0] * s * 0.4, mo.baseY + top0, mo.z + WIND_DIR[1] * s * 0.4, s, clamp(0.15 + rng() * 0.7, 0, 0.95), H * 0.4 + s * 0.8, mo.baseY));
      mb.box(0, top0 + H * 0.12, 0, s * 0.78, H * 0.24, s * 0.78, tint);
      mb.box(0, top0 + H * 0.25, 0, s * 0.9, 0.5, s * 0.9, LIME);
      mb.box(0, top0 + H * 0.31, 0, s * 0.56, H * 0.12, s * 0.56, tint);
      mb.solid(0, top0 + H * 0.12, 0, s * 0.78, H * 0.24, s * 0.78);
      mb.solid(0, top0 + H * 0.31, 0, s * 0.9, H * 0.13, s * 0.9);
      mb.solid(0, top0 + H * 0.37 + s * 0.4, 0, s * 0.5, s * 0.8, s * 0.5);
      const [wx, wy, wz] = mb.world(0, top0 + H * 0.37 + s * 0.4, 0);
      m.compose(new THREE.Vector3(wx, wy, wz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), mo.rot), new THREE.Vector3(s * 0.4, s * 0.8, s * 0.4));
      mb.geometry(cap, m, tint);
      mb.setUnit(STILL);
    }
    cap.dispose();
  }

  private addStronghold(mb: MeshBuilder): void {
    const rng = createRng(1290);
    const s = stronghold();
    const tint = C(0xe2ccaa);
    mb.frame(s.x, s.baseY, s.z, s.rot, STILL);
    const t = 4;
    const walls: Block[] = [
      { lx: 0, lz: -s.d / 2, w: s.w, d: t, h: s.wallH },
      { lx: 0, lz: s.d / 2, w: s.w, d: t, h: s.wallH },
      { lx: -s.w / 2, lz: 0, w: t, d: s.d - t, h: s.wallH },
      { lx: s.w / 2, lz: 0, w: t, d: s.d - t, h: s.wallH },
    ];
    for (const w of walls) {
      mb.box(w.lx, (w.h - 2) / 2, w.lz, w.w, w.h + 2, w.d, tint, { grime: 0.3 });
      this.parapet(mb, w, w.h, tint, 0.9);
    }
    for (const tw of s.towers) {
      mb.box(tw.lx, (tw.h - 2) / 2, tw.lz, tw.size, tw.h + 2, tw.size, tint, { grime: 0.3, windows: { storeyH: 4, base: 0, firstStorey: 1 } });
      this.parapet(mb, { lx: tw.lx, lz: tw.lz, w: tw.size, d: tw.size }, tw.h, tint, 1);
    }
    const k = s.keep;
    const split = k.h * 0.6;
    const keepBlock = { lx: k.lx, lz: k.lz, w: k.size, d: k.size };
    mb.box(k.lx, (split - 2) / 2, k.lz, k.size, split + 2, k.size, tint, { grime: 0.3, windows: { storeyH: 4.4, base: 0, firstStorey: 1 } });
    const [px, pz] = this.edgePivot({ x: s.x, z: s.z, rot: s.rot }, keepBlock);
    mb.setUnit(this.collapse(px, s.baseY + split, pz, k.size, clamp(0.35 + rng() * 0.3, 0, 0.95), k.h - split + 1.8, s.baseY));
    mb.box(k.lx, (split + k.h) / 2, k.lz, k.size, k.h - split, k.size, tint, { windows: { storeyH: 4.4, base: 0, firstStorey: 1 } });
    mb.solid(k.lx, (split + k.h) / 2, k.lz, k.size, k.h - split, k.size);
    mb.box(k.lx, k.h - 0.5, k.lz, k.size + 0.16, 0.45, k.size + 0.16, LIME.clone().multiply(tint).lerp(LIME, 0.5));
    this.parapet(mb, keepBlock, k.h, tint, 1.1);
    mb.setUnit(STILL);
    // Gateway towards the road.
    const gw = { lx: -s.w / 2 + 12, lz: s.d / 2, w: 6, d: 0.3 };
    mb.box(gw.lx, 2.6, gw.lz + 2.05, gw.w, 5.2, 0.2, OPENING, { top: false });
  }

  /** The cistern and spring pools. Returns the water surfaces as a separate geometry. */
  private addWaterworks(mb: MeshBuilder, grid: HeightGrid): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];
    // Cistern: a stepped stone basin.
    const c = CISTERN;
    const y = sampleGrid(grid, c.x, c.z);
    mb.frame(c.x, y, c.z, c.rot, STILL);
    const t = 1.2;
    for (const [lx, lz, w, d] of [
      [0, -c.d / 2, c.w + t, t],
      [0, c.d / 2, c.w + t, t],
      [-c.w / 2, 0, t, c.d],
      [c.w / 2, 0, t, c.d],
    ] as Array<[number, number, number, number]>) {
      mb.box(lx, 0.1, lz, w, 1.2, d, STONE_DARK);
    }
    for (let i = 1; i <= 3; i++) {
      const inset = i * 1.4;
      mb.box(0, -i * (c.depth / 3) + 0.3, 0, c.w - inset * 2 + 1.4, 0.6, c.d - inset * 2 + 1.4, STONE.clone().multiplyScalar(0.8));
    }
    const pool = new THREE.PlaneGeometry(c.w - 3.4, c.d - 3.4).rotateX(-Math.PI / 2);
    pool.applyMatrix4(new THREE.Matrix4().makeRotationY(c.rot).setPosition(c.x, y - 1.1, c.z));
    parts.push(pool);
    // Springs: a pool with a low stone rim.
    for (const s of SPRINGS) {
      const sy = sampleGrid(grid, s.x, s.z);
      mb.frame(s.x, sy, s.z, 0, STILL);
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        mb.frame(s.x + Math.cos(a) * (s.r + 0.4), sy, s.z + Math.sin(a) * (s.r + 0.4), -a, STILL);
        mb.box(0, 0.05, 0, 0.9, 0.6, (2 * Math.PI * (s.r + 0.4)) / n + 0.25, STONE_DARK);
      }
      const disc = new THREE.CircleGeometry(s.r, 28).rotateX(-Math.PI / 2);
      disc.translate(s.x, sy - 0.15, s.z);
      parts.push(disc);
    }
    const merged = new THREE.BufferGeometry();
    const pos: number[] = [];
    const nor: number[] = [];
    for (const p of parts) {
      const g = p.index ? p.toNonIndexed() : p;
      pos.push(...(g.attributes.position.array as Float32Array));
      nor.push(...(g.attributes.normal.array as Float32Array));
      if (g !== p) g.dispose();
      p.dispose();
    }
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    merged.computeBoundingSphere();
    return merged;
  }

  // ---------------------------------------------------------------- frame

  update(_ctx: FrameContext, storm: Readonly<StormState>): void {
    const d = storm.damage;
    if (d > this.lastDamage && this.onCollapse) {
      for (const s of this.collapseSources) {
        // A unit starts to visibly go when its fall begins.
        if (s.delay > this.lastDamage && s.delay <= d) this.onCollapse(s.x, s.y, s.z, s.size);
      }
    }
    this.lastDamage = d;
    this.water.visible = storm.sand < 0.85;
  }

  /** Progress (0..1) of a unit's fall at the current damage (for tests and collision). */
  static fallAt(damage: number, delay: number): number {
    return fallProgress(damage, delay);
  }

  /** Forget the last damage value (after a jump in the storm clock, so no burst of collapses is reported). */
  resync(storm: Readonly<StormState>): void {
    this.lastDamage = storm.damage;
  }

  /** Rough height of the tallest building (for camera framing). */
  static tallest(): number {
    return Math.max(...buildings().map((b) => buildingHeight(b)));
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.rubbleMesh.dispose();
    this.object.removeFromParent();
  }
}

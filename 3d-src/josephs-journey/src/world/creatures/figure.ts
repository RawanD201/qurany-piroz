/**
 * Faceless robed figures with a small procedural rig (13 bones) and a set of
 * poses: standing, walking, sitting on the ground or on a seat, kneeling,
 * prostrating, bowing, weeping, grieving, drawing a rope, carrying, raising the
 * hands in prayer, calling out, offering and reaching.
 *
 * Depiction policy: no figure has facial features. Prophet Yusuf (kind
 * 'joseph') wears a deep-coloured robe and is drawn with a soft outline of
 * light (a rim term); Prophet Ya'qub ('jacob') has a quieter outline and a
 * staff. These are design conventions for respectful representation.
 *
 * Geometry is built once per variant (head cloth, cap, veil, crown, guard with
 * staff, farmer with a load, elder with staff). Each figure is a SkinnedMesh
 * with its own skeleton and material (colours, fade, outline, tear, load).
 */
import {
  Bone,
  BufferAttribute,
  CylinderGeometry,
  Euler,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  MeshStandardMaterial,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { FigureKind, FigureState, PoseId } from '../../core/types';
import { clamp01, mulberry32 } from '../../core/math';

// -----------------------------------------------------------------------------
// Skeleton
// -----------------------------------------------------------------------------

export const BONE = {
  root: 0, pelvis: 1, spine: 2, chest: 3, head: 4,
  lUpper: 5, lFore: 6, rUpper: 7, rFore: 8,
  lThigh: 9, lShin: 10, rThigh: 11, rShin: 12,
} as const;
const NB = 13;

/** Rest positions (model space; the figure faces +Z, its left is +X). */
const REST: ReadonlyArray<readonly [number, number, number]> = [
  [0, 0, 0],
  [0, 0.95, 0],
  [0, 1.12, 0],
  [0, 1.32, 0],
  [0, 1.5, 0.01],
  [0.2, 1.38, 0],
  [0.225, 1.1, 0.03],
  [-0.2, 1.38, 0],
  [-0.225, 1.1, 0.03],
  [0.1, 0.92, 0],
  [0.1, 0.5, 0.01],
  [-0.1, 0.92, 0],
  [-0.1, 0.5, 0.01],
];
const PARENT = [-1, 0, 1, 2, 3, 3, 5, 3, 7, 1, 9, 1, 11];

// -----------------------------------------------------------------------------
// Poses: per-bone Euler (x, y, z) in radians + pelvis drop (m)
// -----------------------------------------------------------------------------

type E3 = readonly [number, number, number];
interface PoseDef {
  drop: number;
  /** Forward shift of the pelvis (m), e.g. sitting back on the heels. */
  fwd?: number;
  b: Partial<Record<keyof typeof BONE, E3>>;
}

// Conventions: +X rotation tilts the torso forward / bends the knee; -X swings a
// leg or an arm forward. +Z on the left arm lifts it outward (mirrored on the right).
const POSES: Readonly<Record<PoseId, PoseDef>> = {
  stand: { drop: 0, b: { lUpper: [-0.08, 0, 0.06], rUpper: [-0.08, 0, -0.06], lFore: [-0.15, 0, 0], rFore: [-0.15, 0, 0] } },
  sit: {
    drop: 0.76,
    fwd: -0.05,
    b: {
      pelvis: [-0.1, 0, 0], spine: [0.12, 0, 0], chest: [0.06, 0, 0], head: [0.1, 0, 0],
      lThigh: [-1.45, -0.55, 0.15], rThigh: [-1.45, 0.55, -0.15], lShin: [2.35, 0, -0.35], rShin: [2.35, 0, 0.35],
      lUpper: [-0.5, 0, 0.12], rUpper: [-0.5, 0, -0.12], lFore: [-0.75, 0, 0], rFore: [-0.75, 0, 0],
    },
  },
  sitHigh: {
    drop: 0.46,
    fwd: -0.04,
    b: {
      spine: [0.02, 0, 0], head: [0.05, 0, 0],
      lThigh: [-1.52, -0.06, 0.04], rThigh: [-1.52, 0.06, -0.04], lShin: [1.5, 0, 0], rShin: [1.5, 0, 0],
      lUpper: [-0.42, 0, 0.1], rUpper: [-0.42, 0, -0.1], lFore: [-0.95, 0, 0], rFore: [-0.95, 0, 0],
    },
  },
  kneel: {
    drop: 0.6,
    fwd: -0.06,
    b: {
      pelvis: [-0.05, 0, 0], spine: [0.1, 0, 0], head: [0.12, 0, 0],
      lThigh: [-1.1, 0, 0.04], rThigh: [-1.1, 0, -0.04], lShin: [2.55, 0, 0], rShin: [2.55, 0, 0],
      lUpper: [-0.3, 0, 0.08], rUpper: [-0.3, 0, -0.08], lFore: [-0.6, 0, 0], rFore: [-0.6, 0, 0],
    },
  },
  prostrate: {
    drop: 0.56,
    fwd: -0.18,
    b: {
      pelvis: [1.0, 0, 0], spine: [0.55, 0, 0], chest: [0.32, 0, 0], head: [0.25, 0, 0],
      lThigh: [-1.55, 0, 0.05], rThigh: [-1.55, 0, -0.05], lShin: [2.75, 0, 0], rShin: [2.75, 0, 0],
      lUpper: [-1.35, 0, 0.18], rUpper: [-1.35, 0, -0.18], lFore: [-0.35, 0, 0], rFore: [-0.35, 0, 0],
    },
  },
  bow: {
    drop: 0.04,
    b: {
      pelvis: [0.55, 0, 0], spine: [0.45, 0, 0], chest: [0.15, 0, 0], head: [0.05, 0, 0],
      lThigh: [-0.38, 0, 0], rThigh: [-0.38, 0, 0], lShin: [0.12, 0, 0], rShin: [0.12, 0, 0],
      lUpper: [-0.75, 0, 0.05], rUpper: [-0.75, 0, -0.05], lFore: [-0.1, 0, 0], rFore: [-0.1, 0, 0],
    },
  },
  weep: {
    drop: 0.02,
    b: {
      spine: [0.14, 0, 0], chest: [0.12, 0, 0], head: [0.5, 0, 0],
      lUpper: [-1.15, -0.25, -0.12], rUpper: [-1.15, 0.25, 0.12], lFore: [-1.95, 0, 0], rFore: [-1.95, 0, 0],
    },
  },
  grief: {
    drop: 0.76,
    fwd: -0.05,
    b: {
      pelvis: [-0.05, 0, 0], spine: [0.3, 0, 0], chest: [0.25, 0, 0], head: [0.6, 0, 0],
      lThigh: [-1.45, -0.55, 0.15], rThigh: [-1.45, 0.55, -0.15], lShin: [2.35, 0, -0.35], rShin: [2.35, 0, 0.35],
      lUpper: [-0.55, 0, 0.12], rUpper: [-1.25, 0.2, 0.1], lFore: [-0.7, 0, 0], rFore: [-1.95, 0, 0],
    },
  },
  pull: {
    drop: 0.06,
    b: {
      pelvis: [0.3, 0, 0], spine: [0.22, 0, 0], head: [0.25, 0, 0],
      lThigh: [-0.4, 0, 0.05], rThigh: [-0.15, 0, -0.05], lShin: [0.35, 0, 0], rShin: [0.2, 0, 0],
      lUpper: [-1.0, 0, 0.05], rUpper: [-1.0, 0, -0.05], lFore: [-0.55, 0, 0], rFore: [-0.55, 0, 0],
    },
  },
  carry: {
    drop: 0,
    b: { lUpper: [-2.75, 0, 0.35], rUpper: [-2.75, 0, -0.35], lFore: [-1.2, 0, 0], rFore: [-1.2, 0, 0] },
  },
  raise: {
    drop: 0,
    b: { head: [-0.12, 0, 0], lUpper: [-0.95, 0, 0.32], rUpper: [-0.95, 0, -0.32], lFore: [-1.35, 0, 0], rFore: [-1.35, 0, 0] },
  },
  call: {
    drop: 0,
    b: { head: [-0.2, 0, 0], chest: [-0.05, 0, 0], rUpper: [-2.85, 0, -0.2], rFore: [-0.3, 0, 0], lUpper: [-0.2, 0, 0.08], lFore: [-0.5, 0, 0] },
  },
  offer: {
    drop: 0,
    b: { spine: [0.08, 0, 0], head: [0.15, 0, 0], lUpper: [-0.95, 0, 0.12], rUpper: [-0.95, 0, -0.12], lFore: [-0.45, 0, 0], rFore: [-0.45, 0, 0] },
  },
  reach: {
    drop: 0.08,
    b: {
      pelvis: [0.85, 0, 0], spine: [0.4, 0, 0], chest: [0.15, 0, 0], head: [-0.05, 0, 0],
      lThigh: [-0.65, 0, 0.08], rThigh: [-0.65, 0, -0.08], lShin: [0.55, 0, 0], rShin: [0.55, 0, 0],
      lUpper: [-0.9, 0, 0.1], rUpper: [-0.75, 0, -0.1], lFore: [-0.25, 0, 0], rFore: [-0.35, 0, 0],
    },
  },
};

const BONE_NAMES = Object.keys(BONE) as Array<keyof typeof BONE>;

// -----------------------------------------------------------------------------
// Geometry
// -----------------------------------------------------------------------------

export type FigureVariant = 'cloth' | 'cap' | 'veil' | 'crown' | 'guard' | 'farmer' | 'elder';

/** Colour slots: 0 robe, 1 head covering, 2 skin, 3 accent (collar, sash), 4 load/staff. */
type Influences = Array<[number, number]>;

function smooth(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function robeWeights(x: number, y: number, out: Influences): void {
  out.length = 0;
  if (y >= 1.05) {
    const t = smooth(1.1, 1.34, y);
    out.push([BONE.spine, 1 - t], [BONE.chest, t]);
    if (y > 1.26 && Math.abs(x) > 0.15) {
      const k = smooth(0.15, 0.24, Math.abs(x)) * smooth(1.26, 1.38, y) * 0.55;
      out.push([x > 0 ? BONE.lUpper : BONE.rUpper, k]);
    }
    return;
  }
  if (y >= 0.86) {
    const s = smooth(0.96, 1.08, y);
    out.push([BONE.pelvis, 1 - s], [BONE.spine, s]);
    return;
  }
  const k = smooth(0.9, 0.68, y);
  const sL = smooth(-0.07, 0.07, x);
  const sR = 1 - sL;
  const shin = smooth(0.62, 0.38, y);
  const thigh = 1 - shin;
  out.push([BONE.pelvis, 1 - k], [BONE.lThigh, k * sL * thigh], [BONE.lShin, k * sL * shin], [BONE.rThigh, k * sR * thigh], [BONE.rShin, k * sR * shin]);
}

interface Part {
  geo: BufferGeometry;
  slot: number;
  weights: (x: number, y: number, z: number, out: Influences) => void;
  /** Vertices of the load part collapse when the load is not shown. */
  load?: boolean;
}

const single = (bone: number) => (_x: number, _y: number, _z: number, out: Influences) => {
  out.length = 0;
  out.push([bone, 1]);
};

function lathe(points: ReadonlyArray<readonly [number, number]>, seg: number): BufferGeometry {
  return new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), seg);
}

function buildParts(variant: FigureVariant): Part[] {
  const parts: Part[] = [];
  // Robe: flared hem, waist, chest, sloping shoulders; narrower front to back.
  const robe = lathe(
    [
      [0.0, 0.0], [0.3, 0.0], [0.31, 0.06], [0.27, 0.35], [0.235, 0.7], [0.205, 0.95], [0.2, 1.05], [0.215, 1.2],
      [0.228, 1.31], [0.205, 1.39], [0.13, 1.44], [0.065, 1.47], [0.0, 1.48],
    ],
    20,
  );
  robe.scale(1, 1, 0.72);
  parts.push({ geo: robe, slot: 0, weights: (x, y, _z, o) => robeWeights(x, y, o) });

  // Head (smooth; no features) and neck.
  const head = new IcosahedronGeometry(0.105, 2);
  head.scale(0.95, 1.12, 1.0);
  head.translate(0, 1.61, 0.015);
  parts.push({ geo: head, slot: 2, weights: single(BONE.head) });
  const neck = new CylinderGeometry(0.05, 0.06, 0.12, 8);
  neck.translate(0, 1.5, 0.0);
  parts.push({ geo: neck, slot: 2, weights: (_x, y, _z, o) => { o.length = 0; const t = smooth(1.45, 1.55, y); o.push([BONE.chest, 1 - t], [BONE.head, t]); } });

  // Head covering.
  const covering = (geo: BufferGeometry, blendLow: number, blendHigh: number) =>
    parts.push({ geo, slot: 1, weights: (_x, y, _z, o) => { o.length = 0; const t = smooth(blendLow, blendHigh, y); o.push([BONE.chest, 1 - t], [BONE.head, t]); } });
  if (variant === 'cloth' || variant === 'farmer' || variant === 'elder') {
    const g = lathe([[0.0, 1.775], [0.1, 1.75], [0.132, 1.68], [0.142, 1.56], [0.2, 1.42], [0.24, 1.28], [0.0, 1.28]], 16);
    g.scale(1, 1, 0.84);
    g.translate(0, 0, -0.03);
    covering(g, 1.36, 1.52);
  } else if (variant === 'veil') {
    const g = lathe([[0.0, 1.765], [0.1, 1.74], [0.13, 1.66], [0.14, 1.55], [0.22, 1.36], [0.27, 1.05], [0.29, 0.8], [0.0, 0.8]], 16);
    g.scale(1, 1, 0.78);
    g.translate(0, 0, -0.04);
    parts.push({ geo: g, slot: 1, weights: (x, y, z, o) => { if (y < 1.05) robeWeights(x, y, o); else { o.length = 0; const t = smooth(1.36, 1.52, y); o.push([BONE.chest, 1 - t], [BONE.head, t]); } } });
  } else {
    // Close cap or wig (Egyptian officials, guards, the king).
    const g = new SphereGeometry(0.118, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
    g.scale(1.0, 1.06, 1.08);
    g.translate(0, 1.63, -0.012);
    covering(g, 1.5, 1.56);
    const lappet = lathe([[0.0, 1.62], [0.12, 1.6], [0.14, 1.5], [0.13, 1.42], [0.0, 1.42]], 12);
    lappet.scale(1, 1, 0.7);
    lappet.translate(0, 0, -0.05);
    covering(lappet, 1.45, 1.56);
  }
  if (variant === 'crown') {
    const g = lathe([[0.0, 1.98], [0.05, 1.98], [0.085, 1.9], [0.11, 1.78], [0.125, 1.68], [0.0, 1.68]], 14);
    parts.push({ geo: g, slot: 3, weights: single(BONE.head) });
  }
  // Broad collar (officials, the king) / plain neckline otherwise.
  if (variant === 'cap' || variant === 'crown' || variant === 'guard') {
    const collar = lathe([[0.0, 1.47], [0.08, 1.465], [0.2, 1.4], [0.235, 1.33], [0.0, 1.33]], 18);
    collar.scale(1, 1, 0.74);
    parts.push({ geo: collar, slot: 3, weights: single(BONE.chest) });
    // A sash at the waist.
    const sash = new TorusGeometry(0.205, 0.022, 6, 22);
    sash.rotateX(Math.PI / 2);
    sash.scale(1, 0.72, 1);
    sash.translate(0, 1.0, 0);
    parts.push({ geo: sash, slot: 3, weights: single(BONE.pelvis) });
  }

  // Sleeves and hands.
  for (const side of [1, -1]) {
    const upper = side > 0 ? BONE.lUpper : BONE.rUpper;
    const fore = side > 0 ? BONE.lFore : BONE.rFore;
    const sleeve = new CylinderGeometry(0.058, 0.085, 0.6, 9, 4, false);
    sleeve.translate(side * 0.222, 1.09, 0.02);
    parts.push({ geo: sleeve, slot: 0, weights: (_x, y, _z, o) => { o.length = 0; const t = smooth(1.04, 1.16, y); o.push([fore, 1 - t], [upper, t]); } });
    const cuff = new CylinderGeometry(0.075, 0.07, 0.07, 9);
    cuff.translate(side * 0.226, 0.82, 0.02);
    parts.push({ geo: cuff, slot: 0, weights: single(fore) });
    const hand = new SphereGeometry(0.045, 8, 6);
    hand.scale(0.8, 1.2, 0.6);
    hand.translate(side * 0.228, 0.74, 0.03);
    parts.push({ geo: hand, slot: 2, weights: single(fore) });
  }

  // Load: a staff in the right hand, or a sheaf/sack on the head.
  if (variant === 'guard' || variant === 'elder') {
    const len = variant === 'guard' ? 2.0 : 1.6;
    const staff = new CylinderGeometry(0.018, 0.022, len, 6);
    staff.translate(-0.235, 0.74 + len * 0.18, 0.06);
    parts.push({ geo: staff, slot: 4, weights: single(BONE.rFore), load: true });
  }
  if (variant === 'farmer') {
    const sack = new SphereGeometry(0.2, 10, 7);
    sack.scale(1.35, 0.75, 0.85);
    sack.translate(0, 1.92, 0.0);
    parts.push({ geo: sack, slot: 4, weights: single(BONE.head), load: true });
  }
  return parts;
}

const geoCache = new Map<FigureVariant, BufferGeometry>();

export function figureGeometry(variant: FigureVariant): BufferGeometry {
  const cached = geoCache.get(variant);
  if (cached) return cached;
  const flat: BufferGeometry[] = [];
  const inf: Influences = [];
  for (const p of buildParts(variant)) {
    let g = p.geo;
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    if (g.index) {
      const ng = g.toNonIndexed();
      g.dispose();
      g = ng;
    }
    const pos = g.getAttribute('position');
    const n = pos.count;
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    const slot = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p.weights(pos.getX(i), pos.getY(i), pos.getZ(i), inf);
      inf.sort((a, b) => b[1] - a[1]);
      const top = inf.slice(0, 4).filter((w) => w[1] > 1e-4);
      const sum = top.reduce((s, w) => s + w[1], 0) || 1;
      for (let k = 0; k < 4; k++) {
        si[i * 4 + k] = top[k] ? top[k][0] : 0;
        sw[i * 4 + k] = top[k] ? top[k][1] / sum : 0;
      }
      slot[i] = p.load ? 5 : p.slot;
    }
    g.setAttribute('skinIndex', new BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new BufferAttribute(sw, 4));
    g.setAttribute('aSlot', new BufferAttribute(slot, 1));
    flat.push(g);
  }
  const merged = mergeGeometries(flat)!;
  for (const g of flat) g.dispose();
  const g = mergeVertices(merged, 1e-4);
  merged.dispose();
  g.computeVertexNormals();
  g.computeBoundingSphere();
  if (g.boundingSphere) g.boundingSphere.radius = 1.6;
  geoCache.set(variant, g);
  return g;
}

export function disposeFigureGeometries(): void {
  for (const g of geoCache.values()) g.dispose();
  geoCache.clear();
}

// -----------------------------------------------------------------------------
// Looks (colours) per kind
// -----------------------------------------------------------------------------

export interface FigureLook {
  variant: FigureVariant;
  /** sRGB hex per slot: robe, covering, skin, accent, load. */
  colors: readonly [number, number, number, number, number];
  /** 0..1 outline of light (Joseph 1, Jacob 0.55, others 0). */
  rim: number;
  rimColor: number;
}

const SKIN = [0x7a5440, 0x8a5f45, 0x6b4936, 0x94684b, 0x5f4030];
const EARTH = [0x6b5240, 0x5a4a3a, 0x7a5a3c, 0x4e4a3c, 0x6a4632, 0x58503f, 0x7d6a4f, 0x4a3b30, 0x625038, 0x705c45];
const CLOTH = [0xcbbd9f, 0xb5a585, 0xd8cdb5, 0x9c8b6c, 0xc2ab86, 0xa69479];
const LINEN = [0xe9e3d3, 0xe2dccb, 0xefe9da, 0xd9d2bf];

export function lookFor(kind: FigureKind, seed: number): FigureLook {
  const r = mulberry32(Math.floor(seed * 1e6) + 7);
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
  switch (kind) {
    case 'joseph':
      return { variant: 'cloth', colors: [0x262a44, 0x8c8470, 0x5a3e30, 0xa08a58, 0x6b5a40], rim: 1, rimColor: 0xffdc9a };
    case 'jacob':
      return { variant: 'elder', colors: [0x3e3128, 0xb8b2a2, 0x5a3e30, 0x8a7a5c, 0x6e5838], rim: 0.5, rimColor: 0xe8dcc0 };
    case 'brother':
      return { variant: 'cloth', colors: [pick(EARTH), pick(CLOTH), pick(SKIN), 0x6a5a40, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'youngest':
      return { variant: 'cloth', colors: [0x9a8464, 0xe0d6bf, pick(SKIN), 0x6a5a40, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'mother':
      return { variant: 'veil', colors: [0x2f3440, 0x3b3f4c, pick(SKIN), 0x6a6050, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'traveller':
      return { variant: 'cloth', colors: [pick([0x7a6a55, 0x6e5a44, 0x8a7558, 0x5e5040]), pick([0xc7b28c, 0xa8916d, 0x8c7a5c]), pick(SKIN), 0x5a4a38, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'egyptian':
      return { variant: 'cap', colors: [pick(LINEN), 0x1e1a18, pick(SKIN), pick([0x8a6e3a, 0x3f5f7a, 0x7a4a36]), 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'woman':
      return { variant: 'veil', colors: [pick([0xe6dccb, 0xd9c7a8, 0xc8b6a0, 0xb79a8a, 0xd5c9b0]), pick([0x2a2420, 0x3a2e28, 0xd8cfbd, 0x5a4a40]), pick(SKIN), 0x9a7a40, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'official':
      return { variant: 'cap', colors: [pick(LINEN), 0x171412, pick(SKIN), pick([0x2f5a78, 0x9a7a38, 0x6a3a2e, 0x3a6a5a]), 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'king':
      return { variant: 'crown', colors: [0xf0eadb, 0x1a1614, 0x7a5440, 0xc9a24a, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'prisoner':
      return { variant: 'cloth', colors: [pick([0x6e665a, 0x5c564c, 0x7a7060]), pick([0x9a907c, 0x857c6a]), pick(SKIN), 0x4a4438, 0x7a6a4a], rim: 0, rimColor: 0 };
    case 'guard':
      return { variant: 'guard', colors: [pick([0xc8b48c, 0xb8a47e]), 0x1c1916, pick(SKIN), 0x6a4a2e, 0x5a4630], rim: 0, rimColor: 0 };
    case 'farmer':
      return { variant: 'farmer', colors: [pick([0xd8cfb8, 0xcfc2a4, 0xbfb08e]), pick(CLOTH), pick(SKIN), 0x7a6a4a, 0xc9a85e], rim: 0, rimColor: 0 };
    case 'seeker':
      return { variant: 'cloth', colors: [pick([0x6a5a48, 0x5a4c3c, 0x7a6650, 0x4f453a]), pick([0x9a8a70, 0x7d6e58, 0xb0a084]), pick(SKIN), 0x4a4034, 0x7a6a4a], rim: 0, rimColor: 0 };
  }
}

// -----------------------------------------------------------------------------
// Material
// -----------------------------------------------------------------------------

export interface FigureUniforms {
  uFade: { value: number };
  uRim: { value: number };
  uRimColor: { value: Vector3 };
  uTear: { value: number };
  uLoad: { value: number };
  uC0: { value: Vector3 };
  uC1: { value: Vector3 };
  uC2: { value: Vector3 };
  uC3: { value: Vector3 };
  uC4: { value: Vector3 };
  uNightK: { value: number };
}

const srgbToLinear = (hex: number, out: Vector3): Vector3 => {
  const f = (c: number) => Math.pow(c / 255, 2.2);
  return out.set(f((hex >> 16) & 255), f((hex >> 8) & 255), f(hex & 255));
};

function createFigureMaterial(look: FigureLook): { mat: MeshStandardMaterial; u: FigureUniforms } {
  const u: FigureUniforms = {
    uFade: { value: 1 },
    uRim: { value: look.rim },
    uRimColor: { value: srgbToLinear(look.rimColor || 0xffffff, new Vector3()) },
    uTear: { value: 0 },
    uLoad: { value: look.variant === 'guard' || look.variant === 'elder' ? 1 : 0 },
    uC0: { value: srgbToLinear(look.colors[0], new Vector3()) },
    uC1: { value: srgbToLinear(look.colors[1], new Vector3()) },
    uC2: { value: srgbToLinear(look.colors[2], new Vector3()) },
    uC3: { value: srgbToLinear(look.colors[3], new Vector3()) },
    uC4: { value: srgbToLinear(look.colors[4], new Vector3()) },
    uNightK: { value: 0 },
  };
  const mat = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  const prophet = look.rim > 0;
  mat.customProgramCacheKey = () => (prophet ? 'jj-figure-rim' : 'jj-figure');
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSlot;\nvarying float vSlot;\nvarying vec3 vFigPos;\nuniform float uLoad;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vSlot = aSlot;
vFigPos = position;
if (aSlot > 4.5) transformed = mix(vec3(0.0, 1.0, 0.0), transformed, uLoad);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vSlot;
varying vec3 vFigPos;
uniform float uFade;
uniform float uRim;
uniform vec3 uRimColor;
uniform float uTear;
uniform float uNightK;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uC4;`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
float jjD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (jjD > uFade) discard;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec3 jjC = vSlot < 0.5 ? uC0 : vSlot < 1.5 ? uC1 : vSlot < 2.5 ? uC2 : vSlot < 3.5 ? uC3 : uC4;
// Folds of cloth: soft vertical shading on the robe.
float jjFold = 0.9 + 0.1 * sin(atan(vFigPos.x, vFigPos.z) * 9.0 + vFigPos.y * 1.3);
if (vSlot < 1.5) jjC *= jjFold;
// The shirt torn from behind (12:25-28): a jagged tear down the upper back
// showing the lighter garment beneath.
if (uTear > 0.01 && vSlot < 0.5) {
  float jag = abs(vFigPos.x + 0.025 * sin(vFigPos.y * 60.0) + 0.012 * sin(vFigPos.y * 140.0));
  float tear = (1.0 - smoothstep(0.03, 0.05, jag)) * step(vFigPos.z, -0.05) * smoothstep(0.7, 0.8, vFigPos.y) * (1.0 - smoothstep(1.3, 1.38, vFigPos.y));
  jjC = mix(jjC, vec3(0.5, 0.43, 0.32), tear * uTear);
}
diffuseColor.rgb = jjC;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{
  // A soft outline of light around the silhouette (a design convention, not a depiction of light).
  vec3 jjV = normalize(vViewPosition);
  float jjR = 1.0 - abs(dot(normalize(normal), jjV));
  float jjRim = pow(jjR, 5.0) * 0.55 + pow(jjR, 12.0) * 1.1;
  totalEmissiveRadiance += uRimColor * jjRim * uRim * (0.32 + 0.22 * uNightK);
}`,
      );
  };
  return { mat, u };
}

// -----------------------------------------------------------------------------
// A posed figure
// -----------------------------------------------------------------------------

const tmpE = new Euler();
const tmpQ = new Quaternion();
const qA = new Float32Array(NB * 3);
const qB = new Float32Array(NB * 3);

function poseInto(p: PoseDef, out: Float32Array): void {
  out.fill(0);
  for (const name of BONE_NAMES) {
    const e = p.b[name];
    if (!e) continue;
    const i = BONE[name] * 3;
    out[i] = e[0];
    out[i + 1] = e[1];
    out[i + 2] = e[2];
  }
}

export class Figure {
  readonly mesh: SkinnedMesh;
  readonly bones: Bone[] = [];
  readonly u: FigureUniforms;
  readonly look: FigureLook;
  private readonly mat: MeshStandardMaterial;
  kind: FigureKind;

  constructor(kind: FigureKind, seed: number, shadows: boolean) {
    this.kind = kind;
    this.look = lookFor(kind, seed);
    const geo = figureGeometry(this.look.variant);
    const { mat, u } = createFigureMaterial(this.look);
    this.mat = mat;
    this.u = u;
    for (let i = 0; i < NB; i++) {
      const b = new Bone();
      const p = REST[i];
      const pp = PARENT[i] >= 0 ? REST[PARENT[i]] : [0, 0, 0];
      b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
      this.bones.push(b);
      if (PARENT[i] >= 0) this.bones[PARENT[i]].add(b);
    }
    this.mesh = new SkinnedMesh(geo, mat);
    this.mesh.add(this.bones[0]);
    this.mesh.bind(new Skeleton(this.bones));
    this.mesh.castShadow = shadows;
    this.mesh.receiveShadow = shadows;
    this.mesh.frustumCulled = true;
    this.mesh.name = `figure-${kind}`;
  }

  /** Pose the figure from its state. `time` drives idle motion; `night` brightens the outline. */
  apply(s: FigureState, time: number, night: number, reducedMotion: boolean): void {
    const m = this.mesh;
    m.position.set(s.x, s.y, s.z);
    m.rotation.set(0, s.yaw, 0);
    m.scale.setScalar(s.scale);
    this.u.uFade.value = s.vis;
    this.u.uNightK.value = night;
    m.visible = s.vis > 0.01;
    if (!m.visible) return;

    const pa = POSES[s.poseA];
    const pb = POSES[s.poseB];
    poseInto(pa, qA);
    poseInto(pb, qB);
    const t = s.blend;
    const drop = pa.drop + (pb.drop - pa.drop) * t;
    const fwd = (pa.fwd ?? 0) + ((pb.fwd ?? 0) - (pa.fwd ?? 0)) * t;
    for (let i = 0; i < qA.length; i++) qA[i] += (qB[i] - qA[i]) * t;

    // Walking: legs and arms swing, knees bend on the forward swing, the body bobs.
    const w = s.walk;
    const ph = s.walkPhase;
    let bob = 0;
    if (w > 0.001) {
      const sw = Math.sin(ph);
      qA[BONE.lThigh * 3] += -sw * 0.42 * w;
      qA[BONE.rThigh * 3] += sw * 0.42 * w;
      qA[BONE.lShin * 3] += Math.max(0, Math.sin(ph + 1.2)) * 0.7 * w;
      qA[BONE.rShin * 3] += Math.max(0, Math.sin(ph + 1.2 + Math.PI)) * 0.7 * w;
      qA[BONE.lUpper * 3] += sw * 0.28 * w;
      qA[BONE.rUpper * 3] += -sw * 0.28 * w;
      qA[BONE.pelvis * 3 + 1] += sw * 0.06 * w;
      qA[BONE.chest * 3 + 1] += -sw * 0.08 * w;
      bob = Math.abs(Math.cos(ph)) * 0.035 * w;
    }
    // Pulling a rope: a slow hand-over-hand rhythm.
    const pull = (s.poseA === 'pull' ? 1 - t : 0) + (s.poseB === 'pull' ? t : 0);
    if (pull > 0.01 && !reducedMotion) {
      const k = Math.sin(time * 2.2 + s.seed * 6) * 0.35 * pull;
      qA[BONE.lUpper * 3] += k;
      qA[BONE.rUpper * 3] -= k;
      qA[BONE.spine * 3] += Math.abs(k) * 0.3;
    }
    // Idle: breathing and a slight, slow turn of the head.
    if (!reducedMotion) {
      qA[BONE.chest * 3] += Math.sin(time * 1.3 + s.seed * 10) * 0.015;
      qA[BONE.head * 3 + 1] += Math.sin(time * 0.31 + s.seed * 20) * 0.08 * (1 - w);
    }

    for (let i = 0; i < NB; i++) {
      tmpE.set(qA[i * 3], qA[i * 3 + 1], qA[i * 3 + 2], 'XYZ');
      tmpQ.setFromEuler(tmpE);
      this.bones[i].quaternion.copy(tmpQ);
    }
    const pelvis = this.bones[BONE.pelvis];
    pelvis.position.set(0, REST[BONE.pelvis][1] - drop + bob, fwd);
    // Load: a farmer's sack shows only while carrying.
    if (this.look.variant === 'farmer') {
      const carry = (s.poseA === 'carry' ? 1 - t : 0) + (s.poseB === 'carry' ? t : 0);
      this.u.uLoad.value = carry;
    }
  }

  setTear(v: number): void {
    this.u.uTear.value = v;
  }

  dispose(): void {
    this.mat.dispose();
    this.mesh.skeleton.dispose();
    this.mesh.removeFromParent();
  }
}

/**
 * A pool of figures for one stage: figures are created on demand per kind and
 * re-used every frame from the blocking's figure states.
 */
export class FigureLayer {
  readonly object = new Group();
  private readonly pool = new Map<FigureKind, Figure[]>();
  private readonly used = new Map<FigureKind, number>();
  private readonly shadows: boolean;
  tear = 0;

  constructor(shadows: boolean) {
    this.object.name = 'figures';
    this.shadows = shadows;
  }

  /** Pre-create figures so the first frames do not allocate (counts per kind). */
  reserve(counts: Partial<Record<FigureKind, number>>): void {
    for (const [kind, n] of Object.entries(counts) as Array<[FigureKind, number]>) {
      const list = this.pool.get(kind) ?? [];
      while (list.length < n) this.create(kind, list);
      this.pool.set(kind, list);
    }
  }

  private create(kind: FigureKind, list: Figure[]): Figure {
    const f = new Figure(kind, list.length * 0.137 + kind.length * 0.071, this.shadows);
    list.push(f);
    this.object.add(f.mesh);
    return f;
  }

  update(states: readonly FigureState[], count: number, time: number, night: number, reducedMotion: boolean): void {
    this.used.clear();
    for (let i = 0; i < count; i++) {
      const s = states[i];
      const list = this.pool.get(s.kind) ?? [];
      if (!this.pool.has(s.kind)) this.pool.set(s.kind, list);
      const k = this.used.get(s.kind) ?? 0;
      const f = list[k] ?? this.create(s.kind, list);
      this.used.set(s.kind, k + 1);
      f.apply(s, time, night, reducedMotion);
      if (s.kind === 'joseph') f.setTear(this.tear);
    }
    for (const [kind, list] of this.pool) {
      const k = this.used.get(kind) ?? 0;
      for (let i = k; i < list.length; i++) list[i].mesh.visible = false;
    }
  }

  /** The first visible figure of a kind (for picking and markers). */
  first(kind: FigureKind): Figure | null {
    const list = this.pool.get(kind);
    if (!list) return null;
    return list.find((f) => f.mesh.visible) ?? null;
  }

  dispose(): void {
    for (const list of this.pool.values()) for (const f of list) f.dispose();
    this.pool.clear();
    this.object.clear();
  }
}

/**
 * The she-camel's body: an original model described as a smooth union of
 * signed-distance primitives, each bound to a bone of a 28-bone skeleton.
 * Proportions follow an adult dromedary (shoulder ≈ 1.85 m, hump ≈ 2.2 m,
 * nose to tail ≈ 3.3 m); facing +Z and standing on y = 0 in the bind pose.
 *
 * The Quran does not describe her size, colour or appearance (see the content
 * policy): everything here is an artistic choice for a recognisable animal.
 */

export type V3 = readonly [number, number, number];

export interface BoneDef {
  name: string;
  parent: number;
  /** Rest position in model space. */
  pos: V3;
}

/** Bone indices. */
export const B = {
  root: 0,
  body: 1,
  hips: 2,
  chest: 3,
  neck0: 4,
  neck1: 5,
  neck2: 6,
  neck3: 7,
  head: 8,
  jaw: 9,
  tail0: 10,
  tail1: 11,
  /** First bone of each leg: shoulder/hip, elbow/stifle, knee/hock, fetlock. */
  FL: 12,
  FR: 16,
  HL: 20,
  HR: 24,
} as const;

export const LEG_STARTS = [B.FL, B.FR, B.HL, B.HR] as const;

const FX = 0.18;
const HX = 0.17;

export const BONES: readonly BoneDef[] = [
  { name: 'root', parent: -1, pos: [0, 0, 0] },
  { name: 'body', parent: 0, pos: [0, 1.42, 0] },
  { name: 'hips', parent: 1, pos: [0, 1.44, -0.62] },
  { name: 'chest', parent: 1, pos: [0, 1.4, 0.5] },
  { name: 'neck0', parent: 3, pos: [0, 1.56, 0.74] },
  { name: 'neck1', parent: 4, pos: [0, 1.4, 1.06] },
  { name: 'neck2', parent: 5, pos: [0, 1.5, 1.38] },
  { name: 'neck3', parent: 6, pos: [0, 1.86, 1.6] },
  { name: 'head', parent: 7, pos: [0, 2.1, 1.68] },
  { name: 'jaw', parent: 8, pos: [0, 2.02, 1.86] },
  { name: 'tail0', parent: 2, pos: [0, 1.46, -0.95] },
  { name: 'tail1', parent: 10, pos: [0, 1.18, -1.0] },
  // Front legs (left = +x, right = -x).
  { name: 'FL0', parent: 3, pos: [FX, 1.42, 0.56] },
  { name: 'FL1', parent: 12, pos: [FX, 1.06, 0.42] },
  { name: 'FL2', parent: 13, pos: [FX, 0.6, 0.52] },
  { name: 'FL3', parent: 14, pos: [FX, 0.15, 0.53] },
  { name: 'FR0', parent: 3, pos: [-FX, 1.42, 0.56] },
  { name: 'FR1', parent: 16, pos: [-FX, 1.06, 0.42] },
  { name: 'FR2', parent: 17, pos: [-FX, 0.6, 0.52] },
  { name: 'FR3', parent: 18, pos: [-FX, 0.15, 0.53] },
  // Hind legs.
  { name: 'HL0', parent: 2, pos: [HX, 1.38, -0.7] },
  { name: 'HL1', parent: 20, pos: [HX, 0.94, -0.5] },
  { name: 'HL2', parent: 21, pos: [HX, 0.56, -0.8] },
  { name: 'HL3', parent: 22, pos: [HX, 0.15, -0.74] },
  { name: 'HR0', parent: 2, pos: [-HX, 1.38, -0.7] },
  { name: 'HR1', parent: 24, pos: [-HX, 0.94, -0.5] },
  { name: 'HR2', parent: 25, pos: [-HX, 0.56, -0.8] },
  { name: 'HR3', parent: 26, pos: [-HX, 0.15, -0.74] },
];

/** Where each foot pad touches the ground in the standing pose (model space). */
export const FOOT_HOME: readonly V3[] = [
  [FX, 0, 0.6],
  [-FX, 0, 0.6],
  [HX, 0, -0.67],
  [-HX, 0, -0.67],
];

/** Offset from the fetlock joint to the centre of the foot pad on the ground. */
export const PAD_OFFSET: V3 = [0, -0.15, 0.08];

// ---------------------------------------------------------------------------
// Colours (sRGB hex; converted to linear by the model builder)
// ---------------------------------------------------------------------------

export const COAT = {
  main: 0xc9a274,
  back: 0xb38a5e,
  belly: 0xd9bf98,
  leg: 0xd3b791,
  callus: 0x7d6449,
  pad: 0x5f4f40,
  eye: 0x17110c,
  muzzle: 0xb7946f,
  tuft: 0x4c3b2c,
  ear: 0xae885f,
} as const;

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export type Prim =
  | { kind: 'ellipsoid'; c: V3; r: V3; bone: number; k: number; color: number }
  | { kind: 'capsule'; a: V3; b: V3; ra: number; rb: number; bone: number; k: number; color: number };

function ell(c: V3, r: V3, bone: number, k: number, color: number = COAT.main): Prim {
  return { kind: 'ellipsoid', c, r, bone, k, color };
}

function cap(a: V3, b: V3, ra: number, rb: number, bone: number, k: number, color: number = COAT.main): Prim {
  return { kind: 'capsule', a, b, ra, rb, bone, k, color };
}

function legPrims(): Prim[] {
  const out: Prim[] = [];
  for (const s of [1, -1]) {
    const f = s > 0 ? B.FL : B.FR;
    const x = FX * s;
    out.push(
      cap([x, 1.42, 0.56], [x, 1.06, 0.42], 0.14, 0.1, f, 0.1),
      ell([x * 1.08, 1.04, 0.4], [0.06, 0.065, 0.07], f + 1, 0.03, COAT.callus),
      cap([x, 1.06, 0.42], [x, 0.6, 0.52], 0.075, 0.058, f + 1, 0.035, COAT.leg),
      ell([x, 0.6, 0.535], [0.06, 0.07, 0.068], f + 2, 0.025, COAT.callus),
      cap([x, 0.6, 0.52], [x, 0.15, 0.53], 0.047, 0.042, f + 2, 0.025, COAT.leg),
      ell([x, 0.15, 0.53], [0.05, 0.055, 0.055], f + 3, 0.02, COAT.leg),
      cap([x, 0.15, 0.53], [x, 0.07, 0.6], 0.048, 0.05, f + 3, 0.02, COAT.leg),
      ell([x, 0.055, 0.6], [0.1, 0.055, 0.14], f + 3, 0.03, COAT.pad),
    );
    const h = s > 0 ? B.HL : B.HR;
    const hx = HX * s;
    out.push(
      cap([hx, 1.38, -0.7], [hx, 0.94, -0.5], 0.17, 0.1, h, 0.12),
      cap([hx, 0.94, -0.5], [hx, 0.56, -0.8], 0.085, 0.06, h + 1, 0.035, COAT.leg),
      ell([hx, 0.56, -0.81], [0.055, 0.06, 0.065], h + 2, 0.025, COAT.leg),
      cap([hx, 0.56, -0.8], [hx, 0.15, -0.74], 0.047, 0.042, h + 2, 0.025, COAT.leg),
      ell([hx, 0.15, -0.735], [0.05, 0.055, 0.055], h + 3, 0.02, COAT.leg),
      cap([hx, 0.15, -0.74], [hx, 0.07, -0.67], 0.047, 0.048, h + 3, 0.02, COAT.leg),
      ell([hx, 0.055, -0.67], [0.095, 0.055, 0.13], h + 3, 0.03, COAT.pad),
    );
  }
  return out;
}

/**
 * Ordered for sequential smooth union: torso first, then hump, neck, head,
 * tail and legs. `k` is the blend radius of each primitive with what came before.
 */
export const PRIMS: readonly Prim[] = [
  ell([0, 1.42, -0.05], [0.37, 0.39, 0.88], B.body, 0),
  ell([0, 1.24, -0.06], [0.33, 0.3, 0.62], B.body, 0.12, COAT.belly),
  ell([0, 1.47, -0.6], [0.31, 0.34, 0.4], B.hips, 0.12),
  ell([0, 1.33, 0.48], [0.29, 0.42, 0.4], B.chest, 0.12),
  ell([0, 0.98, 0.5], [0.12, 0.08, 0.14], B.chest, 0.08, COAT.callus),
  ell([0, 1.83, -0.12], [0.27, 0.37, 0.48], B.body, 0.2, COAT.back),
  cap([0, 1.56, 0.74], [0, 1.4, 1.06], 0.23, 0.165, B.neck0, 0.09),
  // The deep lower neck of a dromedary.
  ell([0, 1.32, 0.95], [0.12, 0.17, 0.2], B.neck0, 0.08),
  cap([0, 1.4, 1.06], [0, 1.5, 1.38], 0.165, 0.13, B.neck1, 0.06),
  cap([0, 1.5, 1.38], [0, 1.86, 1.6], 0.13, 0.112, B.neck2, 0.05),
  cap([0, 1.86, 1.6], [0, 2.1, 1.68], 0.112, 0.105, B.neck3, 0.05),
  ell([0, 2.17, 1.75], [0.13, 0.13, 0.14], B.head, 0.04),
  ell([0, 2.11, 1.86], [0.115, 0.125, 0.22], B.head, 0.04),
  cap([0, 2.07, 1.97], [0, 2.01, 2.22], 0.085, 0.072, B.head, 0.03, COAT.muzzle),
  ell([0, 1.99, 2.24], [0.075, 0.05, 0.065], B.head, 0.02, COAT.muzzle),
  cap([0, 1.97, 1.94], [0, 1.945, 2.18], 0.055, 0.048, B.jaw, 0.02, COAT.muzzle),
  cap([0.075, 2.24, 1.73], [0.11, 2.31, 1.69], 0.03, 0.017, B.head, 0.015, COAT.ear),
  cap([-0.075, 2.24, 1.73], [-0.11, 2.31, 1.69], 0.03, 0.017, B.head, 0.015, COAT.ear),
  ell([0.105, 2.18, 1.87], [0.022, 0.02, 0.024], B.head, 0.006, COAT.eye),
  ell([-0.105, 2.18, 1.87], [0.022, 0.02, 0.024], B.head, 0.006, COAT.eye),
  cap([0, 1.46, -0.95], [0, 1.18, -1.0], 0.045, 0.03, B.tail0, 0.04),
  cap([0, 1.18, -1.0], [0, 0.94, -1.0], 0.03, 0.024, B.tail1, 0.02),
  ell([0, 0.9, -1.0], [0.04, 0.09, 0.04], B.tail1, 0.02, COAT.tuft),
  ...legPrims(),
];

// ---------------------------------------------------------------------------
// Distance functions
// ---------------------------------------------------------------------------

/** Signed distance from (x, y, z) to one primitive (approximate, exact near the surface). */
export function primDistance(p: Prim, x: number, y: number, z: number): number {
  if (p.kind === 'ellipsoid') {
    const [cx, cy, cz] = p.c;
    const [rx, ry, rz] = p.r;
    const px = (x - cx) / rx;
    const py = (y - cy) / ry;
    const pz = (z - cz) / rz;
    const k0 = Math.sqrt(px * px + py * py + pz * pz);
    const qx = px / rx;
    const qy = py / ry;
    const qz = pz / rz;
    const k1 = Math.sqrt(qx * qx + qy * qy + qz * qz);
    return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
  }
  const [ax, ay, az] = p.a;
  const bx = p.b[0] - ax;
  const by = p.b[1] - ay;
  const bz = p.b[2] - az;
  const px = x - ax;
  const py = y - ay;
  const pz = z - az;
  const bb = bx * bx + by * by + bz * bz;
  let t = bb > 0 ? (px * bx + py * by + pz * bz) / bb : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - bx * t;
  const dy = py - by * t;
  const dz = pz - bz * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * t);
}

function smin(a: number, b: number, k: number): number {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

interface Bound {
  cx: number;
  cy: number;
  cz: number;
  r: number;
}

const BOUNDS: Bound[] = PRIMS.map((p) => {
  if (p.kind === 'ellipsoid') return { cx: p.c[0], cy: p.c[1], cz: p.c[2], r: Math.max(...p.r) };
  const cx = (p.a[0] + p.b[0]) / 2;
  const cy = (p.a[1] + p.b[1]) / 2;
  const cz = (p.a[2] + p.b[2]) / 2;
  const half = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]) / 2;
  return { cx, cy, cz, r: half + Math.max(p.ra, p.rb) };
});

const MAX_K = Math.max(...PRIMS.map((p) => p.k));

/** Signed distance to the whole body. */
export function camelSdf(x: number, y: number, z: number): number {
  let d = 1e9;
  for (let i = 0; i < PRIMS.length; i++) {
    const b = BOUNDS[i];
    // Skip primitives that cannot affect the result.
    const lower = Math.hypot(x - b.cx, y - b.cy, z - b.cz) - b.r;
    if (lower > d + MAX_K) continue;
    d = smin(d, primDistance(PRIMS[i], x, y, z), PRIMS[i].k);
  }
  return d;
}

/** Axis-aligned box that contains the body (with a margin). */
export const CAMEL_BOUNDS = {
  min: [-0.42, -0.04, -1.14] as V3,
  max: [0.42, 2.42, 2.38] as V3,
};

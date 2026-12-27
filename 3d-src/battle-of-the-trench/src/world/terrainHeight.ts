/**
 * The ground: one analytic height function shared by the terrain mesh, the
 * trench mesh, walking, the camera, people placement and the tests.
 *
 *   baseHeight(x, z)        — the land before the trench is dug: a gently
 *                             sloping plain, Mount Sal', the lava fields (harra),
 *                             a shallow dry watercourse, Uhud and the far hills.
 *   trenchOffset(x, z, dig) — what digging has removed (the pit) and piled up
 *                             (the spoil bank on the Madinah side), for a dig
 *                             progress 0..1 (env.dig).
 *   groundHeight(x, z, dig) — the sum: the walkable surface.
 */
import { clamp01, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import {
  AYR,
  HARRA_NORTH,
  RAMPS,
  SAL,
  TRENCH,
  UHUD,
  WADI,
  harraEastEdge,
  harraWestEdge,
  trenchSlope,
  trenchZ,
} from './layout';

// ---------------------------------------------------------------------------
// Landforms
// ---------------------------------------------------------------------------

/** 0..1 how much of the ground at (x, z) is lava field (basalt). */
export function harraMask(x: number, z: number): number {
  const north = smoothstep(HARRA_NORTH - 90, HARRA_NORTH + 70, z);
  if (north <= 0) return 0;
  const wob = worldNoise.noise(x * 0.006 + 2.1, z * 0.006 - 4.3) * 38;
  const e = smoothstep(-20, 45, x - harraEastEdge(z) + wob);
  const w = smoothstep(-20, 45, harraWestEdge(z) - x - wob);
  return Math.max(e, w) * north;
}

/** 0..1 inside the footprint of Mount Sal' (normalised elliptical radius < 1). */
export function salRadius(x: number, z: number): number {
  const dx = (x - SAL.center[0]) / SAL.rx;
  const dz = (z - SAL.center[1]) / SAL.rz;
  const warp = worldNoise.noise(x * 0.012 + 7.7, z * 0.012 - 1.2) * 0.12;
  return Math.sqrt(dx * dx + dz * dz) + warp;
}

function salHeight(x: number, z: number): number {
  const q = salRadius(x, z);
  if (q >= 1.35) return 0;
  const body = q < 1 ? Math.pow(1 - q * q, 1.35) : 0;
  const crags = 0.72 + 0.42 * worldNoise.ridged(x * 0.011 + 3.3, z * 0.011 + 8.1, 3);
  // A scree apron spreading at the foot.
  const apron = 2.4 * (1 - smoothstep(0.85, 1.35, q));
  return SAL.height * body * crags + apron;
}

function ridgeMountain(x: number, z: number, m: { center: readonly [number, number]; halfLength: number; halfDepth: number; height: number }, freq: number): number {
  // Warp the outline so the massif has spurs and bays rather than a smooth oval.
  const wx = worldNoise.noise(x * 0.0012 + 3.7, z * 0.0012 - 8.1) * 0.22;
  const wz = worldNoise.noise(x * 0.0012 - 6.3, z * 0.0012 + 2.9) * 0.22;
  const u = (x - m.center[0]) / m.halfLength + wx;
  const v = (z - m.center[1]) / m.halfDepth + wz;
  const q = Math.pow(Math.pow(Math.abs(u), 3) + Math.pow(Math.abs(v), 2), 0.5);
  if (q >= 1.25) return 0;
  const body = 1 - smoothstep(0.0, 1.2, q);
  // Sharp crests and gullies (ridged noise at two scales).
  const crest = worldNoise.ridged(x * freq + 11.3, z * freq - 5.7, 4);
  const gully = worldNoise.ridged(x * freq * 3.1 - 2.2, z * freq * 3.1 + 7.4, 3);
  const peaks = 0.6 + 0.48 * crest + 0.12 * (gully - 0.5);
  return m.height * Math.pow(body, 1.25) * peaks;
}

function wadiDepth(x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < WADI.length - 1; i++) {
    const [ax, az] = WADI[i];
    const [bx, bz] = WADI[i + 1];
    const abx = bx - ax;
    const abz = bz - az;
    const t = clamp01(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz));
    const d = Math.hypot(x - (ax + abx * t), z - (az + abz * t));
    if (d < best) best = d;
  }
  return 1.6 * (1 - smoothstep(6, 34, best));
}

/** The land before the trench is dug. */
export function baseHeight(x: number, z: number): number {
  // The plain rises gently toward the south (Madinah) and undulates a little.
  let h = 3.4 * smoothstep(-1000, 1200, z);
  h += 1.5 * worldNoise.fbm(x * 0.0018 + 3.1, z * 0.0018 - 7.3, 3);
  h += 0.35 * worldNoise.noise(x * 0.011 - 2.2, z * 0.011 + 5.5);
  h += salHeight(x, z);
  const hm = harraMask(x, z);
  if (hm > 0) {
    // Lava field: a raised, broken basalt surface.
    h += hm * (1.8 + 1.9 * worldNoise.ridged(x * 0.022 + 1.7, z * 0.022 - 3.9, 3) + 0.6 * worldNoise.noise(x * 0.035, z * 0.035));
  }
  if (z < -500) h -= wadiDepth(x, z);
  const r2 = x * x + z * z;
  if (r2 > 1100 * 1100) {
    h += ridgeMountain(x, z, UHUD, 0.0026);
    h += ridgeMountain(x, z, AYR, 0.003);
    const r = Math.sqrt(r2);
    // Low hills all around the far horizon.
    h += 46 * smoothstep(1900, 3800, r) * (0.45 + 0.55 * worldNoise.ridged(x * 0.0011 + 4.4, z * 0.0011 - 9.1, 3));
  }
  return h;
}

// ---------------------------------------------------------------------------
// The trench
// ---------------------------------------------------------------------------

/** Signed distance from the trench centre line (positive = south, toward Madinah). */
export function trenchDistance(x: number, z: number): number {
  const s = trenchSlope(x);
  return (z - trenchZ(x)) / Math.sqrt(1 + s * s);
}

/** 0..1 depth factor at the two ends, where the trench meets the lava fields. */
export function trenchEnds(x: number): number {
  return smoothstep(TRENCH.x0, TRENCH.x0 + TRENCH.endTaper, x) * smoothstep(TRENCH.x1, TRENCH.x1 - TRENCH.endTaper, x);
}

/** 0..1 ramp weight at x (1 on a ramp cut into the south wall). */
export function rampWeight(x: number): number {
  let r = 0;
  for (const rp of RAMPS) {
    const k = 1 - smoothstep(rp.halfLen, rp.halfLen + 4, Math.abs(x - rp.x));
    if (k > r) r = k;
  }
  return r;
}

/** 0..1 relative pace of the work party on the section at x (sections finish at slightly different times). */
export function sectionPace(x: number): number {
  return 0.5 + 0.5 * Math.sin(x * 0.031 + 0.4) * Math.cos(x * 0.017 + 1.3);
}

/** 0..1 how far the section at x has been dug for an overall progress `dig`. */
export function digFraction(x: number, dig: number): number {
  if (dig <= 0) return 0;
  if (dig >= 1) return 1;
  return clamp01(dig * 1.3 - 0.3 * sectionPace(x));
}

/** 0.75..1.25 irregularity of the spoil bank along the trench (heaps of uneven size). */
export function bankLumps(x: number): number {
  return 1 + 0.22 * worldNoise.noise(x * 0.06 + 3.3, 1.7) + 0.08 * worldNoise.noise(x * 0.23 - 1.1, 4.2);
}

/**
 * The trench cross-section at full depth: offset from the base land (m) at
 * signed distance d, with ramp weight r, at x (for the bank's irregularity).
 * Negative in the pit, positive on the bank. The walls are steepest at the rim
 * (a crisp edge) and curve into the floor.
 */
export function trenchProfile(d: number, r: number, x = 0): number {
  const T = TRENCH;
  const ad = Math.abs(d);
  if (d <= 0) {
    // North wall: steep, never ramped (the enemy side).
    if (ad <= T.floor) return -T.depth;
    if (ad >= T.rim) return 0;
    const t = (ad - T.floor) / (T.rim - T.floor);
    return -T.depth * (1 - Math.pow(t, 1.8));
  }
  // South side: wall (or ramp), then the spoil bank.
  const outer = T.rim + r * 12;
  let off = 0;
  if (d <= T.floor) off = -T.depth;
  else if (d < outer) {
    const t = (d - T.floor) / (outer - T.floor);
    const steep = Math.pow(t, 1.8);
    off = -T.depth * (1 - (steep + (t - steep) * r));
  }
  const lump = bankLumps(x);
  const u = (d - T.bankIn) / ((T.bankOut - T.bankIn) * (0.85 + 0.15 * lump));
  if (u > 0 && u < 1) off += T.bankHeight * lump * Math.pow(Math.sin(Math.PI * u), 1.4) * (1 - r);
  return off;
}

/** What the trench adds to the base land at (x, z) for dig progress 0..1. */
export function trenchOffset(x: number, z: number, dig: number): number {
  if (dig <= 0 || x < TRENCH.x0 - 2 || x > TRENCH.x1 + 2) return 0;
  const d = trenchDistance(x, z);
  if (d < -TRENCH.rim - 0.5 || d > TRENCH.rim + 12.5) return 0;
  const k = digFraction(x, dig) * trenchEnds(x);
  if (k <= 0) return 0;
  return trenchProfile(d, rampWeight(x), x) * k;
}

/** The walkable surface. */
export function groundHeight(x: number, z: number, dig: number): number {
  return baseHeight(x, z) + trenchOffset(x, z, dig);
}

/** Height used for placing things that ignore the trench (camps, houses, far scenery). */
export const terrainHeight = baseHeight;

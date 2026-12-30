/**
 * The ground: one height function shared by the terrain mesh, the trench mesh,
 * walking, the camera, people placement and the tests.
 *
 *   baseHeight(x, z)        — the land before the trench is dug: the measured ground
 *                             of Madinah (./yathrib/land.ts), with Mount Sal', Dhubab,
 *                             the lava fields (harra), the beds of the valleys and Uhud.
 *   trenchOffset(x, z, dig) — what digging has removed (the pit) and piled up
 *                             (the spoil bank on the Madinah side), for a dig
 *                             progress 0..1 (env.dig).
 *   groundHeight(x, z, dig) — the sum: the walkable surface.
 */
import { clamp01, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { DHUBAB, ORIGIN, RAISE, RAMPS, TRENCH, TRENCH_PARTS, trenchSlope, trenchZ } from './layout';
import { bedAt, gardenAt, landHeight, lavaAt, riseAt, wayEdge } from './yathrib/land';

// ---------------------------------------------------------------------------
// Landforms
// ---------------------------------------------------------------------------

/** 0..1 how much of the ground at (x, z) is lava field (basalt). */
export const harraMask = (x: number, z: number): number => lavaAt(x + ORIGIN[0], z + ORIGIN[1]);
/** Metres to the bed of the nearest valley, less than 0 within it. */
export const bedEdge = (x: number, z: number): number => bedAt(x + ORIGIN[0], z + ORIGIN[1]);
/** Metres to the nearest trodden way of the map, less than 0 on it. */
export const wayAt = (x: number, z: number): number => wayEdge(x + ORIGIN[0], z + ORIGIN[1]);
/** 0..1 how much of the ground is a garden or a field. */
export const groveMask = (x: number, z: number): number => gardenAt(x + ORIGIN[0], z + ORIGIN[1]);

/** 0..1 how much of the ground is bare mountain: Mount Sal', the rise of Dhubab, Uhud. */
export function hillAt(x: number, z: number): number {
  const knoll = 1 - smoothstep(0.65, 1.15, Math.hypot((x - DHUBAB.center[0]) / DHUBAB.rx, (z - DHUBAB.center[1]) / DHUBAB.rz));
  return Math.max(knoll, smoothstep(12, 26, riseAt(x + ORIGIN[0], z + ORIGIN[1])));
}

/** The land before the trench is dug, reckoned anew: for ground that is looked at once. */
export const reckonHeight = (x: number, z: number): number => landHeight(x + ORIGIN[0], z + ORIGIN[1]) + RAISE;

/** Heights that were asked for, in points of 2 m, kept in squares of 64 by 64. */
const STEP = 2;
const SIDE = 96;
const kept: Array<Float32Array | undefined> = new Array(SIDE * SIDE);
function point(i: number, j: number): number {
  const a = (i >> 6) + SIDE / 2;
  const b = (j >> 6) + SIDE / 2;
  if (a < 0 || b < 0 || a >= SIDE || b >= SIDE) return reckonHeight(i * STEP, j * STEP);
  const square = (kept[b * SIDE + a] ??= new Float32Array(4096).fill(NaN));
  const k = (j & 63) * 64 + (i & 63);
  if (Number.isNaN(square[k])) square[k] = reckonHeight(i * STEP, j * STEP);
  return square[k];
}

/** The land before the trench is dug. */
export function baseHeight(x: number, z: number): number {
  const i = Math.floor(x / STEP);
  const j = Math.floor(z / STEP);
  const u = x / STEP - i;
  const v = z / STEP - j;
  const near = u === 0 ? point(i, j) : point(i, j) * (1 - u) + point(i + 1, j) * u;
  if (v === 0) return near;
  return near * (1 - v) + (u === 0 ? point(i, j + 1) : point(i, j + 1) * (1 - u) + point(i + 1, j + 1) * u) * v;
}

// ---------------------------------------------------------------------------
// The trench
// ---------------------------------------------------------------------------

/** Signed distance from the trench centre line (positive = south, toward Madinah). */
export function trenchDistance(x: number, z: number): number {
  const s = trenchSlope(x);
  return (z - trenchZ(x)) / Math.sqrt(1 + s * s);
}

/** 0..1 depth factor: the trench shallows out at its ends and on both sides of the bed of Buthan. */
export function trenchEnds(x: number): number {
  let k = 0;
  for (const [a, b] of TRENCH_PARTS) if (x > a && x < b) k = Math.max(k, smoothstep(a, a + TRENCH.endTaper, x) * smoothstep(b, b - TRENCH.endTaper, x));
  return k;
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

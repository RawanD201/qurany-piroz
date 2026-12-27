/**
 * Fixed points. Metres, +Y up, north = -Z, east = +X, origin = the centre of the
 * Kaaba at the level of the sanctuary. The town itself follows a traced map
 * (makkahMap.ts); buildings are an artistic reconstruction.
 */
import { DEG } from '../core/math';

/**
 * The Kaaba. Its corners point roughly to the cardinal directions, so its walls
 * face north-east (the door), north-west (al-Hijr), south-west and south-east.
 * In local coordinates (+X toward the north-east face, +Z toward the south-east
 * face) the box spans ±halfX × ±halfZ. Quraysh built it 18 cubits high, twice as high
 * as before (al-Azraqi, Akhbar Makkah; a cubit is about half a metre); its length and
 * breadth here are a reconstruction.
 */
export const KAABA = {
  yaw: 45 * DEG,
  halfX: 5,
  halfZ: 6,
  height: 9,
} as const;

/**
 * Its one door, in the north-east face near the eastern corner. Quraysh filled the
 * inside to four cubits and a span and set the door that high, so that nobody entered
 * without their leave (al-Azraqi; Sahih al-Bukhari 1584).
 */
export const KAABA_DOOR = { z: 2.4, width: 1.9, sill: 2.2, height: 3 } as const;

/** The room inside, within walls about two cubits thick. */
export const KAABA_ROOM = { halfX: 4.1, halfZ: 5.1, floor: KAABA_DOOR.sill, ceiling: 8.3 } as const;

/** Wooden steps to the door: a landing before it, then down to the ground at `to` (local X). */
export const KAABA_STEPS = { landing: 6.35, to: 9.7, half: 0.95 } as const;

/** Rotate local Kaaba coordinates (lx, lz) into world XZ. */
export function kaabaToWorld(lx: number, lz: number): [number, number] {
  const c = Math.cos(KAABA.yaw);
  const s = Math.sin(KAABA.yaw);
  return [lx * c + lz * s, -lx * s + lz * c];
}

/** World XZ to Kaaba-local coordinates. */
export function worldToKaaba(x: number, z: number): [number, number] {
  const c = Math.cos(KAABA.yaw);
  const s = Math.sin(KAABA.yaw);
  return [x * c - z * s, x * s + z * c];
}

/** Whether a point lies over the Kaaba, or within `more` metres of its walls. */
export function overKaaba(x: number, z: number, more = 0): boolean {
  const [lx, lz] = worldToKaaba(x, z);
  return Math.abs(lx) < KAABA.halfX + more && Math.abs(lz) < KAABA.halfZ + more;
}

/** Whether someone at (x, y, z) is inside the Kaaba. */
export function insideKaaba(p: { x: number; y: number; z: number }): boolean {
  return p.y > KAABA_ROOM.floor && p.y < KAABA_ROOM.ceiling && overKaaba(p.x, p.z, -0.4);
}

/** Height of the floor inside the Kaaba and of the steps to its door; -Infinity elsewhere. */
export function kaabaFloor(x: number, z: number): number {
  const [lx, lz] = worldToKaaba(x, z);
  if (Math.abs(lx) <= KAABA.halfX && Math.abs(lz) <= KAABA.halfZ) return KAABA_ROOM.floor;
  const { landing, to, half } = KAABA_STEPS;
  if (lx < 0 || lx > to || Math.abs(lz - KAABA_DOOR.z) > half) return -Infinity;
  return KAABA_ROOM.floor * Math.min(1, (to - lx) / (to - landing));
}

/** Whether the Kaaba stands between two points (or one of them lies within it). */
export function behindKaaba(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): boolean {
  const [ax, az] = worldToKaaba(a.x, a.z);
  const [bx, bz] = worldToKaaba(b.x, b.z);
  let [from, to] = [0, 1];
  for (const [p, q, lo, hi] of [[ax, bx, -KAABA.halfX, KAABA.halfX], [a.y, b.y, -1, KAABA.height], [az, bz, -KAABA.halfZ, KAABA.halfZ]]) {
    const d = q - p;
    if (Math.abs(d) < 1e-6) {
      if (p < lo || p > hi) return false;
      continue;
    }
    const [t0, t1] = d > 0 ? [(lo - p) / d, (hi - p) / d] : [(hi - p) / d, (lo - p) / d];
    from = Math.max(from, t0);
    to = Math.min(to, t1);
    if (from >= to) return false;
  }
  return true;
}

/** The low semicircular wall of al-Hijr (al-Hatim) beside the north-west face. */
export const HIJR = {
  /** Centre in Kaaba-local coordinates. */
  center: [0, -KAABA.halfZ + 0.4] as const,
  innerRadius: 7.4,
  thickness: 1.3,
  height: 1.3,
  /** Angular span of the wall (radians, measured in local XZ from +X toward -Z). */
  from: 14 * DEG,
  to: 166 * DEG,
} as const;

/** The well of Zamzam, east of the Kaaba. */
export const ZAMZAM = { x: 20.5, z: -6.5, radius: 1.5 } as const;

/** The open sanctuary around the Kaaba, with houses close around it. */
export const SANCTUARY_RADIUS = 46;

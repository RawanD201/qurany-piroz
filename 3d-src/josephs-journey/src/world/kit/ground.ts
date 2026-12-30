/**
 * Pure helpers for stage ground functions and collision volumes (no Three.js),
 * shared by the renderers, the walking model and the tests.
 */
import type { Obstacle } from '../../core/types';
import { clamp01, smoothstep } from '../../core/math';

/** Smooth round bump of height h and radius r centred at (cx, cz). */
export function bump(x: number, z: number, cx: number, cz: number, r: number, h: number): number {
  const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r);
  return d2 >= 1 ? 0 : h * (1 - d2) * (1 - d2);
}

/** 1 inside an axis-aligned rectangle (with a soft margin `soft`), 0 outside. */
export function rectMask(x: number, z: number, x0: number, x1: number, z0: number, z1: number, soft: number): number {
  const dx = Math.max(x0 - x, 0, x - x1);
  const dz = Math.max(z0 - z, 0, z - z1);
  const d = Math.hypot(dx, dz);
  return 1 - smoothstep(0, soft, d);
}

/** Distance from (x, z) to a polyline. */
export function distToPolyline(x: number, z: number, p: ReadonlyArray<readonly [number, number]>): number {
  let best = Infinity;
  for (let i = 1; i < p.length; i++) {
    const ax = p[i - 1][0];
    const az = p[i - 1][1];
    const bx = p[i][0];
    const bz = p[i][1];
    const abx = bx - ax;
    const abz = bz - az;
    const len2 = abx * abx + abz * abz;
    const t = len2 > 0 ? clamp01(((x - ax) * abx + (z - az) * abz) / len2) : 0;
    const d = Math.hypot(x - (ax + abx * t), z - (az + abz * t));
    if (d < best) best = d;
  }
  return best;
}

/** Wall segment from (ax, az) to (bx, bz) with thickness `th`, as a box obstacle. */
export function wall(ax: number, az: number, bx: number, bz: number, th: number): Obstacle {
  const len = Math.hypot(bx - ax, bz - az);
  return { kind: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, halfX: len / 2, halfZ: th / 2, yaw: -Math.atan2(bz - az, bx - ax) };
}

/**
 * Walls of an axis-aligned rectangle with optional door gaps.
 * gaps: [side, centre along the side, width] — side 'n' (z0), 's' (z1), 'w' (x0), 'e' (x1).
 */
export function roomWalls(
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  th: number,
  gaps: ReadonlyArray<readonly ['n' | 's' | 'w' | 'e', number, number]> = [],
): Obstacle[] {
  const out: Obstacle[] = [];
  const side = (s: 'n' | 's' | 'w' | 'e', a0: number, a1: number, fixed: number, horizontal: boolean) => {
    const gs = gaps.filter((g) => g[0] === s).map((g) => [g[1] - g[2] / 2, g[1] + g[2] / 2] as const).sort((a, b) => a[0] - b[0]);
    let start = a0;
    for (const [g0, g1] of gs) {
      if (g0 > start + 0.05) out.push(horizontal ? wall(start, fixed, g0, fixed, th) : wall(fixed, start, fixed, g0, th));
      start = Math.max(start, g1);
    }
    if (a1 > start + 0.05) out.push(horizontal ? wall(start, fixed, a1, fixed, th) : wall(fixed, start, fixed, a1, th));
  };
  side('n', x0, x1, z0, true);
  side('s', x0, x1, z1, true);
  side('w', z0, z1, x0, false);
  side('e', z0, z1, x1, false);
  return out;
}

/** The edges of a dais that has steps in front, as wide as `steps` to either side of its middle, and the sides of those that are higher than a step up to `deep`. */
export function ledgesOf(d: { x0: number; x1: number; z0: number; z1: number }, steps: number, deep: number): Obstacle[] {
  const middle = (d.x0 + d.x1) / 2;
  return [wall(d.x0, d.z0, d.x0, d.z1, 0.05), wall(d.x1, d.z0, d.x1, d.z1, 0.05), wall(d.x0, d.z1, middle - steps, d.z1, 0.05), wall(middle + steps, d.z1, d.x1, d.z1, 0.05), wall(middle - steps, d.z1, middle - steps, d.z1 + deep, 0.05), wall(middle + steps, d.z1, middle + steps, d.z1 + deep, 0.05)];
}

/** True if a circle (x, z, r) overlaps an obstacle. */
export function hitsObstacle(o: Obstacle, x: number, z: number, r: number): boolean {
  if (o.kind === 'circle') {
    const rr = o.r + r;
    return (x - o.x) ** 2 + (z - o.z) ** 2 < rr * rr;
  }
  const dx = x - o.x;
  const dz = z - o.z;
  const c = Math.cos(o.yaw);
  const s = Math.sin(o.yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < o.halfX + r && Math.abs(lz) < o.halfZ + r;
}

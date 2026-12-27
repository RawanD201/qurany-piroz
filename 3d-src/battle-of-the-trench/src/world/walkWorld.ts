/**
 * The walking model shared by the player and the tests: the floor height (the
 * land as dug so far) and collision against houses, walls, palms, boulders,
 * standing tents and the shut gate of the strongholds. Static obstacles are
 * bucketed in a coarse grid.
 */
import type { EnvState, Obstacle, WalkWorld } from '../core/types';
import { groundHeight } from './terrainHeight';
import { WORLD } from './layout';

const CELL = 20;

export class ObstacleGrid {
  private readonly cells = new Map<number, Obstacle[]>();

  constructor(list: readonly Obstacle[]) {
    for (const o of list) {
      // Inflated so a query circle (r ≤ 1 m) near a cell border still finds it.
      const ext = (o.kind === 'circle' ? o.r : Math.hypot(o.halfX, o.halfZ)) + 1;
      const x0 = Math.floor((o.x - ext) / CELL);
      const x1 = Math.floor((o.x + ext) / CELL);
      const z0 = Math.floor((o.z - ext) / CELL);
      const z1 = Math.floor((o.z + ext) / CELL);
      for (let i = x0; i <= x1; i++) {
        for (let j = z0; j <= z1; j++) {
          const k = this.key(i, j);
          let arr = this.cells.get(k);
          if (!arr) this.cells.set(k, (arr = []));
          arr.push(o);
        }
      }
    }
  }

  private key(i: number, j: number): number {
    return (i + 1000) * 4000 + (j + 1000);
  }

  /** True if a circle of radius r at (x, z) overlaps any obstacle. */
  hits(x: number, z: number, r: number): boolean {
    const arr = this.cells.get(this.key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!arr) return false;
    for (const o of arr) {
      if (o.kind === 'circle') {
        const rr = o.r + r;
        if ((x - o.x) ** 2 + (z - o.z) ** 2 < rr * rr) return true;
      } else {
        const dx = x - o.x;
        const dz = z - o.z;
        const c = Math.cos(o.yaw);
        const s = Math.sin(o.yaw);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        if (Math.abs(lx) < o.halfX + r && Math.abs(lz) < o.halfZ + r) return true;
      }
    }
    return false;
  }
}

/**
 * The slope rule shared by the player and the tests. The ground is compared over a
 * fixed look-ahead distance (not the per-frame step), so the result does not depend
 * on the frame rate: rises or drops steeper than SLOPE_MAX (≈46°) are refused, in
 * both directions, apart from SMALL_STEP of unevenness.
 */
export const SLOPE_PROBE = 0.4;
export const SLOPE_MAX = 1.05;
export const SMALL_STEP = 0.12;

/** Can a walker standing at (x, z) with feet at `feet` step to (nx, nz)? */
export function canStep(w: Pick<WalkWorld, 'groundHeight'>, x: number, z: number, feet: number, nx: number, nz: number): boolean {
  const h = Math.hypot(nx - x, nz - z);
  if (h < 1e-6) return true;
  const px = x + ((nx - x) / h) * SLOPE_PROBE;
  const pz = z + ((nz - z) / h) * SLOPE_PROBE;
  if (Math.abs(w.groundHeight(px, pz) - feet) > SLOPE_PROBE * SLOPE_MAX + SMALL_STEP) return false;
  return Math.abs(w.groundHeight(nx, nz) - feet) <= Math.max(h, SLOPE_PROBE) * SLOPE_MAX + SMALL_STEP;
}

/** True if (x, z) is on a slope a walker could not leave in any direction it might need (e.g. a trench wall). */
export function tooSteep(w: Pick<WalkWorld, 'groundHeight'>, x: number, z: number): boolean {
  const g = w.groundHeight(x, z);
  for (let a = 0; a < 8; a++) {
    const nx = x + Math.cos((a * Math.PI) / 4) * SLOPE_PROBE;
    const nz = z + Math.sin((a * Math.PI) / 4) * SLOPE_PROBE;
    if (Math.abs(w.groundHeight(nx, nz) - g) > SLOPE_PROBE * SLOPE_MAX + SMALL_STEP) return true;
  }
  return false;
}

/** Something that blocks walking depending on the story (tents, a gate). */
export type DynamicBlocker = (x: number, z: number, r: number, env: Readonly<EnvState>) => boolean;

export function createWalkWorld(obstacles: readonly Obstacle[], dynamic: readonly DynamicBlocker[], env: () => Readonly<EnvState>): WalkWorld {
  const grid = new ObstacleGrid(obstacles);
  return {
    groundHeight(x, z) {
      return groundHeight(x, z, env().dig);
    },
    blocked(x, z, r) {
      if (grid.hits(x, z, r)) return true;
      const e = env();
      for (const d of dynamic) if (d(x, z, r, e)) return true;
      return false;
    },
    boundsRadius: WORLD.playRadius,
  };
}

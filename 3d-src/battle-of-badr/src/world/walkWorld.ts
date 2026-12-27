/**
 * The walking model shared by the player and the tests: the floor height
 * (terrain) and collision against tents, wells, the shelter's posts, plants,
 * boulders and cairns. Static obstacles are bucketed in a coarse grid. The
 * figures do not block the walker (they are often on the move).
 */
import type { Obstacle, WalkWorld } from '../core/types';
import { terrainHeight } from './terrainHeight';
import { SHELTER, WORLD } from './layout';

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

export function createWalkWorld(obstacles: readonly Obstacle[]): WalkWorld {
  const grid = new ObstacleGrid(obstacles);
  const [sx, sz] = SHELTER.center;
  return {
    groundHeight(x, z) {
      return terrainHeight(x, z);
    },
    blocked(x, z, r) {
      return grid.hits(x, z, r);
    },
    sheltered(x, z) {
      return Math.abs(x - sx) < SHELTER.halfX && Math.abs(z - sz) < SHELTER.halfZ;
    },
    boundsRadius: WORLD.playRadius,
  };
}

/**
 * The walking model shared by the player and the tests: the floor height
 * (terrain, steps, dwelling floors) and collision against rock, structures,
 * plants and the she-camel. Static obstacles are bucketed in a coarse grid.
 */
import type { CamelPose, Obstacle, WalkWorld } from '../core/types';
import { terrainHeight } from './terrainHeight';
import { WORLD } from './layout';

export interface RockCollider {
  blocked(x: number, z: number, r: number): boolean;
  floorAt(x: number, z: number): number | null;
  indoors(x: number, z: number): boolean;
}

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

export function createWalkWorld(rocks: RockCollider, obstacles: readonly Obstacle[], camel: () => Readonly<CamelPose>): WalkWorld {
  const grid = new ObstacleGrid(obstacles);
  return {
    groundHeight(x, z) {
      const f = rocks.floorAt(x, z);
      return f ?? terrainHeight(x, z);
    },
    blocked(x, z, r) {
      if (rocks.blocked(x, z, r)) return true;
      if (grid.hits(x, z, r)) return true;
      // The she-camel: an ellipse along her body.
      const c = camel();
      if (c.visible > 0.5) {
        const dx = x - c.position.x;
        const dz = z - c.position.z;
        const fwd = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw);
        const side = dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw);
        const a = 1.7 + r;
        const b = 0.55 + r;
        if (((fwd - 0.3) / a) ** 2 + (side / b) ** 2 < 1) return true;
      }
      return false;
    },
    indoors(x, z) {
      return rocks.indoors(x, z);
    },
    boundsRadius: WORLD.playRadius,
  };
}

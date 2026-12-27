/**
 * The walking model of a stage (shared by the player and the tests): the
 * ground, static obstacles from the layout bucketed in a coarse grid, and
 * optionally the figures standing there.
 */
import type { FigureState, Obstacle, WalkWorld } from '../core/types';
import type { StageLayout } from '../narrative/blocking';
import { hitsObstacle } from './kit/ground';

const CELL = 12;

class Grid {
  private readonly cells = new Map<number, Obstacle[]>();
  constructor(list: readonly Obstacle[]) {
    for (const o of list) {
      const ext = (o.kind === 'circle' ? o.r : Math.hypot(o.halfX, o.halfZ)) + 1;
      for (let i = Math.floor((o.x - ext) / CELL); i <= Math.floor((o.x + ext) / CELL); i++) {
        for (let j = Math.floor((o.z - ext) / CELL); j <= Math.floor((o.z + ext) / CELL); j++) {
          const k = (i + 2000) * 5000 + (j + 2000);
          let arr = this.cells.get(k);
          if (!arr) this.cells.set(k, (arr = []));
          arr.push(o);
        }
      }
    }
  }
  hits(x: number, z: number, r: number): boolean {
    const arr = this.cells.get((Math.floor(x / CELL) + 2000) * 5000 + (Math.floor(z / CELL) + 2000));
    if (!arr) return false;
    for (const o of arr) if (hitsObstacle(o, x, z, r)) return true;
    return false;
  }
}

/** The walking model of a layout (also used by the tests, without figures). */
export function createWalkWorld(layout: StageLayout, figures?: () => { list: readonly FigureState[]; count: number }): WalkWorld {
  const grid = new Grid(layout.obstacles);
  return {
    groundHeight: (x, z) => layout.ground(x, z),
    blocked(x, z, r) {
      if (grid.hits(x, z, r)) return true;
      if (figures) {
        const f = figures();
        for (let i = 0; i < f.count; i++) {
          const s = f.list[i];
          if (s.vis < 0.5) continue;
          const rr = 0.3 * s.scale + r;
          if ((x - s.x) ** 2 + (z - s.z) ** 2 < rr * rr) return true;
        }
      }
      return false;
    },
    boundsRadius: layout.bounds.radius,
    boundsCenter: layout.bounds.center,
  };
}

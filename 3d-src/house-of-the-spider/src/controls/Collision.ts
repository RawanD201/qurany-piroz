import { HUB, groundHeight } from '../world/layout';
import { SolidGrid, type Solid } from '../world/solids';
import type { WebSolid } from '../world/web/webSolid';
import type { Air } from './solid/guard';

/** Room kept around a camera (cm): close to a thread it may come very near, far away it keeps clear of a wall. */
const ROOM = { least: 0.5, most: 14, perCm: 0.008 } as const;

/** What reaches further than this from the web is looked for in a coarser grid. */
const GARDEN = 150;

const isNear = (s: Solid): boolean => {
  const p = s.kind === 'rod' ? s.b : s.at;
  return Math.hypot(p[0], p[2]) < GARDEN && !(s.kind === 'block' && s.half[2] > GARDEN);
};

/**
 * What no camera passes through: the plants, the fence, the house and the trees, the web as it
 * hangs in the wind, and those who live on it. Grass and the rain may brush past it.
 */
export class Collision implements Air {
  private readonly near: SolidGrid;
  private readonly far: SolidGrid;

  constructor(
    solids: readonly Solid[],
    private readonly web: WebSolid,
    /** The spiders, the fly, the parcels… where they are now. */
    private readonly living: { touches(x: number, y: number, z: number, r: number): boolean },
  ) {
    this.near = new SolidGrid(solids.filter(isNear), 8);
    this.far = new SolidGrid(solids.filter((s) => !isNear(s)), 200);
  }

  roomAt(x: number, y: number, z: number): number {
    return Math.max(ROOM.least, Math.min(ROOM.most, Math.hypot(x - HUB.x, y - HUB.y, z) * ROOM.perCm));
  }

  groundHeight(x: number, z: number): number {
    // Far away the fields rise a little (Backdrop).
    return groundHeight(x, z) + Math.max(0, Math.hypot(x, z) - 2500) * 0.02;
  }

  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.web.blockedAt(x, y, z, r) || this.near.blockedAt(x, y, z, r) || this.far.blockedAt(x, y, z, r) || this.living.touches(x, y, z, r);
  }

  /** On which side of the web a point is: 1 in front, -1 behind, 0 beside it or in a tear. */
  side(x: number, y: number, z: number): number {
    return this.web.side(x, y, z);
  }
}

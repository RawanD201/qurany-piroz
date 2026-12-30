/**
 * Walking and flying: the floor height, what stands in the way (solids.ts), and where one
 * may go (walkArea.ts).
 */
import type { WalkWorld } from '../core/types';
import { KAABA, kaabaFloor, overKaaba } from './layout';
import type { Solids } from './solids';
import { terrainHeight } from './terrainHeight';
import { flyable, walkable } from './walkArea';

/** Height of the ground, or of the steps and the floor of the Kaaba. */
export const floorHeight = (x: number, z: number): number => Math.max(terrainHeight(x, z), kaabaFloor(x, z));

export function createWalkWorld(solids: Solids): WalkWorld {
  return {
    groundHeight: floorHeight,
    roof: (x, z) => (overKaaba(x, z, 0.7) ? KAABA.height + 0.4 : null),
    blocked: solids.hit,
    blockedAt: (x, y, z, r) => solids.hitAt(x, y, z, r),
    top: (x, z, r) => solids.top(x, z, r),
    inBounds: (x, z) => walkable(x, z),
    inAir: (x, z) => flyable(x, z),
  };
}

/**
 * Walking and flying: the floor height, what stands in the way (solids.ts), and where one
 * may go (walkArea.ts).
 */
import type { WalkWorld } from '../core/types';
import type { Solids } from './solids';
import { terrainHeight } from './terrainHeight';
import { bridgeFloor } from './town/things';
import { flyable, walkable } from './walkArea';

/** Height of the ground, or of the bridge where that crosses. */
export const floorHeight = (x: number, z: number): number => Math.max(terrainHeight(x, z), bridgeFloor(x, z));

/** `loose`: stones and shrubs strewn around the visitor. */
export function createWalkWorld(solids: Solids, loose: Solids | null = null): WalkWorld {
  return {
    groundHeight: floorHeight,
    roof: () => null,
    blocked: (x, z, r) => solids.hit(x, z, r) || (loose?.hit(x, z, r) ?? false),
    blockedAt: (x, y, z, r) => solids.hitAt(x, y, z, r) || (loose?.hitAt(x, y, z, r) ?? false),
    top: (x, z, r) => solids.top(x, z, r),
    inBounds: (x, z) => walkable(x, z),
    inAir: (x, z) => flyable(x, z),
  };
}

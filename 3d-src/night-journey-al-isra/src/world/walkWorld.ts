/**
 * Walking: the floor height, what blocks a step, and where one may walk
 * (world/areas.ts). The camera of the story asks here too (`air`).
 */
import { Solids } from '../controls/solid/solids';
import type { Obstacle, WalkWorld } from '../core/types';
import { walkable } from './areas';
import { PLATFORM, RAMP, platformDistance, worldToPlatform } from './layout';
import { terrainHeight } from './terrainHeight';

/** The retaining walls and parapet of the platform (open only at the ramp's gateway), and the low walls along the ramp. */
function atPlatform(x: number, z: number, r: number): boolean {
  const [u, v] = worldToPlatform(x, z);
  const d = platformDistance(u, v);
  if (d > -r && d < PLATFORM.wall + r + 0.3) {
    const atGate = u < 0 && Math.abs(v - RAMP.v) < RAMP.halfWidth - r;
    if (!atGate) return true;
  }
  if (u < -PLATFORM.halfU && u > -PLATFORM.halfU - PLATFORM.wall - RAMP.length - 2) {
    const off = Math.abs(v - RAMP.v);
    if (off > RAMP.halfWidth - 0.1 - r && off < RAMP.halfWidth + 1.1 + r) return true;
  }
  return false;
}

/** `places`: houses with their yards, walls, trunks. `pieces`: everything as it is drawn, with its heights. */
export function createWalkWorld(places: readonly Obstacle[], pieces: readonly Obstacle[] = []): WalkWorld {
  const large = new Solids(terrainHeight, places);
  const drawn = new Solids(terrainHeight, pieces);
  return {
    groundHeight: terrainHeight,
    blocked: (x, z, r) => atPlatform(x, z, r) || large.hit(x, z, r) || drawn.hit(x, z, r),
    hides: (x, z, r) => atPlatform(x, z, r) || large.hit(x, z, r),
    inBounds: (x, z) => walkable(x, z),
    air: {
      groundHeight: terrainHeight,
      blockedAt: (x, y, z, r) => large.hitAt(x, y, z, r) || drawn.hitAt(x, y, z, r),
    },
  };
}

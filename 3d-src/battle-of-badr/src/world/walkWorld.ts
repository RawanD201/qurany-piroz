/**
 * The walking model shared by the player and the tests: the floor height
 * (terrain) and what is solid: tents, baggage, wells, the shelter, plants,
 * boulders and cairns. The figures ask the same list; where they are
 * themselves, the player learns from them (Armies.against).
 */
import type { Obstacle, WalkWorld } from '../core/types';
import { Solids } from '../controls/solid/solids';
import { terrainHeight } from './terrainHeight';
import { SHELTER, WORLD } from './layout';

export function createWalkWorld(obstacles: readonly Obstacle[] | Solids): WalkWorld {
  const solids = obstacles instanceof Solids ? obstacles : new Solids(terrainHeight, obstacles);
  const [sx, sz] = SHELTER.center;
  return {
    groundHeight(x, z) {
      return terrainHeight(x, z);
    },
    blocked(x, z, r) {
      return solids.hit(x, z, r);
    },
    blockedAt(x, y, z, r) {
      return solids.hitAt(x, y, z, r);
    },
    sheltered(x, z) {
      return Math.abs(x - sx) < SHELTER.halfX && Math.abs(z - sz) < SHELTER.halfZ;
    },
    boundsRadius: WORLD.playRadius,
  };
}

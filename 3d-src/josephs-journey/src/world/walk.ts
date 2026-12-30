/**
 * The walking model of a stage (shared by the player and the tests): the
 * ground, what stands there, and optionally the people and animals.
 */
import type { WalkWorld } from '../core/types';
import type { StageLayout } from '../narrative/blocking';
import { Solids } from '../controls/solid/solids';

/** The walking model of a layout. `more`: what a built stage adds to its plan (see stages/BaseStage). */
export function createWalkWorld(layout: StageLayout, more: Partial<Pick<WalkWorld, 'blocked' | 'crowd'>> = {}): WalkWorld {
  const planned = new Solids(layout.ground, [...layout.obstacles, ...(layout.water ?? []), ...(layout.ledges ?? [])]);
  return {
    groundHeight: (x, z) => layout.ground(x, z),
    blocked: (x, z, r) => planned.hit(x, z, r) || !!more.blocked?.(x, z, r),
    crowd: more.crowd ?? (() => 0),
    boundsRadius: layout.bounds.radius,
    boundsCenter: layout.bounds.center,
  };
}

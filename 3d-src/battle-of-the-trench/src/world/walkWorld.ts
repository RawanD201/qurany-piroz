/**
 * The walking model shared by the player and the tests: the floor height (the
 * land as dug so far) and what is solid: houses, walls, palms, boulders,
 * standing tents, tethered animals and the shut gate of the strongholds. The
 * figures ask the same list; where they are themselves, the player learns from
 * them (People.against).
 */
import type { EnvState, Obstacle, WalkWorld } from '../core/types';
import { Solids } from '../controls/solid/solids';
import { groundHeight, terrainHeight } from './terrainHeight';
import { beyondPlay } from './layout';

/**
 * The slope rule shared by the player and the tests. The ground is compared over a
 * fixed look-ahead distance (not the per-frame step), so the result does not depend
 * on the frame rate: rises or drops steeper than SLOPE_MAX (≈46°) are refused, in
 * both directions, apart from SMALL_STEP of unevenness.
 */
export const SLOPE_PROBE = 0.4;
export const SLOPE_MAX = 1.05;
export const SMALL_STEP = 0.12;
/** The most the ground may rise or fall within SLOPE_PROBE (m). */
export const STEEP = SLOPE_PROBE * SLOPE_MAX + SMALL_STEP;

/** Can a walker standing at (x, z) with feet at `feet` step to (nx, nz)? */
export function canStep(w: Pick<WalkWorld, 'groundHeight'>, x: number, z: number, feet: number, nx: number, nz: number): boolean {
  const h = Math.hypot(nx - x, nz - z);
  if (h < 1e-6) return true;
  const px = x + ((nx - x) / h) * SLOPE_PROBE;
  const pz = z + ((nz - z) / h) * SLOPE_PROBE;
  if (Math.abs(w.groundHeight(px, pz) - feet) > STEEP) return false;
  return Math.abs(w.groundHeight(nx, nz) - feet) <= Math.max(h, SLOPE_PROBE) * SLOPE_MAX + SMALL_STEP;
}

/** How much the ground rises or falls within SLOPE_PROBE of (x, z), whichever way one goes (m). */
export function steepness(w: Pick<WalkWorld, 'groundHeight'>, x: number, z: number): number {
  const g = w.groundHeight(x, z);
  let most = 0;
  for (let a = 0; a < 8; a++) {
    const nx = x + Math.cos((a * Math.PI) / 4) * SLOPE_PROBE;
    const nz = z + Math.sin((a * Math.PI) / 4) * SLOPE_PROBE;
    most = Math.max(most, Math.abs(w.groundHeight(nx, nz) - g));
  }
  return most;
}

/** True if (x, z) is on a slope a walker could not leave in any direction it might need (e.g. a trench wall). */
export function tooSteep(w: Pick<WalkWorld, 'groundHeight'>, x: number, z: number): boolean {
  return steepness(w, x, z) > STEEP;
}

/** Something that blocks walking depending on the story (tents, a gate). */
export type DynamicBlocker = (x: number, z: number, r: number, env: Readonly<EnvState>) => boolean;

export function createWalkWorld(obstacles: readonly Obstacle[] | Solids, dynamic: readonly DynamicBlocker[], env: () => Readonly<EnvState>): WalkWorld {
  const solids = obstacles instanceof Solids ? obstacles : new Solids(terrainHeight, obstacles);
  return {
    groundHeight(x, z) {
      return groundHeight(x, z, env().dig);
    },
    blocked(x, z, r) {
      if (solids.hit(x, z, r)) return true;
      const e = env();
      for (const d of dynamic) if (d(x, z, r, e)) return true;
      return false;
    },
    blockedAt(x, y, z, r) {
      return solids.hitAt(x, y, z, r);
    },
    free(p, r) {
      return solids.free(p, r);
    },
    within: (x, z) => beyondPlay(x, z) < 0,
  };
}

/**
 * The walking model shared by the player and the tests: the floor height
 * (terrain, steps, dwelling floors) and collision against rock, structures,
 * plants and the she-camel. The figures ask the same list of solid things
 * (Solids); where they are themselves, the player learns from them
 * (People.against), and so does the camera (blockedAt).
 */
import { touches } from '../controls/solid/bodies';
import { Solids, type Land } from '../controls/solid/solids';
import type { CamelPose, Obstacle, WalkWorld } from '../core/types';
import { SHE_CAMEL } from './camelPose';
import { terrainHeight } from './terrainHeight';
import { WORLD } from './layout';

export interface RockCollider extends Land {
  floorAt(x: number, z: number): number | null;
  indoors(x: number, z: number): boolean;
}

/** Steps in which a way out is looked for (m), and how many of them one has to get away. */
const GRID = 0.25;
const AWAY = 24;
const SIDES: ReadonlyArray<readonly [number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** `camel`: where she stands, for whoever does not ask the figures (People.against), of whom she is one. */
export function createWalkWorld(rocks: RockCollider, obstacles: readonly Obstacle[] | Solids, camel?: () => Readonly<CamelPose>): WalkWorld {
  const solids = obstacles instanceof Solids ? obstacles : new Solids(terrainHeight, obstacles, rocks);
  return {
    groundHeight(x, z) {
      const f = rocks.floorAt(x, z);
      return f ?? terrainHeight(x, z);
    },
    blocked(x, z, r) {
      if (solids.hit(x, z, r)) return true;
      const c = camel?.();
      return !!c && c.visible > 0.5 && touches((px, pz, pr) => Math.hypot(px - x, pz - z) < pr + r, c.position.x, c.position.z, c.yaw, SHE_CAMEL, 1);
    },
    blockedAt(x, y, z, r) {
      return solids.hitAt(x, y, z, r);
    },
    free(p, r, open = () => true) {
      const { x, z } = p;
      for (let d = 0.2; d < 6; d += 0.2) {
        for (let a = 0; a < 6.28; a += 0.39) {
          if (solids.hit(x + Math.cos(a) * d, z + Math.sin(a) * d, r) || !open(x + Math.cos(a) * d, z + Math.sin(a) * d)) continue;
          p.x = x + Math.cos(a) * d;
          p.z = z + Math.sin(a) * d;
          return true;
        }
      }
      return false;
    },
    wayOut(x, z, r) {
      // Not through a gap in which one would only just fit.
      const free = (i: number, j: number): boolean => !solids.hit(x + i * GRID, z + j * GRID, r + 0.03);
      // Straight away to one side, most of the time.
      for (const [i, j] of SIDES) {
        let n = 1;
        while (n <= AWAY && free(i * n, j * n)) n++;
        if (n > AWAY) return true;
      }
      const seen = new Set<number>();
      const open: Array<[number, number]> = [[0, 0]];
      for (const [i, j] of open) {
        if (Math.hypot(i, j) > AWAY) return true;
        for (const [a, b] of SIDES) {
          const key = (i + a) * 1000 + j + b;
          if (seen.has(key)) continue;
          seen.add(key);
          if (free(i + a, j + b)) open.push([i + a, j + b]);
        }
      }
      return false;
    },
    indoors(x, z) {
      return rocks.indoors(x, z);
    },
    boundsRadius: WORLD.playRadius,
  };
}

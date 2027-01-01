/** Walls that lie at an angle to the map hold nobody up: whoever walks against one goes on along it. */
import { expect, it } from 'vitest';
import { PlayerController } from '../src/controls/PlayerController';
import type { Obstacle, WalkWorld } from '../src/core/types';
import { Solids } from '../src/controls/solid/solids';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { Rocks } from '../src/world/Rocks';
import { Settlement } from '../src/world/Settlement';
import { terrainHeight } from '../src/world/terrainHeight';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';

const RADIUS = 0.35;
const STEP = 0.04;

interface Walker {
  x: number;
  z: number;
  move(dx: number, dz: number): void;
  tryMove(x: number, z: number): boolean;
}
/** Someone on foot who takes the steps of the visitor, without a page. */
function walker(walk: WalkWorld, x: number, z: number): Walker {
  const own = { walk, crowd: () => 0, blocked: () => undefined, x, z, feet: walk.groundHeight(x, z) };
  return Object.assign(Object.create(PlayerController.prototype) as Walker, own);
}

/** Walks against every side of every slanted wall, more and less straight at it; where one is held up, or shaken to and fro. */
function held(walk: WalkWorld, obstacles: readonly Obstacle[]): { tries: number; wrong: string[] } {
  let tries = 0;
  const wrong: string[] = [];
  for (const o of obstacles) {
    if (o.kind !== 'box' || Math.abs(Math.sin(2 * o.yaw)) < 0.05) continue;
    const [c, s] = [Math.cos(o.yaw), Math.sin(o.yaw)];
    const turned = (x: number, z: number): [number, number] => [x * c + z * s, z * c - x * s];
    for (const [nx, nz, half, out] of [[1, 0, o.halfZ, o.halfX], [-1, 0, o.halfZ, o.halfX], [0, 1, o.halfX, o.halfZ], [0, -1, o.halfX, o.halfZ]]) {
      if (half < 0.9) continue;
      const [ax, az] = turned(nx * (out + RADIUS + 0.03), nz * (out + RADIUS + 0.03));
      // Something else stands there, or it lies beyond where one may walk.
      if (!walker(walk, o.x + ax, o.z + az).tryMove(o.x + ax, o.z + az)) continue;
      const [ix, iz] = turned(-nx, -nz);
      for (const side of [1, -1]) {
        const [tx, tz] = turned(nz * side, nx * side);
        for (const lean of [0.1, 0.4, 0.8, 1.1, Math.PI / 2]) {
          const w = walker(walk, o.x + ax, o.z + az);
          const [dx, dz] = [(tx * Math.cos(lean) + ix * Math.sin(lean)) * STEP, (tz * Math.cos(lean) + iz * Math.sin(lean)) * STEP];
          const where = `${o.x.toFixed(1)}, ${o.z.toFixed(1)}, turned ${o.yaw.toFixed(2)}, leaning ${lean.toFixed(1)}`;
          let [lastX, lastZ, back] = [0, 0, 0];
          tries++;
          for (let i = 0; i < 20; i++) {
            const { x, z } = w;
            w.move(dx, dz);
            const [mx, mz] = [w.x - x, w.z - z];
            if (Math.hypot(mx, mz) > 1e-4) {
              if (mx * lastX + mz * lastZ < 0) back++;
              if (mx * dx + mz * dz < 0) wrong.push(`${where}: back`);
              [lastX, lastZ] = [mx, mz];
              continue;
            }
            // Stopped. So it may be where the wall is walked straight at, or where something else leaves no room beside it.
            const [gx, gz] = [tx * STEP - ix * 0.003, tz * STEP - iz * 0.003];
            const open = !walk.blocked(x + gx * 0.3, z + gz * 0.3, RADIUS) && w.tryMove(x + gx, z + gz);
            if (lean < 1.2 && open) wrong.push(`${where}: held up`);
            break;
          }
          if (back > 2) wrong.push(`${where}: to and fro`);
        }
      }
    }
  }
  return { tries, wrong };
}

it('holds nobody up at the houses and the rocks', () => {
  const o = { quality: QUALITY_PRESETS.low, uniforms: createSharedUniforms() };
  const rocks = new Rocks(o);
  const all = [...new Settlement(o).obstacles, ...new Vegetation(o).obstacles, ...rocks.obstacles];
  const { tries, wrong } = held(createWalkWorld(rocks, new Solids(terrainHeight, all, rocks)), all);
  expect(tries).toBeGreaterThan(500);
  expect(wrong).toEqual([]);
});

/** The list of solid things against what is really drawn: wherever one may walk, or the story's camera be, nothing is touched. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CAMP, GATHERING, JALUT_CAMP, olivePlacements, riverTreePlacements, rockPlacements, shrubPlacements, treePlacements } from '../src/world/layout';
import { buildStage } from './stage';
import { Shapes } from './shapes';

const { ground, collision, plants, settlement, camps, cast, quality } = buildStage('medium');
cast.apply({ timeOfDay: 'morning', townspeople: 'hidden', talutArmy: 'hidden', talut: 'hidden', jalutArmy: 'hidden', jalut: 'hidden', prophet: 'hidden', dawud: 'hidden', ark: 'atRest' });
cast.update({ dt: 0, time: 0, realDt: 0, camera: null as never, reducedMotion: false });
const HALF = 26;
const first = (list: Array<{ x: number; z: number }>, near: [number, number]): [number, number] => {
  const p = [...list].sort((a, b) => Math.hypot(a.x - near[0], a.z - near[1]) - Math.hypot(b.x - near[0], b.z - near[1]))[0];
  return [p.x, p.z];
};
const vs = quality.vegetationScale;
const PLACES: ReadonlyArray<readonly [string, number, number]> = [
  ['the gathering place', GATHERING.x, GATHERING.z],
  ['the lanes', -800, -10],
  ['the camp', CAMP.x, CAMP.z - 12],
  ['Jalut’s camp', JALUT_CAMP.x - 30, JALUT_CAMP.z + 10],
  ['the olives', ...first(olivePlacements(vs), [-600, 60])],
  ['the river trees', ...first(riverTreePlacements(vs), [-130, 90])],
  ['the hills', ...first(treePlacements(vs), [600, 260])],
  ['the rocks', ...first(rockPlacements(vs), [300, -300])],
  ['the shrubs', ...first(shrubPlacements(vs), [-300, 200])],
];

describe('one touches nothing', () => {
  for (const [name, x, z] of PLACES) {
    it(`at ${name}`, () => {
      const g = ground(x, z);
      const box = new Box3(new Vector3(x - HALF, g - 12, z - HALF), new Vector3(x + HALF, g + 20, z + HALF));
      // Reeds are grass, and light is no thing; the figures of the crowds are bent by their shader and are looked at in solid.test.ts.
      const skip = (_m: unknown, path: string): boolean => /Reeds|figures|Light/.test(path);
      const shapes = [plants.object, settlement.object, camps.object, cast.ark.object].map((o) => new Shapes(o, { box, skip }));
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = createRng(5);
      const touched: string[] = [];
      let free = 0;
      for (let i = 0; i < 5000; i++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 3), z + (rng() - 0.5) * 2 * (HALF - 3)];
        const h = ground(px, pz);
        const at = `${px.toFixed(1)},${pz.toFixed(1)}`;
        if (collision.isWalkable(px, pz)) {
          free++;
          for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, h + y, pz, 0.18)) touched.push(`on foot ${at} at ${y}: ${n}`);
        }
        const y = h + 0.8 + rng() * 9;
        if (!collision.blockedAt(px, y, pz, 0.5)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${at} at ${(y - h).toFixed(1)}: ${n}`);
      }
      expect(shapes.reduce((n, s) => n + s.count, 0), 'something stands there').toBeGreaterThan(12);
      expect(free, 'and there is room between').toBeGreaterThan(1500);
      expect(touched.slice(0, 12)).toEqual([]);
    }, 120000);
  }
});

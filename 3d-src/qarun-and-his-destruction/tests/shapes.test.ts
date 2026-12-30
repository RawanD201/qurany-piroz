/** The list of solid things against what is really drawn: wherever one may walk, or the story's camera be, nothing is touched. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { ESTATE, LOCATIONS, buildings, oldRuins, palmPlacements, rockPlacements, shrubPlacements } from '../src/world/layout';
import { buildStage } from './stage';
import { Shapes } from './shapes';

const { ground, collision, plants, settlement, procession, destruction, quality, move } = buildStage('medium');
const HALF = 22;
const first = (list: ReadonlyArray<{ x: number; z: number }>, near: [number, number]): [number, number] => {
  const p = [...list].sort((a, b) => Math.hypot(a.x - near[0], a.z - near[1]) - Math.hypot(b.x - near[0], b.z - near[1]))[0];
  return [p.x, p.z];
};
const vs = quality.vegetationScale;
/** Name, place, and whether the dwelling is gone. */
const PLACES: ReadonlyArray<readonly [string, number, number, boolean]> = [
  ['the square', LOCATIONS.well.x, LOCATIONS.well.z, false],
  ['the main street', -70, 3, false],
  ['a courtyard', ...first(buildings().filter((b) => b.kind === 'compound'), [-60, 80]), false],
  ['the town gate', LOCATIONS.westGate.x + 6, LOCATIONS.westGate.z, false],
  ['the gate of the dwelling', LOCATIONS.estateGate.x, 0, false],
  ['the forecourt', ESTATE.x - 24, 18, false],
  ['the hall', ESTATE.x - 6, 0, false],
  ['the storerooms', ESTATE.x + 14, -26, false],
  ['the garden', ESTATE.x + 32, 14, false],
  ['the fountain', ESTATE.x + 32, -12, false],
  ['the palms', ...first(palmPlacements(vs), [-300, 120]), false],
  ['the shrubs', ...first(shrubPlacements(vs), [-250, 120]), false],
  ['the rocks', ...first(rockPlacements(vs), [380, -330]), false],
  ['the old ruins', ...first(oldRuins(), [470, -400]), false],
  ['the west rim', ESTATE.x - ESTATE.hw - 8, 0, true],
  ['the north rim', ESTATE.x, -ESTATE.hd - 8, true],
];

describe('one touches nothing', () => {
  for (const [name, x, z, gone] of PLACES) {
    it(`at ${name}`, () => {
      if (gone) destruction.setAftermath();
      else destruction.setIntact();
      procession.setState(name === 'the gate of the dwelling' ? 'gate' : 'hidden');
      move(0);
      const g = ground(x, z);
      const box = new Box3(new Vector3(x - HALF, g - 12, z - HALF), new Vector3(x + HALF, g + 20, z + HALF));
      // Flames are light; the figures are bent by their shader and are looked at in solid.test.ts; standards, parasols and trays are carried above the heads.
      const skip = (_m: unknown, path: string): boolean => /Flames|Banners|Parasols|Trays/.test(path) || path === 'Procession';
      const shapes = [settlement.object, plants.object, procession.object].map((o) => new Shapes(o, { box, skip }));
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = createRng(5);
      const touched: string[] = [];
      let free = 0;
      for (let i = 0; i < 5000; i++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 3), z + (rng() - 0.5) * 2 * (HALF - 3)];
        const floor = collision.groundHeight(px, pz);
        const at = `${px.toFixed(1)},${pz.toFixed(1)}`;
        if (collision.isWalkable(px, pz)) {
          free++;
          for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, floor + y, pz, 0.18)) touched.push(`on foot ${at} at ${y}: ${n}`);
        }
        const y = floor + 0.8 + rng() * 12;
        if (!collision.blockedAt(px, y, pz, 0.5)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${at} at ${(y - floor).toFixed(1)}: ${n}`);
      }
      expect(shapes.reduce((n, s) => n + s.count, 0), 'something stands there').toBeGreaterThan(12);
      expect(free, 'and there is room between').toBeGreaterThan(600);
      expect(touched.slice(0, 12), `${touched.length}`).toEqual([]);
    }, 120000);
  }
});

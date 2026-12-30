/** The list of solid things against what is really drawn: wherever one may walk, or the story's camera be, nothing is touched. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { LOCATIONS, STALLS, buildings, enclosure, palmPlacements, rockPlacements, shrubPlacements, treePlacements } from '../src/world/layout';
import { ejecta } from '../src/world/plate';
import { ruinBlocks, ruinFragments } from '../src/world/ruins';
import { buildScene } from './stage';
import { Shapes } from './shapes';

const { collision, plants, settlement, plate, destruction, quality, still } = buildScene('medium');
const HALF = 22;
const first = (list: ReadonlyArray<{ x: number; z: number }>, near: [number, number]): [number, number] => {
  const p = [...list].sort((a, b) => Math.hypot(a.x - near[0], a.z - near[1]) - Math.hypot(b.x - near[0], b.z - near[1]))[0];
  return [p.x, p.z];
};
const vs = quality.vegetationScale;
/** Name, place, and whether the township has been overturned. */
const PLACES: ReadonlyArray<readonly [string, number, number, boolean]> = [
  ['the gathering place', LOCATIONS.well.x, LOCATIONS.well.z + 4, false],
  ['the stalls', STALLS[3].x, STALLS[3].z, false],
  ['the main street', -92, 0, false],
  ['a lane', -108, 60, false],
  ['a courtyard', ...first(buildings().filter((b) => b.kind === 'compound'), [64, -36]), false],
  ['the house of Lot', LOCATIONS.lotsDoor.x, LOCATIONS.lotsDoor.z, false],
  ['the west gate', LOCATIONS.westGate.x + 4, LOCATIONS.westGate.z, false],
  ['the east gate', LOCATIONS.eastGate.x, LOCATIONS.eastGate.z, false],
  ['the south gate', LOCATIONS.southGate.x, LOCATIONS.southGate.z, false],
  ['the northern way to the wadi', LOCATIONS.northPostern.x, LOCATIONS.northPostern.z - 8, false],
  ['a corner of the wall', ...first(enclosure().towers.filter((t) => !t.gate), [100, 60]), false],
  ['the palms', ...first(palmPlacements(vs), [-312, 132]), false],
  ['the olive trees', ...first(treePlacements(vs), [-262, 20]), false],
  ['the shrubs', ...first(shrubPlacements(vs), [214, -236]), false],
  ['the boulders', ...first(rockPlacements(vs), [600, -300]), false],
  ['broken walls', ...first(ruinFragments(), [-60, 60]), true],
  ['a block of the land', ...first(ruinBlocks(), [60, 40]), true],
  ['the ruins', 36, 44, true],
  ['what was thrown out', ejecta()[0].end.x, ejecta()[0].end.z, true],
];

describe('one touches nothing', () => {
  for (const [name, x, z, over] of PLACES) {
    it(`at ${name}`, () => {
      if (over) destruction.setAftermath();
      else destruction.setIntact();
      still(x, z);
      const g = collision.groundHeight(x, z);
      const box = new Box3(new Vector3(x - HALF, g - 14, z - HALF), new Vector3(x + HALF, g + 22, z + HALF));
      // Grass and reeds are walked through; bricks no larger than a fist lie everywhere among the ruins.
      const skip = (_m: unknown, path: string): boolean => /flora-tuft|flora-reed|Grass|Rubble/.test(path);
      const shapes = [settlement.object, settlement.standing, plate.thrown, plants.object, plants.within].map((o) => new Shapes(o, { box, skip }));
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

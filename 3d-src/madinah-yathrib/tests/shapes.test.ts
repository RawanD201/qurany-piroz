/** The list of solid things against what is really drawn: wherever one may walk or fly, nothing is touched. */
import { Box3, type Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { era } from '../src/core/era';
import { mulberry32 } from '../src/core/math';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { Vegetation } from '../src/world/Vegetation';
import { Yathrib } from '../src/world/Yathrib';
import { laneEdge } from '../src/world/cover';
import { BAQI, NEW_MARKET, SAQIFA, TRENCH } from '../src/world/map/geography';
import { Solids } from '../src/world/solids';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';
import { Shapes } from './shapes';

const quality = QUALITY_PRESETS.medium;
const uniforms = createSharedUniforms();
const town = new Yathrib({ quality, uniforms });
const plants = new Vegetation({ quality, uniforms, plan: town.plan, wells: town.things.wells, taken: town.obstacles });
const solids = new Solids(floorHeight, [...town.obstacles, ...plants.obstacles]);
town.town.room = (x, z, r) => laneEdge(x, z) > 0.1 && !solids.hit(x, z, r);
town.town.onBuilt = (list) => solids.add(list);
const walk = createWalkWorld(solids);
const HALF = 40;

describe('one touches nothing', () => {
  const ruin = town.plan.ruins[0];
  const spots: ReadonlyArray<readonly [string, number, number]> =
    era() === 'before'
      ? [['the drying floor', 0, 0], ['Quba', 730, 2960], ['the gathering place', SAQIFA[0], SAQIFA[1] + 12]]
      : [['the ground of the mosque', 0, 0], ['the new market', NEW_MARKET.x, NEW_MARKET.z], ['the graves', BAQI.x - 40, BAQI.z], ['the trench', ...TRENCH[0][4]], ['the ruins', ruin.x, ruin.z]];
  for (const [name, x, z] of spots) {
    it(`at ${name}`, () => {
      town.settle(x, z);
      const g = floorHeight(x, z);
      const box = new Box3(new Vector3(x - HALF, g - 6, z - HALF), new Vector3(x + HALF, g + 15, z + HALF));
      // What a foot or a face passes through: grass, and the flames of the lamps.
      const drawn = (o: Object3D): Shapes => new Shapes(o, { box, skip: (_m, path) => /tuft|reed|grass|lamp/i.test(path) });
      const shapes = [drawn(town.object), drawn(plants.object)];
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = mulberry32(5);
      const touched: string[] = [];
      for (let i = 0; i < 5000; i++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 3), z + (rng() - 0.5) * 2 * (HALF - 3)];
        const h = floorHeight(px, pz);
        const at = `${px.toFixed(1)},${pz.toFixed(1)}`;
        if (!walk.blocked(px, pz, 0.38)) for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, h + y, pz, 0.18)) touched.push(`on foot ${at} at ${y}: ${n}`);
        const y = h + 1.8 + rng() * 9;
        if ((walk.roof(px, pz) ?? -Infinity) < y && !walk.blockedAt(px, y, pz, 0.55)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${at} at ${(y - h).toFixed(1)}: ${n}`);
      }
      expect(touched).toEqual([]);
    });
  }
});

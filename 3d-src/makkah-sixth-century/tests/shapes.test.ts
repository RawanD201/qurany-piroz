/** The list of solid things against what is really drawn: wherever one may walk or fly, nothing is touched. */
import { Box3, type Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/core/math';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { Makkah } from '../src/world/Makkah';
import { Vegetation } from '../src/world/Vegetation';
import { MAKKAH_PLACES } from '../src/world/makkahPlaces';
import { Solids } from '../src/world/solids';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';
import { Shapes } from './shapes';

const quality = QUALITY_PRESETS.medium;
const uniforms = createSharedUniforms();
const town = new Makkah({ quality, uniforms });
const plants = new Vegetation({ quality, uniforms, taken: town.obstacles });
const solids = new Solids(floorHeight, [...town.obstacles, ...plants.obstacles]);
const walk = createWalkWorld(solids);
const HALF = 40;
const at = (id: string): [number, number] => {
  const p = MAKKAH_PLACES.find((o) => o.id === id)!;
  return [p.x, p.z];
};

describe('one touches nothing', () => {
  for (const [name, x, z] of [['the sanctuary', 6, 0], ['al-Hazwara', ...at('hazwara')], ['the night market', ...at('suq-layl')], ['the graves', ...at('hajun')]] as const) {
    it(`at ${name}`, () => {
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
        const here = `${px.toFixed(1)},${pz.toFixed(1)}`;
        if (!walk.blocked(px, pz, 0.38)) for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, h + y, pz, 0.18)) touched.push(`on foot ${here} at ${y}: ${n}`);
        const y = h + 1.8 + rng() * 9;
        if ((walk.roof(px, pz) ?? -Infinity) < y && !walk.blockedAt(px, y, pz, 0.55)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${here} at ${(y - h).toFixed(1)}: ${n}`);
      }
      expect(touched).toEqual([]);
    });
  }
});

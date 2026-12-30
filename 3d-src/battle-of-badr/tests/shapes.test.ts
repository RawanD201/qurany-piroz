/** The list of solid things against what is really drawn: wherever one may walk, or a camera may be, nothing is touched. */
import { Box3, type Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/core/math';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { Camps } from '../src/world/Camps';
import { FAR_CAMP, NEAR_CAMP, SHELTER, WELLS } from '../src/world/layout';
import { terrainHeight } from '../src/world/terrainHeight';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';
import { Shapes } from './shapes';

const quality = QUALITY_PRESETS.medium;
const uniforms = createSharedUniforms();
const camps = new Camps({ quality, uniforms });
const plants = new Vegetation({ quality, uniforms });
const walk = createWalkWorld([...camps.obstacles, ...plants.obstacles]);
const HALF = 34;

describe('one touches nothing', () => {
  const spots: ReadonlyArray<readonly [string, number, number]> = [
    ['the main well and the basin', WELLS[0].x + 6, WELLS[0].z],
    ['the second well', WELLS[1].x, WELLS[1].z],
    ['the third well', WELLS[2].x, WELLS[2].z],
    ['the shelter', ...SHELTER.center],
    ['the believers\' camp', ...NEAR_CAMP.center],
    ['the Meccan camp', ...FAR_CAMP.center],
    ['the Meccan camp, to the east', FAR_CAMP.center[0] + 90, FAR_CAMP.center[1]],
    ['the foot of the hills', -470, -300],
    ['the valley', -240, -60],
  ];
  for (const [name, x, z] of spots) {
    it(`at ${name}`, () => {
      const g = terrainHeight(x, z);
      const box = new Box3(new Vector3(x - HALF, g - 14, z - HALF), new Vector3(x + HALF, g + 26, z + HALF));
      const drawn = (o: Object3D): Shapes => new Shapes(o, { box });
      const shapes = [drawn(camps.object), drawn(plants.object)];
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = mulberry32(5);
      const touched: string[] = [];
      for (let i = 0; i < 4000; i++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 3), z + (rng() - 0.5) * 2 * (HALF - 3)];
        const h = terrainHeight(px, pz);
        const at = `${px.toFixed(1)}, ${pz.toFixed(1)}`;
        if (!walk.blocked(px, pz, 0.35)) for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, h + y, pz, 0.18)) touched.push(`on foot ${at} at ${y}: ${n}`);
        const y = h + 1.3 + rng() * 9;
        if (!walk.blockedAt(px, y, pz, 0.45)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${at} at ${(y - h).toFixed(1)}: ${n}`);
      }
      expect(touched.slice(0, 20)).toEqual([]);
    });
  }
});

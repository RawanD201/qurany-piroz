/** The list of solid things against what is really drawn: wherever one may walk, or a camera may be, nothing is touched. */
import { Box3, type Material, type Mesh, type Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createEnv } from '../src/core/env';
import { mulberry32 } from '../src/core/math';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Camps } from '../src/world/Camps';
import { BELIEVERS_CAMP, DHUBAB, FORTS, GARDENS, GHATAFAN_CAMP, HOUSES, MOSQUE, QURAYSH_CAMP, RAMPS, SAL, SETTLEMENT, STRONGHOLDS, TRENCH_ROCK } from '../src/world/layout';
import { Settlement } from '../src/world/Settlement';
import { groundHeight } from '../src/world/terrainHeight';
import { Trench } from '../src/world/Trench';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld, tooSteep } from '../src/world/walkWorld';
import { Shapes } from './shapes';

const quality = QUALITY_PRESETS.medium;
const uniforms = createSharedUniforms();
const settlement = new Settlement({ quality, uniforms });
const camps = new Camps({ quality, uniforms });
const plants = new Vegetation({ quality, uniforms });
const trench = new Trench({ quality, uniforms });
/** The trench is dug, every tent stands. */
const env = { ...createEnv(), dig: 1, camp: 1, guards: 1, camps: 1, approach: 1, fires: 1, life: 1 };
const walk = createWalkWorld([...settlement.obstacles, ...plants.obstacles, ...camps.obstacles, ...trench.obstacles], [], () => env);
const HALF = 26;
/** One walks through grass; fire and its shine are light. */
const soft = (m: Mesh): boolean => m.name === 'grass' || [m.material].flat().some((a: Material) => a.transparent && !a.depthWrite);

describe('one touches nothing', () => {
  const yard = HOUSES.find((h) => h.near && h.yard > 4)!;
  const garden = ([x, z]: readonly [number, number]): [number, number] => {
    const g = GARDENS.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
    return [g.x, g.z];
  };
  const spots: ReadonlyArray<readonly [string, number, number]> = [
    ['the mosque', ...MOSQUE.center],
    ['a house with a yard', yard.x, yard.z],
    ['a fortified house', FORTS[0].x, FORTS[0].z],
    ['the gate of the strongholds', STRONGHOLDS.center[0] - STRONGHOLDS.halfX, STRONGHOLDS.center[1] + 12],
    ['the towers of the strongholds', ...STRONGHOLDS.center],
    ['the believers\' camp', ...BELIEVERS_CAMP.center],
    ['the hard rock in the trench', ...TRENCH_ROCK],
    ['a ramp of the trench', RAMPS[1].x, TRENCH_ROCK[1]],
    ['the camp of the Quraysh', ...QURAYSH_CAMP.center],
    ['the camp of Ghatafan', ...GHATAFAN_CAMP.center],
    ['Mount Sal\'', SAL.center[0] + 70, SAL.center[1]],
    ['the lava field', 1420, -240],
    ['a garden near the mosque', ...garden(SETTLEMENT.center)],
    ['Dhubab', ...DHUBAB.center],
  ];
  for (const [name, x, z] of spots) {
    it(`at ${name}`, () => {
      const ctx = { dt: 0, time: 0, env, camera: { position: new Vector3(x, 5, z) }, quality, reducedMotion: false } as unknown as FrameContext;
      for (const m of [settlement, camps, plants, trench]) m.update(ctx);
      const g = groundHeight(x, z, 1);
      const box = new Box3(new Vector3(x - HALF, g - 16, z - HALF), new Vector3(x + HALF, g + 24, z + HALF));
      const drawn = (o: Object3D): Shapes => new Shapes(o, { box, skip: soft });
      const shapes = [settlement, camps, plants].map((m) => drawn(m.object));
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = mulberry32(5);
      const touched: string[] = [];
      for (let i = 0; i < 3000; i++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 3), z + (rng() - 0.5) * 2 * (HALF - 3)];
        const h = groundHeight(px, pz, 1);
        const at = `${px.toFixed(1)}, ${pz.toFixed(1)}`;
        if (!walk.blocked(px, pz, 0.35) && !tooSteep(walk, px, pz)) for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, h + y, pz, 0.18)) touched.push(`on foot ${at} at ${y}: ${n}`);
        const y = h + 1.3 + rng() * 9;
        if (!walk.blockedAt(px, y, pz, 0.45)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${at} at ${(y - h).toFixed(1)}: ${n}`);
      }
      expect(touched.slice(0, 12)).toEqual([]);
    });
  }
});

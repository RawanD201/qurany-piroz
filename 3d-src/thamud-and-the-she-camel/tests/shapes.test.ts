/** The list of solid things against what is really drawn: wherever one may walk, or a camera may be, nothing is touched. */
import { Box3, type Material, type Mesh, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createEnv } from '../src/core/env';
import { mulberry32 } from '../src/core/math';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { FOLD, HOUSES, LEDGE, PASTURE, WELL } from '../src/world/layout';
import { Rocks } from '../src/world/Rocks';
import { Settlement } from '../src/world/Settlement';
import { MASSIF_SHAPES, terrainHeight } from '../src/world/terrainHeight';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';
import { Shapes } from './shapes';

const quality = QUALITY_PRESETS.medium;
const uniforms = createSharedUniforms();
const settlement = new Settlement({ quality, uniforms });
const plants = new Vegetation({ quality, uniforms });
const rocks = new Rocks({ quality, uniforms });
const walk = createWalkWorld(rocks, [...settlement.obstacles, ...plants.obstacles, ...rocks.obstacles]);
/** One walks through grass and reeds; the shine in the doorways after the event is light. */
const soft = (m: Mesh): boolean => m.name === 'grass' || m.name === 'recess-glow' || [m.material].flat().some((a: Material) => a.transparent && !a.depthWrite);

interface Spot {
  name: string;
  x: number;
  z: number;
  half: number;
  /** After the event. */
  ruin?: true;
  /** How high above the ground the camera is tried (m). */
  up?: number;
}

const house = (style: number): { x: number; z: number } => HOUSES.find((h) => h.style === style)!;
const facade = (id: string, i: number): { x: number; z: number } => {
  const f = MASSIF_SHAPES.find((s) => s.def.id === id)!.facades[i];
  return { x: f.footX + f.nx * 5, z: f.footZ + f.nz * 5 };
};

const spots: Spot[] = [
  { name: 'the well and the troughs', x: WELL.center[0], z: WELL.center[1], half: 16 },
  { name: 'the ledge in the square', x: LEDGE.center[0], z: LEDGE.center[1] + 6, half: 22 },
  { name: 'the fold', x: FOLD.center[0], z: FOLD.center[1], half: 14 },
  ...[0, 1, 2].flatMap((style): Spot[] => [
    { name: `a house (${style})`, ...house(style), half: 14 },
    { name: `a fallen house (${style})`, ...house(style), half: 14, ruin: true },
  ]),
  { name: 'the great dwelling in the rock', ...facade('north', 3), half: 14, up: 24 },
  { name: 'the great dwelling after the event', ...facade('north', 3), half: 14, up: 24, ruin: true },
  { name: 'the dwellings beside it', ...facade('north', 5), half: 14, up: 24 },
  { name: 'the dwelling in the east', ...facade('east', 2), half: 14, up: 24 },
  { name: 'the dwelling in the west', ...facade('west', 1), half: 14, up: 24 },
  { name: 'the gardens', x: 92, z: 112, half: 24 },
  { name: 'the pasture', x: PASTURE.center[0], z: PASTURE.center[1], half: 30 },
];

describe('one touches nothing', () => {
  for (const { name, x, z, half, ruin, up = 11 } of spots) {
    it(`at ${name}`, () => {
      const env = { ...createEnv(), life: 1, ruin: ruin ? 1 : 0 };
      const ctx = { dt: 0, time: 0, env, camera: { position: new Vector3(x, 5, z) }, quality, reducedMotion: false } as unknown as FrameContext;
      for (const m of [settlement, plants, rocks]) m.update(ctx);
      const g = terrainHeight(x, z);
      const box = new Box3(new Vector3(x - half, g - 4, z - half), new Vector3(x + half, g + up + 3, z + half));
      const shapes = [settlement, plants, rocks].map((m) => new Shapes(m.object, { box, skip: soft }));
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = mulberry32(5);
      const touched: string[] = [];
      let free = 0;
      for (let i = 0; i < 3000; i++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * (half - 2), z + (rng() - 0.5) * 2 * (half - 2)];
        const h = walk.groundHeight(px, pz);
        const at = `${px.toFixed(1)}, ${pz.toFixed(1)}`;
        if (!walk.blocked(px, pz, 0.35)) {
          free++;
          for (const y of [0.55, 1.1, 1.7]) for (const n of near(px, h + y, pz, 0.18)) touched.push(`on foot ${at} at ${y}: ${n}`);
        }
        const y = h + 1.3 + rng() * (up - 1.5);
        if (!walk.blockedAt(px, y, pz, 0.45)) for (const n of near(px, y, pz, 0.24)) touched.push(`in the air ${at} at ${(y - h).toFixed(1)}: ${n}`);
      }
      expect(free).toBeGreaterThan(600);
      expect(touched.slice(0, 12)).toEqual([]);
    });
  }
});

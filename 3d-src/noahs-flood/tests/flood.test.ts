/**
 * At the height of the flood nothing stands out of the water but the ark, and,
 * until the wave takes it, the son's hill.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { EnvTimeline, createEnv } from '../src/core/env';
import type { EnvState } from '../src/core/types';
import { SON_HILL, WORLD } from '../src/world/layout';
import { HIGHEST_GROUND, landSink, seenHeight, sinkShare, terrainHeight } from '../src/world/terrainHeight';

const at = (id: string, u: number): EnvState => {
  const ch = CHAPTERS.find((c) => c.id === id)!;
  return new EnvTimeline(ch.env).evaluate(u, createEnv());
};

describe('The height of the flood', () => {
  const land: Array<{ x: number; z: number; h: number; share: number }> = [];
  beforeAll(() => {
    for (let r = 0; r <= WORLD.farRadius; r += r < 1000 ? 12 : 30) {
      const n = Math.max(1, Math.round((2 * Math.PI * r) / (r < 1000 ? 14 : 45)));
      for (let i = 0; i < n; i++) {
        const x = Math.cos((i / n) * 2 * Math.PI) * r;
        const z = Math.sin((i / n) * 2 * Math.PI) * r;
        land.push({ x, z, h: terrainHeight(x, z), share: sinkShare(x, z) });
      }
    }
  });

  it('knows the highest ground', () => {
    const top = land.reduce((m, p) => Math.max(m, p.h), 0);
    expect(top).toBeLessThan(HIGHEST_GROUND - 5);
    expect(top).toBeGreaterThan(HIGHEST_GROUND - 70);
  });

  it('shows no mountain from the roof of the ark until the earth swallows its water', () => {
    const moments: Array<[string, number]> = [['rising', 0.62], ['rising', 0.8], ['rising', 1], ['son', 0], ['son', 0.4], ['son', 0.7], ['son', 1], ['end', 0], ['end', 0.2], ['end', 0.48]];
    for (const [id, u] of moments) {
      const env = at(id, u);
      const sink = landSink(env);
      const dry = land.filter((p) => p.h - sink * p.share > env.waterLevel - 2 && Math.hypot(p.x - SON_HILL.center[0], p.z - SON_HILL.center[1]) > SON_HILL.radius);
      expect(dry.length, `${id} at ${u}: land at ${dry.slice(0, 3).map((p) => `${p.x.toFixed(0)},${p.z.toFixed(0)}`).join(' ')}`).toBe(0);
    }
  });

  it('keeps the son’s hill above the water until the wave has hidden him', () => {
    for (const u of [0, 0.2, 0.45, 0.53]) {
      const env = at('son', u);
      const [x, z] = SON_HILL.standPoint;
      expect(seenHeight(x, z, env)).toBe(terrainHeight(x, z));
      expect(seenHeight(x, z, env), `u=${u}`).toBeGreaterThan(env.waterLevel);
    }
  });

  it('leaves the land as it is before the water rises and once the ark has come to rest', () => {
    for (const id of ['message', 'rejection', 'construction', 'onset', 'boarding', 'judi']) for (const u of [0, 0.5, 1]) expect(landSink(at(id, u)), id).toBe(0);
    expect(landSink(at('end', 1))).toBe(0);
  });
});

/**
 * World integrity: spawn points are reachable and unobstructed.
 * Builds the real scenery modules (geometry only; no WebGL needed).
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import type { Obstacle } from '../src/core/types';
import { Settlement } from '../src/world/Settlement';
import { Vegetation } from '../src/world/Vegetation';
import { WORLD } from '../src/world/layout';
import { terrainHeight } from '../src/world/terrainHeight';

function inside(o: Obstacle, x: number, z: number, margin: number): boolean {
  if (o.kind === 'circle') return Math.hypot(x - o.x, z - o.z) < o.r + margin;
  const dx = x - o.x;
  const dz = z - o.z;
  const c = Math.cos(o.yaw);
  const s = Math.sin(o.yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < o.halfX + margin && Math.abs(lz) < o.halfZ + margin;
}

describe('Free-exploration spawn points', () => {
  for (const level of ['low', 'high'] as const) {
    it(`are clear of buildings, trees and rocks (${level} quality)`, () => {
      const q = QUALITY_PRESETS[level];
      const u = createSharedUniforms();
      const settlement = new Settlement({ quality: q, uniforms: u });
      const vegetation = new Vegetation({ quality: q, uniforms: u });
      const obstacles = [...settlement.obstacles, ...vegetation.obstacles];
      for (const ch of CHAPTERS) {
        if (ch.spawn.space !== 'world') continue;
        const { x, z } = ch.spawn;
        expect(Math.hypot(x, z), ch.id).toBeLessThan(WORLD.playRadius);
        for (const o of obstacles) {
          const gy = terrainHeight(x, z);
          if (gy + 1.6 < o.yMin || gy > o.yMax) continue;
          expect(inside(o, x, z, 3), `${ch.id} spawn overlaps an obstacle at (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`).toBe(false);
        }
      }
      settlement.dispose();
      vegetation.dispose();
    });
  }
});

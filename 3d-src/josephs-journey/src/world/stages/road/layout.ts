/**
 * The caravan's road to Egypt (reconstruction). The Quran says a caravan found
 * him and that "he of Egypt" bought him (12:19-21); the route, its length and
 * the place of the sale are not described. The road here is compressed: desert
 * and gravel plains ending at the green valley of a great river with a small
 * riverside market.
 *
 * Origin = the middle of the desert road.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';
import { bump, distToPolyline } from '../../kit/ground';

export const ROAD: ReadonlyArray<readonly [number, number]> = [
  [-290, 34], [-215, 12], [-140, -10], [-60, -6], [20, 12], [100, 8], [170, -6], [225, 2], [262, 14], [276, 17],
];

/** The river runs north-south east of the market. */
export const RIVER = { x: 330, halfWidth: 26 } as const;
/** Where the desert gives way to the cultivated valley. */
export const VALLEY_EDGE = 232;

/** Market stalls by the river (x, z, yaw). */
export const STALLS: ReadonlyArray<readonly [number, number, number]> = [
  [282, 8, 0.1], [290, 14, -0.3], [286, 28, 0.25], [296, 24, 1.4], [272, 30, -0.6],
];

export function roadGround(x: number, z: number): number {
  const dRoad = distToPolyline(x, z, ROAD);
  // Dunes and gravel ridges in the desert part.
  const desert = 1 - smoothstep(VALLEY_EDGE - 20, VALLEY_EDGE + 10, x);
  let h = 0;
  const dunes = worldNoise.ridged(x * 0.009 + 4, z * 0.014 - 2, 4);
  h += dunes * 16 * desert * smoothstep(12, 60, dRoad);
  h += worldNoise.fbm(x * 0.004, z * 0.004 + 9, 3) * 10 * desert * smoothstep(20, 90, dRoad);
  // Distant escarpments north and south.
  h += smoothstep(120, 260, Math.abs(z)) * 40 * (0.7 + 0.3 * worldNoise.fbm(x * 0.006, 1.3, 2));
  h += worldNoise.fbm(x * 0.06, z * 0.06, 2) * 0.2;
  // Valley floor: flat fields, then the river channel.
  const valley = smoothstep(VALLEY_EDGE - 10, VALLEY_EDGE + 25, x);
  h = h * (1 - valley) + valley * (0.4 + worldNoise.fbm(x * 0.02, z * 0.02, 2) * 0.15);
  const dr = Math.abs(x - RIVER.x);
  h -= (1 - smoothstep(RIVER.halfWidth - 4, RIVER.halfWidth + 10, dr)) * 3.2;
  // A low tell under the market.
  h += bump(x, z, 286, 20, 26, 0.8);
  return h;
}

const marks: Record<string, Mark> = {
  sale: { x: 281, z: 19.5, yaw: Math.PI / 2 },
  buyer: { x: 284.2, z: 19.8, yaw: -Math.PI / 2 },
  seller: { x: 280.6, z: 22.4, yaw: Math.PI * 0.75 },
  onlookers: { x: 283, z: 25.5, yaw: Math.PI },
  stallFront: { x: 289, z: 18, yaw: -Math.PI / 2 },
};

const obstacles: Obstacle[] = STALLS.map(([x, z]): Obstacle => ({ kind: 'circle', x, z, r: 2.2 }));
obstacles.push({ kind: 'box', x: RIVER.x, z: 0, halfX: RIVER.halfWidth - 2, halfZ: 400, yaw: 0 });

export const ROAD_LAYOUT: StageLayout = {
  id: 'road',
  marks,
  paths: { road: ROAD },
  cast: {
    joseph: { kind: 'joseph', scale: 0.82 },
    travellers: { kind: 'traveller', count: 5, spread: 1.8 },
    buyer: { kind: 'official' },
    seller: { kind: 'traveller' },
    onlookers: { kind: 'egyptian', count: 5, spread: 1.6 },
  },
  ground: roadGround,
  obstacles,
  bounds: { center: [276, 18], radius: 60 },
};

/**
 * The king's dream (12:43, repeated in 12:46): seven fat cows which seven lean
 * were eating, seven green ears of grain and seven others dry. Only these four
 * symbols are shown. The meadow, the still water, the mist and the colours are
 * an artistic setting for the dream; the Quran does not describe where the
 * cows stood. The "eating" is shown symbolically (the lean cows pass over the
 * fat, which fade away) without violence.
 *
 * Origin = the centre of the dream meadow.
 */
import type { DreamSymbolId, Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';

export interface SymbolGroup {
  id: DreamSymbolId;
  /** Seven positions (x, z, yaw). */
  items: ReadonlyArray<readonly [number, number, number]>;
  /** Centre for markers and camera framing. */
  center: readonly [number, number];
}

const seven = (x0: number, z0: number, dx: number, dz: number, yaw: number, wobble: number, seed: number): Array<[number, number, number]> =>
  Array.from({ length: 7 }, (_, i) => [
    x0 + dx * i + (worldNoise.noise(i * 1.7 + seed, 3.1) * wobble),
    z0 + dz * i + (worldNoise.noise(i * 2.3 + seed, 7.9) * wobble),
    yaw + worldNoise.noise(i * 0.9 + seed, 1.7) * 0.35,
  ]);

/** Exactly four symbol groups of seven — nothing else is a dream symbol. */
export const SYMBOLS: Readonly<Record<DreamSymbolId, SymbolGroup>> = {
  'fat-cows': { id: 'fat-cows', items: seven(-23, -7, 3.3, 1.9, 0.5, 0.7, 1), center: [-13, -1.3] },
  'lean-cows': { id: 'lean-cows', items: seven(-38, -16, 3.0, 1.7, 0.75, 0.6, 9), center: [-29, -11] },
  'green-ears': { id: 'green-ears', items: seven(7, -5.2, 1.05, 0.15, 0, 0.12, 4), center: [10.2, -4.7] },
  'dry-ears': { id: 'dry-ears', items: seven(7, 2.4, 1.05, -0.12, 0, 0.12, 6), center: [10.2, 2] },
};

export const SYMBOL_ORDER: readonly DreamSymbolId[] = ['fat-cows', 'lean-cows', 'green-ears', 'dry-ears'];

/** Where the lean cows end up: over the places of the fat cows (12:43 "which seven lean were eating"). */
export function leanTarget(i: number): readonly [number, number, number] {
  const f = SYMBOLS['fat-cows'].items[i];
  return [f[0] + 0.6, f[1] - 0.4, f[2]];
}

export const WATER_Z = -46;

export function dreamGround(x: number, z: number): number {
  let h = worldNoise.fbm(x * 0.012 + 2, z * 0.012 - 5, 3) * 1.2;
  h += smoothstep(20, 120, Math.hypot(x, z)) * worldNoise.fbm(x * 0.006, z * 0.006, 2) * 8;
  // The still water to the north.
  h -= (1 - smoothstep(4, 16, Math.abs(z - WATER_Z))) * 1.6;
  return h * smoothstep(2, 14, Math.hypot(x - 8, z + 1)) + 0;
}

const marks: Record<string, Mark> = {
  view: { x: 0, z: 14, yaw: Math.PI },
};

const obstacles: Obstacle[] = [
  { kind: 'box', x: 0, z: WATER_Z, halfX: 300, halfZ: 7, yaw: 0 },
  ...SYMBOLS['green-ears'].items.map(([x, z]): Obstacle => ({ kind: 'circle', x, z, r: 0.3 })),
  ...SYMBOLS['dry-ears'].items.map(([x, z]): Obstacle => ({ kind: 'circle', x, z, r: 0.3 })),
];

export const DREAM_LAYOUT: StageLayout = {
  id: 'dream',
  marks,
  paths: {},
  cast: {},
  ground: dreamGround,
  obstacles,
  bounds: { center: [-6, 0], radius: 44 },
};

/**
 * Fields and storehouses (reconstruction). Joseph asked to be set "over the
 * storehouses of the land" (12:55) and had advised: sow seven years, leave what
 * is reaped in the ear except a little to eat, then seven hard years will
 * consume what was stored (12:47-48). The granaries are modelled loosely on
 * the domed grain stores known from ancient Egyptian models and paintings —
 * an artistic choice, not a reconstruction of a known site.
 *
 * Origin = the centre of the granary yard. Fields lie to the south and west.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';
import { roomWalls } from '../../kit/ground';

export const YARD = { x0: -22, x1: 22, z0: -16, z1: 12, wallH: 3.6, gateW: 4 } as const;

/** Domed granaries (x, z, radius, height). */
export const GRANARIES: ReadonlyArray<readonly [number, number, number, number]> = [
  [-15, -10, 2.8, 6.2], [-8.5, -10, 2.8, 6.4], [-2, -10, 2.8, 6.2], [4.5, -10, 2.8, 6.4], [11, -10, 2.8, 6.2], [17, -9.6, 2.6, 5.8],
  [-15, -3.2, 2.5, 5.6], [15.5, -3, 2.5, 5.6],
];

/** Field plots (x0, x1, z0, z1). */
export const PLOTS: ReadonlyArray<readonly [number, number, number, number]> = [
  [-70, -32, 22, 56], [-28, -6, 22, 56], [6, 34, 22, 56], [38, 78, 22, 56],
  [-70, -32, 62, 100], [-28, -6, 62, 100], [6, 34, 62, 100], [38, 78, 62, 100],
  [-120, -76, 10, 60], [84, 130, 14, 64],
];

export const CANAL_Z = 59;

export const QUEUE: ReadonlyArray<readonly [number, number]> = [
  [1.5, 118], [1.5, 80], [0.5, 40], [0, 20], [0, 12.6],
];

/** The overseer's shaded platform: its middle, its size, and how high it is above the yard. */
export const PLATFORM = { x: -5.5, z: 7.5, w: 6, d: 3.4, h: 0.4 } as const;

/** What one stands on: the land, and the platform on it. */
export function storeGround(x: number, z: number): number {
  const P = PLATFORM;
  return storeLand(x, z) + (Math.abs(x - P.x) < P.w / 2 && Math.abs(z - P.z) < P.d / 2 ? P.h : 0);
}

export function storeLand(x: number, z: number): number {
  const inYard = x > YARD.x0 - 2 && x < YARD.x1 + 2 && z > YARD.z0 - 2 && z < YARD.z1 + 2;
  if (inYard) return 0.3;
  let h = 0.3 + worldNoise.fbm(x * 0.01, z * 0.01, 3) * 0.5;
  // Canal.
  h -= (1 - smoothstep(1.5, 3.5, Math.abs(z - CANAL_Z))) * 1.4;
  // Desert edge to the north.
  h += smoothstep(30, 180, -z) * 22 * (0.6 + 0.4 * worldNoise.fbm(x * 0.01, 2, 2));
  return h;
}

const marks: Record<string, Mark> = {
  // On the shaded platform.
  overseer: { x: -3.4, z: 7.6, yaw: 0 },
  overseerWalk: { x: -24, z: 30, yaw: 0.4 },
  fieldEdge: { x: -16, z: 24, yaw: Math.PI },
  scribe: { x: -6.4, z: 8.6, yaw: 0.35 },
  measureSpot: { x: 2.6, z: 9.2, yaw: Math.PI },
  gateIn: { x: 0, z: 10.4, yaw: Math.PI },
  farmersA: { x: -18, z: 38, yaw: 0.3 },
  farmersB: { x: 20, z: 40, yaw: -0.6 },
  carriers: { x: 4, z: 18, yaw: Math.PI },
  carriersIn: { x: -5, z: -5.6, yaw: Math.PI },
  officials: { x: -9, z: 6, yaw: 0.4 },
};

const obstacles: Obstacle[] = [
  ...roomWalls(YARD.x0, YARD.x1, YARD.z0, YARD.z1, 0.8, [['s', 0, YARD.gateW]]),
  ...GRANARIES.map(([x, z, r]): Obstacle => ({ kind: 'circle', x, z, r: r + 0.1 })),
];

export const STORE_LAYOUT: StageLayout = {
  id: 'storehouses',
  marks,
  paths: { queue: QUEUE },
  cast: {
    joseph: { kind: 'joseph' },
    farmersA: { kind: 'farmer', count: 5, spread: 2.6 },
    farmersB: { kind: 'farmer', count: 4, spread: 2.8 },
    carriers: { kind: 'farmer', count: 4, spread: 1.7 },
    officials: { kind: 'official', count: 2, spread: 1.4 },
    scribe: { kind: 'official' },
    seekers: { kind: 'seeker', count: 12, spread: 1.25 },
  },
  ground: storeGround,
  water: [{ kind: 'box', x: 0, z: CANAL_Z, halfX: 400, halfZ: 1.6, yaw: 0 }],
  obstacles,
  bounds: { center: [0, 14], radius: 60 },
  solids: obstacles.filter((o) => o.kind === 'circle'),
};

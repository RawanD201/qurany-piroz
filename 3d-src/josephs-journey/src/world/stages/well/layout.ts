/**
 * The well in the wilderness (reconstruction). The Quran speaks of "the depth
 * of the pit" (ghayābat al-jubb, 12:10, 12:15), a pail let down by a caravan's
 * water-drawer (12:19) — so a well travellers drew water from. Its location is
 * not given in the Quran and none is claimed here.
 *
 * Origin = the centre of the well shaft.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';
import { bump, distToPolyline } from '../../kit/ground';

export const WELL = { innerR: 0.78, outerR: 1.4, rim: 0.72, depth: 8.2, water: -7.8 } as const;

export const APPROACH: ReadonlyArray<readonly [number, number]> = [
  [-78, -62], [-52, -40], [-30, -22], [-14, -9], [-3, -3.4],
];

/** The caravan track, passing south of the well from west to east. */
export const TRACK: ReadonlyArray<readonly [number, number]> = [
  [-150, 34], [-90, 26], [-40, 20], [-8, 16.5], [20, 15], [60, 18], [120, 26], [170, 34],
];

/** Large boulders (x, z, radius, height). */
export const BOULDERS: ReadonlyArray<readonly [number, number, number, number]> = [
  [-17, 3, 2.2, 1.8], [7.5, -9, 2.8, 2.4], [-14, -14, 3.4, 2.6], [16, -2, 1.8, 1.3], [-6, -18, 1.6, 1.1],
  [22, -16, 3.8, 3.2], [-24, 2, 2.6, 2.0], [10, 6.5, 1.2, 0.9], [-30, -30, 4.4, 3.6], [34, -6, 3.0, 2.2],
  [-38, 14, 3.2, 2.4], [28, 36, 3.6, 2.6], [-20, 34, 2.4, 1.6], [44, 4, 2.4, 1.8],
];

export const ACACIA = { x: 10.5, z: -3.5 } as const;

export function wellGround(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const far = smoothstep(14, 70, r);
  let h = worldNoise.fbm(x * 0.012 - 7, z * 0.012 + 2, 4) * 6 * far;
  h += worldNoise.ridged(x * 0.02 + 9, z * 0.02, 3) * 4 * far;
  h += worldNoise.fbm(x * 0.09, z * 0.09, 2) * 0.18;
  // Rocky ridges to the north, open ground to the south where the track runs.
  h += smoothstep(20, 120, -z) * 18 * (0.6 + 0.4 * worldNoise.fbm(x * 0.015, 3, 2));
  for (const [bx, bz, br, bh] of BOULDERS) h += bump(x, z, bx, bz, br * 1.6, bh * 0.25);
  // Paths are trodden smooth.
  const dt = distToPolyline(x, z, TRACK);
  const da = distToPolyline(x, z, APPROACH);
  const flat = 1 - smoothstep(0, 6, Math.min(dt, da));
  h *= 1 - flat * 0.6;
  // A low mound around the well head.
  h += bump(x, z, 0, 0, 7, 0.35);
  return h;
}

const marks: Record<string, Mark> = {
  well: { x: 0, z: 0, yaw: 0 },
  north: { x: 0, z: -4.2, yaw: 0 },
  rimWest: { x: -1.75, z: -0.4, yaw: Math.PI / 2 },
  rimTop: { x: 0, z: 0, y: 0.5, yaw: Math.PI * 0.25, seat: true },
  bottom: { x: 0, z: 0, y: -7.6, yaw: Math.PI * 0.25, seat: true },
  drawer: { x: 1.55, z: 1.35, yaw: Math.atan2(-1.55, -1.35) },
  out: { x: 2.4, z: 3.0, yaw: Math.PI * 0.85 },
  stop: { x: 9, z: 14.5, yaw: -Math.PI / 2 },
  travellers: { x: 5.2, z: 6.8, yaw: Math.PI * 0.85 },
  awayEast: { x: 70, z: 20, yaw: Math.PI / 2 },
};

const obstacles: Obstacle[] = [
  { kind: 'circle', x: 0, z: 0, r: WELL.outerR },
  { kind: 'circle', x: ACACIA.x, z: ACACIA.z, r: 0.4 },
  ...BOULDERS.map(([x, z, r]): Obstacle => ({ kind: 'circle', x, z, r: r * 0.85 })),
];

export const WELL_LAYOUT: StageLayout = {
  id: 'well',
  marks,
  paths: { approach: APPROACH, track: TRACK },
  cast: {
    joseph: { kind: 'joseph', scale: 0.8 },
    brothers: { kind: 'brother', count: 10, spread: 1.5 },
    travellers: { kind: 'traveller', count: 4, spread: 1.7 },
    drawer: { kind: 'traveller' },
  },
  ground: wellGround,
  obstacles,
  bounds: { center: [0, 4], radius: 60 },
  solids: BOULDERS.map(([x, z, r]): Obstacle => ({ kind: 'circle', x, z, r: r * 0.8 })),
};

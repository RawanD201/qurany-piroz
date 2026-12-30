/**
 * The reunion (12:99-101). "And when they came in before Joseph, he took his
 * parents unto him ... And he placed his parents on the dais and they fell down
 * before him prostrate." The terrace, its open pergola and the river view at
 * dusk are artistic choices; the dais (al-ʿarsh) is the one element named.
 *
 * Origin = the centre of the terrace. The dais is at the north end (-Z); the
 * family arrives from the south-east.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';
import { ledgesOf } from '../../kit/ground';

export const TERRACE = {
  x0: -14, x1: 14, z0: -13, z1: 8,
  h: 1.2,
  stepsW: 7,
  dais: { x0: -3.6, x1: 3.6, z0: -12.6, z1: -8.4, h: 0.85 },
  columnsX: [-12, -6, 6, 12] as const,
  columnsZ: [-11, 6] as const,
} as const;

export const APPROACH: ReadonlyArray<readonly [number, number]> = [
  [46, 64], [30, 46], [16, 30], [6, 18], [0, 11.5],
];

export const RIVER_Z = 120;

export function reunionGround(x: number, z: number): number {
  const T = TERRACE;
  const D = T.dais;
  if (x > D.x0 && x < D.x1 && z > D.z0 && z < D.z1) return T.h + D.h;
  // Its three steps.
  if (Math.abs(x) < 1.5 && z >= D.z1 && z < D.z1 + 0.9) return T.h + (D.h * (3 - Math.min(2, Math.floor((z - D.z1) / 0.3)))) / 4;
  if (x > T.x0 && x < T.x1 && z > T.z0 && z < T.z1) return T.h;
  // Steps down to the south (three steps over 1.5 m).
  if (Math.abs(x) < T.stepsW / 2 && z >= T.z1 && z < T.z1 + 1.5) {
    const k = Math.min(2, Math.floor((z - T.z1) / 0.5));
    return (T.h * (3 - k)) / 4;
  }
  let h = worldNoise.fbm(x * 0.015, z * 0.015, 3) * 0.6;
  h -= smoothstep(60, 110, z) * 3.5;
  h += smoothstep(40, 160, -z) * 10;
  // Level at the foot of the steps, so the lowest is no higher than the others.
  const foot = 1 - smoothstep(0.5, 5, Math.hypot(Math.max(0, Math.abs(x) - T.stepsW / 2), z - T.z1 - 1.5));
  return h + (Math.max(0, h) - h) * foot;
}

const T = TERRACE;
const marks: Record<string, Mark> = {
  welcome: { x: 0.8, z: 10.6, yaw: Math.PI * 0.82 },
  arrive: { x: 4, z: 17, yaw: Math.PI * 1.1 },
  family: { x: 6, z: 21, yaw: Math.PI * 1.15 },
  embrace: { x: 0.4, z: 12.4, yaw: Math.PI },
  daisJ: { x: -1.0, z: -10.6, yaw: 0, seat: true },
  daisM: { x: 1.0, z: -10.6, yaw: 0, seat: true },
  josephHall: { x: 4.8, z: -6.4, yaw: -Math.PI / 2 },
  josephPray: { x: 0, z: 6.0, yaw: 0 },
  brothersRow: { x: -0.6, z: -4.6, yaw: Math.PI / 2 },
  attendants: { x: -9.5, z: 0, yaw: Math.PI / 2 },
  centre: { x: 0, z: -6, yaw: 0 },
};

const obstacles: Obstacle[] = [
  ...T.columnsX.flatMap((x) => T.columnsZ.map((z): Obstacle => ({ kind: 'circle', x, z, r: 0.5 }))),
  { kind: 'box', x: 0, z: (T.dais.z0 + T.dais.z1) / 2, halfX: (T.dais.x1 - T.dais.x0) / 2 - 0.4, halfZ: 0.8, yaw: 0 },
];

export const REUNION_LAYOUT: StageLayout = {
  id: 'reunion',
  marks,
  paths: { approach: APPROACH },
  cast: {
    joseph: { kind: 'joseph' },
    jacob: { kind: 'jacob' },
    mother: { kind: 'mother' },
    brothers: { kind: 'brother', count: 10, spread: 1.35 },
    youngest: { kind: 'youngest', scale: 0.96 },
    attendants: { kind: 'egyptian', count: 4, spread: 1.5 },
  },
  ground: reunionGround,
  ledges: [...ledgesOf(T.dais, 1.5, 0.6), ...ledgesOf(T, T.stepsW / 2, 1)],
  obstacles,
  bounds: { center: [0, 4], radius: 46 },
  solids: obstacles,
};

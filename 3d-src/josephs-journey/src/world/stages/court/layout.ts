/**
 * The royal court (reconstruction). The Quran speaks of the king (al-malik),
 * his notables (al-malaʾ, 12:43) and his audience with Joseph (12:54). The
 * columned hall, the dais and the throne are an artistic reconstruction inspired
 * by ancient Egyptian architecture, not a claim about the actual palace.
 *
 * Origin = the centre of the hall. The throne is at the north end (-Z).
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { ledgesOf, roomWalls } from '../../kit/ground';

export const COURT = {
  x0: -11, x1: 11, z0: -21, z1: 16,
  wall: 1.2,
  h: 10,
  doorW: 3.6,
  columnsX: [-5.2, 5.2] as const,
  columnsZ: [-12, -7.5, -3, 1.5, 6, 10.5] as const,
  columnR: 0.78,
  dais: { x0: -5.5, x1: 5.5, z0: -21, z1: -14.2, h: 1.2 },
  throne: { x: 0, z: -18.2 },
} as const;

export function courtGround(x: number, z: number): number {
  const D = COURT.dais;
  if (x > D.x0 && x < D.x1 && z > D.z0 && z < D.z1) return D.h;
  // Three steps down from the front of the dais (0.4 m deep each).
  if (x > D.x0 + 1.5 && x < D.x1 - 1.5 && z >= D.z1 && z < D.z1 + 1.2) {
    const k = Math.min(2, Math.floor((z - D.z1) / 0.4));
    return (D.h * (3 - k)) / 4;
  }
  return 0;
}

const marks: Record<string, Mark> = {
  throne: { x: 0, z: COURT.throne.z, yaw: 0, seat: true },
  // Clear of the canopy's post at (2.4, -16.4).
  beside: { x: 1.8, z: -16.9, yaw: -2.12 },
  before: { x: 0, z: -11.6, yaw: Math.PI },
  speaker: { x: -0.2, z: -10.2, yaw: Math.PI },
  notablesL: { x: -2.9, z: -6.5, yaw: Math.PI / 2 },
  notablesR: { x: 2.9, z: -6.5, yaw: -Math.PI / 2 },
  women: { x: 0, z: -8.4, yaw: Math.PI },
  wifeFront: { x: -1.0, z: -10.6, yaw: Math.PI },
  door: { x: 0, z: 14.4, yaw: Math.PI },
  aisle: { x: 0, z: 2, yaw: Math.PI },
  midAisle: { x: 0, z: -5, yaw: Math.PI },
  josephBefore: { x: 0, z: -12.2, yaw: Math.PI },
  guards: { x: 0, z: 13.2, yaw: Math.PI },
  throneFace: { x: 0, z: -18.2, yaw: 0 },
};

const obstacles: Obstacle[] = [
  ...roomWalls(COURT.x0, COURT.x1, COURT.z0, COURT.z1, COURT.wall, [['s', 0, COURT.doorW]]),
  ...COURT.columnsX.flatMap((x) => COURT.columnsZ.map((z): Obstacle => ({ kind: 'circle', x, z, r: COURT.columnR + 0.1 }))),
  { kind: 'circle', x: COURT.throne.x, z: COURT.throne.z, r: 0.9 },
  { kind: 'circle', x: -8.6, z: -13, r: 0.5 },
  { kind: 'circle', x: 8.6, z: -13, r: 0.5 },
];

export const COURT_LAYOUT: StageLayout = {
  id: 'court',
  marks,
  paths: {},
  cast: {
    king: { kind: 'king' },
    notablesL: { kind: 'official', count: 5, spread: 1.5 },
    notablesR: { kind: 'official', count: 5, spread: 1.5 },
    women: { kind: 'woman', count: 7, spread: 1.15 },
    wife: { kind: 'woman' },
    messenger: { kind: 'egyptian' },
    joseph: { kind: 'joseph' },
    guards: { kind: 'guard', count: 2, spread: 4.2 },
  },
  ground: courtGround,
  ledges: ledgesOf(COURT.dais, COURT.dais.x1 - 1.5, 0.8),
  obstacles,
  bounds: { center: [0, -2], radius: 22 },
  solids: obstacles,
};

/**
 * The prison (reconstruction). The Quran says Joseph was imprisoned "for a
 * time" (12:35), that two young men entered the prison with him (12:36) and
 * that he stayed "some years" (12:42). It does not describe the building: the
 * stone hall, its high window and the yard are artistic choices.
 *
 * Origin = the centre of the prison hall. The door is in the south wall.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { roomWalls } from '../../kit/ground';

export const PRISON = {
  x0: -7, x1: 7, z0: -6, z1: 5,
  wall: 1.0,
  h: 5.4,
  doorW: 1.6,
  doorH: 2.4,
  /** High window in the east wall. */
  window: { z: -1.2, y: 3.6, w: 0.9, h: 0.7 },
  yard: { x0: -12, x1: 12, z0: 5, z1: 21, wallH: 4 },
  gateW: 2.6,
} as const;

export function prisonGround(x: number, z: number): number {
  const inside = x > PRISON.yard.x0 - 1 && x < PRISON.yard.x1 + 1 && z > PRISON.z0 - 1 && z < PRISON.yard.z1 + 1;
  if (inside) return 0;
  return worldNoise.fbm(x * 0.03, z * 0.03, 3) * 0.8;
}

const marks: Record<string, Mark> = {
  seat: { x: -2.4, z: -2.6, yaw: 0.75 },
  compA: { x: 0.9, z: -1.6, yaw: -2.2 },
  compB: { x: -0.4, z: 0.9, yaw: -2.75 },
  compAStand: { x: 1.1, z: -0.6, yaw: -2.4 },
  door: { x: 0, z: 3.9, yaw: 0 },
  inner: { x: -0.4, z: 1.9, yaw: 0 },
  doorOut: { x: 0, z: 6.6, yaw: 0 },
  yard: { x: 0, z: 13.5, yaw: 0 },
  gate: { x: 0, z: 20.2, yaw: 0 },
  beyond: { x: 0, z: 30, yaw: 0 },
  messengerIn: { x: 0.4, z: 3.4, yaw: Math.PI },
  messengerYard: { x: 1.2, z: 9, yaw: Math.PI },
  guard: { x: 2.2, z: 6.6, yaw: -Math.PI * 0.85 },
  guardGate: { x: -2.4, z: 19.2, yaw: 0.4 },
  windowLook: { x: 5.2, z: -1.2, yaw: Math.PI / 2 },
};

const obstacles: Obstacle[] = [
  ...roomWalls(PRISON.x0, PRISON.x1, PRISON.z0, PRISON.z1, PRISON.wall, [['s', 0, PRISON.doorW]]),
  ...roomWalls(PRISON.yard.x0, PRISON.yard.x1, PRISON.z1, PRISON.yard.z1, 0.7, [['s', 0, PRISON.gateW], ['n', 0, 2 * PRISON.x1 + 2]]),
  { kind: 'circle', x: -4.8, z: -4.2, r: 0.4 },
];

export const PRISON_LAYOUT: StageLayout = {
  id: 'prison',
  marks,
  paths: {},
  cast: {
    joseph: { kind: 'joseph' },
    compA: { kind: 'prisoner' },
    compB: { kind: 'prisoner' },
    guard: { kind: 'guard' },
    messenger: { kind: 'egyptian' },
  },
  ground: prisonGround,
  obstacles,
  bounds: { center: [0, 6], radius: 18 },
  solids: obstacles.filter((o) => o.kind === 'box'),
};

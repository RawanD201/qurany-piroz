/**
 * Where the grain is given out (reconstruction). The Quran tells of the
 * brothers coming before Joseph for provision (12:58-62, 12:88), of entering
 * "by different gates" (12:67), of the cup placed in a saddlebag, the crier,
 * and the search of the bags (12:70-76). The walled town with three gates, the
 * court, the raised seat and the measures are artistic choices.
 *
 * Origin = the centre of the distribution court. The town wall and its gates
 * are to the south (+Z); outside lies the camel ground and the road.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';
import { roomWalls, wall } from '../../kit/ground';

export const TOWN = {
  wallZ: 24,
  wallX0: -70,
  wallX1: 70,
  wallH: 7.5,
  wallT: 2.4,
  gates: [-26, 0, 26] as const,
  gateW: 3.4,
  court: { x0: -16, x1: 16, z0: -14, z1: 14 },
  seat: { x: 0, z: -9.4, h: 1.0, w: 6, d: 3.2 },
  colonnadeZ: -11.4,
} as const;

/** Grain heaps (x, z, radius, height) and sack stacks in the court. */
export const HEAPS: ReadonlyArray<readonly [number, number, number, number]> = [
  [-11, -6, 2.4, 1.6], [11, -6.5, 2.6, 1.7], [-12, 4, 1.8, 1.2],
];

export const DEPART: ReadonlyArray<readonly [number, number]> = [
  [-4, 30], [-14, 40], [-30, 52], [-52, 64], [-80, 78],
];

export function marketGround(x: number, z: number): number {
  if (z < TOWN.wallZ + 2) return 0;
  let h = worldNoise.fbm(x * 0.012, z * 0.012, 3) * 1.6 * smoothstep(TOWN.wallZ + 4, TOWN.wallZ + 40, z);
  h += smoothstep(80, 220, z) * 12;
  return h;
}

const marks: Record<string, Mark> = {
  // On the raised seat (its top is TOWN.seat.h above the court).
  seat: { x: 0, z: TOWN.seat.z, y: TOWN.seat.h, yaw: 0, seat: true },
  seatStand: { x: 0, z: TOWN.seat.z + 0.9, y: TOWN.seat.h, yaw: 0, seat: true },
  before: { x: 0, z: -2.4, yaw: Math.PI },
  beforeFar: { x: 0, z: 3.5, yaw: Math.PI },
  measure: { x: 4.6, z: -3.6, yaw: -Math.PI / 2 },
  servants: { x: 6.4, z: -1.5, yaw: -Math.PI / 2 },
  aside: { x: -9.6, z: -10.2, yaw: Math.PI / 2 },
  asideJ: { x: -7.8, z: -10.2, yaw: -Math.PI / 2 },
  gateA: { x: TOWN.gates[0], z: TOWN.wallZ + 4, yaw: Math.PI },
  gateB: { x: TOWN.gates[1], z: TOWN.wallZ + 4, yaw: Math.PI },
  gateC: { x: TOWN.gates[2], z: TOWN.wallZ + 4, yaw: Math.PI },
  inA: { x: TOWN.gates[0] + 2, z: TOWN.wallZ - 4, yaw: Math.PI * 0.85 },
  inB: { x: TOWN.gates[1], z: TOWN.wallZ - 4, yaw: Math.PI },
  inC: { x: TOWN.gates[2] - 2, z: TOWN.wallZ - 4, yaw: -Math.PI * 0.85 },
  approach: { x: 0, z: 70, yaw: Math.PI },
  camels: { x: -12, z: 36, yaw: -0.9 },
  bags: { x: -10.5, z: 34.5, yaw: -0.9 },
  crier: { x: -3.5, z: 30, yaw: -2.3 },
  searchers: { x: -8, z: 32, yaw: -2.2 },
  stopped: { x: -16, z: 41, yaw: 0.9 },
  eldest: { x: 7, z: 31, yaw: -Math.PI * 0.8 },
  seekers: { x: 10, z: 6, yaw: -2.4 },
  doorJ: { x: 0, z: -12.6, yaw: Math.PI },
};

const obstacles: Obstacle[] = [
  // Town wall with three gates.
  ...(() => {
    const out: Obstacle[] = [];
    let start: number = TOWN.wallX0;
    for (const g of TOWN.gates) {
      out.push(wall(start, TOWN.wallZ, g - TOWN.gateW / 2, TOWN.wallZ, TOWN.wallT));
      start = g + TOWN.gateW / 2;
    }
    out.push(wall(start, TOWN.wallZ, TOWN.wallX1, TOWN.wallZ, TOWN.wallT));
    return out;
  })(),
  // Court enclosure (open to the south toward the wall streets, closed at the back).
  ...roomWalls(TOWN.court.x0, TOWN.court.x1, TOWN.court.z0, TOWN.court.z1, 0.7, [['s', 0, 10], ['w', 6, 4], ['e', 6, 4]]),
  { kind: 'box', x: TOWN.seat.x, z: TOWN.seat.z, halfX: TOWN.seat.w / 2, halfZ: TOWN.seat.d / 2, yaw: 0 },
  ...HEAPS.map(([x, z, r]): Obstacle => ({ kind: 'circle', x, z, r: r * 0.9 })),
];

export const MARKET_LAYOUT: StageLayout = {
  id: 'market',
  marks,
  paths: { depart: DEPART },
  cast: {
    joseph: { kind: 'joseph' },
    brothers: { kind: 'brother', count: 10, spread: 1.4 },
    nine: { kind: 'brother', count: 9, spread: 1.4 },
    eldest: { kind: 'brother' },
    youngest: { kind: 'youngest', scale: 0.96 },
    groupA: { kind: 'brother', count: 3, spread: 1.4 },
    groupB: { kind: 'brother', count: 4, spread: 1.4 },
    groupC: { kind: 'brother', count: 3, spread: 1.4 },
    servants: { kind: 'egyptian', count: 3, spread: 1.3 },
    crier: { kind: 'egyptian' },
    searchers: { kind: 'guard', count: 3, spread: 1.5 },
    officials: { kind: 'official', count: 2, spread: 2.2 },
    seekers: { kind: 'seeker', count: 8, spread: 1.4 },
  },
  ground: marketGround,
  obstacles,
  bounds: { center: [0, 14], radius: 46 },
  solids: obstacles,
};

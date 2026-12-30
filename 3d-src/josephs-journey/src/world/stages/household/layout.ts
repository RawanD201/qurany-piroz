/**
 * The household in Egypt of "he of Egypt who purchased him" (12:21) — later
 * called al-ʿAzīz (12:30, 12:51; "the ruler" in Pickthall). The Quran describes
 * doors (12:23, 12:25) and a banquet with cushioned couches (12:31); everything
 * else — the courtyard, pool, portico, garden and the plan of the rooms — is an
 * artistic reconstruction inspired by houses of ancient Egypt, not a claim
 * about the actual house.
 *
 * Origin = the centre of the courtyard's north side. The gate is in the south wall.
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { roomWalls, wall } from '../../kit/ground';

export const HOUSE = {
  x0: -24, x1: 24, z0: -20, z1: 18,
  wall: 0.8,
  wallH: 5.2,
  gateW: 3.4,
  /** North wing (rooms) spans z0..northFront. */
  northFront: -8,
  porticoZ: -4.6,
  porticoH: 4.3,
  pool: { x0: -3.6, x1: 3.6, z0: 5, z1: 11 },
  /** East wing (the inner rooms of 12:23): two inner walls with doorways at x = doorX. */
  eastX: 7,
  innerWalls: [-15.6, -11.8] as const,
  doorX: 15,
  /** Banquet hall on the east side of the courtyard. */
  hall: { x0: 11, x1: 24, z0: -1.5, z1: 14, doorZ: 6, doorW: 2.4, h: 5 },
  garden: { x0: -24, x1: -11, z0: -4, z1: 18 },
  roomH: 4.6,
} as const;

export const PORTICO_COLUMNS: readonly number[] = [-9, -5.4, -1.8, 1.8, 5.4, 9];

/** Trees in the garden: x, z, kind (0 sycamore fig, 1 date palm, 2 pomegranate), scale. */
export const GARDEN_TREES: ReadonlyArray<readonly [number, number, number, number]> = [
  [-20, -1, 0, 1.1], [-15.5, 14, 0, 1.0], [-21.5, 9, 1, 1.0], [-13, 3, 2, 0.9], [-19, 15.5, 1, 0.9],
  [-14, -2.4, 2, 0.8], [8.5, 15.5, 1, 1.0], [-8.5, 15.5, 1, 1.05],
];

/** Couches in the banquet hall (centre x, z, half-length along x, half-depth). */
export const COUCHES: ReadonlyArray<readonly [number, number, number, number]> = [
  [17.6, 1.1, 3.6, 0.55], [17.6, 10.9, 3.6, 0.55], [22.6, 6, 0.55, 2.2],
];

export function householdGround(x: number, z: number): number {
  // Paved floors are flat inside the compound; the land outside rolls gently.
  const inside = x > HOUSE.x0 - 1 && x < HOUSE.x1 + 1 && z > HOUSE.z0 - 1 && z < HOUSE.z1 + 1;
  if (inside) return 0;
  const d = Math.max(HOUSE.x0 - x, x - HOUSE.x1, HOUSE.z0 - z, z - HOUSE.z1);
  return Math.min(1, d / 30) * (worldNoise.fbm(x * 0.02, z * 0.02, 3) * 1.6 + 0.4);
}

const H = HOUSE;
const marks: Record<string, Mark> = {
  gate: { x: 0, z: 17.2, yaw: Math.PI },
  enter: { x: 0, z: 13.6, yaw: Math.PI },
  josephBefore: { x: 0, z: 2.6, yaw: Math.PI },
  // Beside the pool, on the way to the gate.
  poolside: { x: -4.7, z: 12.2, yaw: 0 },
  receive: { x: 0, z: -1.6, yaw: 0 },
  wife: { x: -1.9, z: -2.3, yaw: 0.15 },
  servants: { x: 6.5, z: 1.5, yaw: -Math.PI / 2 },
  garden: { x: -16.5, z: 5, yaw: Math.PI / 2 },
  gardenB: { x: -18, z: 11, yaw: 0.4 },
  innerRoom: { x: 15, z: -18, yaw: 0 },
  wifeInner: { x: 16.6, z: -17.2, yaw: -0.6 },
  midDoor: { x: 15, z: -13.6, yaw: 0 },
  exitIn: { x: 15, z: -9.2, yaw: 0 },
  wifeBehind: { x: 15.7, z: -10.6, yaw: 0 },
  doorOut: { x: 15, z: -6.7, yaw: Math.PI },
  josephJudged: { x: 11.4, z: -3.6, yaw: Math.PI / 2 },
  masterJudge: { x: 14.6, z: -4.6, yaw: -Math.PI / 2 },
  wifeJudged: { x: 16.6, z: -3.2, yaw: -Math.PI / 2 },
  // In front of the banquet hall's wall.
  witness: { x: 13.2, z: -2.4, yaw: Math.PI },
  hallDoor: { x: 9.6, z: H.hall.doorZ, yaw: Math.PI / 2 },
  hallIn: { x: 13, z: H.hall.doorZ, yaw: Math.PI / 2 },
  hallCenter: { x: 16.6, z: H.hall.doorZ, yaw: Math.PI / 2 },
  womenN: { x: 17.6, z: 1.9, yaw: 0, seat: true },
  womenS: { x: 17.6, z: 10.1, yaw: Math.PI, seat: true },
  hostess: { x: 22.3, z: H.hall.doorZ, yaw: -Math.PI / 2, seat: true },
};

const obstacles: Obstacle[] = [
  // Outer wall with the gate.
  ...roomWalls(H.x0, H.x1, H.z0, H.z1, H.wall, [['s', 0, H.gateW]]),
  // North wing front wall: reception door at x=0, east-wing exit door at doorX.
  wall(H.x0, H.northFront, -1.2, H.northFront, 0.6),
  wall(1.2, H.northFront, H.doorX - 1, H.northFront, 0.6),
  wall(H.doorX + 1, H.northFront, H.x1, H.northFront, 0.6),
  // East wing: west wall and inner walls with doorways.
  wall(H.eastX, H.z0, H.eastX, H.northFront, 0.6),
  ...H.innerWalls.flatMap((z) => [wall(H.eastX, z, H.doorX - 0.9, z, 0.5), wall(H.doorX + 0.9, z, H.x1, z, 0.5)]),
  // Banquet hall walls with the door on its west side.
  ...roomWalls(H.hall.x0, H.x1, H.hall.z0, H.hall.z1, 0.6, [['w', H.hall.doorZ, H.hall.doorW]]),
  // Pool and kerb.
  { kind: 'box', x: 0, z: (H.pool.z0 + H.pool.z1) / 2, halfX: (H.pool.x1 - H.pool.x0) / 2 + 0.3, halfZ: (H.pool.z1 - H.pool.z0) / 2 + 0.3, yaw: 0 },
  ...PORTICO_COLUMNS.map((x): Obstacle => ({ kind: 'circle', x, z: H.porticoZ, r: 0.42 })),
  ...GARDEN_TREES.map(([x, z, , s]): Obstacle => ({ kind: 'circle', x, z, r: 0.45 * s })),
  ...COUCHES.map(([x, z, hx, hz]): Obstacle => ({ kind: 'box', x, z, halfX: hx, halfZ: hz, yaw: 0 })),
];
export const HOUSEHOLD_LAYOUT: StageLayout = {
  id: 'household',
  marks,
  paths: {},
  cast: {
    joseph: { kind: 'joseph', scale: 0.86 },
    master: { kind: 'official' },
    wife: { kind: 'woman' },
    servants: { kind: 'egyptian', count: 3, spread: 1.3 },
    witness: { kind: 'egyptian' },
    womenN: { kind: 'woman', count: 4, spread: 1.6 },
    womenS: { kind: 'woman', count: 4, spread: 1.6 },
    guards: { kind: 'guard', count: 2, spread: 1.6 },
  },
  ground: householdGround,
  obstacles,
  bounds: { center: [0, 0], radius: 34 },
  solids: obstacles.filter((o) => o.kind === 'box' && (o.halfX < 0.5 || o.halfZ < 0.5)),
};

/**
 * The layout of the valley — every place the story uses, in one file.
 * Metres, +Y up, north = -Z, east = +X; the origin is the settlement square.
 *
 * Everything here is artistic reconstruction: the Quran mentions dwellings hewn
 * in the mountains, castles in the plains, gardens, springs, tilled fields and
 * palms (7:74, 26:146–149, 15:82, 89:9) and a share of water (26:155, 54:28),
 * but not the layout of the town.
 */
import { PathXZ, type XZ } from './path';

export const WORLD = {
  /** Detailed terrain disc. */
  terrainRadius: 720,
  /** Low-detail terrain ring (distant hills) out to here. */
  farRadius: 4600,
  /** Walkable area. */
  playRadius: 430,
} as const;

/** The open square in the middle of the settlement (gatherings, chapters 2–4). */
export const SQUARE = { center: [0, 0] as XZ, radius: 26 };

/** A low natural ledge of rock at the north edge of the square; the crowd faces it. */
export const LEDGE = { center: [0, -14] as XZ, halfX: 4.2, halfZ: 2.2, height: 0.7 };

/** The well and its stone troughs (Quran 26:155, 54:28 — the shared water). */
export const WELL = { center: [34, 22] as XZ, radius: 1.75, height: 0.85 };

export interface TroughDef {
  x: number;
  z: number;
  /** Rotation about Y; the long axis is local X. */
  yaw: number;
  length: number;
  width: number;
  height: number;
}

/** troughs[0] is the one the she-camel drinks from (she stands north of it, facing south). */
export const TROUGHS: readonly TroughDef[] = [
  { x: 34, z: 16.6, yaw: 0, length: 3.2, width: 1.0, height: 0.62 },
  { x: 40.6, z: 23.2, yaw: Math.PI / 2, length: 2.8, width: 0.9, height: 0.6 },
  { x: 27.4, z: 23.6, yaw: Math.PI / 2, length: 2.8, width: 0.9, height: 0.6 },
];

/** Gardens, springs, tilled fields and palms (Quran 26:147–148). */
export interface FieldDef {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
  yaw: number;
}

export const FIELDS: readonly FieldDef[] = [
  { x: 76, z: 96, halfX: 20, halfZ: 14, yaw: 0.08 },
  { x: 122, z: 92, halfX: 18, halfZ: 15, yaw: 0.05 },
  { x: 80, z: 133, halfX: 17, halfZ: 13, yaw: 0.1 },
  { x: 125, z: 132, halfX: 15, halfZ: 12, yaw: 0.04 },
];

/** The spring pool that waters the fields. */
export const SPRING = { center: [103, 162] as XZ, radius: 8.5 };

/** The palm grove: the area palms are scattered over (outside fields and paths). */
export const GROVE = { center: [100, 118] as XZ, radius: 85 };

/** A pen of dry brushwood for the flocks — cf. "the builder of a cattle-fold" (54:31). */
export const FOLD = { center: [-38, 108] as XZ, radius: 9, gapAngle: -Math.PI / 2 };

/** Open grazing ground east of the well where the she-camel feeds (7:73 "let her feed in Allah's earth"). */
export const PASTURE = { center: [168, 46] as XZ, radius: 55 };

/** "Castles in the plains" (7:74): free-standing houses of stone and mud brick. */
export interface HouseDef {
  x: number;
  z: number;
  /** Footprint half sizes (local X/Z) and wall height. */
  halfX: number;
  halfZ: number;
  height: number;
  yaw: number;
  /** 0 plain block, 1 with a tower, 2 with a walled courtyard (local +Z side). */
  style: 0 | 1 | 2;
}

export const HOUSES: readonly HouseDef[] = [
  { x: -44, z: -8, halfX: 6.5, halfZ: 5, height: 7.5, yaw: 0.05, style: 1 },
  { x: -60, z: 24, halfX: 7, halfZ: 5.5, height: 8, yaw: -0.12, style: 2 },
  { x: -31, z: 40, halfX: 5, halfZ: 4.5, height: 6.5, yaw: 0.2, style: 0 },
  { x: -68, z: -32, halfX: 5.5, halfZ: 6, height: 7, yaw: -0.05, style: 0 },
  { x: 20, z: -44, halfX: 6, halfZ: 4.5, height: 7, yaw: 0.1, style: 1 },
  { x: -14, z: -50, halfX: 5, halfZ: 5, height: 6, yaw: -0.08, style: 0 },
  { x: 62, z: -28, halfX: 6.5, halfZ: 5, height: 8, yaw: 0.15, style: 2 },
  { x: 72, z: 2, halfX: 4.5, halfZ: 4.5, height: 6, yaw: -0.2, style: 0 },
  { x: -84, z: 62, halfX: 6, halfZ: 5, height: 7, yaw: 0.3, style: 1 },
  { x: -44, z: 70, halfX: 6, halfZ: 5, height: 6.5, yaw: -0.1, style: 2 },
];

/** Worn tracks between the places of the settlement (terrain colouring only). */
export const PATHS: ReadonlyArray<readonly XZ[]> = [
  [[0, 0], [20, 10], [34, 22]],
  [[34, 22], [50, 50], [70, 80], [100, 112], [103, 152]],
  [[0, 0], [-18, -40], [-28, -80], [-36, -118]],
  [[0, 0], [60, -18], [110, -38], [140, -56]],
  [[0, 0], [-60, 22], [-110, 46], [-152, 60]],
  [[-4, 20], [-6, 50], [-4, 100], [-10, 160], [-20, 230], [-32, 320], [-44, 420]],
  [[-4, 30], [-20, 66], [-34, 100]],
  [[34, 22], [80, 20], [130, 32], [165, 45]],
];

// ---------------------------------------------------------------------------
// Rock massifs ("hew the mountains into dwellings", 7:74)
// ---------------------------------------------------------------------------

export interface FacadeDef {
  /** Direction from the massif centre (radians; world x = cos, z = sin). */
  angle: number;
  /** Width and height of the carved panel. */
  width: number;
  height: number;
  /** Height of the panel's base above the ground at its foot (0 = at ground level). */
  level: number;
  door: { w: number; h: number };
  /** 0 pilasters and cornice, 1 plain frame and lintel, 2 grand two-tier. */
  style: 0 | 1 | 2;
  /** Present for dwellings that can be entered. */
  room?: { w: number; d: number; h: number };
}

export interface MassifDef {
  id: string;
  center: XZ;
  /** Mean footprint radius (m) before squash and lobes. */
  radius: number;
  height: number;
  /** Elliptical squash of the footprint (local x, local z) and its rotation. */
  squash: readonly [number, number];
  rot: number;
  /** Footprint harmonics: [k, amplitude, phase]. */
  lobes: ReadonlyArray<readonly [number, number, number]>;
  seed: number;
  /** 'near' massifs are inside or close to the walkable area; 'far' ones form the skyline. */
  tier: 'near' | 'far';
  facades: readonly FacadeDef[];
}

const D = Math.PI / 180;

const GRAND_ROOM = { w: 6, d: 7, h: 4.4 };
const ROOM = { w: 5, d: 5.6, h: 3.7 };

export const MASSIFS: readonly MassifDef[] = [
  {
    id: 'north',
    center: [-40, -178],
    radius: 66,
    height: 62,
    squash: [1.35, 0.9],
    rot: 0.06,
    lobes: [[2, 0.07, 0.6], [3, 0.06, 2.0], [5, 0.035, 1.1], [7, 0.02, 0.3]],
    seed: 11,
    tier: 'near',
    facades: [
      { angle: 60 * D, width: 7, height: 10, level: 0, door: { w: 1.6, h: 2.9 }, style: 1 },
      { angle: 70 * D, width: 8, height: 11, level: 0, door: { w: 1.8, h: 3.1 }, style: 0 },
      { angle: 78 * D, width: 5.5, height: 8, level: 13, door: { w: 1.4, h: 2.6 }, style: 1 },
      { angle: 87 * D, width: 10, height: 15, level: 0, door: { w: 2.1, h: 3.6 }, style: 2, room: GRAND_ROOM },
      { angle: 97 * D, width: 6, height: 8, level: 12, door: { w: 1.5, h: 2.6 }, style: 0 },
      { angle: 103 * D, width: 8, height: 11, level: 0, door: { w: 1.8, h: 3.1 }, style: 0, room: ROOM },
      { angle: 112 * D, width: 6, height: 8.5, level: 12, door: { w: 1.4, h: 2.5 }, style: 1 },
      { angle: 118 * D, width: 7.5, height: 11, level: 0, door: { w: 1.7, h: 3.0 }, style: 2 },
      { angle: 128 * D, width: 6.5, height: 9, level: 0, door: { w: 1.5, h: 2.8 }, style: 1 },
    ],
  },
  {
    id: 'east',
    center: [178, -58],
    radius: 44,
    height: 48,
    squash: [0.92, 1.3],
    rot: -0.1,
    lobes: [[2, 0.06, 1.4], [3, 0.07, 0.2], [6, 0.03, 2.2]],
    seed: 23,
    tier: 'near',
    facades: [
      { angle: 156 * D, width: 7, height: 10, level: 0, door: { w: 1.6, h: 2.9 }, style: 0 },
      { angle: 167 * D, width: 6, height: 8.5, level: 14.5, door: { w: 1.4, h: 2.6 }, style: 1 },
      { angle: 178 * D, width: 9, height: 14, level: 0, door: { w: 1.9, h: 3.3 }, style: 2, room: ROOM },
      { angle: 190 * D, width: 6.5, height: 9, level: 14.5, door: { w: 1.5, h: 2.7 }, style: 0 },
      { angle: 200 * D, width: 7, height: 10, level: 0, door: { w: 1.6, h: 2.9 }, style: 1 },
    ],
  },
  {
    id: 'west',
    center: [-196, 64],
    radius: 40,
    height: 40,
    squash: [1, 1.15],
    rot: 0.3,
    lobes: [[2, 0.05, 0.4], [3, 0.08, 1.7], [5, 0.03, 0.9]],
    seed: 37,
    tier: 'near',
    facades: [
      { angle: -20 * D, width: 6.5, height: 9, level: 0, door: { w: 1.5, h: 2.8 }, style: 1 },
      { angle: -5 * D, width: 8, height: 12, level: 0, door: { w: 1.8, h: 3.1 }, style: 0, room: ROOM },
      { angle: 10 * D, width: 7, height: 10, level: 0, door: { w: 1.6, h: 2.9 }, style: 2 },
    ],
  },
  // Uncarved outcrops inside and around the valley.
  { id: 'r1', center: [96, -170], radius: 20, height: 34, squash: [1, 0.85], rot: 0.4, lobes: [[2, 0.1, 0.3], [3, 0.08, 1.2]], seed: 41, tier: 'near', facades: [] },
  { id: 'r2', center: [-138, -58], radius: 12, height: 21, squash: [1.2, 0.9], rot: -0.3, lobes: [[3, 0.12, 0.8]], seed: 43, tier: 'near', facades: [] },
  { id: 'r3', center: [252, 118], radius: 25, height: 38, squash: [0.9, 1.1], rot: 0.9, lobes: [[2, 0.09, 2.1], [4, 0.05, 0.5]], seed: 47, tier: 'near', facades: [] },
  { id: 'r4', center: [-128, 226], radius: 21, height: 30, squash: [1.25, 0.9], rot: 0.2, lobes: [[3, 0.1, 0.1], [5, 0.04, 1.3]], seed: 53, tier: 'near', facades: [] },
  { id: 'r5', center: [64, 268], radius: 15, height: 22, squash: [1, 1], rot: 0, lobes: [[2, 0.12, 1.0], [3, 0.06, 2.3]], seed: 59, tier: 'near', facades: [] },
  { id: 'r6', center: [302, -208], radius: 32, height: 52, squash: [1.2, 0.9], rot: -0.5, lobes: [[2, 0.08, 0.6], [3, 0.07, 1.9]], seed: 61, tier: 'near', facades: [] },
  { id: 'r7', center: [-308, -128], radius: 36, height: 56, squash: [1, 1.2], rot: 0.7, lobes: [[3, 0.09, 0.4], [4, 0.05, 2.0]], seed: 67, tier: 'near', facades: [] },
  { id: 'r8', center: [-286, 252], radius: 28, height: 42, squash: [1.15, 1], rot: -0.2, lobes: [[2, 0.1, 1.5], [5, 0.04, 0.2]], seed: 71, tier: 'near', facades: [] },
  { id: 'r9', center: [338, 52], radius: 21, height: 30, squash: [0.9, 1.2], rot: 0.1, lobes: [[3, 0.1, 2.6]], seed: 73, tier: 'near', facades: [] },
  { id: 'r10', center: [196, 206], radius: 11, height: 15, squash: [1.3, 0.8], rot: 0.5, lobes: [[2, 0.12, 0.7]], seed: 79, tier: 'near', facades: [] },
  // Skyline.
  { id: 'f1', center: [-540, -430], radius: 95, height: 115, squash: [1.3, 0.9], rot: 0.3, lobes: [[2, 0.08, 0.2], [3, 0.07, 1.4], [6, 0.03, 0.8]], seed: 101, tier: 'far', facades: [] },
  { id: 'f2', center: [70, -660], radius: 115, height: 125, squash: [1.5, 0.8], rot: -0.1, lobes: [[2, 0.07, 1.1], [4, 0.06, 0.4]], seed: 103, tier: 'far', facades: [] },
  { id: 'f3', center: [580, -310], radius: 85, height: 98, squash: [1, 1.2], rot: 0.6, lobes: [[3, 0.09, 0.9], [5, 0.04, 2.0]], seed: 107, tier: 'far', facades: [] },
  { id: 'f4', center: [640, 270], radius: 90, height: 92, squash: [1.1, 1.3], rot: -0.4, lobes: [[2, 0.1, 0.5], [3, 0.05, 1.6]], seed: 109, tier: 'far', facades: [] },
  { id: 'f5', center: [190, 640], radius: 100, height: 82, squash: [1.4, 0.85], rot: 0.15, lobes: [[3, 0.08, 2.4], [4, 0.05, 1.0]], seed: 113, tier: 'far', facades: [] },
  { id: 'f6', center: [-430, 540], radius: 105, height: 104, squash: [1.2, 1], rot: -0.6, lobes: [[2, 0.09, 1.8], [5, 0.04, 0.6]], seed: 127, tier: 'far', facades: [] },
  { id: 'f7', center: [-670, 70], radius: 85, height: 88, squash: [0.9, 1.3], rot: 0.2, lobes: [[3, 0.1, 0.3]], seed: 131, tier: 'far', facades: [] },
];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/**
 * The she-camel's route (env.camelPath is the distance along it): from the
 * square, to the trough (her day at the water), then out to the pasture.
 */
const CAMEL_POINTS: readonly XZ[] = [
  [-6, -3], // 0 the square
  [4, -7],
  [16, -6],
  [26, -1],
  [32, 6],
  [34, 10.5],
  [34, 14.1], // 6 drinking at the trough (facing south)
  [35.7, 14.0],
  [37.7, 12.6],
  [39.6, 10.4],
  [43, 8.2],
  [52, 8.5],
  [70, 13],
  [92, 20],
  [116, 28],
  [140, 36],
  [160, 43], // 16 grazing at the pasture
  [166, 46.5],
  [172, 47.5], // 18 where she is hamstrung
];

export const CAMEL_ROUTE = new PathXZ(CAMEL_POINTS, 24);

/** Distances along CAMEL_ROUTE of the places the story uses. */
export const CAMEL_STOPS = {
  square: CAMEL_ROUTE.marks[0],
  trough: CAMEL_ROUTE.marks[6],
  pasture: CAMEL_ROUTE.marks[16],
  attack: CAMEL_ROUTE.marks[18],
} as const;

/** Where the believers walk out of the valley (the Quran does not say how they were saved; 11:66). */
export const EXODUS_ROUTE = new PathXZ(
  [
    [-4, 20],
    [-6, 50],
    [-4, 100],
    [-10, 160],
    [-20, 230],
    [-32, 320],
    [-44, 420],
    [-58, 520],
  ],
  16,
);

/** Where the small group of plotters gathers before approaching the she-camel (27:48, 54:29). */
export const PLOT = {
  start: [214, 84] as XZ,
  near: [186, 58] as XZ,
} as const;

// The plan of the miqat where the guided Umrah begins: a courtyard mosque with one tall minaret, as
// at Dhul-Hulayfah, a paved forecourt with palms, washrooms, and a stall with the cloths of ihram.
//
// It is an illustration, not a survey: one plan stands for whichever of the five miqats the visitor
// chose (journey.ts says so), and its mosque is given that miqat's look today, from photographs (see
// MIQAT_LOOKS). Shared by its 3D model (world/miqat.ts) and its collision world.
//
// Metres, on a ground of its own: −Z is the qibla there, whatever its bearing on the map.

import type { MiqatId } from './journey';
import type { Vec2 } from './layout';

export const MIQAT_BOUNDS = { minX: -58, maxX: 58, minZ: -50, maxZ: 56 } as const;

export const MIQAT_MOSQUE = {
  /** Half its width, and where its front, the front of its prayer hall and its qibla wall stand. */
  half: 21,
  front: -8,
  hall: -25,
  back: -43,
  wall: 0.8,
  height: 6.6,
  /** The gate in the front wall. */
  gate: 5.2,
  gateHeight: 5.6,
  bay: 4.2,
  pier: 0.9,
  spring: 3.1,
  /** How deep the arcades along the courtyard's sides are. */
  arcade: 4.6,
} as const;

export const MIQAT_MINARET: Vec2 & { half: number } = { x: 27.5, z: -11, half: 3 };

export interface MiqatLook {
  /** The walls' plaster and the paler stone of the bands. */
  wall: string;
  trim: string;
  /** Dhul-Hulayfah's gate stands between two domed towers; the others have one great arch, or a plain portal. */
  gate: 'towers' | 'arch' | 'portal';
  walls: 'arches' | 'ribs';
  minaret: 'stepped' | 'octagonal' | 'square';
  minarets: 1 | 2;
  /** Its height, metres. */
  height: number;
}

/**
 * How each miqat's mosque looks today, from photographs (SOURCES.md). No photograph of the mosque at Dhat
 * Irq was found, so that one is plain.
 */
export const MIQAT_LOOKS: Record<MiqatId, MiqatLook> = {
  dhulHulayfah: { wall: '#ecdbbb', trim: '#f7eedb', gate: 'towers', walls: 'arches', minaret: 'stepped', minarets: 1, height: 64 },
  juhfah: { wall: '#f1e8d3', trim: '#f7f2e6', gate: 'portal', walls: 'ribs', minaret: 'octagonal', minarets: 1, height: 38 },
  dhatIrq: { wall: '#ecdfc6', trim: '#f0e7d4', gate: 'portal', walls: 'arches', minaret: 'square', minarets: 1, height: 30 },
  qarn: { wall: '#e8d7b6', trim: '#f3e8d0', gate: 'arch', walls: 'arches', minaret: 'square', minarets: 1, height: 34 },
  yalamlam: { wall: '#faf8f3', trim: '#fbf9f4', gate: 'portal', walls: 'arches', minaret: 'octagonal', minarets: 2, height: 42 },
};

/** Where its minarets stand: beside the mosque, on one side or on both. */
export function miqatMinarets(look: MiqatLook): Vec2[] {
  const { x, z } = MIQAT_MINARET;
  return look.minarets === 2 ? [{ x, z }, { x: -x, z }] : [{ x, z }];
}

/** The towers either side of Dhul-Hulayfah's gate: their middles, and half their width. */
export const GATE_TOWERS = { x: 6.7, z: -6.9, half: 2.1 } as const;

/** The washrooms, one for men and one for women, either side of the forecourt. */
export const WASHROOMS: readonly (Vec2 & { halfX: number; halfZ: number; for: 'men' | 'women' })[] = [
  { x: -36, z: 10, halfX: 5, halfZ: 9, for: 'men' },
  { x: 36, z: 10, halfX: 5, halfZ: 9, for: 'women' },
];

/** Where the pilgrim stands at each task here, and what they face. */
export const MIQAT_SPOTS = {
  arrive: { position: { x: 0, z: 33 }, lookAt: { x: 0, y: 5, z: -10 } },
  washMen: { position: { x: -28.6, z: 6 }, lookAt: { x: -33, y: 1.4, z: 6 } },
  washWomen: { position: { x: 28.6, z: 6 }, lookAt: { x: 33, y: 1.4, z: 6 } },
  clothes: { position: { x: -9.5, z: 9.6 }, lookAt: { x: -9.5, y: 1.2, z: 5 } },
  check: { position: { x: 9.5, z: 9.6 }, lookAt: { x: 9.5, y: 1.6, z: 5 } },
  intention: { position: { x: 0, z: -31 }, lookAt: { x: 0, y: 1.6, z: -43 } },
  talbiyah: { position: { x: 0, z: 22 }, lookAt: { x: 0, y: 2.4, z: 46 } },
} as const;

/** The stall with the cloths of ihram, and the notice board beside the way. */
export const IHRAM_STALL = { x: -9.5, z: 5.4, halfX: 3.4, halfZ: 1.1 } as const;
export const NOTICE_BOARD = { x: 9.5, z: 5.4, halfX: 2.3, halfZ: 0.25 } as const;

/** The map of the five miqats laid in the forecourt's paving. */
export const FLOOR_MAP = { x: 0, z: 13, radius: 5.4 } as const;

export const COACHES: readonly (Vec2 & { rotation: number })[] = [
  { x: 0, z: 47, rotation: 0 },
  { x: -17, z: 47.5, rotation: 0 },
  { x: 18, z: 47, rotation: 0 },
];
export const COACH = { length: 12, width: 2.55, height: 3.6 } as const;

/** Palms along the forecourt and round the mosque. */
export const PALMS: readonly (Vec2 & { height: number; turn: number })[] = (() => {
  const palms: (Vec2 & { height: number; turn: number })[] = [];
  let k = 0;
  const add = (x: number, z: number) => {
    k++;
    palms.push({ x, z, height: 6.2 + ((k * 37) % 10) * 0.28, turn: (k * 2.4) % (Math.PI * 2) });
  };
  for (let z = -2; z <= 34; z += 7.2) {
    add(-17, z);
    add(17, z);
  }
  for (let x = -48; x <= 48; x += 12) if (Math.abs(x) > 20) add(x, 36.5);
  for (const x of [-30, -44, 38, 47]) add(x, -20);
  for (const x of [-27, -40, 32, 45]) add(x, -36);
  return palms;
})();

/** Rows of columns in the prayer hall. */
export function miqatColumns(): Vec2[] {
  const columns: Vec2[] = [];
  for (let x = -16.8; x <= 16.9; x += 4.2) {
    if (Math.abs(x) < 0.1) continue;
    for (const z of [-30, -36]) columns.push({ x, z });
  }
  return columns;
}

/** The arcades round the courtyard: along the front, the two sides, and into the prayer hall. */
export function miqatArcades(): { a: Vec2; dir: Vec2; outward: Vec2; length: number; bays: number }[] {
  const { half, front, hall, arcade, bay, wall } = MIQAT_MOSQUE;
  const inner = half - arcade;
  const depth = front - wall - hall;
  return [
    { a: { x: -half + wall, z: hall }, dir: { x: 1, z: 0 }, outward: { x: 0, z: -1 }, length: 2 * (half - wall), bays: Math.round((2 * half) / bay) - 1 },
    { a: { x: -inner, z: hall }, dir: { x: 0, z: 1 }, outward: { x: -1, z: 0 }, length: depth, bays: 4 },
    { a: { x: inner, z: hall }, dir: { x: 0, z: 1 }, outward: { x: 1, z: 0 }, length: depth, bays: 4 },
  ];
}

export const MIQAT_ARCADE_THICKNESS = 0.7;

/** The mosque's outer walls, the front one in two parts with the gate between them. */
export function miqatWalls(): { a: Vec2; b: Vec2; outward: Vec2 }[] {
  const { half, front, back, gate } = MIQAT_MOSQUE;
  return [
    { a: { x: -half, z: back }, b: { x: half, z: back }, outward: { x: 0, z: -1 } },
    { a: { x: -half, z: back }, b: { x: -half, z: front }, outward: { x: -1, z: 0 } },
    { a: { x: half, z: back }, b: { x: half, z: front }, outward: { x: 1, z: 0 } },
    { a: { x: -half, z: front }, b: { x: -gate / 2 - 1.2, z: front }, outward: { x: 0, z: 1 } },
    { a: { x: gate / 2 + 1.2, z: front }, b: { x: half, z: front }, outward: { x: 0, z: 1 } },
  ];
}

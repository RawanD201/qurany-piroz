/**
 * Everything placed in the story, in one file (metres; +Y up; north = -Z; east = +X;
 * origin = the middle of the trench, north-east of Mount Sal').
 *
 * The land is the one of "Madinah (Yathrib)", in true size: Sal', Dhubab, Uhud, the lava,
 * the valleys, the quarters with their houses, towers, gardens and ways, and the line of
 * the trench come from ./yathrib (see shared-madinah/ in 3d-src). What is placed here, on
 * that map, is the story: the camps, the paths, the ramps, the strongholds of 33:26.
 * Heights and landmarks are measured; where each house, garden and lane lay, how large
 * the camps were and where exactly the trench ran is reconstruction.
 */
import { MOSQUE_GROUND, TRENCH as MAP_TRENCH } from './yathrib/geography';
import { GARDENS as MAP_GARDENS, HOUSES as MAP_HOUSES, QUARTERS, RUINS as MAP_RUINS, TOWERS } from './yathrib/plan';
import { distToSegment } from '../core/math';
import { PathXZ, type XZ } from './path';

/** The origin of this simulation on the map of Madinah (whose own origin is the site of the Prophet's Mosque). */
export const ORIGIN: XZ = [-1000, -1500];
/** A point of the map in the metres of this simulation. */
const here = (x: number, z: number): XZ => [x - ORIGIN[0], z - ORIGIN[1]];
/** The ground at the middle of the trench lies about 2 m lower than the site of the mosque: raised by this much, it is near 0. */
export const RAISE = 2;

// ---------------------------------------------------------------------------
// The trench
// ---------------------------------------------------------------------------

/** The line of the map, from west to east. It breaks off where the bed of Buthan crosses it. */
const LINE: readonly XZ[] = MAP_TRENCH.flatMap((part) => part.map(([x, z]) => here(x, z))).sort((a, b) => a[0] - b[0]);
/** The two parts of the trench: from x to x. */
export const TRENCH_PARTS: ReadonlyArray<readonly [number, number]> = MAP_TRENCH.map((part) => {
  const xs = part.map(([x]) => x - ORIGIN[0]);
  return [Math.min(...xs), Math.max(...xs)] as const;
}).sort((a, b) => a[0] - b[0]);

/**
 * The trench runs west → east along z = trenchZ(x), from the houses of Banu Salima around
 * Mount Sal' and past Dhubab to Ratij. North of it is the open plain; south of it (+Z) Madinah.
 */
export const TRENCH = {
  x0: LINE[0][0],
  x1: LINE[LINE.length - 1][0],
  /** Half width at the rim (m). */
  rim: 4.6,
  /** Half width of the floor (m). */
  floor: 2.6,
  /** Depth at full dig (m). */
  depth: 4.4,
  /** Spoil bank on the south side: inner/outer edge (signed distance, m) and crest height. */
  bankIn: 5.6,
  bankOut: 12.5,
  bankHeight: 1.5,
  /** Length over which the trench shallows out at each end. */
  endTaper: 26,
  /** Half width of the corridor covered by the trench mesh (terrain is cut away inside). */
  corridor: 40,
} as const;

/** Slope of the line at each of its points. */
const LEAN = LINE.map((_, i) => {
  const a = LINE[Math.max(0, i - 1)];
  const b = LINE[Math.min(LINE.length - 1, i + 1)];
  return (b[1] - a[1]) / (b[0] - a[0]);
});
/** The piece of the line at x. */
function piece(x: number): number {
  let i = 0;
  while (i < LINE.length - 2 && x > LINE[i + 1][0]) i++;
  return i;
}

/** Centre line of the trench (z) at x: a smooth curve through the points of the map. */
export function trenchZ(x: number): number {
  if (x <= TRENCH.x0) return LINE[0][1] + (x - TRENCH.x0) * LEAN[0];
  if (x >= TRENCH.x1) return LINE[LINE.length - 1][1] + (x - TRENCH.x1) * LEAN[LINE.length - 1];
  const i = piece(x);
  const [[x0, z0], [x1, z1]] = [LINE[i], LINE[i + 1]];
  const w = x1 - x0;
  const t = (x - x0) / w;
  const s = t * t * (3 - 2 * t);
  return z0 + (z1 - z0) * s + w * (LEAN[i] * t * (1 - t) * (1 - t) - LEAN[i + 1] * t * t * (1 - t));
}

/** Slope dz/dx of the centre line. */
export function trenchSlope(x: number): number {
  if (x <= TRENCH.x0) return LEAN[0];
  if (x >= TRENCH.x1) return LEAN[LINE.length - 1];
  const i = piece(x);
  const [[x0, z0], [x1, z1]] = [LINE[i], LINE[i + 1]];
  const w = x1 - x0;
  const t = (x - x0) / w;
  return ((z1 - z0) / w) * 6 * t * (1 - t) + LEAN[i] * (1 - 4 * t + 3 * t * t) + LEAN[i + 1] * (3 * t * t - 2 * t);
}

/** Whether the trench is dug at x, and not nearer than `inside` to an end. */
export const isDug = (x: number, inside = 0): boolean => TRENCH_PARTS.some(([a, b]) => x >= a + inside && x <= b - inside);

/** The place at a share 0..1 of the whole length of the trench, staying `inside` metres away from its ends. */
export function alongTrench(share: number, inside: number): number {
  const parts = TRENCH_PARTS.map(([a, b]) => [a + inside, b - inside] as const);
  let left = share * parts.reduce((sum, [a, b]) => sum + b - a, 0);
  for (const [a, b] of parts) {
    if (left <= b - a) return a + left;
    left -= b - a;
  }
  return parts[parts.length - 1][1];
}

/** Metres from (x, z) to the line of the trench. */
export function trenchReach(x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < LINE.length - 1; i++) best = Math.min(best, distToSegment(x, z, LINE[i][0], LINE[i][1], LINE[i + 1][0], LINE[i + 1][1]));
  return best;
}

/**
 * Ramps cut into the south wall where the diggers climbed out (and where the
 * visitor can walk down). Each is also an inspectable section of the trench.
 */
export const RAMPS: ReadonlyArray<{ x: number; halfLen: number; id: 'trench-rock' | 'trench-earth' | 'trench-guard' }> = [
  { x: -280, halfLen: 7, id: 'trench-rock' },
  { x: 40, halfLen: 7, id: 'trench-earth' },
  { x: 390, halfLen: 7, id: 'trench-guard' },
];

/** Where the hard rock of Sahih al-Bukhari 4101 is placed (a reconstruction). */
export const TRENCH_ROCK: XZ = [-268, trenchZ(-268)];

// ---------------------------------------------------------------------------
// Landforms
// ---------------------------------------------------------------------------

/** Mount Sal' (Sala'), behind the believers' camp: its summit, and how far its slopes reach from there. */
export const SAL = { center: [-240, 500] as XZ, rx: 320, rz: 370, height: 48 } as const;
/** The small rise of Dhubab beside the trench: its middle and half axes. */
export const DHUBAB = { center: [226, 35] as XZ, rx: 46, rz: 34 } as const;
/** Mount Uhud, along the northern horizon. */
export const UHUD = { center: [1900, -4500] as XZ, halfLength: 2900, halfDepth: 1250, height: 447 } as const;

// ---------------------------------------------------------------------------
// Madinah
// ---------------------------------------------------------------------------

/** The quarter of Banu Malik ibn al-Najjar around the mosque. */
export const SETTLEMENT = { center: here(0, 0), radius: 215 } as const;

/** The mosque: a walled courtyard of mud brick with a shaded area of palm trunks and fronds. */
export const MOSQUE = { center: here(MOSQUE_GROUND.x, MOSQUE_GROUND.z), halfX: 17, halfZ: 15 } as const;

/** Where one can walk: along the trench and its camps, down to the town, and on to the strongholds. */
const PLAY: ReadonlyArray<{ a: XZ; b: XZ; r: number }> = [
  { a: [-330, -30], b: [800, 0], r: 900 },
  { a: [300, 200], b: [1000, 1500], r: 620 },
  { a: [1000, 1500], b: [3940, 3400], r: 480 },
];
/** Metres beyond the land one can walk over; less than 0 within it. */
export function beyondPlay(x: number, z: number): number {
  return Math.min(...PLAY.map(({ a, b, r }) => distToSegment(x, z, a[0], a[1], b[0], b[1]) - r));
}

/** The turn of a building whose door is on side 0..3 (-z, +x, +z, -x of its own axes), so that the door is on its +z. */
const doorTurn = (rot: number, side: number): number => rot + [Math.PI, Math.PI / 2, 0, -Math.PI / 2][side];

export interface HouseDef {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
  yaw: number;
  /** Storeys (1 or 2). */
  floors: number;
  /** Depth of its walled yard before the door; 0 without one. */
  yard: number;
  /** Variation seed. */
  seed: number;
  quarter: string;
  /** Near enough to be walked to. */
  near: boolean;
}

/** The houses of the map, the door on their +z. */
export const HOUSES: readonly HouseDef[] = MAP_HOUSES.map(([mx, mz, w, d, rot, h, walled, quarter, side], i) => {
  const [x, z] = here(mx, mz);
  const yaw = doorTurn(rot, side);
  const [wide, deep] = side % 2 ? [d, w] : [w, d];
  // A dwelling with a yard: the rooms at the back, the yard before them.
  const body = walled ? Math.min(8, Math.max(4.4, deep * 0.5)) : deep;
  const back = (deep - body) / 2;
  return {
    x: x - Math.sin(yaw) * back,
    z: z - Math.cos(yaw) * back,
    halfX: wide / 2,
    halfZ: body / 2,
    yaw,
    floors: h > 5 ? 2 : 1,
    yard: walled ? deep - body : 0,
    seed: (i * 7919 + 13) % 1000003,
    quarter: QUARTERS[quarter],
    near: beyondPlay(x, z) < 0,
  };
});

/** What is left of the houses of Banu al-Nadir, who had to leave in 625: broken walls. */
export const RUINS: ReadonlyArray<{ x: number; z: number; w: number; d: number; yaw: number }> = MAP_RUINS.map(([mx, mz, w, d, rot]) => {
  const [x, z] = here(mx, mz);
  return { x, z, w, d, yaw: rot };
});

/** Fortified houses (utum): tall stone towers where families sheltered. The first stands beside the mosque's quarter. */
export const FORTS: ReadonlyArray<{ x: number; z: number; size: number; height: number; yaw: number; quarter: string; near: boolean }> = TOWERS.map(([mx, mz, w, d, rot, h, quarter, side]) => {
  const [x, z] = here(mx, mz);
  return { x, z, size: (w + d) / 4, height: h, yaw: doorTurn(rot, side), quarter, near: beyondPlay(x, z) < 0 };
});

/** Walled gardens of date palms; `gate` is the side of the gap in the wall (0..3 = -z, +x, +z, -x). */
export interface Garden {
  x: number;
  z: number;
  w: number;
  d: number;
  yaw: number;
  gate: number;
  near: boolean;
}
export const GARDENS: readonly Garden[] = MAP_GARDENS.map(([mx, mz, w, d, yaw, gate]) => {
  const [x, z] = here(mx, mz);
  return { x, z, w, d, yaw, gate, near: beyondPlay(x, z) < 0 };
});

/** Tracks worn by the people of this story, between the trench, the camp and the road to the town (the ways of the map are in ./yathrib). */
export const PATHS: ReadonlyArray<readonly XZ[]> = [
  // The road to the town → between Sal' and Dhubab → the camp → the trench.
  [[310, 140], [215, 112], [150, 88], [112, 64], [84, 40], [62, 14], [40, -14]],
  // The camp → along the foot of Sal' → the western ramp.
  [[-165, 36], [-215, 44], [-262, 30], [-280, 0]],
  // The road to the town → the eastern ramp.
  [[310, 140], [372, 80], [390, 5]],
];

// ---------------------------------------------------------------------------
// The strongholds to the south-east (Quran 33:26)
// ---------------------------------------------------------------------------

/** Beside the quarter of Banu Qurayza on the edge of the eastern lava. */
export const STRONGHOLDS = {
  center: [3940, 3400] as XZ,
  /** Enclosure wall half-extents. */
  halfX: 46,
  halfZ: 34,
  yaw: 0.25,
  towers: [
    [-30, -18, 12],
    [26, -20, 14],
    [-28, 20, 11],
    [30, 16, 12.5],
    [0, 2, 15],
  ] as ReadonlyArray<readonly [number, number, number]>,
  /** Gate in the west wall (local x = -halfX). */
  gateLocalZ: 4,
} as const;

// ---------------------------------------------------------------------------
// The camps
// ---------------------------------------------------------------------------

/** The believers' camp between Mount Sal' and the trench. */
export const BELIEVERS_CAMP = { center: [-15, 38] as XZ, halfX: 150, halfZ: 26 } as const;

/** The Quraysh and their allies on the lower (western) side of the plain, beside the bed of Buthan. */
export const QURAYSH_CAMP = { center: [-470, -560] as XZ, radius: 120 } as const;

/** Ghatafan and their allies on the upper (eastern) side, toward Uhud. */
export const GHATAFAN_CAMP = { center: [430, -700] as XZ, radius: 110 } as const;

/** Routes by which the confederates arrive (and later leave): far end → camp centre. */
export const QURAYSH_ROUTE = new PathXZ([
  [-1300, -1830], [-900, -1500], [-560, -1200], [-450, -860], [-470, -560],
]);
export const GHATAFAN_ROUTE = new PathXZ([
  [1700, -2130], [1250, -2080], [880, -1800], [600, -1300], [470, -960], [430, -700],
]);

/** Where the horsemen ride along the far side of the trench, looking for a way across. */
export const PROBE_LINE = { x0: -420, x1: 380, offset: -16 } as const;

/** The small group who turned back toward their homes (33:13): from the bank along the track to the town. */
export const LEAVE_ROUTE = new PathXZ([
  [60, -8], [66, 14], [84, 40], [112, 64], [150, 88],
]);

// ---------------------------------------------------------------------------
// Inspectable places that are not tied to a specific mesh
// ---------------------------------------------------------------------------

export const SPOTS = {
  harraEast: [1450, -260] as XZ,
  harraWest: [-1250, 650] as XZ,
  uhud: [2542, -4515] as XZ,
} as const;

/**
 * The direction the great wind blows FROM, as an angle in the XZ plane
 * (radians, 0 = +X, east). The reports call the wind of the Trench al-ṣabā,
 * an easterly wind (Sahih al-Bukhari 1035, 4105), so it blows toward the west.
 */
export const WIND_ANGLE = 0.08;

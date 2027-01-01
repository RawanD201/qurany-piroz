/**
 * The Prophet's Mosque as it stood after it had been enlarged, following the return from
 * Khaybar (628 CE), with the rooms of his family beside it. Only numbers are kept here:
 * they build it (town/mosque.ts), draw it on the map, and keep the way around it free.
 *
 * The measures are those handed down in cubits by Ibn Zabala, Yahya and others and brought
 * together by al-Samhudi in "Khulasat al-Wafa", chapter 4. One cubit is taken as half a metre:
 *
 * - about 100 cubits square, the wall of the qibla on its first line;
 * - walls of unbaked brick on stone, 1½ cubits thick and 7 cubits high;
 * - palm trunks as columns, 9.6 cubits from one to the next, three aisles deep;
 * - the pulpit 14 cubits and a span west of the place where the Prophet prayed, its nearest
 *   column on the east; 43 cubits to the western wall, about 50 to the rooms;
 * - three doors: at the back, in the west and in the east.
 *
 * What the reports leave open (the width of the doors, the exact row of the rooms, the
 * length of the Suffa) is reconstructed.
 *
 * On its own axes +x is east and +z south, toward the qibla; y is measured from its floor.
 */
import type { XZ } from './geography';

/** Its middle, and how far its axes are turned: from Madinah the Kaaba lies 3.7° east of south. */
export const SITE = { x: -5, z: 0, rot: 0.065 } as const;
/** Height of its floor: the ground was levelled for it. */
export const FLOOR = -2.02;

/** Half its length from west to east and from north to south, over the walls. */
export const HALF: readonly [number, number] = [23.7, 25];
export const WALL = { thick: 0.75, high: 3.5, foot: 0.95, footing: 0.5 } as const;
/** The middle line of its walls. */
export const LINE: readonly [number, number] = [HALF[0] - WALL.thick / 2, HALF[1] - WALL.thick / 2];

/** The pulpit: the middle of its seat, and how deep, wide and high it is; it faces north. */
export const PULPIT = { x: -1.1, back: 23.97, step: 0.46, seat: 0.5, w: 0.6, h: 1 } as const;
/** From column to column. */
export const SPAN = 4.8;
/** Nine columns in a row. The pulpit stands between the fourth and the fifth of them. */
export const COLUMNS: readonly number[] = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5].map((k) => PULPIT.x + k * SPAN);
/** The rows: against the wall of the qibla, and behind each of the three aisles. */
export const ROWS: readonly number[] = [23.95, 19.25, 14.4, 9.55];
export const COLUMN_R = 0.19;

/** Height of the top of the beams, which falls a little toward the open court. */
export const beamTop = (z: number): number => 2.84 + (z - ROWS[3]) * 0.0125;
/** Where the roof ends over the court. */
export const EAVES = 8.75;

export interface Door {
  id: 'north' | 'west' | 'east';
  /** Middle of the opening, on the line of the wall. */
  x: number;
  z: number;
}
/** What is free between the stones at either side, and up to the lintel. */
export const DOOR = { w: 1.9, h: 2.35, jamb: 0.34 } as const;
export const DOORS: readonly Door[] = [
  { id: 'north', x: PULPIT.x, z: -LINE[1] },
  { id: 'west', x: -LINE[0], z: 4.4 },
  { id: 'east', x: LINE[0], z: 4.4 },
];

/** The Suffa: a roof of fronds along the back wall, west of the door. */
export const SUFFA = { x0: -22.9, x1: -5.4, front: -20.35, posts: 5, high: 2.72, low: 2.42 } as const;

/** A house of the Prophet's family. It is only ever seen from outside. */
export interface Room {
  /** Its outline with its enclosure. */
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** Four were of brick with an enclosure of fronds before them, the others all of fronds. */
  brick: boolean;
  /** Depth of the enclosure, 0 where there is none. */
  yard: number;
  /** Middle of the small door in the wall of the mosque. */
  door: number;
  /** Which wall of the mosque it leans on. */
  side: 'east' | 'north';
}
/** Six to seven cubits from the enclosure's door to that of the house, which is ten cubits long (al-Adab al-Mufrad 451). */
const YARD = 3.25;
const LONG = 5.05;
const east = (z0: number, z1: number, brick: boolean): Room => ({ x0: HALF[0], x1: HALF[0] + (brick ? YARD : 0) + LONG, z0, z1, brick, yard: brick ? YARD : 0, door: (z0 + z1) / 2 + (brick ? 0.5 : -0.3), side: 'east' });
const north = (x0: number, x1: number): Room => ({ x0, x1, z0: -HALF[1] - LONG, z1: -HALF[1], brick: false, yard: 0, door: (x0 + x1) / 2, side: 'north' });
/** From south to north: Hafsa's, 'A'isha's and Fatima's; past the eastern door those of which the reports do not say whose was where. */
export const ROOMS: readonly Room[] = [
  east(19.75, 24.4, true),
  east(14.3, 19.25, true),
  east(8.1, 13.5, false),
  east(-3.4, 1.4, true),
  east(-8.2, -3.9, false),
  east(-13, -8.7, false),
  east(-18.3, -13.5, true),
  east(-23.2, -18.8, false),
  north(16.2, 20.6),
  north(11.2, 15.7),
];
/** Openings of the rooms toward the mosque: a curtain three cubits long (Ibn Sa'd). */
export const CURTAIN = { w: 0.74, h: 1.62 } as const;

/** A place on its own axes, in the world. */
export function onSite(lx: number, lz: number): [number, number] {
  const [c, s] = [Math.cos(SITE.rot), Math.sin(SITE.rot)];
  return [SITE.x + lx * c + lz * s, SITE.z - lx * s + lz * c];
}
/** A place in the world, on its own axes. */
export function inSite(x: number, z: number): [number, number] {
  const [c, s] = [Math.cos(SITE.rot), Math.sin(SITE.rot)];
  const [dx, dz] = [x - SITE.x, z - SITE.z];
  return [dx * c - dz * s, dx * s + dz * c];
}

const part = (x0: number, x1: number, z0: number, z1: number): { x: number; z: number; half: readonly [number, number]; yaw: number } => {
  const [x, z] = onSite((x0 + x1) / 2, (z0 + z1) / 2);
  return { x, z, half: [(x1 - x0) / 2, (z1 - z0) / 2], yaw: SITE.rot };
};
/** The ground it takes up: the mosque itself, and the rooms in the east and north. */
export const PARTS = [
  part(-HALF[0] - 0.1, HALF[0] + 0.1, -HALF[1] - 0.1, HALF[1] + 0.1),
  part(HALF[0], Math.max(...ROOMS.map((r) => r.x1)) + 0.3, -23.4, 24.6),
  part(10.9, 20.9, -HALF[1] - LONG - 0.3, -HALF[1]),
] as const;

/** Where one stands to look at each part of it, and at what: from the court, never from within a room. */
export const VIEWS = {
  mirbad: { from: [10.5, -1.5], to: [-5, 1.75, 20] },
  minbar: { from: [-0.4, 18.6], to: [-1.1, 0.85, 23.7] },
  suffa: { from: [-5.6, -13.6], to: [-14.6, 1.3, -22.4] },
  hujurat: { from: [37.6, -17], to: [27.5, 1.4, -3] },
} as const;

/** The way that many feet have trodden around it. */
export const ROUND: readonly XZ[] = (
  [[-27, -20], [-27, 0], [-27, 20], [-24.5, 26.6], [-18, 28.1], [0, 28.1], [20, 28.1], [28, 28], [33.6, 26.4], [35.5, 21.5], [35.6, 8], [35.6, -10], [35.4, -22], [31, -29.5], [22.5, -33.2], [12, -33.4], [5, -30.6], [-2, -28.3], [-18, -28.1], [-24.6, -26.4]] as XZ[]
).map(([x, z]) => onSite(x, z));

/** Metres from the ground it takes up, 0 upon it. */
export function toMosque(x: number, z: number): number {
  const [lx, lz] = inSite(x, z);
  const out = (x0: number, x1: number, z0: number, z1: number): number => Math.hypot(Math.max(x0 - lx, 0, lx - x1), Math.max(z0 - lz, 0, lz - z1));
  return Math.min(out(-HALF[0], HALF[0] + YARD + LONG, -HALF[1], HALF[1]), out(11, 24, -HALF[1] - LONG, 0));
}

interface Point {
  x: number;
  y: number;
  z: number;
}
/** Whether an outer wall hides one point from the other. Through the doors and over the walls one sees. */
export function walledOff(a: Point, b: Point): boolean {
  const [ax, az] = inSite(a.x, a.z);
  const [bx, bz] = inSite(b.x, b.z);
  const crosses = (t: number, along: number, half: number, doors: readonly number[]): boolean => {
    if (!(t > 0 && t < 1) || Math.abs(along) > half) return false;
    const y = a.y + (b.y - a.y) * t - FLOOR;
    return y < WALL.high && !(y < DOOR.h && doors.some((d) => Math.abs(d - along) < DOOR.w / 2));
  };
  for (const e of [-1, 1]) {
    const tx = (e * LINE[0] - ax) / (bx - ax);
    if (crosses(tx, az + (bz - az) * tx, HALF[1], DOORS.filter((d) => d.x === e * LINE[0]).map((d) => d.z))) return true;
    const tz = (e * LINE[1] - az) / (bz - az);
    if (crosses(tz, ax + (bx - ax) * tz, HALF[0], DOORS.filter((d) => d.z === e * LINE[1]).map((d) => d.x))) return true;
  }
  return false;
}
/** Whether a point lies within its outer walls, below their top. */
export function within(p: Point): boolean {
  const [lx, lz] = inSite(p.x, p.z);
  return Math.abs(lx) < LINE[0] && Math.abs(lz) < LINE[1] && p.y < FLOOR + WALL.high;
}

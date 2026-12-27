/**
 * Plan of the town of Abraham's people. ARTISTIC. The Quran names no town and describes no plan: it
 * speaks of the images they were devoted to (21:52), of food before them (37:91), of a structure that
 * was built for the fire (37:97), of a father's home (19:46) and of a man who had been given kingship
 * (2:258). The houses are of mud brick, as in dry plains without stone.
 */
import { createRng } from '../../core/noise';
import type { XZ } from '../layout';

export interface Block {
  lx: number;
  lz: number;
  w: number;
  d: number;
  h: number;
}

export interface Building {
  id: number;
  kind: 'house' | 'compound';
  x: number;
  z: number;
  /** Rotation about +y (radians). */
  rot: number;
  w: number;
  d: number;
  baseY: number;
  rooms: Block[];
  walls: Block[];
  /** Side with the doorway: 0 = -z, 1 = +x, 2 = +z, 3 = -x (local). */
  doorSide: 0 | 1 | 2 | 3;
  doorOffset: number;
  seed: number;
}

export type Ground = (x: number, z: number) => number;

export function toWorld(b: Pick<Building, 'x' | 'z' | 'rot'>, lx: number, lz: number): [number, number] {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  return [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
}

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const within = (r: Rect, x: number, z: number, margin = 0): boolean => x > r.x0 - margin && x < r.x1 + margin && z > r.z0 - margin && z < r.z1 + margin;

/** How far the houses reach from the middle. */
export const TOWN_R = 122;
/** Height of the mound the town stands on: old towns rise on the remains of older houses. */
export const MOUND = 4.5;

/** The walled court of the images, open to the sky, with a roofed walk along either side. */
export const COURT: Rect = { x0: -15, x1: 15, z0: -62, z1: -28 };
/** Width of those walks, and how high the floor and the bench of the images stand. */
export const WALK_WIDTH = 4.2;
export const COURT_LIFT = 1.3;
export const BENCH: Rect = { x0: -9.8, x1: 9.8, z0: -61.2, z1: -58.9 };
export const BENCH_LIFT = 0.55;
/** Open ground before the court, where the people gather. */
export const SQUARE: Rect = { x0: -24, x1: 24, z0: -28, z1: 12 };
/** The father's home, with its courtyard. */
export const HOME = { x: -52, z: 26, w: 18, d: 16 } as const;
/** The hall of the man with kingship: a raised floor, open to the east. */
export const KING: Rect = { x0: 58, x1: 86, z0: -46, z1: -18 };
export const KING_LIFT = 2.2;
/** The structure for the fire, outside the town. */
export const FIRE = { x: -212, z: 62, r: 10 } as const;
/** A low rise from which the whole sky is seen. */
export const RISE = { x: 74, z: 236 } as const;

const STEP_RUN = 3.2;
/** Steps up to a raised floor, along one side. */
function steps(at: number, lift: number): number {
  return lift * (1 - Math.min(1, Math.max(0, at / STEP_RUN)));
}

/** Height people stand at in and around the town; `base`: height of the mound. */
export function townFloor(ground: Ground, x: number, z: number): number {
  const g = ground(x, z);
  if (within(COURT, x, z)) {
    const y = ground(0, (COURT.z0 + COURT.z1) / 2) + COURT_LIFT;
    return within(BENCH, x, z) ? y + BENCH_LIFT : y;
  }
  if (Math.abs(x) < 4 && z >= COURT.z1 && z < COURT.z1 + STEP_RUN) return Math.max(g, ground(0, (COURT.z0 + COURT.z1) / 2) + steps(z - COURT.z1, COURT_LIFT));
  if (within(KING, x, z)) return kingFloor(ground);
  const mid = (KING.z0 + KING.z1) / 2;
  if (Math.abs(z - mid) < 4 && x >= KING.x1 && x < KING.x1 + STEP_RUN + 1) return Math.max(g, ground(KING.x1, mid) + steps(((x - KING.x1) * STEP_RUN) / (STEP_RUN + 1), KING_LIFT));
  return g;
}

export const courtFloor = (ground: Ground): number => ground(0, (COURT.z0 + COURT.z1) / 2) + COURT_LIFT;
export const kingFloor = (ground: Ground): number => ground(KING.x1, (KING.z0 + KING.z1) / 2) + KING_LIFT;

function walls(w: number, d: number, h: number, t: number, side: number, offset: number, door: number): Block[] {
  const out: Block[] = [];
  const sides = [
    { lx: 0, lz: -d / 2 + t / 2, along: w, horiz: true },
    { lx: w / 2 - t / 2, lz: 0, along: d, horiz: false },
    { lx: 0, lz: d / 2 - t / 2, along: w, horiz: true },
    { lx: -w / 2 + t / 2, lz: 0, along: d, horiz: false },
  ];
  sides.forEach((s, i) => {
    const len = s.horiz ? s.along : s.along - 2 * t;
    const parts = i === side ? [[-len / 2, offset - door / 2], [offset + door / 2, len / 2]] : [[-len / 2, len / 2]];
    for (const [p, q] of parts) {
      if (q - p < 0.3) continue;
      const mid = (p + q) / 2;
      out.push(s.horiz ? { lx: mid, lz: s.lz, w: q - p, d: t, h } : { lx: s.lx, lz: mid, w: t, d: q - p, h });
    }
  });
  return out;
}

function roomAlong(side: number, w: number, d: number, t: number, depth: number, h: number, skip = 0): Block {
  const horiz = side === 0 || side === 2;
  const along = (horiz ? w : d) - 2 * t - 2 * skip;
  const sign = side === 1 || side === 2 ? 1 : -1;
  return horiz ? { lx: 0, lz: sign * (d / 2 - t - depth / 2), w: along, d: depth, h } : { lx: sign * (w / 2 - t - depth / 2), lz: 0, w: depth, d: along, h };
}

const STREET = 4.4;
const BLOCK_X = 30;
const BLOCK_Z = 33;

const HOME_RECT: Rect = { x0: HOME.x - HOME.w / 2 - 1, x1: HOME.x + HOME.w / 2 + 5, z0: HOME.z - HOME.d / 2 - 1, z1: HOME.z + HOME.d / 2 + 1 };
const KEPT: readonly Rect[] = [
  { x0: COURT.x0 - 4, x1: COURT.x1 + 4, z0: COURT.z0 - 4, z1: COURT.z1 },
  SQUARE,
  HOME_RECT,
  { x0: KING.x0 - 4, x1: KING.x1 + 70, z0: KING.z0 - 14, z1: KING.z1 + 5 },
  // The street from the square to the south.
  { x0: -3.4, x1: 3.4, z0: 0, z1: 140 },
];

/** Houses close together along narrow streets around `c`; `kept`: rectangles left open. */
export function houses(ground: Ground, c: XZ, radius: number, kept: readonly Rect[], seed: number): Building[] {
  const rng = createRng(seed);
  const out: Building[] = [];
  const put = (x: number, z: number, w: number, d: number, side: 0 | 2, compound: boolean, turn: number): void => {
    const r = Math.hypot(x, z);
    const edge = radius * (0.86 + 0.14 * Math.sin(Math.atan2(z, x) * 3 + seed));
    if (r > edge || (r > edge * 0.8 && rng() < 0.3)) return;
    if (kept.some((k) => x + w / 2 > k.x0 && x - w / 2 < k.x1 && z + d / 2 > k.z0 && z - d / 2 < k.z1)) return;
    const b: Building = { id: out.length, kind: compound ? 'compound' : 'house', x: x + c.x, z: z + c.z, rot: turn + (rng() - 0.5) * 0.05, w, d, baseY: 0, rooms: [], walls: [], doorSide: side, doorOffset: (rng() - 0.5) * Math.max(0, w - 3.2) * 0.6, seed: rng() };
    if (compound) {
      const rh = 2.9 + rng() * 0.8;
      const depth = 3.6 + rng() * 1.2;
      b.walls = walls(w, d, 2.2 + rng() * 0.6, 0.5, side, b.doorOffset, 1.6);
      b.rooms.push(roomAlong((side + 2) % 4, w, d, 0.5, depth, rh));
      if (rng() < 0.55) b.rooms.push(roomAlong((side + (rng() < 0.5 ? 1 : 3)) % 4, w, d, 0.5, 3.2 + rng(), rh - 0.3, depth));
    } else {
      b.rooms.push({ lx: 0, lz: 0, w, d, h: 2.9 + rng() * 0.9 + (rng() < 0.16 ? 2.6 : 0) });
    }
    settle(b, ground);
    out.push(b);
  };
  const nx = Math.ceil(radius / (BLOCK_X + STREET));
  const nz = Math.ceil(radius / (BLOCK_Z + STREET));
  for (let i = -nx; i < nx; i++) {
    for (let j = -nz; j < nz; j++) {
      const bx = i * (BLOCK_X + STREET) + STREET / 2;
      const bz = j * (BLOCK_Z + STREET) + STREET / 2;
      const turn = (rng() - 0.5) * 0.1;
      const rows: Array<[number, number, 0 | 2]> = [[bz + 5.1, 9.8, 0], [bz + BLOCK_Z / 2, 10, rng() < 0.5 ? 0 : 2], [bz + BLOCK_Z - 5.1, 9.8, 2]];
      for (const [z, deep, side] of rows) {
        let x = bx + rng() * 1.2;
        while (x < bx + BLOCK_X - 6) {
          const compound = rng() < 0.36;
          const w = Math.min(compound ? 10.5 + rng() * 4 : 6 + rng() * 3, bx + BLOCK_X - x);
          const d = compound ? deep - rng() * 0.8 : Math.min(deep, 5.4 + rng() * 3.2);
          if (w < 5) break;
          if (rng() > 0.06) put(x + w / 2, z + (side === 0 ? -1 : 1) * ((deep - d) / 2) * 0.9, w - 0.25, d, side, compound && w > 9.3, turn);
          x += w + 0.1;
        }
      }
    }
  }
  return out;
}

function settle(b: Building, ground: Ground): void {
  b.baseY = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ground(b.x + (i * b.w) / 2, b.z + (j * b.d) / 2))) - 0.2;
}

/** The father's home: a courtyard with rooms on its west and north sides, its gate to the street in the east. */
function home(ground: Ground, id: number): Building {
  const { w, d } = HOME;
  const b: Building = { id, kind: 'compound', x: HOME.x, z: HOME.z, rot: 0, w, d, baseY: 0, walls: walls(w, d, 2.5, 0.5, 1, 2.4, 2), rooms: [], doorSide: 1, doorOffset: 2.4, seed: 0.37 };
  b.rooms.push(roomAlong(3, w, d, 0.5, 4.6, 3.5));
  b.rooms.push({ lx: 1.2, lz: -(d / 2 - 0.5 - 2), w: 9, d: 4, h: 3.1 });
  settle(b, ground);
  return b;
}

/** Every house of the town. */
export function townHouses(ground: Ground): Building[] {
  const all = houses(ground, { x: 0, z: 0 }, TOWN_R, KEPT, 2125);
  all.push(home(ground, all.length));
  return all;
}

/** Whether a wall stands at a point. */
export function walled(all: readonly Building[], x: number, z: number, margin = 0.35): boolean {
  for (const b of all) {
    const [dx, dz] = [x - b.x, z - b.z];
    if (Math.abs(dx) + Math.abs(dz) > b.w + b.d) continue;
    const c = Math.cos(b.rot);
    const s = Math.sin(b.rot);
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    if ([...b.rooms, ...b.walls].some((r) => Math.abs(lx - r.lx) < r.w / 2 + margin && Math.abs(lz - r.lz) < r.d / 2 + margin)) return true;
  }
  return false;
}

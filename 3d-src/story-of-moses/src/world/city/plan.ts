/**
 * Plan of Pharaoh's city beside its river: the palace precinct with its gate,
 * courts and garden, the quay, and mud-brick quarters on both sides.
 *
 * ARTISTIC. The Quran names no city and describes no plan. It speaks of rivers
 * flowing beneath Pharaoh (43:51) and of the gardens, springs, crops, treasures
 * and splendid dwellings that were left behind (26:57-58, 44:25-27). No statues,
 * idols or inscriptions are shown.
 */
import { createRng } from '../../core/noise';
import { PLAIN_Y, RIVER_HALF_WIDTH, type XZ, riverZ } from '../layout';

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

const within = (r: Rect, x: number, z: number, margin = 0): boolean => x > r.x0 - margin && x < r.x1 + margin && z > r.z0 - margin && z < r.z1 + margin;

/** x of the avenue that runs from the quay through the gate of the palace. */
export const AXIS_X = -900;
/** The paved ground of the palace stands a little above the plain. */
export const FLOOR_Y = PLAIN_Y + 1.5;
export const PRECINCT: Rect = { x0: -1000, x1: -800, z0: 2606, z1: 2820 };
export const COURT: Rect = { x0: -950, x1: -850, z0: 2752, z1: 2812 };
export const HALL: Rect = { x0: -934, x1: -866, z0: 2690, z1: 2746 };
export const GARDEN: Rect = { x0: -838, x1: -806, z0: 2664, z1: 2812 };
export const POOL: Rect = { x0: -829, x1: -815, z0: 2706, z1: 2772 };
export const QUAY: Rect = { x0: -972, x1: -828, z0: 2884, z1: 2908 };
export const QUAY_Y = PLAIN_Y + 0.35;
export const AVENUE_HALF = 8;
export const AVENUE_Y = PLAIN_Y + 0.32;

/** The two quarters of houses. */
export const QUARTERS: readonly Rect[] = [
  { x0: -1196, x1: -1016, z0: 2628, z1: 2872 },
  { x0: -784, x1: -604, z0: 2628, z1: 2872 },
];

/** Open level ground before the palace wall, west of the avenue, where the people gather (20:59). */
export const SQUARE: Rect = { x0: -994, x1: -914, z0: 2824, z1: 2873 };
/** Where the tower of 28:38 is being built, east of the houses. */
export const TOWER: XZ = { x: -556, z: 2806 };

/** Side of the river's water nearest the city, at a given x. */
export const bankZ = (x: number): number => riverZ(x) - RIVER_HALF_WIDTH;

/** Height people stand on in and around the city. */
export function cityFloor(ground: number, x: number, z: number): number {
  if (within(QUAY, x, z)) return Math.max(ground, QUAY_Y);
  // As far as the paving reaches; from its edge one steps down onto the ramp.
  if (within(PRECINCT, x, z, 3)) return FLOOR_Y;
  if (Math.abs(x - AXIS_X) < AVENUE_HALF - 1 && z >= PRECINCT.z1 && z < QUAY.z0) {
    // The ramp up to the gate, then the paving.
    return Math.max(AVENUE_Y, FLOOR_Y - ((z - PRECINCT.z1) / 17) * 1.75);
  }
  return ground;
}

/** 0..1: how trodden the ground is, in the streets and around the walls. */
export function trodden(x: number, z: number): number {
  let d = Infinity;
  for (const r of [...QUARTERS, PRECINCT, SQUARE]) d = Math.min(d, Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1));
  d = Math.min(d, Math.hypot(x - TOWER.x, z - TOWER.z) - 34);
  // The road between the city and the river.
  if (x > QUARTERS[0].x0 && x < QUARTERS[1].x1) d = Math.min(d, Math.abs(z - 2878) - 3.5);
  return d < 2 ? 1 : d > 9 ? 0 : 1 - (d - 2) / 7;
}

export function inCity(x: number, z: number, margin = 0): boolean {
  return within(PRECINCT, x, z, margin) || within(QUAY, x, z, margin) || within(SQUARE, x, z, margin) || Math.hypot(x - TOWER.x, z - TOWER.z) < 36 + margin || QUARTERS.some((q) => within(q, x, z, margin)) || (Math.abs(x - AXIS_X) < AVENUE_HALF + 2 + margin && z > PRECINCT.z1 && z < QUAY.z1);
}

const STREET = 4.6;
const BLOCK_X = 32;
const BLOCK_Z = 36;

/** Middle lines of the streets of a quarter, for people to walk along. */
export function streetsOf(q: Rect): { xs: number[]; zs: number[] } {
  const xs: number[] = [];
  const zs: number[] = [];
  for (let x = q.x0; x <= q.x1 + 1; x += BLOCK_X + STREET) xs.push(x - STREET / 2);
  for (let z = q.z0; z <= q.z1 + 1; z += BLOCK_Z + STREET) zs.push(z - STREET / 2);
  return { xs, zs };
}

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

let cache: { houses: Building[]; yards: XZ[] } | null = null;

/** Houses close together along narrow streets; `yards` are open spots where trees stand. */
export function cityHouses(ground: (x: number, z: number) => number): { houses: readonly Building[]; yards: readonly XZ[] } {
  if (cache) return cache;
  const rng = createRng(31415);
  const houses: Building[] = [];
  const yards: XZ[] = [];
  const put = (x: number, z: number, w: number, d: number, side: 0 | 2, compound: boolean): void => {
    const b: Building = { id: houses.length, kind: compound ? 'compound' : 'house', x, z, rot: (rng() - 0.5) * 0.05, w, d, baseY: 0, rooms: [], walls: [], doorSide: side, doorOffset: (rng() - 0.5) * Math.max(0, w - 3.2) * 0.6, seed: rng() };
    if (compound) {
      const rh = 3 + rng() * 0.9;
      const depth = 3.6 + rng() * 1.2;
      b.walls = walls(w, d, 2.4 + rng() * 0.6, 0.5, side, b.doorOffset, 1.6);
      b.rooms.push(roomAlong((side + 2) % 4, w, d, 0.5, depth, rh));
      if (rng() < 0.55) b.rooms.push(roomAlong((side + (rng() < 0.5 ? 1 : 3)) % 4, w, d, 0.5, 3.2 + rng(), rh - 0.3, depth));
    } else {
      const tall = rng();
      b.rooms.push({ lx: 0, lz: 0, w, d, h: 3 + rng() * 1.1 + (tall < 0.3 ? 2.9 : 0) + (tall < 0.06 ? 2.8 : 0) });
    }
    b.baseY = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ground(x + (i * w) / 2, z + (j * d) / 2))) - 0.2;
    houses.push(b);
  };
  for (const q of QUARTERS) {
    for (let bx = q.x0; bx + BLOCK_X <= q.x1 + 1; bx += BLOCK_X + STREET) {
      for (let bz = q.z0; bz + BLOCK_Z <= q.z1 + 1; bz += BLOCK_Z + STREET) {
        if (rng() < 0.06) {
          for (let i = 0; i < 5; i++) yards.push({ x: bx + 4 + rng() * (BLOCK_X - 8), z: bz + 4 + rng() * (BLOCK_Z - 8) });
          continue;
        }
        // Three rows: fronts on the north and the south street, and a row between them.
        const rows: Array<[number, number, 0 | 2]> = [[bz + 5.6, 10.6, 0], [bz + BLOCK_Z / 2, 11, rng() < 0.5 ? 0 : 2], [bz + BLOCK_Z - 5.6, 10.6, 2]];
        for (const [z, deep, side] of rows) {
          let x = bx;
          while (x < bx + BLOCK_X - 6) {
            const compound = rng() < 0.34;
            const w = Math.min(compound ? 11 + rng() * 4 : 6.4 + rng() * 3, bx + BLOCK_X - x);
            const d = compound ? deep - rng() * 0.8 : Math.min(deep, 5.6 + rng() * 3.2);
            if (w < 5) break;
            if (rng() < 0.05) yards.push({ x: x + w / 2, z });
            else put(x + w / 2, z + (side === 0 ? -1 : 1) * ((deep - d) / 2) * 0.9, w - 0.25, d, side, compound && w > 9.5);
            x += w + 0.1;
          }
        }
      }
    }
  }
  cache = { houses, yards };
  return cache;
}

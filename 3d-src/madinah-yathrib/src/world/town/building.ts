/** A house or a walled courtyard with rooms, before it becomes geometry. */
import type { QualityLevel } from '../../core/types';

export interface Block {
  lx: number;
  lz: number;
  w: number;
  d: number;
  h: number;
  /** Where its door opens, if that is fixed: side, and offset along the building's axis. */
  door?: { side: Side; at: number };
}

export type Side = 0 | 1 | 2 | 3;
export type Roof = 'flat' | 'dome' | 'gable';

export interface Building {
  id: number;
  /** Set for a house that is known by name. */
  name?: string;
  /** The quarter it stands in. */
  quarter?: string;
  /** `tent`: goat-hair cloth on poles; `tower`: a tower-house of stone below and mud brick above. */
  kind: 'house' | 'compound' | 'tent' | 'tower';
  /** Walls and roof under pale plaster, or the undyed cloth of light goats. */
  pale?: boolean;
  /** A house of the great families: finer plaster. */
  fine?: boolean;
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
  doorSide: Side;
  doorOffset: number;
  seed: number;
  roof: Roof;
  /** How finely it is built: houses the visitor walks past, or a distant quarter. */
  detail: QualityLevel;
}

export function toWorld(b: Pick<Building, 'x' | 'z' | 'rot'>, lx: number, lz: number): [number, number] {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  return [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
}

/** Walls of a courtyard, with a gap for the gate. */
function courtyardWalls(w: number, d: number, h: number, t: number, side: number, offset: number, door: number): Block[] {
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

export interface HouseSpec {
  x: number;
  z: number;
  rot: number;
  w: number;
  d: number;
  side: Side;
  compound: boolean;
  /** Storeys of a plain house. */
  storeys: number;
  roof: Roof;
  detail: QualityLevel;
}

/** Fits a building to the ground it stands on. */
export function makeBuilding(id: number, s: HouseSpec, ground: (x: number, z: number) => number, rng: () => number): Building {
  const front = s.side % 2 === 0 ? s.w : s.d;
  const b: Building = {
    id, kind: s.compound ? 'compound' : 'house', x: s.x, z: s.z, rot: s.rot, w: s.w, d: s.d, baseY: 0, rooms: [], walls: [], doorSide: s.side,
    doorOffset: (rng() - 0.5) * Math.max(0, front - 3.2) * 0.6, seed: rng(), roof: s.roof, detail: s.detail,
  };
  const ys = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([i, j]) => ground(...toWorld(b, (i * s.w) / 2, (j * s.d) / 2)));
  const low = Math.min(...ys);
  // On a slope the uphill side still needs room for its door.
  const slope = Math.max(...ys) - low;
  b.baseY = low - 0.2;
  if (s.compound) {
    const rh = 3 + rng() * 0.9 + slope * 0.85;
    const depth = 3.6 + rng() * 1.2;
    b.walls = courtyardWalls(s.w, s.d, 2.4 + rng() * 0.6 + slope * 0.85, 0.5, s.side, b.doorOffset, 1.6);
    b.rooms.push(roomAlong((s.side + 2) % 4, s.w, s.d, 0.5, depth, rh));
    if (rng() < 0.55) {
      const wing = roomAlong((s.side + (rng() < 0.5 ? 1 : 3)) % 4, s.w, s.d, 0.5, 3.2 + rng(), rh - 0.3, depth);
      // A small yard has no space for a second room.
      if (Math.min(wing.w, wing.d) > 2.4) b.rooms.push(wing);
    }
  } else {
    b.rooms.push({ lx: 0, lz: 0, w: s.w, d: s.d, h: 3 + rng() * 0.9 + (s.storeys - 1) * 2.8 + slope * 0.85 });
  }
  return b;
}

export interface TowerSpec {
  x: number;
  z: number;
  rot: number;
  w: number;
  d: number;
  h: number;
  side: Side;
}

/** An utum: a square tower-house with one small door, in which a clan was safe. */
export function makeTower(id: number, s: TowerSpec, ground: (x: number, z: number) => number, rng: () => number): Building {
  const b: Building = {
    id, kind: 'tower', x: s.x, z: s.z, rot: s.rot, w: s.w, d: s.d, baseY: 0, rooms: [], walls: [], doorSide: s.side,
    doorOffset: (rng() - 0.5) * s.w * 0.4, seed: rng(), roof: 'flat', detail: 'low',
  };
  const ys = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([i, j]) => ground(...toWorld(b, (i * s.w) / 2, (j * s.d) / 2)));
  b.baseY = Math.min(...ys) - 0.2;
  b.rooms.push({ lx: 0, lz: 0, w: s.w, d: s.d, h: s.h + Math.max(...ys) - Math.min(...ys) });
  return b;
}

/** Which corner of a plan is open ground, and how much of its width and depth (0..1). */
export interface Notch {
  sx: 1 | -1;
  sz: 1 | -1;
  a: number;
  b: number;
}

/** A house around a corner yard: two wings, and a wall with a gate that closes the yard. */
export function makeCornerHouse(id: number, s: HouseSpec, n: Notch, ground: (x: number, z: number) => number, rng: () => number): Building {
  const b = makeBuilding(id, { ...s, compound: false }, ground, rng);
  const h = b.rooms[0].h;
  const t = 0.45;
  const [yw, yd] = [s.w * n.a, s.d * n.b];
  b.kind = 'compound';
  // The long wing runs along the whole width, the short one beside the yard.
  b.rooms = [
    { lx: 0, lz: (-n.sz * yd) / 2, w: s.w, d: s.d - yd, h, door: { side: n.sz > 0 ? 2 : 0, at: n.sx * (s.w / 2 - yw / 2) } },
    { lx: (-n.sx * yw) / 2, lz: n.sz * (s.d / 2 - yd / 2), w: s.w - yw, d: yd + 0.1, h: h - 0.35, door: { side: n.sx > 0 ? 1 : 3, at: n.sz * (s.d / 2 - yd / 2) } },
  ];
  const wall = 2 + rng() * 0.5;
  const gate = 1.5;
  const mid = n.sx * (s.w / 2 - yw / 2);
  b.doorSide = n.sz > 0 ? 2 : 0;
  b.doorOffset = mid;
  const lz = n.sz * (s.d / 2 - t / 2);
  const part = (yw - gate) / 2;
  b.walls = [
    { lx: n.sx * (s.w / 2 - t / 2), lz: n.sz * (s.d / 2 - yd / 2), w: t, d: yd - t, h: wall },
    { lx: mid - gate / 2 - part / 2, lz, w: part, d: t, h: wall },
    { lx: mid + gate / 2 + part / 2, lz, w: part, d: t, h: wall },
  ];
  return b;
}

/** Highest point of a building above the ground it stands on. */
export function buildingTop(b: Building): number {
  return b.baseY + Math.max(...b.rooms.map((r) => r.h)) + (b.roof === 'flat' ? 0.5 : Math.min(b.w, b.d) * 0.4);
}

/**
 * Medina, block by block: the houses, towers, gardens and yards of the map of "Madinah
 * (Yathrib)" (./yathrib/plan.ts). What is drawn (settlement/Town.ts) and what one
 * is stopped by (controls/Collision.ts) are the same blocks. Pure, no three.js.
 *
 * No plan of the town is given by the sources: which quarter lay where follows them, each
 * house, wall and palm is reconstruction. The houses of Banu al-Nadir still stand (they
 * left some months after Uhud), and the mosque is not shown: its ground is left open.
 */
import { createRng } from '../core/noise';
import { type Placement, here, insideWalkArea, once, outsideWalkArea } from './layout';
import { GARDENS as MAP_GARDENS, HOUSES as MAP_HOUSES, QUARTERS, RUINS, TOWERS } from './yathrib/plan';

/** One box: its middle, its size, its lowest and highest height. */
export interface Block {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
  y0: number;
  y1: number;
  tone: Tone;
  /** 0.8..1.2 how light it is. */
  shade: number;
  /** Whether it stops anybody (not: doors, windows and what is out of reach). */
  solid: boolean;
}
export type Tone = 'mud' | 'pale' | 'stone' | 'wood' | 'dark' | 'frond';

export interface HouseDef {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
  /** The door is on its +z, turned by this about its middle. */
  rot: number;
  storeys: 1 | 2;
  /** Depth of its walled yard before the door; 0 without one. */
  yard: number;
  seed: number;
  quarter: string;
  /** Near enough to be walked to. */
  near: boolean;
}

/** The turn of a building whose door is on side 0..3 (-z, +x, +z, -x of its own axes), so that the door is on its +z. */
const doorTurn = (rot: number, side: number): number => rot + [Math.PI, Math.PI / 2, 0, -Math.PI / 2][side];
/** Within this of the land one can walk over, everything is built in full and solid (m). */
const NEAR = 30;

export const medinaHouses = (): HouseDef[] =>
  once('houses', () =>
    [...MAP_HOUSES, ...RUINS].map(([mx, mz, w, d, rot, h, walled, quarter, side], i): HouseDef => {
      const [x, z] = here([mx, mz]);
      const turn = doorTurn(rot, side);
      const [wide, deep] = side % 2 ? [d, w] : [w, d];
      // A dwelling with a yard: the rooms at the back, the yard before them.
      const body = walled ? Math.min(8, Math.max(4.4, deep * 0.5)) : deep;
      const back = (deep - body) / 2;
      return {
        x: x - Math.sin(turn) * back,
        z: z - Math.cos(turn) * back,
        halfX: wide / 2,
        halfZ: body / 2,
        rot: turn,
        storeys: h > 5 ? 2 : 1,
        yard: walled ? deep - body : 0,
        seed: (i * 7919 + 13) % 1000003,
        quarter: QUARTERS[quarter] ?? 'nadir',
        near: outsideWalkArea(x, z) < NEAR,
      };
    }),
  );

interface Garden {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
  gate: number;
  near: boolean;
}
const gardens = (): Garden[] =>
  once('gardens', () =>
    MAP_GARDENS.map(([mx, mz, w, d, rot, gate]) => {
      const [x, z] = here([mx, mz]);
      return { x, z, w, d, rot, gate, near: outsideWalkArea(x, z) < NEAR };
    }),
  );

type Ground = (x: number, z: number) => number;
type Add = (at: { x: number; z: number; rot: number }, lx: number, lz: number, w: number, d: number, y0: number, y1: number, tone: Tone, shade: number, solid?: boolean) => void;

const adder =
  (out: Block[]): Add =>
  (at, lx, lz, w, d, y0, y1, tone, shade, solid = false) => {
    const c = Math.cos(at.rot);
    const s = Math.sin(at.rot);
    out.push({ x: at.x + lx * c + lz * s, z: at.z - lx * s + lz * c, w, d, rot: at.rot, y0, y1, tone, shade, solid });
  };

/** The lowest ground under the corners of a building. */
const footing = (g: Ground, at: { x: number; z: number; rot: number }, hx: number, hz: number): number => {
  const c = Math.cos(at.rot);
  const s = Math.sin(at.rot);
  return Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => g(at.x + i * hx * c + j * hz * s, at.z - i * hx * s + j * hz * c)));
};

function house(h: HouseDef, g: Ground, add: Add): void {
  const rng = createRng(h.seed);
  const y = footing(g, h, h.halfX, h.halfZ);
  const H = 2.9 * h.storeys + 0.3;
  const low = h.storeys === 2 ? 3.2 : H;
  const shade = 0.9 + rng() * 0.2;
  const W = h.halfX * 2;
  const D = h.halfZ * 2;
  add(h, 0, 0, W, D, y - 0.8, y + low, 'mud', shade, h.near);
  // The edge of the roof.
  for (const [lx, lz, w, d] of [[0, -h.halfZ + 0.15, W, 0.3], [0, h.halfZ - 0.15, W, 0.3], [-h.halfX + 0.15, 0, 0.3, D - 0.6], [h.halfX - 0.15, 0, 0.3, D - 0.6]] as const) {
    if (h.near) add(h, lx, lz, w, d, y + low, y + low + 0.55, 'mud', shade * 0.96, true);
  }
  // The upper rooms, set back.
  if (h.storeys === 2) add(h, -h.halfX * 0.25, -h.halfZ * 0.2, W * 0.56, D * 0.6, y + low, y + low + 2.7, 'mud', shade, h.near);
  const doorX = (rng() - 0.5) * h.halfX;
  const windowX = doorX + (doorX > 0 ? -1.8 : 1.8);
  if (h.near) {
    add(h, doorX, h.halfZ + 0.02, 1, 0.08, y - 0.2, y + 2, 'wood', 0.8 + rng() * 0.3);
    add(h, windowX, h.halfZ + 0.01, 0.5, 0.06, y + 1.7, y + 2.15, 'dark', 1);
    // Beams of palm trunks stand out under the roof.
    const n = Math.max(2, Math.round(h.halfX * 0.9));
    for (let i = 0; i < n; i++) add(h, -h.halfX + ((i + 0.5) / n) * W, h.halfZ + 0.2, 0.16, 0.5, y + low - 0.43, y + low - 0.27, 'wood', 0.9, true);
  } else {
    add(h, doorX, h.halfZ + 0.02, 1.2, 0.08, y - 0.2, y + 2, 'dark', 1);
  }
  if (h.yard < 1.5) return;
  const tall = 1.7;
  const wall = (lx: number, lz: number, w: number, d: number): void => {
    const c = Math.cos(h.rot);
    const s = Math.sin(h.rot);
    const at = g(h.x + lx * c + lz * s, h.z - lx * s + lz * c);
    add(h, lx, lz, w, d, at - 0.6, at + tall, 'mud', shade * 0.94, h.near);
  };
  for (const side of [-1, 1]) {
    wall(side * (h.halfX - 0.15), h.halfZ + h.yard / 2, 0.3, h.yard);
    wall(side * h.halfX * 0.6, h.halfZ + h.yard, h.halfX * 0.8, 0.3);
  }
  // A roof of palm leaves on four posts.
  if (h.near && h.seed % 2 === 0 && h.yard > 3.4 && h.halfX > 2.8) {
    const [cx, cz] = [-h.halfX * 0.4, h.halfZ + 2];
    const at = g(h.x, h.z);
    for (const i of [-1.3, 1.3]) for (const j of [-1, 1]) add(h, cx + i, cz + j, 0.15, 0.15, at - 0.4, at + 2.4, 'wood', 1, true);
    add(h, cx, cz, 3, 2.4, at + 2.39, at + 2.51, 'frond', 0.9 + rng() * 0.2, true);
  }
}

/** A fortified house (utum): a stone tower with battlements, slits for windows and a door reached by steps. */
function tower(at: { x: number; z: number; rot: number }, half: number, height: number, near: boolean, seed: number, g: Ground, add: Add): void {
  const rng = createRng(seed);
  const y = footing(g, at, half, half);
  const shade = 0.92 + rng() * 0.14;
  add(at, 0, 0, half * 2, half * 2, y - 1, y + height * 0.6, 'stone', shade, near);
  add(at, 0, 0, half * 1.88, half * 1.88, y + height * 0.6, y + height, 'stone', shade, near);
  for (let i = 0; i < 4; i++) {
    for (let k = -2; k <= 2; k++) {
      const [along, out] = [k * half * 0.36, (i < 2 ? -1 : 1) * half * 0.82];
      const [lx, lz] = i % 2 ? [out, along] : [along, out];
      add(at, lx, lz, half * 0.2, half * 0.2, y + height, y + height + 0.8, 'stone', shade, near);
    }
  }
  add(at, 0, half + 0.02, 1.1, 0.12, y + 0.65, y + 2.55, 'wood', 0.9);
  if (!near) return;
  for (let s = 0; s < 3; s++) add(at, 0, half + 0.45 + (2 - s) * 0.45, 1.6, 0.45, y - 0.4, y + 0.2 + s * 0.22, 'stone', shade * 0.95, true);
  for (const [lx, up, lz] of [[0, 0.5, -1], [0.4, 0.75, 1], [-1, 0.45, 0], [1, 0.55, 0]] as const) {
    add(at, lx === 0.4 ? lx * half : lx * (half + 0.01), lz * (half + 0.01), lx % 1 === 0 && lx ? 0.06 : 0.32, lz ? 0.06 : 0.32, y + height * up - 0.35, y + height * up + 0.35, 'dark', 1);
  }
}

/** The wall around a garden, with a gap for its gate, in lengths that follow the ground. */
function gardenWall(q: Garden, g: Ground, add: Add): void {
  const shade = 0.86 + ((Math.abs(Math.round(q.x + q.z)) % 5) / 5) * 0.16;
  for (let side = 0; side < 4; side++) {
    const flat = side % 2 === 0;
    const long = flat ? q.w : q.d;
    const off = ((flat ? q.d : q.w) / 2) * (side === 1 || side === 2 ? 1 : -1);
    const gap = q.gate === side ? 1.4 : 0;
    for (const [from, to] of gap ? [[-long / 2, -gap], [gap, long / 2]] : [[-long / 2, long / 2]]) {
      const n = Math.max(1, Math.round((to - from) / (q.near ? 9 : 26)));
      const step = (to - from) / n;
      for (let i = 0; i < n; i++) {
        const along = from + (i + 0.5) * step;
        const [lx, lz] = flat ? [along, off] : [off, along];
        const c = Math.cos(q.rot);
        const s = Math.sin(q.rot);
        const y = g(q.x + lx * c + lz * s, q.z - lx * s + lz * c);
        add(q, lx, lz, flat ? step + 0.02 : 0.42, flat ? 0.42 : step + 0.02, y - 0.7, y + 1.55, 'mud', shade, q.near);
      }
    }
  }
}

export interface Part {
  /** A quarter, or the gardens of a square of land. */
  id: string;
  near: boolean;
  blocks: Block[];
}

/** Everything that is built in Medina, part by part, on the ground as it is drawn. */
export function town(ground: Ground): Part[] {
  const parts = new Map<string, Part>();
  const part = (name: string, near: boolean): Add => {
    const id = `${name}${near ? '' : ' far'}`;
    let p = parts.get(id);
    if (!p) parts.set(id, (p = { id, near, blocks: [] }));
    return adder(p.blocks);
  };
  for (const h of medinaHouses()) house(h, ground, part(h.quarter, h.near));
  TOWERS.forEach(([mx, mz, w, d, rot, height, quarter, side], i) => {
    const [x, z] = here([mx, mz]);
    const near = outsideWalkArea(x, z) < NEAR;
    tower({ x, z, rot: doorTurn(rot, side) }, (w + d) / 4, height, near, 301 + i, ground, part(quarter, near));
  });
  for (const q of gardens()) gardenWall(q, ground, part(`gardens ${Math.floor(q.x / 700)} ${Math.floor(q.z / 700)}`, q.near));
  return [...parts.values()];
}

/** The date palms in the gardens of the map, in rows. */
export function palmPlacements(scale: number): Placement[] {
  return once(`palm:${scale}`, (): Placement[] => {
    const rng = createRng(1501);
    const out: Placement[] = [];
    for (const q of gardens()) {
      const c = Math.cos(q.rot);
      const s = Math.sin(q.rot);
      const step = (q.near ? 6.4 : 7.8) + rng() * 0.8;
      const skip = 1 - (q.near ? 0.9 : 0.8) * Math.min(1, 0.3 + 0.7 * scale);
      const [across, along] = [q.w - 8, q.d - 8];
      for (let u = -across / 2; u <= across / 2; u += step) {
        for (let v = -along / 2; v <= along / 2; v += step) {
          const lx = u + (rng() - 0.5) * 1.6;
          const lz = v + (rng() - 0.5) * 1.6;
          const p = { x: q.x + lx * c + lz * s, z: q.z - lx * s + lz * c, rot: rng() * Math.PI * 2, scale: 0.72 + rng() * 0.4 };
          if (rng() >= skip) out.push(p);
        }
      }
    }
    return out;
  });
}

/** Whether one can come near a plant: only there it has to stop anybody. */
export const inReach = (p: { x: number; z: number }): boolean => insideWalkArea(p.x, p.z) || outsideWalkArea(p.x, p.z) < NEAR;

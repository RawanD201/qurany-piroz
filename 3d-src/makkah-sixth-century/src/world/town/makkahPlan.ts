/**
 * Makkah's houses, tents and yard walls, one by one where the traced map shows them
 * (../makkahMap.ts). The plan of each is the map's; its doors, storeys and everything
 * about it are an ARTISTIC RECONSTRUCTION. Nobody built as high as the Kaaba. (Al-Azraqi
 * also reports that people once built round houses out of respect for it, until Humayd
 * ibn Zuhayr built the first square one; the map draws nearly all of them with corners.)
 */
import { mulberry32 } from '../../core/math';
import type { QualityLevel } from '../../core/types';
import { KAABA } from '../layout';
import { makkahLane } from '../makkahGround';
import { CEMETERY_ROWS, HOUSE_ROWS, WALL_ROWS } from '../makkahMap';
import { terrainHeight } from '../terrainHeight';
import { buildingTop, makeBuilding, makeCornerHouse, type Building, type HouseSpec, type Side } from './building';

const FINER: Record<QualityLevel, readonly QualityLevel[]> = {
  low: ['medium', 'low', 'low'],
  medium: ['medium', 'low', 'low'],
  high: ['high', 'medium', 'low'],
};

/** How much the ground climbs under a building. */
function climb(x: number, z: number, r: number): number {
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i < 8; i++) {
    const h = terrainHeight(x + Math.cos((i * Math.PI) / 4) * r, z + Math.sin((i * Math.PI) / 4) * r);
    lo = Math.min(lo, h);
    hi = Math.max(hi, h);
  }
  return hi - lo;
}

/** Houses that the map draws against the foot of a mountain stand just before its slope. */
function offTheRock<T extends { x: number; z: number; w: number; d: number }>(p: T): T | null {
  const r = Math.hypot(p.w, p.d) * 0.42;
  let [x, z] = [p.x, p.z];
  for (let i = 0; i < 9; i++) {
    if (climb(x, z, r) < 2.6) return i ? { ...p, x, z } : p;
    const [gx, gz] = [terrainHeight(x + 4, z) - terrainHeight(x - 4, z), terrainHeight(x, z + 4) - terrainHeight(x, z - 4)];
    const l = Math.hypot(gx, gz) || 1;
    x -= (gx / l) * 2.2;
    z -= (gz / l) * 2.2;
  }
  return climb(x, z, r) < 4.5 ? { ...p, x, z } : null;
}

/** Houses and other places that the map names, by their middle. */
export const MAP_HOUSES: Record<string, readonly [number, number]> = {};

/** Every building of the map: `built` where there is ground for it. */
export const PLAN = HOUSE_ROWS.split('|').map((row) => {
  const [kind, x, z, w, d, rot, notch = '', name = ''] = row.split(',');
  const traced = { kind, x: +x, z: +z, w: +w, d: +d, rot: +rot, notch, name };
  const free = offTheRock(traced);
  const p = { ...(free ?? traced), built: !!free, moved: !!free && free !== traced };
  if (name && name !== '*') MAP_HOUSES[name] = [p.x, p.z];
  return p;
});

/** How deep two houses stand in each other. */
function overlap(a: (typeof PLAN)[number], b: (typeof PLAN)[number]): number {
  let least = Infinity;
  for (const r of [a.rot, a.rot + Math.PI / 2, b.rot, b.rot + Math.PI / 2]) {
    const [ux, uz] = [Math.cos(r), -Math.sin(r)];
    const half = (p: typeof a): number => (Math.abs(Math.cos(p.rot - r)) * p.w + Math.abs(Math.sin(p.rot - r)) * p.d) / 2;
    least = Math.min(least, half(a) + half(b) - Math.abs((a.x - b.x) * ux + (a.z - b.z) * uz));
  }
  return least;
}

// Where a house that was moved off the rock now stands in a neighbour, one of them gives way: never one with a name.
for (const a of PLAN) {
  if (!a.moved) continue;
  for (const b of PLAN) {
    if (a === b || !a.built || !b.built || overlap(a, b) < 0.6) continue;
    (a.name ? b : a).built = false;
  }
}

/** Whether another house of the map stands at a point. */
function builtOn(x: number, z: number, self: (typeof PLAN)[number]): boolean {
  for (const o of PLAN) {
    if (o === self || !o.built || Math.abs(o.x - x) > 16 || Math.abs(o.z - z) > 16) continue;
    const [dx, dz, c, q] = [x - o.x, z - o.z, Math.cos(o.rot), Math.sin(o.rot)];
    if (Math.abs(dx * c - dz * q) < o.w / 2 && Math.abs(dx * q + dz * c) < o.d / 2) return true;
  }
  return false;
}

export interface PlanOptions {
  /** Share of the farther houses that are built. */
  density: number;
  /** Radii within which houses are built finely, and rather finely. */
  near?: readonly [number, number];
}

export function makkahBuildings(level: QualityLevel, { density, near = [92, 165] }: PlanOptions): Building[] {
  const rng = mulberry32(1607);
  const out: Building[] = [];
  for (const p of PLAN) {
    const [keep, tall, turn] = [rng(), rng(), rng()];
    if (!p.built) continue;
    const far = Math.hypot(p.x, p.z);
    if (far > 200 && !p.name && keep > 0.35 + 0.65 * density) continue;
    // The door looks at the nearest lane, not into the wall of a neighbour.
    let side: Side = 0;
    let best = -Infinity;
    for (let s = 0; s < 4; s++) {
      const [lx, lz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][s];
      const reach = (s % 2 ? p.w : p.d) / 2;
      let open = 0.02 * ((s + Math.floor(turn * 4)) % 4);
      for (const more of [3, 7, 12]) {
        const [ox, oz] = [lx * (reach + more), lz * (reach + more)];
        const [c, q] = [Math.cos(p.rot), Math.sin(p.rot)];
        open += makkahLane(p.x + ox * c + oz * q, p.z - ox * q + oz * c) / more;
      }
      const [ox, oz] = [lx * (reach + 1.1), lz * (reach + 1.1)];
      const [c, q] = [Math.cos(p.rot), Math.sin(p.rot)];
      if (builtOn(p.x + ox * c + oz * q, p.z - ox * q + oz * c, p)) open -= 10;
      if (open > best) [best, side] = [open, s as Side];
    }
    const detail = FINER[level][far < near[0] ? 0 : far < near[1] || (p.name && p.name !== '*') ? 1 : 2];
    const small = Math.min(p.w, p.d);
    const home = p.kind === 'h' || p.kind === 'p';
    const compound = home && !p.notch && small > 10.4;
    const spec: HouseSpec = { x: p.x, z: p.z, rot: p.rot, w: p.w, d: p.d, side, compound, storeys: !compound && small < 10 && tall < (p.name ? 0.7 : 0.16) ? 2 : 1, roof: 'flat', detail };
    let b: Building;
    if (p.kind === 'h' && p.notch && small > 6.4) {
      const [corner, a, c] = [...p.notch].map(Number);
      b = makeCornerHouse(out.length, { ...spec, storeys: 1 }, { sx: corner & 1 ? 1 : -1, sz: corner & 2 ? 1 : -1, a: Math.min(0.62, a / 10), b: Math.min(0.62, c / 10) }, terrainHeight, rng);
    } else b = makeBuilding(out.length, home ? spec : { ...spec, compound: false, storeys: 1 }, terrainHeight, rng);
    if (p.kind === 't' || p.kind === 'u') b.kind = 'tent';
    if (p.kind === 'p' || p.kind === 'u') b.pale = true;
    if (p.name) b.fine = true;
    if (p.name && p.name !== '*') b.name = p.name;
    // Nobody built as high as the Kaaba.
    if (far < 200 && buildingTop(b) - terrainHeight(p.x, p.z) > KAABA.height - 2) for (const r of b.rooms) r.h = Math.min(r.h, 6.4);
    out.push(b);
  }
  return out;
}

const lines = (rows: string): Array<Array<[number, number]>> => rows.split('|').map((r) => r.split(' ').map((p) => p.split(',').map(Number) as [number, number]));

/** Corners of the walls around yards, and of the wall around the graves. */
export const YARD_WALLS = lines(WALL_ROWS);
export const CEMETERY_WALLS = lines(CEMETERY_ROWS);

/** Straight pieces no longer than `most` metres, each on its own ground. */
export function wallPieces(walls: ReadonlyArray<ReadonlyArray<readonly [number, number]>>, most: number): Array<{ x: number; z: number; len: number; yaw: number }> {
  const out: Array<{ x: number; z: number; len: number; yaw: number }> = [];
  for (const w of walls) {
    for (let i = 0; i < w.length - 1; i++) {
      const [[ax, az], [bx, bz]] = [w[i], w[i + 1]];
      const l = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.ceil(l / most));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        out.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, len: l / n, yaw: Math.atan2(-(bz - az), bx - ax) });
      }
    }
  }
  return out;
}

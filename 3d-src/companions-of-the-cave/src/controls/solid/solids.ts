/**
 * Everything solid in the open, with its heights: buildings while they stand, plants as large as
 * they are in the current year, upright or fallen, and rocks. The visitor and every camera ask here.
 */
import { smoothstep } from '../../core/math';

type V3 = readonly [number, number, number];

/** A round trunk or branch from one end to the other, or a lump of leaves (a plant's own measures, full-grown). */
export type PlantPart = { kind: 'rod'; a: V3; b: V3; r: number } | { kind: 'lump'; at: V3; half: V3 };

/** A plant's life; the vertex shader of Vegetation draws the same. */
export interface Life {
  born: number;
  died: number;
  /** Years until it is full-grown. */
  maturity: number;
  /** Which way it falls when it dies (radians). */
  falls: number;
}

export type Solid = {
  /** Years in which a building was built and in which it was gone, and the height it rises from. */
  years?: { born: number; gone: number; base: number };
} & (
  | { kind: 'rect'; x: number; z: number; y0: number; y1: number; hw: number; hd: number; rot: number }
  | { kind: 'circle'; x: number; z: number; y0: number; y1: number; r: number }
  /** A rock of any turn; `axes`: where its own three axes point. */
  | { kind: 'lump'; at: V3; half: V3; axes: readonly number[] }
  | { kind: 'plant'; at: V3; rot: number; scale: number; life: Life; parts: readonly PlantPart[] }
);

const CELL = 8;
const key = (i: number, j: number): number => (i + 4096) * 8192 + j + 4096;
const sq = (v: number): number => v * v;
/** Smaller than this, a plant is no more than grass (part of its full size). */
const SPROUT = 0.08;

/** How far a building has risen in a year (0..1). */
export function risen(years: { born: number; gone: number }, year: number): number {
  return smoothstep(years.born, years.born + 3, year) * (1 - smoothstep(years.gone, years.gone + 4, year));
}

function toRect(o: { x: number; z: number; hw: number; hd: number; rot: number }, x: number, z: number): number {
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const dx = x - o.x;
  const dz = z - o.z;
  return sq(Math.max(Math.abs(dx * c - dz * s) - o.hw, 0)) + sq(Math.max(Math.abs(dx * s + dz * c) - o.hd, 0));
}

function toLump(x: number, y: number, z: number, half: V3): number {
  const k = Math.hypot(x / half[0], y / half[1], z / half[2]);
  return k <= 1 ? 0 : sq(Math.hypot(x, y, z) * (1 - 1 / k));
}

function toPart(o: PlantPart, x: number, y: number, z: number): number {
  if (o.kind === 'lump') return toLump(x - o.at[0], y - o.at[1], z - o.at[2], o.half);
  const { a, b } = o;
  const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz)));
  return sq(Math.max(0, Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - o.r));
}

/** Square of the distance from a point to a plant in a year; Infinity while there is none. */
function toPlant(o: Extract<Solid, { kind: 'plant' }>, year: number, x: number, y: number, z: number): number {
  const { born, died, maturity, falls } = o.life;
  if (year < born || year > died + 7) return Infinity;
  const decay = 1 - smoothstep(died + 2, died + 7, year);
  const grown = (0.06 + 0.94 * Math.pow(smoothstep(0, maturity, year - born), 0.8)) * decay;
  if (grown < SPROUT) return Infinity;
  // The point is taken to where it would be if the plant were full-grown and upright.
  const size = grown * o.scale;
  const [dx, dy, dz] = [x - o.at[0], y - o.at[1], z - o.at[2]];
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  let lx = (dx * c - dz * s) / size;
  let ly = dy / size + ((1 - decay) * 0.6) / grown;
  let lz = (dx * s + dz * c) / size;
  if (year > died) {
    const fall = -1.45 * smoothstep(died, died + 1.2, year);
    const [ax, az] = [Math.cos(falls), Math.sin(falls)];
    const [cf, sf] = [Math.cos(fall), Math.sin(fall)];
    const along = (ax * lx + az * lz) * (1 - cf);
    [lx, ly, lz] = [lx * cf - az * ly * sf + ax * along, ly * cf + (az * lx - ax * lz) * sf, lz * cf + ax * ly * sf + az * along];
  }
  let least = Infinity;
  for (const p of o.parts) least = Math.min(least, toPart(p, lx, ly, lz));
  return least * size * size;
}

/** Square of the distance from a point to a solid in a year; 0 within it, Infinity where it is not there. */
export function apart(o: Solid, year: number, x: number, y: number, z: number): number {
  if (o.kind === 'plant') return toPlant(o, year, x, y, z);
  if (o.kind === 'lump') {
    const { at, half, axes } = o;
    const [dx, dy, dz] = [x - at[0], y - at[1], z - at[2]];
    return toLump(dx * axes[0] + dy * axes[1] + dz * axes[2], dx * axes[3] + dy * axes[4] + dz * axes[5], dx * axes[6] + dy * axes[7] + dz * axes[8], half);
  }
  let { y0, y1 } = o;
  if (o.years) {
    const up = risen(o.years, year);
    if (up < 0.002) return Infinity;
    const { base } = o.years;
    [y0, y1] = [base + (y0 - base) * up, base + (y1 - base) * up];
  }
  const flat = o.kind === 'rect' ? toRect(o, x, z) : sq(Math.max(0, Math.hypot(x - o.x, z - o.z) - o.r));
  return flat + sq(Math.max(y0 - y, y - y1, 0));
}

/** Where it may be, seen from above, whatever the year. */
function spread(o: Solid): [x0: number, z0: number, x1: number, z1: number] {
  const around = (x: number, z: number, r: number): [number, number, number, number] => [x - r, z - r, x + r, z + r];
  switch (o.kind) {
    case 'rect':
      return around(o.x, o.z, Math.hypot(o.hw, o.hd));
    case 'circle':
      return around(o.x, o.z, o.r);
    case 'lump':
      return around(o.at[0], o.at[2], Math.max(...o.half));
    default: {
      // Upright, and lying where it falls.
      let wide = 0;
      let high = 0;
      for (const p of o.parts) {
        if (p.kind === 'lump') {
          wide = Math.max(wide, Math.hypot(p.at[0], p.at[2]) + Math.max(p.half[0], p.half[2]));
          high = Math.max(high, p.at[1] + p.half[1]);
        } else {
          for (const e of [p.a, p.b]) {
            wide = Math.max(wide, Math.hypot(e[0], e[2]) + p.r);
            high = Math.max(high, e[1] + p.r);
          }
        }
      }
      const c = Math.cos(o.rot);
      const s = Math.sin(o.rot);
      const [lx, lz] = [-Math.sin(o.life.falls) * high * o.scale, Math.cos(o.life.falls) * high * o.scale];
      const [tx, tz] = [o.at[0] + lx * c + lz * s, o.at[2] - lx * s + lz * c];
      const r = wide * o.scale;
      return [Math.min(o.at[0], tx) - r, Math.min(o.at[2], tz) - r, Math.max(o.at[0], tx) + r, Math.max(o.at[2], tz) + r];
    }
  }
}

export class Solids {
  private readonly grid = new Map<number, Solid[]>();

  constructor(private readonly year: () => number) {}

  add(list: readonly Solid[]): void {
    for (const o of list) {
      const [x0, z0, x1, z1] = spread(o);
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) {
        for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
          const at = this.grid.get(key(i, j));
          if (at) at.push(o);
          else this.grid.set(key(i, j), [o]);
        }
      }
    }
  }

  /** Whether a ball of radius `r` would touch something. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    const year = this.year();
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get(key(i, j));
        if (!list) continue;
        for (const o of list) {
          const d2 = apart(o, year, x, y, z);
          if (d2 < r * r || d2 === 0) return true;
        }
      }
    }
    return false;
  }

  /** Whether someone of radius `r` standing there, from `low` to `high`, would touch something. */
  blocks(x: number, z: number, r: number, low: number, high: number): boolean {
    const year = this.year();
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get(key(i, j));
        if (!list) continue;
        for (const o of list) {
          // Looked at from the knees to the head.
          for (let y = low; ; y += 0.3) {
            const h = Math.min(y, high);
            if (apart(o, year, x, h, z) < r * r) return true;
            if (h >= high) break;
          }
        }
      }
    }
    return false;
  }
}

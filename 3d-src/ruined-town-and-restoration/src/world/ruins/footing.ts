import type { Solid } from '../../controls/solid/solids';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type WallPiece, wallPieces } from '../layout';

/** Wall fragments, and the low ends of fallen beams, up to this height can be stepped over. */
export const STEP_OVER = 0.8;
/** One is up on a low wall as soon as one's body is over it. */
const REACH = 0.4;

/** A mound of rubble: half an egg on the ground. */
export interface Mound {
  x: number;
  y: number;
  z: number;
  rx: number;
  rz: number;
  h: number;
  turn: number;
}

const CELL = 6;
const key = (i: number, j: number): number => (i + 4096) * 8192 + j + 4096;

class Tops<T extends { x: number; z: number }> {
  private readonly grid = new Map<number, T[]>();

  constructor(list: readonly T[], reach: (o: T) => number) {
    for (const o of list) {
      const r = reach(o);
      for (let i = Math.floor((o.x - r) / CELL); i <= Math.floor((o.x + r) / CELL); i++) {
        for (let j = Math.floor((o.z - r) / CELL); j <= Math.floor((o.z + r) / CELL); j++) {
          const at = this.grid.get(key(i, j));
          if (at) at.push(o);
          else this.grid.set(key(i, j), [o]);
        }
      }
    }
  }

  at(x: number, z: number): readonly T[] | undefined {
    return this.grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
  }
}

type Slab = Extract<Solid, { kind: 'slab' | 'lump' }>;

/** Top of a fallen beam or slab within one's reach of (x, z); -Infinity beside it. */
function topOf({ at, half, axes }: Slab, x: number, z: number): number {
  let low = -Infinity;
  let high = Infinity;
  for (let i = 0; i < 3; i++) {
    const [ax, ay, az] = [axes[i * 3], axes[i * 3 + 1], axes[i * 3 + 2]];
    const room = half[i] + REACH * Math.hypot(ax, az);
    const off = (x - at[0]) * ax + (z - at[2]) * az;
    if (Math.abs(ay) < 1e-4) {
      if (Math.abs(off) > room) return -Infinity;
      continue;
    }
    const [p, q] = [(-room - off) / ay, (room - off) / ay];
    low = Math.max(low, Math.min(p, q));
    high = Math.min(high, Math.max(p, q));
  }
  return low < high ? at[1] + high : -Infinity;
}

/**
 * What one stands on at (x, z): the ground, a mound of rubble, a wall that is hardly there any more,
 * or a beam or slab of a fallen roof (`solids`) where it lies low.
 */
export function createFooting(grid: HeightGrid, mounds: readonly Mound[] = [], solids: readonly Solid[] = []): (x: number, z: number) => number {
  const low = new Tops<WallPiece>(wallPieces().filter((p) => p.h < STEP_OVER), (p) => Math.hypot(p.len, p.thick) / 2 + REACH);
  const heaps = new Tops<Mound>(mounds, (m) => Math.max(m.rx, m.rz));
  const slabs = solids.filter((o): o is Slab => o.kind === 'slab').map((o) => ({ ...o, x: o.at[0], z: o.at[2] }));
  const fallen = new Tops(slabs, (o) => Math.hypot(...o.half) + REACH);
  return (x, z) => {
    const g = sampleGrid(grid, x, z);
    let y = g;
    for (const p of low.at(x, z) ?? []) {
      if (p.base + p.h <= y) continue;
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      const dx = x - p.x;
      const dz = z - p.z;
      if (Math.abs(dx * c - dz * s) < p.len / 2 + REACH && Math.abs(dx * s + dz * c) < p.thick / 2 + REACH) y = p.base + p.h;
    }
    for (const m of heaps.at(x, z) ?? []) {
      const c = Math.cos(m.turn);
      const s = Math.sin(m.turn);
      const dx = x - m.x;
      const dz = z - m.z;
      const k = 1 - ((dx * c - dz * s) / m.rx) ** 2 - ((dx * s + dz * c) / m.rz) ** 2;
      if (k > 0) y = Math.max(y, m.y + m.h * Math.sqrt(k));
    }
    for (const o of fallen.at(x, z) ?? []) {
      const top = topOf(o, x, z);
      if (top > y && top < g + STEP_OVER) y = top;
    }
    return y;
  };
}

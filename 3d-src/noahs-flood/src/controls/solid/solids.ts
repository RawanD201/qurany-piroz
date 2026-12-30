/**
 * Many solid things of one place (the land, or the ark in its own space), kept as plain rows of
 * numbers in a grid. Whoever moves asks here first: the visitor, the story's camera, the people.
 */
import type { Obstacle } from '../../core/types';

const CELL = 4;
/** What hangs higher than this over someone's feet is walked under. */
export const HEAD = 1.9;
/** What rises less than this above them is stepped over. */
export const STEP = 0.35;
/** Numbers kept for each: x, z, half width (or radius), half depth (or -1 for a round one), cos and sin of its turn, lower and upper edge. */
const N = 8;

const keyOf = (i: number, j: number): number => (i + 16384) * 32768 + j + 16384;

export class Solids {
  private readonly data: Float32Array;
  /** Square of the ground → where its entries begin in `entries` (the first one says how many there are). */
  private readonly grid = new Map<number, number>();
  private readonly entries: Int32Array;

  constructor(list: readonly Obstacle[]) {
    this.data = new Float32Array(list.length * N);
    list.forEach((o, n) => {
      const round = o.kind === 'circle';
      this.data.set([o.x, o.z, round ? o.r : o.halfX, round ? -1 : o.halfZ, round ? 1 : Math.cos(o.yaw), round ? 0 : Math.sin(o.yaw), o.yMin, o.yMax], n * N);
    });
    const { grid } = this;
    let total = 0;
    this.squares((key) => {
      grid.set(key, (grid.get(key) ?? 0) + 1);
      total++;
    });
    this.entries = new Int32Array(total + grid.size);
    let start = 0;
    for (const [key, count] of grid) {
      grid.set(key, start);
      start += count + 1;
    }
    this.squares((key, n) => {
      const at = grid.get(key)!;
      this.entries[at + ++this.entries[at]] = n;
    });
  }

  /** Calls `put` for every square of the ground that a thing lies on. */
  private squares(put: (key: number, n: number) => void): void {
    const { data } = this;
    for (let n = 0; n * N < data.length; n++) {
      const [x, z, a, b] = data.subarray(n * N, n * N + 4);
      const reach = b < 0 ? a : Math.hypot(a, b);
      for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++) {
        for (let j = Math.floor((z - reach) / CELL); j <= Math.floor((z + reach) / CELL); j++) {
          // Not in the corners of a square that a long wall only passes by.
          if (this.apart(n, (i + 0.5) * CELL, (j + 0.5) * CELL) <= CELL * CELL * 0.5) put(keyOf(i, j), n);
        }
      }
    }
  }

  /** Square of the distance from a point to the outline of thing `n` on the ground; 0 within it. */
  private apart(n: number, x: number, z: number): number {
    const { data } = this;
    const k = n * N;
    const dx = x - data[k];
    const dz = z - data[k + 1];
    const half = data[k + 3];
    if (half < 0) {
      const d = Math.max(0, Math.hypot(dx, dz) - data[k + 2]);
      return d * d;
    }
    const c = data[k + 4];
    const s = data[k + 5];
    // World → local (inverse of the Object3D yaw rotation).
    const qx = Math.max(Math.abs(dx * c - dz * s) - data[k + 2], 0);
    const qz = Math.max(Math.abs(dx * s + dz * c) - half, 0);
    return qx * qx + qz * qz;
  }

  /** The first thing within `r` that `counts`. */
  private find(x: number, z: number, r: number, counts: (k: number, d2: number) => boolean): boolean {
    const { entries } = this;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const at = this.grid.get(keyOf(i, j));
        if (at === undefined) continue;
        for (let e = at + 1; e <= at + entries[at]; e++) {
          const n = entries[e];
          const d2 = this.apart(n, x, z);
          if ((d2 < r * r || d2 === 0) && counts(n * N, d2)) return true;
        }
      }
    }
    return false;
  }

  /** Whether a body of radius `r` with its feet at height `feet` would touch something. Only the first `count` things are there. */
  hit(x: number, z: number, feet: number, r: number, count = Infinity): boolean {
    const { data } = this;
    return this.find(x, z, r, (k) => data[k + 7] > feet + STEP && data[k + 6] < feet + HEAD && k < count * N);
  }

  /** The same for a body in the air whose middle is at height `y`. */
  hitAt(x: number, y: number, z: number, r: number, count = Infinity): boolean {
    const { data } = this;
    return this.find(x, z, r, (k, d2) => {
      if (k >= count * N) return false;
      const up = Math.max(data[k + 6] - y, y - data[k + 7], 0);
      return up === 0 || d2 + up * up < r * r;
    });
  }

  /** Moves a body at `at` out of whatever it reaches into, the shortest way, so that it slides along walls. */
  push(at: [number, number], feet: number, r: number, count = Infinity): void {
    const { data } = this;
    this.find(at[0], at[1], r, (k) => {
      if (k >= count * N || data[k + 7] <= feet + STEP || data[k + 6] >= feet + HEAD) return false;
      const dx = at[0] - data[k];
      const dz = at[1] - data[k + 1];
      const half = data[k + 3];
      if (half < 0) {
        const d = Math.hypot(dx, dz) || 1e-4;
        const far = data[k + 2] + r + 1e-4;
        if (d < far) [at[0], at[1]] = [data[k] + (dx / d) * far, data[k + 1] + (dz / d) * far];
        return false;
      }
      const c = data[k + 4];
      const s = data[k + 5];
      let lx = dx * c - dz * s;
      let lz = dx * s + dz * c;
      const wide = data[k + 2];
      const [qx, qz] = [Math.abs(lx) - wide, Math.abs(lz) - half];
      if (qx > 0 && qz > 0) {
        // Round its corner.
        const d = Math.hypot(qx, qz);
        if (d >= r) return false;
        const more = (r + 1e-4) / d;
        lx = Math.sign(lx) * (wide + qx * more);
        lz = Math.sign(lz) * (half + qz * more);
      } else if (qx > qz) {
        if (qx >= r) return false;
        lx = Math.sign(lx || 1) * (wide + r + 1e-4);
      } else {
        if (qz >= r) return false;
        lz = Math.sign(lz || 1) * (half + r + 1e-4);
      }
      at[0] = data[k] + lx * c + lz * s;
      at[1] = data[k + 1] - lx * s + lz * c;
      return false;
    });
  }
}

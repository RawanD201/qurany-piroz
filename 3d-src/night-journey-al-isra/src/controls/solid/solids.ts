/**
 * Everything solid, in one place: walls, houses, posts, jars, trunks and crowns of trees.
 * Whoever moves asks here first: the visitor on foot, and the camera in the air.
 */
/**
 * A thing that stands in the way: an upright cylinder or a turned box (yaw about +Y, as in Object3D).
 * `from`, `top`: heights of its lower and upper edge. Without them it is a place where nobody walks,
 * such as a house with its yard; what is drawn there says for itself how high it is.
 */
export type Obstacle = ({ kind: 'circle'; x: number; z: number; r: number } | { kind: 'box'; x: number; z: number; halfX: number; halfZ: number; yaw: number }) & {
  from?: number;
  top?: number;
};

const CELL = 4;
/** What hangs higher than this over the ground is walked under. */
export const HEAD = 1.95;
/** What is lower than this is stepped over. */
export const STEP = 0.35;

/** Numbers kept for each: x, z, half width (or radius), half depth (or -1 for a round one), cos and sin of its turn, lower and upper edge. */
const N = 8;

const keyOf = (i: number, j: number): number => (i + 16384) * 32768 + j + 16384;

/** There are hundreds of thousands of pieces in the towns, so they are kept as plain rows of numbers. */
export class Solids {
  private readonly data: Float32Array;
  /** Square of the ground → where its entries begin in `entries` (the first one says how many there are). */
  private readonly grid = new Map<number, number>();
  private readonly entries: Int32Array;

  constructor(private readonly ground: (x: number, z: number) => number, list: readonly Obstacle[] = []) {
    this.data = new Float32Array(list.length * N);
    list.forEach((o, n) => {
      const round = o.kind === 'circle';
      this.data.set([o.x, o.z, round ? o.r : o.halfX, round ? -1 : o.halfZ, round ? 1 : Math.cos(o.yaw), round ? 0 : Math.sin(o.yaw), o.from ?? -Infinity, o.top ?? NaN], n * N);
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

  private find(x: number, z: number, r: number, counts: (from: number, top: number, d2: number) => boolean): boolean {
    const { data, entries } = this;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const at = this.grid.get(keyOf(i, j));
        if (at === undefined) continue;
        for (let e = at + 1; e <= at + entries[at]; e++) {
          const n = entries[e];
          const d2 = this.apart(n, x, z);
          if ((d2 < r * r || d2 === 0) && counts(data[n * N + 6], data[n * N + 7], d2)) return true;
        }
      }
    }
    return false;
  }

  /** Whether a body of radius `r` standing at (x, z) would touch something. */
  readonly hit = (x: number, z: number, r: number): boolean => {
    let feet = NaN;
    return this.find(x, z, r, (from, top) => {
      if (Number.isNaN(top)) return true;
      // The ground is asked for only where something is.
      if (Number.isNaN(feet)) feet = this.ground(x, z);
      return top > feet + STEP && from < feet + HEAD;
    });
  };

  /** The same for a body in the air whose middle is at height `y`. */
  hitAt(x: number, y: number, z: number, r: number): boolean {
    return this.find(x, z, r, (from, top, d2) => {
      if (Number.isNaN(top)) return false;
      const up = Math.max(from - y, y - top, 0);
      return up === 0 || d2 + up * up < r * r;
    });
  }
}

/**
 * Real relief for the stages on land. Heights come from the public-domain SRTM survey (AWS
 * Terrain Tiles), packed by scripts/relief/build.mjs: a fine square round the centre and a
 * coarse one out to the horizon. Pure functions, usable in tests.
 *
 * x runs east, z runs south, metres; y = 0 is the height of the ground at the centre.
 */
export interface ReliefGrid {
  /** Side of the square in metres; it is centred on (0, 0). */
  size: number;
  /** Points along a side. */
  n: number;
  /** Int16, little-endian, each the difference from the point before, in quarter metres. */
  h: string;
}

export interface ReliefData {
  /** Height of the centre above the sea (m). */
  zero: number;
  near: ReliefGrid;
  far: ReliefGrid;
}

interface Grid {
  size: number;
  n: number;
  h: Float32Array;
}

function unpack(g: ReliefGrid): Grid {
  const raw = atob(g.h);
  const h = new Float32Array(g.n * g.n);
  let v = 0;
  for (let i = 0; i < h.length; i++) {
    let d = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
    if (d > 32767) d -= 65536;
    v += d;
    h[i] = v / 4;
  }
  return { size: g.size, n: g.n, h };
}

/** Cubic through four points: keeps ridges round instead of faceted. */
function cubic(a: number, b: number, c: number, d: number, t: number): number {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

function sample(g: Grid, x: number, z: number): number {
  const at = (v: number): number => Math.min(g.n - 1.0001, Math.max(0, (v / g.size + 0.5) * (g.n - 1)));
  const u = at(x);
  const v = at(z);
  const i = Math.floor(u);
  const j = Math.floor(v);
  const clampI = (k: number): number => Math.min(g.n - 1, Math.max(0, k));
  const row = (jj: number): number => {
    const o = clampI(jj) * g.n;
    return cubic(g.h[o + clampI(i - 1)], g.h[o + i], g.h[o + clampI(i + 1)], g.h[o + clampI(i + 2)], u - i);
  };
  return cubic(row(j - 1), row(j), row(j + 1), row(j + 2), v - j);
}

export class Relief {
  private readonly near: Grid;
  private readonly far: Grid;

  constructor(data: ReliefData) {
    this.near = unpack(data.near);
    this.far = unpack(data.far);
  }

  /** Height above the ground at the centre. */
  height(x: number, z: number): number {
    const edge = Math.max(Math.abs(x), Math.abs(z)) / (this.near.size / 2);
    if (edge >= 1) return sample(this.far, x, z);
    const n = sample(this.near, x, z);
    if (edge <= 0.86) return n;
    const k = (edge - 0.86) / 0.14;
    return n + (sample(this.far, x, z) - n) * k * k * (3 - 2 * k);
  }
}

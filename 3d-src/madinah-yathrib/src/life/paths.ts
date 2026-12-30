/** Ways through the oasis, as lines one walks along: the roads between the quarters and the lanes within them. */
import type { Lane } from '../world/map/plan';

export type XZ = readonly [number, number];

/** A stretch of a way. */
export interface Stretch {
  way: XZ[];
  half: number;
}

const CELL = 90;

export class Ways {
  /** Points on the ways, by square of ground: which lane, and where on it. */
  private readonly grid = new Map<number, Array<[number, number]>>();

  constructor(private readonly lanes: readonly Lane[]) {
    lanes.forEach((l, i) => {
      l.line.forEach(([x, z], k) => {
        const key = this.key(Math.floor(x / CELL), Math.floor(z / CELL));
        const at = this.grid.get(key);
        // Lanes within a quarter are busier than the roads between.
        for (let n = l.road ? 1 : 3; n > 0; n--) {
          if (at) at.push([i, k]);
          else {
            const list = this.grid.get(key);
            if (list) list.push([i, k]);
            else this.grid.set(key, [[i, k]]);
          }
        }
      });
    });
  }

  private key(i: number, j: number): number {
    return (i + 1024) * 2048 + j + 1024;
  }

  /** Any stretch that passes within `reach` of a point, 60 to 260 m long; null where there is none. */
  near(x: number, z: number, reach: number, rng: () => number): { stretch: Stretch; from: number } | null {
    const r = Math.ceil(reach / CELL);
    const [ci, cj] = [Math.floor(x / CELL), Math.floor(z / CELL)];
    for (let tries = 0; tries < 24; tries++) {
      const some = this.grid.get(this.key(ci + Math.round((rng() * 2 - 1) * r), cj + Math.round((rng() * 2 - 1) * r)));
      if (!some) continue;
      const [i, k] = some[Math.floor(rng() * some.length)];
      const { line, half } = this.lanes[i];
      if (Math.hypot(line[k][0] - x, line[k][1] - z) > reach) continue;
      const before = 3 + Math.floor(rng() * 9);
      const from = Math.max(0, k - before);
      const way = line.slice(from, k + 4 + Math.floor(rng() * 9));
      if (way.length < 4) continue;
      return { stretch: { way: [...way], half }, from: k - from };
    }
    return null;
  }
}

/** Rounds the corners of a way. */
export function rounded(p: readonly XZ[], times = 2): XZ[] {
  let from = p;
  for (let t = 0; t < times; t++) {
    const out: XZ[] = [from[0]];
    for (let i = 0; i < from.length - 1; i++) {
      const [[ax, az], [bx, bz]] = [from[i], from[i + 1]];
      out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    out.push(from[from.length - 1]);
    from = out;
  }
  return [...from];
}

/** A way measured along its length. */
export class Track {
  readonly length: number;
  private readonly at: number[] = [0];

  constructor(private readonly p: readonly XZ[]) {
    for (let i = 1; i < p.length; i++) this.at.push(this.at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    this.length = this.at[this.at.length - 1];
  }

  /** Position and heading (0 looks along +z) at a distance from the start. */
  point(s: number, out: { x: number; z: number; yaw: number }): void {
    let [lo, hi] = [0, this.at.length - 1];
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (this.at[m] <= s) lo = m;
      else hi = m;
    }
    const [[ax, az], [bx, bz]] = [this.p[lo], this.p[hi]];
    const t = Math.max(0, Math.min(1, (s - this.at[lo]) / (this.at[hi] - this.at[lo] || 1)));
    out.x = ax + (bx - ax) * t;
    out.z = az + (bz - az) * t;
    out.yaw = Math.atan2(bx - ax, bz - az);
  }
}

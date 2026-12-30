/**
 * Ways through the town: the open ground of the map cut into small squares, and from
 * any square the easiest way to a market, a valley or a pass. The trodden lanes of the
 * map are easier to walk than the ground between them.
 */
import { SANCTUARY_RADIUS } from '../world/layout';
import { MAKKAH_MAP, makkahLane, makkahMountains } from '../world/makkahGround';
import { terrainSlope } from '../world/terrainHeight';
import type { XZ } from './detour';

const CELL = 3;
const NX = Math.ceil((MAKKAH_MAP.x1 - MAKKAH_MAP.x0) / CELL);
const NZ = Math.ceil((MAKKAH_MAP.z1 - MAKKAH_MAP.z0) / CELL);
/** The sanctuary itself is left empty of people. */
const KEEP_OFF = SANCTUARY_RADIUS + 9;

export type { XZ } from './detour';

export class Paths {
  /** 0 built over or too steep, 1 room for a person, 2 room for a loaded camel. */
  readonly room = new Uint8Array(NX * NZ);
  /** Every square a person can stand on. */
  readonly open: number[] = [];
  /** Those of them that lie on a lane. */
  readonly lanes: number[] = [];
  private readonly lane = new Uint8Array(NX * NZ);

  constructor(busy: (x: number, z: number, r: number) => boolean) {
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const [x, z] = this.middle(j * NX + i);
        if (Math.hypot(x, z) < KEEP_OFF || makkahMountains(x, z) > 1.6 || busy(x, z, 0.8) || terrainSlope(x, z) > 0.42) continue;
        this.room[j * NX + i] = busy(x, z, 2) ? 1 : 2;
        this.open.push(j * NX + i);
        if (makkahLane(x, z) < 0.45) continue;
        this.lane[j * NX + i] = 1;
        this.lanes.push(j * NX + i);
      }
    }
  }

  middle(k: number): [number, number] {
    const i = k % NX;
    return [MAKKAH_MAP.x0 + (i + 0.5) * CELL, MAKKAH_MAP.z0 + ((k - i) / NX + 0.5) * CELL];
  }

  /** Whether one can stand there. */
  free(x: number, z: number, need = 1): boolean {
    const i = Math.floor((x - MAKKAH_MAP.x0) / CELL);
    const j = Math.floor((z - MAKKAH_MAP.z0) / CELL);
    return i >= 0 && j >= 0 && i < NX && j < NZ && this.room[j * NX + i] >= need;
  }

  nearest(x: number, z: number, need = 1): number {
    let best = -1;
    let near = Infinity;
    for (const k of this.open) {
      if (this.room[k] < need) continue;
      const [px, pz] = this.middle(k);
      const d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < near) [near, best] = [d, k];
    }
    return best;
  }

  /** The effort from every square to `goal` (5 for three metres of lane); -1 where there is no way. */
  field(goal: number, need = 1): Int32Array {
    const d = new Int32Array(NX * NZ).fill(-1);
    d[goal] = 0;
    // Two kinds of step (straight 5, diagonal 7; 8 and 11 off the lanes) kept in order by a ring of buckets.
    const ring: number[][] = Array.from({ length: 16 }, () => []);
    ring[0].push(goal);
    let waiting = 1;
    for (let at = 0; waiting > 0; at++) {
      const now = ring[at % 16];
      while (now.length) {
        const k = now.pop()!;
        waiting--;
        if (d[k] !== at) continue;
        const i = k % NX;
        for (let a = -1; a <= 1; a++) {
          for (let b = -1; b <= 1; b++) {
            const n = k + a + b * NX;
            if ((!a && !b) || i + a < 0 || i + a >= NX || n < 0 || n >= d.length || this.room[n] < need) continue;
            if (a && b && (this.room[k + a] < need || this.room[k + b * NX] < need)) continue;
            const far = at + (a && b ? (this.lane[n] ? 7 : 11) : this.lane[n] ? 5 : 8);
            if (d[n] >= 0 && d[n] <= far) continue;
            d[n] = far;
            ring[far % 16].push(n);
            waiting++;
          }
        }
      }
    }
    return d;
  }

  private clear(a: XZ, b: XZ, need: number): boolean {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(l / 1.2);
    for (let i = 1; i < n; i++) if (!this.free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, need)) return false;
    return true;
  }

  /** The way from a square down to the goal of a field, with needless corners taken out. */
  way(from: number, field: Int32Array, need = 1): XZ[] {
    const all: XZ[] = [];
    let k = from;
    while (field[k] >= 0) {
      all.push(this.middle(k));
      if (field[k] === 0) break;
      const i = k % NX;
      let next = -1;
      let least = Infinity;
      for (let a = -1; a <= 1; a++) {
        for (let b = -1; b <= 1; b++) {
          const n = k + a + b * NX;
          if ((!a && !b) || i + a < 0 || i + a >= NX || n < 0 || n >= field.length || field[n] < 0 || field[n] >= field[k]) continue;
          if (a && b && (this.room[k + a] < need || this.room[k + b * NX] < need)) continue;
          const total = field[n] + (a && b ? (this.lane[k] ? 7 : 11) : this.lane[k] ? 5 : 8);
          if (total < least) [least, next] = [total, n];
        }
      }
      if (next < 0) break;
      k = next;
    }
    const out: XZ[] = [];
    for (let i = 0; i < all.length; ) {
      out.push(all[i]);
      if (i === all.length - 1) break;
      let j = Math.min(all.length - 1, i + 6);
      while (j > i + 1 && !this.clear(all[i], all[j], need)) j--;
      i = j;
    }
    return out;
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

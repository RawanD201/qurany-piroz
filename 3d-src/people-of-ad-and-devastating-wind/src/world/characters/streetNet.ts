import { type Blocked, detour, straight } from '../../controls/solid/detour';
import { ROADS, STREETS, type XZ, buildings, pointOnPolyline } from '../layout';
import { doorWorld } from '../settlement/Settlement';

/** Points along a street are this far apart (m), and those of others are joined up to this far away. */
const STEP = 5;
const JOIN = 7;
/** Beyond this nobody walks. */
const REACH = 560;
/** Room beside a wall when walking. */
const ROOM = 0.42;

/** The streets and roads as a net of points: the way through the town from one place to another. */
export class StreetNet {
  private readonly points: XZ[] = [];
  private readonly links: Array<Array<[to: number, far: number]>> = [];
  /** From every point the next one on the way to the nearest door, or -2 - door where one can go in; -1 where no door is near. */
  private readonly homeward: Int32Array;
  private readonly doors: XZ[] = [];

  constructor(private readonly blocked: Blocked) {
    const { points, links } = this;
    for (const s of [...STREETS, ...ROADS]) {
      const n = Math.ceil(s.length / STEP);
      for (let i = 0; i <= n; i++) {
        const p = pointOnPolyline(s, (s.length * i) / n);
        if (Math.hypot(p.x, p.z) > REACH) continue;
        const side = [0, 1, -1, 2, -2].find((l) => !blocked(p.x - p.tz * l, p.z + p.tx * l, ROOM));
        if (side === undefined) continue;
        points.push([p.x - p.tz * side, p.z + p.tx * side]);
        links.push([]);
      }
    }
    const cells = new Map<string, number[]>();
    points.forEach((p, a) => {
      const [i, j] = [Math.floor(p[0] / JOIN), Math.floor(p[1] / JOIN)];
      for (let di = -1; di <= 1; di++) {
        for (let dj = -1; dj <= 1; dj++) {
          for (const b of cells.get(`${i + di},${j + dj}`) ?? []) {
            const far = Math.hypot(p[0] - points[b][0], p[1] - points[b][1]);
            if (far > JOIN || !straight(p, points[b], blocked, ROOM)) continue;
            links[a].push([b, far]);
            links[b].push([a, far]);
          }
        }
      }
      const key = `${i},${j}`;
      cells.set(key, [...(cells.get(key) ?? []), a]);
    });

    const starts: Array<[number, number]> = [];
    const at = new Map<number, number>();
    for (const b of buildings()) {
      const d = doorWorld(b);
      const front: XZ = [d.x + d.nx * 0.6, d.z + d.nz * 0.6];
      if (blocked(front[0], front[1], 0.3)) continue;
      const near = this.nearest(front, 1, 0.32)[0];
      if (near === undefined) continue;
      if (!at.has(near)) {
        starts.push([near, Math.hypot(points[near][0] - front[0], points[near][1] - front[1])]);
        at.set(near, this.doors.length);
      }
      this.doors.push(front);
    }
    this.homeward = this.flood(starts).back;
    for (const [k, door] of at) if (this.homeward[k] < 0) this.homeward[k] = -2 - door;
  }

  /** The points nearest to a place from which one can go straight there. */
  private nearest(p: XZ, count: number, r = 0.34): number[] {
    const far = this.points.map((q, k): [number, number] => [Math.hypot(q[0] - p[0], q[1] - p[1]), k]).filter(([d]) => d < 90);
    far.sort((a, b) => a[0] - b[0]);
    const out: number[] = [];
    for (const [, k] of far.slice(0, 24)) {
      if (straight(p, this.points[k], this.blocked, r)) out.push(k);
      if (out.length >= count) break;
    }
    return out;
  }

  /** Shortest ways from some points to all others (`to`: until that one is reached). */
  private flood(starts: ReadonlyArray<readonly [number, number]>, to = -1): { back: Int32Array; cost: Float32Array } {
    const back = new Int32Array(this.points.length).fill(-1);
    const cost = new Float32Array(this.points.length).fill(Infinity);
    // Rounds of growing length: the points are evenly spaced, so this is as good as a heap.
    const rounds: number[][] = [];
    const put = (k: number, c: number): void => {
      (rounds[Math.floor(c / STEP)] ??= []).push(k);
    };
    for (const [k, c] of starts) {
      cost[k] = c;
      put(k, c);
    }
    for (let i = 0; i < rounds.length; i++) {
      for (let j = 0; j < (rounds[i]?.length ?? 0); j++) {
        const k = rounds[i][j];
        if (Math.floor(cost[k] / STEP) < i) continue;
        if (k === to) return { back, cost };
        for (const [n, far] of this.links[k]) {
          const c = cost[k] + far;
          if (c >= cost[n] - 1e-3) continue;
          cost[n] = c;
          back[n] = k;
          put(n, c);
        }
      }
    }
    return { back, cost };
  }

  /** From a place onto the net, round what stands there if need be. */
  private onto(p: XZ): { k: number; way: XZ[] } | null {
    const [k] = this.nearest(p, 1);
    if (k !== undefined) return { k, way: [this.points[k]] };
    const near = this.points.map((q, i): [number, number] => [Math.hypot(q[0] - p[0], q[1] - p[1]), i]).sort((a, b) => a[0] - b[0]);
    for (const [d, i] of near.slice(0, 3)) {
      const way = d < 40 ? detour(p, this.points[i], this.blocked, 0.34, { cell: 0.6, pad: 8 }) : null;
      if (way) return { k: i, way };
    }
    return null;
  }

  /** Needless corners taken out, and everyone a little to their own side. */
  private drawn(way: XZ[], side: number): XZ[] {
    const { blocked } = this;
    const out: XZ[] = [way[0]];
    for (let i = 0; i < way.length - 1; ) {
      let j = Math.min(way.length - 1, i + 6);
      const from = out[out.length - 1];
      while (j > i + 1 && !straight(from, way[j], blocked, ROOM)) j--;
      const [x, z] = way[j];
      const l = Math.hypot(x - from[0], z - from[1]) || 1;
      const aside: XZ = [x - ((z - from[1]) / l) * side, z + ((x - from[0]) / l) * side];
      const next = way[j + 1];
      out.push(next && straight(from, aside, blocked, ROOM) && straight(aside, next, blocked, ROOM) ? aside : way[j]);
      i = j;
    }
    return out;
  }

  /** The way from one place to another; null where there is none. */
  way(from: XZ, to: XZ, side: number): XZ[] | null {
    if (straight(from, to, this.blocked, 0.34)) return [from, to];
    const a = this.onto(from);
    const b = this.onto(to);
    if (!a || !b) return null;
    const { back, cost } = this.flood([[b.k, 0]], a.k);
    if (cost[a.k] === Infinity) return null;
    const mid: XZ[] = [];
    for (let k = back[a.k]; k >= 0; k = back[k]) mid.push(this.points[k]);
    return this.drawn([from, ...a.way, ...mid, ...b.way.slice(0, -1).reverse(), to], side);
  }

  /** The way to the nearest door; null where there is none. */
  home(from: XZ, side: number): XZ[] | null {
    let near: XZ | null = null;
    let least = 14;
    for (const d of this.doors) {
      const far = Math.hypot(d[0] - from[0], d[1] - from[1]);
      if (far < least && straight(from, d, this.blocked, 0.3)) [least, near] = [far, d];
    }
    if (near) return [from, near];
    const a = this.onto(from);
    if (!a) return null;
    const way = [from, ...a.way];
    let k = a.k;
    while (this.homeward[k] >= 0) way.push(this.points[(k = this.homeward[k])]);
    if (this.homeward[k] === -1) return null;
    way.push(this.doors[-2 - this.homeward[k]]);
    return this.drawn(way, side);
  }
}

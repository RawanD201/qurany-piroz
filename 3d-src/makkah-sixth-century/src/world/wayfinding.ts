/**
 * The way on foot from one point of the town to another, round houses and walls and rather
 * through the valleys than over the mountains: A* over a grid. It works in small portions,
 * so that looking for a long way never holds up the picture.
 */
import type { WalkWorld } from '../core/types';
import { kaabaFloor } from './layout';
import { MAKKAH_MAP } from './makkahGround';

export interface Point {
  x: number;
  z: number;
}

const CELL = 1.5;
/** Room for a walker. */
const ROOM = 0.47;
/** Country searched beyond the two ends, metres. */
const MARGIN = 220;
/** The steepest way up, metres for each metre. */
const STEEP = 1;
/** What a metre uphill costs, in metres on the level. */
const UPHILL = 2.5;
/** Above 1: it looks more toward the goal, and is done in a fraction of the time for a way hardly longer. */
const HASTE = 2;
const NONE = -1;

/** Whether a walker is kept from a point. No way leads over the steps of the Kaaba either: one cannot climb them from the side. */
export const barred = (walk: WalkWorld, x: number, z: number, r: number): boolean => walk.blocked(x, z, r) || kaabaFloor(x, z) > -Infinity;

export class WayFinder {
  /** The way, from first to last step; null while looking, and when there is none. */
  way: Point[] | null = null;
  done = false;

  private readonly x0: number;
  private readonly z0: number;
  private readonly w: number;
  private readonly h: number;
  /** 0 not looked at yet, 1 open, 2 not, 3 open and settled. */
  private readonly state: Uint8Array;
  private readonly cost: Float32Array;
  /** 0 where it is not known yet. */
  private readonly height: Float32Array;
  private readonly from: Int32Array;
  private readonly heap = new Heap();
  private readonly goal: number;

  constructor(private readonly walk: WalkWorld, start: Point, private readonly end: Point) {
    this.x0 = Math.max(MAKKAH_MAP.x0, Math.min(start.x, end.x) - MARGIN);
    this.z0 = Math.max(MAKKAH_MAP.z0, Math.min(start.z, end.z) - MARGIN);
    this.w = Math.ceil((Math.min(MAKKAH_MAP.x1, Math.max(start.x, end.x) + MARGIN) - this.x0) / CELL);
    this.h = Math.ceil((Math.min(MAKKAH_MAP.z1, Math.max(start.z, end.z) + MARGIN) - this.z0) / CELL);
    const n = Math.max(0, this.w) * Math.max(0, this.h);
    this.state = new Uint8Array(n);
    this.cost = new Float32Array(n);
    this.height = new Float32Array(n);
    this.from = new Int32Array(n);
    this.goal = this.open(end);
    const first = this.open(start);
    if (first === NONE || this.goal === NONE) {
      this.done = true;
      return;
    }
    this.from[first] = NONE;
    this.heap.push(first, 0);
  }

  /** Looks on for about `ms` milliseconds. True when it is done. */
  work(ms: number): boolean {
    const until = performance.now() + ms;
    for (let i = 1; !this.done; i++) {
      this.step();
      if (i % 32 === 0 && performance.now() > until) break;
    }
    return this.done;
  }

  private step(): void {
    const { state, cost, from, w, h } = this;
    const k = this.heap.pop();
    if (k === NONE) {
      this.done = true;
      return;
    }
    if (state[k] === 3) return;
    state[k] = 3;
    if (k === this.goal) {
      const way = [this.end];
      for (let i = from[k]; i !== NONE; i = from[i]) way.push(this.middle(i));
      this.way = way.reverse();
      this.done = true;
      return;
    }
    const i = k % w;
    const j = (k - i) / w;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if ((!di && !dj) || i + di < 0 || j + dj < 0 || i + di >= w || j + dj >= h) continue;
        const next = k + dj * w + di;
        if (state[next] === 3 || !this.isOpen(next)) continue;
        const far = di && dj ? CELL * Math.SQRT2 : CELL;
        // The cheapest it can be, before the ground is looked at.
        if (cost[next] && cost[k] + far >= cost[next]) continue;
        const rise = this.climb(k, next, far);
        if (rise === null) continue;
        const c = cost[k] + far + rise * UPHILL;
        if (cost[next] && c >= cost[next]) continue;
        cost[next] = c;
        from[next] = k;
        const m = this.middle(next);
        this.heap.push(next, c + Math.hypot(m.x - this.end.x, m.z - this.end.z) * HASTE);
      }
    }
  }

  /** Metres uphill between two neighbouring cells; null where one cannot go. */
  private climb(k: number, next: number, far: number): number | null {
    const rise = this.ground(next) - this.ground(k);
    if (rise > far * STEEP) return null;
    const [a, b] = [this.middle(k), this.middle(next)];
    const parts = far > CELL ? 4 : 3;
    for (let i = 1; i < parts; i++) if (barred(this.walk, a.x + ((b.x - a.x) * i) / parts, a.z + ((b.z - a.z) * i) / parts, ROOM)) return null;
    return Math.max(0, rise);
  }

  /** Height of the ground in the middle of a cell. */
  private ground(k: number): number {
    if (this.height[k] === 0) {
      const { x, z } = this.middle(k);
      this.height[k] = this.walk.groundHeight(x, z) || 1e-3;
    }
    return this.height[k];
  }

  private middle(k: number): Point {
    const i = k % this.w;
    return { x: this.x0 + (i + 0.5) * CELL, z: this.z0 + ((k - i) / this.w + 0.5) * CELL };
  }

  private isOpen(k: number): boolean {
    if (!this.state[k]) {
      const { x, z } = this.middle(k);
      this.state[k] = this.walk.inBounds(x, z) && !barred(this.walk, x, z, ROOM) ? 1 : 2;
    }
    return this.state[k] !== 2;
  }

  /** The open cell at a point, or the nearest one within a few steps. */
  private open(p: Point): number {
    const [i, j] = [Math.floor((p.x - this.x0) / CELL), Math.floor((p.z - this.z0) / CELL)];
    let best = NONE;
    let near = Infinity;
    for (let dj = -3; dj <= 3; dj++) {
      for (let di = -3; di <= 3; di++) {
        if (i + di < 0 || j + dj < 0 || i + di >= this.w || j + dj >= this.h) continue;
        const k = (j + dj) * this.w + i + di;
        const m = this.middle(k);
        const d = Math.hypot(m.x - p.x, m.z - p.z);
        if (d < near && this.isOpen(k)) [best, near] = [k, d];
      }
    }
    return best;
  }
}

/** A binary heap of cells, the smallest value first. */
class Heap {
  private readonly cells: number[] = [];
  private readonly values: number[] = [];

  push(cell: number, value: number): void {
    const { cells, values } = this;
    let i = cells.length;
    cells.push(cell);
    values.push(value);
    for (let up = (i - 1) >> 1; i > 0 && values[up] > value; i = up, up = (i - 1) >> 1) {
      cells[i] = cells[up];
      values[i] = values[up];
    }
    cells[i] = cell;
    values[i] = value;
  }

  /** The cell with the smallest value, or -1 when there is none left. */
  pop(): number {
    const { cells, values } = this;
    if (!cells.length) return NONE;
    const top = cells[0];
    const cell = cells.pop()!;
    const value = values.pop()!;
    const n = cells.length;
    if (!n) return top;
    let i = 0;
    for (;;) {
      let child = 2 * i + 1;
      if (child >= n) break;
      if (child + 1 < n && values[child + 1] < values[child]) child++;
      if (values[child] >= value) break;
      cells[i] = cells[child];
      values[i] = values[child];
      i = child;
    }
    cells[i] = cell;
    values[i] = value;
    return top;
  }
}

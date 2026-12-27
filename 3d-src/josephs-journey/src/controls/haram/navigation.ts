// Route finding for "double-click to walk there": the A* of the Haram explorer
// (physics/navigation.ts) on a 0.5 m grid, straightened so that visitors walk natural lines.
// These worlds are large and change with the story, so a cell is only looked at when the
// search reaches it, and only the land around the two ends is searched.

export interface Point {
  x: number;
  z: number;
}

/** The land as a walker meets it. */
export interface WalkableGround {
  /** Whether a visitor fits at this point, with a little room to spare. */
  isFree(x: number, z: number): boolean;
  groundHeight(x: number, z: number): number;
  /** Whether one can step from one point to another half a metre away; by default, if it is no cliff. */
  canStep?(from: Point, to: Point): boolean;
}

const CELL = 0.5;
/** Land searched beyond the two ends, metres. */
const MARGIN = 45;
/** Upper bound on cells explored and on time, so that a hopeless search cannot hang the page. */
const MAX_EXPANSIONS = 400_000;
const MAX_MS = 600;
/** The steepest step up or down between neighbouring cells, metres. */
const MAX_STEP = 0.6;

export class RouteFinder {
  private readonly minX: number;
  private readonly minZ: number;
  private readonly width: number;
  private readonly height: number;
  /** 0 not looked at yet, 1 free, 2 blocked. */
  private readonly state: Uint8Array;

  constructor(
    private readonly ground: WalkableGround,
    from: Point,
    to: Point
  ) {
    this.minX = Math.min(from.x, to.x) - MARGIN;
    this.minZ = Math.min(from.z, to.z) - MARGIN;
    this.width = Math.ceil((Math.abs(from.x - to.x) + 2 * MARGIN) / CELL);
    this.height = Math.ceil((Math.abs(from.z - to.z) + 2 * MARGIN) / CELL);
    this.state = new Uint8Array(this.width * this.height);
  }

  /**
   * A route as waypoints (excluding the start), or null if there is none. A destination just
   * inside an obstacle is moved to the nearest spot the visitor can reach (within `snapRadius`).
   */
  find(from: Point, to: Point, snapRadius = 3): Point[] | null {
    let goal = this.cellIndex(to);
    if (goal < 0) return null;
    let goalPoint = to;
    if (this.blocked(goal)) {
      goal = this.nearestFree(goal, Math.ceil(snapRadius / CELL));
      if (goal < 0) return null;
      goalPoint = this.centre(goal);
    }
    let start = this.cellIndex(from);
    if (start < 0) return null;
    // Standing right beside a wall can put the start cell inside the clearance band.
    if (this.blocked(start)) start = this.nearestFree(start, 4);
    if (start < 0) return null;

    // Open ground between here and there: walk straight.
    if (this.lineClear(from, goalPoint)) return [goalPoint];
    const cells = this.search(start, goal);
    if (!cells) return null;
    const points = cells.map((k) => this.centre(k));
    if (points.length === 0) return [goalPoint];
    points[points.length - 1] = goalPoint;
    return this.straighten(from, points);
  }

  private blocked(k: number): boolean {
    if (this.state[k] === 0) {
      const c = this.centre(k);
      this.state[k] = this.ground.isFree(c.x, c.z) ? 1 : 2;
    }
    return this.state[k] === 2;
  }

  private canStep(a: Point, b: Point): boolean {
    if (this.ground.canStep) return this.ground.canStep(a, b);
    const climb = Math.abs(this.ground.groundHeight(b.x, b.z) - this.ground.groundHeight(a.x, a.z));
    return climb <= MAX_STEP + Math.hypot(b.x - a.x, b.z - a.z);
  }

  /** True when a straight walk between the points crosses nothing. */
  private lineClear(a: Point, b: Point): boolean {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (CELL * 0.4)));
    let last = a;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const p = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
      const k = this.cellIndex(p);
      if (k < 0 || this.blocked(k)) return false;
      if (s % 2 === 0 || s === steps) {
        if (!this.canStep(last, p)) return false;
        last = p;
      }
    }
    return true;
  }

  private cellIndex(p: Point): number {
    const i = Math.floor((p.x - this.minX) / CELL);
    const j = Math.floor((p.z - this.minZ) / CELL);
    if (i < 0 || j < 0 || i >= this.width || j >= this.height) return -1;
    return j * this.width + i;
  }

  private centre(k: number): Point {
    const i = k % this.width;
    return { x: this.minX + (i + 0.5) * CELL, z: this.minZ + ((k - i) / this.width + 0.5) * CELL };
  }

  /** The nearest free cell within `radius` cells, searching outwards in rings; -1 if none. */
  private nearestFree(k: number, radius: number): number {
    const { width, height } = this;
    const i0 = k % width;
    const j0 = (k - i0) / width;
    let best = -1;
    let bestDistance = Infinity;
    for (let r = 1; r <= radius && best < 0; r++) {
      for (let dj = -r; dj <= r; dj++) {
        for (let di = -r; di <= r; di++) {
          if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
          const i = i0 + di;
          const j = j0 + dj;
          if (i < 0 || j < 0 || i >= width || j >= height) continue;
          const d = di * di + dj * dj;
          if (d < bestDistance && !this.blocked(j * width + i)) {
            best = j * width + i;
            bestDistance = d;
          }
        }
      }
    }
    return best;
  }

  /** A* over the grid with 8-way moves (no cutting past blocked corners). */
  private search(start: number, goal: number): number[] | null {
    const { width, height } = this;
    const n = width * height;
    const g = new Float32Array(n).fill(Infinity);
    const parent = new Int32Array(n);
    const closed = new Uint8Array(n);
    const gi = goal % width;
    const gj = (goal - gi) / width;
    const heuristic = (k: number) => {
      const i = k % width;
      const dx = Math.abs(i - gi);
      const dz = Math.abs((k - i) / width - gj);
      return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
    };
    const until = performance.now() + MAX_MS;
    const heap = new MinHeap();
    g[start] = 0;
    parent[start] = -1;
    heap.push(start, heuristic(start));
    let expansions = 0;
    while (heap.size > 0) {
      const current = heap.pop();
      if (closed[current]) continue;
      if (current === goal) return this.unwind(parent, goal);
      closed[current] = 1;
      if (++expansions > MAX_EXPANSIONS || (expansions % 512 === 0 && performance.now() > until)) return null;
      const ci = current % width;
      const cj = (current - ci) / width;
      const here = this.centre(current);
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (di === 0 && dj === 0) continue;
          const ni = ci + di;
          const nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= width || nj >= height) continue;
          const next = nj * width + ni;
          if (closed[next] || this.blocked(next)) continue;
          const diagonal = di !== 0 && dj !== 0;
          // A diagonal step needs both neighbouring straight cells free.
          if (diagonal && (this.blocked(cj * width + ni) || this.blocked(nj * width + ci))) continue;
          const cost = g[current] + (diagonal ? Math.SQRT2 : 1);
          if (cost >= g[next] || !this.canStep(here, this.centre(next))) continue;
          g[next] = cost;
          parent[next] = current;
          heap.push(next, cost + heuristic(next));
        }
      }
    }
    return null;
  }

  private unwind(parent: Int32Array, goal: number): number[] {
    const cells: number[] = [];
    for (let k = goal; k !== -1; k = parent[k]) cells.push(k);
    cells.reverse();
    return cells.slice(1); // the start cell is where the visitor already is
  }

  /** Keeps only the corners that cannot be cut in a straight line. */
  private straighten(from: Point, points: Point[]): Point[] {
    const result: Point[] = [];
    let anchor = from;
    let i = 0;
    while (i < points.length) {
      let j = i;
      while (j + 1 < points.length && this.lineClear(anchor, points[j + 1])) j++;
      result.push(points[j]);
      anchor = points[j];
      i = j + 1;
    }
    return result;
  }
}

/** A small binary heap of (cell, priority) pairs, lowest priority first. */
class MinHeap {
  private readonly items: number[] = [];
  private readonly priorities: number[] = [];

  get size(): number {
    return this.items.length;
  }

  push(item: number, priority: number): void {
    const { items, priorities } = this;
    let i = items.length;
    items.push(item);
    priorities.push(priority);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (priorities[p] <= priority) break;
      items[i] = items[p];
      priorities[i] = priorities[p];
      i = p;
    }
    items[i] = item;
    priorities[i] = priority;
  }

  pop(): number {
    const { items, priorities } = this;
    const top = items[0];
    const lastItem = items.pop() as number;
    const lastPriority = priorities.pop() as number;
    const n = items.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        let mp = lastPriority;
        if (l < n && priorities[l] < mp) {
          m = l;
          mp = priorities[l];
        }
        if (r < n && priorities[r] < mp) m = r;
        if (m === i) break;
        items[i] = items[m];
        priorities[i] = priorities[m];
        i = m;
      }
      items[i] = lastItem;
      priorities[i] = lastPriority;
    }
    return top;
  }
}

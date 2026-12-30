/**
 * Keeps a camera out of walls and things, whoever moves it: a story, an orbit, a blend from
 * one place to another. It moves the camera as little as it can, and gently.
 *
 *   const guard = new CameraGuard(air);
 *   // every frame, after the camera has been placed:
 *   guard.keep(camera.position, dt);
 *   // before a glide from one place to another:
 *   const path = guard.route(from, to);   // null: fade over instead
 */
export interface Air {
  /** Whether a ball of radius `r` there would touch something solid. */
  blockedAt(x: number, y: number, z: number, r: number): boolean;
  /** Height of the ground under a point in the air: of the hill, or of the floor of the cave in it. */
  floorUnder(x: number, y: number, z: number): number;
}

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

/** A way through the air, by how much of it is done (0..1). */
export type Path = (t: number) => Point3;

export interface GuardOptions {
  /** Room kept around the camera (m); more than its near plane reaches. */
  room?: number;
  /** Lowest height above the ground (m). */
  low?: number;
  /** A larger move than this within one frame is a cut, and is not looked at on the way (m). */
  cut?: number;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);
const unit = (t: number): number => Math.max(0, Math.min(1, t));

/** Steps aside that are tried, the shortest first. */
const ASIDE: Point3[] = [];
for (const r of [0.25, 0.5, 0.8, 1.2, 1.7, 2.4, 3.3, 4.5, 6, 8, 11]) {
  ASIDE.push({ x: 0, y: r, z: 0 }, { x: 0, y: -r, z: 0 });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    for (const up of [0, 0.7, -0.4]) ASIDE.push({ x: Math.cos(a) * r * Math.cos(up), y: Math.sin(up) * r, z: Math.sin(a) * r * Math.cos(up) });
  }
}

export class CameraGuard {
  /** Where the camera is instead of where it was put. */
  private readonly off: Point3 = { x: 0, y: 0, z: 0 };
  private last: Point3 | null = null;
  private wanted: Point3 | null = null;
  private readonly room: number;
  private readonly low: number;
  private readonly cut: number;

  constructor(private readonly air: Air, o: GuardOptions = {}) {
    this.room = o.room ?? 0.4;
    this.low = o.low ?? 0.6;
    this.cut = o.cut ?? 4;
  }

  /** The next frame starts afresh: the camera has been set down somewhere else. */
  reset(): void {
    this.last = this.wanted = null;
    this.off.x = this.off.y = this.off.z = 0;
  }

  open(x: number, y: number, z: number, r = this.room): boolean {
    return y >= this.air.floorUnder(x, y, z) + Math.min(this.low, r + 0.2) && !this.air.blockedAt(x, y, z, r);
  }

  /** Whether one can go straight from one point to the other. */
  clear(a: Point3, b: Point3, r = this.room): boolean {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / Math.max(0.08, r * 0.6)));
    for (let i = 1; i <= n; i++) if (!this.open(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, a.z + ((b.z - a.z) * i) / n, r)) return false;
    return true;
  }

  /** Moves the camera out of whatever it would be in. True when it had to. */
  keep(p: Point3, dt: number): boolean {
    const { off } = this;
    if (this.wanted && Math.hypot(p.x - this.wanted.x, p.y - this.wanted.y, p.z - this.wanted.z) > this.cut) this.reset();
    this.wanted = { x: p.x, y: p.y, z: p.z };
    const floor = this.air.floorUnder(p.x, p.y, p.z) + this.low;
    if (p.y < floor) p.y = floor;
    let to: Point3 = { x: 0, y: 0, z: 0 };
    if (!this.open(p.x, p.y, p.z)) {
      let least = Infinity;
      for (const c of ASIDE) {
        // Not to and fro between two sides: near where it is already.
        const cost = Math.hypot(c.x, c.y, c.z) + 0.6 * Math.hypot(c.x - off.x, c.y - off.y, c.z - off.z);
        if (cost < least && this.open(p.x + c.x, p.y + c.y, p.z + c.z)) [least, to] = [cost, c];
      }
    }
    const k = this.last ? 1 - Math.exp(-5 * dt) : 1;
    const eased = { x: off.x + (to.x - off.x) * k, y: off.y + (to.y - off.y) * k, z: off.z + (to.z - off.z) * k };
    for (const o of [eased, to]) {
      const at = { x: p.x + o.x, y: p.y + o.y, z: p.z + o.z };
      if (!this.open(at.x, at.y, at.z) || (this.last && o === eased && !this.clear(this.last, at))) continue;
      Object.assign(off, o);
      Object.assign(p, at);
      break;
    }
    // Nowhere open near where it was put: it stays where it was.
    if (this.last && !this.open(p.x, p.y, p.z) && this.open(this.last.x, this.last.y, this.last.z)) Object.assign(p, this.last);
    this.last = { x: p.x, y: p.y, z: p.z };
    return Math.hypot(off.x, off.y, off.z) > 1e-3;
  }

  /** Ways through the air to try: straight, in a curve, or up, across and down; the plainest first. */
  ways(a: Point3, b: Point3): Path[] {
    const paths: Path[] = [];
    for (const arc of [0, 2, 5, 10, 18, 32, 60]) paths.push((t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + arc * 4 * t * (1 - t), z: a.z + (b.z - a.z) * t }));
    for (const up of [3, 7, 14, 26]) {
      const high = Math.max(a.y, b.y) + up;
      for (const k of [0.15, 0.32]) {
        paths.push((t) => {
          const s = smooth(unit((t - k) / (1 - 2 * k)));
          return { x: a.x + (b.x - a.x) * s, y: t < 0.5 ? a.y + (high - a.y) * smooth(unit(t / 0.42)) : b.y + (high - b.y) * (1 - smooth(unit((t - 0.58) / 0.42))), z: a.z + (b.z - a.z) * s };
        });
      }
    }
    return paths;
  }

  /** The first of those ways that touches nothing; null where there is none. */
  route(a: Point3, b: Point3): Path | null {
    return this.ways(a, b).find((path) => this.free(path)) ?? null;
  }

  /** Whether a way touches nothing, all along it. */
  free(path: Path): boolean {
    const [a, b] = [path(0), path(1)];
    const n = Math.max(24, Math.min(3000, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.25)));
    let from = a;
    for (let i = 1; i < n; i++) {
      const p = path(i / n);
      // Close to its ends there may be a little less room.
      const end = Math.min(Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z), Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z));
      if (!this.clear(from, p, end < 1.5 ? this.room * 0.55 : this.room)) return false;
      from = p;
    }
    return true;
  }
}

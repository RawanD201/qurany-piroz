/**
 * Keeps a camera out of threads, plants and everything else that is solid, whoever moves it:
 * the story, a blend from one place to another, the visitor. The same as in the simulations
 * that are walked (shared-controls/solid/guard.ts), but for a scene that reaches from a
 * spider to a house: the room it keeps grows with the distance, and so do its steps.
 */
export interface Air {
  /** Whether a ball of radius `r` there would touch something solid. */
  blockedAt(x: number, y: number, z: number, r: number): boolean;
  /** Room to keep around a camera there (cm); more than its near plane reaches. */
  roomAt(x: number, y: number, z: number): number;
  /** Height of the ground. */
  groundHeight(x: number, z: number): number;
}

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

/** A way through the air, by how much of it is done (0..1). */
export type Path = (t: number) => Point3;

const smooth = (t: number): number => t * t * (3 - 2 * t);
const unit = (t: number): number => Math.max(0, Math.min(1, t));
const far = (a: Point3, b: Point3): number => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);

/** Steps aside that are tried, in rooms, the shortest first. */
const ASIDE: Point3[] = [];
for (const r of [0.6, 1.2, 2, 3, 4.2, 6, 8, 11, 15, 20, 28]) {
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

  constructor(private readonly air: Air) {}

  /** The next frame starts afresh: the camera has been set down somewhere else. */
  reset(): void {
    this.last = null;
    this.off.x = this.off.y = this.off.z = 0;
  }

  /** Lowest a camera may be there. */
  floor(x: number, y: number, z: number): number {
    return this.air.groundHeight(x, z) + 0.2 + 1.2 * this.air.roomAt(x, y, z);
  }

  /** Whether a camera may be there, with `share` of the room it should have. */
  open(x: number, y: number, z: number, share = 1): boolean {
    return y >= this.floor(x, y, z) - 0.01 - (1 - share) && !this.air.blockedAt(x, y, z, this.air.roomAt(x, y, z) * share);
  }

  /** Whether one can go straight from one point to the other. */
  clear(a: Point3, b: Point3, share = 1): boolean {
    const l = far(a, b);
    let s = 0;
    do {
      const t = l > 0 ? s / l : 1;
      s = Math.min(l, s + this.air.roomAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t) * share * 0.7);
      const u = l > 0 ? s / l : 1;
      if (!this.open(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u, share)) return false;
    } while (s < l);
    return true;
  }

  /** The nearest open place to one that is not, reached without passing through anything if there is one. */
  aside(p: Point3, from: Point3 | null, near: Point3 = p): Point3 | null {
    const room = this.air.roomAt(p.x, p.y, p.z);
    let best: Point3 | null = null;
    let least = Infinity;
    for (const c of ASIDE) {
      const at = { x: p.x + c.x * room, y: p.y + c.y * room, z: p.z + c.z * room };
      const cost = far(p, at) + 0.6 * far(near, at);
      if (cost < least && this.open(at.x, at.y, at.z) && (!from || this.clear(from, at, 0.6))) [least, best] = [cost, at];
    }
    return best;
  }

  /** Moves the camera out of whatever it would be in. True when it had to. */
  keep(p: Point3, dt: number): boolean {
    const { off, last } = this;
    p.y = Math.max(p.y, this.floor(p.x, p.y, p.z));
    const to = { x: 0, y: 0, z: 0 };
    if (!this.open(p.x, p.y, p.z)) {
      const was = { x: p.x + off.x, y: p.y + off.y, z: p.z + off.z };
      const at = this.aside(p, last, was) ?? this.aside(p, null, was);
      if (at) [to.x, to.y, to.z] = [at.x - p.x, at.y - p.y, at.z - p.z];
    }
    const k = last ? 1 - Math.exp(-5 * dt) : 1;
    const eased = { x: off.x + (to.x - off.x) * k, y: off.y + (to.y - off.y) * k, z: off.z + (to.z - off.z) * k };
    for (const o of [eased, to]) {
      const at = { x: p.x + o.x, y: p.y + o.y, z: p.z + o.z };
      if (!this.open(at.x, at.y, at.z) || (last && o === eased && !this.clear(last, at, 0.6))) continue;
      Object.assign(off, o);
      Object.assign(p, at);
      break;
    }
    this.last = { x: p.x, y: p.y, z: p.z };
    return Math.hypot(off.x, off.y, off.z) > 1e-3;
  }

  /** A way through the air that touches nothing: straight, in a curve, or up, across and down; null where there is none. */
  route(a: Point3, b: Point3): Path | null {
    const paths: Path[] = [];
    for (const arc of [0, 6, 16, 35, 65, 110, 190, 340]) paths.push((t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + arc * 4 * t * (1 - t), z: a.z + (b.z - a.z) * t }));
    for (const up of [12, 35, 80, 180]) {
      const high = Math.max(a.y, b.y) + up;
      for (const k of [0.15, 0.32]) {
        paths.push((t) => {
          const s = smooth(unit((t - k) / (1 - 2 * k)));
          return { x: a.x + (b.x - a.x) * s, y: t < 0.5 ? a.y + (high - a.y) * smooth(unit(t / 0.42)) : b.y + (high - b.y) * (1 - smooth(unit((t - 0.58) / 0.42))), z: a.z + (b.z - a.z) * s };
        });
      }
    }
    return paths.find((path) => this.free(path)) ?? null;
  }

  private free(path: Path): boolean {
    const [a, b] = [path(0), path(1)];
    let from = a;
    for (let i = 1; i <= 60; i++) {
      const p = path(i / 60);
      // Close to its ends there may be a little less room.
      const end = Math.min(far(p, a), far(p, b));
      if (!this.clear(from, p, end < 4 * this.air.roomAt(p.x, p.y, p.z) ? 0.6 : 1)) return false;
      from = p;
    }
    return true;
  }
}

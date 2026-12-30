/**
 * The room that people and animals take up, thousands of them: a body is one circle or a few
 * in a row along its heading. It is entered once and then only moved, so whoever stands still
 * costs nothing.
 */
/** Circles: how far ahead of the middle, and how wide (metres, for a scale of 1). */
export type Shape = ReadonlyArray<readonly [ahead: number, r: number]>;

export const PERSON: Shape = [[0, 0.3]];
/** Height of a person with what they wear on their head. */
export const PERSON_TALL = 1.85;

const CELL = 2;
const SLOTS = 8192;
/** Directions tried when somebody is in the way, from the wanted one. */
const ASIDE = [0, 0.45, -0.45, 0.95, -0.95, 1.5, -1.5];
/** How far ahead of itself a body looks (m). */
const AHEAD = 0.5;

/** What someone who walks remembers from one step to the next. */
export interface Stride {
  /** The side on which they pass others now: 1 or -1. */
  side: number;
  /** Seconds they still keep to a direction once taken. */
  dodging: number;
  dodge: number;
  /** Seconds without getting on. */
  stuck: number;
}

export const stride = (): Stride => ({ side: 1, dodging: 0, dodge: 0, stuck: 0 });

/** Whether a circle there would touch a wall. */
export type Walls = (x: number, z: number, r: number) => boolean;

export class Throng {
  // One entry for each circle.
  private readonly x: number[] = [];
  private readonly z: number[] = [];
  private readonly r: number[] = [];
  private readonly tall: number[] = [];
  private readonly body: number[] = [];
  private readonly slot: number[] = [];
  private readonly next: number[] = [];
  private readonly prev: number[] = [];
  private readonly head = new Int32Array(SLOTS).fill(-1);
  // One entry for each body.
  private readonly first: number[] = [];
  private readonly shape: Shape[] = [];
  private readonly size: number[] = [];
  /** Where a body is walking to (its heading), or NaN while it stands. */
  private readonly going: number[] = [];
  /** The widest circle there is. */
  private widest = 0;
  /** Who was met by the last question asked; -1: nobody. */
  met = -1;

  /** A new body; it is nowhere until it is `put` somewhere. */
  add(shape: Shape = PERSON, size = 1, tall = PERSON_TALL): number {
    const id = this.first.length;
    this.first.push(this.x.length);
    this.shape.push(shape);
    this.size.push(size);
    this.going.push(NaN);
    for (const [, r] of shape) {
      this.x.push(0);
      this.z.push(0);
      this.r.push(r * size);
      this.widest = Math.max(this.widest, r * size);
      this.tall.push(tall * size);
      this.body.push(id);
      this.slot.push(-1);
      this.next.push(-1);
      this.prev.push(-1);
    }
    return id;
  }

  resize(id: number, size: number, tall = PERSON_TALL): void {
    this.size[id] = size;
    this.shape[id].forEach(([, r], i) => {
      this.r[this.first[id] + i] = r * size;
      this.widest = Math.max(this.widest, r * size);
      this.tall[this.first[id] + i] = tall * size;
    });
  }

  private static hash(i: number, j: number): number {
    return ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0) % SLOTS;
  }

  private unlink(k: number): void {
    const s = this.slot[k];
    if (s < 0) return;
    const [n, p] = [this.next[k], this.prev[k]];
    if (p >= 0) this.next[p] = n;
    else this.head[s] = n;
    if (n >= 0) this.prev[n] = p;
    this.slot[k] = -1;
  }

  /** Sets a body down, or moves it, wherever that is. `yaw`: its nose points to (sin, cos). */
  put(id: number, x: number, z: number, yaw = 0): void {
    const shape = this.shape[id];
    for (let i = 0; i < shape.length; i++) {
      const k = this.first[id] + i;
      const ahead = shape[i][0] * this.size[id];
      const px = ahead ? x + Math.sin(yaw) * ahead : x;
      const pz = ahead ? z + Math.cos(yaw) * ahead : z;
      this.x[k] = px;
      this.z[k] = pz;
      const s = Throng.hash(Math.floor(px / CELL), Math.floor(pz / CELL));
      if (s === this.slot[k]) continue;
      this.unlink(k);
      const h = this.head[s];
      this.slot[k] = s;
      this.next[k] = h;
      this.prev[k] = -1;
      if (h >= 0) this.prev[h] = k;
      this.head[s] = k;
    }
  }

  /** Takes a body out: it is not there any more. */
  take(id: number): void {
    for (let i = 0; i < this.shape[id].length; i++) this.unlink(this.first[id] + i);
    this.going[id] = NaN;
  }

  here(id: number): boolean {
    return this.slot[this.first[id]] >= 0;
  }

  /** Tells the others which way this body is walking (NaN: it stands). */
  heads(id: number, yaw: number): void {
    this.going[id] = yaw;
  }

  /** How deep a circle reaches into somebody else than `self`; 0 where it touches no one. */
  depth(x: number, z: number, r: number, self: number): number {
    let most = 0;
    this.met = -1;
    const reach = r + this.widest;
    const i1 = Math.floor((x + reach) / CELL);
    const j0 = Math.floor((z - reach) / CELL);
    const j1 = Math.floor((z + reach) / CELL);
    for (let i = Math.floor((x - reach) / CELL); i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        for (let k = this.head[Throng.hash(i, j)]; k >= 0; k = this.next[k]) {
          if (this.body[k] === self) continue;
          const dx = this.x[k] - x;
          const dz = this.z[k] - z;
          const w = this.r[k] + r - most;
          if (w <= 0 || dx * dx + dz * dz >= w * w) continue;
          most = this.r[k] + r - Math.sqrt(dx * dx + dz * dz);
          this.met = this.body[k];
        }
      }
    }
    return most;
  }

  /** The same for a whole body. */
  depthOf(id: number, x: number, z: number, yaw = 0): number {
    const shape = this.shape[id];
    if (shape.length === 1 && shape[0][0] === 0) return this.depth(x, z, this.r[this.first[id]], id);
    let most = 0;
    let met = -1;
    for (let i = 0; i < shape.length; i++) {
      const ahead = shape[i][0] * this.size[id];
      const d = this.depth(x + Math.sin(yaw) * ahead, z + Math.cos(yaw) * ahead, this.r[this.first[id] + i], id);
      if (d > most) [most, met] = [d, this.met];
    }
    this.met = met;
    return most;
  }

  /** Whether a ball in the air touches somebody else than `self`. `ground`: height of the ground there. */
  hitAt(x: number, y: number, z: number, r: number, ground: number, self = -1): boolean {
    const up = y - ground;
    const reach = r + this.widest;
    if (up > 6) return false;
    const i1 = Math.floor((x + reach) / CELL);
    const j0 = Math.floor((z - reach) / CELL);
    const j1 = Math.floor((z + reach) / CELL);
    for (let i = Math.floor((x - reach) / CELL); i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        for (let k = this.head[Throng.hash(i, j)]; k >= 0; k = this.next[k]) {
          if (this.body[k] === self) continue;
          const over = Math.max(0, up - this.tall[k]);
          if (over >= r) continue;
          const d = Math.max(0, Math.hypot(this.x[k] - x, this.z[k] - z) - this.r[k]);
          if (d * d + over * over < r * r) return true;
        }
      }
    }
    return false;
  }

  /**
   * One step of a person towards (tx, tz), at most `step` long, past whoever and whatever
   * is in the way: straight on, a little aside, or not at all. Writes where they come to
   * into `at` and returns how far that is.
   */
  walk(id: number, at: { x: number; z: number }, tx: number, tz: number, step: number, dt: number, s: Stride, walls: Walls): number {
    const { x, z } = at;
    const d = Math.hypot(tx - x, tz - z);
    if (d < 1e-6 || step <= 0) return 0;
    const r = this.r[this.first[id]];
    const want = Math.atan2(tx - x, tz - z);
    // How deep they are in somebody, or in a wall, already: hardly ever asked.
    let here = -1;
    const deep = (): number => (here < 0 ? (here = this.depth(x, z, r, id)) : here);
    s.dodging -= dt;
    // Whoever follows somebody going the same way waits for them, and does not push past.
    let patient = false;
    for (let k = s.dodging > 0 ? -1 : 0; k < ASIDE.length; k++) {
      const off = k < 0 ? s.dodge : ASIDE[k] * s.side;
      if (off && k >= 0 && patient && s.stuck < 0.8) break;
      const go = off ? step * 0.85 : Math.min(d, step);
      const sx = Math.sin(want + off);
      const sz = Math.cos(want + off);
      const nx = x + sx * go;
      const nz = z + sz * go;
      if (walls(nx, nz, r) && !walls(x, z, r)) continue;
      const there = this.depth(nx, nz, r, id);
      if (there > 0) {
        const { met } = this;
        if (there >= deep()) {
          if (!off) patient = this.follows(want, met);
          continue;
        }
      }
      // A look ahead, but not beyond the place they are going to.
      const far = off ? AHEAD : Math.min(AHEAD, d);
      if (far > go) {
        if (off && walls(x + sx * far, z + sz * far, r) && !walls(x, z, r)) continue;
        const then = this.depth(x + sx * far, z + sz * far, r, id);
        if (then > 0) {
          const { met } = this;
          if (then > deep()) {
            if (!off) patient = this.follows(want, met);
            continue;
          }
        }
      }
      if (off && k >= 0) {
        s.dodge = off;
        s.dodging = 0.4;
        s.side = off * s.side > 0 ? s.side : -s.side;
      }
      at.x = nx;
      at.z = nz;
      s.stuck = off ? s.stuck + dt * 0.25 : Math.max(0, s.stuck - dt * 2);
      this.put(id, nx, nz, want);
      this.going[id] = want;
      return go;
    }
    s.stuck += dt;
    this.going[id] = NaN;
    return 0;
  }

  private follows(want: number, other: number): boolean {
    const g = other >= 0 ? this.going[other] : NaN;
    return Math.cos(want - g) > 0.6;
  }

  /** The free place nearest to a point, for a circle of radius `r`; the point itself if there is none near. */
  place(x: number, z: number, r: number, self: number, walls: Walls): [number, number] {
    for (let d = 0; d < 14; d += 0.35) {
      const n = d === 0 ? 1 : Math.ceil((d * Math.PI * 2) / 0.5);
      for (let i = 0; i < n; i++) {
        const a = i * 2.399 + d * 7;
        const px = x + Math.sin(a) * d;
        const pz = z + Math.cos(a) * d;
        if (!walls(px, pz, r) && this.depth(px, pz, r, self) <= 0) return [px, pz];
      }
    }
    return [x, z];
  }
}

/**
 * Many people and animals on the move at once: each goes to its place, sees in time whom and
 * what it would run into, and goes past on the free side. Where it gets tight they make room
 * for each other, so that nobody ends up inside anybody, or inside a wall. The visitor (or a
 * camera close to the ground) is one of them, only that nobody pushes it.
 *
 *   throng.begin();                       // every frame: everyone who is there
 *   throng.add(body);
 *   throng.walk(body, x, z, speed, dt);   // whoever wants to get somewhere
 *   throng.part();                        // and at the end they make room for each other
 */
import { type Blocked, type DetourOptions, type XZ, detour, straight } from './detour';

/** Circles in a row along the way it faces: how far ahead of its middle, and how wide (m). */
export type Shape = ReadonlyArray<readonly [ahead: number, r: number]>;

export const PERSON: Shape = [[0, 0.3]];

export interface Body {
  x: number;
  z: number;
  /** The way it faces: 0 towards +z, a quarter turn towards +x. */
  yaw: number;
  shape: Shape;
  /** How readily it makes room: 0 stands fast, 1 as people do. */
  yields: number;
  /** How it moves now (m/s). */
  vx: number;
  vz: number;
  /** The side on which it is getting past something, in radians off its way. */
  off: number;
  /** Seconds until it looks ahead again. */
  look: number;
  /** Has moved or been pushed: others may have to make room. */
  awake: boolean;
  /** Its goal, how near it has come to it, and how long it has not got any nearer. */
  goalX: number;
  goalZ: number;
  best: number;
  stuck: number;
  /** After how long it looks for a way round (s). */
  again: number;
  /** A way round walls that has been looked up. */
  way: XZ[];
  /** Where it is entered this moment. */
  first: number;
}

/** How long one tries by oneself before looking up a way round (s). */
const PATIENCE = 1.2;

export const body = (shape: Shape = PERSON, yields = 1): Body => ({ x: 0, z: 0, yaw: 0, shape, yields, vx: 0, vz: 0, off: 0, look: 0, awake: false, goalX: NaN, goalZ: NaN, best: Infinity, stuck: 0, again: PATIENCE, way: [], first: -1 });

const CELL = 2.5;
const SLOTS = 8192;
/** The widest circle, and how far one can have moved since it was entered. */
const MARGIN = 1.2;
/** So much may an edge be grazed (m); a way out of a tight spot is looked up with half of it. */
const GRAZE = 0.01;
/** Seconds that one looks ahead. */
const AHEAD = 1;
/** Ways that are tried: straight on first, and on the right before the left. */
const TURNS = [0, -0.35, 0.35, -0.75, 0.75, -1.2, 1.2, -1.75, 1.75];

const wrap = (a: number): number => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

export class Throng {
  private readonly head = new Int32Array(SLOTS).fill(-1);
  private readonly next: number[] = [];
  /** Circles: x, z, radius; and whose they are. */
  private at = new Float64Array(3 * 1024);
  private readonly of: Body[] = [];
  private n = 0;
  private readonly all: Body[] = [];
  /** Circles of those near someone who is looking for their way. */
  private readonly near: number[] = [];
  /** Ways round walls that may still be looked up in this moment. */
  private plans = 0;

  /** `walls`: whether a body of that radius would touch something that stands there. */
  constructor(private readonly walls: Blocked, private readonly round: DetourOptions = { cell: 0.6, pad: 9 }) {}

  /** A new moment: everyone is entered again. */
  begin(): void {
    this.head.fill(-1);
    this.n = 0;
    this.all.length = 0;
    this.plans = 1;
  }

  private slot(i: number, j: number): number {
    return ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0) % SLOTS;
  }

  add(b: Body): void {
    b.first = this.n;
    this.all.push(b);
    if ((this.n + b.shape.length) * 3 > this.at.length) {
      const more = new Float64Array(this.at.length * 2);
      more.set(this.at);
      this.at = more;
    }
    for (const [, r] of b.shape) {
      this.at[this.n * 3 + 2] = r;
      this.of[this.n++] = b;
    }
    this.lay(b);
    for (let k = b.first; k < this.n; k++) {
      const s = this.slot(Math.floor(this.at[k * 3] / CELL), Math.floor(this.at[k * 3 + 1] / CELL));
      this.next[k] = this.head[s];
      this.head[s] = k;
    }
  }

  /** Moves its circles to where it is. */
  private lay(b: Body): void {
    const [s, c] = [Math.sin(b.yaw), Math.cos(b.yaw)];
    for (let k = 0; k < b.shape.length; k++) {
      this.at[(b.first + k) * 3] = b.x + s * b.shape[k][0];
      this.at[(b.first + k) * 3 + 1] = b.z + c * b.shape[k][0];
    }
  }

  /** Whether there is room for somebody between the walls there. */
  open(x: number, z: number, r = 0.35): boolean {
    return !this.walls(x, z, r);
  }

  /** How deep a circle there would reach into somebody else; 0 where it touches no one. */
  depth(x: number, z: number, r: number, who: Body | null = null): number {
    let most = 0;
    const reach = r + MARGIN;
    const [i1, j1] = [Math.floor((x + reach) / CELL), Math.floor((z + reach) / CELL)];
    for (let i = Math.floor((x - reach) / CELL); i <= i1; i++) {
      for (let j = Math.floor((z - reach) / CELL); j <= j1; j++) {
        for (let k = this.head[this.slot(i, j)]; k >= 0; k = this.next[k]) {
          if (this.of[k] === who) continue;
          const deep = this.at[k * 3 + 2] + r - Math.hypot(this.at[k * 3] - x, this.at[k * 3 + 1] - z);
          if (deep > most) most = deep;
        }
      }
    }
    return most;
  }

  /** Whether a whole body, made `less` narrower, can stand there without touching a wall. */
  private fits(b: Body, x: number, z: number, yaw: number, less: number): boolean {
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
    for (const [ahead, r] of b.shape) if (r > less && this.walls(x + s * ahead, z + c * ahead, r - less)) return false;
    return true;
  }

  /** How deep it would stand in a wall there, in steps of 6 cm. */
  private pinch(b: Body, x: number, z: number, yaw: number): number {
    let k = 0;
    while (k < 8 && !this.fits(b, x, z, yaw, GRAZE + k * 0.06)) k++;
    return k;
  }

  /** Whether it would get into a wall there, or deeper into one that it touches already. */
  private worse(b: Body, x: number, z: number, yaw: number): boolean {
    return !this.fits(b, x, z, yaw, GRAZE) && this.pinch(b, x, z, yaw) > this.pinch(b, b.x, b.z, b.yaw);
  }

  /** Turns a body on the spot, unless a wall is in the way of it. */
  turn(b: Body, yaw: number): void {
    if (b.shape.length > 1) {
      if (Math.abs(wrap(yaw - b.yaw)) < 1e-4 || this.worse(b, b.x, b.z, yaw)) return;
      b.awake = true;
    }
    b.yaw = yaw;
    this.lay(b);
  }

  /** It has been put somewhere else by whoever leads it. */
  moved(b: Body): void {
    this.lay(b);
  }

  /** A new goal is a new way. */
  private aim(b: Body, x: number, z: number): void {
    if (Math.abs(b.goalX - x) < 1e-3 && Math.abs(b.goalZ - z) < 1e-3) return;
    b.goalX = x;
    b.goalZ = z;
    b.best = Infinity;
    b.stuck = 0;
    b.again = PATIENCE;
    b.look = 0;
    b.way.length = 0;
  }

  /**
   * One step towards (x, z), around whatever is in the way. Returns how far it went;
   * `body.stuck` tells for how many seconds it has not got any nearer.
   */
  walk(b: Body, x: number, z: number, speed: number, dt: number): number {
    if (dt <= 0) return 0;
    this.aim(b, x, z);
    this.follow(b);
    const near = b.way.length ? Math.hypot(b.way[0][0] - b.x, b.way[0][1] - b.z) : Math.hypot(x - b.x, z - b.z);
    if (near < b.best - 0.05) {
      b.best = near;
      b.stuck = 0;
      b.again = PATIENCE;
    } else b.stuck += dt;
    if (b.stuck > b.again && this.plans > 0 && Math.hypot(x - b.x, z - b.z) > 1) this.plan(b, x, z);
    const [gx, gz] = b.way.length ? b.way[0] : [x, z];
    const [dx, dz] = [gx - b.x, gz - b.z];
    const d = Math.hypot(dx, dz);
    if (d < 1e-3) return this.rest(b);
    const want = Math.atan2(dx, dz);
    b.look -= dt;
    if (b.look <= 0) {
      b.look = 0.1 + (b.first % 5) * 0.012;
      const open = this.choose(b, want, speed, Math.min(d, speed * AHEAD));
      if (open <= 0) {
        b.off = 0;
        return this.rest(b);
      }
      b.vx = Math.sin(want + b.off) * speed * open;
      b.vz = Math.cos(want + b.off) * speed * open;
    }
    const pace = Math.hypot(b.vx, b.vz) / speed;
    if (pace < 0.02) return 0;
    let heading = want + b.off;
    let go = Math.min(b.off ? Infinity : d, speed * pace * dt);
    if (b.shape.length > 1) {
      // A long body turns before it goes: it cannot step sideways.
      const turn = wrap(heading - b.yaw);
      const yaw = b.yaw + Math.sign(turn) * Math.min(Math.abs(turn), dt * 2.4);
      const tight = this.worse(b, b.x, b.z, yaw);
      if (!tight) b.yaw = yaw;
      heading = b.yaw;
      go *= Math.max(0.12, Math.cos(wrap(want + b.off - b.yaw)));
      // Where there is no room to turn, it steps back first.
      if (tight && this.worse(b, b.x + Math.sin(heading) * go, b.z + Math.cos(heading) * go, b.yaw)) go = -Math.min(speed, 1) * 0.5 * dt;
    }
    let [nx, nz] = [b.x + Math.sin(heading) * go, b.z + Math.cos(heading) * go];
    // Whoever grazes an edge on foot slides along it.
    for (let k = 1; b.shape.length === 1 && k < TURNS.length && this.worse(b, nx, nz, b.yaw); k++) {
      nx = b.x + Math.sin(heading + TURNS[k]) * go * 0.7;
      nz = b.z + Math.cos(heading + TURNS[k]) * go * 0.7;
    }
    if (this.worse(b, nx, nz, b.yaw)) {
      b.look = 0;
      return this.rest(b);
    }
    b.x = nx;
    b.z = nz;
    b.awake = true;
    this.lay(b);
    return Math.abs(go);
  }

  /** Leaves out the points of its way that it has come to, but cuts no corner that a wall fills. */
  private follow(b: Body): void {
    const long = b.shape.length > 1;
    while (b.way.length) {
      const d = Math.hypot(b.way[0][0] - b.x, b.way[0][1] - b.z);
      if (d > (long ? 1.5 : 0.5)) return;
      // The last point may lie short of the goal: from there it goes on by itself.
      if (d > (long ? 0.6 : 0.08) && b.way.length > 1 && !straight([b.x, b.z], b.way[1], this.walls, b.shape[0][1] + 0.03)) return;
      b.way.shift();
      b.best = Infinity;
    }
  }

  /** Stands still. */
  rest(b: Body): number {
    b.vx = b.vz = 0;
    return 0;
  }

  private plan(b: Body, x: number, z: number): void {
    this.plans--;
    const r = Math.max(...b.shape.map((s) => s[1])) + 0.05;
    if (straight([b.x, b.z], [x, z], this.walls, r)) {
      // Nothing but others is in the way: that takes patience.
      b.again = b.stuck + 0.8;
      return;
    }
    // Only as far as the squares stay few.
    const l = Math.hypot(x - b.x, z - b.z);
    const far = Math.min(1, 26 / l);
    b.way = [];
    // Where the end of such a piece is taken, a little short of it; but nothing leads to a goal inside a wall.
    for (let t = far; t > (far < 1 ? far * 0.5 : 0.95) && !b.way.length; t -= far * 0.12) {
      const to = [b.x + (x - b.x) * t, b.z + (z - b.z) * t] as const;
      if (!this.walls(...to, r)) b.way = this.around(b, to, r);
    }
    if (b.way.length) {
      b.best = Infinity;
      b.stuck = 0;
    } else b.again = b.stuck + 2;
  }

  private around(b: Body, to: XZ, r: number): XZ[] {
    const from: XZ = [b.x, b.z];
    const way = detour(from, to, this.walls, r, this.round);
    if (way) return way;
    // Wedged in between rocks: first back out, in small steps, to where there is room.
    const tight = b.shape[0][1] - GRAZE / 2;
    for (let k = 0, tried = 0; k < 72 && tried < 12; k++) {
      const l = 0.35 + Math.floor(k / 12) * 0.35;
      const a = (k / 12) * Math.PI * 2;
      const p: XZ = [b.x + Math.sin(a) * l, b.z + Math.cos(a) * l];
      if (this.walls(...p, r)) continue;
      tried++;
      const out = straight(from, p, this.walls, tight) ? [p] : detour(from, p, this.walls, tight, { cell: 0.12, pad: 1.2 });
      const on = out && detour(p, to, this.walls, r, this.round);
      if (on) return [...out, ...on];
    }
    return [];
  }

  /** Looks for the way with the most room and the least detour; returns the pace there (0: wait). */
  private choose(b: Body, want: number, speed: number, reach: number): number {
    // Those who could be met within the time looked ahead.
    const ks = this.near;
    ks.length = 0;
    const wide = Math.max(b.shape[0][1], b.shape[b.shape.length - 1][1]);
    const lead = b.shape.length > 1 ? b.shape[b.shape.length - 1][0] : 0;
    const [hx, hz] = [b.x + Math.sin(b.yaw) * lead, b.z + Math.cos(b.yaw) * lead];
    const far = wide + MARGIN + speed * AHEAD;
    const [i1, j1] = [Math.floor((hx + far) / CELL), Math.floor((hz + far) / CELL)];
    for (let i = Math.floor((hx - far) / CELL); i <= i1; i++) {
      for (let j = Math.floor((hz - far) / CELL); j <= j1; j++) {
        for (let k = this.head[this.slot(i, j)]; k >= 0; k = this.next[k]) {
          const o = this.of[k];
          if (o === b) continue;
          const [ox, oz] = [this.at[k * 3] - hx, this.at[k * 3 + 1] - hz];
          if (ox * ox + oz * oz < far * far) ks.push(k);
        }
      }
    }
    // Close to a wall already: it may go along it, only not nearer.
    let room = wide + 0.03;
    if (this.walls(hx, hz, room)) room = wide - GRAZE / 2;
    while (room > 0.1 && this.walls(hx, hz, room)) room -= 0.03;
    let least = Infinity;
    let best = 0;
    let pace = 0;
    const see = Math.min(speed * 0.5, 1.6);
    // Between walls that leave no way that far ahead, it looks right before its feet, squeezes through and goes slowly.
    for (let turn = 0; turn < TURNS.length * 2; turn++) {
      const close = turn >= TURNS.length;
      if (turn === TURNS.length) {
        if (least < Infinity) break;
        room = Math.min(room, wide - GRAZE / 2);
      }
      const off = TURNS[turn % TURNS.length];
      const a = want + off;
      const [vx, vz] = [Math.sin(a) * speed, Math.cos(a) * speed];
      // Walls: a little ahead, halfway there, and where the next step would lead.
      const l = close ? 0.3 : Math.max(0.3, off ? see : Math.min(see, reach));
      let blocked = l > 0.7 && this.walls(hx + Math.sin(a) * 0.3, hz + Math.cos(a) * 0.3, room);
      for (let t = 1; t <= 2 && !blocked; t++) blocked = this.walls(hx + (Math.sin(a) * l * t) / 2, hz + (Math.cos(a) * l * t) / 2, room);
      if (blocked) continue;
      let meets = AHEAD;
      for (const k of ks) {
        const o = this.of[k];
        const r = wide + this.at[k * 3 + 2] + 0.06;
        const [px, pz] = [this.at[k * 3] - hx, this.at[k * 3 + 1] - hz];
        const [ux, uz] = [vx - o.vx, vz - o.vz];
        const c = px * px + pz * pz - r * r;
        const along = px * ux + pz * uz;
        if (along <= 0) continue;
        if (c <= 0) {
          // Touching already: not further into them.
          meets = Math.min(meets, 0.02);
          continue;
        }
        const u2 = ux * ux + uz * uz;
        const disc = along * along - u2 * c;
        if (disc <= 0) continue;
        const t = (along - Math.sqrt(disc)) / u2;
        if (t < meets) meets = t;
      }
      // Whoever only wants to get as far as here is not disturbed by those behind it.
      if (meets * speed > reach + 0.1 && !off) meets = AHEAD;
      const cost = Math.abs(off) + (off * b.off < 0 ? 0.5 : 0) + (off > 0 ? 0.08 : 0) + (AHEAD - meets) * 2.4 + (meets < 0.15 ? 1.6 : 0);
      if (cost < least) {
        least = cost;
        best = off;
        pace = (meets < 0.06 ? 0 : meets < 0.5 ? 0.35 + meets * 1.3 : 1) * (close ? Math.min(1, 0.9 / speed) : 1);
      }
      if (!off && meets >= AHEAD) break;
    }
    b.off = best;
    return least === Infinity ? 0 : pace;
  }

  /** They make room for each other where they have come too close. */
  part(rounds = 3): void {
    for (let t = 0; t < rounds; t++) {
      let any = false;
      for (const b of this.all) if (b.awake && this.shove(b)) any = true;
      if (!any) break;
    }
    for (const b of this.all) b.awake = false;
  }

  private shove(b: Body): boolean {
    let any = false;
    for (let c = 0; c < b.shape.length; c++) {
      const me = b.first + c;
      const r = b.shape[c][1];
      const reach = r + MARGIN;
      const [x, z] = [this.at[me * 3], this.at[me * 3 + 1]];
      const [i1, j1] = [Math.floor((x + reach) / CELL), Math.floor((z + reach) / CELL)];
      for (let i = Math.floor((x - reach) / CELL); i <= i1; i++) {
        for (let j = Math.floor((z - reach) / CELL); j <= j1; j++) {
          for (let k = this.head[this.slot(i, j)]; k >= 0; k = this.next[k]) {
            const o = this.of[k];
            if (o === b || (!o.yields && !b.yields)) continue;
            let [dx, dz] = [this.at[me * 3] - this.at[k * 3], this.at[me * 3 + 1] - this.at[k * 3 + 1]];
            let d = Math.hypot(dx, dz);
            const deep = r + this.at[k * 3 + 2] - d;
            if (deep <= 0.004) continue;
            if (d < 1e-4) [dx, dz, d] = [Math.sin(me), Math.cos(me), 1];
            // A little to the side, so that two who meet head on slip past each other.
            const [ux, uz] = [dx / d + (dz / d) * 0.15, dz / d - (dx / d) * 0.15];
            const mine = b.yields / (b.yields + o.yields);
            const left = deep - this.push(b, ux, uz, deep * mine) - this.push(o, -ux, -uz, deep * (1 - mine));
            // Where one has a wall behind it, the other gives way.
            if (left > 0.004) {
              if (b.yields) this.push(b, ux, uz, left);
              if (o.yields) this.push(o, -ux, -uz, left);
            }
            any = true;
          }
        }
      }
    }
    return any;
  }

  /** Moves somebody aside, unless a wall is there; returns how far. */
  private push(b: Body, ux: number, uz: number, l: number): number {
    if (l <= 0) return 0;
    const [nx, nz] = [b.x + ux * l, b.z + uz * l];
    if (this.worse(b, nx, nz, b.yaw)) return 0;
    b.x = nx;
    b.z = nz;
    b.awake = true;
    this.lay(b);
    return l;
  }
}

/** The same way with fewer points, `step` apart at most, so that whoever is quick need not stop at each of them. */
export function thinned(way: readonly XZ[], walls: Blocked, r: number, step: number): XZ[] {
  const out: XZ[] = [way[0]];
  for (let i = 0; i < way.length - 1; ) {
    let j = i + 1;
    while (j + 1 < way.length && Math.hypot(way[j + 1][0] - way[i][0], way[j + 1][1] - way[i][1]) < step) j++;
    while (j > i + 1 && !straight(way[i], way[j], walls, r)) j--;
    out.push(way[j]);
    i = j;
  }
  return out;
}

/** A place for somebody; `r`: how much room is needed there, if not as much as for the others. */
export interface Place {
  x: number;
  z: number;
  r?: number;
}

/**
 * Places set apart: each stays where it is if there is room for it, or moves to the nearest
 * spot that is free of walls and of those before it. No chance is involved.
 */
export function apart<T extends Place>(places: readonly T[], room: number, walls: Blocked): T[] {
  const widest = places.reduce((m, p) => Math.max(m, p.r ?? room), room);
  const cell = widest * 2 + 0.06;
  const grid = new Map<number, T[]>();
  const key = (i: number, j: number): number => (i + 65536) * 131072 + j + 65536;
  const free = (x: number, z: number, r: number): boolean => {
    if (walls(x, z, r)) return false;
    const [i, j] = [Math.floor(x / cell), Math.floor(z / cell)];
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const o of grid.get(key(a, b)) ?? []) if (Math.hypot(o.x - x, o.z - z) < r + (o.r ?? room) + 0.06) return false;
    return true;
  };
  return places.map((p) => {
    const r = p.r ?? room;
    let { x, z } = p;
    search: for (let ring = 0; ring < 80 && !free(x, z, r); ring++) {
      const l = 0.25 + ring * 0.25;
      const n = Math.max(8, Math.round(l * 12));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + ring;
        [x, z] = [p.x + Math.cos(a) * l, p.z + Math.sin(a) * l];
        if (free(x, z, r)) break search;
      }
      [x, z] = [p.x, p.z];
    }
    const q = { ...p, x, z };
    const c = key(Math.floor(x / cell), Math.floor(z / cell));
    const list = grid.get(c);
    if (list) list.push(q);
    else grid.set(c, [q]);
    return q;
  });
}

/**
 * People and animals whom the story sends somewhere, and who get there without walking
 * through anything. The story says every moment where somebody belongs (`tx`, `tz`); the
 * crowd lets them walk there at their own pace, round tents, wells and trees, past one
 * another and past the visitor. Whatever happens, no two of them end up in one another.
 */
import type { Shape } from './bodies';
import { detour, type XZ } from './detour';
import type { Solids } from './solids';

export interface Member {
  /** Where the story wants them, and which way they face once there. */
  tx: number;
  tz: number;
  face: number;
  /** Where they are. */
  x: number;
  z: number;
  yaw: number;
  /** The room they take up, how far that is turned from `yaw`, and how tall they are. */
  shape: Shape;
  askew: number;
  tall: number;
  /** Fastest pace (m/s), and how quickly they turn (per second). */
  pace: number;
  turn: number;
  /** Is there at all; whoever is not, is walked through and is simply where they belong. */
  here: boolean;
  /** How far they are there to be seen (0..1). */
  fade: number;
  /** Has been left so far behind by the story that they fade out, and in again where they belong. */
  lost: boolean;
  /** Stays where they are, whoever comes: asleep, or an animal lying down. */
  fixed: boolean;
  /** Is moved from outside, on a way of its own: makes room for nobody. */
  led: boolean;
  /** Their pace just now (m/s), smoothed. */
  walk: number;
  /** Seconds without getting on. */
  stuck: number;
  vx: number;
  vz: number;
  /** The speed they have chosen. */
  wx: number;
  wz: number;
  /** Nothing solid is near. */
  open: boolean;
  /** Where they were wanted last, and how fast that place moves. */
  px: number;
  pz: number;
  ux: number;
  uz: number;
  /** Where they were before this step. */
  ox: number;
  oz: number;
  /** The side on which they are going round something (-1, 0, 1), and for how long still. */
  hand: number;
  aside: number;
  /** On the way; whoever stands is not sent off again for a hand's breadth. */
  going: boolean;
  first: number;
  /** The way round what stands between them and their place, once going straight on led nowhere. */
  way: XZ[];
  /** The nearest they have come to where they are heading, and for how long no nearer (s). */
  best: number;
  idle: number;
  /** Seconds they will still stand and wait before they try again. */
  wait: number;
}

export function member(shape: Shape, tall: number, pace: number, turn: number): Member {
  return {
    tx: 0, tz: 0, face: 0, x: 0, z: 0, yaw: 0, shape, askew: 0, tall, pace, turn, here: false, fade: 0, lost: false, fixed: false, led: false, walk: 0, stuck: 0,
    vx: 0, vz: 0, wx: 0, wz: 0, open: false, px: 0, pz: 0, ux: 0, uz: 0, ox: 0, oz: 0, hand: 0, aside: 0, going: false, first: 0,
    way: [], best: Infinity, idle: 0, wait: 0,
  };
}

const CELL = 2;
const SLOTS = 8192;
/** Longest step of time (s): nobody may step over anybody. */
const STEP = 0.026;
/** Turns tried when the way is not clear (radians). */
const TURNS = [0.4, 0.8, 1.2, 1.6, 2.1, 2.7];
/** Each looks where to go on every so many steps, by turns. */
const LOOK = 3;
/** Further than this nobody moves within one step (m). */
const REACH = 0.3;
/** How far ahead others are thought of (s). */
const SOON = 0.6;
/** A little air between two bodies at rest. */
const AIR = 0.02;
/** Further than this behind the story, nobody is made to run after it (m). */
const TOO_FAR = 40;
/** Whoever stands this near to their place stays there (m). */
const NEAR = 0.3;

const slot = (i: number, j: number): number => ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0) % SLOTS;

export class Crowd {
  readonly members: Member[] = [];
  /** The visitor's body, or a camera close to the ground: nobody walks into it. */
  readonly visitor = { x: 0, z: 0, r: 0.36, here: false };

  // Everybody's circles: where, how wide, whose (-1 is the visitor).
  private cx = new Float64Array(1);
  private cz = new Float64Array(1);
  private cr = new Float64Array(1);
  private own = new Int32Array(1);
  private next = new Int32Array(1);
  private readonly head = new Int32Array(SLOTS).fill(-1);
  private n = 0;
  private widest = 0.5;
  private settling = false;
  private tick = 0;
  /** How deep each circle still was in another one when all had been moved apart. */
  private tight = new Float64Array(1);
  private readonly around: number[] = [];
  private readonly spot = { x: 0, z: 0 };

  constructor(private readonly solids: Solids | null, private readonly ground: (x: number, z: number) => number = () => 0) {}

  /** `most`: the largest number of circles any of their shapes has. */
  add(list: readonly Member[], most = 6): void {
    this.members.push(...list);
    const n = this.members.length * most + 1;
    this.cx = new Float64Array(n);
    this.cz = new Float64Array(n);
    this.cr = new Float64Array(n);
    this.own = new Int32Array(n);
    this.tight = new Float64Array(n);
    this.next = new Int32Array(n);
    this.head.fill(-1);
    this.n = 0;
  }

  /**
   * Tells somebody where they belong now, which way they face there, and how far they are to be
   * seen (`vis`). `snap`: at once, after a jump in the story; `settle` then places everybody.
   */
  send(m: Member, x: number, z: number, face: number, vis: number, dt: number, snap: boolean): void {
    const leap = Math.hypot(x - m.tx, z - m.tz);
    m.tx = x;
    m.tz = z;
    m.face = face;
    if (snap) {
      m.lost = false;
      m.fade = vis;
      m.here = vis > 0.02;
      return;
    }
    if (m.here && Math.hypot(x - m.x, z - m.z) > TOO_FAR) m.lost = true;
    // Unseen, one waits until one's place no longer rushes along with the story.
    if (m.lost && !m.here && leap < m.pace * dt * 1.2) m.lost = false;
    const shown = m.lost ? 0 : vis;
    m.fade += (shown - m.fade) * Math.min(1, dt * (m.lost ? 6 : 2));
    m.here = shown > 0.02 || m.fade > 0.03;
    if (!m.here) m.fade = 0;
  }

  /** Whether somebody is where they belong and stands still, turned as they are to face. */
  arrived(m: Member): boolean {
    if (m.walk > 0.4 || Math.hypot(m.ux, m.uz) > 0.3) return false;
    return Math.hypot(m.tx - m.x, m.tz - m.z) < 0.45 && Math.cos(m.face - m.yaw) > 0.98;
  }

  /** At once where they belong. */
  place(m: Member): void {
    m.x = m.px = m.tx;
    m.z = m.pz = m.tz;
    m.yaw = m.face;
    m.walk = m.vx = m.vz = m.wx = m.wz = m.ux = m.uz = m.stuck = 0;
    m.going = m.open = false;
    m.idle = m.wait = 0;
    m.best = Infinity;
    m.way.length = 0;
  }

  /** Enters everybody anew. */
  private lay(): void {
    this.head.fill(-1);
    this.n = 0;
    for (let k = 0; k < this.members.length; k++) {
      const m = this.members[k];
      if (!m.here) continue;
      m.first = this.n;
      const s = Math.sin(m.yaw + m.askew);
      const c = Math.cos(m.yaw + m.askew);
      const { shape } = m;
      for (let i = 0; i < shape.length; i++) this.enter(m.x + s * shape[i][0], m.z + c * shape[i][0], shape[i][1], k);
    }
    if (this.visitor.here) this.enter(this.visitor.x, this.visitor.z, this.visitor.r, -1);
  }

  private enter(x: number, z: number, r: number, who: number): void {
    const k = this.n++;
    this.cx[k] = x;
    this.cz[k] = z;
    this.cr[k] = r;
    this.own[k] = who;
    if (r > this.widest) this.widest = r;
    const s = slot(Math.floor(x / CELL), Math.floor(z / CELL));
    this.next[k] = this.head[s];
    this.head[s] = k;
  }

  /** Calls `f` with every circle that may be within `r` of a point. */
  private near(x: number, z: number, r: number, f: (k: number) => void): void {
    const i1 = Math.floor((x + r) / CELL);
    const j1 = Math.floor((z + r) / CELL);
    for (let i = Math.floor((x - r) / CELL); i <= i1; i++) {
      for (let j = Math.floor((z - r) / CELL); j <= j1; j++) for (let k = this.head[slot(i, j)]; k >= 0; k = this.next[k]) f(k);
    }
  }

  /** How deep a body would reach into somebody there; 0 where it touches no one. */
  depth(x: number, z: number, r: number): number {
    let most = 0;
    this.near(x, z, r + this.widest + 0.3, (k) => {
      if (this.own[k] < 0) return;
      const d = this.cr[k] + r - Math.hypot(this.cx[k] - x, this.cz[k] - z);
      if (d > most) most = d;
    });
    return most;
  }

  /** Whether a ball in the air would touch somebody. */
  touches(x: number, y: number, z: number, r: number): boolean {
    if (y - r - this.ground(x, z) > 4) return false;
    let hit = false;
    this.near(x, z, r + this.widest + 0.3, (k) => {
      if (hit || this.own[k] < 0) return;
      const m = this.members[this.own[k]];
      if (Math.hypot(this.cx[k] - x, this.cz[k] - z) < this.cr[k] + r && y - r < this.ground(m.x, m.z) + m.tall) hit = true;
    });
    return hit;
  }

  /** Everybody goes on for `dt` seconds. */
  update(dt: number): void {
    for (const m of this.members) {
      // A place that jumps does not move at that speed.
      const [dx, dz] = [m.tx - m.px, m.tz - m.pz];
      const k = dt > 0 && Math.hypot(dx, dz) < 2 * m.pace * dt ? 1 / dt : 0;
      m.ux = dx * k;
      m.uz = dz * k;
      m.best += Math.hypot(dx, dz);
      m.px = m.tx;
      m.pz = m.tz;
    }
    if (dt > 0) this.seek(dt);
    const n = Math.max(1, Math.ceil(dt / STEP));
    for (let i = 0; i < n; i++) this.step(dt / n);
    this.lay();
  }

  /** Whoever no longer gets nearer looks for a way round; where there is none, they stand and wait a while. */
  private seek(dt: number): void {
    // One a frame: the search takes a moment.
    let looked = false;
    for (const m of this.members) {
      if (!m.here || m.fixed) continue;
      const drift = Math.hypot(m.ux, m.uz);
      m.wait = drift > 0.3 ? 0 : m.wait - dt;
      if (!m.going) {
        m.idle = 0;
        m.best = Infinity;
        m.way.length = 0;
        continue;
      }
      const [gx, gz] = m.way[0] ?? [m.tx, m.tz];
      const d = Math.hypot(gx - m.x, gz - m.z);
      if (m.way.length && d < 0.6) {
        m.way.shift();
        m.best = Infinity;
        continue;
      }
      if (d < m.best - 0.15) {
        m.best = d;
        m.idle = 0;
        continue;
      }
      m.idle += dt;
      if (m.idle < 1.2 || looked) continue;
      looked = true;
      const had = m.way.length > 0;
      m.way.length = 0;
      m.idle = 0;
      m.best = Infinity;
      if (!had && this.solids) m.way = this.round(m);
      if (!m.way.length) m.wait = 3 + (m.first % 5) * 0.4;
    }
  }

  private round(m: Member): XZ[] {
    const { solids } = this;
    const far = Math.hypot(m.tx - m.x, m.tz - m.z);
    // A long animal keeps further off, where it can.
    for (const r of m.shape.length > 1 ? [1, 0.55] : [0.42]) {
      // To a free spot on the way, where the place is a long way off.
      for (let s = Math.min(1, 30 / far); s > 0.3; s -= 0.15) {
        const way = detour([m.x, m.z], [m.x + (m.tx - m.x) * s, m.z + (m.tz - m.z) * s], (x, z, k) => solids!.hit(x, z, k), r, { cell: 0.6, pad: 8 });
        if (way) return way;
      }
    }
    return [];
  }

  private step(h: number): void {
    this.lay();
    this.tick++;
    const { members } = this;
    let busy = this.visitor.here;
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      if (!m.here) {
        this.place(m);
        continue;
      }
      m.ox = m.x;
      m.oz = m.z;
      const far = Math.hypot(m.tx - m.x, m.tz - m.z);
      const drift = Math.hypot(m.ux, m.uz);
      const was = m.going;
      m.going = !m.fixed && h > 0 && m.wait <= 0 && (was ? far > 0.04 || drift > 0.05 : far > NEAR);
      if (!m.going) {
        if (!m.led) m.vx = m.vz = 0;
        m.open = false;
        continue;
      }
      if (!was || (i + this.tick) % LOOK === 0) this.steer(m, h, far, drift);
      // Nobody sets off or turns about in an instant.
      const k = Math.min(1, h * 9);
      m.vx += (m.wx - m.vx) * k;
      m.vz += (m.wz - m.vz) * k;
      busy = true;
    }
    this.face(h);
    if (!busy) return;
    for (const m of members) if (m.going) this.shift(m, m.vx * h, m.vz * h);
    const deep = this.part(8);
    if (h > 0) {
      for (const m of members) {
        if (!m.here || (m.x === m.ox && m.z === m.oz)) continue;
        // Pushed into something by the others after all: then rather back to where one was.
        if (!m.open && this.walled(m, m.x, m.z, m.yaw)) {
          if (!this.walled(m, m.ox, m.oz, m.yaw)) this.shift(m, m.ox - m.x, m.oz - m.z);
          else for (let i = 0; i < 6 && this.free(m); i++);
        } else if (deep > 0.03 && m.shape.length > 1 && this.squeezes(m)) {
          // An animal does not press somebody against a wall: it waits.
          this.shift(m, m.ox - m.x, m.oz - m.z);
        }
        // What they really did; the others reckon with that next time.
        m.vx = (m.x - m.ox) / h;
        m.vz = (m.z - m.oz) / h;
        m.stuck = m.going && Math.hypot(m.wx, m.wz) > 0.3 && Math.hypot(m.vx, m.vz) < 0.2 ? m.stuck + h : Math.max(0, m.stuck - h * 2);
      }
    }
  }

  private face(h: number): void {
    for (const m of this.members) {
      if (!m.here) continue;
      const pace = m.going ? Math.hypot(m.vx, m.vz) : 0;
      m.walk += (pace - m.walk) * Math.min(1, h * 4);
      if (m.fixed) continue;
      const off = (m.walk > 0.6 && pace > 0.3 ? Math.atan2(m.vx, m.vz) : m.face) - m.yaw;
      if (Math.abs(off) < 1e-3) continue;
      const yaw = m.yaw + Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, h * m.turn);
      // A long animal does not swing its head or its hind legs into a tent.
      if (m.shape.length > 1 && !m.open && this.walled(m, m.x, m.z, yaw) && !this.walled(m, m.x, m.z, m.yaw)) continue;
      m.yaw = yaw;
      const { shape, first } = m;
      const s = Math.sin(yaw + m.askew);
      const c = Math.cos(yaw + m.askew);
      for (let i = 0; i < shape.length; i++) {
        this.cx[first + i] = m.x + s * shape[i][0];
        this.cz[first + i] = m.z + c * shape[i][0];
      }
    }
  }

  private squeezes(m: Member): boolean {
    for (let k = m.first; k < m.first + m.shape.length; k++) if (this.tight[k] > 0.03) return true;
    return false;
  }

  /** Out of whatever is solid; true if somebody had to move. */
  private free(m: Member): boolean {
    let moved = false;
    for (let k = m.first; k < m.first + m.shape.length; k++) {
      this.spot.x = this.cx[k];
      this.spot.z = this.cz[k];
      if (!this.solids!.free(this.spot, this.cr[k])) continue;
      this.shift(m, this.spot.x - this.cx[k], this.spot.z - this.cz[k]);
      moved = true;
    }
    return moved;
  }

  /** Whether somebody standing so would be in something solid. */
  private walled(m: Member, x: number, z: number, yaw: number): boolean {
    if (!this.solids) return false;
    const s = Math.sin(yaw + m.askew);
    const c = Math.cos(yaw + m.askew);
    const { shape } = m;
    for (let i = 0; i < shape.length; i++) if (this.solids.hit(x + s * shape[i][0], z + c * shape[i][0], shape[i][1] - 0.02)) return true;
    return false;
  }

  private shift(m: Member, dx: number, dz: number): void {
    m.x += dx;
    m.z += dz;
    for (let k = m.first; k < m.first + m.shape.length; k++) {
      this.cx[k] += dx;
      this.cz[k] += dz;
    }
  }

  /** Chooses the way for one step: straight on, or as little aside as it takes. */
  private steer(m: Member, h: number, far: number, drift: number): void {
    // Where the place will be in a moment, so that nobody trails behind a column.
    const on = m.way.length > 0;
    const gx = on ? m.way[0][0] - m.x : m.tx + m.ux * 0.25 - m.x;
    const gz = on ? m.way[0][1] - m.z : m.tz + m.uz * 0.25 - m.z;
    const want = Math.atan2(gx, gz);
    // Slower towards the end, and round a corner.
    const speed = Math.min(on ? 1 + Math.hypot(gx, gz) * 3 : m.pace, m.pace, Math.hypot(gx, gz) / h, drift + Math.min(far * 2.5, Math.sqrt(far * 5)));
    if (on) far = Math.hypot(gx, gz);
    const own = m.first;
    const size = m.shape.length;
    const { around } = this;
    around.length = 0;
    const me = this.own[own];
    if (m.stuck < 1.2) {
      const r = 1.2 + speed * 0.6 + this.widest;
      const i1 = Math.floor((m.x + r) / CELL);
      const j0 = Math.floor((m.z - r) / CELL);
      const j1 = Math.floor((m.z + r) / CELL);
      for (let i = Math.floor((m.x - r) / CELL); i <= i1; i++) {
        for (let j = j0; j <= j1; j++) for (let k = this.head[slot(i, j)]; k >= 0; k = this.next[k]) if (this.own[k] !== me) around.push(k);
      }
    }
    const look = Math.min(far, 0.8 + speed * 0.45);
    const open = !this.solids || !this.solids.hit(m.x, m.z, Math.max(look, LOOK * REACH) + 0.5 + m.shape[m.shape.length - 1][0]);
    m.open = open;
    m.aside -= h * LOOK;
    if (m.aside <= 0) m.hand = 0;
    const first = m.hand || 1;
    let [vx, vz] = [0, 0];
    for (let t = -2; t < TURNS.length * 2; t++) {
      // To the side already taken as far as it goes, then to the other one; else by turns.
      const off = t < 0 ? 0 : m.hand ? (t < TURNS.length ? TURNS[t] * first : -TURNS[t - TURNS.length] * first) : TURNS[t >> 1] * (t % 2 ? -1 : 1);
      const [sx, sz] = [Math.sin(want + off), Math.cos(want + off)];
      // First slower, then aside.
      const v = t === -2 ? speed : t < 0 ? speed * 0.5 : Math.min(m.pace, Math.max(speed * 0.7, 1));
      if (!open && !this.passable(m, sx, sz, t < 0 ? look : Math.min(look, 1.6))) continue;
      if (!this.roomy(own, size, sx * v, sz * v, far / Math.max(v, 0.1))) continue;
      vx = sx * v;
      vz = sz * v;
      if (t >= 0) {
        m.hand = Math.sign(off);
        m.aside = 0.7;
      }
      break;
    }
    m.wx = vx;
    m.wz = vz;
  }

  private passable(m: Member, sx: number, sz: number, look: number): boolean {
    // A long animal cannot turn on the spot between two things: as it stands now it has to fit.
    if (m.shape.length > 1 && this.walled(m, m.x + sx * 0.2, m.z + sz * 0.2, m.yaw)) return false;
    const r = m.shape[0][1] + 0.05;
    // The head comes first.
    look += m.shape[m.shape.length - 1][0];
    for (let s = Math.min(0.3, look); ; s = Math.min(look, s + 0.35)) {
      if (this.solids!.hit(m.x + sx * s, m.z + sz * s, r)) return false;
      if (s >= look) return true;
    }
  }

  /** Whether nobody will be in the way within a moment, when they go on as they do now. */
  private roomy(own: number, size: number, vx: number, vz: number, arrive: number): boolean {
    const until = Math.min(SOON, arrive);
    for (const k of this.around) {
      const o = this.own[k];
      const wx = vx - (o < 0 ? 0 : this.members[o].vx);
      const wz = vz - (o < 0 ? 0 : this.members[o].vz);
      const w2 = wx * wx + wz * wz;
      if (w2 < 1e-4) continue;
      for (let c = own; c < own + size; c++) {
        const dx = this.cx[c] - this.cx[k];
        const dz = this.cz[c] - this.cz[k];
        // When the two are nearest to one another.
        const t = Math.max(0, Math.min(until, -(dx * wx + dz * wz) / w2));
        if (t <= 0) continue;
        const room = this.cr[c] + this.cr[k];
        const deep = room - Math.hypot(dx + wx * t, dz + wz * t);
        if (deep > 0 && deep > room - Math.hypot(dx, dz) + 0.01) return false;
      }
    }
    return true;
  }

  /** Moves everybody out of everybody else and out of walls. Returns how deep the deepest was in. */
  private part(rounds: number): number {
    const { cx, cz, cr, own, members } = this;
    let most = 0;
    for (let round = 0; round < rounds; round++) {
      most = 0;
      this.tight.fill(0);
      for (let k = 0; k < this.n; k++) {
        const a = own[k];
        const r = cr[k] + this.widest + REACH;
        const i1 = Math.floor((cx[k] + r) / CELL);
        const j0 = Math.floor((cz[k] - r) / CELL);
        const j1 = Math.floor((cz[k] + r) / CELL);
        for (let i = Math.floor((cx[k] - r) / CELL); i <= i1; i++) {
          for (let j = j0; j <= j1; j++) {
            for (let l = this.head[slot(i, j)]; l >= 0; l = this.next[l]) {
              if (l <= k || own[l] === a) continue;
              let dx = cx[k] - cx[l];
              let dz = cz[k] - cz[l];
              const room = cr[k] + cr[l] + AIR;
              const d2 = dx * dx + dz * dz;
              if (d2 >= room * room) continue;
              const b = own[l];
              const wa = this.gives(a);
              const wb = this.gives(b);
              if (wa + wb === 0) continue;
              const d = Math.sqrt(d2);
              const deep = room - d;
              if (d > 1e-4) {
                dx /= d;
                dz /= d;
              } else {
                dx = Math.cos(k * 2.4);
                dz = Math.sin(k * 2.4);
              }
              if (deep > most) most = deep;
              if (deep > this.tight[k]) this.tight[k] = deep;
              if (deep > this.tight[l]) this.tight[l] = deep;
              const push = deep / (wa + wb);
              if (wa) this.shift(members[a], dx * push * wa, dz * push * wa);
              if (wb) this.shift(members[b], -dx * push * wb, -dz * push * wb);
            }
          }
        }
      }
      if (this.solids) for (const m of members) if (m.here && !m.led && !m.open && (this.settling || !m.fixed)) this.free(m);
      if (most < 0.004) break;
    }
    return most;
  }

  /** How readily somebody makes room: an animal less than a person, those who stand less than those who walk, those lying down not at all. */
  private gives(who: number): number {
    if (who < 0) return 0;
    const m = this.members[who];
    if (m.led) return 0;
    if (this.settling) return 1;
    return m.fixed ? 0 : (m.going ? 1 : 0.4) * (m.shape.length > 1 ? 0.3 : 1);
  }

  /** Lets everybody be where they belong at once, or a little beside it where somebody else is. */
  settle(rounds = 240): number {
    this.settling = true;
    for (const m of this.members) this.place(m);
    let deep = 0;
    for (let i = 0; i < rounds; i += 4) {
      this.lay();
      deep = this.part(4);
      if (deep < 0.004) break;
    }
    this.lay();
    this.settling = false;
    return deep;
  }
}

export interface Place {
  at: [number, number];
  yaw: number;
  askew: number;
  shape: Shape;
}

/** Moves places that lie in one another, or in something solid, just far enough apart. */
export function spread(places: readonly Place[], solids: Solids | null): void {
  const crowd = new Crowd(solids);
  crowd.add(places.map((p) => Object.assign(member(p.shape, 2, 1, 1), { tx: p.at[0], tz: p.at[1], face: p.yaw, askew: p.askew, here: true })));
  crowd.settle(1200);
  places.forEach((p, i) => {
    p.at[0] = crowd.members[i].x;
    p.at[1] = crowd.members[i].z;
  });
}

/**
 * How people and animals make room for one another: whoever touches is moved apart, those on
 * the move more than those who stand, and two who meet pass each other on the right.
 */
import { Bodies, type Circle, type Room } from './bodies';

/** One body among others. */
export interface Mingler {
  x: number;
  z: number;
  yaw: number;
  room: Room;
  size: number;
  /** Height of the ground under it. */
  y: number;
  /** How readily it gives way: 0 never, 1 like someone walking. */
  weight: number;
  /** Metres a second it is going. */
  vx: number;
  vz: number;
  /** Those who belong close together, such as someone and what they carry. */
  close?: unknown;
  /** Whether it is on the move or out of its place; the others only give way to those who are. */
  active: boolean;
  /** Between which moments it is there at all. */
  from: number;
  to: number;
  /** Its number in the list, and that of its first circle, for the time of one round. */
  nr?: number;
  first?: number;
}

/** Somebody who goes on by himself; `vx` and `vz` say how he would like to. */
export interface Goer extends Mingler {
  /** The most he walks in a second. */
  pace: number;
  /** Seconds of keeping to one side of what stands in the way, and which side. */
  round: number;
  hand: 1 | -1;
  /** He only wants to step back to his place, and waits until there is room in it. */
  returns?: boolean;
  /** He has turned where he stands, and may touch something now. */
  turned?: boolean;
}

const NOBODY: readonly Bodies[] = [];

export type Free = (m: Mingler, x: number, z: number) => boolean;

/** Room that walkers like to keep besides (m). */
const EASY = 0.14;
/** Seconds that walkers look ahead. */
const AHEAD = 1.3;
/** Turns tried where the way is not free (radians). */
const TURNS = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1];

export class Crowding {
  readonly bodies = new Bodies();
  private px = new Float64Array(64);
  private pz = new Float64Array(64);
  // Whose turn it is in the loops below, so that nothing is made anew for each of them.
  private m!: Mingler;
  private i = 0;
  private cx = 0;
  private cz = 0;
  private r = 0;
  private speed = 0;
  private worst = 0;
  private any = false;

  private enter(list: readonly Mingler[]): void {
    if (this.px.length < list.length) {
      this.px = new Float64Array(list.length * 2);
      this.pz = new Float64Array(list.length * 2);
    }
    this.bodies.begin();
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      m.nr = i;
      m.first = this.bodies.add(m, m.x, m.z, m.yaw, m.room, m.size, m.y);
    }
  }

  /** The others see at once where he is now. */
  private seen(m: Mingler, yaw = m.yaw): void {
    this.bodies.shift(m.first!, m.x, m.z, yaw, m.room, m.size);
  }

  /** Two circles that touch: written down how far each has to move. */
  private readonly touch = (o: Readonly<Circle>): void => {
    const { m, i, px, pz } = this;
    const other = o.who as Mingler;
    if (other === m || (m.close !== undefined && m.close === other.close) || o.from > m.y + m.room.tall * m.size || o.top < m.y || m.to < other.from || other.to < m.from) return;
    let dx = this.cx - o.x;
    let dz = this.cz - o.z;
    let d = Math.hypot(dx, dz);
    const deep = this.r + o.r - d;
    // Coming closer? Then a little room is made beforehand.
    const closing = this.speed > 0.2 && (m.vx - other.vx) * dx + (m.vz - other.vz) * dz < 0;
    if (deep <= (closing ? -EASY : 0)) return;
    const both = m.weight + other.weight;
    if (both <= 0) return;
    if (d < 1e-4) {
      dx = Math.sin(i * 2.4);
      dz = Math.cos(i * 2.4);
      d = 1;
    }
    const share = m.weight / both;
    if (deep > this.worst) this.worst = deep;
    if (deep > 0) {
      px[i] += (dx / d) * deep * share;
      pz[i] += (dz / d) * deep * share;
      if (!other.active) {
        px[other.nr!] -= (dx / d) * deep * (1 - share);
        pz[other.nr!] -= (dz / d) * deep * (1 - share);
      }
    }
    if (closing && m.vx * dx + m.vz * dz < 0) {
      // Past him on the right, or on that side where he is not.
      const side = (-m.vz * dx + m.vx * dz) / (this.speed * d);
      const by = (deep + EASY) * share * 0.5 * (side > -0.35 ? 1 : -1);
      px[i] += (-m.vz / this.speed) * by;
      pz[i] += (m.vx / this.speed) * by;
    }
    this.any = true;
  };

  /** Somebody who is drawn already and does not give way, such as those whose places the story gives. */
  private readonly given = (o: Readonly<Circle>): void => {
    const { m, i, px, pz } = this;
    if (o.from > m.y + m.room.tall * m.size || o.top < m.y) return;
    const dx = this.cx - o.x;
    const dz = this.cz - o.z;
    const d = Math.hypot(dx, dz);
    const deep = this.r + o.r - d;
    if (deep <= 0 || d < 1e-4) return;
    if (deep > this.worst) this.worst = deep;
    px[i] += (dx / d) * deep;
    pz[i] += (dz / d) * deep;
    this.any = true;
  };

  /**
   * Moves those apart who touch. `free` says whether somebody can stand at a place; `rounds`: more
   * of them for a dense crowd; `most`: how far one may be moved in a round. `others`: people who are
   * not in the list. Returns how deep the worst two still reach into each other.
   */
  part(list: readonly Mingler[], rounds: number, free?: Free, most = 0.25, others: readonly Bodies[] = NOBODY): number {
    this.worst = 0;
    for (let round = 0; round < rounds; round++) {
      this.enter(list);
      const { px, pz } = this;
      this.worst = 0;
      this.any = false;
      px.fill(0, 0, list.length);
      pz.fill(0, 0, list.length);
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        if (!m.active) continue;
        this.m = m;
        this.i = i;
        this.speed = Math.hypot(m.vx, m.vz);
        const sin = Math.sin(m.yaw) * m.size;
        const cos = Math.cos(m.yaw) * m.size;
        const { shape } = m.room;
        for (let k = 0; k < shape.length; k++) {
          this.cx = m.x + sin * shape[k][0];
          this.cz = m.z + cos * shape[k][0];
          this.r = shape[k][1] * m.size;
          this.bodies.around(this.cx, this.cz, this.r + EASY, this.touch);
          for (let g = 0; g < others.length; g++) others[g].around(this.cx, this.cz, this.r, this.given);
        }
      }
      if (!this.any) break;
      for (let i = 0; i < list.length; i++) {
        const l = Math.hypot(px[i], pz[i]);
        if (l < 1e-5) continue;
        const k = Math.min(1, most / l) * 0.8;
        shift(list[i], px[i] * k, pz[i] * k, free);
        this.seen(list[i]);
      }
    }
    return this.worst;
  }

  /** Looks ahead: how somebody has to turn aside so as not to run into another. */
  private readonly meet = (o: Readonly<Circle>): void => {
    const { m, i, px, pz } = this;
    const other = o.who as Mingler;
    if (other === m || (m.close !== undefined && m.close === other.close) || o.from > m.y + m.room.tall * m.size || o.top < m.y) return;
    const given = other.nr === undefined;
    const dx = m.x - o.x;
    const dz = m.z - o.z;
    const vx = m.vx - (given ? 0 : other.vx);
    const vz = m.vz - (given ? 0 : other.vz);
    const v2 = vx * vx + vz * vz;
    if (v2 < 0.01) return;
    const when = -(dx * vx + dz * vz) / v2;
    if (when <= 0 || when > AHEAD) return;
    const wide = this.r + o.r + EASY * 2;
    const ax = dx + vx * when;
    const az = dz + vz * when;
    const near = Math.hypot(ax, az);
    if (near >= wide) return;
    // Sideways to one's own way: on that side where there is more room, else on the right.
    const [sx, sz] = [-m.vz / this.speed, m.vx / this.speed];
    const side = ax * sx + az * sz;
    const hand = side > -0.12 ? 1 : -1;
    const share = given || other.weight <= 0 ? 1 : m.weight / (m.weight + other.weight);
    const by = (Math.min(1.6, (wide - near) / Math.max(0.35, when)) * share + 0.05) * hand;
    px[i] += sx * by;
    pz[i] += sz * by;
  };

  /** Everybody goes on for `dt` seconds toward where he wants to be, round what stands there and round each other. */
  go(list: readonly Goer[], dt: number, free: Free, others: readonly Bodies[]): void {
    if (dt <= 0) return;
    this.enter(list);
    const { px, pz } = this;
    px.fill(0, 0, list.length);
    pz.fill(0, 0, list.length);
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      this.speed = Math.hypot(m.vx, m.vz);
      m.active = this.speed > 0.01 || !!m.turned || (m.weight > 0 && this.pushed(m, others));
      if (this.speed < 0.2) continue;
      this.m = m;
      this.i = i;
      const { shape } = m.room;
      let r = 0;
      for (let j = 0; j < shape.length; j++) r = Math.max(r, shape[j][1] * m.size);
      this.r = r;
      this.bodies.around(m.x + m.vx * 0.5, m.z + m.vz * 0.5, 0.6 + this.speed * 0.6, this.meet);
      for (let g = 0; g < others.length; g++) others[g].around(m.x + m.vx * 0.5, m.z + m.vz * 0.5, 0.6 + this.speed * 0.6, this.meet);
    }
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (!m.active) continue;
      if (m.returns && this.taken(m, m.x + m.vx * dt, m.z + m.vz * dt, others)) {
        m.vx = m.vz = 0;
        continue;
      }
      let vx = m.vx + px[i];
      let vz = m.vz + pz[i];
      const v = Math.hypot(vx, vz);
      if (v > m.pace) {
        vx *= m.pace / v;
        vz *= m.pace / v;
      }
      m.round = Math.max(0, m.round - dt);
      this.stride(m, vx * dt, vz * dt, dt, free);
      this.seen(m);
    }
    // And whoever touches all the same is moved apart, without a jump.
    this.part(list, 7, free, 1.2 * dt, others);
  }

  /** Whether one who only stands there has to step aside for somebody of another group. */
  private pushed(m: Goer, others: readonly Bodies[]): boolean {
    for (let g = 0; g < others.length; g++) if (others[g].any && others[g].depthOf(m, m.x, m.z, m.yaw, m.room, m.size) > 0.04) return true;
    return false;
  }

  private taken(m: Goer, x: number, z: number, others: readonly Bodies[]): boolean {
    if (this.bodies.depthOf(m, x, z, m.yaw, m.room, m.size) > 0.02) return true;
    for (let g = 0; g < others.length; g++) if (others[g].depthOf(m, x, z, m.yaw, m.room, m.size) > 0.02) return true;
    return false;
  }

  /** Whether there is room for somebody to turn to `yaw` where he stands; then he does. */
  turns(m: Mingler, yaw: number, free: Free): boolean {
    const now = m.yaw;
    if (m.room.shape.length < 2 || Math.abs(yaw - now) < 1e-3) return true;
    const to = this.bodies.depthOf(m, m.x, m.z, yaw, m.room, m.size);
    if (to > 0.05 && to > this.bodies.depthOf(m, m.x, m.z, now, m.room, m.size)) return false;
    m.yaw = yaw;
    const fits = free(m, m.x, m.z);
    m.yaw = now;
    if (!fits && free(m, m.x, m.z)) return false;
    this.seen(m, yaw);
    return true;
  }

  /** A step, or round what stands in its way. */
  private stride(m: Goer, dx: number, dz: number, dt: number, free: Free): void {
    if (!free(m, m.x, m.z)) {
      this.leave(m, dx, dz, dt, free);
      return;
    }
    // He looks half a second ahead.
    const l = Math.hypot(dx, dz);
    if (l < 1e-6) return;
    const feel = Math.max(1, Math.max(0.3, (l / dt) * 0.5) / l);
    const now = this.pressed(m, 0, 0);
    const fits = (nx: number, nz: number): boolean => free(m, m.x + nx, m.z + nz) && this.pressed(m, nx, nz) <= Math.max(0.04, now);
    const next = fits(dx, dz);
    if (m.round <= 0 && next && (m.returns || free(m, m.x + dx * feel, m.z + dz * feel))) {
      m.x += dx;
      m.z += dz;
      return;
    }
    // Feeling along it, on the side where he has begun.
    for (const other of [1, -1]) {
      for (let k = m.round > 0 ? -1 : 0; k < TURNS.length; k++) {
        const a = k < 0 ? 0 : TURNS[k] * m.hand * other;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const nx = dx * c - dz * s;
        const nz = dx * s + dz * c;
        if (!fits(nx, nz) || !free(m, m.x + nx * feel, m.z + nz * feel)) continue;
        if (k >= 0) {
          m.round = 0.7;
          if (other < 0) m.hand = m.hand > 0 ? -1 : 1;
        }
        m.x += nx;
        m.z += nz;
        return;
      }
    }
    // No way round in sight: up to it, and there he waits.
    if (next) {
      m.x += dx;
      m.z += dz;
    }
  }

  /** How deep he would reach into somebody a step from here. */
  private pressed(m: Goer, dx: number, dz: number): number {
    if (m.close !== undefined) return 0;
    return this.bodies.depthOf(m, m.x + dx, m.z + dz, m.yaw, m.room, m.size);
  }

  /** One who stands in something (a scene has begun there, or he has turned) goes out of it the nearest way. */
  private leave(m: Goer, dx: number, dz: number, dt: number, free: Free): void {
    const way = dx || dz ? Math.atan2(dz, dx) : m.yaw;
    const go = Math.max(Math.hypot(dx, dz), 0.7 * dt);
    for (const r of [0.1, 0.2, 0.35, 0.55]) {
      for (let k = 0; k < 12; k++) {
        const a = way + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5236;
        if (!free(m, m.x + Math.cos(a) * r, m.z + Math.sin(a) * r)) continue;
        m.x += Math.cos(a) * Math.min(go, r);
        m.z += Math.sin(a) * Math.min(go, r);
        return;
      }
    }
    m.x += dx;
    m.z += dz;
  }
}

/** Moves somebody, along a wall if there is one. */
function shift(m: Mingler, dx: number, dz: number, free?: Free): void {
  if (!free || free(m, m.x + dx, m.z + dz)) {
    m.x += dx;
    m.z += dz;
    return;
  }
  for (const a of [0.7, -0.7, 1.4, -1.4]) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const nx = m.x + (dx * c - dz * s) * c;
    const nz = m.z + (dx * s + dz * c) * c;
    if (!free(m, nx, nz)) continue;
    m.x = nx;
    m.z = nz;
    return;
  }
}

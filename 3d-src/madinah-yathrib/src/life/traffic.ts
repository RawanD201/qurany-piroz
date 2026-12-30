/**
 * How people and animals get past what stands and moves around them. Nobody takes a step
 * that would bring them into a wall, a tree, another body or the visitor: they step aside,
 * wait, look for a way round, or turn back.
 */
import { TAU, wrapAngle } from '../core/math';
import { personStride, type Walker } from '../figures/Company';
import { BEAST_SHAPES, Bodies, PERSON_SHAPE, touches, type Shape } from './bodies';
import { beside, detour, straight, type Blocked, type XZ } from './detour';
import type { Track } from './paths';

/** Someone on a way, to and fro. */
export interface Goer {
  w: Walker;
  /** The way walked; empty for those who have none. */
  way: XZ[];
  /** The line taken along it now, on the right-hand side. */
  line: XZ[];
  at: number;
  back: boolean;
  /** Metres kept to the right of the middle. */
  side: number;
  speed: number;
  /** Seconds to stand still. */
  wait: number;
  /** Steps aside in this direction, for that many seconds more. */
  dodge: number;
  dodging: number;
  /** Seconds without getting on. */
  stuck: number;
  turned: boolean;
  /** Seconds until the way ahead is looked at again. */
  look: number;
  /** There is no way on: fades, to set out again elsewhere. */
  lost: boolean;
  /** Where the body is entered this moment. */
  body: number;
}

export const goer = (w: Walker, speed = 0): Goer => ({ w, way: [], line: [], at: 0, back: false, side: 0.5, speed, wait: 0, dodge: 0, dodging: 0, stuck: 0, turned: false, look: 0, lost: false, body: -1 });

/** An animal that grazes about its place. */
export interface Grazer {
  w: Walker;
  shape: Shape;
  home: XZ;
  range: number;
  goal: XZ;
  wait: number;
  body: number;
}

export interface CaravanMember {
  w: Walker;
  behind: number;
  shape: Shape;
  body: number;
}

/** A string of camels with its people, all in one line. */
export interface Train {
  track: Track;
  /** How far its head has come. */
  s: number;
  walkers: CaravanMember[];
  /** Seconds it has been kept waiting. */
  halted: number;
}

/** Half the width of a person, and the room they like beside a wall. */
const R = PERSON_SHAPE[0][1];
const ROOM = 0.37;
/** The visitor's body. */
const VISITOR = { r: 0.38, tall: 3.2 };
/** Directions tried when someone is in the way: to the right first, so that two who meet pass each other. */
const ASIDE = [0, -0.55, 0.55, -1.1, 1.1, -1.7, 1.7];

export class Traffic {
  readonly bodies = new Bodies();
  private readonly visitor = {};
  /** Ways round that may still be looked for in this moment. */
  private plans = 0;

  /** `walls`: what stands there for good. `loose`: stones and shrubs strewn about. */
  constructor(private readonly walls: Blocked, private readonly loose: Blocked, private readonly rng: () => number) {}

  /** A new moment: everyone is entered again, the visitor first (`feet`: how high above the ground). */
  begin(x: number, z: number, feet: number): void {
    this.plans = 2;
    this.bodies.begin();
    if (feet < VISITOR.tall) this.bodies.add(this.visitor, x, z, 0, [[0, VISITOR.r]], 1);
  }

  /** How deep the visitor would reach into somebody there. */
  against(x: number, z: number, r: number): number {
    return this.bodies.depth(x, z, r, this.visitor);
  }

  enter(p: { w: Walker; body: number }, shape: Shape, who: object = p): void {
    p.body = this.bodies.add(who, p.w.x, p.w.z, p.w.yaw, shape, p.w.scale);
  }

  // ---------------------------------------------------------------- on a way

  /** Puts someone on a way, `along` (0..) of its points behind them. False if there is no place for them. */
  setOut(p: Goer, way: XZ[], along: number, side: number, back: boolean): boolean {
    const line = beside(back ? [...way].reverse() : way, side);
    const at = Math.max(1, Math.min(line.length - 1, back ? way.length - 1 - along : along + 1));
    const [a, b] = [line[at - 1], line[at]];
    const t = this.rng();
    const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (this.walls(x, z, ROOM) || this.bodies.depth(x, z, 0.6, p) > 0) return false;
    Object.assign(p, { way, line, at, back, side, wait: 0, dodge: 0, dodging: 0, stuck: 0, turned: false, look: 0, lost: false });
    Object.assign(p.w, { x, z, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), gait: 1, stride: personStride(p.speed) });
    return true;
  }

  /** Back the way one came, on the other side of it. */
  private turnBack(p: Goer): void {
    const { w } = p;
    p.back = !p.back;
    p.line = beside(p.back ? [...p.way].reverse() : p.way, p.side);
    let near = Infinity;
    p.line.forEach(([x, z], i) => {
      const d = Math.hypot(x - w.x, z - w.z);
      if (d < near) [near, p.at] = [d, i];
    });
    p.at = Math.min(p.line.length - 1, p.at + (near < 1.5 ? 1 : 0));
    p.look = 0;
  }

  /** Looks a few steps along the way, and for a way round whatever stands there. */
  private ahead(p: Goer): void {
    const { w } = p;
    // Something has been set down where they stand.
    if (this.walls(w.x, w.z, R - 0.05)) {
      p.lost = true;
      return;
    }
    let from: XZ = [w.x, w.z];
    let left = 6;
    for (let i = p.at; i < p.line.length && left > 0; i++) {
      const [x, z] = p.line[i];
      const l = Math.hypot(x - from[0], z - from[1]);
      const t = Math.min(1, left / (l || 1));
      if (!straight(from, [from[0] + (x - from[0]) * t, from[1] + (z - from[1]) * t], this.walls, R + 0.01)) {
        this.round(p, i);
        return;
      }
      left -= l;
      from = [x, z];
    }
  }

  private round(p: Goer, i: number): void {
    if (this.plans <= 0) {
      p.look = 0.05;
      return;
    }
    const { w, line } = p;
    for (let j = i, tries = 0; j < line.length && j < i + 7 && tries < 2; j++) {
      if (this.walls(...line[j], ROOM) || Math.hypot(line[j][0] - w.x, line[j][1] - w.z) < 0.8) continue;
      tries++;
      this.plans--;
      const way = detour([w.x, w.z], line[j], this.walls, ROOM, { cell: 0.45, pad: 7 });
      if (!way) continue;
      line.splice(p.at, j - p.at + 1, ...way);
      return;
    }
    // No way through: back, or if that has been tried already, away.
    if (p.turned) p.lost = true;
    else {
      p.turned = true;
      this.turnBack(p);
    }
  }

  /** One step along the way; returns the distance covered. */
  step(p: Goer, dt: number): number {
    const { w } = p;
    if (p.lost || p.line.length < 2) return 0;
    if (p.wait > 0) {
      p.wait -= dt;
      return 0;
    }
    if ((p.look -= dt) <= 0) {
      p.look = 0.3 + w.seed * 0.2;
      this.ahead(p);
      if (p.lost) return 0;
    }
    const [gx, gz] = p.line[p.at];
    const [dx, dz] = [gx - w.x, gz - w.z];
    const d = Math.hypot(dx, dz);
    const want = Math.atan2(dx, dz);
    const here = this.bodies.depth(w.x, w.z, R, p);
    p.dodging -= dt;
    let heading: number | null = null;
    let moved = 0;
    for (let k = p.dodging > 0 ? -1 : 0; k < ASIDE.length; k++) {
      const off = k < 0 ? p.dodge : ASIDE[k];
      const a = want + off;
      const [sx, sz] = [Math.sin(a), Math.cos(a)];
      const go = Math.min(off ? Infinity : d, p.speed * dt * Math.max(0.15, Math.cos(wrapAngle(a - w.yaw))) * (off ? 0.8 : 1));
      const [nx, nz] = [w.x + sx * go, w.z + sz * go];
      if (this.walls(nx, nz, R) || (off !== 0 && this.walls(w.x + sx * 0.5, w.z + sz * 0.5, R))) continue;
      // No closer to anybody than before, neither now nor in half a second.
      const there = this.bodies.depth(nx, nz, R, p);
      if (there > 0 && there >= here) continue;
      if (this.bodies.depth(w.x + sx * 0.65, w.z + sz * 0.65, R, p) > here) continue;
      if (off && k >= 0) [p.dodge, p.dodging] = [off, 0.35];
      [heading, moved] = [a, go];
      w.x = nx;
      w.z = nz;
      break;
    }
    if (heading === null) {
      p.stuck += dt;
      if (p.stuck > 9) p.lost = true;
      else if (p.stuck > 3 && !p.turned) {
        p.turned = true;
        this.turnBack(p);
      }
      return 0;
    }
    p.stuck = Math.max(0, p.stuck - dt * 1.5);
    if (p.stuck === 0) p.turned = false;
    w.yaw += wrapAngle(heading - w.yaw) * (1 - Math.exp(-5 * dt));
    this.bodies.move(p.body, w.x, w.z, w.yaw, PERSON_SHAPE, w.scale);
    // On to the next point, also when stepping aside has led past this one.
    const last = p.at === p.line.length - 1;
    const [fx, fz] = p.line[Math.max(0, p.at - 1)];
    const past = !last && d < 1.8 && (gx - fx) * (w.x - gx) + (gz - fz) * (w.z - gz) > 0;
    if (d < 0.35 || past) {
      if (!last) p.at++;
      else {
        this.turnBack(p);
        p.wait = 4 + this.rng() * 18;
      }
    }
    return moved;
  }

  // ---------------------------------------------------------------- grazing

  /** Whether an animal can stand there. */
  fits(who: object, x: number, z: number, yaw: number, shape: Shape, size: number): boolean {
    return !touches(this.walls, x, z, yaw, shape, size) && this.bodies.depthOf(who, x, z, yaw, shape, size) <= 0;
  }

  /** A few steps from one mouthful to the next; returns the distance covered. */
  graze(b: Grazer, dt: number): number {
    const { w, shape } = b;
    if (b.wait > 0) {
      b.wait -= dt;
      if (b.wait > 0) return 0;
      const wide = Math.max(...shape.map((c) => c[1])) * w.scale + 0.05;
      for (let t = 0; t < 6; t++) {
        const a = this.rng() * TAU;
        const r = b.range * this.rng();
        const goal: XZ = [b.home[0] + Math.cos(a) * r, b.home[1] + Math.sin(a) * r];
        if (this.loose(...goal, wide) || !straight([w.x, w.z], goal, this.walls, wide)) continue;
        b.goal = goal;
        return 0;
      }
      b.wait = 3 + this.rng() * 6;
      return 0;
    }
    const [dx, dz] = [b.goal[0] - w.x, b.goal[1] - w.z];
    const d = Math.hypot(dx, dz);
    const turn = wrapAngle(Math.atan2(dx, dz) - w.yaw);
    const yaw = w.yaw + turn * (1 - Math.exp(-1.8 * dt));
    const moved = Math.min(d, 0.5 * dt * Math.max(0, Math.cos(turn)));
    const [x, z] = [w.x + Math.sin(yaw) * moved, w.z + Math.cos(yaw) * moved];
    const inWay = (free: Blocked): boolean => touches(free, x, z, yaw, shape, w.scale) && !touches(free, w.x, w.z, w.yaw, shape, w.scale);
    const near = this.bodies.depthOf(b, x, z, yaw, shape, w.scale);
    if (touches(this.walls, x, z, yaw, shape, w.scale) || inWay(this.loose) || (near > 0 && near >= this.bodies.depthOf(b, w.x, w.z, w.yaw, shape, w.scale))) {
      b.wait = 1.5 + this.rng() * 5;
      return 0;
    }
    Object.assign(w, { x, z, yaw });
    this.bodies.move(b.body, x, z, yaw, shape, w.scale);
    if (d < 0.35 || (Math.abs(turn) > 1.2 && d < 0.8)) b.wait = 5 + this.rng() * 16;
    return moved;
  }

  // ---------------------------------------------------------------- caravans

  /** Where a member of a caravan is when its head has come as far as `s`. */
  place(c: Train, m: CaravanMember, s: number): { x: number; z: number; yaw: number } {
    const on = (d: number): { x: number; z: number; yaw: number } => {
      const at = { x: 0, z: 0, yaw: 0 };
      c.track.point(Math.max(0, Math.min(c.track.length, d)), at);
      return at;
    };
    const mine = s - m.behind;
    const at = on(mine);
    // A long body lies along the way under its feet, not along the next stretch of it.
    const [a, b] = [on(mine - 0.9 * m.w.scale), on(mine + 1.2 * m.w.scale)];
    if (Math.hypot(b.x - a.x, b.z - a.z) > 0.3) at.yaw = Math.atan2(b.x - a.x, b.z - a.z);
    return at;
  }

  /** Whether the way is clear for those of a caravan who are here (`near`), when it goes on to `s`. */
  clearFor(c: Train, s: number, near: readonly CaravanMember[], meet: (other: object) => void): boolean {
    for (const m of near) {
      const to = this.place(c, m, s);
      const deep = this.bodies.depthOf(c, to.x, to.z, to.yaw, m.shape, m.w.scale, meet);
      if (deep > 0 && deep >= this.bodies.depthOf(c, m.w.x, m.w.z, m.w.yaw, m.shape, m.w.scale)) return false;
    }
    return true;
  }
}

export { BEAST_SHAPES, PERSON_SHAPE };

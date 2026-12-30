/**
 * The scenes say who stands where and walks along which line. Here everybody follows his line, but
 * goes round whatever stands in the way and makes room for the others and for the visitor. It is
 * worked out a little ahead of the moment that is shown; after a jump of the timeline it begins
 * anew a few seconds before, so that everybody has found his place by then.
 */
import { wrapAngle } from '../core/math';
import { Bodies, type Room, roomOf, visitor } from '../controls/solid/bodies';
import { Crowding, type Free, type Goer, type Mingler } from '../controls/solid/crowding';
import { type XZ as Pair, cleared, detour, straight } from '../controls/solid/detour';
import { personStride } from '../figures/Company';
import type { XZ } from '../world/layout';
import { type Actor, isBeast, makePath, scripted } from './Troupe';

/** Seconds between two moments that are worked out. */
const STEP = 0.1;
/** So many seconds before the moment shown it begins. */
const BEFORE = 2;
/** A larger move than this within one step is a change of place, not a walk (m). */
const LEAP = 1.1;
/** Nobody climbs higher than this at once (m). */
const STEP_UP = 0.37;
/** Longest stretch (m) of a line in something that people find their way round by themselves. */
const SMALL = 2.5;
/** So far from his place (m), with something between, one looks for a way back to it. */
const ASTRAY = 1.5;
/** No chapter is longer (s). */
const LONGEST = 100;
const TAU = Math.PI * 2;

/** Whether a body of radius `r` standing at height `y` would touch something there. */
export type Blocked = (x: number, z: number, r: number, y: number) => boolean;

interface Moment {
  x: number;
  z: number;
  yaw: number;
  step: number;
  gait: number;
}
const moment = (): Moment => ({ x: 0, z: 0, yaw: 0, step: 0, gait: 0 });

/** Somebody of the scene on his way. */
interface Player extends Goer {
  actor: Actor;
  /** Where the scene has him. */
  script: Moment;
  before: Moment;
  now: Moment;
  here: boolean;
  /** He has only just appeared here. */
  leaps: boolean;
  /** Metres that he goes in a step, over the last few of them. */
  wx: number;
  wz: number;
  /** His way back round something, and when he may look for the next one. */
  way: Pair[];
  asks: number;
}

const seenBetween = (a: Actor): readonly [number, number] => a.role.seen ?? [-1e9, 1e9];
/** Ibrahim goes his way; others make room for him. */
const readiness = (a: Actor, walking: boolean): number => (a.role.fixed ? 0 : (a.role.model.startsWith('ibrahim') ? 0.12 : 1) * (walking ? 1 : 0.35));
/** Whoever sits, kneels or lies does not walk. */
const afoot = (r: Room): boolean => r.tall > 1.25 || r.shape.length > 2 && r.tall > 0.8;

function modelAt(a: Actor, t: number): string {
  let name: string = a.role.model;
  for (const turn of a.role.turns ?? []) if (t >= turn.at) name = turn.model;
  return name;
}

/** The figure that takes up the most room between two moments. */
function modelDuring(a: Actor, from: number, to: number): string {
  let best = modelAt(a, from);
  for (const turn of a.role.turns ?? []) if (turn.at > from && turn.at < to && roomOf(turn.model).shape.length > roomOf(best).shape.length) best = turn.model;
  return best;
}

export class Choreo {
  private readonly crowding = new Crowding();
  private readonly players: Player[];
  private readonly here: Player[] = [];
  /** The visitor alone. */
  private readonly guest = new Bodies();
  private readonly guests = [this.guest];
  private blocked: Blocked;
  private t = NaN;
  private beginning = false;

  /** The last moment that has been worked out. */
  get last(): number {
    return this.t;
  }

  /** `still`: what stays in its place; `blocked`: with it whatever moves, where it is by now. */
  constructor(actors: readonly Actor[], still: Blocked, blocked: Blocked) {
    this.blocked = still;
    this.settle(actors);
    this.blocked = blocked;
    this.players = actors.map((actor): Player => ({
      actor, script: moment(), before: moment(), now: moment(), here: false, leaps: true,
      x: 0, z: 0, yaw: 0, y: 0, room: roomOf(actor.role.model), size: actor.w.scale, weight: 0, vx: 0, vz: 0, close: actor.role.close, active: false, from: -1e9, to: 1e9,
      pace: 1, round: 0, hand: actor.w.seed < 0.5 ? 1 : -1, wx: 0, wz: 0, way: [], asks: 0,
    }));
    for (const p of this.players) p.actor.player = p;
  }

  private inThing(m: Pick<Mingler, 'yaw' | 'size' | 'room'>, x: number, z: number, y: number, spare: number): boolean {
    const { shape } = m.room;
    for (let k = 0; k < shape.length; k++) {
      const by = shape[k][0] * m.size;
      if (this.blocked(x + Math.sin(m.yaw) * by, z + Math.cos(m.yaw) * by, Math.max(0.05, shape[k][1] * m.size + spare), y + (shape[k][2] ?? 0) * m.size)) return true;
    }
    return false;
  }

  /** Once: the places where people stand, and the lines between them, are freed of things and of each other. */
  private settle(actors: readonly Actor[]): void {
    const rests: Array<Mingler & { fixed: boolean }> = [];
    const at = moment();
    for (const actor of actors) {
      const [seenFrom, seenTo] = seenBetween(actor);
      const mine: Mingler[] = [];
      const stand = (from: number, to: number, home: XZ): void => {
        const [a, b] = [Math.max(from, seenFrom), Math.min(to, seenTo)];
        scripted(actor, Math.min(to - 0.05, Math.max(from + 1.5, a)), at);
        const rest = {
          x: home.x, z: home.z, yaw: at.yaw, size: actor.w.scale, y: actor.floor(home.x, home.z), room: roomOf(modelDuring(actor, a, b)),
          weight: readiness(actor, true), vx: 0, vz: 0, close: actor.role.close, active: true, from: a, to: b, fixed: !!actor.role.fixed,
        };
        mine.push(rest);
        // Only those who stand there while the chapter lasts.
        if (b > a && b > -BEFORE && a < LONGEST) rests.push(rest);
      };
      const [first] = actor.paths;
      const sets = first && Math.hypot(first.pts[0].x - actor.role.x, first.pts[0].z - actor.role.z) < LEAP;
      stand(-1e9, first?.at ?? 1e9, sets ? first.pts[0] : actor.role);
      actor.paths.forEach((p, i) => stand(p.end - 0.3, actor.paths[i + 1]?.at ?? 1e9, p.pts[p.pts.length - 1]));
      actor.rests = mine;
    }
    // Out of walls and things first, then away from each other.
    for (const r of rests) if (!r.fixed) this.outOfThings(r);
    this.crowding.part(rests, 60, (m, x, z) => !this.inThing(m, x, z, m.y, 0));
    for (const actor of actors) {
      const [home, ...ends] = actor.rests;
      if (actor.role.fixed) continue;
      actor.home = { x: home.x, z: home.z };
      actor.paths = actor.paths.map((_, i) => this.lead(actor, i, home, ends));
    }
  }

  private outOfThings(r: Mingler): void {
    if (!this.inThing(r, r.x, r.z, r.y, 0)) return;
    for (let d = 0.15; d < 3; d += 0.15) {
      for (let k = 0; k < 16; k++) {
        const [x, z] = [r.x + Math.cos(k * 0.3927) * d, r.z + Math.sin(k * 0.3927) * d];
        if (this.inThing(r, x, z, r.y, 0.05)) continue;
        r.x = x;
        r.z = z;
        return;
      }
    }
  }

  /** One of his ways: between the places that have been freed, and round what is too large to step around. */
  private lead(actor: Actor, i: number, home: Mingler, ends: readonly Mingler[]): Actor['paths'][number] {
    const p = actor.paths[i];
    const pts = p.pts.map((q): Pair => [q.x, q.z]);
    const from = i ? ends[i - 1] : home;
    if (from.to > from.from && Math.hypot(from.x - pts[0][0], from.z - pts[0][1]) < 3.2) pts[0] = [from.x, from.z];
    pts[pts.length - 1] = [ends[i].x, ends[i].z];
    const r = roomOf(modelDuring(actor, p.at, p.end)).shape.reduce((m, [, w]) => Math.max(m, w), 0) * actor.w.scale + 0.07;
    const taken = (x: number, z: number, wide: number): boolean => this.blocked(x, z, wide, actor.floor(x, z));
    let way: readonly Pair[] = pts;
    // He of whom the story tells is not kept waiting by anything.
    if (longest(pts, taken, r) > (readiness(actor, true) < 0.5 ? 0.2 : SMALL)) way = cleared(pts, taken, r, { cell: Math.max(0.35, r * 0.8), pad: 5 }) ?? pts;
    const next = makePath({ at: p.at, points: way.map(([x, z]) => ({ x, z })), speed: p.speed });
    // A longer way in the same time, unless that would be a run.
    return makePath({ at: p.at, points: next.pts, speed: p.speed * Math.min(1.3, Math.max(1, next.length / (p.length || 1))) });
  }

  // ---------------------------------------------------------------- from moment to moment

  /** Works out where everybody is at `t`. */
  go(t: number): void {
    if (!(t >= this.t - STEP && t < this.t + 1.5)) this.begin(t - BEFORE);
    while (this.t < t) this.step((this.t = Math.round((this.t + STEP) * 1000) / 1000));
  }

  private begin(t: number): void {
    this.t = Math.floor(t / STEP) * STEP;
    this.beginning = true;
    const list = this.here;
    list.length = 0;
    for (const p of this.players) {
      p.here = false;
      p.round = 0;
      p.way.length = 0;
      p.asks = this.t;
      this.follow(p, this.t);
      if (p.here) list.push(p);
      p.active = p.weight > 0;
    }
    this.beginning = false;
    this.crowding.part(list, 12, this.free, 0.3);
    for (const p of this.players) this.note(p);
  }

  private step(t: number): void {
    const list = this.here;
    list.length = 0;
    let anew = false;
    for (const p of this.players) {
      this.follow(p, t);
      if (!p.here) continue;
      list.push(p);
      p.active = p.leaps && p.weight > 0;
      anew ||= p.active;
    }
    // Those who appear at the same moment have not seen each other yet.
    if (anew) this.crowding.part(list, 12, this.free, 0.3);
    this.guest.begin();
    if (visitor.here) this.guest.add(visitor, visitor.x, visitor.z, 0, visitor.room, 1, visitor.y);
    this.crowding.go(list, STEP, this.free, this.guests);
    for (const p of this.players) this.note(p);
  }

  /** Stairs are walked up from below, not climbed from the side. Beasts keep off low stones, where the ground falls beside them. */
  private readonly free: Free = (m, x, z) => {
    const y = (m as Player).actor.floor(x, z);
    return y - m.y < STEP_UP + 1.2 * Math.hypot(x - m.x, z - m.z) && !this.inThing(m, x, z, m.room.shape.length > 2 ? y - 0.05 : y, -0.04);
  };

  /** What he would like to do next: go on along his line, and back to it if he has had to leave it. */
  private follow(p: Player, t: number): void {
    const { actor, script } = p;
    const { role } = actor;
    const [from, to] = seenBetween(actor);
    const [x0, z0] = [script.x, script.z];
    scripted(actor, t, script);
    const [mx, mz] = [script.x - x0, script.z - z0];
    const goes = Math.hypot(mx, mz);
    p.leaps = !p.here || goes > LEAP;
    p.here = t > from - STEP && t < to + STEP;
    p.room = roomOf(modelAt(actor, t));
    p.weight = readiness(actor, goes > 0.02);
    p.vx = p.vz = 0;
    p.returns = false;
    if (!p.here || p.leaps || role.fixed) {
      p.x = script.x;
      p.z = script.z;
      p.yaw = script.yaw;
      if (p.here && p.leaps && p.weight > 0 && !this.beginning) this.appear(p);
    } else {
      const [dx, dz] = [x0 - p.x, z0 - p.z];
      const off = Math.hypot(dx, dz);
      const speed = goes / STEP;
      const back = off < 0.004 ? 0 : Math.min(off / STEP, goes > 0.02 ? 0.4 + speed * 0.4 : Math.max(0.6, Math.min(1.4, off)));
      if (goes > 0.02 || afoot(p.room)) {
        p.vx = mx / STEP + (off > 0 ? (dx / off) * back : 0);
        p.vz = mz / STEP + (off > 0 ? (dz / off) * back : 0);
      }
      p.returns = goes < 0.02 && off < 1.5;
      p.pace = Math.max(1.1, speed * 1.4 + 0.3);
      if (this.returning(p, off, t)) {
        const [[x, z]] = p.way;
        const l = Math.hypot(x - p.x, z - p.z);
        p.vx = ((x - p.x) / l) * p.pace;
        p.vz = ((z - p.z) / l) * p.pace;
      }
    }
    p.y = actor.floor(p.x, p.z);
  }

  /** Whether he is on his way back round something that has parted him from his place. */
  private returning(p: Player, off: number, t: number): boolean {
    if (off < ASTRAY || !afoot(p.room)) p.way.length = 0;
    else if (t >= p.asks) {
      p.asks = t + 1;
      const { actor, script } = p;
      const r = p.room.shape.reduce((m, [, w]) => Math.max(m, w), 0) * p.size + 0.05;
      const taken = (x: number, z: number, wide: number): boolean => this.blocked(x, z, wide, actor.floor(x, z));
      const [from, to]: Pair[] = [[p.x, p.z], [script.x, script.z]];
      p.way = off > 25 || straight(from, to, taken, r) ? [] : detour(from, to, taken, r, { cell: Math.max(0.35, r * 0.8), pad: 4 }) ?? [];
    }
    while (p.way.length && Math.hypot(p.way[0][0] - p.x, p.way[0][1] - p.z) < 0.35) p.way.shift();
    return p.way.length > 0;
  }

  /** He is shown in another place now: beside whoever stands there already. */
  private appear(p: Player): void {
    const { bodies } = this.crowding;
    const { x, z } = p;
    const taken = (): boolean => bodies.depthOf(p, p.x, p.z, p.yaw, p.room, p.size) > 0.02 || !this.free(p, p.x, p.z);
    for (let k = 0; taken(); k++) {
      if (k === 40) {
        p.x = x;
        p.z = z;
        return;
      }
      const r = 0.25 * (1 + (k >> 3));
      p.x = x + Math.cos(k * 0.785 + p.actor.w.seed * 6) * r;
      p.z = z + Math.sin(k * 0.785 + p.actor.w.seed * 6) * r;
    }
  }

  /** Writes down where he is once everybody has made room, and how he walks there. */
  private note(p: Player): void {
    const { now, before, script } = p;
    Object.assign(before, now);
    const moved = p.leaps ? 0 : Math.hypot(p.x - now.x, p.z - now.z);
    const speed = moved / STEP;
    const off = Math.hypot(p.x - script.x, p.z - script.z);
    if (p.leaps) now.step = script.step;
    // As fast as he walks he looks where he goes; a step aside does not turn him.
    const walks = p.leaps || off < 0.02 ? 0 : Math.max(0, Math.min(1, (speed - 0.25) / 0.4));
    p.wx = p.leaps ? 0 : p.wx + (p.x - now.x - p.wx) * 0.3;
    p.wz = p.leaps ? 0 : p.wz + (p.z - now.z - p.wz) * 0.3;
    const beast = p.room.shape.length > 2;
    // Pushed aside on his way he keeps looking along it, a long beast above all.
    const most = p.returns ? Math.PI : beast ? 0.5 : 1.2;
    const to = walks ? script.yaw + Math.max(-most, Math.min(most, wrapAngle(Math.atan2(p.wx, p.wz) - script.yaw))) * walks : script.yaw;
    let yaw = p.leaps ? to : now.yaw + wrapAngle(to - now.yaw) * (off < 0.02 ? 0.7 : beast ? 0.2 : 0.35);
    // A beast turns where there is room for it.
    if (!p.leaps && p.here && p.weight > 0 && Math.abs(wrapAngle(yaw - now.yaw)) > 0.004 && !this.crowding.turns(p, yaw, this.free)) yaw = now.yaw;
    now.yaw = yaw;
    now.step += (moved / ((isBeast(p.actor.role.model) ? p.actor.stride : personStride(Math.max(0.4, speed))) * p.size)) * TAU;
    now.gait = p.leaps ? script.gait : Math.min(1, speed / 0.55);
    now.x = p.x;
    now.z = p.z;
    p.turned = Math.abs(wrapAngle(now.yaw - before.yaw)) > 0.004;
    p.yaw = now.yaw;
  }
}

/** The longest stretch of a line that lies in something. */
function longest(pts: readonly Pair[], taken: (x: number, z: number, r: number) => boolean, r: number): number {
  let most = 0;
  let now = 0;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i - 1], pts[i]];
    const l = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.ceil(l / 0.4));
    for (let k = 1; k <= n; k++) {
      now = taken(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, r) ? now + l / n : 0;
      most = Math.max(most, now);
    }
  }
  return most;
}

/** Where somebody is between the last two moments that were worked out. */
export function shown(p: Player, t: number, last: number, out: Moment): void {
  const { before, now } = p;
  const f = Math.max(0, Math.min(1, 1 - (last - t) / STEP));
  if (p.leaps) {
    // The picture cuts to another place: he is in the one or in the other.
    const at = Math.hypot(out.x - before.x, out.z - before.z) < Math.hypot(out.x - now.x, out.z - now.z) ? before : now;
    Object.assign(out, at);
    return;
  }
  out.x = before.x + (now.x - before.x) * f;
  out.z = before.z + (now.z - before.z) * f;
  out.yaw = before.yaw + wrapAngle(now.yaw - before.yaw) * f;
  out.step = before.step + (now.step - before.step) * f;
  out.gait = before.gait + (now.gait - before.gait) * f;
}

export type { Player };

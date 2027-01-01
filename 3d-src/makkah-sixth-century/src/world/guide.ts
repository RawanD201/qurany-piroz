/**
 * Shows a visitor the way to a place: which way to go now, how far it still is, and when they
 * are there. On foot it follows the lanes (wayfinding.ts) and finds a new way when one strays
 * from it; in the air it points straight at the place.
 */
import type { WalkWorld } from '../core/types';
import type { NamedPlace } from './places';
import { WayFinder, barred, type Point } from './wayfinding';

export interface Lead extends Point {
  /** Metres still to go. */
  left: number;
  /** One stands before the place; `x` and `z` are the place itself now, so that one also turns to it. */
  there: boolean;
}

/** How far ahead on the way one is sent. */
const AHEAD = 14;
/** One has gone this far without being able to go straight to where one is sent: another way is needed. */
const STRAYED = 8;
/** Before looking for a way again where there was none. */
const AGAIN = 8;
/** How closely a straight line is looked at. */
const STRIDE = 0.35;
/** In the air one is there from this far, and from farther the higher one is: what lies right beneath is not seen. */
const NEAR = 45;
/** How far from the middle of the view a place may be to be looked at, radians. */
const SEEN = 0.45;

const apart = (a: Point, x: number, z: number): number => Math.hypot(a.x - x, a.z - z);

/** How far to turn toward a point, clockwise as seen from above; `yaw` 0 looks north, +PI/2 west. */
export function turnToward(x: number, z: number, yaw: number, to: Point): number {
  const a = yaw - Math.atan2(x - to.x, z - to.z);
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** Whether one has arrived: before the place, and looking at it. */
export const arrived = (lead: Lead, turn: number): boolean => lead.there && Math.abs(turn) < SEEN;

export class Guide {
  private finder: WayFinder | null = null;
  private way: Point[] | null = null;
  /** Metres from each point of the way to its end. */
  private rest: number[] = [];
  /** The point one is sent to now; on a way it only ever moves on. */
  private at = 0;
  /** Where one could last go straight to it. */
  private readonly saw: Point = { x: 0, z: 0 };
  private tried: Point | null = null;
  private readonly close: number;

  /** `spot`: where one stands to look at the place. */
  constructor(readonly place: NamedPlace, private readonly spot: Point, private readonly walk: WalkWorld) {
    this.close = apart(place, spot.x, spot.z) * 0.8;
  }

  /** It is looking for a way and wants to be asked in every picture; otherwise a few times a second will do. */
  get looking(): boolean {
    return !!this.finder;
  }

  /** Where to go from (x, z). `high`: metres over the ground in the air, null on foot; `ms`: how long it may look for a way now. */
  update(x: number, z: number, high: number | null, ms = 3): Lead {
    const { place, spot } = this;
    const straight = apart(place, x, z);
    const lead: Lead = { x: place.x, z: place.z, left: straight, there: high !== null ? straight < NEAR + high : straight < this.close || apart(spot, x, z) < 4 };
    if (high !== null) this.way = this.finder = this.tried = null;
    if (high !== null || lead.there) return lead;
    if (!this.way) this.look(x, z, ms);
    const { way, rest } = this;
    if (!way) return lead;
    this.follow(way, x, z);
    const to = way[this.at];
    if (apart(this.saw, x, z) > STRAYED) this.way = this.tried = null;
    const now = this.around(x, z, to);
    return { x: now.x, z: now.z, left: rest[this.at] + apart(to, x, z), there: false };
  }

  private look(x: number, z: number, ms: number): void {
    if (!this.finder) {
      if (this.tried && apart(this.tried, x, z) < AGAIN) return;
      this.tried = { x, z };
      this.finder = new WayFinder(this.walk, this.tried, this.spot);
    }
    if (!this.finder.work(ms)) return;
    const { way } = this.finder;
    this.finder = null;
    this.way = way;
    if (!way) return;
    this.at = 0;
    Object.assign(this.saw, { x, z });
    this.rest = new Array<number>(way.length).fill(0);
    for (let i = way.length - 2; i >= 0; i--) this.rest[i] = this.rest[i + 1] + apart(way[i], way[i + 1].x, way[i + 1].z);
  }

  /** Moves on to the farthest point ahead that one can go straight to. */
  private follow(way: readonly Point[], x: number, z: number): void {
    const { saw } = this;
    const from = this.at;
    let sees = false;
    for (let k = from; k < Math.min(way.length, from + 24); k++) {
      if ((k > from && apart(way[k], x, z) > AHEAD) || !this.clear(x, z, way[k])) continue;
      this.at = k;
      sees = true;
    }
    if (this.at < way.length - 1 && apart(way[this.at], x, z) < 0.9) this.at++;
    if (sees) Object.assign(saw, { x, z });
  }

  /** The point itself, or a step to one side when something small stands before it. */
  private around(x: number, z: number, to: Point): Point {
    if (this.clear(x, z, to)) return to;
    const ahead = Math.atan2(to.z - z, to.x - x);
    for (const turn of [0.5, -0.5, 0.9, -0.9, 1.3, -1.3]) {
      const step = { x: x + Math.cos(ahead + turn) * 1.4, z: z + Math.sin(ahead + turn) * 1.4 };
      if (this.clear(x, z, step)) return step;
    }
    return to;
  }

  /** Whether one can walk there in a straight line, with a little more room at every step. */
  private clear(x: number, z: number, to: Point): boolean {
    const far = apart(to, x, z);
    for (let d = STRIDE; d < far; d += STRIDE) {
      if (barred(this.walk, x + ((to.x - x) * d) / far, z + ((to.z - z) * d) / far, Math.min(0.46, 0.34 + d * 0.1))) return false;
    }
    return true;
  }
}

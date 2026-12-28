// Counting the circuits of the tawaf and the laps of the sa'i from where the visitor walks.
//
// Free of three.js and of the page, so it can be tested on its own (tests/journey.test.ts). The
// journey (journey/controller.ts) feeds it the visitor's position every frame.

import { HIJR, KAABA_HALF_W, MASA, kaabaCorners, masaAxis, masaFraction, masaPoint, worldToKaaba, type Vec2 } from '../data/layout';

const TWO_PI = Math.PI * 2;

export const CIRCUITS = 7;
export const LAPS = 7;
/** The first circuits, which men walk briskly in the tawaf of arrival. */
export const BRISK_CIRCUITS = 3;

/** The angle of a point round the Kaaba, anticlockwise from east as seen from above. */
export function angleOf(p: Vec2): number {
  return Math.atan2(-p.z, p.x);
}

function wrapped(angle: number): number {
  let a = (angle + Math.PI) % TWO_PI;
  if (a < 0) a += TWO_PI;
  return a - Math.PI;
}

const corners = kaabaCorners();
/** The Black Stone's corner, where every circuit starts and ends. */
export const START_ANGLE = angleOf(corners.east);
/** How far round from it each corner is, anticlockwise. */
const forward = (p: Vec2) => ((angleOf(p) - START_ANGLE) % TWO_PI + TWO_PI) % TWO_PI;
export const CORNER_ANGLES = {
  iraqi: forward(corners.north),
  shami: forward(corners.west),
  yemeni: forward(corners.south),
} as const;

/** A point round the Kaaba, `along` radians past the Black Stone's line. */
export function roundKaaba(along: number, radius: number): Vec2 {
  const a = START_ANGLE + along;
  return { x: Math.cos(a) * radius, z: -Math.sin(a) * radius };
}

/** Which side of the Kaaba the pilgrim is passing. */
export type TawafSide = 'door' | 'hijr' | 'back' | 'yemeni';

export function tawafSide(along: number): TawafSide {
  const a = ((along % TWO_PI) + TWO_PI) % TWO_PI;
  if (a < CORNER_ANGLES.iraqi) return 'door';
  if (a < CORNER_ANGLES.shami) return 'hijr';
  if (a < CORNER_ANGLES.yemeni) return 'back';
  return 'yemeni';
}

/** Whether a point is inside Hijr Ismail: between its low wall and the Kaaba. */
export function insideHijr(p: Vec2): boolean {
  const k = worldToKaaba(p.x, p.z);
  const out = k.x - KAABA_HALF_W;
  if (out <= 0 || out > HIJR.reach) return false;
  // The wall is half an oval (layout.ts, hijrCenterline).
  return (out / HIJR.reach) ** 2 + (k.z / HIJR.halfSpan) ** 2 < 0.94;
}

export type TawafWarning = 'wrongWay' | 'hijr' | null;

export interface TawafEvent {
  /** A circuit was completed: its number. */
  completed?: number;
  /** The circuit was cut through the Hijr, so it has to be walked again. */
  repeat?: boolean;
}

/**
 * Counts circuits round the Kaaba, anticlockwise, from the Black Stone's line. Walking back undoes
 * progress; a circuit cut through Hijr Ismail does not count and starts again.
 */
export class CircuitCounter {
  /** Circuits completed. */
  completed = 0;
  warning: TawafWarning = null;
  private last: number | null = null;
  /** Radians walked past the line in this circuit (negative just before it). */
  private walked = 0;
  private furthest = 0;
  private cut = false;

  /** The circuit being walked, 1–7 (stays 7 once all are done). */
  get current(): number {
    return Math.min(CIRCUITS, this.completed + 1);
  }

  get done(): boolean {
    return this.completed >= CIRCUITS;
  }

  /** How much of the current circuit is walked, 0–1. */
  get fraction(): number {
    return this.done ? 1 : Math.min(1, Math.max(0, this.walked / TWO_PI));
  }

  /** Radians past the Black Stone's line. */
  get along(): number {
    return Math.max(0, this.walked);
  }

  get side(): TawafSide {
    return tawafSide(this.along);
  }

  /** Starts counting from `p`, taken to stand at (or just before or after) the line. */
  begin(p: Vec2): void {
    this.last = angleOf(p);
    this.walked = wrapped(this.last - START_ANGLE);
    this.furthest = this.walked;
    this.warning = null;
  }

  update(p: Vec2): TawafEvent {
    if (this.last === null) this.begin(p);
    if (this.done) return {};
    const angle = angleOf(p);
    this.walked += wrapped(angle - (this.last as number));
    this.last = angle;
    this.furthest = Math.max(this.furthest, this.walked);
    if (insideHijr(p)) this.cut = true;
    this.warning = this.cut ? 'hijr' : this.furthest - this.walked > 0.3 ? 'wrongWay' : null;
    if (this.walked < TWO_PI) return {};
    this.walked -= TWO_PI;
    this.furthest = this.walked;
    if (this.cut) {
      this.cut = false;
      this.warning = null;
      return { repeat: true };
    }
    this.completed++;
    return { completed: this.completed };
  }

  /** Counts the current circuit as walked, for a visitor who skips to its end (standing at the line). */
  skip(): number {
    if (!this.done) this.completed++;
    this.walked = 0;
    this.furthest = 0;
    this.cut = false;
    this.warning = null;
    this.last = START_ANGLE;
    return this.completed;
  }
}

/** Where each lap turns: this far in front of each hill's centre (the hills' rocks are fenced off). */
export const HILL_STAND = 10;
const REACH = 2.2;

/** Where the pilgrim stands on a hill. */
export function hillStand(hill: 'safa' | 'marwah'): Vec2 {
  const t = HILL_STAND / masaAxis().length;
  return masaPoint(hill === 'safa' ? t : 1 - t);
}

export interface SaiEvent {
  completed?: number;
}

/** Counts laps between Safa and Marwah: to Marwah is one, back to Safa another, ending at Marwah. */
export class LapCounter {
  completed = 0;
  wrongWay = false;
  /** Between the green lights. */
  inGreen = false;
  private best = 0;
  private position = 0;

  get current(): number {
    return Math.min(LAPS, this.completed + 1);
  }

  get done(): boolean {
    return this.completed >= LAPS;
  }

  /** The hill the current lap goes to. */
  get towards(): 'safa' | 'marwah' {
    return this.current % 2 === 1 ? 'marwah' : 'safa';
  }

  get fraction(): number {
    return this.done ? 1 : this.position;
  }

  private along(p: Vec2): number {
    const length = masaAxis().length;
    const from = HILL_STAND / length;
    const t = Math.min(1, Math.max(0, (masaFraction(p.x, p.z) - from) / (1 - 2 * from)));
    return this.towards === 'marwah' ? t : 1 - t;
  }

  update(p: Vec2): SaiEvent {
    if (this.done) return {};
    const t = masaFraction(p.x, p.z);
    this.inGreen = t >= MASA.greenFrom && t <= MASA.greenTo;
    this.position = this.along(p);
    this.best = Math.max(this.best, this.position);
    const length = masaAxis().length - 2 * HILL_STAND;
    this.wrongWay = (this.best - this.position) * length > 8;
    if ((1 - this.position) * length > REACH) return {};
    return { completed: this.finish() };
  }

  private finish(): number {
    this.completed++;
    this.best = 0;
    this.position = 0;
    this.wrongWay = false;
    return this.completed;
  }

  /** Counts the current lap as walked, for a visitor who skips to its end. */
  skip(): number {
    return this.done ? this.completed : this.finish();
  }
}

/**
 * The world clock and the sun. An ARTISTIC visualisation of the passage of
 * time, not a scientific reconstruction:
 *
 *  - The Quran states that they stayed in their cave "three hundred years and
 *    add nine" (18:25) and that God knows best how long they tarried (18:26).
 *  - It does not give a place, a latitude, a calendar, a season or any detail
 *    of the world outside. The latitude, the starting season and everything
 *    that changes outside are choices made for this simulation.
 *
 * When the clock runs fast, individual days (and then seasons) are averaged
 * instead of flickering — there are no strobing day/night cycles.
 */
import { clamp01, damp, smoothstep } from '../core/math';
import type { Ease, SeasonState, TimeView } from '../core/types';
import { easeInCubic, easeInOutCubic, easeOutCubic } from '../core/math';

/** Mean tropical year in days. */
export const YEAR_DAYS = 365.2422;
/** "Three hundred years and add nine" (18:25). */
export const STAY_YEARS = 309;
export const STAY_DAYS = STAY_YEARS * YEAR_DAYS;
/** A symbolic generation for the read-out (an artistic convention, not a statement of the sources). */
export const GENERATION_YEARS = 30;
/** Artistic: a mid-latitude in the northern hemisphere. */
export const LATITUDE_DEG = 36;
/** Artistic: the day of the calendar year on the night they entered (early summer). */
export const START_DOY = 168;
const TILT = 23.44;
const DEG = Math.PI / 180;

export function hourOf(days: number): number {
  const f = days - Math.floor(days);
  return f * 24;
}

export function dayOfYear(days: number): number {
  const d = (days + START_DOY) % YEAR_DAYS;
  return d < 0 ? d + YEAR_DAYS : d;
}

export function yearOf(days: number): number {
  return days / YEAR_DAYS;
}

export function daysOfYear(year: number): number {
  return year * YEAR_DAYS;
}

/** Solar declination in degrees for a day of the year (simple sinusoid). */
export function declinationDeg(doy: number): number {
  return TILT * Math.sin((2 * Math.PI * (doy - 80)) / YEAR_DAYS);
}

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

/** Direction of the north celestial pole (world: east = +x, north = -z, up = +y). */
export function celestialPole(out: Vec3Like = { x: 0, y: 0, z: 0 }): Vec3Like {
  const phi = LATITUDE_DEG * DEG;
  out.x = 0;
  out.y = Math.sin(phi);
  out.z = -Math.cos(phi);
  return out;
}

/**
 * Unit vector towards the sun for a declination (deg) and local solar hour.
 * S = cos(d)cos(H) Q - cos(d)sin(H) E + sin(d) P, with P the celestial pole,
 * Q the equator's highest point on the meridian (towards the south) and E east.
 */
export function sunDirectionFor(declDeg: number, hour: number, out: Vec3Like = { x: 0, y: 0, z: 0 }): Vec3Like {
  const phi = LATITUDE_DEG * DEG;
  const d = declDeg * DEG;
  const H = (hour - 12) * 15 * DEG;
  const cd = Math.cos(d);
  const sd = Math.sin(d);
  // P = (0, sin φ, -cos φ), Q = (0, cos φ, sin φ), E = (1, 0, 0)
  out.x = -cd * Math.sin(H);
  out.y = cd * Math.cos(H) * Math.cos(phi) + sd * Math.sin(phi);
  out.z = cd * Math.cos(H) * Math.sin(phi) - sd * Math.cos(phi);
  return out;
}

export function sunDirection(days: number, out: Vec3Like = { x: 0, y: 0, z: 0 }): Vec3Like {
  return sunDirectionFor(declinationDeg(dayOfYear(days)), hourOf(days), out);
}

/** Sun elevation in degrees. */
export function sunElevationDeg(days: number): number {
  const s = sunDirection(days);
  return Math.asin(Math.max(-1, Math.min(1, s.y))) / DEG;
}

/** How much individual days and seasons are averaged at a given clock rate (days per second). */
export function blurFactors(rateDaysPerSecond: number): { dayBlur: number; seasonBlur: number } {
  const r = Math.abs(rateDaysPerSecond);
  return {
    dayBlur: smoothstep(0.14, 0.7, r),
    seasonBlur: smoothstep(0.14, 0.7, r / YEAR_DAYS),
  };
}

/** Shortest distance between two days of the year. */
function doyDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % YEAR_DAYS;
  return Math.min(d, YEAR_DAYS - d);
}

const AVERAGE_SEASON: Omit<SeasonState, 'name'> = { green: 0.5, leaf: 0.62, autumn: 0.12, snow: 0.3 };

/**
 * Seasonal state of the (artistic) landscape: a Mediterranean-type climate,
 * green in winter and spring, golden in the dry summer, with snow on the high
 * ground in winter.
 */
export function seasonAt(doy: number, seasonBlur = 0): SeasonState {
  const green = 0.5 + 0.5 * Math.cos((2 * Math.PI * (doy - 95)) / YEAR_DAYS);
  const leaf = smoothstep(70, 120, doy) * (1 - smoothstep(300, 338, doy));
  const autumn = smoothstep(262, 296, doy) * (1 - smoothstep(318, 342, doy));
  const snow = 1 - smoothstep(30, 78, doyDistance(doy, 22));
  const b = clamp01(seasonBlur);
  const name: SeasonState['name'] =
    b > 0.5 ? 'averaged' : doy >= 79 && doy < 172 ? 'spring' : doy >= 172 && doy < 265 ? 'summer' : doy >= 265 && doy < 355 ? 'autumn' : 'winter';
  return {
    green: green + (AVERAGE_SEASON.green - green) * b,
    leaf: leaf + (AVERAGE_SEASON.leaf - leaf) * b,
    autumn: autumn + (AVERAGE_SEASON.autumn - autumn) * b,
    snow: snow + (AVERAGE_SEASON.snow - snow) * b,
    name,
  };
}

function ease(kind: Ease | undefined, t: number): number {
  switch (kind ?? 'inOut') {
    case 'linear':
      return clamp01(t);
    case 'in':
      return easeInCubic(t);
    case 'out':
      return easeOutCubic(t);
    default:
      return easeInOutCubic(t);
  }
}

/**
 * Drives the clock: set instantly, tween (guided account) or play at a rate
 * (free timeline). Measures its own smoothed rate so the visuals can average
 * days and seasons when time runs fast or the timeline is dragged quickly.
 */
export class TimeController {
  private _days = 0;
  private tween: { from: number; to: number; t: number; duration: number; ease?: Ease } | null = null;
  private playRate = 0;
  private playMin = -Infinity;
  private playMax = Infinity;
  private last = 0;
  private smoothRate = 0;
  /** Called when playback reaches its end. */
  onPlaybackEnd: (() => void) | null = null;

  get days(): number {
    return this._days;
  }

  get playing(): boolean {
    return this.playRate !== 0;
  }

  get tweening(): boolean {
    return this.tween !== null;
  }

  /** Jump without the visual "rush" of a fast change (used when a chapter starts). */
  set(days: number): void {
    this._days = days;
    this.last = days;
    this.tween = null;
    this.smoothRate = 0;
  }

  /** Jump, letting the visuals soften the change like a quick scrub (used by the timeline slider). */
  scrub(days: number): void {
    this._days = days;
    this.tween = null;
  }

  tweenTo(days: number, seconds: number, easeKind?: Ease): void {
    this.playRate = 0;
    if (seconds <= 0) {
      this.scrub(days);
      return;
    }
    this.tween = { from: this._days, to: days, t: 0, duration: seconds, ease: easeKind };
  }

  play(rateDaysPerSecond: number, min: number, max: number): void {
    this.tween = null;
    this.playRate = rateDaysPerSecond;
    this.playMin = min;
    this.playMax = max;
  }

  stop(): void {
    this.playRate = 0;
  }

  update(dt: number): void {
    if (this.tween) {
      const tw = this.tween;
      tw.t = Math.min(1, tw.t + dt / tw.duration);
      this._days = tw.from + (tw.to - tw.from) * ease(tw.ease, tw.t);
      if (tw.t >= 1) this.tween = null;
    } else if (this.playRate !== 0 && dt > 0) {
      this._days += this.playRate * dt;
      if (this._days >= this.playMax || this._days <= this.playMin) {
        this._days = Math.max(this.playMin, Math.min(this.playMax, this._days));
        this.playRate = 0;
        this.onPlaybackEnd?.();
      }
    }
    if (dt > 0) {
      // A single jump counts as a fast scrub, but only briefly (the rate is capped).
      const inst = Math.min(Math.abs(this._days - this.last) / dt, 4 * YEAR_DAYS);
      // Rise quickly (a fast scrub is averaged at once), settle within a few seconds.
      const k = inst > this.smoothRate ? damp(14, dt) : damp(3.2, dt);
      this.smoothRate += (inst - this.smoothRate) * k;
      if (this.smoothRate < 1e-5) this.smoothRate = 0;
    }
    this.last = this._days;
  }

  view(): TimeView {
    const days = this._days;
    const { dayBlur, seasonBlur } = blurFactors(this.smoothRate);
    return {
      days,
      year: yearOf(days),
      hour: hourOf(days),
      dayOfYear: dayOfYear(days),
      rate: this.smoothRate,
      dayBlur,
      seasonBlur,
    };
  }
}

/** Days for a given year of the stay at a given local hour (e.g. dawn on the morning of waking). */
export function daysAt(year: number, hour: number): number {
  return Math.round(year * YEAR_DAYS) + hour / 24;
}

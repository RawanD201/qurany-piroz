/**
 * The time shown over Madinah: the present moment, today's day or night, or any hour
 * of today. Changing it lets the sky turn to the new hour instead of cutting to it.
 */
import { clamp01, easeInOutCubic } from '../core/math';
import { atHour, heavensAt, hourOf, sunTimes } from './astronomy';

export type ClockMode = 'now' | 'day' | 'night' | 'hour';

/** Seconds the sky takes to turn: a little for an hour, more for half a day. */
const turnTime = (hours: number): number => Math.min(5, 1.4 + hours * 0.3);
/** Hours of the sky per second while the day runs by itself. */
const RUN = 0.16;

/**
 * An hour of tonight when the moon stands high, if it is up at all in the evening or at night.
 * Before dawn it is still the night one is in that counts, not the evening to come.
 */
export function nightHour(ms: number): number {
  const still = hourOf(ms) < 12 && heavensAt(ms).sun.alt < -0.25;
  const [first, last] = still ? [0, 5] : [19.75, 28];
  let best = still ? hourOf(ms) : 21;
  let high = 0.18;
  for (let h = first; h <= last; h += 0.25) {
    const { sun, moon, lit } = heavensAt(atHour(ms, 0) + h * 3600000);
    if (sun.alt > -0.25) continue;
    const worth = Math.min(moon.alt, 0.75) * Math.sqrt(lit);
    if (worth > high + 0.01) [high, best] = [worth, h];
  }
  return best;
}

/** A clear hour of the forenoon, when the light still comes from the side. */
export function dayHour(ms: number): number {
  const { rise, noon } = sunTimes(ms);
  return hourOf(rise + (noon - rise) * 0.52);
}

export class Clock {
  mode: ClockMode = 'now';
  /** The day runs by itself. */
  running = false;
  /** The moment shown, in milliseconds. */
  ms: number;
  private from = 0;
  private to = 0;
  private turn = 1;
  private takes = 5;

  constructor(private readonly now: () => number = Date.now) {
    this.ms = now();
  }

  get turning(): boolean {
    return this.turn < 1;
  }

  /** Where the clock is heading, for the interface. */
  get target(): number {
    return this.turn < 1 ? this.to : this.ms;
  }

  set(mode: ClockMode, hour?: number, instant = false): void {
    const now = this.now();
    this.mode = mode;
    this.running = false;
    if (mode === 'now') this.to = now;
    else if (mode === 'day') this.to = atHour(now, dayHour(now));
    else if (mode === 'night') this.to = atHour(now, nightHour(now));
    else this.to = atHour(now, hour ?? hourOf(this.ms));
    this.from = this.ms;
    this.takes = turnTime(Math.abs(this.to - this.ms) / 3600000);
    this.turn = instant || Math.abs(this.to - this.ms) < 60000 ? 1 : 0;
    if (this.turn === 1) this.ms = this.to;
  }

  /** Follows the slider at once. */
  drag(hour: number): void {
    this.mode = 'hour';
    this.running = false;
    this.turn = 1;
    this.ms = atHour(this.now(), hour);
  }

  run(on: boolean): void {
    this.running = on;
    if (on) {
      this.mode = 'hour';
      this.turn = 1;
    }
  }

  update(dt: number): void {
    if (this.turn < 1) {
      this.turn = clamp01(this.turn + dt / this.takes);
      if (this.mode === 'now') this.to = this.now();
      this.ms = this.from + (this.to - this.from) * easeInOutCubic(this.turn);
    } else if (this.running) this.ms += dt * RUN * 3600000;
    else if (this.mode === 'now') this.ms = this.now();
  }
}

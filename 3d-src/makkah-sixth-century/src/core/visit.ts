/**
 * Where the visitor was last, and at which hour: kept in this browser only, so that a reloaded
 * page or a new language does not send them back to the beginning. A record that is damaged, or
 * from another version, counts as none.
 */
import type { ClockMode } from '../sky/Clock';
import { flyable, walkable } from '../world/walkArea';

export interface Visit {
  way: 'walk' | 'fly';
  x: number;
  /** Height of the eye; on foot the ground decides. */
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  clock: ClockMode;
  /** Hour of the day in Makkah that was shown. */
  hour: number;
}

const VISIT_KEY = 'makkah-sixth-century.visit.v1';
/** Set just before the page is loaded anew on the visitor's behalf. */
const RETURN_KEY = 'makkah-sixth-century.return';

const number = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && v >= min && v <= max;

/** Reads a saved record; null for anything one could not be set down by. */
export function readVisit(raw: string | null): Visit | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Record<keyof Visit, unknown>> | null;
    if (!p || typeof p !== 'object') return null;
    const { way, x, y, z, yaw, pitch, clock, hour } = p;
    if (way !== 'walk' && way !== 'fly') return null;
    if (clock !== 'now' && clock !== 'day' && clock !== 'night' && clock !== 'hour') return null;
    if (!number(x, -1e5, 1e5) || !number(z, -1e5, 1e5) || !number(y, -200, 950) || !number(yaw, -10, 10) || !number(pitch, -2, 2) || !number(hour, 0, 24)) return null;
    if (!(way === 'walk' ? walkable : flyable)(x, z)) return null;
    return { way, x, y, z, yaw, pitch, clock, hour };
  } catch {
    return null;
  }
}

export function loadVisit(): Visit | null {
  try {
    return readVisit(window.localStorage.getItem(VISIT_KEY));
  } catch {
    return null;
  }
}

export function saveVisit(v: Visit): void {
  try {
    window.localStorage.setItem(VISIT_KEY, JSON.stringify(v));
  } catch {
    // Storage unavailable: the place is known until the page is closed.
  }
}

/** The page is about to be loaded anew: go on from the same place, without the opening screen. */
export function returnAfterReload(): void {
  try {
    window.sessionStorage.setItem(RETURN_KEY, '1');
  } catch {
    // Without it the opening screen offers the way back.
  }
}

/** Whether to go on at once. It holds for one load only. */
export function returning(): boolean {
  try {
    const on = window.sessionStorage.getItem(RETURN_KEY) === '1';
    window.sessionStorage.removeItem(RETURN_KEY);
    return on;
  } catch {
    return false;
  }
}

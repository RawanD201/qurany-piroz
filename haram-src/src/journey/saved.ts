// How far a visitor came in the guided Umrah, remembered in localStorage so that they can go on
// later. Like the settings, it is guarded: where storage is unavailable nothing is remembered.

import { JOURNEY, MIQATS, type MiqatId, type PilgrimKind, type TaskId } from '../data/journey';
import { CIRCUITS, LAPS } from './progress';

export interface JourneyProgress {
  task: TaskId;
  who: PilgrimKind;
  miqat: MiqatId;
  /** Circuits of the tawaf and laps of the sa'i finished. */
  circuits: number;
  laps: number;
  /** Time spent and way walked, for the summary at the end. */
  seconds: number;
  metres: number;
}

const STORAGE_KEY = 'qp-haram-journey-v1';

const count = (value: unknown, max: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;

/** Validates whatever was stored; null when there is nothing to go on from. */
export function sanitizeProgress(raw: unknown): JourneyProgress | null {
  if (!raw || typeof raw !== 'object') return null;
  const input = raw as Record<string, unknown>;
  const task = JOURNEY.find((t) => t.id === input.task)?.id;
  const miqat = MIQATS.find((m) => m.id === input.miqat)?.id;
  if (!task || !miqat || (input.who !== 'man' && input.who !== 'woman')) return null;
  // The first task has nothing behind it, and the last nothing ahead.
  if (task === JOURNEY[0].id || task === 'done') return null;
  return {
    task,
    who: input.who,
    miqat,
    circuits: Math.floor(count(input.circuits, CIRCUITS)),
    laps: Math.floor(count(input.laps, LAPS)),
    seconds: count(input.seconds, 1e6),
    metres: count(input.metres, 1e6),
  };
}

export function loadProgress(): JourneyProgress | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? sanitizeProgress(JSON.parse(stored)) : null;
  } catch {
    return null;
  }
}

export function saveProgress(progress: JourneyProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Not remembered; the journey itself goes on.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
}

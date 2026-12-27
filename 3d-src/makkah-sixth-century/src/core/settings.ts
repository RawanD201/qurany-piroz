/**
 * Visitor settings persisted in localStorage (a per-viewer convenience only).
 * Every storage access is guarded: private browsing or blocked storage must
 * never break the experience.
 */
import { SETTINGS_RANGES } from '../controls/haram/config';
import type { QualityLevel } from './types';

export interface Settings {
  quality: 'auto' | QualityLevel;
  soundEnabled: boolean;
  /** 0..1 master volume. */
  volume: number;
  /** 'system' follows prefers-reduced-motion. */
  reducedMotion: 'system' | 'on' | 'off';
  /** Walking speed and look sensitivity, as multipliers (see SETTINGS_RANGES). */
  walkSpeed: number;
  lookSensitivity: number;
  reverseDrag: boolean;
  /** Show the names of mountains, valleys, markets and houses. */
  names: boolean;
  /** Show people and animals. */
  people: boolean;
  /** Text size multiplier (1, 1.15, 1.3). */
  textScale: number;
}

export const DEFAULT_SETTINGS: Settings = {
  quality: 'auto',
  soundEnabled: true,
  volume: 0.5,
  reducedMotion: 'system',
  walkSpeed: 1,
  lookSensitivity: 1,
  reverseDrag: false,
  names: true,
  people: true,
  textScale: 1,
};

const STORAGE_KEY = 'makkah-sixth-century.settings.v1';

export function loadSettings(): Settings {
  const s: Settings = { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return s;
    const p = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    if (p.quality === 'auto' || p.quality === 'low' || p.quality === 'medium' || p.quality === 'high') s.quality = p.quality;
    if (p.reducedMotion === 'system' || p.reducedMotion === 'on' || p.reducedMotion === 'off') s.reducedMotion = p.reducedMotion;
    for (const k of ['soundEnabled', 'reverseDrag', 'names', 'people'] as const) if (typeof p[k] === 'boolean') s[k] = p[k];
    for (const [k, min, max] of [
      ['volume', 0, 1],
      ['walkSpeed', SETTINGS_RANGES.speed.min, SETTINGS_RANGES.speed.max],
      ['lookSensitivity', SETTINGS_RANGES.sensitivity.min, SETTINGS_RANGES.sensitivity.max],
      ['textScale', 1, 1.4],
    ] as const) {
      const v = p[k];
      if (typeof v === 'number' && isFinite(v)) s[k] = Math.min(max, Math.max(min, v));
    }
  } catch {
    // Storage unavailable or corrupt — fall back to defaults.
  }
  return s;
}

export function saveSettings(s: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Ignore: settings simply won't persist.
  }
}

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function resolveReducedMotion(s: Settings): boolean {
  if (s.reducedMotion === 'on') return true;
  if (s.reducedMotion === 'off') return false;
  return prefersReducedMotion();
}

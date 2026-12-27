/**
 * User settings persisted in localStorage (per-viewer convenience only).
 * Every storage access is guarded: private browsing or blocked storage must
 * never break the experience.
 */
import { SETTINGS_RANGES } from '../controls/haram/config';
import type { QualityLevel } from './types';

/**
 * How the encounter (chapter 6) is presented in the guided journey:
 *   'ask'     a notice before the chapter offers the choices (default)
 *   'distant' shown from far away, as moving ranks and dust, without detail
 *   'hidden'  the camera stays on the camp and the sky; the verses and narration are kept
 */
export type SensitiveMode = 'ask' | 'distant' | 'hidden';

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
  /** Show markers over inspectable objects. */
  hotspots: boolean;
  /** Text size multiplier for captions and panels (1, 1.15, 1.3). */
  textScale: number;
  sensitive: SensitiveMode;
  /** Seen the controls help at least once. */
  seenHelp: boolean;
  /** How fast the guided journey plays (one of PLAYBACK_SPEEDS). */
  playbackSpeed: number;
}

/** The guided journey's speeds, in the order the transport button cycles through them. */
export const PLAYBACK_SPEEDS: readonly number[] = [1, 1.5, 2];

export const DEFAULT_SETTINGS: Settings = {
  quality: 'auto',
  soundEnabled: true,
  volume: 0.5,
  reducedMotion: 'system',
  walkSpeed: 1,
  lookSensitivity: 1,
  reverseDrag: false,
  hotspots: true,
  textScale: 1,
  sensitive: 'ask',
  seenHelp: false,
  playbackSpeed: 1,
};

const STORAGE_KEY = 'battle-of-badr.settings.v1';

export function loadSettings(): Settings {
  const s: Settings = { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return s;
    const parsed = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    if (parsed.quality === 'auto' || parsed.quality === 'low' || parsed.quality === 'medium' || parsed.quality === 'high') s.quality = parsed.quality;
    if (typeof parsed.soundEnabled === 'boolean') s.soundEnabled = parsed.soundEnabled;
    if (typeof parsed.volume === 'number' && isFinite(parsed.volume)) s.volume = Math.min(1, Math.max(0, parsed.volume));
    if (parsed.reducedMotion === 'system' || parsed.reducedMotion === 'on' || parsed.reducedMotion === 'off') s.reducedMotion = parsed.reducedMotion;
    if (typeof parsed.walkSpeed === 'number' && isFinite(parsed.walkSpeed)) s.walkSpeed = Math.min(SETTINGS_RANGES.speed.max, Math.max(SETTINGS_RANGES.speed.min, parsed.walkSpeed));
    if (typeof parsed.lookSensitivity === 'number' && isFinite(parsed.lookSensitivity)) s.lookSensitivity = Math.min(SETTINGS_RANGES.sensitivity.max, Math.max(SETTINGS_RANGES.sensitivity.min, parsed.lookSensitivity));
    if (typeof parsed.reverseDrag === 'boolean') s.reverseDrag = parsed.reverseDrag;
    if (typeof parsed.hotspots === 'boolean') s.hotspots = parsed.hotspots;
    if (typeof parsed.textScale === 'number' && isFinite(parsed.textScale)) s.textScale = Math.min(1.4, Math.max(1, parsed.textScale));
    if (parsed.sensitive === 'ask' || parsed.sensitive === 'distant' || parsed.sensitive === 'hidden') s.sensitive = parsed.sensitive;
    if (typeof parsed.seenHelp === 'boolean') s.seenHelp = parsed.seenHelp;
    if (typeof parsed.playbackSpeed === 'number' && PLAYBACK_SPEEDS.includes(parsed.playbackSpeed)) s.playbackSpeed = parsed.playbackSpeed;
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

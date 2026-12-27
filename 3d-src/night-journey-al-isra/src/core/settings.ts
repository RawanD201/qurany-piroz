/**
 * Visitor settings persisted in localStorage (a per-viewer convenience only).
 * Every storage access is guarded: private browsing or blocked storage must
 * never break the experience.
 */
import { SETTINGS_RANGES } from '../controls/haram/config';
import type { QualityLevel } from './types';

/** How the guided journey moves on at the end of a chapter. */
export type ContinueMode = 'wait' | 'auto';

/** How the symbolic light is shown: a soft upright form of light, or only a point of light. */
export type LightStyle = 'figure' | 'point';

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
  /** Show markers over inspectable places. */
  hotspots: boolean;
  /** Show the names of towns, mountains, seas and houses. */
  names: boolean;
  /** Text size multiplier for captions and panels (1, 1.15, 1.3). */
  textScale: number;
  /** Show the Arabic words of the verse with Quran captions. */
  arabicCaptions: boolean;
  /** Narration pace: 1 = normal, 0.75 = slower (more time to read). */
  pace: number;
  /** Wait for the visitor at the end of each chapter, or continue automatically. */
  continueMode: ContinueMode;
  lightStyle: LightStyle;
  /** Outline the buildings that stand there today but were built after the journey. */
  laterBuildings: boolean;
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
  names: true,
  textScale: 1,
  arabicCaptions: true,
  pace: 1,
  continueMode: 'wait',
  lightStyle: 'figure',
  laterBuildings: false,
  seenHelp: false,
  playbackSpeed: 1,
};

const STORAGE_KEY = 'night-journey-al-isra.settings.v1';

export function loadSettings(): Settings {
  const s: Settings = { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return s;
    const p = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    if (p.quality === 'auto' || p.quality === 'low' || p.quality === 'medium' || p.quality === 'high') s.quality = p.quality;
    if (typeof p.soundEnabled === 'boolean') s.soundEnabled = p.soundEnabled;
    if (typeof p.volume === 'number' && isFinite(p.volume)) s.volume = Math.min(1, Math.max(0, p.volume));
    if (p.reducedMotion === 'system' || p.reducedMotion === 'on' || p.reducedMotion === 'off') s.reducedMotion = p.reducedMotion;
    if (typeof p.walkSpeed === 'number' && isFinite(p.walkSpeed)) s.walkSpeed = Math.min(SETTINGS_RANGES.speed.max, Math.max(SETTINGS_RANGES.speed.min, p.walkSpeed));
    if (typeof p.lookSensitivity === 'number' && isFinite(p.lookSensitivity)) s.lookSensitivity = Math.min(SETTINGS_RANGES.sensitivity.max, Math.max(SETTINGS_RANGES.sensitivity.min, p.lookSensitivity));
    if (typeof p.reverseDrag === 'boolean') s.reverseDrag = p.reverseDrag;
    if (typeof p.hotspots === 'boolean') s.hotspots = p.hotspots;
    if (typeof p.names === 'boolean') s.names = p.names;
    if (typeof p.textScale === 'number' && isFinite(p.textScale)) s.textScale = Math.min(1.4, Math.max(1, p.textScale));
    if (typeof p.arabicCaptions === 'boolean') s.arabicCaptions = p.arabicCaptions;
    if (p.pace === 1 || p.pace === 0.75) s.pace = p.pace;
    if (p.continueMode === 'wait' || p.continueMode === 'auto') s.continueMode = p.continueMode;
    if (p.lightStyle === 'figure' || p.lightStyle === 'point') s.lightStyle = p.lightStyle;
    if (typeof p.laterBuildings === 'boolean') s.laterBuildings = p.laterBuildings;
    if (typeof p.seenHelp === 'boolean') s.seenHelp = p.seenHelp;
    if (typeof p.playbackSpeed === 'number' && PLAYBACK_SPEEDS.includes(p.playbackSpeed)) s.playbackSpeed = p.playbackSpeed;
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

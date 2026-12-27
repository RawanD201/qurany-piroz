import type { Settings } from '../core/types';
import { clamp } from '../core/math';
import { SETTINGS_RANGES } from '../controls/haram/config';

const STORAGE_KEY = 'jonah-in-the-darkness:settings:v1';

/** The guided journey's speeds, in the order the speed button cycles through them. */
export const PLAYBACK_SPEEDS: readonly number[] = [1, 1.5, 2];

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function defaultSettings(): Settings {
  return {
    quality: 'auto',
    resolutionScale: 1,
    adaptiveResolution: true,
    batterySaver: false,
    reducedMotion: prefersReducedMotion(),
    masterVolume: 0.7,
    ambienceVolume: 0.5,
    effectsVolume: 0.8,
    muted: false,
    narrationVoice: false,
    autoAdvance: true,
    playbackSpeed: 1,
    largeText: false,
    showArabic: true,
    showWordByWord: true,
    lookSensitivity: 1,
    walkSpeed: 1,
    reverseDrag: false,
    language: 'en',
  };
}

/** Validates an untrusted object (from storage) into Settings, falling back to defaults per field. */
export function sanitizeSettings(raw: unknown): Settings {
  const d = defaultSettings();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, lo: number, hi: number, def: number): number =>
    typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : def;
  const bool = (v: unknown, def: boolean): boolean => (typeof v === 'boolean' ? v : def);
  const quality = r.quality === 'low' || r.quality === 'medium' || r.quality === 'high' || r.quality === 'auto' ? r.quality : d.quality;
  return {
    quality,
    resolutionScale: num(r.resolutionScale, 0.5, 1, d.resolutionScale),
    adaptiveResolution: bool(r.adaptiveResolution, d.adaptiveResolution),
    batterySaver: bool(r.batterySaver, d.batterySaver),
    reducedMotion: bool(r.reducedMotion, d.reducedMotion),
    masterVolume: num(r.masterVolume, 0, 1, d.masterVolume),
    ambienceVolume: num(r.ambienceVolume, 0, 1, d.ambienceVolume),
    effectsVolume: num(r.effectsVolume, 0, 1, d.effectsVolume),
    muted: bool(r.muted, d.muted),
    narrationVoice: bool(r.narrationVoice, d.narrationVoice),
    autoAdvance: bool(r.autoAdvance, d.autoAdvance),
    playbackSpeed: typeof r.playbackSpeed === 'number' && PLAYBACK_SPEEDS.includes(r.playbackSpeed) ? r.playbackSpeed : d.playbackSpeed,
    largeText: bool(r.largeText, d.largeText),
    showArabic: bool(r.showArabic, d.showArabic),
    showWordByWord: bool(r.showWordByWord, d.showWordByWord),
    lookSensitivity: num(r.lookSensitivity, SETTINGS_RANGES.sensitivity.min, SETTINGS_RANGES.sensitivity.max, d.lookSensitivity),
    walkSpeed: num(r.walkSpeed, SETTINGS_RANGES.speed.min, SETTINGS_RANGES.speed.max, d.walkSpeed),
    reverseDrag: bool(r.reverseDrag, d.reverseDrag),
    language: typeof r.language === 'string' && /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(r.language) ? r.language : d.language,
  };
}

/** Loads settings; storage may be unavailable (private mode, blocked cookies) — never throws. */
export function loadSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings();
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(s: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: settings last for this session only */
  }
}

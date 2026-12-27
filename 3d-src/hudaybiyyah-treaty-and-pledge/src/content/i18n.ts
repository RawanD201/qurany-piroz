/**
 * Localisation registry. All user-facing text lives in locale bundles under
 * src/content/locales/<code>/. To add a language, create a bundle with the
 * same shape as the English one and register it in src/content/locales/index.ts.
 */
import type { ChapterId, Classification, FreeScene, HotspotId, InfoContent, SourceId, ViewpointId } from '../core/types';
import type { UiKey } from './locales/en/ui';

/**
 * One line of narration, in the narrator's own words (never a translation of
 * the Quran). Each line is classified so viewers can tell the Quranic text,
 * reported details, interpretation and reconstruction apart.
 */
export interface NarrationLine {
  kind: Classification;
  text: string;
  /** Citations for reports and interpretations (shown as chips). */
  sources?: SourceId[];
}

export interface ChapterText {
  /** Short chapter title, e.g. "The pledge under the tree". */
  title: string;
  /** One-line description shown in the chapter navigator. */
  subtitle: string;
  narration: NarrationLine[];
}

/** A source citation in the current language (see src/content/sources.ts). */
export interface SourceText {
  /** Short citation shown on chips, e.g. "Bukhari 2731". */
  short: string;
  /** Full citation shown in panels and the About dialog. */
  full: string;
}

export interface ClassificationText {
  label: string;
  description: string;
}

export interface LocaleBundle {
  code: string;
  name: string;
  dir: 'ltr' | 'rtl';
  /** Digits for numbers the interface inserts: Western (latn) or Arabic-Indic (arab). */
  digits: 'latn' | 'arab';
  /** Quran translation id to display (see src/content/quran/quran.ts). */
  translationId: string;
  ui: Record<UiKey, string>;
  chapters: Record<ChapterId, ChapterText>;
  hotspots: Record<HotspotId, InfoContent>;
  viewpoints: Record<ViewpointId, string>;
  scenes: Record<FreeScene, string>;
  classifications: Record<Classification, ClassificationText>;
  /**
   * Citations in this language. Collection names are localised; numbers and
   * links stay those of src/content/sources.ts. English uses the registry itself.
   */
  sources?: Record<SourceId, SourceText>;
}

const registry = new Map<string, LocaleBundle>();
let current: LocaleBundle | null = null;

export function registerLocale(bundle: LocaleBundle): void {
  registry.set(bundle.code, bundle);
  if (!current) current = bundle;
}

export function setLocale(code: string): LocaleBundle {
  const b = registry.get(code);
  if (!b) throw new Error(`Unknown locale ${code}`);
  current = b;
  return b;
}

export function getLocale(): LocaleBundle {
  if (!current) throw new Error('No locale registered');
  return current;
}

export function availableLocales(): Array<{ code: string; name: string }> {
  return [...registry.values()].map((b) => ({ code: b.code, name: b.name }));
}

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';

/**
 * Writes the digits of `value` in the current locale's digits (e.g. ١٢ for ckb
 * and ar), with the Arabic percent sign (٪) and decimal separator (٫) there.
 */
export function num(value: string | number): string {
  const s = String(value);
  if (!current || current.digits === 'latn') return s;
  return s
    .replace(/(\d)\.(\d)/g, '$1٫$2')
    .replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)])
    .replace(/%/g, '٪');
}

/**
 * Separator between short items. The middle dot is not used in right-to-left
 * locales because it looks like the Arabic-Indic zero (٠).
 */
export function sep(): string {
  return current?.dir === 'rtl' ? ' • ' : ' · ';
}

/** Joins a list with the locale's comma (، in Kurdish and Arabic). */
export function joinList(items: string[]): string {
  return items.join(current?.dir === 'rtl' ? '، ' : ', ');
}

/**
 * Translate a UI key. `{name}` placeholders are replaced from `params`.
 * Returns the key itself if missing (and warns once in development).
 */
export function t(key: UiKey, params?: Record<string, string | number>): string {
  const bundle = getLocale();
  let s = bundle.ui[key];
  if (s === undefined) {
    if (import.meta.env?.DEV) console.warn(`[i18n] missing key ${key}`);
    s = key;
  }
  if (params) {
    s = s.replace(/\{(\w+)\}/g, (m, p: string) => (p in params ? num(params[p]) : m));
  }
  return s;
}

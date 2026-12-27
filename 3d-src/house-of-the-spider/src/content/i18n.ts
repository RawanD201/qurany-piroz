/**
 * Localisation registry. All user-facing text lives in locale bundles under
 * src/content/locales/<code>/. To add a language, create a bundle with the
 * same shape as the English one and register it in src/content/locales/index.ts.
 */
import type { ChapterId, Classification, HotspotId, InfoContent, ViewpointId } from '../core/types';
import type { UiKey } from './locales/en/ui';

export interface ChapterText {
  /** Short chapter title, e.g. "The likeness". */
  title: string;
  /** One-line description shown in the chapter navigator. */
  subtitle: string;
  /** Narration lines (narrator voice, not a translation of the Quran). */
  narration: string[];
}

export interface ClassificationText {
  label: string;
  description: string;
}

/** The Hevi commentary on 29:41: verbatim in Central Kurdish, translated in the other languages. */
export interface CommentaryText {
  paragraphs: string[];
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
  classifications: Record<Classification, ClassificationText>;
  commentary: CommentaryText;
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
 * and ar). Right-to-left locales also get the Arabic percent sign and decimal
 * separator (٩٠٪, ١٫٥).
 */
export function num(value: string | number): string {
  const s = String(value);
  if (!current || current.digits === 'latn') return s;
  const digits = s.replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)]);
  // Arabic percent sign and decimal separator: ٩٠٪, ١٫٥.
  return current.dir === 'rtl' ? digits.replace(/%/g, '٪').replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2') : digits;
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

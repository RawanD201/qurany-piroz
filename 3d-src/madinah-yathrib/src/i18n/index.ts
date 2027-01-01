/**
 * Locale registry. Bundled languages: English (en), Central Kurdish / Sorani
 * (ckb) and Arabic (ar). Each language has src/i18n/<lang>/ui.ts and
 * places.ts with the same shapes as the English files, and later.ts with what is said
 * instead about the oasis after the Prophet's arrival (core/era.ts).
 *
 * The language is chosen by `?lang=`, then the visitor's saved choice (shared
 * by every simulation on the site), then the browser's languages, then English.
 */
import { era } from '../core/era';
import type { PlaceId } from '../world/places';
import { later as arLater } from './ar/later';
import { places as arPlaces } from './ar/places';
import { ui as arUi } from './ar/ui';
import { later as ckbLater } from './ckb/later';
import { places as ckbPlaces } from './ckb/places';
import { ui as ckbUi } from './ckb/ui';
import { later as enLater } from './en/later';
import { places as enPlaces } from './en/places';
import { ui as enUi } from './en/ui';

/** Widens literal string types so other locales can supply their own text. */
type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };

export type UiStrings = Widen<typeof enUi>;
type Later = typeof enLater;
export interface LaterTexts {
  ui: Widen<Later['ui']>;
  places: Readonly<Record<keyof Later['places'], readonly [name: string, note: string]>>;
}
/** Name and short note of every place. */
export type PlaceTexts = Readonly<Record<PlaceId, readonly [name: string, note: string]>>;

export interface LocaleBundle {
  lang: string;
  dir: 'ltr' | 'rtl';
  /** Digits for numbers the interface inserts: Western (latn) or Arabic-Indic (arab). */
  digits: 'latn' | 'arab';
  ui: UiStrings;
  places: PlaceTexts;
  later: LaterTexts;
}

const BUNDLES: Record<string, LocaleBundle> = {
  en: { lang: 'en', dir: 'ltr', digits: 'latn', ui: enUi, places: enPlaces, later: enLater },
  ckb: { lang: 'ckb', dir: 'rtl', digits: 'arab', ui: ckbUi, places: ckbPlaces, later: ckbLater },
  ar: { lang: 'ar', dir: 'rtl', digits: 'arab', ui: arUi, places: arPlaces, later: arLater },
};

/** Languages offered, in the order they appear in the language picker. */
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ckb', name: 'کوردی' },
  { code: 'ar', name: 'العربية' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

/** Shared by every simulation on the same site, so a visitor chooses once. Stored only in this browser. */
const LANGUAGE_KEY = 'quran-3d:language';

let current: LocaleBundle = BUNDLES.en;

export function strings(): LocaleBundle {
  return current;
}

export function availableLocales(): string[] {
  return Object.keys(BUNDLES);
}

function known(code: string | null | undefined): LanguageCode | null {
  if (!code) return null;
  const c = code.trim().toLowerCase();
  if (c === 'en' || c.startsWith('en-')) return 'en';
  // Central Kurdish: ckb, or ku written in Arabic script (ku-Arab, ku-IQ, ku-IR).
  if (c === 'ckb' || c.startsWith('ckb-') || c === 'ku-arab' || c === 'ku-iq' || c === 'ku-ir' || c === 'sorani') return 'ckb';
  if (c === 'ar' || c.startsWith('ar-')) return 'ar';
  return null;
}

/** The language to start in: `?lang=`, the saved choice, the browser's languages, then English. */
export function resolveLanguage(): LanguageCode {
  try {
    const fromUrl = known(new URLSearchParams(window.location.search).get('lang'));
    if (fromUrl) return fromUrl;
  } catch {
    /* no window (tests) */
  }
  try {
    const saved = known(window.localStorage.getItem(LANGUAGE_KEY));
    if (saved) return saved;
  } catch {
    /* storage unavailable */
  }
  try {
    for (const l of navigator.languages ?? [navigator.language]) {
      const k = known(l);
      if (k) return k;
    }
  } catch {
    /* no navigator */
  }
  return 'en';
}

/** Remembers the choice and reloads the page in that language. */
export function chooseLanguage(code: LanguageCode): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, code);
  } catch {
    /* storage unavailable: the address carries the choice instead */
  }
  const url = new URL(window.location.href);
  url.searchParams.set('lang', code);
  window.location.replace(url.toString());
}

/** The texts of a language as they are after the Prophet's arrival. */
function inLaterTime(b: LocaleBundle): LocaleBundle {
  const { ui, places, later } = b;
  const t = later.ui;
  return {
    ...b,
    places: { ...places, ...later.places },
    ui: {
      ...ui,
      app: { ...ui.app, documentTitle: t.documentTitle },
      intro: { ...ui.intro, lead: t.lead, walkHint: t.walkHint, depiction: t.depiction },
      map: { ...ui.map, canvas: t.canvas },
      sky: { ...ui.sky, note: t.skyNote },
      about: { ...ui.about, purpose: t.purpose, sure: t.sure, building: t.building, mosque: t.mosque, people: t.people, texts: t.texts },
    },
  };
}

/** Sets the language, and with it the texts for the time that is shown. */
export function setLocale(lang: string): void {
  const b = BUNDLES[lang] ?? BUNDLES.en;
  current = era() === 'after' ? inLaterTime(b) : b;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = current.lang;
    document.documentElement.dir = current.dir;
    document.title = current.ui.app.documentTitle;
  }
}

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';

/** Writes the digits of `value` in the current locale's digits (e.g. ١٢ and ٩٠٪ in Kurdish and Arabic). */
export function num(value: string | number): string {
  const s = String(value);
  if (current.digits === 'latn') return s;
  return s.replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)]).replace(/%/g, '٪');
}

/** Replaces {name} placeholders (numbers in the locale's digits). Unknown placeholders are left untouched. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? num(vars[k]) : m));
}

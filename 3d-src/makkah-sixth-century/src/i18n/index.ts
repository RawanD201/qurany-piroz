/**
 * Locale registry. Bundled languages: English (en), Central Kurdish / Sorani
 * (ckb) and Arabic (ar). Each language has src/i18n/<lang>/ui.ts and
 * makkahPlaces.ts with the same shapes as the English files, and earlier.ts with what is
 * said instead about the time before the Prophet's mission (core/era.ts).
 *
 * The language is chosen by `?lang=`, then the visitor's saved choice (shared
 * by every simulation on the site), then the browser's languages, then English.
 */
import { idolsStand } from '../core/era';
import type { IdolId } from '../world/idolPlan';
import type { PlaceId } from '../world/places';
import { earlier as arEarlier } from './ar/earlier';
import { makkahPlaces as arPlaces } from './ar/makkahPlaces';
import { ui as arUi } from './ar/ui';
import { earlier as ckbEarlier } from './ckb/earlier';
import { makkahPlaces as ckbPlaces } from './ckb/makkahPlaces';
import { ui as ckbUi } from './ckb/ui';
import { earlier as enEarlier } from './en/earlier';
import { makkahPlaces as enPlaces } from './en/makkahPlaces';
import { ui as enUi } from './en/ui';

/** Widens literal string types so other locales can supply their own text. */
type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };

export type UiStrings = Widen<typeof enUi>;
type Earlier = typeof enEarlier;
export interface EarlierTexts {
  ui: Widen<Earlier['ui']>;
  places: Readonly<Record<keyof Earlier['places'], readonly [name: string, note: string]>>;
}
/** Name and short note of every place. Those of the idols are there only while they stand. */
export type PlaceTexts = Readonly<Record<PlaceId, readonly [name: string, note: string]>>;

export interface LocaleBundle {
  lang: string;
  dir: 'ltr' | 'rtl';
  /** Digits for numbers the interface inserts: Western (latn) or Arabic-Indic (arab). */
  digits: 'latn' | 'arab';
  ui: UiStrings;
  places: PlaceTexts;
}
interface Bundle extends Omit<LocaleBundle, 'places'> {
  places: Omit<PlaceTexts, IdolId>;
  earlier: EarlierTexts;
}

const BUNDLES: Record<string, Bundle> = {
  en: { lang: 'en', dir: 'ltr', digits: 'latn', ui: enUi, places: { ...enUi.places, ...enPlaces }, earlier: enEarlier },
  ckb: { lang: 'ckb', dir: 'rtl', digits: 'arab', ui: ckbUi, places: { ...ckbUi.places, ...ckbPlaces }, earlier: ckbEarlier },
  ar: { lang: 'ar', dir: 'rtl', digits: 'arab', ui: arUi, places: { ...arUi.places, ...arPlaces }, earlier: arEarlier },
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

/** The texts of a language as they are in the time shown. */
function inTime({ earlier, ...b }: Bundle): LocaleBundle {
  if (!idolsStand()) return { ...b, places: b.places as PlaceTexts };
  const { intro, map } = earlier.ui;
  return { ...b, ui: { ...b.ui, intro: { ...b.ui.intro, ...intro }, map: { ...b.ui.map, ...map } }, places: { ...b.places, ...earlier.places } };
}

let current: LocaleBundle = inTime(BUNDLES.en);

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

/** Every name a place has, in all languages: a visitor may look for it by any of them. */
export function namesOf(id: PlaceId): string[] {
  return Object.values(BUNDLES).flatMap((b) => {
    const name = ({ ...b.places, ...b.earlier.places } as PlaceTexts)[id]?.[0];
    return name ? [name] : [];
  });
}

/** Takes the texts of a language, for the time that is shown now. */
export function setLocale(lang: string): void {
  current = inTime(BUNDLES[lang] ?? BUNDLES.en);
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

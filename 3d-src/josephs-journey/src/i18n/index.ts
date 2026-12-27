/**
 * Locale registry. Bundled languages: English (en), Central Kurdish / Sorani
 * (ckb) and Arabic (ar). Each language has src/i18n/<lang>/ui.ts and
 * content.ts with the same shapes as the English files, and a Quran text in
 * src/content/quran/ (Pickthall, the Hevi translation, al-Tafsir al-Muyassar).
 *
 * The language is chosen by `?lang=`, then the visitor's saved choice (shared
 * by every simulation on the site), then the browser's languages, then English.
 */
import { content as arContent } from './ar/content';
import { ui as arUi } from './ar/ui';
import { content as ckbContent } from './ckb/content';
import { ui as ckbUi } from './ckb/ui';
import { content as enContent, type ContentStrings } from './en/content';
import { ui as enUi } from './en/ui';

/** Widens literal string types so other locales can supply their own text. */
type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };

export type UiStrings = Widen<typeof enUi>;
export type { ContentStrings };

export interface LocaleBundle {
  lang: string;
  dir: 'ltr' | 'rtl';
  /** Digits for numbers the interface inserts: Western (latn) or Arabic-Indic (arab). */
  digits: 'latn' | 'arab';
  /** Marks placed around Quran excerpts (“…” in English, «…» in Kurdish, ﴿…﴾ in Arabic). */
  quote: readonly [string, string];
  ui: UiStrings;
  content: ContentStrings;
}

const BUNDLES: Record<string, LocaleBundle> = {
  en: { lang: 'en', dir: 'ltr', digits: 'latn', quote: ['“', '”'], ui: enUi, content: enContent },
  ckb: { lang: 'ckb', dir: 'rtl', digits: 'arab', quote: ['«', '»'], ui: ckbUi, content: ckbContent },
  ar: { lang: 'ar', dir: 'rtl', digits: 'arab', quote: ['﴿', '﴾'], ui: arUi, content: arContent },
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

export function setLocale(lang: string): void {
  current = BUNDLES[lang] ?? BUNDLES.en;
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

/** Separator between short items. Right-to-left locales use • (the middle dot looks like ٠). */
export function sep(): string {
  return current.dir === 'rtl' ? ' • ' : ' · ';
}

/** Joins a list with the locale's comma (، in Kurdish and Arabic). */
export function joinList(items: readonly string[]): string {
  return items.join(current.dir === 'rtl' ? '، ' : ', ');
}

/** Wraps a Quran excerpt in the locale's quotation marks. */
export function quoteQuran(text: string): string {
  return `${current.quote[0]}${text}${current.quote[1]}`;
}

/** Replaces {name} placeholders (numbers in the locale's digits). Unknown placeholders are left untouched. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? num(vars[k]) : m));
}

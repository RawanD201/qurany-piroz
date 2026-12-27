import { getLocale, registerLocale, setLocale } from '../i18n';
import { ar } from './ar';
import { ckb } from './ckb';
import { en } from './en';

/** Languages offered, in the order they appear in the language picker. */
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ckb', name: 'کوردی' },
  { code: 'ar', name: 'العربية' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

/**
 * Shared by every simulation on the same site, so a visitor chooses a language
 * once. Stored only in this browser.
 */
const LANGUAGE_KEY = 'quran-3d:language';

function known(code: string | null | undefined): LanguageCode | null {
  if (!code) return null;
  const c = code.trim().toLowerCase();
  if (c === 'en' || c.startsWith('en-')) return 'en';
  // Central Kurdish: ckb, or ku written in Arabic script (ku-Arab, ku-IQ, ku-IR).
  if (c === 'ckb' || c.startsWith('ckb-') || c === 'ku-arab' || c === 'ku-iq' || c === 'ku-ir' || c === 'sorani') return 'ckb';
  if (c === 'ar' || c.startsWith('ar-')) return 'ar';
  return null;
}

/**
 * The language to start in: `?lang=` in the address, then the visitor's earlier
 * choice, then the browser's preferred languages, then English.
 */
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

/** Register every available locale here. */
export function registerLocales(preferred: string = resolveLanguage()): void {
  registerLocale(en);
  registerLocale(ckb);
  registerLocale(ar);
  try {
    setLocale(preferred);
  } catch {
    setLocale('en');
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = getLocale().code;
    document.documentElement.dir = getLocale().dir;
    // English keeps the longer title from index.html.
    if (getLocale().code !== 'en') document.title = getLocale().ui['app.title'];
    document.getElementById('viewport')?.setAttribute('aria-label', getLocale().ui['app.viewport']);
  }
}

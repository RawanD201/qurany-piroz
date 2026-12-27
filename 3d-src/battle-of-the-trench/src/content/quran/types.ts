export interface TranslationSource {
  id: string;
  lang: string;
  name: string;
  translator: string;
  year: number;
  license: string;
  sourceUrl: string;
  /** 'tafsir' for an explanation (al-Tafsir al-Muyassar); otherwise a translation. */
  kind?: 'translation' | 'tafsir';
  /** Verse key "surah:ayah" → translated text (verbatim from the source). */
  verses: Readonly<Record<string, string>>;
}

export interface SurahInfo {
  number: number;
  /** Transliterated name. */
  name: string;
  /** Arabic name. */
  nameAr: string;
}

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
  /** Verse key "surah:ayah" → translated text (verbatim from the source, with the listed corrections). */
  verses: Readonly<Record<string, string>>;
}

/** A digitisation error in the digital copies, corrected to the printed 1930 edition. */
export interface TranslationCorrection {
  key: string;
  digital: string;
  corrected: string;
  note: string;
}

export interface SurahInfo {
  number: number;
  /** Transliterated name. */
  name: string;
  /** Arabic name. */
  nameAr: string;
}

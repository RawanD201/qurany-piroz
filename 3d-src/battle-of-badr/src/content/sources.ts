/**
 * Historical and exegetical sources cited by 'history' and 'interpretation'
 * texts. Hadith numbers follow the standard numbering used on sunnah.com
 * (checked against the texts on 2026-10-09). Text: i18n/<lang>/content.ts →
 * sources[id] (title and what the source is cited for).
 */
import type { SourceId } from '../core/types';

export interface SourceDef {
  id: SourceId;
  /** 'hadith' = the canonical hadith collections; 'sira' = early biography; 'tafsir' = Quran commentary. */
  kind: 'hadith' | 'sira' | 'tafsir';
  /** Where the text can be read (opens in a new tab). */
  url?: string;
}

export const SOURCES: Readonly<Record<SourceId, SourceDef>> = {
  'bukhari-2915': { id: 'bukhari-2915', kind: 'hadith', url: 'https://sunnah.com/bukhari:2915' },
  'bukhari-3951': { id: 'bukhari-3951', kind: 'hadith', url: 'https://sunnah.com/bukhari:3951' },
  'bukhari-3952': { id: 'bukhari-3952', kind: 'hadith', url: 'https://sunnah.com/bukhari:3952' },
  'bukhari-3957': { id: 'bukhari-3957', kind: 'hadith', url: 'https://sunnah.com/bukhari:3957' },
  'bukhari-3986': { id: 'bukhari-3986', kind: 'hadith', url: 'https://sunnah.com/bukhari:3986' },
  'muslim-1763': { id: 'muslim-1763', kind: 'hadith', url: 'https://sunnah.com/muslim:1763a' },
  'ibn-ishaq': { id: 'ibn-ishaq', kind: 'sira' },
  tabari: { id: 'tabari', kind: 'tafsir' },
  'ibn-kathir': { id: 'ibn-kathir', kind: 'tafsir' },
};

export const SOURCE_ORDER: readonly SourceId[] = [
  'bukhari-2915',
  'bukhari-3951',
  'bukhari-3952',
  'bukhari-3957',
  'bukhari-3986',
  'muslim-1763',
  'ibn-ishaq',
  'tabari',
  'ibn-kathir',
];

/**
 * Phrases of Quran 29:41, shown one at a time as the account unfolds.
 *
 * The Arabic of each phrase is cut from the bundled, verified Tanzil text by
 * word positions (so it is always a verbatim excerpt, including the pause
 * marks); the English is the matching verbatim excerpt of Pickthall's
 * translation (checked by tests/content.test.ts). The Kurdish is the matching
 * verbatim excerpt of the Hevi translation, and the Arabic explanation the
 * matching verbatim excerpt of al-Tafsir al-Muyassar (both checked by
 * tests/locales.test.ts: every excerpt is in the source, and the excerpts join
 * up to the whole text). The full verse is always one click away.
 */
import type { SegmentId } from '../../core/types';
import { getVerse } from './quran';

export interface SegmentDef {
  id: SegmentId;
  /** Word range [from, to) in the Arabic text of 29:41 (split on single spaces). */
  words: [number, number];
  /** Verbatim excerpt of Pickthall's translation of 29:41. */
  english: string;
  /** Verbatim excerpt of the Hevi translation of 29:41 (whitespace collapsed). */
  hevi: string;
  /** Verbatim excerpt of al-Tafsir al-Muyassar on 29:41. */
  muyassar: string;
}

export const SEGMENT_REF = '29:41';

export const SEGMENTS: readonly SegmentDef[] = [
  {
    id: 'likeness',
    words: [0, 7],
    english: 'The likeness of those who choose other patrons than Allah',
    hevi: 'وێنەی ئەوانەی کە لە خوارووی خوداوە لاگرانیان داناوە',
    muyassar: 'مثل الذين جعلوا الأوثان من دون الله أولياء يرجون نصرها،',
  },
  {
    id: 'spider',
    words: [7, 9],
    english: 'is as the likeness of the spider',
    hevi: 'وەک وێنەی ئەو جاڵجاڵۆکەیە',
    muyassar: 'كمثل العنكبوت',
  },
  {
    id: 'house',
    words: [9, 12],
    english: 'when she taketh unto herself a house,',
    hevi: 'کە شەوگەیەکی پێکهێنابێت',
    muyassar:
      'التي عملت بيتًا لنفسها ليحفظها، فلم يُغن عنها شيئًا عند حاجتها إليه، فكذلك هؤلاء المشركون لم يُغْن عنهم أولياؤهم الذين اتخذوهم من دون الله شيئًا،',
  },
  {
    id: 'frailest',
    words: [12, 18],
    english: "and lo! the frailest of all houses is the spider's house,",
    hevi: 'لە کاتێکدا لاوازترینی شەوگەکان شەوگەی جاڵجاڵۆکەیە؛',
    muyassar: 'وإن أضعف البيوت لَبيت العنكبوت،',
  },
  {
    id: 'ifTheyKnew',
    words: [18, 21],
    english: 'if they but knew.',
    hevi: 'ئەگەر دەیانزانی.',
    muyassar: 'لو كانوا يعلمون ذلك ما اتخذوهم أولياء، فهم لا ينفعونهم ولا يضرونهم.',
  },
];

export const SEGMENT_IDS: readonly SegmentId[] = SEGMENTS.map((s) => s.id);

export function isSegmentId(id: string): id is SegmentId {
  return (SEGMENT_IDS as readonly string[]).includes(id);
}

export interface SegmentText {
  id: SegmentId;
  ref: string;
  arabic: string;
  translation: string;
}

/** The text that goes with the phrase in each translation (see quran.ts TRANSLATIONS). */
function phraseTranslation(def: SegmentDef, translationId: string): string {
  if (translationId === 'ckb.hevi') return def.hevi;
  if (translationId === 'ar.muyassar') return def.muyassar;
  return def.english;
}

/** Arabic and translation (or, for al-Muyassar, explanation) of one phrase of 29:41. */
export function getSegment(id: SegmentId, translationId = 'en.pickthall'): SegmentText {
  const def = SEGMENTS.find((s) => s.id === id);
  if (!def) throw new Error(`Unknown segment ${id}`);
  const verse = getVerse(SEGMENT_REF);
  if (!verse) throw new Error('29:41 is not bundled');
  const words = verse.arabic.split(' ');
  return { id, ref: SEGMENT_REF, arabic: words.slice(def.words[0], def.words[1]).join(' '), translation: phraseTranslation(def, translationId) };
}

/**
 * Phrases of Quran 2:259, shown one at a time as the account unfolds.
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
  /** Word range [from, to) in the Arabic text of 2:259 (split on single spaces). */
  words: [number, number];
  /** Verbatim excerpt of Pickthall's translation of 2:259. */
  english: string;
  /** Verbatim excerpt of the Hevi translation of 2:259 (whitespace collapsed). */
  hevi: string;
  /** Verbatim excerpt of al-Tafsir al-Muyassar on 2:259. */
  muyassar: string;
}

export const SEGMENT_REF = '2:259';

export const SEGMENTS: readonly SegmentDef[] = [
  {
    id: 'township',
    words: [0, 9],
    english: 'Or (bethink thee of) the like of him who, passing by a township which had fallen into utter ruin,',
    hevi: 'یان وەک ئەو کەسەی کە بەلای باژێڕێکدا تێپەڕی لە کاتێکدا بەسەر بانەکانیدا تەپی بوو؟',
    muyassar: 'أو هل رأيت -أيها الرسول- مثل الذي مرَّ على قرية قد تهدَّمت دورها، وخَوَتْ على عروشها،',
  },
  {
    id: 'question',
    words: [9, 17],
    english: 'exclaimed: How shall Allah give this township life after its death?',
    hevi: 'گوتی: «کەنگێ و چۆن خودا ئەمە پاش مردنی دەژیەنێتەوە؟»',
    muyassar: 'فقال: كيف يحيي الله هذه القرية بعد موتها؟',
  },
  {
    id: 'death',
    words: [17, 21],
    english: 'And Allah made him die a hundred years,',
    hevi: 'دەستبەجێ خودا سەد ساڵ مراندی،',
    muyassar: 'فأماته الله مائة عام،',
  },
  {
    id: 'raised',
    words: [21, 24],
    english: 'then brought him back to life.',
    hevi: 'دواتر ئاڕاستەی کردەوە،',
    muyassar: 'ثم ردَّ إليه روحه،',
  },
  {
    id: 'howLong',
    words: [24, 28],
    english: 'He said: How long hast thou tarried?',
    hevi: 'فەرمووی: «چەندێک مایتەوە؟»',
    muyassar: 'وقال له: كم قدر الزمان الذي لبثت ميتًا؟',
  },
  {
    id: 'aDay',
    words: [28, 35],
    english: '(The man) said: I have tarried a day or part of a day.',
    hevi: 'گوتی: «ڕۆژێک یان بەشێک لە ڕۆژێک مامەوە.»',
    muyassar: 'قال: بقيت يومًا أو بعض يوم،',
  },
  {
    id: 'hundred',
    words: [35, 40],
    english: '(He) said: Nay, but thou hast tarried for a hundred years.',
    hevi: 'فەرمووی: «بەڵکو سەد ساڵ مایتەوە.',
    muyassar: 'فأخبره بأنه بقي ميتًا مائة عام،',
  },
  {
    id: 'food',
    words: [40, 47],
    english: 'Just look at thy food and drink which have not rotted!',
    hevi: 'دەی سەرنجی خواردنەکەت و خواردنەوەکەت بدە کە چەندان ساڵە نەگۆڕدراون،',
    muyassar: 'وأمره أن ينظر إلى طعامه وشرابه، وكيف حفظهما الله من التغيُّر هذه المدة الطويلة،',
  },
  {
    id: 'donkey',
    words: [47, 50],
    english: 'Look at thine ass!',
    hevi: 'بەڵام سەرنجی گوێدرێژەکەت بدە —',
    muyassar: 'وأمره أن ينظر إلى حماره كيف أحياه الله بعد أن كان عظامًا متفرقة؟',
  },
  {
    id: 'token',
    words: [50, 54],
    english: 'And, that We may make thee a token unto mankind,',
    hevi: 'هەروەها تا بتکەینە نیشانەیەک بۆ خەڵک —',
    muyassar: 'وقال له: ولنجعلك آية للناس، أي: دلالة ظاهرة على قدرة الله على البعث بعد الموت،',
  },
  {
    id: 'bones',
    words: [54, 63],
    english: 'look at the bones, how We adjust them and then cover them with flesh!',
    hevi: 'سەرنجی ئێسکەکانیش بدە چۆن بەرزیان دەکەینەوە، دواتر گۆشت بەسەریدا هەڵدەچنین.»',
    muyassar: 'وأمره أن ينظر إلى العظام كيف يرفع الله بعضها على بعض، ويصل بعضها ببعض، ثم يكسوها بعد الالتئام لحمًا، ثم يعيد فيها الحياة؟',
  },
  {
    id: 'recognition',
    words: [63, 74],
    english: 'And when (the matter) became clear unto him, he said: I know now that Allah is Able to do all things.',
    hevi: 'سەرئەنجام کە بۆی ئاشکرا بوو، گوتی: «دەزانم کە خودا بەسەر هەموو شتێکەوە زاتێکی فرەتوانە.»',
    muyassar: 'فلما اتضح له ذلك عِيانًا اعترف بعظمة الله، وأنه على كل شيء قدير، وصار آية للناس.',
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

/** Arabic and translation (or, for al-Muyassar, explanation) of one phrase of 2:259. */
export function getSegment(id: SegmentId, translationId = 'en.pickthall'): SegmentText {
  const def = SEGMENTS.find((s) => s.id === id);
  if (!def) throw new Error(`Unknown segment ${id}`);
  const verse = getVerse(SEGMENT_REF);
  if (!verse) throw new Error('2:259 is not bundled');
  const words = verse.arabic.split(' ');
  return { id, ref: SEGMENT_REF, arabic: words.slice(def.words[0], def.words[1]).join(' '), translation: phraseTranslation(def, translationId) };
}

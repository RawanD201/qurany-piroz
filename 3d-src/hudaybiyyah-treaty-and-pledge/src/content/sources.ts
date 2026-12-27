/**
 * Hadith and historical sources cited in the experience. Hadith numbers follow
 * the standard numbering used by sunnah.com (Sahih al-Bukhari: Fath al-Bari
 * numbering; Sahih Muslim: Muhammad Fu'ad 'Abd al-Baqi's numbering). Every
 * citation was checked against the text of the collection (see
 * docs/CONTENT-SOURCES.md). Summaries in the experience paraphrase these
 * reports; they are not translations.
 */
import type { SourceId } from '../core/types';
import { getLocale, type SourceText } from './i18n';

export interface SourceInfo {
  /** Short citation shown on chips, e.g. "Bukhari 2731". */
  short: string;
  /** Full citation shown in panels and the About dialog. */
  full: string;
  /** Kind of source, for grouping in the About dialog. */
  group: 'hadith' | 'sirah' | 'tafsir' | 'geography';
  url?: string;
}

export const SOURCES: Readonly<Record<SourceId, SourceInfo>> = {
  'bukhari-1694': {
    short: 'Bukhari 1694–1695',
    full: 'Sahih al-Bukhari 1694–1695 (Book of Hajj), from al-Miswar ibn Makhramah and Marwan: the Prophet ﷺ set out with more than a thousand companions; at Dhul-Hulayfah the sacrificial animals were garlanded and marked and he entered ihram for ‘umrah.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:1694',
  },
  'bukhari-1778': {
    short: 'Bukhari 1778',
    full: 'Sahih al-Bukhari 1778 (Book of ‘Umrah), from Anas: the ‘umrah of al-Hudaybiyyah in Dhul-Qa‘dah, when the polytheists prevented him, and the ‘umrah of the following year in Dhul-Qa‘dah.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:1778',
  },
  'bukhari-2698': {
    short: 'Bukhari 2698–2699',
    full: 'Sahih al-Bukhari 2698–2699 (Book of Peacemaking), from al-Bara’ ibn ‘Azib: ‘Ali ibn Abi Talib wrote the document; “Messenger of Allah” was struck out at Quraysh’s objection; the Muslims would come the next year and stay three days, with weapons sheathed.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:2698',
  },
  'bukhari-2731': {
    short: 'Bukhari 2731–2732',
    full: 'Sahih al-Bukhari 2731–2732 (Book of Conditions), the long account of al-Miswar ibn Makhramah and Marwan ibn al-Hakam (through ‘Urwah and al-Zuhri): the route, al-Qaswa’ kneeling, the pit with little water, the envoys, Suhayl ibn ‘Amr and the writing, Abu Jandal, ‘Umar’s questions, Umm Salamah’s advice, and Abu Basir.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:2731',
  },
  'bukhari-2958': {
    short: 'Bukhari 2958–2960',
    full: 'Sahih al-Bukhari 2958–2960 (Book of Jihad): Ibn ‘Umar — the following year not two of them agreed which tree it had been; asked whether the pledge was for death, his student Nafi‘ answered that it was for steadfast patience (sabr); Salamah ibn al-Akwa‘ — they pledged unto death.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:2958',
  },
  'bukhari-3181': {
    short: 'Bukhari 3181–3182',
    full: 'Sahih al-Bukhari 3181–3182 (Book of the Jizyah): Sahl ibn Hunayf at Siffin recalls “the day of Abu Jandal”, ‘Umar’s questions, and the revelation of Surat al-Fath.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:3181',
  },
  'bukhari-3698': {
    short: 'Bukhari 3698',
    full: 'Sahih al-Bukhari 3698 (Virtues of the Companions), from Ibn ‘Umar: the Prophet ﷺ sent ‘Uthman to Makkah; the pledge took place after he had gone, and the Prophet ﷺ pledged on his behalf with his own hand.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:3698',
  },
  'bukhari-4150': {
    short: 'Bukhari 4150–4155',
    full: 'Sahih al-Bukhari 4150–4155 (Book of Military Expeditions, al-Hudaybiyyah): al-Bara’ — “we consider the victory to be the pledge of al-Ridwan”, Hudaybiyyah was a well drawn dry; the number of companions given as 1,300, 1,400 or 1,500.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:4150',
  },
  'bukhari-4163': {
    short: 'Bukhari 4163–4165',
    full: 'Sahih al-Bukhari 4163–4165, from Sa‘id ibn al-Musayyib, whose father took part in the pledge: the following year they could not recognise the tree.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:4163',
  },
  'bukhari-4177': {
    short: 'Bukhari 4177',
    full: 'Sahih al-Bukhari 4177, from Aslam: travelling by night, ‘Umar asked three times without reply; then the Prophet ﷺ said a surah had been revealed to him that night, dearer to him than all the sun rises upon, and recited “We have granted you a manifest victory”.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:4177',
  },
  'bukhari-4251': {
    short: 'Bukhari 4251–4252',
    full: 'Sahih al-Bukhari 4251–4252: the following year the Prophet ﷺ performed the ‘umrah as agreed and left Makkah after three days.',
    group: 'hadith',
    url: 'https://sunnah.com/bukhari:4251',
  },
  'muslim-1784': {
    short: 'Muslim 1784',
    full: 'Sahih Muslim 1784, from Anas: Suhayl asked for “Bismika Allahumma” and for “Muhammad son of ‘Abdullah”; the condition on returning those who came from Quraysh, and the Prophet’s explanation of it.',
    group: 'hadith',
    url: 'https://sunnah.com/muslim:1784',
  },
  'muslim-1785': {
    short: 'Muslim 1785',
    full: 'Sahih Muslim 1785, from Sahl ibn Hunayf: ‘Umar’s questions; when the surah was revealed, ‘Umar asked whether it was a victory and the Prophet ﷺ said that it was.',
    group: 'hadith',
    url: 'https://sunnah.com/muslim:1785a',
  },
  'muslim-1786': {
    short: 'Muslim 1786',
    full: 'Sahih Muslim 1786, from Anas: the opening verses of al-Fath were revealed on the return from al-Hudaybiyyah, when the companions were overwhelmed with grief, having sacrificed there.',
    group: 'hadith',
    url: 'https://sunnah.com/muslim:1786a',
  },
  'muslim-1808': {
    short: 'Muslim 1808',
    full: 'Sahih Muslim 1808, from Anas: eighty armed men of Makkah came down from the mountain of al-Tan‘im to attack the camp; they were seized and released, and 48:24 was revealed.',
    group: 'hadith',
    url: 'https://sunnah.com/muslim:1808',
  },
  'muslim-1856': {
    short: 'Muslim 1856',
    full: 'Sahih Muslim 1856, from Jabir: they were 1,400; they pledged beneath the tree, a samurah (acacia), while ‘Umar held the Prophet’s hand; they pledged not to flee, not for death.',
    group: 'hadith',
    url: 'https://sunnah.com/muslim:1856a',
  },
  'abudawud-2766': {
    short: 'Abu Dawud 2766',
    full: 'Sunan Abi Dawud 2766 (graded hasan), through Ibn Ishaq from al-Zuhri: the two sides agreed to lay down war for ten years, with security and without treachery.',
    group: 'hadith',
    url: 'https://sunnah.com/abudawud:2766',
  },
  'ibn-ishaq': {
    short: 'Ibn Ishaq',
    full: 'Ibn Ishaq (d. c. 767 CE), Sirat Rasul Allah, in the recension of Ibn Hisham (al-Sirah al-Nabawiyyah), section on al-Hudaybiyyah; English translation by A. Guillaume, The Life of Muhammad (Oxford University Press, 1955). A biographical (sirah) source: its reports are valued but not all are graded as highly as the Sahih collections.',
    group: 'sirah',
  },
  tabari: {
    short: 'al-Tabari',
    full: 'Muhammad ibn Jarir al-Tabari (d. 923 CE), Jami‘ al-Bayan (Tafsir al-Tabari), commentary on Surat al-Fath — collects the early commentators’ differing views on these verses.',
    group: 'tafsir',
  },
  'ibn-kathir': {
    short: 'Ibn Kathir',
    full: 'Isma‘il ibn Kathir (d. 1373 CE), Tafsir al-Qur’an al-‘Azim, commentary on Surat al-Fath.',
    group: 'tafsir',
  },
  yaqut: {
    short: 'Yaqut',
    full: 'Yaqut al-Hamawi (d. 1229 CE), Mu‘jam al-Buldan, entry “al-Hudaybiyyah”: a place about one day’s journey from Makkah, named after a well (or a tree), lying partly inside and partly outside the sacred precinct.',
    group: 'geography',
  },
};

export function sourceInfo(id: SourceId): SourceInfo {
  return SOURCES[id];
}

/**
 * The citation's short and full text in the current language (collection
 * names localised; numbers and links unchanged). Falls back to English.
 */
export function sourceText(id: SourceId): SourceText {
  let local: SourceText | undefined;
  try {
    local = getLocale().sources?.[id];
  } catch {
    /* no locale registered (tests) */
  }
  return local ?? { short: SOURCES[id].short, full: SOURCES[id].full };
}

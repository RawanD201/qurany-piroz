/**
 * Bibliography of the historical and interpretive sources cited in the
 * experience. Every statement labelled "Historical report" or
 * "Interpretation" names one or more of these (enforced by tests).
 *
 * Hadith numbers follow the numbering used on sunnah.com. The wording of the
 * reports is paraphrased in the experience (translations of hadith are
 * modern works); only the Quran is quoted, from Pickthall's public-domain
 * translation.
 */
import type { SourceId } from '../core/types';
import { getLocale, type SourceText } from './i18n';

export type SourceKind = 'hadith' | 'sira' | 'tafsir' | 'reference';

export interface SourceEntry {
  id: SourceId;
  kind: SourceKind;
  /** Short label for chips, e.g. "Sahih al-Bukhari 3039". */
  short: string;
  /** Full citation and what the source is used for. */
  citation: string;
  url: string;
}

export const SOURCES: readonly SourceEntry[] = [
  {
    id: 'bukhari-3039',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 3039',
    citation:
      'Sahih al-Bukhari, Book of Jihad, no. 3039. Narrated by al-Barāʾ ibn ʿĀzib: the fifty archers under ʿAbdullāh ibn Jubayr and the Prophet’s instruction to hold their place; most leaving it for the spoils; only twelve men remaining with the Prophet; seventy of the believers killed.',
    url: 'https://sunnah.com/bukhari:3039',
  },
  {
    id: 'bukhari-4043',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4043',
    citation:
      'Sahih al-Bukhari, Book of Military Expeditions (al-Maghāzī), no. 4043. Narrated by al-Barāʾ: the archers posted with ʿAbdullāh ibn Jubayr as commander; his reminder of the Prophet’s firm instruction when his companions went down; the confusion that followed.',
    url: 'https://sunnah.com/bukhari:4043',
  },
  {
    id: 'bukhari-4050',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4050',
    citation: 'Sahih al-Bukhari, no. 4050. Narrated by Zayd ibn Thābit: when the Prophet set out for Uhud, some of those who had gone out with him returned.',
    url: 'https://sunnah.com/bukhari:4050',
  },
  {
    id: 'bukhari-4051',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4051',
    citation: 'Sahih al-Bukhari, no. 4051. Narrated by Jābir ibn ʿAbdullāh: verse 3:122 was revealed about his people, Banū Salimah and Banū Ḥārithah.',
    url: 'https://sunnah.com/bukhari:4051',
  },
  {
    id: 'bukhari-4065',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4065',
    citation:
      'Sahih al-Bukhari, no. 4065. Narrated by ʿĀʾisha: after the first defeat of the Quraysh a cry warned of what was behind, the believers’ ranks were thrown into confusion, and al-Yamān, the father of Ḥudhayfa, was killed by Muslims in error; Ḥudhayfa asked forgiveness for them.',
    url: 'https://sunnah.com/bukhari:4065',
  },
  {
    id: 'bukhari-4067',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4067',
    citation: 'Sahih al-Bukhari, no. 4067. Narrated by al-Barāʾ: the archers returned defeated, which is what 3:153 refers to ("the messenger, in your rear, was calling you").',
    url: 'https://sunnah.com/bukhari:4067',
  },
  {
    id: 'bukhari-4068',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4068',
    citation: 'Sahih al-Bukhari, no. 4068 (also 4562). Abū Ṭalḥa recalls being among those overtaken by slumber at Uhud, his sword falling from his hand again and again (see 3:154).',
    url: 'https://sunnah.com/bukhari:4068',
  },
  {
    id: 'bukhari-4077',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4077',
    citation:
      'Sahih al-Bukhari, no. 4077. ʿĀʾisha on 3:172: after the Quraysh left, the Prophet feared they would return and asked who would go after them; seventy men went, among them Abū Bakr and al-Zubayr.',
    url: 'https://sunnah.com/bukhari:4077',
  },
  {
    id: 'bukhari-4563',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4563',
    citation: 'Sahih al-Bukhari, no. 4563. Ibn ʿAbbās: "Allah is sufficient for us" was said by Abraham when he was thrown into the fire, and by Muhammad when he was told that people had gathered against him (3:173).',
    url: 'https://sunnah.com/bukhari:4563',
  },
  {
    id: 'bukhari-4045',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4045',
    citation: 'Sahih al-Bukhari, no. 4045. ʿAbd al-Raḥmān ibn ʿAwf remembers Muṣʿab ibn ʿUmayr and Ḥamza, both killed at Uhud.',
    url: 'https://sunnah.com/bukhari:4045',
  },
  {
    id: 'bukhari-1343',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 1343',
    citation: 'Sahih al-Bukhari, Book of Funerals, no. 1343. Narrated by Jābir: the martyrs of Uhud were buried two together, without washing and without the funeral prayer; the Prophet said he would be a witness for them.',
    url: 'https://sunnah.com/bukhari:1343',
  },
  {
    id: 'bukhari-4083',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4083',
    citation: 'Sahih al-Bukhari, no. 4083 (also Sahih Muslim 1393). Narrated by Anas: the Prophet said of Uhud, "This is a mountain that loves us and is loved by us."',
    url: 'https://sunnah.com/bukhari:4083',
  },
  {
    id: 'bukhari-itisam',
    kind: 'hadith',
    short: 'Sahih al-Bukhari, Book 96 (chapter heading)',
    citation:
      'Sahih al-Bukhari, Book of Holding Fast to the Quran and Sunnah (Book 96), heading of the chapter on "and consult them in the matter" (3:159): the Prophet consulted his companions on the day of Uhud about staying or going out; they favoured going out, and once he had put on his armour and resolved, he did not turn back. Al-Bukhari states this in the chapter heading, without a full chain.',
    url: 'https://sunnah.com/bukhari/96',
  },
  {
    id: 'muslim-1791',
    kind: 'hadith',
    short: 'Sahih Muslim 1791',
    citation: 'Sahih Muslim, Book of Jihad and Expeditions, no. 1791. Narrated by Anas: the Prophet was wounded on the day of Uhud, and verse 3:128 was revealed.',
    url: 'https://sunnah.com/muslim:1791a',
  },
  {
    id: 'bukhari-4069',
    kind: 'hadith',
    short: 'Sahih al-Bukhari 4069',
    citation: 'Sahih al-Bukhari, no. 4069. Narrated by Ibn ʿUmar: verse 3:128 was revealed when the Prophet prayed against certain men in the dawn prayer — another report of the occasion of the verse.',
    url: 'https://sunnah.com/bukhari:4069',
  },
  {
    id: 'abudawud-2520',
    kind: 'hadith',
    short: 'Sunan Abi Dawud 2520',
    citation: 'Sunan Abī Dāwūd, no. 2520. Narrated by Ibn ʿAbbās: the Prophet spoke of those killed at Uhud as alive with their Lord, and verse 3:169 was revealed.',
    url: 'https://sunnah.com/abudawud:2520',
  },
  {
    id: 'ibn-kathir-121',
    kind: 'tafsir',
    short: 'Ibn Kathir on 3:121–122',
    citation:
      'Ibn Kathīr (d. 1373), Tafsīr al-Qurʾān al-ʿAẓīm, commentary on 3:121–122 (English abridgement on Quran.com). Summarises the reports: Shawwal, 3 AH; about 3,000 Quraysh with horsemen on their wings, Khālid ibn al-Walīd commanding one wing; about a third turning back with ʿAbdullāh ibn Ubayy at al-Shawt, leaving about 700; the camp in the valley with Uhud behind; the fifty archers.',
    url: 'https://quran.com/ali-imran/121/tafsirs/en-tafisr-ibn-kathir',
  },
  {
    id: 'ibn-kathir-144',
    kind: 'tafsir',
    short: 'Ibn Kathir on 3:144',
    citation: 'Ibn Kathīr, commentary on 3:144: the cry at Uhud that Muhammad had been killed, how it weakened some of the believers, and how the verse answers it.',
    url: 'https://quran.com/ali-imran/144/tafsirs/en-tafisr-ibn-kathir',
  },
  {
    id: 'ibn-kathir-152',
    kind: 'tafsir',
    short: 'Ibn Kathir on 3:152–153',
    citation:
      'Ibn Kathīr, commentary on 3:152–153: the archers leaving their post, the horsemen attacking from behind, the believers withdrawing up the mountain while the Prophet called them back, with the reports he cites.',
    url: 'https://quran.com/ali-imran/152/tafsirs/en-tafisr-ibn-kathir',
  },
  {
    id: 'ibn-kathir-172',
    kind: 'tafsir',
    short: 'Ibn Kathir on 3:172–175',
    citation: 'Ibn Kathīr, commentary on 3:172–175: the march to Ḥamrāʾ al-Asad after Uhud by those who had fought there, and the words "Allah is sufficient for us".',
    url: 'https://quran.com/ali-imran/172/tafsirs/en-tafisr-ibn-kathir',
  },
  {
    id: 'ibn-ishaq',
    kind: 'sira',
    short: 'Ibn Isḥāq (Guillaume)',
    citation:
      'Ibn Isḥāq (d. c. 767), Sīrat Rasūl Allāh, in the recension of Ibn Hishām; English translation by A. Guillaume, The Life of Muhammad (Oxford University Press, 1955), the account of Uhud and of Ḥamrāʾ al-Asad. The earliest surviving biography of the Prophet; later commentators draw on it.',
    url: 'https://archive.org/details/TheLifeOfMohammedGuillaume',
  },
  {
    id: 'saudipedia-rumat',
    kind: 'reference',
    short: 'Saudipedia: Jabal al-Rumat',
    citation: 'Saudipedia, "Jabal al-Rumat": the small hill near Mount Uhud, north of the Prophet’s Mosque in Medina, where the archers were posted.',
    url: 'https://saudipedia.com/en/jabal-al-rumat',
  },
];

const BY_ID = new Map(SOURCES.map((s) => [s.id, s]));

export function getSource(id: SourceId): SourceEntry | undefined {
  return BY_ID.get(id);
}

/**
 * The entry's short label and citation in the current language. Collection
 * and author names are localised; numbers and links stay the same.
 */
export function sourceText(s: SourceEntry): SourceText {
  try {
    const local = getLocale().sources?.[s.id];
    if (local) return local;
  } catch {
    /* no locale registered (tests) */
  }
  return { short: s.short, citation: s.citation };
}

/**
 * Every non-Quranic source cited in the experience. Hadith numbers follow the
 * sunnah.com reference numbering and were checked against the texts kept in
 * scripts/hadith-source/ (see docs/SOURCES.md). The experience paraphrases these
 * sources; it does not reproduce any hadith translation.
 */
import type { SourceId } from '../core/types';

export interface SourceInfo {
  /** Short citation, e.g. "Sahih al-Bukhari 3887". */
  cite: string;
  /** What the source is / who narrates the report. */
  detail: string;
  /** A public page where the source can be read (optional). */
  url?: string;
  /** Hadith, commentary (tafsir), biography (sira) or history. */
  type: 'hadith' | 'tafsir' | 'sira' | 'history';
}

export const SOURCES: Readonly<Record<SourceId, SourceInfo>> = {
  'bukhari-349': {
    cite: 'Sahih al-Bukhari 349',
    detail: 'Book of Prayer, first report; narrated by Abu Dharr. The Prophet relates that the roof of his house in Makkah was opened, his chest was washed with Zamzam water, and he was taken up to the heavens, where the prayers were enjoined.',
    url: 'https://sunnah.com/bukhari:349',
    type: 'hadith',
  },
  'bukhari-3886': {
    cite: 'Sahih al-Bukhari 3886',
    detail: 'Book of the Merits of the Ansar; narrated by Jabir ibn Abdullah. When the Quraysh disbelieved him, Allah displayed Jerusalem before him and he described it to them.',
    url: 'https://sunnah.com/bukhari:3886',
    type: 'hadith',
  },
  'bukhari-3887': {
    cite: 'Sahih al-Bukhari 3887',
    detail: 'Book of the Merits of the Ansar; narrated by Anas ibn Malik from Malik ibn Sasaa. The long account of the Night Journey and the Ascension (al-Miʿraj), beginning while the Prophet lay in al-Hatim (al-Hijr).',
    url: 'https://sunnah.com/bukhari:3887',
    type: 'hadith',
  },
  'bukhari-3888': {
    cite: 'Sahih al-Bukhari 3888',
    detail: 'Book of the Merits of the Ansar; Ibn Abbas on verse 17:60: the sights shown to the Prophet on the night he was taken to Jerusalem were actual sights, not dreams.',
    url: 'https://sunnah.com/bukhari:3888',
    type: 'hadith',
  },
  'bukhari-4709': {
    cite: 'Sahih al-Bukhari 4709',
    detail: 'Book of Commentary, Surat al-Isra; narrated by Abu Huraira. At Jerusalem on the night of the journey he was offered cups of wine and milk and took the milk.',
    url: 'https://sunnah.com/bukhari:4709',
    type: 'hadith',
  },
  'muslim-162a': {
    cite: 'Sahih Muslim 162a',
    detail: 'Book of Faith; narrated by Anas ibn Malik. Al-Buraq; the Prophet tethers it at Jerusalem to the ring used by the prophets, prays two units of prayer in the mosque, chooses milk, and is taken up to the heavens.',
    url: 'https://sunnah.com/muslim:162a',
    type: 'hadith',
  },
  'muslim-172': {
    cite: 'Sahih Muslim 172',
    detail: 'Book of Faith; narrated by Abu Huraira. Questioned by the Quraysh about Jerusalem, the Prophet is shown it; he also saw the earlier prophets at prayer and, when the time of prayer came, led them.',
    url: 'https://sunnah.com/muslim:172',
    type: 'hadith',
  },
  'muslim-173': {
    cite: 'Sahih Muslim 173',
    detail: 'Book of Faith; narrated from Abdullah. On the night of the journey the Prophet was taken to the Lote Tree of the utmost boundary (Sidrat al-Muntaha); the narrator connects it with verse 53:16.',
    url: 'https://sunnah.com/muslim:173',
    type: 'hadith',
  },
  'muslim-177a': {
    cite: 'Sahih Muslim 177a',
    detail: 'Book of Faith; Masruq reports from Aisha that the Prophet explained what he saw in verse 53:13 as the angel Gabriel in his true form.',
    url: 'https://sunnah.com/muslim:177a',
    type: 'hadith',
  },
  tabari: {
    cite: 'al-Tabari, Jamiʿ al-Bayan',
    detail: 'The commentary on the Quran by Muhammad ibn Jarir al-Tabari (d. 923 CE), on verse 17:1.',
    type: 'tafsir',
  },
  'ibn-kathir': {
    cite: 'Ibn Kathir, Tafsir al-Qurʾan al-ʿAzim',
    detail: 'The commentary on the Quran by Ismaʿil ibn Kathir (d. 1373 CE), on verse 17:1.',
    type: 'tafsir',
  },
  zamakhshari: {
    cite: 'al-Zamakhshari, al-Kashshaf',
    detail: 'The commentary on the Quran by Mahmud al-Zamakhshari (d. 1144 CE), on verse 17:1.',
    type: 'tafsir',
  },
  'ibn-ishaq': {
    cite: 'Ibn Ishaq, Sirat Rasul Allah',
    detail: 'The early biography of the Prophet by Muhammad ibn Ishaq (d. c. 767 CE), as edited by Ibn Hisham; English translation by A. Guillaume, The Life of Muhammad (1955), the chapters on the Night Journey and the Ascension.',
    type: 'sira',
  },
  'history-haram': {
    cite: 'History of the Sacred Mosque',
    detail: 'Standard historical accounts of Makkah and its sanctuary, beginning with al-Azraqi’s Akhbar Makka (9th century): the rebuilding of the Kaaba by the Quraysh around 605 CE, and the first enclosure of the sanctuary under the caliph Umar in 17 AH / 638 CE.',
    type: 'history',
  },
  'history-jerusalem': {
    cite: 'History of the Jerusalem sanctuary',
    detail: 'Historical and archaeological scholarship on Jerusalem: the platform built in the time of Herod; the destruction of 70 CE; Sasanian rule from 614 CE and the Byzantine return around 630 CE; the Dome of the Rock, dated by its own inscription to 72 AH (691–692 CE); the first large al-Aqsa Mosque in the early 8th century.',
    type: 'history',
  },
  'history-hijaz': {
    cite: 'History of the Hijaz and northern Arabia',
    detail: 'Standard historical and archaeological accounts of the towns, oases and roads of western Arabia before and in the time of the Prophet. The towns stand at their real positions; their size and plan are a reconstruction.',
    type: 'history',
  },
  'history-sham': {
    cite: 'History of Bilad al-Sham',
    detail: 'Historical and archaeological accounts of the towns of southern Syria, Palestine, Jordan and Sinai in the 6th and 7th centuries CE, among them the Madaba map.',
    type: 'history',
  },
  'nasai-450': {
    cite: 'Sunan al-Nasaʾi 450',
    detail: 'Book of Prayer; narrated by Anas ibn Malik. A report in which the Prophet is told to stop and pray at Taybah, at Mount Sinai and at Bethlehem. Ibn Kathir, in his commentary on 17:1, writes that it contains much that is strange and rejected.',
    url: 'https://sunnah.com/nasai:450',
    type: 'hadith',
  },
  'makkah-map': {
    cite: 'Map of Makkah around 600 CE',
    detail: 'By Binimad Al-Ateeqi, from “Makkah at the Time of Prophet Muhammad (PBUH)”; Kurdish edition translated by Aland Kawa Ali. It draws on al-Azraqi, al-Fakihi, Ibn Habib, az-Zubayri and al-Fasi, on the atlas of Miʿraj Mirza and on Ahmad Zaki Yamani’s study of the house of Khadija.',
    url: 'https://www.amazon.com/dp/1710858850',
    type: 'history',
  },
  elevation: {
    cite: 'ETOPO1 Global Relief Model',
    detail: 'Heights of land and sea floor by NOAA’s National Centers for Environmental Information (public domain), read through opentopodata.org. The country between the three cities is drawn from them, compressed about a hundredfold.',
    url: 'https://doi.org/10.7289/V5C8276M',
    type: 'history',
  },
};

/**
 * Historical and scholarly sources cited by the captions and panels.
 *
 * Hadith numbers follow the numbering used on sunnah.com (Sahih al-Bukhari:
 * Muhsin Khan's numbering as shown there; Sahih Muslim: Fu'ad 'Abd al-Baqi's).
 * The biographies and commentaries are cited by work; they are paraphrased,
 * never quoted at length.
 */
import type { SourceId } from '../core/types';

export interface SourceDef {
  /** Short citation shown on a chip, e.g. "Sahih al-Bukhari 4101". */
  short: string;
  /** Full reference for the sources list. */
  full: string;
  /** Where to read it (opened in a new tab). */
  url?: string;
  /** 'hadith' and 'sira' are reports; 'tafsir' and 'history' are later scholarship. */
  type: 'hadith' | 'sira' | 'tafsir' | 'history';
}

const bukhari = (n: number, what: string): SourceDef => ({
  short: `Sahih al-Bukhari ${n}`,
  full: `Sahih al-Bukhari, no. ${n} — ${what}`,
  url: `https://sunnah.com/bukhari:${n}`,
  type: 'hadith',
});

export const SOURCES: Readonly<Record<SourceId, SourceDef>> = {
  'bukhari-596': bukhari(596, "the 'Asr prayer delayed until after sunset on the day of the Trench (Jabir)"),
  'bukhari-1035': bukhari(1035, 'victory given by al-saba, the east wind (Ibn Abbas)'),
  'bukhari-2837': bukhari(2837, 'the Prophet carrying earth on the day of the Clans (al-Bara)'),
  'bukhari-3043': bukhari(3043, "the judgement of Sa'd ibn Mu'adh (Abu Sa'id al-Khudri)"),
  'bukhari-4099': bukhari(4099, 'digging on a cold morning; the prayer for the Ansar and the Emigrants (Anas)'),
  'bukhari-4100': bukhari(4100, 'carrying the earth; the pledge verses; the barley meal of the hungry diggers (Anas)'),
  'bukhari-4101': bukhari(4101, 'the hard rock in the trench; three days without food (Jabir)'),
  'bukhari-4103': bukhari(4103, "33:10 refers to the day of the Trench ('A'isha)"),
  'bukhari-4105': bukhari(4105, 'victory given by al-saba, the east wind (Ibn Abbas)'),
  'bukhari-4106': bukhari(4106, 'the Prophet carrying earth until the dust covered him (al-Bara)'),
  'bukhari-4110': bukhari(4110, '"From now on we will go to them, and they will not come to us" (Sulayman ibn Surad)'),
  'bukhari-4112': bukhari(4112, "the 'Asr prayer delayed until after sunset; Umar (Jabir)"),
  'bukhari-4121': bukhari(4121, "Banu Qurayza accept the judgement of Sa'd ibn Mu'adh (Abu Sa'id al-Khudri)"),
  'bukhari-4122': bukhari(4122, "Sa'd wounded at the Trench; the march to Banu Qurayza ('A'isha)"),
  'muslim-1788': {
    short: 'Sahih Muslim 1788',
    full: 'Sahih Muslim, no. 1788 — Hudhayfa ibn al-Yaman sent at night, in violent wind and cold, to bring news of the confederates',
    url: 'https://sunnah.com/muslim:1788',
    type: 'hadith',
  },
  'ibn-ishaq': {
    short: 'Ibn Ishaq, Sira',
    full: "Ibn Ishaq (d. c. 767), Sirat Rasul Allah, in the recension of Ibn Hisham; English: A. Guillaume, The Life of Muhammad (Oxford University Press, 1955), the account of the Battle of the Trench and of Banu Qurayza",
    type: 'sira',
  },
  waqidi: {
    short: 'al-Waqidi, Maghazi',
    full: 'Muhammad ibn Umar al-Waqidi (d. 823), Kitab al-Maghazi, the account of the Trench',
    type: 'sira',
  },
  'ibn-sad': {
    short: "Ibn Sa'd, Tabaqat",
    full: "Muhammad ibn Sa'd (d. 845), al-Tabaqat al-Kubra, the expedition of the Trench",
    type: 'sira',
  },
  'tabari-tafsir': {
    short: 'al-Tabari, Tafsir',
    full: "Muhammad ibn Jarir al-Tabari (d. 923), Jami' al-Bayan, commentary on 33:9–27",
    type: 'tafsir',
  },
  zamakhshari: {
    short: 'al-Zamakhshari, Kashshaf',
    full: 'Mahmud ibn Umar al-Zamakhshari (d. 1144), al-Kashshaf, commentary on 33:10',
    type: 'tafsir',
  },
  'ibn-kathir': {
    short: 'Ibn Kathir, Tafsir',
    full: "Isma'il ibn Kathir (d. 1373), Tafsir al-Qur'an al-'Azim, commentary on 33:9–27",
    url: 'https://quran.com/33:9/tafsirs/en-tafisr-ibn-kathir',
    type: 'tafsir',
  },
  samhudi: {
    short: "al-Samhudi, Wafa' al-Wafa",
    full: "Nur al-Din al-Samhudi (d. 1506), Wafa' al-Wafa bi-Akhbar Dar al-Mustafa, on the topography of Madinah and the trench",
    type: 'history',
  },
};

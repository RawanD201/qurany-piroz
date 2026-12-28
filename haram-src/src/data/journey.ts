// "Umrah from start to finish": the guided journey, from the miqat to the end of ihram.
//
// The journey has the same seven stages as the reading guide (rites.ts) and reuses its texts; what is
// new here is the tasks inside each stage, which the visitor carries out in the 3D view one after
// another (app/journey.ts runs them, ui/journey-panel.ts shows them). Same rules as rites.ts: every
// statement is supported by the task's sources, and nothing here is a ruling.
//
// Texts of its own are in JOURNEY_TEXTS and are translated under "journey.<key>" (i18n/catalog.ts).

import type { LocalizedText } from '../i18n/locale';
import { GUIDES, type RiteStep } from './rites';
import type { SourceId } from './sources';

export type PilgrimKind = 'man' | 'woman';

const TEXTS = {
  // The journey, and choosing how to make it.
  title: { en: 'Umrah from start to finish' },
  summary: { en: 'Do every step yourself in 3D: ihram at the miqat, tawaf, the prayer, Zamzam, sa’i and the hair.' },
  intro: {
    en: 'You will go through a whole Umrah step by step. At each step you are told what to do, why, and what to say. You can speed up the walking or skip any part of it.',
  },
  goingAs: { en: 'I am going as' },
  man: { en: 'A man' },
  woman: { en: 'A woman' },
  chooseMiqat: { en: 'My miqat' },
  begin: { en: 'Start the Umrah' },
  resume: { en: 'Continue from: {step}' },
  // On screen during the journey.
  leave: { en: 'Leave the journey' },
  walkThere: { en: 'Walk there' },
  skipWalk: { en: 'Skip the walk' },
  metres: { en: '{n} m' },
  autoWalk: { en: 'Walk for me' },
  stopWalk: { en: 'Stop walking' },
  speed: { en: 'Speed {n}×' },
  firstPerson: { en: 'See through my eyes' },
  thirdPerson: { en: 'See my pilgrim' },
  more: { en: 'More about this step' },
  continue: { en: 'Continue' },
  // The five miqats.
  'miqat.dhulHulayfah': { en: 'Dhul-Hulayfah' },
  'miqat.dhulHulayfah.for': { en: 'For those coming by way of Madinah' },
  'miqat.dhulHulayfah.today': { en: 'Today it is called Abyar Ali.' },
  'miqat.juhfah': { en: 'Al-Juhfah' },
  'miqat.juhfah.for': { en: 'For those coming by way of Sham, Egypt and North Africa' },
  'miqat.juhfah.today': { en: 'Today pilgrims enter ihram at Rabigh, close to it.' },
  'miqat.qarn': { en: 'Qarn al-Manazil' },
  'miqat.qarn.for': { en: 'For those coming by way of Najd' },
  'miqat.qarn.today': { en: 'Today it is called as-Sayl al-Kabir.' },
  'miqat.yalamlam': { en: 'Yalamlam' },
  'miqat.yalamlam.for': { en: 'For those coming by way of Yemen' },
  'miqat.yalamlam.today': { en: 'Today it is at as-Sa’diyah.' },
  'miqat.dhatIrq': { en: 'Dhat Irq' },
  'miqat.dhatIrq.for': { en: 'For those coming by way of Iraq' },
  'miqat.dhatIrq.today': { en: 'It lies north-east of Makkah.' },
  'miqat.distance': { en: 'About {n} km from Makkah in a straight line' },
  makkah: { en: 'Makkah' },
  // The tasks.
  'arrive.title': { en: 'At the miqat' },
  'arrive.text': {
    en: 'A pilgrim enters ihram here before going on to Makkah. The Prophet ﷺ set a miqat for the people of each direction and for everyone who comes that way (Sahih al-Bukhari 1524).',
  },
  'arrive.note': { en: 'If you are flying, enter ihram before the plane passes the miqat.' },
  'arrive.model': {
    en: 'The mosque’s walls, gate and minarets are modelled on photographs of the mosque at each miqat today. Its size and surroundings are the same for all five and are not exact, and for Dhat Irq no photograph was found.',
  },
  'wash.title': { en: 'Bathe' },
  'wash.man': { en: 'You may put perfume on your body now, before the intention (Sahih al-Bukhari 1539), but not on the ihram cloths.' },
  'clothes.title': { en: 'Put on the clothes of ihram' },
  'clothes.action': { en: 'I am ready' },
  'check.title': { en: 'What is allowed in ihram?' },
  'check.text': { en: 'Choose an answer for each one.' },
  'check.allowed': { en: 'Allowed' },
  'check.forbidden': { en: 'Not allowed' },
  'check.right': { en: 'Correct' },
  'check.wrong': { en: 'Not quite' },
  'check.perfume': { en: 'Putting on perfume' },
  'check.perfume.why': { en: 'Perfume is not used in ihram (Sahih al-Bukhari 1542). What was put on the body before the intention does no harm (Sahih al-Bukhari 1539).' },
  'check.washing': { en: 'Washing your head and body' },
  'check.washing.why': { en: 'The Prophet ﷺ washed his head while in ihram (Sahih al-Bukhari 1840). Use soap without perfume.' },
  'check.hair': { en: 'Cutting your hair' },
  'check.hair.why': { en: 'The hair is left until the end of Umrah (Quran 2:196).' },
  'check.shade': { en: 'Sitting under a tent or an umbrella' },
  'check.shade.why': { en: 'The Prophet ﷺ was shaded from the sun with a cloth while in ihram (Sahih Muslim 1298).' },
  'check.hunting': { en: 'Hunting an animal' },
  'check.hunting.why': { en: 'Hunting is forbidden to anyone in ihram (Quran 5:95).' },
  'check.marriage': { en: 'Making a marriage contract' },
  'check.marriage.why': { en: 'A person in ihram does not marry, give in marriage or propose (Sahih Muslim 1409).' },
  'check.shirt': { en: 'Wearing a shirt, trousers or a turban' },
  'check.shirt.why': { en: 'Men in ihram do not wear them (Sahih al-Bukhari 1542).' },
  'check.niqab': { en: 'Wearing a niqab or gloves' },
  'check.niqab.why': { en: 'Women in ihram do not wear them (Sahih al-Bukhari 1838).' },
  'check.quarrel': { en: 'Arguing and quarrelling' },
  'check.quarrel.why': { en: 'The Quran forbids it to those on the pilgrimage (Quran 2:197).' },
  'intention.title': { en: 'Make the intention' },
  'intention.text': {
    en: 'Face the qibla and intend Umrah in your heart. Name it in your talbiyah, as the Prophet ﷺ named his own rites (Sahih Muslim 1232).',
  },
  'intention.action': { en: 'I intend Umrah' },
  'intention.meaning': { en: 'Here I am, for Umrah.' },
  'talbiyah.title': { en: 'Say the talbiyah' },
  'talbiyah.text': { en: 'You are in ihram now. Keep saying the talbiyah on the way to Makkah.' },
  'say': { en: 'Say it' },
  'travel.title': { en: 'On the way to Makkah' },
  'travel.text': { en: 'Repeat the talbiyah on the road.' },
  'gate.title': { en: 'Enter the mosque' },
  'gate.text': {
    en: 'Go in with your right foot first: the Prophet ﷺ liked to begin with the right (Sahih al-Bukhari 426). Say what he taught for entering a mosque (Sahih Muslim 713).',
  },
  'gate.meaning': { en: 'O Allah, open the doors of Your mercy for me.' },
  'sight.title': { en: 'You see the Kaaba' },
  'sight.text': {
    en: 'This is the first House set up for people (Quran 3:96). Stop for a moment and thank Allah for bringing you here.',
  },
  'ready.title': { en: 'Get ready for tawaf' },
  'ready.text': { en: 'Have wudu. When the Prophet ﷺ arrived in Makkah he first made wudu, then tawaf (Sahih al-Bukhari 1614).' },
  'ready.man': {
    en: 'Pass the upper sheet under your right arm and over your left shoulder, so that the right shoulder is bare (Sunan Abi Dawud 1884). This is only for this tawaf.',
  },
  'ready.woman': { en: 'Your clothes stay as they are, and you walk at your normal pace in all seven circuits.' },
  'ready.action': { en: 'Bare the right shoulder' },
  'line.title': { en: 'Stand in line with the Black Stone' },
  'line.text': {
    en: 'Go to the green line on the floor. The tawaf starts and ends there. Most scholars say the talbiyah stops here (Jami’ at-Tirmidhi 919).',
  },
  'greet.title': { en: 'Greet the Black Stone' },
  'greet.action': { en: 'Point and say “Allahu akbar”' },
  'greet.meaning': { en: 'Allah is the Greatest.' },
  'circuits.title': { en: 'Seven circuits round the Kaaba' },
  'circuits.text': {
    en: 'Keep the Kaaba on your left and go round the outside of Hijr Ismail. Each time you pass the Black Stone, point to it and say “Allahu akbar” (Sahih al-Bukhari 1613).',
  },
  'circuits.dua': { en: 'Between the Yemeni Corner and the Black Stone the Prophet ﷺ said (Sunan Abi Dawud 1892):' },
  'circuits.meaning': {
    en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
  },
  'circuits.count': { en: 'Circuit {n} of {total}' },
  'circuits.next': { en: 'Skip to the next circuit' },
  'circuits.done': { en: 'Seven circuits complete' },
  'circuits.wrongWay': { en: 'You are going the wrong way. Turn round, so that the Kaaba is on your left.' },
  'circuits.hijr': { en: 'Hijr Ismail is part of the House. Go round the outside of it, or this circuit does not count.' },
  'circuits.brisk': { en: 'Walk briskly in this circuit.' },
  'circuits.normal': { en: 'Walk at your normal pace in this circuit.' },
  'maqam.title': { en: 'Go behind Maqam Ibrahim' },
  'maqam.text': {
    en: 'Stand so that the Maqam is between you and the Kaaba, or anywhere there is room. The Prophet ﷺ recited as he went to it (Sahih Muslim 1218):',
  },
  'maqam.man': { en: 'Cover both shoulders again first.' },
  'maqam.meaning': { en: 'Take the standing place of Ibrahim as a place of prayer.' },
  'pray.title': { en: 'Pray two rak’ahs' },
  'pray.text': { en: 'The Prophet ﷺ read Surah al-Kafirun and Surah al-Ikhlas in them (Sahih Muslim 1218).' },
  'pray.action': { en: 'Pray' },
  'pray.rakah': { en: 'Rak’ah {n} of {total}' },
  'pray.standing': { en: 'Standing' },
  'pray.bowing': { en: 'Bowing' },
  'pray.prostrating': { en: 'Prostration' },
  'pray.sitting': { en: 'Sitting' },
  'pray.salam': { en: 'Salam' },
  'drink.text': { en: 'The Prophet ﷺ said of it: “It is blessed, and it is food that satisfies” (Sahih Muslim 2473).' },
  'drink.action': { en: 'Drink' },
  'safa.title': { en: 'Go to Safa' },
  'safa.text': {
    en: 'Greet the Black Stone once more if it is easy, then go to Safa, as the Prophet ﷺ did. Close to Safa he recited (Sahih Muslim 1218):',
  },
  'safa.meaning': { en: 'Safa and Marwah are among the symbols of Allah (Quran 2:158). I begin with what Allah began with.' },
  'dhikr.title': { en: 'On Safa' },
  'dhikr.text': {
    en: 'Face the Kaaba and raise your hands in supplication (Sahih Muslim 1780). Say this three times, and ask Allah for what you wish in between (Sahih Muslim 1218).',
  },
  'dhikr.action': { en: 'Say it: {n} of {total}' },
  'dhikr.meaning': {
    en: 'There is no god but Allah alone, with no partner. His is the kingdom, His is the praise, and He has power over all things. There is no god but Allah alone. He kept His promise, helped His servant and defeated the confederates alone.',
  },
  'laps.title': { en: 'Seven laps between Safa and Marwah' },
  'laps.text': { en: 'On each hill, face the Kaaba and say what you said on Safa.' },
  'laps.count': { en: 'Lap {n} of {total}' },
  'laps.next': { en: 'Skip to the end of this lap' },
  'laps.green': { en: 'Between the green lights men hasten, if they are able.' },
  'laps.wrongWay': { en: 'You are going the wrong way. This lap goes towards {place}.' },
  'hair.man': {
    en: 'Either one is right. The Prophet ﷺ asked Allah again and again to forgive those who shave, and then also those who shorten (Sahih al-Bukhari 1728).',
  },
  'hair.shave': { en: 'Shave' },
  'hair.shorten': { en: 'Shorten' },
  'hair.note': { en: 'The barber’s chair stands beside Marwah in this model only. The real barbers are outside the mosque.' },
  'done.title': { en: 'Your Umrah is complete' },
  'done.text': {
    en: 'The Prophet ﷺ said that one Umrah after another wipes away the sins between them (Sahih al-Bukhari 1773). May Allah accept yours when you make it.',
  },
  'done.stats': { en: '{minutes} minutes, {km} km on foot' },
  'done.free': { en: 'Walk around freely' },
  'done.again': { en: 'Start again' },
} satisfies Record<string, LocalizedText>;

export type JourneyTextKey = keyof typeof TEXTS;

/** Every text of the journey's own, for the translation catalog. */
export const JOURNEY_TEXTS: Readonly<Record<JourneyTextKey, LocalizedText>> = TEXTS;

const T = JOURNEY_TEXTS;

// ---- the miqats ---------------------------------------------------------------------------------

export type MiqatId = 'dhulHulayfah' | 'juhfah' | 'qarn' | 'yalamlam' | 'dhatIrq';

export interface Miqat {
  id: MiqatId;
  arabic: string;
  name: LocalizedText;
  /** Whose miqat it is, and where it is today. */
  people: LocalizedText;
  today: LocalizedText;
  lat: number;
  lon: number;
}

/** The Kaaba. */
export const MAKKAH = { lat: 21.4225, lon: 39.8262 } as const;

/**
 * The five miqats (Sahih al-Bukhari 1524 and 1531), at the positions of the mosques there today,
 * to about a kilometre.
 */
export const MIQATS: readonly Miqat[] = [
  { id: 'dhulHulayfah', arabic: 'ذو الحليفة', name: T['miqat.dhulHulayfah'], people: T['miqat.dhulHulayfah.for'], today: T['miqat.dhulHulayfah.today'], lat: 24.4139, lon: 39.5422 },
  { id: 'juhfah', arabic: 'الجحفة', name: T['miqat.juhfah'], people: T['miqat.juhfah.for'], today: T['miqat.juhfah.today'], lat: 22.7049, lon: 39.1455 },
  { id: 'dhatIrq', arabic: 'ذات عرق', name: T['miqat.dhatIrq'], people: T['miqat.dhatIrq.for'], today: T['miqat.dhatIrq.today'], lat: 21.9303, lon: 40.4255 },
  { id: 'qarn', arabic: 'قرن المنازل', name: T['miqat.qarn'], people: T['miqat.qarn.for'], today: T['miqat.qarn.today'], lat: 21.6331, lon: 40.4258 },
  { id: 'yalamlam', arabic: 'يلملم', name: T['miqat.yalamlam'], people: T['miqat.yalamlam.for'], today: T['miqat.yalamlam.today'], lat: 20.5178, lon: 39.8703 },
];

export function getMiqat(id: MiqatId): Miqat {
  return MIQATS.find((m) => m.id === id) ?? MIQATS[0];
}

const RAD = Math.PI / 180;

/** Straight-line distance from a miqat to the Kaaba, km. */
export function miqatDistance(miqat: Miqat): number {
  const dLat = (MAKKAH.lat - miqat.lat) * RAD;
  const dLon = (MAKKAH.lon - miqat.lon) * RAD;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(miqat.lat * RAD) * Math.cos(MAKKAH.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/** The qibla at a miqat: the direction of the Kaaba, degrees clockwise from north. */
export function qiblaBearing(miqat: Miqat): number {
  const dLon = (MAKKAH.lon - miqat.lon) * RAD;
  const y = Math.sin(dLon) * Math.cos(MAKKAH.lat * RAD);
  const x = Math.cos(miqat.lat * RAD) * Math.sin(MAKKAH.lat * RAD) - Math.sin(miqat.lat * RAD) * Math.cos(MAKKAH.lat * RAD) * Math.cos(dLon);
  return ((Math.atan2(y, x) / RAD) % 360 + 360) % 360;
}

// ---- what is said ---------------------------------------------------------------------------------

export interface Recitation {
  /** Broken into the phrases it is said in, lit one after another as it is said. */
  phrases: readonly string[];
  transliteration: string;
  meaning: LocalizedText;
  source: SourceId;
}

const step = (id: string): RiteStep => {
  const found = GUIDES.umrah.steps.find((s) => s.id === id);
  if (!found) throw new Error(`No Umrah step "${id}"`);
  return found;
};

const TALBIYAH = step('ihram').recitation;
if (!TALBIYAH) throw new Error('The talbiyah is missing from the Umrah guide');

export const RECITATIONS = {
  intention: {
    phrases: ['لَبَّيْكَ عُمْرَةً'],
    transliteration: 'Labbayka ʿumratan',
    meaning: T['intention.meaning'],
    source: 'muslim-1232',
  },
  talbiyah: {
    // The guide's own text, in its four phrases.
    phrases: [
      'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ،',
      'لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ،',
      'إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ،',
      'لَا شَرِيكَ لَكَ',
    ],
    transliteration: TALBIYAH.transliteration,
    meaning: TALBIYAH.meaning,
    source: TALBIYAH.source,
  },
  enter: {
    phrases: ['اللَّهُمَّ افْتَحْ لِي', 'أَبْوَابَ رَحْمَتِكَ'],
    transliteration: 'Allāhumma iftaḥ lī abwāba raḥmatik',
    meaning: T['gate.meaning'],
    source: 'muslim-713',
  },
  takbir: {
    phrases: ['اللَّهُ أَكْبَرُ'],
    transliteration: 'Allāhu akbar',
    meaning: T['greet.meaning'],
    source: 'bukhari-1613',
  },
  rabbana: {
    phrases: ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً', 'وَفِي الْآخِرَةِ حَسَنَةً', 'وَقِنَا عَذَابَ النَّارِ'],
    transliteration: 'Rabbanā ātinā fī d-dunyā ḥasanatan wa fī l-ākhirati ḥasanatan wa qinā ʿadhāba n-nār',
    meaning: T['circuits.meaning'],
    source: 'abudawud-1892',
  },
  maqam: {
    phrases: ['وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى'],
    transliteration: 'Wa ttakhidhū min maqāmi Ibrāhīma muṣallā',
    meaning: T['maqam.meaning'],
    source: 'quran-2-125',
  },
  safa: {
    phrases: ['إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ', 'أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ'],
    transliteration: 'Inna ṣ-Ṣafā wa l-Marwata min shaʿāʾiri llāh. Abdaʾu bimā badaʾa llāhu bih',
    meaning: T['safa.meaning'],
    source: 'muslim-1218',
  },
  dhikr: {
    phrases: [
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ،',
      'لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ،',
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ،',
      'أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ،',
      'وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
    ],
    transliteration:
      'Lā ilāha illā llāhu waḥdahu lā sharīka lah, lahu l-mulku wa lahu l-ḥamdu wa huwa ʿalā kulli shayʾin qadīr. Lā ilāha illā llāhu waḥdah, anjaza waʿdah, wa naṣara ʿabdah, wa hazama l-aḥzāba waḥdah',
    meaning: T['dhikr.meaning'],
    source: 'muslim-1218',
  },
} as const satisfies Record<string, Recitation>;

export type RecitationId = keyof typeof RECITATIONS;

// ---- what is allowed in ihram ------------------------------------------------------------------------

export interface IhramQuestion {
  id: string;
  question: LocalizedText;
  why: LocalizedText;
  allowed: boolean;
  only?: PilgrimKind;
  sources: SourceId[];
}

export const IHRAM_QUESTIONS: readonly IhramQuestion[] = [
  { id: 'perfume', question: T['check.perfume'], why: T['check.perfume.why'], allowed: false, sources: ['bukhari-1542', 'bukhari-1539'] },
  { id: 'washing', question: T['check.washing'], why: T['check.washing.why'], allowed: true, sources: ['bukhari-1840'] },
  { id: 'shirt', question: T['check.shirt'], why: T['check.shirt.why'], allowed: false, only: 'man', sources: ['bukhari-1542'] },
  { id: 'niqab', question: T['check.niqab'], why: T['check.niqab.why'], allowed: false, only: 'woman', sources: ['bukhari-1838'] },
  { id: 'shade', question: T['check.shade'], why: T['check.shade.why'], allowed: true, sources: ['muslim-1298'] },
  { id: 'hair', question: T['check.hair'], why: T['check.hair.why'], allowed: false, sources: ['quran-2-196'] },
  { id: 'hunting', question: T['check.hunting'], why: T['check.hunting.why'], allowed: false, sources: ['quran-5-95'] },
  { id: 'marriage', question: T['check.marriage'], why: T['check.marriage.why'], allowed: false, sources: ['muslim-1409'] },
  { id: 'quarrel', question: T['check.quarrel'], why: T['check.quarrel.why'], allowed: false, sources: ['quran-2-197'] },
];

export function ihramQuestions(who: PilgrimKind): IhramQuestion[] {
  return IHRAM_QUESTIONS.filter((q) => !q.only || q.only === who);
}

// ---- the tasks ------------------------------------------------------------------------------------

export type StageId = 'ihram' | 'enter' | 'tawaf' | 'maqam' | 'zamzam' | 'sai' | 'hair';
export const STAGES: readonly StageId[] = ['ihram', 'enter', 'tawaf', 'maqam', 'zamzam', 'sai', 'hair'];

export type TaskId =
  | 'arrive'
  | 'wash'
  | 'clothes'
  | 'check'
  | 'intention'
  | 'talbiyah'
  | 'travel'
  | 'gate'
  | 'sight'
  | 'ready'
  | 'line'
  | 'greet'
  | 'circuits'
  | 'maqam'
  | 'pray'
  | 'drink'
  | 'safa'
  | 'dhikr'
  | 'laps'
  | 'hair'
  | 'done';

export interface JourneyTask {
  id: TaskId;
  stage: StageId;
  title: LocalizedText;
  /** For everyone, then what only a man or only a woman is told. */
  text: readonly LocalizedText[];
  man?: readonly LocalizedText[];
  woman?: readonly LocalizedText[];
  /** What the main button says (it says "Continue" without one). */
  action?: LocalizedText;
  womanAction?: LocalizedText;
  recitation?: RecitationId;
  /** A plain remark about the 3D model. */
  note?: LocalizedText;
  sources: SourceId[];
}

const [bathe, menWear, womenWear] = step('ihram').points;
const [, greetStone] = step('tawaf').points;
const drank = step('zamzam').points[0];
const [, menBrisk] = step('sai').points;
const [, womenShorten, hairDone] = step('hair').points;

export const JOURNEY: readonly JourneyTask[] = [
  { id: 'arrive', stage: 'ihram', title: T['arrive.title'], text: [T['arrive.text'], T['arrive.note']], note: T['arrive.model'], sources: ['bukhari-1524', 'bukhari-1531', 'haj-miqat'] },
  { id: 'wash', stage: 'ihram', title: T['wash.title'], text: [bathe], man: [T['wash.man']], action: T['wash.title'], sources: ['muslim-1218', 'bukhari-1539', 'bukhari-1542'] },
  { id: 'clothes', stage: 'ihram', title: T['clothes.title'], text: [], man: [menWear], woman: [womenWear], action: T['clothes.action'], sources: ['bukhari-1542', 'bukhari-1838'] },
  { id: 'check', stage: 'ihram', title: T['check.title'], text: [T['check.text']], sources: ['bukhari-1539', 'bukhari-1542', 'bukhari-1838', 'bukhari-1840', 'muslim-1298', 'muslim-1409', 'quran-2-196', 'quran-2-197', 'quran-5-95'] },
  { id: 'intention', stage: 'ihram', title: T['intention.title'], text: [T['intention.text']], recitation: 'intention', action: T['intention.action'], sources: ['muslim-1232', 'haj-miqat'] },
  { id: 'talbiyah', stage: 'ihram', title: T['talbiyah.title'], text: [T['talbiyah.text']], recitation: 'talbiyah', action: T.say, sources: ['bukhari-1549'] },
  { id: 'travel', stage: 'enter', title: T['travel.title'], text: [T['travel.text']], recitation: 'talbiyah', sources: ['bukhari-1549'] },
  { id: 'gate', stage: 'enter', title: T['gate.title'], text: [T['gate.text']], recitation: 'enter', action: T.say, sources: ['muslim-713', 'bukhari-426'] },
  { id: 'sight', stage: 'enter', title: T['sight.title'], text: [T['sight.text']], sources: ['quran-3-96'] },
  { id: 'ready', stage: 'tawaf', title: T['ready.title'], text: [T['ready.text']], man: [T['ready.man']], woman: [T['ready.woman']], action: T['ready.action'], womanAction: T.continue, sources: ['bukhari-1614', 'abudawud-1884'] },
  { id: 'line', stage: 'tawaf', title: T['line.title'], text: [T['line.text']], sources: ['muslim-1218', 'tirmidhi-919'] },
  { id: 'greet', stage: 'tawaf', title: T['greet.title'], text: [greetStone], recitation: 'takbir', action: T['greet.action'], sources: ['bukhari-1612', 'bukhari-1613', 'bukhari-1597'] },
  { id: 'circuits', stage: 'tawaf', title: T['circuits.title'], text: [T['circuits.text']], recitation: 'rabbana', sources: ['muslim-1218', 'bukhari-1613', 'bukhari-1584', 'abudawud-1892', 'tirmidhi-960'] },
  { id: 'maqam', stage: 'maqam', title: T['maqam.title'], text: [T['maqam.text']], man: [T['maqam.man']], recitation: 'maqam', sources: ['quran-2-125', 'muslim-1218'] },
  { id: 'pray', stage: 'maqam', title: T['pray.title'], text: [T['pray.text']], action: T['pray.action'], sources: ['muslim-1218', 'tirmidhi-869'] },
  { id: 'drink', stage: 'zamzam', title: step('zamzam').title, text: [drank, T['drink.text']], action: T['drink.action'], sources: ['muslim-1218', 'muslim-2473'] },
  { id: 'safa', stage: 'sai', title: T['safa.title'], text: [T['safa.text']], recitation: 'safa', sources: ['muslim-1218', 'quran-2-158'] },
  { id: 'dhikr', stage: 'sai', title: T['dhikr.title'], text: [T['dhikr.text']], recitation: 'dhikr', action: T['dhikr.action'], sources: ['muslim-1218', 'muslim-1780'] },
  { id: 'laps', stage: 'sai', title: T['laps.title'], text: [T['laps.text']], man: [menBrisk], recitation: 'dhikr', sources: ['muslim-1218', 'haj-saai', 'bukhari-3364'] },
  { id: 'hair', stage: 'hair', title: step('hair').title, text: [], man: [T['hair.man']], woman: [womenShorten], note: T['hair.note'], sources: ['quran-48-27', 'bukhari-1728', 'abudawud-1984'] },
  { id: 'done', stage: 'hair', title: T['done.title'], text: [hairDone, T['done.text']], sources: ['bukhari-1773'] },
];

export function taskIndex(id: TaskId): number {
  return JOURNEY.findIndex((t) => t.id === id);
}

/** The texts a pilgrim is told at a task. */
export function taskTexts(task: JourneyTask, who: PilgrimKind): LocalizedText[] {
  return [...task.text, ...((who === 'man' ? task.man : task.woman) ?? [])];
}

/** The reading guide's step for a stage: its title names the stage, and its text is "more about it". */
export function stageGuide(stage: StageId): RiteStep {
  return step(stage);
}

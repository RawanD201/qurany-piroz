/**
 * English narrative content.
 *
 * IMPORTANT
 *  - Text for 'quran' cues/sections must be a verbatim excerpt of the Pickthall
 *    translation of the referenced verse (tests/content.test.ts enforces this),
 *    including its straight apostrophes, brackets and hyphens.
 *  - 'summary' text only restates what the cited verses say.
 *  - 'history' text reports what a named hadith collection or early biography
 *    says, and names it; 'interpretation' text names the commentators.
 *  - 'reconstruction' text describes an artistic choice made for the simulation.
 *  - 'symbolic' text explains a symbol used for what is not depicted.
 *  - Never attribute words to the Prophet or anyone else unless quoting the
 *    translation of the Quran or a named report.
 */
import type { ChapterId, ObjectId, SourceId, SourceKind, StageId } from '../../core/types';

export interface ChapterText {
  title: string;
  subtitle: string;
  /** Short label for the timeline. */
  short: string;
  cues: Record<string, string>;
}

export interface ObjectText {
  name: string;
  sections: Record<string, string>;
}

export interface SourceText {
  /** Full citation. */
  title: string;
  /** Short form used beside labels, e.g. "Sahih Muslim 1763". */
  short: string;
  /** What this simulation cites it for. */
  note: string;
}

export interface ContentStrings {
  sourceKinds: Record<SourceKind, { label: string; description: string }>;
  stages: Record<StageId, string>;
  /** One-word stage labels for the timeline strip. */
  stagesShort: Record<StageId, string>;
  chapters: Record<ChapterId, ChapterText>;
  objects: Record<ObjectId, ObjectText>;
  reflection: Record<string, string>;
  sources: Record<SourceId, SourceText>;
}

const PROPHET_LIGHT =
  'The soft light marks the Prophet Muhammad’s presence as an artistic convention. He is not depicted — no figure, face or voice — and the light is not a claim that he gave off light.';

const UNSEEN =
  'The pale light from above and the slowly falling motes are a symbol of help from the unseen. The angels are not depicted: the Quran does not describe how they appeared, and nothing shown here should be taken as an image of them.';

const HUBAB =
  'Ibn Ishaq reports that the believers camped at the well nearest the enemy on the advice of al-Ḥubāb ibn al-Mundhir, and built a basin there for water. Hadith scholars regard the chain of transmission of this report as weak.';

export const content: ContentStrings = {
  sourceKinds: {
    quran: {
      label: 'Quran',
      description: 'A verbatim excerpt from the Pickthall translation of the cited verse.',
    },
    summary: {
      label: 'Quranic summary',
      description: 'A plain summary of what the cited verses state.',
    },
    history: {
      label: 'Historical report',
      description: 'What a named hadith collection or early biography reports. Not stated in the Quran; reports can differ.',
    },
    interpretation: {
      label: 'Interpretation',
      description: 'A view of named Quran commentators. Not stated in the Quran itself.',
    },
    reconstruction: {
      label: 'Reconstruction',
      description: 'An artistic choice made for this simulation, not a historical record.',
    },
    symbolic: {
      label: 'Symbolic',
      description: 'A symbol for something that is not depicted: the Prophet, or the unseen. Not a depiction and not a claim about how it looked.',
    },
  },

  stages: {
    circumstances: 'Circumstances',
    movement: 'Setting out',
    approach: 'The forces approach',
    battle: 'The battle and divine support',
    outcome: 'Outcome and reflection',
  },

  stagesShort: {
    circumstances: 'Context',
    movement: 'Setting out',
    approach: 'Approach',
    battle: 'Battle',
    outcome: 'Outcome',
  },

  chapters: {
    circumstances: {
      title: 'Before Badr',
      subtitle: 'Driven from their homes',
      short: 'Before Badr',
      cues: {
        c1: 'This valley, its hills, wells and camps are an artistic reconstruction inspired by descriptions of Badr. It is not a map of the real site, and its distances are shortened.',
        c2: 'Early biographies such as Ibn Ishaq’s relate that in 622 CE the Prophet Muhammad and many believers emigrated from Mecca to Medina after years of persecution, leaving homes and property behind.',
        c3: 'And when those who disbelieve plot against thee (O Muhammad) to wound thee fatally, or to kill thee or to drive thee forth; they plot, but Allah (also) plotteth; and Allah is the best of plotters.',
        c4: 'Those who have been driven from their homes unjustly only because they said: Our Lord is Allah',
        c5: 'Sanction is given unto those who fight because they have been wronged; and Allah is indeed Able to give them victory;',
        c6: 'Commentators such as al-Ṭabarī and Ibn Kathīr report that 22:39 was the first verse permitting the believers to fight, revealed after the emigration to Medina.',
        c7: 'In Ramadan of the second year after the emigration (March 624 CE), a large Meccan trade caravan led by Abu Sufyan was returning from Syria along the route past Badr. The Prophet set out from Medina to meet it (Sahih al-Bukhari 3951; Ibn Ishaq).',
      },
    },
    departure: {
      title: 'Setting Out',
      subtitle: 'Even as thy Lord caused thee to go forth',
      short: 'Setting out',
      cues: {
        d1: 'Even as thy Lord caused thee (Muhammad) to go forth from thy home with the Truth, and lo! a party of the believers were averse (to it).',
        d2: 'Disputing with thee of the Truth after it had been made manifest, as if they were being driven to death visible.',
        d3: 'The Prophet Muhammad is not depicted. A soft light among the travellers marks his presence — an artistic convention only, not a claim that he gave off light.',
        d4: 'Sahih al-Bukhari (3957) reports that those who went out to Badr were a little over three hundred and ten; Sahih Muslim (1763) gives three hundred and nineteen. Ibn Ishaq relates that they had about seventy camels, ridden in turns, and very few horses.',
        d5: 'And when Allah promised you one of the two bands (of the enemy) that it should be yours, and ye longed that other than the armed one might be yours.',
        d6: 'Commentators such as al-Ṭabarī and Ibn Kathīr identify the two bands of 8:7 as the caravan, lightly guarded, and the armed force that Quraysh sent out to protect it.',
        d7: 'Ibn Ishaq relates that Abu Sufyan, learning of the expedition, sent a messenger to Mecca for help and led the caravan away along the coast, while Quraysh marched out in force.',
        d8: 'Sahih al-Bukhari (3952) relates that al-Miqdād ibn al-Aswad told the Prophet they would not say, as the people of Moses had said, “Go you and your Lord and fight”, but would stand with him on every side.',
        d9: 'The column, its dress, its camels and its route through this pass are an artistic reconstruction. Fewer figures are shown than the reports give; the proportion between the two forces is kept.',
      },
    },
    approach: {
      title: 'Two Hosts Draw Near',
      subtitle: 'The near bank and the yonder bank',
      short: 'Approach',
      cues: {
        a1: 'When ye were on the near bank (of the valley) and they were on the yonder bank, and the caravan was below you (on the coast plain).',
        a2: 'Ibn Ishaq names the two sides: the believers halted on the near side of the valley, al-ʿUdwa al-Dunyā, toward Medina; Quraysh on the far side, al-ʿUdwa al-Quṣwā, behind the sand hill of al-ʿAqanqal.',
        a3: 'Sahih Muslim (1763) gives the Meccan army as a thousand. Ibn Ishaq says it brought many horses and camels — and that the caravan had meanwhile escaped along the coast.',
        a4: 'Be not as those who came forth from their dwellings boastfully and to be seen of men, and debar (men) from the way of Allah, while Allah is surrounding all they do.',
        a5: 'And had ye trysted to meet one another ye surely would have failed to keep the tryst, but (it happened, as it did, without the forethought of either of you) that Allah might conclude a thing that must be done;',
        a6: 'Sahih al-Bukhari (3951) records that the Prophet had gone out for the caravan of Quraysh, until God brought the believers and their enemy together without any appointment.',
        a7: HUBAB,
        a8: 'The camps, the wells, the dune and the routes are placed freely in this reconstruction; their real positions and distances differ.',
      },
    },
    night: {
      title: 'Rain and Rest',
      subtitle: 'Water from the sky',
      short: 'The night',
      cues: {
        n1: 'When He made the slumber fall upon you as a reassurance from him and sent down water from the sky upon you,',
        n2: 'that thereby He might purify you, and remove from you the fear of Satan, and make strong your hearts and firm (your) feet thereby.',
        n3: 'Reports related by al-Ṭabarī, and Ibn Ishaq’s account, say that the rain made the soft sand firm under the believers while it hindered Quraysh on their side. The Quran itself says that it made the believers’ feet firm.',
        n4: 'When Allah showed them unto thee (O Muhammad) in thy dream as few in number, and if He had shown them to thee as many, ye (Muslims) would have faltered and would have quarrelled over the affair.',
        n5: 'But Allah saved (you). Lo! He knoweth what is in the breasts (of men).',
        n6: 'The night, the rain, the sleeping camp and the fires of the far camp are an artistic depiction; the Quran does not describe the scene.',
      },
    },
    supplication: {
      title: 'Ranks and Supplication',
      subtitle: 'When ye sought help of your Lord',
      short: 'Supplication',
      cues: {
        s1: 'On the morning of the battle — Friday, the seventeenth of Ramadan in the second year after the emigration, according to Ibn Ishaq — the two forces drew up facing one another.',
        s2: 'Sahih al-Bukhari (2915) records that the Prophet prayed in a tent on the day of Badr: “O Allah! I ask You the fulfillment of Your covenant and promise.”',
        s3: 'Sahih Muslim (1763) adds that he faced the qibla and raised his hands in supplication until his cloak slipped from his shoulders, and that Abu Bakr put it back and assured him God would fulfil His promise.',
        s4: PROPHET_LIGHT,
        s5: 'When ye sought help of your Lord and He answered you (saying): I will help you with a thousand of the angels, rank on rank.',
        s6: 'Sahih Muslim (1763) connects this verse with the Prophet’s supplication at Badr.',
        s7: UNSEEN,
        s8: 'When thou didst say unto the believers: Is it not sufficient for you that your Lord should support you with three thousand angels sent down (to your help)?',
        s9: 'Allah appointed it only as good tidings, and that your hearts thereby might be at rest. Victory cometh only by the help of Allah.',
      },
    },
    encounter: {
      title: 'The Encounter',
      subtitle: 'I am with you',
      short: 'Encounter',
      cues: {
        e1: 'The encounter is shown only from a distance, as moving ranks and rising dust. No blows, no injuries and no fallen are shown, and nothing here is playable.',
        e2: 'When thy Lord inspired the angels, (saying): I am with you. So make those who believe stand firm. I will throw fear into the hearts of those who disbelieve.',
        e3: 'O ye who believe! When ye meet an army, hold firm and think of Allah much, that ye may be successful.',
        e4: 'Nay, but if ye persevere, and keep from evil, and (the enemy) attack you suddenly, your Lord will help you with five thousand angels sweeping on.',
        e5: 'Commentators, among them al-Ṭabarī, discuss whether the promises of three and five thousand angels (3:124–125) refer to Badr or to the later battle of Uhud. Just before them, 3:123 names Badr; 8:9 speaks of a thousand.',
        e6: 'Ye (Muslims) slew them not, but Allah slew them. And thou (Muhammad) threwest not when thou didst throw, but Allah threw,',
        e7: 'Al-Ṭabarī and Ibn Kathīr relate reports that the Prophet threw a handful of dust or pebbles toward the Meccan ranks at Badr, and connect these words with it.',
        e8: 'Allah ordained this only as a message of good cheer for you, and that thereby your hearts might be at rest - Victory cometh only from Allah, the Mighty, the Wise -',
        e9: 'Sahih al-Bukhari (2915) relates that the Prophet came out of the tent reciting the verse rendered by Pickthall as “The hosts will all be routed and will turn and flee” (54:45).',
      },
    },
    outcome: {
      title: 'The Outcome',
      subtitle: 'They retire, frustrated',
      short: 'Outcome',
      cues: {
        o1: 'That He may cut off a part of those who disbelieve, or overwhelm them so that they retire, frustrated.',
        o2: 'Allah had already given you the victory at Badr, when ye were contemptible. So observe your duty to Allah in order that ye may be thankful.',
        o3: 'Sahih Muslim (1763) and Sahih al-Bukhari (3986) report that seventy of the Meccan force were killed and seventy taken captive. Ibn Ishaq lists fourteen believers who were killed.',
        o4: '(O Qureysh!) If ye sought a judgment, now hath the judgment come unto you. And if ye cease (from persecuting the believers) it will be better for you,',
        o5: 'the Day of Discrimination, the day when the two armies met.',
        o6: 'Commentators such as al-Ṭabarī and Ibn Kathīr explain the Day of Discrimination (yawm al-furqān) as the day of Badr, on which God distinguished truth from falsehood.',
        o7: 'Sahih Muslim (1763) records that the Prophet consulted his companions about the captives and accepted ransom for them.',
        o8: 'No bodies, wounds or captives are shown. The quiet field and the gathering at the wells are an artistic depiction.',
      },
    },
    reflection: {
      title: 'Faith, Steadfastness, Gratitude',
      subtitle: 'That haply ye might be thankful',
      short: 'Reflection',
      cues: {
        r1: 'And remember, when ye were few and reckoned feeble in the land, and were in fear lest men should extirpate you, how He gave you refuge, and strengthened you with His help, and made provision of good things for you, that haply ye might be thankful.',
        r2: 'but be steadfast! Lo! Allah is with the steadfast.',
        r3: 'There was a token for you in two hosts which met: one army fighting in the way of Allah, and another disbelieving,',
        r4: 'Commentators such as al-Ṭabarī and Ibn Kathīr report that many understood the two hosts of 3:13 as the two armies at Badr.',
        r5: 'Thus Allah strengtheneth with His succour whom He will. Lo! herein verily is a lesson for those who have eyes.',
        r6: 'The verses on Badr give the victory to God alone (8:10, 8:17, 3:126), call for steadfastness and the remembrance of God (8:45–46), and ask for gratitude (3:123, 8:26).',
        r7: 'Lo! Allah is Mighty, Wise.',
      },
    },
  },

  objects: {
    valley: {
      name: 'The valley of Badr',
      sections: {
        a: 'When ye were on the near bank (of the valley) and they were on the yonder bank, and the caravan was below you (on the coast plain).',
        b: 'Ibn Ishaq describes Badr as a watering place with wells on the caravan route, and names the two sides of the valley al-ʿUdwa al-Dunyā (the near side) and al-ʿUdwa al-Quṣwā (the far side).',
        c: 'Badr lies about 130 km south-west of Medina, not far from the Red Sea coast; a town of the same name stands there today. Medina is to the north-east and Mecca to the south-south-east, as in this valley.',
        d: 'The valley’s shape, hills, dune and wells are invented and its distances compressed. It is not a map of the battlefield, and the positions shown are not claims about where things happened.',
      },
    },
    caravan: {
      name: 'The caravan',
      sections: {
        a: 'And when Allah promised you one of the two bands (of the enemy) that it should be yours, and ye longed that other than the armed one might be yours.',
        b: 'and the caravan was below you (on the coast plain).',
        c: 'Sahih al-Bukhari (3951) records that the Prophet went out for the caravan of Quraysh. Ibn Ishaq relates that it was led by Abu Sufyan, returning from Syria, and that it escaped by turning toward the coast.',
        d: 'Commentators such as al-Ṭabarī and Ibn Kathīr identify the unarmed band of 8:7 with this caravan.',
        e: 'The number of camels, their loads, the drivers and the coastal route shown here are artistic choices.',
      },
    },
    believers: {
      name: 'The believers',
      sections: {
        a: 'Allah had already given you the victory at Badr, when ye were contemptible.',
        b: 'And remember, when ye were few and reckoned feeble in the land,',
        c: 'Reports give a little over three hundred: “over three hundred and ten” (Sahih al-Bukhari 3957) or three hundred and nineteen (Sahih Muslim 1763). Ibn Ishaq relates that they had about seventy camels, ridden in turns, and very few horses.',
        d: 'Fewer figures are drawn than these numbers, keeping roughly the proportion between the two forces. People appear only as faceless silhouettes; no individual is identified or shown speaking.',
      },
    },
    quraysh: {
      name: 'The army of Quraysh',
      sections: {
        a: 'Be not as those who came forth from their dwellings boastfully and to be seen of men, and debar (men) from the way of Allah,',
        b: 'And when Satan made their deeds seem fair to them and said: No-one of mankind can conquer you this day, for I am your protector.',
        c: 'And your host will avail you naught, however numerous it be, and (know) that Allah is with the believers (in His Guidance).',
        d: 'Sahih Muslim (1763) gives their number as a thousand. Ibn Ishaq gives between nine hundred and a thousand, and says that they brought many horses and camels.',
        e: 'Their clothing, horses, banners and the numbers on screen are artistic choices; the banners carry no emblems. Their withdrawal is shown as figures passing out of sight over the dune.',
      },
    },
    wells: {
      name: 'The wells of Badr',
      sections: {
        a: HUBAB,
        b: 'and sent down water from the sky upon you, that thereby He might purify you,',
        c: 'The number of wells, their stone linings, the timber frame with its pulley and the basin are invented.',
      },
    },
    shelter: {
      name: 'The shelter',
      sections: {
        a: 'Sahih al-Bukhari (2915) records that the Prophet was in a tent on the day of Badr when he prayed: “O Allah! I ask You the fulfillment of Your covenant and promise.”',
        b: 'Ibn Ishaq relates that, at the suggestion of Saʿd ibn Muʿādh, a shelter (ʿarīsh) was built for the Prophet overlooking the field.',
        c: 'Sahih Muslim (1763) describes his long supplication facing the qibla, after which God revealed 8:9.',
        d: 'When ye sought help of your Lord and He answered you (saying): I will help you with a thousand of the angels, rank on rank.',
        e: PROPHET_LIGHT,
        f: 'The shelter’s palm-trunk posts, its roof of fronds and its place on this rise are an artistic reconstruction.',
      },
    },
    'near-camp': {
      name: 'The believers’ camp',
      sections: {
        a: 'When He made the slumber fall upon you as a reassurance from him',
        b: 'Ibn Ishaq’s account describes a small, lightly equipped force with few mounts.',
        c: 'The few low tents, the couched camels and the bedding are artistic choices.',
      },
    },
    'far-camp': {
      name: 'The camp of Quraysh',
      sections: {
        a: 'and they were on the yonder bank,',
        b: 'Ibn Ishaq places the Meccan camp at al-ʿUdwa al-Quṣwā, the far side of the valley, behind the sand hill of al-ʿAqanqal.',
        c: 'The size of the camp, its tents, fires and tethered animals are artistic choices. After the battle it is left standing, empty.',
      },
    },
    dune: {
      name: 'The sand hill',
      sections: {
        a: 'Ibn Ishaq mentions al-ʿAqanqal, a sand hill behind which Quraysh halted on the far side of the valley.',
        b: 'The size and shape of the dune here are invented.',
      },
    },
    rain: {
      name: 'The rain',
      sections: {
        a: 'When He made the slumber fall upon you as a reassurance from him and sent down water from the sky upon you, that thereby He might purify you, and remove from you the fear of Satan, and make strong your hearts and firm (your) feet thereby.',
        b: 'Reports related by al-Ṭabarī, and Ibn Ishaq’s account, say that the rain made the soft sand firm under the believers while it hindered Quraysh on their side.',
        c: 'The clouds, the night-time rain and the wet ground are an artistic depiction of the verse.',
      },
    },
    support: {
      name: 'The promised help',
      sections: {
        a: 'When ye sought help of your Lord and He answered you (saying): I will help you with a thousand of the angels, rank on rank.',
        b: 'When thy Lord inspired the angels, (saying): I am with you. So make those who believe stand firm.',
        c: 'Is it not sufficient for you that your Lord should support you with three thousand angels sent down (to your help)?',
        d: 'Allah appointed it only as good tidings, and that your hearts thereby might be at rest. Victory cometh only by the help of Allah.',
        e: 'Al-Ṭabarī explains murdifīn (“rank on rank”, 8:9) as following one another in succession, and records differing views on whether the promises of 3:124–125 refer to Badr or to Uhud.',
        f: UNSEEN,
        g: 'When and where the light appears, its colour and its shape are artistic choices.',
      },
    },
    field: {
      name: 'The field',
      sections: {
        a: 'the Day of Discrimination, the day when the two armies met.',
        b: 'Ye (Muslims) slew them not, but Allah slew them.',
        c: 'O ye who believe! When ye meet those who disbelieve in battle, turn not your backs to them.',
        d: 'Ibn Ishaq dates the battle to Friday, the seventeenth of Ramadan in the second year after the emigration (March 624 CE); some reports give other days of that month.',
        e: 'The Quran does not describe the positions of the lines or the course of the fighting. What is shown is a restrained, distant reconstruction: no weapon is shown in use and no one is shown falling.',
      },
    },
    equipment: {
      name: 'Clothing and equipment',
      sections: {
        a: 'Clothing and equipment are historically inspired, not documented in detail: wrapped garments and head cloths, spears held upright, round shields of hide or wood, and plain iron caps for some of the Meccan force. These details are uncertain.',
        b: 'Ibn Ishaq’s account contrasts the believers’ few mounts with the horses and camels of Quraysh.',
        c: 'No weapon is ever shown in use, and nothing in this simulation can be played as combat.',
      },
    },
    'road-medina': {
      name: 'The road from Medina',
      sections: {
        a: 'Even as thy Lord caused thee (Muhammad) to go forth from thy home with the Truth,',
        b: 'Medina lies about 130 km to the north-east. The road and the pass here are an artistic reconstruction.',
      },
    },
    'road-mecca': {
      name: 'The road from Mecca',
      sections: {
        a: 'Be not as those who came forth from their dwellings boastfully',
        b: 'Mecca lies roughly 300 km to the south-south-east by the old routes. The road and the pass here are an artistic reconstruction.',
      },
    },
  },

  reflection: {
    help: 'Help is from God: the verses say that victory comes only from God (8:10, 3:126) and that it was God who threw (8:17).',
    few: 'Few and weak: the believers were few and “contemptible” in the eyes of the world, yet were given victory (3:123, 8:26).',
    reassure: 'Reassurance: slumber and rain were sent to calm their hearts and steady their feet (8:11), and the promised help was given as good tidings so that hearts might be at rest (8:10, 3:126).',
    steadfast: 'Steadfastness: when meeting an army, the believers are told to hold firm, to remember God much and not to dispute among themselves; God is with the steadfast (8:45–46, 3:125).',
    pride: 'Pride: those who came out boastfully, to be seen of men, are held up as a warning, and Satan, who made their deeds seem fair, deserted them (8:47–48).',
    gratitude: 'Gratitude: the believers are reminded how they were few and afraid, and given refuge and help, so that they might be thankful (3:123, 8:26).',
    furqan: 'Commentators such as al-Ṭabarī and Ibn Kathīr explain the “Day of Discrimination” (8:41) as the day of Badr, when truth was distinguished from falsehood.',
  },

  sources: {
    'bukhari-2915': {
      title: 'Sahih al-Bukhari, no. 2915 (also 4875), narrated by Ibn ʿAbbās',
      short: 'Sahih al-Bukhari 2915',
      note: 'The Prophet’s prayer in a tent on the day of Badr, and his reciting 54:45 as he came out.',
    },
    'bukhari-3951': {
      title: 'Sahih al-Bukhari, no. 3951, narrated by Kaʿb ibn Mālik',
      short: 'Sahih al-Bukhari 3951',
      note: 'The Prophet went out for the caravan of Quraysh, until God brought them and their enemy together without an appointment.',
    },
    'bukhari-3952': {
      title: 'Sahih al-Bukhari, no. 3952, narrated by Ibn Masʿūd',
      short: 'Sahih al-Bukhari 3952',
      note: 'Al-Miqdād ibn al-Aswad’s words of support before the battle.',
    },
    'bukhari-3957': {
      title: 'Sahih al-Bukhari, nos. 3957–3959, narrated by al-Barāʾ ibn ʿĀzib',
      short: 'Sahih al-Bukhari 3957',
      note: 'Those at Badr were “over three hundred and ten”.',
    },
    'bukhari-3986': {
      title: 'Sahih al-Bukhari, no. 3986 (also 3039), narrated by al-Barāʾ ibn ʿĀzib',
      short: 'Sahih al-Bukhari 3986',
      note: 'Seventy of the Meccan force killed and seventy captured at Badr.',
    },
    'muslim-1763': {
      title: 'Sahih Muslim, no. 1763 (Book of Jihad and Expeditions), narrated by ʿUmar ibn al-Khaṭṭāb',
      short: 'Sahih Muslim 1763',
      note: 'A thousand against three hundred and nineteen; the supplication facing the qibla; the revelation of 8:9; seventy killed and seventy captured; the consultation about the captives.',
    },
    'ibn-ishaq': {
      title: 'Ibn Isḥāq, Sīrat Rasūl Allāh, in the recension of Ibn Hishām; English translation by A. Guillaume, The Life of Muhammad (Oxford University Press, 1955)',
      short: 'Ibn Ishaq',
      note: 'The earliest surviving biography: the caravan, the march, the two sides of the valley and al-ʿAqanqal, the wells, the shelter, the date, the rain, the numbers of camels and horses, the names of those killed. Its reports have chains of differing strength.',
    },
    tabari: {
      title: 'al-Ṭabarī, Jāmiʿ al-Bayān ʿan Taʾwīl Āy al-Qurʾān (Tafsīr al-Ṭabarī)',
      short: 'al-Ṭabarī',
      note: 'Reports and views on 22:39, 8:7, 8:9, 8:11, 8:17, 8:41, 3:13 and 3:124–125.',
    },
    'ibn-kathir': {
      title: 'Ibn Kathīr, Tafsīr al-Qurʾān al-ʿAẓīm',
      short: 'Ibn Kathīr',
      note: 'Reports and views on 22:39, 8:7, 8:17, 8:41 and 3:13.',
    },
  },
};

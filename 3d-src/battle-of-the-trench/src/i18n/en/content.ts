/**
 * English narrative content.
 *
 * IMPORTANT
 *  - Text for 'quran' cues/sections must be a verbatim excerpt of the Pickthall
 *    translation of the referenced verse (tests/content.test.ts enforces this),
 *    including its straight apostrophes, brackets and archaic spellings.
 *  - 'summary' text only restates what the cited verses say.
 *  - 'history' text reports what a named hadith collection or biography relates
 *    (paraphrased), and carries its citation.
 *  - 'interpretation' text says whose view it is and carries its citation.
 *  - 'reconstruction' text describes an artistic choice made for the simulation.
 *  - The Prophet Muhammad is never depicted; his words and deeds appear only in
 *    attributed reports.
 */
import type { ChapterId, ObjectId, SourceId, SourceKind } from '../../core/types';
import { SOURCES } from '../../content/sources';

export interface ChapterText {
  title: string;
  subtitle: string;
  /** Short label for the stage timeline. */
  stage: string;
  cues: Record<string, string>;
}

export interface ObjectText {
  name: string;
  sections: Record<string, string>;
}

export interface SourceText {
  /** Short citation shown on a chip, e.g. "Sahih al-Bukhari 4101". */
  short: string;
  /** Full reference for the sources list. */
  full: string;
}

export interface ContentStrings {
  sourceKinds: Record<SourceKind, { label: string; description: string }>;
  chapters: Record<ChapterId, ChapterText>;
  objects: Record<ObjectId, ObjectText>;
  reflection: Record<string, string>;
  /** Citation texts for content/sources.ts (English: taken from that file unchanged). */
  sources: Record<SourceId, SourceText>;
}

const NOT_DEPICTED =
  'The Prophet Muhammad (peace be upon him) is not depicted in any form — no figure, silhouette or light stands for him. What he said and did is given only in words, from attributed reports.';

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
      description: 'What a named hadith collection or early biography relates, paraphrased and cited. Not stated in the Quran itself.',
    },
    interpretation: {
      label: 'Interpretation',
      description: 'A view of named commentators or historians, cited. Scholars sometimes differ.',
    },
    reconstruction: {
      label: 'Reconstruction',
      description: 'An artistic choice made for this simulation: layouts, buildings, clothing, camps and positions.',
    },
  },

  chapters: {
    threat: {
      title: 'The Threat',
      subtitle: 'Hosts came against you',
      stage: 'Threat',
      cues: {
        c1: 'This landscape is the real land of Madinah in its true size, with heights measured from space. The Quran does not describe the town, the trench or the camps; houses, gardens and camps are rebuilt from historical reports and labelled as reconstruction.',
        c2: "O ye who believe! Remember Allah's favour unto you when there came against you hosts,",
        c3: 'The early biographers, such as Ibn Ishaq, date these events to the month of Shawwal in the fifth year after the Hijra (about 627 CE). Musa ibn ʿUqba, whose dating is quoted in Sahih al-Bukhari, placed them a year earlier.',
        c4: 'According to Ibn Ishaq, leaders of the Banu al-Nadir, who had been exiled from Madinah, persuaded Quraysh of Makkah and then the tribes of Ghatafan to march on the city together, with other allies.',
        c5: 'The Quran calls these forces “the clans” (al-aḥzāb, 33:20 and 33:22), which gives the surah its name. It does not name the tribes or give their numbers.',
        c6: 'The figures given in the early sources are about ten thousand for the confederates and about three thousand for the defenders (Ibn Ishaq). Such numbers are approximate, and the reports differ.',
        c7: 'Historians of the city, such as al-Samhudi, describe Madinah as shielded on several sides by lava fields, palm groves and buildings, leaving the northern side open. The scene follows this description.',
        c8: 'And Allah is ever Seer of what ye do.',
      },
    },
    preparation: {
      title: 'Preparing the Defences',
      subtitle: 'The trench is dug',
      stage: 'Preparation',
      cues: {
        p1: 'The trench (al-khandaq) is known from the hadith collections and the biographies, not from the Quran. Later reports, such as those of al-Waqidi and Ibn Saʿd, credit Salman al-Farisi with suggesting it, a defence known in Persia.',
        p2: 'Anas ibn Malik related that the Emigrants and the Ansar dug on a cold morning, with no servants to do the work for them, and that the Prophet, seeing their weariness and hunger, prayed that the true life is the life of the Hereafter and asked forgiveness for the Ansar and the Emigrants (Sahih al-Bukhari 4099).',
        p3: 'They carried the earth on their backs, answering him with verses of their pledge (Sahih al-Bukhari 4100). Al-Baraʾ ibn ʿAzib related that he saw the Prophet himself carrying earth until the dust covered his body (Sahih al-Bukhari 4106).',
        p4: 'Jabir ibn ʿAbdullah related that the diggers met a hard rock they could not break. They had eaten nothing for three days; the Prophet, a stone tied over his stomach from hunger, struck it and it crumbled like sand (Sahih al-Bukhari 4101).',
        p5: 'No one is singled out in this scene. The Prophet Muhammad is not depicted in any form; the reports are given in words only.',
        p6: 'Verily in the messenger of Allah ye have a good example for him who looketh unto Allah and the Last Day, and remembereth Allah much.',
        p7: 'The exact line, length and size of the trench are not known. Here it follows the report of al-Waqidi: from the houses of Banu Salima in the west, past Dhubab, to Ratij in the east. It is about 4.4 m deep and 9 m wide, with its earth piled as a bank on the Madinah side.',
        p8: 'Al-Waqidi gives about six days for the digging; other reports give longer. Ibn Ishaq relates that the women and children were placed in the fortified houses as the enemy approached.',
      },
    },
    clans: {
      title: 'The Clans Surround Madinah',
      subtitle: 'From above you and from below you',
      stage: 'The clans',
      cues: {
        k1: 'When they came upon you from above you and from below you,',
        k2: 'ʿAʾisha related that this verse refers to the day of the Trench (Sahih al-Bukhari 4103).',
        k3: 'Commentators explained “above” and “below” as the upper, eastern side of the valley and its lower, western side; al-Zamakhshari, for example, places Ghatafan on the one and Quraysh on the other. Others, as al-Tabari records, read the phrase as “from every side”.',
        k4: 'Ibn Ishaq relates that Quraysh and their allies camped where the watercourses meet, near Ruma, and Ghatafan beside Uhud, while the believers, about three thousand, camped with their backs to Mount Salʿ and the trench before them.',
        k5: 'The camps, tents, banners, animals and routes shown here are reconstructions; the sources do not describe how the camps were laid out. Here they stand closer to the trench than the reports place them.',
        k6: 'And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us. Allah and His messenger are true.',
        k7: 'The horsemen who rode up to the trench found no way across. Ibn Ishaq reports that they called it a stratagem the Arabs had never used.',
        k8: 'It did but confirm them in their faith and resignation.',
      },
    },
    trial: {
      title: 'Fear and Hardship',
      subtitle: 'The believers sorely tried',
      stage: 'The trial',
      cues: {
        t1: 'and when eyes grew wild and hearts reached to the throats, and ye were imagining vain thoughts concerning Allah.',
        t2: 'There were the believers sorely tried, and shaken with a mighty shock.',
        t3: 'Ibn Ishaq relates that Huyayy ibn Akhtab persuaded Kaʿb ibn Asad, chief of the Banu Qurayza, whose strongholds lay south-east of the city, behind the defenders, to abandon their agreement with the Prophet. This deepened the fear in Madinah.',
        t4: 'By Ibn Ishaq’s account the siege lasted twenty-odd nights, nearly a month, with no general battle, only arrows shot across the trench. Sahih al-Bukhari (no. 4112) records a day when the guarding kept them from the afternoon prayer until after sunset.',
        t5: 'And when the hypocrites, and those in whose hearts is a disease, were saying: Allah and His messenger promised us naught but delusion.',
        t6: 'And certain of them (even) sought permission of the Prophet, saying: Our homes lie open (to the enemy). And they lay not open. They but wished to flee.',
        t7: 'The verses that follow (33:14–20) describe those who held back: oaths they had sworn and broken, the fear of death that flight cannot avert, sharp tongues once the danger had passed, and the wish to be far away, asking for news.',
        t8: 'The small group walking back toward the houses illustrates 33:13. No one is identified; the verses do not name them.',
        t9: 'They will not find that they have any friend or helper other than Allah.',
      },
    },
    wind: {
      title: 'The Wind and the Unseen Hosts',
      subtitle: 'A great wind and hosts ye could not see',
      stage: 'The wind',
      cues: {
        w1: 'and We sent against them a great wind and hosts ye could not see.',
        w2: 'Ibn Ishaq relates that the wind came on bitterly cold winter nights, and that Abu Sufyan, the leader of Quraysh, told his people that it had left them no cooking pot steady, no fire burning and no tent standing, and that they should leave.',
        w3: 'Hudhayfa ibn al-Yaman related that on a night of violent wind and bitter cold the Prophet sent him to bring news of the enemy, telling him not to provoke them; he saw Abu Sufyan warming his back at a fire (Sahih Muslim 1788).',
        w4: 'Ibn ʿAbbas related that the Prophet said he had been given victory by al-ṣabā, the east wind (Sahih al-Bukhari 1035 and 4105).',
        w5: 'Many commentators, among them al-Tabari and Ibn Kathir, understood the “hosts ye could not see” as angels who unsettled the camp and cast fear into it. The verse says they were not seen, so nothing of them is shown here.',
        w6: 'The storm is shown only through effects named in the reports — tents blown down, fires put out, pots overturned, dust and cold. No one is harmed on screen.',
        w7: 'Ibn Ishaq also relates how Nuʿaym ibn Masʿud, who had recently become Muslim, sowed distrust between Quraysh, Ghatafan and the Banu Qurayza, so that the alliance faltered.',
        w8: 'And Allah is ever Seer of what ye do.',
      },
    },
    withdrawal: {
      title: 'The Clans Turn Back',
      subtitle: 'They gained no good',
      stage: 'Withdrawal',
      cues: {
        r1: 'And Allah repulsed the disbelievers in their wrath; they gained no good.',
        r2: 'Allah averted their attack from the believers. Allah is ever Strong, Mighty.',
        r3: 'The clans left without the victory they had come for. The verse ascribes their repulse to Allah and says that the believers were spared the fighting.',
        r4: 'Sulayman ibn Surad related that when the clans had gone, the Prophet said that from then on the believers would go out to them, and they would not come against the believers (Sahih al-Bukhari 4110).',
        r5: 'Of the believers are men who are true to that which they covenanted with Allah. Some of them have paid their vow by death (in battle), and some of them still are waiting; and they have not altered in the least;',
        r6: 'That Allah may reward the true men for their truth, and punish the hypocrites if He will, or relent toward them (if He will). Lo! Allah is Forgiving, Merciful.',
        r7: 'They hold that the clans have not retired (for good);',
        r8: 'Ash and trampled ground mark where the camps stood. The order and manner of the departure shown here are a reconstruction.',
      },
    },
    strongholds: {
      title: 'The Strongholds and the Land',
      subtitle: 'The consequences described in the passage',
      stage: 'Consequences',
      cues: {
        s1: 'This chapter refers to the end of the siege of the strongholds named in 33:26. Out of respect, no violence and no people are shown; the strongholds are seen only from outside.',
        s2: 'And He brought those of the People of the Scripture who supported them down from their strongholds, and cast panic into their hearts.',
        s3: 'The biographers and the hadith collections identify them as the Banu Qurayza. Sahih al-Bukhari (no. 4122) relates that after returning from the Trench the Prophet went out to them and besieged them; Ibn Ishaq gives the siege as twenty-five nights.',
        s4: 'Some ye slew, and ye made captive some.',
        s5: 'Sahih al-Bukhari (nos. 3043 and 4121) relates that they agreed to accept the judgement of Saʿd ibn Muʿadh, who judged that their fighting men be put to death and their women and children be taken captive. The numbers given in the biographies differ, and historians have discussed these reports.',
        s6: 'And He caused you to inherit their land and their houses and their wealth, and land ye have not trodden.',
        s7: 'Commentators differed over “land ye have not trodden”: al-Tabari records views that it meant Khaybar, Makkah, the lands of Persia and Byzantium, or every land opened to the Muslims afterwards.',
        s8: 'Allah is ever Able to do all things.',
      },
    },
  },

  objects: {
    madinah: {
      name: 'Madinah',
      sections: {
        yathrib: 'In 33:13 the town is called by its older name, Yathrib, in the words of those urging others to turn back.',
        town: 'The town stands on the map of the simulation “Madinah (Yathrib)”: clans living apart, each with its houses, towers and walled palm gardens, where scholars’ maps have them. Those maps differ by a few hundred metres. The flat-roofed houses of mud brick and palm trunks, the lanes and the gardens themselves are an artistic reconstruction.',
        depiction: 'Townspeople appear only as faceless, robed silhouettes; no individual is identified.',
      },
    },
    mosque: {
      name: 'The mosque',
      sections: {
        shape: 'The mosque stands at its real place. It is shown as a walled courtyard of mud brick with a shade of palm trunks and fronds along its southern (qibla) side, after the common description of the early mosque. Its size and details here are artistic choices.',
        depiction: NOT_DEPICTED,
      },
    },
    'fortified-houses': {
      name: 'Fortified houses (utum)',
      sections: {
        shelter: 'Families of Madinah owned fortified houses — towers called utum. Ibn Ishaq relates that during the siege the women and children were placed in them.',
        towers: 'The towers’ form — stone, with a raised door and a parapet — is a reconstruction. They stand in the quarters of the clans that owned them; the exact place of most of them is not known.',
      },
    },
    'palm-groves': {
      name: 'Palm groves',
      sections: {
        defence: 'Historians of Madinah, such as al-Samhudi, describe the city’s groves, walls and buildings as closing several of its approaches, which left the trench to be dug only on the open side.',
        extent: 'The gardens lie around the quarters, on the soil between the lava fields. How far each one reached and how densely it was planted is a reconstruction.',
      },
    },
    'lava-fields': {
      name: 'The lava fields (harra)',
      sections: {
        harra: 'East and west of Madinah lie lava fields — broken basalt, hard going for horses and camels. Historians such as al-Samhudi describe the trench as running across the open ground between them.',
        shape: 'Their edges are drawn after scholars’ maps, and all distances are true to size. The eastern lava begins about half a kilometre beyond the end of the trench.',
      },
    },
    'mount-sal': {
      name: 'Mount Salʿ',
      sections: {
        camp: 'Ibn Ishaq relates that the believers camped with their backs to Salʿ, a hill north-west of the mosque, with the trench between them and the enemy.',
        hill: 'The hill stands at its real place, about half a kilometre behind the trench, and its shape follows heights measured from space.',
      },
    },
    'believers-camp': {
      name: 'The believers’ camp',
      sections: {
        numbers: 'Ibn Ishaq gives about three thousand men in the camp at Salʿ.',
        hardship: 'The reports describe hunger and cold: a meal of barley cooked in old fat for the hungry diggers (Sahih al-Bukhari 4100), three days without food (no. 4101), and a day when the afternoon prayer was delayed until after sunset (no. 596).',
        saw: 'And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us.',
        tents: 'The tents and their layout are reconstruction. ' + NOT_DEPICTED,
      },
    },
    trench: {
      name: 'The trench (al-Khandaq)',
      sections: {
        notInQuran: 'The Quran does not mention the trench. The verses speak of the hosts that came, the trial, the wind and the unseen hosts, and the outcome (33:9–27).',
        digging: 'Sahih al-Bukhari relates that the Emigrants and the Ansar dug it themselves on cold mornings and carried the earth on their backs, encouraging one another with verses of their pledge (nos. 4099, 4100).',
        idea: 'Later reports, such as those of al-Waqidi and Ibn Saʿd, credit Salman al-Farisi with proposing the trench.',
        size: 'Its exact line, length and size are not known. Al-Waqidi relates that it ran from the land of Banu Salima past Dhubab to Ratij; here it follows that line for about 2.2 km and breaks off where the dry bed of Buthan crosses it. It is about 4.4 m deep and 9 m wide, with steep walls, its earth piled as a bank on the Madinah side, and ramps where the diggers climbed out. Walk down a ramp to stand on its floor.',
      },
    },
    'trench-rock': {
      name: 'The hard rock',
      sections: {
        rock: 'Jabir ibn ʿAbdullah related that the diggers came upon a hard rock they could not break and went to the Prophet, who came down into the trench — a stone tied over his stomach, for they had eaten nothing for three days — took the tool and struck it, and it became like sand (Sahih al-Bukhari 4101).',
        place: 'The section where the rock is shown is invented. In the guided journey the rock appears and then breaks up; no one is singled out. ' + NOT_DEPICTED,
      },
    },
    'trench-earth': {
      name: 'Carrying the earth',
      sections: {
        carrying: 'Al-Baraʾ ibn ʿAzib related that he saw the Prophet carrying earth out of the trench until the dust hid the skin of his stomach, reciting verses of ʿAbdullah ibn Rawaha asking God to send down tranquillity and make their feet firm (Sahih al-Bukhari 4106, 2837).',
        hunger: 'Anas related that the hungry diggers were given handfuls of barley cooked in old fat that stuck in the throat (Sahih al-Bukhari 4100).',
        example: 'Verily in the messenger of Allah ye have a good example for him who looketh unto Allah and the Last Day, and remembereth Allah much.',
      },
    },
    'trench-guard': {
      name: 'Guarding the trench',
      sections: {
        watch: 'Ibn Ishaq relates that there was no general battle during the siege, only arrows shot across the trench, and that a few horsemen tried to force a crossing at a narrow place and were turned back.',
        prayer: 'Jabir related that on one day of the Trench the guarding kept them from the afternoon prayer, which was prayed after sunset (Sahih al-Bukhari 4112).',
        arrow: 'ʿAʾisha related that Saʿd ibn Muʿadh was wounded by an arrow at the Trench (Sahih al-Bukhari 4122).',
        tried: 'There were the believers sorely tried, and shaken with a mighty shock.',
      },
    },
    'quraysh-camp': {
      name: 'The camp of Quraysh',
      sections: {
        who: 'Ibn Ishaq relates that Quraysh, with their allies from Kinana and Tihama, camped where the watercourses meet near Ruma. Ibn Kathir names Abu Sufyan ibn Harb as their leader.',
        below: 'Al-Zamakhshari explains “from below you” in 33:10 as the lower, western side of the valley, from which Quraysh came.',
        layout: 'The camp — its tents, banners, fires, horses and camels — is a reconstruction. It stands on the western side of the plain, as the reports say, but closer to the trench: Ruma lies about 2 km farther out.',
      },
    },
    'ghatafan-camp': {
      name: 'The camp of Ghatafan',
      sections: {
        who: 'Ibn Ishaq relates that Ghatafan and their allies from Najd camped beside Uhud. Ibn Kathir names ʿUyayna ibn Hisn as their leader.',
        above: 'Al-Zamakhshari explains “from above you” in 33:10 as the upper, eastern side of the valley, from which Ghatafan came.',
        layout: 'The low, dark goat-hair tents and the layout of the camp are a reconstruction. It stands closer to the trench than the foot of Uhud, where the report places it.',
      },
    },
    'the-clans': {
      name: 'The clans (al-Ahzab)',
      sections: {
        saw: 'And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us.',
        name: 'The Quran calls the confederate forces “the clans” (al-aḥzāb, 33:20, 33:22).',
        numbers: 'Ibn Ishaq gives about ten thousand men for the confederates. The figures in the early sources are approximate and differ.',
        columns: 'The columns of riders, camels and people on foot are a reconstruction; no one is identified.',
      },
    },
    'turning-back': {
      name: 'Those who turned back',
      sections: {
        yathrib: 'And when a party of them said: O folk of Yathrib! There is no stand (possible) for you, therefor turn back.',
        permission: 'And certain of them (even) sought permission of the Prophet, saying: Our homes lie open (to the enemy). And they lay not open. They but wished to flee.',
        others: 'The following verses (33:14–20) describe their wavering: oaths sworn and not kept, flight that does not avert death, help given sparingly, and the wish to be out among the desert Arabs, asking for news.',
        group: 'This small group only illustrates the verse; no one is identified, and the verses do not name them.',
      },
    },
    'the-wind': {
      name: 'The great wind',
      sections: {
        wind: 'and We sent against them a great wind',
        effects: 'Ibn Ishaq relates that the wind blew on bitterly cold winter nights, and that Abu Sufyan said it had left them no cooking pot steady, no fire burning and no tent standing.',
        cold: 'Hudhayfa ibn al-Yaman described a night of violent wind and severe cold when he was sent to bring news of the enemy (Sahih Muslim 1788).',
        saba: 'Ibn ʿAbbas related that the Prophet said he had been given victory by al-ṣabā, the east wind (Sahih al-Bukhari 1035, 4105). The wind here blows from the east.',
        shown: 'The storm is shown through its effects only. Its strength, timing and extent here are reconstruction.',
      },
    },
    'unseen-hosts': {
      name: 'Hosts ye could not see',
      sections: {
        hosts: 'and hosts ye could not see.',
        angels: 'Many commentators, among them al-Tabari and Ibn Kathir, understood these hosts as angels who unsettled the confederate camp and cast fear into their hearts.',
        notShown: 'The verse says these hosts were not seen, so the simulation gives them no appearance at all. This marker only opens this panel; nothing in the scene represents them.',
      },
    },
    strongholds: {
      name: 'The strongholds',
      sections: {
        brought: 'And He brought those of the People of the Scripture who supported them down from their strongholds, and cast panic into their hearts.',
        who: 'The biographers and hadith collections identify them as the Banu Qurayza, whose strongholds lay south-east of Madinah (Ibn Kathir). Ibn Ishaq relates that they had abandoned their agreement during the siege; Sahih al-Bukhari (no. 4122) relates that they were besieged after the confederates left.',
        shown: 'The strongholds stand beside the quarter of Banu Qurayza, at the edge of the lava, about 4 km from the trench. Their exact place and their architecture are a reconstruction. They are shown only from outside: watchers on the towers during the siege; afterwards empty walls and an open gate. No violence and no people are shown at the end.',
      },
    },
    uhud: {
      name: 'Mount Uhud',
      sections: {
        mountain: 'Mount Uhud rises north of Madinah. Ibn Ishaq places the camp of Ghatafan beside it. The Battle of Uhud had been fought at its foot two years earlier.',
        distance: 'The mountain has its real place, size and shape. Its foot lies about 3 km north of the trench.',
      },
    },
  },

  reflection: {
    remember: 'The passage opens by asking the believers to remember a favour: hosts came against them, and a wind and unseen hosts were sent against those hosts (33:9).',
    trial: 'It describes fear honestly — eyes grown wild, hearts in the throat, doubtful thoughts — and calls it a trial that shook the believers (33:10–11).',
    responses: 'It sets two responses side by side: some said the promise was a delusion and asked to leave (33:12–13); the true believers saw the clans and said this was what had been promised, and their faith grew (33:22).',
    example: 'It names the messenger of Allah as a good example for whoever hopes in Allah and the Last Day and remembers Allah much (33:21).',
    covenant: 'It praises those true to their covenant — some who had given their lives and some still waiting — unchanged (33:23–24).',
    outcome: 'It ascribes the outcome to Allah: the disbelievers repulsed, gaining no good, the believers spared the fighting, and those who had supported the clans brought down from their strongholds (33:25–27).',
  },

  sources: Object.fromEntries(Object.entries(SOURCES).map(([id, src]) => [id, { short: src.short, full: src.full }])) as Record<SourceId, SourceText>,
};

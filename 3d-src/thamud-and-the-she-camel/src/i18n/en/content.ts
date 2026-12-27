/**
 * English narrative content.
 *
 * IMPORTANT
 *  - Text for 'quran' cues/sections must be a verbatim excerpt of the Pickthall
 *    translation of the referenced verse (tests/content.test.ts enforces this),
 *    including its straight apostrophes and brackets.
 *  - 'summary' text only restates what the cited verses say.
 *  - 'interpretation' text must say whose view it is or where a report comes from.
 *  - 'reconstruction' text describes an artistic choice made for the simulation.
 *  - Never attribute words to Salih or anyone else unless quoting the translation.
 */
import type { ChapterId, ObjectId, SourceKind } from '../../core/types';

export interface ChapterText {
  title: string;
  subtitle: string;
  cues: Record<string, string>;
}

export interface ObjectText {
  name: string;
  sections: Record<string, string>;
}

export interface ContentStrings {
  sourceKinds: Record<SourceKind, { label: string; description: string }>;
  chapters: Record<ChapterId, ChapterText>;
  objects: Record<ObjectId, ObjectText>;
  reflection: Record<string, string>;
}

const LOCATION =
  'Many Muslim scholars identify the al-Hijr of 15:80 with the region of al-Hijr (Hegra) in north-west Arabia, and a report in Sahih al-Bukhari (no. 3379) calls al-Hijr “the land of Thamud”. The Quran gives no map. The monumental tombs visible there today were carved by the Nabataeans around the first centuries BCE and CE, and historians discuss how they relate to the Thamud of the Quran. The valley shown here is invented.';

const WELL_REPORT =
  'A report in Sahih al-Bukhari (no. 3379) relates that when the Prophet Muhammad’s companions stopped at al-Hijr, he told them to pour away the water they had drawn there and to take water only from the well from which the she-camel used to drink.';

const ALTERNATE_DAYS =
  'Many commentators understood the “appointed day” as alternate days: one day for her and one for the people and their flocks. The verses do not give any further schedule.';

const TERMS =
  'The verses name what overtook Thamud as al-ṣayḥa, the Cry or Shout (11:67, 54:31), al-rajfa, the earthquake or trembling (7:78), al-ṣāʿiqa, the thunderbolt (41:17, 51:44), and al-ṭāghiya, the overwhelming (69:5, which Pickthall renders “the lightning”). Commentators commonly read these as one event described in different aspects.';

const CINEMATIC =
  'This sequence — the darkening, the flash, the sound, the shaking, the falling stones and the dust — is a cinematic reconstruction. The Quran does not describe its physical mechanism, and no people or bodies are shown.';

const WEEPING =
  'A report in Sahih al-Bukhari (no. 3380) relates that when the Prophet Muhammad passed al-Hijr, he told his companions not to enter the dwellings of those who had wronged themselves except in tears, lest what befell them befall them too.';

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
    interpretation: {
      label: 'Interpretation',
      description: 'A view of commentators or a report from the hadith collections, attributed; not stated in the Quran itself.',
    },
    reconstruction: {
      label: 'Reconstruction',
      description: 'An artistic choice made for this simulation, not a historical record.',
    },
  },

  chapters: {
    settlement: {
      title: 'The Settlement of Thamud',
      subtitle: 'Dwellings hewn in the mountains',
      cues: {
        s1: 'This valley, its carved dwellings, its houses and its people are an artistic reconstruction. The Quran does not name the site, give its location or describe the layout of the town.',
        s2: 'Ye choose castles in the plains and hew the mountains into dwellings.',
        s3: 'In gardens and watersprings.',
        s4: 'And tilled fields and heavy-sheathed palm-trees,',
        s5: 'And with (the tribe of) Thamud, who clove the rocks in the valley;',
        s6: 'And they used to hew out dwellings from the hills, (wherein they dwelt) secure.',
        s7: LOCATION,
      },
    },
    message: {
      title: 'Salih’s Message',
      subtitle: 'A call to worship God alone',
      cues: {
        m1: 'And to (the tribe of) Thamud (We sent) their brother Salih. He said: O my people! Serve Allah. Ye have no other Allah save Him.',
        m2: 'He brought you forth from the earth and hath made you husband it. So ask forgiveness of Him and turn unto Him repentant. Lo! my Lord is Nigh, Responsive.',
        m3: 'Will ye be left secure in that which is here before us,',
        m4: 'Though ye hew out dwellings in the mountain, being skilful?',
        m5: 'And I ask of you no wage therefor; my wage is the concern only of the Lord of the Worlds.',
        m6: 'So remember (all) the bounties of Allah and do not evil, making mischief in the earth.',
        m7: 'Out of respect, Prophet Salih is not depicted. His words appear only as quotations of the translation, with their references. The gathering in the square is an artistic depiction.',
      },
    },
    response: {
      title: 'The People Respond',
      subtitle: 'Two parties disputing',
      cues: {
        r1: 'After Salih called them to worship God, his people became two parties disputing with one another.',
        r2: 'The chieftains of his people, who were scornful, said unto those whom they despised, unto such of them as believed: Know ye that Salih is one sent from his Lord? They said: Lo! In that wherewith he hath been sent we are believers.',
        r3: 'Those who were scornful said: Lo! in that which ye believe we are disbelievers.',
        r4: 'Dost thou ask us not to worship what our fathers worshipped? Lo! we verily are in grave doubt concerning that to which thou callest us.',
        r5: 'Is it a mortal man, alone among us, that we are to follow?',
        r6: 'Thou art but a mortal like us. So bring some token if thou art of the truthful.',
        r7: 'The two groups are shown only as faceless silhouettes. No individual is identified, and no words are attributed to anyone beyond the verses.',
      },
    },
    sign: {
      title: 'The She-Camel, a Sign',
      subtitle: '“The camel of Allah, a token unto you”',
      cues: {
        n1: 'The Quran calls her “the camel of Allah” and a sign, but does not say where she came from. Stories that she came out of a rock are not in the Quran and are not shown: here she is simply present among the people.',
        n2: "Lo! this is the camel of Allah, a token unto you; so let her feed in Allah's earth, and touch her not with hurt lest painful torment seize you.",
        n3: 'Lo! We are sending the she-camel as a test for them; so watch them and have patience;',
        n4: 'The Arabic word āya, which Pickthall renders “token” here and “portent” elsewhere, means a sign — something that points beyond itself. In 26:154–155 the people ask for a token, and the she-camel is the answer.',
        n5: 'touch her not with harm lest a near torment seize you.',
        n6: 'Her size, colour and breed are artistic choices — the Quran does not describe them. A dromedary, the one-humped camel of Arabia, is shown.',
      },
    },
    water: {
      title: 'The Water Shared',
      subtitle: 'Her day at the well, and theirs',
      cues: {
        w1: '(Behold) this she-camel. She hath the right to drink (at the well), and ye have the right to drink, (each) on an appointed day.',
        w2: 'And inform them that the water is to be shared between (her and) them. Every drinking will be witnessed.',
        w3: 'And the messenger of Allah said: It is the she-camel of Allah, so let her drink!',
        w4: 'And touch her not with ill lest there come on you the retribution of an awful day.',
        w5: ALTERNATE_DAYS,
        w6: 'The well, its troughs and the two days shown here — her day, then the people’s — are an artistic depiction of the sharing the verses describe. Pickthall’s “(at the well)” is his bracketed addition; the verses speak of a share of drink.',
        w7: WELL_REPORT,
        w8: "so let her feed in Allah's earth",
      },
    },
    attack: {
      title: 'The She-Camel Is Hamstrung',
      subtitle: 'They flouted the commandment of their Lord',
      cues: {
        a1: 'What follows is shown at a distance and without detail. You can choose in Settings not to watch it; the verses are given either way.',
        a2: 'And there were in the city nine persons who made mischief in the land and reformed not.',
        a3: 'When the basest of them broke forth',
        a4: 'But they call their comrade and he took and hamstrung (her).',
        a5: 'So they hamstrung the she-camel, and they flouted the commandment of their Lord',
        a6: 'But they hamstrung her, and then were penitent.',
        a7: 'Many commentators held that the nine persons of 27:48 were behind the killing of the she-camel. The verses themselves mention the nine in describing a plot against Salih and his household (27:48–50).',
      },
    },
    warning: {
      title: 'Three Days',
      subtitle: 'A threat that will not be belied',
      cues: {
        h1: 'and they said: O Salih! Bring upon us that thou threatenest if thou art indeed of those sent (from Allah).',
        h2: 'Enjoy life in your dwelling-place three days! This is a threat that will not be belied.',
        h3: 'Take your ease awhile.',
        h4: 'The verses state that three days were given. Nothing is added here about what happened on each of them: only the sky marks the passing days and nights.',
        h5: 'Swear one to another by Allah that we verily will attack him and his household by night',
        h6: 'So they plotted a plot: and We plotted a plot, while they perceived not.',
        h7: 'The speed of the passing days, the stars and the gathering gloom are an artistic depiction of the respite.',
      },
    },
    punishment: {
      title: 'The Punishment',
      subtitle: 'The Cry at the morning hour',
      cues: {
        p0: 'So, when Our commandment came to pass, We saved Salih, and those who believed with him, by a mercy from Us, from the ignominy of that day.',
        p1: 'The Quran does not say how the believers were saved. Here a small group of faceless figures leaves the valley before dawn. Prophet Salih is not depicted.',
        p2: 'But the (Awful) Cry overtook them at the morning hour,',
        p3: 'And the (awful) Cry overtook those who did wrong',
        p4: 'So the earthquake seized them',
        p5: 'Lo! We sent upon them one Shout',
        p6: 'so the bolt of the doom of humiliation overtook them because of what they used to earn.',
        p7: TERMS,
        p8: CINEMATIC,
      },
    },
    aftermath: {
      title: 'Empty Dwellings',
      subtitle: 'As though they had not dwelt there',
      cues: {
        f1: 'and morning found them prostrate in their dwelling-place.',
        f2: 'As though they had not dwelt there.',
        f3: 'See, yonder are their dwellings empty and in ruins because they did wrong.',
        f4: 'And that which they were wont to count as gain availed them not.',
        f5: "And (Salih) turned from them and said: O my people! I delivered my Lord's message unto you and gave you good advice, but ye love not good advisers.",
        f6: 'and they became as the dry twigs (rejected by) the builder of a cattle-fold.',
        f7: 'No people are shown after the punishment. The fallen houses, the stones and the dust are an artistic depiction.',
      },
    },
    review: {
      title: 'A Portent',
      subtitle: 'Reviewing the Quranic account',
      cues: {
        v1: 'Lo! herein is indeed a portent, yet most of them are not believers.',
        v2: 'Lo! herein is indeed a portent for a people who have knowledge.',
        v3: 'And we saved those who believed and used to ward off (evil).',
        v4: 'But they denied him, and they hamstrung her, so Allah doomed them for their sin and rased (their dwellings).',
        v5: 'He dreadeth not the sequel (of events).',
        v6: 'And lo! thy Lord! He is indeed the Mighty, the Merciful.',
        v7: WEEPING,
      },
    },
  },

  objects: {
    dwellings: {
      name: 'Dwellings carved in the rock',
      sections: {
        a: 'Ye choose castles in the plains and hew the mountains into dwellings.',
        b: 'Though ye hew out dwellings in the mountain, being skilful?',
        c: 'And they used to hew out dwellings from the hills, (wherein they dwelt) secure.',
        d: LOCATION,
        e: 'The carved facades — their frames, pilasters, cornices, windows and steps — are designed for this simulation. They copy no real monument, and their size and number are invented.',
      },
    },
    room: {
      name: 'Inside a carved dwelling',
      sections: {
        a: 'The verses say that Thamud hewed dwellings out of the mountains and lived in them in security.',
        b: 'The room’s size, the bench, the lamp niche and the jars are invented. Lamps burn here only at night while the settlement lives.',
        c: 'As though they had not dwelt there.',
      },
    },
    castles: {
      name: 'Houses in the plain',
      sections: {
        a: 'And remember how He made you viceroys after A\'ad and gave you station in the earth. Ye choose castles in the plains',
        b: 'Thamud are reminded that they succeeded the people of ʿĀd and were given a place in the land, building on its plains and carving its mountains.',
        c: 'These stone and plaster houses with towers and walled courtyards are an artistic choice; the Quran does not describe their form. After the punishment they are shown in ruins.',
      },
    },
    rocks: {
      name: 'Sandstone outcrops',
      sections: {
        a: 'And with (the tribe of) Thamud, who clove the rocks in the valley;',
        b: 'The tall sandstone outcrops rising from a sandy plain are inspired by the desert landscapes of north-west Arabia, but they reproduce no real place.',
      },
    },
    gardens: {
      name: 'Gardens, springs and fields',
      sections: {
        a: 'Will ye be left secure in that which is here before us,',
        b: 'In gardens and watersprings.',
        c: 'And tilled fields and heavy-sheathed palm-trees,',
        d: 'The spring, the date palms with their hanging fruit and the fields of young grain are arranged freely; the verses do not describe the layout.',
      },
    },
    fold: {
      name: 'A fold of dry brushwood',
      sections: {
        a: 'Lo! We sent upon them one Shout, and they became as the dry twigs (rejected by) the builder of a cattle-fold.',
        b: 'Commentators explain the image (hashīm al-muḥtaẓir) as the dry, broken stalks and twigs left by someone building an enclosure for livestock — brittle and trampled.',
        c: 'This pen of brushwood is shown to illustrate the comparison in the verse; the Quran does not describe it as part of the settlement.',
      },
    },
    square: {
      name: 'The square',
      sections: {
        a: 'Salih called his people to worship God alone, to ask His forgiveness, to keep their duty and to obey him.',
        b: 'So ask forgiveness of Him and turn unto Him repentant. Lo! my Lord is Nigh, Responsive.',
        c: 'The square and the low ledge of rock are invented settings. Prophet Salih is never depicted; the gathering is an artistic depiction.',
      },
    },
    people: {
      name: 'The people of Thamud',
      sections: {
        a: 'Salih’s people divided into two parties: those who believed and those who, in their pride, rejected the message.',
        b: 'Those who were scornful said: Lo! in that which ye believe we are disbelievers.',
        c: 'Is it a mortal man, alone among us, that we are to follow?',
        d: 'People appear only as distant, faceless silhouettes. Their clothing, numbers and movements are artistic choices.',
      },
    },
    'she-camel': {
      name: 'The she-camel',
      sections: {
        a: "Lo! this is the camel of Allah, a token unto you; so let her feed in Allah's earth, and touch her not with hurt lest painful torment seize you.",
        b: 'Lo! We are sending the she-camel as a test for them; so watch them and have patience;',
        c: 'She is called “the camel of Allah” (nāqat Allāh), an expression commentators explain as honouring her as His sign. Accounts of a miraculous origin, such as emerging from a rock, come from later stories, not from the Quran, and are not shown.',
        d: 'Her appearance — a sand-coloured dromedary — and the way she moves are artistic choices; the Quran does not describe them.',
      },
    },
    well: {
      name: 'The well and the troughs',
      sections: {
        a: '(Behold) this she-camel. She hath the right to drink (at the well), and ye have the right to drink, (each) on an appointed day.',
        b: 'And inform them that the water is to be shared between (her and) them. Every drinking will be witnessed.',
        c: ALTERNATE_DAYS,
        d: WELL_REPORT,
        e: 'The well, its timber frame and the stone troughs are invented. Pickthall’s “(at the well)” is his bracketed addition; the verses speak of a share of drink.',
      },
    },
    pasture: {
      name: 'The pasture',
      sections: {
        a: "so suffer her to feed in Allah's earth, and touch her not with harm lest a near torment seize you.",
        b: 'But they call their comrade and he took and hamstrung (her).',
        c: 'Despite the warning, they hamstrung her and defied their Lord’s command.',
        d: 'The Quran does not say where this happened; the pasture is invented. The scene is shown only at a distance and without detail.',
      },
    },
    'the-cry': {
      name: 'The Cry',
      sections: {
        a: 'And the (awful) Cry overtook those who did wrong, so that morning found them prostrate in their dwellings,',
        b: 'So the earthquake seized them, and morning found them prostrate in their dwelling-place.',
        c: 'so the bolt of the doom of humiliation overtook them because of what they used to earn.',
        d: 'As for Thamud, they were destroyed by the lightning.',
        e: TERMS,
        f: CINEMATIC,
      },
    },
    ruins: {
      name: 'The empty dwellings',
      sections: {
        a: 'See, yonder are their dwellings empty and in ruins because they did wrong. Lo! herein is indeed a portent for a people who have knowledge.',
        b: 'As though they had not dwelt there. Lo! Thamud disbelieved in their Lord. A far removal for Thamud!',
        c: 'so Allah doomed them for their sin and rased (their dwellings).',
        d: WEEPING,
        e: 'Which buildings fell, and how, is an artistic choice; the carved dwellings are shown standing but empty.',
      },
    },
    deliverance: {
      name: 'The road out of the valley',
      sections: {
        a: 'So, when Our commandment came to pass, We saved Salih, and those who believed with him, by a mercy from Us, from the ignominy of that day. Lo, thy Lord! He is the Strong, the Mighty.',
        b: 'And We delivered those who believed and used to keep their duty to Allah.',
        c: 'How the believers were saved is not described in the Quran. Showing them leaving along this road before dawn is an artistic choice; Prophet Salih is not depicted.',
      },
    },
  },

  reflection: {
    one: 'The message: Salih called his people to worship God alone and to turn to Him in repentance.',
    bounty: 'Remembering blessings: they were reminded of the gardens, springs, fields and palms they enjoyed and of their skill in carving the mountains, and told not to spread corruption in the land.',
    sign: 'A sign is a test: the she-camel was sent as a sign and a test, with a clear instruction to share the water and not to harm her.',
    pride: 'Pride: the chiefs scorned the message and those who believed it, and the basest of them broke forth.',
    respite: 'Respite: after she was hamstrung they were told to enjoy their homes for three days — a warning that would not prove false.',
    saved: 'Deliverance: Salih and those who believed with him were saved.',
    lesson: 'A portent: their empty dwellings remain a sign for people who have knowledge.',
    weeping: WEEPING,
  },
};

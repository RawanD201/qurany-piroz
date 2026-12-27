/**
 * English narrative content.
 *
 * IMPORTANT
 *  - Text for 'quran' cues/sections must be a verbatim excerpt of the Pickthall
 *    translation of the referenced verse (tests/content.test.ts enforces this).
 *  - 'summary' text only restates what the cited verses say.
 *  - 'interpretation' text must say whose view it is or that views differ.
 *  - 'bible' text must be a verbatim excerpt of Genesis 6:14–16 (KJV) and is
 *    used only for the ark's design, which the Quran does not describe.
 *  - 'reconstruction' text describes an artistic choice made for the simulation.
 *  - Never attribute words to Noah or anyone else unless quoting the translation.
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
}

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
      description: 'An interpretation or inference by scholars; not stated explicitly in the Quran.',
    },
    bible: {
      label: 'Bible (Genesis)',
      description:
        'A verbatim excerpt from Genesis 6:14–16 (King James Version). Not part of the Quran: used only for the ark’s proportions and features, which the Quran does not describe.',
    },
    reconstruction: {
      label: 'Reconstruction',
      description: 'An artistic choice made for this simulation, not a historical record.',
    },
  },

  chapters: {
    message: {
      title: "Noah's Message",
      subtitle: 'Calling his people to worship God alone',
      cues: {
        m1: 'This riverside town is an artistic reconstruction. The Quran does not describe where Noah’s people lived or what their homes looked like.',
        m2: 'Lo! We sent Noah unto his people (saying): Warn thy people ere the painful doom come unto them.',
        m3: 'That ye serve none, save Allah. Lo! I fear for you the retribution of a painful Day.',
        m4: 'Serve Allah and keep your duty unto Him and obey me',
        m5: 'My Lord! Lo! I have called unto my people night and day',
        m6: 'And lo! I have made public proclamation unto them, and I have appealed to them in private.',
        m7: 'he continued with them for a thousand years save fifty years',
      },
    },
    rejection: {
      title: 'The Rejection',
      subtitle: 'His people turn away',
      cues: {
        r1: 'We see thee but a mortal like us, and we see not that any follow thee save the most abject among us, without reflection.',
        r2: 'they thrust their fingers in their ears and cover themselves with their garments and persist (in their refusal) and magnify themselves in pride.',
        r3: 'He is only a man in whom is a madness, so watch him for a while.',
        r4: "Forsake not your gods. Forsake not Wadd, nor Suwa', nor Yaghuth and Ya'uq and Nasr.",
        r5: 'The standing stones in the square are plain placeholders. The Quran names these idols but does not describe their form, so none is depicted.',
        r6: 'No-one of thy folk will believe save him who hath believed already.',
      },
    },
    construction: {
      title: 'Building the Ark',
      subtitle: 'Built under divine instruction',
      cues: {
        b1: 'Build the ship under Our eyes and by Our inspiration',
        b2: 'And We carried him upon a thing of planks and nails',
        b3: 'The Arabic word rendered “nails” (dusur) is understood by many commentators as nails; others understood it as the cords that bound the planks, or as the ship’s ribs.',
        b4: 'every time that chieftains of his people passed him, they made mock of him.',
        b5: 'And ye shall know to whom a punishment that will confound him cometh, and upon whom a lasting doom will fall.',
        b6: 'The Quran does not give the ark’s size or design. The form shown here follows the description in Genesis — the only ancient text that gives one. This is a choice made for the simulation, not a Quranic statement.',
        b7: 'The length of the ark shall be three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.',
        b8: 'God told Noah that when His command came, he was to bring into the ship pairs of every kind and his household — except the one against whom the word had already gone forth.',
      },
    },
    onset: {
      title: 'The Flood Begins',
      subtitle: 'Water from the sky and from the earth',
      cues: {
        o1: 'So he cried unto his Lord, saying: I am vanquished, so give help.',
        o2: 'My Lord! Help me because they deny me.',
        o3: 'Then opened We the gates of heaven with pouring water',
        o4: 'And caused the earth to gush forth springs, so that the waters met for a predestined purpose.',
        o5: 'when Our commandment came to pass and the oven gushed forth water',
        o6: 'Commentators differ on what “the oven” (al-tannūr) refers to; views include a literal oven, the face of the earth, the place where the water first burst out, and the break of dawn. Here it is shown as water bursting from the ground.',
        o7: 'The darkening storm, the springs and the speed at which the water rises are artistic depictions; the Quran does not describe them in this detail.',
      },
    },
    boarding: {
      title: 'Boarding the Ark',
      subtitle: 'In the name of God be its course and its mooring',
      cues: {
        e1: 'Load therein two of every kind, a pair (the male and female), and thy household, save him against whom the word hath gone forth already, and those who believe.',
        e2: 'And but a few were they who believed with him.',
        e3: 'Embark therein! In the name of Allah be its course and its mooring. Lo! my Lord is Forgiving, Merciful.',
        e4: 'The Quran does not list the animals or say how many people boarded; scholars have discussed what “two of every kind” includes. The few pairs shown are symbolic.',
        e5: 'And when thou art on board the ship, thou and whoso is with thee, then say: Praise be to Allah Who hath saved us from the wrongdoing folk!',
        e6: 'Out of respect, Prophet Noah is not depicted. People appear only as faceless silhouettes. The Quran does not list the animals; the ten kinds shown, two of each, are symbolic.',
      },
    },
    rising: {
      title: 'The Rising Waters',
      subtitle: 'Amid waves like mountains',
      cues: {
        g1: 'And it sailed with them amid waves like mountains',
        g6: 'The Quran does not describe life inside the ark. Here each pair has a room of its own on the middle storey, lit by lamps — an artistic depiction.',
        g2: 'That ran (upon the waters) in Our sight, as a reward for him who was rejected.',
        g3: 'and the flood engulfed them, for they were wrong-doers.',
        g4: 'Scholars have differed over whether the flood covered the whole earth or the land of Noah’s people. The simulation shows a single landscape and does not decide the question.',
        g5: 'The Quran describes waves “like mountains” but gives no measurements. The depth of the water and the height of the waves here are artistic.',
      },
    },
    son: {
      title: 'Noah and His Son',
      subtitle: 'The wave came in between them',
      cues: {
        s1: 'and Noah cried unto his son - and he was standing aloof - O my son! Come ride with us, and be not with the disbelievers.',
        s2: 'He said: I shall betake me to some mountain that will save me from the water.',
        s3: '(Noah) said: This day there is none that saveth from the commandment of Allah save him on whom He hath had mercy.',
        s4: 'And the wave came in between them, so he was among the drowned.',
        s5: 'The son is shown only as a distant silhouette. The hill, the distance and the wave are an artistic staging, not a record of how the moment looked.',
        s6: 'Afterwards Noah called upon his Lord concerning his son, and was answered. The verses that follow (11:45–47) can be read in the verse reader.',
      },
    },
    end: {
      title: 'The End of the Flood',
      subtitle: 'The sky clears and the waters subside',
      cues: {
        n1: 'In this reconstruction the waters keep rising until no mountain is left in sight: only water, waves and the ark. The Quran does not say how high the flood rose.',
        n2: 'The Quran describes the end of the flood in a single verse, as a command addressed to the earth and to the sky.',
        n3: 'And it was said: O earth! Swallow thy water and, O sky! be cleared of clouds!',
        n4: 'And the water was made to subside. And the commandment was fulfilled.',
        n5: 'How quickly the rain stops and the water recedes here is an artistic choice; the Quran gives no timescale.',
        n6: 'In the simulation, the ark now drifts toward the mountain on which the Quran says it came to rest.',
      },
    },
    judi: {
      title: 'Resting on al-Judi',
      subtitle: 'The ark comes to rest',
      cues: {
        j1: 'And it (the ship) came to rest upon (the mount) Al-Judi',
        j2: 'The Quran names al-Judi but does not describe it. Its location is debated; a common traditional identification is a mountain in the Jazira region of today’s south-eastern Turkey. The mountain shown here is invented.',
        j3: 'O Noah! Go thou down (from the mountain) with peace from Us and blessings upon thee and some nations (that will spring) from those with thee.',
        j4: 'My Lord! Cause me to land at a blessed landing-place, for Thou art Best of all who bring to land.',
        j5: 'And We rescued him and those with him in the ship, and made of it a portent for the peoples.',
        j6: 'And verily We left it as a token; but is there any that remembereth?',
        j7: 'How those in the ark came down from it is not described; the procession shown is an artistic depiction. This is the end of the guided journey — explore freely, or read the complete passages in the verse reader.',
      },
    },
  },

  objects: {
    settlement: {
      name: 'The settlement',
      sections: {
        a: 'The Quran says Noah was sent to his own people to warn them and to call them to serve God alone.',
        b: 'This town, and the ruins left after the flood, are an artistic reconstruction. The Quran does not describe where Noah’s people lived, what their buildings looked like, or how many they were.',
      },
    },
    plaza: {
      name: 'The gathering place',
      sections: {
        a: 'In Surah Nuh, Noah tells his Lord that he called his people night and day, aloud, in public and in private, urging them to seek their Lord’s pardon.',
        b: 'And lo! I have made public proclamation unto them, and I have appealed to them in private.',
        c: 'An open square is a plausible setting for a public call, but the Quran does not mention one.',
      },
    },
    idols: {
      name: 'Standing stones (the idols)',
      sections: {
        a: "Forsake not your gods. Forsake not Wadd, nor Suwa', nor Yaghuth and Ya'uq and Nasr.",
        b: 'A report attributed to Ibn ‘Abbas in Sahih al-Bukhari (no. 4920) says these were the names of righteous men among Noah’s people, whose images were later set up and, generations afterwards, worshipped.',
        c: 'These plain stones are placeholders. The Quran names the idols but does not describe their form, so no idol is depicted.',
      },
    },
    people: {
      name: 'The people of Noah',
      sections: {
        a: 'We see thee but a mortal like us',
        b: 'they thrust their fingers in their ears and cover themselves with their garments',
        c: 'People appear only as distant, faceless silhouettes. Their clothing and appearance are not known and are not depicted.',
      },
    },
    ark: {
      name: 'The ark',
      sections: {
        a: 'Build the ship under Our eyes and by Our inspiration',
        b: 'And We carried him upon a thing of planks and nails',
        c: 'and made of it a portent for the peoples.',
        d: 'The length of the ark shall be three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.',
        e: 'and shalt pitch it within and without with pitch.',
        f: 'A window shalt thou make to the ark, and in a cubit shalt thou finish it above; and the door of the ark shalt thou set in the side thereof',
        g: 'Taking a cubit as about 46 cm (18 inches), Genesis’ figures give roughly 137 × 23 × 14 metres; longer cubits give a somewhat larger ark. Some classical Muslim commentators relayed figures for the ark from earlier scriptures and early reports (isrāʼīliyyāt), with differing numbers; the Quran itself gives none.',
        h: 'The box-like form (the Hebrew word for the ark, tevah, means a box or chest), the flat roof walkway, the ramp and the scaffolding are artistic choices. The window is shown as a one-cubit gap running beneath the roof — one common reading of Genesis 6:16.',
      },
    },
    timber: {
      name: 'Timber',
      sections: {
        a: 'Make the ship under Our eyes and Our inspiration.',
        b: 'Make thee an ark of gopher wood',
        c: 'No one knows which tree “gopher wood” was: the Hebrew word occurs only in this verse. Cypress is a frequent suggestion. The Quran does not name the wood.',
        d: 'These logs, sawhorses and tools are an artistic reconstruction of ancient boat-building.',
      },
    },
    'planks-nails': {
      name: 'Planks and nails',
      sections: {
        a: 'And We carried him upon a thing of planks and nails',
        b: 'The Arabic word dusur is understood by many commentators as nails; others understood it as the cords that bound the planks together, or as the ship’s ribs.',
        c: 'The shape and material of the planks and fastenings shown here are artistic choices.',
      },
    },
    'ark-hold': {
      name: 'Inside the ark',
      sections: {
        a: 'Load therein two of every kind, a pair (the male and female), and thy household',
        b: 'In the name of Allah be its course and its mooring.',
        c: 'rooms shalt thou make in the ark',
        d: 'with lower, second, and third stories shalt thou make it.',
        e: 'Neither the Quran nor Genesis gives a layout. These ramps, rooms, posts and lamps — and the kinds of animals shown — are imagined.',
      },
    },
    springs: {
      name: 'Water from the ground',
      sections: {
        a: 'And caused the earth to gush forth springs, so that the waters met for a predestined purpose.',
        b: 'the oven gushed forth water',
        c: 'Commentators differ on what “the oven” (al-tannūr) refers to; views include a literal oven, the face of the earth, the place where the water first burst out, and the break of dawn.',
      },
    },
    rain: {
      name: 'Rain from the sky',
      sections: {
        a: 'Then opened We the gates of heaven with pouring water',
        b: 'Earlier, Noah had told his people that if they sought their Lord’s pardon, He would send them plentiful rain (71:10–11). Many readers note the contrast with the rain of the flood.',
        c: 'The strength of the storm, the lightning and their duration are artistic depictions.',
      },
    },
    floodwaters: {
      name: 'The floodwaters',
      sections: {
        a: 'And caused the earth to gush forth springs, so that the waters met for a predestined purpose.',
        b: 'And it sailed with them amid waves like mountains',
        c: 'Scholars have differed over whether the flood covered the whole earth or the land of Noah’s people; the Quran’s wording has been read both ways.',
        d: 'The depth of the water and the size of the waves in the simulation are artistic, not measurements.',
      },
    },
    boarding: {
      name: 'Those who boarded',
      sections: {
        a: 'And but a few were they who believed with him.',
        b: 'The Quran does not list the animals or give a number of people. Scholars have discussed what “two of every kind” includes.',
        c: 'People are shown only as faceless silhouettes, and the ten pairs of animals are symbolic. Prophet Noah is not depicted.',
      },
    },
    'son-hill': {
      name: 'The hill',
      sections: {
        a: 'He said: I shall betake me to some mountain that will save me from the water.',
        b: 'And the wave came in between them, so he was among the drowned.',
        c: 'The hill, its distance from the ark and the son’s silhouette are an artistic staging. The Quran does not name or describe the place.',
      },
    },
    'mount-judi': {
      name: 'Mount al-Judi',
      sections: {
        a: 'And it (the ship) came to rest upon (the mount) Al-Judi',
        b: 'The location of al-Judi is debated. A common traditional identification is a mountain in the Jazira region of today’s south-eastern Turkey; other locations have also been proposed.',
        c: 'This mountain is invented for the simulation and placed close by so that it can be seen. It does not reproduce any real mountain.',
      },
    },
  },
};

/**
 * English narrative content.
 *
 * IMPORTANT
 *  - 'quran' text must be a verbatim excerpt of the Pickthall translation of the
 *    referenced verse (tests/content.test.ts enforces this), including its
 *    punctuation; the matching Arabic comes from the verified Tanzil text.
 *  - 'summary' text only restates what the cited verse says, adding nothing.
 *  - 'hadith' text paraphrases a report and names its collection and number.
 *  - 'commentary' text says whose view it is (a commentator, the early biography).
 *  - 'history' text gives historical information about the places.
 *  - 'reconstruction' text describes an artistic choice made for this experience.
 *  - Never put words in the Prophet's mouth except as a paraphrase of a cited report.
 */
import type { ChapterId, ObjectId, SourceId, SourceKind } from '../../core/types';
import { SOURCES } from '../../content/sources';
import type { MakkahPlaceId } from '../../world/makkahPlaces';
import type { WayPlaceId } from '../../world/places';
import { makkahPlaces } from './makkahPlaces';
import { wayPlaces } from './places';

export interface ChapterText {
  title: string;
  subtitle: string;
  /** Short name of the place or moment, for the journey bar. */
  short: string;
  cues: Record<string, string>;
}

export interface ObjectText {
  name: string;
  sections: Record<string, string>;
}

export interface SourceText {
  /** Short citation, e.g. "Sahih al-Bukhari 3887". */
  cite: string;
  /** What the source is / who narrates the report. */
  detail: string;
}

export interface ContentStrings {
  sourceKinds: Record<SourceKind, { label: string; description: string }>;
  /**
   * The seven phrases of 17:1 in the companion text, in the order of the Arabic
   * (src/content/quran PHRASES). English: Pickthall; Kurdish: Hevi. Arabic shows
   * the Quran phrase itself, so its entries are the Quran words (Simple spelling).
   */
  phrases: readonly string[];
  /** Citation and description of every non-Quranic source (see src/content/sources.ts). */
  sources: Record<SourceId, SourceText>;
  chapters: Record<ChapterId, ChapterText>;
  objects: Record<ObjectId, ObjectText>;
  /** Towns, seas and lands on the way: name, note and sources. */
  way: Readonly<Record<WayPlaceId, readonly [name: string, note: string, sources?: readonly SourceId[]]>>;
  /** The places on the map of Makkah: name and note. */
  makkah: Readonly<Record<MakkahPlaceId, readonly [name: string, note: string]>>;
}

/** Pickthall's words for each phrase of 17:1 (verbatim; kept in step with PHRASES in src/content/quran). */
const PHRASES_EN: readonly string[] = [
  'Glorified be He Who carried His servant',
  'by night',
  'from the Inviolable Place of Worship',
  'to the Far distant place of worship',
  'the neighbourhood whereof We have blessed',
  'that We might show him of Our tokens!',
  'Lo! He, only He, is the Hearer, the Seer.',
];

const LIGHT_NOTE =
  'The soft light is a symbol chosen for this website. It is not a portrait, it has no face or bodily features, and it is not a claim that verse 17:1 describes the Prophet as light — the verse does not say so.';

const AQSA_HISTORY =
  'Around 620 CE the great walled platform in Jerusalem stood largely empty and in ruins. No mosque building stood there yet: after 638 CE a simple mosque was built on it; the Dome of the Rock was completed in 691–692 CE (72 AH, by its own inscription); and the first large al-Aqsa Mosque followed in the early 8th century.';

export const content: ContentStrings = {
  way: wayPlaces,
  makkah: makkahPlaces,
  phrases: PHRASES_EN,
  sources: Object.fromEntries(Object.entries(SOURCES).map(([id, s]) => [id, { cite: s.cite, detail: s.detail }])) as Record<SourceId, SourceText>,
  sourceKinds: {
    quran: {
      label: 'Quran',
      description: 'The words of the verse: Arabic from the verified Tanzil text, English from Pickthall’s translation, quoted word for word, with the verse reference.',
    },
    summary: {
      label: 'What the verse says',
      description: 'A plain restatement of the cited verse, adding nothing to it.',
    },
    hadith: {
      label: 'Hadith',
      description: 'A paraphrase of a report in a hadith collection, cited by collection and number. Not part of the verse.',
    },
    commentary: {
      label: 'Commentary',
      description: 'The view of a named Quran commentator, or a report from the early biography of the Prophet (sira). Not part of the verse.',
    },
    history: {
      label: 'History',
      description: 'Historical and archaeological information about the places. Not part of the verse.',
    },
    reconstruction: {
      label: 'Artistic reconstruction',
      description: 'A choice made for this experience — landscape, buildings, light, sky and sound — not a record of the event.',
    },
  },

  chapters: {
    makkah: {
      title: 'The Night in Makkah',
      subtitle: 'Glorified be He Who carried His servant',
      short: 'Makkah',
      cues: {
        m1: 'Makkah by night, around the year 620 CE. The valley, the houses and the sanctuary are an artistic reconstruction; the verse does not describe them.',
        m2: 'Glorified be He Who carried His servant',
        m3: 'The verse opens by glorifying Allah and presents the journey as His act: He carried His servant. It does not name the servant.',
        m4: 'The hadith narrate the journey in the Prophet Muhammad’s own words. In Sahih al-Bukhari 3887 the night began while he lay in al-Hatim (al-Hijr), beside the Kaaba; in Sahih al-Bukhari 349, in his house in Makkah.',
        m5: LIGHT_NOTE,
      },
    },
    departure: {
      title: 'From the Inviolable Place of Worship',
      subtitle: 'al-Masjid al-Haram',
      short: 'Departure',
      cues: {
        d1: 'from the Inviolable Place of Worship',
        d2: 'In the Prophet’s time the Sacred Mosque was the open ground around the Kaaba, closely ringed by houses. Its first wall is attributed to the caliph Umar, in 17 AH (638 CE).',
        d3: 'Al-Tabari records the different reports of where the journey began — the sanctuary itself or a house in Makkah. Commentators note that the whole sacred precinct can be called al-Masjid al-Haram.',
        d4: 'The hadith (Sahih al-Bukhari 3887, Sahih Muslim 162a) describe al-Buraq, a white riding animal larger than a donkey and smaller than a mule, whose stride reached as far as it could see. It is not shown here.',
        d5: 'The light rising from al-Hijr is a quiet symbol of the journey’s beginning — not a depiction of how it happened.',
      },
    },
    journey: {
      title: 'By Night',
      subtitle: 'The journey',
      short: 'By night',
      cues: {
        n1: 'by night',
        n2: 'The verb asrā already means “to make travel by night”. Al-Zamakhshari explains that the added word laylan, “by night”, in the indefinite, shows that the journey took only part of one night.',
        n3: 'Makkah and Jerusalem lie about 1,240 km apart in a straight line, across mountains, lava fields and desert.',
        n4: 'In Ibn Ishaq’s early biography of the Prophet, the Quraysh object that a caravan needed a month to reach Syria and a month to return — and he spoke of a single night.',
        nyathrib: 'Yathrib, which later became Madinah: in those years not one walled city, but quarters, tower-houses and palm groves scattered between fields of lava, with Mount Uhud to the north.',
        nhijr: 'Al-Hijr: tombs cut into the rock about six centuries earlier, and no living town any more. Tradition knows it as the land of Thamud, who carved dwellings from the mountains (Quran 15:80–84).',
        ntayma: 'Tayma, one of the walled oases on the caravan roads of northern Arabia.',
        nstops: 'A report in Sunan al-Nasaʾi (450) tells of stops at Taybah, Mount Sinai and Bethlehem. Ibn Kathir finds much in it strange and rejected, so no stop is shown here.',
        nsham: 'Beyond the Gulf of Ayla begins Bilad al-Sham, with towns such as Maʿan, Madaba and Bosra. Around 620 CE it was under Persian rule.',
        n5: 'The towns, seas and mountains below are at their true positions, with heights taken from real elevations — but compressed about a hundredfold. No report says that he passed over each of them.',
        n6: 'The verse gives the journey’s time — by night — and its two places. It says nothing about the way between them.',
      },
    },
    aqsa: {
      title: 'To the Far Distant Place of Worship',
      subtitle: 'al-Masjid al-Aqsa',
      short: 'al-Aqsa',
      cues: {
        a1: 'to the Far distant place of worship',
        a2: 'Muslim commentators such as al-Tabari and Ibn Kathir identify al-Masjid al-Aqsa, “the farthest place of worship”, with the sanctuary of Jerusalem (Bayt al-Maqdis), as the hadith describing the journey do.',
        a3: 'Around 620 CE the great platform stood largely empty and in ruins. No mosque building stood there yet: the Dome of the Rock was completed in 691–692 CE, and the first large al-Aqsa Mosque followed in the early 8th century.',
        a4: 'In Sahih Muslim 162a the Prophet relates that he tethered his mount at the ring used by the prophets and prayed two units of prayer in the mosque. Sahih Muslim 172 relates that he saw the earlier prophets at prayer and led them.',
        a5: 'Sahih al-Bukhari 4709 relates that at Jerusalem he was offered a cup of wine and a cup of milk, and chose the milk; Gabriel said he had been guided to the natural way (al-fitra).',
      },
    },
    blessed: {
      title: 'Whose Surroundings We Have Blessed',
      subtitle: 'The blessed land',
      short: 'Blessed land',
      cues: {
        b1: 'the neighbourhood whereof We have blessed',
        b2: 'Al-Tabari explains this blessing as given to the people who live around it — in their livelihood, their crops and their trees.',
        b3: 'Ibn Kathir describes Jerusalem as the home of the prophets from the time of Abraham.',
        b4: 'Olive groves cover the hills here as an image of that blessing. The trees, hills and city are an artistic reconstruction.',
        b5: 'The verse says that Allah blessed the surroundings of the Far Mosque. It does not list the blessings.',
      },
    },
    signs: {
      title: 'That We Might Show Him of Our Tokens',
      subtitle: 'The signs',
      short: 'The signs',
      cues: {
        s1: 'that We might show him of Our tokens!',
        s2: 'The verse gives the purpose of the journey: to show him some of Allah’s signs (āyāt). It does not say what they were.',
        s3: 'The hadith go on to describe an ascent through the seven heavens (al-Miʿraj): the Prophet greets earlier prophets, is taken to the Lote Tree of the utmost boundary, and the daily prayers are enjoined — in the end, five (Sahih al-Bukhari 3887, 349).',
        s4: 'By the lote-tree of the utmost boundary,',
        s5: 'That line is from another surah, An-Najm (53:13–18), not from 17:1. Many commentators connect those verses with the night of the ascension, as does the report in Sahih Muslim 173.',
        s6: 'The sky shown is the ordinary night sky. No image here represents the heavens or what the hadith describe.',
      },
    },
    return: {
      title: 'The Hearer, the Seer',
      subtitle: 'Back in Makkah before dawn',
      short: 'Return',
      cues: {
        r1: 'In Ibn Ishaq’s early biography, the Prophet is back in Makkah before morning and tells the people of his journey.',
        r2: 'In Sahih al-Bukhari 3886 he relates that when the Quraysh disbelieved him, Allah displayed Jerusalem before him, and he described it to them while looking at it.',
        r3: 'In Ibn Ishaq’s biography, Abu Bakr affirms the account at once, and is remembered as al-Siddiq — “the one who affirms the truth”.',
        r4: 'Lo! He, only He, is the Hearer, the Seer.',
        r5: 'The verse names the start and the end of the journey, its time and its purpose, and closes by naming Allah the Hearer, the Seer.',
        r6: 'Dawn comes to Makkah. What happened that night is known through the verse and the reports; this experience is a reflection on them, not a record.',
      },
    },
  },

  objects: {
    kaaba: {
      name: 'The Kaaba',
      sections: {
        history: 'The Kaaba stands at the centre of the sanctuary. Islamic sources relate that the Quraysh rebuilt it a few years before the Prophet’s mission, around 605 CE, leaving part of its original foundation outside — the ground enclosed by the low wall of al-Hijr.',
        start: 'In Sahih al-Bukhari 3887 the Prophet relates that the night of the journey began while he lay in al-Hatim, beside the Kaaba.',
        shown: 'Its size, its dark cloth covering and its door raised above the ground are shown simply. The covering’s colour and pattern changed over the centuries; the gold-embroidered band seen today is much later.',
      },
    },
    hijr: {
      name: 'al-Hijr (al-Hatim)',
      sections: {
        report: 'In Sahih al-Bukhari 3887 the Prophet says the night began while he was lying in al-Hatim or al-Hijr. In Sahih al-Bukhari 349 he says the roof of his house in Makkah was opened. Both are cited; the light is placed here because of the first.',
        history: 'The low semicircular wall beside the Kaaba marks ground that belonged to its original foundation but was left outside when the Quraysh rebuilt it.',
        shown: 'The wall’s height and thickness are a reconstruction.',
      },
    },
    zamzam: {
      name: 'The well of Zamzam',
      sections: {
        report: 'In Sahih al-Bukhari 349, narrated by Abu Dharr, the Prophet relates that before he was taken up, his chest was opened, washed with Zamzam water and filled with wisdom and faith.',
        history: 'The well lies a short distance east of the Kaaba. Its stone curb and simple wooden frame here are a reconstruction.',
      },
    },
    sanctuary: {
      name: 'al-Masjid al-Haram — the Sacred Mosque',
      sections: {
        verse: 'from the Inviolable Place of Worship',
        history: 'In the Prophet’s time the sanctuary was the open ground around the Kaaba, closely surrounded by houses. Its first wall is attributed to the caliph Umar, who enlarged it in 17 AH (638 CE); the colonnades of later centuries did not exist.',
        commentary: 'Al-Tabari records the different reports of where the journey began. Commentators note that the whole sacred precinct of Makkah can be called al-Masjid al-Haram.',
        shown: 'Several features of the time are left out — among them the idols that Islamic sources say stood around the Kaaba until the conquest of Makkah in 630 CE — and no people are shown.',
      },
    },
    makkah: {
      name: 'Makkah',
      sections: {
        history: 'Makkah lies in a narrow, dry valley among granite mountains, with Abu Qubays to the east of the sanctuary. Around 620 CE it was a town of the Quraysh, living by trade and by the pilgrimage to the Kaaba.',
        date: 'The Quran does not date the journey. Ibn Ishaq places it in Makkah, before the emigration to Madinah; later scholars give different dates. The 27th of Rajab is widely commemorated, but it is one view among several.',
        shown: 'The mountains, valleys, houses, tents, yards and markets stand where Binimad Al-Ateeqi’s map of Makkah around 600 CE shows them, traced from it one by one. Their height, look and the lamps are an artistic reconstruction.',
      },
    },
    'night-sky': {
      name: 'The night sky',
      sections: {
        verse: 'by night',
        summary: 'The verse says the journey was by night. It does not describe the sky, the moon or the stars of that night.',
        shown: 'The stars are the real ones, placed as they stood around 620 CE, and they turn slowly as the hours pass. Which of them are in the sky, and the moon’s phase and course, are an artistic choice, not a claim about that night.',
      },
    },
    light: {
      name: 'About this light',
      sections: {
        symbol: 'This soft light is a respectful symbol chosen for this website. It marks where the journey is in the scene without depicting the Prophet: it has no face and no bodily features.',
        verse: 'Verse 17:1 calls him “His servant” and does not describe his appearance. The light is not a claim that the verse describes him as light.',
        choice: 'Its brightness, colour and movement are artistic. In Settings you can show it only as a small point of light.',
      },
    },
    journey: {
      name: 'The journey by night',
      sections: {
        verse: 'Glorified be He Who carried His servant by night',
        awake: 'In Sahih al-Bukhari 3888, Ibn Abbas, explaining verse 17:60, says that the sights shown to the Prophet on the night he was taken to Jerusalem were actual sights, not dreams.',
        views: 'Most Muslim scholars hold that the journey was made in body and spirit, while awake. Ibn Ishaq’s biography also records the view of some early Muslims that it was a vision.',
        shown: 'The path of light, its height and its course are symbolic. Distances are compressed about a hundredfold.',
      },
    },
    desert: {
      name: 'The way north',
      sections: {
        history: 'Between Makkah and Jerusalem lie the mountains of the Hijaz, wide lava fields, deserts and steppe — about 1,240 km in a straight line.',
        caravan: 'In Ibn Ishaq’s biography the Quraysh say a caravan needed a month to reach Syria and a month to return.',
        shown: 'The mountains, seas and towns are at their real positions, compressed about a hundredfold; their buildings are a reconstruction. The knoll you stand on, east of Tayma, is invented.',
      },
    },
    aqsa: {
      name: 'al-Masjid al-Aqsa — the Far Mosque',
      sections: {
        verse: 'to the Far distant place of worship',
        identity: 'Commentators such as al-Tabari and Ibn Kathir identify al-Masjid al-Aqsa with the sanctuary of Jerusalem, Bayt al-Maqdis. The word masjid means a place of prostration; it does not imply a building.',
        history: AQSA_HISTORY,
        prayer: 'In Sahih Muslim 162a the Prophet relates that he tethered his mount at the ring used by the prophets and prayed two units of prayer in the mosque; in Sahih Muslim 172, that he led the earlier prophets in prayer.',
        shown: 'The walls, ruins, scrub and gateway are an artistic reconstruction of the platform’s state around 620 CE. Where exactly he prayed is not marked.',
      },
    },
    rock: {
      name: 'The rock',
      sections: {
        history: 'A natural outcrop of bedrock near the centre of the platform. The Dome of the Rock was built over it, completed in 691–692 CE.',
        tradition: 'Later Muslim tradition associates the rock with the ascension. The hadith cited here (Sahih al-Bukhari 3887, Sahih Muslim 162a) do not name the place from which it began.',
      },
    },
    jerusalem: {
      name: 'Jerusalem around 620 CE',
      sections: {
        history: 'Jerusalem was then a walled city of churches, monasteries and houses. The Sasanian Persians had taken it in 614 CE; the Byzantine emperor Heraclius regained it around 630 CE.',
        described: 'In Sahih al-Bukhari 3886 the Prophet relates that when the Quraysh disbelieved him, Allah displayed Jerusalem before him and he described it to them.',
        shown: 'The houses, the generic churches and the city wall are an artistic reconstruction; no building copies a real one.',
      },
    },
    olives: {
      name: 'The blessed surroundings',
      sections: {
        verse: 'the neighbourhood whereof We have blessed',
        tabari: 'Al-Tabari explains the blessing as given to the people around it, in their livelihood, crops and trees.',
        ibnKathir: 'Ibn Kathir describes Jerusalem as the home of the prophets from the time of Abraham.',
        shown: 'The olive groves on the Mount of Olives and in the valleys are an image of that blessing; their extent is artistic.',
      },
    },
    'later-buildings': {
      name: 'Built later (outlines)',
      sections: {
        history: 'These outlines show buildings that stand on the platform today but did not exist on the night of the journey: the Dome of the Rock, completed in 691–692 CE under the Umayyad caliph Abd al-Malik, and the al-Aqsa Mosque, first built on a large scale in the early 8th century.',
        shown: 'Shown only as faint outlines with approximate sizes, to help you find your way. Turn them off in Settings.',
      },
    },
    ascension: {
      name: 'The ascension (al-Miʿraj)',
      sections: {
        verse: 'that We might show him of Our tokens!',
        miraj: 'The hadith (Sahih al-Bukhari 3887, Sahih Muslim 162a, Sahih al-Bukhari 349) describe an ascent through the seven heavens: at each, the Prophet greets earlier prophets; he is taken to the Lote Tree of the utmost boundary; and the daily prayers are enjoined, fifty reduced to five.',
        najm: 'Verily he saw one of the greater revelations of his Lord.',
        connection: 'That is verse 53:18, from Surat An-Najm — not from 17:1. Many commentators connect 53:13–18 with the night of the ascension, as does Sahih Muslim 173 for the Lote Tree. Aisha reported that the Prophet explained what he saw in 53:13 as the angel Gabriel in his true form (Sahih Muslim 177a).',
        shown: 'Nothing here depicts the heavens. The rising light and the ordinary night sky are symbols only.',
      },
    },
  },
};

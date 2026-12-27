import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in the Quran (always with references);
 *  interpretation — an interpretation or a view of commentators;
 *  tradition — a hadith report, the Bible's Book of Jonah or another later source;
 *  artistic — made for this experience.
 * Text in double quotation marks in a Quranic statement is verbatim Pickthall
 * (1930) of the cited verse (checked by tests/content.test.ts).
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  yunus: {
    title: 'Yunus (Jonah) in the Quran',
    summary:
      'Yunus is one of the prophets named in the Quran; surah 10 bears his name. He is also called Dhu’n-Nun and “him of the fish”.',
    role: 'He is never depicted. A soft light stands for him throughout the experience.',
    statements: [
      { kind: 'quran', text: 'He was one of the messengers: “And lo! Jonah verily was of those sent (to warn)”.', refs: ['37:139'] },
      { kind: 'quran', text: 'He is named among those to whom God gave revelation, with Noah, Abraham, Jesus, Job, Aaron and Solomon.', refs: ['4:163'] },
      { kind: 'quran', text: 'He is named with Ishmael, Elisha and Lot: “Each one (of them) did We prefer above (Our) creatures”.', refs: ['6:86'] },
      { kind: 'quran', text: 'He is called Dhu’n-Nun and “him of the fish”.', refs: ['21:87', '68:48'] },
      { kind: 'interpretation', text: 'Nun is an Arabic word for a large fish; Dhu’n-Nun means ‘the one of the fish’.' },
      {
        kind: 'tradition',
        text: 'Hadith name him Yunus ibn Matta (for example in Sahih al-Bukhari); the Bible calls him Jonah son of Amittai (Jonah 1:1; 2 Kings 14:25).',
      },
      { kind: 'artistic', text: 'He is represented only by a symbolic light; nothing about his appearance is shown or implied.' },
    ],
    refs: ['37:139-148', '4:163', '6:86', '21:87-88', '68:48-50', '10:98'],
  },
  town: {
    title: 'His people and their town',
    summary: 'The people to whom Yunus was sent — “a hundred thousand (folk) or more” — who believed and were spared.',
    role: 'Seen from the sea at dusk at the beginning, and from the shore at the end.',
    statements: [
      {
        kind: 'quran',
        text: 'His people are the community the Quran names as having believed in time: “When they believed We drew off from them the torment of disgrace in the life of the world and gave them comfort for a while”.',
        refs: ['10:98'],
      },
      {
        kind: 'quran',
        text: '“And We sent him to a hundred thousand (folk) or more” — “And they believed, therefor We gave them comfort for a while”.',
        refs: ['37:147-148'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators differ on whether 37:147 describes his first mission or his return to the same people after his deliverance; many hold that he returned to them.',
      },
      {
        kind: 'tradition',
        text: 'Islamic tradition and the Bible place his town at Nineveh, near today’s Mosul in northern Iraq (Jonah 1:2; 3:3). The Quran does not name it.',
      },
      { kind: 'artistic', text: 'The town, its houses, lamps, harbour and jetty are invented; its real size and form are not known.' },
    ],
    refs: ['10:98', '37:147-148'],
  },
  ship: {
    title: 'The laden ship',
    summary: 'Al-fulk al-mashhun — “the laden ship” to which Yunus fled.',
    role: 'Carries him from the harbour into the night sea.',
    statements: [
      { kind: 'quran', text: 'He “fled unto the laden ship”.', refs: ['37:140'] },
      {
        kind: 'interpretation',
        text: 'Al-mashhun means filled or loaded to capacity. The verb abaqa, rendered ‘fled’, is used of a servant who runs away from his master; commentators see in it his leaving without God’s permission.',
      },
      { kind: 'tradition', text: 'The Book of Jonah says he boarded a ship at Joppa (Jaffa) bound for Tarshish (Jonah 1:3).' },
      {
        kind: 'artistic',
        text: 'The vessel is a generic reconstruction of an ancient merchant ship — rounded hull, one square sail, steering oars, jars and bales — not a model of any particular ship.',
      },
    ],
    refs: ['37:140-141'],
  },
  lots: {
    title: 'The drawing of lots',
    summary: 'On board, lots were drawn and Yunus was among those who lost.',
    role: 'The sailors’ silhouettes gather around the mast; the light is among them.',
    statements: [
      { kind: 'quran', text: '“And then drew lots and was of those rejected”.', refs: ['37:141'] },
      {
        kind: 'interpretation',
        text: 'Saham means to cast lots; al-mudhadin are those who lost, whose lot came out (Pickthall: ‘rejected’). Commentators explain that the overloaded ship was in danger and the lots decided who would leave it.',
      },
      { kind: 'tradition', text: 'In the Book of Jonah the sailors cast lots to learn who had brought the storm upon them, and the lot fell on Jonah (Jonah 1:7).' },
      {
        kind: 'artistic',
        text: 'How the lots were drawn, the number of people aboard and their gathering are not described; the scene is a restrained reconstruction.',
      },
    ],
    refs: ['37:141'],
  },
  sea: {
    title: 'The sea at night',
    summary: 'The deep, dark sea that Yunus entered from the ship.',
    role: 'The second of the darknesses in the common interpretation of 21:87.',
    statements: [
      { kind: 'quran', text: 'He cried out “in the darkness” — al-zulumat, a plural.', refs: ['21:87'] },
      {
        kind: 'interpretation',
        text: 'Commentators, reporting from Ibn Mas‘ud and Ibn ‘Abbas, count the darkness of the sea as one of three, with the darkness of the night and of the belly of the fish.',
      },
      { kind: 'tradition', text: 'The Book of Jonah describes a great storm sent upon the sea (Jonah 1:4); the Quran mentions no storm.' },
      { kind: 'artistic', text: 'The sea, its swell, the moon and the night are artistic. The Quran gives no time of day.' },
    ],
    refs: ['21:87'],
  },
  fish: {
    title: 'The great fish',
    summary: 'Al-hut — the fish that swallowed Yunus.',
    role: 'Carries him through the deep; within it is the first of the darknesses.',
    statements: [
      { kind: 'quran', text: '“And the fish swallowed him while he was blameworthy”.', refs: ['37:142'] },
      { kind: 'quran', text: 'He is called “him of the fish” (sahib al-hut).', refs: ['68:48'] },
      { kind: 'quran', text: 'Had he not glorified God, “He would have tarried in its belly till the day when they are raised”.', refs: ['37:143-144'] },
      {
        kind: 'interpretation',
        text: 'Al-hut means a fish, and is used also for very large sea creatures. Commentators did not agree on its kind; many speak simply of a great fish or a whale.',
      },
      {
        kind: 'tradition',
        text: 'The Book of Jonah speaks of a ‘great fish’ appointed by God, and of three days and three nights within it (Jonah 1:17). The Quran gives no duration.',
      },
      {
        kind: 'artistic',
        text: 'The whale-like form, its size (about 30 metres), colour and movements are artistic choices, shown calmly and without teeth or graphic detail.',
      },
    ],
    refs: ['37:142-144', '68:48'],
  },
  light: {
    title: 'The symbolic light',
    summary: 'A soft golden-white light that stands for Yunus in this experience.',
    role: 'Lets you follow him without depicting him.',
    statements: [
      {
        kind: 'artistic',
        text: 'The light is a symbol chosen for this experience. It has no face, body or physical detail, and it is not a description of how he looked.',
      },
      { kind: 'artistic', text: 'The Quran does not say that Yunus gave off light, and nothing here suggests that he did.' },
      {
        kind: 'artistic',
        text: 'Its brightness changes only to carry the mood of the account — dimmer in distress, warmer after the supplication. These changes are not miracles.',
      },
      {
        kind: 'quran',
        text: 'What the Quran says about him in this account is brief: he was a messenger, he called out from the darkness, and he was heard and saved.',
        refs: ['37:139', '21:87', '21:88'],
      },
    ],
    refs: ['37:139', '21:87-88'],
  },
  darkness: {
    title: 'Within the darkness',
    summary: 'An enclosed, dark space that represents the belly of the fish.',
    role: 'Where the supplication is shown. In free exploration you can enter it.',
    statements: [
      { kind: 'quran', text: 'He cried out within “the darkness” — the plural al-zulumat.', refs: ['21:87'] },
      {
        kind: 'quran',
        text: 'Had he not been among those who glorify God, he would have remained “in its belly till the day when they are raised”.',
        refs: ['37:143-144'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators, reporting from Ibn Mas‘ud and Ibn ‘Abbas (in the commentaries of al-Tabari and Ibn Kathir), explain the darknesses as the belly of the fish, the sea and the night.',
      },
      {
        kind: 'artistic',
        text: 'The space is abstract: dark, soft folds lit only by the light. It is not an anatomical model and is kept free of any graphic detail.',
      },
    ],
    refs: ['21:87', '37:143-144'],
  },
  supplication: {
    title: 'The supplication',
    summary: 'Lā ilāha illā anta, subḥānaka, innī kuntu mina ẓ-ẓālimīn — the words with which Yunus called out from the darkness.',
    role: 'The heart of the account; shown in Arabic with a translation and word-by-word meanings.',
    statements: [
      { kind: 'quran', text: 'From the darkness he called: “There is no Allah save Thee. Be Thou Glorified! Lo! I have been a wrong-doer.”', refs: ['21:87'] },
      { kind: 'quran', text: '“Then we heard his prayer and saved him from the anguish. Thus we save believers.”', refs: ['21:88'] },
      { kind: 'quran', text: 'His glorification of God is given as the reason he did not remain within the fish.', refs: ['37:143-144'] },
      {
        kind: 'interpretation',
        text: 'The supplication is often described as joining three things: tawhid (there is no deity but God), tasbih (declaring God far above any fault) and the admission of one’s own wrong.',
      },
      {
        kind: 'tradition',
        text: 'A hadith in Jami‘ at-Tirmidhi (no. 3505), narrated by Sa‘d ibn Abi Waqqas, calls these words the supplication of Dhu’n-Nun in the belly of the fish, and says that a Muslim who calls on God with them for anything is answered. Al-Albani and Ahmad Shakir graded it sahih. It is a hadith report, not a verse of the Quran.',
      },
      { kind: 'artistic', text: 'The way the text appears, its timing and the warming of the light are presentation choices.' },
    ],
    refs: ['21:87-88', '37:143-144'],
  },
  shore: {
    title: 'The bare shore',
    summary: 'Al-‘ara’ — open, bare land, where Yunus was cast up while he was ill.',
    role: 'The place of his deliverance and recovery.',
    statements: [
      { kind: 'quran', text: '“Then We cast him on a desert shore while he was sick”.', refs: ['37:145'] },
      {
        kind: 'quran',
        text: 'Had his Lord’s favour not reached him, “he surely had been cast into the wilderness while he was reprobate”.',
        refs: ['68:49'],
      },
      {
        kind: 'interpretation',
        text: 'Al-‘ara’ is open land without trees, buildings or shade. Some commentators, citing Ibn Mas‘ud, likened his weakness to that of a featherless chick — an image, not a statement of the Quran.',
      },
      { kind: 'tradition', text: 'The Book of Jonah says the fish brought him out onto dry land (Jonah 2:10).' },
      {
        kind: 'artistic',
        text: 'The coast, the dunes, the rocks and the dawn are artistic. How he came onto the shore is not described and is not shown.',
      },
    ],
    refs: ['37:145-146', '68:49-50'],
  },
  gourd: {
    title: 'The gourd plant',
    summary: 'Yaqtin — the plant that God caused to grow over Yunus on the shore.',
    role: 'Grows over the resting light at dawn.',
    statements: [
      { kind: 'quran', text: '“And We caused a tree of gourd to grow above him”.', refs: ['37:146'] },
      {
        kind: 'interpretation',
        text: 'Commentators generally identify yaqtin as the gourd (dubba’ or qar‘), a plant that spreads along the ground; some say it is any plant without a trunk. Its broad leaves would give shade on bare land.',
      },
      {
        kind: 'tradition',
        text: 'The Book of Jonah tells of a plant (qiqayon) that grew to shade Jonah — in a different episode, after Nineveh repented (Jonah 4:6).',
      },
      { kind: 'artistic', text: 'The plant’s shape, size and flowers, and the way it grows here, are reconstructed.' },
    ],
    refs: ['37:146'],
  },
  companion: {
    title: '“Him of the fish” (68:48–50)',
    summary: 'Surah Al-Qalam refers to Yunus as the companion of the fish, in counsel to the Prophet Muhammad.',
    role: 'Part of the reflection at the end of the account.',
    statements: [
      { kind: 'quran', text: '“But wait thou for thy Lord\'s decree, and be not like him of the fish, who cried out in despair.”', refs: ['68:48'] },
      {
        kind: 'quran',
        text: '“Had it not been that favour from his Lord had reached him he surely had been cast into the wilderness while he was reprobate.”',
        refs: ['68:49'],
      },
      { kind: 'quran', text: '“But his Lord chose him and placed him among the righteous.”', refs: ['68:50'] },
      {
        kind: 'interpretation',
        text: 'Commentators read maktum (‘in despair’, filled with grief) as describing his call from within the fish, and the verses as a counsel to patience.',
      },
      { kind: 'artistic', text: 'No scene is staged for these verses; they are read in the final chapter.' },
    ],
    refs: ['68:48-50'],
  },
};

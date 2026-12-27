import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verses and cites them, but it is NOT a translation. Text in
 * double quotation marks is quoted verbatim from Pickthall's translation of
 * the cited verse. No dialogue is invented for anyone. Claims of the later
 * historical accounts are always introduced as such.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-house': {
    title: 'The Sacred House',
    subtitle: 'The valley of Makkah before the event',
    narration: [
      'Surah Al-Fil, the 105th surah of the Quran, opens with a question: “Hast thou not seen how thy Lord dealt with the owners of the Elephant?” (105:1). Its five verses are the source this experience follows.',
      'The surah does not name the army, its leader, the year or the place. Those details come from later historical accounts; here they are always labelled as tradition, never presented as the words of the Quran.',
      'Elsewhere the Quran speaks of the Ka’bah as “the Sacred House” (5:97), of “the first Sanctuary appointed for mankind” at Becca (3:96), and of Abraham settling some of his descendants in “an uncultivable valley” beside it (14:37).',
      'The valley, its dwellings, the mountains and the House as you see them are an artistic reconstruction. The House’s exact form in the sixth century is not known in detail; it is shown simply, as a plain cube under a dark covering.',
    ],
  },
  'the-army': {
    title: 'The army appears',
    subtitle: 'The owners of the Elephant',
    narration: [
      'The Quran calls them “the owners of the Elephant” (105:1) and says nothing more about who they were, where they came from or how many they were.',
      'Later historical sources, such as the biography of the Prophet by Ibn Ishaq, identify them with the army of Abraha, the Abyssinian (Aksumite) ruler of Yemen, marching on Makkah in what came to be called the Year of the Elephant. This identification is traditional; the surah itself does not supply it.',
      'According to those accounts, Abraha set out to destroy the Ka’bah and brought one elephant or several with his army — the reports differ. The size of the army is not reliably known.',
      'The encampment, the formations, the standards and the numbers of soldiers and elephants shown here are an artistic reconstruction, meant only to convey a sense of scale.',
    ],
  },
  'the-advance': {
    title: 'The advance towards the House',
    subtitle: 'Their stratagem',
    narration: [
      'In this reconstruction the army moves west through the valleys towards Makkah, with the elephants at its head. The route and the distances are imagined and shortened.',
      'The traditional accounts say that the people of Makkah could not resist such a force and withdrew to the mountains around the valley. They are shown here as distant silhouettes watching from a mountainside.',
      'Those accounts also relate that when the elephant was turned towards Makkah it knelt and would not go on, though it rose and walked when turned in other directions. This is a later report, not a statement of the Quran, and it is shown here as such.',
      'The Quran asks: “Did He not bring their stratagem to naught” (105:2). Whatever the army intended, the surah says it came to nothing.',
    ],
  },
  'the-birds': {
    title: 'Birds in flocks',
    subtitle: 'Sent against them',
    narration: [
      'The Quran says: “And send against them swarms of flying creatures” (105:3). The Arabic ṭayran abābīl is generally understood as birds coming in flocks, group after group.',
      'The surah does not say what kind of birds they were, how many there were or how they flew. Commentators describe them in different ways; their species is not known.',
      'Some traditional reports say the birds came from the direction of the sea, and that each carried three small stones — one in its beak and two in its feet. These details are not in the Quran.',
      'Everything about the birds shown here — their size, colour, number and paths, and the stones they carry — is an artistic reconstruction.',
    ],
  },
  'the-stones': {
    title: 'Stones of baked clay',
    subtitle: 'The stratagem brought to naught',
    narration: [
      '“Which pelted them with stones of baked clay” (105:4). Most commentators explain the word sijjīl as clay hardened like fired brick. The Quran does not describe the size of the stones or how they struck.',
      'In this visualisation the stones fall from the circling flocks and the army falls into disorder. It is shown from a distance and without graphic detail, and it does not attempt to reconstruct the physical mechanics of the event.',
      'Later accounts say the army fled back the way it had come, and that Abraha himself was struck and died on the journey home. These are traditional reports.',
      'In the traditional accounts all of this happened outside Makkah, before the army reached the sanctuary. The Sacred House was not harmed.',
    ],
  },
  'the-aftermath': {
    title: 'Like green crops devoured',
    subtitle: 'The end of the army',
    narration: [
      'The surah ends: “And made them like green crops devoured (by cattle)?” (105:5).',
      'The Arabic ʿaṣf maʾkūl is understood by commentators as leaves, stalks or straw that have been eaten and left broken and scattered — an image of a mighty force reduced to nothing.',
      'The still plain shown here, strewn with fallen standards, broken shafts, stones and dust, is an artistic interpretation of that image. The Quran gives no further description of the aftermath.',
      'Later tradition records that the year became known as the Year of the Elephant, and most early biographers place the birth of the Prophet Muhammad in it.',
    ],
  },
  reflection: {
    title: 'The Lord of this House',
    subtitle: 'Reflecting on the surah',
    narration: [
      'The surah is a reminder: “Hast thou not seen how thy Lord dealt with the owners of the Elephant?” (105:1). Commentators note that its first hearers knew of the event, which had happened within living memory.',
      'The next surah, Quraysh, speaks of “the Lord of this House” (106:3), “Who hath fed them against hunger and hath made them safe from fear” (106:4). Many commentators read the two surahs together.',
      'In this experience the verses are the Quran; the name of the army’s leader, the date, the places and the numbers come from later tradition; and everything you see is an artistic reconstruction.',
      'You can now explore the valley before and after the event, open any place or object to read about it, and read Surah Al-Fil in full in Arabic with a translation.',
    ],
  },
};

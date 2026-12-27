import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verses and cites them, but it is NOT a translation. Text in
 * double quotation marks is quoted verbatim from Pickthall's translation of
 * the cited verse (Pickthall renders the name Qārūn as "Korah"). No dialogue
 * is invented for anyone.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-wealth': {
    title: 'Qarun’s wealth',
    subtitle: 'His treasures, and his people’s warning not to exult',
    narration: [
      "The Quran says of Qarun: “Now Korah was of Moses' folk, but he oppressed them” (28:76). Pickthall’s translation renders his name as Korah.",
      'God gave him treasures so great that “the stores thereof would verily have been a burden for a troop of mighty men” (28:76). The Quran gives no number and no value, and nothing here counts them.',
      'This dwelling, its storerooms and everything in them are an artistic reconstruction. The Quran speaks of his treasures and of his dwelling, but describes neither.',
      'His own people said to him: “Exult not; lo! Allah loveth not the exultant” (28:76).',
    ],
  },
  'the-advice': {
    title: 'The counsel, and his reply',
    subtitle: 'Seek the Hereafter, keep your share of this world, do good, avoid corruption',
    narration: [
      'They counselled him: “But seek the abode of the Hereafter in that which Allah hath given thee and neglect not thy portion of the world” (28:77).',
      '“and be thou kind even as Allah hath been kind to thee, and seek not corruption in the earth” (28:77). The counsel does not tell him to give up the world; it tells him how to hold what he was given.',
      'Qarun answered: “I have been given it only on account of knowledge I possess” (28:78). Commentators differ on what knowledge he meant; the verse shows that he credited himself, not God.',
      'The Quran answers with a question: did he not know that God had already destroyed generations before him who were mightier than him in strength and greater in what they amassed (28:78)?',
      'The ruins on the hill are a symbolic reminder made for this experience. The Quran does not say that such remains could be seen from his town.',
    ],
  },
  'the-display': {
    title: 'The display of wealth',
    subtitle: 'He went forth before his people',
    narration: [
      '“Then went he forth before his people in his pomp” (28:79).',
      'The Quran does not describe the procession. Standards, attendants, chests, a litter and parasols are imagined here to suggest splendour; no numbers from later reports are used.',
      'Qarun himself is not shown as a figure. The closed litter stands for him.',
      'People lined the street to watch. The Quran records two very different responses to what they saw (28:79–80).',
    ],
  },
  'two-views': {
    title: 'Two ways of seeing',
    subtitle: 'Those who desired this world, and those given knowledge',
    narration: [
      'Those who were desirous of the life of the world said: “Ah, would that we had the like of what hath been given unto Korah! Lo! he is lord of rare good fortune” (28:79).',
      'But those who had been given knowledge said: “Woe unto you! The reward of Allah for him who believeth and doeth right is better, and only the steadfast will obtain it” (28:80).',
      'In this reconstruction the first group crowds close to the procession (warm rings) and the second stands a little apart (pale rings). The Quran reports what each said; it does not say where they stood.',
      'The same display was called great good fortune by some, while others pointed to a better reward that only the steadfast obtain (28:79–80). The account then turns to what became of him and his dwelling (28:81).',
    ],
  },
  'the-swallowing': {
    title: 'The earth swallows the dwelling',
    subtitle: 'He had no host to help him',
    narration: [
      'Late in the day, in this reconstruction — the Quran does not say at what hour it happened. The town is quiet and no one is near the dwelling.',
      '“So We caused the earth to swallow him and his dwelling-place” (28:81).',
      'Here the ground trembles, opens and gives way beneath the dwelling, and it sinks. This is an artistic visualisation: the Quran does not describe how it happened, and no mechanism is claimed.',
      '“Then he had no host to help him against Allah, nor was he of those who can save themselves” (28:81).',
      'Elsewhere, after naming Qarun with Pharaoh and Haman, the Quran says: “So We took each one in his sin”, and of them “was he whom We caused the earth to swallow” (29:39–40). The houses of the town around it still stand.',
    ],
  },
  'the-aftermath': {
    title: 'The morning after',
    subtitle: 'Reflection',
    narration: [
      '“And morning found those who had coveted his place but yesterday” (28:82) speaking very differently.',
      'They said that God enlarges provision for whom He wills of His servants and restricts it, and that had God not been gracious to them, He would have caused the earth to swallow them too (28:82).',
      '“Ah, welladay! the disbelievers never prosper” (28:82). Where the dwelling stood there is only broken ground: the wealth, the status and the security are gone.',
      'The next verse draws the lesson: “As for that Abode of the Hereafter We assign it unto those who seek not oppression in the earth, nor yet corruption” (28:83).',
      'The Quran also names Qarun with Pharaoh and Haman, who were boastful in the land (29:39). Read the passages in full from the Verses panel; the narration summarises them and is not a translation.',
    ],
  },
};

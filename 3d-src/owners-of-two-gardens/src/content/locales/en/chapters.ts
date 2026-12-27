import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verses and cites them, but it is NOT a translation. Text in
 * double quotation marks is quoted verbatim from Pickthall's translation of
 * the cited verse (checked by tests/content.test.ts). Lines that explain
 * meaning say so ("Commentators explain…"). No dialogue is invented.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'two-gardens': {
    title: 'The two gardens',
    subtitle: 'Vines, palms, tillage and a river',
    narration: [
      'In Surah Al-Kahf the Quran sets out a parable: “Two men, unto one of whom We had assigned two gardens of grapes” (18:32). It does not name the men, or say where or when they lived.',
      '“We had surrounded both with date-palms and had put between them tillage” (18:32). Here palms ring both gardens, and a field of grain lies between them.',
      'In the verses every part of this plenty comes from Allah: He assigned the gardens, surrounded them with palms, placed the tillage between them and made the river flow (18:32–33).',
      '“Each of the gardens gave its fruit and withheld naught thereof. And We caused a river to gush forth therein” (18:33).',
      'Everything you see — the layout, walls, trellises, channels, the spring and the landscape — is an artistic reconstruction; the Quran describes the gardens only in these few words. You can leave the guided account and explore them at any time.',
    ],
  },
  'wealth-and-pride': {
    title: 'Wealth and pride',
    subtitle: 'The owner’s words to his companion',
    narration: [
      '“And he had fruit” (18:34). The owner is shown only as a symbolic, faceless figure: the Quran gives him no name, and his clothing, his companion’s appearance and the labourers are artistic reconstruction.',
      'Talking with his companion, he said: “I am more than thee in wealth, and stronger in respect of men” (18:34).',
      '“And he went into his garden, while he (thus) wronged himself” (18:35). He said: “I think not that all this will ever perish” (18:35).',
      'And he went on: “I think not that the Hour will ever come, and if indeed I am brought back unto my Lord I surely shall find better than this as a resort” (18:36).',
      'The verses report his own words: pride over his companion in wealth and men, the belief that his gardens would never perish, doubt about the Hour, and the assumption that he would be favoured even then (18:34–36).',
    ],
  },
  'the-conversation': {
    title: 'The conversation',
    subtitle: 'His companion’s reply',
    narration: [
      'His companion answered him: “Disbelievest thou in Him Who created thee of dust, then of a drop (of seed), and then fashioned thee a man?” (18:37)',
      '“But He is Allah, my Lord, and I ascribe unto my Lord no partner” (18:38).',
      'He told him what he should have said on entering his garden: “That which Allah willeth (will come to pass)! There is no strength save in Allah!” (18:39)',
      'Though the owner saw him as having less wealth and fewer children, he hoped his Lord might give him better than that garden, and warned that it might be struck from the sky and some morning become “a smooth hillside” (18:39–40).',
      '“Or some morning the water thereof will be lost in the earth so that thou canst not make search for it” (18:41). He named these as possibilities — “it may be” (18:40) — not as a description of what would happen.',
    ],
  },
  'the-destruction': {
    title: 'The destruction of the gardens',
    subtitle: 'The fruit ruined, the vines fallen on their trellises',
    narration: [
      'Then it came to pass: “And his fruit was beset (with destruction)” (18:42). The Quran does not describe how. Here the change is shown slowly, as an artistic reconstruction: the fruit shrivelling, the leaves turning and falling.',
      'The verses do not say whether it was by something sent from the sky or by water sinking into the earth — the two possibilities his companion had named (18:40–41). The drying of the river and the channels shown here is an artistic choice, not a claim.',
      'The vines fell in upon their frames: “it was all ruined on its trellises” (18:42). Stretches of wall and channel bank are shown slumping (reconstruction).',
      '“Then began he to wring his hands for all that he had spent upon it” (18:42) — in Arabic, he turned his palms over, a gesture of regret — saying: “Would that I had ascribed no partner to my Lord!” (18:42)',
      '“And he had no troop of men to help him as against Allah, nor could he save himself” (18:43). The men he had boasted of (18:34) are gone from the scene.',
    ],
  },
  reflection: {
    title: 'Reflection',
    subtitle: 'What the passage concludes',
    narration: [
      '“In this case is protection only from Allah, the True, He is Best for reward, and best for consequence” (18:44).',
      'Immediately after the parable, the Quran likens the life of this world to rain that mingles with the earth’s plants until they become “dry twigs that the winds scatter” (18:45).',
      '“Wealth and children are an ornament of the life of the world. But the good deeds which endure are better in thy Lord\'s sight for reward, and better in respect of hope” (18:46).',
      'Commentators explain that the parable does not condemn wealth itself: the gardens were a gift (18:32), and the companion too hoped for good from his Lord (18:40). What the passage sets side by side is pride, ingratitude and forgetfulness of the Hour — and faith that remembers where everything comes from.',
      'The companion’s words remain a remembrance for anyone who looks at what they have been given: “That which Allah willeth (will come to pass)! There is no strength save in Allah!” (18:39)',
    ],
  },
};

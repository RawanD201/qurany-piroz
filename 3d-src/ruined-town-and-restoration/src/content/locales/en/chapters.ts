import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verse and cites it, but it is NOT a translation. Text in
 * double quotation marks (“ ”) is quoted verbatim from Pickthall's
 * translation of the cited verse; single quotation marks (‘ ’) mark glosses
 * of Arabic words by commentators. No dialogue is invented for anyone.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-ruined-town': {
    title: 'The ruined town',
    subtitle: 'An abandoned settlement, fallen into ruin',
    narration: [
      'The Quran tells of a man who passed by a township “which had fallen into utter ruin” (2:259). It does not name the man or the town, or say where or when this happened. Everything you see here is an artistic reconstruction.',
      'The Arabic describes the town as khāwiyatun ʿalā ʿurūshihā. Commentators explain the phrase as a place emptied of its people, its roofs fallen in and its walls collapsed on top of them — which is how the ruined houses are shown here.',
      'No one lives here now. The streets are empty, the doorways open onto fallen roofs, the well is dry and the fields around the hill lie abandoned. These details are imagined; the verse describes only the ruin.',
      'You can leave the guided account at any time and walk through the ruins yourself. Next, a traveller comes along the road.',
    ],
  },
  'the-traveller': {
    title: 'A man passes by',
    subtitle: 'A traveller and his donkey on the road',
    narration: [
      'A man comes along the road with his donkey. The same verse later mentions his donkey and his food and drink (2:259); his journey, his clothing and the road are reconstruction.',
      'He is shown only as a distant, faceless figure. The Quran does not name him, and this account does not give him a name or an identity.',
      'Commentators have recorded different reports about who he was and which town this was. They are attributed traditions, not part of the verse, and can be read in the panel “Who was he? Which town?”.',
    ],
  },
  'the-question': {
    title: 'The question',
    subtitle: '“How shall Allah give this township life after its death?”',
    narration: [
      'He stops on the road and looks up at the ruins.',
      'And he exclaims: “How shall Allah give this township life after its death?” (2:259).',
      'Many commentators understand his words as wonder at how a place so completely dead could ever live again. The verse itself records only the question.',
      'The verse begins “Or (bethink thee of) the like of him”, joining it to the verse before, about a king who disputed with Abraham, who said: “My Lord is He Who giveth life and causeth death” (2:258–259).',
    ],
  },
  'a-hundred-years': {
    title: 'A hundred years',
    subtitle: '“And Allah made him die a hundred years”',
    narration: [
      'He leaves the road for the shade of an old tree beside a broken wall. Where and how he rested is not described in the Quran; this is reconstruction.',
      'He sets down his food and drink and lies down. The verse does not say that he slept; it tells only what followed.',
      '“And Allah made him die a hundred years” (2:259). His death is not shown: his form is simply veiled from view.',
      'The passing days and seasons, the drifting sand and the sapling growing into a tree are only a visual way of marking a hundred years. The Quran does not describe that time.',
      'The donkey is shown fading away, leaving a few pale remains in the sand — a restrained, symbolic image. The food and drink are left untouched.',
    ],
  },
  'brought-back': {
    title: 'Brought back to life',
    subtitle: '“How long hast thou tarried?”',
    narration: [
      'Then, as the verse says, Allah “brought him back to life” (2:259). His form returns where he lay, and he sits up.',
      'He is asked: “How long hast thou tarried?” (2:259). The verse does not say who asked him; commentators differ on this.',
      'He answers: “I have tarried a day or part of a day” (2:259). Some commentators explain that he had died early in the day and was raised before sunset, so, seeing the sun still up, he added ‘or part of a day’. The light in these scenes follows that explanation.',
      'He is told: “Nay, but thou hast tarried for a hundred years” (2:259).',
      'The verse then directs him to look at three things: his food and drink, his donkey, and the bones.',
    ],
  },
  'food-and-drink': {
    title: 'His food and drink',
    subtitle: '“which have not rotted”',
    narration: [
      '“Just look at thy food and drink which have not rotted!” (2:259).',
      'The Arabic lam yatasannah is explained by commentators as ‘it has not changed with the passing years’: after a century his provisions were as they were when he set them down.',
      'The verse does not say what the food and drink were. Some commentators report figs or grapes, and juice or milk; the basket and the jug shown here are reconstruction.',
      'Many commentators point to the contrast: food, which spoils quickly, was kept unchanged, while the donkey beside it had become bones.',
    ],
  },
  'the-donkey': {
    title: 'The donkey',
    subtitle: '“how We adjust them and then cover them with flesh”',
    narration: [
      '“Look at thine ass!” (2:259). Where the donkey stood, only a few pale remains lie in the sand.',
      'The verse gives the purpose: “that We may make thee a token unto mankind” (2:259) — he himself was to be a sign for people.',
      'Then: “look at the bones, how We adjust them and then cover them with flesh!” (2:259).',
      'The restoration is shown symbolically: the pale fragments rise and come together, then the animal’s form fills in from a soft light. The Quran does not describe how it happened, and nothing anatomical is shown.',
      'Many commentators understand these to be the bones of the donkey, as shown here; some say they were the man’s own. The verse does not specify.',
    ],
  },
  recognition: {
    title: 'Recognition',
    subtitle: '“I know now that Allah is Able to do all things”',
    narration: [
      '“And when (the matter) became clear unto him, he said: I know now that Allah is Able to do all things” (2:259).',
      'He had asked how Allah would give a ruined town life after its death. The answer was shown to him in his own life, in his food and drink, and in his donkey.',
      'The land coming back to life here is a symbolic image, not a claim about the town’s history. Elsewhere the Quran uses the same words of the earth: “how He quickeneth the earth after her death” (30:50).',
      'In some recognised readings of the Arabic, his words are read as a command addressed to him: ‘Know that Allah is Able to do all things.’ Pickthall’s translation follows the reading ‘I know’.',
      'The next verse tells of Abraham asking to be shown how Allah gives life to the dead (2:260). You can explore the scene freely, or read the verses in full.',
    ],
  },
};

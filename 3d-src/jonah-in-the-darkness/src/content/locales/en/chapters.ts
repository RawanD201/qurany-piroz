import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verses and cites them, but it is NOT a translation. Text in
 * double quotation marks is quoted verbatim from Pickthall's translation of
 * the cited verse (checked by tests/content.test.ts); text in single quotation
 * marks is a gloss. No dialogue is invented for anyone.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  departure: {
    title: 'Yunus and his departure',
    subtitle: 'A messenger who left his people',
    narration: [
      'The Quran names him Yunus — Jonah — and counts him among God’s messengers: “And lo! Jonah verily was of those sent (to warn)” (37:139). He is named with the prophets to whom revelation was given (4:163; 6:86).',
      'He is also called Dhu’n-Nun, ‘the one of the fish’ (21:87), and “him of the fish” (68:48), after what happened to him at sea.',
      'The Quran says that he “went off in anger” (21:87) and that he “fled unto the laden ship” (37:140). It does not name his town or report what was said; commentators understand that his anger was with his people, not with God.',
      'His people are the subject of a rare statement: they believed in time, and the punishment of disgrace was lifted from them (10:98). That part of the account comes at the end.',
      'The town, the harbour and the ship are artistic reconstructions. The light you follow stands for Yunus: a symbol chosen for this experience, not a description of how he looked.',
    ],
  },
  'the-ship': {
    title: 'The ship and the sea',
    subtitle: 'The laden ship and the drawing of lots',
    narration: [
      'The Quran calls it al-fulk al-mashhun — “the laden ship” (37:140): a ship loaded to capacity.',
      'On board, lots were cast, and Yunus was among those who lost: “And then drew lots and was of those rejected” (37:141).',
      'The Quran does not say why lots were drawn. Commentators explain that the ship was overloaded or in danger and that someone had to leave it; the Bible’s Book of Jonah speaks of a great storm. Neither detail is stated in the Quran.',
      'Here he is shown leaving the deck for the night sea. How it happened is not described, so the scene stays at a distance.',
      'The ship, its cargo, the sailors’ silhouettes, the swell and the night are artistic reconstructions.',
    ],
  },
  'the-great-fish': {
    title: 'The great fish',
    subtitle: 'Taken into the deep',
    narration: [
      '“And the fish swallowed him while he was blameworthy” (37:142).',
      'The verb, iltaqamahu, means that it took him in whole, as one swallows a mouthful, as commentators explain. The verse says no more about the moment, and nothing more is shown here.',
      'The Quran calls it al-hut, a fish — a word also used for very large sea creatures. It does not give its kind or its size. The whale-like form you see is an artistic choice.',
      'Out of respect, Yunus is never shown, only the light that stands for him. From outside, its warmth is barely visible through the creature’s body.',
      'The Quran does not say how long he remained within. The Book of Jonah says three days and three nights; Muslim commentators held several views. None is shown as fact.',
    ],
  },
  'threefold-darkness': {
    title: 'The threefold darkness',
    subtitle: 'The belly, the sea and the night',
    narration: [
      'The Quran says that he cried out in “the darkness” (21:87). The Arabic word, al-zulumat, is plural: darknesses.',
      'Commentators such as Ibn Mas‘ud and Ibn ‘Abbas, as reported in the commentaries of al-Tabari and Ibn Kathir, understood them as three: the darkness of the belly of the fish, the darkness of the sea, and the darkness of the night.',
      'The verse itself does not list three layers. They are shown here as that interpretation: first the enclosed space, then the deep sea around the fish, then the night above the water.',
      'The darkness is kept deep and quiet on purpose: the Quran places his call within it (21:87).',
      'The layers, the depth and the night are an artistic rendering of that interpretation, not a description given in the Quran.',
    ],
  },
  'the-supplication': {
    title: 'The supplication',
    subtitle: 'A call from within the darkness',
    narration: [
      'From within the darkness he called out (21:87). His words are shown in Arabic, as they appear in the verse.',
      'In Pickthall’s translation: “There is no Allah save Thee. Be Thou Glorified! Lo! I have been a wrong-doer.” (21:87)',
      'The words hold three things together: that there is no deity but God; that God is glorified, far above any fault; and that the wrong was his own (21:87).',
      'The Quran says that had he not been one of those who glorify God, “He would have tarried in its belly till the day when they are raised” (37:143–144).',
      'The growing warmth of the light is only a visual way of showing hope. It is not a miracle described in the Quran.',
    ],
  },
  deliverance: {
    title: 'Deliverance and mercy',
    subtitle: 'Brought out onto the shore',
    narration: [
      '“Then we heard his prayer and saved him from the anguish” (21:88).',
      '“Then We cast him on a desert shore while he was sick” (37:145). The Arabic al-‘ara’ means open, bare land, without shade or cover; the Quran does not name the place.',
      '“And We caused a tree of gourd to grow above him” (37:146) — yaqtin, which commentators generally understand as a gourd, a trailing plant with broad leaves. Its shape here is reconstructed.',
      'Elsewhere the Quran says that, had his Lord’s favour not reached him, he would have been cast on the bare land while blameworthy; instead “his Lord chose him and placed him among the righteous” (68:49–50).',
      'How he came onto the shore is not described, so it is shown only after a fade. The dawn is an artistic choice — the Quran gives no time of day.',
    ],
  },
  reflection: {
    title: 'Reflection',
    subtitle: 'Mercy for him and for his people',
    narration: [
      '“And We sent him to a hundred thousand (folk) or more” (37:147). “And they believed, therefor We gave them comfort for a while” (37:148).',
      'His people are singled out as a community whose belief benefited it: when they believed, “We drew off from them the torment of disgrace in the life of the world” (10:98).',
      'The Prophet Muhammad was told to wait patiently for his Lord’s decree and “be not like him of the fish, who cried out in despair” (68:48).',
      'In the Quran’s account the supplication joins three things — declaring God’s oneness, glorifying Him, and admitting one’s own wrong — and it is followed by: “Thus we save believers” (21:88).',
      'Everything you have seen beyond the verses — the sea, the ship, the creature, the light, the shore and the dawn — is an artistic reconstruction, offered as a space for reflection.',
    ],
  },
};

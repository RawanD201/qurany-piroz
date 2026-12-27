import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided chapters (English).
 *
 * Narration is written in the narrator's own words. It summarises and points
 * to the Quran; it is NOT a translation. Verses themselves are always shown
 * from the bundled Arabic text and the cited translation, with references.
 * Lines that describe artistic choices say so explicitly.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'moses-and-pharaoh': {
    title: 'Moses and Pharaoh',
    subtitle: 'A message to Pharaoh and his chiefs',
    narration: [
      'The Quran recounts that Moses, with his brother Aaron, was sent to Pharaoh and his chiefs with clear signs (7:103, 10:75).',
      'Moses declared that he was a messenger from the Lord of the Worlds, and asked that the Children of Israel be allowed to leave with him (7:104–105, 44:17–18).',
      'Pharaoh and his chiefs rejected the message, called it mere magic, and behaved with arrogance (10:75–78).',
      'Egypt is named in the Quran (10:87), but its cities are not described. The city and palace shown here are an artistic reconstruction.',
    ],
  },
  'the-signs': {
    title: 'The signs',
    subtitle: 'Signs shown to Pharaoh and his people',
    narration: [
      'Moses showed signs before Pharaoh, among them his staff and his hand (7:107–108). They are not depicted here.',
      'Pharaoh gathered skilled sorcerers. When their deception was undone, they fell prostrate and believed in the Lord of Moses and Aaron (7:113–122, 10:79–82).',
      'Pharaoh’s people were then tried with hardship, and with a succession of clear signs: the flood, locusts, lice, frogs and blood (7:130, 7:133).',
      'Each time the distress was lifted, they broke their promise to let the Children of Israel go (7:134–135).',
      'The storm, the swarm and the reddened river shown here only suggest these signs; how they appeared is not described, so this is an artistic reconstruction.',
    ],
  },
  'the-departure': {
    title: 'The departure',
    subtitle: 'Leaving by night',
    narration: [
      'Moses was inspired to set out by night with God’s servants, and told that they would be pursued (26:52, 20:77, 44:23).',
      'The departure by night is stated in the Quran. The encampment, tents and lamps you see are an artistic reconstruction.',
      'The column makes its way down towards the sea. You may pause here and explore the encampment, then continue.',
    ],
  },
  'approaching-the-sea': {
    title: 'Approaching the sea',
    subtitle: 'Pharaoh gathers his forces',
    narration: [
      'Pharaoh sent summoners into the cities to gather his forces, dismissing the Children of Israel as a small band (26:53–56).',
      'The Quran states that the pursuers caught up with them at sunrise (26:60).',
      'These passages do not name the sea. It is often identified with the Red Sea or one of its gulfs, but the exact place of the crossing is not known.',
    ],
  },
  'the-sea-opens': {
    title: 'The sea opens',
    subtitle: 'Strike the sea with your staff',
    narration: [
      'When the two groups saw each other, the companions of Moses said they would surely be overtaken (26:61).',
      'Moses replied that his Lord was with him and would guide him (26:62).',
      'Then Moses was inspired to strike the sea with his staff, and it parted, each part like a vast mountain (26:63).',
      'The Quran does not describe how the parting looked: its height, shape and speed here are an artistic reconstruction.',
    ],
  },
  'entering-the-passage': {
    title: 'Entering the passage',
    subtitle: 'A dry path through the sea',
    narration: [
      'A dry path was struck for them through the sea (20:77).',
      'They were told not to fear being overtaken, nor to be afraid (20:77).',
      'The width of the path is an artistic choice; the depth of the sea bed follows the Gulf of Suez, one traditional identification of the sea.',
    ],
  },
  'the-crossing': {
    title: 'The crossing',
    subtitle: 'Between the walls of water',
    narration: [
      'The Quran states that God brought the Children of Israel across the sea (10:90, 2:50).',
      'Moses and all who were with him were saved (26:65).',
      'You can leave the guided tour at any time and walk between the walls of water yourself.',
    ],
  },
  'the-pursuit': {
    title: 'Pharaoh’s pursuit',
    subtitle: 'Following them into the sea',
    narration: [
      'Pharaoh and his forces followed them, in rebellion and hostility (10:90).',
      'The others were brought near to that place (26:64).',
      'Pharaoh led his people astray and did not guide them (20:79).',
      'Their numbers, mounts and arms are not described in the Quran; what you see here is an artistic reconstruction.',
    ],
  },
  'the-waters-close': {
    title: 'The waters close',
    subtitle: 'The sea covers the pursuers',
    narration: [
      'Then the others were drowned, and the sea covered them (26:66, 20:78).',
      'When drowning overtook him, Pharaoh declared that he believed in the One in whom the Children of Israel believed (10:90).',
      'The Quran records that this belated declaration was answered with a reminder of his earlier rebellion and corruption (10:91).',
      'His body would be preserved as a sign for those who came after him (10:92).',
      'No one is shown drowning here: the waters simply close over the passage.',
    ],
  },
  conclusion: {
    title: 'After the crossing',
    subtitle: 'A sign for those who reflect',
    narration: [
      'Moses had been told to leave the sea behind “at rest” (44:24). Commentators differ on whether this means calm, or still parted.',
      'The Children of Israel were made to inherit lands that God had blessed, and His fair word was fulfilled because of their patience (7:137).',
      'The Quran presents the event as a sign, yet most did not believe; and your Lord is the Mighty, the Merciful (26:67–68).',
      'Take your time to look back over the sea, explore freely, or review the passages.',
    ],
  },
};

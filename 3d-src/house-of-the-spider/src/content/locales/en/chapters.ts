import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * explains the likeness and cites the verse, but it is NOT a translation. Text
 * in double quotation marks (“ ”) is quoted verbatim from Pickthall's
 * translation of the cited verse; single quotation marks (‘ ’) mark terms and
 * glosses. What the Hevi commentary says is always said to be its reading.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-parable': {
    title: 'The likeness',
    subtitle: 'A web in the corner of a garden, at first light',
    narration: [
      'At first light, in the corner of a garden, a web hangs between a fence post and a bush, heavy with dew.',
      'The verse begins with a likeness: those who choose “other patrons than Allah” — protectors they rely on instead of Him (29:41).',
      'They are “as the likeness of the spider” — a creature that makes its own refuge out of almost nothing (29:41).',
      'Look closely at the house she makes, and at how much it can really hold.',
    ],
  },
  'she-takes-a-house': {
    title: 'She takes a house',
    subtitle: '“when she taketh unto herself a house”',
    narration: [
      'The verse says “she taketh unto herself a house”: the Arabic verb, ittakhadhat, is feminine (29:41).',
      'In orb-weaving spiders it is the female who spins the web. Grown males of many species stop building webs and wander in search of females.',
      'She lets a first thread drift on the breeze until it catches: this bridge becomes the top of the frame. Then the frame, and the spokes, out from the centre one by one.',
      'A temporary spiral holds the spokes in place. Then, working inwards, she lays the sticky capture spiral, taking the temporary one away as she goes.',
      'In under an hour the house is finished — less than a milligram of silk. Many orb weavers take it down and spin it anew every day. (The spinning is shown much faster here.)',
    ],
  },
  'thread-and-trap': {
    title: 'A thread and a trap',
    subtitle: 'Silk as strong as steel, a web made for catching',
    narration: [
      'Each thread is thinner than a human hair, yet spider dragline silk is, weight for weight, about as strong as steel and tougher than Kevlar.',
      'The spokes are dry; the spiral is beaded with glue. The web is not a shelter at all — it is a trap.',
      'When a fly strikes, the threads carry its struggle to her. She runs out along the dry spokes, keeping clear of her own glue.',
      'She wraps her prey in silk. Everything this house does, it does for catching.',
      'Strong threads — and yet, as a house, there is none weaker.',
    ],
  },
  'the-frailest-house': {
    title: 'The frailest of houses',
    subtitle: "“the frailest of all houses is the spider's house”",
    narration: [
      'Then the weather turns. The web has no roof and no walls: it keeps out neither the sun, nor the wind, nor the rain.',
      'She does not stay in her house. She runs along a signal thread to hide under a curled leaf.',
      "A falling leaf is enough to break it: “the frailest of all houses is the spider's house” (29:41).",
      'The silk is strong, but the house is weak: it shelters no one, and it cannot hold back even a leaf.',
      'So it is, the commentators explain, with protectors taken instead of Allah: they seem to hold until the moment they are needed, and then they are of no use (29:41).',
    ],
  },
  'the-suitor': {
    title: 'The suitor',
    subtitle: 'A male at the edge of the web',
    narration: [
      'Another day, and the web has been spun anew. A male arrives at its edge — smaller and slighter than she is, with swollen palps.',
      'He does not walk straight in. He plucks the threads in a rhythm of his own, so that she does not take him for prey.',
      'The Hevi commentary notes that the female welcomes the male warmly only at the time when she needs to be fertilised.',
      'He edges closer, ready to flee at any moment.',
    ],
  },
  'after-the-mating': {
    title: 'After the mating',
    subtitle: 'A house built on self-interest',
    narration: [
      'In some species — the wasp spider is one — the female seizes the male during or just after mating and eats him. Biologists call it sexual cannibalism.',
      'Some males escape on a thread; many do not. Once he has served her purpose, he is of no more use to her.',
      'The Hevi commentary sees here a house built on self-interest and material gain: as long as there is something to gain, there is welcome; when the gain is gone, the worst of relations begins, and true love is lost in it.',
      'It compares this to a self-seeking wife who marries a man for wealth — a villa, the latest car — and, once she has it, takes him to court or makes his life a torment, as if killing him again and again.',
    ],
  },
  'the-mother-and-her-young': {
    title: 'The mother and her young',
    subtitle: 'The egg sac, the young, and matriphagy',
    narration: [
      'Her last work is a silk sac for her eggs, at the mouth of her retreat. She guards it.',
      'The young are calm and quiet until they gain their strength.',
      'Then, in a few species — such as the desert spider Stegodyphus lineatus — the young eat their own mother. This is called matriphagy, ‘mother-eating’. It is shown here only as a fading shape.',
      'The Hevi commentary likens this to grown sons and daughters who push their parents out into an old people’s home.',
      'The father fled long ago, the mother is gone, the young scatter. In such a house, no one keeps anyone.',
    ],
  },
  'if-they-but-knew': {
    title: 'If they but knew',
    subtitle: 'Two kinds of house',
    narration: [
      'A home whose members are far from God, the Hevi commentary says, takes on the spider’s traits — and becomes a spider’s house, the frailest of houses.',
      'Not only because its threads are thin and the wind plays with them, but because it stands on self-interest and things; when the interest ends, love is nowhere to be found.',
      'Its opposite is the house full of affection and love: the homes of the prophets, and of the believers who truly follow them.',
      'No strong society is built of spider’s houses, the commentary concludes; they only unravel the fine bonds that hold people together.',
      'The verse ends “if they but knew” (29:41); and a little later the surah says: “As for these similitudes, We coin them for mankind, but none will grasp their meaning save the wise” (29:43).',
    ],
  },
};

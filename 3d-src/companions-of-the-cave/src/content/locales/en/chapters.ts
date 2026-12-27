import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verses and cites them, but it is NOT a translation. Text in
 * double quotation marks is quoted verbatim from Pickthall's translation of
 * the cited verse. No dialogue is invented, and no names, number, place or
 * date are given for the young men.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  faith: {
    title: 'The young men and their faith',
    subtitle: 'Believers among a people who worshipped others besides God',
    narration: [
      'The Quran asks whether the People of the Cave and al-Raqīm were a wonder among God’s signs (18:9), and then tells their story: “We narrate unto thee their story with truth” (18:13).',
      'They were young men who believed in their Lord, and God increased them in guidance (18:13). The city, the valley and every figure here are an artistic reconstruction: the Quran gives no place, no names and no date.',
      'God made their hearts firm when they stood up and declared that their Lord is the Lord of the heavens and the earth, and that they would call on no other besides Him (18:14).',
      'They said that their people had taken other gods besides Him without any clear authority, and asked who does greater wrong than one who invents a lie about God (18:15).',
      'Here they appear only as a distant, indistinct group. How many they were is a question the passage itself takes up later — and leaves to God’s knowledge (18:22).',
    ],
  },
  retreat: {
    title: 'The retreat to the cave',
    subtitle: 'Leaving their people and taking refuge',
    narration: [
      'They resolved to withdraw from their people and from what they worshipped besides God, and to take refuge in the cave, trusting that their Lord would spread His mercy for them and provide for them in their plight (18:16).',
      'The route shown — a path from the city up the mountainside — is imagined. The Quran does not say where the cave was, or how far they travelled.',
      'A dog walks with them. The Quran mentions “their dog” only at the cave (18:18; 18:22); showing it on the way is an artistic choice.',
      'When the young men fled for refuge to the cave, they prayed: “Our Lord! Give us mercy from Thy presence, and shape for us right conduct in our plight” (18:10).',
      'They are shown arriving at night. The Quran does not state the time or the season of their arrival.',
    ],
  },
  sleep: {
    title: 'Sleep and protection in the cave',
    subtitle: 'The cleft, the sun and their dog on the threshold',
    narration: [
      'In the cave, God “sealed up their hearing in the Cave for a number of years” (18:11) — they slept. Inside, everything is kept still and quiet.',
      'The Quran describes the sun: when it rose it moved away from their cave to the right, and when it set it passed them by on the left, while they lay in the cleft of the cave — one of the signs of God (18:17).',
      'Watch the light at the mouth. In this reconstruction the opening faces north — a reading some commentators drew from 18:17 — so sunlight slants in briefly at sunrise and sunset and never reaches the cleft. The verse does not explain how; it calls it a portent.',
      'An onlooker would have thought them awake, though they were asleep. God turned them to the right and to the left, and their dog lay stretching out his paws on the threshold (18:18).',
      'One who looked closely at them, the Quran says, would have turned away in flight, filled with awe (18:18). They are shown only as still, draped forms, from a respectful distance; you cannot walk close to them.',
      'The faint warm light near them is artistic lighting, so that the scene can be seen. The Quran does not say that they gave off light.',
    ],
  },
  time: {
    title: 'The passage of time',
    subtitle: 'The still cave and the changing world outside',
    narration: [
      'Inside the cave (left), nothing changes. Outside (right), the days pass.',
      'This time-lapse is an artistic visualisation, not a measurement. The Quran states how long they stayed, but it does not describe the days, the seasons, the land or the city during those years.',
      'God raised them afterwards “that We might know which of the two parties would best calculate the time that they had tarried” (18:12).',
      'Generations come and go — shown here symbolically by the old tree on the terrace, the spreading fields and the changing city. None of these details come from the Quran.',
      'What the sleepers perceived is not described. The Quran reports only that, on waking, they said they had tarried “a day or some part of a day” (18:19).',
      'The Quran gives the length of their stay as three hundred years and nine more (18:25) — and adds that God knows best how long they stayed (18:26).',
    ],
  },
  awakening: {
    title: 'The awakening',
    subtitle: '“A day or some part of a day”',
    narration: [
      'Then God awakened them, “that they might question one another” (18:19).',
      'One of them asked how long they had stayed. They said: “We have tarried a day or some part of a day,” and others said: “Your Lord best knoweth what ye have tarried” (18:19).',
      'They decided to send one of them to the city with their silver coin, to see which food was purest and bring some back — to be courteous, and to let no one know of them (18:19).',
      'They feared that if the people found out about them, they would stone them or turn them back to their religion, and they would never prosper (18:20).',
      'The city has changed over the centuries. This is an artistic way of showing that a long time had passed; the Quran does not describe what he found there.',
      'Their sense that only a day had passed stands against the centuries shown outside — the contrast the passage invites us to reflect on (18:12; 18:19; 18:25).',
    ],
  },
  'made-known': {
    title: 'Made known: their number and the duration',
    subtitle: 'The people of the city, the differing claims and God’s knowledge',
    narration: [
      '“And in like manner We disclosed them”: God made the people aware of them, so that they would know that God’s promise is true and that there is no doubt about the Hour (18:21).',
      'The people disputed about them. Some said: “Build over them a building; their Lord knoweth best concerning them.” Those who prevailed said they would build a place of worship over them (18:21). The outline shown is symbolic; the Quran does not describe a building.',
      'What became of the young men afterwards is not told in this passage. In the people’s own words, their Lord knows best concerning them (18:21).',
      'People would differ over their number: three, their dog the fourth; five, their dog the sixth — “guessing at random”; and seven, their dog the eighth (18:22).',
      'The Prophet is told to say: “My Lord is Best Aware of their number. None knoweth them save a few” — and not to argue about them (18:22). For this reason, no number is shown in this experience.',
      'The passage also teaches never to say of anything, “I shall do that tomorrow,” without adding “if Allah will” (18:23–24).',
      '“And (it is said) they tarried in their Cave three hundred years and add nine.” And: “Allah is Best Aware how long they tarried. His is the Invisible of the heavens and the earth” (18:25–26).',
    ],
  },
};

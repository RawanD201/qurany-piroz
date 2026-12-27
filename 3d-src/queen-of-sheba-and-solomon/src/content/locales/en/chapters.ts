import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. The narrator summarises the verses in
 * plain English and always gives references. Text in typographic double
 * quotes (“ ”) is quoted verbatim from Pickthall's translation of the cited
 * verses — tests/content.test.ts checks this. No dialogue is invented.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-hoopoe': {
    title: 'The hoopoe’s report',
    subtitle: 'Solomon reviews the birds; the hoopoe brings news of Sheba',
    narration: [
      'Solomon, heir of David, was given knowledge and said he had been “taught the language of birds” (27:15–16). His hosts of jinn, humankind and birds were gathered before him (27:17).',
      'He reviewed the birds and could not see the hoopoe (27:20). He said it would be punished unless it brought “a plain excuse” (27:21).',
      'The hoopoe “was not long in coming”, with news it said Solomon did not know: “I come unto thee from Sheba with sure tidings.” (27:22)',
      'Its report — shown exactly as the Quran gives it — speaks of a woman ruling Sheba with “a mighty throne”, a people worshipping the sun, and Allah, “the Lord of the Tremendous Throne” (27:23–26).',
      'Solomon did not simply accept the news: “We shall see whether thou speakest truth or whether thou art of the liars.” He gave the hoopoe a letter to carry (27:27–28).',
    ],
  },
  'the-letter': {
    title: 'The letter',
    subtitle: 'The letter falls before the Queen of Sheba',
    narration: [
      'Sheba. The Quran names the kingdom but does not describe it; this palace, its towers and its gardens are a reconstruction inspired by ancient South Arabian architecture (27:22).',
      'The hoopoe had reported that the Queen and her people worshipped the sun instead of Allah (27:24). This scene at sunrise is a reconstruction of that report.',
      'Solomon had told the hoopoe: “throw it down unto them; then turn away and see what (answer) they return” (27:28).',
      'The Queen spoke to her chieftains: “Lo! there hath been thrown unto me a noble letter.” (27:29)',
      '“Lo! it is from Solomon, and lo! it is: In the name of Allah, the Beneficent, the Merciful; Exalt not yourselves against me, but come unto me as those who surrender.” (27:30–31)',
    ],
  },
  'the-consultation': {
    title: 'The consultation',
    subtitle: 'The Queen asks her chieftains for counsel',
    narration: [
      'She did not decide alone: “O chieftains! Pronounce for me in my case. I decide no case till ye are present with me.” (27:32)',
      'They spoke of their strength — “We are lords of might and lords of great prowess” — and left the decision to her: “it is for thee to command” (27:33).',
      'She weighed what war brings: “Lo! kings, when they enter a township, ruin it and make the honour of its people shame.” (27:34)',
      'Instead, she would send a present, “and to see with what (answer) the messengers return” (27:35).',
      'The Quran records what was said in the council, not how the hall looked or who sat in it: the benches, the guards and the hall are reconstructed.',
    ],
  },
  'the-present': {
    title: 'The present',
    subtitle: 'Her envoys bring a present; Solomon sends it back',
    narration: [
      'The Queen’s envoy came to Solomon with the present (27:35–36). The Quran does not describe the gifts, the envoys or their number.',
      'Solomon declined it: “Would ye help me with wealth? But that which Allah hath given me is better than that which He hath given you.” (27:36)',
      '“Nay it is ye (and not I) who exult in your gift.” (27:36)',
      'He told the envoy to return, warning of hosts “that they cannot resist” (27:37). The Quran does not say what became of the present; here it is carried back.',
    ],
  },
  'the-throne': {
    title: 'The throne',
    subtitle: 'Her throne is brought and set before Solomon',
    narration: [
      'Before the Queen came, Solomon asked his chiefs: “Which of you will bring me her throne before they come unto me, surrendering?” (27:38)',
      'A stalwart of the jinn offered to bring it before Solomon could rise from his place (27:39). The jinn are not depicted here.',
      '“One with whom was knowledge of the Scripture said: I will bring it thee before thy gaze returneth unto thee.” (27:40)',
      'And Solomon “saw it set in his presence” (27:40). The Quran does not describe how it was brought; the soft light only marks the moment and explains nothing.',
      'He said: “This is of the bounty of my Lord, that He may try me whether I give thanks or am ungrateful.” (27:40)',
      '“Disguise her throne for her that we may see whether she will go aright or be of those not rightly guided.” (27:41)',
    ],
  },
  'the-arrival': {
    title: 'The Queen’s arrival',
    subtitle: 'She is shown a throne and asked whether it is hers',
    narration: [
      'The Queen came to Solomon (27:42). The Quran does not describe her journey, her escort or her clothing; the procession is a reconstruction.',
      'Her throne, altered as Solomon had asked (27:41), stood in the hall.',
      'She was asked: “Is thy throne like this?” She said: “(It is) as though it were the very one.” (27:42)',
      '“And (all) that she was wont to worship instead of Allah hindered her, for she came of disbelieving folk.” (27:43)',
    ],
  },
  'the-glass-hall': {
    title: 'The hall of glass',
    subtitle: 'She takes the smooth glass floor for water',
    narration: [
      '“It was said unto her: Enter the hall.” (27:44)',
      '“And when she saw it she deemed it a pool and bared her legs.” She gathered up the hem of her robe, as one would at the edge of water (27:44).',
      'It was said: “Lo! it is a hall, made smooth, of glass.” (27:44)',
      'The Arabic calls it a ṣarḥ — a hall or lofty building — made smooth (mumarrad) of glass (qawārīr) (27:44). That water lay beneath it is an explanation of some commentators, not stated in the verse.',
      'She walked out onto the glass. Only the verse’s words are certain; the hall, its size and its light are reconstructed.',
    ],
  },
  'the-recognition': {
    title: 'Her recognition',
    subtitle: 'The Queen’s statement at the end of the account',
    narration: [
      'She said: “My Lord! Lo! I have wronged myself, and I surrender with Solomon unto Allah, the Lord of the Worlds.” (27:44)',
      'Her words acknowledge her own wrong and her submission — “with Solomon”, not to him — to Allah, the Lord of the Worlds (27:44).',
      'The account moves from a report about a kingdom to a ruler’s own recognition: consultation instead of war (27:32–35), a test of thankfulness (27:40) and an acknowledgement of the truth (27:44).',
      'Revisit any scene from the timeline, read the passages, or explore both courts freely.',
    ],
  },
};

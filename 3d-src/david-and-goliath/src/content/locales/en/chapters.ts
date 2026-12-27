import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account. Written in the narrator's own words: it
 * summarises the verses and cites them, but it is NOT a translation. Text in
 * double quotation marks is quoted verbatim from Pickthall's translation of
 * the cited verse (checked by tests/content.test.ts). No dialogue is invented
 * for anyone.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-request': {
    title: 'The request for a king',
    subtitle: 'The leaders of the Children of Israel after Moses',
    narration: [
      'The Quran recalls the leaders of the Children of Israel after the time of Moses (2:246). This account follows Surah Al-Baqarah 2:246–251; the settlement and the land you see are an artistic reconstruction.',
      'They came to a prophet of theirs with a request: “Set up for us a king and we will fight in Allah\'s way” (2:246).',
      'The Quran does not name this prophet; later tradition identifies him with Samuel. He is not depicted: the soft light at the doorway is only a symbol standing for him.',
      'The account unfolds in six parts: the request, the appointment of Talut, the test at the river, the encounter, Dawud and Jalut, and the reflection that closes the passage.',
    ],
  },
  'the-question': {
    title: '“Would ye then refrain from fighting?”',
    subtitle: 'Their answer, and what followed',
    narration: [
      'Their prophet asked them whether, if fighting were prescribed for them, they would then refrain from it (2:246).',
      'They answered: “Why should we not fight in Allah\'s way when we have been driven from our dwellings with our children?” (2:246).',
      'Yet, the verse continues, when fighting was prescribed for them, “they turned away, all save a few of them” (2:246).',
      'The scene shows that statement simply — most of the gathering leaves and a few remain. The Quran does not describe when or how they turned away. “Allah is aware of evil-doers” (2:246).',
    ],
  },
  'talut-appointed': {
    title: 'Talut is appointed king',
    subtitle: 'Their objection, and the answer',
    narration: [
      'Their prophet told them: “Lo! Allah hath raised up Saul to be a king for you” (2:247). The Arabic name is Talut; Pickthall’s translation, like many others, renders it as Saul.',
      'They objected: how could he have kingship over them, when they were more deserving of it than he, and he had not been given abundant wealth? (2:247)',
      'The prophet answered that Allah had chosen him over them and “increased him abundantly in wisdom and stature” (2:247).',
      '“Allah bestoweth His Sovereignty on whom He will. Allah is All-Embracing, All-Knowing” (2:247). Talut is shown taller than others, following this verse; his features are not depicted.',
    ],
  },
  'the-ark': {
    title: 'The sign of the ark',
    subtitle: '“The angels bearing it”',
    narration: [
      'Their prophet also told them the sign of Talut’s kingship: the ark would come to them (2:248).',
      'In it, the verse says, is “peace of reassurance from your Lord, and a remnant of that which the house of Moses and the house of Aaron left behind, the angels bearing it” (2:248).',
      'Angels are not depicted. The soft column of light is a symbolic way of showing that the ark is borne — not a description of how it came.',
      '“Lo! herein shall be a token for you if (in truth) ye are believers” (2:248). The Quran does not describe the ark’s appearance; the covered chest is a reconstruction.',
    ],
  },
  'setting-out': {
    title: 'Talut sets out with the army',
    subtitle: 'The road to the river',
    narration: [
      'Then Talut set out with the army (2:249). The Quran gives no numbers and does not describe the camp, the soldiers or their equipment; everything here is reconstruction.',
      'As they set out, Talut told them that Allah would test them by a river (2:249).',
      'Whoever drank from it would not be of him, and whoever did not taste it would be of him — except one who took a single handful in his hand (2:249).',
      'The Quran does not name the river. Many commentators identify it with the Jordan or a river near it; the verse itself does not say.',
    ],
  },
  'the-river': {
    title: 'The test at the river',
    subtitle: '“All save a few of them”',
    narration: [
      'At the river the test came as Talut had said (2:249).',
      '“But they drank thereof, all save a few of them” (2:249). Most here drink their fill; some take only a handful; some do not drink at all.',
      'The Quran says nothing of how the soldiers drank or how many they were, and the figures shown are not a count. A hadith report gives the number of those who crossed with Talut as a little over three hundred (see the panel ‘The few’).',
      'Those who did not drink, or took only a handful, were the ones Talut had called “of me” (2:249). They now gather by the ford.',
    ],
  },
  'the-crossing': {
    title: 'Crossing, and facing Jalut’s hosts',
    subtitle: 'Two answers on the far bank',
    narration: [
      'Talut crossed the river, and those who believed crossed with him (2:249). Those who drank are shown remaining on the near bank, as many commentators understand the verse.',
      'On the far side some said: “We have no power this day against Goliath and his hosts” (2:249). The Arabic names him Jalut.',
      'But those who knew that they would meet Allah answered: “How many a little company hath overcome a mighty host by Allah\'s leave! Allah is with the steadfast” (2:249).',
      'The Quran gives no size for either army. The scale shown — a small company before a great host — follows its words “little company” and “mighty host” (2:249).',
    ],
  },
  'into-the-field': {
    title: 'Into the field: their prayer',
    subtitle: 'Endurance and a sure foothold',
    narration: [
      'Then they went out into the field to face Jalut and his hosts (2:250).',
      'They prayed: “Our Lord! Bestow on us endurance, make our foothold sure, and give us help against the disbelieving folk” (2:250).',
      'Their prayer asks for patient endurance and steadiness — the steadfastness the believers spoke of at the river: “Allah is with the steadfast” (2:249).',
      'The clothing, spears and plain banners shown are generic reconstructions. The Quran describes no armour or weapons for either side.',
    ],
  },
  'dawud-and-jalut': {
    title: 'Dawud and Jalut',
    subtitle: 'The victory granted by Allah',
    narration: [
      '“So they routed them by Allah\'s leave and David slew Goliath” (2:251). Dawud — David — is named here for the first time in the account.',
      'Dawud is shown only as a soft light: a symbolic convention so that no prophet is depicted. It does not mean that he shone.',
      'The Quran does not say how Dawud killed Jalut, with what, or what passed between them, and nothing of a fight is shown here.',
      'The familiar sling and stone come from the Bible (1 Samuel 17). You can switch this traditional depiction on or off; when it is on it is always labelled.',
      'By Allah\'s leave, the verse says, the great host was routed (2:251). The order of events shown follows the familiar telling; the verse does not give one.',
    ],
  },
  'kingship-and-wisdom': {
    title: 'Kingship, wisdom and reflection',
    subtitle: 'Faith, perseverance and Allah’s will',
    narration: [
      '“Allah gave him the kingdom and wisdom, and taught him of that which He willeth” (2:251). Elsewhere the Quran says that his kingdom was made strong and that he was given wisdom and decisive speech (38:20).',
      'The gathered people around the light are a symbolic scene: the Quran does not say when or where Dawud was given the kingdom.',
      'The passage closes with a reflection: “And if Allah had not repelled some men by others the earth would have been corrupted. But Allah is a Lord of Kindness to (His) creatures” (2:251).',
      'Three threads run through it: faith that victory comes by Allah’s leave (2:249, 2:251); patient endurance and restraint, tested at the river and asked for in prayer (2:249–250); and Allah’s will, who gives His sovereignty to whom He will (2:247).',
      '“These are the portents of Allah which We recite unto thee (Muhammad) with truth” (2:252).',
    ],
  },
};

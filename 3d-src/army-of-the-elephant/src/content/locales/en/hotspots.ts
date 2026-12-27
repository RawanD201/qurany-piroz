import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in the Quran (always with references);
 *  interpretation — an explanation of the verses' words by commentators;
 *  tradition — a claim of the later historical accounts (not in the Quran);
 *  artistic — made for this simulation.
 * Text in double quotation marks inside a Quranic statement is verbatim
 * Pickthall (1930) of the cited verse.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  kaaba: {
    title: 'The Sacred House (the Ka’bah)',
    summary: 'The House at the heart of the valley of Makkah. The Quran calls it the Ka’bah, the Sacred House.',
    role: 'The House the army is said to have set out to destroy. It is never harmed in this experience; you can approach it and look, but nothing can alter it.',
    statements: [
      { kind: 'quran', text: 'The Quran calls it “the Ka\'bah, the Sacred House, a standard for mankind”.', refs: ['5:97'] },
      { kind: 'quran', text: 'It is “the first Sanctuary appointed for mankind”, at Becca.', refs: ['3:96'] },
      { kind: 'quran', text: 'The Quran tells that Abraham and Ishmael raised the foundations of the House.', refs: ['2:127'] },
      { kind: 'quran', text: 'Quraysh are called to worship “the Lord of this House”.', refs: ['106:3'] },
      {
        kind: 'tradition',
        text: 'Early historical reports describe the House before its rebuilding by Quraysh (some years after the Year of the Elephant) as walls of stone a little higher than a man, without a roof. Its precise form at the time of the event is not known.',
      },
      { kind: 'tradition', text: 'The traditional accounts say the army never reached the House, and that it was not harmed.' },
      {
        kind: 'artistic',
        text: 'Shown with restraint as a plain cube of stone under a plain dark covering, with no inscription, ornament or door; its size is an estimate.',
      },
    ],
    refs: ['5:97', '3:96-97', '2:125-127', '106:3'],
  },
  sanctuary: {
    title: 'The open ground around the House',
    summary: 'Open ground of packed sand around the House, between it and the dwellings of the valley.',
    role: 'A place to stand and look at the House. The guided account begins and ends here.',
    statements: [
      { kind: 'quran', text: 'The House was made “a resort for mankind and sanctuary”.', refs: ['2:125'] },
      { kind: 'quran', text: 'Of the sanctuary the Quran says: “whosoever entereth it is safe”.', refs: ['3:97'] },
      { kind: 'interpretation', text: 'Many commentators see the failure of the army as a sign of the honour of the House and of the sanctuary around it.' },
      { kind: 'artistic', text: 'The extent and surface of the open ground, and the absence of other structures, are a simplified reconstruction.' },
    ],
    refs: ['2:125', '3:96-97'],
  },
  zamzam: {
    title: 'The well of Zamzam',
    summary: 'A well near the House — the main source of water in the dry valley.',
    role: 'A landmark of daily life in Makkah.',
    statements: [
      { kind: 'quran', text: 'Abraham prayed for his descendants settled “in an uncultivable valley near unto Thy holy House”.', refs: ['14:37'] },
      {
        kind: 'tradition',
        text: 'Zamzam is not named in the Quran. Later tradition links it with Hagar and Ishmael, and reports that Abd al-Muttalib — the Prophet’s grandfather, a leader of Makkah at the time of the event — dug it out again.',
      },
      { kind: 'artistic', text: 'The well-head and its wooden frame are invented, and its position is approximate.' },
    ],
    refs: ['14:37'],
  },
  makkah: {
    title: 'The dwellings of the valley',
    summary: 'Flat-roofed houses of local stone and clay around the open ground of the House.',
    role: 'Makkah as a small town of the Quraysh, as described by the historical accounts.',
    statements: [
      {
        kind: 'quran',
        text: 'Surah Quraysh, which follows Al-Fil, speaks of their caravans “in winter and summer” and of the Lord “Who hath fed them against hunger and hath made them safe from fear”.',
        refs: ['106:1-4'],
      },
      { kind: 'tradition', text: 'Historical accounts describe Makkah at the time as a town of the tribe of Quraysh, a place of pilgrimage and of trade.' },
      { kind: 'artistic', text: 'The number, layout and form of the houses are invented; little is known of the town’s appearance in the sixth century.' },
    ],
    refs: ['106:1-4'],
  },
  mountains: {
    title: 'The mountains of Makkah',
    summary: 'Steep, bare mountains of dark rock close in the valley on every side.',
    role: 'They frame the valley; later accounts say the Makkans withdrew into them as the army approached.',
    statements: [
      { kind: 'quran', text: 'Abraham spoke of “an uncultivable valley near unto Thy holy House”.', refs: ['14:37'] },
      { kind: 'tradition', text: 'Two mountains beside the sanctuary are traditionally called Abu Qubays and Qu’ayqi’an. Their shapes here are not modelled on the real mountains.' },
      { kind: 'artistic', text: 'All of the terrain is generated: heights, shapes and distances are a simplified impression, and the valleys are shortened.' },
    ],
    refs: ['14:37'],
  },
  makkans: {
    title: 'The people of Makkah',
    summary: 'Faceless silhouettes of townspeople — in the valley, watching from a mountainside, and returning afterwards.',
    role: 'They give a sense of the town and of its witnesses. No individual is depicted.',
    statements: [
      {
        kind: 'tradition',
        text: 'Later accounts say that the Quraysh could not defend Makkah against the army and withdrew to the mountains and passes around it, and that their leader Abd al-Muttalib entrusted the House to its Lord. These details are not in the Quran.',
      },
      { kind: 'interpretation', text: 'Commentators note that the surah’s first hearers knew of the event, which had happened within living memory.' },
      {
        kind: 'artistic',
        text: 'Their number, clothing and movements are invented. Out of respect, people appear only as distant, faceless figures; no individual, and never the Prophet, is depicted.',
      },
    ],
    refs: ['105:1'],
  },
  route: {
    title: 'The road through the valleys',
    summary: 'The valley road from the east by which the army approaches Makkah in this reconstruction.',
    role: 'The army marches along it in the guided account.',
    statements: [
      { kind: 'tradition', text: 'Later accounts describe the army coming north from Yemen by way of Ta’if, and camping east of Makkah before its final advance.' },
      { kind: 'artistic', text: 'The road, the gorge and the distances are invented and greatly shortened, so that the whole account can be explored on foot.' },
    ],
    refs: [],
  },
  halt: {
    title: 'Where the army halted',
    summary: 'A wide plain in the valley east of Makkah, where the army stands in this reconstruction when the birds come.',
    role: 'The place of the event in the guided account.',
    statements: [
      { kind: 'quran', text: 'The Quran says that their stratagem was brought to naught.', refs: ['105:2'] },
      {
        kind: 'tradition',
        text: 'The accounts differ about the exact place. Many associate the event with the valley of Muhassir, between Muzdalifah and Mina, through which pilgrims traditionally hasten; others mention al-Mughammis, where the army had camped.',
      },
      { kind: 'artistic', text: 'The plain shown here is invented; no real site is reproduced.' },
    ],
    refs: ['105:2'],
  },
  camp: {
    title: 'The army’s encampment',
    summary: 'Tents, fires and baggage of the army, far to the east of the House.',
    role: 'Where the army is first seen in the guided account; abandoned afterwards.',
    statements: [
      {
        kind: 'tradition',
        text: 'Later accounts say the army camped at al-Mughammis outside Makkah, seized the Makkans’ livestock — including camels of Abd al-Muttalib — and that Abd al-Muttalib went to Abraha to ask for his camels.',
      },
      { kind: 'artistic', text: 'The tents, their number and arrangement, the fires and the colours are invented.' },
    ],
    refs: [],
  },
  army: {
    title: 'The army',
    summary: 'Blocks of foot soldiers with spears, shields and plain standards, marching behind the elephants.',
    role: 'The owners of the Elephant, as reconstructed for this experience.',
    statements: [
      { kind: 'quran', text: 'The Quran calls them “the owners of the Elephant”.', refs: ['105:1'] },
      { kind: 'quran', text: 'Of their plan it asks: “Did He not bring their stratagem to naught”.', refs: ['105:2'] },
      { kind: 'tradition', text: 'Later sources identify the army as that of Abraha, the Abyssinian ruler of Yemen. Some reports give very large numbers, but they vary and cannot be relied on.' },
      {
        kind: 'artistic',
        text: 'About three thousand soldiers are shown (fewer on simpler devices) — a number chosen only to suggest scale. Their dress, weapons, standards and formation are invented, and no emblem is shown.',
      },
    ],
    refs: ['105:1-2'],
  },
  elephant: {
    title: 'The elephant',
    summary: 'A large elephant at the head of the army, with others behind it.',
    role: 'The surah takes its name from the elephant.',
    statements: [
      { kind: 'quran', text: 'The surah speaks of “the owners of the Elephant”.', refs: ['105:1'] },
      { kind: 'interpretation', text: 'Al-fīl is singular in Arabic; commentators differ on whether it means one elephant or elephants as a kind.' },
      { kind: 'tradition', text: 'Later reports name the leading elephant Mahmud. They differ on how many elephants there were: some speak of one, others of several.' },
      {
        kind: 'tradition',
        text: 'They also relate that when the elephant was turned towards Makkah it knelt and refused to go on, but rose and walked when turned in other directions.',
      },
      {
        kind: 'artistic',
        text: 'The number of elephants (nine), their size, riders and saddle cloths are invented. The kneeling is shown because it is part of the traditional account, not because the Quran describes it.',
      },
    ],
    refs: ['105:1'],
  },
  birds: {
    title: 'The birds',
    summary: 'Flocks of dark birds coming from the west, circling over the army and letting stones fall.',
    role: 'The swarms of flying creatures of Surah Al-Fil, as visualised here.',
    statements: [
      { kind: 'quran', text: '“And send against them swarms of flying creatures”', refs: ['105:3'] },
      { kind: 'quran', text: '“Which pelted them with stones of baked clay”', refs: ['105:4'] },
      {
        kind: 'interpretation',
        text: 'Abābīl is understood as ‘in flocks’ or ‘group after group’; it is not the name of a species. Commentators describe the birds differently, and their kind is not known.',
      },
      { kind: 'tradition', text: 'Some later reports say the birds came from the direction of the sea, and that each carried three stones — one in its beak and two in its feet.' },
      {
        kind: 'artistic',
        text: 'The number of birds, their size, colour and flight paths are invented. Distant birds are drawn larger than life so that the flocks stay visible.',
      },
    ],
    refs: ['105:3-4'],
  },
  stones: {
    title: 'Stones of baked clay',
    summary: 'Small stones of hardened clay, scattered over the plain where the army stood.',
    role: 'The stones of Surah Al-Fil, as visualised here.',
    statements: [
      { kind: 'quran', text: 'The birds pelted them “with stones of baked clay”.', refs: ['105:4'] },
      {
        kind: 'interpretation',
        text: 'Most commentators explain sijjīl as clay baked or hardened like brick; the same word is used elsewhere in the Quran for the stones sent upon the people of Lot.',
      },
      { kind: 'tradition', text: 'Some reports compare the stones in size to lentils or chickpeas. These descriptions vary and are not from the Quran.' },
      {
        kind: 'artistic',
        text: 'The size, colour and number of the stones, the way they fall and the dust they raise are a restrained visualisation, not a reconstruction of how the event physically happened.',
      },
    ],
    refs: ['105:4'],
  },
  aftermath: {
    title: 'The plain afterwards',
    summary: 'A still plain strewn with fallen standards, broken spear shafts, stones and drifting dust.',
    role: 'The end of the army, shown without graphic detail.',
    statements: [
      { kind: 'quran', text: 'The surah ends: “And made them like green crops devoured (by cattle)?”', refs: ['105:5'] },
      { kind: 'interpretation', text: 'ʿAṣf maʾkūl is understood as straw, leaves or stalks that have been eaten and trampled — something mighty reduced to worthless remains.' },
      { kind: 'tradition', text: 'Later accounts say that many died where they were struck or on the road as they fled, and that Abraha died after turning back towards Yemen.' },
      {
        kind: 'artistic',
        text: 'The fallen figures, the scattered debris and the dry stalks that echo the image of the verse are an artistic interpretation; out of respect, no injury is shown.',
      },
    ],
    refs: ['105:5'],
  },
  landscape: {
    title: 'The valley towards the west',
    summary: 'The valley of Makkah opens towards the west, in the direction of the sea.',
    role: 'In the guided account the flocks first appear over these western hills.',
    statements: [
      { kind: 'tradition', text: 'Some later reports say the birds came from the direction of the sea, which lies to the west of Makkah.' },
      { kind: 'artistic', text: 'The landscape is generated; the distance to the sea and the shape of the hills are not reproduced.' },
    ],
    refs: [],
  },
  surah: {
    title: 'Surah Al-Fil (105): The Elephant',
    summary: 'A surah of five verses — the primary source of this experience.',
    role: 'Read it in full in Arabic with an English translation from the Verses button.',
    statements: [
      {
        kind: 'quran',
        text: 'Its five verses: the owners of the Elephant (105:1); their stratagem brought to naught (105:2); birds in flocks sent against them (105:3); stones of baked clay (105:4); and their end, like devoured crops (105:5).',
        refs: ['105:1-5'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators generally count it among the Makkan surahs and read it as a reminder to Quraysh of how the House was protected; many read it together with Surah Quraysh (106).',
      },
      { kind: 'tradition', text: 'The identification with Abraha’s expedition and the Year of the Elephant comes from later historical accounts.' },
      { kind: 'artistic', text: 'The way the surah is staged here — the chapters, scenes and timings — is this experience’s own; the narration summarises and is not a translation.' },
    ],
    refs: ['105:1-5', '106:1-4'],
  },
  identification: {
    title: 'Abraha and the Year of the Elephant',
    summary: 'How later historical sources identify the army of Surah Al-Fil — and what remains uncertain.',
    role: 'Separates the traditional account from the text of the Quran.',
    statements: [
      {
        kind: 'quran',
        text: 'The Quran names only “the owners of the Elephant” and describes their fate. It does not name a leader, a people, a year or a place.',
        refs: ['105:1-5'],
      },
      {
        kind: 'tradition',
        text: 'Early Muslim historians, notably Ibn Ishaq (died about 767 CE), relate that Abraha al-Ashram, the Abyssinian (Aksumite) ruler of Yemen, built a great church in San’a and set out to destroy the Ka’bah, bringing an elephant or elephants with his army.',
      },
      { kind: 'tradition', text: 'They place the expedition in the year of the Prophet’s birth, conventionally dated to about 570 CE, and call it the Year of the Elephant.' },
      {
        kind: 'tradition',
        text: 'Modern historians debate the date: inscriptions from South Arabia record campaigns of Abraha in the 550s, and some scholars place the expedition earlier than 570. The details remain uncertain.',
      },
      { kind: 'artistic', text: 'No figure in this experience represents Abraha or any other named person.' },
    ],
    refs: ['105:1-5'],
  },
};

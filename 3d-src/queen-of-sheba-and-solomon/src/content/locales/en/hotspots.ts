import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified (see Classification in
 * src/core/types.ts). Quotations inside “ ” in Quranic statements are verbatim
 * from Pickthall's translation of the referenced verses (checked by tests).
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  sheba: {
    title: 'Sheba (Saba)',
    summary: 'The kingdom the hoopoe reported on, ruled by a woman who had been given abundance of all things. The Quran also speaks, elsewhere, of the gardens of Sheba.',
    role: 'One of the two places of the account. Its valley, city and palace are a reconstruction.',
    statements: [
      { kind: 'quran', text: 'The hoopoe came “from Sheba with sure tidings”.', refs: ['27:22'] },
      { kind: 'quran', text: 'It was ruled by a woman who had been given abundance of all things, and “hers is a mighty throne.”', refs: ['27:23'] },
      { kind: 'quran', text: 'There was a sign for Sheba in their dwelling-place: “Two gardens on the right hand and the left”.', refs: ['34:15'] },
      {
        kind: 'tradition',
        text: 'Sheba is usually identified with the ancient Sabaean kingdom of south-western Arabia (today Yemen), whose capital was Ma’rib. This identification comes from history, not from the Quran.',
      },
      {
        kind: 'tradition',
        text: 'Historians discuss how the account relates to the archaeology of ancient Saba; no ancient South Arabian inscription found so far names this queen.',
      },
      {
        kind: 'interpretation',
        text: 'Commentators connect the gardens of 34:15 with the irrigated oasis of Ma’rib; the verse itself names neither the place nor its waterworks.',
        refs: ['34:15'],
      },
      { kind: 'artistic', text: 'The valley, mountains, fields, city and palace are invented for this experience.' },
    ],
    refs: ['27:22-23', '34:15'],
  },
  shebaGardens: {
    title: 'The gardens',
    summary: 'Irrigated gardens of palms and fruit trees on either side of a processional way, watered by channels.',
    role: 'The setting of the Queen’s prosperous kingdom.',
    statements: [
      { kind: 'quran', text: 'The Queen had been given “(abundance) of all things”.', refs: ['27:23'] },
      { kind: 'quran', text: '“Two gardens on the right hand and the left” were a sign for Sheba in their dwelling-place.', refs: ['34:15'] },
      {
        kind: 'interpretation',
        text: '34:15 speaks of Sheba in general; it does not say these gardens belonged to the Queen’s palace or date them to her reign.',
        refs: ['34:15'],
      },
      {
        kind: 'artistic',
        text: 'The layout, channels, plants and paths are reconstructed. Ancient South Arabia is known for irrigated agriculture, but this garden is not based on a specific site.',
      },
    ],
    refs: ['27:23', '34:15'],
  },
  shebaPalace: {
    title: 'The palace and its gateway',
    summary: 'A stone podium approached by a broad stair and entered through a row of monolithic square pillars.',
    role: 'The Queen’s palace as imagined for this experience.',
    statements: [
      { kind: 'quran', text: 'The Quran mentions her throne and her chieftains, but not her palace or its architecture.', refs: ['27:23', '27:29'] },
      {
        kind: 'tradition',
        text: 'The tall monolithic pillars are inspired by ancient Sabaean temples near Ma’rib, such as the Awwam temple (popularly called Mahram Bilqis) and the Barran temple (popularly called the Throne of Bilqis). These are later popular names, not names from the Quran.',
      },
      { kind: 'artistic', text: 'The podium, stair, gateway and parapets are a reconstruction; no building of the Queen is known.' },
    ],
    refs: ['27:23', '27:29'],
  },
  shebaHall: {
    title: 'The Queen’s hall',
    summary: 'A pillared audience hall with a raised dais, a sun-disc relief, an ibex frieze and light falling from high windows.',
    role: 'Where the letter falls and where the chieftains are consulted.',
    statements: [
      { kind: 'quran', text: 'Solomon told the hoopoe to “throw it down unto them”, and the Queen spoke of the letter to her chieftains.', refs: ['27:28-29'] },
      {
        kind: 'interpretation',
        text: 'The Quran does not say where she received the letter. A hall of audience is assumed here because she addresses her chieftains.',
      },
      { kind: 'tradition', text: 'The ibex and the disc-and-crescent are well-known motifs of ancient South Arabian art.' },
      { kind: 'artistic', text: 'The hall’s plan, pillars, roof, frieze, sun-disc and lamps are invented.' },
    ],
    refs: ['27:28-35'],
  },
  throne: {
    title: 'Her throne',
    summary: 'The hoopoe reported that she had a mighty throne. Solomon asked for it to be brought before she arrived, and had it altered.',
    role: 'Shown on the Queen’s dais, then in Solomon’s hall after it is brought (27:40), and finally altered (27:41).',
    statements: [
      { kind: 'quran', text: '“hers is a mighty throne.”', refs: ['27:23'] },
      { kind: 'quran', text: 'Solomon asked: “Which of you will bring me her throne before they come unto me, surrendering?”', refs: ['27:38'] },
      { kind: 'quran', text: 'It was brought, and he “saw it set in his presence”.', refs: ['27:40'] },
      { kind: 'quran', text: '“Disguise her throne for her that we may see whether she will go aright or be of those not rightly guided.”', refs: ['27:41'] },
      { kind: 'quran', text: 'Asked “Is thy throne like this?”, she said: “(It is) as though it were the very one.”', refs: ['27:42'] },
      {
        kind: 'interpretation',
        text: 'Commentators explain the disguise as altering its features — for example its ornaments or colours — to test her discernment. The Quran does not say what was changed.',
      },
      {
        kind: 'artistic',
        text: 'Its form, gilding, cushions and gems, and the changes made in the disguise (colours and the crest emblem), are invented.',
      },
    ],
    refs: ['27:23', '27:38-42'],
    actions: ['watchTransfer'],
  },
  advisers: {
    title: 'The chieftains (al-malaʾ)',
    summary: 'The Queen consulted the leading men of her people before deciding how to answer.',
    role: 'Shown seated on benches in her hall; their number and appearance are not known.',
    statements: [
      { kind: 'quran', text: 'She said: “O chieftains! Pronounce for me in my case. I decide no case till ye are present with me.”', refs: ['27:32'] },
      {
        kind: 'quran',
        text: 'They answered: “We are lords of might and lords of great prowess, but it is for thee to command; so consider what thou wilt command.”',
        refs: ['27:33'],
      },
      { kind: 'quran', text: 'She replied that kings who enter a township ruin it, and decided to send a present.', refs: ['27:34-35'] },
      { kind: 'interpretation', text: 'Many commentators note her consultation and her preference for a measured answer over war.' },
      { kind: 'artistic', text: 'The benches, the seating, the guards and the number of chieftains are reconstructed.' },
    ],
    refs: ['27:29', '27:32-35'],
  },
  sunTerrace: {
    title: 'The sun terrace',
    summary: 'A raised terrace facing the sunrise, with an altar and a stele bearing a disc above a crescent.',
    role: 'Represents the hoopoe’s report that the Queen and her people worshipped the sun.',
    statements: [
      { kind: 'quran', text: '“I found her and her people worshipping the sun instead of Allah”.', refs: ['27:24'] },
      { kind: 'quran', text: 'What she used to worship instead of Allah held her back, “for she came of disbelieving folk”.', refs: ['27:43'] },
      {
        kind: 'tradition',
        text: 'Inscriptions show that the ancient Sabaeans worshipped several deities, among them Almaqah and a sun deity, Shams. How this relates to the Quran’s account is a matter of historical discussion.',
      },
      {
        kind: 'artistic',
        text: 'The terrace, altar, stele and the people bowing at sunrise are a reconstruction; the Quran does not describe how they worshipped.',
      },
    ],
    refs: ['27:24', '27:43'],
  },
  towerHouses: {
    title: 'The city',
    summary: 'Tall houses of stone and plaster around the palace.',
    role: 'Suggests a prosperous, populous kingdom.',
    statements: [
      { kind: 'quran', text: 'She had been given “(abundance) of all things”.', refs: ['27:23'] },
      { kind: 'tradition', text: 'Tall tower houses are a long-standing building tradition of Yemen; using them for this ancient city is an assumption.' },
      { kind: 'artistic', text: 'The houses, their number and their placement are invented.' },
    ],
    refs: ['27:23'],
  },
  letter: {
    title: 'Solomon’s letter',
    summary: 'The hoopoe was sent with a letter, which the Queen received and called noble.',
    role: 'Falls from the hoopoe before the Queen. Its words can be read here as the Quran gives them.',
    statements: [
      {
        kind: 'quran',
        text: '“Go with this my letter and throw it down unto them; then turn away and see what (answer) they return”.',
        refs: ['27:28'],
      },
      { kind: 'quran', text: 'She called it “a noble letter”.', refs: ['27:29'] },
      {
        kind: 'quran',
        text: '“Lo! it is from Solomon, and lo! it is: In the name of Allah, the Beneficent, the Merciful; Exalt not yourselves against me, but come unto me as those who surrender.”',
        refs: ['27:30-31'],
      },
      { kind: 'interpretation', text: 'Commentators differ on why she called it noble — for its seal, for its sender, or for its opening with the name of Allah.' },
      { kind: 'artistic', text: 'The scroll, its seal and the way it falls are invented; the Quran gives the words, not the form.' },
    ],
    refs: ['27:28-31'],
    actions: ['readLetter'],
  },
  queen: {
    title: 'The Queen of Sheba',
    summary: 'A woman ruling over Sheba who consulted her chieftains, sent a present, came to Solomon, and ended by submitting with Solomon to Allah.',
    role: 'Shown as a stylised figure without features; her clothing, colours and escort are invented.',
    statements: [
      {
        kind: 'quran',
        text: '“Lo! I found a woman ruling over them, and she hath been given (abundance) of all things, and hers is a mighty throne.”',
        refs: ['27:23'],
      },
      { kind: 'quran', text: 'She consulted her chieftains before deciding how to answer Solomon.', refs: ['27:32-35'] },
      {
        kind: 'quran',
        text: 'At the end she said: “My Lord! Lo! I have wronged myself, and I surrender with Solomon unto Allah, the Lord of the Worlds.”',
        refs: ['27:44'],
      },
      {
        kind: 'tradition',
        text: 'Later Muslim tradition calls her Bilqis; Ethiopian tradition calls her Makeda; the Bible tells of a queen of Sheba who visited Solomon (1 Kings 10) without naming her. The Quran does not give her name.',
      },
      { kind: 'tradition', text: 'Traditions about her life after this account (for example about marriage) are not in the Quran and are not shown.' },
      { kind: 'artistic', text: 'Her appearance, dress, diadem and movements are reconstructed; she has no facial features here.' },
    ],
    refs: ['27:23', '27:29-35', '27:42-44'],
  },
  hoopoe: {
    title: 'The hoopoe (al-hudhud)',
    summary: 'One of the birds of Solomon’s hosts. It was missing when he reviewed the birds, then returned with news of Sheba and carried his letter.',
    role: 'Flies into Solomon’s court with its report, and later lets the letter fall in the Queen’s hall.',
    statements: [
      { kind: 'quran', text: 'Solomon said: “How is it that I see not the hoopoe, or is he among the absent?”', refs: ['27:20'] },
      {
        kind: 'quran',
        text: 'It returned and said: “I have found out (a thing) that thou apprehendest not, and I come unto thee from Sheba with sure tidings.”',
        refs: ['27:22'],
      },
      { kind: 'quran', text: 'Its whole report is given in 27:22–26; open it to read it in Arabic and English.', refs: ['27:22-26'] },
      { kind: 'quran', text: 'Solomon said: “We shall see whether thou speakest truth or whether thou art of the liars.”', refs: ['27:27'] },
      {
        kind: 'interpretation',
        text: 'Solomon had been “taught the language of birds” (27:16); the Quran does not describe how the hoopoe’s speech was understood.',
        refs: ['27:16'],
      },
      { kind: 'artistic', text: 'The hoopoe’s flight path, perches, size in the scene and calls are reconstructed; its colouring follows the real bird.' },
    ],
    refs: ['27:20-28'],
    actions: ['readReport'],
  },
  gift: {
    title: 'The present and the envoys',
    summary: 'The Queen sent a present to see how Solomon would answer; he declined it and sent the envoy back.',
    role: 'Envoys with chests and pack camels arrive in Solomon’s court and later return.',
    statements: [
      { kind: 'quran', text: '“But lo! I am going to send a present unto them, and to see with what (answer) the messengers return.”', refs: ['27:35'] },
      {
        kind: 'quran',
        text: '“What! Would ye help me with wealth? But that which Allah hath given me is better than that which He hath given you. Nay it is ye (and not I) who exult in your gift.”',
        refs: ['27:36'],
      },
      { kind: 'quran', text: '“Return unto them.”', refs: ['27:37'] },
      {
        kind: 'interpretation',
        text: 'Commentators suggest the present tested whether Solomon was a king seeking wealth or a prophet; the Quran gives her purpose only as seeing what answer the messengers would bring back (27:35).',
        refs: ['27:35'],
      },
      { kind: 'artistic', text: 'The number of envoys, the chests, the camels and their route are invented; the Quran does not describe the present.' },
    ],
    refs: ['27:35-37'],
  },
  court: {
    title: 'Solomon’s court',
    summary: 'The seat of Solomon, to whom his hosts of jinn, humankind and birds were gathered.',
    role: 'The second place of the account. Its walls, courtyard, gardens and halls are a reconstruction.',
    statements: [
      {
        kind: 'quran',
        text: '“And there were gathered together unto Solomon his armies of the jinn and humankind, and of the birds, and they were set in battle order”.',
        refs: ['27:17'],
      },
      { kind: 'quran', text: 'Solomon said: “that which Allah hath given me is better than that which He hath given you”.', refs: ['27:36'] },
      { kind: 'tradition', text: 'His court is traditionally placed in Jerusalem; the Quran does not name the place.' },
      {
        kind: 'artistic',
        text: 'The hilltop platform, walls, gate, colonnades, gardens and halls are invented, inspired by Iron Age Levantine building (dressed limestone, cedar, volute capitals).',
      },
    ],
    refs: ['27:15-17', '27:36'],
  },
  courtHall: {
    title: 'The hall of audience',
    summary: 'A cedar-lined, pillared hall with a dais at its far end.',
    role: 'Where Solomon asks for the throne, where it is set, and where the Queen is asked about it.',
    statements: [
      { kind: 'quran', text: 'Solomon asked his chiefs who would bring her throne, and it was set “in his presence”.', refs: ['27:38', '27:40'] },
      { kind: 'interpretation', text: 'The Quran does not say in which part of his court this happened; a hall of audience is assumed.' },
      {
        kind: 'tradition',
        text: 'Descriptions of Solomon’s buildings with cedar, and of an ivory throne, come from the Bible (1 Kings 6–7, 10). They inspired some details here and are not Quranic.',
      },
      { kind: 'artistic', text: 'The hall, columns, panelling, frieze, lampstands and seat are invented.' },
    ],
    refs: ['27:38-42'],
  },
  solomon: {
    title: 'Prophet Solomon (Sulayman)',
    summary: 'A prophet and king, heir of David, to whom the Quran says knowledge was given.',
    role: 'Represented only by a featureless figure of light — an artistic convention of this experience, not a claim that he emitted light. No face or portrait is shown.',
    statements: [
      { kind: 'quran', text: '“And We verily gave knowledge unto David and Solomon”.', refs: ['27:15'] },
      {
        kind: 'quran',
        text: 'He said: “O mankind! Lo! we have been taught the language of birds, and have been given (abundance) of all things. This surely is evident favour.”',
        refs: ['27:16'],
      },
      {
        kind: 'quran',
        text: 'When the throne was brought he said: “This is of the bounty of my Lord, that He may try me whether I give thanks or am ungrateful.”',
        refs: ['27:40'],
      },
      {
        kind: 'interpretation',
        text: 'In 27:42 and 27:44 the translation adds “(Solomon)” in brackets: the Arabic says only “he said”. Most commentators take the speaker to be Solomon.',
        refs: ['27:42', '27:44'],
      },
      { kind: 'artistic', text: 'The figure of light, the seat and where he stands in each scene are reconstructed.' },
    ],
    refs: ['27:15-16', '27:36-44'],
  },
  birds: {
    title: 'The birds of Solomon’s hosts',
    summary: 'Birds were among the hosts gathered to Solomon, and he reviewed them.',
    role: 'Shown assembled in his courtyard in the first scene.',
    statements: [
      { kind: 'quran', text: 'Solomon said: “we have been taught the language of birds”.', refs: ['27:16'] },
      { kind: 'quran', text: 'Birds were among his gathered hosts, and “he sought among the birds” and missed the hoopoe.', refs: ['27:17', '27:20'] },
      { kind: 'artistic', text: 'Which birds were there, how many, and how they stood are invented.' },
    ],
    refs: ['27:16-17', '27:20'],
  },
  courtiers: {
    title: 'Solomon’s chiefs and court',
    summary: 'Solomon addressed his chiefs (al-malaʾ) when he asked for the throne.',
    role: 'Faceless silhouettes standing in the courtyard and the halls.',
    statements: [
      { kind: 'quran', text: '“O chiefs! Which of you will bring me her throne before they come unto me, surrendering?”', refs: ['27:38'] },
      { kind: 'quran', text: 'His hosts included jinn, humankind and birds.', refs: ['27:17'] },
      { kind: 'artistic', text: 'The people, their number, clothing and places are invented. The jinn are not depicted.' },
    ],
    refs: ['27:17', '27:38'],
  },
  glassHall: {
    title: 'The hall of glass (aṣ-ṣarḥ)',
    summary: 'The Queen was told to enter the hall; seeing it, she took it for a pool, and was told that it was a hall made smooth, of glass.',
    role: 'Its floor is shown as perfectly smooth, polished glass that mirrors the hall like still water.',
    statements: [
      {
        kind: 'quran',
        text: '“It was said unto her: Enter the hall. And when she saw it she deemed it a pool and bared her legs. (Solomon) said: Lo! it is a hall, made smooth, of glass.”',
        refs: ['27:44'],
      },
      {
        kind: 'interpretation',
        text: 'Ṣarḥ can mean a hall, a palace or a lofty building; mumarrad means made smooth; qawārīr means glass. Commentators explain that water lay beneath the glass, so that it looked like a pool; the verse itself says only that she deemed it a pool.',
      },
      { kind: 'interpretation', text: 'Some commentators read the scene as showing that appearances can mislead, preparing for the recognition that follows.' },
      {
        kind: 'artistic',
        text: 'The hall’s size, walls, columns, open roof and light are invented; only the smooth glass floor comes from the verse. You can switch on the commentators’ reading (water and fish beneath the glass) to compare.',
      },
    ],
    refs: ['27:44'],
    actions: ['glassReading'],
  },
  transfer: {
    title: 'The bringing of the throne',
    summary: 'Two offers were made to bring the throne; it was brought by “one with whom was knowledge of the Scripture”.',
    role: 'A restrained light marks the moment the throne leaves Sheba and the moment it stands in Solomon’s hall. You can watch it from any angle.',
    statements: [
      {
        kind: 'quran',
        text: '“A stalwart of the jinn said: I will bring it thee before thou canst rise from thy place. Lo! I verily am strong and trusty for such work.”',
        refs: ['27:39'],
      },
      { kind: 'quran', text: '“One with whom was knowledge of the Scripture said: I will bring it thee before thy gaze returneth unto thee.”', refs: ['27:40'] },
      {
        kind: 'tradition',
        text: 'The Quran does not name the one with knowledge of the Scripture. Some commentators name him Asaf son of Barkhiya, a scribe of Solomon; others say it was Solomon himself.',
      },
      {
        kind: 'interpretation',
        text: 'Commentators understand the transfer as a miracle granted by Allah. The Quran states that it happened and that Solomon called it of the bounty of his Lord; it describes no mechanism, and none is claimed here.',
        refs: ['27:40'],
      },
      { kind: 'artistic', text: 'The column of light, the sparkles and the fading are visual signs only; they do not show how it happened.' },
    ],
    refs: ['27:38-41'],
    actions: ['watchTransfer'],
  },
  statement: {
    title: 'Her statement',
    summary: 'In the hall of glass she acknowledged that she had wronged herself and submitted with Solomon to Allah.',
    role: 'The conclusion of the account (27:44).',
    statements: [
      { kind: 'quran', text: '“My Lord! Lo! I have wronged myself, and I surrender with Solomon unto Allah, the Lord of the Worlds.”', refs: ['27:44'] },
      {
        kind: 'interpretation',
        text: '“With Solomon” (maʿa Sulaymān) is understood as submitting alongside him to Allah — not submitting to Solomon himself.',
      },
      { kind: 'interpretation', text: '“I have wronged myself” is commonly understood as referring to her former worship of the sun (27:24).', refs: ['27:24'] },
      { kind: 'artistic', text: 'Her pose, the hall and the light of the scene are reconstructed.' },
    ],
    refs: ['27:44', '27:24'],
    actions: ['readStatement'],
  },
  identity: {
    title: 'The Queen’s name and the historical Sheba',
    summary: 'The Quran does not name the Queen. Later traditions do, and historians discuss the ancient kingdom of Saba.',
    role: 'A note on identifications that are not stated in the Quran.',
    statements: [
      { kind: 'quran', text: 'The Quran calls her “a woman ruling over them” and names her country Sheba.', refs: ['27:22-23'] },
      { kind: 'tradition', text: 'Later Muslim tradition calls her Bilqis (Bilqīs). The name does not occur in the Quran and is not used in the narration here.' },
      {
        kind: 'tradition',
        text: 'The Bible (1 Kings 10; 2 Chronicles 9) tells of a queen of Sheba who visited Solomon, without naming her; Ethiopian tradition (the Kebra Nagast) calls her Makeda.',
      },
      {
        kind: 'tradition',
        text: 'Sheba is usually identified with the Sabaean kingdom of south-western Arabia (Yemen), with its capital at Ma’rib. No ancient inscription found so far names this queen.',
      },
      { kind: 'artistic', text: 'Nothing in this experience depends on any of these identifications.' },
    ],
    refs: ['27:22-23'],
  },
};

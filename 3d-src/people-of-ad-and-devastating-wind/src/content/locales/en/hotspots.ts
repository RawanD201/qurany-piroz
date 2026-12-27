import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — the Quranic account: stated in the cited verses (always with references);
 *  interpretation — an explanation of a passage, a view of commentators, or a
 *    later (traditional, historical or geographical) claim the Quran does not make;
 *  artistic — made for this simulation.
 * Text in double quotation marks is verbatim Pickthall (1930) of the cited verse.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  settlement: {
    title: 'The settlement of ʿĀd',
    summary: 'A reconstructed settlement of ʿĀd: a walled town of tower houses and courtyards, a plaza and a columned hall, with an oasis below it and dunes beyond.',
    role: 'The setting of the account — shown standing before the storm, in the storm and afterwards.',
    statements: [
      { kind: 'quran', text: 'ʿĀd “were arrogant in the land without right, and they said: Who is mightier than us in power?”', refs: ['41:15'] },
      { kind: 'quran', text: 'God had empowered them as He had not empowered later listeners, and given them hearing, sight and hearts.', refs: ['46:26'] },
      { kind: 'quran', text: 'They were made successors after the people of Noah and given “growth of stature”.', refs: ['7:69'] },
      {
        kind: 'interpretation',
        text: 'Commentators differ on what “growth of stature” means — strength, size or abundance. This experience makes no claim about anyone’s physical size.',
        refs: ['7:69'],
      },
      {
        kind: 'artistic',
        text: 'The size, plan, walls, buildings and materials are an artistic reconstruction, not a historical model, and are not based on any particular archaeological site.',
      },
    ],
    refs: ['41:15', '46:26', '7:69'],
  },
  gate: {
    title: 'The west gate',
    summary: 'A gateway in the city wall facing the dunes, from where the storm comes in this reconstruction.',
    role: 'Free exploration begins here. In the storm, sand piles against the wall around it.',
    statements: [
      { kind: 'quran', text: 'Hud asked his people whether they sought “strongholds, that haply ye may last for ever”.', refs: ['26:129'] },
      { kind: 'artistic', text: 'The wall, its gates and towers are invented. The Quran does not say whether the settlement was walled.' },
      { kind: 'artistic', text: 'The direction the storm comes from is an artistic choice; the Quran says only that the cloud came toward their valleys.', refs: ['46:24'] },
    ],
    refs: ['26:128-130', '46:24'],
  },
  walls: {
    title: 'The city wall and towers',
    summary: 'A thick mud-brick wall with towers and crenellations surrounds the settlement.',
    role: 'Conveys the settlement’s sense of security. In the storm the windward side takes the brunt, and parts of it give way.',
    statements: [
      { kind: 'quran', text: '“And seek ye out strongholds, that haply ye may last for ever?”', refs: ['26:129'] },
      {
        kind: 'interpretation',
        text: 'Commentators explain the word translated “strongholds” (maṣāniʿ) in several ways: fortresses, palaces, or reservoirs for water.',
        refs: ['26:129'],
      },
      { kind: 'artistic', text: 'The wall, its height and the pattern of its damage are reconstruction.' },
    ],
    refs: ['26:128-130'],
  },
  streets: {
    title: 'Streets and avenues',
    summary: 'A main avenue links the gates and the plaza; narrower streets run between the tower houses and courtyards.',
    role: 'Routes for exploration — and, in the storm, channels along which sand and dust sweep.',
    statements: [
      { kind: 'artistic', text: 'The street plan and the scenes of daily life are invented for this experience. The Quran does not describe them.' },
      { kind: 'artistic', text: 'People are shown only as small, faceless figures. No names, numbers or customs are attributed to them.' },
    ],
    refs: [],
  },
  towerHouses: {
    title: 'Tower houses',
    summary: 'Houses of several storeys in mud brick and plaster, with small windows, lime-washed bands and crenellated parapets.',
    role: 'Show a prosperous, confident settlement. In the storm parapets and upper storeys fall; their lower walls remain.',
    statements: [
      { kind: 'quran', text: 'When the wind had passed, nothing could be seen but “their dwellings”.', refs: ['46:25'] },
      {
        kind: 'artistic',
        text: 'The tower-house style is inspired by traditional mud-brick architecture of the Arabian Peninsula. Using it here is an artistic choice; it does not date or locate the settlement.',
      },
    ],
    refs: ['46:25'],
  },
  courtyard: {
    title: 'Courtyard houses',
    summary: 'Walled courtyards with rooms along their sides, some shaded by a palm.',
    role: 'Part of the reconstructed settlement; in the storm their windward walls may be pushed over and sand fills them.',
    statements: [
      { kind: 'artistic', text: 'The courtyard houses, their plan and the damage they suffer are invented for this experience.' },
      { kind: 'quran', text: 'The wind is described as: “Destroying all things by commandment of its Lord.”', refs: ['46:25'] },
    ],
    refs: ['46:25'],
  },
  plaza: {
    title: 'The plaza and market',
    summary: 'An open paved square with market stalls, in front of the columned hall.',
    role: 'A place of gathering: in the second chapter, a crowd stands here as the account of the warning is told.',
    statements: [
      { kind: 'quran', text: 'Hud addressed his people and they answered him.', refs: ['46:21-23'] },
      { kind: 'artistic', text: 'The Quran does not say where the warning was heard. The plaza, the stalls and the gathering are reconstruction.' },
    ],
    refs: ['46:21-23'],
  },
  columnHall: {
    title: 'The columned hall',
    summary: 'A great hall of tall stone columns on a raised platform at the heart of the settlement.',
    role: 'A monumental building that conveys power and permanence. In the storm many of its columns fall; some remain standing.',
    statements: [
      { kind: 'quran', text: 'Al-Fajr mentions “many-columned Iram, The like of which was not created in the lands”.', refs: ['89:6-8'] },
      {
        kind: 'interpretation',
        text: 'Commentators differ on whether Iram names the tribe or its ancestor, or a city, and on whether “many-columned” refers to tall buildings, columns, tent poles or the people’s stature. This hall is one artistic possibility, not an identification.',
        refs: ['89:7'],
      },
      { kind: 'artistic', text: 'The hall’s design, size and the way its columns fall are invented.' },
    ],
    refs: ['89:6-8'],
  },
  monuments: {
    title: 'Monuments on the high places',
    summary: 'Tall stone towers stand on the hilltops around the valley.',
    role: 'Recall Hud’s question about building on every high place.',
    statements: [
      { kind: 'quran', text: 'Hud asked: “Build ye on every high place a monument for vain delight?”', refs: ['26:128'] },
      { kind: 'interpretation', text: 'Commentators explain these as landmarks or towers raised for display and amusement rather than need.' },
      { kind: 'artistic', text: 'Their form, number and positions are invented.' },
    ],
    refs: ['26:128-130'],
  },
  stronghold: {
    title: 'The stronghold',
    summary: 'A fortress on a rocky hill above the road, with a tall keep.',
    role: 'Recalls the strongholds mentioned in Hud’s message; in the storm the top of its keep falls.',
    statements: [
      { kind: 'quran', text: '“And seek ye out strongholds, that haply ye may last for ever?”', refs: ['26:129'] },
      { kind: 'quran', text: '“And if ye seize by force, seize ye as tyrants?”', refs: ['26:130'] },
      { kind: 'interpretation', text: 'The word translated “strongholds” is also explained as palaces or as water cisterns.', refs: ['26:129'] },
      { kind: 'artistic', text: 'The fortress, its hill and its damage are invented.' },
    ],
    refs: ['26:128-131'],
  },
  oasis: {
    title: 'Gardens and springs',
    summary: 'Palm groves, irrigated plots and spring-fed pools along the wadi below the settlement, with a stone cistern.',
    role: 'Shows the bounty the people had been given. In the storm, palms are stripped and uprooted and the springs are choked with sand.',
    statements: [
      { kind: 'quran', text: 'Hud reminded them that God had aided them “with cattle and sons. And gardens and watersprings.”', refs: ['26:133-134'] },
      { kind: 'quran', text: 'He promised that if they turned to God, He would “cause the sky to rain abundance on you”.', refs: ['11:52'] },
      { kind: 'artistic', text: 'The palms, fields, pools and cistern are reconstruction.' },
    ],
    refs: ['26:132-135', '11:52'],
  },
  herds: {
    title: 'Herds',
    summary: 'Cattle grazing near the oasis.',
    role: 'Part of the prosperity Hud reminded his people of. The herd is not shown during or after the storm.',
    statements: [
      { kind: 'quran', text: 'God had aided them “with cattle and sons”.', refs: ['26:133'] },
      { kind: 'artistic', text: 'The kind and number of animals are invented.' },
    ],
    refs: ['26:132-134'],
  },
  dunes: {
    title: 'The wind-curved sandhills',
    summary: 'Long, curving ridges of sand stretch away to the west and south-west.',
    role: 'The landscape in which the account is set; the storm crosses these dunes towards the settlement.',
    statements: [
      { kind: 'quran', text: 'Hud warned his people “among the wind-curved sandhills” — al-aḥqāf, which gives Surah 46 its name.', refs: ['46:21'] },
      {
        kind: 'interpretation',
        text: 'Al-aḥqāf is usually explained as long, curving ridges of sand. Many later writers placed ʿĀd in southern Arabia; this is a traditional view, not stated in the Quran, and no site is established.',
      },
      { kind: 'artistic', text: 'The dune field, its shape and its position relative to the settlement are reconstruction.' },
    ],
    refs: ['46:21'],
  },
  townspeople: {
    title: 'The people of ʿĀd',
    summary: 'The inhabitants, shown only as small, faceless figures.',
    role: 'They go about daily life, gather, watch the cloud approach, and go indoors as the wind arrives. They are not shown again.',
    statements: [
      {
        kind: 'quran',
        text: 'They “denied the revelations of their Lord and flouted His messengers and followed the command of every froward potentate”.',
        refs: ['11:59'],
      },
      { kind: 'artistic', text: 'Their appearance, number and clothing are invented. No names, language or customs are attributed to them.' },
      { kind: 'artistic', text: 'Out of respect, no one is shown being harmed, and no bodies are depicted.' },
    ],
    refs: ['11:59', '41:15'],
  },
  warning: {
    title: 'The warning',
    summary: 'This marker recalls the warning Hud gave his people. Hud is not depicted.',
    role: 'A point for reading the warning and the people’s reply.',
    statements: [
      { kind: 'quran', text: '“O my people! Serve Allah! Ye have no other Allah save Him.”', refs: ['11:50'] },
      { kind: 'quran', text: 'He warned them “among the wind-curved sandhills”: “Lo! I fear for you the doom of a tremendous Day.”', refs: ['46:21'] },
      { kind: 'quran', text: 'They replied: “Then bring upon us that wherewith thou threatenest us, if thou art of the truthful.”', refs: ['46:22'] },
      { kind: 'artistic', text: 'The marker’s position, where the settlement meets the dunes, is only a reminder of 46:21; the Quran does not give the place.' },
    ],
    refs: ['46:21-23', '11:50-57', '7:65-71'],
  },
  cloud: {
    title: 'The approaching cloud',
    summary: 'A wall of dust rising from the desert and rolling towards the settlement.',
    role: 'The storm can be watched from anywhere as it approaches, darkens the sky and reaches the walls.',
    statements: [
      { kind: 'quran', text: 'They saw it “as a dense cloud coming toward their valleys” and said: “Here is a cloud bringing us rain.”', refs: ['46:24'] },
      { kind: 'quran', text: '“Nay, but it is that which ye did seek to hasten, a wind wherein is painful torment”.', refs: ['46:24'] },
      {
        kind: 'artistic',
        text: 'Its appearance as a towering wall of dust, its size, speed and direction are an artistic visualisation. The Quran does not describe its structure or how it formed.',
      },
    ],
    refs: ['46:24-25'],
  },
  wind: {
    title: 'The wind',
    summary: 'Sand and dust driven through the streets, the sky dark, visibility closing in.',
    role: 'The central event. You can walk in the storm and watch it from different places.',
    statements: [
      { kind: 'quran', text: '“Therefor We let loose on them a raging wind in evil days”.', refs: ['41:16'] },
      { kind: 'quran', text: '“they were destroyed by a fierce roaring wind”.', refs: ['69:6'] },
      { kind: 'quran', text: '“Destroying all things by commandment of its Lord.”', refs: ['46:25'] },
      {
        kind: 'interpretation',
        text: 'Commentators explain ṣarṣar (41:16, 69:6) as a wind that is intensely cold, loud or violent, and ʿātiyah (69:6) as one that exceeds all bounds.',
      },
      { kind: 'artistic', text: 'The Quran gives no wind speed, temperature or pressure, and none is claimed. The motion of the sand and dust is a visualisation.' },
    ],
    refs: ['41:16', '69:6-7', '46:24-25', '51:41-42'],
  },
  damaged: {
    title: 'Damaged dwellings',
    summary: 'Tower houses without their upper storeys, broken parapets, walls half-buried in sand.',
    role: 'Shows the aftermath: the dwellings remain, empty.',
    statements: [
      { kind: 'quran', text: '“And morning found them so that naught could be seen save their dwellings.”', refs: ['46:25'] },
      { kind: 'quran', text: '“(Their fate) is manifest unto you from their (ruined and deserted) dwellings.”', refs: ['29:38'] },
      { kind: 'artistic', text: 'Which parts fall and how much sand gathers are invented for this experience.' },
    ],
    refs: ['46:25', '29:38'],
  },
  fallenPalms: {
    title: 'Fallen palms',
    summary: 'Palms of the oasis stripped of their fronds, many uprooted and lying on the sand.',
    role: 'Part of the ruined landscape after the storm.',
    statements: [
      { kind: 'quran', text: 'The wind swept men away “as though they were uprooted trunks of palm-trees”.', refs: ['54:20'] },
      { kind: 'quran', text: 'One would have seen them “lying overthrown, as they were hollow trunks of palm-trees”.', refs: ['69:7'] },
      {
        kind: 'interpretation',
        text: 'In both verses the comparison is to the people who were struck down. The palms here are only part of the reconstructed oasis; they are not a depiction of anyone, nor a claim about physical remains.',
      },
      { kind: 'artistic', text: 'Which palms are stripped or uprooted, and how they lie, is an artistic reconstruction.' },
    ],
    refs: ['54:19-21', '69:6-8'],
  },
  emptyStreets: {
    title: 'Empty streets',
    summary: 'The avenue and the streets, silent and half-filled with sand.',
    role: 'Conveys the outcome without depicting it: no one remains.',
    statements: [
      { kind: 'quran', text: '“Canst thou (O Muhammad) see any remnant of them?”', refs: ['69:8'] },
      { kind: 'quran', text: 'Hud and those who believed with him were saved by a mercy from God.', refs: ['11:58', '7:72'] },
      { kind: 'artistic', text: 'The sand drifts and the state of the streets are reconstruction.' },
    ],
    refs: ['69:8', '11:58', '7:72'],
  },
  duration: {
    title: 'Seven nights and eight days',
    summary: 'The length of the wind as the Quran gives it, and how this experience shows it.',
    role: 'Explains the day-and-night counter shown during the storm.',
    statements: [
      { kind: 'quran', text: 'God “imposed on them” the wind “for seven long nights and eight long days”.', refs: ['69:7'] },
      { kind: 'quran', text: 'Al-Qamar speaks of “a day of constant calamity”.', refs: ['54:19'] },
      { kind: 'interpretation', text: 'The word ḥusūman (69:7) is explained by commentators as ‘in succession, without a break’, or as ‘cutting off’.' },
      { kind: 'artistic', text: 'The storm here is shortened to under two minutes, with a counter marking each of the eight days and seven nights.' },
    ],
    refs: ['69:6-8', '54:19'],
  },
  location: {
    title: 'Where did ʿĀd live?',
    summary: 'What the Quran says about the place, and what later sources suggest.',
    role: 'A note on geography; the landscape here does not represent a real place.',
    statements: [
      { kind: 'quran', text: 'Hud warned his people “among the wind-curved sandhills”.', refs: ['46:21'] },
      { kind: 'quran', text: 'Al-Fajr mentions “many-columned Iram”.', refs: ['89:7'] },
      {
        kind: 'interpretation',
        text: 'Many later scholars placed ʿĀd in the sands of southern Arabia. Modern claims identifying particular ruins with ʿĀd or Iram are disputed, and none is presented here as established.',
      },
      { kind: 'artistic', text: 'This settlement and its landscape are imagined. They do not represent any real site.' },
    ],
    refs: ['46:21', '89:6-8'],
  },
};

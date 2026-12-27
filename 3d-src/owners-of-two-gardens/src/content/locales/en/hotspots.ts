import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — the Quranic account: stated in the passage (always with references);
 *  interpretation — meaning, word senses or the views of commentators;
 *  artistic — made for this experience.
 * Text in double quotation marks inside a Quranic statement is verbatim
 * Pickthall (1930) of the cited verse (checked by tests/content.test.ts).
 * Literal glosses of Arabic words use single quotation marks.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  gardens: {
    title: 'The two gardens',
    summary:
      'Two walled vineyards ringed with date palms, with a field of grain between them and a river running through their midst — an artistic reconstruction of the gardens described in Al-Kahf 18:32–33.',
    role: 'The setting of the parable, shown flourishing — and ruined after the owner’s words.',
    statements: [
      { kind: 'quran', text: 'One of the two men was assigned “two gardens of grapes”, surrounded “with date-palms”, with tillage between them.', refs: ['18:32'] },
      { kind: 'quran', text: '“Each of the gardens gave its fruit and withheld naught thereof.”', refs: ['18:33'] },
      {
        kind: 'interpretation',
        text: 'The few details given — vines, palms, crops and flowing water — are commonly understood as a picture of complete abundance in which nothing was lacking.',
        refs: ['18:32-33'],
      },
      {
        kind: 'artistic',
        text: 'The size, walls, gates, rows, trellises, channels and setting are a plausible reconstruction. The Quran does not say where the gardens were, how large they were or how they were laid out.',
      },
    ],
    refs: ['18:32-33'],
  },
  grapevines: {
    title: 'Grapevines',
    summary: 'Rows of vines trained on timber trellises, heavy with bunches of grapes.',
    role: 'The gardens’ chief produce — and, in their ruin, the centre of the parable’s turning point.',
    statements: [
      { kind: 'quran', text: 'The gardens are “two gardens of grapes” (jannatayn min aʿnāb).', refs: ['18:32'] },
      { kind: 'quran', text: 'In the end the garden was “all ruined on its trellises” (khāwiyatun ʿalā ʿurūshihā).', refs: ['18:42'] },
      {
        kind: 'interpretation',
        text: 'ʿUrūsh are the frames or trellises on which vines are raised (the word is also used for roofs). Commentators explain the phrase as the vines having fallen in together with their supports.',
        refs: ['18:42'],
      },
      { kind: 'artistic', text: 'Row spacing, trellis design, grape varieties and colours are reconstruction.' },
    ],
    refs: ['18:32', '18:42'],
  },
  arbor: {
    title: 'The arbor',
    summary: 'A walkway roofed with vines on a timber frame, leading from the gateway into the west garden.',
    role: 'Where the owner enters his garden, and where the conversation is staged.',
    statements: [
      { kind: 'quran', text: '“And he went into his garden, while he (thus) wronged himself.”', refs: ['18:35'] },
      {
        kind: 'quran',
        text: 'His companion said: “If only, when thou enteredst thy garden, thou hadst said: That which Allah willeth (will come to pass)! There is no strength save in Allah!”',
        refs: ['18:39'],
      },
      { kind: 'artistic', text: 'The arbor and the place of the conversation are reconstruction; the Quran does not say where in the garden the two men spoke.' },
    ],
    refs: ['18:35', '18:39'],
  },
  datePalms: {
    title: 'Date palms',
    summary: 'Tall date palms ring both gardens, with bunches of dates ripening beneath their crowns.',
    role: 'The palms enclose the vineyards, as the verse describes.',
    statements: [
      { kind: 'quran', text: '“We had surrounded both with date-palms”.', refs: ['18:32'] },
      { kind: 'interpretation', text: 'Commentators understand the verse to mean that the palms enclosed the vineyards on every side, like a living fence.', refs: ['18:32'] },
      { kind: 'artistic', text: 'The two rows of palms, their spacing and the colour of the dates are reconstruction.' },
    ],
    refs: ['18:32'],
  },
  tillage: {
    title: 'The tillage between the gardens',
    summary: 'A field of grain between the two gardens, watered from the river.',
    role: 'The third kind of produce named in the parable.',
    statements: [
      { kind: 'quran', text: 'Allah “had put between them tillage” (zarʿ).', refs: ['18:32'] },
      { kind: 'interpretation', text: 'Zarʿ means sown crops in general; the verse does not say which crop was grown.', refs: ['18:32'] },
      { kind: 'artistic', text: 'Grain is shown as one plausible crop; the field’s size and furrows are reconstruction.' },
    ],
    refs: ['18:32'],
  },
  river: {
    title: 'The river',
    summary: 'A river rising at a spring runs between the two gardens.',
    role: 'The source of the gardens’ water.',
    statements: [
      { kind: 'quran', text: '“And We caused a river to gush forth therein.”', refs: ['18:33'] },
      {
        kind: 'interpretation',
        text: 'The Arabic, wa fajjarnā khilālahumā naharā, speaks of a river made to burst forth and flow ‘amid the two of them’.',
        refs: ['18:33'],
      },
      { kind: 'artistic', text: 'The river’s course, its spring, the bridge and the banks are reconstruction.' },
    ],
    refs: ['18:33'],
  },
  channels: {
    title: 'Irrigation channels',
    summary: 'Raised, mud-lined channels lead water from the river through wooden sluices into the gardens, along the avenues and around the palm belts.',
    role: 'Shows one way the river’s water could reach every part of the gardens.',
    statements: [
      { kind: 'quran', text: 'The gardens were watered by a river: “We caused a river to gush forth therein.”', refs: ['18:33'] },
      { kind: 'artistic', text: 'Channels, sluices and their layout are not mentioned in the Quran; they are reconstructed as one plausible way of watering the gardens from the river.' },
    ],
    refs: ['18:33'],
  },
  entrance: {
    title: 'The garden’s gateway',
    summary: 'A gateway in the low mud-brick wall around the west garden.',
    role: 'Where the owner and his companion enter the garden.',
    statements: [
      { kind: 'quran', text: 'The owner “went into his garden”, and his companion spoke of the moment “when thou enteredst thy garden”.', refs: ['18:35', '18:39'] },
      { kind: 'artistic', text: 'The walls and gateways are reconstruction: the Quran mentions palms around the gardens, not walls.' },
    ],
    refs: ['18:35', '18:39'],
  },
  crossing: {
    title: 'The central crossing',
    summary: 'A timber footbridge where the path between the two gateways crosses the river.',
    role: 'A central place from which both gardens, the tillage and the river can be seen.',
    statements: [
      { kind: 'quran', text: 'The tillage lay between the two gardens, and the river flowed amid them.', refs: ['18:32-33'] },
      { kind: 'artistic', text: 'The bridge, the causeway and this viewpoint are reconstruction.' },
    ],
    refs: ['18:32-33'],
  },
  spring: {
    title: 'The spring',
    summary: 'Where the river rises among rocks at the foot of the hill.',
    role: 'An imagined source for the river that waters the gardens.',
    statements: [
      { kind: 'quran', text: '“And We caused a river to gush forth therein.”', refs: ['18:33'] },
      { kind: 'interpretation', text: 'The verb fajjara is used of water bursting or welling forth.', refs: ['18:33'] },
      { kind: 'artistic', text: 'The spring, its rocks and its place are invented; the Quran does not say where the river came from.' },
    ],
    refs: ['18:33'],
  },
  overlook: {
    title: 'The hill overlook',
    summary: 'A low hill north of the gardens from which the whole estate can be seen — flourishing, or ruined.',
    role: 'A place to compare the two states of the gardens.',
    statements: [
      { kind: 'quran', text: 'In his garden the owner said: “I think not that all this will ever perish.”', refs: ['18:35'] },
      { kind: 'artistic', text: 'The hill and the view are reconstruction.' },
    ],
    refs: ['18:35'],
  },
  surroundings: {
    title: 'The surrounding land',
    summary: 'Dry, stony ground with sparse shrubs surrounds the watered gardens.',
    role: 'A contrast that makes the gardens’ green stand out.',
    statements: [
      {
        kind: 'interpretation',
        text: 'The verses do not describe the land around the gardens. The contrast here only underlines that their plenty depended on water — and, in the verses, on what Allah had given.',
        refs: ['18:32-33'],
      },
      { kind: 'artistic', text: 'The arid landscape, hills and mountains are reconstruction. No location is claimed.' },
    ],
    refs: ['18:32-33'],
  },
  owner: {
    title: 'The owner of the two gardens',
    summary: 'One of the two men of the parable — the one to whom the two gardens were given.',
    role: 'Shown as a symbolic, faceless figure in rich clothing.',
    statements: [
      { kind: 'quran', text: 'He told his companion: “I am more than thee in wealth, and stronger in respect of men.”', refs: ['18:34'] },
      {
        kind: 'quran',
        text: 'He said: “I think not that the Hour will ever come, and if indeed I am brought back unto my Lord I surely shall find better than this as a resort.”',
        refs: ['18:36'],
      },
      { kind: 'quran', text: 'In the end he wrung his hands for all he had spent, saying: “Would that I had ascribed no partner to my Lord!”', refs: ['18:42'] },
      {
        kind: 'interpretation',
        text: 'Commentators relay differing reports about who the two men were — for example two brothers or two partners — and some give names. These reports are not in the Quran and are not established; none is used here.',
      },
      { kind: 'artistic', text: 'His figure, clothing and gestures are symbolic reconstruction. He is given no face, name or history.' },
    ],
    refs: ['18:34-36', '18:42-43'],
  },
  companion: {
    title: 'His companion',
    summary: 'The other man of the parable, who answered the owner and reminded him of Allah.',
    role: 'Shown as a faceless figure in plain clothing.',
    statements: [
      { kind: 'quran', text: '“Disbelievest thou in Him Who created thee of dust, then of a drop (of seed), and then fashioned thee a man?”', refs: ['18:37'] },
      { kind: 'quran', text: '“But He is Allah, my Lord, and I ascribe unto my Lord no partner.”', refs: ['18:38'] },
      { kind: 'quran', text: '“Though thou seest me as less than thee in wealth and children, Yet it may be that my Lord will give me better than thy garden”.', refs: ['18:39-40'] },
      {
        kind: 'interpretation',
        text: 'His reply is often cited as a model of sincere reminder: he points to the Creator, to Allah’s will and to Allah’s power — mā shāʾa Allāh, lā quwwata illā billāh — rather than to himself.',
        refs: ['18:37-39'],
      },
      { kind: 'artistic', text: 'His figure and gestures are reconstruction; he is given no face, name or history.' },
    ],
    refs: ['18:37-41'],
  },
  workers: {
    title: 'The men of the gardens',
    summary: 'Labourers picking grapes, reaping grain and tending the water.',
    role: 'An image of the owner’s household and workforce — present while the gardens flourish, absent in the ruin.',
    statements: [
      { kind: 'quran', text: 'The owner boasted that he was “stronger in respect of men” (aʿazzu nafarā).', refs: ['18:34'] },
      { kind: 'quran', text: 'In the end “he had no troop of men to help him as against Allah”.', refs: ['18:43'] },
      { kind: 'interpretation', text: 'Nafar means a group of men — family, followers or servants; commentators mention his children and his servants.', refs: ['18:34'] },
      { kind: 'artistic', text: 'Who these men were, how many, their clothing and their work are reconstruction.' },
    ],
    refs: ['18:34', '18:43'],
  },
  ruinedTrellises: {
    title: 'Fallen on its trellises',
    summary: 'The vines lie collapsed with their frames; the leaves have fallen and the grapes have shrivelled and dropped.',
    role: 'The ruin of the gardens’ fruit, as the parable describes it.',
    statements: [
      { kind: 'quran', text: '“And his fruit was beset (with destruction).”', refs: ['18:42'] },
      { kind: 'quran', text: 'He wrung his hands “for all that he had spent upon it, when (now) it was all ruined on its trellises”.', refs: ['18:42'] },
      {
        kind: 'interpretation',
        text: 'Uḥīṭa bi-thamarihi means literally ‘his fruit was encompassed’ — destroyed on every side. Khāwiyatun ʿalā ʿurūshihā describes the garden fallen in upon its frames: empty, its supports collapsed.',
        refs: ['18:42'],
      },
      { kind: 'artistic', text: 'The order and appearance of the collapse are reconstruction; the Quran does not describe them.' },
    ],
    refs: ['18:42'],
  },
  lostWater: {
    title: 'The water lost',
    summary: 'The river bed and the channels lie dry, and stretches of bank have slumped.',
    role: 'Shows one of the two possibilities the companion named.',
    statements: [
      { kind: 'quran', text: 'His companion warned: “Or some morning the water thereof will be lost in the earth so that thou canst not make search for it.”', refs: ['18:41'] },
      { kind: 'quran', text: 'He also warned that his Lord might send on the garden “a bolt from heaven”.', refs: ['18:40'] },
      {
        kind: 'interpretation',
        text: 'The Quran does not say which of these happened, or whether either did: it says that his fruit was destroyed and the garden fell in upon its trellises.',
        refs: ['18:42'],
      },
      { kind: 'artistic', text: 'The river and channels running dry is an artistic choice for this experience, not a statement of how the garden was ruined.' },
    ],
    refs: ['18:40-42'],
  },
  barrenGround: {
    title: 'Barren ground',
    summary: 'Pale, cracked, bare earth where the crops and the gardens’ green growth had been.',
    role: 'The opposite of the flourishing tillage.',
    statements: [
      { kind: 'quran', text: 'His companion warned that some morning the garden might become “a smooth hillside”.', refs: ['18:40'] },
      {
        kind: 'interpretation',
        text: 'Ṣaʿīdan zalaqā is bare ground so smooth that the foot slips on it — land on which nothing grows. Pickthall renders it ‘a smooth hillside’.',
        refs: ['18:40'],
      },
      { kind: 'artistic', text: 'The colours and textures of the barren ground are reconstruction.' },
    ],
    refs: ['18:40'],
  },
  witheredPalms: {
    title: 'Withered palms',
    summary: 'Palms whose dates have fallen and whose fronds hang brown and broken.',
    role: 'The ruin reached all of the owner’s fruit.',
    statements: [
      { kind: 'quran', text: '“And his fruit was beset (with destruction).”', refs: ['18:42'] },
      {
        kind: 'interpretation',
        text: 'Many commentators take ‘his fruit’ (thamaruhu) to include all his produce; some read thamar in 18:34 as wealth of every kind.',
        refs: ['18:34', '18:42'],
      },
      { kind: 'artistic', text: 'Whether the palms themselves withered is not stated; the brown fronds and fallen dates are reconstruction.' },
    ],
    refs: ['18:42'],
  },
  lesson: {
    title: 'The lesson of the parable',
    summary: 'What the passage itself draws from the story.',
    role: 'The reflection at the end of the guided account.',
    statements: [
      { kind: 'quran', text: '“In this case is protection only from Allah, the True, He is Best for reward, and best for consequence.”', refs: ['18:44'] },
      { kind: 'quran', text: 'The life of the world is likened to water from the sky that mingles with the earth’s plants until they become “dry twigs that the winds scatter”.', refs: ['18:45'] },
      {
        kind: 'quran',
        text: '“Wealth and children are an ornament of the life of the world. But the good deeds which endure are better in thy Lord\'s sight for reward, and better in respect of hope.”',
        refs: ['18:46'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators explain that the parable does not condemn wealth itself. The owner’s fault, in the verses, is pride over others, the belief that his garden would never perish, doubt about the Hour, and forgetting that it was Allah who gave — which he himself regretted as ascribing partners to his Lord.',
        refs: ['18:34-36', '18:42'],
      },
      {
        kind: 'interpretation',
        text: 'The companion’s words — mā shāʾa Allāh, lā quwwata illā billāh — are widely recommended for anyone who sees something pleasing in what they have.',
        refs: ['18:39'],
      },
      { kind: 'artistic', text: 'The way the lesson is staged here — the light, the ruin and the figures’ gestures — is reconstruction.' },
    ],
    refs: ['18:44-46', '18:39', '18:42'],
  },
  identities: {
    title: 'Who were the two men?',
    summary: 'The Quran calls them simply ‘two men’ in a similitude.',
    role: 'A note on what is not known.',
    statements: [
      { kind: 'quran', text: '“Coin for them a similitude: Two men”.', refs: ['18:32'] },
      {
        kind: 'interpretation',
        text: 'The passage is a mathal (similitude). Some commentators relay reports identifying the men — for example as two brothers or two partners — and some give names. These come from later reports, are not in the Quran and are not established.',
      },
      {
        kind: 'interpretation',
        text: 'Many commentators read the parable together with the verses just before it, which tell the Prophet to keep patient company with those who call on their Lord and not to look beyond them, desiring the adornment of this world.',
        refs: ['18:28'],
      },
      { kind: 'artistic', text: 'No names, place, period or archaeological evidence are given or claimed in this experience.' },
    ],
    refs: ['18:28', '18:32'],
  },
};

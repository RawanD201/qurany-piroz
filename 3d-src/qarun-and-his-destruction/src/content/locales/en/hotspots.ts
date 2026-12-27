import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in the Quran (always with references);
 *  interpretation — an interpretation or a view of commentators;
 *  tradition — a claim of later sources (the Bible, reports in commentaries);
 *  artistic — made for this simulation.
 * Text in double quotation marks inside a Quranic statement is verbatim
 * Pickthall (1930) of the cited verse; Pickthall renders Qārūn as "Korah".
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  estate: {
    title: 'Qarun’s dwelling',
    summary:
      'A walled estate on a raised terrace: gateway towers, a colonnaded forecourt with a pool, a hall, storerooms and a garden. The Quran speaks of his dwelling but does not describe it.',
    role: 'The centre of the account. Explore it while it stands; in stage 5 the earth swallows it.',
    statements: [
      { kind: 'quran', text: '“So We caused the earth to swallow him and his dwelling-place.”', refs: ['28:81'] },
      {
        kind: 'interpretation',
        text: 'The Arabic word translated “dwelling-place” is dār: a house or residence, often with its grounds. The verse gives no size, plan or appearance.',
        refs: ['28:81'],
      },
      {
        kind: 'artistic',
        text: 'The layout, architecture, colours and materials are invented for this experience. They are not modelled on any one historical culture, and no location is claimed.',
      },
    ],
    refs: ['28:81'],
  },
  estateGate: {
    title: 'The gateway',
    summary: 'Two painted towers hung with banners frame the gateway; a ramp leads up from the open ground where his people gather in stage 2.',
    role: 'The procession comes out through this gateway in stage 3.',
    statements: [
      { kind: 'quran', text: '“Then went he forth before his people in his pomp.”', refs: ['28:79'] },
      { kind: 'artistic', text: 'The towers, banners, gilding and open cedar doors are a reconstruction.' },
    ],
    refs: ['28:79'],
  },
  forecourt: {
    title: 'The forecourt',
    summary: 'A paved court with painted colonnades, a pool and palms just inside the gateway.',
    role: 'The procession sets out from here. You can walk through it to the hall and the storerooms.',
    statements: [
      { kind: 'quran', text: 'His people warned him about his wealth: “Exult not; lo! Allah loveth not the exultant”.', refs: ['28:76'] },
      { kind: 'artistic', text: 'The colonnades, pool and decoration are invented to suggest abundance. The Quran does not describe Qarun’s house.' },
    ],
    refs: ['28:76'],
  },
  hall: {
    title: 'The hall',
    summary: 'A tall hall with a painted frieze, gilded capitals, lit windows and an upper storey, fronted by a portico.',
    role: 'The heart of the dwelling. In this reconstruction the ground gives way beneath it first.',
    statements: [
      { kind: 'quran', text: 'Qarun credited his wealth to himself: “I have been given it only on account of knowledge I possess.”', refs: ['28:78'] },
      {
        kind: 'interpretation',
        text: 'Commentators differ on what knowledge he meant — skill in trade and earning, or a claim that God gave it to him because He knew he deserved it. Either way he did not acknowledge it as a favour.',
        refs: ['28:78'],
      },
      { kind: 'artistic', text: 'The hall cannot be entered; its form and decoration are invented.' },
    ],
    refs: ['28:78'],
  },
  storerooms: {
    title: 'The storerooms',
    summary: 'A row of storerooms opening onto the inner court. Walk in to see chests, ingots, jars, bales of dyed cloth and vessels of gold and silver.',
    role: 'Shows a great fortune, as the verse describes, without counting it.',
    statements: [
      {
        kind: 'quran',
        text: 'God gave him “so much treasure that the stores thereof would verily have been a burden for a troop of mighty men”.',
        refs: ['28:76'],
      },
      {
        kind: 'interpretation',
        text: 'The Arabic mafātiḥahu is understood by many translators and commentators as “its keys”: the keys of his treasure-stores were too heavy for a band of strong men. Pickthall renders it “the stores thereof”. Either reading conveys a vast fortune without giving a figure.',
        refs: ['28:76'],
      },
      { kind: 'artistic', text: 'The number of rooms and everything in them are invented. The Quran gives no quantity or value, and none is claimed here.' },
    ],
    refs: ['28:76'],
  },
  treasures: {
    title: 'Treasures',
    summary: 'Chests of gold, stacked ingots, storage jars, bales of cloth, and gold and silver vessels on cedar shelves.',
    role: 'To be looked at and reflected on — nothing here can be collected or counted.',
    statements: [
      { kind: 'quran', text: 'The Quran calls them treasures (kunūz): “We gave him so much treasure”.', refs: ['28:76'] },
      {
        kind: 'quran',
        text: 'He was counselled to seek the Hereafter with what God had given him, without neglecting his portion of the world, and to do good and not corruption.',
        refs: ['28:77'],
      },
      {
        kind: 'tradition',
        text: 'Some later reports transmitted in commentaries give extravagant figures for his wealth and the number of his keys. They are not in the Quran and are not used here.',
      },
      { kind: 'artistic', text: 'Every object is a reconstruction; the Quran does not say what his treasures consisted of.' },
    ],
    refs: ['28:76-77'],
  },
  garden: {
    title: 'The garden',
    summary: 'Palms, flower beds, a gilded fountain and a pavilion with cushions, inside the dwelling’s walls.',
    role: 'Comfort and ease inside the walls — all of it gone in the aftermath.',
    statements: [
      { kind: 'quran', text: 'The counsel did not forbid the good things of the world: “neglect not thy portion of the world”.', refs: ['28:77'] },
      { kind: 'artistic', text: 'The garden, the fountain and the pavilion are invented for this experience.' },
    ],
    refs: ['28:77'],
  },
  procession: {
    title: 'The procession',
    summary: 'Standards, attendants in rich robes, porters carrying chests, a closed litter between parasols, and bearers of trays with vessels.',
    role: 'Stage 3: Qarun goes forth before his people.',
    statements: [
      { kind: 'quran', text: '“Then went he forth before his people in his pomp.”', refs: ['28:79'] },
      {
        kind: 'interpretation',
        text: 'The word rendered “pomp” is zīnatihi, “his adornment” or finery. Commentators describe splendid clothing, mounts and attendants.',
        refs: ['28:79'],
      },
      {
        kind: 'tradition',
        text: 'Some commentaries transmit detailed reports of this procession — numbers of riders, colours of garments. They are not in the Quran and are not reproduced.',
      },
      { kind: 'artistic', text: 'Every element of the procession, its order and its colours is invented. No numbers are claimed.' },
    ],
    refs: ['28:79'],
  },
  litter: {
    title: 'The closed litter',
    summary: 'A curtained litter under a gilded canopy, carried on poles between parasol bearers.',
    role: 'It represents Qarun, who is not shown as a figure.',
    statements: [
      { kind: 'quran', text: '“Then went he forth before his people in his pomp.”', refs: ['28:79'] },
      {
        kind: 'artistic',
        text: 'The Quran does not say how he travelled. The closed litter is a device of this experience, so that Qarun himself is not depicted.',
      },
    ],
    refs: ['28:79'],
  },
  townspeople: {
    title: 'The townspeople',
    summary: 'Faceless silhouettes going about an ordinary day.',
    role: 'The people among whom Qarun lived.',
    statements: [
      { kind: 'quran', text: "“Now Korah was of Moses' folk, but he oppressed them”.", refs: ['28:76'] },
      { kind: 'interpretation', text: '“Moses’ folk” is generally understood as the Children of Israel.', refs: ['28:76'] },
      { kind: 'artistic', text: 'Their number, clothing and activities are reconstruction. People are shown only as faceless silhouettes.' },
    ],
    refs: ['28:76'],
  },
  advisers: {
    title: 'His people who counselled him',
    summary: 'A group gathered before the gateway in stage 2.',
    role: 'They speak the counsel recorded in 28:76–77.',
    statements: [
      { kind: 'quran', text: '“Exult not; lo! Allah loveth not the exultant”.', refs: ['28:76'] },
      {
        kind: 'quran',
        text: '“But seek the abode of the Hereafter in that which Allah hath given thee and neglect not thy portion of the world, and be thou kind even as Allah hath been kind to thee, and seek not corruption in the earth”.',
        refs: ['28:77'],
      },
      { kind: 'interpretation', text: 'Commentators generally understand the speakers as the believers among his people.', refs: ['28:76'] },
      { kind: 'artistic', text: 'Where and when they spoke, and how many they were, is not stated. The gathering at the gate is a reconstruction.' },
    ],
    refs: ['28:76-77'],
  },
  admirers: {
    title: 'Those who desired the life of this world',
    summary: 'People crowding close to watch the procession pass (warm rings in stage 4).',
    role: 'One of the two responses the Quran records.',
    statements: [
      {
        kind: 'quran',
        text: 'They said: “Ah, would that we had the like of what hath been given unto Korah! Lo! he is lord of rare good fortune”.',
        refs: ['28:79'],
      },
      { kind: 'quran', text: 'The next morning, those who had coveted his place said: “Ah, welladay! the disbelievers never prosper”.', refs: ['28:82'] },
      { kind: 'artistic', text: 'Their places beside the street and the warm rings are devices of this experience.' },
    ],
    refs: ['28:79', '28:82'],
  },
  knowledgeable: {
    title: 'Those who had been given knowledge',
    summary: 'A calmer group standing apart at the edge of the square (pale rings in stage 4).',
    role: 'The other response the Quran records.',
    statements: [
      {
        kind: 'quran',
        text: 'They said: “Woe unto you! The reward of Allah for him who believeth and doeth right is better, and only the steadfast will obtain it”.',
        refs: ['28:80'],
      },
      { kind: 'interpretation', text: 'Commentators generally understand this knowledge as knowledge of God and of what truly lasts, rather than worldly learning.', refs: ['28:80'] },
      { kind: 'artistic', text: 'Where they stood and the pale rings are devices of this experience.' },
    ],
    refs: ['28:80'],
  },
  formerGenerations: {
    title: 'Remains of an older settlement',
    summary: 'Broken walls and column drums on the hill north-east of the town.',
    role: 'A symbolic reminder of the question asked in 28:78.',
    statements: [
      {
        kind: 'quran',
        text: '“Knew he not that Allah had destroyed already of the generations before him men who were mightier than him in strength and greater in respect of following?”',
        refs: ['28:78'],
      },
      {
        kind: 'interpretation',
        text: '“Greater in respect of following” (aktharu jamʿan) is also understood as greater in what they amassed — more wealth or more people.',
        refs: ['28:78'],
      },
      {
        kind: 'artistic',
        text: 'These ruins are invented. The Quran does not say that the remains of earlier generations could be seen from Qarun’s town, and no particular people is represented.',
      },
    ],
    refs: ['28:78'],
  },
  fissures: {
    title: 'The broken ground',
    summary: 'Cracks run out from the edge of the hollow; the lip has slumped towards it, and a few slabs lie tipped over the edge.',
    role: 'What is left of the ground giving way.',
    statements: [
      { kind: 'quran', text: '“So We caused the earth to swallow him and his dwelling-place.”', refs: ['28:81'] },
      {
        kind: 'artistic',
        text: 'The fissures, the slumped lip and the fragments are an artistic visualisation. The Quran does not describe the ground afterwards, and no geological mechanism is claimed.',
      },
    ],
    refs: ['28:81'],
  },
  hollow: {
    title: 'Where the dwelling stood',
    summary: 'A sunken hollow of bare, churned earth. Nothing of the dwelling, its storerooms, its treasures or its garden is left.',
    role: 'The aftermath: the sudden loss of wealth, status and security.',
    statements: [
      { kind: 'quran', text: '“Then he had no host to help him against Allah, nor was he of those who can save themselves.”', refs: ['28:81'] },
      {
        kind: 'quran',
        text: 'After naming Qarun with Pharaoh and Haman, the Quran says: “So We took each one in his sin”, and of them “was he whom We caused the earth to swallow”.',
        refs: ['29:39-40'],
      },
      { kind: 'interpretation', text: 'Commentators understand the one swallowed by the earth in 29:40 to be Qarun, in the light of 28:81.', refs: ['29:40', '28:81'] },
      {
        kind: 'artistic',
        text: 'The size, depth and appearance of the hollow are invented. The Quran does not describe what remained, and no site is identified.',
      },
    ],
    refs: ['28:81', '29:39-40'],
  },
  onlookers: {
    title: 'Those who had coveted his place',
    summary: 'People at the edge of the sunken ground the next morning.',
    role: 'Their changed words close the account.',
    statements: [
      {
        kind: 'quran',
        text: '“And morning found those who had coveted his place but yesterday crying: Ah, welladay! Allah enlargeth the provision for whom He will of His slaves and straiteneth it (for whom He will).”',
        refs: ['28:82'],
      },
      { kind: 'quran', text: '“If Allah had not been gracious unto us He would have caused it to swallow us (also).”', refs: ['28:82'] },
      {
        kind: 'interpretation',
        text: 'The exclamation rendered “Ah, welladay!” (way-ka-anna) is explained by commentators as an expression of sudden realisation, close to “Do you not see that…”.',
        refs: ['28:82'],
      },
      { kind: 'artistic', text: 'That they gathered at the place is a reconstruction; the verse reports what they said, not where.' },
    ],
    refs: ['28:82'],
  },
  town: {
    title: 'The town',
    summary: 'A town of plastered mud-brick houses around a square, with an enclosure wall and fields beyond.',
    role: 'The setting: ordinary homes in contrast with the dwelling.',
    statements: [
      { kind: 'quran', text: "Qarun “was of Moses' folk”, and he is named together with Pharaoh and Haman.", refs: ['28:76', '29:39', '40:24'] },
      {
        kind: 'interpretation',
        text: 'Because he is named with Pharaoh and Haman, commentators connect the account with the time of Moses; they differ on whether it took place in Egypt or after the Exodus. The Quran names no place.',
        refs: ['29:39', '40:23-24'],
      },
      { kind: 'artistic', text: 'The town, its size and its buildings are invented. No historical location is claimed.' },
    ],
    refs: ['28:76', '29:39', '40:23-24'],
  },
  townGate: {
    title: 'The town gate',
    summary: 'A gateway in the town’s enclosure on the road from the west.',
    role: 'An entrance to the town for free exploration.',
    statements: [{ kind: 'artistic', text: 'The enclosure wall, its gateway and towers are invented. The Quran does not describe the town.' }],
    refs: [],
  },
  streets: {
    title: 'Streets and alleys',
    summary: 'Narrow streets of packed earth between the houses; the main street links the town gate, the square and the dwelling.',
    role: 'The procession’s route in stage 3.',
    statements: [
      { kind: 'quran', text: '“Then went he forth before his people in his pomp.”', refs: ['28:79'] },
      { kind: 'artistic', text: 'The street plan and the route of the procession are invented.' },
    ],
    refs: ['28:79'],
  },
  houses: {
    title: 'Houses of the town',
    summary: 'Flat-roofed houses of plastered mud brick with small windows, wooden beams and roof parapets — modest beside the dwelling.',
    role: 'Ordinary homes. They still stand in the aftermath.',
    statements: [
      {
        kind: 'quran',
        text: 'The onlookers said: “Allah enlargeth the provision for whom He will of His slaves and straiteneth it (for whom He will)”.',
        refs: ['28:82'],
      },
      { kind: 'artistic', text: 'The house forms are loosely based on traditional building in the dry lands of the Near East; no particular period or place is claimed.' },
    ],
    refs: ['28:82'],
  },
  square: {
    title: 'The square',
    summary: 'The open centre of the town, with a well.',
    role: 'The procession passes here; the two groups of 28:79–80 watch from its edges in stage 4.',
    statements: [
      { kind: 'quran', text: 'The display drew two responses: from those who desired the life of this world, and from those who had been given knowledge.', refs: ['28:79-80'] },
      { kind: 'artistic', text: 'The square and the well are invented.' },
    ],
    refs: ['28:79-80'],
  },
  fields: {
    title: 'Fields',
    summary: 'Cultivated fields outside the walls: young crops, ripening grain and ploughed earth.',
    role: 'Daily work around the town.',
    statements: [
      { kind: 'quran', text: '“Allah enlargeth the provision for whom He will of His slaves and straiteneth it (for whom He will).”', refs: ['28:82'] },
      { kind: 'artistic', text: 'The fields and crops are invented.' },
    ],
    refs: ['28:82'],
  },
  landscape: {
    title: 'The landscape',
    summary: 'A broad plain, open to the west, with hills to the north, east and south.',
    role: 'The surroundings of the reconstructed town.',
    statements: [{ kind: 'artistic', text: 'The landscape is invented. The Quran does not say where Qarun lived.' }],
    refs: [],
  },
  names: {
    title: 'Qarun and “Korah”: a note on the name',
    summary: 'Pickthall’s translation renders the Arabic name Qārūn as “Korah”, the name of a figure in the Hebrew Bible.',
    role: 'Explains the name used in the translation and how the accounts relate.',
    statements: [
      { kind: 'quran', text: 'The Quran names Qārūn in three surahs: in this account, with Pharaoh and Haman, and among those to whom Moses was sent.', refs: ['28:76', '29:39', '40:23-24'] },
      {
        kind: 'tradition',
        text: 'The Book of Numbers (chapter 16) tells of Korah, who rebelled against Moses and Aaron, and of the earth opening and swallowing him with his household and goods. Its details differ from the Quran’s account, which centres on wealth and arrogance.',
      },
      {
        kind: 'interpretation',
        text: 'Many commentators identify Qarun with the Korah of Numbers and describe him as a kinsman of Moses; the Quran itself says only that he was of Moses’ people.',
        refs: ['28:76'],
      },
      { kind: 'tradition', text: 'Reports of the size of his fortune, the number of his keys and the details of his procession come from later sources and are not used here.' },
      { kind: 'artistic', text: 'This experience uses the name Qarun in its own text and keeps “Korah” only inside Pickthall’s translation.' },
    ],
    refs: ['28:76', '29:39', '40:23-24'],
  },
};

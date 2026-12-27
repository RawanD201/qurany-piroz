import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in Quran 2:259 (or another cited verse), always with references;
 *  interpretation — an explanation of the verse's words or a view of commentators;
 *  tradition — a later, attributed report (names, places, details);
 *  artistic — a visual reconstruction made for this simulation.
 * Text in double quotation marks (“ ”) is verbatim Pickthall (1930) of the
 * cited verse; single quotation marks (‘ ’) mark glosses of Arabic words.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  town: {
    title: 'The ruined town',
    summary:
      'A reconstructed, abandoned settlement on a low hill. The Quran calls it a township (qarya) that had fallen into ruin, and gives it no name and no location.',
    role: 'The setting of the account: the man’s question is about this town.',
    statements: [
      {
        kind: 'quran',
        text: 'The man passed by “a township which had fallen into utter ruin” and exclaimed: “How shall Allah give this township life after its death?”',
        refs: ['2:259'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators explain the Arabic khāwiyatun ʿalā ʿurūshihā as a place emptied of its people, whose roofs fell in first and whose walls then collapsed on top of them.',
      },
      {
        kind: 'tradition',
        text: 'Many classical commentaries report that the town was Jerusalem (Bayt al-Maqdis) after its destruction by the Babylonian king Nebuchadnezzar; other places are also named. These are later reports — the Quran does not name the town.',
      },
      { kind: 'artistic', text: 'The hill, the plan, the stone houses, the town wall, the well and the landscape are invented for this simulation and copy no real site.' },
    ],
    refs: ['2:259'],
  },
  fallenRoofs: {
    title: 'Roofs fallen in, walls upon them',
    summary:
      'Inside the ruined houses, roof beams and slabs of packed earth lie on the floors, with stones from the walls fallen on top of them.',
    role: 'A visual reading of how commentators explain the Arabic phrase describing the town.',
    statements: [
      { kind: 'quran', text: 'The verse describes the township as one “which had fallen into utter ruin”.', refs: ['2:259'] },
      {
        kind: 'interpretation',
        text: 'The phrase khāwiyatun ʿalā ʿurūshihā is explained as ‘fallen down upon its roofs’: the roofs (ʿurūsh) collapsed and the walls fell upon them. Khāwiya is also explained as ‘empty’ — emptied of its people.',
      },
      {
        kind: 'artistic',
        text: 'The house plans and materials — stone walls, timber beams and roofs of packed earth — are a plausible reconstruction of an ancient Near Eastern town, not a description from the Quran.',
      },
    ],
    refs: ['2:259'],
  },
  streets: {
    title: 'Empty streets',
    summary: 'Streets and lanes run from the gates to a small square. Fallen stones and broken pottery lie where they dropped.',
    role: 'Free exploration: walk the streets and enter the ruined houses through their doorways.',
    statements: [
      { kind: 'quran', text: 'The man speaks of the town’s death: “How shall Allah give this township life after its death?”', refs: ['2:259'] },
      { kind: 'interpretation', text: 'The town’s “death” is generally understood as its ruin and the loss of its people.' },
      { kind: 'artistic', text: 'The street plan, the square, the scattered stones and the pottery are invented.' },
    ],
    refs: ['2:259'],
  },
  gate: {
    title: 'The broken gate',
    summary: 'The road from the south-west enters the town through a gateway in its ruined wall.',
    role: 'Where the road meets the town. The guided account enters the ruins here.',
    statements: [
      { kind: 'quran', text: 'The man was “passing by a township” when he saw its ruin.', refs: ['2:259'] },
      { kind: 'artistic', text: 'The Quran does not say whether the town was walled. The wall, its towers and gates and the road are invented.' },
    ],
    refs: ['2:259'],
  },
  well: {
    title: 'The dry well',
    summary: 'A ring of stones around a dry shaft in the small square, one coping stone fallen beside it.',
    role: 'A sign of a place that once had daily life and now has none.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the town as dead: “How shall Allah give this township life after its death?”', refs: ['2:259'] },
      { kind: 'artistic', text: 'The well is an invented detail. The Quran says nothing about the town’s water or its square.' },
    ],
    refs: ['2:259'],
  },
  hall: {
    title: 'A large ruined building',
    summary: 'The largest ruin in the town, with the stumps of columns and a fallen column drum inside its broken walls.',
    role: 'A landmark for exploration near the square.',
    statements: [
      { kind: 'quran', text: 'The whole township is described as having “fallen into utter ruin”.', refs: ['2:259'] },
      { kind: 'artistic', text: 'Its purpose is unknown and its form is invented; it represents no particular kind of building.' },
    ],
    refs: ['2:259'],
  },
  fields: {
    title: 'Abandoned fields',
    summary: 'Old field plots, terraces and olive trees around the hill, dry and untended.',
    role: 'The land around the dead town — and, at the end, the land that turns green again.',
    statements: [
      { kind: 'quran', text: 'The Quran describes the township as dead: it asks how Allah will give it “life after its death”.', refs: ['2:259'] },
      { kind: 'artistic', text: 'The fields, terraces, olive trees and the dry season shown are invented; the verse does not describe the land around the town.' },
    ],
    refs: ['2:259'],
  },
  traveller: {
    title: 'The man who passed by',
    summary: 'A traveller who passed by the ruined town. The Quran does not give his name; he is shown only as a faceless figure.',
    role: 'The centre of the account: his question, his death for a hundred years, his revival and his acknowledgement.',
    statements: [
      { kind: 'quran', text: 'He passed by the ruined township and asked how Allah would give it life after its death.', refs: ['2:259'] },
      { kind: 'quran', text: '“And Allah made him die a hundred years, then brought him back to life.”', refs: ['2:259'] },
      { kind: 'quran', text: 'Allah made him “a token unto mankind”.', refs: ['2:259'] },
      {
        kind: 'tradition',
        text: 'Classical commentators report different names for him — most often ʿUzayr (Ezra), also Armiyā (Jeremiah) — and other views. These are later reports; the Quran does not name him, and this simulation does not identify him.',
      },
      {
        kind: 'artistic',
        text: 'His appearance, clothing, journey and actions (walking, resting, sitting up, standing) are reconstruction. He is shown faceless and at a distance out of respect, since some reports identify him with a prophet.',
      },
    ],
    refs: ['2:259'],
  },
  question: {
    title: 'The question',
    summary: 'Here he stops on the road and looks up at the ruins.',
    role: 'The moment of the question that the rest of the account answers.',
    statements: [
      { kind: 'quran', text: 'He exclaimed: “How shall Allah give this township life after its death?”', refs: ['2:259'] },
      {
        kind: 'quran',
        text: 'The verse begins “Or (bethink thee of) the like of him”, joining it to the verse before, about a king who argued with Abraham, who said: “My Lord is He Who giveth life and causeth death”.',
        refs: ['2:258', '2:259'],
      },
      { kind: 'interpretation', text: 'Many commentators understand his words as wonder at how a place so completely dead could live again; the verse records only the question.' },
      { kind: 'artistic', text: 'The place where he stops and his gesture are invented.' },
    ],
    refs: ['2:258-259'],
  },
  restingPlace: {
    title: 'The resting place',
    summary: 'A shaded spot beside the road, by a broken field wall and an old tree, where he is shown resting and where the hundred years pass.',
    role: 'Chapters 4 to 7 take place here.',
    statements: [
      { kind: 'quran', text: '“And Allah made him die a hundred years, then brought him back to life.”', refs: ['2:259'] },
      { kind: 'quran', text: 'Asked how long he had stayed, he said: “I have tarried a day or part of a day.”', refs: ['2:259'] },
      {
        kind: 'interpretation',
        text: 'Some commentators explain his answer by the time of day: he had died early in the day and was raised before sunset, so, seeing the sun still up, he added ‘or part of a day’. The light in these scenes follows that explanation.',
      },
      {
        kind: 'artistic',
        text: 'The tree, the wall, the shade, his lying down to rest and the veiling of his form are reconstruction. His death is not shown, and the Quran does not describe where or how it happened.',
      },
    ],
    refs: ['2:259'],
  },
  food: {
    title: 'His food',
    summary: 'A basket of figs and grapes set down beside him — unchanged after a hundred years.',
    role: 'The first thing he is told to look at.',
    statements: [
      { kind: 'quran', text: '“Just look at thy food and drink which have not rotted!”', refs: ['2:259'] },
      { kind: 'interpretation', text: 'The Arabic lam yatasannah is explained as ‘it has not changed with the passing years’.' },
      { kind: 'tradition', text: 'Some commentators report that his food was figs or grapes. The Quran does not say what it was.' },
      { kind: 'artistic', text: 'The woven basket and its contents are reconstruction.' },
    ],
    refs: ['2:259'],
  },
  drink: {
    title: 'His drink',
    summary: 'A covered clay jug and a cup beside the basket — unchanged after a hundred years.',
    role: 'Shown with his food, as the verse mentions them together.',
    statements: [
      { kind: 'quran', text: '“Just look at thy food and drink which have not rotted!”', refs: ['2:259'] },
      { kind: 'tradition', text: 'Reports differ on what his drink was; juice and milk are both mentioned. The Quran does not say.' },
      { kind: 'artistic', text: 'The jug, its cloth cover and the cup are reconstruction.' },
    ],
    refs: ['2:259'],
  },
  donkey: {
    title: 'His donkey',
    summary: 'The man’s donkey: with him on the road, and after the hundred years restored before his eyes.',
    role: 'The second thing he is told to look at.',
    statements: [
      { kind: 'quran', text: '“Look at thine ass!”', refs: ['2:259'] },
      { kind: 'quran', text: 'Then: “look at the bones, how We adjust them and then cover them with flesh!”', refs: ['2:259'] },
      { kind: 'interpretation', text: 'Many commentators understand these to be the donkey’s bones, restored as he watched; some say they were the man’s own. The verse does not specify.' },
      {
        kind: 'artistic',
        text: 'The donkey’s appearance, its blanket and baskets, its walk, its fading during the hundred years and the way its restoration is shown — pale fragments coming together, then its form filling in from a soft light — are a symbolic visualisation, not a description of how it happened.',
      },
    ],
    refs: ['2:259'],
  },
  bones: {
    title: 'The bones',
    summary: 'After the hundred years, only a few pale fragments remain where the donkey stood. They are shown as smooth, abstract shapes, without anatomical detail.',
    role: 'What is restored before his eyes — the sign that answers his question.',
    statements: [
      { kind: 'quran', text: '“look at the bones, how We adjust them and then cover them with flesh!”', refs: ['2:259'] },
      {
        kind: 'interpretation',
        text: 'Pickthall’s word ‘adjust’ renders nunshizuhā, explained as ‘We raise them and set them in place’. In another recognised reading, nunshiruhā, the meaning is ‘We bring them back to life’.',
      },
      { kind: 'interpretation', text: 'Whose bones they were is not stated in the verse; most commentators say the donkey’s, some say his own.' },
      { kind: 'artistic', text: 'The fragments are deliberately abstract: smooth pale shapes, half-buried in sand, with no skeleton, wound or decay shown.' },
    ],
    refs: ['2:259'],
  },
  tree: {
    title: 'The tree that grew',
    summary: 'A sapling beside the resting place that grows into a young tree while the hundred years pass. The old tree beside it gives the shade.',
    role: 'A visual measure of the passing of a hundred years.',
    statements: [
      { kind: 'quran', text: 'The verse states the length of time: “a hundred years”.', refs: ['2:259'] },
      { kind: 'artistic', text: 'Both trees are invented. The Quran does not describe what happened at the place during the hundred years.' },
    ],
    refs: ['2:259'],
  },
  recognition: {
    title: 'Recognition',
    summary: 'Where he stands at the end, facing the town.',
    role: 'The end of the account: his acknowledgement.',
    statements: [
      { kind: 'quran', text: '“And when (the matter) became clear unto him, he said: I know now that Allah is Able to do all things.”', refs: ['2:259'] },
      { kind: 'quran', text: 'All this was so that he would be “a token unto mankind”.', refs: ['2:259'] },
      {
        kind: 'interpretation',
        text: 'In some recognised readings of the Arabic, the word is read as a command addressed to him — ‘Know that Allah is Able to do all things’. Pickthall follows the reading ‘I know’.',
      },
      { kind: 'artistic', text: 'His standing pose and the land turning green around him are imagined.' },
    ],
    refs: ['2:259'],
  },
  land: {
    title: 'Life returning to the land',
    summary: 'At the end, grass and flowers spread over the dry land, the trees come into leaf and birds fly — a symbolic image of life after death.',
    role: 'A visual echo of the man’s question about giving life after death.',
    statements: [
      {
        kind: 'quran',
        text: 'The Quran speaks of the earth in the same words as his question: “how He quickeneth the earth after her death. Lo! He verily is the Quickener of the Dead”.',
        refs: ['30:50'],
      },
      {
        kind: 'interpretation',
        text: 'His words in 2:259, yuḥyī hādhihi Allāhu baʿda mawtihā (‘give this life after its death’), closely match yuḥyī al-arḍa baʿda mawtihā in 30:50.',
      },
      { kind: 'tradition', text: 'Some reports add that the town was rebuilt and lived in again during the hundred years. The Quran does not say this.' },
      { kind: 'artistic', text: 'Verse 2:259 does not say that the land or the town was restored. The greening shown here is a symbolic visualisation made for this simulation.' },
    ],
    refs: ['30:50', '2:259'],
  },
  identity: {
    title: 'Who was he? Which town?',
    summary: 'The Quran names neither the man nor the town. Later commentators recorded different reports, given here only as attributed traditions.',
    role: 'A note on identifications that are not part of the verse.',
    statements: [
      { kind: 'quran', text: 'The verse speaks only of “the like of him who, passing by a township” saw its ruin.', refs: ['2:259'] },
      {
        kind: 'tradition',
        text: 'The man: classical commentaries (for example those of al-Ṭabarī and Ibn Kathīr) report several names. The most often reported is ʿUzayr (Ezra); others say Armiyā (Jeremiah); still other names are mentioned.',
      },
      {
        kind: 'tradition',
        text: 'The town: the most common report identifies it with Jerusalem (Bayt al-Maqdis) after its destruction by Nebuchadnezzar (Bukhtanaṣṣar). Other places are also named.',
      },
      { kind: 'interpretation', text: 'Because these identifications rest on reports rather than on the Quran, many scholars note that the lesson of the verse does not depend on them.' },
      { kind: 'artistic', text: 'This simulation does not name the man and does not place the town anywhere real. Its landscape is invented.' },
    ],
    refs: ['2:259'],
  },
};

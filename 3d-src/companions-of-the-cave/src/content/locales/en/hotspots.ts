import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in the Quran (always with references);
 *  interpretation — an interpretation of the verses or a view of commentators;
 *  tradition — a claim of later historical or religious sources, or a modern proposal;
 *  artistic — made for this simulation.
 * Text in double quotation marks in a Quranic statement is verbatim Pickthall (1930).
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  cave: {
    title: 'The cave (al-Kahf)',
    summary: 'The cave in which the young men took refuge. The surah is named after it: Al-Kahf, “The Cave”.',
    role: 'The centre of the experience: the still interior, the mouth facing the valley, and the world changing outside.',
    statements: [
      { kind: 'quran', text: 'The young men fled for refuge to the Cave and prayed for mercy and for right conduct in their plight.', refs: ['18:10'] },
      { kind: 'quran', text: 'They were told to seek refuge in the Cave, where their Lord would spread His mercy for them.', refs: ['18:16'] },
      { kind: 'quran', text: 'They stayed in their cave three hundred years and nine more, and God knows best how long they stayed.', refs: ['18:25', '18:26'] },
      { kind: 'interpretation', text: 'In Arabic, kahf usually means a large cave in a mountainside. The Quran gives no further description of its size or shape.' },
      { kind: 'artistic', text: 'The mountain, the cliff, the terrace and the inside of the cave — a passage, a chamber and a side cleft — are an artistic reconstruction.' },
    ],
    refs: ['18:9-10', '18:16', '18:25-26'],
  },
  entrance: {
    title: 'The mouth of the cave',
    summary: 'The opening of the cave, facing north over the valley in this reconstruction.',
    role: 'Where the light — and the world — outside meet the stillness inside.',
    statements: [
      {
        kind: 'quran',
        text: '“And thou mightest have seen the sun when it rose move away from their cave to the right, and when it set go past them on the left, and they were in the cleft thereof.”',
        refs: ['18:17'],
      },
      { kind: 'quran', text: '“That was (one) of the portents of Allah.”', refs: ['18:17'] },
      {
        kind: 'interpretation',
        text: 'Many commentators inferred from 18:17 that the opening faced north, so that the sun’s rays never fell directly on the sleepers; others understood the turning of the sun from them as a miracle, whatever the cave’s orientation. Commentators also differ over whose right and left are meant.',
        refs: ['18:17'],
      },
      { kind: 'artistic', text: 'The north-facing mouth, its size and shape, the terrace in front of it and the plants that spread over it in the course of the years are a reconstruction.' },
    ],
    refs: ['18:17'],
  },
  sleepers: {
    title: 'The sleepers',
    summary: 'The young men in their long sleep, shown as still, draped and indistinct forms on a ledge in the cleft.',
    role: 'Represented with restraint: no faces, no individual features, no close view and no number.',
    statements: [
      { kind: 'quran', text: 'God sealed up their hearing in the cave for a number of years.', refs: ['18:11'] },
      { kind: 'quran', text: '“And thou wouldst have deemed them waking though they were asleep, and We caused them to turn over to the right and the left”.', refs: ['18:18'] },
      { kind: 'quran', text: 'One who observed them closely would have turned away from them in flight, filled with awe of them.', refs: ['18:18'] },
      {
        kind: 'interpretation',
        text: 'Commentators suggested that they seemed awake because their eyes were open, and that the turning protected their bodies during the long sleep. The Quran does not explain either.',
        refs: ['18:18'],
      },
      {
        kind: 'artistic',
        text: 'Their appearance, clothing, posture and the ledge are not described. The forms are deliberately indistinct, so that no number can be read from them (see 18:22). Their slow shift over the years is an artistic rhythm: how often they were turned is not stated.',
      },
      { kind: 'artistic', text: 'The faint warm light near them is artistic lighting so that they can be seen. The Quran does not say that they gave off light.' },
      { kind: 'artistic', text: 'Visitors cannot come closer than a few metres — a gesture of respect suggested by the awe described in 18:18.' },
    ],
    refs: ['18:11', '18:17-18'],
  },
  cleft: {
    title: 'The cleft (fajwa)',
    summary: 'A wider space within the cave, to the side of the passage, where the sleepers lie.',
    role: 'The sun never reaches it — compare it with the light at the mouth.',
    statements: [
      { kind: 'quran', text: 'While the sun passed by their cave, “they were in the cleft thereof”.', refs: ['18:17'] },
      { kind: 'interpretation', text: 'The Arabic fajwa means an open or spacious part of a place. Commentators understood that they lay in such a space within the cave, out of the direct sun.', refs: ['18:17'] },
      { kind: 'artistic', text: 'Its position to the east of the chamber, its size and the rock ledge are a reconstruction.' },
    ],
    refs: ['18:17'],
  },
  dog: {
    title: 'Their dog on the threshold',
    summary: 'A dog lying just inside the mouth, its forelegs stretched out.',
    role: 'Part of the scene the Quran describes inside the cave.',
    statements: [
      { kind: 'quran', text: 'The verse describes “their dog stretching out his paws on the threshold”.', refs: ['18:18'] },
      { kind: 'quran', text: 'The dog is counted in each of the claims about their number.', refs: ['18:22'] },
      { kind: 'interpretation', text: 'Al-waṣīd is understood as the threshold, the entrance, or the open ground at the mouth of the cave.', refs: ['18:18'] },
      { kind: 'tradition', text: 'Later stories give the dog a name and a history. These are not in the Quran and are not used here.' },
      { kind: 'artistic', text: 'Its breed, colour and exact pose are not described; the model is a simple, low-detail dog. Showing it walking with the young men is an artistic choice.' },
    ],
    refs: ['18:18', '18:22'],
  },
  sunlight: {
    title: 'The sun and the cave',
    summary: 'How the sun passes by the cave: slanting light at the mouth that never reaches the cleft.',
    role: 'A central visual feature. Watch the mouth at sunrise and sunset, or play the timeline by days.',
    statements: [
      { kind: 'quran', text: 'When the sun rose it moved away from their cave to the right, and when it set it passed them by on the left.', refs: ['18:17'] },
      { kind: 'quran', text: '“That was (one) of the portents of Allah.”', refs: ['18:17'] },
      { kind: 'interpretation', text: 'A common interpretation infers a north-facing opening; others hold that the sun was turned from them as a miracle. The Quran does not explain the mechanism.', refs: ['18:17'] },
      {
        kind: 'artistic',
        text: 'Here the light is computed for a north-facing mouth at a mid-northern latitude: in summer, sunlight slants in briefly at sunrise and sunset and never reaches the sleepers. The latitude, season and geometry are artistic choices, not a claim about the real cave.',
      },
    ],
    refs: ['18:17'],
  },
  timeline: {
    title: 'Time inside and outside the cave',
    summary: 'A timeline comparing the unchanged interior with the world outside, over the years of the stay.',
    role: 'Drag the timeline, play it by days, seasons or centuries, and compare the two views side by side.',
    statements: [
      { kind: 'quran', text: 'God sealed up their hearing in the cave “for a number of years”.', refs: ['18:11'] },
      { kind: 'quran', text: 'On waking they said they had tarried “a day or some part of a day”; others said their Lord knew best.', refs: ['18:19'] },
      { kind: 'quran', text: 'Their stay is given as three hundred years and nine more, and God knows best how long they stayed.', refs: ['18:25', '18:26'] },
      {
        kind: 'artistic',
        text: 'The time-lapse is an artistic visualisation, not a scientific reconstruction: the days, seasons, plants, city and fields are imagined. It does not show what the sleepers perceived, which the Quran does not describe.',
      },
      { kind: 'artistic', text: 'When time runs fast, days and then seasons are averaged instead of flickering. A “generation” in the read-out is a symbolic thirty years.' },
    ],
    refs: ['18:11-12', '18:19', '18:25-26'],
  },
  duration: {
    title: 'The stated duration (18:25–26)',
    summary: '“Three hundred years and add nine” — and “Allah is Best Aware how long they tarried”.',
    role: 'The duration counted by the timeline.',
    statements: [
      { kind: 'quran', text: '“And (it is said) they tarried in their Cave three hundred years and add nine.”', refs: ['18:25'] },
      { kind: 'quran', text: '“Say: Allah is Best Aware how long they tarried. His is the Invisible of the heavens and the earth.”', refs: ['18:26'] },
      {
        kind: 'interpretation',
        text: 'The words “(it is said)” are the translator’s addition; the Arabic reads directly “and they remained in their cave three hundred years, and added nine”. Most commentators take the verse as God’s own statement of the duration; some read it as reporting what people would say, answered by 18:26.',
        refs: ['18:25', '18:26'],
      },
      {
        kind: 'interpretation',
        text: 'Some commentators note that three hundred solar years are close to three hundred and nine lunar years. This is an explanation offered by interpreters, not stated in the verse.',
        refs: ['18:25'],
      },
      { kind: 'artistic', text: 'The timeline counts 309 years, as the verse states; the calendar and seasons shown are artistic.' },
    ],
    refs: ['18:25-26'],
  },
  number: {
    title: 'Their number (18:22)',
    summary: 'The Quran reports three claims about how many they were, and says that God knows best.',
    role: 'No number is shown anywhere in this experience.',
    statements: [
      {
        kind: 'quran',
        text: '“(Some) will say: They were three, their dog the fourth, and (some) say: Five, their dog the sixth, guessing at random; and (some) say: Seven, and their dog the eighth.”',
        refs: ['18:22'],
      },
      { kind: 'quran', text: '“Say (O Muhammad): My Lord is Best Aware of their number. None knoweth them save a few.”', refs: ['18:22'] },
      { kind: 'quran', text: 'Do not dispute about them except in a plain way, and do not ask anyone about them.', refs: ['18:22'] },
      {
        kind: 'interpretation',
        text: 'Some commentators observed that only the first two claims are followed by “guessing at random”, and inclined towards the third. The verse itself leaves their number to God’s knowledge.',
        refs: ['18:22'],
      },
      { kind: 'artistic', text: 'The travelling group and the draped forms are deliberately indistinct; neither shows their number.' },
    ],
    refs: ['18:22'],
  },
  companions: {
    title: 'The young men (fitya)',
    summary: 'Young men who believed in their Lord and would not worship others besides Him.',
    role: 'Shown only as distant, faceless silhouettes, and in the cave as draped forms.',
    statements: [
      { kind: 'quran', text: '“Lo! they were young men who believed in their Lord, and We increased them in guidance.”', refs: ['18:13'] },
      { kind: 'quran', text: 'God made their hearts firm when they stood forth and declared that their Lord is the Lord of the heavens and the earth.', refs: ['18:14'] },
      { kind: 'quran', text: 'They said that their people had chosen other gods without bringing any clear warrant.', refs: ['18:15'] },
      { kind: 'quran', text: 'They prayed: “Our Lord! Give us mercy from Thy presence, and shape for us right conduct in our plight.”', refs: ['18:10'] },
      {
        kind: 'interpretation',
        text: 'Translation note: the digitised Pickthall text used here prints 18:14 as “We cry unto no Allah beside Him”; the Arabic word there (ilāhan) means “a god”.',
        refs: ['18:14'],
      },
      {
        kind: 'tradition',
        text: 'Later traditions — among them the Christian legend of the Seven Sleepers of Ephesus — give them names, a number, a city and a historical setting. These are not in the Quran and are not used here.',
      },
      { kind: 'artistic', text: 'Their number, ages, clothing and appearance are not described; the silhouettes are a visual device only.' },
    ],
    refs: ['18:10', '18:13-16'],
  },
  inscription: {
    title: 'Al-Raqīm',
    summary: 'The Quran speaks of “the People of the Cave and the Inscription” (18:9). The meaning of al-Raqīm is not certain.',
    role: 'Explained here rather than shown.',
    statements: [
      { kind: 'quran', text: '“Or deemest thou that the People of the Cave and the Inscription are a wonder among Our portents?”', refs: ['18:9'] },
      {
        kind: 'interpretation',
        text: 'Pickthall translates al-Raqīm as “the Inscription”. Commentators proposed several meanings: an inscribed tablet recording their story, or the name of the valley, the mountain, their town or their dog. None is confirmed by the Quran.',
        refs: ['18:9'],
      },
      { kind: 'artistic', text: 'Because its meaning is uncertain, no inscription is shown in the scene.' },
    ],
    refs: ['18:9'],
  },
  city: {
    title: 'The city',
    summary: 'The city in the valley below the mountain. The Quran says only “the city”.',
    role: 'It grows and changes over the centuries, to make the passage of time visible.',
    statements: [
      { kind: 'quran', text: 'On waking they sent one of them “with this your silver coin unto the city” to find the purest food.', refs: ['18:19'] },
      { kind: 'quran', text: 'God disclosed them, and the people disputed about them.', refs: ['18:21'] },
      { kind: 'tradition', text: 'Later traditions identify the city with Ephesus or with other places, and name a ruler of the time. These identifications are not in the Quran.' },
      { kind: 'artistic', text: 'Its plan, buildings, walls, streets and fields — and how they change over the centuries — are imagined to show the passage of time.' },
    ],
    refs: ['18:19-21'],
  },
  coin: {
    title: 'The silver coin (wariq)',
    summary: 'The coin with which they sent one of them to buy food in the city.',
    role: 'In the guided account, a single figure leaves the cave for the city.',
    statements: [
      {
        kind: 'quran',
        text: '“Now send one of you with this your silver coin unto the city, and let him see what food is purest there and bring you a supply thereof. Let him be courteous and let no man know of you.”',
        refs: ['18:19'],
      },
      { kind: 'tradition', text: 'Later stories tell that the old coin gave them away in the market. The Quran does not say how they became known; it says God disclosed them (18:21).' },
      { kind: 'artistic', text: 'The figure sent to the city is a faceless silhouette; his appearance and route are imagined.' },
    ],
    refs: ['18:19-21'],
  },
  path: {
    title: 'The mountain path',
    summary: 'A path from the city up the mountainside to the terrace in front of the cave.',
    role: 'The way the young men are shown walking to the cave, and the one of them walking back.',
    statements: [
      { kind: 'quran', text: 'The young men withdrew from their people and took refuge in the cave.', refs: ['18:16'] },
      { kind: 'artistic', text: 'The path, its turns and the distance from the city are imagined. The Quran does not say where the cave was or how far it was from the city.' },
    ],
    refs: ['18:16'],
  },
  valley: {
    title: 'The valley and the mountains',
    summary: 'The landscape around the cave: a valley with a city, cultivated slopes and mountains.',
    role: 'The world outside, which changes while the cave stays still.',
    statements: [
      { kind: 'artistic', text: 'An artistic reconstruction of a generic mountain valley with a Mediterranean-type climate. It does not represent a known place.' },
      { kind: 'tradition', text: 'Several places have been proposed as the site of the cave (see “Where was the cave?”); none has been conclusively identified.' },
    ],
    refs: [],
  },
  generations: {
    title: 'The old tree (a symbol of generations)',
    summary: 'An old tree on the terrace falls during the years of the stay, and a young tree grows up in its place.',
    role: 'One of the symbolic signs of generations passing outside the cave.',
    statements: [
      { kind: 'quran', text: 'They stayed “three hundred years and add nine”.', refs: ['18:25'] },
      { kind: 'artistic', text: 'The tree, its fall and the young tree are a symbol made for this simulation. The Quran does not mention them.' },
    ],
    refs: ['18:25'],
  },
  seasons: {
    title: 'Seasons and vegetation',
    summary: 'Grass, trees and snow change with the seasons; plants grow, age and die over the years.',
    role: 'Part of the artistic visualisation of time outside the cave.',
    statements: [
      { kind: 'artistic', text: 'The climate — green in winter and spring, golden in the dry summer, snow on the heights in winter — and every plant are artistic choices.' },
      { kind: 'artistic', text: 'In a fast time-lapse the seasons are averaged so that the scene does not flicker.' },
    ],
    refs: [],
  },
  people: {
    title: 'The people of the city',
    summary: 'The townspeople — going about their lives, and later gathered at the cave.',
    role: 'Faceless silhouettes; their clothing changes over the centuries (symbolic).',
    statements: [
      { kind: 'quran', text: 'The young men said that their people had taken other gods besides God.', refs: ['18:15'] },
      { kind: 'quran', text: 'The young men feared that, if discovered, they would be stoned or turned back to their people’s religion.', refs: ['18:20'] },
      { kind: 'quran', text: 'Later, God disclosed them to the people, who disputed about them.', refs: ['18:21'] },
      { kind: 'artistic', text: 'Their number, dress and the change of their clothing over the centuries are artistic.' },
    ],
    refs: ['18:15', '18:20-21'],
  },
  building: {
    title: '“Build over them a building”',
    summary: 'What the people said they would build over the young men (18:21).',
    role: 'Shown only as a faint, symbolic outline while the verse is narrated.',
    statements: [
      {
        kind: 'quran',
        text: '“Build over them a building; their Lord knoweth best concerning them. Those who won their point said: We verily shall build a place of worship over them.”',
        refs: ['18:21'],
      },
      {
        kind: 'interpretation',
        text: 'The verse reports what the people said; it does not state whether or how a building was raised. Commentators discussed which party prevailed and how their words should be judged.',
        refs: ['18:21'],
      },
      { kind: 'artistic', text: 'The outline above the cave is symbolic only; no building is depicted.' },
    ],
    refs: ['18:21'],
  },
  location: {
    title: 'Where was the cave?',
    summary: 'The Quran does not name the place. Several sites have been proposed; none has been conclusively identified.',
    role: 'This experience does not depict any real site.',
    statements: [
      { kind: 'quran', text: 'The Quran asks whether the People of the Cave and al-Raqīm were a wonder among God’s portents, and says that few know them.', refs: ['18:9', '18:22'] },
      {
        kind: 'tradition',
        text: 'Proposed sites include a cave near Ephesus in Turkey, linked with the Christian legend of the Seven Sleepers, and a cave at al-Rajib near Amman in Jordan, as well as others in Turkey and elsewhere. These identifications come from later traditions and modern proposals.',
      },
      { kind: 'tradition', text: 'No cave has been conclusively identified as theirs.' },
      { kind: 'artistic', text: 'The landscape and the cave shown here are imagined and not modelled on any proposed site.' },
    ],
    refs: ['18:9', '18:22'],
  },
};

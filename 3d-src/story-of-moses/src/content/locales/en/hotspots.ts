import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels for interactive objects and places (English).
 * Each statement is classified: 'quran' (stated in the Quran, with references)
 * or 'artistic' (an artist's picture made for this simulation). Nothing here
 * comes from hadith, tafsir or history.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  strikePoint: {
    title: 'The striking of the sea',
    summary: 'The place on the shore where Moses strikes the sea with his staff in this simulation.',
    role: 'Where the sea begins to part in the chapter “The sea opens”.',
    statements: [
      { kind: 'quran', text: 'Moses was inspired to strike the sea with his staff, and it parted.', refs: ['26:63'] },
      { kind: 'quran', text: 'A dry path was struck for them through the sea.', refs: ['20:77'] },
      { kind: 'artistic', text: 'The exact spot is unknown. Moses is shown as a figure whose face is only light; how he looks here is an artist’s picture.' },
    ],
    refs: ['26:63', '20:77'],
  },
  shoreline: {
    title: 'The shore of departure',
    summary: 'A sandy beach where the travelling community gathers before the crossing.',
    role: 'Starting point of the crossing, and a viewpoint looking along the passage.',
    statements: [
      { kind: 'quran', text: 'The pursuers caught up with them at sunrise.', refs: ['26:60'] },
      { kind: 'quran', text: 'When the two groups saw each other, the companions of Moses feared they would be overtaken.', refs: ['26:61'] },
      { kind: 'artistic', text: 'The Quran does not name the place of the crossing. The beach, dunes and hills shown here are an artist’s picture, not a known location.' },
    ],
    refs: ['26:60-62'],
  },
  sea: {
    title: 'The sea',
    summary: 'A vast body of water separating the shore of departure from the far shore.',
    role: 'The sea that parts in the middle of the story.',
    statements: [
      { kind: 'quran', text: 'The Quran calls it “the sea” (al-bahr); it is also called al-yamm.', refs: ['2:50', '7:136', '20:78'] },
      { kind: 'artistic', text: 'The Quran does not say which sea it was. Its width (about 3 km here), its depth (about 70 m at most), its colour and its waves are artistic choices.' },
    ],
    refs: ['2:50', '7:136', '20:77-78'],
  },
  opening: {
    title: 'The opening in the sea',
    summary: 'The cleft where the sea divided into two parts, leaving a passage between them.',
    role: 'The entrance to the passage.',
    statements: [
      { kind: 'quran', text: 'The sea parted, and each part was like a vast mountain.', refs: ['26:63'] },
      { kind: 'quran', text: 'God parted the sea for the Children of Israel and saved them.', refs: ['2:50'] },
      { kind: 'artistic', text: 'The speed of the parting, the spray, the wind and the sound are artistic; the Quran does not describe how the water moved.' },
    ],
    refs: ['26:63', '2:50'],
  },
  waterWalls: {
    title: 'The mountains of water',
    summary: 'Great heaps of water standing on either side of the passage.',
    role: 'They frame the passage. You can walk beside them, but not into them.',
    statements: [
      { kind: 'quran', text: 'Each part was like a vast mountain (ka-ṭ-ṭawd al-ʿaẓīm).', refs: ['26:63'] },
      { kind: 'artistic', text: 'Their height (about 45 m above the sea, more above the sea bed), shape, colour, foam and motion are artistic choices.' },
    ],
    refs: ['26:63'],
  },
  crossingPath: {
    title: 'The dry path',
    summary: 'The dry floor of the sea along which the community crosses.',
    role: 'The way you can walk between the mountains of water.',
    statements: [
      { kind: 'quran', text: 'Moses was told to strike for them a dry path (yabas) in the sea, without fear of being overtaken.', refs: ['20:77'] },
      { kind: 'artistic', text: 'Its width (about 70 m), its dry sand and stones and its gentle curve are artistic choices.' },
    ],
    refs: ['20:77'],
  },
  farShore: {
    title: 'The far shore',
    summary: 'The shore reached at the end of the crossing.',
    role: 'Where the community gathers after crossing, and a place to look back over the sea.',
    statements: [
      { kind: 'quran', text: 'God brought the Children of Israel across the sea.', refs: ['10:90'] },
      { kind: 'quran', text: 'Moses and all who were with him were saved.', refs: ['26:65'] },
      { kind: 'artistic', text: 'The land of the far shore is an artist’s picture; the Quran does not name the place.' },
    ],
    refs: ['10:90', '26:65'],
  },
  encampment: {
    title: 'The encampment',
    summary: 'Tents and belongings of a travelling community.',
    role: 'Where the community rests before the sea.',
    statements: [
      { kind: 'quran', text: 'Moses was told to travel with God’s servants by night.', refs: ['20:77', '26:52', '44:23'] },
      { kind: 'artistic', text: 'The Quran does not describe a camp before the crossing. The tents, belongings, fires and undyed clothing are an artist’s picture.' },
    ],
    refs: ['20:77', '26:52', '44:23'],
  },
  distantLandscape: {
    title: 'The distant land',
    summary: 'Mountains and desert beyond the far shore.',
    role: 'Gives a sense of scale and distance.',
    statements: [
      { kind: 'quran', text: 'The oppressed people were made to inherit the eastern and western parts of the land which God had blessed.', refs: ['7:137'] },
      { kind: 'artistic', text: 'These mountains and this desert do not stand for a known place.' },
    ],
    refs: ['7:137'],
  },
  city: {
    title: 'Pharaoh’s city',
    summary: 'Great buildings by a river, standing for the seat of Pharaoh’s power.',
    role: 'Where the chapters in Egypt take place.',
    statements: [
      { kind: 'quran', text: 'Moses and Aaron were sent to Pharaoh and his chiefs.', refs: ['7:103', '10:75'] },
      { kind: 'quran', text: 'Egypt is named in the Quran.', refs: ['10:87'] },
      { kind: 'quran', text: 'God destroyed what Pharaoh and his people had made and what they had built.', refs: ['7:137'] },
      { kind: 'artistic', text: 'The buildings are an artist’s picture; the Quran does not describe the city, and it does not say which Pharaoh this was or when he lived.' },
    ],
    refs: ['7:103', '10:75', '10:87', '7:137'],
  },
  israelites: {
    title: 'The Children of Israel',
    summary: 'The travelling community, shown without faces.',
    role: 'Those whom Moses led out by night and across the sea.',
    statements: [
      { kind: 'quran', text: 'Moses asked Pharaoh to let the Children of Israel go with him.', refs: ['7:105'] },
      { kind: 'quran', text: 'Pharaoh’s summoners described them as “but a little troop”.', refs: ['26:54'] },
      { kind: 'artistic', text: 'Their number, clothing, animals and belongings are an artist’s picture. Moses walks with them as a figure whose face is only light; Aaron is not shown.' },
    ],
    refs: ['7:105', '26:52-54'],
  },
  pursuers: {
    title: 'Pharaoh’s forces',
    summary: 'The pursuing forces, shown without faces, raising dust.',
    role: 'They pursue the Children of Israel and are overwhelmed by the sea.',
    statements: [
      { kind: 'quran', text: 'Pharaoh sent summoners into the cities to gather his forces.', refs: ['26:53-56'] },
      { kind: 'quran', text: 'Pharaoh and his forces followed them in rebellion and hostility.', refs: ['10:90'] },
      { kind: 'quran', text: 'The sea overwhelmed them.', refs: ['20:78', '26:66'] },
      { kind: 'artistic', text: 'Their numbers, mounts, equipment and formation are artistic; these verses give no such details. Their drowning is not shown closely.' },
    ],
    refs: ['26:53-56', '10:90', '20:78'],
  },
  sunrise: {
    title: 'Sunrise',
    summary: 'The sun rising over the far side of the sea.',
    role: 'Sets the time of the chapters in which the sea opens.',
    statements: [
      { kind: 'quran', text: 'The pursuers caught up with them at sunrise.', refs: ['26:60'] },
      { kind: 'quran', text: 'The departure was by night.', refs: ['20:77', '26:52', '44:23'] },
      { kind: 'artistic', text: 'The direction of the sunrise and the colours of the sky are artistic choices.' },
    ],
    refs: ['26:60', '26:52'],
  },
};

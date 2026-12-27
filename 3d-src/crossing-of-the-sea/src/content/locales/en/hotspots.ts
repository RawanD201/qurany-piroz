import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels for interactive objects and places (English).
 * Each statement is classified: 'quran' (stated in the Quran, with references),
 * 'interpretation' (inference or commentators' view) or 'artistic'
 * (a reconstruction made for this simulation).
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  strikePoint: {
    title: 'The striking of the sea',
    summary: 'The place on the shore where this simulation represents the moment Moses was inspired to strike the sea with his staff.',
    role: 'Marks where the sea begins to part in the guided sequence (chapter 5).',
    statements: [
      { kind: 'quran', text: 'Moses was inspired to strike the sea with his staff, and it parted.', refs: ['26:63'] },
      { kind: 'quran', text: 'A dry path was struck for them through the sea.', refs: ['20:77'] },
      {
        kind: 'artistic',
        text: 'Moses is not depicted. The moment is shown only by a soft pulse of light and a ripple on the water. The exact spot is unknown.',
      },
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
      {
        kind: 'interpretation',
        text: 'The place of the crossing is not known. Proposals include the Gulf of Suez, the Gulf of Aqaba and lakes near the Isthmus of Suez; none is certain.',
      },
      { kind: 'artistic', text: 'The beach, dunes and hills shown here are reconstructions, not a known location.' },
    ],
    refs: ['26:60-62'],
  },
  sea: {
    title: 'The sea',
    summary: 'A vast body of water separating the shore of departure from the far shore.',
    role: 'The sea that parts in the central sequence.',
    statements: [
      { kind: 'quran', text: 'The Quran calls it “the sea” (al-bahr); it is also called al-yamm.', refs: ['2:50', '7:136', '20:78'] },
      {
        kind: 'interpretation',
        text: 'These passages do not name the body of water. It is often identified with the Red Sea or one of its gulfs, but this identification is not certain.',
      },
      {
        kind: 'interpretation',
        text: 'The depth of the sea here follows published figures for the Gulf of Suez, the traditional identification: about 40 m on average and about 70 m at most. This is one view among several; the Quran does not name the sea.',
      },
      { kind: 'artistic', text: 'Its width (about 3 km here; the real gulf is 19–32 km wide), colour and waves are artistic choices.' },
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
      { kind: 'artistic', text: 'The speed of the parting, the spray, the wind and the sound are artistic; the Quran does not describe the physical process.' },
    ],
    refs: ['26:63', '2:50'],
  },
  waterWalls: {
    title: 'The walls of water',
    summary: 'Towering masses of water standing on either side of the passage.',
    role: 'They frame the passage. You can walk beside them, but not into them.',
    statements: [
      { kind: 'quran', text: 'Each part was like a vast mountain (ka-ṭ-ṭawd al-ʿaẓīm).', refs: ['26:63'] },
      { kind: 'interpretation', text: 'This is commonly understood to mean that the parted water stood high, like mountains, on either side of the path.' },
      { kind: 'artistic', text: 'Their height (about 95 m here), shape, colour, foam and motion are artistic reconstructions.' },
    ],
    refs: ['26:63'],
  },
  crossingPath: {
    title: 'The dry path',
    summary: 'The exposed floor of the sea along which the community crosses.',
    role: 'The walkable route between the walls of water.',
    statements: [
      {
        kind: 'quran',
        text: 'Moses was told to strike for them a dry path (yabas) in the sea, without fear of being overtaken.',
        refs: ['20:77'],
      },
      { kind: 'artistic', text: 'The width (about 70 m), the sandy surface and the gentle curve of the route are artistic choices.' },
      {
        kind: 'interpretation',
        text: 'The path follows the sea bed, shelving gently to about 70 m below sea level in the middle, as in the Gulf of Suez (one traditional identification of the sea, not a certainty).',
      },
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
      { kind: 'artistic', text: 'The landscape of the far shore is a reconstruction; its location is unknown.' },
    ],
    refs: ['10:90', '26:65'],
  },
  encampment: {
    title: 'The encampment',
    summary: 'Tents and belongings of a travelling community preparing to leave.',
    role: 'Starting point of the departure (chapter 3).',
    statements: [
      { kind: 'quran', text: 'Moses was told to travel with God’s servants by night.', refs: ['20:77', '26:52', '44:23'] },
      { kind: 'quran', text: 'Moses and Aaron were told to appoint houses for their people in Egypt and make them places of worship.', refs: ['10:87'] },
      {
        kind: 'artistic',
        text: 'The Quran does not describe a camp before the crossing. The tents, belongings, fires and clothing are reconstructions.',
      },
    ],
    refs: ['20:77', '26:52', '44:23', '10:87'],
  },
  distantLandscape: {
    title: 'The distant landscape',
    summary: 'Mountains and desert beyond the far shore.',
    role: 'Gives a sense of scale and distance.',
    statements: [
      {
        kind: 'quran',
        text: 'The oppressed people were made to inherit the eastern and western parts of the land which God had blessed.',
        refs: ['7:137'],
      },
      { kind: 'artistic', text: 'The mountains and desert are generic reconstructions and do not represent a known place.' },
    ],
    refs: ['7:137'],
  },
  city: {
    title: 'Pharaoh’s city (reconstruction)',
    summary: 'Monumental buildings by a river, standing for the seat of Pharaoh’s power.',
    role: 'Backdrop for the first two chapters.',
    statements: [
      { kind: 'quran', text: 'Moses and Aaron were sent to Pharaoh and his chiefs.', refs: ['7:103', '10:75'] },
      { kind: 'quran', text: 'Egypt is named in the Quran.', refs: ['10:87'] },
      { kind: 'quran', text: 'God destroyed what Pharaoh and his people had made and what they had built.', refs: ['7:137'] },
      { kind: 'artistic', text: 'The architecture is a generic reconstruction; the Quran does not describe the city.' },
    ],
    refs: ['7:103', '10:75', '10:87', '7:137'],
  },
  israelites: {
    title: 'The Children of Israel',
    summary: 'The travelling community, shown without faces; no one is singled out.',
    role: 'Those whom Moses led out by night and across the sea.',
    statements: [
      { kind: 'quran', text: 'Moses asked Pharaoh to let the Children of Israel go with him.', refs: ['7:105'] },
      { kind: 'quran', text: 'Pharaoh’s summoners described them as “but a little troop”.', refs: ['26:54'] },
      {
        kind: 'artistic',
        text: 'Their number, clothing, animals and belongings are not described. No individual — and no prophet — is depicted.',
      },
    ],
    refs: ['7:105', '26:52-54'],
  },
  pursuers: {
    title: 'Pharaoh’s forces',
    summary: 'The pursuing forces, shown without faces and without weapons, raising dust.',
    role: 'They pursue the Children of Israel and are overwhelmed by the sea.',
    statements: [
      { kind: 'quran', text: 'Pharaoh sent summoners into the cities to gather his forces.', refs: ['26:53-56'] },
      { kind: 'quran', text: 'Pharaoh and his forces followed them in rebellion and hostility.', refs: ['10:90'] },
      { kind: 'quran', text: 'The sea overwhelmed them.', refs: ['20:78', '26:66'] },
      {
        kind: 'artistic',
        text: 'Their numbers, mounts, equipment and formation are artistic; the Quran gives no such details. Their drowning is not shown graphically.',
      },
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
      { kind: 'artistic', text: 'The direction of the sunrise relative to the crossing, and the colours of the sky, are artistic choices.' },
    ],
    refs: ['26:60', '26:52'],
  },
};

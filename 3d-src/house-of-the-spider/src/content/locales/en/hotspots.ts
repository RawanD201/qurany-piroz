import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in Quran 29:41 (or another cited verse), always with references;
 *  interpretation — an explanation of the verse's words or a commentator's view,
 *    including the Hevi commentary on 29:41;
 *  science — an observation of spider biology (never claimed to be said by the verse);
 *  artistic — a visual reconstruction made for this simulation.
 * Text in double quotation marks (“ ”) is verbatim Pickthall (1930) of the
 * cited verse; single quotation marks (‘ ’) mark terms and glosses.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  parable: {
    title: 'The likeness',
    summary:
      'Quran 29:41 compares those who take protectors other than Allah to a spider who takes a house for herself: it looks like a refuge, and it is the frailest of houses.',
    role: 'The meaning the whole experience is about.',
    statements: [
      {
        kind: 'quran',
        text: "“The likeness of those who choose other patrons than Allah is as the likeness of the spider when she taketh unto herself a house, and lo! the frailest of all houses is the spider's house, if they but knew.”",
        refs: ['29:41'],
      },
      {
        kind: 'quran',
        text: 'The surah adds that “none will grasp their meaning save the wise”.',
        refs: ['29:43'],
      },
      {
        kind: 'interpretation',
        text: 'al-Tafsir al-Muyassar explains: the spider made a house to protect her, but it was of no use to her when she needed it; so too the protectors taken instead of Allah are of no use to those who take them.',
      },
      {
        kind: 'interpretation',
        text: 'The Hevi commentary reads the likeness also of homes and of a society: a home far from God takes on the spider’s traits and becomes the frailest of houses.',
      },
      { kind: 'artistic', text: 'The garden, the web and the light are a reconstruction made to make the likeness visible.' },
    ],
    refs: ['29:41', '29:42-43'],
  },
  web: {
    title: 'The house: an orb web',
    summary:
      'A round web of the kind spun by orb weavers: a frame tied to fixed points, about thirty spokes, and a sticky spiral. Spun in under an hour from less than a milligram of silk.',
    role: 'The ‘house’ of the verse, shown as it is spun, used, torn and left behind.',
    statements: [
      { kind: 'quran', text: 'The verse calls the spider’s work a house: “when she taketh unto herself a house”.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'Orb weavers build in a fixed order: a bridge thread, a frame, the spokes, a temporary spiral, and then the sticky capture spiral laid from the outside inwards. Many species take the web down and spin a new one every day.',
      },
      {
        kind: 'artistic',
        text: 'This web follows the European garden spider (Araneus diadematus): 30 spokes, about 34 turns of sticky spiral. Its size, its anchors and the speed of its spinning are reconstruction.',
      },
    ],
    refs: ['29:41'],
  },
  hub: {
    title: 'The hub',
    summary: 'The centre of the web where the spokes meet. She waits here, head down, with her legs on the spokes.',
    role: 'Where she waits — and from where she feels everything that touches the web.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the spider who takes a house for herself.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'Spiders of this kind see poorly. They feel the web: every touch, struggle or pluck travels along the spokes to the hub, and they can tell prey from wind and from a courting male.',
      },
      { kind: 'artistic', text: 'The small loops of the hub and the free zone around it are drawn after real webs; their exact shape is reconstruction.' },
    ],
    refs: ['29:41'],
  },
  radii: {
    title: 'The spokes',
    summary: 'About thirty dry threads running out from the hub to the frame. They carry the web’s weight and its vibrations.',
    role: 'The paths she runs along — the spokes are not sticky.',
    statements: [
      { kind: 'quran', text: 'The verse names the spider’s house “the frailest of all houses”.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'The spokes and the frame are made of strong, dry dragline silk. The spider walks on them and so does not stick to her own glue.',
      },
      { kind: 'artistic', text: 'The number of spokes and their slight irregularity follow typical webs; this web’s layout is reconstruction.' },
    ],
    refs: ['29:41'],
  },
  spiral: {
    title: 'The sticky spiral',
    summary: 'The capture spiral, beaded with droplets of glue. It stretches and holds whatever flies into it.',
    role: 'The trap: what the house is really for.',
    statements: [
      { kind: 'quran', text: 'The verse likens the spider’s house to the protectors people rely on, and calls it the frailest of houses.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'Capture silk is very stretchy and coated with tiny droplets of glue. It is laid last, from the outside towards the centre, while the temporary spiral is taken away.',
      },
      { kind: 'artistic', text: 'The glue droplets are drawn far larger than they are, so that they can be seen.' },
    ],
    refs: ['29:41'],
  },
  frame: {
    title: 'The frame and its moorings',
    summary: 'The outer threads of the web, tied to the fence post, two twigs of the bush and a dry grass stalk. The top thread is the bridge she first floated on the breeze.',
    role: 'What holds the house up — and all that does.',
    statements: [
      { kind: 'quran', text: 'The spider takes a house for herself: “when she taketh unto herself a house”.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'To begin, an orb weaver lets a fine thread drift on the air until it catches on something; she tightens it and crosses it. This bridge becomes the top of the frame.',
      },
      { kind: 'artistic', text: 'The fence post, the bush and the stalk, and where the threads are tied, are reconstruction.' },
    ],
    refs: ['29:41'],
  },
  silk: {
    title: 'Stronger than steel',
    summary: 'A dragline thread is thinner than a human hair, yet, for its weight, about as strong as high-grade steel and tougher than Kevlar.',
    role: 'The paradox of the likeness: strong threads, a weak house.',
    statements: [
      { kind: 'quran', text: "The verse does not say the threads are weak; it says the house is: “the frailest of all houses is the spider's house”.", refs: ['29:41'] },
      {
        kind: 'science',
        text: 'Measurements of spider dragline silk give a strength comparable to high-grade steel for the same weight, and an energy to break greater than Kevlar’s.',
      },
      {
        kind: 'interpretation',
        text: 'Commentators note that the weakness of the house is that it shelters nothing: it gives no protection from heat, cold, rain or enemies — which is the point of the likeness.',
      },
      { kind: 'artistic', text: 'The glints of light along the threads are drawn to show the silk; real threads are too thin to see as lines.' },
    ],
    refs: ['29:41'],
  },
  dew: {
    title: 'Dew on the threads',
    summary: 'At dawn, water condenses on the silk as rows of tiny drops, which catch the light.',
    role: 'What makes the web visible at first light.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the spider’s house, not of what it is made of.', refs: ['29:41'] },
      { kind: 'science', text: 'Dew forms on spider silk in beads, partly because of the glue droplets and the knots along the capture threads.' },
      { kind: 'artistic', text: 'The size and number of the drops are chosen for the picture.' },
    ],
    refs: ['29:41'],
  },
  female: {
    title: 'The female, the builder',
    summary:
      'An orb weaver like the European garden spider: a round, brown abdomen with a white cross, eight eyes and eight legs. She spins the web and lives on it.',
    role: 'The spider of the verse: “she taketh unto herself a house”.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the spider as ‘she’: “when she taketh unto herself a house”.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'In orb weavers the adult female builds and keeps the web; adult males of many species give up building and wander in search of females.',
      },
      { kind: 'artistic', text: 'Her shape, colours and movements are modelled in code after Araneus diadematus.' },
    ],
    refs: ['29:41'],
  },
  feminine: {
    title: '‘She taketh’: the feminine verb',
    summary: 'The verse uses a feminine verb for the spider: ittakhadhat, ‘she took (for herself)’.',
    role: 'Why the builder of the house in this experience is the female.',
    statements: [
      { kind: 'quran', text: 'The verb in “when she taketh unto herself a house” is feminine in the Arabic (ittakhadhat).', refs: ['29:41'] },
      {
        kind: 'interpretation',
        text: 'The Arabic word for spider, ʿankabūt, is grammatically feminine. The Hevi commentary speaks of the ‘female spider’ who makes her house her protection.',
      },
      {
        kind: 'science',
        text: 'It is in fact the female orb weaver who builds the web. This is an observation of biology, not something the verse is claimed to state.',
      },
      { kind: 'artistic', text: 'This marker is placed beside her at the hub.' },
    ],
    refs: ['29:41'],
  },
  male: {
    title: 'The male',
    summary: 'Smaller and slighter than the female, with long legs and swollen palps, which he uses in mating.',
    role: 'The suitor whose welcome lasts only while he is needed.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the spider who takes a house for herself.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'A courting male plucks and vibrates the female’s threads in a pattern of his own, so that she does not treat him as prey. In some species — the wasp spider (Argiope bruennichi) is one — the female seizes and eats most males during or after mating.',
      },
      {
        kind: 'interpretation',
        text: 'The Hevi commentary: the female welcomes the male warmly only when she needs to be fertilised; afterwards she thinks only of destroying him — an example of a house built on self-interest.',
      },
      { kind: 'artistic', text: 'His approach, his signals and the silk parcel that stands for his end are reconstruction.' },
    ],
    refs: ['29:41'],
  },
  prey: {
    title: 'The fly',
    summary: 'A fly caught in the sticky spiral and wrapped in silk.',
    role: 'What the web is made for: catching, not sheltering.',
    statements: [
      { kind: 'quran', text: 'In another likeness, the Quran says that those called upon instead of Allah “will never create a fly though they combine together for the purpose”.', refs: ['22:73'] },
      {
        kind: 'science',
        text: 'The fly’s struggle travels along the threads to the spider, who runs out, bites it and turns it in silk drawn from her spinnerets.',
      },
      { kind: 'artistic', text: 'The fly is shown caught and then as a silk parcel; nothing more is shown.' },
    ],
    refs: ['22:73', '29:41'],
  },
  retreat: {
    title: 'Her retreat',
    summary: 'A curled leaf at the edge of the web, joined to the hub by a signal thread. In the storm she hides here.',
    role: 'The proof that the web is no shelter: she has to leave it.',
    statements: [
      { kind: 'quran', text: "The verse: “the frailest of all houses is the spider's house”.", refs: ['29:41'] },
      {
        kind: 'science',
        text: 'Many orb weavers spend the day or bad weather in a hiding place beside the web, keeping one foot on a signal thread that tells them when something is caught.',
      },
      { kind: 'artistic', text: 'The curled leaf and where it hangs are reconstruction.' },
    ],
    refs: ['29:41'],
  },
  tear: {
    title: 'The torn web',
    summary: 'A falling leaf and the wind have torn holes in the web.',
    role: 'The frailty of the house, seen.',
    statements: [
      { kind: 'quran', text: "The verse: “the frailest of all houses is the spider's house, if they but knew.”", refs: ['29:41'] },
      {
        kind: 'interpretation',
        text: 'al-Tafsir al-Muyassar: the house the spider made to protect her did not help her at all when she needed it.',
      },
      { kind: 'artistic', text: 'The storm, the leaf and the shape of the holes are reconstruction.' },
    ],
    refs: ['29:41'],
  },
  eggSac: {
    title: 'The egg sac',
    summary: 'A ball of silk holding her eggs, hung at the mouth of the retreat. She guards it.',
    role: 'Where the young come from.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the spider and the house she takes for herself.', refs: ['29:41'] },
      { kind: 'science', text: 'Female spiders wrap their eggs in a silk sac; many guard it, and in some species the mother also feeds the young after they hatch.' },
      { kind: 'artistic', text: 'The sac’s size, colour and place are reconstruction.' },
    ],
    refs: ['29:41'],
  },
  young: {
    title: 'The young',
    summary: 'Spiderlings hatched from the sac. In a few species they eat their own mother.',
    role: 'The end of the spider’s house, in the Hevi commentary’s reading.',
    statements: [
      { kind: 'quran', text: 'The verse speaks of the spider’s house as the frailest of houses.', refs: ['29:41'] },
      {
        kind: 'science',
        text: 'Matriphagy (‘mother-eating’) is recorded in a few species, such as the desert spider Stegodyphus lineatus and the lace-weaver Amaurobius ferox: after the mother has fed them, the young consume her. Most spiders do not do this.',
      },
      {
        kind: 'interpretation',
        text: 'The Hevi commentary: the young are calm until they gain strength; then, the father having fled for fear of their mother, they devour their aged mother — like grown children who force their parents into an old people’s home.',
      },
      { kind: 'artistic', text: 'This is shown only as the young covering her and her shape fading, never in detail.' },
    ],
    refs: ['29:41'],
  },
  home: {
    title: 'A house of affection',
    summary: 'The lit windows of a family home across the garden at dusk.',
    role: 'The opposite of the spider’s house, in the Hevi commentary.',
    statements: [
      { kind: 'quran', text: '“As for these similitudes, We coin them for mankind, but none will grasp their meaning save the wise.”', refs: ['29:43'] },
      {
        kind: 'interpretation',
        text: 'The Hevi commentary contrasts the spider’s house with homes full of affection and love — the homes of the prophets and of the believers who truly follow them — and says that no strong society is built of spider’s houses.',
      },
      { kind: 'artistic', text: 'The house, its windows and its light are reconstruction; no family is shown.' },
    ],
    refs: ['29:41', '29:43'],
  },
};

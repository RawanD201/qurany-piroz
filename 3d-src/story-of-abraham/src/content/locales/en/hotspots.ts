import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels for interactive objects and places (English).
 * Each statement is classified: 'quran' (stated in the Quran, with references)
 * or 'artistic' (an artist's picture made for this simulation). Nothing here
 * comes from hadith, tafsir or history.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  peoplesCity: {
    title: 'The town of his people',
    summary: 'Houses of mud brick around a square, with the court of the images on its north side.',
    role: 'The story begins here and goes on here until the day he leaves.',
    statements: [
      { kind: 'quran', text: 'His father and his people worshipped images instead of God.', refs: ['6:74', '29:17'] },
      { kind: 'quran', text: 'One who had been given kingship argued with him about his Lord.', refs: ['2:258'] },
      { kind: 'artistic', text: 'The Quran does not name the town or say where it was. The plain, the houses, the hall and the number of people are an artist’s picture.' },
    ],
    refs: ['6:74', '29:16-17', '2:258'],
  },
  temple: {
    title: 'The court of the images',
    summary: 'A walled court under the open sky, where the images stand on a bench.',
    role: 'Here he questions his people, and here the images are broken.',
    statements: [
      { kind: 'quran', text: 'His people were devoted to the images, and said that they had found their fathers worshipping them.', refs: ['21:52-53'] },
      { kind: 'quran', text: 'He broke them to pieces, all but the biggest of them.', refs: ['21:58'] },
      { kind: 'artistic', text: 'The Quran does not say how the images looked or how many there were. Here they are seven plain, hewn stones without faces.' },
    ],
    refs: ['21:51-58', '26:69-74'],
  },
  fathersHouse: {
    title: 'The house of his father',
    summary: 'A house with an open yard in the west of the town.',
    role: 'Here he speaks to his father in the second chapter.',
    statements: [
      { kind: 'quran', text: 'He called his father to follow him, and warned him gently.', refs: ['19:42-45'] },
      { kind: 'quran', text: 'His father threatened to stone him. He answered: “Peace be upon you.”', refs: ['19:46-47'] },
      { kind: 'artistic', text: 'The Quran does not say where they spoke. The house and its yard are an artist’s picture.' },
    ],
    refs: ['6:74', '19:41-48', '9:114'],
  },
  fireGround: {
    title: 'The place of the fire',
    summary: 'Open ground outside the town.',
    role: 'Here a round wall is built and filled with wood in the sixth chapter.',
    statements: [
      { kind: 'quran', text: 'They said that a structure should be built for him, and that he should be thrown into the blaze.', refs: ['37:97'] },
      { kind: 'quran', text: 'God commanded the fire to be coolness and peace for Abraham.', refs: ['21:69'] },
      { kind: 'artistic', text: 'The Quran does not describe the structure or how he was thrown, so the throwing is not shown. The round wall, the wood and the pale light within the fire are an artist’s picture.' },
    ],
    refs: ['21:68-70', '37:97-98', '29:24'],
  },
  hills: {
    title: 'The hills',
    summary: 'Stony hills with trees and grass.',
    role: 'Here he stands with the four birds.',
    statements: [
      { kind: 'quran', text: 'God saved him and Lot, and brought them to the land that He had blessed for the worlds.', refs: ['21:71'] },
      { kind: 'quran', text: 'He was told to put a part of the birds on each hill and then to call them.', refs: ['2:260'] },
      { kind: 'artistic', text: 'The Quran does not name the land, and it does not say of what kinds the birds were. These hills have the shape of real hills, but it is not claimed that he was here.' },
    ],
    refs: ['21:71', '2:260'],
  },
  tent: {
    title: 'His dwelling',
    summary: 'Tents of undyed cloth beside a large tree, with sheep and goats.',
    role: 'Here the guests come in to him.',
    statements: [
      { kind: 'quran', text: 'Guests came in to him, and he set a roasted calf before them.', refs: ['11:69', '51:24-27'] },
      { kind: 'quran', text: 'His wife was standing there.', refs: ['11:71'] },
      { kind: 'artistic', text: 'The Quran does not say what his dwelling was like. The tents, the tree and the flocks are an artist’s picture. The guests are not shown.' },
    ],
    refs: ['11:69-73', '51:24-30', '15:51-56'],
  },
  valley: {
    title: 'The valley without crops',
    summary: 'A dry valley between dark, bare mountains.',
    role: 'Here he prays for some of his offspring and for this place.',
    statements: [
      { kind: 'quran', text: 'He settled some of his offspring in a valley without crops, by the Sacred House.', refs: ['14:37'] },
      { kind: 'quran', text: 'He asked God to make this place safe and to provide its people with fruits.', refs: ['14:35', '2:126'] },
      { kind: 'artistic', text: 'The mountains have their real shape. The tent and what stands by it are an artist’s picture; his offspring are not shown.' },
    ],
    refs: ['14:35-41', '2:126'],
  },
  house: {
    title: 'The House',
    summary: 'Four plain walls of rough stone in the middle of the valley.',
    role: 'It is raised course by course in the fourteenth chapter.',
    statements: [
      { kind: 'quran', text: 'Abraham and Ishmael raised the foundations of the House.', refs: ['2:127'] },
      { kind: 'quran', text: 'It is the first House set up for people, in Bakka.', refs: ['3:96'] },
      { kind: 'quran', text: 'God made it a place of return for the people, and of safety.', refs: ['2:125'] },
      { kind: 'artistic', text: 'The Quran gives no measure and no picture of the House. Its size here and its rough stones are an artist’s picture. Ishmael is not shown.' },
    ],
    refs: ['2:125-129', '3:96-97', '22:26-29'],
  },
};

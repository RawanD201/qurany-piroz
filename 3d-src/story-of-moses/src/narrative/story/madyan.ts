import { MADYAN } from '../../world/land/lands';
import { type Chapter, g, world } from './common';

const { home } = MADYAN;

export const MADYAN_CHAPTERS: readonly Chapter[] = [
  {
    id: 'water-of-madyan',
    part: 'madyan',
    duration: 62,
    initial: world('madyan', 'water-of-madyan', 'afternoon'),
    shots: [
      // Coming down toward the water.
      { kind: 'path', duration: 13, points: [g(-150, 14, 118), g(-96, 8, 78)], targets: [g(0, 3, 0), g(2, 2, 0)], fov: 40, ease: 'inOut' },
      { kind: 'path', duration: 12, points: [g(-12.6, 2.1, 13.2), g(-11.2, 2.0, 14.4)], targets: [g(-1.5, 1.1, 2.6), g(-0.5, 1.1, 2.2)], fov: 48 },
      // The two women, apart from them.
      { kind: 'path', duration: 11, points: [g(34.5, 2.0, -15.6), g(33.0, 1.9, -15.6)], targets: [g(21, 1.2, -5), g(20, 1.2, -4.8)], fov: 46 },
      { kind: 'path', duration: 12, points: [g(-6.6, 2.3, -4.6), g(-5.6, 2.0, -4.2)], targets: [g(1.6, 0.8, 1.9), g(1.8, 0.9, 1.8)], fov: 50 },
      // The shade.
      { kind: 'path', duration: 18, points: [g(34.6, 1.6, 34.6), g(35.6, 1.55, 33.8)], targets: [g(40.6, 1.5, 27.6), g(41.6, 1.4, 28)], fov: 46 },
    ],
    events: [
      { at: 15, type: 'keyVerse', ref: '28:23' },
      { at: 33, type: 'keyVerse', ref: null },
      { at: 45, type: 'keyVerse', ref: '28:24' },
    ],
    narrationTimes: [1.5, 13, 25, 36.5, 48],
    refs: ['28:22-24'],
    exploreSpawn: { x: -16, z: 26, yawDeg: -35 },
  },
  {
    id: 'years-in-madyan',
    part: 'madyan',
    duration: 56,
    initial: world('madyan', 'years-in-madyan', 'afternoon'),
    shots: [
      { kind: 'path', duration: 13, points: [g(38.2, 1.55, 34.2), g(38.8, 1.65, 33.6)], targets: [g(46.5, 0.9, 16), g(45, 1.0, 20)], fov: 46 },
      { kind: 'path', duration: 11, points: [g(home.x - 12, 2.6, home.z + 21), g(home.x - 9.5, 2.1, home.z + 17)], targets: [g(home.x, 1.5, home.z), g(home.x + 0.5, 1.4, home.z + 1)], fov: 46 },
      { kind: 'path', duration: 14, points: [g(home.x + 30, 2.6, home.z + 42), g(home.x + 34, 3.2, home.z + 46)], targets: [g(home.x + 16, 1, home.z + 22), g(home.x + 18, 1, home.z + 25)], fov: 48 },
      { kind: 'path', duration: 22, points: [g(home.x - 11.5, 1.7, home.z + 14.5), g(home.x - 18, 4.5, home.z + 25)], targets: [g(home.x - 4, 1.6, home.z + 7), g(home.x + 2, 14, home.z - 24)], fov: 52, ease: 'in' },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '28:25' },
      { at: 20, type: 'keyVerse', ref: '28:26' },
      { at: 24, type: 'timeOfDay', name: 'morning', seconds: 0 },
      { at: 34, type: 'keyVerse', ref: '28:27' },
      { at: 37.5, type: 'timeOfDay', name: 'dusk', seconds: 0 },
      { at: 39, type: 'timeOfDay', name: 'night', seconds: 12 },
      { at: 48, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13.5, 24, 35, 46],
    refs: ['28:25-28', '20:40'],
    exploreSpawn: { x: home.x - 16, z: home.z + 26, yawDeg: -30 },
  },
];

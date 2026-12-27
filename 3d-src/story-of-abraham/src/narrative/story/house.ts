import { byHouse } from '../../story/scenes/valley';
import { type Chapter, g, world } from './common';

/** A point seen from the front of the House. */
const h = (lx: number, lift: number, lz: number): ReturnType<typeof g> => {
  const p = byHouse(lx, lz);
  return g(p.x, lift, p.z);
};

export const HOUSE_CHAPTERS: readonly Chapter[] = [
  {
    id: 'the-house',
    part: 'house',
    duration: 64,
    initial: world('valley', 'the-house', 'morning'),
    shots: [
      { kind: 'path', duration: 11.8, points: [h(12, 6.5, 27), h(8, 3.4, 20)], targets: [h(0, 2, 2), h(0.6, 1.4, 6)], fov: 48, ease: 'inOut' },
      { kind: 'path', duration: 12.8, points: [h(-0.6, 1.55, 11), h(-1.3, 1.5, 10.2)], targets: [h(-6, 0.85, 7.6), h(-4.6, 0.7, 6.8)], fov: 46 },
      { kind: 'path', duration: 12.2, points: [h(6.6, 1.5, 17.4), h(5.6, 1.6, 17.8)], targets: [h(0, 1.8, 8), h(0, 1.9, 8)], fov: 48 },
      { kind: 'path', duration: 11.8, points: [h(-3.4, 1.5, 14.2), h(-2.4, 1.6, 15)], targets: [h(-6.2, 2.1, 7), h(-5.4, 2.3, 7)], fov: 48 },
      { kind: 'path', duration: 15.4, points: [h(13, 2.2, 25), h(19, 9, 33)], targets: [h(0, 3.2, 3), h(0, 4, 0)], fov: 48, ease: 'inOut' },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '22:26' },
      { at: 13, type: 'keyVerse', ref: '2:127' },
      { at: 24.4, type: 'timeOfDay', name: 'forenoon', seconds: 0.4 },
      { at: 25, type: 'keyVerse', ref: '2:128' },
      { at: 36.4, type: 'timeOfDay', name: 'afternoon', seconds: 0.4 },
      { at: 37.4, type: 'keyVerse', ref: '2:129' },
      { at: 48.4, type: 'timeOfDay', name: 'dusk', seconds: 13 },
      { at: 50, type: 'keyVerse', ref: '3:96' },
    ],
    narrationTimes: [1, 12, 24.8, 37, 49.4],
    refs: ['22:26', '2:125-129', '3:96-97'],
    exploreSpawn: { ...byHouse(6, 20), yawDeg: 25 },
  },
  {
    id: 'the-call',
    part: 'house',
    duration: 62,
    initial: world('valley', 'the-call', 'morning'),
    shots: [
      { kind: 'path', duration: 11, points: [h(9, 2.4, 9.6), h(8.6, 2.2, 10.4)], targets: [h(2, 1.9, 15), h(1.4, 2.2, 17)], fov: 48 },
      { kind: 'path', duration: 12, points: [g(-80, 5.4, 262), g(-83, 4.4, 270)], targets: [g(-102, 1.4, 350), g(-100, 1.4, 334)], fov: 46 },
      { kind: 'path', duration: 11.6, points: [g(-219, 1.7, 9.6), g(-213, 1.8, 10.4)], targets: [g(-246, 1.7, -2), g(-233, 1.8, -2)], fov: 48 },
      { kind: 'path', duration: 13.4, points: [h(19, 9, 25), h(14, 7.4, 27)], targets: [h(0, 2.4, 0), h(0, 2.4, 0)], fov: 50 },
      { kind: 'path', duration: 14, points: [h(16, 22, 46), h(24, 48, 74)], targets: [h(0, 3, 0), h(0, 4, -8)], fov: 50, ease: 'inOut' },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '22:27' },
      { at: 24, type: 'keyVerse', ref: '22:28' },
      { at: 26, type: 'timeOfDay', name: 'forenoon', seconds: 20 },
      { at: 36, type: 'keyVerse', ref: '22:29' },
      { at: 49, type: 'keyVerse', ref: '2:125' },
    ],
    narrationTimes: [1, 11.4, 23.4, 35, 48.6],
    refs: ['22:27-29', '2:125'],
    exploreSpawn: { ...byHouse(8, 27), yawDeg: 25 },
  },
  {
    id: 'peace',
    part: 'peace',
    duration: 63,
    initial: world('valley', 'peace', 'starry'),
    shots: [
      { kind: 'path', duration: 11.9, points: [h(4.4, 1.3, 20), h(3.6, 1.2, 18.6)], targets: [h(0.4, 2.4, 7), h(0.4, 2.8, 7)], fov: 50 },
      { kind: 'path', duration: 11.6, points: [g(-82, 5.5, 116), g(-76, 4.8, 110)], targets: [g(-52, 4, 72), g(-44, 5, 60)], fov: 46 },
      { kind: 'path', duration: 12.2, points: [h(9, 1.35, 17.6), h(8.6, 1.4, 17)], targets: [h(5.2, 1.75, 14.6), h(5.2, 1.75, 14.6)], fov: 46 },
      { kind: 'path', duration: 11.5, points: [h(0.6, 1.7, 18.6), h(0.2, 1.7, 18)], targets: [h(9, 2.6, 10.5), h(9, 2.8, 10.5)], fov: 50 },
      { kind: 'path', duration: 15.8, points: [h(14, 7, 34), h(26, 34, 66)], targets: [h(0, 2, 0), h(0, 14, -20)], fov: 50, ease: 'inOut' },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '2:131' },
      { at: 13, type: 'keyVerse', ref: '16:120' },
      { at: 21, type: 'timeOfDay', name: 'predawn', seconds: 9 },
      { at: 24.4, type: 'keyVerse', ref: '26:83-84' },
      { at: 34, type: 'timeOfDay', name: 'sunrise', seconds: 11 },
      { at: 36, type: 'keyVerse', ref: '4:125' },
      { at: 49, type: 'keyVerse', ref: '37:109' },
    ],
    narrationTimes: [1, 12.4, 23.8, 35.6, 48.6],
    refs: ['37:108-111', '2:130-132', '16:120-123', '26:83-89', '3:65-68', '4:125'],
    exploreSpawn: { ...byHouse(8, 24), yawDeg: 25 },
  },
];

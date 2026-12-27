import { HILLS, VALLEY } from '../../world/land/lands';
import { type Chapter, g, world } from './common';

const B = HILLS.birds;
const E = HILLS.edge;
const S = VALLEY.settling;
const O = VALLEY.offering;
/** The mat in the shade before his tent. */
const M = { x: 10.6, z: 40.4 };

export const LAND_CHAPTERS: readonly Chapter[] = [
  {
    id: 'four-birds',
    part: 'land',
    duration: 58,
    initial: world('hills', 'four-birds', 'morning'),
    shots: [
      { kind: 'path', duration: 11.4, points: [g(B.x + 9, 5, B.z + 13), g(B.x + 5, 2.6, B.z + 7.4)], targets: [g(B.x - 2, 2, B.z - 6), g(B.x - 0.6, 1.8, B.z - 4)], fov: 50, ease: 'inOut' },
      { kind: 'path', duration: 11, points: [g(B.x + 2.9, 1.5, B.z - 3.4), g(B.x + 2.3, 1.55, B.z - 3.2)], targets: [g(B.x, 1.4, B.z), g(B.x, 1.45, B.z)], fov: 44 },
      { kind: 'path', duration: 6.6, points: [g(B.x + 2.7, 0.75, B.z - 4), g(B.x + 1.6, 0.7, B.z - 4.3)], targets: [g(B.x - 0.1, 0.55, B.z - 0.8), g(B.x - 0.1, 0.55, B.z - 0.8)], fov: 44 },
      // From hill to hill.
      { kind: 'path', duration: 9.2, points: [g(B.x + 34, 30, B.z + 46), g(B.x + 8, 34, B.z + 52)], targets: [[290, { ground: 0 }, -440], [-190, { ground: 0 }, -480]], fov: 46 },
      { kind: 'path', duration: 9.6, points: [g(B.x + 2.2, 0.95, B.z + 4.1), g(B.x + 2.4, 1.3, B.z + 4.8)], targets: [g(B.x - 0.2, 3.9, B.z - 6), g(B.x - 0.2, 1.5, B.z - 4)], fov: 56 },
      { kind: 'path', duration: 11, points: [g(B.x - 2.9, 0.9, B.z - 4.3), g(B.x - 2.1, 1.1, B.z - 4.9)], targets: [g(B.x, 0.8, B.z - 0.7), g(B.x, 0.95, B.z - 0.5)], fov: 46 },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '2:260' },
      { at: 20, type: 'timeOfDay', name: 'forenoon', seconds: 24 },
    ],
    narrationTimes: [1, 11.6, 22.6, 38.4, 48],
    refs: ['2:260', '21:71'],
    exploreSpawn: { x: B.x + 4, z: B.z + 7, yawDeg: 20 },
  },
  {
    id: 'barren-valley',
    part: 'valley',
    duration: 58,
    initial: world('valley', 'barren-valley', 'forenoon'),
    shots: [
      { kind: 'path', duration: 12.2, points: [g(-128, 46, 168), g(-108, 24, 122)], targets: [g(0, 8, 0), g(-20, 4, 20)], fov: 48, ease: 'inOut' },
      { kind: 'path', duration: 11.4, points: [g(S.x + 4.8, 2.1, S.z + 2.7), g(S.x + 5.6, 2, S.z + 1.7)], targets: [g(S.x + 16, 2.6, S.z - 12), g(S.x + 16, 2.6, S.z - 12)], fov: 48 },
      { kind: 'path', duration: 11.8, points: [g(S.x + 14, 1.2, S.z - 5.6), g(S.x + 13, 1.25, S.z - 6.4)], targets: [g(S.x + 6.4, 1.7, S.z - 1.8), g(S.x + 6.4, 1.7, S.z - 1.8)], fov: 46 },
      { kind: 'path', duration: 11.2, points: [g(S.x + 26, 5, S.z + 16), g(S.x + 21, 4.2, S.z + 19)], targets: [g(S.x + 2, 2.4, S.z), g(S.x, 3, S.z - 6)], fov: 46 },
      { kind: 'path', duration: 12, points: [g(S.x + 6.6, 1.5, S.z + 0.8), g(S.x + 2, 7, S.z + 10)], targets: [g(S.x + 11, 1.9, S.z - 6), g(-4, 3, 2)], fov: 48, ease: 'in' },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '14:37' },
      { at: 30, type: 'timeOfDay', name: 'afternoon', seconds: 9 },
      { at: 35.6, type: 'keyVerse', ref: '14:35' },
      { at: 42, type: 'timeOfDay', name: 'dusk', seconds: 13 },
      { at: 47, type: 'keyVerse', ref: '14:39' },
    ],
    narrationTimes: [1, 12.4, 24, 35.4, 46.4],
    refs: ['14:35-41', '2:126'],
    exploreSpawn: { x: S.x + 10, z: S.z + 6, yawDeg: -30 },
  },
  {
    id: 'the-sacrifice',
    part: 'valley',
    duration: 63,
    initial: world('valley', 'the-sacrifice', 'starry'),
    shots: [
      { kind: 'path', duration: 11.4, points: [g(O.x + 6.4, 1.3, O.z + 14.8), g(O.x + 7.2, 1.25, O.z + 14.2)], targets: [g(O.x + 14, 2.6, O.z + 9), g(O.x + 14, 3.2, O.z + 9)], fov: 50 },
      { kind: 'path', duration: 11.8, points: [g(O.x + 18.4, 1.3, O.z + 14.4), g(O.x + 17.6, 1.25, O.z + 14.7)], targets: [g(O.x + 12.8, 1.2, O.z + 11.3), g(O.x + 12.8, 1.5, O.z + 11.2)], fov: 46 },
      // As a boy would see him.
      { kind: 'path', duration: 10.6, points: [g(O.x + 2.7, 1.12, O.z - 1.1), g(O.x + 2.45, 1.15, O.z - 1.0)], targets: [g(O.x + 0.2, 1.62, O.z), g(O.x + 0.2, 1.62, O.z)], fov: 46 },
      { kind: 'path', duration: 13.2, points: [g(O.x - 34, 5, O.z + 22), g(O.x - 27, 4, O.z + 16)], targets: [g(O.x, 3, O.z), g(O.x, 2.6, O.z)], fov: 34 },
      { kind: 'path', duration: 16, points: [g(O.x - 4.8, 1.4, O.z + 2.9), g(O.x - 6.8, 2.2, O.z + 3.6)], targets: [g(O.x + 1, 1.8, O.z - 0.7), g(O.x + 6, 2.6, O.z - 2)], fov: 46 },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '37:100-101' },
      { at: 12, type: 'keyVerse', ref: '37:102' },
      { at: 19, type: 'timeOfDay', name: 'predawn', seconds: 5 },
      { at: 34.4, type: 'keyVerse', ref: '37:103-105' },
      { at: 36, type: 'timeOfDay', name: 'sunrise', seconds: 14 },
      { at: 49, type: 'keyVerse', ref: '37:106-107' },
    ],
    narrationTimes: [1, 11.6, 23.4, 35.4, 48.4],
    refs: ['37:100-111'],
    exploreSpawn: { x: O.x + 8, z: O.z + 12, yawDeg: 34 },
  },
  {
    id: 'the-guests',
    part: 'guests',
    duration: 64,
    initial: world('hills', 'the-guests', 'afternoon'),
    shots: [
      // As the guests see him: they themselves are not shown.
      { kind: 'path', duration: 11.5, points: [g(-1.6, 1.75, 41.5), g(5.6, 1.7, 38.4)], targets: [g(15, 1.6, 45), g(14.4, 1.35, 43.4)], fov: 48, ease: 'inOut' },
      { kind: 'path', duration: 12.3, points: [g(6.2, 1.9, 46.8), g(6.8, 1.75, 45.6)], targets: [g(19, 1.4, 41.4), g(13, 1, 41)], fov: 48 },
      { kind: 'path', duration: 11.2, points: [g(M.x - 1.75, 0.95, M.z - 1.1), g(M.x - 1.45, 0.9, M.z - 1.0)], targets: [g(M.x + 0.9, 0.42, M.z + 0.4), g(M.x + 0.9, 0.42, M.z + 0.4)], fov: 48 },
      { kind: 'path', duration: 11.6, points: [g(M.x - 0.4, 1.7, M.z + 4.4), g(M.x + 0.4, 1.65, M.z + 4.9)], targets: [g(15.4, 1.35, 43.7), g(16, 1.4, 44.6)], fov: 46 },
      { kind: 'path', duration: 17.4, points: [g(9.6, 1.8, 36.6), g(13, 5.2, 27.5)], targets: [g(15.4, 1.5, 43.4), g(19, 3, 47)], fov: 46, ease: 'inOut' },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '51:24-25' },
      { at: 13, type: 'keyVerse', ref: '51:26-27' },
      { at: 25, type: 'keyVerse', ref: '11:70' },
      { at: 36, type: 'keyVerse', ref: '11:71' },
      { at: 44, type: 'timeOfDay', name: 'dusk', seconds: 16 },
      { at: 48, type: 'keyVerse', ref: '11:72-73' },
    ],
    narrationTimes: [1, 12, 24.2, 35.2, 47.6],
    refs: ['51:24-30', '11:69-73', '15:51-56'],
    exploreSpawn: { x: 2, z: 30, yawDeg: 230 },
  },
  {
    id: 'the-pleading',
    part: 'guests',
    duration: 59,
    initial: world('hills', 'the-pleading', 'dusk'),
    shots: [
      { kind: 'path', duration: 12.2, points: [g(5.5, 2.8, 219), g(1.6, 2.5, 227)], targets: [g(-6, 1.4, 244), g(-10, -2, 268)], fov: 46 },
      { kind: 'path', duration: 11.8, points: [g(-40, 46, 640), g(-48, 38, 690)], targets: [g(-70, 4, 930), g(-70, 6, 930)], fov: 34 },
      { kind: 'path', duration: 11.4, points: [g(E.x - 2.2, 1.35, E.z + 3.6), g(E.x - 1.7, 1.4, E.z + 3.3)], targets: [g(E.x, 1.62, E.z), g(E.x, 1.66, E.z)], fov: 46 },
      { kind: 'path', duration: 11.2, points: [g(E.x + 4.2, 1.7, E.z - 2.6), g(E.x + 3.7, 1.7, E.z - 3)], targets: [g(E.x - 2.4, 1.4, E.z + 6), g(E.x - 2.4, 1.4, E.z + 6)], fov: 48 },
      { kind: 'path', duration: 12.8, points: [g(E.x + 1.4, 1.8, E.z - 15.5), g(E.x + 1.2, 3.4, E.z - 18)], targets: [g(E.x, 1.2, E.z + 2), g(E.x - 2, 1.4, E.z + 6)], fov: 44 },
    ],
    events: [
      { at: 2, type: 'keyVerse', ref: '51:31-32' },
      { at: 10, type: 'timeOfDay', name: 'starry', seconds: 30 },
      { at: 13, type: 'keyVerse', ref: '29:32' },
      { at: 25, type: 'keyVerse', ref: '11:74' },
      { at: 36, type: 'keyVerse', ref: '11:75' },
      { at: 47.6, type: 'keyVerse', ref: '11:76' },
    ],
    narrationTimes: [1, 12.6, 24.4, 36, 47.4],
    refs: ['11:74-76', '29:31-32', '51:31-37', '15:57-60'],
    exploreSpawn: { x: 2, z: 226, yawDeg: 184 },
  },
];

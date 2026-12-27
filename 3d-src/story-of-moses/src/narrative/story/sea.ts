import type { ShotPoint } from '../../core/types';
import { SAVED, STRIKE, TWO_SEAS } from '../../story/scenes/sea';
import { LOCATIONS, PASSAGE_LENGTH as L, corridorCenterX, toZ } from '../../world/layout';
import { type Chapter, g, world } from './common';

/** A point of the passage at the distance s from the shore, `lift` metres above its floor. */
const P = (s: number, lift: number, dx = 0): ShotPoint => [corridorCenterX(s) + dx, { ground: lift }, toZ(s)];
/** The same at a fixed height. */
const PY = (s: number, y: number, dx = 0): ShotPoint => [corridorCenterX(s) + dx, y, toZ(s)];
const FAR = LOCATIONS.northShore;
const { x: SX, z: SZ } = STRIKE;

export const SEA_CHAPTERS: readonly Chapter[] = [
  {
    id: 'two-hosts',
    part: 'sea',
    duration: 42,
    initial: world('egypt', 'two-hosts', 'sunrise', { crowd: 'shore', pursuers: 'approaching' }),
    shots: [
      { kind: 'path', duration: 13, points: [[-198, { ground: 1.9 }, 288], [-189, { ground: 2.3 }, 273]], targets: [[-286, { ground: 3 }, 392], [-268, { ground: 2.6 }, 366]], fov: 44 },
      { kind: 'path', duration: 13.5, points: [[15, { ground: 2.5 }, 3], [11, { ground: 2.8 }, 5]], targets: [[-16, { ground: 2.4 }, 40], [-22, { ground: 3 }, 50]], fov: 48 },
      { kind: 'path', duration: 15.5, points: [[SX + 3.4, { ground: 1.75 }, SZ - 3.2], [SX + 2.2, { ground: 1.6 }, SZ - 2.6]], targets: [[SX - 0.4, { ground: 1.65 }, SZ + 2], [SX - 0.1, { ground: 1.6 }, SZ + 1]], fov: 46 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '26:60' },
      { at: 14, type: 'keyVerse', ref: '26:61' },
      { at: 27.5, type: 'keyVerse', ref: '26:62' },
    ],
    narrationTimes: [1.5, 13.5, 27],
    refs: ['26:60-62'],
    exploreSpawn: { x: 8, z: 22, yawDeg: 0 },
  },
  {
    id: 'the-sea-opens',
    part: 'sea',
    duration: 54,
    initial: world('egypt', 'the-sea-opens', 'sunrise', { crowd: 'shore', pursuers: 'atShore' }),
    shots: [
      { kind: 'path', duration: 7.6, points: [[SX + 3.2, { ground: 1.6 }, SZ + 5.4], [SX + 2.7, { ground: 1.7 }, SZ + 4.8]], targets: [[SX - 0.4, 2.7, SZ - 1.5], [SX - 0.4, 2.4, SZ - 2.5]], fov: 50 },
      { kind: 'path', duration: 14.4, points: [[0, 62, -20], [4, 58, -40]], targets: [[25, -20, -700], [25, -20, -760]], fov: 50 },
      { kind: 'path', duration: 11.5, points: [[30, 38, 120], [22, 27, 82]], targets: [[20, 6, -420], [18, 8, -420]], fov: 46 },
      { kind: 'path', duration: 20.5, points: [[SX + 4.2, { ground: 1.9 }, SZ + 6], [SX + 3.4, { ground: 2.2 }, SZ - 6]], targets: [[6, 17, -260], [10, 20, -300]], fov: 58 },
    ],
    events: [
      { at: 2.5, type: 'keyVerse', ref: '26:63' },
      { at: 7, type: 'strike', x: LOCATIONS.strikePoint.x, z: LOCATIONS.strikePoint.z },
      { at: 7.5, type: 'seaOpen', duration: 22 },
      { at: 35, type: 'keyVerse', ref: '2:50' },
    ],
    narrationTimes: [1.5, 11, 34],
    refs: ['26:63', '2:50', '20:77'],
    exploreSpawn: { x: 6, z: 24, yawDeg: 0 },
  },
  {
    id: 'the-crossing',
    part: 'sea',
    duration: 66,
    initial: world('egypt', 'the-crossing', 'morning', { sea: 'open', crowd: 'entering', pursuers: 'atShore' }),
    shots: [
      { kind: 'path', duration: 14, points: [P(52, 2.0, 5.4), P(66, 2.2, 5)], targets: [P(26, 2.6, -4), P(44, 2.6, -4)], fov: 54 },
      { kind: 'path', duration: 13, points: [P(1500, 2.0, -7.6), P(1511, 2.2, -8.4)], targets: [P(1488, 4.2, -20), P(1500, 4.6, -20)], fov: 54 },
      { kind: 'path', duration: 12, points: [PY(1290, 34, -4), PY(1400, 40, 2)], targets: [PY(1385, -30), PY(1510, -28)], fov: 54 },
      { kind: 'path', duration: 13, points: [[-13, { ground: 9 }, 84], [-9, { ground: 6 }, 62]], targets: [[4, 3, -90], [6, 6, -150]], fov: 56 },
      { kind: 'path', duration: 14, points: [[SAVED.x - 6, { ground: 3.2 }, SAVED.z - 11.5], [SAVED.x - 5, { ground: 3.0 }, SAVED.z - 9]], targets: [[SAVED.x + 4, 9, FAR.z + 60], [SAVED.x + 4, 9, FAR.z + 60]], fov: 54 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '20:77' },
      { at: 14, type: 'crowd', formation: 'crossing', instant: true },
      { at: 15, type: 'keyVerse', ref: '10:90' },
      { at: 38, type: 'crowd', formation: 'farShore', instant: true },
      { at: 38, type: 'pursuers', formation: 'entering', instant: true },
      { at: 39.5, type: 'keyVerse', ref: '26:64' },
      { at: 53, type: 'keyVerse', ref: '26:65' },
    ],
    narrationTimes: [1.5, 14.5, 38.5, 45, 52.5],
    refs: ['20:77', '10:90', '26:64-65'],
    exploreSpawn: { x: corridorCenterX(60), z: toZ(60), yawDeg: 0 },
  },
  {
    id: 'the-waters-close',
    part: 'sea',
    duration: 68,
    initial: world('egypt', 'the-waters-close', 'morning', { sea: 'open', crowd: 'farShore', pursuers: 'inPassage' }),
    shots: [
      { kind: 'path', duration: 9.5, points: [[176, { ground: 56 }, FAR.z - 96], [150, { ground: 50 }, FAR.z - 80]], targets: [PY(L - 150, 12), PY(L - 330, 8)], fov: 52 },
      { kind: 'path', duration: 9, points: [PY(1640, 66, 128), PY(1600, 60, 120)], targets: [PY(1960, 8), PY(1330, 2)], fov: 54 },
      { kind: 'path', duration: 10.5, points: [[-95, 95, -420], [-88, 90, -400]], targets: [[10, -10, -620], [10, -10, -600]], fov: 52 },
      { kind: 'path', duration: 14, points: [PY(900, 34, 74), PY(860, 42, 84)], targets: [PY(560, 0), PY(470, 0)], fov: 52 },
      { kind: 'path', duration: 11, points: [[-54, { ground: 2.6 }, FAR.z - 5], [-46, { ground: 2.8 }, FAR.z - 6]], targets: [[6, 2.5, FAR.z + 2], [20, 3, FAR.z + 4]], fov: 46 },
      { kind: 'path', duration: 14, points: [[SAVED.x - 7, { ground: 3.4 }, SAVED.z - 13], [SAVED.x - 7, { ground: 7 }, SAVED.z - 22]], targets: [[SAVED.x + 3, 3.5, FAR.z + 40], [SAVED.x + 3, 1, FAR.z + 40]], fov: 50 },
    ],
    events: [
      { at: 3, type: 'seaClose', duration: 24 },
      { at: 3, type: 'audio', cue: 'seaClose' },
      { at: 5, type: 'keyVerse', ref: '20:78' },
      { at: 19, type: 'keyVerse', ref: '10:90' },
      { at: 30, type: 'keyVerse', ref: '10:91' },
      { at: 43, type: 'keyVerse', ref: '10:92' },
      { at: 55, type: 'keyVerse', ref: '26:68' },
    ],
    narrationTimes: [2, 18, 29.5, 42.5, 54.5],
    refs: ['20:78', '26:66-68', '10:90-92'],
    exploreSpawn: { x: 22, z: FAR.z - 40, yawDeg: 180 },
  },
];

const { cape: C, rock: R, ship: S, home: H, wall: W } = TWO_SEAS;

export const TWO_SEAS_CHAPTER: Chapter = {
  id: 'two-seas',
  part: 'others',
  duration: 82,
  initial: world('egypt', 'two-seas', 'forenoon'),
  shots: [
    { kind: 'path', duration: 7, points: [[C.x - 90, 34, C.z + 96], [C.x - 70, 30, C.z + 84]], targets: [[C.x - 10, 0, C.z - 24], [C.x - 6, 0, C.z - 20]], fov: 52 },
    { kind: 'path', duration: 7, points: [g(R.x - 6.4, 1.1, R.z - 0.2), [R.x - 6.2, 1.15, R.z - 4.6]], targets: [g(R.x - 2.2, 0.35, R.z - 1.0), [R.x - 2.6, 0, R.z - 8.6]], fov: 40 },
    { kind: 'path', duration: 12, points: [g(C.x + 25, 1.75, C.z + 20), g(C.x + 24, 1.7, C.z + 19)], targets: [g(C.x + 44, 1.6, C.z + 24.6), g(C.x + 38, 1.6, C.z + 21)], fov: 46 },
    { kind: 'path', duration: 15, points: [[S.x + 13.5, 1.9, S.z + 9], [S.x + 12, 2.7, S.z + 11.5]], targets: [[S.x - 1.5, 1.5, S.z + 0.5], [S.x - 9, 1.6, S.z - 5]], fov: 46 },
    { kind: 'path', duration: 12.6, points: [g(H.x - 3.4, 1.6, H.z + 14.4), g(H.x - 2.6, 1.5, H.z + 13.4)], targets: [g(H.x + 0.8, 1.7, H.z + 7), g(H.x + 0.8, 1.6, H.z + 7)], fov: 44 },
    { kind: 'path', duration: 15.4, points: [g(W.x - 9.4, 3.1, W.z + 10.6), g(W.x - 7.4, 2.4, W.z + 9.2)], targets: [g(W.x + 0.6, 1.5, W.z - 1), g(W.x + 0.4, 1.2, W.z + 0.6)], fov: 50 },
    { kind: 'path', duration: 14, points: [g(C.x + 8, 1.8, C.z + 17), g(C.x + 2, 4.6, C.z + 25)], targets: [g(C.x - 5, 1.7, C.z + 9), g(C.x + 12, 1.9, C.z + 4)], fov: 48 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '18:60' },
    { at: 15, type: 'keyVerse', ref: '18:65' },
    { at: 27, type: 'keyVerse', ref: '18:79' },
    { at: 41, type: 'timeOfDay', name: 'dusk', seconds: 0 },
    { at: 42, type: 'keyVerse', ref: '18:81' },
    { at: 53.6, type: 'timeOfDay', name: 'forenoon', seconds: 0 },
    { at: 55, type: 'keyVerse', ref: '18:82' },
    { at: 69, type: 'timeOfDay', name: 'afternoon', seconds: 0 },
  ],
  narrationTimes: [1.5, 14.5, 26.5, 41.5, 54, 69.5],
  refs: ['18:60-82'],
  exploreSpawn: { x: C.x, z: C.z + 30, yawDeg: 0 },
};

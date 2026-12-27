import type { ChapterDefinition, ShotPoint } from '../core/types';
import { LOCATIONS, PASSAGE_LENGTH as L, corridorCenterX, toZ } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Staging anchored in the Quran: departure by night (20:77, 26:52, 44:23);
 * pursuers overtake them at sunrise (26:60); Moses inspired to strike the sea
 * with his staff and it parts (26:63); a dry path (20:77); the pursuers are
 * covered by the sea (20:78, 26:66). Everything else is artistic.
 */

/** Point on the passage centre-line at along-coordinate s, `lift` metres above the floor. */
const P = (s: number, lift: number, dx = 0): ShotPoint => [corridorCenterX(s) + dx, { ground: lift }, toZ(s)];
/** Point at fixed height on the passage centre-line. */
const PY = (s: number, y: number, dx = 0): ShotPoint => [corridorCenterX(s) + dx, y, toZ(s)];

const FAR = LOCATIONS.northShore;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'moses-and-pharaoh',
    duration: 46,
    initial: { timeOfDay: 'afternoon', sea: 'calm', crowd: 'camp', pursuers: 'hidden', rain: 0, swarm: 0 },
    shots: [
      // Up the river toward the palace.
      { kind: 'path', duration: 12, points: [[-1195, 9, 2990], [-1070, 8.2, 2962]], targets: [[-900, 15, 2815], [-900, 19, 2800]], fov: 46 },
      // Along the avenue to the gate.
      { kind: 'path', duration: 11, points: [[-906, { ground: 2.4 }, 2886], [-899, { ground: 3 }, 2852]], targets: [[-900, 20, 2800], [-900, 23, 2790]], fov: 56 },
      // Over the gate into the court.
      { kind: 'path', duration: 12, points: [[-931, 45, 2821], [-884, 39, 2815]], targets: [[-903, 12, 2730], [-900, 13, 2705]], fov: 52 },
      // The city, its gardens and fields.
      { kind: 'path', duration: 16, points: [[-655, 62, 3040], [-770, 84, 3075]], targets: [[-905, 6, 2790], [-915, 4, 2770]], fov: 48 },
    ],
    events: [
      { at: 10, type: 'keyVerse', ref: '7:105' },
      { at: 30, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 22, 33],
    refs: ['7:103-106', '10:75-78', '44:17-21'],
    exploreSpawn: { x: -45, z: 245, yawDeg: 8 },
  },
  {
    id: 'the-signs',
    duration: 54,
    initial: { timeOfDay: 'afternoon', sea: 'calm', crowd: 'camp', pursuers: 'hidden', rain: 0, swarm: 0 },
    shots: [
      { kind: 'path', duration: 18, points: [[-555, { ground: 2 }, 2884], [-590, { ground: 3.4 }, 2882]], targets: [[-890, 27, 2812], [-900, 30, 2810]], fov: 50 },
      { kind: 'path', duration: 13, points: [[-1022, 9.4, 2972], [-990, 8.6, 2952]], targets: [[-880, 21, 2840], [-885, 20, 2835]], fov: 56 },
      { kind: 'path', duration: 11, points: [[-1206, 29, 2905], [-1130, 24, 2896]], targets: [[-1010, 9, 2770], [-985, 12, 2780]], fov: 52 },
      { kind: 'path', duration: 16, points: [[-1105, 8, 2985], [-1040, 8.6, 2968]], targets: [[-900, 18, 2815], [-900, 19, 2810]], fov: 46 },
    ],
    events: [
      { at: 1, type: 'timeOfDay', name: 'storm', seconds: 8 },
      { at: 8, type: 'rain', amount: 1, fade: 5 },
      { at: 12, type: 'audio', cue: 'thunder' },
      { at: 20, type: 'keyVerse', ref: '7:133' },
      { at: 21, type: 'swarm', amount: 0.9, fade: 4 },
      { at: 22, type: 'river', amount: 1, fade: 7 },
      { at: 27, type: 'audio', cue: 'thunder' },
      { at: 36, type: 'keyVerse', ref: null },
      { at: 38, type: 'rain', amount: 0, fade: 6 },
      { at: 38, type: 'river', amount: 0, fade: 6 },
      { at: 40, type: 'swarm', amount: 0, fade: 5 },
      { at: 42, type: 'timeOfDay', name: 'dusk', seconds: 10 },
    ],
    narrationTimes: [1.5, 11, 21, 31, 42],
    refs: ['7:107-108', '7:113-122', '7:130-135', '10:79-82'],
    exploreSpawn: { x: -45, z: 245, yawDeg: 8 },
  },
  {
    id: 'the-departure',
    duration: 42,
    initial: { timeOfDay: 'night', sea: 'calm', crowd: 'camp', pursuers: 'hidden', rain: 0, swarm: 0 },
    shots: [
      { kind: 'orbit', duration: 16, center: [-66, { ground: 1.6 }, 290], radius: 44, height: 6.5, fromDeg: 205, toDeg: 250, fov: 50 },
      { kind: 'path', duration: 14, points: [[-69, { ground: 1.9 }, 190], [-58, { ground: 2.3 }, 160]], targets: [[-35, { ground: 1.5 }, 160], [-22, { ground: 1.4 }, 130]], fov: 52 },
      { kind: 'path', duration: 16, points: [[-96, { ground: 15 }, 218], [-78, { ground: 11 }, 178]], targets: [[-16, 2, 60], [0, 2, -10]], fov: 50 },
    ],
    events: [
      { at: 4, type: 'crowd', formation: 'departing' },
      // The view changes here: the column is already on its way.
      { at: 16, type: 'crowd', formation: 'departing', instant: true },
      { at: 8, type: 'keyVerse', ref: '26:52' },
      { at: 22, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 26],
    refs: ['20:77', '26:52', '44:23'],
    exploreSpawn: { x: -60, z: 262, yawDeg: 0 },
  },
  {
    id: 'approaching-the-sea',
    duration: 44,
    initial: { timeOfDay: 'predawn', sea: 'calm', crowd: 'departing', pursuers: 'distant', rain: 0, swarm: 0 },
    shots: [
      { kind: 'path', duration: 16, points: [[-120, { ground: 17 }, 150], [-78, { ground: 9 }, 96]], targets: [[0, 2, -30], [10, 2, -160]], fov: 50 },
      { kind: 'path', duration: 15, points: [[-306, { ground: 2.2 }, 470], [-292, { ground: 2.6 }, 452]], targets: [[-420, { ground: 3 }, 590], [-392, { ground: 2.4 }, 556]], fov: 48 },
      { kind: 'path', duration: 18, points: [[46, { ground: 3.4 }, 8], [38, { ground: 4.4 }, 14]], targets: [[-90, 7, 190], [-130, 11, 250]], fov: 50 },
    ],
    events: [
      { at: 1, type: 'crowd', formation: 'shore' },
      { at: 16, type: 'pursuers', formation: 'approaching', instant: true },
      { at: 18, type: 'timeOfDay', name: 'sunrise', seconds: 20 },
      { at: 20, type: 'keyVerse', ref: '26:60' },
      { at: 34, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 15, 28],
    refs: ['26:53-60'],
    exploreSpawn: { x: 6, z: 40, yawDeg: 0 },
  },
  {
    id: 'the-sea-opens',
    duration: 54,
    initial: { timeOfDay: 'sunrise', sea: 'calm', crowd: 'shore', pursuers: 'approaching', rain: 0, swarm: 0 },
    shots: [
      { kind: 'static', duration: 13, position: [-40, { ground: 5 }, 75], target: [25, 6, -500], fov: 50 },
      { kind: 'path', duration: 24, points: [[0, { ground: 38 }, 175], [6, { ground: 22 }, 70]], targets: [PY(1300, 0), PY(1000, 5)], fov: 55 },
      { kind: 'path', duration: 20, points: [P(-25, 2.2, 6), P(40, 2.0, 4)], targets: [PY(400, 22), PY(500, 26)], fov: 62 },
    ],
    events: [
      { at: 7, type: 'keyVerse', ref: '26:62' },
      { at: 13, type: 'keyVerse', ref: '26:63' },
      { at: 14, type: 'strike', x: LOCATIONS.strikePoint.x, z: LOCATIONS.strikePoint.z },
      { at: 15, type: 'seaOpen', duration: 18 },
      { at: 33, type: 'keyVerse', ref: null },
      { at: 30, type: 'pursuers', formation: 'atShore' },
    ],
    narrationTimes: [1.5, 7, 13, 36],
    refs: ['26:61-63', '2:50', '20:77'],
    exploreSpawn: { x: 6, z: 30, yawDeg: 0 },
  },
  {
    id: 'entering-the-passage',
    duration: 42,
    initial: { timeOfDay: 'sunrise', sea: 'open', crowd: 'shore', pursuers: 'distant', rain: 0, swarm: 0 },
    shots: [
      { kind: 'follow', duration: 18, subject: 'crowd', offset: [-14, 16, 52], lookOffset: [0, 4, -60], fov: 58 },
      // Beside the travellers, between the faces of water.
      { kind: 'path', duration: 24, points: [P(132, 2.4, 25), P(176, 2.8, 23)], targets: [P(188, 5, -4), P(246, 9, -2)], ease: 'linear', fov: 64 },
    ],
    events: [
      { at: 1, type: 'crowd', formation: 'entering' },
      { at: 4, type: 'keyVerse', ref: '20:77' },
      { at: 18, type: 'crowd', formation: 'entering', instant: true },
      { at: 20, type: 'keyVerse', ref: null },
      { at: 22, type: 'pursuers', formation: 'approaching' },
    ],
    narrationTimes: [1.5, 12, 27],
    refs: ['20:77', '2:50'],
    exploreSpawn: { x: corridorCenterX(90), z: toZ(90), yawDeg: 0 },
  },
  {
    id: 'the-crossing',
    duration: 46,
    initial: { timeOfDay: 'sunrise', sea: 'open', crowd: 'crossing', pursuers: 'atShore', rain: 0, swarm: 0 },
    shots: [
      { kind: 'path', duration: 16, points: [P(1455, 3.4, 24), P(1480, 3.8, 21)], targets: [P(1530, 8, -4), P(1570, 11, -2)], fov: 62 },
      { kind: 'path', duration: 15, points: [PY(1180, 128, -96), PY(1500, 140, -74)], targets: [PY(1400, -30), PY(1780, -25)], fov: 50 },
      { kind: 'path', duration: 15, points: [P(1546, 2, -23), P(1560, 2.2, -22)], targets: [P(1620, 7, 8), P(1640, 9, 6)], fov: 60 },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'morning', seconds: 40 },
      { at: 12, type: 'keyVerse', ref: '26:65' },
      { at: 28, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 30],
    refs: ['10:90', '26:65', '2:50'],
    exploreSpawn: { x: corridorCenterX(1500), z: toZ(1500), yawDeg: 0 },
  },
  {
    id: 'the-pursuit',
    duration: 48,
    initial: { timeOfDay: 'morning', sea: 'open', crowd: 'leaving', pursuers: 'atShore', rain: 0, swarm: 0 },
    shots: [
      { kind: 'static', duration: 14, position: [-70, { ground: 24 }, 140], target: PY(350, -5), fov: 50 },
      { kind: 'path', duration: 16, points: [P(640, 2.3, 25), P(622, 2.8, 23)], targets: [P(588, 4, -4), P(566, 4, -2)], fov: 58 },
      { kind: 'path', duration: 18, points: [PY(470, 122, 66), PY(790, 130, 74)], targets: [PY(660, -6), PY(990, -6)], fov: 46 },
    ],
    events: [
      { at: 2, type: 'pursuers', formation: 'entering' },
      { at: 8, type: 'keyVerse', ref: '26:64' },
      { at: 14, type: 'pursuers', formation: 'inPassage', instant: true },
      { at: 22, type: 'keyVerse', ref: '20:79' },
      { at: 34, type: 'keyVerse', ref: null },
      { at: 30, type: 'crowd', formation: 'farShore' },
    ],
    narrationTimes: [1.5, 12, 23, 35],
    refs: ['10:90', '26:64', '20:78-79'],
    exploreSpawn: { x: corridorCenterX(L - 300), z: toZ(L - 300), yawDeg: 180 },
  },
  {
    id: 'the-waters-close',
    duration: 58,
    initial: { timeOfDay: 'morning', sea: 'open', crowd: 'farShore', pursuers: 'inPassage', rain: 0, swarm: 0 },
    shots: [
      // From the far shore: the nearest water falls first.
      { kind: 'path', duration: 11, points: [[176, { ground: 56 }, FAR.z - 96], [150, { ground: 50 }, FAR.z - 80]], targets: [PY(L - 150, 12), PY(L - 330, 8)], fov: 54 },
      // The front comes down the passage and runs by below.
      { kind: 'path', duration: 10, points: [PY(1640, 66, 128), PY(1600, 60, 120)], targets: [PY(1960, 8), PY(1330, 2)], fov: 56 },
      // It reaches the shore they came from.
      { kind: 'path', duration: 10, points: [[-96, { ground: 44 }, 96], [-84, { ground: 38 }, 84]], targets: [PY(330, 10), PY(200, 6)], fov: 54 },
      { kind: 'path', duration: 12, points: [PY(900, 20, 74), PY(860, 27, 84)], targets: [PY(560, 0), PY(470, 0)], fov: 54 },
      { kind: 'static', duration: 15, position: [10, { ground: 26 }, FAR.z - 90], target: PY(1500, -2), fov: 46 },
    ],
    events: [
      { at: 4, type: 'seaClose', duration: 26 },
      { at: 4, type: 'audio', cue: 'seaClose' },
      { at: 6, type: 'keyVerse', ref: '20:78' },
      { at: 20, type: 'keyVerse', ref: '10:90' },
      { at: 31, type: 'keyVerse', ref: '10:91' },
      { at: 42, type: 'keyVerse', ref: '10:92' },
      { at: 54, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [3, 19, 30, 41, 50],
    refs: ['26:66', '20:78', '10:90-92', '2:50', '7:136'],
    exploreSpawn: { x: 22, z: FAR.z - 40, yawDeg: 180 },
  },
  {
    id: 'conclusion',
    duration: 48,
    initial: { timeOfDay: 'morning', sea: 'calm', crowd: 'farShore', pursuers: 'hidden', rain: 0, swarm: 0 },
    shots: [
      { kind: 'orbit', duration: 24, center: [30, { ground: 3 }, FAR.z - 120], radius: 110, height: 34, fromDeg: 40, toDeg: 110, fov: 50 },
      { kind: 'static', duration: 28, position: [20, { ground: 3 }, FAR.z - 50], target: [0, 4, -1200], fov: 50 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '44:24' },
      { at: 14, type: 'keyVerse', ref: '7:137' },
      { at: 26, type: 'keyVerse', ref: '26:67' },
      { at: 40, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [2, 13, 25, 37],
    refs: ['44:24', '7:137', '26:67-68', '2:49-50'],
    exploreSpawn: { x: 20, z: FAR.z - 60, yawDeg: 180 },
  },
];

/** Index of the chapter in which the sea opens (used by "Replay the sea opening"). */
export const SEA_OPENING_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-sea-opens');

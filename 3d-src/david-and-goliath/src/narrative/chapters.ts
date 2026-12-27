import type { ChapterDefinition, ShotPoint, WorldSnapshot } from '../core/types';
import { BATTLE, CAMP, GATHERING, JALUT_CAMP, LOCATIONS, PROPHET_DOOR } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Anchored in Quran 2:246–251: the leaders ask a prophet for a king (2:246);
 * Talut is appointed, objected to and confirmed (2:247); the ark comes as a
 * sign, "the angels bearing it" (2:248); Talut sets out, the river tests the
 * army, most drink, the few cross and see Jalut's hosts (2:249); they go out
 * and pray (2:250); they rout them by Allah's leave and Dawud kills Jalut, who
 * is given the kingdom and wisdom (2:251). Everything else — places, times of
 * day, numbers, positions, the staging of each scene — is reconstruction.
 */

const DOOR: ShotPoint = [PROPHET_DOOR.x, 26.6, PROPHET_DOOR.z];

const base: WorldSnapshot = {
  timeOfDay: 'morning',
  townspeople: 'hidden',
  talutArmy: 'hidden',
  talut: 'hidden',
  jalutArmy: 'hidden',
  jalut: 'hidden',
  prophet: 'hidden',
  dawud: 'hidden',
  ark: 'hidden',
};

/** Seconds into "Dawud and Jalut" at which the moment of 2:251 is staged. */
export const CONFRONTATION_AT = 44;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-request',
    part: 1,
    duration: 50,
    initial: { ...base, timeOfDay: 'morning', townspeople: 'assembly', prophet: 'present' },
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [[-1360, { ground: 115 }, 250], [-1060, { ground: 62 }, 150], [-850, { ground: 34 }, 88]],
        targets: [[-780, 34, 20], [-760, 28, 20], [-725, 26, 14]],
        fov: 50,
      },
      { kind: 'orbit', duration: 18, center: [-719, { ground: 2 }, 17], radius: 36, height: 16, fromDeg: 238, toDeg: 292, fov: 50 },
      { kind: 'static', duration: 16, position: [-709, { ground: 2.3 }, 31], target: DOOR, fov: 46 },
    ],
    events: [
      { at: 20, type: 'caption', caption: 'prophetLight' },
      { at: 22, type: 'keyVerse', ref: '2:246' },
      { at: 34, type: 'caption', caption: null },
      { at: 46, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 25, 37],
    refs: ['2:246'],
    exploreSpawn: { x: -712, z: 40, yawDeg: 0, moment: 'settlement' },
  },
  {
    id: 'the-question',
    part: 1,
    duration: 54,
    initial: { ...base, timeOfDay: 'morning', townspeople: 'assembly', prophet: 'present' },
    shots: [
      { kind: 'static', duration: 22, position: [-726, { ground: 3.2 }, 6], target: [-714, 26, 30], fov: 50 },
      { kind: 'orbit', duration: 34, center: [-726, { ground: 0 }, 22], radius: 44, height: 28, fromDeg: 290, toDeg: 246, fov: 48 },
    ],
    events: [
      { at: 8, type: 'keyVerse', ref: '2:246' },
      { at: 21, type: 'keyVerse', ref: null },
      { at: 24, type: 'townspeople', formation: 'turnAway' },
    ],
    narrationTimes: [1.5, 12, 24, 38],
    refs: ['2:246'],
    exploreSpawn: { x: -712, z: 40, yawDeg: 0, moment: 'settlement' },
  },
  {
    id: 'talut-appointed',
    part: 2,
    duration: 56,
    initial: { ...base, timeOfDay: 'noon', townspeople: 'assembly', prophet: 'present' },
    shots: [
      { kind: 'follow', duration: 24, subject: 'talut', offset: [-7, 3.2, 7], lookOffset: [6, 0.6, -3], fov: 50 },
      { kind: 'static', duration: 18, position: [-703, { ground: 4.2 }, 41], target: [-717, 26.4, 9], fov: 46 },
      { kind: 'orbit', duration: 16, center: [PROPHET_DOOR.x + 3.5, { ground: 1.6 }, PROPHET_DOOR.z + 2.4], radius: 13, height: 3.5, fromDeg: 300, toDeg: 248, fov: 46 },
    ],
    events: [
      { at: 2, type: 'talut', state: 'arrives' },
      { at: 14, type: 'keyVerse', ref: '2:247' },
      { at: 40, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 15, 28, 42],
    refs: ['2:247'],
    exploreSpawn: { x: -712, z: 40, yawDeg: 0, moment: 'settlement' },
  },
  {
    id: 'the-ark',
    part: 2,
    duration: 60,
    initial: { ...base, timeOfDay: 'golden', townspeople: 'awaiting', talut: 'withArk', prophet: 'present' },
    shots: [
      { kind: 'static', duration: 16, position: [-634, { ground: 3.5 }, 30], target: [-650, 24, -48], fov: 30 },
      { kind: 'follow', duration: 24, subject: 'ark', offset: [11, 4.5, 9], lookOffset: [-2, 0, -2], fov: 50 },
      { kind: 'static', duration: 22, position: [-729, { ground: 4.6 }, 43], target: [LOCATIONS.arkRest.x, 26, LOCATIONS.arkRest.z - 1], fov: 46 },
    ],
    events: [
      { at: 3, type: 'ark', state: 'arriving' },
      { at: 3, type: 'audio', cue: 'reveal' },
      { at: 10, type: 'caption', caption: 'arkLight' },
      { at: 18, type: 'keyVerse', ref: '2:248' },
      { at: 27, type: 'caption', caption: null },
      { at: 44, type: 'keyVerse', ref: null },
      { at: 46, type: 'townspeople', formation: 'gathered' },
    ],
    narrationTimes: [1.5, 14, 28, 44],
    refs: ['2:248'],
    exploreSpawn: { x: -712, z: 40, yawDeg: -20, moment: 'settlement' },
  },
  {
    id: 'setting-out',
    part: 3,
    duration: 56,
    initial: { ...base, timeOfDay: 'dawn', talutArmy: 'march', talut: 'leads', ark: 'atRest' },
    shots: [
      {
        kind: 'path',
        duration: 16,
        points: [[-560, { ground: 62 }, 170], [-470, { ground: 48 }, 150]],
        targets: [[-470, 10, 60], [-420, 12, 25]],
        fov: 50,
      },
      { kind: 'follow', duration: 20, subject: 'talutArmy', offset: [18, 10, 46], lookOffset: [0, 0, 0], fov: 46 },
      { kind: 'follow', duration: 22, subject: 'talut', offset: [17, 3.4, -9], lookOffset: [-10, 1.2, 2], fov: 48 },
    ],
    events: [
      { at: 6, type: 'timeOfDay', name: 'morning', seconds: 30 },
      { at: 18, type: 'caption', caption: 'numbers' },
      { at: 26, type: 'keyVerse', ref: '2:249' },
      { at: 33, type: 'caption', caption: null },
      { at: 46, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 15, 27, 41],
    refs: ['2:249'],
    exploreSpawn: { x: CAMP.x, z: CAMP.z - CAMP.d / 2 - 30, yawDeg: 180, moment: 'settlement' },
  },
  {
    id: 'the-river',
    part: 3,
    duration: 58,
    initial: { ...base, timeOfDay: 'noon', talutArmy: 'atRiver', talut: 'leads', ark: 'atRest' },
    shots: [
      { kind: 'static', duration: 17, position: [-112, { ground: 6.5 }, 64], target: [-185, 4, 0], fov: 48 },
      {
        kind: 'path',
        duration: 20,
        points: [[-150, 5.4, 66], [-152, 5.4, 34]],
        targets: [[-174, 2.8, 42], [-176, 2.8, 14]],
        fov: 50,
      },
      { kind: 'static', duration: 23, position: [-58, { ground: 72 }, 170], target: [-178, 3, 0], fov: 50 },
    ],
    events: [
      { at: 0.05, type: 'talutArmy', formation: 'atRiver' },
      { at: 30, type: 'keyVerse', ref: '2:249' },
      { at: 52, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 26, 42],
    refs: ['2:249'],
    exploreSpawn: { x: -190, z: 46, yawDeg: -90, moment: 'river' },
  },
  {
    id: 'the-crossing',
    part: 4,
    duration: 62,
    initial: { ...base, timeOfDay: 'afternoon', talutArmy: 'divided', talut: 'leads', jalutArmy: 'ranks', jalut: 'front', ark: 'atRest' },
    shots: [
      { kind: 'static', duration: 22, position: [-118, { ground: 2.8 }, 32], target: [-152, 3, 0], fov: 48 },
      { kind: 'follow', duration: 16, subject: 'few', offset: [-15, 5, 17], lookOffset: [10, 0, -4], fov: 50 },
      {
        kind: 'path',
        duration: 26,
        points: [[-122, { ground: 5 }, 8], [-114, { ground: 9 }, 3]],
        targets: [[300, 10, 0], [BATTLE.jalutLineX, 12, 0]],
        fov: 24,
      },
    ],
    events: [
      { at: 0.05, type: 'talutArmy', formation: 'divided' },
      { at: 34, type: 'keyVerse', ref: '2:249' },
      { at: 57, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 16, 30, 46],
    refs: ['2:249'],
    exploreSpawn: { x: -84, z: 18, yawDeg: -90, moment: 'river' },
  },
  {
    id: 'into-the-field',
    part: 4,
    duration: 56,
    initial: { ...base, timeOfDay: 'afternoon', talutArmy: 'company', talut: 'leads', jalutArmy: 'ranks', jalut: 'front', ark: 'atRest' },
    shots: [
      { kind: 'follow', duration: 24, subject: 'few', offset: [-24, 3.2, 11], lookOffset: [30, 1, -2], fov: 50 },
      { kind: 'static', duration: 16, position: [505, { ground: 62 }, 265], target: [525, 10, 0], fov: 42 },
      {
        kind: 'path',
        duration: 18,
        points: [[452, { ground: 2.2 }, 36], [458, { ground: 2.6 }, 15]],
        targets: [[430, 9.5, 0], [428, 9.5, -10]],
        fov: 48,
      },
    ],
    events: [
      { at: 3, type: 'talutArmy', formation: 'field' },
      { at: 10, type: 'timeOfDay', name: 'golden', seconds: 34 },
      { at: 22, type: 'keyVerse', ref: '2:250' },
      { at: 46, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 9, 26, 41],
    refs: ['2:250', '2:249'],
    exploreSpawn: { x: BATTLE.companyX - 20, z: 14, yawDeg: -90, moment: 'battlefield' },
  },
  {
    id: 'dawud-and-jalut',
    part: 5,
    duration: 66,
    initial: { ...base, timeOfDay: 'golden', talutArmy: 'field', talut: 'leads', jalutArmy: 'ranks', jalut: 'front', dawud: 'inRanks', ark: 'atRest' },
    shots: [
      { kind: 'static', duration: 14, position: [415, { ground: 46 }, 205], target: [520, 8, 0], fov: 40 },
      { kind: 'follow', duration: 24, subject: 'dawud', offset: [-14, 1.8, 7], lookOffset: [26, 0.4, -3], fov: 46 },
      { kind: 'static', duration: 14, position: [553, { ground: 3 }, 72], target: [553, 10.2, 0], fov: 28 },
      { kind: 'static', duration: 16, position: [425, { ground: 30 }, 125], target: [700, 10, 0], fov: 46 },
    ],
    events: [
      { at: 2, type: 'caption', caption: 'dawudLight' },
      { at: 4, type: 'jalut', state: 'advance' },
      { at: 6, type: 'dawud', state: 'advance' },
      { at: 16, type: 'caption', caption: null },
      { at: CONFRONTATION_AT, type: 'confrontation' },
      { at: CONFRONTATION_AT + 4, type: 'keyVerse', ref: '2:251' },
      { at: CONFRONTATION_AT + 5.5, type: 'jalutArmy', formation: 'routed' },
      { at: CONFRONTATION_AT + 6, type: 'audio', cue: 'rout' },
      { at: CONFRONTATION_AT + 8, type: 'talutArmy', formation: 'victory' },
      { at: CONFRONTATION_AT + 8, type: 'dawud', state: 'victory' },
      { at: 64, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 26, 37, 50],
    refs: ['2:251'],
    exploreSpawn: { x: BATTLE.fieldX - 20, z: 16, yawDeg: -90, moment: 'battlefield' },
  },
  {
    id: 'kingship-and-wisdom',
    part: 6,
    duration: 68,
    initial: { ...base, timeOfDay: 'golden', talutArmy: 'victory', talut: 'leads', jalutArmy: 'gone', jalut: 'gone', dawud: 'victory', ark: 'atRest' },
    shots: [
      {
        kind: 'path',
        duration: 24,
        points: [[648, { ground: 3.2 }, 32], [586, { ground: 4.2 }, 19]],
        targets: [[600, 9, 0], [BATTLE.victoryX, 10, 0]],
        fov: 48,
      },
      { kind: 'orbit', duration: 22, center: [GATHERING.x, { ground: 1.6 }, GATHERING.z - 2], radius: 30, height: 13, fromDeg: 300, toDeg: 232, fov: 48 },
      {
        kind: 'path',
        duration: 24,
        points: [[-752, { ground: 38 }, 64], [-812, { ground: 74 }, 128]],
        targets: [[0, 10, 0], [JALUT_CAMP.x - 400, 22, 0]],
        fov: 46,
      },
    ],
    events: [
      { at: 8, type: 'keyVerse', ref: '2:251' },
      { at: 18, type: 'timeOfDay', name: 'dusk', seconds: 22 },
      { at: 23, type: 'keyVerse', ref: null },
      { at: 24, type: 'townspeople', formation: 'kingship', instant: true },
      { at: 24, type: 'dawud', state: 'kingship', instant: true },
      { at: 50, type: 'keyVerse', ref: '2:252' },
      { at: 66, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 26, 40, 54],
    refs: ['2:251-252', '38:17-20', '21:78-80', '34:10-11', '4:163'],
    exploreSpawn: { x: BATTLE.victoryX + 30, z: 20, yawDeg: 90, moment: 'aftermath' },
  },
];

/** Index of the chapter of Dawud and Jalut (for "Watch Dawud and Jalut"). */
export const CONFRONTATION_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'dawud-and-jalut');

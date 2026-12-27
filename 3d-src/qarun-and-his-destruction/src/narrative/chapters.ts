import type { ChapterDefinition, ShotPoint } from '../core/types';
import { DESTRUCTION_SECONDS } from '../world/destruction';
import { ESTATE, LOCATIONS, PLAN } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Staging anchored in the Quran (28:76–83): Qarun's treasures and his
 * people's counsel (28:76–77); his reply and the reminder of earlier
 * generations (28:78); his going forth "in his pomp" and the two reactions
 * (28:79–80); the earth swallowing him and his dwelling (28:81); the
 * onlookers' words the next morning (28:82) and the lesson drawn (28:83).
 * Everything else — the town, the dwelling, the procession, times of day,
 * where people stand and every visual effect — is artistic reconstruction.
 */

const E = LOCATIONS.estate;
const GATE = LOCATIONS.estateGate;
/** The storeroom used for the interior shot (the middle one). */
const STORE_X = ESTATE.x + PLAN.storeX0 + 2.5 * PLAN.storeW;
const HALL: ShotPoint = [E.x + PLAN.hall.lx, { ground: 6 }, E.z];
/** Seconds into "the swallowing" chapter at which the sequence starts. */
export const DESTRUCTION_START = 7;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-wealth',
    duration: 58,
    initial: { timeOfDay: 'morning', settlement: 'intact', townspeople: 'daily', procession: 'hidden', perspectives: false },
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [[-420, { ground: 95 }, 170], [-160, { ground: 62 }, 90], [20, { ground: 46 }, 64]],
        targets: [[60, { ground: 6 }, 0], [100, { ground: 5 }, 0], HALL],
        fov: 48,
      },
      {
        kind: 'path',
        duration: 17,
        points: [[70, { ground: 26 }, -66], [110, { ground: 19 }, -54], [STORE_X - 4, { ground: 11 }, -12]],
        targets: [[E.x, { ground: 3 }, -8], [E.x + 12, { ground: 1.5 }, -26], [STORE_X, { ground: 1.5 }, -30]],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 25,
        points: [[STORE_X, { ground: 1.75 }, -16.5], [STORE_X, { ground: 1.75 }, -22], [STORE_X + 0.4, { ground: 1.7 }, -26.5]],
        targets: [[STORE_X, { ground: 1.2 }, -30], [STORE_X, { ground: 0.9 }, -33], [STORE_X - 1.5, { ground: 0.9 }, -34]],
        ease: 'inOut',
        fov: 58,
      },
    ],
    events: [
      { at: 20, type: 'keyVerse', ref: '28:76' },
      { at: 37, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 25, 39],
    refs: ['28:76', '29:39', '40:23-24'],
    exploreSpawn: { x: STORE_X, z: -19, yawDeg: 0 },
  },
  {
    id: 'the-advice',
    duration: 62,
    initial: { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'advisers', procession: 'hidden', perspectives: false },
    shots: [
      { kind: 'static', duration: 15, position: [47, { ground: 4.2 }, 15], target: [GATE.x - 6, { ground: 2.6 }, GATE.z - 1], fov: 44 },
      { kind: 'orbit', duration: 21, center: [GATE.x - 10, { ground: 2 }, GATE.z], radius: 25, height: 10, fromDeg: 205, toDeg: 145, fov: 48 },
      {
        kind: 'path',
        duration: 12,
        points: [[70, { ground: 24 }, 34], [150, { ground: 74 }, 120]],
        targets: [HALL, [300, 40, -260]],
        fov: 46,
      },
      { kind: 'static', duration: 16, position: [LOCATIONS.overlook.x + 18, { ground: 9 }, LOCATIONS.overlook.z + 4], target: [LOCATIONS.hill.x, { ground: 2 }, LOCATIONS.hill.z], fov: 40 },
    ],
    events: [
      { at: 6, type: 'keyVerse', ref: '28:77' },
      { at: 26, type: 'keyVerse', ref: null },
      { at: 33, type: 'keyVerse', ref: '28:78' },
      { at: 55, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 26, 38, 50],
    refs: ['28:76-78'],
    exploreSpawn: { x: 50, z: 7, yawDeg: -95 },
  },
  {
    id: 'the-display',
    duration: 60,
    initial: { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'lining', procession: 'gate', perspectives: false },
    shots: [
      { kind: 'static', duration: 14, position: [55, { ground: 2.4 }, 10], target: [GATE.x + 2, { ground: 3.5 }, GATE.z], fov: 50 },
      { kind: 'follow', duration: 24, subject: 'procession', offset: [-15, 6, 11], lookOffset: [2, -1.2, -1], fov: 50 },
      { kind: 'static', duration: 24, position: [28, { ground: 23 }, 44], target: [34, { ground: 1 }, 0], fov: 46 },
    ],
    events: [
      { at: 1, type: 'audio', cue: 'gate' },
      { at: 17, type: 'keyVerse', ref: '28:79' },
      { at: 40, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 27, 41],
    refs: ['28:79'],
    exploreSpawn: { x: 34, z: 7, yawDeg: -80 },
  },
  {
    id: 'two-views',
    duration: 62,
    initial: { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'lining', procession: 'square', perspectives: true },
    shots: [
      { kind: 'static', duration: 17, position: [-2.2, { ground: 3.6 }, 33], target: [7, { ground: 1.1 }, 12], fov: 50 },
      { kind: 'static', duration: 19, position: [3.4, { ground: 4.2 }, -34], target: [3, { ground: 0.9 }, -8], fov: 50 },
      { kind: 'orbit', duration: 28, center: [0, { ground: 0 }, 0], radius: 56, height: 34, fromDeg: 250, toDeg: 320, fov: 46 },
    ],
    events: [
      { at: 4, type: 'keyVerse', ref: '28:79' },
      { at: 17, type: 'keyVerse', ref: null },
      { at: 20, type: 'keyVerse', ref: '28:80' },
      { at: 41, type: 'keyVerse', ref: null },
      { at: 34, type: 'timeOfDay', name: 'golden', seconds: 26 },
    ],
    narrationTimes: [1.5, 17, 31, 44],
    refs: ['28:79-80'],
    exploreSpawn: { x: -4, z: -20, yawDeg: 175 },
  },
  {
    id: 'the-swallowing',
    duration: 68,
    initial: { timeOfDay: 'golden', settlement: 'intact', townspeople: 'hidden', procession: 'hidden', perspectives: false },
    shots: [
      { kind: 'static', duration: 12, position: [36, { ground: 40 }, -112], target: [E.x, { ground: 3 }, E.z], fov: 42 },
      { kind: 'static', duration: 14, position: [44, { ground: 12 }, 52], target: [E.x - 6, { ground: 3 }, E.z], fov: 50 },
      {
        kind: 'path',
        duration: 20,
        points: [[40, { ground: 20 }, 56], [8, { ground: 46 }, 92]],
        targets: [[E.x, { ground: 2 }, E.z], [E.x, { ground: 0 }, E.z]],
        ease: 'inOut',
        fov: 48,
      },
      { kind: 'static', duration: 24, position: [-40, { ground: 72 }, 150], target: [E.x, { ground: -2 }, E.z], fov: 42 },
    ],
    events: [
      { at: DESTRUCTION_START, type: 'destroy', duration: DESTRUCTION_SECONDS },
      { at: DESTRUCTION_START, type: 'audio', cue: 'rumble' },
      { at: DESTRUCTION_START + 2, type: 'timeOfDay', name: 'gloom', seconds: 12 },
      { at: 9, type: 'keyVerse', ref: '28:81' },
      { at: 19, type: 'keyVerse', ref: null },
      { at: 52, type: 'keyVerse', ref: '29:40' },
      { at: 65, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 9, 20, 36, 52],
    refs: ['28:81', '29:40'],
    exploreSpawn: { x: 50, z: 9, yawDeg: -95 },
  },
  {
    id: 'the-aftermath',
    duration: 66,
    initial: { timeOfDay: 'aftermath', settlement: 'aftermath', townspeople: 'rim', procession: 'hidden', perspectives: false },
    shots: [
      {
        kind: 'path',
        duration: 15,
        points: [[18, { ground: 1.75 }, 0.5], [34, { ground: 1.75 }, 0], [48, { ground: 1.9 }, 0]],
        targets: [[60, { ground: 1.2 }, 0], [80, { ground: 0.5 }, 0], [100, { ground: 0 }, 0]],
        ease: 'linear',
        fov: 56,
      },
      { kind: 'static', duration: 16, position: [55, { ground: 3.6 }, 8], target: [E.x, { ground: 1 }, E.z - 2], fov: 50 },
      { kind: 'orbit', duration: 22, center: [E.x, { ground: 0 }, E.z], radius: 82, height: 46, fromDeg: 205, toDeg: 130, fov: 46 },
      { kind: 'static', duration: 15, position: [LOCATIONS.overlook.x, { ground: 7 }, LOCATIONS.overlook.z], target: [95, { ground: 0 }, 0], fov: 38 },
    ],
    events: [
      { at: 7, type: 'keyVerse', ref: '28:82' },
      { at: 31, type: 'keyVerse', ref: null },
      { at: 36, type: 'keyVerse', ref: '28:83' },
      { at: 58, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 26, 38, 52],
    refs: ['28:82-83', '29:39-40', '28:76-77'],
    exploreSpawn: { x: 56, z: 8, yawDeg: -95 },
  },
];

/** Index of the swallowing chapter (for "Watch the swallowing again"). */
export const DESTRUCTION_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-swallowing');

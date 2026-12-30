import type { ChapterDefinition, ShotPoint } from '../core/types';
import { DESTRUCTION_SECONDS } from '../world/destruction';
import { LOCATIONS } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Staging anchored in the Quran: the messengers come to Abraham, then to Lot
 * (11:69–77, 15:51–62, 29:31–33, 51:24–34); the townspeople come to Lot's door
 * (11:78, 15:67); their eyes are blinded (54:37); the departure is "in a part
 * of the night" (11:81, 15:65) and the rescue "in the last watch of the night"
 * (54:34); the Cry overtakes them at sunrise (15:73); the township is
 * overturned and stones of baked clay are rained upon it (11:82, 15:74).
 * Everything else — places, timings within a scene, the light that represents
 * the messengers, the silhouettes, the effects — is artistic reconstruction.
 */

const HOUSE = LOCATIONS.lotsHouse;
const DOOR = LOCATIONS.lotsDoor;
const TOWN: ShotPoint = [0, 8, 0];
/** Seconds into "the destruction" chapter at which the sequence starts. */
export const DESTRUCTION_START = 5;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'entering',
    duration: 50,
    initial: { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'daily', household: 'hidden', wife: 'hidden', messengers: 'hidden' },
    shots: [
      {
        kind: 'path',
        duration: 14,
        points: [[-450, { ground: 30 }, 92], [-335, { ground: 13 }, 40], [-262, { ground: 6.5 }, 15]],
        targets: [[0, 12, 0], [-90, 9, 2], [-186, 5, 2]],
        fov: 48,
      },
      {
        kind: 'path',
        duration: 9,
        points: [[-256, { ground: 2 }, -62], [-250, { ground: 2.3 }, -36]],
        targets: [[-232, { ground: 1.2 }, -44], [-205, { ground: 3.5 }, -20]],
        ease: 'linear',
        fov: 46,
      },
      {
        kind: 'path',
        duration: 12,
        points: [[-216, { ground: 2.5 }, 4], [-188, { ground: 2.5 }, 2.4], [-168, { ground: 2.5 }, 6], [-151, { ground: 2.5 }, 9.4], [-128, { ground: 2.6 }, 1.6]],
        targets: 'ahead',
        ease: 'linear',
        fov: 58,
      },
      {
        kind: 'path',
        duration: 17,
        points: [[-29, { ground: 3.6 }, 2], [-11, { ground: 2.8 }, -8.5], [7, { ground: 3 }, -9.5]],
        targets: [[-6, { ground: 1.4 }, 7], [3, { ground: 1.3 }, 8], [13, { ground: 1.5 }, 7]],
        fov: 52,
      },
    ],
    events: [
      { at: 22, type: 'keyVerse', ref: '21:74' },
      { at: 36, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 37],
    refs: ['21:74-75', '26:160-162', '7:80'],
    exploreSpawn: { x: -216, z: 3, yawDeg: -90 },
  },
  {
    id: 'the-message',
    duration: 56,
    initial: { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'assembly', household: 'hidden', wife: 'hidden', messengers: 'hidden' },
    shots: [
      { kind: 'orbit', duration: 18, center: [0, { ground: 1.5 }, 0], radius: 33, height: 11, fromDeg: 236, toDeg: 290, fov: 48 },
      {
        kind: 'path',
        duration: 16,
        points: [[-19.5, { ground: 3.2 }, 9], [-9, { ground: 3.2 }, 14.5]],
        targets: [[0, { ground: 1.6 }, 0], [2, { ground: 1.6 }, -2]],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 24,
        points: [[17, { ground: 6 }, 13], [33, { ground: 17 }, 38], [56, { ground: 36 }, 82]],
        targets: [[0, { ground: 1.5 }, 0], [0, { ground: 1.5 }, 0], [-6, { ground: 2 }, -6]],
        fov: 48,
      },
    ],
    events: [
      { at: 10, type: 'keyVerse', ref: '26:163-164' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 35, type: 'keyVerse', ref: '7:82' },
      { at: 49, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 23, 34, 45],
    refs: ['26:160-169', '7:80-82', '27:54-56', '29:28-30'],
    exploreSpawn: { x: -15, z: 13, yawDeg: -49 },
  },
  {
    id: 'the-messengers',
    duration: 50,
    initial: { timeOfDay: 'golden', settlement: 'intact', townspeople: 'daily', household: 'hidden', wife: 'hidden', messengers: 'hidden' },
    shots: [
      { kind: 'static', duration: 12, position: [400, { ground: 42 }, -120], target: [LOCATIONS.pass.x, 70, LOCATIONS.pass.z], fov: 42 },
      { kind: 'follow', duration: 40, subject: 'messengers', offset: [20, 5.5, -15], lookOffset: [-30, -4.5, 23], fov: 50 },
    ],
    events: [
      { at: 5, type: 'messengers', state: 'approaching' },
      { at: 13, type: 'keyVerse', ref: '11:70' },
      { at: 25, type: 'keyVerse', ref: '11:76' },
      { at: 22, type: 'timeOfDay', name: 'dusk', seconds: 24 },
      { at: 40, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 37],
    refs: ['11:69-76', '15:51-60', '29:31-32', '51:24-34'],
    exploreSpawn: { x: 330, z: -68, yawDeg: -48 },
  },
  {
    id: 'lots-concern',
    duration: 46,
    initial: { timeOfDay: 'dusk', settlement: 'intact', townspeople: 'daily', household: 'hidden', wife: 'hidden', messengers: 'atHouse' },
    shots: [
      {
        kind: 'path',
        duration: 20,
        points: [[106, { ground: 3.6 }, 0.5], [122, { ground: 3.2 }, 2.6], [138, { ground: 3.4 }, 3.5]],
        targets: [[150, { ground: 3 }, 9], [152, { ground: 2.6 }, 14], [152, { ground: 2.6 }, 16]],
        fov: 50,
      },
      { kind: 'orbit', duration: 28, center: [HOUSE.x, { ground: 1.5 }, HOUSE.z], radius: 23, height: 11.5, fromDeg: 122, toDeg: 66, fov: 48 },
    ],
    events: [
      { at: 3, type: 'audio', cue: 'door' },
      { at: 7, type: 'keyVerse', ref: '11:77' },
      { at: 21, type: 'keyVerse', ref: null },
      { at: 25, type: 'keyVerse', ref: '29:33' },
      { at: 40, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 25, 35],
    refs: ['11:77', '15:61-64', '29:33'],
    exploreSpawn: { x: 141, z: 2, yawDeg: -141 },
  },
  {
    id: 'townspeople-approach',
    duration: 56,
    initial: { timeOfDay: 'dusk', settlement: 'intact', townspeople: 'approach', household: 'hidden', wife: 'hidden', messengers: 'atHouse' },
    shots: [
      {
        kind: 'path',
        duration: 14,
        points: [[123, { ground: 7.5 }, -7], [118, { ground: 6 }, -5.5]],
        targets: [[60, { ground: 2 }, -6], [70, { ground: 1.5 }, -5]],
        fov: 46,
      },
      {
        kind: 'path',
        duration: 16,
        points: [[58, { ground: 24 }, -56], [96, { ground: 19 }, -46]],
        targets: [[98, { ground: 2 }, 0], [138, { ground: 2 }, 6]],
        fov: 46,
      },
      { kind: 'static', duration: 28, position: [112, { ground: 21 }, -36], target: [DOOR.x - 3, { ground: 2 }, DOOR.z - 6], fov: 38 },
    ],
    events: [
      { at: 1, type: 'timeOfDay', name: 'night', seconds: 16 },
      { at: 13, type: 'keyVerse', ref: '15:67-69' },
      { at: 28, type: 'townspeople', formation: 'atDoor' },
      { at: 30, type: 'keyVerse', ref: null },
      { at: 35, type: 'keyVerse', ref: '11:80' },
      { at: 50, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 36, 46],
    refs: ['11:78-80', '15:67-72'],
    exploreSpawn: { x: 141, z: 2, yawDeg: -141 },
  },
  {
    id: 'instruction',
    duration: 50,
    initial: { timeOfDay: 'night', settlement: 'intact', townspeople: 'atDoor', household: 'hidden', wife: 'hidden', messengers: 'atHouse' },
    shots: [
      { kind: 'static', duration: 14, position: [118, { ground: 20 }, -34], target: [DOOR.x - 2, { ground: 2 }, DOOR.z - 4], fov: 38 },
      {
        kind: 'path',
        duration: 38,
        points: [[DOOR.x - 14, { ground: 27 }, -30], [DOOR.x - 5, { ground: 9 }, -6]],
        targets: [[DOOR.x, { ground: 2 }, DOOR.z], [DOOR.x, { ground: 2.2 }, DOOR.z + 3]],
        fov: 46,
      },
    ],
    events: [
      { at: 5, type: 'messengers', state: 'reveal' },
      { at: 5, type: 'audio', cue: 'reveal' },
      { at: 9, type: 'keyVerse', ref: '54:37' },
      { at: 11, type: 'townspeople', formation: 'scatter' },
      { at: 21, type: 'keyVerse', ref: '11:81' },
      { at: 45, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 21, 32, 41],
    refs: ['11:81', '15:63-66', '29:33-34', '54:37'],
    exploreSpawn: { x: 141, z: 2, yawDeg: -141 },
  },
  {
    id: 'the-departure',
    duration: 58,
    initial: { timeOfDay: 'night', settlement: 'intact', townspeople: 'hidden', household: 'hidden', wife: 'hidden', messengers: 'hidden' },
    shots: [
      {
        kind: 'path',
        duration: 14,
        points: [[139, { ground: 4.6 }, 0.5], [142, { ground: 3.2 }, 2]],
        targets: [[DOOR.x, { ground: 1.6 }, DOOR.z], [DOOR.x + 3, { ground: 1.3 }, DOOR.z - 4]],
        fov: 48,
      },
      { kind: 'follow', duration: 16, subject: 'household', offset: [-9.5, 3.2, 6.5], lookOffset: [8, 0.8, -5.5], fov: 50 },
      // Out of the east gate, seen from before it: beside them there is no way through for the camera.
      { kind: 'static', duration: 12, position: [220, { ground: 3.4 }, 8], target: [198, { ground: 1.2 }, 4], fov: 50 },
      { kind: 'follow', duration: 18, subject: 'household', offset: [-9.5, 3.2, 6.5], lookOffset: [8, 0.8, -5.5], fov: 50 },
    ],
    events: [
      { at: 2, type: 'household', formation: 'departing' },
      { at: 2, type: 'wife', state: 'stayed' },
      { at: 10, type: 'keyVerse', ref: '15:65' },
      { at: 25, type: 'keyVerse', ref: null },
      { at: 28, type: 'keyVerse', ref: '7:83' },
      { at: 32, type: 'timeOfDay', name: 'predawn', seconds: 22 },
      { at: 44, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 36, 47],
    refs: ['11:81', '15:65-66', '54:34-35', '7:83', '51:35-36'],
    exploreSpawn: { x: 236, z: -2, yawDeg: -60 },
  },
  {
    id: 'the-destruction',
    duration: 72,
    initial: { timeOfDay: 'predawn', settlement: 'intact', townspeople: 'hidden', household: 'beyond', wife: 'hidden', messengers: 'hidden' },
    shots: [
      { kind: 'static', duration: 7, position: [LOCATIONS.overlook.x, { ground: 7 }, LOCATIONS.overlook.z], target: TOWN, fov: 28 },
      {
        // The Cry, and the land breaking around the township.
        kind: 'path',
        duration: 9.5,
        points: [[-318, { ground: 24 }, 150], [-300, { ground: 21 }, 168]],
        targets: [[-60, 14, 40], [-50, 30, 30]],
        ease: 'linear',
        fov: 50,
      },
      {
        // Close under the south side as it is raised.
        kind: 'path',
        duration: 7.5,
        points: [[92, { ground: 7 }, 262], [70, { ground: 6 }, 282]],
        targets: [[10, 34, 40], [0, 128, 20]],
        ease: 'linear',
        fov: 62,
      },
      {
        // It is turned over: its highest part comes down toward its lowest.
        kind: 'path',
        duration: 9.5,
        points: [[176, { ground: 58 }, 366], [104, { ground: 50 }, 398]],
        targets: [[-8, 162, 0], [-2, 158, 0]],
        ease: 'linear',
        fov: 60,
      },
      {
        // From the edge of the pit, under the township as it hangs and is let go.
        kind: 'path',
        duration: 4,
        points: [[64, { ground: 9 }, 226], [48, { ground: 9 }, 234]],
        targets: [[-6, 132, 24], [-5, 124, 20]],
        ease: 'linear',
        fov: 66,
      },
      {
        // Cast down. The camera stands still, so that its weight can be seen.
        kind: 'path',
        duration: 10.5,
        points: [[-116, { ground: 13 }, 326], [-120, { ground: 14 }, 332]],
        targets: [[-14, 104, 0], [-14, 72, 0], [-14, 56, 0]],
        ease: 'linear',
        fov: 64,
      },
      {
        kind: 'path',
        duration: 26,
        points: [[330, { ground: 104 }, 372], [392, { ground: 140 }, 446]],
        targets: [[0, 14, 0], [0, 14, 0]],
        fov: 42,
      },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'sunrise', seconds: 7 },
      { at: DESTRUCTION_START, type: 'destroy', duration: DESTRUCTION_SECONDS },
      { at: DESTRUCTION_START + 1, type: 'timeOfDay', name: 'wrath', seconds: 6 },
      { at: 9, type: 'keyVerse', ref: '15:73' },
      { at: 17, type: 'keyVerse', ref: '11:82' },
      { at: 26, type: 'keyVerse', ref: null },
      { at: 48, type: 'keyVerse', ref: '15:74' },
      { at: 58, type: 'keyVerse', ref: null },
      { at: DESTRUCTION_START + DESTRUCTION_SECONDS + 1, type: 'timeOfDay', name: 'aftermath', seconds: 11 },
    ],
    narrationTimes: [1.5, 11, 18, 29, 48, 61],
    refs: ['11:81-83', '15:73-74', '29:34', '51:32-34', '54:34', '54:38'],
    exploreSpawn: { x: LOCATIONS.overlook.x, z: LOCATIONS.overlook.z, yawDeg: 136 },
  },
  {
    id: 'the-aftermath',
    duration: 50,
    initial: { timeOfDay: 'aftermath', settlement: 'aftermath', townspeople: 'hidden', household: 'hidden', wife: 'hidden', messengers: 'hidden' },
    shots: [
      {
        kind: 'path',
        duration: 26,
        points: [[-236, { ground: 9 }, 104], [-92, { ground: 7 }, 46], [44, { ground: 8 }, -10]],
        targets: [[-40, { ground: 2 }, 10], [50, { ground: 2 }, -4], [170, { ground: 2 }, 0]],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 26,
        points: [[196, { ground: 17 }, -70], [390, { ground: 54 }, -236]],
        targets: [[40, { ground: 2 }, 0], [0, { ground: 4 }, 0]],
        fov: 46,
      },
    ],
    events: [
      { at: 8, type: 'keyVerse', ref: '29:35' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 26, type: 'keyVerse', ref: '15:75-76' },
      { at: 43, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 36],
    refs: ['15:75-77', '29:35', '51:37', '37:133-138', '11:83'],
    exploreSpawn: { x: 36, z: 44, yawDeg: -30 },
  },
  {
    id: 'review',
    duration: 52,
    initial: { timeOfDay: 'aftermath', settlement: 'aftermath', townspeople: 'hidden', household: 'hidden', wife: 'hidden', messengers: 'hidden' },
    shots: [{ kind: 'orbit', duration: 54, center: [0, { ground: 0 }, 0], radius: 285, height: 92, fromDeg: 300, toDeg: 205, fov: 45 }],
    events: [
      { at: 9, type: 'keyVerse', ref: '26:174-175' },
      { at: 23, type: 'keyVerse', ref: null },
      { at: 27, type: 'keyVerse', ref: '51:37' },
      { at: 45, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 36],
    refs: ['26:170-175', '21:74-75', '66:10', '51:35-37', '54:33-39'],
    exploreSpawn: { x: LOCATIONS.overlook.x, z: LOCATIONS.overlook.z, yawDeg: 136 },
  },
];

/** Index of the destruction chapter (for "Watch the destruction"). */
export const DESTRUCTION_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-destruction');

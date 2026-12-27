import type { ChapterDefinition, ShotPoint } from '../core/types';
import { HALL, LOCATIONS, PLAZA } from '../world/layout';
import { ARRIVE_WALL, STORM } from '../world/storm';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Anchored in the Quran: ʿĀd's arrogance and their words "Who is mightier
 * than us in power?" (41:15); the warning "among the wind-curved sandhills"
 * and their reply (46:21–23); the cloud they took for rain (46:24); the
 * raging wind (41:16, 69:6) for seven nights and eight days (69:7); their
 * dwellings alone remaining in the morning (46:25). Everything else — the
 * settlement, the timing within each scene, the people, the storm's
 * appearance and the damage — is artistic reconstruction.
 *
 * The storm runs on its own clock (see world/storm.ts). Chapters 3–6 each
 * start at a fixed storm time, so any chapter can be replayed or skipped to.
 */

const HALL_C: ShotPoint = [HALL.x, { ground: 7 }, HALL.z];

/** Storm-clock time at which "the wind" chapter starts (a little before the leading edge reaches the walls). */
export const WIND_CHAPTER_STORM_T = Math.round(ARRIVE_WALL - 4);
/** Storm-clock time at which "seven nights and eight days" starts. */
export const NIGHTS_CHAPTER_STORM_T = WIND_CHAPTER_STORM_T + 56;
/** Storm-clock time at which the aftermath chapter starts (dust still settling). */
export const AFTERMATH_STORM_T = STORM.abateEnd + 4;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-settlement',
    duration: 56,
    initial: { timeOfDay: 'afternoon', storm: 'calm', stormPlaying: false, townspeople: 'daily', herd: true },
    shots: [
      {
        kind: 'path',
        duration: 20,
        points: [[-940, { ground: 95 }, 280], [-580, { ground: 62 }, 130], [-330, { ground: 28 }, 26]],
        targets: [[0, 34, -30], [0, 22, 0], [-150, 12, 0]],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 16,
        points: [[-252, { ground: 3.2 }, 0.5], [-180, { ground: 3.2 }, 1.5], [-110, { ground: 3.2 }, -0.5], [-48, { ground: 3.4 }, 0]],
        targets: 'ahead',
        ease: 'linear',
        fov: 60,
      },
      { kind: 'orbit', duration: 16, center: HALL_C, radius: 60, height: 16, fromDeg: 238, toDeg: 304, fov: 52 },
      {
        kind: 'path',
        duration: 12,
        points: [[150, { ground: 70 }, 170], [330, { ground: 150 }, 380]],
        targets: [[0, 12, 0], [-20, 10, -120]],
        fov: 52,
      },
    ],
    events: [
      { at: 26, type: 'keyVerse', ref: '41:15' },
      { at: 39, type: 'keyVerse', ref: null },
      { at: 42, type: 'keyVerse', ref: '26:128-129' },
      { at: 54, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 26, 40],
    refs: ['41:15', '46:21', '26:128-134', '7:69'],
    exploreSpawn: { x: -262, z: 0, yawDeg: -90 },
  },
  {
    id: 'the-warning',
    duration: 54,
    initial: { timeOfDay: 'afternoon', storm: 'calm', stormPlaying: false, townspeople: 'assembly', herd: true },
    shots: [
      { kind: 'orbit', duration: 20, center: [PLAZA.x, { ground: 2 }, PLAZA.z], radius: 66, height: 36, fromDeg: 252, toDeg: 300, fov: 50 },
      { kind: 'static', duration: 16, position: [-650, { ground: 12 }, 196], target: [0, 18, 0], fov: 38 },
      {
        kind: 'path',
        duration: 20,
        points: [[-60, { ground: 32 }, -150], [-20, { ground: 64 }, -330]],
        targets: [[40, 70, -760], [40, 80, -760]],
        fov: 46,
      },
    ],
    events: [
      { at: 2, type: 'timeOfDay', name: 'golden', seconds: 50 },
      { at: 6, type: 'keyVerse', ref: '46:21' },
      { at: 19, type: 'keyVerse', ref: null },
      { at: 22, type: 'keyVerse', ref: '46:22' },
      { at: 34, type: 'keyVerse', ref: null },
      { at: 38, type: 'keyVerse', ref: '26:136-138' },
      { at: 51, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 10, 19, 28, 37, 46],
    refs: ['46:21-23', '11:50-57', '26:123-138', '7:65-71'],
    exploreSpawn: { x: PLAZA.x, z: PLAZA.z + 22, yawDeg: 0 },
  },
  {
    id: 'the-sky-darkens',
    duration: 52,
    initial: { timeOfDay: 'golden', storm: 0, stormPlaying: true, townspeople: 'daily', herd: true },
    shots: [
      { kind: 'static', duration: 12, position: [-118, { ground: 4.5 }, 0.5], target: [-700, 70, 70], fov: 50 },
      { kind: 'static', duration: 14, position: [-252, { ground: 20 }, -28], target: [-1250, 170, 340], fov: 52 },
      { kind: 'static', duration: 14, position: [430, { ground: 95 }, -270], target: [-320, 130, 130], fov: 54 },
      { kind: 'static', duration: 14, position: [-92, { ground: 2.3 }, 3], target: [-320, 9, 34], fov: 58 },
    ],
    events: [
      { at: 7, type: 'townspeople', formation: 'watching' },
      { at: 12, type: 'keyVerse', ref: '46:24' },
      { at: 30, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 22, 34],
    refs: ['46:24'],
    exploreSpawn: { x: -150, z: 2, yawDeg: 74 },
  },
  {
    id: 'the-wind',
    duration: 58,
    initial: { timeOfDay: 'golden', storm: WIND_CHAPTER_STORM_T, stormPlaying: true, townspeople: 'watching', herd: true },
    shots: [
      { kind: 'static', duration: 10, position: [-84, { ground: 2.3 }, 3], target: [-320, 10, 34], fov: 60 },
      { kind: 'orbit', duration: 16, center: [HALL.x, { ground: 8 }, HALL.z], radius: 40, height: 6, fromDeg: 278, toDeg: 322, fov: 58 },
      { kind: 'static', duration: 14, position: [64, { ground: 3 }, 328], target: [170, 8, 440], fov: 55 },
      {
        kind: 'path',
        duration: 20,
        points: [[-60, { ground: 12 }, 70], [-20, { ground: 40 }, 112]],
        targets: [[40, 10, -20], [60, 10, -60]],
        fov: 56,
      },
    ],
    events: [
      { at: 10, type: 'keyVerse', ref: '41:16' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 25, type: 'keyVerse', ref: '69:6' },
      { at: 34, type: 'keyVerse', ref: null },
      { at: 38, type: 'keyVerse', ref: '51:41-42' },
      { at: 52, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 26, 40],
    refs: ['41:16', '69:6', '46:24-25', '51:41-42'],
    exploreSpawn: { x: -84, z: 3, yawDeg: 74 },
  },
  {
    id: 'seven-nights',
    duration: 78,
    initial: { timeOfDay: 'golden', storm: NIGHTS_CHAPTER_STORM_T, stormPlaying: true, townspeople: 'hidden', herd: false },
    shots: [
      { kind: 'static', duration: 18, position: [260, { ground: 120 }, 260], target: [0, 12, 0], fov: 50 },
      { kind: 'orbit', duration: 20, center: [HALL.x, { ground: 6 }, HALL.z], radius: 52, height: 14, fromDeg: 200, toDeg: 250, fov: 52 },
      { kind: 'static', duration: 18, position: [-122, { ground: 2.2 }, 96], target: [-40, 3, 92], fov: 58 },
      {
        kind: 'path',
        duration: 24,
        points: [[40, { ground: 20 }, 300], [140, { ground: 30 }, 380]],
        targets: [[170, 4, 460], [220, 4, 520]],
        fov: 52,
      },
    ],
    events: [
      { at: 6, type: 'keyVerse', ref: '69:7' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 30, type: 'keyVerse', ref: '54:19-20' },
      { at: 46, type: 'keyVerse', ref: null },
      { at: 62, type: 'timeOfDay', name: 'aftermath', seconds: 14 },
    ],
    narrationTimes: [1.5, 14, 28, 44, 60],
    refs: ['69:7', '54:18-21', '41:16'],
    exploreSpawn: { x: -122, z: 96, yawDeg: -90 },
  },
  {
    id: 'the-aftermath',
    duration: 60,
    initial: { timeOfDay: 'aftermath', storm: AFTERMATH_STORM_T, stormPlaying: true, townspeople: 'hidden', herd: false },
    shots: [
      {
        kind: 'path',
        duration: 20,
        points: [[-230, { ground: 2.4 }, 1], [-150, { ground: 2.4 }, 0], [-62, { ground: 2.6 }, -1]],
        targets: 'ahead',
        ease: 'linear',
        fov: 60,
      },
      { kind: 'orbit', duration: 16, center: [HALL.x, { ground: 3 }, HALL.z], radius: 34, height: 8, fromDeg: 250, toDeg: 300, fov: 54 },
      { kind: 'static', duration: 12, position: [96, { ground: 4 }, 356], target: [180, 1, 452], fov: 50 },
      {
        kind: 'path',
        duration: 14,
        points: [[-120, { ground: 40 }, 160], [-420, { ground: 160 }, 420]],
        targets: [[0, 5, 0], [0, 5, 0]],
        fov: 50,
      },
    ],
    events: [
      { at: 4, type: 'keyVerse', ref: '46:25' },
      { at: 20, type: 'keyVerse', ref: null },
      { at: 24, type: 'keyVerse', ref: '69:7' },
      { at: 36, type: 'keyVerse', ref: null },
      { at: 40, type: 'keyVerse', ref: '69:8' },
      { at: 54, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 26, 38, 49],
    refs: ['46:25', '69:7-8', '11:58', '7:72', '29:38'],
    exploreSpawn: { x: -150, z: 1, yawDeg: -90 },
  },
  {
    id: 'reflection',
    duration: 56,
    initial: { timeOfDay: 'aftermath', storm: 'done', stormPlaying: false, townspeople: 'hidden', herd: false },
    shots: [{ kind: 'orbit', duration: 58, center: [0, { ground: 0 }, 0], radius: 430, height: 170, fromDeg: 300, toDeg: 212, fov: 46 }],
    events: [
      { at: 4, type: 'keyVerse', ref: '41:15' },
      { at: 16, type: 'keyVerse', ref: null },
      { at: 20, type: 'keyVerse', ref: '46:26' },
      { at: 32, type: 'keyVerse', ref: null },
      { at: 36, type: 'keyVerse', ref: '26:139-140' },
      { at: 50, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 36, 46],
    refs: ['41:15-16', '46:26', '26:139-140', '54:21'],
    exploreSpawn: { x: LOCATIONS.westGate.x - 30, z: 0, yawDeg: -90 },
  },
];

/** Index of the chapter in which the wind arrives (for "Watch the storm"). */
export const WIND_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-wind');
/** Index of the chapter in which the sky darkens (the storm's beginning). */
export const SKY_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-sky-darkens');

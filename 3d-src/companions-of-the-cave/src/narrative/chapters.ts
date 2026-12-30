import type { ChapterDefinition, WorldSnapshot } from '../core/types';
import { STAY_DAYS, daysAt } from '../world/time';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Structure (following Al-Kahf 18:9–26):
 *  1. The young men and their faith (18:9, 18:13–15)
 *  2. Their retreat to the cave (18:10, 18:16)
 *  3. Their sleep and God's protection (18:11, 18:17–18)
 *  4. The passage of time (18:11–12, 18:19, 18:25) — an artistic visualisation
 *  5. The awakening and the discovery that a long time had passed (18:19–20)
 *  6. Made known; their number and the duration (18:21–26)
 *
 * The Quran gives no place, names, date, time of day or season; all staging is
 * artistic reconstruction. Days are counted from the night they entered (0).
 */

const base: WorldSnapshot = { days: 0, companions: 'hidden', companionsU: 0, dog: 'threshold', sleepers: 'asleep', crowd: 'hidden', compare: false, outline: false };

/** The morning of waking: dawn after three hundred and nine years. */
export const WAKING_DAYS = daysAt(309, 4.6);
/** Index of the time-lapse chapter. */
export const TIME_CHAPTER = 3;

/** Inside the chamber, at a respectful distance from the sleepers. */
const CHAMBER_CAM: [number, number, number] = [1.8, 141.8, 12.8];
const SLEEPERS_AT: [number, number, number] = [8.2, 140.9, 17.6];

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'faith',
    duration: 62,
    initial: { ...base, days: -0.62, companions: 'group', companionsU: 0.012, dog: 'walking', sleepers: 'hidden', crowd: 'city' },
    shots: [
      { kind: 'path', duration: 18, points: [[520, 230, -1650], [400, 170, -1450], [300, 120, -1250]], targets: [[70, 30, -1080], [60, 40, -950], [40, 70, -700]], fov: 50 },
      { kind: 'orbit', duration: 18, center: [70, { ground: 6 }, -1080], radius: 160, height: 62, fromDeg: 300, toDeg: 245, fov: 48 },
      { kind: 'path', duration: 28, points: [[122, { ground: 14 }, -935], [96, { ground: 8 }, -895], [84, { ground: 5 }, -880]], targets: [[54, 21, -858], [52, 24, -850], [10, 150, -60]], fov: 50 },
    ],
    events: [
      { at: 4, type: 'keyVerse', ref: '18:9' },
      { at: 14, type: 'keyVerse', ref: null },
      { at: 22, type: 'keyVerse', ref: '18:13' },
      { at: 34, type: 'keyVerse', ref: '18:14' },
      { at: 48, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 37, 49],
    refs: ['18:9', '18:13-15'],
    exploreSpawn: { x: 60, z: -846, yawDeg: 175 },
  },
  {
    id: 'retreat',
    duration: 72,
    initial: { ...base, days: -0.27, companions: 'group', companionsU: 0.02, dog: 'walking', sleepers: 'hidden' },
    shots: [
      { kind: 'follow', duration: 18, subject: 'companions', offset: [-6, 3.2, -9], lookOffset: [0, 1.2, 8], fov: 50 },
      { kind: 'static', duration: 20, position: [-30, { ground: 6 }, -432], target: [36, 82, -372], fov: 45 },
      { kind: 'path', duration: 26, points: [[15, { ground: 2.6 }, -21], [11, { ground: 2.2 }, -15], [8, { ground: 2.0 }, -11]], targets: [[-5, 141.5, -24], [-1, 141.4, -10], [0.3, 141.5, 1.5]], fov: 55 },
      { kind: 'static', duration: 10, position: [4, { ground: 1.7 }, -9], target: [0, 141.4, 2], fov: 55 },
    ],
    events: [
      { at: 0, type: 'time', to: -0.115, seconds: 68, ease: 'linear' },
      { at: 0, type: 'companions', mode: 'group', u: 0.02, toU: 0.065, seconds: 18 },
      { at: 18, type: 'companions', mode: 'group', u: 0.47, toU: 0.51, seconds: 20 },
      // Until the last of them is in the dark of the cave.
      { at: 38, type: 'companions', mode: 'group', u: 0.918, toU: 1.007, seconds: 26 },
      { at: 64, type: 'dog', state: 'threshold' },
      { at: 64, type: 'companions', mode: 'hidden' },
      { at: 6, type: 'keyVerse', ref: '18:16' },
      { at: 20, type: 'keyVerse', ref: null },
      { at: 42, type: 'keyVerse', ref: '18:10' },
      { at: 60, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 27, 40, 55],
    refs: ['18:10', '18:16'],
    exploreSpawn: { x: -26, z: -262, yawDeg: 175 },
  },
  {
    id: 'sleep',
    duration: 88,
    initial: { ...base, days: 0.19 },
    shots: [
      { kind: 'static', duration: 12, position: [2, { ground: 1.7 }, -12], target: [0, 141.5, 3], fov: 55 },
      { kind: 'path', duration: 28, points: [[1.3, 141.6, 6.5], [1.1, 141.5, 5.6], [1.0, 141.4, 4.8]], targets: [[-0.6, 140.9, -0.4], [-0.7, 140.8, -0.5], [-0.6, 140.8, -0.6]], ease: 'linear', fov: 62 },
      { kind: 'path', duration: 24, points: [[1.4, 141.9, 12.2], CHAMBER_CAM, [2.2, 141.7, 13.8]], targets: [SLEEPERS_AT, SLEEPERS_AT, SLEEPERS_AT], ease: 'linear', fov: 48 },
      { kind: 'static', duration: 26, position: [-1.2, 141.4, 5.6], target: [0.9, 141.0, -0.5], fov: 62 },
    ],
    events: [
      { at: 2, type: 'time', to: 0.245, seconds: 30, ease: 'linear' },
      { at: 33, type: 'time', to: 0.3, seconds: 6, ease: 'inOut' },
      { at: 40, type: 'time', to: 0.7, seconds: 10, ease: 'inOut' },
      { at: 52, type: 'time', to: 0.815, seconds: 32, ease: 'linear' },
      { at: 1.5, type: 'keyVerse', ref: '18:11' },
      { at: 12, type: 'keyVerse', ref: null },
      { at: 15, type: 'keyVerse', ref: '18:17' },
      { at: 38, type: 'keyVerse', ref: null },
      { at: 43, type: 'keyVerse', ref: '18:18' },
      { at: 63, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 28, 42, 56, 70],
    refs: ['18:11', '18:17-18'],
    exploreSpawn: { x: 0.8, z: 3.4, yawDeg: 185, inside: true },
  },
  {
    id: 'time',
    duration: 94,
    initial: { ...base, days: 1.25, compare: true },
    shots: [
      { kind: 'path', duration: 46, points: [[-4, { ground: 2.4 }, -2], [-6, { ground: 4 }, -5], [-8, { ground: 6 }, -8]], targets: [[-40, 60, -700], [-20, 50, -850], [0, 40, -1000]], ease: 'linear', fov: 56 },
      { kind: 'path', duration: 50, points: [[-30, 190, -60], [-55, 225, -110], [-80, 260, -160]], targets: [[50, 40, -900], [55, 40, -950], [60, 40, -1000]], ease: 'linear', fov: 52 },
    ],
    events: [
      { at: 0, type: 'timeReadout', on: true },
      { at: 3, type: 'time', to: 4.25, seconds: 9, ease: 'linear' },
      { at: 13, type: 'time', to: 1.25 + 365.2422, seconds: 10, ease: 'in' },
      { at: 24, type: 'time', to: 300 * 365.2422, seconds: 50, ease: 'inOut' },
      { at: 76, type: 'time', to: STAY_DAYS, seconds: 12, ease: 'out' },
      { at: 28, type: 'keyVerse', ref: '18:12' },
      { at: 40, type: 'keyVerse', ref: null },
      { at: 77, type: 'keyVerse', ref: '18:25' },
      { at: 92, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 28, 42, 58, 74],
    refs: ['18:11-12', '18:19', '18:25-26'],
    exploreSpawn: { x: 2, z: -8, yawDeg: 0 },
  },
  {
    id: 'awakening',
    duration: 88,
    initial: { ...base, days: WAKING_DAYS },
    shots: [
      { kind: 'path', duration: 28, points: [[1.4, 141.9, 12.2], CHAMBER_CAM, [2.2, 141.7, 13.8]], targets: [SLEEPERS_AT, SLEEPERS_AT, SLEEPERS_AT], ease: 'linear', fov: 48 },
      { kind: 'path', duration: 12, points: [[0.4, 141.5, 7], [0.2, 141.5, 4.5]], targets: [[0, 140.5, -30], [0, 140.5, -30]], fov: 60 },
      { kind: 'follow', duration: 22, subject: 'messenger', offset: [7, 3, -9], lookOffset: [0, 0.2, 0], fov: 52 },
      { kind: 'static', duration: 28, position: [110, { ground: 9 }, -780], target: [40, 26, -920], fov: 48 },
    ],
    events: [
      { at: 0, type: 'time', to: WAKING_DAYS + 0.06, seconds: 60, ease: 'linear' },
      { at: 6, type: 'sleepers', state: 'waking' },
      { at: 6, type: 'audio', cue: 'rustle' },
      { at: 14, type: 'sleepers', state: 'awake' },
      { at: 40, type: 'companions', mode: 'messenger', u: 1, toU: 0.925, seconds: 22 },
      { at: 41, type: 'audio', cue: 'coin' },
      { at: 62, type: 'crowd', state: 'city' },
      { at: 62, type: 'companions', mode: 'messenger', u: 0.07, toU: 0.012, seconds: 24 },
      { at: 8, type: 'keyVerse', ref: '18:19' },
      { at: 40, type: 'keyVerse', ref: null },
      { at: 46, type: 'keyVerse', ref: '18:20' },
      { at: 60, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 28, 44, 62, 76],
    refs: ['18:19-20'],
    exploreSpawn: { x: 0.6, z: 6, yawDeg: 0, inside: true },
  },
  {
    id: 'made-known',
    duration: 112,
    initial: { ...base, days: WAKING_DAYS + 2 + 10.5 / 24, sleepers: 'awake', crowd: 'gathered' },
    shots: [
      { kind: 'path', duration: 26, points: [[60, 190, -160], [46, 176, -105], [34, 168, -62]], targets: [[0, 150, 2], [0, 152, 4], [0, 154, 6]], fov: 52 },
      { kind: 'orbit', duration: 26, center: [0, 152, 2], radius: 46, height: 14, fromDeg: 62, toDeg: 118, fov: 52 },
      { kind: 'static', duration: 26, position: [16, { ground: 7 }, -34], target: [0, 142, -2], fov: 46 },
      { kind: 'path', duration: 36, points: [[-14, { ground: 9 }, -40], [-24, { ground: 14 }, -60], [-34, { ground: 20 }, -80]], targets: [[20, 60, -900], [20, 55, -900], [20, 50, -900]], ease: 'linear', fov: 54 },
    ],
    events: [
      { at: 0, type: 'time', to: WAKING_DAYS + 2 + 14.5 / 24, seconds: 112, ease: 'linear' },
      { at: 4, type: 'keyVerse', ref: '18:21' },
      { at: 30, type: 'keyVerse', ref: null },
      { at: 16, type: 'outline', on: true },
      { at: 50, type: 'outline', on: false },
      { at: 52, type: 'overlay', id: 'claims', step: 0 },
      { at: 56, type: 'overlay', id: 'claims', step: 1 },
      { at: 60, type: 'overlay', id: 'claims', step: 2 },
      { at: 65, type: 'overlay', id: 'claims', step: 3 },
      { at: 78, type: 'overlay', id: null },
      { at: 92, type: 'overlay', id: 'duration' },
      { at: 109, type: 'overlay', id: null },
    ],
    narrationTimes: [1.5, 16, 34, 52, 66, 80, 92],
    refs: ['18:21-26'],
    exploreSpawn: { x: 5, z: -12, yawDeg: 165 },
  },
];

/** Fixed views used by "compare inside and outside". */
export const COMPARE_INSIDE = { position: CHAMBER_CAM, target: SLEEPERS_AT, fov: 50 } as const;
export const COMPARE_OUTSIDE = { position: [-4, 142.6, -3] as [number, number, number], target: [-30, 60, -700] as [number, number, number], fov: 56 } as const;

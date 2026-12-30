import type { ChapterDefinition, ShotPoint } from '../core/types';
import { HARBOR_X, HARBOR_Z, MOORING, REST, SHORE_X, SHORE_Z, TOWN, terrainHeight } from '../world/layout';
import { DELIVER_T, DROP, MEET, SEA_T } from '../world/story';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * The order follows the Quran: Yunus among the messengers (37:139); he went
 * off in anger (21:87) and fled to the laden ship (37:140); lots were drawn
 * (37:141); the fish swallowed him (37:142); he called out in the darkness
 * (21:87); he was heard and saved (21:88); cast on the bare shore, a gourd
 * plant grew over him (37:145–146); he was sent to a hundred thousand or more,
 * who believed (37:147–148; 10:98). Places, times of day, camera work and all
 * imagery are artistic reconstruction.
 */

const HX = HARBOR_X;
const HZ = HARBOR_Z;
const restY = Math.max(0.05, terrainHeight(REST.x, REST.z));
const rest = (dx: number, dy: number, dz: number): ShotPoint => [REST.x + dx, restY + dy, REST.z + dz];
/** Unit vector at the meeting point, across the fish's path (towards the camera side). */
const ACROSS = { x: 0.65, z: -0.75 };
const meet = (along: number, dy: number): ShotPoint => [MEET.x + ACROSS.x * along, MEET.y + dy, MEET.z + ACROSS.z * along];

/** Index of the chapter shown by "Watch the supplication". */
export const SUPPLICATION_CHAPTER = 4;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'departure',
    duration: 56,
    initial: { timeOfDay: 'dusk', scene: 'harbor' },
    shots: [
      {
        kind: 'path',
        duration: 15,
        points: [[HX - 430, 26, HZ + 150], [HX - 310, 16, HZ + 70]],
        targets: [[TOWN.x, 12, TOWN.z], [HX - 10, 4, HZ]],
        fov: 48,
      },
      { kind: 'follow', duration: 20, subject: 'light', offset: [2, 3.4, -17], lookOffset: [-2, 0.2, 0], fov: 50 },
      {
        kind: 'path',
        duration: 22,
        points: [[HX - 45, 9, HZ - 46], [HX - 80, 12, HZ - 62]],
        targets: [[MOORING.x - 4, 3, MOORING.z], [MOORING.x - 36, 4, MOORING.z - 4]],
        fov: 50,
      },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '37:139' },
      { at: 13, type: 'keyVerse', ref: null },
      { at: 15.5, type: 'caption', id: 'symbolic-light' },
      { at: 25, type: 'caption', id: null },
      { at: 25, type: 'keyVerse', ref: '37:140' },
      { at: 35, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 23, 34, 45],
    refs: ['37:139-140', '21:87', '10:98', '6:86', '4:163'],
    explore: 'harbor',
  },
  {
    id: 'the-ship',
    duration: 64,
    initial: { timeOfDay: 'night', scene: 'open-sea' },
    shots: [
      { kind: 'follow', duration: 16, subject: 'ship', offset: [30, 9, -30], lookOffset: [0, 3, 2], fov: 50 },
      { kind: 'follow', duration: 20, subject: 'ship', offset: [12, 6.5, 4], lookOffset: [0, 2, -1.2], fov: 52 },
      { kind: 'follow', duration: 14, subject: 'ship', offset: [-16, 3, 2], lookOffset: [-2.5, 1.2, -1], fov: 52 },
      { kind: 'static', duration: 14, position: [DROP.x - 9, 2.4, DROP.z + 9], target: [DROP.x, -0.6, DROP.z - 1], fov: 52 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '37:140' },
      { at: 12, type: 'keyVerse', ref: null },
      { at: 22, type: 'keyVerse', ref: '37:141' },
      { at: 33, type: 'keyVerse', ref: null },
      { at: SEA_T.inWater, type: 'audio', cue: 'splash' },
    ],
    narrationTimes: [1.5, 12, 24, 37, 51],
    refs: ['37:140-141'],
    explore: 'ship',
  },
  {
    id: 'the-great-fish',
    duration: 58,
    initial: { timeOfDay: 'night', scene: 'the-deep' },
    shots: [
      { kind: 'path', duration: 12, points: [[DROP.x + 10, -22, DROP.z + 8], [DROP.x + 9, -25, DROP.z + 7]], targets: [[DROP.x, -10, DROP.z], [DROP.x, -15, DROP.z]], fov: 60 },
      {
        kind: 'path',
        duration: 14,
        points: [meet(30, -4.5), meet(27, -3.5)],
        targets: [[-250, -46, 120], [MEET.x - 6, MEET.y - 1, MEET.z - 4]],
        fov: 56,
      },
      { kind: 'static', duration: 12, position: meet(17, -1.5), target: [MEET.x - 3, MEET.y, MEET.z - 2], fov: 54 },
      { kind: 'follow', duration: 20, subject: 'whale', offset: [16, 9, -18], lookOffset: [0, -2, 4], fov: 54 },
    ],
    events: [
      { at: 14, type: 'audio', cue: 'call' },
      { at: 28.4, type: 'audio', cue: 'swallow' },
      { at: 30, type: 'keyVerse', ref: '37:142' },
      { at: 42, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 27, 40, 50],
    refs: ['37:142', '68:48', '21:87'],
    explore: 'deep',
  },
  {
    id: 'threefold-darkness',
    duration: 60,
    initial: { timeOfDay: 'night', scene: 'darkness' },
    shots: [
      { kind: 'path', duration: 16, frame: 'whale', points: [[0, 0.2, -2.1], [0.1, 0.1, -1.4]], targets: [[0, -0.6, 2], [0, -0.6, 2]], fov: 62 },
      {
        kind: 'path',
        duration: 18,
        frame: 'whale',
        points: [[0.1, 0.1, -1.4], [1.4, 0.25, -0.5], [5, 1, 1], [14, 3, 3], [20, 5, 2]],
        targets: [[0, -0.6, 2], [0, -0.6, 2.5], [0, 0, 1], [0, 0, 0], [0, 1, -2]],
        fov: 58,
      },
      {
        kind: 'path',
        duration: 16,
        frame: 'whale',
        points: [[20, 5, 2], [22, 22, -2], [24, 46, -6], [25, 62.5, -10]],
        targets: [[0, 0, 0], [0, 10, -8], [0, 40, -40], [0, 58, -90]],
        fov: 56,
      },
      { kind: 'static', duration: 10, frame: 'whale', position: [25, 63, -10], target: [-10, 59, -100], fov: 56 },
    ],
    events: [
      { at: 3, type: 'caption', id: 'darkness-belly' },
      { at: 15, type: 'caption', id: null },
      // The camera passes through the body (~23.3–23.9 s) and the water surface (~44.6 s) behind short fades.
      { at: 22.3, type: 'fade', to: 1, seconds: 0.45 },
      { at: 24.2, type: 'fade', to: 0, seconds: 0.9 },
      { at: 25, type: 'caption', id: 'darkness-sea' },
      { at: 35, type: 'caption', id: null },
      { at: 44.15, type: 'fade', to: 1, seconds: 0.35 },
      { at: 45.0, type: 'fade', to: 0, seconds: 0.8 },
      { at: 47, type: 'caption', id: 'darkness-night' },
      { at: 58, type: 'caption', id: null },
    ],
    narrationTimes: [2, 14, 26, 38, 50],
    refs: ['21:87'],
    explore: 'inside',
  },
  {
    id: 'the-supplication',
    duration: 62,
    initial: { timeOfDay: 'night', scene: 'supplication' },
    shots: [
      { kind: 'path', duration: 30, frame: 'whale', points: [[0, 0.25, -2.2], [0.05, 0.15, -1.5]], targets: [[0, -0.55, 2], [0, -0.55, 2]], fov: 58 },
      {
        kind: 'path',
        duration: 32,
        frame: 'whale',
        points: [[0.05, 0.15, -1.5], [0.45, 0.1, -1.2], [0.75, 0.0, -1.0]],
        targets: [[0, -0.5, 2], [0, -0.45, 2], [0, -0.4, 2]],
        fov: 54,
      },
    ],
    events: [
      { at: 5, type: 'supplication', stage: 'arabic' },
      { at: 13, type: 'supplication', stage: 'full' },
      { at: 44, type: 'supplication', stage: null },
      { at: 45, type: 'keyVerse', ref: '37:143-144' },
      { at: 50, type: 'caption', id: 'hope' },
      { at: 58, type: 'keyVerse', ref: null },
      { at: 60, type: 'caption', id: null },
    ],
    narrationTimes: [2, 14, 26, 38, 50],
    refs: ['21:87', '37:143-144'],
    explore: 'inside',
  },
  {
    id: 'deliverance',
    duration: 68,
    initial: { timeOfDay: 'night', scene: 'deliverance' },
    shots: [
      { kind: 'follow', duration: 14, subject: 'whale', offset: [-34, -2, 16], lookOffset: [12, 1.5, 0], fov: 56 },
      { kind: 'static', duration: 12, position: [SHORE_X + 16, 3.4, SHORE_Z + 6], target: [600, 0.5, 306], fov: 28 },
      { kind: 'static', duration: 14, position: [SHORE_X + 3, 2.4, SHORE_Z + 17], target: [SHORE_X + 6, 0.4, SHORE_Z + 1], fov: 55 },
      { kind: 'orbit', duration: 28, center: rest(0, 0.6, 0), radius: 6.5, height: 2.2, fromDeg: 150, toDeg: 212, fov: 50 },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'dawn', seconds: 22 },
      { at: 5, type: 'keyVerse', ref: '21:88' },
      { at: 15, type: 'keyVerse', ref: null },
      { at: DELIVER_T.surface, type: 'audio', cue: 'surface' },
      { at: DELIVER_T.fadeOut, type: 'fade', to: 1, seconds: 1.0 },
      { at: DELIVER_T.released - 0.3, type: 'fade', to: 0, seconds: 1.4 },
      { at: 30, type: 'keyVerse', ref: '37:145' },
      { at: 40, type: 'keyVerse', ref: null },
      { at: 45, type: 'keyVerse', ref: '37:146' },
      { at: 56, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [2, 16, 30, 44, 57],
    refs: ['21:88', '37:145-146', '68:49-50'],
    explore: 'shore',
  },
  {
    id: 'reflection',
    duration: 64,
    initial: { timeOfDay: 'dawn', scene: 'shore' },
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [rest(-5.5, 1.6, 3.5), rest(-10, 6, 12), rest(-16, 14, 22)],
        targets: [rest(0, 0.6, 0), rest(0, 0.8, 0), rest(0, 1.2, -2)],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 22,
        points: [[SHORE_X - 40, 22, SHORE_Z + 30], [SHORE_X - 70, 30, SHORE_Z - 40]],
        targets: [[SHORE_X + 5, 5, SHORE_Z - 300], [TOWN.x, 15, TOWN.z]],
        fov: 42,
      },
      {
        kind: 'path',
        duration: 24,
        points: [[SHORE_X - 300, 60, SHORE_Z + 220], [SHORE_X - 420, 85, SHORE_Z - 120]],
        targets: [[SHORE_X, 5, SHORE_Z], [SHORE_X + 100, 10, SHORE_Z - 600]],
        fov: 50,
      },
    ],
    events: [
      { at: 2, type: 'timeOfDay', name: 'morning', seconds: 30 },
      { at: 20, type: 'keyVerse', ref: '37:147-148' },
      { at: 31, type: 'keyVerse', ref: null },
      { at: 32, type: 'keyVerse', ref: '10:98' },
      { at: 42, type: 'keyVerse', ref: null },
      { at: 44, type: 'keyVerse', ref: '68:48' },
      { at: 52, type: 'keyVerse', ref: null },
      { at: 54, type: 'keyVerse', ref: '21:88' },
      { at: 63, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [2, 14, 26, 38, 50],
    refs: ['37:147-148', '10:98', '68:48-50', '21:88'],
    explore: 'coast',
  },
];

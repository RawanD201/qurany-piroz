import type { ChapterDefinition, ShotPoint } from '../core/types';
import { LOCATIONS, WEST } from '../world/layout';

/**
 * The guided account in five stages: world state, camera shots, timed events
 * and narration timings. Narration text lives in the locale bundle; verse
 * references are listed per chapter so viewers can always open the source.
 *
 * Anchored in Al-Kahf 18:32–44: the two gardens of grapes surrounded with
 * date palms, tillage between them and a river amid them (18:32–33); the
 * owner's words to his companion (18:34), his entering his garden and his
 * words there (18:35–36); his companion's reply (18:37–41); the ruin of his
 * fruit, his regret and his helplessness (18:42–43); and the conclusion
 * (18:44), followed in the Quran by 18:45–46. Everything else — places,
 * appearance, times of day, gestures, the workers and every visual effect —
 * is artistic reconstruction.
 */

const T = LOCATIONS.talk;
/** The two men during the conversation (inside the west garden, under the arbor). */
export const OWNER_AT: [number, number] = [T.x, -0.85];
export const COMPANION_AT: [number, number] = [T.x + 1.7, 0.85];
const G = (x: number, h: number, z: number): ShotPoint => [x, { ground: h }, z];

/** Index of the destruction chapter (for "Watch the destruction"). */
export const DESTRUCTION_CHAPTER = 3;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'two-gardens',
    duration: 74,
    initial: { timeOfDay: 'morning', ruin: 0, owner: null, companion: null, workers: true },
    shots: [
      {
        kind: 'path',
        duration: 22,
        points: [G(-330, 70, 430), G(-210, 58, 250), G(-120, 46, 150)],
        targets: [G(-20, 0, -20), G(-40, 0, 0), G(-60, 0, -10)],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 16,
        points: [G(10, 72, 230), G(6, 62, 130), G(4, 52, 60)],
        targets: [G(0, 0, -40), G(0, 0, -70), G(0, 0, -110)],
        fov: 55,
      },
      {
        kind: 'path',
        duration: 16,
        points: [G(9, 3.2, 26), G(10, 3.6, -20), G(12, 4.2, -70)],
        targets: 'ahead',
        ease: 'linear',
        fov: 60,
      },
      {
        kind: 'path',
        duration: 22,
        points: [G(WEST.gateX + 16, 1.75, 0.4), G(WEST.gateX - 2, 1.75, 0.2), G(WEST.gateX - 22, 1.7, 0), G(WEST.gateX - 44, 1.7, -0.3)],
        targets: 'ahead',
        ease: 'linear',
        fov: 62,
      },
    ],
    events: [
      { at: 6, type: 'keyVerse', ref: '18:32' },
      { at: 21, type: 'keyVerse', ref: null },
      { at: 39, type: 'keyVerse', ref: '18:33' },
      { at: 54, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1, 12, 25, 39, 56],
    refs: ['18:32-33'],
    exploreSpawn: { x: WEST.gateX - 30, z: 0.4, yawDeg: 90 },
  },
  {
    id: 'wealth-and-pride',
    duration: 84,
    initial: {
      timeOfDay: 'midday',
      ruin: 0,
      owner: { x: WEST.gateX + 10, z: -0.85, yawDeg: 90, pose: 'stand' },
      companion: { x: WEST.gateX + 11.5, z: 0.85, yawDeg: 90, pose: 'stand' },
      workers: true,
    },
    shots: [
      { kind: 'follow', duration: 24, subject: 'pair', offset: [6, 3.4, 5.5], lookOffset: [-4, -0.2, 0], fov: 50 },
      // The owner speaks to his companion (two-shot along the arbor).
      { kind: 'static', duration: 20, position: G(T.x + 6.2, 1.5, 0.9), target: G(T.x + 0.6, 1.55, -0.1), fov: 42 },
      // He presents his garden: from behind and beside him, looking down the arbor.
      { kind: 'static', duration: 20, position: G(T.x + 3.4, 1.65, -1.9), target: G(T.x - 8, 1.75, 0.6), fov: 56 },
      // Low angle: the owner under the laden vines.
      { kind: 'static', duration: 22, position: G(T.x - 3.2, 0.95, 1.5), target: G(T.x + 0.2, 1.95, -0.7), fov: 50 },
    ],
    events: [
      { at: 0.5, type: 'timeOfDay', name: 'afternoon', seconds: 80 },
      { at: 1, type: 'actor', who: 'owner', action: 'walk', path: [[WEST.gateX, -0.85], OWNER_AT] },
      { at: 1.6, type: 'actor', who: 'companion', action: 'walk', path: [[WEST.gateX, 0.85], COMPANION_AT] },
      { at: 26, type: 'actor', who: 'owner', action: 'face', target: 'companion' },
      { at: 26, type: 'actor', who: 'companion', action: 'face', target: 'owner' },
      { at: 27, type: 'actor', who: 'owner', action: 'pose', pose: 'boast' },
      { at: 28, type: 'keyVerse', ref: '18:34', speaker: 'owner' },
      { at: 43, type: 'keyVerse', ref: null },
      { at: 44, type: 'actor', who: 'owner', action: 'face', target: [T.x - 30, 0] },
      { at: 45, type: 'actor', who: 'owner', action: 'pose', pose: 'present' },
      { at: 46, type: 'keyVerse', ref: '18:35', speaker: 'owner' },
      { at: 61, type: 'keyVerse', ref: null },
      { at: 62, type: 'actor', who: 'owner', action: 'face', target: 'companion' },
      { at: 63, type: 'actor', who: 'owner', action: 'pose', pose: 'boast' },
      { at: 64, type: 'keyVerse', ref: '18:36', speaker: 'owner' },
      { at: 82, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1, 14, 30, 47, 65],
    refs: ['18:34-36'],
    exploreSpawn: { x: WEST.gateX + 8, z: 1.6, yawDeg: 90 },
  },
  {
    id: 'the-conversation',
    duration: 96,
    initial: {
      timeOfDay: 'afternoon',
      ruin: 0,
      owner: { x: OWNER_AT[0], z: OWNER_AT[1], yawDeg: -135, pose: 'stand' },
      companion: { x: COMPANION_AT[0], z: COMPANION_AT[1], yawDeg: 45, pose: 'stand' },
      workers: true,
    },
    shots: [
      // Over the owner's shoulder towards his companion.
      { kind: 'static', duration: 24, position: G(T.x - 2.3, 1.75, -1.75), target: G(T.x + 1.7, 1.5, 0.85), fov: 42 },
      // Over the companion's shoulder towards the owner.
      { kind: 'static', duration: 22, position: G(T.x + 4.0, 1.75, 1.8), target: G(T.x, 1.5, -0.85), fov: 42 },
      // Two-shot along the arbor.
      { kind: 'static', duration: 26, position: G(T.x - 5.6, 1.45, -0.6), target: G(T.x + 0.9, 1.5, 0.1), fov: 44 },
      {
        kind: 'path',
        duration: 26,
        points: [G(T.x + 7, 7, -9), G(T.x + 13, 15, -22), G(T.x + 24, 28, -44)],
        targets: [G(T.x - 2, 1, 0), G(T.x - 14, 1, 0), G(WEST.crossX, 0, 0)],
        fov: 52,
      },
    ],
    events: [
      { at: 0, type: 'actor', who: 'owner', action: 'face', target: 'companion' },
      { at: 0, type: 'actor', who: 'companion', action: 'face', target: 'owner' },
      { at: 2, type: 'timeOfDay', name: 'golden', seconds: 92 },
      { at: 6, type: 'keyVerse', ref: '18:37', speaker: 'companion' },
      { at: 7, type: 'actor', who: 'companion', action: 'pose', pose: 'pointDown' },
      { at: 15, type: 'actor', who: 'companion', action: 'pose', pose: 'palmsUp' },
      { at: 23, type: 'keyVerse', ref: '18:38', speaker: 'companion' },
      { at: 24, type: 'actor', who: 'companion', action: 'pose', pose: 'pointUp' },
      { at: 35, type: 'keyVerse', ref: '18:39', speaker: 'companion' },
      { at: 36, type: 'actor', who: 'companion', action: 'pose', pose: 'palmsUp' },
      { at: 47, type: 'actor', who: 'owner', action: 'face', target: [T.x - 20, -6] },
      { at: 53, type: 'keyVerse', ref: '18:40', speaker: 'companion' },
      { at: 54, type: 'actor', who: 'companion', action: 'pose', pose: 'pointUp' },
      { at: 63, type: 'actor', who: 'companion', action: 'pose', pose: 'pointDown' },
      { at: 70, type: 'keyVerse', ref: '18:41', speaker: 'companion' },
      { at: 71, type: 'actor', who: 'companion', action: 'pose', pose: 'stand' },
      { at: 86, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1, 23, 36, 54, 72],
    refs: ['18:37-41'],
    exploreSpawn: { x: T.x + 9, z: 1.4, yawDeg: 90 },
  },
  {
    id: 'the-destruction',
    duration: 108,
    initial: { timeOfDay: 'golden', ruin: 0, owner: null, companion: null, workers: false },
    shots: [
      { kind: 'orbit', duration: 26, center: G(WEST.crossX + 20, 0, 0), radius: 120, height: 62, fromDeg: -40, toDeg: -12, ease: 'linear', fov: 50 },
      {
        kind: 'path',
        duration: 22,
        points: [G(T.x + 6, 1.8, 0.6), G(T.x - 4, 1.75, 0.3), G(T.x - 14, 1.7, 0)],
        targets: [G(T.x - 6, 2.3, 0.4), G(T.x - 16, 2.1, 0), G(T.x - 28, 1.7, -0.6)],
        ease: 'linear',
        fov: 60,
      },
      // The river and the intake as the water sinks.
      {
        kind: 'path',
        duration: 14,
        points: [G(16, 10, -52), G(12, 8, -36)],
        targets: [G(-1, -1, -26), G(1, -1, -8)],
        ease: 'linear',
        fov: 55,
      },
      {
        kind: 'path',
        duration: 20,
        points: [G(-40, 7, 34), G(-52, 9, 22), G(-60, 10, 12)],
        targets: [G(WEST.crossX, 1, -6), G(WEST.crossX, 1, -10), G(WEST.crossX + 10, 1, -12)],
        fov: 52,
      },
      { kind: 'static', duration: 26, position: G(T.x + 4.2, 1.45, 1.4), target: G(T.x, 1.25, -0.85), fov: 42 },
    ],
    events: [
      { at: 0.5, type: 'timeOfDay', name: 'storm', seconds: 14 },
      { at: 4, type: 'ruin', value: 0.45, seconds: 44 },
      { at: 4, type: 'audio', cue: 'gust' },
      { at: 40, type: 'timeOfDay', name: 'dawn', seconds: 18 },
      { at: 48, type: 'ruin', value: 0.8, seconds: 16 },
      { at: 60, type: 'timeOfDay', name: 'overcast', seconds: 14 },
      { at: 64, type: 'ruin', value: 1, seconds: 14 },
      { at: 81, type: 'actor', who: 'owner', action: 'place', x: OWNER_AT[0], z: OWNER_AT[1], yawDeg: -120, pose: 'wring' },
      { at: 84, type: 'keyVerse', ref: '18:42', speaker: 'owner' },
      { at: 99, type: 'keyVerse', ref: '18:43' },
      { at: 100, type: 'actor', who: 'owner', action: 'pose', pose: 'bowed' },
    ],
    narrationTimes: [1, 22, 46, 82, 99],
    refs: ['18:40-43'],
    exploreSpawn: { x: T.x + 9, z: 1.4, yawDeg: 90 },
  },
  {
    id: 'reflection',
    duration: 92,
    initial: { timeOfDay: 'overcast', ruin: 1, owner: { x: OWNER_AT[0], z: OWNER_AT[1], yawDeg: -120, pose: 'bowed' }, companion: null, workers: false },
    shots: [
      {
        kind: 'path',
        duration: 22,
        // Out from under the arbor before it rises.
        points: [G(T.x + 3.6, 1.4, 1.2), G(T.x + 9, 1.7, 0.7), G(T.x + 13.5, 2.3, 0), G(T.x + 17, 7, -1)],
        targets: [G(T.x, 1, -0.8), G(T.x, 1, -0.8), G(T.x - 2, 0.8, -0.6)],
        fov: 46,
      },
      {
        kind: 'path',
        duration: 26,
        // Over the gate, between the palms.
        points: [G(T.x + 17, 7, -1), G(-62, 17, -5), G(-40, 40, -60), G(20, 70, -120)],
        targets: [G(T.x - 2, 0.8, -0.6), G(WEST.crossX, 0, 0), G(0, 0, 0)],
        fov: 52,
      },
      { kind: 'orbit', duration: 46, center: G(0, 0, -10), radius: 250, height: 120, fromDeg: 95, toDeg: 40, ease: 'inOut', fov: 50 },
    ],
    events: [
      { at: 1, type: 'timeOfDay', name: 'reflection', seconds: 40 },
      { at: 6, type: 'actor', who: 'owner', action: 'pose', pose: 'kneel' },
      { at: 8, type: 'keyVerse', ref: '18:44' },
      { at: 25, type: 'keyVerse', ref: null },
      { at: 34, type: 'keyVerse', ref: '18:45' },
      { at: 52, type: 'keyVerse', ref: null },
      { at: 56, type: 'keyVerse', ref: '18:46' },
      { at: 76, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1, 20, 36, 57, 74],
    refs: ['18:44-46', '18:39'],
    exploreSpawn: { x: WEST.gateX + 10, z: 1.4, yawDeg: 90 },
  },
];

/** Where free exploration starts: on the causeway, looking at the west garden's gateway. */
export const FREE_START = { x: WEST.gateX + 34, z: 1.2, yawDeg: 90 };

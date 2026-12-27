import type { ChapterDefinition, StorySnapshot } from '../core/types';
import { FLIGHT_SECONDS } from '../world/characters/Fly';
import { HOME, HOME_WINDOW, HUB, LOCATIONS, RETREAT_MOUTH, TEARS } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * The phrases of Quran 29:41 appear in their order: the likeness, the spider,
 * "she taketh unto herself a house", "the frailest of all houses", "if they but
 * knew". Between them the experience shows what the web is (the biology of
 * orb weavers, labelled as such) and what the Hevi commentary on 29:41 draws
 * from it. The garden, the light, the timing and every effect are artistic
 * reconstruction (see the information panels).
 */

const H = HUB;
const M = LOCATIONS.maleMate;
const P = LOCATIONS.preyCatch;
const T = TEARS[0];
const R = RETREAT_MOUTH;
const W = HOME_WINDOW;

/** Seconds into "she takes a house" at which the spinning begins, and how long it takes. */
export const BUILD_START = 4;
export const BUILD_SECONDS = 46;
/** The chapter in which she spins the web. */
export const BUILD_CHAPTER = 1;
/** Seconds into "thread and trap" at which the fly comes. */
export const FLY_AT = 15;

const snap = (s: Partial<StorySnapshot>): StorySnapshot => ({
  timeOfDay: 'morning',
  build: 1,
  damage: 0,
  dew: 0,
  rain: 0,
  female: 'hub',
  male: 'hidden',
  prey: 'none',
  young: 'hidden',
  homeLit: 0,
  ...s,
});

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-parable',
    duration: 58,
    initial: snap({ timeOfDay: 'dawn', dew: 1 }),
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [[240, 170, 560], [110, 120, 300], [30, 86, 120]],
        targets: [[HOME.x, 220, HOME.z], [HOME.x * 0.2, 120, HOME.z * 0.25], [H.x, H.y, 0]],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 18,
        points: [[30, 60, 70], [14, 64, 34], [5, 66, 16]],
        targets: [[H.x, H.y, 0], [H.x, H.y + 0.5, 0], [H.x, H.y + 0.4, 0]],
        fov: 42,
      },
      { kind: 'orbit', duration: 24, center: [H.x, H.y, 0], radius: 28, height: -8, fromDeg: 255, toDeg: 300, fov: 46 },
    ],
    events: [
      { at: 9, type: 'keyVerse', id: 'likeness' },
      { at: 25, type: 'keyVerse', id: 'spider' },
      { at: 44, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 12, 26, 41],
    refs: ['29:41', '29:42-43'],
    exploreView: 'front',
  },
  {
    id: 'she-takes-a-house',
    duration: 70,
    initial: snap({ timeOfDay: 'dusk', build: 0, female: 'building' }),
    shots: [
      { kind: 'static', duration: 16, position: [10, 46, 112], target: [H.x, 74, 0], fov: 50 },
      { kind: 'follow', duration: 24, subject: 'female', offset: [10, 6, 24], fov: 44 },
      { kind: 'orbit', duration: 32, center: [H.x, H.y, 0], radius: 75, height: -18, fromDeg: 250, toDeg: 290, fov: 46 },
    ],
    events: [
      { at: BUILD_START, type: 'build', to: 1, seconds: BUILD_SECONDS },
      { at: 6, type: 'keyVerse', id: 'house' },
      { at: 22, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 13, 26, 40, 56],
    refs: ['29:41'],
    exploreView: 'front',
  },
  {
    id: 'thread-and-trap',
    duration: 60,
    initial: snap({ timeOfDay: 'morning', dew: 0.35 }),
    shots: [
      {
        kind: 'path',
        duration: 15,
        points: [[-14, 50, 6], [-7, 59, 3], [-2.5, 65, 2.2]],
        targets: [[H.x, H.y, 0], [H.x, H.y, 0], [H.x, H.y + 0.5, 0]],
        fov: 38,
      },
      { kind: 'static', duration: 6, position: [30, 70, 48], target: [10, 62, 0], fov: 46 },
      { kind: 'follow', duration: 14, subject: 'female', offset: [6, 3, 16], fov: 42 },
      { kind: 'static', duration: 25, position: [P.x + 3.5, P.y + 1.5, 9], target: [P.x, P.y, 0.3], fov: 40 },
    ],
    events: [
      { at: FLY_AT, type: 'prey', state: 'flying' },
      { at: FLY_AT + FLIGHT_SECONDS + 1.2, type: 'female', state: 'hunting' },
      { at: 46, type: 'female', state: 'hub' },
    ],
    narrationTimes: [1.5, 13, 22, 33, 47],
    refs: ['29:41'],
    exploreView: 'hub',
  },
  {
    id: 'the-frailest-house',
    duration: 68,
    initial: snap({ timeOfDay: 'overcast', dew: 0.2, prey: 'wrapped' }),
    shots: [
      { kind: 'static', duration: 11, position: [12, 52, 92], target: [H.x, H.y + 2, 0], fov: 48 },
      { kind: 'follow', duration: 9, subject: 'female', offset: [-8, 4, 20], fov: 44 },
      { kind: 'static', duration: 14, position: [8, 62, 40], target: [T.x, T.y, 0], fov: 44 },
      { kind: 'orbit', duration: 20, center: [H.x, H.y, 0], radius: 52, height: -12, fromDeg: 240, toDeg: 300, fov: 46 },
      { kind: 'static', duration: 14, position: [-4, 60, 34], target: [H.x - 2, H.y + 3, 0], fov: 46 },
    ],
    events: [
      { at: 3, type: 'timeOfDay', name: 'storm', seconds: 8 },
      { at: 6, type: 'gust', strength: 0.8, seconds: 8 },
      { at: 8, type: 'rain', to: 0.9, seconds: 6 },
      { at: 12, type: 'female', state: 'sheltering' },
      { at: 18, type: 'gust', strength: 1.0, seconds: 10 },
      { at: 21, type: 'leaf' },
      { at: 25, type: 'keyVerse', id: 'frailest' },
      { at: 32, type: 'gust', strength: 0.9, seconds: 9 },
      { at: 36, type: 'damage', to: 1, seconds: 2.5 },
      { at: 44, type: 'keyVerse', id: null },
      { at: 52, type: 'rain', to: 0.25, seconds: 8 },
      { at: 54, type: 'timeOfDay', name: 'overcast', seconds: 10 },
    ],
    narrationTimes: [1.5, 12, 24, 38, 53],
    refs: ['29:41'],
    exploreView: 'front',
  },
  {
    id: 'the-suitor',
    duration: 58,
    initial: snap({ timeOfDay: 'golden', male: 'waiting' }),
    shots: [
      { kind: 'static', duration: 14, position: [-12, 104, 20], target: [-17, 97, 0], fov: 42 },
      { kind: 'follow', duration: 16, subject: 'male', offset: [6, 4, 14], lookOffset: [2, -3, 0], fov: 42 },
      { kind: 'orbit', duration: 30, center: [-3, 76, 0], radius: 22, height: -6, fromDeg: 255, toDeg: 295, fov: 44 },
    ],
    events: [
      { at: 5, type: 'male', state: 'approaching' },
      { at: 17, type: 'male', state: 'plucking' },
      { at: 20, type: 'female', state: 'courted' },
      { at: 38, type: 'male', state: 'mating' },
    ],
    narrationTimes: [1.5, 13, 26, 41],
    refs: ['29:41'],
    exploreView: 'hub',
  },
  {
    id: 'after-the-mating',
    duration: 58,
    initial: snap({ timeOfDay: 'dusk', female: 'courted', male: 'mating' }),
    shots: [
      { kind: 'static', duration: 14, position: [M.x + 5, M.y - 4.5, 9], target: [M.x, M.y - 1, 0], fov: 40 },
      { kind: 'orbit', duration: 22, center: [M.x, M.y - 1.5, 0], radius: 14, height: 3, fromDeg: 240, toDeg: 300, fov: 42 },
      { kind: 'static', duration: 24, position: [10, 54, 62], target: [H.x, 73, 0], fov: 46 },
    ],
    events: [{ at: 5, type: 'female', state: 'seizing' }],
    narrationTimes: [1.5, 14, 28, 43],
    refs: ['29:41'],
    exploreView: 'hub',
  },
  {
    id: 'the-mother-and-her-young',
    duration: 70,
    initial: snap({ timeOfDay: 'overcast', damage: 0.4, dew: 0.3, female: 'guarding', young: 'eggs' }),
    shots: [
      { kind: 'static', duration: 12, position: [R.x + 6.5, R.y - 7.5, 19], target: [R.x - 0.6, R.y - 0.9, R.z + 0.2], fov: 40 },
      { kind: 'orbit', duration: 22, center: [R.x - 0.6, R.y - 1.1, R.z + 0.2], radius: 9, height: 2, fromDeg: 250, toDeg: 300, fov: 40 },
      { kind: 'static', duration: 22, position: [R.x - 3.6, R.y - 4.4, R.z + 7.4], target: [R.x - 0.2, R.y - 0.4, R.z + 0.3], fov: 38 },
      { kind: 'static', duration: 14, position: [R.x + 8.4, R.y + 4.6, R.z + 27], target: [R.x - 1.6, R.y - 2.4, R.z - 0.6], fov: 46 },
    ],
    events: [
      { at: 9, type: 'young', state: 'hatching' },
      { at: 22, type: 'young', state: 'clustered' },
      { at: 33, type: 'young', state: 'onMother' },
      { at: 33, type: 'female', state: 'consumed' },
      { at: 58, type: 'young', state: 'dispersing' },
    ],
    narrationTimes: [1.5, 13, 26, 40, 56],
    refs: ['29:41'],
    exploreView: 'retreat',
  },
  {
    id: 'if-they-but-knew',
    duration: 70,
    initial: snap({ timeOfDay: 'dusk', damage: 0.55, female: 'hidden' }),
    shots: [
      { kind: 'static', duration: 14, position: [4, 64, 40], target: [T.x, T.y, 0], fov: 44 },
      {
        kind: 'path',
        duration: 26,
        points: [[3, 78, 22], [T.x + 1, T.y, 3], [T.x - 1, T.y + 0.5, -6], [-26, 150, -110], [W.x * 0.45, 230, W.z * 0.45], [W.x + 200, 165, W.z + 1150]],
        targets: [[T.x, T.y, 0], [W.x * 0.15, 120, W.z * 0.3], [W.x * 0.6, 200, W.z * 0.7], [W.x, W.y, W.z], [HOME.x + 40, 290, W.z], [HOME.x + 40, 290, W.z]],
        fov: 46,
      },
      { kind: 'static', duration: 30, position: [W.x + 200, 165, W.z + 1150], target: [HOME.x + 40, 290, W.z], fov: 46 },
    ],
    events: [
      { at: 6, type: 'home', to: 1, seconds: 10 },
      { at: 30, type: 'keyVerse', id: 'ifTheyKnew' },
      { at: 40, type: 'keyVerse', id: null },
      { at: 44, type: 'keyVerse', id: '29:43' },
      { at: 62, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 14, 28, 43, 57],
    refs: ['29:41', '29:43'],
    exploreView: 'home',
  },
];

/** Index of a chapter by id. */
export function chapterIndex(id: ChapterDefinition['id']): number {
  return CHAPTERS.findIndex((c) => c.id === id);
}

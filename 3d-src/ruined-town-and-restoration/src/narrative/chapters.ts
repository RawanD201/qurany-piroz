import type { ChapterDefinition, ShotPoint, StorySnapshot } from '../core/types';
import { RESTORE_SECONDS } from '../world/characters/Donkey';
import { LOCATIONS, buildings, yawTo } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Everything shown follows Quran 2:259 in its order: the township in ruins,
 * the man's question, his death for a hundred years and his revival, the
 * question "How long hast thou tarried?", his food and drink, his donkey and
 * the bones, and his acknowledgement. The places, the light, the timing
 * within each scene, the figures and every effect are artistic
 * reconstruction (see the information panels).
 */

const L = LOCATIONS;
const Q = L.question;
const R = L.rest;
const D = L.donkey;
const B = L.basket;
const HALL = buildings()[0];
const TOWN: ShotPoint = [0, 13, 0];
/** Seconds into "a hundred years" at which the years begin to pass. */
export const TIMELAPSE_START = 29;
export const TIMELAPSE_SECONDS = 30;
/** Seconds into "the donkey" at which the restoration begins. */
export const RESTORE_START = 24;
/** The chapter in which the donkey is restored. */
export const RESTORATION_CHAPTER = 6;

const snap = (s: Partial<StorySnapshot>): StorySnapshot => ({
  timeOfDay: 'morning',
  traveller: 'hidden',
  donkey: 'hidden',
  provisions: false,
  years: 0,
  life: 0,
  ...s,
});

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-ruined-town',
    duration: 58,
    initial: snap({}),
    shots: [
      {
        kind: 'path',
        duration: 19,
        points: [[-430, { ground: 58 }, 390], [-250, { ground: 36 }, 228], [-118, { ground: 22 }, 116]],
        targets: [TOWN, [0, 12, 0], [-34, 12, 34]],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 19,
        points: [[-68, { ground: 2.1 }, 68], [-53, { ground: 2.1 }, 53], [-38, { ground: 2.1 }, 40], [-24, { ground: 2.1 }, 24]],
        targets: 'ahead',
        ease: 'linear',
        fov: 62,
      },
      { kind: 'orbit', duration: 22, center: [HALL.x * 0.4, { ground: 1.5 }, HALL.z * 0.4], radius: 36, height: 14, fromDeg: 230, toDeg: 300, fov: 52 },
    ],
    events: [
      { at: 14, type: 'keyVerse', id: 'township' },
      { at: 31, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 14, 29, 43],
    refs: ['2:259'],
    exploreSpawn: { x: L.swGate.x - 9, z: L.swGate.z + 9, yawDeg: yawTo(L.swGate.x - 9, L.swGate.z + 9, 0, 0) },
  },
  {
    id: 'the-traveller',
    duration: 46,
    initial: snap({ traveller: 'arriving', donkey: 'arriving' }),
    shots: [
      {
        kind: 'path',
        duration: 11,
        points: [[-250, { ground: 30 }, 236], [-186, { ground: 15 }, 180]],
        targets: [[-136, 2, 130], [-132, 2, 126]],
        fov: 50,
      },
      { kind: 'follow', duration: 18, subject: 'traveller', offset: [7.5, 2.4, -5.5], lookOffset: [0, -0.3, 0], fov: 46 },
      { kind: 'follow', duration: 20, subject: 'traveller', offset: [-6.5, 3.2, 7.5], lookOffset: [7, 1.2, -6.5], fov: 50 },
    ],
    events: [{ at: 0, type: 'keyVerse', id: null }],
    narrationTimes: [1.5, 15, 30],
    refs: ['2:259'],
    exploreSpawn: { x: Q.x - 4, z: Q.z + 6, yawDeg: yawTo(Q.x - 4, Q.z + 6, 0, 0) },
  },
  {
    id: 'the-question',
    duration: 46,
    initial: snap({ traveller: 'asking', donkey: 'arriving' }),
    shots: [
      // Behind him and to one side: the man stands at the left of the frame, the ruins on the skyline ahead.
      { kind: 'static', duration: 13, position: [Q.x - 3.9, { ground: 2.0 }, Q.z + 7.7], target: [-57, 12, 58], fov: 46 },
      {
        kind: 'path',
        duration: 16,
        points: [[Q.x - 5.5, { ground: 2.5 }, Q.z + 5.5], [Q.x + 4, { ground: 5.5 }, Q.z + 5]],
        targets: [[Q.x + 20, { ground: 4 }, Q.z - 18], [-30, 15, 30]],
        fov: 48,
      },
      { kind: 'orbit', duration: 19, center: [Q.x, { ground: 1.3 }, Q.z], radius: 8, height: 1.8, fromDeg: 200, toDeg: 248, fov: 50 },
    ],
    events: [
      { at: 8, type: 'keyVerse', id: 'question' },
      { at: 27, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 12, 25, 35],
    refs: ['2:259', '2:258'],
    exploreSpawn: { x: Q.x - 3, z: Q.z + 3, yawDeg: yawTo(Q.x - 3, Q.z + 3, 0, 0) },
  },
  {
    id: 'a-hundred-years',
    duration: 66,
    initial: snap({ timeOfDay: 'midday', traveller: 'resting', donkey: 'tethered' }),
    shots: [
      { kind: 'static', duration: 16, position: [R.x + 14, { ground: 3.4 }, R.z + 13], target: [R.x + 5, { ground: 1.2 }, R.z + 1], fov: 48 },
      { kind: 'static', duration: 13, position: [R.x + 8.5, { ground: 2.2 }, R.z + 8], target: [R.x - 1.2, { ground: 0.5 }, R.z - 0.8], fov: 44 },
      {
        kind: 'path',
        duration: 39,
        points: [[R.x + 10, { ground: 3 }, R.z + 12], [R.x + 15, { ground: 7 }, R.z + 19], [R.x + 18, { ground: 10 }, R.z + 22]],
        targets: [[R.x - 2, { ground: 0.8 }, R.z], [R.x - 3, { ground: 2 }, R.z - 2], [R.x - 4, { ground: 3 }, R.z - 4]],
        fov: 50,
      },
    ],
    events: [
      { at: 17.5, type: 'provisions', visible: true },
      { at: 27.5, type: 'keyVerse', id: 'death' },
      { at: 27.5, type: 'audio', cue: 'veil' },
      { at: 27.5, type: 'traveller', state: 'veiled' },
      { at: TIMELAPSE_START, type: 'timelapse', duration: TIMELAPSE_SECONDS },
      { at: 47, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 17, 28, 40, 52],
    refs: ['2:259'],
    exploreSpawn: { x: R.x + 6, z: R.z + 4, yawDeg: yawTo(R.x + 6, R.z + 4, R.x - 3, R.z - 1) },
  },
  {
    id: 'brought-back',
    duration: 54,
    initial: snap({ timeOfDay: 'afternoon', traveller: 'revived', donkey: 'remains', provisions: true, years: 100 }),
    shots: [
      { kind: 'static', duration: 13, position: [R.x + 7.5, { ground: 2.0 }, R.z + 6.5], target: [R.x - 0.8, { ground: 0.5 }, R.z - 0.6], fov: 46 },
      { kind: 'orbit', duration: 22, center: [R.x - 0.3, { ground: 0.7 }, R.z - 0.3], radius: 7.5, height: 2.0, fromDeg: 320, toDeg: 375, fov: 46 },
      { kind: 'static', duration: 21, position: [R.x + 11, { ground: 3 }, R.z + 9], target: [R.x - 2, { ground: 0.8 }, R.z - 1], fov: 48 },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'golden', seconds: 50 },
      { at: 1, type: 'audio', cue: 'revive' },
      { at: 2, type: 'keyVerse', id: 'raised' },
      { at: 12, type: 'traveller', state: 'sitting' },
      { at: 13, type: 'keyVerse', id: null },
      { at: 15, type: 'keyVerse', id: 'howLong' },
      { at: 23, type: 'keyVerse', id: 'aDay' },
      { at: 32, type: 'keyVerse', id: 'hundred' },
      { at: 45, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 14, 23, 33, 44],
    refs: ['2:259'],
    exploreSpawn: { x: R.x + 6, z: R.z + 4, yawDeg: yawTo(R.x + 6, R.z + 4, R.x - 3, R.z - 1) },
  },
  {
    id: 'food-and-drink',
    duration: 42,
    initial: snap({ timeOfDay: 'golden', traveller: 'sitting', donkey: 'remains', provisions: true, years: 100 }),
    shots: [
      {
        kind: 'path',
        duration: 14,
        points: [[B.x + 4.5, { ground: 2.2 }, B.z + 4.5], [B.x + 2.2, { ground: 1.25 }, B.z + 2.4]],
        targets: [[B.x + 0.5, { ground: 0.25 }, B.z - 0.5], [B.x + 0.5, { ground: 0.22 }, B.z - 0.55]],
        fov: 42,
      },
      { kind: 'orbit', duration: 14, center: [B.x + 0.5, { ground: 0.22 }, B.z - 0.55], radius: 2.2, height: 1.0, fromDeg: 300, toDeg: 370, fov: 40 },
      { kind: 'static', duration: 16, position: [R.x + 6, { ground: 1.8 }, R.z + 6.5], target: [R.x - 0.8, { ground: 0.5 }, R.z - 0.6], fov: 44 },
    ],
    events: [
      { at: 4, type: 'keyVerse', id: 'food' },
      { at: 24, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 12, 24, 33],
    refs: ['2:259'],
    exploreSpawn: { x: R.x + 5, z: R.z + 5, yawDeg: yawTo(R.x + 5, R.z + 5, B.x, B.z) },
  },
  {
    id: 'the-donkey',
    duration: 64,
    initial: snap({ timeOfDay: 'golden', traveller: 'sitting', donkey: 'remains', provisions: true, years: 100 }),
    shots: [
      { kind: 'static', duration: 12, position: [D.x + 4, { ground: 1.9 }, D.z + 4.6], target: [D.x, { ground: 0.15 }, D.z], fov: 46 },
      // Beside the olive tree that has grown here, not among its leaves.
      { kind: 'static', duration: 11, position: [D.x - 6, { ground: 2.4 }, D.z + 1.8], target: [R.x - 1, { ground: 0.7 }, R.z], fov: 48 },
      { kind: 'orbit', duration: RESTORE_SECONDS + 9, center: [D.x, { ground: 0.9 }, D.z], radius: 5.5, height: 1.4, fromDeg: 290, toDeg: 350, fov: 44 },
      { kind: 'static', duration: 16, position: [D.x - 3.5, { ground: 1.8 }, D.z + 6], target: [D.x + 1.5, { ground: 0.9 }, D.z - 0.5], fov: 48 },
    ],
    events: [
      { at: 3, type: 'keyVerse', id: 'donkey' },
      { at: 12, type: 'keyVerse', id: 'token' },
      { at: 21, type: 'keyVerse', id: 'bones' },
      { at: RESTORE_START, type: 'donkey', state: 'restoring' },
      { at: RESTORE_START + 1.5, type: 'audio', cue: 'gather' },
      { at: RESTORE_START + 9, type: 'audio', cue: 'clothe' },
      { at: RESTORE_START + RESTORE_SECONDS + 1, type: 'audio', cue: 'snort' },
      { at: 47, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 12, 22, 35, 49],
    refs: ['2:259'],
    exploreSpawn: { x: D.x + 5, z: D.z + 5, yawDeg: yawTo(D.x + 5, D.z + 5, D.x, D.z) },
  },
  {
    id: 'recognition',
    duration: 64,
    initial: snap({ timeOfDay: 'golden', traveller: 'risen', donkey: 'restored', provisions: true, years: 100 }),
    shots: [
      { kind: 'static', duration: 15, position: [L.recognition.x - 5, { ground: 1.8 }, L.recognition.z + 5.5], target: [-60, 14, 50], fov: 46 },
      {
        kind: 'path',
        duration: 24,
        points: [[R.x + 1, { ground: 3 }, R.z + 6], [R.x - 13, { ground: 18 }, R.z + 28], [R.x - 45, { ground: 42 }, R.z + 62]],
        targets: [[R.x + 16, 6, R.z - 10], [-80, 10, 70], [-36, 12, 30]],
        fov: 50,
      },
      { kind: 'orbit', duration: 28, center: [-40, { ground: 4 }, 40], radius: 175, height: 72, fromDeg: 222, toDeg: 256, fov: 50 },
    ],
    events: [
      { at: 4, type: 'keyVerse', id: 'recognition' },
      { at: 12, type: 'life', value: 1, seconds: 26 },
      { at: 23, type: 'keyVerse', id: null },
      { at: 31, type: 'keyVerse', id: '30:50' },
      { at: 47, type: 'keyVerse', id: null },
    ],
    narrationTimes: [1.5, 14, 28, 41, 53],
    refs: ['2:259', '30:50', '2:258-260'],
    exploreSpawn: { x: L.recognition.x - 4, z: L.recognition.z + 5, yawDeg: yawTo(L.recognition.x - 4, L.recognition.z + 5, 0, 0) },
  },
];

/** Index of a chapter by id. */
export function chapterIndex(id: ChapterDefinition['id']): number {
  return CHAPTERS.findIndex((c) => c.id === id);
}

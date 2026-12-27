import type { ChapterDefinition, ShotPoint } from '../core/types';
import { placeOnRoute } from '../world/army/formation';
import { TIMING } from '../world/event';
import { CAMP_U, HALT_U, LOCATIONS, MARCH_START_U, SHELF } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Anchored in the Quran (105:1–5): the owners of the Elephant; their plan
 * brought to naught; birds in flocks sent against them; stones of baked clay;
 * the end "like green crops devoured". Everything else — the identification
 * with Abraha's army, the encampment, the route, the elephant kneeling, the
 * Makkans withdrawing to the mountains, the times of day, the numbers, the
 * birds' flight and every effect — is labelled as later tradition or as
 * artistic reconstruction.
 */

const at = (back: number, side: number, y: number | { ground: number }): ShotPoint => {
  const p = placeOnRoute(HALT_U, back, side);
  return [p.x, y, p.z];
};
const atCamp = (back: number, side: number, y: number | { ground: number }): ShotPoint => {
  const p = placeOnRoute(CAMP_U, back, side);
  return [p.x, y, p.z];
};
const LEAD: ShotPoint = at(0, 0, { ground: 2.6 });
const ARMY: ShotPoint = at(100, 0, { ground: 3 });
const HALT: ShotPoint = [LOCATIONS.halt.x, { ground: 8 }, LOCATIONS.halt.z];

/** Seconds into the event at which "Stones of baked clay" begins. */
export const STONES_FROM = TIMING.peltStart - 1;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-house',
    duration: 52,
    initial: { timeOfDay: 'dawn', world: 'before', army: 'camp', kneel: false, makkans: 'town' },
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [[-700, { ground: 150 }, 430], [-380, { ground: 95 }, 230], [-150, { ground: 48 }, 105]],
        targets: [[0, 8, 0], [0, 6, 0], [0, 5, 0]],
        fov: 48,
      },
      { kind: 'orbit', duration: 20, center: [0, { ground: 4 }, 0], radius: 62, height: 15, fromDeg: 115, toDeg: 35, fov: 45 },
      { kind: 'static', duration: 16, position: [44, { ground: 2.1 }, -34], target: [0, 4.8, 0], fov: 50 },
    ],
    events: [
      { at: 6, type: 'keyVerse', ref: '105:1' },
      { at: 20, type: 'keyVerse', ref: null },
      { at: 27, type: 'keyVerse', ref: '5:97' },
      { at: 44, type: 'keyVerse', ref: null },
      { at: 30, type: 'timeOfDay', name: 'morning', seconds: 24 },
    ],
    narrationTimes: [1.5, 13, 25, 38],
    refs: ['105:1-5', '5:97', '3:96-97', '14:37'],
    exploreSpawn: { x: 6, z: 52, yawDeg: 6.6 },
  },
  {
    id: 'the-army',
    duration: 56,
    initial: { timeOfDay: 'morning', world: 'before', army: 'camp', kneel: false, makkans: 'town' },
    shots: [
      { kind: 'static', duration: 12, position: [SHELF.x + 10, { ground: 9 }, SHELF.z + 6], target: atCamp(90, 0, { ground: 6 }), fov: 20 },
      {
        kind: 'path',
        duration: 22,
        points: [atCamp(-60, -260, { ground: 70 }), atCamp(80, -170, { ground: 40 }), atCamp(200, -120, { ground: 26 })],
        targets: [atCamp(80, 0, { ground: 4 }), atCamp(140, 0, { ground: 3 }), atCamp(240, 10, { ground: 3 })],
        fov: 46,
      },
      {
        kind: 'path',
        duration: 24,
        points: [atCamp(-34, 18, { ground: 3.6 }), atCamp(-26, 26, { ground: 3.4 })],
        targets: [atCamp(4, 0, { ground: 2.6 }), atCamp(10, 0, { ground: 2.6 })],
        fov: 48,
      },
    ],
    events: [
      { at: 7, type: 'audio', cue: 'trumpet' },
      { at: 10, type: 'keyVerse', ref: '105:1' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 36, type: 'army', formation: 'march', fromU: CAMP_U, toU: CAMP_U - 32, seconds: 24 },
      { at: 43, type: 'audio', cue: 'trumpet' },
    ],
    narrationTimes: [1.5, 13, 27, 41],
    refs: ['105:1'],
    exploreSpawn: { x: 2300, z: -120, yawDeg: -80 },
  },
  {
    id: 'the-advance',
    duration: 62,
    initial: { timeOfDay: 'morning', world: 'before', army: 'march', armyU: MARCH_START_U, kneel: false, makkans: 'withdrawn' },
    shots: [
      { kind: 'follow', duration: 14, subject: 'elephant', offset: [-30, 7, 24], lookOffset: [10, -1.5, -6], fov: 44 },
      { kind: 'static', duration: 13, position: [1480, { ground: 46 }, -500], target: [1790, { ground: 6 }, -195], fov: 40 },
      { kind: 'static', duration: 16, position: [SHELF.x - 28, { ground: 3.2 }, SHELF.z - 24], target: HALT, fov: 30 },
      { kind: 'static', duration: 21, position: at(-30, 15, { ground: 2.6 }), target: [LEAD[0], { ground: 2.2 }, LEAD[2]], fov: 46 },
    ],
    events: [
      { at: 0, type: 'army', formation: 'march', fromU: MARCH_START_U, toU: MARCH_START_U - 28, seconds: 16 },
      { at: 14, type: 'army', formation: 'march', fromU: 1720, toU: 1690, seconds: 14 },
      { at: 27, type: 'army', formation: 'march', fromU: HALT_U + 44, toU: HALT_U, seconds: 19 },
      { at: 8, type: 'timeOfDay', name: 'day', seconds: 40 },
      { at: 48, type: 'kneel', kneel: true },
      { at: 48.5, type: 'audio', cue: 'kneel' },
      { at: 51, type: 'audio', cue: 'trumpet' },
      { at: 53, type: 'keyVerse', ref: '105:2' },
    ],
    narrationTimes: [1.5, 15, 29, 45],
    refs: ['105:1-2'],
    exploreSpawn: { x: 1255, z: -228, yawDeg: -100 },
  },
  {
    id: 'the-birds',
    duration: 52,
    initial: { timeOfDay: 'day', world: 'before', army: 'halt', kneel: true, makkans: 'withdrawn' },
    shots: [
      { kind: 'static', duration: 12, position: [12, { ground: 2.2 }, 44], target: [-420, 160, -170], fov: 52 },
      { kind: 'static', duration: 14, position: [LOCATIONS.gorge.x, { ground: 2 }, LOCATIONS.gorge.z], target: [150, 175, -300], fov: 62 },
      { kind: 'static', duration: 28, position: [SHELF.x + 18, { ground: 6 }, SHELF.z + 12], target: [(HALT[0] as number) + 70, { ground: 48 }, HALT[2]], fov: 34 },
    ],
    events: [
      { at: 2, type: 'event', from: 0 },
      { at: 8, type: 'keyVerse', ref: '105:3' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 18, type: 'timeOfDay', name: 'hazy', seconds: 24 },
    ],
    narrationTimes: [1.5, 14, 27, 40],
    refs: ['105:3'],
    exploreSpawn: { x: SHELF.x - 6, z: SHELF.z + 18, yawDeg: 75 },
  },
  {
    id: 'the-stones',
    duration: 60,
    initial: { timeOfDay: 'hazy', world: 'before', army: 'halt', kneel: true, makkans: 'withdrawn' },
    shots: [
      { kind: 'static', duration: 12, position: at(-70, 170, { ground: 48 }), target: ARMY, fov: 40 },
      {
        kind: 'path',
        duration: 14,
        points: [at(10, 135, { ground: 26 }), at(150, 135, { ground: 28 })],
        targets: [at(30, 0, { ground: 3 }), at(170, 0, { ground: 3 })],
        ease: 'linear',
        fov: 42,
      },
      { kind: 'static', duration: 16, position: [SHELF.x - 24, { ground: 3.2 }, SHELF.z - 16], target: HALT, fov: 30 },
      { kind: 'static', duration: 20, position: [1100, { ground: 120 }, -660], target: [1420, { ground: 5 }, -230], fov: 42 },
    ],
    events: [
      { at: 0, type: 'event', from: STONES_FROM },
      { at: 6, type: 'keyVerse', ref: '105:4' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 46, type: 'timeOfDay', name: 'golden', seconds: 14 },
    ],
    narrationTimes: [1.5, 14, 28, 42],
    refs: ['105:3-4'],
    exploreSpawn: { x: SHELF.x - 6, z: SHELF.z + 18, yawDeg: 75 },
  },
  {
    id: 'the-aftermath',
    duration: 54,
    initial: { timeOfDay: 'golden', world: 'aftermath', army: 'aftermath', kneel: true, makkans: 'returning' },
    shots: [
      {
        kind: 'path',
        duration: 24,
        points: [at(-50, 92, { ground: 9 }), at(50, 88, { ground: 8 }), at(150, 84, { ground: 9 })],
        targets: [at(20, 20, { ground: 0.5 }), at(110, 10, { ground: 0.6 }), at(200, 0, { ground: 1 })],
        fov: 50,
      },
      {
        kind: 'path',
        duration: 32,
        points: [at(170, -60, { ground: 7 }), at(300, -130, { ground: 150 })],
        targets: [ARMY, [600, { ground: 20 }, -230]],
        fov: 46,
      },
    ],
    events: [
      { at: 6, type: 'keyVerse', ref: '105:5' },
      { at: 22, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 27, 40],
    refs: ['105:5', '105:1-5'],
    exploreSpawn: { x: 1340, z: -190, yawDeg: -60 },
  },
  {
    id: 'reflection',
    duration: 54,
    initial: { timeOfDay: 'golden', world: 'aftermath', army: 'aftermath', kneel: true, makkans: 'town' },
    shots: [{ kind: 'orbit', duration: 56, center: [0, { ground: 0 }, 0], radius: 230, height: 85, fromDeg: 300, toDeg: 205, fov: 45 }],
    events: [
      { at: 0, type: 'timeOfDay', name: 'dusk', seconds: 46 },
      { at: 4, type: 'keyVerse', ref: '105:1' },
      { at: 12, type: 'keyVerse', ref: null },
      { at: 16, type: 'keyVerse', ref: '106:3-4' },
      { at: 32, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 27, 40],
    refs: ['105:1-5', '106:1-4'],
    exploreSpawn: { x: 6, z: 52, yawDeg: 6.6 },
  },
];

/** Index of the chapter where the birds appear (for "Watch the event again"). */
export const EVENT_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-birds');

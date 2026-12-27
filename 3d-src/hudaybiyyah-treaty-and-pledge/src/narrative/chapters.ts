import type { ChapterDefinition, ShotPoint, WorldSnapshot } from '../core/types';
import { LOCATIONS } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references are
 * listed per chapter so viewers can always open the source text.
 *
 * Staging anchored in the sources: the journey in ihram with garlanded
 * sacrificial animals (Bukhari 1694); the camp at the far end of
 * al-Hudaybiyyah by a pit with little water (Bukhari 2731); envoys coming and
 * the animals shown to one of them (Bukhari 2731); the pledge beneath the tree
 * (48:18); the treaty with Suhayl ibn 'Amr and the arrival of Abu Jandal
 * (Bukhari 2731); the sacrifice after Umm Salamah's advice (Bukhari 2731); the
 * revelation of Surat al-Fath on the way back at night (Bukhari 4177); the
 * 'umrah of the following year (Bukhari 4252). Everything else — places,
 * timing within a scene, numbers of people, the light that marks the Prophet ﷺ,
 * the silhouettes and the landscape — is artistic reconstruction.
 */

const TREE = LOCATIONS.tree;
const MEET = LOCATIONS.meeting;
const HADY = LOCATIONS.hady;
const WELL = LOCATIONS.well;
const P = (x: number, y: number | { ground: number }, z: number): ShotPoint => [x, y, z];

const base: WorldSnapshot = {
  timeOfDay: 'afternoon',
  companions: 'camp',
  camels: 'camp',
  hady: 'grazing',
  camp: 'pitched',
  envoys: 'hidden',
  envoyParty: 'small',
  prophet: 'camp',
};

// Direction from the tree towards the camp, and its perpendicular (for close shots of the pledge).
const toCamp = { x: -TREE.x / Math.hypot(TREE.x, TREE.z), z: -TREE.z / Math.hypot(TREE.x, TREE.z) };
const side = { x: -toCamp.z, z: toCamp.x };

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'the-journey',
    duration: 56,
    initial: { ...base, timeOfDay: 'morning', companions: 'journey', camels: 'journey', hady: 'journey', camp: 'none', prophet: 'caravan' },
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [P(260, { ground: 120 }, 380), P(-60, { ground: 150 }, -150), P(-300, { ground: 105 }, -470)],
        targets: [P(-200, 20, -480), P(-420, 30, -760), P(-470, 20, -830)],
        fov: 50,
      },
      { kind: 'follow', duration: 16, subject: 'column', offset: [55, 24, 46], lookOffset: [0, 0, 0], fov: 46 },
      { kind: 'static', duration: 24, position: P(-468, { ground: 1.8 }, -756), target: P(-472, { ground: 2.2 }, -806), fov: 54 },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'morning' },
      { at: 22, type: 'keyVerse', ref: '48:27' },
      { at: 34, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 23, 35, 46],
    refs: ['48:27', '48:25', '48:11-12'],
    exploreSpawn: { x: -440, z: -720, yawDeg: 150 },
  },
  {
    id: 'halted',
    duration: 60,
    initial: { ...base, timeOfDay: 'morning', companions: 'journey', camels: 'journey', hady: 'journey', camp: 'none', prophet: 'caravan', columnTime: 380 },
    shots: [
      { kind: 'path', duration: 20, points: [P(230, { ground: 70 }, 170), P(210, { ground: 64 }, 120)], targets: [P(-150, 0, -240), P(-120, 0, -200)], fov: 48 },
      { kind: 'path', duration: 18, points: [P(-74, { ground: 6 }, 62), P(-36, { ground: 4.5 }, 44)], targets: [P(10, 1, -10), P(22, 1, -22)], fov: 56 },
      { kind: 'orbit', duration: 22, center: P(WELL.x, { ground: 0.5 }, WELL.z), radius: 13, height: 5, fromDeg: 205, toDeg: 255, fov: 50 },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'afternoon', seconds: 40 },
      { at: 20, type: 'camp', state: 'pitched' },
      { at: 20, type: 'companions', formation: 'camp', instant: true },
      { at: 20, type: 'camels', formation: 'camp', instant: true },
      { at: 20, type: 'hady', state: 'grazing', instant: true },
      { at: 20, type: 'prophet', state: 'camp' },
      { at: 21, type: 'audio', cue: 'tents' },
      { at: 45, type: 'keyVerse', ref: '48:25' },
      { at: 58, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 22, 34, 46],
    refs: ['48:25'],
    exploreSpawn: { x: WELL.x + 9, z: WELL.z + 7, yawDeg: 52 },
  },
  {
    id: 'envoys',
    duration: 62,
    initial: { ...base, prophet: 'meeting' },
    shots: [
      { kind: 'static', duration: 22, position: P(MEET.x + 4, { ground: 3.2 }, MEET.z - 14), target: P(330, 4, 52), fov: 46 },
      { kind: 'follow', duration: 18, subject: 'envoys', offset: [-16, 6, 13], lookOffset: [0, 1, 0], fov: 50 },
      { kind: 'path', duration: 22, points: [P(-10, { ground: 40 }, 140), P(40, { ground: 34 }, 152)], targets: [P(70, 0, 15), P(95, 0, 28)], fov: 50 },
    ],
    events: [
      { at: 1, type: 'envoys', state: 'arrive', party: 'small' },
      { at: 24, type: 'hady', state: 'shown' },
      { at: 50, type: 'keyVerse', ref: '48:24' },
      { at: 52, type: 'envoys', state: 'depart', party: 'small' },
      { at: 61, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 37, 49],
    refs: ['48:24', '48:26'],
    exploreSpawn: { x: MEET.x - 20, z: MEET.z + 4, yawDeg: -90 },
  },
  {
    id: 'the-pledge',
    duration: 66,
    initial: { ...base, timeOfDay: 'afternoon', prophet: 'camp' },
    shots: [
      { kind: 'path', duration: 14, points: [P(18, { ground: 3 }, 30), P(56, { ground: 5 }, -14)], targets: [P(TREE.x, 4, TREE.z), P(TREE.x, 4, TREE.z)], fov: 48 },
      { kind: 'orbit', duration: 26, center: P(TREE.x, { ground: 2 }, TREE.z), radius: 36, height: 13, fromDeg: 205, toDeg: 255, fov: 50 },
      {
        kind: 'static',
        duration: 26,
        position: P(TREE.x + toCamp.x * 9 + side.x * 7, { ground: 1.7 }, TREE.z + toCamp.z * 9 + side.z * 7),
        target: P(TREE.x + toCamp.x * 1.5, { ground: 1.6 }, TREE.z + toCamp.z * 1.5),
        fov: 52,
      },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'golden', seconds: 50 },
      { at: 14, type: 'companions', formation: 'pledge', instant: true },
      { at: 14, type: 'prophet', state: 'tree' },
      { at: 16, type: 'audio', cue: 'pledge' },
      { at: 26, type: 'keyVerse', ref: '48:18' },
      { at: 40, type: 'keyVerse', ref: '48:10' },
      { at: 56, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 25, 39, 50, 59],
    refs: ['48:18-19', '48:10'],
    exploreSpawn: { x: TREE.x - 22, z: TREE.z + 16, yawDeg: -54 },
  },
  {
    id: 'the-treaty',
    duration: 66,
    initial: { ...base, companions: 'treaty', prophet: 'meeting' },
    shots: [
      { kind: 'follow', duration: 24, subject: 'envoys', offset: [13, 7, -15], lookOffset: [-4, 0, 2], fov: 50 },
      { kind: 'static', duration: 22, position: P(MEET.x - 40, { ground: 5 }, MEET.z + 26), target: P(MEET.x, { ground: 1.5 }, MEET.z), fov: 46 },
      { kind: 'orbit', duration: 22, center: P(MEET.x, { ground: 1.2 }, MEET.z), radius: 16, height: 6, fromDeg: 100, toDeg: 160, fov: 50 },
    ],
    events: [
      { at: 0, type: 'envoys', state: 'arrive', party: 'suhayl' },
      { at: 48, type: 'keyVerse', ref: '48:26' },
      { at: 63, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 37, 49, 58],
    refs: ['48:26'],
    exploreSpawn: { x: MEET.x - 20, z: MEET.z + 4, yawDeg: -90 },
  },
  {
    id: 'the-reaction',
    duration: 64,
    initial: { ...base, timeOfDay: 'golden', companions: 'grief', envoys: 'atMeeting', envoyParty: 'suhayl', prophet: 'meeting' },
    shots: [
      { kind: 'static', duration: 36, position: P(MEET.x - 16, { ground: 2.4 }, MEET.z + 10), target: P(MEET.x + 60, 2, MEET.z + 6), fov: 46 },
      { kind: 'path', duration: 30, points: [P(-40, { ground: 24 }, 110), P(10, { ground: 30 }, 122)], targets: [P(0, 0, 0), P(10, 0, -10)], fov: 50 },
    ],
    events: [
      { at: 2, type: 'envoys', state: 'arrive', party: 'abuJandal' },
      { at: 38, type: 'envoys', state: 'depart', party: 'suhayl' },
      { at: 40, type: 'prophet', state: 'camp' },
      { at: 50, type: 'keyVerse', ref: '48:4' },
      { at: 62, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 25, 37, 49],
    refs: ['48:4', '48:26-27'],
    exploreSpawn: { x: 18, z: 14, yawDeg: 30 },
  },
  {
    id: 'the-sacrifice',
    duration: 64,
    initial: { ...base, timeOfDay: 'golden', companions: 'grief', prophet: 'camp' },
    shots: [
      { kind: 'path', duration: 16, points: [P(34, { ground: 12 }, 62), P(22, { ground: 10 }, 44)], targets: [P(0, 0, 0), P(-10, 0, -10)], fov: 50 },
      { kind: 'path', duration: 48, points: [P(-162, { ground: 24 }, -132), P(-150, { ground: 20 }, -118)], targets: [P(-70, 0, -40), P(-64, 0, -34)], fov: 50 },
    ],
    events: [
      { at: 16, type: 'prophet', state: 'hady' },
      { at: 24, type: 'companions', formation: 'sacrifice' },
      { at: 30, type: 'timeOfDay', name: 'dusk', seconds: 30 },
      { at: 41, type: 'keyVerse', ref: '48:27' },
      { at: 56, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 14, 27, 41, 53],
    refs: ['48:27', '48:25'],
    exploreSpawn: { x: HADY.x + 26, z: HADY.z + 18, yawDeg: 60 },
  },
  {
    id: 'the-return',
    duration: 58,
    initial: { ...base, timeOfDay: 'night', companions: 'departing', camels: 'departing', hady: 'hidden', camp: 'none', prophet: 'departing' },
    shots: [
      { kind: 'static', duration: 20, position: P(40, { ground: 28 }, -40), target: P(-110, 0, -170), fov: 50 },
      { kind: 'follow', duration: 38, subject: 'column', offset: [34, 14, 26], lookOffset: [0, 0, 0], fov: 50 },
    ],
    events: [
      { at: 30, type: 'keyVerse', ref: '48:1-3' },
      { at: 47, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 24, 37, 48],
    refs: ['48:1-3', '48:5'],
    exploreSpawn: { x: -120, z: -160, yawDeg: 160 },
  },
  {
    id: 'the-promise',
    duration: 60,
    initial: { ...base, timeOfDay: 'sunrise', companions: 'nextYear', camels: 'nextYear', hady: 'hidden', camp: 'none', prophet: 'nextYear' },
    shots: [
      { kind: 'static', duration: 22, position: P(556, { ground: 5 }, 70), target: P(900, 12, 6), fov: 50 },
      { kind: 'path', duration: 38, points: [P(110, { ground: 70 }, 270), P(300, { ground: 88 }, 262)], targets: [P(500, 0, 0), P(720, 0, -20)], fov: 50 },
    ],
    events: [
      { at: 13, type: 'keyVerse', ref: '48:27' },
      { at: 25, type: 'keyVerse', ref: null },
      { at: 50, type: 'keyVerse', ref: '48:28' },
      { at: 59, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 25, 37, 48],
    refs: ['48:27-28'],
    exploreSpawn: { x: 520, z: 54, yawDeg: -95 },
  },
  {
    id: 'review',
    duration: 56,
    initial: { ...base, timeOfDay: 'golden' },
    shots: [{ kind: 'orbit', duration: 56, center: P(60, { ground: 0 }, -20), radius: 260, height: 120, fromDeg: 220, toDeg: 320, fov: 48 }],
    events: [
      { at: 30, type: 'keyVerse', ref: '48:29' },
      { at: 50, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 26, 38, 48],
    refs: ['48:1-29'],
    exploreSpawn: { x: 18, z: 14, yawDeg: 30 },
  },
];

/** Index of the pledge chapter (for "Watch the pledge"). */
export const PLEDGE_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'the-pledge');

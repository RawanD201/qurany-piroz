import type { ChapterDefinition, WorldSnapshot } from '../core/types';
import { LOCATIONS } from '../world/layout';

/**
 * Guided chapters: world state, camera shots, timed events and narration
 * timings. Narration text lives in the locale bundle; verse references and
 * sources are listed per chapter so viewers can always open them.
 *
 * The order follows the passage Al ʿImran 3:121–180 as commentators connect it
 * with the events of Uhud: setting out at daybreak (3:121), the two parties
 * who almost fell away (3:122) and those who turned back (3:167), the
 * positions, the first success (3:152), the disagreement and disobedience
 * (3:152), the reversal and the climbing (3:153), the cry about the Prophet
 * (3:144), the slumber and security (3:154), forgiveness (3:155), the slain
 * (3:169), the response the next day (3:172–174) and the closing reflections.
 * The land and the roads are those of the map of Medina; everything else that is
 * seen — where the groups stood, their paths, timings and numbers — is reconstruction.
 */

const NONE: WorldSnapshot = {
  timeOfDay: 'afternoon',
  believers: 'hidden',
  withdrawers: 'hidden',
  archers: 'hidden',
  quraysh: 'hidden',
  cavalry: 'hidden',
  light: 'hidden',
  memorial: 'hidden',
  dust: 0,
};

const snap = (s: Partial<WorldSnapshot>): WorldSnapshot => ({ ...NONE, ...s });

const B = LOCATIONS.believers;
const M = LOCATIONS.martyrs;
const C = LOCATIONS.qurayshCamp;
const S = LOCATIONS.shawt;

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 'mount-uhud',
    duration: 54,
    initial: snap({ timeOfDay: 'afternoon', quraysh: 'camp', cavalry: 'camp' }),
    shots: [
      {
        kind: 'path',
        duration: 20,
        points: [[620, { ground: 190 }, 1650], [320, { ground: 120 }, 760], [90, { ground: 70 }, 170]],
        targets: [[0, 160, -950], [-60, 110, -760], [-70, 40, -420]],
        fov: 50,
      },
      { kind: 'orbit', duration: 18, center: [-120, { ground: 0 }, -110], radius: 270, height: 75, fromDeg: 300, toDeg: 232, fov: 50 },
      { kind: 'static', duration: 18, position: [26, { ground: 10 }, 18], target: [C.x, 6, C.z], fov: 38 },
    ],
    events: [
      { at: 30, type: 'keyVerse', ref: '3:121' },
      { at: 44, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 21, 31, 43],
    refs: ['3:121', '3:123', '3:137-138'],
    sources: ['ibn-kathir-121', 'ibn-ishaq'],
    exploreSpawn: { x: -200, z: -40, yawDeg: -41 },
  },
  {
    id: 'setting-out',
    duration: 62,
    initial: snap({ timeOfDay: 'night', believers: 'march', archers: 'march', withdrawers: 'march', light: 'march', quraysh: 'camp', cavalry: 'camp' }),
    shots: [
      { kind: 'follow', duration: 22, subject: 'believers', offset: [-34, 16, 26], lookOffset: [0, 1, -10], fov: 52 },
      { kind: 'static', duration: 26, position: [S.x + 62, { ground: 18 }, S.z + 86], target: [S.x + 2, 2, S.z - 18], fov: 44 },
      {
        kind: 'path',
        duration: 16,
        points: [[S.x + 60, { ground: 30 }, S.z + 80], [S.x - 40, { ground: 110 }, S.z + 200]],
        targets: [[S.x, 2, S.z - 60], [S.x - 20, 2, S.z - 200]],
        fov: 48,
      },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'predawn', seconds: 50 },
      { at: 25, type: 'withdrawers', formation: 'turnBack' },
      { at: 30, type: 'keyVerse', ref: '3:167' },
      { at: 44, type: 'keyVerse', ref: '3:122' },
      { at: 58, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 21, 31, 41, 51],
    refs: ['3:159', '3:166-167', '3:122'],
    sources: ['bukhari-itisam', 'ibn-ishaq', 'ibn-kathir-121', 'bukhari-4050', 'bukhari-4051'],
    exploreSpawn: { x: S.x + 5, z: S.z - 20, yawDeg: 8 },
  },
  {
    id: 'positions',
    duration: 58,
    initial: snap({ timeOfDay: 'dawn', believers: 'deployed', archers: 'atFoot', quraysh: 'deployed', cavalry: 'wing', light: 'command' }),
    shots: [
      {
        kind: 'path',
        duration: 18,
        points: [[40, { ground: 42 }, -340], [-6, { ground: 22 }, -262]],
        targets: [[-300, 0, -60], [-320, 0, -80]],
        fov: 50,
      },
      { kind: 'static', duration: 20, position: [-62, { ground: 7 }, -78], target: [4, 13, 2], fov: 46 },
      { kind: 'orbit', duration: 22, center: [-210, { ground: 0 }, -110], radius: 430, height: 170, fromDeg: 255, toDeg: 205, fov: 46 },
    ],
    events: [
      { at: 0, type: 'timeOfDay', name: 'morning', seconds: 40 },
      { at: 4, type: 'archers', formation: 'onHill' },
      { at: 8, type: 'keyVerse', ref: '3:121' },
      { at: 22, type: 'keyVerse', ref: null },
      { at: 38, type: 'keyVerse', ref: '3:126' },
      { at: 53, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 23, 33, 46],
    refs: ['3:121', '3:124-126'],
    sources: ['ibn-kathir-121', 'bukhari-3039', 'bukhari-4043'],
    exploreSpawn: { x: -60, z: -175, yawDeg: 71 },
  },
  {
    id: 'first-encounter',
    duration: 52,
    initial: snap({ timeOfDay: 'morning', believers: 'deployed', archers: 'onHill', quraysh: 'deployed', cavalry: 'wing', light: 'command' }),
    shots: [
      { kind: 'static', duration: 20, position: [-30, { ground: 40 }, -306], target: [-290, 0, -100], fov: 50 },
      {
        kind: 'path',
        duration: 16,
        points: [[-110, { ground: 7 }, -232], [-190, { ground: 8 }, -214]],
        targets: [[-520, 2, 60], [-600, 2, 120]],
        ease: 'linear',
        fov: 50,
      },
      { kind: 'orbit', duration: 18, center: [-330, { ground: 0 }, -40], radius: 280, height: 95, fromDeg: 205, toDeg: 160, fov: 48 },
    ],
    events: [
      { at: 6, type: 'believers', formation: 'advance' },
      { at: 8, type: 'dust', level: 0.45 },
      { at: 8, type: 'audio', cue: 'tumult' },
      { at: 12, type: 'quraysh', formation: 'fallBack' },
      { at: 14, type: 'keyVerse', ref: '3:152' },
      { at: 30, type: 'keyVerse', ref: null },
      { at: 34, type: 'dust', level: 0.25 },
      { at: 36, type: 'keyVerse', ref: '3:160' },
      { at: 50, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 24, 36],
    refs: ['3:152', '3:160'],
    sources: ['bukhari-3039', 'bukhari-4043'],
    exploreSpawn: { x: -180, z: -200, yawDeg: 65 },
  },
  {
    id: 'archers-hill',
    duration: 58,
    initial: snap({ timeOfDay: 'midday', believers: 'advance', archers: 'onHill', quraysh: 'fallBack', cavalry: 'wing', light: 'command', dust: 0.25 }),
    shots: [
      { kind: 'static', duration: 24, position: [-64, { ground: 6 }, 44], target: [0, 13, 0], fov: 44 },
      { kind: 'follow', duration: 18, subject: 'archers', offset: [-34, 14, 34], lookOffset: [0, 1, 0], fov: 50 },
      { kind: 'static', duration: 18, position: [44, { ground: 6 }, -36], target: [0, 15, 0], fov: 44 },
    ],
    events: [
      { at: 8, type: 'archers', formation: 'descend' },
      { at: 18, type: 'keyVerse', ref: '3:152' },
      { at: 40, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 13, 25, 37, 48],
    refs: ['3:152'],
    sources: ['bukhari-3039', 'bukhari-4043', 'ibn-kathir-152'],
    exploreSpawn: { x: 6, z: -6, yawDeg: 71 },
  },
  {
    id: 'reversal',
    duration: 64,
    initial: snap({ timeOfDay: 'dusty', believers: 'advance', archers: 'descend', quraysh: 'fallBack', cavalry: 'wing', light: 'command', dust: 0.3 }),
    shots: [
      { kind: 'follow', duration: 18, subject: 'cavalry', offset: [38, 22, 34], lookOffset: [0, 1, 0], fov: 50 },
      { kind: 'static', duration: 24, position: [40, { ground: 60 }, -430], target: [-140, 0, -150], fov: 48 },
      { kind: 'static', duration: 24, position: [-95, { ground: 10 }, -335], target: [-170, 2, -225], fov: 50 },
    ],
    events: [
      { at: 2, type: 'cavalry', formation: 'sweep' },
      { at: 2, type: 'audio', cue: 'hooves' },
      { at: 13, type: 'quraysh', formation: 'regroup' },
      { at: 15, type: 'dust', level: 0.85 },
      { at: 15, type: 'audio', cue: 'tumult' },
      { at: 18, type: 'believers', formation: 'disorder' },
      { at: 18, type: 'archers', formation: 'scattered' },
      { at: 22, type: 'cavalry', formation: 'field' },
      { at: 24, type: 'keyVerse', ref: '3:153' },
      { at: 30, type: 'light', state: 'gorge' },
      { at: 34, type: 'believers', formation: 'gorge' },
      { at: 40, type: 'keyVerse', ref: null },
      { at: 44, type: 'keyVerse', ref: '3:144' },
      { at: 60, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 23, 34, 44, 55],
    refs: ['3:153', '3:144'],
    sources: ['ibn-kathir-152', 'ibn-kathir-121', 'bukhari-4043', 'bukhari-4065', 'ibn-kathir-144', 'muslim-1791'],
    exploreSpawn: { x: -105, z: -560, yawDeg: 165 },
  },
  {
    id: 'grief-and-security',
    duration: 64,
    initial: snap({ timeOfDay: 'lateAfternoon', believers: 'gorge', quraysh: 'regroup', cavalry: 'field', light: 'gorge', dust: 0.5 }),
    shots: [
      { kind: 'static', duration: 24, position: [-35, { ground: 10 }, -480], target: [-150, 18, -620], fov: 50 },
      { kind: 'static', duration: 24, position: [-150, { ground: 16 }, -640], target: [-620, 0, 200], fov: 40 },
      {
        kind: 'path',
        duration: 18,
        points: [[-150, { ground: 16 }, -640], [-60, { ground: 90 }, -820]],
        targets: [[-300, 0, 0], [-400, 0, 200]],
        fov: 44,
      },
    ],
    events: [
      { at: 3, type: 'dust', level: 0.12 },
      { at: 8, type: 'keyVerse', ref: '3:139' },
      { at: 20, type: 'keyVerse', ref: null },
      { at: 22, type: 'quraysh', formation: 'depart' },
      { at: 24, type: 'cavalry', formation: 'depart' },
      { at: 26, type: 'audio', cue: 'calm' },
      { at: 44, type: 'keyVerse', ref: '3:155' },
      { at: 60, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 23, 33, 43, 54],
    refs: ['3:153-155', '3:139-142'],
    sources: ['bukhari-4068', 'bukhari-4077', 'ibn-kathir-172'],
    exploreSpawn: { x: -105, z: -560, yawDeg: 165 },
  },
  {
    id: 'the-fallen',
    duration: 60,
    initial: snap({ timeOfDay: 'dusk', believers: 'gathered', light: 'gathered', memorial: 'shown' }),
    shots: [
      {
        kind: 'path',
        duration: 26,
        points: [[M.x + 58, { ground: 9 }, M.z + 44], [M.x + 30, { ground: 5 }, M.z + 22]],
        targets: [[M.x, 1, M.z], [M.x, 1, M.z - 4]],
        fov: 46,
      },
      { kind: 'orbit', duration: 36, center: [M.x, { ground: 1 }, M.z], radius: 46, height: 14, fromDeg: 330, toDeg: 255, fov: 48 },
    ],
    events: [
      { at: 2, type: 'audio', cue: 'calm' },
      { at: 22, type: 'keyVerse', ref: '3:169' },
      { at: 38, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 21, 32, 41, 52],
    refs: ['3:169-171', '3:156-158', '3:168', '3:145'],
    sources: ['bukhari-3039', 'bukhari-4045', 'bukhari-1343', 'abudawud-2520'],
    exploreSpawn: { x: M.x + 20, z: M.z + 30, yawDeg: 34 },
  },
  {
    id: 'hamra-al-asad',
    duration: 62,
    initial: snap({ timeOfDay: 'morning', believers: 'hamra', light: 'hamra', memorial: 'shown' }),
    shots: [
      { kind: 'follow', duration: 34, subject: 'believers', offset: [30, 12, 22], lookOffset: [-6, 1, 4], fov: 50 },
      { kind: 'static', duration: 30, position: [80, { ground: 45 }, 3800], target: [-420, 0, 4040], fov: 44 },
    ],
    events: [
      { at: 22, type: 'keyVerse', ref: '3:172' },
      { at: 34, type: 'keyVerse', ref: '3:173' },
      { at: 50, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 11, 21, 33, 44, 53],
    refs: ['3:172-175'],
    sources: ['bukhari-4077', 'ibn-kathir-172', 'ibn-ishaq', 'bukhari-4563'],
    exploreSpawn: { x: -128, z: 3907, yawDeg: 114 },
  },
  {
    id: 'reflection',
    duration: 66,
    initial: snap({ timeOfDay: 'golden', memorial: 'shown' }),
    shots: [{ kind: 'orbit', duration: 68, center: [B.x, { ground: 0 }, B.z], radius: 660, height: 230, fromDeg: 292, toDeg: 214, fov: 44 }],
    events: [
      { at: 3, type: 'keyVerse', ref: '3:139' },
      { at: 16, type: 'keyVerse', ref: '3:165' },
      { at: 34, type: 'keyVerse', ref: '3:179' },
      { at: 52, type: 'keyVerse', ref: '3:180' },
      { at: 64, type: 'keyVerse', ref: null },
    ],
    narrationTimes: [1.5, 12, 23, 34, 45, 57],
    refs: ['3:139-146', '3:152', '3:159-160', '3:165-166', '3:179-180'],
    sources: ['ibn-kathir-152'],
    exploreSpawn: { x: -200, z: -40, yawDeg: -41 },
  },
];

/** Index of a chapter by id. */
export function chapterIndex(id: ChapterDefinition['id']): number {
  return CHAPTERS.findIndex((c) => c.id === id);
}

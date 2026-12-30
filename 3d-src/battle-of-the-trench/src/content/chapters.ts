/**
 * The guided journey: seven chapters following Quran 33:9–27 (the six stages
 * of the brief, with the end of the threat and its consequences in two parts).
 *
 * Structure only — every caption's text lives in i18n/<lang>/content.ts under
 * the same chapter id and cue key. Environment keyframes drive everything that
 * changes over time (see core/types.ts EnvState); camera keys are in world
 * space (see world/layout.ts for where things are).
 */
import type { ChapterDef, EnvKeyframe, EnvState } from '../core/types';
import { createEnv } from '../core/env';

/** A complete keyframe at t = 0: defaults overridden by the chapter's starting state. */
function start(s: Partial<EnvState>): EnvKeyframe {
  return { t: 0, ...createEnv(), ...s };
}

export const CHAPTERS: readonly ChapterDef[] = [
  // 1 ----------------------------------------------------------------------------
  {
    id: 'threat',
    duration: 98,
    env: [
      start({ sunElevation: 36, sunAzimuth: 165, haze: 0.12, cloud: 0.25, life: 1, strongholds: 1 }),
      { t: 0.7, haze: 0.14 },
      { t: 1, sunElevation: 30, sunAzimuth: 195, haze: 0.2, cloud: 0.3 },
    ],
    camera: [
      // Over the houses around the mosque, past Mount Sal', to the open north and the eastern lava.
      { t: 0, pos: [1190, 130, 1990], look: [990, 0, 1420], fov: 52 },
      { t: 0.22, pos: [1120, 72, 1700], look: [930, 4, 1380], fov: 52 },
      { t: 0.45, pos: [560, 90, 880], look: [-160, 30, 430], fov: 54 },
      { t: 0.72, pos: [90, 34, 20], look: [420, 60, -2400], fov: 50 },
      { t: 1, pos: [640, 46, -90], look: [1420, 0, -270], fov: 50 },
    ],
    cues: [
      { at: 0.5, dur: 11, kind: 'reconstruction', key: 'c1', refs: [] },
      { at: 12, dur: 10, kind: 'quran', key: 'c2', refs: ['33:9'] },
      { at: 23, dur: 12, kind: 'history', key: 'c3', refs: [], cites: ['ibn-ishaq'] },
      { at: 36, dur: 12, kind: 'history', key: 'c4', refs: [], cites: ['ibn-ishaq', 'ibn-kathir'] },
      { at: 49, dur: 11, kind: 'summary', key: 'c5', refs: ['33:20', '33:22'] },
      { at: 61, dur: 11, kind: 'history', key: 'c6', refs: [], cites: ['ibn-ishaq'] },
      { at: 73, dur: 13, kind: 'interpretation', key: 'c7', refs: [], cites: ['samhudi'] },
      { at: 87, dur: 10, kind: 'quran', key: 'c8', refs: ['33:9'] },
    ],
    refs: ['33:9', '33:20', '33:22'],
    reading: [{ surah: 33, from: 9, to: 9 }],
    spawn: { x: 760, z: 1215, yaw: -2.45 },
    focus: ['madinah', 'lava-fields', 'mount-sal', 'palm-groves', 'uhud'],
  },

  // 2 ----------------------------------------------------------------------------
  {
    id: 'preparation',
    duration: 112,
    env: [
      start({ sunElevation: 4, sunAzimuth: 110, haze: 0.18, cloud: 0.35, life: 0.85, diggers: 0, dig: 0, strongholds: 1 }),
      { t: 0.03, diggers: 1 },
      { t: 0.06, dig: 0 },
      { t: 0.52, dig: 0.6 },
      { t: 0.9, dig: 1 },
      { t: 0.93, diggers: 1 },
      { t: 1, sunElevation: 32, sunAzimuth: 160, haze: 0.14, cloud: 0.3, diggers: 0.6, camp: 0.25 },
    ],
    camera: [
      { t: 0, pos: [62, 5.5, -20], look: [-70, 0, -36], fov: 52 },
      { t: 0.18, pos: [44, 4.2, -28], look: [24, -1.5, -43], fov: 48 },
      { t: 0.36, pos: [-236, 6.5, -11], look: [-268, -2, -27], fov: 46 },
      { t: 0.56, pos: [-254, 5.4, -16], look: [-268, -2.5, -27], fov: 44 },
      { t: 0.76, pos: [160, 32, 60], look: [-120, 0, -36], fov: 52 },
      { t: 1, pos: [10, 120, 170], look: [0, 0, -60], fov: 54 },
    ],
    cues: [
      { at: 0.5, dur: 12, kind: 'history', key: 'p1', refs: [], cites: ['waqidi', 'ibn-sad'] },
      { at: 13, dur: 13, kind: 'history', key: 'p2', refs: [], cites: ['bukhari-4099'] },
      { at: 27, dur: 12, kind: 'history', key: 'p3', refs: [], cites: ['bukhari-4100', 'bukhari-4106'] },
      { at: 40, dur: 13, kind: 'history', key: 'p4', refs: [], cites: ['bukhari-4101'] },
      { at: 54, dur: 10, kind: 'reconstruction', key: 'p5', refs: [] },
      { at: 65, dur: 12, kind: 'quran', key: 'p6', refs: ['33:21'] },
      { at: 78, dur: 12, kind: 'reconstruction', key: 'p7', refs: [], cites: ['waqidi'] },
      { at: 91, dur: 12, kind: 'history', key: 'p8', refs: [], cites: ['waqidi', 'ibn-ishaq'] },
    ],
    refs: ['33:21'],
    reading: [{ surah: 33, from: 9, to: 9 }, { surah: 33, from: 21, to: 21 }],
    spawn: { x: 55, z: -12, yaw: Math.PI / 2 },
    focus: ['trench', 'trench-rock', 'trench-earth', 'fortified-houses'],
  },

  // 3 ----------------------------------------------------------------------------
  {
    id: 'clans',
    duration: 106,
    env: [
      start({ sunElevation: 24, sunAzimuth: 215, haze: 0.16, cloud: 0.3, life: 0.85, dig: 1, camp: 0.3, guards: 0, strongholds: 1 }),
      { t: 0.05, approach: 0, camps: 0 },
      { t: 0.2, guards: 0, shelter: 0 },
      { t: 0.5, guards: 1 },
      { t: 0.6, camp: 1 },
      { t: 0.7, shelter: 1, life: 0.3 },
      { t: 0.72, probe: 0 },
      { t: 0.78, approach: 1, camps: 1 },
      { t: 0.8, fires: 0 },
      { t: 0.9, probe: 0.85 },
      { t: 1, sunElevation: -4, sunAzimuth: 248, haze: 0.18, cloud: 0.35, fires: 1, tension: 0.4 },
    ],
    camera: [
      { t: 0, pos: [40, 6.8, -36], look: [-300, 12, -800], fov: 50 },
      { t: 0.24, pos: [-600, 26, -400], look: [-460, 2, -860], fov: 50 },
      { t: 0.44, pos: [300, 24, -500], look: [470, 0, -960], fov: 50 },
      { t: 0.64, pos: [-12, 30, 80], look: [0, 2, -30], fov: 52 },
      { t: 0.86, pos: [110, 5.8, -41], look: [30, -1, -45], fov: 50 },
      { t: 1, pos: [70, 13, -12], look: [-220, 0, -520], fov: 50 },
    ],
    cues: [
      { at: 0.5, dur: 10, kind: 'quran', key: 'k1', refs: ['33:10'] },
      { at: 11, dur: 11, kind: 'history', key: 'k2', refs: ['33:10'], cites: ['bukhari-4103'] },
      { at: 23, dur: 14, kind: 'interpretation', key: 'k3', refs: ['33:10'], cites: ['zamakhshari', 'tabari-tafsir'] },
      { at: 38, dur: 14, kind: 'history', key: 'k4', refs: [], cites: ['ibn-ishaq'] },
      { at: 53, dur: 10, kind: 'reconstruction', key: 'k5', refs: [] },
      { at: 64, dur: 12, kind: 'quran', key: 'k6', refs: ['33:22'] },
      { at: 77, dur: 13, kind: 'history', key: 'k7', refs: [], cites: ['ibn-ishaq'] },
      { at: 91, dur: 13, kind: 'quran', key: 'k8', refs: ['33:22'] },
    ],
    refs: ['33:10', '33:22'],
    reading: [{ surah: 33, from: 9, to: 10 }, { surah: 33, from: 22, to: 22 }],
    spawn: { x: 30, z: -14, yaw: 0 },
    focus: ['the-clans', 'quraysh-camp', 'ghatafan-camp', 'believers-camp', 'mount-sal'],
  },

  // 4 ----------------------------------------------------------------------------
  {
    id: 'trial',
    duration: 122,
    env: [
      start({ sunElevation: -12, sunAzimuth: 270, haze: 0.18, cloud: 0.4, tension: 0.45, life: 0.25, shelter: 1, dig: 1, camp: 1, guards: 1, approach: 1, camps: 1, fires: 1, probe: 0.6, strongholds: 1 }),
      { t: 0.3, leave: 0, probe: 0.2 },
      { t: 0.5, tension: 0.9 },
      { t: 0.85, leave: 1 },
      { t: 1, sunElevation: -14, wind: 0.06, cloud: 0.5 },
    ],
    camera: [
      { t: 0, pos: [-60, 6, -29], look: [-320, 2, -520], fov: 48 },
      { t: 0.18, pos: [-28, 5.5, -26], look: [70, 1.5, -36], fov: 50 },
      { t: 0.34, pos: [330, 38, 330], look: [1500, 4, 1900], fov: 46 },
      { t: 0.5, pos: [128, 7.5, 28], look: [66, 1.5, 8], fov: 48 },
      { t: 0.7, pos: [164, 9.5, 130], look: [106, 2, 58], fov: 48 },
      { t: 0.86, pos: [14, 3.3, -12], look: [-40, 1.5, 30], fov: 50 },
      { t: 1, pos: [0, 5, -20], look: [-380, 0, -600], fov: 48 },
    ],
    cues: [
      { at: 0.5, dur: 13, kind: 'quran', key: 't1', refs: ['33:10'] },
      { at: 14, dur: 10, kind: 'quran', key: 't2', refs: ['33:11'] },
      { at: 25, dur: 14, kind: 'history', key: 't3', refs: [], cites: ['ibn-ishaq', 'ibn-kathir'] },
      { at: 40, dur: 14, kind: 'history', key: 't4', refs: [], cites: ['ibn-ishaq', 'bukhari-4112'] },
      { at: 55, dur: 11, kind: 'quran', key: 't5', refs: ['33:12'] },
      { at: 67, dur: 13, kind: 'quran', key: 't6', refs: ['33:13'] },
      { at: 81, dur: 13, kind: 'summary', key: 't7', refs: ['33:14', '33:15', '33:16', '33:17', '33:18', '33:19', '33:20'] },
      { at: 95, dur: 11, kind: 'reconstruction', key: 't8', refs: [] },
      { at: 107, dur: 13, kind: 'quran', key: 't9', refs: ['33:17'] },
    ],
    refs: ['33:10', '33:11', '33:12', '33:13'],
    reading: [{ surah: 33, from: 10, to: 20 }],
    spawn: { x: -40, z: -18, yaw: 0 },
    focus: ['trench-guard', 'turning-back', 'strongholds', 'believers-camp'],
  },

  // 5 ----------------------------------------------------------------------------
  {
    id: 'wind',
    duration: 106,
    env: [
      start({ sunElevation: -13, sunAzimuth: 280, haze: 0.2, cloud: 0.55, tension: 0.9, life: 0.2, shelter: 1, dig: 1, camp: 1, guards: 1, leave: 1, approach: 1, camps: 1, fires: 1, wind: 0.06, strongholds: 1 }),
      { t: 0.08, wind: 0.08, dust: 0 },
      { t: 0.3, fireOut: 0, collapse: 0 },
      { t: 0.34, wind: 1 },
      { t: 0.45, dust: 0.9 },
      { t: 0.72, fireOut: 1 },
      { t: 0.82, collapse: 1 },
      { t: 1, sunElevation: -11, wind: 0.7, dust: 0.7, cloud: 0.9, tension: 0.75 },
    ],
    camera: [
      { t: 0, pos: [-120, 6.4, -25], look: [-470, 3, -560], fov: 46 },
      { t: 0.2, pos: [-330, 9, -415], look: [-470, 2, -560], fov: 48 },
      { t: 0.42, pos: [-395, 5.5, -495], look: [-470, 2, -570], fov: 50 },
      { t: 0.52, pos: [-20, 24, -480], look: [0, 4, -640], fov: 52 },
      { t: 0.62, pos: [350, 1.5, -600], look: [440, -5.5, -705], fov: 50 },
      { t: 0.8, pos: [-150, 40, -300], look: [-420, 8, -560], fov: 54 },
      { t: 1, pos: [-40, 6, -4], look: [-320, 2, -520], fov: 48 },
    ],
    cues: [
      { at: 0.5, dur: 11, kind: 'quran', key: 'w1', refs: ['33:9'] },
      { at: 12, dur: 14, kind: 'history', key: 'w2', refs: [], cites: ['ibn-ishaq'] },
      { at: 27, dur: 13, kind: 'history', key: 'w3', refs: [], cites: ['muslim-1788'] },
      { at: 41, dur: 11, kind: 'history', key: 'w4', refs: [], cites: ['bukhari-1035', 'bukhari-4105'] },
      { at: 53, dur: 13, kind: 'interpretation', key: 'w5', refs: ['33:9'], cites: ['tabari-tafsir', 'ibn-kathir'] },
      { at: 67, dur: 12, kind: 'reconstruction', key: 'w6', refs: [] },
      { at: 80, dur: 12, kind: 'history', key: 'w7', refs: [], cites: ['ibn-ishaq'] },
      { at: 93, dur: 11, kind: 'quran', key: 'w8', refs: ['33:9'] },
    ],
    refs: ['33:9'],
    reading: [{ surah: 33, from: 9, to: 9 }],
    spawn: { x: -360, z: -480, yaw: 0.94 },
    focus: ['the-wind', 'unseen-hosts', 'quraysh-camp', 'ghatafan-camp'],
  },

  // 6 ----------------------------------------------------------------------------
  {
    id: 'withdrawal',
    duration: 102,
    env: [
      start({ sunElevation: -10, sunAzimuth: 95, haze: 0.2, cloud: 0.7, tension: 0.7, life: 0.2, shelter: 1, dig: 1, camp: 1, guards: 1, leave: 1, approach: 1, camps: 1, fires: 1, wind: 0.6, dust: 0.6, collapse: 1, fireOut: 1, strongholds: 1 }),
      { t: 0.05, withdraw: 0 },
      { t: 0.4, remains: 0 },
      { t: 0.3, cloud: 0.5, tension: 0.4 },
      { t: 0.5, wind: 0.15, dust: 0.12 },
      { t: 0.65, withdraw: 1 },
      { t: 0.75, remains: 1 },
      { t: 1, sunElevation: 14, sunAzimuth: 110, haze: 0.12, cloud: 0.3, tension: 0.1, fires: 0.2, guards: 0.6, wind: 0.08, dust: 0.04 },
    ],
    camera: [
      { t: 0, pos: [-80, 6.6, -28], look: [-600, 8, -820], fov: 48 },
      { t: 0.28, pos: [-380, 26, -700], look: [-540, 0, -1180], fov: 50 },
      { t: 0.52, pos: [380, 15, -780], look: [580, -4, -1260], fov: 50 },
      { t: 0.76, pos: [-60, 32, -300], look: [-320, 0, -560], fov: 52 },
      { t: 1, pos: [40, 18, 70], look: [0, 0, -60], fov: 54 },
    ],
    cues: [
      { at: 0.5, dur: 12, kind: 'quran', key: 'r1', refs: ['33:25'] },
      { at: 13, dur: 11, kind: 'quran', key: 'r2', refs: ['33:25'] },
      { at: 25, dur: 12, kind: 'summary', key: 'r3', refs: ['33:25'] },
      { at: 38, dur: 12, kind: 'history', key: 'r4', refs: [], cites: ['bukhari-4110'] },
      { at: 51, dur: 14, kind: 'quran', key: 'r5', refs: ['33:23'] },
      { at: 66, dur: 12, kind: 'quran', key: 'r6', refs: ['33:24'] },
      { at: 79, dur: 10, kind: 'quran', key: 'r7', refs: ['33:20'] },
      { at: 90, dur: 11, kind: 'reconstruction', key: 'r8', refs: [] },
    ],
    refs: ['33:25', '33:23', '33:24'],
    reading: [{ surah: 33, from: 20, to: 25 }],
    spawn: { x: -40, z: -20, yaw: 0.3 },
    focus: ['the-clans', 'quraysh-camp', 'ghatafan-camp', 'trench'],
  },

  // 7 ----------------------------------------------------------------------------
  {
    id: 'strongholds',
    duration: 102,
    env: [
      start({ sunElevation: 20, sunAzimuth: 130, haze: 0.12, cloud: 0.25, tension: 0.15, life: 0.35, shelter: 1, dig: 1, camp: 1, guards: 0.3, leave: 1, approach: 1, camps: 1, withdraw: 1, remains: 1, collapse: 1, fireOut: 1, strongholds: 1 }),
      { t: 0.3, strongholds: 1, strongholdsOpen: 0 },
      { t: 0.5, strongholds: 0 },
      { t: 0.58, strongholdsOpen: 1 },
      { t: 0.62, shelter: 1, camp: 1, guards: 0.3 },
      { t: 0.9, shelter: 0, life: 1, camp: 0, guards: 0 },
      { t: 1, sunElevation: 38, sunAzimuth: 170, tension: 0 },
    ],
    camera: [
      // Over the houses of the quarter, and down before the gate; up again the same way.
      { t: 0, pos: [3700, 48, 3250], look: [3940, 14, 3400], fov: 50 },
      { t: 0.13, pos: [3795, 38, 3372], look: [3920, 13, 3405], fov: 49 },
      { t: 0.25, pos: [3855, 17.5, 3424], look: [3897, 14, 3415], fov: 48 },
      { t: 0.46, pos: [3866, 16.6, 3416.5], look: [3915, 15.5, 3411], fov: 48 },
      { t: 0.54, pos: [3816, 36, 3428], look: [3790, 14, 3280], fov: 50 },
      // From high over the lava, across the whole oasis to Mount Sal' and Uhud.
      { t: 0.7, pos: [3860, 90, 3560], look: [3100, 10, 2900], fov: 52 },
      { t: 1, pos: [4180, 270, 3920], look: [1000, 0, 1100], fov: 54 },
    ],
    cues: [
      { at: 0.5, dur: 12, kind: 'reconstruction', key: 's1', refs: [] },
      { at: 13, dur: 12, kind: 'quran', key: 's2', refs: ['33:26'] },
      { at: 26, dur: 14, kind: 'history', key: 's3', refs: ['33:26'], cites: ['bukhari-4122', 'ibn-ishaq'] },
      { at: 41, dur: 9, kind: 'quran', key: 's4', refs: ['33:26'] },
      { at: 51, dur: 15, kind: 'history', key: 's5', refs: ['33:26'], cites: ['bukhari-3043', 'bukhari-4121', 'ibn-ishaq'] },
      { at: 67, dur: 12, kind: 'quran', key: 's6', refs: ['33:27'] },
      { at: 80, dur: 12, kind: 'interpretation', key: 's7', refs: ['33:27'], cites: ['tabari-tafsir'] },
      { at: 93, dur: 9, kind: 'quran', key: 's8', refs: ['33:27'] },
    ],
    refs: ['33:26', '33:27'],
    reading: [{ surah: 33, from: 26, to: 27 }],
    spawn: { x: 3855, z: 3423, yaw: -Math.PI / 2 },
    focus: ['strongholds', 'palm-groves', 'madinah'],
  },
];

/**
 * Narrative chapters — language-independent structure.
 * Text for each cue lives in src/i18n/<lang>/content.ts under the same key.
 *
 * Rules (enforced by tests/content.test.ts):
 *   - Every chapter's first env keyframe (t = 0) is complete, and equals the
 *     final state of the previous chapter, so guided playback is continuous.
 *   - Every verse reference exists in the bundled, verified Quran data.
 *   - 'quran' cues show a verbatim excerpt of the sourced translation of refs[0].
 *
 * The sun's azimuth keeps increasing through the days and nights (it is used
 * through sin/cos), so the passing of time is continuous.
 */
import type { ChapterDef, EnvState, NarrationCue, SourceKind, VerseKey } from '../core/types';
import { CAMEL_STOPS } from '../world/layout';

/** The settlement on an ordinary morning. */
export const MORNING: EnvState = {
  sunElevation: 28,
  sunAzimuth: 105,
  haze: 0.18,
  dread: 0,
  quake: 0,
  blast: 0,
  ruin: 0,
  life: 1,
  crowd: 0,
  parties: 0,
  camel: 0,
  camelPath: 0,
  camelDrink: 0,
  camelGraze: 0,
  camelFall: 0,
  waterDay: 0,
  plot: 0,
  exodus: 0,
  warningDay: 0,
  dust: 0,
};

const TROUGH = CAMEL_STOPS.trough;
const PASTURE = CAMEL_STOPS.pasture;
const ATTACK = CAMEL_STOPS.attack;

function c(at: number, dur: number, kind: SourceKind, key: string, refs: VerseKey[] = []): NarrationCue {
  return { at, dur, kind, key, refs };
}

// Ends of chapters (the next chapter's t = 0 keyframe).
const END_SETTLEMENT: EnvState = { ...MORNING, sunElevation: 44, sunAzimuth: 140 };
const END_MESSAGE: EnvState = { ...END_SETTLEMENT, crowd: 1, sunElevation: 40, sunAzimuth: 200 };
const END_RESPONSE: EnvState = { ...END_MESSAGE, parties: 1, sunElevation: 27, sunAzimuth: 240 };
const END_SIGN: EnvState = { ...END_RESPONSE, camel: 1, camelPath: 22, crowd: 0.55, parties: 0.35, sunElevation: 19, sunAzimuth: 250 };
const END_WATER: EnvState = {
  ...END_SIGN,
  crowd: 0,
  parties: 0,
  camelPath: PASTURE,
  camelGraze: 1,
  waterDay: -1,
  sunElevation: 24,
  sunAzimuth: 470,
};
const END_ATTACK: EnvState = {
  ...END_WATER,
  camel: 0,
  camelPath: ATTACK,
  camelGraze: 1,
  camelFall: 1,
  waterDay: 0,
  plot: 1,
  haze: 0.3,
  sunElevation: 38,
  sunAzimuth: 520,
};
const END_WARNING: EnvState = { ...END_ATTACK, warningDay: 3, life: 0.85, dread: 0.45, haze: 0.2, sunElevation: -14, sunAzimuth: 1470 };
const END_PUNISHMENT: EnvState = {
  ...END_WARNING,
  exodus: 1,
  dread: 0.3,
  blast: 1,
  quake: 0,
  ruin: 1,
  life: 0,
  dust: 0.75,
  haze: 0.45,
  sunElevation: 5,
  sunAzimuth: 1515,
};
const END_AFTERMATH: EnvState = { ...END_PUNISHMENT, dread: 0, dust: 0.15, haze: 0.22, sunElevation: 26, sunAzimuth: 1560 };

export const CHAPTERS: readonly ChapterDef[] = [
  // 1 ─────────────────────────────────────────────────────────────────────
  {
    id: 'settlement',
    duration: 60,
    env: [{ t: 0, ...MORNING }, { t: 1, sunElevation: 44, sunAzimuth: 140 }],
    camera: [
      { t: 0, pos: [190, 75, 270], look: [0, 10, -60] },
      { t: 0.25, pos: [112, 22, 150], look: [40, 6, 40] },
      // Over the palm crowns and past the house on the way to the rock.
      { t: 0.5, pos: [64, 12, 44], look: [0, 4, -10] },
      { t: 0.76, pos: [-8, 8.5, -40], look: [-38, 12, -126] },
      { t: 1, pos: [-33, 3.6, -100], look: [-37, 6, -127] },
    ],
    cues: [
      c(2, 8, 'reconstruction', 's1'),
      c(11, 7, 'quran', 's2', ['7:74']),
      c(19, 6, 'quran', 's3', ['26:147']),
      c(26, 7, 'quran', 's4', ['26:148']),
      c(34, 6, 'quran', 's5', ['89:9']),
      c(41, 8, 'quran', 's6', ['15:82']),
      c(50, 9, 'interpretation', 's7', ['15:80']),
    ],
    refs: ['7:74', '15:82', '26:146', '26:147', '26:148', '26:149', '89:9'],
    reading: [
      { surah: 7, from: 74, to: 74 },
      { surah: 26, from: 141, to: 149 },
      { surah: 15, from: 80, to: 84 },
      { surah: 89, from: 9, to: 9 },
    ],
    spawn: { x: 22, z: 40, yaw: 0.32 },
    focus: ['dwellings', 'castles', 'gardens', 'rocks', 'room', 'well'],
  },

  // 2 ─────────────────────────────────────────────────────────────────────
  {
    id: 'message',
    duration: 62,
    env: [
      { t: 0, ...END_SETTLEMENT },
      { t: 0.12, crowd: 0 },
      { t: 0.45, crowd: 1 },
      { t: 1, sunElevation: 40, sunAzimuth: 200 },
    ],
    camera: [
      { t: 0, pos: [-33, 3.6, -100], look: [-37, 6, -127] },
      { t: 0.22, pos: [-12, 14, -58], look: [0, 2, -10] },
      { t: 0.5, pos: [22, 6, 18], look: [0, 1.5, -8] },
      { t: 0.78, pos: [-18, 4.5, 6], look: [0, 1.5, -10] },
      { t: 1, pos: [0, 3.2, 14], look: [0, 2, -14] },
    ],
    cues: [
      c(2, 9, 'quran', 'm1', ['7:73']),
      c(12, 9, 'quran', 'm2', ['11:61']),
      c(22, 7, 'quran', 'm3', ['26:146']),
      c(30, 7, 'quran', 'm4', ['26:149']),
      c(38, 7, 'quran', 'm5', ['26:145']),
      c(46, 7, 'quran', 'm6', ['7:74']),
      c(54, 7, 'reconstruction', 'm7'),
    ],
    refs: ['7:73', '11:61', '26:142', '26:143', '26:144', '26:145', '26:146', '26:149', '27:45'],
    reading: [
      { surah: 7, from: 73, to: 74 },
      { surah: 11, from: 61, to: 61 },
      { surah: 26, from: 141, to: 152 },
      { surah: 27, from: 45, to: 46 },
    ],
    spawn: { x: 8, z: 24, yaw: 0 },
    focus: ['square', 'people', 'dwellings'],
  },

  // 3 ─────────────────────────────────────────────────────────────────────
  {
    id: 'response',
    duration: 60,
    env: [
      { t: 0, ...END_MESSAGE },
      { t: 0.12, parties: 0 },
      { t: 0.38, parties: 1 },
      { t: 1, sunElevation: 27, sunAzimuth: 240 },
    ],
    camera: [
      { t: 0, pos: [0, 3.2, 14], look: [0, 2, -14] },
      { t: 0.35, pos: [0, 10, 24], look: [0, 1, -3] },
      { t: 0.7, pos: [-15, 3, -2], look: [8, 1.6, -3] },
      { t: 1, pos: [16, 3.5, -16], look: [-6, 1.6, 0] },
    ],
    cues: [
      c(2, 7, 'summary', 'r1', ['27:45']),
      c(10, 11, 'quran', 'r2', ['7:75']),
      c(22, 6, 'quran', 'r3', ['7:76']),
      c(29, 8, 'quran', 'r4', ['11:62']),
      c(38, 6, 'quran', 'r5', ['54:24']),
      c(45, 6, 'quran', 'r6', ['26:154']),
      c(52, 7, 'reconstruction', 'r7'),
    ],
    refs: ['7:75', '7:76', '11:62', '26:153', '26:154', '27:45', '27:47', '54:23', '54:24', '54:25'],
    reading: [
      { surah: 7, from: 75, to: 76 },
      { surah: 11, from: 62, to: 63 },
      { surah: 26, from: 153, to: 154 },
      { surah: 27, from: 45, to: 47 },
      { surah: 54, from: 23, to: 26 },
    ],
    spawn: { x: 12, z: 12, yaw: 0.6 },
    focus: ['people', 'square'],
  },

  // 4 ─────────────────────────────────────────────────────────────────────
  {
    id: 'sign',
    duration: 60,
    env: [
      { t: 0, ...END_RESPONSE },
      { t: 0.1, camel: 0 },
      { t: 0.2, camel: 1 },
      { t: 0.22, parties: 1 },
      { t: 0.34, parties: 0.35 },
      { t: 0.7, camelPath: 0 },
      { t: 0.78, camelPath: 3 },
      { t: 0.85, crowd: 1 },
      { t: 0.92, camelPath: 16 },
      { t: 1, camelPath: 22, crowd: 0.55, sunElevation: 19, sunAzimuth: 250 },
    ],
    camera: [
      { t: 0, pos: [16, 3.5, -16], look: [-6, 1.6, 0] },
      { t: 0.22, pos: [14, 2.6, 10], look: [-6, 1.8, -3] },
      // Around her left side (camel space: +x is her left, +z her heading), never through her.
      { t: 0.42, pos: [5.5, 2.1, 6.5], space: 'camel', look: [0, 1.7, 0.6] },
      { t: 0.6, pos: [7.5, 1.8, 0.5], space: 'camel', look: [0, 1.6, 0.3] },
      { t: 0.78, pos: [5.5, 2.4, -6], space: 'camel', look: [0, 1.6, 1] },
      { t: 1, pos: [-6, 4.5, -10], space: 'camel', look: [0, 1.5, 3] },
    ],
    cues: [
      c(2, 9, 'reconstruction', 'n1'),
      c(12, 10, 'quran', 'n2', ['7:73']),
      c(23, 8, 'quran', 'n3', ['54:27']),
      c(32, 8, 'interpretation', 'n4', ['7:73']),
      c(41, 7, 'quran', 'n5', ['11:64']),
      c(50, 8, 'reconstruction', 'n6'),
    ],
    refs: ['7:73', '11:64', '54:27', '26:154', '26:155'],
    reading: [
      { surah: 7, from: 73, to: 73 },
      { surah: 11, from: 64, to: 64 },
      { surah: 26, from: 154, to: 156 },
      { surah: 54, from: 27, to: 28 },
      { surah: 91, from: 13, to: 13 },
    ],
    spawn: { x: 6, z: 10, yaw: 0.75 },
    focus: ['she-camel', 'square', 'people'],
  },

  // 5 ─────────────────────────────────────────────────────────────────────
  {
    id: 'water',
    duration: 80,
    env: [
      { t: 0, ...END_SIGN },
      { t: 0.04, camelPath: 24 },
      { t: 0.08, crowd: 0, parties: 0, waterDay: 0 },
      { t: 0.14, waterDay: 1 },
      { t: 0.22, camelPath: 46 },
      { t: 0.3, camelPath: TROUGH, camelDrink: 0, sunElevation: 12, sunAzimuth: 262 },
      { t: 0.34, camelDrink: 1 },
      { t: 0.5, camelDrink: 1, sunElevation: -2, sunAzimuth: 285 },
      { t: 0.54, camelDrink: 0, camel: 1 },
      { t: 0.55, waterDay: 1 },
      { t: 0.58, camel: 0, camelPath: TROUGH, sunElevation: -12, sunAzimuth: 320 },
      { t: 0.66, camelPath: PASTURE, sunElevation: -10, sunAzimuth: 400 },
      { t: 0.68, camel: 0 },
      { t: 0.7, waterDay: -1 },
      { t: 0.74, camel: 1, camelGraze: 0, sunElevation: 3, sunAzimuth: 430 },
      { t: 0.8, camelGraze: 1 },
      { t: 1, sunElevation: 24, sunAzimuth: 470 },
    ],
    camera: [
      { t: 0, pos: [-6, 4.5, -10], space: 'camel', look: [0, 1.5, 3] },
      { t: 0.14, pos: [5, 2.6, -6], space: 'camel', look: [0, 1.3, 4] },
      { t: 0.32, pos: [39.5, 2.1, 21], look: [34, 0.9, 15.6] },
      { t: 0.44, pos: [60, 6.5, 40], look: [34, 1, 18] },
      { t: 0.56, pos: [20, 7, 42], look: [34, 9, 0] },
      { t: 0.68, pos: [62, 14, 62], look: [34, 1, 22] },
      // Over the crowns of the palms and acacias, then down to her at the pasture.
      { t: 0.77, pos: [113, 17.5, 59], look: [111, 0, 1] },
      { t: 0.86, pos: [150, 3.8, 57], look: [161, 1.2, 44] },
      { t: 1, pos: [148, 3.4, 52], look: [161.5, 1, 44] },
    ],
    cues: [
      c(2, 9, 'quran', 'w1', ['26:155']),
      c(12, 8, 'quran', 'w2', ['54:28']),
      c(21, 7, 'quran', 'w3', ['91:13']),
      c(29, 8, 'quran', 'w4', ['26:156']),
      c(38, 10, 'interpretation', 'w5', ['26:155']),
      c(49, 9, 'reconstruction', 'w6'),
      c(59, 10, 'interpretation', 'w7', ['26:155']),
      c(70, 8, 'quran', 'w8', ['7:73']),
    ],
    refs: ['26:155', '26:156', '54:28', '91:13', '7:73'],
    reading: [
      { surah: 26, from: 155, to: 156 },
      { surah: 54, from: 27, to: 28 },
      { surah: 91, from: 11, to: 13 },
    ],
    spawn: { x: 44, z: 30, yaw: 0.62 },
    focus: ['well', 'she-camel', 'people', 'gardens'],
  },

  // 6 ─────────────────────────────────────────────────────────────────────
  {
    id: 'attack',
    duration: 62,
    sensitive: true,
    env: [
      { t: 0, ...END_WATER },
      { t: 0.05, plot: 0 },
      { t: 0.08, camelGraze: 1 },
      { t: 0.12, camelGraze: 0 },
      { t: 0.1, camelPath: PASTURE },
      { t: 0.3, camelPath: ATTACK },
      { t: 0.2, waterDay: -1 },
      { t: 0.32, camelGraze: 0 },
      { t: 0.38, camelGraze: 1 },
      { t: 0.4, waterDay: 0 },
      { t: 0.5, plot: 0.55 },
      { t: 0.56, camelFall: 0 },
      { t: 0.62, plot: 0.62 },
      { t: 0.78, camelFall: 1 },
      { t: 0.84, camel: 1 },
      { t: 0.9, plot: 0.95 },
      { t: 0.98, camel: 0 },
      { t: 1, plot: 1, haze: 0.3, sunElevation: 38, sunAzimuth: 520 },
    ],
    // Seen from the open ground to the north-west, against the low sun: silhouettes, no detail.
    camera: [
      { t: 0, pos: [148, 3.4, 52], look: [161.5, 1, 44] },
      { t: 0.22, pos: [141, 7, 22], look: [176, 1.5, 55], fov: 45 },
      { t: 0.5, pos: [145, 8, 16], look: [175, 1.3, 50], fov: 40 },
      { t: 0.8, pos: [143, 9.5, 13], look: [174, 1, 48], fov: 40 },
      { t: 1, pos: [133, 16, 6], look: [168, 2, 45] },
    ],
    // When the viewer chooses not to watch: the camera turns to the rocks and the sky.
    cameraGentle: [
      { t: 0, pos: [148, 3.4, 52], look: [161.5, 1, 44] },
      { t: 0.22, pos: [141, 7, 22], look: [176, 1.5, 55], fov: 45 },
      { t: 0.38, pos: [140, 8, 18], look: [250, 60, -110] },
      { t: 0.9, pos: [136, 11, 12], look: [270, 75, -130] },
      { t: 1, pos: [133, 16, 6], look: [168, 2, 45] },
    ],
    cues: [
      c(2, 9, 'reconstruction', 'a1'),
      c(12, 7, 'quran', 'a2', ['27:48']),
      c(20, 5, 'quran', 'a3', ['91:12']),
      c(26, 7, 'quran', 'a4', ['54:29']),
      c(34, 8, 'quran', 'a5', ['7:77']),
      c(43, 6, 'quran', 'a6', ['26:157']),
      c(50, 10, 'interpretation', 'a7', ['27:48']),
    ],
    refs: ['7:77', '11:65', '26:157', '27:48', '54:29', '91:12', '91:14'],
    reading: [
      { surah: 7, from: 77, to: 77 },
      { surah: 11, from: 65, to: 65 },
      { surah: 26, from: 157, to: 157 },
      { surah: 27, from: 48, to: 48 },
      { surah: 54, from: 29, to: 29 },
      { surah: 91, from: 11, to: 14 },
    ],
    spawn: { x: 146, z: 22, yaw: -2.4 },
    focus: ['pasture', 'she-camel', 'people'],
  },

  // 7 ─────────────────────────────────────────────────────────────────────
  {
    id: 'warning',
    duration: 72,
    env: [
      { t: 0, ...END_ATTACK },
      { t: 0.04, warningDay: 1 },
      { t: 0.12, sunElevation: -2, sunAzimuth: 645 },
      { t: 0.2, sunElevation: -14, sunAzimuth: 720 },
      { t: 0.26, warningDay: 1 },
      { t: 0.28, sunElevation: 2, sunAzimuth: 795 },
      { t: 0.3, warningDay: 2 },
      { t: 0.38, sunElevation: 55, sunAzimuth: 900 },
      { t: 0.48, sunElevation: -2, sunAzimuth: 1005 },
      { t: 0.56, sunElevation: -14, sunAzimuth: 1080 },
      { t: 0.62, warningDay: 2 },
      { t: 0.64, sunElevation: 2, sunAzimuth: 1155 },
      { t: 0.66, warningDay: 3 },
      { t: 0.74, sunElevation: 55, sunAzimuth: 1260 },
      { t: 0.8, dread: 0, life: 1 },
      { t: 0.84, sunElevation: -2, sunAzimuth: 1365, haze: 0.3 },
      { t: 0.92, sunElevation: -13, sunAzimuth: 1440 },
      { t: 1, sunElevation: -14, sunAzimuth: 1470, dread: 0.45, life: 0.85, haze: 0.2, warningDay: 3 },
    ],
    camera: [
      { t: 0, pos: [133, 16, 6], look: [168, 2, 45] },
      { t: 0.2, pos: [80, 45, 130], look: [-20, 10, -80] },
      { t: 0.5, pos: [120, 35, 60], look: [-30, 10, -60] },
      { t: 0.8, pos: [60, 30, 110], look: [-30, 12, -110] },
      { t: 1, pos: [40, 26, 80], look: [-30, 10, -110] },
    ],
    cues: [
      c(2, 9, 'quran', 'h1', ['7:77']),
      c(12, 9, 'quran', 'h2', ['11:65']),
      c(22, 6, 'quran', 'h3', ['51:43']),
      c(29, 10, 'summary', 'h4', ['11:65']),
      c(40, 9, 'quran', 'h5', ['27:49']),
      c(50, 7, 'quran', 'h6', ['27:50']),
      c(58, 9, 'reconstruction', 'h7'),
    ],
    refs: ['7:77', '11:65', '27:49', '27:50', '51:43'],
    reading: [
      { surah: 7, from: 77, to: 77 },
      { surah: 11, from: 65, to: 65 },
      { surah: 27, from: 49, to: 50 },
      { surah: 51, from: 43, to: 43 },
    ],
    spawn: { x: 6, z: 16, yaw: 0.15 },
    focus: ['dwellings', 'square', 'castles'],
  },

  // 8 ─────────────────────────────────────────────────────────────────────
  {
    id: 'punishment',
    duration: 76,
    env: [
      { t: 0, ...END_WARNING },
      { t: 0.02, exodus: 0 },
      { t: 0.15, dread: 0.45 },
      { t: 0.4, exodus: 1 },
      { t: 0.42, dread: 1, sunElevation: -9 },
      { t: 0.44, blast: 0, quake: 0, life: 0.85 },
      { t: 0.46, dust: 0 },
      { t: 0.47, quake: 1, life: 0, ruin: 0 },
      { t: 0.6, quake: 0.8, haze: 0.6 },
      { t: 0.62, blast: 1, dust: 1 },
      { t: 0.7, ruin: 1, sunElevation: -3 },
      { t: 0.72, quake: 0 },
      { t: 0.8, dread: 0.55 },
      { t: 1, dread: 0.3, dust: 0.75, haze: 0.45, sunElevation: 5, sunAzimuth: 1515 },
    ],
    camera: [
      { t: 0, pos: [40, 26, 80], look: [-30, 10, -110] },
      // Low along the road, so the small group is seen against the night sky as it leaves.
      { t: 0.12, pos: [-1.5, 1.8, 6], look: [-6, 2.4, 60] },
      { t: 0.32, pos: [-2.5, 2.4, 18], look: [-7, 2.6, 90] },
      { t: 0.43, pos: [20, 6, 12], look: [-30, 16, -118] },
      { t: 0.56, pos: [16, 5.5, 8], look: [-25, 12, -100] },
      { t: 0.74, pos: [36, 9, 26], look: [-15, 5, -40] },
      { t: 1, pos: [60, 18, 60], look: [0, 4, -20] },
    ],
    cues: [
      c(2, 9, 'quran', 'p0', ['11:66']),
      c(12, 7, 'reconstruction', 'p1'),
      c(20, 8, 'quran', 'p2', ['15:83']),
      // The Cry (boom and flash) lands at t ≈ 0.47 (≈ 35.6 s), while this caption is shown.
      c(32, 7, 'quran', 'p3', ['11:67']),
      c(40, 5, 'quran', 'p4', ['7:78']),
      c(46, 5, 'quran', 'p5', ['54:31']),
      c(52, 8, 'quran', 'p6', ['41:17']),
      c(61, 9, 'interpretation', 'p7', ['11:67', '7:78', '41:17', '69:5']),
      c(70, 6, 'reconstruction', 'p8'),
    ],
    refs: ['7:78', '11:66', '11:67', '15:83', '41:17', '51:44', '54:31', '69:5'],
    reading: [
      { surah: 7, from: 78, to: 78 },
      { surah: 11, from: 66, to: 67 },
      { surah: 15, from: 83, to: 84 },
      { surah: 41, from: 17, to: 18 },
      { surah: 51, from: 44, to: 45 },
      { surah: 54, from: 31, to: 31 },
      { surah: 69, from: 4, to: 5 },
    ],
    spawn: { x: 10, z: 30, yaw: 0.2 },
    focus: ['the-cry', 'deliverance', 'dwellings', 'castles'],
  },

  // 9 ─────────────────────────────────────────────────────────────────────
  {
    id: 'aftermath',
    duration: 62,
    env: [{ t: 0, ...END_PUNISHMENT }, { t: 1, dread: 0, dust: 0.15, haze: 0.22, sunElevation: 26, sunAzimuth: 1560 }],
    camera: [
      { t: 0, pos: [60, 18, 60], look: [0, 4, -20] },
      { t: 0.28, pos: [-28, 3, 10], look: [-44, 2, -8] },
      { t: 0.56, pos: [40, 2.5, 22.5], look: [34, 0.6, 16] },
      { t: 0.84, pos: [-35, 2.6, -104], look: [-37, 4, -127] },
      { t: 1, pos: [-36.5, 2.2, -112], look: [-37, 2.4, -127] },
    ],
    cues: [
      c(2, 7, 'quran', 'f1', ['7:78']),
      c(10, 6, 'quran', 'f2', ['11:68']),
      c(17, 8, 'quran', 'f3', ['27:52']),
      c(26, 7, 'quran', 'f4', ['15:84']),
      c(34, 10, 'quran', 'f5', ['7:79']),
      c(45, 8, 'quran', 'f6', ['54:31']),
      c(54, 7, 'reconstruction', 'f7'),
    ],
    refs: ['7:78', '7:79', '11:67', '11:68', '15:84', '27:52', '54:31'],
    reading: [
      { surah: 7, from: 78, to: 79 },
      { surah: 11, from: 67, to: 68 },
      { surah: 15, from: 83, to: 84 },
      { surah: 27, from: 51, to: 53 },
      { surah: 54, from: 31, to: 31 },
    ],
    spawn: { x: -20, z: 8, yaw: 1.04 },
    focus: ['ruins', 'well', 'dwellings', 'room', 'fold'],
  },

  // 10 ────────────────────────────────────────────────────────────────────
  {
    id: 'review',
    duration: 56,
    env: [{ t: 0, ...END_AFTERMATH }, { t: 1, dust: 0.08, haze: 0.18, sunElevation: 14, sunAzimuth: 1700 }],
    camera: [
      { t: 0, pos: [-36.5, 2.2, -112], look: [-37, 2.4, -127] },
      { t: 0.35, pos: [60, 60, 120], look: [0, 0, -50] },
      { t: 0.7, pos: [240, 90, 40], look: [0, 10, -40] },
      { t: 1, pos: [210, 120, 270], look: [0, 0, -40] },
    ],
    cues: [
      c(2, 8, 'quran', 'v1', ['26:158']),
      c(11, 8, 'quran', 'v2', ['27:52']),
      c(20, 6, 'quran', 'v3', ['27:53']),
      c(27, 8, 'quran', 'v4', ['91:14']),
      c(36, 5, 'quran', 'v5', ['91:15']),
      c(42, 6, 'quran', 'v6', ['26:159']),
      c(49, 6, 'interpretation', 'v7'),
    ],
    refs: ['26:158', '26:159', '27:52', '27:53', '91:14', '91:15'],
    reading: [
      { surah: 26, from: 158, to: 159 },
      { surah: 27, from: 52, to: 53 },
      { surah: 91, from: 11, to: 15 },
    ],
    spawn: { x: 30, z: 40, yaw: 0.4 },
    focus: ['ruins', 'dwellings', 'deliverance', 'the-cry'],
  },
];

/** Index of the chapter that shows the attack on the she-camel. */
export const ATTACK_CHAPTER = CHAPTERS.findIndex((ch) => ch.id === 'attack');

/** Final environments, exported for tests. */
export const CHAPTER_ENDS = {
  settlement: END_SETTLEMENT,
  message: END_MESSAGE,
  response: END_RESPONSE,
  sign: END_SIGN,
  water: END_WATER,
  attack: END_ATTACK,
  warning: END_WARNING,
  punishment: END_PUNISHMENT,
  aftermath: END_AFTERMATH,
} as const;

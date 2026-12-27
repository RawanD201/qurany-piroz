/**
 * Narrative chapters — language-independent structure.
 * Text for each cue lives in src/i18n/<lang>/content.ts under the same key.
 *
 * The eight chapters follow the five stages of the account:
 *   circumstances (1) · the believers' movement (2) · the forces approach (3, 4)
 *   · the battle and the Quranic account of divine support (5, 6)
 *   · the outcome and reflection (7, 8).
 *
 * Rules (enforced by tests/content.test.ts):
 *   - Every chapter's first env keyframe (t = 0) is complete, and equals the
 *     final state of the previous chapter, so guided playback is continuous.
 *   - Every verse reference exists in the bundled, verified Quran data.
 *   - 'quran' cues show a verbatim excerpt of the sourced translation of refs[0].
 *   - 'history' and 'interpretation' cues name their sources.
 *
 * The sun's azimuth keeps increasing through the day, the night and the next
 * day (it is used through sin/cos), so the passing of time is continuous.
 */
import type { ChapterDef, EnvState, NarrationCue, SourceId, SourceKind, VerseKey } from '../core/types';

/** An afternoon in the valley before anyone arrives; the caravan on the coastal route. */
export const START: EnvState = {
  sunElevation: 42,
  sunAzimuth: 200,
  haze: 0.16,
  cloud: 0,
  rain: 0,
  wet: 0,
  caravan: 1,
  caravanPath: 2300,
  march: 0,
  camp: 0,
  qMarch: 0,
  qCamp: 0,
  fires: 0,
  rest: 0,
  ranks: 0,
  advance: 0,
  clash: 0,
  rout: 0,
  gather: 0,
  light: 0,
  support: 0,
  dust: 0,
};

function c(at: number, dur: number, kind: SourceKind, key: string, refs: VerseKey[] = [], sources?: SourceId[]): NarrationCue {
  return sources ? { at, dur, kind, key, refs, sources } : { at, dur, kind, key, refs };
}

// Ends of chapters (the next chapter's t = 0 keyframe).
const END_CIRCUMSTANCES: EnvState = { ...START, sunElevation: 34, sunAzimuth: 226, caravanPath: 2420 };
const END_DEPARTURE: EnvState = { ...END_CIRCUMSTANCES, march: 0.42, qMarch: 0.3, caravanPath: 2540, sunElevation: 21, sunAzimuth: 246, light: 1 };
const END_APPROACH: EnvState = {
  ...END_DEPARTURE,
  march: 1,
  camp: 1,
  qMarch: 1,
  qCamp: 1,
  caravan: 0,
  caravanPath: 2600,
  fires: 1,
  light: 0,
  haze: 0.2,
  sunElevation: -7,
  sunAzimuth: 283,
};
const END_NIGHT: EnvState = { ...END_APPROACH, cloud: 0.5, rain: 0, wet: 1, rest: 1, fires: 0.8, haze: 0.3, sunElevation: -11, sunAzimuth: 420 };
const END_SUPPLICATION: EnvState = {
  ...END_NIGHT,
  rest: 0,
  ranks: 1,
  fires: 0,
  light: 1,
  support: 1,
  cloud: 0.15,
  wet: 0.6,
  haze: 0.22,
  sunElevation: 18,
  sunAzimuth: 458,
};
const END_ENCOUNTER: EnvState = {
  ...END_SUPPLICATION,
  advance: 1,
  clash: 0,
  rout: 0.75,
  support: 0.25,
  dust: 0.4,
  wet: 0.3,
  cloud: 0.05,
  sunElevation: 40,
  sunAzimuth: 500,
};
const END_OUTCOME: EnvState = { ...END_ENCOUNTER, rout: 1, gather: 1, support: 0, light: 0, dust: 0.05, wet: 0, haze: 0.16, sunElevation: 30, sunAzimuth: 590 };

export const CHAPTERS: readonly ChapterDef[] = [
  // 1 ─────────────────────────────────────────────────────────────────────
  {
    id: 'circumstances',
    stage: 'circumstances',
    duration: 74,
    env: [{ t: 0, ...START }, { t: 1, sunElevation: 34, sunAzimuth: 226, caravanPath: 2420 }],
    camera: [
      { t: 0, pos: [560, 300, 650], look: [-150, 0, -150] },
      { t: 0.25, pos: [-300, 160, 120], look: [-1300, -10, -700] },
      { t: 0.5, pos: [-1462, -3, -812], look: [-1388, -7, -905], fov: 40 },
      { t: 0.74, pos: [-1330, 28, -700], look: [-1400, -10, -920], fov: 46 },
      { t: 1, pos: [-620, 70, -200], look: [0, 0, -250] },
    ],
    cues: [
      c(2, 9, 'reconstruction', 'c1'),
      c(12, 10, 'history', 'c2', [], ['ibn-ishaq']),
      c(23, 10, 'quran', 'c3', ['8:30']),
      c(34, 7, 'quran', 'c4', ['22:40']),
      c(42, 8, 'quran', 'c5', ['22:39']),
      c(51, 8, 'interpretation', 'c6', ['22:39'], ['tabari', 'ibn-kathir']),
      c(60, 12, 'history', 'c7', [], ['bukhari-3951', 'ibn-ishaq']),
    ],
    refs: ['8:30', '22:39', '22:40', '8:7'],
    reading: [
      { surah: 22, from: 39, to: 40 },
      { surah: 8, from: 30, to: 30 },
      { surah: 8, from: 5, to: 8 },
    ],
    spawn: { x: -200, z: -160, yaw: 1.35 },
    focus: ['valley', 'caravan', 'wells', 'road-medina', 'road-mecca'],
  },

  // 2 ─────────────────────────────────────────────────────────────────────
  {
    id: 'departure',
    stage: 'movement',
    duration: 92,
    env: [
      { t: 0, ...END_CIRCUMSTANCES },
      { t: 0.04, march: 0, light: 0, qMarch: 0 },
      { t: 0.12, light: 1 },
      { t: 0.5, qMarch: 0 },
      { t: 1, march: 0.42, qMarch: 0.3, caravanPath: 2540, sunElevation: 21, sunAzimuth: 246, light: 1 },
    ],
    camera: [
      { t: 0, pos: [-620, 70, -200], look: [0, 0, -250] },
      { t: 0.16, pos: [80, 150, -240], look: [260, 0, -600] },
      { t: 0.36, pos: [330, 28, -470], look: [210, 6, -555] },
      { t: 0.58, pos: [150, 7.5, -452], look: [232, 5, -548], fov: 48 },
      { t: 0.8, pos: [60, 14, -330], look: [130, 3, -470] },
      { t: 1, pos: [-60, 40, -260], look: [60, 2, -420] },
    ],
    cues: [
      c(2, 8, 'quran', 'd1', ['8:5']),
      c(11, 7, 'quran', 'd2', ['8:6']),
      c(19, 9, 'symbolic', 'd3'),
      c(29, 12, 'history', 'd4', [], ['bukhari-3957', 'muslim-1763', 'ibn-ishaq']),
      c(42, 9, 'quran', 'd5', ['8:7']),
      c(52, 8, 'interpretation', 'd6', ['8:7'], ['tabari', 'ibn-kathir']),
      c(61, 9, 'history', 'd7', [], ['ibn-ishaq']),
      c(71, 10, 'history', 'd8', [], ['bukhari-3952']),
      c(82, 9, 'reconstruction', 'd9'),
    ],
    refs: ['8:5', '8:6', '8:7', '8:8'],
    reading: [{ surah: 8, from: 5, to: 8 }],
    spawn: { x: 120, z: -440, yaw: -0.9 },
    focus: ['believers', 'road-medina', 'caravan'],
  },

  // 3 ─────────────────────────────────────────────────────────────────────
  {
    id: 'approach',
    stage: 'approach',
    duration: 88,
    env: [
      { t: 0, ...END_DEPARTURE },
      { t: 0.2, caravan: 1 },
      { t: 0.35, light: 1 },
      { t: 0.45, camp: 0 },
      { t: 0.5, caravan: 0, caravanPath: 2600 },
      { t: 0.6, march: 1, qCamp: 0 },
      { t: 0.68, light: 0 },
      { t: 0.78, qMarch: 1 },
      { t: 0.75, camp: 1, fires: 0 },
      { t: 0.85, qCamp: 1 },
      { t: 1, fires: 1, haze: 0.2, sunElevation: -7, sunAzimuth: 283 },
    ],
    camera: [
      { t: 0, pos: [-60, 40, -260], look: [60, 2, -420] },
      { t: 0.22, pos: [-10, 24, -248], look: [-30, 2, -312] },
      { t: 0.45, pos: [305, 26, 300], look: [190, 6, 420] },
      { t: 0.7, pos: [90, 28, 172], look: [150, 4, 320] },
      { t: 1, pos: [60, 70, -40], look: [-40, 0, -300] },
    ],
    cues: [
      c(2, 8, 'quran', 'a1', ['8:42']),
      c(11, 10, 'history', 'a2', [], ['ibn-ishaq']),
      c(22, 10, 'history', 'a3', [], ['muslim-1763', 'ibn-ishaq']),
      c(33, 9, 'quran', 'a4', ['8:47']),
      c(43, 11, 'quran', 'a5', ['8:42']),
      c(55, 9, 'history', 'a6', [], ['bukhari-3951']),
      c(65, 11, 'history', 'a7', [], ['ibn-ishaq']),
      c(77, 8, 'reconstruction', 'a8'),
    ],
    refs: ['8:42', '8:47', '8:48', '8:7'],
    reading: [
      { surah: 8, from: 42, to: 42 },
      { surah: 8, from: 47, to: 48 },
    ],
    spawn: { x: 0, z: -196, yaw: Math.PI },
    focus: ['quraysh', 'believers', 'far-camp', 'near-camp', 'dune', 'wells', 'road-mecca'],
  },

  // 4 ─────────────────────────────────────────────────────────────────────
  {
    id: 'night',
    stage: 'approach',
    duration: 64,
    env: [
      { t: 0, ...END_APPROACH },
      { t: 0.2, rain: 0 },
      { t: 0.25, cloud: 0.9 },
      { t: 0.3, rest: 1 },
      { t: 0.4, rain: 1 },
      { t: 0.5, sunElevation: -32 },
      { t: 0.6, wet: 1 },
      { t: 0.7, rain: 0.6 },
      { t: 0.9, rain: 0 },
      { t: 1, cloud: 0.5, fires: 0.8, haze: 0.3, sunElevation: -11, sunAzimuth: 420 },
    ],
    camera: [
      { t: 0, pos: [60, 70, -40], look: [-40, 0, -300] },
      { t: 0.3, pos: [12, 5, -262], look: [-40, 1, -306] },
      { t: 0.62, pos: [-10, 10, -150], look: [130, 10, 300] },
      { t: 1, pos: [-80, 9, -236], look: [-20, 2, -120] },
    ],
    cues: [
      c(2, 8, 'quran', 'n1', ['8:11']),
      c(11, 8, 'quran', 'n2', ['8:11']),
      c(20, 11, 'interpretation', 'n3', ['8:11'], ['tabari', 'ibn-ishaq']),
      c(32, 10, 'quran', 'n4', ['8:43']),
      c(43, 6, 'quran', 'n5', ['8:43']),
      c(50, 8, 'reconstruction', 'n6'),
    ],
    refs: ['8:11', '8:43', '8:44'],
    reading: [
      { surah: 8, from: 11, to: 11 },
      { surah: 8, from: 43, to: 44 },
    ],
    spawn: { x: -20, z: -282, yaw: Math.PI },
    focus: ['rain', 'near-camp', 'far-camp', 'wells'],
  },

  // 5 ─────────────────────────────────────────────────────────────────────
  {
    id: 'supplication',
    stage: 'battle',
    duration: 90,
    env: [
      { t: 0, ...END_NIGHT },
      { t: 0.02, ranks: 0 },
      { t: 0.12, light: 0 },
      { t: 0.15, rest: 0 },
      { t: 0.3, light: 1 },
      { t: 0.4, fires: 0 },
      { t: 0.5, support: 0 },
      { t: 0.62, ranks: 1 },
      { t: 0.75, support: 1 },
      { t: 1, cloud: 0.15, wet: 0.6, haze: 0.22, sunElevation: 18, sunAzimuth: 458 },
    ],
    camera: [
      { t: 0, pos: [-80, 9, -236], look: [-20, 2, -120] },
      { t: 0.25, pos: [-86, 9.8, -251], look: [-95, 8.6, -262], fov: 50 },
      { t: 0.5, pos: [-40, 60, -230], look: [20, 0, 0] },
      { t: 0.75, pos: [-112, 7, -112], look: [20, 18, -124] },
      { t: 1, pos: [-140, 34, -190], look: [10, 6, -60] },
    ],
    cues: [
      c(2, 9, 'history', 's1', [], ['ibn-ishaq']),
      c(12, 9, 'history', 's2', [], ['bukhari-2915']),
      c(22, 10, 'history', 's3', [], ['muslim-1763']),
      c(33, 9, 'symbolic', 's4'),
      c(43, 8, 'quran', 's5', ['8:9']),
      c(52, 6, 'history', 's6', ['8:9'], ['muslim-1763']),
      c(59, 11, 'symbolic', 's7', ['8:9', '8:12']),
      c(71, 9, 'quran', 's8', ['3:124']),
      c(81, 8, 'quran', 's9', ['8:10']),
    ],
    refs: ['8:9', '8:10', '3:124'],
    reading: [
      { surah: 8, from: 9, to: 10 },
      { surah: 3, from: 123, to: 124 },
    ],
    spawn: { x: -92, z: -250, yaw: Math.PI },
    focus: ['shelter', 'support', 'believers', 'quraysh', 'equipment'],
  },

  // 6 ─────────────────────────────────────────────────────────────────────
  {
    id: 'encounter',
    stage: 'battle',
    duration: 92,
    sensitive: true,
    env: [
      { t: 0, ...END_SUPPLICATION },
      { t: 0.1, advance: 0 },
      { t: 0.3, clash: 0 },
      { t: 0.35, advance: 1 },
      { t: 0.45, clash: 1 },
      { t: 0.5, dust: 0.6 },
      { t: 0.58, clash: 1 },
      { t: 0.6, rout: 0, support: 1 },
      { t: 0.78, clash: 0.25 },
      { t: 1, clash: 0, rout: 0.75, support: 0.25, dust: 0.4, wet: 0.3, cloud: 0.05, sunElevation: 40, sunAzimuth: 500 },
    ],
    camera: [
      { t: 0, pos: [-140, 34, -190], look: [10, 6, -60] },
      { t: 0.25, pos: [-360, 85, -110], look: [10, 0, -70] },
      { t: 0.55, pos: [-330, 110, 20], look: [30, 0, -50] },
      { t: 0.8, pos: [-120, 30, -240], look: [180, 10, 180] },
      { t: 1, pos: [-100, 60, -300], look: [150, 0, 170] },
    ],
    cameraGentle: [
      { t: 0, pos: [-140, 34, -190], look: [10, 6, -60] },
      { t: 0.2, pos: [-74, 7, -296], look: [-92, 3, -264] },
      { t: 0.5, pos: [-60, 5, -332], look: [-160, 60, -640] },
      { t: 0.8, pos: [-20, 6, -320], look: [-40, 40, -600] },
      { t: 1, pos: [-100, 60, -300], look: [150, 0, 170] },
    ],
    cues: [
      c(2, 9, 'reconstruction', 'e1'),
      c(12, 9, 'quran', 'e2', ['8:12']),
      c(22, 7, 'quran', 'e3', ['8:45']),
      c(30, 9, 'quran', 'e4', ['3:125']),
      c(40, 10, 'interpretation', 'e5', ['3:124', '3:125', '3:123', '8:9'], ['tabari']),
      c(51, 8, 'quran', 'e6', ['8:17']),
      c(60, 9, 'interpretation', 'e7', ['8:17'], ['tabari', 'ibn-kathir']),
      c(70, 9, 'quran', 'e8', ['3:126']),
      c(80, 9, 'history', 'e9', ['54:45'], ['bukhari-2915']),
    ],
    refs: ['8:12', '8:15', '8:16', '8:17', '3:125', '3:126', '8:45', '54:45'],
    reading: [
      { surah: 8, from: 12, to: 17 },
      { surah: 3, from: 125, to: 126 },
      { surah: 8, from: 45, to: 46 },
      { surah: 54, from: 45, to: 45 },
    ],
    spawn: { x: -108, z: -238, yaw: -2.5 },
    focus: ['field', 'support', 'shelter', 'believers', 'quraysh'],
  },

  // 7 ─────────────────────────────────────────────────────────────────────
  {
    id: 'outcome',
    stage: 'outcome',
    duration: 76,
    env: [
      { t: 0, ...END_ENCOUNTER },
      { t: 0.15, gather: 0 },
      { t: 0.3, rout: 1, support: 0 },
      { t: 0.4, light: 0 },
      { t: 0.6, gather: 1 },
      { t: 0.8, dust: 0.05 },
      { t: 1, wet: 0, haze: 0.16, sunElevation: 30, sunAzimuth: 590 },
    ],
    camera: [
      { t: 0, pos: [-100, 60, -300], look: [150, 0, 170] },
      { t: 0.35, pos: [-42, 11, -252], look: [-5, 3, -168] },
      { t: 0.7, pos: [-30, 18, -20], look: [80, 2, -90] },
      { t: 1, pos: [140, 40, -330], look: [-20, 0, -230] },
    ],
    cues: [
      c(2, 7, 'quran', 'o1', ['3:127']),
      c(10, 8, 'quran', 'o2', ['3:123']),
      c(19, 10, 'history', 'o3', [], ['muslim-1763', 'bukhari-3986', 'ibn-ishaq']),
      c(30, 9, 'quran', 'o4', ['8:19']),
      c(40, 6, 'quran', 'o5', ['8:41']),
      c(47, 8, 'interpretation', 'o6', ['8:41'], ['tabari', 'ibn-kathir']),
      c(56, 8, 'history', 'o7', [], ['muslim-1763']),
      c(65, 8, 'reconstruction', 'o8'),
    ],
    refs: ['3:127', '3:123', '8:13', '8:14', '8:18', '8:19', '8:41'],
    reading: [
      { surah: 3, from: 123, to: 127 },
      { surah: 8, from: 13, to: 14 },
      { surah: 8, from: 18, to: 19 },
      { surah: 8, from: 41, to: 41 },
    ],
    spawn: { x: 22, z: -186, yaw: Math.PI * 0.85 },
    focus: ['wells', 'field', 'far-camp', 'believers'],
  },

  // 8 ─────────────────────────────────────────────────────────────────────
  {
    id: 'reflection',
    stage: 'outcome',
    duration: 68,
    env: [
      { t: 0, ...END_OUTCOME },
      { t: 0.6, sunElevation: 4 },
      { t: 1, dust: 0, haze: 0.22, sunElevation: -9, sunAzimuth: 632 },
    ],
    camera: [
      { t: 0, pos: [140, 40, -330], look: [-20, 0, -230] },
      { t: 0.4, pos: [-220, 90, -420], look: [0, 0, -100] },
      { t: 0.75, pos: [250, 170, 120], look: [-700, 0, -60] },
      { t: 1, pos: [450, 280, 420], look: [-300, 0, -250] },
    ],
    cues: [
      c(2, 12, 'quran', 'r1', ['8:26']),
      c(15, 6, 'quran', 'r2', ['8:46']),
      c(22, 8, 'quran', 'r3', ['3:13']),
      c(31, 6, 'interpretation', 'r4', ['3:13'], ['tabari', 'ibn-kathir']),
      c(38, 7, 'quran', 'r5', ['3:13']),
      c(46, 10, 'summary', 'r6', ['8:10', '8:17', '3:126', '8:45', '8:46', '3:123', '8:26']),
      c(57, 6, 'quran', 'r7', ['8:10']),
    ],
    refs: ['8:26', '8:45', '8:46', '3:13', '3:123', '3:126'],
    reading: [
      { surah: 8, from: 26, to: 26 },
      { surah: 8, from: 45, to: 46 },
      { surah: 3, from: 13, to: 13 },
      { surah: 3, from: 123, to: 127 },
    ],
    spawn: { x: -200, z: -160, yaw: 1.8 },
    focus: ['valley', 'wells', 'field', 'shelter'],
  },
];

/** Index of the chapter that shows the encounter (viewing choice applies). */
export const ENCOUNTER_CHAPTER = CHAPTERS.findIndex((ch) => ch.sensitive);

/** The five stages, in order (the timeline groups chapters under them). */
export const STAGES = ['circumstances', 'movement', 'approach', 'battle', 'outcome'] as const;

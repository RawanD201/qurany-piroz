/**
 * Narrative chapters — language-independent structure.
 * Text for each cue lives in src/i18n/<lang>/content.ts under the same key.
 *
 * Rules (enforced by tests/content.test.ts):
 *   - Every chapter's first env keyframe (t = 0) is complete, and equals the
 *     final state of the previous chapter, so guided playback is continuous.
 *   - Every verse reference exists in the bundled, verified Quran data.
 *   - 'quran' cues show a verbatim excerpt of the sourced translation of refs[0].
 */
import type { ChapterDef, EnvState, NarrationCue, SourceKind, VerseKey } from '../core/types';

/** The environment before the flood: a calm afternoon by the river. */
export const CALM: EnvState = {
  storm: 0.05,
  rain: 0,
  waterLevel: 1,
  covered: 0,
  waves: 0.04,
  lightning: 0,
  springs: 0,
  arkBuild: 0,
  arkPath: 0,
  work: 0,
  crowd: 1,
  boarding: 0,
  disembark: 0,
  son: 0,
  bigWave: 0,
  sunElevation: 38,
  sunAzimuth: 235,
  haze: 0.1,
};

function c(at: number, dur: number, kind: SourceKind, key: string, refs: VerseKey[] = []): NarrationCue {
  return { at, dur, kind, key, refs };
}

// Free-exploration headings (Three.js camera yaw: 0 looks north/-Z, +PI/2 looks west/-X).
const LOOK_BOW = Math.PI; // in ark space: toward the bow (+Z)
const LOOK_PORT_OUT = Math.PI / 2; // in ark space: out over local -X (ramp side)

export const CHAPTERS: readonly ChapterDef[] = [
  // 1 ─────────────────────────────────────────────────────────────────────
  {
    id: 'message',
    duration: 62,
    env: [
      { t: 0, ...CALM },
      { t: 1, sunElevation: 34 },
    ],
    camera: [
      { t: 0, pos: [-140, 95, 270], look: [60, 10, 20] },
      { t: 0.3, pos: [-50, 42, 170], look: [60, 8, 40] },
      { t: 0.6, pos: [20, 12, 84], look: [60, 8, 40] },
      // In among the people at the well.
      { t: 0.82, pos: [55, 12.8, 66], look: [61, 8.2, 40] },
      { t: 1, pos: [66, 9.1, 54.5], look: [60, 8.3, 40] },
    ],
    cues: [
      c(2, 8, 'reconstruction', 'm1'),
      c(11, 8, 'quran', 'm2', ['71:1']),
      c(20, 8, 'quran', 'm3', ['11:26']),
      c(29, 7, 'quran', 'm4', ['71:3']),
      c(37, 6, 'quran', 'm5', ['71:5']),
      c(44, 8, 'quran', 'm6', ['71:9']),
      c(53, 8, 'quran', 'm7', ['29:14']),
    ],
    refs: ['71:1', '71:2', '71:3', '11:25', '11:26', '23:23', '29:14'],
    reading: [
      { surah: 71, from: 1, to: 12 },
      { surah: 11, from: 25, to: 26 },
      { surah: 23, from: 23, to: 23 },
      { surah: 29, from: 14, to: 14 },
    ],
    spawn: { space: 'world', x: 15, z: 70, yaw: -0.98 },
    focus: ['settlement', 'plaza', 'people', 'mount-judi'],
  },

  // 2 ─────────────────────────────────────────────────────────────────────
  {
    id: 'rejection',
    duration: 58,
    env: [
      { t: 0, ...CALM, sunElevation: 34 },
      { t: 0.5, crowd: 0.8 },
      { t: 1, crowd: 0.35, sunElevation: 29, storm: 0.08 },
    ],
    camera: [
      { t: 0, pos: [66, 9.1, 54.5], look: [60, 8.3, 40] },
      { t: 0.45, pos: [84, 17, 70], look: [56, 8, 30] },
      { t: 0.75, pos: [78, 10, 12], look: [60, 7.5, 26] },
      { t: 1, pos: [95, 15, 20], look: [-150, 16, -10] },
    ],
    cues: [
      c(2, 8, 'quran', 'r1', ['11:27']),
      c(11, 9, 'quran', 'r2', ['71:7']),
      c(21, 7, 'quran', 'r3', ['23:25']),
      c(29, 8, 'quran', 'r4', ['71:23']),
      c(38, 8, 'reconstruction', 'r5'),
      c(47, 9, 'quran', 'r6', ['11:36']),
    ],
    refs: ['11:27', '23:24', '23:25', '54:9', '71:7', '71:23', '11:36'],
    reading: [
      { surah: 11, from: 27, to: 36 },
      { surah: 23, from: 24, to: 26 },
      { surah: 54, from: 9, to: 9 },
      { surah: 71, from: 21, to: 24 },
    ],
    spawn: { space: 'world', x: 40, z: 62, yaw: -0.59 },
    focus: ['people', 'idols', 'plaza'],
  },

  // 3 ─────────────────────────────────────────────────────────────────────
  {
    id: 'construction',
    duration: 78,
    env: [
      { t: 0, ...CALM, sunElevation: 29, storm: 0.08, crowd: 0.35 },
      { t: 0.08, arkBuild: 0.04, work: 1 },
      { t: 0.5, crowd: 0.45 },
      { t: 1, arkBuild: 0.92, work: 1, crowd: 0.4, sunElevation: 22, sunAzimuth: 248, storm: 0.12 },
    ],
    camera: [
      { t: 0, pos: [95, 15, 20], look: [-150, 16, -10] },
      { t: 0.22, pos: [-62, 30, 42], look: [-150, 12, -10] },
      { t: 0.55, pos: [-112, 15, 44], look: [-150, 13, -10] },
      // Round the stern, outside the scaffolding.
      { t: 0.7, pos: [-182, 20, 59], look: [-150, 12, -10] },
      { t: 0.82, pos: [-216, 23, 38], look: [-150, 12, -10] },
      { t: 1, pos: [-212, 30, -62], look: [-150, 12, -10] },
    ],
    cues: [
      c(2, 7, 'quran', 'b1', ['11:37']),
      c(10, 7, 'quran', 'b2', ['54:13']),
      c(18, 10, 'interpretation', 'b3', ['54:13']),
      c(29, 8, 'quran', 'b4', ['11:38']),
      c(38, 8, 'quran', 'b5', ['11:39']),
      c(47, 11, 'reconstruction', 'b6'),
      { at: 59, dur: 10, kind: 'bible', key: 'b7', refs: [], bible: ['Genesis 6:15'] },
      c(70, 7, 'summary', 'b8', ['23:27']),
    ],
    refs: ['11:37', '11:38', '11:39', '23:27', '54:13'],
    reading: [
      { surah: 11, from: 37, to: 39 },
      { surah: 23, from: 27, to: 27 },
      { surah: 54, from: 13, to: 13 },
    ],
    spawn: { space: 'world', x: -112, z: 28, yaw: 0.79 },
    focus: ['ark', 'timber', 'planks-nails'],
  },

  // 4 ─────────────────────────────────────────────────────────────────────
  {
    id: 'onset',
    duration: 72,
    env: [
      { t: 0, ...CALM, sunElevation: 22, sunAzimuth: 248, storm: 0.12, crowd: 0.4, arkBuild: 0.92, work: 1 },
      { t: 0.12, arkBuild: 1, work: 0 },
      { t: 0.25, storm: 0.45, haze: 0.3, crowd: 0.25 },
      { t: 0.45, storm: 0.7, rain: 0.5, springs: 0.6, waterLevel: 2.5, lightning: 0.2, waves: 0.08 },
      { t: 0.75, storm: 0.8, rain: 0.8, springs: 1, waterLevel: 5, crowd: 0, lightning: 0.5, waves: 0.15 },
      { t: 1, storm: 0.8, rain: 0.75, springs: 1, waterLevel: 7, lightning: 0.5, waves: 0.2, haze: 0.4 },
    ],
    camera: [
      { t: 0, pos: [-212, 30, -62], look: [-150, 12, -10] },
      // Over the finished roof.
      { t: 0.13, pos: [-157, 37, -13], look: [-64, 26, 24] },
      { t: 0.25, pos: [-100, 20, 40], look: [40, 30, 40] },
      { t: 0.5, pos: [-18, 12, 58], look: [20, 7, 70] },
      { t: 0.75, pos: [2, 15, 20], look: [60, 7, 40] },
      { t: 1, pos: [-90, 20, -3], look: [-136, 15, -9] },
    ],
    cues: [
      c(2, 7, 'quran', 'o1', ['54:10']),
      c(10, 7, 'quran', 'o2', ['23:26']),
      c(19, 7, 'quran', 'o3', ['54:11']),
      c(27, 9, 'quran', 'o4', ['54:12']),
      c(37, 8, 'quran', 'o5', ['11:40']),
      c(46, 11, 'interpretation', 'o6', ['11:40', '23:27']),
      c(58, 10, 'reconstruction', 'o7'),
    ],
    refs: ['54:10', '54:11', '54:12', '11:40', '23:26', '23:27'],
    reading: [
      { surah: 54, from: 10, to: 12 },
      { surah: 11, from: 40, to: 40 },
      { surah: 23, from: 26, to: 27 },
      { surah: 71, from: 26, to: 28 },
    ],
    spawn: { space: 'world', x: -118, z: 12, yaw: -1.73 },
    focus: ['springs', 'rain', 'floodwaters', 'ark'],
  },

  // 5 ─────────────────────────────────────────────────────────────────────
  {
    id: 'boarding',
    duration: 76,
    env: [
      { t: 0, ...CALM, sunElevation: 22, sunAzimuth: 248, crowd: 0, arkBuild: 1, storm: 0.8, rain: 0.75, springs: 1, waterLevel: 7, lightning: 0.5, waves: 0.2, haze: 0.4 },
      { t: 0.05, boarding: 0 },
      { t: 0.93, boarding: 1, waterLevel: 9.5, rain: 0.9, storm: 0.88, springs: 0.8, waves: 0.25, haze: 0.45 },
      { t: 1, boarding: 1, waterLevel: 10 },
    ],
    // The column of pairs walks along the hull on the terrace (ark-local x ≈ -13.6),
    // up the ramp and in through the side door.
    camera: [
      { t: 0, pos: [-46, 9, 78], look: [-14, 1.5, 52], space: 'ark' },
      { t: 0.14, pos: [-24, 2.4, 53], look: [-14, 1.6, 44], space: 'ark' },
      // Beside the foot of the ramp, close enough to see each pair go by.
      { t: 0.32, pos: [-19.6, 1.9, 34], look: [-13.8, 1.6, 27], space: 'ark' },
      { t: 0.5, pos: [-21, 2.1, 32.5], look: [-13.8, 1.9, 25.5], space: 'ark' },
      { t: 0.68, pos: [-26, 4.6, 14], look: [-13.6, 3.4, 15], space: 'ark' },
      { t: 0.84, pos: [-24, 7.4, 5.5], look: [-12, 5.8, 0], space: 'ark' },
      { t: 1, pos: [-14.6, 6.6, 1.2], look: [-6, 6.3, 0], space: 'ark' },
    ],
    cues: [
      c(2, 12, 'quran', 'e1', ['11:40']),
      c(15, 6, 'quran', 'e2', ['11:40']),
      c(23, 9, 'quran', 'e3', ['11:41']),
      c(34, 10, 'interpretation', 'e4', ['11:40']),
      c(46, 10, 'quran', 'e5', ['23:28']),
      c(58, 9, 'reconstruction', 'e6'),
    ],
    refs: ['11:40', '11:41', '23:27', '23:28', '23:29'],
    reading: [
      { surah: 11, from: 40, to: 41 },
      { surah: 23, from: 27, to: 29 },
    ],
    spawn: { space: 'world', x: -111, z: -11, yaw: 1.65 },
    focus: ['boarding', 'ark', 'ark-hold'],
  },

  // 6 ─────────────────────────────────────────────────────────────────────
  {
    id: 'rising',
    duration: 78,
    env: [
      { t: 0, ...CALM, sunElevation: 22, sunAzimuth: 248, crowd: 0, arkBuild: 1, boarding: 1, storm: 0.88, rain: 0.9, springs: 0.8, waterLevel: 10, lightning: 0.5, waves: 0.25, haze: 0.45 },
      // The flood closes over the hills and mountains while we are below: from the roof, only the
      // son's hill still stands out of the water.
      { t: 0.1, covered: 0 },
      { t: 0.25, waterLevel: 18, arkPath: 0, waves: 0.4, lightning: 0.6, storm: 0.95, rain: 1 },
      { t: 0.6, covered: 1 },
      { t: 1, waterLevel: 38, arkPath: 0.42, waves: 0.75, storm: 1, lightning: 0.7, springs: 0.6, haze: 0.5, rain: 1 },
    ],
    // Through the door, past the rooms where the pairs are kept, up the ramps and
    // the stair to the roof, then out to the rail to watch the water rise.
    camera: [
      { t: 0, pos: [-14.6, 6.6, 1.2], look: [-6, 6.3, 0], space: 'ark' },
      // Down the middle of the aisle, looking straight into the rooms.
      { t: 0.07, pos: [-6.5, 6.6, 0.3], look: [8.8, 5.6, -1.8], space: 'ark' },
      { t: 0.15, pos: [0.5, 6.6, -6.4], look: [8.8, 5.3, -6.4], space: 'ark' },
      { t: 0.22, pos: [0.8, 6.6, -14], look: [8.8, 5.6, -15.5], space: 'ark' },
      // An unhurried turn to the rooms on the other side.
      { t: 0.355, pos: [-0.8, 6.6, -8], look: [-8.8, 5.2, -10], space: 'ark' },
      { t: 0.42, pos: [-0.6, 6.6, 9.5], look: [-8.8, 5.2, 11.9], space: 'ark' },
      { t: 0.48, pos: [0, 6.6, 15], look: [0, 8.5, 30], space: 'ark' },
      // Up the ramp, the stair and out through the hatch onto the roof.
      { t: 0.55, pos: [0, 9.2, 29], look: [0, 11.5, 42], space: 'ark' },
      { t: 0.62, pos: [0, 10.8, 43], look: [0, 14.5, 55], space: 'ark' },
      { t: 0.665, pos: [0, 14, 51.5], look: [0, 15, 64], space: 'ark' },
      { t: 0.7, pos: [0, 15.6, 57], look: [0, 15, 70], space: 'ark' },
      { t: 0.83, pos: [-10.2, 15.4, 42], look: [-42, 8, 64], space: 'ark' },
      { t: 1, pos: [-10.2, 15.4, 16], look: [-60, 12, 12], space: 'ark' },
    ],
    cues: [
      c(3, 7, 'quran', 'g1', ['11:42']),
      c(11, 9, 'reconstruction', 'g6'),
      c(22, 8, 'quran', 'g2', ['54:14']),
      c(32, 7, 'quran', 'g3', ['29:14']),
      c(41, 11, 'interpretation', 'g4'),
      c(55, 10, 'reconstruction', 'g5'),
    ],
    refs: ['11:42', '54:14', '29:14', '71:25'],
    reading: [
      { surah: 11, from: 42, to: 42 },
      { surah: 54, from: 14, to: 14 },
      { surah: 29, from: 14, to: 15 },
      { surah: 71, from: 25, to: 25 },
    ],
    spawn: { space: 'ark', x: -5, z: 24, yaw: LOOK_BOW },
    focus: ['floodwaters', 'ark', 'ark-hold'],
  },

  // 7 ─────────────────────────────────────────────────────────────────────
  {
    id: 'son',
    duration: 72,
    env: [
      { t: 0, ...CALM, sunElevation: 22, sunAzimuth: 248, crowd: 0, arkBuild: 1, boarding: 1, storm: 1, rain: 1, springs: 0.6, waterLevel: 38, covered: 1, arkPath: 0.42, waves: 0.75, lightning: 0.7, haze: 0.5 },
      { t: 0.08, son: 1, rain: 0.85, haze: 0.4 },
      { t: 0.45, son: 1, bigWave: 0, waterLevel: 40, arkPath: 0.43 },
      { t: 0.53, son: 1 },
      // The global water only overtakes the hilltop after the wave has hidden him.
      { t: 0.63, son: 0, waterLevel: 41.5 },
      { t: 0.8, bigWave: 1, waterLevel: 56, waves: 0.85, rain: 1, haze: 0.5 },
      { t: 1, waterLevel: 60, arkPath: 0.44, waves: 0.8 },
    ],
    camera: [
      { t: 0, pos: [-10.2, 15.4, 16], look: [168, 47, -172], space: 'ark', lookSpace: 'world', fov: 50 },
      // Narrow the view while the distant figure on the hill is visible.
      { t: 0.18, pos: [-10.2, 15.5, 13], look: [168, 46.5, -172], space: 'ark', lookSpace: 'world', fov: 26 },
      { t: 0.4, pos: [-10.2, 15.5, 10], look: [166, 46, -173], space: 'ark', lookSpace: 'world', fov: 30 },
      { t: 0.62, pos: [-10.2, 15.5, 8], look: [140, 44, -180], space: 'ark', lookSpace: 'world', fov: 48 },
      { t: 1, pos: [-10.2, 15.4, 6], look: [130, 40, -182], space: 'ark', lookSpace: 'world', fov: 55 },
    ],
    cues: [
      c(3, 12, 'quran', 's1', ['11:42']),
      c(17, 8, 'quran', 's2', ['11:43']),
      c(26, 10, 'quran', 's3', ['11:43']),
      c(38, 9, 'quran', 's4', ['11:43']),
      c(50, 10, 'reconstruction', 's5'),
      c(62, 9, 'summary', 's6', ['11:45', '11:46', '11:47']),
    ],
    refs: ['11:42', '11:43', '11:45', '11:46', '11:47'],
    reading: [{ surah: 11, from: 42, to: 47 }],
    spawn: { space: 'ark', x: -9.8, z: 16, yaw: LOOK_PORT_OUT },
    focus: ['son-hill', 'floodwaters'],
  },

  // 8 ─────────────────────────────────────────────────────────────────────
  {
    id: 'end',
    duration: 76,
    env: [
      { t: 0, ...CALM, sunElevation: 22, sunAzimuth: 248, crowd: 0, arkBuild: 1, boarding: 1, storm: 1, rain: 1, springs: 0.6, waterLevel: 60, covered: 1, arkPath: 0.44, waves: 0.8, lightning: 0.7, bigWave: 1, haze: 0.5 },
      { t: 0.3, waterLevel: 140, arkPath: 0.62, springs: 0, sunAzimuth: 160 },
      { t: 0.42, rain: 1, storm: 1, lightning: 0.6 },
      // "O earth, swallow your water" (11:44): the summits come out of the sea again.
      { t: 0.48, covered: 1 },
      { t: 0.55, lightning: 0 },
      { t: 0.62, rain: 0.2 },
      { t: 0.78, rain: 0, storm: 0.35, haze: 0.35 },
      { t: 0.9, arkPath: 1, covered: 0 },
      { t: 1, waterLevel: 104, arkPath: 1, waves: 0.15, storm: 0.15, sunElevation: 16, sunAzimuth: 118, haze: 0.3 },
    ],
    camera: [
      { t: 0, pos: [-10.2, 15.4, 6], look: [130, 40, -182], space: 'ark', lookSpace: 'world' },
      { t: 0.25, pos: [-85, 42, -95], look: [0, 8, 0], space: 'ark' },
      { t: 0.55, pos: [0, 17, 62], look: [0, 15, 170], space: 'ark' },
      { t: 0.8, pos: [22, 56, -118], look: [4, 8, 40], space: 'ark' },
      { t: 1, pos: [40, 126, -380], look: [110, 103, -478] },
    ],
    cues: [
      c(3, 10, 'reconstruction', 'n1'),
      c(16, 10, 'summary', 'n2', ['11:44']),
      c(30, 9, 'quran', 'n3', ['11:44']),
      c(41, 8, 'quran', 'n4', ['11:44']),
      c(52, 9, 'reconstruction', 'n5'),
      c(64, 10, 'reconstruction', 'n6'),
    ],
    refs: ['11:44'],
    reading: [
      { surah: 11, from: 44, to: 44 },
      { surah: 71, from: 25, to: 28 },
    ],
    spawn: { space: 'ark', x: 0, z: 32, yaw: LOOK_BOW },
    focus: ['rain', 'floodwaters', 'mount-judi'],
  },

  // 9 ─────────────────────────────────────────────────────────────────────
  {
    id: 'judi',
    duration: 84,
    env: [
      { t: 0, ...CALM, crowd: 0, arkBuild: 1, boarding: 1, bigWave: 1, waterLevel: 104, arkPath: 1, waves: 0.15, storm: 0.15, sunElevation: 16, sunAzimuth: 118, haze: 0.3 },
      // "The water was made to subside" (11:44): below the ledge, then back to the plain.
      { t: 0.22, waterLevel: 97, waves: 0.06 },
      { t: 0.36, disembark: 0 },
      { t: 0.6, waterLevel: 50 },
      { t: 0.96, disembark: 1 },
      // Back to a swollen river: the plain re-emerges, wet and muddy.
      { t: 1, waterLevel: 2.5, waves: 0.03, storm: 0.05, sunElevation: 30, sunAzimuth: 132, haze: 0.15 },
    ],
    camera: [
      { t: 0, pos: [40, 126, -380], look: [110, 103, -478] },
      { t: 0.25, pos: [20, 112, -420], look: [110, 100, -478] },
      // Coming down the ramp and out onto the ledge, with the ark behind.
      { t: 0.42, pos: [-34, 7, 22], look: [-13.6, 3, 14], space: 'ark' },
      { t: 0.58, pos: [-25.5, 2.2, 38.5], look: [-15, 1.7, 29.5], space: 'ark' },
      { t: 0.74, pos: [-31, 3.2, 52], look: [-22, 1.6, 37], space: 'ark' },
      // Out over the land the water has left (look targets kept at a similar distance
      // to the earlier shots so the camera spline stays smooth).
      { t: 0.88, pos: [160, 150, -360], look: [132.8, 112.5, -294.8] },
      { t: 1, pos: [150, 162, -330], look: [127.8, 123.9, -263.3] },
    ],
    cues: [
      c(3, 8, 'quran', 'j1', ['11:44']),
      c(12, 11, 'interpretation', 'j2', ['11:44']),
      c(27, 11, 'quran', 'j3', ['11:48']),
      c(40, 8, 'quran', 'j4', ['23:29']),
      c(50, 7, 'quran', 'j5', ['29:15']),
      c(59, 8, 'quran', 'j6', ['54:15']),
      c(69, 10, 'reconstruction', 'j7'),
    ],
    refs: ['11:44', '11:48', '23:29', '29:15', '54:15'],
    reading: [
      { surah: 11, from: 44, to: 44 },
      { surah: 11, from: 48, to: 49 },
      { surah: 23, from: 29, to: 30 },
      { surah: 29, from: 15, to: 15 },
      { surah: 54, from: 15, to: 15 },
    ],
    spawn: { space: 'ark', x: -9.8, z: -2, yaw: LOOK_PORT_OUT },
    focus: ['mount-judi', 'ark', 'boarding'],
  },
];

export const CHAPTER_COUNT = CHAPTERS.length;

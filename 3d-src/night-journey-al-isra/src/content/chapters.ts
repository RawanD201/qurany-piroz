/**
 * The guided journey: seven chapters, one for each phrase of Quran 17:1.
 *
 * Structure only — every visible text lives in src/i18n/<lang>/content.ts.
 * Each chapter gives its environment keyframes (the night's clock, the light,
 * its path, the trail…), its camera keys, its timed captions (with their source
 * kind and references) and where a visitor stands when exploring.
 * Camera keys in 'light' space are offsets from the light in its heading frame
 * (+Z ahead, +X to its left, +Y up). `cut` starts a new shot.
 */
import type { CameraKey, ChapterDef, EnvKeyframe, NarrationCue, SpawnPoint } from '../core/types';
import { LIGHT_START, OVERLOOK, PLATFORM, platformToWorld } from '../world/layout';
import { YATHRIB } from '../world/geography';
import { terrainHeight } from '../world/terrainHeight';
import { TOWN_SITE } from '../world/townSites';
import { PHRASES, arabicWords } from './quran';

type V3 = readonly [number, number, number];

/** A world point on/above the Jerusalem platform (platform coordinates u, v; height above the platform). */
function J(u: number, v: number, h: number): V3 {
  const [x, z] = platformToWorld(u, v);
  return [x, PLATFORM.y + h, z];
}

/** The same, but `h` metres above the ground there. */
function G(u: number, v: number, h: number): V3 {
  const [x, z] = platformToWorld(u, v);
  return [x, terrainHeight(x, z) + h, z];
}


/** `h` metres above the ground at a point of the world. */
function A(x: number, z: number, h: number): V3 {
  return [x, terrainHeight(x, z) + h, z];
}

function phrase(i: number): string {
  return arabicWords('17:1', PHRASES[i].from, PHRASES[i].to);
}

const LANDING_POINT = J(4, 150, 1.2);

function spawnLooking(x: number, z: number, tx: number, tz: number, pitch = 0): SpawnPoint {
  return { x, z, yaw: Math.atan2(-(tx - x), -(tz - z)), pitch };
}

const MAKKAH_SPAWN = spawnLooking(16, 30, 0, 0, 0.12);
const OVERLOOK_SPAWN: SpawnPoint = { x: OVERLOOK.x, z: OVERLOOK.z, yaw: Math.atan2(OVERLOOK.x - TOWN_SITE.tayma.x, OVERLOOK.z - TOWN_SITE.tayma.z), pitch: 0.04 };
const JERUSALEM_SPAWN = (() => {
  const [x, z] = platformToWorld(-40, 110);
  return spawnLooking(x, z, LANDING_POINT[0], LANDING_POINT[2], 0.04);
})();

// ---------------------------------------------------------------------------
// Chapter 1 — the night in Makkah
// ---------------------------------------------------------------------------

const makkahEnv: EnvKeyframe[] = [
  { t: 0, hour: 22.4, light: 0, lightPath: 0, ascend: 0, trail: 0, trailAnchor: 0, stars: 0.5, moonlight: 1, lamps: 0.7, haze: 0.25, glow: 0 },
  { t: 0.42, light: 0, glow: 0 },
  { t: 0.62, light: 1, glow: 0.8 },
  { t: 1, hour: 22.9, lamps: 0.6, light: 1, glow: 0.8 },
];

const makkahCamera: CameraKey[] = [
  { t: 0, pos: [-214, 86, 262], look: [0, 6, 0], fov: 50 },
  { t: 0.32, pos: [-100, 31, 108], look: [0, 8, 0], fov: 50 },
  { t: 0.55, pos: [-52, 10, 48], look: [-3, 5, -3], fov: 50 },
  { t: 0.78, pos: [-36, 3.6, 17], look: [LIGHT_START.x + 2, 3.4, LIGHT_START.z + 1], fov: 48 },
  { t: 1, pos: [-23.5, 2.9, 5], look: [LIGHT_START.x + 1.4, 2.5, LIGHT_START.z + 0.6], fov: 46 },
];

const makkahCues: NarrationCue[] = [
  { at: 2, dur: 11, kind: 'reconstruction', key: 'm1', refs: [] },
  { at: 14, dur: 10, kind: 'quran', key: 'm2', refs: ['17:1'], ar: phrase(0) },
  { at: 25, dur: 11, kind: 'summary', key: 'm3', refs: ['17:1'] },
  { at: 37, dur: 13, kind: 'hadith', key: 'm4', refs: [], sources: ['bukhari-3887', 'bukhari-349'] },
  { at: 51, dur: 13, kind: 'reconstruction', key: 'm5', refs: [] },
];

// ---------------------------------------------------------------------------
// Chapter 2 — from the Inviolable Place of Worship
// ---------------------------------------------------------------------------

const departureEnv: EnvKeyframe[] = [
  { t: 0, hour: 22.9, light: 1, lightPath: 0, ascend: 0, trail: 0, trailAnchor: 0, stars: 0.5, moonlight: 1, lamps: 0.6, haze: 0.25, glow: 0.8 },
  { t: 0.3, lightPath: 0, glow: 0.8, trail: 0 },
  { t: 0.56, lightPath: 0.0056, glow: 0.15, trail: 1 },
  { t: 1, hour: 23.1, lightPath: 0.068, glow: 0, trail: 1, lamps: 0.6 },
];

const departureCamera: CameraKey[] = [
  { t: 0, pos: [-23.5, 2.9, 5], look: [LIGHT_START.x + 1.4, 2.5, LIGHT_START.z + 0.6], fov: 46 },
  { t: 0.3, pos: [-27, 3, 12], look: [LIGHT_START.x + 1, 5, LIGHT_START.z], fov: 50 },
  { t: 0.46, pos: [-33, 5, 24], look: [LIGHT_START.x, 24, LIGHT_START.z], fov: 56 },
  { t: 0.58, pos: [-46, 24, 44], look: [LIGHT_START.x, 78, LIGHT_START.z - 20], fov: 56 },
  { t: 0.8, pos: [15, -6, -70], look: [0, 3, 60], space: 'light', fov: 55 },
  { t: 1, pos: [42, 16, -125], look: [0, -6, 90], space: 'light', fov: 55 },
];

const departureCues: NarrationCue[] = [
  { at: 2, dur: 9, kind: 'quran', key: 'd1', refs: ['17:1'], ar: phrase(2) },
  { at: 12, dur: 12, kind: 'history', key: 'd2', refs: [], sources: ['history-haram'] },
  { at: 25, dur: 12, kind: 'commentary', key: 'd3', refs: ['17:1'], sources: ['tabari'] },
  { at: 38, dur: 12, kind: 'hadith', key: 'd4', refs: [], sources: ['bukhari-3887', 'muslim-162a'] },
  { at: 51, dur: 9, kind: 'reconstruction', key: 'd5', refs: [] },
];

// ---------------------------------------------------------------------------
// Chapter 3 — by night
// ---------------------------------------------------------------------------

const journeyEnv: EnvKeyframe[] = [
  { t: 0, hour: 23.1, light: 1, lightPath: 0.068, ascend: 0, trail: 1, trailAnchor: 0, stars: 0.5, moonlight: 1, lamps: 0.6, haze: 0.25, glow: 0 },
  { t: 0.12, haze: 0.1 },
  { t: 0.5, stars: 0.9, moonlight: 1.1 },
  { t: 0.97, lightPath: 0.925 },
  { t: 1, hour: 23.6, lightPath: 0.925, stars: 0.6, moonlight: 1, lamps: 0.5, haze: 0.18 },
];

const Y = YATHRIB;
const H = TOWN_SITE.hijr;
const T = TOWN_SITE.tayma;

const journeyCamera: CameraKey[] = [
  { t: 0, pos: [42, 16, -125], look: [0, -6, 90], space: 'light', fov: 55 },
  // Along the coast of the Red Sea, the mountains of the Hijaz to the right.
  { t: 0.11, pos: [-130, 78, -230], look: [60, -90, 260], space: 'light', fov: 56 },
  { t: 0.18, pos: [190, 80, -190], look: [Y.x, 80, Y.z - 40], space: 'light', lookSpace: 'world', fov: 52 },
  { t: 0.25, pos: [150, 66, 40], look: [Y.x, 80, Y.z - 60], space: 'light', lookSpace: 'world', fov: 46 },
  // Over the palms of Yathrib, toward Mount Uhud.
  { t: 0.255, pos: A(Y.x + 150, Y.z + 330, 34), look: A(Y.x - 10, Y.z - 420, 24), fov: 50, cut: true },
  { t: 0.35, pos: A(Y.x + 40, Y.z + 150, 22), look: A(Y.x + 10, Y.z - 560, 40), fov: 50 },
  // Lava, sand and sandstone.
  { t: 0.355, pos: [-150, 96, -210], look: [90, -120, 330], space: 'light', fov: 54, cut: true },
  { t: 0.45, pos: [120, 70, -190], look: [-40, -110, 320], space: 'light', fov: 54 },
  // Between the empty tombs of al-Hijr.
  { t: 0.455, pos: A(H.x + 6, H.z + 104, 4), look: A(H.x - 14, H.z - 10, 11), fov: 56, cut: true },
  { t: 0.54, pos: A(H.x + 2, H.z + 44, 3.2), look: A(H.x - 26, H.z - 60, 13), fov: 56 },
  // Above the palms and the long wall of Tayma as the light goes by in the west.
  { t: 0.545, pos: A(T.x + 236, T.z - 60, 44), look: A(T.x - 160, T.z + 30, 74), fov: 58, cut: true },
  { t: 0.63, pos: A(T.x + 176, T.z - 30, 32), look: A(T.x - 200, T.z + 30, 92), fov: 58 },
  // To the gulf of Ayla, with Sinai beyond, and past the Dead Sea into Syria.
  { t: 0.635, pos: [-170, 110, -200], look: [70, -120, 330], space: 'light', fov: 55, cut: true },
  { t: 0.78, pos: [-120, 86, -210], look: [110, -130, 300], space: 'light', fov: 55 },
  { t: 0.9, pos: [96, 70, -210], look: [-70, -110, 300], space: 'light', fov: 55 },
  { t: 1, pos: [24, 34, -160], look: [0, -35, 210], space: 'light', fov: 55 },
];

const journeyCues: NarrationCue[] = [
  { at: 2, dur: 7, kind: 'quran', key: 'n1', refs: ['17:1'], ar: phrase(1) },
  { at: 10, dur: 13, kind: 'commentary', key: 'n2', refs: ['17:1'], sources: ['zamakhshari'] },
  { at: 24, dur: 10, kind: 'history', key: 'n3', refs: [], sources: ['elevation'] },
  { at: 36, dur: 13, kind: 'history', key: 'nyathrib', refs: [], sources: ['history-hijaz'] },
  { at: 50.5, dur: 12, kind: 'commentary', key: 'n4', refs: [], sources: ['ibn-ishaq'] },
  { at: 64, dur: 11.5, kind: 'history', key: 'nhijr', refs: [], sources: ['history-hijaz'] },
  { at: 77, dur: 7, kind: 'history', key: 'ntayma', refs: [], sources: ['history-hijaz'] },
  { at: 89, dur: 13, kind: 'commentary', key: 'nstops', refs: [], sources: ['nasai-450', 'ibn-kathir'] },
  { at: 103, dur: 10.5, kind: 'history', key: 'nsham', refs: [], sources: ['history-sham'] },
  { at: 114.5, dur: 12.5, kind: 'reconstruction', key: 'n5', refs: [], sources: ['elevation'] },
  { at: 128, dur: 11, kind: 'summary', key: 'n6', refs: ['17:1'] },
];

// ---------------------------------------------------------------------------
// Chapter 4 — to the Far distant place of worship
// ---------------------------------------------------------------------------

const aqsaEnv: EnvKeyframe[] = [
  { t: 0, hour: 23.6, light: 1, lightPath: 0.925, ascend: 0, trail: 1, trailAnchor: 0, stars: 0.6, moonlight: 1, lamps: 0.5, haze: 0.18, glow: 0 },
  { t: 0.3, trail: 0.8 },
  { t: 0.5, lightPath: 1, glow: 0.2, trail: 0.55 },
  { t: 0.8, glow: 0.75, trail: 0 },
  { t: 1, hour: 24.0, lightPath: 1, trail: 0, glow: 0.75 },
];

const aqsaCamera: CameraKey[] = [
  { t: 0, pos: [24, 34, -160], look: [0, -35, 210], space: 'light', fov: 55 },
  { t: 0.27, pos: [46, 62, -230], look: [0, -60, 150], space: 'light', fov: 55 },
  // From the roofs of the city, over the ramp and onto the platform.
  { t: 0.275, pos: G(-318, -128, 24), look: J(30, 60, 12), fov: 50, cut: true },
  { t: 0.5, pos: J(-120, 40, 11), look: J(4, 146, 4), fov: 50 },
  { t: 0.74, pos: J(-40, 182, 3), look: J(4, 150, 2), fov: 46 },
  { t: 1, pos: J(-22, 171, 2), look: J(4, 150, 1.9), fov: 46 },
];

const aqsaCues: NarrationCue[] = [
  { at: 2, dur: 10, kind: 'quran', key: 'a1', refs: ['17:1'], ar: phrase(3) },
  { at: 13, dur: 12, kind: 'commentary', key: 'a2', refs: ['17:1'], sources: ['tabari', 'ibn-kathir'] },
  { at: 26, dur: 14, kind: 'history', key: 'a3', refs: [], sources: ['history-jerusalem'] },
  { at: 41, dur: 13, kind: 'hadith', key: 'a4', refs: [], sources: ['muslim-162a', 'muslim-172'] },
  { at: 55, dur: 12, kind: 'hadith', key: 'a5', refs: [], sources: ['bukhari-4709'] },
];

// ---------------------------------------------------------------------------
// Chapter 5 — whose surroundings We have blessed
// ---------------------------------------------------------------------------

const blessedEnv: EnvKeyframe[] = [
  { t: 0, hour: 24.0, light: 1, lightPath: 1, ascend: 0, trail: 0, trailAnchor: 0, stars: 0.6, moonlight: 1, lamps: 0.5, haze: 0.18, glow: 0.75 },
  { t: 0.5, moonlight: 1.15, haze: 0.12 },
  { t: 1, hour: 24.5, trail: 0, moonlight: 1.15, lamps: 0.4, glow: 0.6 },
];

const blessedCamera: CameraKey[] = [
  { t: 0, pos: J(-22, 171, 2), look: J(4, 150, 1.9), fov: 46 },
  { t: 0.27, pos: J(-66, 186, 2.6), look: J(10, 60, 4), fov: 52 },
  // From among the olive trees across the valley.
  { t: 0.275, pos: G(612, -138, 3), look: J(0, 10, 6), fov: 50, cut: true },
  { t: 0.62, pos: G(556, -112, 2.6), look: J(0, 30, 6), fov: 46 },
  // And from the side of the city, with the moon behind.
  { t: 0.625, pos: G(-470, 40, 30), look: J(-20, 30, 2), fov: 50, cut: true },
  { t: 1, pos: G(-385, 96, 22), look: J(0, 40, 4), fov: 50 },
];

const blessedCues: NarrationCue[] = [
  { at: 2, dur: 10, kind: 'quran', key: 'b1', refs: ['17:1'], ar: phrase(4) },
  { at: 13, dur: 12, kind: 'commentary', key: 'b2', refs: ['17:1'], sources: ['tabari'] },
  { at: 26, dur: 11, kind: 'commentary', key: 'b3', refs: ['17:1'], sources: ['ibn-kathir'] },
  { at: 38, dur: 12, kind: 'reconstruction', key: 'b4', refs: [] },
  { at: 51, dur: 11, kind: 'summary', key: 'b5', refs: ['17:1'] },
];

// ---------------------------------------------------------------------------
// Chapter 6 — that We might show him of Our tokens
// ---------------------------------------------------------------------------

const signsEnv: EnvKeyframe[] = [
  { t: 0, hour: 24.5, light: 1, lightPath: 1, ascend: 0, trail: 0, trailAnchor: 0, stars: 0.6, moonlight: 1.15, lamps: 0.4, haze: 0.12, glow: 0.6 },
  { t: 0.16, ascend: 0, glow: 0.6 },
  { t: 0.3, glow: 0 },
  { t: 0.78, ascend: 1, stars: 1 },
  { t: 1, hour: 25.5, ascend: 1, trail: 0, stars: 1, moonlight: 0.75, lamps: 0.3, glow: 0, light: 0 },
];

const signsCamera: CameraKey[] = [
  { t: 0, pos: J(-25, 187, 1.8), look: [0, 0.8, 0], lookSpace: 'light', fov: 50 },
  { t: 0.16, pos: J(-23, 184, 1.8), look: [0, 0.8, 0], lookSpace: 'light', fov: 52 },
  { t: 0.5, pos: J(-20, 180, 1.8), look: [0, 0, 0], lookSpace: 'light', fov: 62 },
  { t: 0.76, pos: J(-19, 179, 1.9), look: J(250, -420, 1250), fov: 66 },
  { t: 1, pos: J(-18.5, 178, 2), look: J(520, -900, 900), fov: 70 },
];

const signsCues: NarrationCue[] = [
  { at: 2, dur: 10, kind: 'quran', key: 's1', refs: ['17:1'], ar: phrase(5) },
  { at: 13, dur: 11, kind: 'summary', key: 's2', refs: ['17:1'] },
  { at: 25, dur: 15, kind: 'hadith', key: 's3', refs: [], sources: ['bukhari-3887', 'bukhari-349'] },
  { at: 41, dur: 9, kind: 'quran', key: 's4', refs: ['53:14'], ar: arabicWords('53:14', 0, 3) },
  { at: 51, dur: 12, kind: 'commentary', key: 's5', refs: ['53:13', '53:14', '53:15', '53:16', '53:17', '53:18'], sources: ['muslim-173'] },
  { at: 64, dur: 11, kind: 'reconstruction', key: 's6', refs: [] },
];

// ---------------------------------------------------------------------------
// Chapter 7 — the Hearer, the Seer (back in Makkah before dawn)
// ---------------------------------------------------------------------------

const returnEnv: EnvKeyframe[] = [
  { t: 0, hour: 25.5, light: 0, lightPath: 1, ascend: 1, trail: 0, trailAnchor: 0, stars: 1, moonlight: 0.75, lamps: 0.3, haze: 0.12, glow: 0 },
  { t: 0.05, ascend: 0, trailAnchor: 1, light: 0, trail: 0 },
  { t: 0.12, lightPath: 1 },
  { t: 0.18, light: 1, trail: 0.6, haze: 0.2 },
  { t: 0.56, lightPath: 0, glow: 0.1 },
  { t: 0.62, hour: 26.0, glow: 0.7, trail: 0.5, moonlight: 1 },
  { t: 0.78, trail: 0, stars: 0.8 },
  { t: 1, hour: 29.35, light: 0.55, glow: 0.45, stars: 0.5, lamps: 0.15, moonlight: 1, haze: 0.3 },
];

const returnCamera: CameraKey[] = [
  { t: 0, pos: [-40, 172, 260], look: [-1500, 560, -4000], fov: 50 },
  { t: 0.34, pos: [-42, 140, 228], look: [-620, 240, -1500], fov: 50 },
  { t: 0.58, pos: [-46, 26, 70], look: [LIGHT_START.x, 7, LIGHT_START.z], fov: 50 },
  { t: 0.76, pos: [-41, 5, 34], look: [0, 5, -4], fov: 50 },
  { t: 1, pos: [-50, 6.5, 14], look: [16, 11, -6], fov: 54 },
];

const returnCues: NarrationCue[] = [
  { at: 3, dur: 12, kind: 'commentary', key: 'r1', refs: [], sources: ['ibn-ishaq'] },
  { at: 16, dur: 13, kind: 'hadith', key: 'r2', refs: [], sources: ['bukhari-3886'] },
  { at: 30, dur: 11, kind: 'commentary', key: 'r3', refs: [], sources: ['ibn-ishaq'] },
  { at: 42, dur: 10, kind: 'quran', key: 'r4', refs: ['17:1'], ar: phrase(6) },
  { at: 53, dur: 12, kind: 'summary', key: 'r5', refs: ['17:1'] },
  { at: 66, dur: 10, kind: 'reconstruction', key: 'r6', refs: [] },
];

// ---------------------------------------------------------------------------

export const CHAPTERS: readonly ChapterDef[] = [
  {
    id: 'makkah',
    place: 'makkah',
    duration: 64,
    env: makkahEnv,
    camera: makkahCamera,
    cues: makkahCues,
    refs: ['17:1'],
    reading: [{ surah: 17, from: 1, to: 1 }],
    phraseAr: phrase(0),
    spawn: MAKKAH_SPAWN,
    focus: ['kaaba', 'hijr', 'light'],
  },
  {
    id: 'departure',
    place: 'makkah',
    duration: 62,
    env: departureEnv,
    camera: departureCamera,
    cues: departureCues,
    refs: ['17:1'],
    reading: [{ surah: 17, from: 1, to: 1 }],
    phraseAr: phrase(2),
    spawn: MAKKAH_SPAWN,
    focus: ['sanctuary', 'zamzam', 'light'],
  },
  {
    id: 'journey',
    place: 'journey',
    duration: 140,
    env: journeyEnv,
    camera: journeyCamera,
    cues: journeyCues,
    refs: ['17:1'],
    reading: [{ surah: 17, from: 1, to: 1 }],
    phraseAr: phrase(1),
    spawn: OVERLOOK_SPAWN,
    focus: ['journey', 'night-sky', 'desert'],
  },
  {
    id: 'aqsa',
    place: 'jerusalem',
    duration: 70,
    env: aqsaEnv,
    camera: aqsaCamera,
    cues: aqsaCues,
    refs: ['17:1'],
    reading: [{ surah: 17, from: 1, to: 1 }],
    phraseAr: phrase(3),
    spawn: JERUSALEM_SPAWN,
    focus: ['aqsa', 'rock', 'light'],
  },
  {
    id: 'blessed',
    place: 'jerusalem',
    duration: 64,
    env: blessedEnv,
    camera: blessedCamera,
    cues: blessedCues,
    refs: ['17:1'],
    reading: [{ surah: 17, from: 1, to: 1 }],
    phraseAr: phrase(4),
    spawn: JERUSALEM_SPAWN,
    focus: ['olives', 'jerusalem', 'aqsa'],
  },
  {
    id: 'signs',
    place: 'jerusalem',
    duration: 76,
    env: signsEnv,
    camera: signsCamera,
    cues: signsCues,
    refs: ['17:1', '53:14'],
    reading: [
      { surah: 17, from: 1, to: 1 },
      { surah: 53, from: 13, to: 18 },
    ],
    phraseAr: phrase(5),
    spawn: { ...JERUSALEM_SPAWN, pitch: 0.45 },
    focus: ['ascension', 'night-sky'],
  },
  {
    id: 'return',
    place: 'makkah',
    duration: 78,
    env: returnEnv,
    camera: returnCamera,
    cues: returnCues,
    refs: ['17:1'],
    reading: [{ surah: 17, from: 1, to: 1 }],
    phraseAr: phrase(6),
    spawn: MAKKAH_SPAWN,
    focus: ['kaaba', 'sanctuary', 'night-sky'],
    cut: true,
  },
];

/** Index of the chapter illustrating each phrase of 17:1, in the verse's order. */
export const PHRASE_CHAPTER: readonly number[] = [0, 2, 1, 3, 4, 5, 6];

/** Where the guided camera goes in the open landscape (keys that do not follow the light). */
export const CAMERA_WAYS: readonly CameraKey[][] = CHAPTERS.map((c) => c.camera.filter((k) => k.space !== 'light'));

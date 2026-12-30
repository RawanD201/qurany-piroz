/**
 * The ten chapters of the journey (structure only — every text lives in
 * src/i18n/<lang>/content.ts). Each chapter is a list of shots; each shot
 * happens on one stage and carries its environment keys, blocking (actors),
 * camera path and captions.
 *
 * Caption timing: `seq()` lays cues out one after another (0.9 s apart) and
 * `shot()` makes the shot last until the last caption has been read.
 *
 * Depiction (tested): Prophet Yusuf and Prophet Ya'qub are never framed
 * face-on from close by — the camera sees them from behind, from the side or
 * at a distance.
 */
import type { ActorKey, CameraKey, ChapterDef, ChapterId, EnvKeyframe, NarrationCue, ShotDef, SourceKind, StageId, V3, VerseKey } from '../core/types';
import { content as source } from '../i18n/en/content';

type CueSpec = readonly [kind: SourceKind, key: string, dur: number, refs: VerseKey[]];

const GAP = 0.9;

/**
 * Seconds a caption needs on screen: ~17 characters per second plus a moment
 * to look up. Timing follows the source-language (English) text; a caption is
 * never shorter than its spec.
 */
export function readingSeconds(text: string): number {
  return Math.ceil((text.length / 17 + 1.2) * 2) / 2;
}

/** Sequential captions starting at `start` seconds. */
function seq(chapter: ChapterId, shotIndex: number, start: number, specs: readonly CueSpec[]): NarrationCue[] {
  let at = start;
  return specs.map(([kind, key, min, refs]) => {
    const text = source.chapters[chapter].shots[shotIndex]?.[key] ?? '';
    const dur = Math.max(min, readingSeconds(text));
    const c: NarrationCue = { at, dur, kind, key, refs };
    at += dur + GAP;
    return c;
  });
}

interface ShotSpec {
  stage: StageId;
  /** Minimum duration; extended to fit the captions plus `tail`. */
  min?: number;
  tail?: number;
  env?: EnvKeyframe[];
  actors?: Record<string, ActorKey[]>;
  camera: CameraKey[];
  cues: readonly CueSpec[];
  /** Seconds before the first caption. */
  lead?: number;
}

function shot(chapter: ChapterId, index: number, s: ShotSpec): ShotDef {
  const cues = seq(chapter, index, s.lead ?? 1.2, s.cues);
  const last = cues.length ? cues[cues.length - 1] : null;
  const end = last ? last.at + last.dur + (s.tail ?? 1.6) : 0;
  return {
    stage: s.stage,
    duration: Math.max(s.min ?? 0, end),
    env: s.env ?? [{ t: 0 }],
    actors: s.actors ?? {},
    camera: s.camera,
    cues,
  };
}

const cam = (t: number, pos: V3, look: V3 | string, fov?: number): CameraKey => (fov ? { t, pos, look, fov } : { t, pos, look });
const follow = (t: number, rel: string, pos: V3, look: V3 | string, fov?: number): CameraKey => ({ t, pos, look, rel, ...(fov ? { fov } : {}) });

const NIGHT: EnvKeyframe = { t: 0, sunElevation: -26, sunAzimuth: 300, lamps: 1, campLife: 0.25, haze: 0.06 };

// -----------------------------------------------------------------------------
// 1. The dream (12:4-6)
// -----------------------------------------------------------------------------
const chDream: ChapterDef = {
  id: 'dream',
  refs: ['12:4', '12:5', '12:6'],
  reading: [{ surah: 12, from: 4, to: 6 }],
  focus: ['night-sky', 'tent', 'camp', 'jacob', 'joseph'],
  explore: { shot: 1, u: 1, spawn: { x: -14, z: 14, yaw: Math.PI / 2 + 0.25 } },
  shots: [
    shot('dream', 0, {
      stage: 'homeland',
      min: 30,
      env: [NIGHT],
      actors: {
        joseph: [{ t: 0, at: 'rise', pose: 'sit' }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }],
      },
      camera: [cam(0, [-64, 24, 58], [-12, 2, 2], 50), cam(0.55, [-40, 12, 34], [-22, 3, 6], 48), cam(1, [-15, 4.4, 14.5], [-34, 3.6, 5], 50)],
      cues: [
        ['summary', 'c1', 8, ['12:7']],
        ['reconstruction', 'c2', 10, ['12:100']],
        ['reconstruction', 'c3', 10, []],
      ],
    }),
    shot('dream', 1, {
      stage: 'homeland',
      min: 36,
      tail: 4,
      env: [
        { ...NIGHT, dream: 0, bodies: 0, bow: 0 },
        { t: 0.12, dream: 1 },
        { t: 0.2, bodies: 0 },
        { t: 0.42, bodies: 1 },
        { t: 0.58, bow: 0 },
        { t: 0.86, bow: 1 },
        { t: 1, dream: 1, bodies: 1, bow: 1 },
      ],
      actors: { joseph: [{ t: 0, at: 'rise', pose: 'sit' }] },
      camera: [cam(0, [-19.4, 3.3, 12.4], [-80, 11, 9], 56), cam(0.45, [-19.8, 3.1, 12.1], [-80, 16, 9], 56), cam(1, [-20.2, 3.0, 11.9], [-80, 13, 9], 52)],
      cues: [
        ['quran', 'c1', 12, ['12:4']],
        ['interpretation', 'c2', 10, ['12:4']],
        ['reconstruction', 'c3', 9, ['12:4']],
      ],
    }),
    shot('dream', 2, {
      stage: 'homeland',
      min: 34,
      env: [{ ...NIGHT, campLife: 0.2 }],
      actors: {
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }],
        joseph: [{ t: 0, at: 'besideJacob', pose: 'kneel' }],
      },
      camera: [cam(0, [0.6, 1.72, -1.5], [0.6, 0.45, 12], 52), cam(1, [-0.5, 1.7, -1.2], [1.0, 0.45, 12], 48)],
      cues: [
        ['quran', 'c1', 11, ['12:5']],
        ['quran', 'c2', 13, ['12:6']],
        ['summary', 'c3', 8, ['12:6']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 2. The brothers and the well (12:7-18)
// -----------------------------------------------------------------------------
const DAY: EnvKeyframe = { t: 0, sunElevation: 32, sunAzimuth: 125, lamps: 0, campLife: 1 };

const chWell: ChapterDef = {
  id: 'well',
  refs: ['12:8', '12:10', '12:15', '12:18'],
  reading: [{ surah: 12, from: 7, to: 18 }],
  focus: ['the-well', 'wilderness', 'false-shirt', 'tent', 'jacob'],
  explore: { shot: 3, u: 1, spawn: { x: -6, z: 12, yaw: Math.PI * 0.82 } },
  shots: [
    shot('well', 0, {
      stage: 'homeland',
      env: [DAY],
      actors: {
        brothers: [{ t: 0, at: 'foldGather', face: 'foldCenter' }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }],
        joseph: [{ t: 0, at: 'josephPlay' }],
        youngest: [{ t: 0, at: 'youngestHome' }],
        campfolk: [{ t: 0, at: 'campfolk', face: 'hearth' }],
      },
      camera: [cam(0, [26, 3.4, 34], [10, 1.4, 18], 46), cam(1, [21, 2.6, 29.5], [9, 1.5, 19], 42)],
      cues: [
        ['quran', 'c1', 9, ['12:8']],
        ['quran', 'c2', 11, ['12:9']],
        ['quran', 'c3', 11, ['12:10']],
      ],
    }),
    shot('well', 1, {
      stage: 'homeland',
      env: [DAY],
      actors: {
        brothers: [{ t: 0, at: 'foldGather', face: 'foldCenter' }, { t: 0.16, at: 'before', face: 'jacob' }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }],
        joseph: [{ t: 0, at: 'josephPlay' }, { t: 0.62, at: 'josephPlay' }, { t: 0.78, at: 'josephAmong', face: 'jacob' }],
        youngest: [{ t: 0, at: 'youngestHome' }],
      },
      camera: [cam(0, [14, 2.8, 8.5], [0, 1.2, 8], 50), cam(1, [12.5, 2.4, 7.2], [0, 1.2, 7.6], 46)],
      cues: [
        ['quran', 'c1', 9, ['12:11']],
        ['quran', 'c2', 9, ['12:12']],
        ['quran', 'c3', 10, ['12:13']],
        ['quran', 'c4', 9, ['12:14']],
      ],
    }),
    shot('well', 2, {
      stage: 'homeland',
      min: 24,
      env: [{ ...DAY, sunElevation: 10, sunAzimuth: 95 }],
      actors: {
        brothers: [{ t: 0, at: 'before', face: 'jacob' }, { t: 0.1, at: 'out:0.0' }, { t: 0.95, at: 'out:0.92', vis: 1 }, { t: 1, at: 'out:0.95', vis: 0 }],
        joseph: [{ t: 0, at: 'out:0.03' }, { t: 0.12, at: 'out:0.03' }, { t: 0.95, at: 'out:0.9', vis: 1 }, { t: 1, at: 'out:0.93', vis: 0 }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }, { t: 0.3, at: 'tentStep', face: 'campfolk' }],
        youngest: [{ t: 0, at: 'youngestHome' }],
      },
      camera: [cam(0, [2.7, 1.8, 0.8], [-20, 2, 34], 50), cam(1, [3.3, 1.72, 2.2], [-50, 6, 66], 40)],
      cues: [
        ['quran', 'c1', 10, ['12:15']],
        ['reconstruction', 'c2', 9, []],
      ],
    }),
    shot('well', 3, {
      stage: 'well',
      min: 38,
      env: [{ t: 0, sunElevation: 46, sunAzimuth: 160, wellLight: 0 }, { t: 0.62, wellLight: 0 }, { t: 0.8, wellLight: 1 }],
      actors: {
        brothers: [{ t: 0, at: 'approach:0.45' }, { t: 0.26, at: 'north', face: 'well' }, { t: 0.66, at: 'north', face: 'well' }, { t: 0.92, at: 'approach:0.55', vis: 1 }, { t: 1, at: 'approach:0.5', vis: 0 }],
        joseph: [
          { t: 0, at: 'approach:0.5' },
          { t: 0.27, at: 'rimWest', face: 'well' },
          { t: 0.46, at: 'rimWest', vis: 1 },
          { t: 0.5, at: 'rimWest', vis: 0 },
          { t: 0.52, at: 'bottom', pose: 'sit', vis: 0 },
          { t: 0.6, at: 'bottom', pose: 'sit', vis: 1 },
        ],
      },
      camera: [
        cam(0, [-30, 6, 6], [-10, 1.5, -10], 46),
        cam(0.32, [-12, 4.2, 9.5], [0, -0.6, -1.5], 46),
        cam(0.46, [-11, 6, 10], [-2, 9, -8], 50),
        cam(0.62, [-2.2, 5.6, 2.6], [0, -4, 0], 56),
        cam(1, [-0.5, 5.2, 0.8], [0, -7.4, 0], 46),
      ],
      cues: [
        ['summary', 'c1', 9, ['12:15']],
        ['quran', 'c2', 11, ['12:15']],
        ['reconstruction', 'c3', 10, []],
      ],
    }),
    shot('well', 4, {
      stage: 'homeland',
      env: [{ t: 0, sunElevation: 3, sunAzimuth: 282, lamps: 0.2, campLife: 0.7 }, { t: 0.5, lamps: 1 }, { t: 1, sunElevation: -6, lamps: 1 }, { t: 0, falseShirt: 0 }, { t: 0.3, falseShirt: 0 }, { t: 0.38, falseShirt: 1 }],
      actors: {
        brothers: [{ t: 0, at: 'out:0.6' }, { t: 0.22, at: 'before', pose: 'weep', face: 'jacob' }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }],
        youngest: [{ t: 0, at: 'youngestHome' }],
      },
      camera: [cam(0, [-6, 3.2, 26], [-14, 2, 34], 48), cam(0.3, [10, 2.4, 6.5], [0, 1.0, 8.6], 50), cam(0.62, [7.2, 1.6, 5.4], [0, 0.4, 7.6], 46), cam(1, [9.4, 2.0, 4.6], [0, 1.0, 6.4], 44)],
      cues: [
        ['quran', 'c1', 7, ['12:16']],
        ['quran', 'c2', 13, ['12:17']],
        ['quran', 'c3', 6, ['12:18']],
        ['quran', 'c4', 13, ['12:18']],
        ['interpretation', 'c5', 10, ['12:18']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 3. The caravan (12:19-20)
// -----------------------------------------------------------------------------
const chCaravan: ChapterDef = {
  id: 'caravan',
  refs: ['12:19', '12:20'],
  reading: [{ surah: 12, from: 19, to: 20 }],
  focus: ['the-well', 'caravan', 'coins', 'nile'],
  explore: { shot: 2, u: 0.6, spawn: { x: 268, z: 26, yaw: -Math.PI / 2 + 0.4 } },
  shots: [
    shot('caravan', 0, {
      stage: 'well',
      env: [
        { t: 0, sunElevation: 22, sunAzimuth: 105, wellCaravan: 0, pail: 0, wellLight: 1 },
        { t: 0.26, wellCaravan: 1 },
        { t: 0.36, pail: 0 },
        { t: 0.5, pail: 1 },
        { t: 0.56, pail: 1, wellLight: 1 },
        { t: 0.76, pail: 0, wellLight: 0 },
      ],
      actors: {
        travellers: [{ t: 0, at: 'track:0.2' }, { t: 0.28, at: 'travellers', face: 'well' }],
        drawer: [{ t: 0, at: 'track:0.22' }, { t: 0.32, at: 'drawer', pose: 'pull' }, { t: 0.8, at: 'drawer', pose: 'stand' }],
        joseph: [{ t: 0, at: 'bottom', pose: 'sit', vis: 1 }, { t: 0.55, at: 'bottom', pose: 'stand' }, { t: 0.76, at: 'rimTop' }, { t: 0.86, at: 'out', face: 'travellers' }],
      },
      camera: [
        cam(0, [-20, 6, 26], [6, 1.5, 15], 46),
        cam(0.32, [-5.2, 2.9, -4.4], [0.6, 0.4, 0.6], 50),
        cam(0.55, [-3.6, 3.6, -2.8], [0, -2.5, 0], 54),
        cam(0.8, [-3.2, 2.4, -3.4], [3, 1.0, 5], 48),
        cam(1, [-3.6, 2.2, -2.6], [4, 1.2, 6.4], 44),
      ],
      cues: [
        ['quran', 'c1', 10, ['12:19']],
        ['quran', 'c2', 10, ['12:19']],
        ['interpretation', 'c3', 10, ['12:19']],
      ],
    }),
    shot('caravan', 1, {
      stage: 'road',
      min: 42,
      env: [{ t: 0, cycleMix: 1, cycle: 0.3, travel: 0, haze: 0.2 }, { t: 1, cycle: 3.55, travel: 0.93 }],
      actors: {
        joseph: [{ t: 0, at: 'road:0.02', timelapse: true }, { t: 1, at: 'road:0.9' }],
        travellers: [{ t: 0, at: 'road:0.03', timelapse: true }, { t: 1, at: 'road:0.91' }],
      },
      camera: [follow(0, 'joseph', [-40, 18, 30], 'joseph', 46), follow(0.5, 'joseph', [30, 26, -36], 'joseph', 44), follow(1, 'joseph', [-24, 7, -14], [330, 4, 10], 46)],
      cues: [
        ['summary', 'c1', 8, ['12:19', '12:20']],
        ['reconstruction', 'c2', 10, []],
      ],
    }),
    shot('caravan', 2, {
      stage: 'road',
      env: [{ t: 0, sunElevation: 16, sunAzimuth: 255, travel: 0.94, coins: 0 }, { t: 0.3, coins: 0 }, { t: 0.4, coins: 1 }],
      actors: {
        joseph: [{ t: 0, at: 'sale' }],
        seller: [{ t: 0, at: 'seller', face: 'buyer' }],
        buyer: [{ t: 0, at: 'stallFront' }, { t: 0.28, at: 'buyer', face: 'sale' }],
        onlookers: [{ t: 0, at: 'onlookers', face: 'sale' }],
        travellers: [{ t: 0, at: 'road:0.93' }],
      },
      camera: [cam(0, [272, 3.6, 26], [284, 1.2, 18], 48), cam(1, [277.3, 2.0, 21.3], [285, 1.3, 19.2], 44)],
      cues: [
        ['quran', 'c1', 10, ['12:20']],
        ['interpretation', 'c2', 12, ['12:20']],
        ['reconstruction', 'c3', 10, ['12:20', '12:21']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 4. The Egyptian household (12:21-22)
// -----------------------------------------------------------------------------
const chHousehold: ChapterDef = {
  id: 'household',
  refs: ['12:21', '12:22'],
  reading: [{ surah: 12, from: 21, to: 22 }],
  focus: ['house', 'garden', 'joseph'],
  explore: { shot: 1, u: 1, spawn: { x: 2, z: 15, yaw: 0 } },
  shots: [
    shot('household', 0, {
      stage: 'household',
      env: [{ t: 0, sunElevation: 36, sunAzimuth: 140, garden: 0.12 }],
      actors: {
        master: [{ t: 0, at: 'gate' }, { t: 0.32, at: 'receive' }],
        joseph: [{ t: 0, at: 'gate', vis: 0 }, { t: 0.04, at: 'gate', vis: 1 }, { t: 0.36, at: 'josephBefore' }],
        wife: [{ t: 0, at: 'wife' }],
        servants: [{ t: 0, at: 'servants', face: 'josephBefore' }],
      },
      camera: [cam(0, [2.2, 4.2, 28], [0, 1.6, 10], 50), cam(0.24, [0.2, 2.5, 20], [0, 1.5, 8], 50), cam(0.31, [0.2, 2.4, 16.4], [0, 1.4, 4], 49), cam(0.45, [3.4, 2.6, 10], [0, 1.4, -1], 48), cam(1, [2.8, 2.2, 7.6], [-0.4, 1.4, -1.8], 44)],
      cues: [
        ['quran', 'c1', 12, ['12:21']],
        ['interpretation', 'c2', 13, ['12:21', '12:30', '12:51']],
        ['reconstruction', 'c3', 9, []],
      ],
    }),
    shot('household', 1, {
      stage: 'household',
      min: 40,
      env: [{ t: 0, cycleMix: 1, cycle: 0.25, garden: 0.12 }, { t: 1, cycle: 4.45, garden: 1 }],
      actors: {
        joseph: [
          { t: 0, at: 'garden', scale: 0.84 },
          { t: 0.3, at: 'garden', scale: 0.88 },
          { t: 0.42, at: 'gardenB', scale: 0.91 },
          { t: 0.68, at: 'gardenB', scale: 0.96 },
          { t: 0.84, at: 'josephBefore', scale: 1 },
        ],
        servants: [{ t: 0, at: 'servants' }, { t: 0.5, at: 'enter' }, { t: 1, at: 'servants' }],
      },
      camera: [cam(0, [-34, 18, 30], [-12, 1, 3], 46), cam(0.6, [-6, 17, 30], [-8, 1, 2], 46), cam(1, [8, 14, 26], [-3, 1.2, 1], 46)],
      cues: [
        ['quran', 'c1', 12, ['12:21']],
        ['quran', 'c2', 9, ['12:22']],
        ['reconstruction', 'c3', 9, ['12:22']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 5. The trials and the prison (12:23-42)
// -----------------------------------------------------------------------------
const INTERIOR_DAY: EnvKeyframe = { t: 0, sunElevation: 52, sunAzimuth: 150, garden: 1, lamps: 0.4 };

const chPrison: ChapterDef = {
  id: 'prison',
  refs: ['12:23', '12:25', '12:31', '12:33', '12:36', '12:41', '12:42'],
  reading: [{ surah: 12, from: 23, to: 42 }],
  focus: ['doors', 'torn-shirt', 'banquet', 'prison', 'companions-dreams', 'window'],
  explore: { shot: 5, u: 0.5, spawn: { x: -4.6, z: 2.4, yaw: -0.9 } },
  shots: [
    shot('prison', 0, {
      stage: 'household',
      env: [{ ...INTERIOR_DAY, doors: 0, exitDoor: 0 }, { t: 0.12, doors: 0 }, { t: 0.5, doors: 1 }, { t: 0.56, exitDoor: 0 }, { t: 0.7, exitDoor: 1 }],
      camera: [cam(0, [16.4, 1.8, -2.4], [15, 1.6, -14], 42), cam(1, [15.4, 1.7, -3.0], [15, 1.7, -14], 38)],
      cues: [
        ['quran', 'c1', 9, ['12:23']],
        ['quran', 'c2', 11, ['12:23']],
        ['quran', 'c3', 9, ['12:24']],
      ],
    }),
    shot('prison', 1, {
      stage: 'household',
      env: [{ ...INTERIOR_DAY, doors: 1, exitDoor: 1 }, { t: 0.06, doors: 1 }, { t: 0.14, doors: 0 }, { t: 0.3, exitDoor: 1 }, { t: 0.38, exitDoor: 0 }],
      actors: {
        joseph: [{ t: 0, at: 'midDoor', vis: 0 }, { t: 0.08, at: 'midDoor', vis: 1 }, { t: 0.36, at: 'exitIn' }],
        wife: [{ t: 0, at: 'wifeInner', vis: 0 }, { t: 0.12, at: 'midDoor', vis: 1 }, { t: 0.4, at: 'wifeBehind', face: 'doorOut' }],
        master: [{ t: 0, at: 'doorOut', vis: 0 }, { t: 0.34, at: 'doorOut', vis: 1 }],
      },
      camera: [cam(0, [22.6, 1.9, -9.9], [13, 1.4, -10.3], 50), cam(1, [22.2, 1.8, -10.2], [12, 1.4, -8.6], 46)],
      cues: [
        ['quran', 'c1', 12, ['12:25']],
        ['quran', 'c2', 10, ['12:25']],
      ],
    }),
    shot('prison', 2, {
      stage: 'household',
      env: [{ ...INTERIOR_DAY, tornShirt: 1 }],
      actors: {
        joseph: [{ t: 0, at: 'josephJudged' }],
        master: [{ t: 0, at: 'masterJudge', face: 'josephJudged' }],
        wife: [{ t: 0, at: 'wifeJudged', face: 'masterJudge' }],
        witness: [{ t: 0, at: 'witness', face: 'masterJudge' }],
      },
      camera: [cam(0, [7.2, 2.1, -1.4], [15, 1.3, -4.2], 46), cam(0.5, [8.6, 1.75, -2.6], [13.5, 1.3, -3.9], 40), cam(1, [7.8, 2.0, -1.8], [15.5, 1.4, -4], 44)],
      cues: [
        ['quran', 'c1', 7, ['12:26']],
        ['quran', 'c2', 11, ['12:26']],
        ['quran', 'c3', 8, ['12:27']],
        ['quran', 'c4', 10, ['12:28']],
        ['quran', 'c5', 10, ['12:29']],
      ],
    }),
    shot('prison', 3, {
      stage: 'household',
      env: [{ ...INTERIOR_DAY, banquet: 1, amazed: 0, lamps: 1, sunElevation: 30 }, { t: 0.62, amazed: 0 }, { t: 0.7, amazed: 1 }],
      actors: {
        womenN: [{ t: 0, at: 'womenN', pose: 'sitHigh', face: 'hallCenter' }, { t: 0.66, at: 'womenN', pose: 'sitHigh', face: 'hallCenter' }, { t: 0.76, at: 'womenN', pose: 'stand', face: 'hallCenter' }],
        womenS: [{ t: 0, at: 'womenS', pose: 'sitHigh', face: 'hallCenter' }, { t: 0.66, at: 'womenS', pose: 'sitHigh', face: 'hallCenter' }, { t: 0.76, at: 'womenS', pose: 'stand', face: 'hallCenter' }],
        wife: [{ t: 0, at: 'hostess', pose: 'sitHigh' }, { t: 0.5, at: 'hostess', pose: 'sitHigh' }, { t: 0.56, at: 'hostess', pose: 'stand' }],
        joseph: [{ t: 0, at: 'hallDoor', vis: 0 }, { t: 0.5, at: 'hallDoor', vis: 0 }, { t: 0.55, at: 'hallDoor', vis: 1 }, { t: 0.68, at: 'hallCenter' }],
      },
      camera: [cam(0, [14, 2.6, 9.2], [20, 1.2, 3.6], 50), cam(0.36, [13.4, 2.4, 4], [20, 1.2, 7.2], 50), cam(0.44, [11.6, 2.0, 6], [20, 1.2, 6.6], 49), cam(0.5, [8.3, 1.9, 6.3], [19, 1.4, 6.2], 47), cam(0.56, [6.8, 1.85, 6.6], [18, 1.5, 6], 46), cam(1, [9.4, 1.8, 6.3], [19, 1.4, 6], 44)],
      cues: [
        ['quran', 'c1', 12, ['12:30']],
        ['quran', 'c2', 14, ['12:31']],
        ['quran', 'c3', 13, ['12:31']],
        ['reconstruction', 'c4', 10, ['12:31']],
      ],
    }),
    shot('prison', 4, {
      stage: 'household',
      env: [{ t: 0, sunElevation: 4, sunAzimuth: 280, lamps: 0.5, garden: 1 }, { t: 1, sunElevation: -8, lamps: 1 }],
      actors: {
        joseph: [{ t: 0, at: 'josephBefore', pose: 'raise' }, { t: 0.62, at: 'josephBefore', pose: 'raise' }, { t: 0.7, at: 'josephBefore', pose: 'stand' }, { t: 0.82, at: 'josephBefore' }, { t: 1, at: 'poolside' }],
        guards: [{ t: 0, at: 'gate', vis: 0 }, { t: 0.72, at: 'gate', vis: 1 }, { t: 0.86, at: 'enter', face: 'josephBefore' }],
      },
      camera: [cam(0, [1.2, 1.8, 7.4], [0, 2.4, -6], 46), cam(0.7, [1.8, 2.2, 8.6], [0, 1.8, -6], 48), cam(1, [9.6, 5.4, 7.6], [0, 1.4, 10], 50)],
      cues: [
        ['quran', 'c1', 13, ['12:32']],
        ['quran', 'c2', 13, ['12:33']],
        ['quran', 'c3', 7, ['12:34']],
        ['quran', 'c4', 10, ['12:35']],
      ],
    }),
    shot('prison', 5, {
      stage: 'prison',
      env: [{ t: 0, sunElevation: 40, sunAzimuth: 110, lamps: 0.7, wineDream: 0, breadDream: 0 }, { t: 0.3, wineDream: 0 }, { t: 0.4, wineDream: 1 }, { t: 0.5, breadDream: 0 }, { t: 0.6, breadDream: 1 }],
      actors: {
        joseph: [{ t: 0, at: 'seat', pose: 'sit' }],
        compA: [{ t: 0, at: 'compA', pose: 'sit' }],
        compB: [{ t: 0, at: 'compB', pose: 'sit' }],
        guard: [{ t: 0, at: 'guard' }],
      },
      camera: [cam(0, [-6.0, 3.0, -4.6], [0.4, 1.0, -0.6], 52), cam(0.3, [-5.3, 2.7, -4.85], [0.6, 1.2, -0.4], 50), cam(1, [-5.0, 2.5, -4.9], [0.4, 1.5, 0], 46)],
      cues: [
        ['quran', 'c1', 6, ['12:36']],
        ['quran', 'c2', 7, ['12:36']],
        ['quran', 'c3', 9, ['12:36']],
        ['quran', 'c4', 8, ['12:36']],
        ['reconstruction', 'c5', 8, ['12:36']],
      ],
    }),
    shot('prison', 6, {
      stage: 'prison',
      env: [{ t: 0, sunElevation: 40, sunAzimuth: 120, lamps: 0.7, wineDream: 1, breadDream: 1 }, { t: 0.72, wineDream: 1, breadDream: 1 }, { t: 0.85, breadDream: 0 }, { t: 1, wineDream: 0.35 }],
      actors: {
        joseph: [{ t: 0, at: 'seat', pose: 'sit' }],
        compA: [{ t: 0, at: 'compA', pose: 'sit' }],
        compB: [{ t: 0, at: 'compB', pose: 'sit' }],
      },
      camera: [cam(0, [-5.0, 2.5, -4.8], [0.4, 1.4, -0.4], 46), cam(0.5, [-3.6, 2.8, -4.8], [0.2, 1.1, 0], 50), cam(1, [-5.2, 2.4, -4.3], [0.6, 1.5, -0.6], 44)],
      cues: [
        ['quran', 'c1', 13, ['12:37']],
        ['quran', 'c2', 8, ['12:38']],
        ['quran', 'c3', 8, ['12:39']],
        ['quran', 'c4', 11, ['12:40']],
        ['quran', 'c5', 12, ['12:41']],
        ['reconstruction', 'c6', 7, []],
      ],
    }),
    shot('prison', 7, {
      stage: 'prison',
      env: [{ t: 0, sunElevation: 40, sunAzimuth: 120, prisonDoor: 0, cycleMix: 0, cycle: 0.45, lamps: 0.8 }, { t: 0.14, prisonDoor: 1 }, { t: 0.42, prisonDoor: 1 }, { t: 0.5, prisonDoor: 0, cycleMix: 0 }, { t: 0.58, cycleMix: 1 }, { t: 1, cycle: 5.45, cycleMix: 1 }],
      actors: {
        compA: [{ t: 0, at: 'compA', pose: 'sit' }, { t: 0.08, at: 'compAStand' }, { t: 0.3, at: 'door' }, { t: 0.42, at: 'yard', vis: 1 }, { t: 0.46, at: 'yard', vis: 0 }],
        joseph: [{ t: 0, at: 'seat', pose: 'sit' }, { t: 0.08, at: 'seat', pose: 'stand' }, { t: 0.26, at: 'inner', face: 'door' }],
        guard: [{ t: 0, at: 'guard' }],
      },
      camera: [cam(0, [-3.1, 1.9, -1.2], [0, 1.4, 6], 48), cam(0.48, [-2.8, 1.95, -0.6], [0.2, 1.6, 8], 46), cam(0.56, [-3.4, 3.2, -3.8], [0.4, 1.0, 5], 52), cam(1, [-3.0, 3.0, -4.2], [0.4, 1.2, 5], 50)],
      cues: [
        ['quran', 'c1', 10, ['12:42']],
        ['quran', 'c2', 11, ['12:42']],
        ['interpretation', 'c3', 11, ['12:42']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 6. The king's dream (12:43-49)
// -----------------------------------------------------------------------------
const COURT_ENV: EnvKeyframe = { t: 0, sunElevation: 46, sunAzimuth: 160, lamps: 0.7, notables: 1 };
const DREAM_ENV: EnvKeyframe = { t: 0, sunElevation: 7, sunAzimuth: 250, dream: 1, mist: 1, haze: 0.3 };

const chKingsDream: ChapterDef = {
  id: 'kings-dream',
  refs: ['12:43', '12:44', '12:46', '12:47', '12:48', '12:49'],
  reading: [{ surah: 12, from: 43, to: 49 }],
  focus: ['fat-cows', 'lean-cows', 'green-ears', 'dry-ears', 'throne', 'notables'],
  explore: { shot: 1, u: 0.92, spawn: { x: 0, z: 16, yaw: 0.25 } },
  shots: [
    shot('kings-dream', 0, {
      stage: 'court',
      env: [COURT_ENV],
      actors: {
        king: [{ t: 0, at: 'throne', pose: 'sitHigh' }],
        notablesL: [{ t: 0, at: 'notablesL', face: 'midAisle' }],
        notablesR: [{ t: 0, at: 'notablesR', face: 'midAisle' }],
        guards: [{ t: 0, at: 'guards' }],
      },
      camera: [cam(0, [0, 3.2, 12], [0, 2.4, -16], 42), cam(0.6, [-1.4, 2.6, 3.5], [0, 2.2, -17], 44), cam(1, [1.2, 2.4, -2.5], [0, 2.2, -18], 40)],
      cues: [
        ['quran', 'c1', 13, ['12:43']],
        ['quran', 'c2', 7, ['12:43']],
        ['quran', 'c3', 8, ['12:44']],
        ['interpretation', 'c4', 10, ['12:43']],
      ],
    }),
    shot('kings-dream', 1, {
      stage: 'dream',
      min: 48,
      env: [
        { ...DREAM_ENV, fatCows: 0, leanCows: 0, devour: 0, greenEars: 0, dryEars: 0 },
        { t: 0.04, fatCows: 0 },
        { t: 0.16, fatCows: 1 },
        { t: 0.28, leanCows: 0 },
        { t: 0.4, leanCows: 1 },
        { t: 0.44, devour: 0 },
        { t: 0.66, devour: 1 },
        { t: 0.7, greenEars: 0 },
        { t: 0.78, greenEars: 1 },
        { t: 0.82, dryEars: 0 },
        { t: 0.9, dryEars: 1 },
      ],
      camera: [cam(0, [-4, 3.8, 15], [-14, 1, -1], 48), cam(0.3, [-20, 2.6, 12], [-26, 1, -8], 48), cam(0.66, [-3, 2.6, 8], [-14, 0.8, -1.5], 46), cam(1, [17, 2.0, 6.6], [10, 0.6, -1.4], 44)],
      cues: [
        ['quran', 'c1', 9, ['12:43']],
        ['quran', 'c2', 8, ['12:43']],
        ['reconstruction', 'c3', 12, ['12:43']],
      ],
      lead: 10,
    }),
    shot('kings-dream', 2, {
      stage: 'prison',
      env: [{ t: 0, sunElevation: 30, sunAzimuth: 120, prisonDoor: 1, lamps: 0.3 }],
      actors: {
        messenger: [{ t: 0, at: 'yard' }, { t: 0.22, at: 'messengerIn', face: 'inner' }],
        joseph: [{ t: 0, at: 'seat', pose: 'sit' }, { t: 0.14, at: 'seat', pose: 'stand' }, { t: 0.3, at: 'inner', face: 'messengerIn' }],
        guard: [{ t: 0, at: 'guard' }],
      },
      camera: [cam(0, [-3.4, 1.95, -1.5], [0.2, 1.4, 6], 48), cam(1, [-2.4, 1.8, -0.9], [0.4, 1.4, 5], 44)],
      cues: [
        ['quran', 'c1', 11, ['12:45']],
        ['quran', 'c2', 15, ['12:46']],
      ],
    }),
    shot('kings-dream', 3, {
      stage: 'dream',
      min: 50,
      env: [
        { ...DREAM_ENV, dream: 0.65, mist: 0.6, fatCows: 1, leanCows: 1, greenEars: 1, dryEars: 1, devour: 0, year: 0 },
        { t: 0.03, year: 0 },
        { t: 0.22, year: 7 },
        { t: 0.26, year: 7 },
        { t: 0.45, year: 14 },
        { t: 0.5, year: 14 },
        { t: 0.56, year: 15 },
        { t: 1, year: 15, sunElevation: 4 },
      ],
      camera: [cam(0, [-6, 5, 16], [-16, 0.8, -2], 52), cam(0.42, [-4, 4.4, 13], [-24, 0.8, -6], 52), cam(0.8, [4, 4.0, 13], [8, 0.6, -1], 50), cam(1, [-2, 9, 22], [-6, 0, -4], 54)],
      cues: [
        ['quran', 'c1', 11, ['12:47']],
        ['quran', 'c2', 11, ['12:48']],
        ['quran', 'c3', 10, ['12:49']],
        ['interpretation', 'c4', 13, ['12:47', '12:48', '12:49']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 7. Release and recognition (12:50-53)
// -----------------------------------------------------------------------------
const chRelease: ChapterDef = {
  id: 'release',
  refs: ['12:50', '12:51', '12:52', '12:53'],
  reading: [{ surah: 12, from: 50, to: 53 }],
  focus: ['throne', 'notables', 'prison', 'window'],
  explore: { shot: 2, u: 1, spawn: { x: -2.5, z: 11, yaw: 0.15 } },
  shots: [
    shot('release', 0, {
      stage: 'court',
      env: [COURT_ENV],
      actors: {
        king: [{ t: 0, at: 'throne', pose: 'sitHigh' }],
        notablesL: [{ t: 0, at: 'notablesL', face: 'midAisle' }],
        notablesR: [{ t: 0, at: 'notablesR', face: 'midAisle' }],
        messenger: [{ t: 0, at: 'speaker', face: 'throne' }, { t: 0.55, at: 'speaker', pose: 'bow', face: 'throne' }, { t: 1, at: 'aisle' }],
        guards: [{ t: 0, at: 'guards' }],
      },
      camera: [cam(0, [6.8, 2.6, -2], [0, 2, -16], 46), cam(1, [6.2, 2.4, 0], [0, 1.8, -10], 46)],
      cues: [['quran', 'c1', 7, ['12:50']]],
      min: 14,
    }),
    shot('release', 1, {
      stage: 'prison',
      env: [{ t: 0, sunElevation: 34, sunAzimuth: 120, prisonDoor: 1, lamps: 0.3 }],
      actors: {
        messenger: [{ t: 0, at: 'messengerYard' }, { t: 0.15, at: 'messengerIn', face: 'inner' }, { t: 0.8, at: 'messengerIn', face: 'inner' }, { t: 1, at: 'yard' }],
        joseph: [{ t: 0, at: 'inner', face: 'messengerIn' }],
        guard: [{ t: 0, at: 'guard' }],
      },
      camera: [cam(0, [-1.6, 1.85, -1.3], [0.3, 1.4, 6], 46), cam(1, [-2.2, 1.8, -1.6], [0.4, 1.5, 6], 42)],
      cues: [
        ['quran', 'c1', 14, ['12:50']],
        ['summary', 'c2', 9, ['12:50']],
      ],
    }),
    shot('release', 2, {
      stage: 'court',
      env: [COURT_ENV],
      actors: {
        king: [{ t: 0, at: 'throne', pose: 'sitHigh' }],
        notablesL: [{ t: 0, at: 'notablesL', face: 'midAisle' }],
        notablesR: [{ t: 0, at: 'notablesR', face: 'midAisle' }],
        women: [{ t: 0, at: 'women', face: 'throne' }],
        wife: [{ t: 0, at: 'women', vis: 0 }, { t: 0.48, at: 'women', vis: 0 }, { t: 0.5, at: 'wifeFront', vis: 1, face: 'throne' }],
        guards: [{ t: 0, at: 'guards' }],
      },
      camera: [cam(0, [0.8, 2.2, -2.6], [0, 2.0, -17], 44), cam(0.5, [-4.35, 2.0, -5.2], [0, 1.8, -14], 46), cam(1, [-4.05, 2.0, -6.4], [0, 2.0, -16], 42)],
      cues: [
        ['quran', 'c1', 7, ['12:51']],
        ['quran', 'c2', 7, ['12:51']],
        ['quran', 'c3', 11, ['12:51']],
      ],
    }),
    shot('release', 3, {
      stage: 'prison',
      env: [{ t: 0, sunElevation: 38, sunAzimuth: 130, prisonDoor: 1, lamps: 0.2 }],
      actors: {
        joseph: [{ t: 0, at: 'windowLook', face: 'windowLook' }, { t: 0.55, at: 'windowLook' }, { t: 0.66, at: 'inner' }, { t: 0.8, at: 'doorOut' }, { t: 1, at: 'yard' }],
        guard: [{ t: 0, at: 'guard' }],
      },
      camera: [cam(0, [2.0, 1.8, -3.6], [6, 2.6, -1.2], 50), cam(0.58, [1.4, 1.9, -3], [2, 1.6, 4], 50), cam(1, [-0.4, 1.9, 0.4], [0, 1.6, 14], 48)],
      cues: [
        ['quran', 'c1', 12, ['12:52']],
        ['quran', 'c2', 12, ['12:53']],
        ['interpretation', 'c3', 13, ['12:52', '12:53']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 8. Authority and storehouses (12:54-57)
// -----------------------------------------------------------------------------
const chStore: ChapterDef = {
  id: 'storehouses',
  refs: ['12:54', '12:55', '12:56', '12:57'],
  reading: [{ surah: 12, from: 54, to: 57 }],
  focus: ['granaries', 'fields', 'measure', 'throne'],
  explore: { shot: 1, u: 0.75, spawn: { x: 6, z: 24, yaw: 0.2 } },
  shots: [
    shot('storehouses', 0, {
      stage: 'court',
      env: [COURT_ENV],
      actors: {
        king: [{ t: 0, at: 'throne', pose: 'sitHigh' }],
        notablesL: [{ t: 0, at: 'notablesL', face: 'midAisle' }],
        notablesR: [{ t: 0, at: 'notablesR', face: 'midAisle' }],
        joseph: [{ t: 0, at: 'door' }, { t: 0.32, at: 'josephBefore', face: 'throne' }, { t: 0.8, at: 'josephBefore' }, { t: 0.95, at: 'beside' }],
        guards: [{ t: 0, at: 'guards' }],
      },
      camera: [cam(0, [0.6, 2.2, 15.2], [0, 1.8, 4], 46), cam(0.3, [0.8, 1.9, -5.4], [0, 1.7, -14], 42), cam(0.8, [1.4, 2.0, -7.2], [0, 2.0, -16], 40), cam(0.9, [3.2, 2.75, -8.2], [-0.4, 2.0, -17], 42), cam(1, [6.6, 3.2, -9.6], [-1, 2.0, -18], 44)],
      cues: [
        ['quran', 'c1', 9, ['12:54']],
        ['quran', 'c2', 10, ['12:54']],
        ['quran', 'c3', 9, ['12:55']],
      ],
    }),
    shot('storehouses', 1, {
      stage: 'storehouses',
      min: 50,
      env: [{ t: 0, sunElevation: 40, sunAzimuth: 135, fields: 1, crop: 0, stored: 0, year: 1, cycleMix: 0.35, cycle: 0.4 }, { t: 1, crop: 3.95, stored: 0.85, year: 7, cycle: 3.4 }],
      actors: {
        joseph: [{ t: 0, at: 'overseer' }, { t: 0.4, at: 'overseer' }, { t: 0.55, at: 'fieldEdge' }, { t: 0.8, at: 'fieldEdge' }, { t: 0.95, at: 'overseer' }],
        farmersA: [{ t: 0, at: 'farmersA', pose: 'reach' }],
        farmersB: [{ t: 0, at: 'farmersB', pose: 'reach' }],
        carriers: [{ t: 0, at: 'carriers', pose: 'carry' }, { t: 0.3, at: 'carriersIn', pose: 'carry' }, { t: 0.55, at: 'carriers', pose: 'carry' }, { t: 0.8, at: 'carriersIn', pose: 'carry' }, { t: 1, at: 'carriers', pose: 'carry' }],
        scribe: [{ t: 0, at: 'scribe', pose: 'sit' }],
      },
      camera: [cam(0, [-46, 22, 82], [-4, 2, 20], 46), cam(0.5, [26, 14, 46], [-2, 3, 4], 46), cam(1, [-8, 3.6, 22], [0, 3, -6], 48)],
      cues: [
        ['quran', 'c1', 10, ['12:56']],
        ['summary', 'c2', 11, ['12:47']],
        ['quran', 'c3', 9, ['12:56']],
        ['reconstruction', 'c4', 10, []],
      ],
    }),
    shot('storehouses', 2, {
      stage: 'storehouses',
      min: 44,
      env: [{ t: 0, sunElevation: 44, sunAzimuth: 150, fields: 1, crop: 0.98, stored: 0.85, year: 8, seekers: 0, haze: 0.2 }, { t: 0.25, fields: 0, haze: 0.42, seekers: 1 }, { t: 1, stored: 0.25, year: 14 }],
      actors: {
        joseph: [{ t: 0, at: 'overseer' }],
        officials: [{ t: 0, at: 'officials' }],
        seekers: [{ t: 0, at: 'queue:0.0', vis: 0 }, { t: 0.2, at: 'queue:0.25', vis: 1 }, { t: 0.72, at: 'queue:0.96' }],
        carriers: [{ t: 0, at: 'measureSpot', pose: 'offer' }],
      },
      camera: [cam(0, [24, 10, 44], [0, 2, 20], 46), cam(0.4, [7, 6.2, 16], [0, 1.8, 24], 46), cam(0.6, [-3, 2.0, 2.8], [0, 1.6, 30], 46), cam(1, [-6.4, 2.2, 3.4], [0, 1.4, 28], 42)],
      cues: [
        ['quran', 'c1', 11, ['12:48']],
        ['summary', 'c2', 10, ['12:58']],
        ['quran', 'c3', 9, ['12:57']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 9. The brothers return (12:58-87)
// -----------------------------------------------------------------------------
const MARKET_ENV: EnvKeyframe = { t: 0, sunElevation: 40, sunAzimuth: 145, measure: 1, marketCamels: 1, haze: 0.22 };

const chBrothers: ChapterDef = {
  id: 'brothers',
  refs: ['12:58', '12:59', '12:67', '12:69', '12:70', '12:76', '12:80', '12:84', '12:87'],
  reading: [{ surah: 12, from: 58, to: 87 }],
  focus: ['measure', 'gates', 'saddlebags', 'cup', 'tent', 'jacob'],
  explore: { shot: 0, u: 0.6, spawn: { x: 7.8, z: 10.2, yaw: Math.PI * 0.85 } },
  shots: [
    shot('brothers', 0, {
      stage: 'market',
      env: [MARKET_ENV],
      actors: {
        joseph: [{ t: 0, at: 'seat', pose: 'sitHigh' }],
        brothers: [{ t: 0, at: 'beforeFar' }, { t: 0.14, at: 'before', face: 'seat' }],
        servants: [{ t: 0, at: 'servants', face: 'before' }, { t: 0.55, at: 'measure', pose: 'offer' }],
        officials: [{ t: 0, at: 'doorJ' }],
        seekers: [{ t: 0, at: 'seekers' }],
      },
      camera: [cam(0, [1.4, 3.1, -12.6], [0, 0.9, -2], 50), cam(0.5, [-1.4, 3.0, -12.4], [0.4, 1.0, -2], 46), cam(0.68, [3.4, 3.1, -11], [0.3, 1.1, -2.5], 46), cam(0.84, [9, 3.3, -10], [0, 1.3, -3.5], 46), cam(1, [14.4, 3.4, -9.9], [0, 1.4, -4], 46)],
      cues: [
        ['quran', 'c1', 10, ['12:58']],
        ['quran', 'c2', 10, ['12:59']],
        ['quran', 'c3', 9, ['12:60']],
        ['quran', 'c4', 12, ['12:62']],
      ],
    }),
    shot('brothers', 1, {
      stage: 'homeland',
      env: [{ ...DAY, homeCamels: 1 }],
      actors: {
        nine: [{ t: 0, at: 'before', face: 'jacob' }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }],
        youngestGrown: [{ t: 0, at: 'youngestHome' }],
        campfolk: [{ t: 0, at: 'campfolk', face: 'jacob' }],
      },
      camera: [cam(0, [14, 2.8, 6.5], [0, 1.2, 8], 48), cam(0.6, [11.5, 2.2, 4.2], [0, 1.0, 8.5], 48), cam(1, [12, 2.0, 3.6], [0, 1.0, 9], 44)],
      cues: [
        ['quran', 'c1', 11, ['12:63']],
        ['quran', 'c2', 13, ['12:64']],
        ['quran', 'c3', 9, ['12:65']],
        ['quran', 'c4', 12, ['12:66']],
        ['quran', 'c5', 9, ['12:67']],
      ],
    }),
    shot('brothers', 2, {
      stage: 'market',
      min: 30,
      env: [MARKET_ENV],
      actors: {
        groupA: [{ t: 0, at: 'approach' }, { t: 0.5, at: 'gateA' }, { t: 0.85, at: 'inA' }],
        groupB: [{ t: 0, at: 'approach' }, { t: 0.5, at: 'gateB' }, { t: 0.85, at: 'inB' }],
        groupC: [{ t: 0, at: 'approach' }, { t: 0.5, at: 'gateC' }, { t: 0.85, at: 'inC' }],
        youngest: [{ t: 0, at: 'approach' }, { t: 0.52, at: 'gateB' }, { t: 0.88, at: 'inB' }],
      },
      camera: [cam(0, [6, 26, 104], [0, 2, 30], 50), cam(1, [2, 20, 76], [0, 2.4, 24], 56)],
      cues: [
        ['quran', 'c1', 12, ['12:68']],
        ['interpretation', 'c2', 11, ['12:67']],
      ],
    }),
    shot('brothers', 3, {
      stage: 'market',
      env: [MARKET_ENV],
      actors: {
        joseph: [{ t: 0, at: 'asideJ', face: 'aside' }],
        youngest: [{ t: 0, at: 'aside', face: 'asideJ' }],
      },
      camera: [cam(0, [-4.4, 1.85, -8.9], [-9.8, 1.4, -10.6], 46), cam(1, [-4.9, 1.8, -9.2], [-9.8, 1.5, -10.4], 40)],
      cues: [['quran', 'c1', 13, ['12:69']]],
      min: 18,
    }),
    shot('brothers', 4, {
      stage: 'market',
      env: [{ ...MARKET_ENV, cup: 0 }, { t: 0.04, cup: 0 }, { t: 0.12, cup: 0.5 }, { t: 0.82, cup: 0.5 }, { t: 0.88, cup: 1 }],
      actors: {
        brothers: [{ t: 0, at: 'camels' }, { t: 0.16, at: 'depart:0.3' }, { t: 0.3, at: 'stopped', face: 'crier' }],
        youngest: [{ t: 0, at: 'bags' }, { t: 0.17, at: 'depart:0.28' }, { t: 0.31, at: 'stopped', face: 'crier' }],
        servants: [{ t: 0, at: 'bags', pose: 'reach' }, { t: 0.12, at: 'bags' }, { t: 0.2, at: 'gateB', vis: 0 }],
        crier: [{ t: 0, at: 'gateB', vis: 0 }, { t: 0.14, at: 'gateB', vis: 1 }, { t: 0.2, at: 'crier', pose: 'call' }],
        searchers: [{ t: 0, at: 'gateB', vis: 0 }, { t: 0.3, at: 'gateB', vis: 1 }, { t: 0.42, at: 'searchers' }, { t: 0.7, at: 'bags', pose: 'reach' }, { t: 0.88, at: 'bags', pose: 'stand' }],
        joseph: [{ t: 0, at: 'gateB', vis: 0 }, { t: 0.56, at: 'gateB', vis: 0 }, { t: 0.6, at: 'gateB', vis: 1 }, { t: 0.72, at: 'crier', face: 'bags' }],
      },
      camera: [cam(0, [-26, 3.4, 30], [-11, 1.4, 35], 46), cam(0.3, [-4, 3.2, 46], [-12, 1.4, 36], 48), cam(0.74, [2.4, 2.6, 31], [-12, 1.2, 36], 46), cam(1, [-6.6, 2.0, 33.6], [-11, 1.0, 35], 40)],
      cues: [
        ['quran', 'c1', 12, ['12:70']],
        ['quran', 'c2', 6, ['12:71']],
        ['quran', 'c3', 10, ['12:72']],
        ['quran', 'c4', 8, ['12:73']],
        ['quran', 'c5', 10, ['12:75']],
        ['quran', 'c6', 10, ['12:76']],
        ['quran', 'c7', 10, ['12:76']],
      ],
    }),
    shot('brothers', 5, {
      stage: 'market',
      env: [{ ...MARKET_ENV, cup: 1 }],
      actors: {
        brothers: [{ t: 0, at: 'stopped', face: 'crier' }],
        youngest: [{ t: 0, at: 'bags', face: 'crier' }],
        joseph: [{ t: 0, at: 'crier', face: 'stopped' }],
        searchers: [{ t: 0, at: 'searchers' }],
      },
      camera: [cam(0, [1.4, 2.2, 26.6], [-14, 1.4, 40], 46), cam(1, [0.4, 2.0, 27.2], [-14, 1.4, 40], 40)],
      cues: [
        ['quran', 'c1', 11, ['12:77']],
        ['quran', 'c2', 10, ['12:78']],
        ['quran', 'c3', 10, ['12:79']],
        ['quran', 'c4', 12, ['12:80']],
        ['quran', 'c5', 9, ['12:80']],
      ],
    }),
    shot('brothers', 6, {
      stage: 'homeland',
      env: [{ t: 0, sunElevation: 7, sunAzimuth: 278, lamps: 0.6, campLife: 0.6, homeCamels: 1 }, { t: 1, sunElevation: -3, lamps: 1 }],
      actors: {
        nine: [{ t: 0, at: 'before', face: 'jacob' }],
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }, { t: 0.36, at: 'jacobDoor', pose: 'sit' }, { t: 0.46, at: 'jacobDoor', pose: 'grief' }, { t: 0.8, at: 'jacobDoor', pose: 'grief' }, { t: 0.9, at: 'jacobDoor', pose: 'sit' }],
        campfolk: [{ t: 0, at: 'campfolk', face: 'jacob' }],
      },
      camera: [cam(0, [12, 2.6, 9], [0, 1.0, 7], 48), cam(0.45, [8.8, 1.7, 5.2], [0, 1.0, 4], 44), cam(1, [10.4, 2.4, 6.8], [0, 1.1, 6], 46)],
      cues: [
        ['quran', 'c1', 9, ['12:81']],
        ['quran', 'c2', 12, ['12:83']],
        ['quran', 'c3', 11, ['12:84']],
        ['quran', 'c4', 10, ['12:85']],
        ['quran', 'c5', 9, ['12:86']],
        ['quran', 'c6', 10, ['12:87']],
      ],
    }),
  ],
};

// -----------------------------------------------------------------------------
// 10. The family reunion (12:88-101)
// -----------------------------------------------------------------------------
const chReunion: ChapterDef = {
  id: 'reunion',
  refs: ['12:90', '12:92', '12:93', '12:96', '12:99', '12:100', '12:101'],
  reading: [{ surah: 12, from: 88, to: 101 }],
  focus: ['dais', 'reunion-sky', 'glad-shirt', 'joseph'],
  explore: { shot: 3, u: 1, spawn: { x: 6, z: 18, yaw: 0.3 } },
  shots: [
    shot('reunion', 0, {
      stage: 'market',
      env: [MARKET_ENV],
      actors: {
        joseph: [{ t: 0, at: 'seat', pose: 'sitHigh' }, { t: 0.5, at: 'seat', pose: 'sitHigh' }, { t: 0.58, at: 'seatStand' }],
        nine: [{ t: 0, at: 'before', face: 'seat' }],
        eldest: [{ t: 0, at: 'beforeFar', face: 'seat' }],
        youngest: [{ t: 0, at: 'asideJ', vis: 0 }, { t: 0.5, at: 'asideJ', vis: 1 }, { t: 0.56, at: 'measure', face: 'before' }],
        officials: [{ t: 0, at: 'doorJ' }],
      },
      camera: [cam(0, [-0.8, 3.8, -12.8], [0, 1.2, -1.5], 48), cam(0.55, [0.9, 3.4, -12.4], [0, 1.4, -2], 44), cam(0.76, [-4, 3.2, -10.2], [0, 1.5, -5], 44), cam(1, [-7.2, 3.1, -5.1], [0, 1.6, -7.4], 46)],
      cues: [
        ['quran', 'c1', 12, ['12:88']],
        ['quran', 'c2', 8, ['12:89']],
        ['quran', 'c3', 11, ['12:90']],
        ['quran', 'c4', 9, ['12:91']],
        ['quran', 'c5', 10, ['12:92']],
      ],
    }),
    shot('reunion', 1, {
      stage: 'homeland',
      env: [{ t: 0, sunElevation: -4, sunAzimuth: 80, lamps: 1, campLife: 0.5, gladShirt: 0 }, { t: 0.62, gladShirt: 0, sunElevation: 2 }, { t: 0.72, gladShirt: 1 }, { t: 1, sunElevation: 12, lamps: 0.2 }],
      actors: {
        jacob: [{ t: 0, at: 'jacobDoor', pose: 'sit' }, { t: 0.78, at: 'jacobDoor', pose: 'sit' }, { t: 0.9, at: 'jacobDoor', pose: 'stand' }],
        campfolk: [{ t: 0, at: 'campfolk', face: 'jacob' }],
        bearer: [{ t: 0, at: 'out:0.85', vis: 0 }, { t: 0.42, at: 'out:0.85', vis: 1 }, { t: 0.66, at: 'bearerEnd', face: 'jacob' }],
      },
      camera: [cam(0, [11, 2.6, 7.5], [0, 1.1, 6], 46), cam(0.45, [12, 3.2, 8], [-20, 2, 34], 46), cam(0.7, [9.2, 1.9, 6.8], [0, 1.0, 5], 44), cam(0.87, [3.4, 1.7, 4.6], [-2, 1.6, 8], 48), cam(1, [2.8, 1.75, 0.9], [-4, 3, 18], 50)],
      cues: [
        ['quran', 'c1', 11, ['12:93']],
        ['quran', 'c2', 10, ['12:94']],
        ['quran', 'c3', 7, ['12:95']],
        ['quran', 'c4', 11, ['12:96']],
        ['quran', 'c5', 8, ['12:96']],
      ],
    }),
    shot('reunion', 2, {
      stage: 'homeland',
      env: [{ t: 0, sunElevation: 14, sunAzimuth: 100, lamps: 0, campLife: 1, homeCamels: 1, gladShirt: 1 }],
      actors: {
        jacob: [{ t: 0, at: 'tentStep', face: 'before' }],
        nine: [{ t: 0, at: 'before', pose: 'kneel', face: 'tentStep' }],
        youngestGrown: [{ t: 0, at: 'josephAmong', face: 'tentStep' }],
        campfolk: [{ t: 0, at: 'campfolk', face: 'tentStep' }],
      },
      camera: [cam(0, [-11, 2.6, 6], [0, 1.0, 9], 46), cam(1, [-9.6, 2.2, 5.6], [0, 1.1, 9], 42)],
      cues: [
        ['quran', 'c1', 9, ['12:97']],
        ['quran', 'c2', 9, ['12:98']],
      ],
    }),
    shot('reunion', 3, {
      stage: 'reunion',
      min: 58,
      env: [
        { t: 0, sunElevation: 2, sunAzimuth: 290, lamps: 0.6, dais: 1, dream: 0, bodies: 0, bow: 0 },
        { t: 0.55, dream: 0, bodies: 0, sunElevation: -3, lamps: 1 },
        { t: 0.68, dream: 0.45, bodies: 1 },
        { t: 0.74, bow: 0 },
        { t: 0.88, bow: 1 },
        { t: 1, sunElevation: -6 },
      ],
      actors: {
        joseph: [{ t: 0, at: 'welcome', face: 'arrive' }, { t: 0.3, at: 'embrace', face: 'arrive' }, { t: 0.4, at: 'embrace' }, { t: 0.52, at: 'josephHall' }],
        jacob: [{ t: 0, at: 'approach:0.4' }, { t: 0.28, at: 'arrive', face: 'embrace' }, { t: 0.4, at: 'arrive' }, { t: 0.52, at: 'daisJ', pose: 'sitHigh' }, { t: 0.72, at: 'daisJ', pose: 'sitHigh', face: 'josephHall' }, { t: 0.82, at: 'daisJ', pose: 'prostrate', face: 'josephHall' }],
        mother: [{ t: 0, at: 'approach:0.38' }, { t: 0.29, at: 'family', face: 'embrace' }, { t: 0.42, at: 'family' }, { t: 0.54, at: 'daisM', pose: 'sitHigh' }, { t: 0.72, at: 'daisM', pose: 'sitHigh', face: 'josephHall' }, { t: 0.82, at: 'daisM', pose: 'prostrate', face: 'josephHall' }],
        brothers: [{ t: 0, at: 'approach:0.2' }, { t: 0.3, at: 'approach:0.85' }, { t: 0.5, at: 'brothersRow', face: 'josephHall' }, { t: 0.74, at: 'brothersRow', face: 'josephHall' }, { t: 0.84, at: 'brothersRow', pose: 'prostrate', face: 'josephHall' }],
        youngest: [{ t: 0, at: 'approach:0.25' }, { t: 0.31, at: 'approach:0.9' }, { t: 0.52, at: 'centre', face: 'josephHall' }, { t: 0.75, at: 'centre', face: 'josephHall' }, { t: 0.85, at: 'centre', pose: 'prostrate', face: 'josephHall' }],
        attendants: [{ t: 0, at: 'attendants' }],
      },
      camera: [
        cam(0, [-6, 2.6, 2], [6, 1.2, 20], 50),
        cam(0.3, [-12, 3.2, 15], [2, 1.6, 14], 46),
        cam(0.45, [5, 4.2, 31], [1, 2.4, 4], 44),
        cam(0.55, [-11, 4.2, 4], [2, 2.0, -8], 50),
        cam(0.75, [-8, 3.8, 9.5], [-4, 7, -14], 54),
        cam(1, [-2.5, 4.0, 7.5], [-6, 11, -16], 56),
      ],
      cues: [
        ['quran', 'c1', 11, ['12:99']],
        ['quran', 'c2', 8, ['12:100']],
        ['quran', 'c3', 10, ['12:100']],
        ['interpretation', 'c4', 14, ['12:100', '12:4']],
      ],
      lead: 8,
    }),
    shot('reunion', 4, {
      stage: 'reunion',
      min: 40,
      tail: 5,
      env: [{ t: 0, sunElevation: -7, sunAzimuth: 290, lamps: 1, dream: 0.4, bodies: 1, bow: 1 }, { t: 0.7, bodies: 1, dream: 0.4 }, { t: 1, bodies: 0, dream: 0, sunElevation: -14 }],
      actors: {
        joseph: [{ t: 0, at: 'josephPray', pose: 'raise' }],
        jacob: [{ t: 0, at: 'daisJ', pose: 'sitHigh' }],
        mother: [{ t: 0, at: 'daisM', pose: 'sitHigh' }],
        brothers: [{ t: 0, at: 'brothersRow', face: 'josephPray' }],
        youngest: [{ t: 0, at: 'centre', face: 'josephPray' }],
      },
      camera: [cam(0, [0.8, 2.6, -1.6], [0, 3, 30], 50), cam(0.6, [1.6, 3.6, -3], [0, 8, 40], 54), cam(1, [2, 9, -6], [0, 24, 60], 58)],
      cues: [
        ['quran', 'c1', 13, ['12:100']],
        ['quran', 'c2', 13, ['12:101']],
        ['quran', 'c3', 11, ['12:101']],
      ],
    }),
  ],
};

export const CHAPTERS: readonly ChapterDef[] = [chDream, chWell, chCaravan, chHousehold, chPrison, chKingsDream, chRelease, chStore, chBrothers, chReunion];

/** Total guided length of a chapter in seconds. */
export function chapterDuration(ch: ChapterDef): number {
  return ch.shots.reduce((s, sh) => s + sh.duration, 0);
}

/** Index of the king's dream chapter (the dream explorer is offered there). */
export const KINGS_DREAM_CHAPTER = CHAPTERS.findIndex((c) => c.id === 'kings-dream');

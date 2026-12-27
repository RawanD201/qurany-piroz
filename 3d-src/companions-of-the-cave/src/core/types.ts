/**
 * Shared contracts between modules. Each subsystem's public class `implements`
 * the matching interface here; the App integrates against these interfaces only.
 */
import type * as THREE from 'three';

export type Vec3Tuple = [number, number, number];

// ---------------------------------------------------------------------------
// Quality & frame
// ---------------------------------------------------------------------------

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityProfile {
  level: QualityLevel;
  /** Upper bound for renderer pixel ratio (before the user's resolution scale). */
  maxPixelRatio: number;
  /** Lower bound used by adaptive resolution. */
  minPixelRatio: number;
  shadows: boolean;
  shadowMapSize: number;
  /** Terrain grid spacing near the cave (fine) and over the valley (uniform), in metres. */
  terrainFine: number;
  terrainUniform: number;
  /** Cell size of the cave mesh (metres; smaller = more detail). */
  caveCell: number;
  /** Multiplier for trees, shrubs and boulders. */
  vegetationScale: number;
  /** Number of townspeople silhouettes. */
  peopleCount: number;
  /** Dust motes drifting in the light at the cave mouth. */
  motes: number;
  /** Extra per-pixel detail noise on terrain and rock. */
  detail: boolean;
}

export interface FrameContext {
  /** Seconds since last frame, clamped to <= 0.1. 0 while the world is paused. */
  dt: number;
  /** World clock in seconds (does not advance while paused). */
  time: number;
  /** Real seconds since last frame (advances while paused; for UI/camera smoothing). */
  realDt: number;
  camera: THREE.PerspectiveCamera;
  reducedMotion: boolean;
}

/** Anything that lives in the scene and updates each frame. */
export interface WorldSystem {
  readonly object: THREE.Object3D;
  update(ctx: FrameContext): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Time (an artistic visualisation; see src/world/time.ts)
// ---------------------------------------------------------------------------

/**
 * The world clock. `days` counts days from the night the young men entered the
 * cave (0 = that midnight). The Quran states the duration of their stay as
 * "three hundred years and add nine" (18:25) and that God knows best how long
 * they tarried (18:26); it does not describe days, seasons or the world
 * outside — those are visualised artistically.
 */
export interface TimeView {
  days: number;
  /** Years since entering (days / tropical year). */
  year: number;
  /** Local solar hour 0..24. */
  hour: number;
  /** Day of the (artistic) calendar year 0..365. */
  dayOfYear: number;
  /** Smoothed rate of the clock in days per real second. */
  rate: number;
  /** 0 = individual days and nights are shown .. 1 = days are averaged (no flicker). */
  dayBlur: number;
  /** 0 = the current season is shown .. 1 = seasons are averaged. */
  seasonBlur: number;
}

export interface SeasonState {
  /** 0..1 freshness of grass (green in the wet season, golden when dry). */
  green: number;
  /** 0..1 foliage on deciduous trees. */
  leaf: number;
  /** 0..1 autumn colouring. */
  autumn: number;
  /** 0..1 snow on the high ground. */
  snow: number;
  /** Name of the season for the read-out. */
  name: 'spring' | 'summer' | 'autumn' | 'winter' | 'averaged';
}

// ---------------------------------------------------------------------------
// Characters (all artistic reconstruction)
// ---------------------------------------------------------------------------

/**
 * The young men while travelling (an indistinct group; their number is not
 * stated — 18:22), or the one of them sent to the city (18:19).
 * `u` is progress along the route: 0 = the city's edge .. 1 = inside the cave.
 */
export type CompanionsMode = 'hidden' | 'group' | 'messenger';

/** The sleepers in the cleft of the cave: indistinct, draped forms. */
export type SleepersState = 'hidden' | 'asleep' | 'waking' | 'awake';

/** "Their dog stretching out his paws on the threshold" (18:18). */
export type DogState = 'hidden' | 'walking' | 'threshold';

/** The people of the city. */
export type CrowdState = 'hidden' | 'city' | 'gathered';

/** Full-screen explanatory overlays used by the guided account. */
export type OverlayId = 'claims' | 'duration';

export type FollowSubject = 'companions' | 'messenger' | 'dog';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'rustle' // soft cloth as the sleepers stir
  | 'coin' // a small clink: "this your silver coin" (18:19)
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'earth' | 'grass' | 'path' | 'rock' | 'cave' | 'street' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight. */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 how deep inside the cave the listener is (0 = outside). */
  inside: number;
  /** 0..1 closeness to the sleepers (silence around them). */
  nearSleepers: number;
  /** Clock rate in days per second (fast time-lapses are quiet). */
  timeRate: number;
  /** 0..1 grass freshness (fewer birds in the dry season). */
  green: number;
  /** 0..1 audible people (the crowd at the cave). */
  crowd: number;
  /** Player walking speed 0..1 (0 when cinematic). */
  walkSpeed: number;
  surface: SurfaceKind;
}

export interface AudioVolumes {
  master: number;
  ambience: number;
  effects: number;
  muted: boolean;
}

export interface IAudio {
  unlock(): Promise<void>;
  readonly unlocked: boolean;
  setVolumes(v: AudioVolumes): void;
  update(p: AudioFrameParams, dt: number): void;
  cue(name: AudioCue): void;
  suspend(): void;
  resume(): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

/**
 * Every statement shown to users is classified:
 *  - 'quran': stated in the Quran (always with verse references)
 *  - 'interpretation': an interpretation of the verses or a view of commentators
 *  - 'tradition': a claim of later historical or religious sources
 *    (names, dates, proposed sites) — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "18:22" or "18:9-12". */
export type VerseRef = string;

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
}

export interface InfoContent {
  title: string;
  summary: string;
  /** The role of this object/location in the experience. */
  role: string;
  statements: InfoStatement[];
  /** Verses the user can open from the panel. */
  refs: VerseRef[];
}

export type HotspotId =
  | 'cave'
  | 'entrance'
  | 'sleepers'
  | 'cleft'
  | 'dog'
  | 'sunlight'
  | 'timeline'
  | 'duration'
  | 'number'
  | 'companions'
  | 'inscription'
  | 'city'
  | 'coin'
  | 'path'
  | 'valley'
  | 'generations'
  | 'seasons'
  | 'people'
  | 'building'
  | 'location';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position; y is the ground (or cave floor) + `lift`, or absolute when `y` is set. */
  x: number;
  z: number;
  lift: number;
  y?: number;
  /** Show a floating marker (some hotspots are reached by clicking scenery or from the list). */
  marker: boolean;
  /** Markers inside the cave are only shown nearby. */
  inside?: boolean;
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId = 'faith' | 'retreat' | 'sleep' | 'time' | 'awakening' | 'made-known';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Positions are world coordinates; a `y` value may be given as
 * `{ ground: n }` meaning "n metres above the ground (or cave floor) at that x/z".
 */
export type ShotY = number | { ground: number };
export type ShotPoint = [number, ShotY, number];

export type CameraShot =
  | { kind: 'static'; duration: number; position: ShotPoint; target: ShotPoint; fov?: number }
  | {
      kind: 'path';
      duration: number;
      points: ShotPoint[];
      targets: ShotPoint[] | 'ahead';
      ease?: Ease;
      fov?: number;
    }
  | {
      kind: 'orbit';
      duration: number;
      center: ShotPoint;
      radius: number;
      height: number;
      /** Degrees, 0 = +x axis, counter-clockwise seen from above. */
      fromDeg: number;
      toDeg: number;
      ease?: Ease;
      fov?: number;
    }
  | {
      kind: 'follow';
      duration: number;
      subject: FollowSubject;
      offset: Vec3Tuple;
      lookOffset?: Vec3Tuple;
      fov?: number;
    };

export type TimelineEvent =
  | { at: number; type: 'time'; to: number; seconds: number; ease?: Ease }
  | { at: number; type: 'companions'; mode: CompanionsMode; u?: number; toU?: number; seconds?: number }
  | { at: number; type: 'dog'; state: DogState }
  | { at: number; type: 'sleepers'; state: SleepersState }
  | { at: number; type: 'crowd'; state: CrowdState }
  | { at: number; type: 'compare'; on: boolean }
  | { at: number; type: 'outline'; on: boolean }
  | { at: number; type: 'overlay'; id: OverlayId | null; step?: number }
  | { at: number; type: 'timeReadout'; on: boolean }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  /** Absolute days (see TimeView). */
  days: number;
  companions: CompanionsMode;
  companionsU: number;
  dog: DogState;
  sleepers: SleepersState;
  crowd: CrowdState;
  compare: boolean;
  outline: boolean;
}

export interface ChapterDefinition {
  id: ChapterId;
  /** Seconds. The chapter ends (and may auto-advance) when the timeline reaches it. */
  duration: number;
  initial: WorldSnapshot;
  shots: CameraShot[];
  events: TimelineEvent[];
  /** Times (seconds) at which narration lines 0..n-1 appear (text comes from the locale). */
  narrationTimes: number[];
  /** Verse ranges shown in the chapter's reference list. */
  refs: VerseRef[];
  /** Where the user is placed if they choose "Explore from here". */
  exploreSpawn: { x: number; z: number; yawDeg: number; inside?: boolean };
}

/** Facade the Director uses to drive the world (implemented by the App). */
export interface WorldControl {
  applySnapshot(s: WorldSnapshot): void;
  runEvent(e: TimelineEvent): void;
  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3;
  groundHeight(x: number, z: number, y?: number): number;
}

export interface DirectorState {
  active: boolean;
  chapterIndex: number;
  chapterId: ChapterId | null;
  time: number;
  duration: number;
  paused: boolean;
  narrationIndex: number;
  finished: boolean;
  chapterEnded: boolean;
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface Settings {
  quality: 'auto' | QualityLevel;
  resolutionScale: number;
  adaptiveResolution: boolean;
  shadows: boolean;
  reducedMotion: boolean;
  masterVolume: number;
  ambienceVolume: number;
  effectsVolume: number;
  muted: boolean;
  /** Read the English narration aloud with the device's speech voice (narrator only). */
  narrationVoice: boolean;
  autoAdvance: boolean;
  /** How fast the guided journey plays (one of PLAYBACK_SPEEDS). */
  playbackSpeed: number;
  largeText: boolean;
  showArabic: boolean;
  lookSensitivity: number;
  walkSpeed: number;
  reverseDrag: boolean;
  language: string;
}

export type ViewpointId = 'terrace' | 'threshold' | 'chamber' | 'mouthView' | 'path' | 'ridge' | 'valley' | 'city';

/** Free-mode timeline speeds: one day, one year or the whole stay per playback. */
export type TimelineSpeed = 'days' | 'seasons' | 'centuries';

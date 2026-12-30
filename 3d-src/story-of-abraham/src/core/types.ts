/**
 * Shared contracts between modules. Each subsystem's public class `implements`
 * the matching interface here; the App integrates against these interfaces only.
 */
import type { SkyTurn } from '../gfx/stars/stars';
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
  /** Grid spacing multiplier for terrain (1 = finest; larger = coarser). */
  terrainSpacing: number;
  /** Multiplier applied to every particle count (1 = full). */
  particleScale: number;
  /** Multiplier for rocks / shrubs / palms. */
  vegetationScale: number;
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
  /** Root object added to the scene by the App. */
  readonly object: THREE.Object3D;
  update(ctx: FrameContext): void;
  /** Rebuild or rescale for a new quality profile (optional). */
  setQuality?(q: QualityProfile): void;
  /** Release every GPU resource, listener and timer owned by the system. */
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Time of day / environment
// ---------------------------------------------------------------------------

/**
 * Lighting presets. The Quran speaks of the night covering him, of the star and the moon going
 * down and of the sun rising (6:76-78), and of the sun coming from the east (2:258). Other times
 * of day are artistic choices.
 */
export type TimeOfDayName = 'starry' | 'night' | 'predawn' | 'sunrise' | 'morning' | 'forenoon' | 'afternoon' | 'dusk';

/** What a scene sets in the sky itself: directions towards the lights, and how strongly each is seen (0..1). */
export interface Heavens {
  star: { dir: THREE.Vector3; power: number };
  moon: { dir: THREE.Vector3; power: number };
  /** The turning of all the other stars. */
  turn: SkyTurn;
}

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 or instant=true jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** Sun light used for shadows (also used as moonlight at night). */
  readonly keyLight: THREE.DirectionalLight;
}

export interface IEnvironment extends WorldSystem {
  readonly timeOfDay: ITimeOfDay;
  setShadowsEnabled(enabled: boolean): void;
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'fall' // something heavy comes down
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'sand' | 'rock' | 'none';

/** Sounds a scene adds to those of the land (0..1 each). */
export interface SceneSound {
  /** People talking far off, without words. */
  crowd?: number;
  /** Flocks. */
  flock?: number;
  fire?: number;
  /** Rock moving deep down. */
  rumble?: number;
  birds?: number;
  crickets?: number;
  /** Tools on wood and brick. */
  work?: number;
  wind?: number;
}

export interface AudioFrameParams {
  /** What the scene of the chapter adds. */
  scene: SceneSound;
  /** 0..1 wind strength. */
  wind: number;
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
  /** Create / resume the AudioContext. Must be called from a user gesture. */
  unlock(): Promise<void>;
  readonly unlocked: boolean;
  setVolumes(v: AudioVolumes): void;
  /** Continuous mix update, called every frame. */
  update(p: AudioFrameParams, dt: number): void;
  cue(name: AudioCue): void;
  /** Fade out and suspend (pause menu, hidden tab). */
  suspend(): void;
  resume(): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

/**
 * Every statement shown to users is classified:
 *  - 'quran': a direct statement of the Quran (with verse references)
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'artistic';

/** Verse reference string, e.g. "26:63" or "26:61-63". */
export type VerseRef = string;

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
}

export interface InfoContent {
  title: string;
  /** One-paragraph English description. */
  summary: string;
  /** The role of this object/location in the experience. */
  role: string;
  statements: InfoStatement[];
  /** Verses the user can open from the panel. */
  refs: VerseRef[];
}

export type HotspotId = 'peoplesCity' | 'temple' | 'fathersHouse' | 'fireGround' | 'hills' | 'tent' | 'valley' | 'house';

export interface HotspotDefinition {
  id: HotspotId;
  stage: StageId;
  /** Marker position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
  lift: number;
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId =
  | 'the-heavens'
  | 'his-father'
  | 'the-idols'
  | 'the-breaking'
  | 'the-question'
  | 'the-fire'
  | 'the-king'
  | 'the-leaving'
  | 'four-birds'
  | 'barren-valley'
  | 'the-sacrifice'
  | 'the-guests'
  | 'the-pleading'
  | 'the-house'
  | 'the-call'
  | 'peace';

/** The chapters are told in parts, which the timeline keeps together. */
export type PartId = 'people' | 'land' | 'valley' | 'guests' | 'house' | 'peace';

export type StageId = 'town' | 'hills' | 'valley';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Positions are world coordinates; a `y` value may be given as
 * `{ ground: n }` meaning "n metres above the ground at that x/z".
 */
export type ShotY = number | { ground: number };
export type ShotPoint = [number, ShotY, number];

export type CameraShot =
  | {
      kind: 'static';
      duration: number;
      position: ShotPoint;
      target: ShotPoint;
      fov?: number;
    }
  | {
      /** Camera moves along a smooth curve through `points`, looking at `targets` (interpolated) or along the path. */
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
    };

export type TimelineEvent =
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  /** The land the chapter is set in, and the scene played on it. */
  stage: StageId;
  scene: ChapterId | null;
  timeOfDay: TimeOfDayName;
}

export interface ChapterDefinition {
  id: ChapterId;
  part: PartId;
  /** Seconds. The chapter ends (and may auto-advance) when the timeline reaches it. */
  duration: number;
  initial: WorldSnapshot;
  /** Played back to back; total duration should be >= chapter duration (last shot holds). */
  shots: CameraShot[];
  events: TimelineEvent[];
  /** Times (seconds) at which narration lines 0..n-1 appear (text comes from the locale). */
  narrationTimes: number[];
  /** Verse ranges shown in the chapter's reference list. */
  refs: VerseRef[];
  /** Where the user is placed if they choose "Explore from here". */
  exploreSpawn: { x: number; z: number; yawDeg: number };
}

/** Facade the Director uses to drive the world (implemented by the App). */
export interface WorldControl {
  applySnapshot(s: WorldSnapshot): void;
  runEvent(e: TimelineEvent): void;
  /** Lets `seconds` go by at once, unseen and unheard (when jumping along the timeline). */
  pass(seconds: number): void;
  groundHeight(x: number, z: number): number;
}

export interface DirectorState {
  active: boolean;
  chapterIndex: number;
  chapterId: ChapterId | null;
  /** Seconds into the current chapter. */
  time: number;
  duration: number;
  paused: boolean;
  /** Index of the narration line currently shown (-1 none). */
  narrationIndex: number;
  /** True after the last chapter has ended. */
  finished: boolean;
  /** True when the current chapter reached its end and is waiting to advance. */
  chapterEnded: boolean;
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface Settings {
  quality: 'auto' | QualityLevel;
  /** 0.5 .. 1 multiplier on the device pixel ratio. */
  resolutionScale: number;
  /** Adaptive resolution when frame rate drops. */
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
  /** Show Arabic text alongside translations in the key-verse card. */
  showArabic: boolean;
  lookSensitivity: number;
  walkSpeed: number;
  reverseDrag: boolean;
  language: string;
}

export type ViewpointId = 'overCity' | 'street' | 'templeCourt' | 'hillTop' | 'byTheTent' | 'valleyMouth' | 'byTheHouse';

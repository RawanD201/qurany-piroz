/**
 * Shared contracts between modules. Each subsystem's public class implements
 * the matching interface here; the App integrates against these interfaces.
 */
import type * as THREE from 'three';

export type Vec3Tuple = [number, number, number];

// ---------------------------------------------------------------------------
// Quality & frame
// ---------------------------------------------------------------------------

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityProfile {
  level: QualityLevel;
  /** Upper bound for the renderer pixel ratio (before the user's resolution scale). */
  maxPixelRatio: number;
  /** Lower bound used by adaptive resolution. */
  minPixelRatio: number;
  shadows: boolean;
  shadowMapSize: number;
  /** Multiplier for crop tufts, ground plants, rocks and shrubs (1 = full). */
  vegetationScale: number;
  /** Rows of palms around each garden (1 or 2). */
  palmRows: number;
  /** Multiplier for particle counts (falling leaves, motes, birds). */
  particleScale: number;
  /** Terrain grid spacing inside the estate (metres). */
  gridSpacing: number;
  /** Extra per-pixel detail (noise layers) on ground and foliage. */
  detail: boolean;
}

export interface FrameContext {
  /** Seconds since the last frame, clamped to <= 0.1. 0 while the world is paused. */
  dt: number;
  /** World clock in seconds (does not advance while paused). */
  time: number;
  /** Real seconds since the last frame (advances while paused; for UI and camera smoothing). */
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
// Time of day
// ---------------------------------------------------------------------------

/**
 * Lighting presets. The Quran gives no times of day for the parable; the
 * Arabic of 18:40–42 uses "to become (by morning)" (tuṣbiḥa / aṣbaḥa), so the
 * ruin is revealed in the morning. Every other choice is artistic.
 */
export type TimeOfDayName = 'morning' | 'midday' | 'afternoon' | 'golden' | 'storm' | 'dusk' | 'night' | 'dawn' | 'overcast' | 'reflection';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** 0..1 wind strength (blended). */
  readonly wind: number;
  readonly keyLight: THREE.DirectionalLight;
}

// ---------------------------------------------------------------------------
// Characters (all artistic reconstruction; faceless and symbolic)
// ---------------------------------------------------------------------------

export type ActorId = 'owner' | 'companion';

/** Body language of the two symbolic figures. */
export type Pose =
  | 'stand'
  | 'walk'
  /** Sweeping both arms out over the garden (pride in what he owns). */
  | 'present'
  /** One hand on the chest, chin raised (boasting). */
  | 'boast'
  /** Open palms turned upward (the companion, speaking of Allah). */
  | 'palmsUp'
  /** One hand lowered towards the ground ("created thee of dust"). */
  | 'pointDown'
  /** One hand raised towards the sky. */
  | 'pointUp'
  /** Hands together in front, turning over and over (18:42). */
  | 'wring'
  /** Head bowed, arms hanging. */
  | 'bowed'
  /** Kneeling with the head bowed. */
  | 'kneel';

export interface ActorPlacement {
  x: number;
  z: number;
  yawDeg: number;
  pose: Pose;
}

export type FollowSubject = 'owner' | 'companion' | 'pair';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'creak' // wood under strain
  | 'collapse' // a trellis falling
  | 'gust' // one gust of wind
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'earth' | 'path' | 'grass' | 'wood' | 'stone' | 'leaves' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  /** 0..1 daylight. */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 garden ruin. */
  ruin: number;
  /** 0..1 how fast the ruin is advancing (destruction under way). */
  ruinRate: number;
  /** Metres from the listener to the nearest running water (Infinity if dry). */
  waterDistance: number;
  /** 0..1 how close the listener is to the gardens. */
  nearGardens: number;
  /** 0..1 walking intensity (0 when cinematic). */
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
  cue(name: AudioCue, distance?: number): void;
  suspend(): void;
  resume(): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

/**
 * Every statement shown to users is classified:
 *  - 'quran': the Quranic account — stated in the passage (always with references)
 *  - 'interpretation': an explanation of meaning, a word study or a view of commentators
 *  - 'artistic': an artistic reconstruction made for this experience
 */
export type Classification = 'quran' | 'interpretation' | 'artistic';

/** Verse reference string, e.g. "18:42" or "18:37-41". */
export type VerseRef = string;

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
}

export interface InfoContent {
  title: string;
  summary: string;
  /** The role of this object or place in the experience. */
  role: string;
  statements: InfoStatement[];
  refs: VerseRef[];
}

export type HotspotId =
  | 'gardens'
  | 'grapevines'
  | 'arbor'
  | 'datePalms'
  | 'tillage'
  | 'river'
  | 'channels'
  | 'entrance'
  | 'crossing'
  | 'spring'
  | 'overlook'
  | 'surroundings'
  | 'owner'
  | 'companion'
  | 'workers'
  | 'ruinedTrellises'
  | 'lostWater'
  | 'barrenGround'
  | 'witheredPalms'
  | 'lesson'
  | 'identities';

export type HotspotVisibility = 'always' | 'flourishing' | 'ruined';

export interface HotspotDefinition {
  id: HotspotId;
  x: number;
  z: number;
  /** Marker height above the ground. */
  lift: number;
  /** Show a floating marker (some hotspots are reached by clicking scenery or from the list). */
  marker: boolean;
  visibleWhen: HotspotVisibility;
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId = 'two-gardens' | 'wealth-and-pride' | 'the-conversation' | 'the-destruction' | 'reflection';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/** A y value may be `{ ground: n }`: n metres above the ground at that x/z. */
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
      /** Degrees, 0 = +x, counter-clockwise seen from above. */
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

/** Who speaks the words of a key verse (the Quran reports the speech of both men). */
export type Speaker = 'owner' | 'companion';

export type ActorAction =
  | { action: 'place'; x: number; z: number; yawDeg: number; pose: Pose }
  | { action: 'walk'; path: Array<[number, number]>; pace?: number }
  | { action: 'pose'; pose: Pose }
  | { action: 'face'; target: ActorId | [number, number] }
  | { action: 'hide' };

export type TimelineEvent =
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  /** Blend the gardens towards a ruin value (0 flourishing .. 1 ruined). */
  | { at: number; type: 'ruin'; value: number; seconds: number }
  | ({ at: number; type: 'actor'; who: ActorId } & ActorAction)
  | { at: number; type: 'workers'; visible: boolean }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null; speaker?: Speaker };

export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  ruin: number;
  owner: ActorPlacement | null;
  companion: ActorPlacement | null;
  workers: boolean;
}

export interface ChapterDefinition {
  id: ChapterId;
  duration: number;
  initial: WorldSnapshot;
  shots: CameraShot[];
  events: TimelineEvent[];
  /** Seconds at which narration lines 0..n-1 appear (text comes from the locale). */
  narrationTimes: number[];
  refs: VerseRef[];
  exploreSpawn: { x: number; z: number; yawDeg: number };
}

/** Facade the Director uses to drive the world (implemented by the App). */
export interface WorldControl {
  applySnapshot(s: WorldSnapshot): void;
  runEvent(e: TimelineEvent): void;
  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3;
  groundHeight(x: number, z: number): number;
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
  /** 0.5 .. 1 multiplier on the device pixel ratio. */
  resolutionScale: number;
  adaptiveResolution: boolean;
  shadows: boolean;
  reducedMotion: boolean;
  masterVolume: number;
  ambienceVolume: number;
  effectsVolume: number;
  muted: boolean;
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

export type ViewpointId = 'crossing' | 'entrance' | 'arbor' | 'eastRows' | 'tillage' | 'spring' | 'overlook' | 'southPlain';

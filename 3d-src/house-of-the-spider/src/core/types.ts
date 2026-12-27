/**
 * Shared contracts between modules. Each subsystem's public class `implements`
 * the matching interface here; the App integrates against these interfaces only.
 *
 * Units: the scene is a corner of a garden seen at the scale of a spider, so
 * world units are CENTIMETRES (+y up). The web hangs in the plane z = 0 and is
 * seen from its front at +z.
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
  /** Multiplier applied to every particle count (rain, spiderlings; 1 = full). */
  particleScale: number;
  /** Multiplier for grass blades, flowers and leaves. */
  vegetationScale: number;
  /** Multiplier for the dew drops on the web. */
  dewScale: number;
  /** Extra per-pixel detail noise on the ground and the wood. */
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
  /** Root object added to the scene by the App. */
  readonly object: THREE.Object3D;
  update(ctx: FrameContext): void;
  /** Release every GPU resource, listener and timer owned by the system. */
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Time of day / weather
// ---------------------------------------------------------------------------

/**
 * Lighting presets. The verse names no time or weather; every light in the
 * experience is an artistic choice (orb weavers often spin at dusk or at night,
 * which the building chapter follows).
 */
export type TimeOfDayName = 'dawn' | 'morning' | 'overcast' | 'storm' | 'golden' | 'dusk' | 'night';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** 0..1 wind strength (blended). */
  readonly wind: number;
  /** Key light used for shadows (sun, or moon at night). */
  readonly keyLight: THREE.DirectionalLight;
}

// ---------------------------------------------------------------------------
// Story state (all staging is an artistic reconstruction around Quran 29:41)
// ---------------------------------------------------------------------------

/**
 * The female orb weaver, the builder of the house.
 *  - hidden: not in the scene
 *  - hub: waiting head-down at the centre of the web
 *  - building: spinning the web (follows the build progress)
 *  - hunting: runs out to the caught fly and wraps it
 *  - sheltering: the storm — hidden under the curled leaf of her retreat
 *  - courted: at the hub while the male signals
 *  - seizing: seizes and wraps the male
 *  - guarding: beside her egg sac at the retreat
 *  - consumed: her young cover her and she fades away (symbolic, never shown in detail)
 */
export type FemaleState = 'hidden' | 'hub' | 'building' | 'hunting' | 'sheltering' | 'courted' | 'seizing' | 'guarding' | 'consumed';

/**
 * The male.
 *  - waiting: at the edge of the web, on the frame
 *  - approaching: walks in along a spoke
 *  - plucking: stops and plucks the threads (courtship signal)
 *  - mating: beside her at the hub
 *  - seized: caught by her
 *  - wrapped: only the silk parcel remains (symbolic)
 */
export type MaleState = 'hidden' | 'waiting' | 'approaching' | 'plucking' | 'mating' | 'seized' | 'wrapped';

/** The fly: absent, flying in, caught and struggling, or wrapped as a silk parcel. */
export type PreyState = 'none' | 'flying' | 'caught' | 'wrapped';

/**
 * The young.
 *  - eggs: inside the silk egg sac
 *  - hatching: coming out of the sac
 *  - clustered: gathered quietly around the sac
 *  - onMother: climbing over their mother (matriphagy, shown symbolically)
 *  - dispersing: scattering away
 */
export type YoungState = 'hidden' | 'eggs' | 'hatching' | 'clustered' | 'onMother' | 'dispersing';

export interface StorySnapshot {
  timeOfDay: TimeOfDayName;
  /** 0..1 how much of the web has been spun (1 = finished). */
  build: number;
  /** 0..1 how much of the web is torn away (two tears, see layout TEARS). */
  damage: number;
  /** 0..1 dew on the threads. */
  dew: number;
  /** 0..1 rain. */
  rain: number;
  female: FemaleState;
  male: MaleState;
  prey: PreyState;
  young: YoungState;
  /** 0..1 the windows of the family home in the distance are lit. */
  homeLit: number;
}

/** Free exploration offers three moments. */
export type FreeScene = 'web' | 'storm' | 'nest';

export type FollowSubject = 'female' | 'male' | 'prey' | 'young';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'pluck' // the male plucks a thread: a low, soft twang
  | 'snap' // a thread breaks
  | 'wrap' // silk drawn around a parcel: a dry rustle
  | 'hatch' // the young come out: tiny ticks
  | 'fade' // the mother is gone: a low hush
  | 'home' // the windows are lit: a warm swell
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight (night ambience when low). */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 rain. */
  rain: number;
  /** 0..1 the fly's buzzing, and its distance to the listener (cm). */
  buzz: number;
  buzzDistance: number;
  /** 0..1 while she is spinning. */
  spinning: number;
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
 *  - 'quran': stated in Quran 29:41 (or another cited verse), with references
 *  - 'interpretation': an explanation of the verse's words or a commentator's view,
 *    including the Hevi commentary on 29:41
 *  - 'science': an observation of biology about spiders and silk (with the
 *    species where it is true), not a claim about the verse
 *  - 'artistic': a visual reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'science' | 'artistic';

/** Verse reference string, e.g. "29:41" or "29:41-43". */
export type VerseRef = string;

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
}

export interface InfoContent {
  title: string;
  /** One-paragraph description. */
  summary: string;
  /** The role of this object/location in the experience. */
  role: string;
  statements: InfoStatement[];
  /** Verses the user can open from the panel. */
  refs: VerseRef[];
}

export type HotspotId =
  | 'parable'
  | 'web'
  | 'hub'
  | 'radii'
  | 'spiral'
  | 'frame'
  | 'silk'
  | 'dew'
  | 'female'
  | 'feminine'
  | 'male'
  | 'prey'
  | 'tear'
  | 'retreat'
  | 'eggSac'
  | 'young'
  | 'home';

/** When a marker is offered. */
export type HotspotVisibility = 'always' | 'web' | 'female' | 'male' | 'prey' | 'torn' | 'nest';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (cm). */
  position: Vec3Tuple;
  /** Show a floating marker (some hotspots are reached by clicking the scene or from the list). */
  marker: boolean;
  visibleWhen: HotspotVisibility;
  /** Narrative markers (the parable, "she takes", the home) are drawn in a different colour. */
  narrative?: boolean;
  /** Markers further than this (cm) are hidden (small things use a short range). */
  range?: number;
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Verse segments (phrases of 29:41 shown on screen as the account unfolds)
// ---------------------------------------------------------------------------

export type SegmentId = 'likeness' | 'spider' | 'house' | 'frailest' | 'ifTheyKnew';

/** A key-verse card shows either a phrase of 29:41 or a whole verse. */
export type KeyVerseId = SegmentId | VerseRef;

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId =
  | 'the-parable'
  | 'she-takes-a-house'
  | 'thread-and-trap'
  | 'the-frailest-house'
  | 'the-suitor'
  | 'after-the-mating'
  | 'the-mother-and-her-young'
  | 'if-they-but-knew';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Positions are world coordinates (cm); a `y` value may be given
 * as `{ ground: n }` meaning "n cm above the ground at that x/z".
 */
export type ShotY = number | { ground: number };
export type ShotPoint = [number, ShotY, number];

export type CameraShot =
  | { kind: 'static'; duration: number; position: ShotPoint; target: ShotPoint; fov?: number }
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
      /** Degrees, 0 = +x axis, counter-clockwise seen from above (270 = in front of the web, at +z). */
      fromDeg: number;
      toDeg: number;
      ease?: Ease;
      fov?: number;
    }
  | {
      /** Follows a moving subject with an offset (world axes). */
      kind: 'follow';
      duration: number;
      subject: FollowSubject;
      offset: Vec3Tuple;
      lookOffset?: Vec3Tuple;
      fov?: number;
    };

export type TimelineEvent =
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  /** The web is spun from its current progress to `to` over `seconds`. */
  | { at: number; type: 'build'; to: number; seconds: number }
  /** The web is torn to `to` over `seconds` (the tears open in order, see layout TEARS). */
  | { at: number; type: 'damage'; to: number; seconds: number }
  | { at: number; type: 'dew'; to: number; seconds: number }
  | { at: number; type: 'rain'; to: number; seconds: number }
  /** A gust bends the web for `seconds`. */
  | { at: number; type: 'gust'; strength: number; seconds: number }
  /** A leaf falls from the bush through the web (it tears the first hole as it passes). */
  | { at: number; type: 'leaf' }
  | { at: number; type: 'female'; state: FemaleState }
  | { at: number; type: 'male'; state: MaleState }
  | { at: number; type: 'prey'; state: PreyState }
  | { at: number; type: 'young'; state: YoungState }
  | { at: number; type: 'home'; to: number; seconds: number }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; id: KeyVerseId | null };

export interface ChapterDefinition {
  id: ChapterId;
  /** Seconds. The chapter ends (and may auto-advance) when the timeline reaches it. */
  duration: number;
  initial: StorySnapshot;
  /** Played back to back; total duration should be >= chapter duration (last shot holds). */
  shots: CameraShot[];
  events: TimelineEvent[];
  /** Times (seconds) at which narration lines 0..n-1 appear (text comes from the locale). */
  narrationTimes: number[];
  /** Verse ranges shown in the chapter's reference list. */
  refs: VerseRef[];
  /** The viewpoint free exploration starts from if the user chooses "Explore from here". */
  exploreView: ViewpointId;
}

/** Facade the Director uses to drive the world (implemented by the App). */
export interface WorldControl {
  applySnapshot(s: StorySnapshot): void;
  runEvent(e: TimelineEvent): void;
  /** Current focus of a subject, for 'follow' shots. */
  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3;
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
  adaptiveResolution: boolean;
  shadows: boolean;
  reducedMotion: boolean;
  masterVolume: number;
  ambienceVolume: number;
  effectsVolume: number;
  muted: boolean;
  /** Read the narration aloud with the device's speech voice (narrator only). */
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

/** Free-mode views (the camera orbits around each one's target). */
export type ViewpointId = 'front' | 'hub' | 'edge' | 'anchor' | 'below' | 'retreat' | 'garden' | 'home';

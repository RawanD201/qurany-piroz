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
  /** Multiplier applied to every particle count (1 = full). */
  particleScale: number;
  /** Number of townspeople silhouettes. */
  townspeopleCount: number;
  /** Multiplier for palms, shrubs and rocks. */
  vegetationScale: number;
  /** Extra per-pixel detail noise on terrain and walls. */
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
  /** Rebuild or rescale for a new quality profile (optional). */
  setQuality?(q: QualityProfile): void;
  /** Release every GPU resource, listener and timer owned by the system. */
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Time of day / environment
// ---------------------------------------------------------------------------

/**
 * Lighting presets. The Quran says only that "morning found" the onlookers
 * reflecting (28:82, Pickthall). Every other time of day — the display in
 * full daylight, the sinking at dusk — is an artistic choice.
 */
export type TimeOfDayName = 'morning' | 'afternoon' | 'golden' | 'dusk' | 'gloom' | 'night' | 'aftermath';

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
// Settlement & destruction
// ---------------------------------------------------------------------------

/** Whether Qarun's dwelling stands or the aftermath is shown. */
export type SettlementState = 'intact' | 'aftermath';

export type DestructionPhase = 'none' | 'tremor' | 'opening' | 'sinking' | 'settling' | 'done';

/** Live values that drive every destruction visual (written by DestructionController). */
export interface DestructionState {
  phase: DestructionPhase;
  /** Seconds since the sequence started (-1 when not playing). */
  time: number;
  /** 0..1 progress through the sequence (0 intact, 1 aftermath). */
  progress: number;
  /** 0..1 trembling of the ground under the dwelling. */
  tremor: number;
  /** 0..1 how far the fissures have spread and opened. */
  crack: number;
  /** 0..1 progress of the dwelling sinking into the ground. */
  sink: number;
  /** 0..1 amount of airborne dust. */
  dust: number;
  /** 0..1 how far the ground has taken its final, sunken shape. */
  ruin: number;
}

// ---------------------------------------------------------------------------
// Characters (all artistic reconstruction; people are faceless silhouettes)
// ---------------------------------------------------------------------------

/** Where the townspeople are shown. */
export type TownsFormation =
  | 'hidden'
  | 'daily' // scattered in streets, the square and the fields
  | 'advisers' // daily life, plus a group of his people before the dwelling's gate (28:76–77)
  | 'lining' // lining the main street as the procession passes (28:79–80)
  | 'rim'; // the morning after, at the edge of the sunken ground (28:82)

/** The groups the townspeople belong to; each opens its own information panel. */
export type CrowdGroup = 'town' | 'advisers' | 'admirers' | 'knowledgeable' | 'onlookers';

/** Qarun's procession "in his pomp" (28:79). Qarun himself is not shown: the closed litter represents him. */
export type ProcessionState = 'hidden' | 'gate' | 'square';

export type FollowSubject = 'procession' | 'admirers' | 'knowledgeable' | 'crowd';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'rumble' // the ground beginning to give way: deep tones only
  | 'crack' // a fissure opening: a short, low crack
  | 'settle' // the last heavy settling of the ground
  | 'gate' // the heavy gate of the dwelling
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'earth' | 'street' | 'paving' | 'rock' | 'rubble' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight (night ambience when low). */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 how close the listener is to the living town (daily-life sounds). */
  nearTown: number;
  /** 0..1 audible procession (footfalls, small bells), already scaled by distance. */
  procession: number;
  /** Destruction values (rumble, cracking). */
  destruction: Readonly<DestructionState>;
  /** Metres from the listener to the centre of Qarun's dwelling. */
  distanceToEstate: number;
  /** True when the aftermath is shown. */
  aftermath: boolean;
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
 *  - 'tradition': a claim of later sources (e.g. the Bible's account of Korah,
 *    reports in commentaries about his wealth) — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "28:81" or "28:76-77". */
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

export type HotspotId =
  | 'town'
  | 'townGate'
  | 'streets'
  | 'houses'
  | 'square'
  | 'fields'
  | 'landscape'
  | 'estate'
  | 'estateGate'
  | 'forecourt'
  | 'hall'
  | 'storerooms'
  | 'treasures'
  | 'garden'
  | 'procession'
  | 'litter'
  | 'townspeople'
  | 'advisers'
  | 'admirers'
  | 'knowledgeable'
  | 'formerGenerations'
  | 'fissures'
  | 'hollow'
  | 'onlookers'
  | 'names';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
  lift: number;
  /** Show a floating marker (some hotspots are reached by clicking scenery or from the list). */
  marker: boolean;
  /** When the marker is visible. */
  visibleWhen: 'always' | 'intact' | 'aftermath';
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId = 'the-wealth' | 'the-advice' | 'the-display' | 'two-views' | 'the-swallowing' | 'the-aftermath';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Positions are world coordinates; a `y` value may be given as
 * `{ ground: n }` meaning "n metres above the ground at that x/z".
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
      /** Degrees, 0 = +x axis, counter-clockwise seen from above. */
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
  | { at: number; type: 'townspeople'; formation: TownsFormation; instant?: boolean }
  | { at: number; type: 'procession'; state: ProcessionState }
  | { at: number; type: 'perspectives'; on: boolean }
  | { at: number; type: 'destroy'; duration: number }
  | { at: number; type: 'settlement'; state: SettlementState }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  settlement: SettlementState;
  townspeople: TownsFormation;
  procession: ProcessionState;
  /** Soft rings under the two groups of onlookers (28:79–80). */
  perspectives: boolean;
}

export interface ChapterDefinition {
  id: ChapterId;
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

export type ViewpointId = 'townGate' | 'square' | 'estateGate' | 'forecourt' | 'storerooms' | 'garden' | 'hill' | 'hollowRim';

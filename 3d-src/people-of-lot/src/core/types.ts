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
  /** Simultaneous falling stones during the destruction. */
  stoneCount: number;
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
 * Lighting presets. The Quran places the departure in "a part of the night"
 * (11:81, 15:65), the rescue "in the last watch of the night" (54:34) and the
 * punishment at "the morning" (11:81), "at the sunrise" (15:73), "early in the
 * morning" (54:38). Other times of day are artistic choices.
 */
export type TimeOfDayName = 'afternoon' | 'golden' | 'dusk' | 'night' | 'predawn' | 'sunrise' | 'wrath' | 'aftermath';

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

/** Whether the township stands or the aftermath is shown. */
export type SettlementState = 'intact' | 'aftermath';

export type DestructionPhase = 'none' | 'gathering' | 'cry' | 'overturning' | 'stones' | 'settling' | 'done';

/** Live values that drive every destruction visual (written by DestructionController). */
export interface DestructionState {
  phase: DestructionPhase;
  /** Seconds since the sequence started (-1 when not playing). */
  time: number;
  /** 0..1 progress through the sequence (0 intact, 1 aftermath). */
  progress: number;
  /** 0..1 darkening and gathering of cloud over the township. */
  gather: number;
  /** Seconds since the Cry (-1 before it). */
  crySince: number;
  /** 0..1 transient heaving of the ground. */
  upheave: number;
  /** 0..1 progress of the overturning, from the breaking of the land until it has come to rest. */
  overturn: number;
  /** How far the land with the township on it is raised (metres); below 0 once it sinks into its pit. */
  lift: number;
  /** How far it has been turned over (radians; π is upside down). */
  turn: number;
  /** 0..1 depth of the pit it leaves behind. */
  pit: number;
  /** Seconds since buildings began to break away from it (-1 before). */
  looseSince: number;
  /** Seconds since it struck the ground (-1 before). */
  landedSince: number;
  /** 0..1 intensity of the falling stones. */
  stones: number;
  /** 0..1 amount of airborne dust. */
  dust: number;
  /** 0..1 how far the ground has taken its final, overturned shape. */
  ruin: number;
}

// ---------------------------------------------------------------------------
// Characters (all artistic reconstruction; prophets and angels are never depicted)
// ---------------------------------------------------------------------------

/** Where the townspeople are shown. */
export type TownsFormation =
  | 'hidden'
  | 'daily' // scattered in streets, fields and the square
  | 'assembly' // many gathered in the square
  | 'approach' // converging on Lot's door with torches
  | 'atDoor' // massed in the street before Lot's door
  | 'scatter'; // dispersing in confusion (54:37), then gone

/** Lot's household and the believers (number not stated in the Quran; shown as a small group). */
export type HouseholdFormation = 'hidden' | 'departing' | 'onRoute' | 'beyond';

/** Abstract representation of the messengers: a diffuse light, never a figure. */
export type MessengerState = 'hidden' | 'approaching' | 'atHouse' | 'reveal';

/** Lot's wife, who was "of those who stayed behind" (7:83). */
export type WifeState = 'hidden' | 'stayed';

export type FollowSubject = 'crowd' | 'household' | 'messengers';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'cry' // the Cry (15:73): an overwhelming, deep blast
  | 'rumble' // ground breaking and overturning
  | 'crash' // the overturned land striking the ground
  | 'reveal' // soft resonance when the messengers make themselves known
  | 'door' // a heavy wooden door
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'earth' | 'street' | 'rock' | 'rubble' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight (night ambience when low). */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 how close the listener is to the living township (daily life sounds). */
  nearTown: number;
  /** 0..1 audible crowd (approach / at the door). */
  crowd: number;
  /** 0..1 torches nearby. */
  fire: number;
  /** Destruction values (rumble, stones, dust wind). */
  destruction: Readonly<DestructionState>;
  /** Metres from the listener to the township centre. */
  distanceToTown: number;
  /** True when the aftermath is shown (quiet, wind only). */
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
  /** One stone impact at a given distance (metres) from the listener. */
  /** A falling stone, `seconds` before it strikes, and the blow itself. */
  incoming(distance: number, pan: number, seconds: number): void;
  impact(distance: number, pan: number, size: number): void;
  /** Breaks off the crash of the land, when leaving that moment. */
  hush(): void;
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
 *  - 'tradition': a claim of later historical, religious or archaeological sources
 *    (e.g. the names Sodom and Gomorrah, proposed locations) — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "11:82" or "11:81-83". */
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
  | 'township'
  | 'gate'
  | 'streets'
  | 'houses'
  | 'courtyard'
  | 'square'
  | 'lotsHouse'
  | 'road'
  | 'fields'
  | 'departureRoute'
  | 'pass'
  | 'townspeople'
  | 'household'
  | 'wife'
  | 'messengers'
  | 'overturned'
  | 'stones'
  | 'landscape'
  | 'identification';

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

export type ChapterId =
  | 'entering'
  | 'the-message'
  | 'the-messengers'
  | 'lots-concern'
  | 'townspeople-approach'
  | 'instruction'
  | 'the-departure'
  | 'the-destruction'
  | 'the-aftermath'
  | 'review';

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
  | { at: number; type: 'household'; formation: HouseholdFormation; instant?: boolean }
  | { at: number; type: 'wife'; state: WifeState }
  | { at: number; type: 'messengers'; state: MessengerState }
  | { at: number; type: 'destroy'; duration: number }
  | { at: number; type: 'settlement'; state: SettlementState }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  settlement: SettlementState;
  townspeople: TownsFormation;
  household: HouseholdFormation;
  wife: WifeState;
  messengers: MessengerState;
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
  /** Lets `seconds` go by at once, unseen and unheard (when jumping along the timeline). */
  pass(seconds: number): void;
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

export type ViewpointId = 'gate' | 'square' | 'lotsHouse' | 'fields' | 'route' | 'overlook' | 'westPlain' | 'ruins';

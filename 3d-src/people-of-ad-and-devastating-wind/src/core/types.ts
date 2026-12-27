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
  /** Crop and grass tufts in the oasis fields. */
  tuftCount: number;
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
  /** Release every GPU resource, listener and timer owned by the system. */
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Time of day / environment
// ---------------------------------------------------------------------------

/**
 * Lighting presets before and after the storm. The Quran states only that
 * "morning found them" with nothing seen but their dwellings (46:25); every
 * other time of day, and all colours, are artistic choices. The storm itself
 * is layered on top of the preset by the storm state.
 */
export type TimeOfDayName = 'afternoon' | 'golden' | 'aftermath';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended, including the storm's darkness). */
  readonly daylight: number;
  /** Key light used for shadows (the sun). */
  readonly keyLight: THREE.DirectionalLight;
}

// ---------------------------------------------------------------------------
// The storm (a deterministic, artistic timeline)
// ---------------------------------------------------------------------------

/** What the free-exploration toggle shows. */
export type WorldState = 'before' | 'storm' | 'aftermath';

export type StormPhase = 'calm' | 'approach' | 'arrival' | 'storm' | 'abating' | 'settling' | 'done';

/** Day or night of the seven nights and eight days (69:7), shortened for display. */
export interface StormPeriod {
  kind: 'day' | 'night';
  /** 1-based: day 1..8, night 1..7. */
  n: number;
}

/** Live values that drive every storm visual (written by StormController). */
export interface StormState {
  phase: StormPhase;
  /** Storm clock in seconds (-1 calm, >= STORM.end done). */
  time: number;
  /** True while the storm clock advances. */
  playing: boolean;
  /** 0..1 progress through the whole sequence. */
  progress: number;
  /** Position of the leading edge along the wind axis (metres from the settlement's centre). */
  front: number;
  /** 0..1 wind before the leading edge arrives (rising breeze). */
  windPre: number;
  /** 0..1 wind behind the leading edge (the storm itself), before gusts. */
  windIn: number;
  /** 0..1 gust factor at the settlement (deterministic noise of time). */
  gust: number;
  /** 0..1 airborne dust behind the leading edge (visibility). */
  dust: number;
  /** 0..1 haze over the whole sky (the horizon dims before the front arrives). */
  haze: number;
  /** 0..1 sky darkening (the sun is hidden). */
  dark: number;
  /** 0..1 extra darkness of the storm's nights (smooth). */
  night: number;
  /** 0..1 structural damage progress. */
  damage: number;
  /** 0..1 sand accumulation. */
  sand: number;
  /** 0..1 fallen palms stripped of their fronds. */
  strip: number;
  /** 0..1 dust settling after the wind (1 = clear). */
  settle: number;
  /** Current day / night of the shortened seven nights and eight days, or null. */
  period: StormPeriod | null;
}

// ---------------------------------------------------------------------------
// Characters (all artistic reconstruction; prophets are never depicted)
// ---------------------------------------------------------------------------

/** Where the townspeople are shown. */
export type TownsFormation =
  | 'hidden'
  | 'daily' // scattered in streets, the plaza, the gates and the oasis
  | 'assembly' // many gathered in the plaza before the columned hall
  | 'watching' // on the western side, facing the approaching cloud (46:24)
  | 'sheltering'; // moving indoors as the wind arrives, then gone

export type FollowSubject = 'crowd' | 'front';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue = 'uiSelect' | 'uiOpen' | 'uiClose';

export type SurfaceKind = 'earth' | 'street' | 'sand' | 'rock' | 'stone' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight. */
  daylight: number;
  /** 0..1 how close the listener is to the living settlement (daily-life sounds). */
  nearTown: number;
  /** Storm values. */
  storm: Readonly<StormState>;
  /** 0..1 wind strength at the listener (including gusts). */
  localWind: number;
  /** 0..1 whether the leading edge has passed the listener. */
  inStorm: number;
  /** True when the aftermath is shown. */
  aftermath: boolean;
  /** Player walking speed 0..1 (0 when cinematic). */
  walkSpeed: number;
  surface: SurfaceKind;
  /** 0..1 a crowd is gathered nearby (sparse murmurs are NOT used; footsteps only). */
  crowd: number;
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
  /** A structure giving way, at a distance (metres) from the listener. */
  collapse(distance: number, pan: number, size: number): void;
  suspend(): void;
  resume(): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

/**
 * Every statement shown to users is classified:
 *  - 'quran': the Quranic account — stated in the cited verses (always with references)
 *  - 'interpretation': an explanation of a passage's meaning, a view of commentators,
 *    or a later (traditional, historical, geographical) claim that the Quran does not make
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'artistic';

/** Verse reference string, e.g. "46:25" or "46:21-25". */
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
  | 'settlement'
  | 'gate'
  | 'walls'
  | 'streets'
  | 'towerHouses'
  | 'courtyard'
  | 'plaza'
  | 'columnHall'
  | 'monuments'
  | 'stronghold'
  | 'oasis'
  | 'herds'
  | 'dunes'
  | 'townspeople'
  | 'warning'
  | 'cloud'
  | 'wind'
  | 'damaged'
  | 'fallenPalms'
  | 'emptyStreets'
  | 'duration'
  | 'location';

/** When a hotspot's marker is shown. */
export type HotspotVisibility = 'always' | 'before' | 'storm' | 'aftermath' | 'notAftermath';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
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

export type ChapterId = 'the-settlement' | 'the-warning' | 'the-sky-darkens' | 'the-wind' | 'seven-nights' | 'the-aftermath' | 'reflection';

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
  | { at: number; type: 'herd'; visible: boolean }
  /** Starts (or resumes) the storm clock from its current value. */
  | { at: number; type: 'stormPlay' }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  /** Storm clock: 'calm' (not begun), a time in seconds, or 'done' (aftermath). */
  storm: 'calm' | 'done' | number;
  /** Whether the storm clock runs from the start of the chapter. */
  stormPlaying: boolean;
  townspeople: TownsFormation;
  herd: boolean;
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

export type ViewpointId = 'westGate' | 'plaza' | 'hall' | 'avenue' | 'oasis' | 'dunes' | 'stronghold' | 'highPlace';

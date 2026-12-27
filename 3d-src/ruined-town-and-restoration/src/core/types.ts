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
  /** Multiplier for trees, shrubs, grass, flowers and rocks. */
  vegetationScale: number;
  /** Multiplier for rubble stones and pottery shards in the ruins. */
  rubbleScale: number;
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
 * Lighting presets. The Quran gives no time of day for this account; the
 * staging (morning arrival, revival late in the day) follows a commentators'
 * explanation of "a day or part of a day" and is labelled as such. Everything
 * else about the light is an artistic choice.
 */
export type TimeOfDayName = 'morning' | 'midday' | 'afternoon' | 'golden' | 'dusk' | 'night' | 'dawn';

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
// Story state (all staging is artistic reconstruction of Quran 2:259)
// ---------------------------------------------------------------------------

/**
 * The man who passed by the town. He is never named and only ever shown as a
 * faceless, robed silhouette.
 *  - hidden: not in the scene
 *  - arriving: walking along the road with his donkey to the resting place
 *  - standing: standing at the resting place, looking up at the ruins
 *  - asking: standing, turned to the town (the question)
 *  - resting: sitting, then lying down in the shade
 *  - veiled: the hundred years — his form is not shown
 *  - revived: brought back to life: he appears lying, then sits up
 *  - sitting: sitting up, looking around
 *  - risen: standing again, facing the town (recognition)
 */
export type TravellerState = 'hidden' | 'arriving' | 'standing' | 'asking' | 'resting' | 'veiled' | 'revived' | 'sitting' | 'risen';

/**
 * His donkey ("Look at thine ass!", 2:259).
 *  - remains: only a few pale, weathered fragments in the sand (abstract, not anatomical)
 *  - restoring: the fragments rise and come together, then the animal's form fills in
 */
export type DonkeyState = 'hidden' | 'arriving' | 'tethered' | 'fading' | 'remains' | 'restoring' | 'restored';

export interface StorySnapshot {
  timeOfDay: TimeOfDayName;
  traveller: TravellerState;
  donkey: DonkeyState;
  /** Food and drink set down at the resting place. */
  provisions: boolean;
  /** 0..100 years elapsed (drives drifting sand, the growing tree, weathering). */
  years: number;
  /** 0..1 life returned to the land (symbolic greening, birds) — artistic. */
  life: number;
}

/** Free exploration offers three moments of the account. */
export type FreeScene = 'ruins' | 'hundred' | 'restored';

export type FollowSubject = 'traveller' | 'donkey' | 'provisions';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'veil' // a soft, low hush as the hundred years begin
  | 'revive' // a quiet, airy swell when he is brought back to life
  | 'gather' // the remains rise and come together
  | 'clothe' // the donkey's form fills in
  | 'snort' // the restored donkey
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
  /** 0..1 life returned (birds). */
  life: number;
  /** True while the hundred years pass (sparse sound only). */
  timelapse: boolean;
  /** Donkey hooves: 0..1 walking intensity and distance to the listener (m). */
  donkeyWalk: number;
  donkeyDistance: number;
  /** Metres from the listener to the town centre. */
  distanceToTown: number;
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
 *  - 'quran': stated in Quran 2:259 (or another cited verse), with references
 *  - 'interpretation': an explanation of the verse's words or a view of commentators
 *  - 'tradition': a later, attributed report (names, places, dates) — not in the Quran
 *  - 'artistic': a visual reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "2:259" or "2:258-260". */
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
  | 'fallenRoofs'
  | 'streets'
  | 'gate'
  | 'well'
  | 'hall'
  | 'fields'
  | 'traveller'
  | 'question'
  | 'restingPlace'
  | 'food'
  | 'drink'
  | 'donkey'
  | 'bones'
  | 'tree'
  | 'recognition'
  | 'land'
  | 'identity';

/** When a marker is offered. */
export type HotspotVisibility = 'always' | 'withTraveller' | 'withProvisions' | 'withDonkey' | 'withRemains' | 'afterHundred' | 'restored';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
  lift: number;
  /** Show a floating marker (some hotspots are reached by clicking scenery or from the list). */
  marker: boolean;
  visibleWhen: HotspotVisibility;
  /** Narrative markers (the question, the resting place, recognition) are drawn in a different colour. */
  narrative?: boolean;
  /** Markers further than this (m) are hidden (small objects use a short range). */
  range?: number;
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Verse segments (phrases of 2:259 shown on screen as the account unfolds)
// ---------------------------------------------------------------------------

export type SegmentId =
  | 'township'
  | 'question'
  | 'death'
  | 'raised'
  | 'howLong'
  | 'aDay'
  | 'hundred'
  | 'food'
  | 'donkey'
  | 'token'
  | 'bones'
  | 'recognition';

/** A key-verse card shows either a phrase of 2:259 or a whole verse. */
export type KeyVerseId = SegmentId | VerseRef;

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId =
  | 'the-ruined-town'
  | 'the-traveller'
  | 'the-question'
  | 'a-hundred-years'
  | 'brought-back'
  | 'food-and-drink'
  | 'the-donkey'
  | 'recognition';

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
  | { at: number; type: 'traveller'; state: TravellerState }
  | { at: number; type: 'donkey'; state: DonkeyState }
  | { at: number; type: 'provisions'; visible: boolean }
  /** The hundred years pass over `duration` seconds (counter, drifting sand, growing tree, day/night). */
  | { at: number; type: 'timelapse'; duration: number }
  | { at: number; type: 'life'; value: number; seconds: number }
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
  /** Where the user is placed if they choose "Explore from here". */
  exploreSpawn: { x: number; z: number; yawDeg: number };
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

export type ViewpointId = 'approach' | 'gate' | 'square' | 'streets' | 'hall' | 'restingPlace' | 'overlook' | 'fields';

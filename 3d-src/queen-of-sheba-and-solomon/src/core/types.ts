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
  /** Density multiplier for gardens, trees and shrubs. */
  vegetationScale: number;
  /** Multiplier for the number of background buildings. */
  cityScale: number;
  /** Planar reflections on the glass floor (otherwise an environment-mapped approximation). */
  reflections: boolean;
  /** Size of the reflection render target relative to the viewport. */
  reflectionScale: number;
  /** Terrain grid spacing near the palaces, in metres. */
  terrainStep: number;
  /** Extra per-pixel detail on stone and ground. */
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
// Places and time
// ---------------------------------------------------------------------------

/**
 * The two places of the account. The Quran names Sheba (27:22) but does not
 * describe either court; both are artistic reconstructions.
 */
export type LocationId = 'sheba' | 'court';

/** Lighting presets. The Quran gives no times of day for these scenes; all are artistic choices. */
export type TimeOfDayName = 'dawn' | 'morning' | 'midday' | 'afternoon' | 'golden' | 'dusk';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** Key light used for shadows (the sun). */
  readonly keyLight: THREE.DirectionalLight;
}

// ---------------------------------------------------------------------------
// Story state (all staging is artistic reconstruction; Solomon is shown only
// as a featureless figure of light, and no jinn is depicted)
// ---------------------------------------------------------------------------

/** Where the Queen's throne is (27:23, 27:38–42). */
export type ThroneState = 'sheba' | 'court' | 'courtDisguised';

/**
 * Throne events: `transfer` vanishes it in Sheba and shows it in Solomon's
 * court at the same moment (27:40); `vanish` / `appear` replay one side of
 * that moment for a second camera angle; `disguise` alters it (27:41).
 */
export type ThroneAction = 'transfer' | 'vanish' | 'appear' | 'disguise';

/**
 * The Queen (a stylised, featureless figure; the Quran does not describe her).
 * Transitional states play a short movement and settle in a pose.
 */
export type QueenState =
  | 'hidden'
  | 'enthroned' // seated on her throne in Sheba
  | 'receiving' // rises, walks to the letter, picks it up (-> reading)
  | 'reading' // standing before her throne with the letter
  | 'council' // seated on her throne, addressing the chieftains
  | 'procession' // walks from the gate of Solomon's court towards the hall (-> beforeThrone)
  | 'enterHall' // continues the procession from the hall's doorway (-> beforeThrone)
  | 'beforeThrone' // standing before her disguised throne (27:42)
  | 'threshold' // at the edge of the glass floor
  | 'liftHem' // gathers up the hem of her robe (27:44)
  | 'crossing' // walks onto the glass (-> statement)
  | 'statement'; // standing on the glass floor (27:44)

/** Solomon, represented only by a figure of light (an artistic convention). */
export type SolomonState = 'hidden' | 'courtyard' | 'enthroned' | 'glassHall';

export type HoopoeState =
  | 'hidden'
  | 'court' // perched in the garden of Solomon's court
  | 'arrive' // flies in from the south and lands before Solomon (27:22)
  | 'report' // perched before Solomon
  | 'deliver' // flies into the Queen's hall, lets the letter fall, perches high (27:28)
  | 'watching' // perched high in the Queen's hall
  | 'sheba'; // perched in the Queen's gardens

export type LetterState = 'hidden' | 'carried' | 'falling' | 'floor' | 'inHand' | 'stand';

export type ShebaPeopleState = 'hidden' | 'daily' | 'sunrise';
export type AdvisersState = 'hidden' | 'council';
export type CourtiersState = 'hidden' | 'courtyard' | 'hall' | 'glassHall';
export type EnvoysState = 'hidden' | 'arriving' | 'presenting' | 'returning';
export type AttendantsState = 'hidden' | 'procession' | 'atHall' | 'glassHall';
export type BirdsState = 'assembled' | 'scattered';

/** Groups of people and birds (silhouettes; no faces or individual features). */
export interface GroupStates {
  sheba: ShebaPeopleState;
  advisers: AdvisersState;
  courtiers: CourtiersState;
  envoys: EnvoysState;
  attendants: AttendantsState;
  birds: BirdsState;
}
export type GroupId = keyof GroupStates;

export type FollowSubject = 'queen' | 'hoopoe' | 'envoys';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'hoopoe' // the hoopoe's soft "oop-oop-oop" call
  | 'wings' // a few wing beats
  | 'letterDrop' // a light parchment landing on stone
  | 'letterOpen' // parchment unfolding
  | 'transfer' // a soft, low swell (the throne's arrival)
  | 'disguise' // a short, quiet resonance
  | 'glass' // a light step on glass
  | 'chest' // a wooden chest set down
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'stone' | 'earth' | 'grass' | 'glass' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  /** 0..1 daylight. */
  daylight: number;
  location: LocationId;
  /** 0..1 how close the listener is to gardens and trees (birdsong). */
  garden: number;
  /** 0..1 inside a hall (birdsong muffled). */
  indoor: number;
  /** 0..1 a group walking nearby (discrete footsteps). */
  crowd: number;
  /** 0..1 incense burners nearby (faint, sparse crackles). */
  incense: number;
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
 *  - 'tradition': a traditional identification or a claim of history, archaeology
 *    or other scriptures (e.g. the name Bilqis, Ma'rib, 1 Kings 10) — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this experience
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "27:44" or "27:22-26". */
export type VerseRef = string;

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
}

/** Extra buttons an information panel can offer. */
export type InfoAction = 'readReport' | 'readLetter' | 'watchTransfer' | 'glassReading' | 'readStatement';

export interface InfoContent {
  title: string;
  /** One-paragraph English description. */
  summary: string;
  /** The role of this object/location in the experience. */
  role: string;
  statements: InfoStatement[];
  /** Verses the user can open from the panel. */
  refs: VerseRef[];
  actions?: InfoAction[];
}

export type HotspotId =
  | 'sheba'
  | 'shebaGardens'
  | 'shebaPalace'
  | 'shebaHall'
  | 'throne'
  | 'advisers'
  | 'sunTerrace'
  | 'towerHouses'
  | 'letter'
  | 'queen'
  | 'hoopoe'
  | 'gift'
  | 'court'
  | 'courtHall'
  | 'solomon'
  | 'birds'
  | 'courtiers'
  | 'glassHall'
  | 'transfer'
  | 'statement'
  | 'identity';

export interface HotspotDefinition {
  id: HotspotId;
  location: LocationId | 'both';
  /** Marker world position (x, z); y is ground height + `lift`. Ignored for dynamic markers. */
  x: number;
  z: number;
  lift: number;
  /** Show a floating marker (some are reached by clicking objects or from the "Places" list). */
  marker: boolean;
  /** The marker follows a moving object (its position is resolved by the App each frame). */
  dynamic?: boolean;
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

/** Longer verse passages shown in a titled card (instead of invented dialogue). */
export type PassageId = 'report' | 'letter' | 'statement';

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId =
  | 'the-hoopoe'
  | 'the-letter'
  | 'the-consultation'
  | 'the-present'
  | 'the-throne'
  | 'the-arrival'
  | 'the-glass-hall'
  | 'the-recognition';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Positions are world coordinates; a `y` value may be given as
 * `{ ground: n }` meaning "n metres above the walkable ground at that x/z".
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

export type GroupEvent = { [G in GroupId]: { at: number; type: 'group'; group: G; state: GroupStates[G] } }[GroupId];

export type TimelineEvent =
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  | { at: number; type: 'queen'; state: QueenState }
  | { at: number; type: 'solomon'; state: SolomonState }
  | { at: number; type: 'hoopoe'; state: HoopoeState }
  | { at: number; type: 'letter'; state: LetterState }
  | { at: number; type: 'throne'; action: ThroneAction }
  | GroupEvent
  | { at: number; type: 'glass'; action: 'gleam' }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null; passage?: PassageId };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  throne: ThroneState;
  queen: QueenState;
  solomon: SolomonState;
  hoopoe: HoopoeState;
  letter: LetterState;
  sheba: ShebaPeopleState;
  advisers: AdvisersState;
  courtiers: CourtiersState;
  envoys: EnvoysState;
  attendants: AttendantsState;
  birds: BirdsState;
}

export interface ChapterDefinition {
  id: ChapterId;
  /** The place where the chapter (mostly) happens. */
  location: LocationId;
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
  /** Where the user is placed for "Explore from here" (world coordinates). */
  exploreSpawn: { x: number; z: number; yawDeg: number };
  /** World state at the end of the scene (over `initial`), used by "Explore this moment". */
  final?: Partial<WorldSnapshot>;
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

export type ViewpointId =
  | 'shebaGardens'
  | 'shebaStair'
  | 'shebaHall'
  | 'shebaThrone'
  | 'sunTerrace'
  | 'courtGate'
  | 'courtyard'
  | 'courtHall'
  | 'courtThrone'
  | 'glassHall';

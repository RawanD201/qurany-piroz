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
  /** Soldiers per formation block (rows × files are derived from it). */
  soldiersPerUnit: number;
  /** Number of birds in all flocks together. */
  birdCount: number;
  /** Simultaneous falling stones during the event. */
  stoneCount: number;
  /** Number of Makkan silhouettes. */
  peopleCount: number;
  /** Multiplier for trees, shrubs and boulders. */
  vegetationScale: number;
  /** Soldiers cast shadows (expensive: thousands of figures). */
  armyShadows: boolean;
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
 * Lighting presets. Surah Al-Fil gives no time of day; every preset is an
 * artistic choice (later reports place the army's final advance in the morning).
 */
export type TimeOfDayName = 'dawn' | 'morning' | 'day' | 'hazy' | 'golden' | 'dusk';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** 0..1 wind strength (blended). */
  readonly wind: number;
  /** Key light used for shadows. */
  readonly keyLight: THREE.DirectionalLight;
}

// ---------------------------------------------------------------------------
// The event: birds in flocks, stones of baked clay (105:3–4)
// ---------------------------------------------------------------------------

/** Whether the scene shows the time before the event or its aftermath. */
export type WorldState = 'before' | 'aftermath';

export type EventPhase = 'none' | 'arrival' | 'pelting' | 'departure' | 'settling' | 'done';

/** Live values that drive every visual of the event (written by EventController). */
export interface EventState {
  phase: EventPhase;
  /** Seconds since the sequence started (-1 when not playing). */
  time: number;
  /** 0..1 progress through the whole sequence (1 = aftermath). */
  progress: number;
  /** 0..1 how far the flocks have come from the west. */
  arrive: number;
  /** 0..1 intensity of the stones being let fall. */
  pelting: number;
  /** 0..1 how far the birds have left again. */
  depart: number;
  /** 0..1 airborne dust over the army. */
  dust: number;
  /** 0..1 how far the final, still state of the aftermath has been reached. */
  settled: number;
}

// ---------------------------------------------------------------------------
// Army, elephants and people (all artistic reconstruction; nobody is depicted individually)
// ---------------------------------------------------------------------------

/**
 * Where the army is shown. Numbers, formation, equipment and route are not
 * given by the Quran; they are artistic reconstruction (see the panels).
 */
export type ArmyFormation =
  | 'hidden'
  | 'camp' // drawn up beside the encampment far to the east
  | 'march' // advancing west through the valley towards Makkah
  | 'halt' // halted in the valley, the elephant at its head
  | 'struck' // the event: units fall as the stones reach them (driven by EventController)
  | 'aftermath'; // the still plain afterwards

/** The people of Makkah (faceless silhouettes; number and appearance are reconstruction). */
export type MakkansState = 'hidden' | 'town' | 'withdrawn' | 'returning';

export type FollowSubject = 'army' | 'elephant' | 'birds';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'trumpet' // an elephant's call
  | 'kneel' // a heavy, soft settling (the elephant kneels — traditional report)
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'sand' | 'gravel' | 'rock' | 'packed' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight. */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 how close the listener is to the inhabited valley (daily-life sounds). */
  nearTown: number;
  /** 0..1 how many soldiers are marching (footfalls). */
  marching: number;
  /** Metres from the listener to the centre of the army. */
  armyDistance: number;
  /** 0..1 how many birds are near the listener (wingbeats and calls). */
  birds: number;
  /** Event values (stones, dust). */
  event: Readonly<EventState>;
  /** True when the aftermath is shown (quiet). */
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
  /** One small stone impact at a given distance (metres) from the listener. */
  impact(distance: number, pan: number): void;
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
 *  - 'interpretation': an explanation of the words of the verses by commentators
 *  - 'tradition': a claim of the later historical accounts (e.g. the identification
 *    with Abraha, the Year of the Elephant, numbers and places) — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "105:4" or "105:1-5". */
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
  | 'kaaba'
  | 'sanctuary'
  | 'zamzam'
  | 'makkah'
  | 'mountains'
  | 'makkans'
  | 'route'
  | 'halt'
  | 'camp'
  | 'army'
  | 'elephant'
  | 'birds'
  | 'stones'
  | 'aftermath'
  | 'landscape'
  | 'surah'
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
  visibleWhen: 'always' | 'before' | 'aftermath';
}

export interface PickResult {
  hotspot: HotspotId;
  point: THREE.Vector3;
  distance: number;
}

// ---------------------------------------------------------------------------
// Guided narrative
// ---------------------------------------------------------------------------

export type ChapterId = 'the-house' | 'the-army' | 'the-advance' | 'the-birds' | 'the-stones' | 'the-aftermath' | 'reflection';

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
  /** Moves the army to a formation; a 'march' goes from `fromU` to `toU` (route arc lengths) in `seconds`. */
  | { at: number; type: 'army'; formation: ArmyFormation; seconds?: number; fromU?: number; toU?: number }
  | { at: number; type: 'kneel'; kneel: boolean }
  | { at: number; type: 'makkans'; state: MakkansState; instant?: boolean }
  /** Starts the event (birds and stones), optionally part-way through (seconds into the sequence). */
  | { at: number; type: 'event'; from?: number }
  | { at: number; type: 'world'; state: WorldState }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  world: WorldState;
  army: ArmyFormation;
  /** Arc length of the army's head along the approach route (march / halt / camp positions). */
  armyU?: number;
  /** The lead elephant kneels (a traditional report, labelled as such). */
  kneel: boolean;
  makkans: MakkansState;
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

export type ViewpointId = 'sanctuary' | 'makkah' | 'mountain' | 'route' | 'halt' | 'camp' | 'field';

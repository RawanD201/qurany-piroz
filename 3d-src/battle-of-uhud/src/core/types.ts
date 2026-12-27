/**
 * Shared contracts between modules. Each subsystem's public class implements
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
  /**
   * How many people one silhouette stands for. The same ratio is used for
   * every group, so the reported proportions between the forces are kept.
   */
  menPerFigure: number;
  /** Multiplier for trees, shrubs and boulders. */
  vegetationScale: number;
  /** Extra per-pixel detail on terrain. */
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
// Time of day / environment
// ---------------------------------------------------------------------------

/**
 * Lighting presets. The Quran says the Prophet set forth "at daybreak" to
 * assign the believers their positions (3:121). Historical reports place the
 * battle on a Saturday in Shawwal, 3 AH, and the march to Hamra' al-Asad on
 * the following day. Every other time of day is an artistic choice.
 */
export type TimeOfDayName = 'afternoon' | 'night' | 'predawn' | 'dawn' | 'morning' | 'midday' | 'dusty' | 'lateAfternoon' | 'dusk' | 'golden';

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
// The forces (all shown as faceless silhouettes; numbers are representative)
// ---------------------------------------------------------------------------

/** The believers who stayed with the Prophet (about 700 according to reports). */
export type BelieversFormation =
  | 'hidden'
  | 'march' // in a column on the road from Medina
  | 'deployed' // in ranks at the foot of Uhud, the mountain behind them
  | 'advance' // pressed forward on the plain
  | 'disorder' // broken up and confused after the reversal
  | 'gorge' // gathered higher up, in the gorge of Uhud
  | 'gathered' // standing quietly near the resting place of the fallen
  | 'hamra'; // the column that went out again the next day (3:172)

/** Those who turned back on the way (3:167; about a third, according to reports). */
export type WithdrawFormation = 'hidden' | 'march' | 'turnBack';

/** The fifty archers on the small hill (Sahih al-Bukhari 3039). */
export type ArchersFormation = 'hidden' | 'march' | 'atFoot' | 'onHill' | 'descend' | 'scattered';

/** The Quraysh army (about 3,000 according to reports). */
export type QurayshFormation = 'hidden' | 'camp' | 'deployed' | 'fallBack' | 'regroup' | 'depart';

/** The Quraysh horsemen. */
export type CavalryFormation = 'hidden' | 'camp' | 'wing' | 'sweep' | 'field' | 'depart';

/**
 * Where the symbolic light that stands for the Prophet is shown. It is an
 * artistic symbol only: no figure, no face, no physical detail, and no claim
 * that he literally emitted light.
 */
export type LightState = 'hidden' | 'march' | 'command' | 'gorge' | 'gathered' | 'hamra';

export type MemorialState = 'hidden' | 'shown';

export type FollowSubject = 'believers' | 'withdrawers' | 'archers' | 'quraysh' | 'cavalry' | 'light';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'hooves' // a short run of distant hoof beats
  | 'tumult' // a low swell as the circumstances change (tonal, no voices, no weapons)
  | 'calm' // a soft, low resonance for the quiet after the battle
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'earth' | 'track' | 'rock' | 'sand' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  daylight: number;
  wind: number;
  /** 0..1 audible footsteps of moving groups near the listener. */
  marching: number;
  /** 0..1 horses moving near the listener. */
  horses: number;
  /** 0..1 how unsettled the scene is (a low tonal bed, never noise). */
  tumult: number;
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
 *  - 'quran': what the Quran states (always with verse references)
 *  - 'history': a historical report from a named source (hadith collection,
 *    biography of the Prophet, classical commentary citing reports)
 *  - 'interpretation': a commentator's reading, a link between a verse and an
 *    event made by commentators, or a note on translation
 *  - 'artistic': an artistic reconstruction made for this experience
 */
export type Classification = 'quran' | 'history' | 'interpretation' | 'artistic';

/** Verse reference string, e.g. "3:152" or "3:152-153". */
export type VerseRef = string;

/** Identifier of an entry in the bibliography (src/content/sources.ts). */
export type SourceId = string;

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
  sources?: SourceId[];
}

export interface InfoContent {
  title: string;
  summary: string;
  /** The role of this place or group in the account. */
  role: string;
  statements: InfoStatement[];
  /** Verses the user can open from the panel. */
  refs: VerseRef[];
}

export type HotspotId =
  | 'mountUhud'
  | 'gorge'
  | 'archersHill'
  | 'wadi'
  | 'battlePlain'
  | 'believersPosition'
  | 'qurayshCamp'
  | 'cavalryRoute'
  | 'route'
  | 'shawt'
  | 'medina'
  | 'martyrs'
  | 'hamraRoad'
  | 'light'
  | 'believers'
  | 'withdrawers'
  | 'archers'
  | 'quraysh'
  | 'cavalry'
  | 'depiction';

export interface HotspotDefinition {
  id: HotspotId;
  x: number;
  z: number;
  /** Marker height above the ground (m). */
  lift: number;
  /** Show a floating marker (others are reached by clicking a group or from the list). */
  marker: boolean;
  /** Marker visible only when the memorial is shown. */
  needsMemorial?: boolean;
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
  | 'mount-uhud'
  | 'setting-out'
  | 'positions'
  | 'first-encounter'
  | 'archers-hill'
  | 'reversal'
  | 'grief-and-security'
  | 'the-fallen'
  | 'hamra-al-asad'
  | 'reflection';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/** A `y` given as `{ ground: n }` means "n metres above the ground at that x/z". */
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
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  | { at: number; type: 'believers'; formation: BelieversFormation; instant?: boolean }
  | { at: number; type: 'withdrawers'; formation: WithdrawFormation; instant?: boolean }
  | { at: number; type: 'archers'; formation: ArchersFormation; instant?: boolean }
  | { at: number; type: 'quraysh'; formation: QurayshFormation; instant?: boolean }
  | { at: number; type: 'cavalry'; formation: CavalryFormation; instant?: boolean }
  | { at: number; type: 'light'; state: LightState; instant?: boolean }
  | { at: number; type: 'memorial'; state: MemorialState }
  | { at: number; type: 'dust'; level: number }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  believers: BelieversFormation;
  withdrawers: WithdrawFormation;
  archers: ArchersFormation;
  quraysh: QurayshFormation;
  cavalry: CavalryFormation;
  light: LightState;
  memorial: MemorialState;
  /** 0..1 dust hanging over the plain. */
  dust: number;
}

export interface ChapterDefinition {
  id: ChapterId;
  /** Seconds. */
  duration: number;
  initial: WorldSnapshot;
  shots: CameraShot[];
  events: TimelineEvent[];
  /** Times (seconds) at which narration lines 0..n-1 appear (text comes from the locale). */
  narrationTimes: number[];
  /** Verse ranges shown in the chapter's reference list. */
  refs: VerseRef[];
  /** Historical sources cited by the chapter's narration. */
  sources: SourceId[];
  /** Where the visitor is placed for "Explore from here". */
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
  /** Show the symbolic light that stands for the Prophet (it can be hidden). */
  showSymbolicLight: boolean;
  lookSensitivity: number;
  walkSpeed: number;
  reverseDrag: boolean;
  language: string;
}

export type ViewpointId = 'plain' | 'believers' | 'archersHill' | 'gorge' | 'uhudSlope' | 'qurayshCamp' | 'wadi' | 'shawt' | 'medina';

/** Free-exploration scenes: moments of the account that can be revisited while walking. */
export type FreeSceneId = 'before' | 'positions' | 'encounter' | 'hill' | 'reversal' | 'after';

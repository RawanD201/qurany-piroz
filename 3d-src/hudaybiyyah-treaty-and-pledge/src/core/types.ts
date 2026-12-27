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
  /** Number of companions shown (the reports give about 1,300–1,500; far fewer are drawn). */
  companionCount: number;
  /** Riding and baggage camels. */
  camelCount: number;
  /** Sacrificial camels (al-hady). */
  hadyCount: number;
  /** Tents in the camp. */
  tentCount: number;
  /** Multiplier for acacias, shrubs and rocks. */
  vegetationScale: number;
  /** Extra per-pixel detail noise on terrain. */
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
 * Lighting presets. The sources give a night journey for the revelation of
 * Surat al-Fath on the way back (Bukhari 4177); every other time of day is an
 * artistic choice.
 */
export type TimeOfDayName = 'morning' | 'afternoon' | 'golden' | 'dusk' | 'night' | 'sunrise';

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
// People, animals and the camp (all artistic reconstruction)
// ---------------------------------------------------------------------------

/**
 * Where the companions are shown. Their number, clothing and positions are
 * reconstruction; only the events themselves come from the sources.
 */
export type CompanionFormation =
  | 'hidden'
  | 'journey' // a column on the route from the north, descending towards Hudaybiyyah
  | 'camp' // among the tents, standing and sitting
  | 'pledge' // gathered at the tree; a slow line comes forward to pledge
  | 'treaty' // in the camp, with a group watching the meeting place from a distance
  | 'grief' // sitting in the camp after the terms (Bukhari 2731: none rose)
  | 'sacrifice' // gathered by the sacrificial animals (the sacrifice itself is not shown)
  | 'departing' // a column leaving northwards, by night
  | 'nextYear'; // the following year: a column on the road towards Makkah, at sunrise

export type CamelFormation = 'hidden' | 'journey' | 'camp' | 'departing' | 'nextYear';

/** The sacrificial camels (al-hady), garlanded and marked (Bukhari 1694, 2731). */
export type HadyState = 'hidden' | 'journey' | 'grazing' | 'shown' | 'nextYear';

/** The tents: not yet pitched, standing, being struck. */
export type CampState = 'none' | 'pitched' | 'striking';

/** Envoys and visitors arriving from the direction of Makkah. */
export type EnvoyState = 'hidden' | 'arrive' | 'atMeeting' | 'depart';
export type EnvoyParty = 'small' | 'suhayl' | 'abuJandal';

/**
 * The Prophet ﷺ is NOT depicted. An abstract, soft light marks where the
 * reports place him in a scene; it makes no claim about his appearance.
 */
export type ProphetState = 'hidden' | 'caravan' | 'camp' | 'tree' | 'meeting' | 'hady' | 'departing' | 'nextYear';

export type FollowSubject = 'column' | 'envoys' | 'prophet';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'pledge' // a soft, airy swell (no musical tones, no voices)
  | 'tents' // tent pegs and poles
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'sand' | 'track' | 'gravel' | 'rock' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight (night ambience when low). */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 how close the listener is to the inhabited camp. */
  nearCamp: number;
  /** 0..1 how close the listener is to resting or walking camels. */
  nearCamels: number;
  /** 0..1 campfires nearby (night). */
  fire: number;
  /** 0..1 a moving column nearby (footfalls). */
  column: number;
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
 *  - 'quran': the Quranic text (always with verse references)
 *  - 'report': a detail reported in hadith collections or historical (sirah)
 *    sources, always with a citation
 *  - 'interpretation': scholarly interpretation (commentators, historians)
 *  - 'artistic': an artistic reconstruction made for this experience
 */
export type Classification = 'quran' | 'report' | 'interpretation' | 'artistic';

/** Verse reference string, e.g. "48:18" or "48:24-26". */
export type VerseRef = string;

/** Identifier of a cited hadith or historical source (see src/content/sources.ts). */
export type SourceId =
  | 'bukhari-1694'
  | 'bukhari-1778'
  | 'bukhari-2698'
  | 'bukhari-2731'
  | 'bukhari-2958'
  | 'bukhari-3181'
  | 'bukhari-3698'
  | 'bukhari-4150'
  | 'bukhari-4163'
  | 'bukhari-4177'
  | 'bukhari-4251'
  | 'muslim-1784'
  | 'muslim-1785'
  | 'muslim-1786'
  | 'muslim-1808'
  | 'muslim-1856'
  | 'abudawud-2766'
  | 'ibn-ishaq'
  | 'tabari'
  | 'ibn-kathir'
  | 'yaqut';

export interface InfoStatement {
  kind: Classification;
  text: string;
  refs?: VerseRef[];
  /** Citations for reports and interpretations. */
  sources?: SourceId[];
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
  /** Other panels linked from this one. */
  related?: HotspotId[];
}

export type HotspotId =
  | 'valley'
  | 'camp'
  | 'well'
  | 'tree'
  | 'meeting'
  | 'hady'
  | 'routeNorth'
  | 'roadMakkah'
  | 'hills'
  | 'companions'
  | 'camels'
  | 'envoys'
  | 'prophet'
  | 'terms'
  | 'stayedBehind'
  | 'victory'
  | 'location'
  | 'afterwards';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
  lift: number;
  /** Show a floating marker (some hotspots are reached by clicking scenery or from the list). */
  marker: boolean;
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
  | 'the-journey'
  | 'halted'
  | 'envoys'
  | 'the-pledge'
  | 'the-treaty'
  | 'the-reaction'
  | 'the-sacrifice'
  | 'the-return'
  | 'the-promise'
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
  | { at: number; type: 'companions'; formation: CompanionFormation; instant?: boolean }
  | { at: number; type: 'camels'; formation: CamelFormation; instant?: boolean }
  | { at: number; type: 'hady'; state: HadyState; instant?: boolean }
  | { at: number; type: 'camp'; state: CampState }
  | { at: number; type: 'envoys'; state: EnvoyState; party?: EnvoyParty }
  | { at: number; type: 'prophet'; state: ProphetState }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  companions: CompanionFormation;
  camels: CamelFormation;
  hady: HadyState;
  camp: CampState;
  envoys: EnvoyState;
  envoyParty: EnvoyParty;
  prophet: ProphetState;
  /** Seconds the travelling column has already walked when the chapter starts (journey scenes). */
  columnTime?: number;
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

export type ViewpointId = 'camp' | 'well' | 'tree' | 'meeting' | 'hady' | 'northPass' | 'roadEast' | 'overlook';

/** Scenes that can be shown in free exploration. */
export type FreeScene = 'camp' | 'pledge' | 'treaty' | 'evening' | 'empty';

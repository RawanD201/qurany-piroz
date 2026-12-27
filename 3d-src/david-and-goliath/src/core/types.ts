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
  /** Soldiers in Talut's army before the river (figures, not a historical number). */
  talutArmy: number;
  /** Of those, the "few" who cross the river (figures, not a historical number). */
  talutFew: number;
  /** Soldiers in Jalut's hosts (figures, not a historical number). */
  jalutArmy: number;
  /** People of the settlement. */
  townspeople: number;
  /** Multiplier for trees, shrubs, reeds and rocks. */
  vegetationScale: number;
  /** Crowds cast shadows (expensive). */
  crowdShadows: boolean;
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
 * Lighting presets. Quran 2:246–251 does not state any time of day; every
 * time of day in the experience is an artistic choice.
 */
export type TimeOfDayName = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'golden' | 'dusk' | 'night';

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
// Characters (all artistic reconstruction; prophets and angels are never depicted)
// ---------------------------------------------------------------------------

/** The people of the settlement. */
export type TownsFormation =
  | 'hidden'
  | 'daily' // scattered in the lanes, courtyards and fields
  | 'assembly' // gathered in the open place before the prophet's house
  | 'turnAway' // most leave the assembly, a few remain (2:246, "they turned away, all save a few")
  | 'awaiting' // gathered in the open place, looking towards the eastern gateway
  | 'gathered' // turned towards the place where the ark rests
  | 'kingship'; // gathered around the symbolic light of Dawud (2:251, "gave him the kingdom")

/** Talut's army (number of figures is artistic; the Quran gives no numbers). */
export type TalutArmyFormation =
  | 'hidden'
  | 'camp' // in and around the camp
  | 'march' // a long column on the road to the river
  | 'atRiver' // reaching the river: most drink their fill, some take a handful, some do not drink
  | 'divided' // the few cross with Talut; those who drank remain on the near bank
  | 'company' // the few in ranks at the western side of the field
  | 'field' // the few advance into the field to face Jalut (2:250)
  | 'victory'; // after the rout: the company stands on the field

/** Talut himself (a faceless figure, taller than others: 2:247 "increased him ... in stature"). */
export type TalutState = 'hidden' | 'arrives' | 'withArk' | 'leads';

/** Jalut's hosts (number of figures is artistic). */
export type JalutArmyFormation = 'hidden' | 'camp' | 'ranks' | 'routed' | 'gone';

/** Jalut (Goliath): a figure before his hosts. Appearance is not described in the Quran. */
export type JalutState = 'hidden' | 'inCamp' | 'front' | 'advance' | 'fallen' | 'gone';

/** The unnamed prophet of 2:246–248: shown ONLY as a symbolic light, never as a figure. */
export type ProphetLightState = 'hidden' | 'present';

/** Dawud (David): shown ONLY as a symbolic light, never as a figure. */
export type DawudState = 'hidden' | 'inRanks' | 'advance' | 'victory' | 'kingship';

/** The ark (al-tabut), "the angels bearing it" (2:248): angels are not depicted. */
export type ArkState = 'hidden' | 'arriving' | 'atRest';

export type FollowSubject = 'townspeople' | 'talut' | 'talutArmy' | 'few' | 'jalut' | 'jalutArmy' | 'dawud' | 'ark';

/** The four moments that can be explored freely. */
export type Moment = 'settlement' | 'river' | 'battlefield' | 'aftermath';

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'reveal' // soft swell (the ark's arrival, the light of Dawud)
  | 'fall' // a distant, muffled thud (Jalut falls)
  | 'rout' // the hosts withdraw: a receding rumble of footsteps
  | 'sling' // traditional depiction only: a whirring cord and release
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'earth' | 'street' | 'rock' | 'grass' | 'water' | 'none';

export interface AudioFrameParams {
  listener: THREE.Vector3;
  forward: THREE.Vector3;
  /** 0..1 daylight (night ambience when low). */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 closeness to the living settlement (daily-life sounds). */
  nearSettlement: number;
  /** 0..1 closeness to the river (water sounds). */
  nearRiver: number;
  /** 0..1 audible marching / moving soldiers near the listener. */
  marching: number;
  /** 0..1 campfires near the listener. */
  fire: number;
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
  /** Play a cue; `distance` (metres) delays and softens it like sound travelling. */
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
 *  - 'quran': stated in the Quran (always with verse references)
 *  - 'interpretation': an interpretation of the verses or a view of commentators
 *  - 'tradition': later sources — the Bible (1 Samuel, Judges), hadith reports,
 *    traditional identifications and popular depictions — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "2:251" or "2:249-251". */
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
  | 'gathering'
  | 'houses'
  | 'leaders'
  | 'prophet'
  | 'talut'
  | 'ark'
  | 'camp'
  | 'army'
  | 'road'
  | 'river'
  | 'ford'
  | 'drank'
  | 'few'
  | 'battlefield'
  | 'jalutArmy'
  | 'jalut'
  | 'jalutCamp'
  | 'dawud'
  | 'standards'
  | 'landscape'
  | 'sling'
  | 'comparison';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
  lift: number;
  /** Show a floating marker (some hotspots are reached by clicking people, lights or from the list). */
  marker: boolean;
  /** Moments in which the marker is shown ('all' = always). */
  moments: 'all' | readonly Moment[];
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
  | 'the-request'
  | 'the-question'
  | 'talut-appointed'
  | 'the-ark'
  | 'setting-out'
  | 'the-river'
  | 'the-crossing'
  | 'into-the-field'
  | 'dawud-and-jalut'
  | 'kingship-and-wisdom';

/** The six parts of the account (the chapters are grouped under them). */
export type PartId = 1 | 2 | 3 | 4 | 5 | 6;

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

/** Short on-screen captions that explain a symbolic convention while it is visible. */
export type CaptionId = 'prophetLight' | 'arkLight' | 'dawudLight' | 'traditional' | 'numbers';

export type TimelineEvent =
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  | { at: number; type: 'townspeople'; formation: TownsFormation; instant?: boolean }
  | { at: number; type: 'talutArmy'; formation: TalutArmyFormation; instant?: boolean }
  | { at: number; type: 'talut'; state: TalutState; instant?: boolean }
  | { at: number; type: 'jalutArmy'; formation: JalutArmyFormation; instant?: boolean }
  | { at: number; type: 'jalut'; state: JalutState; instant?: boolean }
  | { at: number; type: 'prophet'; state: ProphetLightState }
  | { at: number; type: 'dawud'; state: DawudState; instant?: boolean }
  | { at: number; type: 'ark'; state: ArkState; instant?: boolean }
  /** The moment of 2:251 "and David slew Goliath" (staged with or without the traditional sling). */
  | { at: number; type: 'confrontation' }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'caption'; caption: CaptionId | null }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  townspeople: TownsFormation;
  talutArmy: TalutArmyFormation;
  talut: TalutState;
  jalutArmy: JalutArmyFormation;
  jalut: JalutState;
  prophet: ProphetLightState;
  dawud: DawudState;
  ark: ArkState;
}

export interface ChapterDefinition {
  id: ChapterId;
  part: PartId;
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
  /** Where the user is placed if they choose "Explore from here", and the moment shown. */
  exploreSpawn: { x: number; z: number; yawDeg: number; moment: Moment };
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
  /**
   * Include the familiar depiction from 1 Samuel 17 (a sling and stone, and
   * Jalut's great stature), always labelled as a traditional depiction.
   * Off by default: Quran 2:251 does not say how Dawud killed Jalut.
   */
  traditionalDepiction: boolean;
  lookSensitivity: number;
  walkSpeed: number;
  reverseDrag: boolean;
  language: string;
}

export type ViewpointId =
  | 'settlementGate'
  | 'gathering'
  | 'camp'
  | 'riverbank'
  | 'ford'
  | 'company'
  | 'midfield'
  | 'jalutCamp'
  | 'ridge';

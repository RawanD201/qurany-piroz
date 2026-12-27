/**
 * Shared contracts between modules. Each subsystem's public class `implements`
 * the matching interface here; the App integrates against these interfaces only.
 */
import type * as THREE from 'three';

export type Vec3Tuple = [number, number, number];

/** Plain 3D point (no three.js dependency, used by the pure story module). */
export interface P3 {
  x: number;
  y: number;
  z: number;
}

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
  /** Rings and segments of the camera-centred ocean grid. */
  oceanRings: number;
  oceanSegments: number;
  /** Multiplier on terrain grid density (1 = full). */
  terrainDensity: number;
  /** Multiplier applied to every particle count (1 = full). */
  particleScale: number;
  /** Houses in the distant town. */
  townCount: number;
  /** Extra per-pixel detail (water micro-normals, caustics). */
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
 * Lighting presets. The Quran mentions darkness (21:87, "fi al-zulumat") but
 * gives no time of day for any scene; night for the sea and dawn for the
 * shore are artistic choices (the night follows the common interpretation of
 * the "darknesses").
 */
export type TimeOfDayName = 'dusk' | 'night' | 'dawn' | 'morning';

/** Where the camera is: decides fog, colour grading and sound. */
export type Medium = 'air' | 'water' | 'belly';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** Key light (moon at night, sun by day). */
  readonly keyLight: THREE.DirectionalLight;
}

// ---------------------------------------------------------------------------
// Story (choreography)
// ---------------------------------------------------------------------------

/**
 * Each guided chapter plays one scene; free exploration has two. Everything
 * that moves is a pure function of (scene, seconds into the scene) — see
 * src/world/story.ts — so replaying, skipping and pausing are exact.
 */
export type SceneId =
  | 'harbor' // dusk: the town, the jetty and the laden ship
  | 'open-sea' // night: the ship at sea; lots are drawn; the light enters the sea
  | 'the-deep' // night, underwater: the great fish
  | 'darkness' // the threefold darkness: belly, sea, night
  | 'supplication' // inside the darkness: the supplication
  | 'deliverance' // dawn: the shore and the gourd plant
  | 'shore' // morning: the shore, the coast and the town
  | 'free-night' // free exploration at night: ship hove to, the fish in the deep
  | 'free-dawn'; // free exploration at dawn: the shore

export type FreeWorld = 'night' | 'dawn';

/** Abstract states of the symbolic light that represents Yunus. */
export type LightPhase =
  | 'hidden'
  | 'ashore' // walking in the harbour
  | 'aboard' // on the ship's deck
  | 'falling' // leaving the ship for the sea
  | 'sinking' // in the sea
  | 'inside' // within the great fish
  | 'released' // carried onto the shore
  | 'resting'; // on the shore, under the gourd plant

export interface ShipPose {
  visible: boolean;
  /** Position of the ship's origin (waterline, amidships). */
  pos: P3;
  /** Heading (radians, Euler y) — local +z is the bow. */
  yaw: number;
  /** Bow up (radians). */
  pitch: number;
  /** Starboard down (radians). */
  roll: number;
  /** 0..1 lantern brightness. */
  lantern: number;
  /** 0..1 sailors gathered around the mast (the drawing of lots). */
  gather: number;
  /** True while tied up at the jetty. */
  moored: boolean;
}

export interface WhalePose {
  visible: boolean;
  /** Body centre. Local +z is the head (the body spans z = -15 .. +15). */
  pos: P3;
  yaw: number;
  /** Nose up (radians). */
  pitch: number;
  /** 0..1 how far the mouth is open. */
  mouth: number;
  /** Swimming phase (radians); advances with speed. */
  phase: number;
  /** 0..1 strength of the tail stroke. */
  stroke: number;
  /** 0..1 the faint warm glow of the light seen through the body. */
  innerGlow: number;
}

export interface LightPose {
  phase: LightPhase;
  /** 0..1.5 brightness (0 = hidden). */
  intensity: number;
  /** World position (for 'inside' it is derived from the fish's pose). */
  pos: P3;
  /** Position in the fish's local frame when inside (null otherwise). */
  local: P3 | null;
  /** 0..1 rising motes around the light. */
  motes: number;
  /** 0..1 how warm the light is (golden-white when 1). */
  warmth: number;
}

export interface StoryState {
  scene: SceneId;
  /** Seconds into the scene. */
  t: number;
  ship: ShipPose;
  whale: WhalePose;
  light: LightPose;
  /** 0..1 growth of the gourd plant (37:146). */
  gourd: number;
  /** 0..1 hope: warmth of the darkness after the supplication (artistic). */
  hope: number;
  /** 0..1 lamps lit in the town. */
  townLights: number;
  /** 0..1 amplitude of the sea. */
  sea: number;
  /** World point and 0..1 strength of the light glowing up through the water (after it enters the sea). */
  subLight: { pos: P3; strength: number };
  /** 0..1 bubbles released where the light entered the water. */
  bubbles: number;
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'splash' // the light enters the sea
  | 'call' // a distant, low whale-like call
  | 'swallow' // a deep, soft displacement of water
  | 'surface' // the fish breaks the surface
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export interface AudioFrameParams {
  medium: Medium;
  /** 0..1 daylight. */
  daylight: number;
  /** Metres from the listener to the ship (Infinity when hidden). */
  shipDistance: number;
  /** Metres from the listener to the waterline of the nearest shore. */
  shoreDistance: number;
  /** Metres from the listener to the town. */
  townDistance: number;
  /** 0..1 town activity (lamps lit / daylight). */
  townLife: number;
  /** Metres from the listener to the great fish (Infinity when hidden). */
  whaleDistance: number;
  /** 0..1 the sea's swell. */
  sea: number;
  /** Listener depth below the surface in metres (0 above water). */
  depth: number;
  /** 0..1 movement intensity of the explorer (0 when cinematic). */
  moveSpeed: number;
  /** 0..1 the supplication is shown (sound is kept almost silent). */
  stillness: number;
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
 *  - 'tradition': a report of hadith, the Bible's Book of Jonah or other later
 *    sources — not stated in the Quran
 *  - 'artistic': an artistic reconstruction made for this experience
 */
export type Classification = 'quran' | 'interpretation' | 'tradition' | 'artistic';

/** Verse reference string, e.g. "21:87" or "37:139-148". */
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
  | 'yunus'
  | 'town'
  | 'ship'
  | 'lots'
  | 'sea'
  | 'fish'
  | 'light'
  | 'darkness'
  | 'supplication'
  | 'shore'
  | 'gourd'
  | 'companion';

/** What a marker follows. */
export type MarkerAnchor = 'fixed' | 'ship' | 'whale' | 'light' | 'gourd';

export interface HotspotDefinition {
  id: HotspotId;
  /** Show a floating marker (some panels are reached by clicking scenery or from the list). */
  marker: boolean;
  anchor: MarkerAnchor;
  /** Fixed position, or offset from the anchor (world axes). */
  offset: Vec3Tuple;
  /** Free-exploration world in which the marker is shown. */
  world: FreeWorld | 'both';
  /** Show only when the camera is inside the fish ('inside'), outside it ('outside') or anywhere. */
  where: 'inside' | 'outside' | 'any';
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
  | 'departure'
  | 'the-ship'
  | 'the-great-fish'
  | 'threefold-darkness'
  | 'the-supplication'
  | 'deliverance'
  | 'reflection';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Points are in the coordinate frame named by `frame`:
 * 'world' (default), or the moving local frame of the great fish ('whale') or
 * of the ship ('ship'), so that shots can travel with them — and inside the fish.
 */
export type ShotFrame = 'world' | 'whale' | 'ship';
export type ShotPoint = Vec3Tuple;
export type FollowSubject = 'ship' | 'light' | 'whale';

interface ShotBase {
  duration: number;
  fov?: number;
  frame?: ShotFrame;
}

export type CameraShot =
  | (ShotBase & { kind: 'static'; position: ShotPoint; target: ShotPoint })
  | (ShotBase & {
      /** Camera moves along a smooth curve through `points`, looking at `targets` (interpolated) or along the path. */
      kind: 'path';
      points: ShotPoint[];
      targets: ShotPoint[] | 'ahead';
      ease?: Ease;
    })
  | (ShotBase & {
      kind: 'orbit';
      center: ShotPoint;
      radius: number;
      height: number;
      /** Degrees, 0 = +x axis, counter-clockwise seen from above. */
      fromDeg: number;
      toDeg: number;
      ease?: Ease;
    })
  | (ShotBase & {
      /** Follows a moving subject with an offset (world axes). */
      kind: 'follow';
      subject: FollowSubject;
      offset: Vec3Tuple;
      lookOffset?: Vec3Tuple;
    });

/** On-screen captions (text in the locale bundle). */
export type CaptionId = 'darkness-belly' | 'darkness-sea' | 'darkness-night' | 'symbolic-light' | 'hope';

export type TimelineEvent =
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null }
  | { at: number; type: 'caption'; id: CaptionId | null }
  /** The supplication card: 'arabic' shows the Arabic text, 'full' adds the translation; null hides it. */
  | { at: number; type: 'supplication'; stage: 'arabic' | 'full' | null }
  | { at: number; type: 'audio'; cue: AudioCue }
  /** Fade the view to black (1) or back (0) over `seconds`. */
  | { at: number; type: 'fade'; to: number; seconds: number };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  timeOfDay: TimeOfDayName;
  scene: SceneId;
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
  /** Where the visitor is placed if they choose "Explore from here". */
  explore: ViewpointId;
}

/** Facade the Director and the camera rig use to drive the world (implemented by the App). */
export interface WorldControl {
  applySnapshot(s: WorldSnapshot): void;
  runEvent(e: TimelineEvent): void;
  /** Current focus of a subject, for 'follow' shots. */
  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3;
  /** Local-to-world matrix of a shot frame. */
  getFrame(frame: ShotFrame, out: THREE.Matrix4): THREE.Matrix4;
  /** Keeps a camera position out of the ground and off the water surface. */
  clampCamera(pos: THREE.Vector3): THREE.Vector3;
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
  /** Limit rendering to 30 frames per second to save battery. */
  batterySaver: boolean;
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
  /** Show the word-by-word meanings under the supplication. */
  showWordByWord: boolean;
  lookSensitivity: number;
  walkSpeed: number;
  reverseDrag: boolean;
  language: string;
}

export type ViewpointId = 'harbor' | 'ship' | 'surface' | 'deep' | 'inside' | 'shore' | 'gourd' | 'coast';

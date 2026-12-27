/**
 * Shared contracts between modules. Each subsystem's public class `implements`
 * the matching interface here; the App integrates against these interfaces only.
 */
import type * as THREE from 'three';
import type { SeaState } from '../world/seaMath';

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
  /** Grid spacing multiplier for terrain (1 = finest; larger = coarser). */
  terrainSpacing: number;
  /** Grid spacing multiplier for the sea surface (1 = finest). */
  waterSpacing: number;
  /** Vertical / horizontal segment multiplier for water walls (1 = finest). */
  wallSpacing: number;
  /** Multiplier applied to every particle count (1 = full). */
  particleScale: number;
  /** Number of figures in the travelling community. */
  crowdCount: number;
  /** Number of figures in the pursuing forces. */
  pursuerCount: number;
  /** Multiplier for rocks / shrubs / palms. */
  vegetationScale: number;
  /** Height map resolution (texels per side). */
  heightTexSize: number;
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
 * Lighting presets. The Quran states that the departure was by night (20:77,
 * 26:52, 44:23) and that the pursuers overtook them at sunrise (26:60).
 * Other times of day are artistic choices.
 */
export type TimeOfDayName = 'afternoon' | 'clouded' | 'forenoon' | 'dusk' | 'storm' | 'night' | 'predawn' | 'sunrise' | 'morning';

export interface ITimeOfDay {
  readonly current: TimeOfDayName;
  /** Smoothly blend to a preset over `seconds` (0 or instant=true jumps). */
  set(name: TimeOfDayName, seconds?: number): void;
  /** 0 = night .. 1 = full day (blended). */
  readonly daylight: number;
  /** Sun light used for shadows (also used as moonlight at night). */
  readonly keyLight: THREE.DirectionalLight;
}

export interface IEnvironment extends WorldSystem {
  readonly timeOfDay: ITimeOfDay;
  /** Point-light campfires etc. are toggled with the time of day automatically. */
  setShadowsEnabled(enabled: boolean): void;
  /** Objects that can be clicked, tagged with `userData.hotspot = HotspotId` (e.g. tents -> 'encampment', city -> 'city'). */
  readonly pickables: THREE.Object3D[];
}

// ---------------------------------------------------------------------------
// Sea
// ---------------------------------------------------------------------------

export type SeaPhase = 'calm' | 'opening' | 'open' | 'closing' | 'settling';

export interface ISeaController {
  /** Live sea state (also mirrored into SharedUniforms each update). */
  readonly state: Readonly<SeaState>;
  readonly phase: SeaPhase;
  /** 0..1 how open the whole passage is. */
  readonly openness: number;
  /** True when the passage is open end-to-end and safe to walk. */
  readonly isFullyOpen: boolean;
  /** Instantly calm and closed. */
  setCalm(): void;
  /** Instantly fully parted. */
  setOpen(): void;
  /** Animate the parting from the departure shore to the far shore. */
  open(durationSeconds?: number): void;
  /** Animate the waters closing (starting at the far end). Then settles to calm. */
  close(durationSeconds?: number): void;
  /** Visual ring ripple on the sea surface (the moment the sea is struck). */
  triggerRipple(x: number, z: number): void;
  /** Advance animations (uses ctx.dt and writes SharedUniforms). */
  update(dt: number, time: number): void;
  onPhaseChange(cb: (phase: SeaPhase) => void): () => void;
}

/** The ocean surface + water walls + seabed-facing effects owned by the water module. */
export interface IWater extends WorldSystem {
  readonly sea: ISeaController;
  /** Meshes for picking: sea surface and the two water walls (userData.hotspot set). */
  readonly pickables: THREE.Object3D[];
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

export interface IEffects extends WorldSystem {
  /** Rain + darker storm (one of the signs in 7:133 is "the flood"; depiction is artistic). */
  setRain(amount: number, fadeSeconds?: number): void;
  /** Distant swarm (locusts are named among the signs in 7:133; depiction is artistic). */
  setSwarm(amount: number, fadeSeconds?: number): void;
  /** Soft light pulse at the shoreline where the striking of the sea is represented. */
}

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------

/** Where the travelling community is shown. Artistic reconstruction. */
export type CrowdFormation =
  | 'hidden'
  | 'camp' // gathered in the encampment
  | 'departing' // column on the path from the camp towards the sea
  | 'shore' // gathered at the departure shore
  | 'entering' // the head of the column is entering the passage
  | 'crossing' | 'leaving' // the column stretches through the passage
  | 'farShore'; // everyone has arrived on the far shore

/** Where the pursuing forces are shown. Artistic reconstruction. */
export type PursuerFormation =
  | 'hidden'
  | 'distant' // on the distant hills
  | 'approaching' // moving towards the shore
  | 'atShore' // at the departure shore
  | 'entering' // entering the passage
  | 'inPassage'; // inside the passage (they are covered when the waters close)

export interface ICrowd extends WorldSystem {
  readonly formation: CrowdFormation;
  setFormation(f: CrowdFormation, instant?: boolean): void;
  /** Writes the current centre of the visible group into `out` (for camera framing). */
  getFocus(out: THREE.Vector3): THREE.Vector3;
  readonly pickables: THREE.Object3D[];
}

export interface IPursuers extends WorldSystem {
  readonly formation: PursuerFormation;
  setFormation(f: PursuerFormation, instant?: boolean): void;
  getFocus(out: THREE.Vector3): THREE.Vector3;
  /** 0..1 how many figures are currently visible (after being covered by the water this drops to 0). */
  readonly visibleFraction: number;
  readonly pickables: THREE.Object3D[];
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

export type AudioCue =
  | 'strike' // the moment the sea is struck (low resonant impact)
  | 'seaOpen' // long rising rumble + rushing water while the sea parts
  | 'seaClose' // massive surge as the waters close
  | 'thunder' // storm (chapter 2)
  | 'uiSelect'
  | 'uiOpen'
  | 'uiClose';

export type SurfaceKind = 'sand' | 'seabed' | 'rock' | 'none';

/** Sounds a scene adds to those of the land (0..1 each). */
export interface SceneSound {
  /** People talking far off, without words. */
  crowd?: number;
  /** Flocks. */
  flock?: number;
  fire?: number;
  /** Falling or running water. */
  water?: number;
  /** Rock moving deep down. */
  rumble?: number;
  birds?: number;
  frogs?: number;
  /** Tools on wood and brick. */
  work?: number;
  wind?: number;
  sea?: number;
}

export interface AudioFrameParams {
  /** What the scene of the chapter adds. */
  scene: SceneSound;
  /** 1 beside the sea and in Egypt, 0 in the lands far from it. */
  nearSea: number;
  /** Camera / listener world position. */
  listener: THREE.Vector3;
  /** Forward direction of the listener (normalised). */
  forward: THREE.Vector3;
  /** 0..1 overall openness of the sea. */
  seaOpenness: number;
  /** Metres to the nearest water wall face (Infinity if the sea is calm). */
  distanceToWall: number;
  /** Which side the nearest wall is on, relative to the listener: -1 left .. 1 right. */
  wallSide: number;
  /** 0..1 how deep inside the opened passage the listener is. */
  insidePassage: number;
  /** Metres to the nearest open-sea shoreline (for surf). */
  distanceToShore: number;
  /** 0..1 daylight (night ambience when low). */
  daylight: number;
  /** 0..1 wind strength. */
  wind: number;
  /** 0..1 closeness to the campfires. */
  nearCamp: number;
  /** 0..1 closeness / audibility of the pursuing forces. */
  pursuers: number;
  /** 0..1 post-closing turbulence. */
  turbulence: number;
  /** 0..1 rain amount. */
  rain: number;
  /** 0..1 swarm amount. */
  swarm: number;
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
  /** Continuous mix update, called every frame. */
  update(p: AudioFrameParams, dt: number): void;
  cue(name: AudioCue): void;
  /** Fades out a long story sound that no longer fits what is seen. */
  hush(): void;
  /** Fade out and suspend (pause menu, hidden tab). */
  suspend(): void;
  resume(): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

/**
 * Every statement shown to users is classified:
 *  - 'quran': a direct statement of the Quran (with verse references)
 *  - 'artistic': an artistic reconstruction made for this simulation
 */
export type Classification = 'quran' | 'artistic';

/** Verse reference string, e.g. "26:63" or "26:61-63". */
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
  | 'shoreline'
  | 'sea'
  | 'opening'
  | 'waterWalls'
  | 'crossingPath'
  | 'distantLandscape'
  | 'encampment'
  | 'city'
  | 'israelites'
  | 'pursuers'
  | 'farShore'
  | 'strikePoint'
  | 'sunrise';

export interface HotspotDefinition {
  id: HotspotId;
  /** Marker world position (x, z); y is ground height + `lift`. */
  x: number;
  z: number;
  lift: number;
  /** Show a floating marker (some hotspots are only reachable by clicking scenery). */
  marker: boolean;
  /** When the marker is visible. */
  visibleWhen: 'always' | 'seaOpen' | 'seaCalm';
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
  | 'the-river'
  | 'the-palace'
  | 'the-flight'
  | 'water-of-madyan'
  | 'years-in-madyan'
  | 'the-fire'
  | 'before-pharaoh'
  | 'the-magicians'
  | 'the-signs'
  | 'the-departure'
  | 'two-hosts'
  | 'the-sea-opens'
  | 'the-crossing'
  | 'the-waters-close'
  | 'twelve-springs'
  | 'the-appointment'
  | 'the-calf'
  | 'raised-mountain'
  | 'the-holy-land'
  | 'the-cow'
  | 'qarun'
  | 'two-seas'
  | 'peace';

/** The chapters are told in parts, which the timeline keeps together. */
export type PartId = 'youth' | 'madyan' | 'egypt' | 'sea' | 'wilderness' | 'others' | 'peace';

export type StageId = 'egypt' | 'madyan' | 'mount' | 'wild';

export type Ease = 'linear' | 'inOut' | 'in' | 'out';

/**
 * Camera shots. Positions are world coordinates; a `y` value may be given as
 * `{ ground: n }` meaning "n metres above terrainHeight at that x/z".
 */
export type ShotY = number | { ground: number };
export type ShotPoint = [number, ShotY, number];

export type CameraShot =
  | {
      kind: 'static';
      duration: number;
      position: ShotPoint;
      target: ShotPoint;
      fov?: number;
    }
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
      /** Follows the focus of the crowd or pursuers with an offset (in world axes). */
      kind: 'follow';
      duration: number;
      subject: 'crowd' | 'pursuers';
      offset: Vec3Tuple;
      lookOffset?: Vec3Tuple;
      fov?: number;
    };

export type TimelineEvent =
  | { at: number; type: 'seaOpen'; duration: number }
  | { at: number; type: 'seaClose'; duration: number }
  | { at: number; type: 'seaCalm' }
  | { at: number; type: 'seaOpenInstant' }
  | { at: number; type: 'ripple'; x: number; z: number }
  | { at: number; type: 'strike'; x: number; z: number }
  | { at: number; type: 'crowd'; formation: CrowdFormation; instant?: boolean }
  | { at: number; type: 'pursuers'; formation: PursuerFormation; instant?: boolean }
  | { at: number; type: 'rain'; amount: number; fade?: number }
  | { at: number; type: 'swarm'; amount: number; fade?: number }
  /** How red the river of the city runs (7:133). */
  | { at: number; type: 'river'; amount: number; fade?: number }
  | { at: number; type: 'timeOfDay'; name: TimeOfDayName; seconds?: number }
  | { at: number; type: 'audio'; cue: AudioCue }
  | { at: number; type: 'keyVerse'; ref: VerseRef | null };

/** World state applied instantly when a chapter starts (or is replayed / skipped to). */
export interface WorldSnapshot {
  /** The land the chapter is set in, and the scene played on it. */
  stage: StageId;
  scene: ChapterId | null;
  timeOfDay: TimeOfDayName;
  sea: 'calm' | 'open';
  crowd: CrowdFormation;
  pursuers: PursuerFormation;
  rain: number;
  swarm: number;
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
  getFocus(subject: 'crowd' | 'pursuers', out: THREE.Vector3): THREE.Vector3;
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
  /** Adaptive resolution when frame rate drops. */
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

export type ViewpointId = 'camp' | 'shoreline' | 'overlook' | 'passage' | 'farShore' | 'farOverlook';

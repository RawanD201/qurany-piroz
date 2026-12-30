/**
 * Shared contracts for the Battle of the Trench simulation.
 *
 * Every scene module implements `SceneModule` and reads the per-frame `FrameContext`.
 * The narrative timeline produces an `EnvState` each frame; modules must derive
 * ALL time-varying visuals/audio from it (never from chapter ids) so that guided
 * mode, free exploration and chapter jumps stay consistent.
 *
 * Coordinate conventions (see docs/ARCHITECTURE.md):
 *   - Units are metres. +Y is up. North is -Z, East is +X.
 *   - World origin is the middle of the trench line, north of Mount Sal'.
 *     Madinah lies to the south (+Z), the plain and Mount Uhud to the north (-Z).
 */
import type { Object3D, PerspectiveCamera, Vector3 } from 'three';

// ---------------------------------------------------------------------------
// Environment state (driven by the narrative timeline)
// ---------------------------------------------------------------------------

export interface EnvState {
  /** Sun elevation above the horizon in degrees (negative = night). */
  sunElevation: number;
  /** Sun azimuth in degrees: 0 = north (-Z), 90 = east (+X), 180 = south (+Z). */
  sunAzimuth: number;
  /** 0..1 dust haze in the air (distance fog). */
  haze: number;
  /** 0..1 cloud cover (winter sky; low racing cloud in the storm). */
  cloud: number;
  /** 0..1 tension of the siege: a colder, greyer, more subdued light. */
  tension: number;
  /** 0..1 the great wind (Quran 33:9) — strength of the storm over the plain. */
  wind: number;
  /** 0..1 dust and sand driven by the wind. */
  dust: number;

  /** 0..1 progress of digging the trench (0 = only marked out, 1 = complete). */
  dig: number;
  /** 0..1 the diggers at work along the trench. */
  diggers: number;
  /** 0..1 everyday life in the settlement (people out, hearth smoke, lamps). */
  life: number;
  /** 0..1 families sheltering in the fortified houses (the settlement falls quiet). */
  shelter: number;

  /** 0..1 the believers' camp at the foot of Mount Sal'. */
  camp: number;
  /** 0..1 the guards along the trench. */
  guards: number;
  /** 0..1 the small group turning back toward their homes (Quran 33:13). */
  leave: number;

  /** 0..1 the confederate columns marching in from the north. */
  approach: number;
  /** 0..1 the confederate tents standing on the plain. */
  camps: number;
  /** 0..1 camp fires burning (dusk and night). */
  fires: number;
  /** 0..1 horsemen riding along the far edge of the trench, looking for a way across. */
  probe: number;
  /** 0..1 tents blown down by the wind (per-tent thresholds). */
  collapse: number;
  /** 0..1 fires put out by the wind. */
  fireOut: number;
  /** 0..1 progress of the confederates' departure (columns leave northward). */
  withdraw: number;
  /** 0..1 traces left on the empty plain (ash, trampled ground) after they have gone. */
  remains: number;

  /** 0..1 people and lamps in the strongholds to the south-east. */
  strongholds: number;
  /** 0..1 the strongholds' gates standing open and the walls empty (Quran 33:26). */
  strongholdsOpen: number;
}

export type EnvKey = keyof EnvState;

/**
 * A keyframe on a chapter's normalised timeline (t in 0..1). Each key forms its own
 * track and is interpolated smoothly (monotone cubic, no overshoot) between the
 * keyframes that specify it; before its first / after its last keyframe it holds.
 */
export interface EnvKeyframe extends Partial<EnvState> {
  t: number;
}

// ---------------------------------------------------------------------------
// Quality
// ---------------------------------------------------------------------------

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityProfile {
  level: QualityLevel;
  /** Device-pixel-ratio range used by dynamic resolution. */
  minPixelRatio: number;
  maxPixelRatio: number;
  antialias: boolean;
  shadows: boolean;
  shadowMapSize: number;
  /** Grid resolution of the main terrain (segments across its diameter). */
  terrainSegments: number;
  /** Spacing (m) of cross-sections along the trench mesh. */
  trenchStep: number;
  /** 0..1 multiplier for instanced vegetation/rocks/props counts. */
  vegetationDensity: number;
  /** 0..1 multiplier for people and animals. */
  crowdDensity: number;
  /** Maximum number of dust particles. */
  dustCount: number;
  /** Octaves of procedural detail noise in ground shaders. */
  detailOctaves: number;
  /** Camera far plane in metres. */
  drawDistance: number;
}

// ---------------------------------------------------------------------------
// Frame context
// ---------------------------------------------------------------------------

export interface FrameContext {
  /** Seconds since the previous frame, clamped to <= 0.1. */
  dt: number;
  /** Accumulated animation time in seconds (stops while the experience is paused). */
  time: number;
  env: Readonly<EnvState>;
  camera: PerspectiveCamera;
  quality: Readonly<QualityProfile>;
  reducedMotion: boolean;
}

export interface SceneModule {
  /** Root object added to the scene by the app. */
  readonly object: Object3D;
  update(ctx: FrameContext): void;
  /** Release all GPU resources and listeners. Must be idempotent. */
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Walking (consumed by controls/)
// ---------------------------------------------------------------------------

export type { Obstacle } from '../controls/solid/solids';

/** Where the free-exploration player appears. */
export interface SpawnPoint {
  x: number;
  z: number;
  /**
   * View heading in radians, Three.js camera convention (Euler order 'YXZ'):
   * 0 looks toward -Z (north), +PI/2 looks toward -X (west), -PI/2 toward +X (east).
   */
  yaw: number;
  pitch?: number;
}

/** Everything the movement system needs to know about the world. */
export interface WalkWorld {
  /** Height of the walkable floor at (x, z): terrain, carved by the trench as dug so far. */
  groundHeight(x: number, z: number): number;
  /** True if a body of radius `r` at (x, z) would overlap a structure, tent or boulder. */
  blocked(x: number, z: number, r: number): boolean;
  /** True if a ball of radius `r` in the air there would touch any of them. */
  blockedAt(x: number, y: number, z: number, r: number): boolean;
  /** Whether a place lies on the land one may walk over. */
  within(x: number, z: number): boolean;
  /** Moves a body of radius `r` out of whatever it stands in, by the shortest way. True if it had to. */
  free(p: { x: number; z: number }, r: number): boolean;
}

// ---------------------------------------------------------------------------
// Interactions
// ---------------------------------------------------------------------------

export type ObjectId =
  | 'madinah'
  | 'mosque'
  | 'fortified-houses'
  | 'palm-groves'
  | 'lava-fields'
  | 'mount-sal'
  | 'believers-camp'
  | 'trench'
  | 'trench-rock'
  | 'trench-earth'
  | 'trench-guard'
  | 'quraysh-camp'
  | 'ghatafan-camp'
  | 'the-clans'
  | 'turning-back'
  | 'the-wind'
  | 'unseen-hosts'
  | 'strongholds'
  | 'uhud';

export interface Interactable {
  id: ObjectId;
  /** Raycast target(s). Invisible low-poly proxies are preferred. */
  targets: Object3D[];
  /** Maximum pick distance in metres from the camera. */
  maxDistance: number;
  isAvailable(env: Readonly<EnvState>): boolean;
  /** World-space anchor for the hotspot marker (written into `out`). Return false to hide the marker. */
  anchor?(out: Vector3, env: Readonly<EnvState>): boolean;
}

// ---------------------------------------------------------------------------
// Narrative
// ---------------------------------------------------------------------------

/** "surah:ayah", e.g. "33:9". */
export type VerseKey = `${number}:${number}`;

export interface VerseRange {
  surah: number;
  from: number;
  to: number;
}

/**
 * How a piece of text relates to the Quran.
 *   quran          verbatim excerpt of the sourced Quran translation
 *   summary        plain summary of what cited verses state
 *   history        a report from the hadith collections or the early biographies (sira), attributed
 *   interpretation views of commentators and historians, attributed
 *   reconstruction artistic choice made for the simulation
 */
export type SourceKind = 'quran' | 'summary' | 'history' | 'interpretation' | 'reconstruction';

/** Identifier of a historical or scholarly source in content/sources.ts. */
export type SourceId =
  | 'bukhari-596'
  | 'bukhari-1035'
  | 'bukhari-2837'
  | 'bukhari-3043'
  | 'bukhari-4099'
  | 'bukhari-4100'
  | 'bukhari-4101'
  | 'bukhari-4103'
  | 'bukhari-4105'
  | 'bukhari-4106'
  | 'bukhari-4110'
  | 'bukhari-4112'
  | 'bukhari-4121'
  | 'bukhari-4122'
  | 'muslim-1788'
  | 'ibn-ishaq'
  | 'waqidi'
  | 'ibn-sad'
  | 'tabari-tafsir'
  | 'zamakhshari'
  | 'ibn-kathir'
  | 'samhudi';

export interface NarrationCue {
  /** Seconds from chapter start. */
  at: number;
  /** Seconds on screen. */
  dur: number;
  kind: SourceKind;
  /**
   * Key into the locale's cue strings for this chapter.
   * For kind 'quran' the locale string MUST be a verbatim excerpt of that
   * locale's sourced translation of refs[0] (enforced by tests/content.test.ts).
   */
  key: string;
  /** Verses this cue is based on (shown with the caption). */
  refs: VerseKey[];
  /** Historical / scholarly sources (required for 'history' and 'interpretation'). */
  cites?: SourceId[];
}

export interface CameraKey {
  /** Normalised chapter time 0..1. */
  t: number;
  pos: readonly [number, number, number];
  look: readonly [number, number, number];
  fov?: number;
}

export type ChapterId = 'threat' | 'preparation' | 'clans' | 'trial' | 'wind' | 'withdrawal' | 'strongholds';

export interface ChapterDef {
  id: ChapterId;
  /** Guided playback length in seconds. */
  duration: number;
  /** Environment keyframes over normalised time. Keyframe t=0 must be complete (all keys). */
  env: EnvKeyframe[];
  camera: CameraKey[];
  cues: NarrationCue[];
  /** Primary references shown in the HUD for this chapter. */
  refs: VerseKey[];
  /** Verse ranges offered in the "Read the verses" panel. */
  reading: VerseRange[];
  /** Free-exploration spawn. */
  spawn: SpawnPoint;
  /** Objects worth highlighting in this chapter. */
  focus: ObjectId[];
}

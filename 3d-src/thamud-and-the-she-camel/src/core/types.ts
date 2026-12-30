/**
 * Shared contracts for the Thamud simulation.
 *
 * Every scene module implements `SceneModule` and reads the per-frame `FrameContext`.
 * The narrative timeline produces an `EnvState` each frame; modules must derive
 * ALL time-varying visuals/audio from it (never from chapter ids) so that guided
 * mode, free exploration and chapter jumps stay consistent.
 *
 * Coordinate conventions (see docs/ARCHITECTURE.md):
 *   - Units are metres. +Y is up. North is -Z, East is +X.
 *   - World origin is the settlement square; the play area is a disc of radius ~430 m.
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
  /** 0..1 dust haze in the air. */
  haze: number;
  /** 0..1 ominous atmosphere: darkened, reddish sky, wind falling still. */
  dread: number;
  /** 0..1 ground trembling (Quran 7:78 "the earthquake"). */
  quake: number;
  /** 0..1 progress of the Cry / blast event (0 = not yet, 1 = it has happened). */
  blast: number;
  /** 0..1 free-standing buildings in ruins, fallen stones (Quran 27:52). */
  ruin: number;
  /** 0..1 everyday life: townspeople, flocks, hearth smoke, lamps, sounds. */
  life: number;
  /** 0..1 the people gathered in the square. */
  crowd: number;
  /** 0..1 the gathering split into two disputing parties (Quran 27:45). */
  parties: number;
  /** 0..1 presence of the she-camel. */
  camel: number;
  /** Distance in metres along the she-camel's route (world/layout.ts CAMEL_ROUTE). */
  camelPath: number;
  /** 0..1 drinking pose at the trough. */
  camelDrink: number;
  /** 0..1 grazing pose (head lowered to the ground). */
  camelGraze: number;
  /** 0..1 the she-camel sinking to the ground after being hamstrung (Quran 7:77). */
  camelFall: number;
  /** Turn-out of the water share: +1 her day at the well, -1 the people's day, 0 neither. */
  waterDay: number;
  /** 0..1 the small group of plotters approaching (Quran 27:48, 54:29). */
  plot: number;
  /** 0..1 the believers leaving the valley (Quran 11:66). */
  exodus: number;
  /** 0..3 day counter of the three days' respite (Quran 11:65); 0 = not shown. */
  warningDay: number;
  /** 0..1 dust lingering after the event (settles in the aftermath). */
  dust: number;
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
  /** Grid resolution of the main terrain disc (segments across its diameter). */
  terrainSegments: number;
  /** Target edge length (m) of the rock massif meshes. */
  rockCell: number;
  /** Grid spacing (m) used to mesh the she-camel. */
  camelCell: number;
  /** 0..1 multiplier for instanced vegetation/rocks/props counts. */
  vegetationDensity: number;
  /** Maximum number of dust particles. */
  dustCount: number;
  /** Octaves of procedural detail noise in rock/sand shaders. */
  detailOctaves: number;
  /** Camera far plane in metres. */
  drawDistance: number;
}

// ---------------------------------------------------------------------------
// The she-camel's pose (computed once per frame from env.camelPath)
// ---------------------------------------------------------------------------

export interface CamelPose {
  /** Ground position under the body centre. */
  position: Vector3;
  /** Heading in radians; local +Z (head) points along (sin(yaw), 0, cos(yaw)). */
  yaw: number;
  /** Speed along the route in m/s (signed). */
  speed: number;
  /** 0..1 visibility. */
  visible: number;
  /** How far she is still behind the story, having waited for somebody in her way (m). */
  behind?: number;
}

// ---------------------------------------------------------------------------
// Frame context
// ---------------------------------------------------------------------------

export interface ViewerState {
  /** Viewer is inside a carved dwelling (wind muffled, interior light). */
  indoors: boolean;
}

export interface FrameContext {
  /** Seconds since the previous frame, clamped to <= 0.1. */
  dt: number;
  /** Accumulated animation time in seconds (stops while the experience is paused). */
  time: number;
  env: Readonly<EnvState>;
  camel: Readonly<CamelPose>;
  camera: PerspectiveCamera;
  quality: Readonly<QualityProfile>;
  reducedMotion: boolean;
  viewer: Readonly<ViewerState>;
}

export interface SceneModule {
  /** Root object added to the scene by the app. */
  readonly object: Object3D;
  update(ctx: FrameContext): void;
  /** Apply live quality changes (pixel ratio is handled by the app). */
  setQuality?(q: QualityProfile): void;
  /** Release all GPU resources and listeners. Must be idempotent. */
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Walking (consumed by controls/)
// ---------------------------------------------------------------------------

export type { Obstacle } from '../controls/solid/solids';

/** Where the free-exploration player appears for a chapter. */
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
  /** Height of the walkable floor at (x, z): terrain, steps or a dwelling floor. */
  groundHeight(x: number, z: number): number;
  /** True if a body of radius `r` at (x, z) would overlap rock or a structure. */
  blocked(x: number, z: number, r: number): boolean;
  /** True if a ball of radius `r` in the air there would touch any of them. */
  blockedAt(x: number, y: number, z: number, r: number): boolean;
  /** Moves `p` to the nearest place where a body of radius `r` touches nothing (and `open` agrees). False if there is none near. */
  free(p: { x: number; z: number }, r: number, open?: (x: number, z: number) => boolean): boolean;
  /** Whether a body of radius `r` can walk away from (x, z), some metres off. */
  wayOut(x: number, z: number, r: number): boolean;
  /** True if (x, z) is inside a carved dwelling. */
  indoors(x: number, z: number): boolean;
  /** Players may not walk further than this from the world origin. */
  readonly boundsRadius: number;
}

// ---------------------------------------------------------------------------
// Interactions
// ---------------------------------------------------------------------------

export type ObjectId =
  | 'dwellings'
  | 'room'
  | 'castles'
  | 'rocks'
  | 'gardens'
  | 'fold'
  | 'square'
  | 'people'
  | 'she-camel'
  | 'well'
  | 'pasture'
  | 'the-cry'
  | 'ruins'
  | 'deliverance';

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

/** "surah:ayah", e.g. "11:65". */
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
 *   interpretation views of commentators, reports in hadith collections, inference
 *   reconstruction artistic choice made for the simulation
 */
export type SourceKind = 'quran' | 'summary' | 'interpretation' | 'reconstruction';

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
}

export interface CameraKey {
  /** Normalised chapter time 0..1. */
  t: number;
  pos: readonly [number, number, number];
  look: readonly [number, number, number];
  /** Space of `pos`: 'camel' = offset from the she-camel in her heading frame. Default 'world'. */
  space?: 'world' | 'camel';
  /** Space of `look`. Defaults to `space`. */
  lookSpace?: 'world' | 'camel';
  fov?: number;
}

export type ChapterId =
  | 'settlement'
  | 'message'
  | 'response'
  | 'sign'
  | 'water'
  | 'attack'
  | 'warning'
  | 'punishment'
  | 'aftermath'
  | 'review';

export interface ChapterDef {
  id: ChapterId;
  /** Guided playback length in seconds. */
  duration: number;
  /** Environment keyframes over normalised time. Keyframe t=0 must be complete (all keys). */
  env: EnvKeyframe[];
  camera: CameraKey[];
  /**
   * Alternative camera used when the viewer chose not to watch the attack on the
   * she-camel (Settings → "The attack on the she-camel"). Only for 'attack'.
   */
  cameraGentle?: CameraKey[];
  cues: NarrationCue[];
  /** Primary references shown in the HUD for this chapter. */
  refs: VerseKey[];
  /** Verse ranges offered in the "Read the verses" panel. */
  reading: VerseRange[];
  /** Free-exploration spawn. */
  spawn: SpawnPoint;
  /** Objects worth highlighting in this chapter. */
  focus: ObjectId[];
  /** Shows a content notice before guided playback (the attack on the she-camel). */
  sensitive?: boolean;
}

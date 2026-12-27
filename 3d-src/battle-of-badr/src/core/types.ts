/**
 * Shared contracts for the Battle of Badr experience.
 *
 * Every scene module implements `SceneModule` and reads the per-frame `FrameContext`.
 * The narrative timeline produces an `EnvState` each frame; modules must derive
 * ALL time-varying visuals/audio from it (never from chapter ids) so that guided
 * mode, free exploration and chapter jumps stay consistent.
 *
 * Coordinate conventions (see docs/ARCHITECTURE.md):
 *   - Units are metres. +Y is up. North is -Z, East is +X.
 *   - World origin is the middle of the valley floor; the walkable area is a
 *     disc of radius ~640 m. Medina lies to the north, Mecca to the south and
 *     the coastal plain to the west.
 */
import type { Object3D, PerspectiveCamera, Vector3 } from 'three';

// ---------------------------------------------------------------------------
// Environment state (driven by the narrative timeline)
// ---------------------------------------------------------------------------

export interface EnvState {
  /** Sun elevation above the horizon in degrees (negative = night). */
  sunElevation: number;
  /** Sun azimuth in degrees: 0 = north (-Z), 90 = east (+X), 180 = south (+Z). Keeps increasing across days. */
  sunAzimuth: number;
  /** 0..1 haze in the air. */
  haze: number;
  /** 0..1 cloud cover (overcast before and during the rain). */
  cloud: number;
  /** 0..1 rain falling (Quran 8:11). */
  rain: number;
  /** 0..1 how wet the ground is after the rain. */
  wet: number;
  /** 0..1 the trade caravan visible on the coastal route. */
  caravan: number;
  /** Distance in metres along the caravan's route (world/layout.ts CARAVAN_ROUTE). */
  caravanPath: number;
  /** 0..1 the believers' column on its way from the north pass to its camp. */
  march: number;
  /** 0..1 the believers' camp set up (tents, couched camels). */
  camp: number;
  /** 0..1 the Quraysh column on its way from the south pass to its camp. */
  qMarch: number;
  /** 0..1 the Quraysh camp set up. */
  qCamp: number;
  /** 0..1 camp fires lit. */
  fires: number;
  /** 0..1 the believers resting / asleep (Quran 8:11 "slumber"). */
  rest: number;
  /** 0..1 both forces drawn up in lines facing each other. */
  ranks: number;
  /** 0..1 the lines moving toward each other. */
  advance: number;
  /** 0..1 intensity of the encounter, shown only at a distance (dust, milling ranks). */
  clash: number;
  /** 0..1 the Meccan force withdrawing southward (Quran 3:127 "they retire, frustrated"). */
  rout: number;
  /** 0..1 the believers gathered back at the wells and the camp afterwards. */
  gather: number;
  /** 0..1 the symbolic light marking the Prophet's presence (an artistic convention, not a depiction). */
  light: number;
  /** 0..1 the symbolic light from above for the promised help (8:9, 8:12) — not a depiction of angels. */
  support: number;
  /** 0..1 dust in the air. */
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
  /** 0..1 multiplier for instanced vegetation, stones and props. */
  vegetationDensity: number;
  /** 0..1 share of the full figure counts (believers 120, Quraysh 360) that are drawn. */
  crowdDensity: number;
  /** Maximum number of dust particles. */
  dustCount: number;
  /** Number of rain streaks. */
  rainCount: number;
  /** Octaves of procedural detail noise in rock/sand shaders. */
  detailOctaves: number;
  /** Camera far plane in metres. */
  drawDistance: number;
}

// ---------------------------------------------------------------------------
// Frame context
// ---------------------------------------------------------------------------

export interface ViewerState {
  /** Viewer stands under a roof (the shelter or a tent): rain is muffled. */
  sheltered: boolean;
}

export interface FrameContext {
  /** Seconds since the previous frame, clamped to <= 0.1. */
  dt: number;
  /** Accumulated animation time in seconds (stops while the experience is paused). */
  time: number;
  env: Readonly<EnvState>;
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

export type Obstacle =
  | { kind: 'circle'; x: number; z: number; r: number }
  | {
      kind: 'box';
      /** Centre. */
      x: number;
      z: number;
      halfX: number;
      halfZ: number;
      /** Rotation about +Y in radians (same convention as Object3D.rotation.y). */
      yaw: number;
    };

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
  /** Height of the walkable floor at (x, z). */
  groundHeight(x: number, z: number): number;
  /** True if a body of radius `r` at (x, z) would overlap a structure, plant or rock. */
  blocked(x: number, z: number, r: number): boolean;
  /** True if (x, z) is under a roof (the shelter). */
  sheltered(x: number, z: number): boolean;
  /** Players may not walk further than this from the world origin. */
  readonly boundsRadius: number;
}

// ---------------------------------------------------------------------------
// Interactions
// ---------------------------------------------------------------------------

export type ObjectId =
  | 'valley'
  | 'caravan'
  | 'believers'
  | 'quraysh'
  | 'wells'
  | 'shelter'
  | 'near-camp'
  | 'far-camp'
  | 'dune'
  | 'rain'
  | 'support'
  | 'field'
  | 'equipment'
  | 'road-medina'
  | 'road-mecca';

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

/** "surah:ayah", e.g. "8:9". */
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
 *   interpretation views of Quran commentators, attributed
 *   reconstruction artistic choice made for the simulation
 *   symbolic       a symbol for something the simulation does not depict (the Prophet, the unseen)
 */
export type SourceKind = 'quran' | 'summary' | 'history' | 'interpretation' | 'reconstruction' | 'symbolic';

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
  /** Historical sources this cue relies on (keys of content/sources.ts), for 'history' and 'interpretation'. */
  sources?: SourceId[];
}

export interface CameraKey {
  /** Normalised chapter time 0..1. */
  t: number;
  pos: readonly [number, number, number];
  look: readonly [number, number, number];
  fov?: number;
}

export type ChapterId =
  | 'circumstances'
  | 'departure'
  | 'approach'
  | 'night'
  | 'supplication'
  | 'encounter'
  | 'outcome'
  | 'reflection';

/** Which of the five stages of the account a chapter belongs to (the timeline groups chapters by stage). */
export type StageId = 'circumstances' | 'movement' | 'approach' | 'battle' | 'outcome';

export interface ChapterDef {
  id: ChapterId;
  stage: StageId;
  /** Guided playback length in seconds. */
  duration: number;
  /** Environment keyframes over normalised time. Keyframe t=0 must be complete (all keys). */
  env: EnvKeyframe[];
  camera: CameraKey[];
  /**
   * Alternative camera used when the viewer chose not to watch the encounter
   * (Settings → "The encounter"). Only for 'encounter'.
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
  /** Shows a viewing choice before guided playback (the encounter). */
  sensitive?: boolean;
}

/** Keys of the bibliography in content/sources.ts. */
export type SourceId =
  | 'bukhari-2915'
  | 'bukhari-3951'
  | 'bukhari-3952'
  | 'bukhari-3957'
  | 'bukhari-3986'
  | 'muslim-1763'
  | 'ibn-ishaq'
  | 'tabari'
  | 'ibn-kathir';

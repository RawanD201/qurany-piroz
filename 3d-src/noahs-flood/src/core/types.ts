/**
 * Shared contracts for the Noah's Flood simulation.
 *
 * Every scene module implements `SceneModule` and reads the per-frame `FrameContext`.
 * The narrative timeline produces an `EnvState` each frame; modules must derive
 * ALL time-varying visuals/audio from it (never from chapter ids) so that guided
 * mode, free exploration and chapter jumps stay consistent.
 *
 * Coordinate conventions (see docs/ARCHITECTURE.md):
 *   - Units are metres. +Y is up. North is -Z, East is +X.
 *   - World origin is near the settlement; terrain spans a disc of radius 800 m.
 */
import type { Matrix4, Object3D, PerspectiveCamera, Vector3 } from 'three';

// ---------------------------------------------------------------------------
// Environment state (driven by the narrative timeline)
// ---------------------------------------------------------------------------

export interface EnvState {
  /** 0..1 cloud cover, darkness, wind strength. */
  storm: number;
  /** 0..1 rain intensity. */
  rain: number;
  /** Water surface height in world metres (1.0 = the river before the flood). */
  waterLevel: number;
  /** 0..1 how far the flood has closed over the hills and mountains (1 = nothing but water in sight). */
  covered: number;
  /** 0..1 wave amplitude multiplier (1 = "waves like mountains", Quran 11:42). */
  waves: number;
  /** 0..1 lightning frequency. */
  lightning: number;
  /** 0..1 intensity of water gushing from the ground (Quran 54:12, 11:40). */
  springs: number;
  /** 0..1 ark construction progress (0 = nothing at the site, 1 = complete). */
  arkBuild: number;
  /** 0..1 position along the ark's drift path (0 = construction site, 1 = resting place). */
  arkPath: number;
  /** 0..1 construction activity (hammering sounds, workers). */
  work: number;
  /** 0..1 presence of the people of the settlement. */
  crowd: number;
  /** 0..1 progress of the boarding procession (pairs of animals, then the believers). */
  boarding: number;
  /** 0..1 progress of leaving the ark onto the mountain ledge (Quran 11:48). */
  disembark: number;
  /** 0..1 visibility of the distant silhouette of Noah's son on the hill. */
  son: number;
  /** 0..1 progress of the great wave that comes between them (0 = absent). */
  bigWave: number;
  /** Sun elevation above the horizon in degrees. */
  sunElevation: number;
  /** Sun azimuth in degrees: 0 = north (-Z), 90 = east (+X), 180 = south (+Z). */
  sunAzimuth: number;
  /** 0..1 extra atmospheric haze / mist on top of storm-driven fog. */
  haze: number;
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
  /** Grid resolution of the main terrain disc (segments across the 1600 m diameter). */
  terrainSegments: number;
  /** Grid resolution of the near water patch. */
  waterSegments: number;
  /** Maximum number of rain streaks. */
  rainCount: number;
  /** 0..1 multiplier for instanced vegetation/rocks/props counts. */
  vegetationDensity: number;
  /** Octaves used by the procedural cloud shader. */
  cloudOctaves: number;
  /** Camera far plane in metres. */
  drawDistance: number;
  /** HDR pipeline: ambient occlusion, bloom, sun shafts and colour grade (gfx/PostFX.ts). */
  post: boolean;
  /** Grass blades drawn around the viewer. */
  grassCount: number;
}

// ---------------------------------------------------------------------------
// Ark pose (computed once per frame by world/arkPose.ts)
// ---------------------------------------------------------------------------

export interface ArkPose {
  /** World position of the ark origin: centre of the keel bottom. */
  position: Vector3;
  /** Heading in radians; local +Z (bow) points along (sin(yaw), 0, cos(yaw)). */
  yaw: number;
  pitch: number;
  roll: number;
  /** True when the keel rests on terrain (construction site or the mountain ledge). */
  grounded: boolean;
  /** True when supported by water. */
  floating: boolean;
  /** True when the boarding ramp should exist (grounded and fully built). */
  rampEnabled: boolean;
  /** Full local→world transform (includes pitch/roll). */
  matrix: Matrix4;
  /** Inverse of `matrix`. */
  inverse: Matrix4;
  /** World-space velocity of the origin in m/s (for audio/water wake). */
  velocity: Vector3;
}

// ---------------------------------------------------------------------------
// Frame context
// ---------------------------------------------------------------------------

export interface ViewerState {
  /** Viewer stands on (or the guided camera is attached to) the ark. */
  onArk: boolean;
  /** Viewer is inside the ark's hold (rain hidden, sounds muffled). */
  inHold: boolean;
  /** Viewer is under a roof (no rain falls on the camera). */
  sheltered: boolean;
}

export interface FrameContext {
  /** Seconds since the previous frame, clamped to <= 0.1. */
  dt: number;
  /** The story has just jumped to another moment: take up positions at once instead of easing there. */
  jumped: boolean;
  /** Accumulated animation time in seconds (stops while the experience is paused). */
  time: number;
  env: Readonly<EnvState>;
  ark: Readonly<ArkPose>;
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
// Walkable surfaces and obstacles (consumed by controls/)
// ---------------------------------------------------------------------------

/**
 * A walkable convex polygon in the XZ plane.
 * For `space: 'ark'` coordinates are in ark-local space (origin at keel centre bottom,
 * +Z towards the bow, +Y up) and `heightAt` returns local Y.
 */
export interface WalkSurface {
  id: string;
  space: 'world' | 'ark';
  /** Convex polygon vertices [x, z], counter-clockwise when viewed from above (+Y). */
  polygon: ReadonlyArray<readonly [number, number]>;
  heightAt(x: number, z: number): number;
  /** Disabled surfaces are ignored (e.g. the ramp while the ark floats). */
  enabled: boolean;
  /** True for the interior of the hold (used for ViewerState.inHold/sheltered). */
  interior?: boolean;
}

export type Obstacle =
  | { kind: 'circle'; space: 'world' | 'ark'; x: number; z: number; r: number; yMin: number; yMax: number }
  | {
      kind: 'box';
      space: 'world' | 'ark';
      /** Centre. */
      x: number;
      z: number;
      halfX: number;
      halfZ: number;
      /** Rotation about +Y in radians (same convention as Object3D.rotation.y). */
      yaw: number;
      yMin: number;
      yMax: number;
    };

/** Where the free-exploration player appears for a chapter. */
export interface SpawnPoint {
  space: 'world' | 'ark';
  x: number;
  z: number;
  /**
   * View heading in radians, Three.js camera convention (Euler order 'YXZ'):
   * 0 looks toward -Z (north), +PI/2 looks toward -X (west), -PI/2 toward +X (east).
   * For space 'ark' the heading is relative to the ark's yaw.
   */
  yaw: number;
  pitch?: number;
}

/** Everything the movement system needs to know about the world. */
export interface WalkWorld {
  groundHeight(x: number, z: number): number;
  waterLevel(): number;
  readonly arkSurfaces: ReadonlyArray<WalkSurface>;
  /** Ark-space obstacles for walkers on the ark (partitions, posts...). */
  readonly arkObstacles: ReadonlyArray<Obstacle>;
  /** Ark-space obstacles that block walkers on the ground only (the hull from outside). */
  readonly arkExterior: ReadonlyArray<Obstacle>;
  readonly worldObstacles: ReadonlyArray<Obstacle>;
  ark(): Readonly<ArkPose>;
  /** Players may not walk further than this from the world origin. */
  readonly boundsRadius: number;
}

// ---------------------------------------------------------------------------
// Interactions
// ---------------------------------------------------------------------------

export type ObjectId =
  | 'settlement'
  | 'plaza'
  | 'idols'
  | 'people'
  | 'ark'
  | 'timber'
  | 'planks-nails'
  | 'ark-hold'
  | 'springs'
  | 'rain'
  | 'floodwaters'
  | 'boarding'
  | 'son-hill'
  | 'mount-judi';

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

/** "surah:ayah", e.g. "11:44". */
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
 *   interpretation views of commentators / inference
 *   bible          verbatim excerpt of Genesis (KJV) — used only for the ark's
 *                  design, which the Quran does not describe; never Quranic
 *   reconstruction artistic choice made for the simulation
 */
export type SourceKind = 'quran' | 'summary' | 'interpretation' | 'bible' | 'reconstruction';

/** Reference into the bundled Genesis passage (content/bible/genesis-kjv.ts). */
export type BibleRef = 'Genesis 6:14' | 'Genesis 6:15' | 'Genesis 6:16';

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
  /** For kind 'bible': the Genesis verse quoted (its text must be a verbatim excerpt). */
  bible?: BibleRef[];
}

export interface CameraKey {
  /** Normalised chapter time 0..1. */
  t: number;
  pos: readonly [number, number, number];
  look: readonly [number, number, number];
  /** Space of `pos`: 'ark' = ark-local coordinates (rides the ark). Default 'world'. */
  space?: 'world' | 'ark';
  /** Space of `look`. Defaults to `space`. */
  lookSpace?: 'world' | 'ark';
  fov?: number;
}

export type ChapterId =
  | 'message'
  | 'rejection'
  | 'construction'
  | 'onset'
  | 'boarding'
  | 'rising'
  | 'son'
  | 'end'
  | 'judi';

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

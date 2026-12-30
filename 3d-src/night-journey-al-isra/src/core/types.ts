/**
 * Shared contracts for the Night Journey experience.
 *
 * Every scene module implements `SceneModule` and reads the per-frame `FrameContext`.
 * The narrative timeline produces an `EnvState` each frame; modules derive ALL
 * time-varying visuals and sound from it (never from chapter ids) so that guided
 * playback, free exploration and chapter jumps stay consistent.
 *
 * Coordinate conventions (see docs/ARCHITECTURE.md):
 *   - Units are metres. +Y is up. North is -Z, East is +X.
 *   - The origin is the centre of the Kaaba in Makkah, at the level of the sanctuary.
 *   - Jerusalem lies in its true direction from Makkah (about 21.7° west of north),
 *     but at a compressed distance (12 km instead of about 1,240 km).
 */
import type { Object3D, PerspectiveCamera, Vector3 } from 'three';

// ---------------------------------------------------------------------------
// Environment state (driven by the narrative timeline)
// ---------------------------------------------------------------------------

export interface EnvState {
  /**
   * Clock time of the night in hours, continuing past midnight (24 = midnight,
   * 26 = 2 am, 29.5 = 5:30 am). Drives the moon, the turning of the stars and dawn.
   */
  hour: number;
  /** 0..1 visibility of the symbolic light (an artistic choice — see CONTENT-POLICY.md). */
  light: number;
  /** 0..1 position of the light along the journey path (0 = al-Masjid al-Haram, 1 = al-Masjid al-Aqsa). */
  lightPath: number;
  /** 0..1 the light rising above al-Masjid al-Aqsa and fading among the stars (symbolic). */
  ascend: number;
  /** 0..1 brightness of the trail of light along the path. */
  trail: number;
  /** End of the path the trail is drawn from: 0 = from Makkah (outward), 1 = from Jerusalem (return). */
  trailAnchor: number;
  /** 0..1 extra brightness of the stars and the Milky Way. */
  stars: number;
  /** 0..1.5 strength of the moonlight. */
  moonlight: number;
  /** 0..1 oil lamps lit in houses. */
  lamps: number;
  /** 0..1 haze near the ground. */
  haze: number;
  /** 0..1 a gentle warm glow around the light where it stands on the ground. */
  glow: number;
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
  /** Grid spacing (m) of the detailed terrain around Makkah, Jerusalem and the overlook. */
  patchCell: number;
  /** Grid spacing (m) of the country along the route; it widens to either side. */
  corridorCell: number;
  /** 0..1 multiplier for houses' detail, trees and props. */
  density: number;
  /** Render through the HDR pipeline (bloom, contact shadows, grading). */
  post: boolean;
  /** Camera far plane in metres. */
  drawDistance: number;
}

// ---------------------------------------------------------------------------
// The symbolic light's pose (computed once per frame from the environment)
// ---------------------------------------------------------------------------

export interface LightPose {
  /** Centre of the light. */
  position: Vector3;
  /** Heading of travel in radians; local +Z points along (sin(yaw), 0, cos(yaw)). */
  yaw: number;
  /** Height of the centre above the ground below it, in metres. */
  height: number;
  /** 0..1 visibility (env.light, also faded out at the end of the ascent). */
  visible: number;
  /** 0..1 how "upright" the form is: 1 standing on the ground, 0 travelling as a point of light. */
  upright: number;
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
  light: Readonly<LightPose>;
  camera: PerspectiveCamera;
  quality: Readonly<QualityProfile>;
  reducedMotion: boolean;
  /** Show the light as a soft upright form (true) or only as a point of light (false). Settings. */
  lightFigure: boolean;
  /** Show outlines of buildings that were built after the journey (exploration aid). Settings. */
  laterBuildings: boolean;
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

import type { Air } from '../controls/solid/guard';
export type { Obstacle } from '../controls/solid/solids';

/** Where the free-exploration visitor appears for a chapter. */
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
  /** True if a body of radius `r` at (x, z) would overlap a building, wall or other obstacle. */
  blocked(x: number, z: number, r: number): boolean;
  /** The same for what hides the view behind it: houses, walls and trunks, but not jars and bushes. */
  hides(x: number, z: number, r: number): boolean;
  /** True if (x, z) lies inside one of the explorable areas. */
  inBounds(x: number, z: number): boolean;
  /** Everything as it stands in the way of a camera. */
  readonly air: Air;
}

// ---------------------------------------------------------------------------
// Interactions
// ---------------------------------------------------------------------------

export type ObjectId =
  | 'kaaba'
  | 'hijr'
  | 'zamzam'
  | 'sanctuary'
  | 'makkah'
  | 'night-sky'
  | 'light'
  | 'journey'
  | 'desert'
  | 'aqsa'
  | 'rock'
  | 'jerusalem'
  | 'olives'
  | 'later-buildings'
  | 'ascension';

export interface Interactable {
  id: ObjectId;
  /** Raycast target(s). Invisible low-poly proxies are preferred. */
  targets: Object3D[];
  /** Maximum pick distance in metres from the camera. */
  maxDistance: number;
  isAvailable(ctx: Readonly<FrameContext>): boolean;
  /** World-space anchor for the hotspot marker (written into `out`). Return false to hide the marker. */
  anchor?(out: Vector3, ctx: Readonly<FrameContext>): boolean;
}

// ---------------------------------------------------------------------------
// Narrative
// ---------------------------------------------------------------------------

/** "surah:ayah", e.g. "17:1". */
export type VerseKey = `${number}:${number}`;

export interface VerseRange {
  surah: number;
  from: number;
  to: number;
}

/**
 * How a piece of text relates to the sources.
 *   quran          verbatim excerpt of the sourced Quran translation (with the matching Arabic)
 *   summary        plain summary of what the cited verse states, adding nothing
 *   hadith         paraphrase of a report in a hadith collection, cited by collection and number
 *   commentary     views of Quran commentators and scholars, or the early biography (sira), attributed
 *   history        historical or archaeological information about the places
 *   reconstruction artistic choice made for this experience
 */
export type SourceKind = 'quran' | 'summary' | 'hadith' | 'commentary' | 'history' | 'reconstruction';

/** A citation of a non-Quranic source (shown with hadith, commentary and history texts). */
export type SourceId =
  | 'bukhari-349'
  | 'bukhari-3886'
  | 'bukhari-3887'
  | 'bukhari-3888'
  | 'bukhari-4709'
  | 'muslim-162a'
  | 'muslim-172'
  | 'muslim-173'
  | 'muslim-177a'
  | 'tabari'
  | 'ibn-kathir'
  | 'zamakhshari'
  | 'ibn-ishaq'
  | 'history-haram'
  | 'history-jerusalem'
  | 'history-hijaz'
  | 'history-sham'
  | 'nasai-450'
  | 'makkah-map'
  | 'elevation';

export interface NarrationCue {
  /** Seconds from chapter start (at normal narration pace). */
  at: number;
  /** Seconds on screen. */
  dur: number;
  kind: SourceKind;
  /**
   * Key into the locale's cue strings for this chapter.
   * For kind 'quran' the locale string MUST be a verbatim excerpt of that
   * locale's sourced translation of refs[0], and `ar` (if given) a verbatim
   * excerpt of the Arabic of refs[0] (enforced by tests/content.test.ts).
   */
  key: string;
  /** Verses this cue is based on (shown with the caption). */
  refs: VerseKey[];
  /** Non-Quranic sources (hadith numbers, commentators, histories). */
  sources?: SourceId[];
  /** For 'quran' cues: the matching Arabic words, a verbatim excerpt of refs[0]. */
  ar?: string;
}

export interface CameraKey {
  /** Normalised chapter time 0..1. */
  t: number;
  pos: readonly [number, number, number];
  look: readonly [number, number, number];
  /** Space of `pos`: 'light' = offset from the symbolic light in its heading frame. Default 'world'. */
  space?: 'world' | 'light';
  /** Space of `look`. Defaults to `space`. */
  lookSpace?: 'world' | 'light';
  fov?: number;
  /** The picture darkens for a moment and goes on from here, instead of gliding over. */
  cut?: boolean;
}

export type ChapterId = 'makkah' | 'departure' | 'journey' | 'aqsa' | 'blessed' | 'signs' | 'return';

/** Which place a chapter belongs to (used by the journey bar and exploration). */
export type PlaceId = 'makkah' | 'journey' | 'jerusalem';

export interface ChapterDef {
  id: ChapterId;
  place: PlaceId;
  /** Guided playback length in seconds (at normal narration pace). */
  duration: number;
  /** Environment keyframes over normalised time. Keyframe t=0 must be complete (all keys). */
  env: EnvKeyframe[];
  camera: CameraKey[];
  cues: NarrationCue[];
  /** Primary references shown in the HUD for this chapter. */
  refs: VerseKey[];
  /** Verse ranges offered in the verse reader for this chapter. */
  reading: VerseRange[];
  /** The phrase of 17:1 this chapter illustrates (Arabic, verbatim excerpt of 17:1). */
  phraseAr: string;
  /** Free-exploration spawn. */
  spawn: SpawnPoint;
  /** Objects worth highlighting in this chapter. */
  focus: ObjectId[];
  /** Change of place: guided playback fades through black instead of flying the camera across. */
  cut?: boolean;
}

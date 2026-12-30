/**
 * Shared contracts for Joseph's Journey.
 *
 * The story is told in ten chapters. Each chapter is a sequence of SHOTS; each
 * shot takes place on one STAGE (an environment such as the well, the prison or
 * the royal court). Within a shot:
 *   - `env` keyframes drive the light and every non-figure state (props, the
 *     dream symbols, the granaries...),
 *   - `actors` keyframes ("blocking") place and pose the figures,
 *   - `camera` keyframes drive the guided camera,
 *   - `cues` are the captions (always labelled by source).
 * Every visual is a pure function of (shot, time) so guided playback, chapter
 * jumps and free exploration stay consistent, and tests can check the staging.
 *
 * Coordinates (see docs/ARCHITECTURE.md): metres, +Y up, north = -Z, east = +X.
 * Each stage has its own local origin; only one stage is visible at a time.
 */
import type { Object3D, PerspectiveCamera, Vector3 } from 'three';

// ---------------------------------------------------------------------------
// Stages
// ---------------------------------------------------------------------------

export type StageId =
  | 'homeland'
  | 'well'
  | 'road'
  | 'household'
  | 'prison'
  | 'court'
  | 'dream'
  | 'storehouses'
  | 'market'
  | 'reunion';

// ---------------------------------------------------------------------------
// Environment state (keyframed per shot; unspecified keys keep their default)
// ---------------------------------------------------------------------------

export interface EnvState {
  // ---- Light and time (all stages)
  /** Sun elevation in degrees (negative = night). */
  sunElevation: number;
  /** Sun azimuth in degrees: 0 = north (-Z), 90 = east (+X), 180 = south (+Z). */
  sunAzimuth: number;
  /** 0..1 haze in the air. */
  haze: number;
  /** Continuous day counter for time-lapses (fraction = time of day). */
  cycle: number;
  /** 0..1 how much the sun follows `cycle` instead of sunElevation/sunAzimuth. */
  cycleMix: number;
  /** 0..1 lamps and torches lit. */
  lamps: number;

  // ---- Dream symbolism (homeland, dream, reunion)
  /** 0..1 dream-like night: deep indigo sky, stars brightened, soft mist. */
  dream: number;
  /** 0..1 the eleven stars (kawkab), the sun and the moon of the dream (12:4). */
  bodies: number;
  /** 0..1 they incline and prostrate (12:4; fulfilled 12:100). */
  bow: number;

  // ---- Homeland (Jacob's encampment)
  /** 0..1 everyday life of the camp: flocks, hearth smoke. */
  campLife: number;
  /** 0..1 the shirt with false blood carried by the brothers (12:18). */
  falseShirt: number;
  /** 0..1 Joseph's shirt brought back and laid on his father's face (12:93, 12:96). */
  gladShirt: number;
  /** 0..1 camels and saddlebags of the brothers at the camp (12:63-66, 12:94). */
  homeCamels: number;

  // ---- The well
  /** 0..1 Joseph's soft light at the bottom of the well (12:15). */
  wellLight: number;
  /** 0..1 the water-drawer's pail lowered (0 up, 1 at the bottom) (12:19). */
  pail: number;
  /** 0..1 caravan camels at the well. */
  wellCaravan: number;

  // ---- The road
  /** 0..1 caravan progress along the road to Egypt. */
  travel: number;
  /** 0..1 the silver coins of the sale (12:20). */
  coins: number;

  // ---- The household
  /** 0..1 growth of the garden over the years (12:22). */
  garden: number;
  /** 0..1 the two inner doors closed and bolted, one after the other (12:23). */
  doors: number;
  /** 0..1 the outer door of the inner rooms closed (12:23, opened in the race to the door 12:25). */
  exitDoor: number;
  /** 0..1 the shirt torn from behind (12:25-28). */
  tornShirt: number;
  /** 0..1 the banquet laid: couches, knives and fruit (12:31). */
  banquet: number;
  /** 0..1 knives and fruit fallen (12:31 "they cut their hands"; shown symbolically, no injury). */
  amazed: number;

  // ---- The prison
  /** 0..1 the cup-bearer's dream: pressing (12:36). */
  wineDream: number;
  /** 0..1 the other's dream: bread on the head, birds eating (12:36). */
  breadDream: number;
  /** 0..1 the prison door open. */
  prisonDoor: number;

  // ---- The court
  /** 0..1 the notables assembled. */
  notables: number;

  // ---- The king's dream
  /** 0..1 the seven fat cows. */
  fatCows: number;
  /** 0..1 the seven lean cows. */
  leanCows: number;
  /** 0..1 the lean cows advancing over the fat (fat cows vanish; symbolic, no violence) (12:43). */
  devour: number;
  /** 0..1 the seven green ears. */
  greenEars: number;
  /** 0..1 the seven dry ears. */
  dryEars: number;
  /** 0..1 dream mist. */
  mist: number;

  // ---- Storehouses
  /** 0..1 fields fertile (1) or barren in the hard years (0). */
  fields: number;
  /** Crop seasons (continuous): fraction 0 sown, 0.5 green, 0.8 ripe, ~1 harvested. */
  crop: number;
  /** 0..1 grain stored in the granaries (12:47). */
  stored: number;
  /** 0..1 people coming for grain in the hard years. */
  seekers: number;
  /** Year counter for the HUD chip: 0 none, 1..7 plenty, 8..14 hardship, 15 relief. */
  year: number;

  // ---- The market (grain distribution)
  /** 0..1 grain sacks and measures in use. */
  measure: number;
  /** 0..1 the brothers' camels at the market. */
  marketCamels: number;
  /** 0..1 the king's cup visible (in the saddlebag, then found) (12:70-76). */
  cup: number;

  // ---- The reunion
  /** 0..1 the dais prepared (12:100). */
  dais: number;
}

export type EnvKey = keyof EnvState;

/** A keyframe on a shot's normalised timeline (t in 0..1). */
export interface EnvKeyframe extends Partial<EnvState> {
  t: number;
}

// ---------------------------------------------------------------------------
// Figures and blocking
// ---------------------------------------------------------------------------

/**
 * Who a figure is. Everyone is a faceless silhouette.
 *   joseph  Prophet Yusuf — dignified silhouette with a soft outline of light,
 *           seen from behind or at a distance (a design convention).
 *   jacob   Prophet Ya'qub — the same convention, a quieter outline.
 */
export type FigureKind =
  | 'joseph'
  | 'jacob'
  | 'brother'
  | 'youngest'
  | 'mother'
  | 'traveller'
  | 'egyptian'
  | 'woman'
  | 'official'
  | 'king'
  | 'prisoner'
  | 'guard'
  | 'farmer'
  | 'seeker';

export type PoseId =
  | 'stand'
  | 'sit'
  | 'sitHigh'
  | 'kneel'
  | 'prostrate'
  | 'bow'
  | 'weep'
  | 'grief'
  | 'pull'
  | 'carry'
  | 'raise'
  | 'call'
  | 'offer'
  | 'reach';

/** A named position on a stage, with a default facing. */
export interface Mark {
  x: number;
  z: number;
  /** Height above the ground (for daises, roofs, the bottom of the well...). Default 0 = ground. */
  y?: number;
  /** Facing in radians: the figure looks along (sin(yaw), 0, cos(yaw)). */
  yaw: number;
  /** A throne, a couch or the well: whoever is here belongs into what stands here. */
  seat?: true;
}

/** One blocking keyframe for an actor. */
export interface ActorKey {
  /** Normalised shot time 0..1. */
  t: number;
  /** Mark name on the shot's stage. */
  at: string;
  pose?: PoseId;
  /** Turn to face this mark (instead of the mark's own yaw). */
  face?: string;
  /** 0..1 visibility (dithered fade). Default 1. */
  vis?: number;
  /** Body scale at this key (growth over the years). Default: the actor's scale. */
  scale?: number;
  /** The move that starts at this key is a time-lapse (linear, natural walking cadence). */
  timelapse?: boolean;
}

/** A figure (or a group of figures sharing one track) placed on a stage. */
export interface ActorDef {
  kind: FigureKind;
  /** Number of figures in the group (formation around the mark). Default 1. */
  count?: number;
  /** Formation spread in metres. Default 1.4. */
  spread?: number;
  /** 0..1 body scale relative to an adult (Joseph as a boy is smaller). Default 1. */
  scale?: number;
}

/** Per-frame state of one figure (computed by narrative/blocking.ts). */
export interface FigureState {
  kind: FigureKind;
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Pose blend: pose A → pose B by `blend`. */
  poseA: PoseId;
  poseB: PoseId;
  blend: number;
  /** Walking: phase in radians and amount 0..1. */
  walkPhase: number;
  walk: number;
  vis: number;
  scale: number;
  /** Per-figure variation seed. */
  seed: number;
}

// ---------------------------------------------------------------------------
// Quality
// ---------------------------------------------------------------------------

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityProfile {
  level: QualityLevel;
  minPixelRatio: number;
  maxPixelRatio: number;
  antialias: boolean;
  shadows: boolean;
  shadowMapSize: number;
  /** Terrain grid resolution (segments across). */
  terrainSegments: number;
  /** 0..1 multiplier for instanced vegetation, rocks and props. */
  density: number;
  /** Grid spacing (m) used to mesh animals. */
  creatureCell: number;
  /** Particles (mist, dust motes). */
  particles: number;
  drawDistance: number;
}

// ---------------------------------------------------------------------------
// Frame context
// ---------------------------------------------------------------------------

export interface FrameContext {
  /** Seconds since the previous frame, clamped to <= 0.1. */
  dt: number;
  /** Animation clock in seconds (stops while paused). */
  time: number;
  env: Readonly<EnvState>;
  /** Figures on the active stage this frame. */
  figures: readonly FigureState[];
  camera: PerspectiveCamera;
  quality: Readonly<QualityProfile>;
  reducedMotion: boolean;
  /** The current dream symbol highlighted in the dream explorer (or null). */
  highlight: DreamSymbolId | null;
}

export interface SceneModule {
  readonly object: Object3D;
  update(ctx: FrameContext): void;
  dispose(): void;
}

/** One environment of the story. */
export interface Stage extends SceneModule {
  readonly id: StageId;
  readonly walk: WalkWorld;
  readonly interactables: readonly Interactable[];
  /** Light preset for the atmosphere. */
  readonly lighting: StageLighting;
  /** Called when the stage becomes (in)visible. */
  setActive(active: boolean): void;
}

export interface StageLighting {
  /** Open sky visible (false for interiors: the sky dome is hidden). */
  sky: boolean;
  /** 0..1 how much daylight reaches the scene (interiors < 1). */
  daylight: number;
  /** Warm ambient for interiors lit by lamps. */
  interiorAmbient: number;
  /** Fog density multiplier. */
  fog: number;
  /** Shadow camera half-size and centre for this stage. */
  shadowRadius: number;
  shadowCenter: readonly [number, number, number];
}

// ---------------------------------------------------------------------------
// Walking
// ---------------------------------------------------------------------------

export type { Obstacle } from '../controls/solid/solids';

export interface SpawnPoint {
  x: number;
  z: number;
  /** Camera yaw (Euler 'YXZ'): 0 looks toward -Z, +PI/2 toward -X. */
  yaw: number;
  pitch?: number;
}

export interface WalkWorld {
  groundHeight(x: number, z: number): number;
  /** Whether something that stands here is in the way. */
  blocked(x: number, z: number, r: number): boolean;
  /** How deep one would reach into a person or an animal; 0 where one touches nobody. */
  crowd(x: number, z: number, r: number): number;
  readonly boundsRadius: number;
  /** Centre of the walkable disc (stage-local). */
  readonly boundsCenter: readonly [number, number];
}

// ---------------------------------------------------------------------------
// Interactions
// ---------------------------------------------------------------------------

export type ObjectId =
  | 'night-sky'
  | 'tent'
  | 'camp'
  | 'false-shirt'
  | 'glad-shirt'
  | 'the-well'
  | 'wilderness'
  | 'caravan'
  | 'coins'
  | 'nile'
  | 'house'
  | 'garden'
  | 'doors'
  | 'torn-shirt'
  | 'banquet'
  | 'prison'
  | 'companions-dreams'
  | 'window'
  | 'throne'
  | 'notables'
  | 'fat-cows'
  | 'lean-cows'
  | 'green-ears'
  | 'dry-ears'
  | 'fields'
  | 'granaries'
  | 'measure'
  | 'gates'
  | 'saddlebags'
  | 'cup'
  | 'dais'
  | 'reunion-sky'
  | 'joseph'
  | 'jacob';

/** The four symbols of the king's dream (12:43) — and only these. */
export type DreamSymbolId = 'fat-cows' | 'lean-cows' | 'green-ears' | 'dry-ears';

export interface Interactable {
  id: ObjectId;
  targets: Object3D[];
  maxDistance: number;
  isAvailable(env: Readonly<EnvState>): boolean;
  anchor?(out: Vector3, env: Readonly<EnvState>): boolean;
}

// ---------------------------------------------------------------------------
// Narrative
// ---------------------------------------------------------------------------

/** "surah:ayah", e.g. "12:4". */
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
 *   interpretation views of named commentators, translation notes
 *   reconstruction artistic choice made for this experience
 */
export type SourceKind = 'quran' | 'summary' | 'interpretation' | 'reconstruction';

export interface NarrationCue {
  /** Seconds from the start of the shot. */
  at: number;
  dur: number;
  kind: SourceKind;
  /** Key into the locale's cue strings for this chapter. */
  key: string;
  refs: VerseKey[];
}

export type V3 = readonly [number, number, number];

export interface CameraKey {
  /** Normalised shot time 0..1. */
  t: number;
  /** World position, or an offset from actor `rel` (member 0) when set. */
  pos: V3;
  rel?: string;
  /** A point, or the name of an actor to look at (its head). */
  look: V3 | string;
  fov?: number;
}

export interface ShotDef {
  stage: StageId;
  /** Seconds. */
  duration: number;
  env: EnvKeyframe[];
  actors: Record<string, ActorKey[]>;
  camera: CameraKey[];
  cues: NarrationCue[];
}

export type ChapterId =
  | 'dream'
  | 'well'
  | 'caravan'
  | 'household'
  | 'prison'
  | 'kings-dream'
  | 'release'
  | 'storehouses'
  | 'brothers'
  | 'reunion';

export interface ChapterDef {
  id: ChapterId;
  shots: ShotDef[];
  /** Primary references shown in the HUD. */
  refs: VerseKey[];
  /** Verse ranges offered in the "Read the verses" panel. */
  reading: VerseRange[];
  /** Free exploration: which shot's state (at normalised time u) and where to spawn. */
  explore: { shot: number; u: number; spawn: SpawnPoint };
  /** Objects worth highlighting in this chapter. */
  focus: ObjectId[];
}

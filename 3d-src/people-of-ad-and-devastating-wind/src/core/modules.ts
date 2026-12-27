/**
 * Public APIs of the input, interaction, narrative and UI modules.
 * (World-system interfaces live in ./types.ts.)
 */
import type * as THREE from 'three';
import type {
  CameraShot,
  ChapterDefinition,
  DirectorState,
  HotspotDefinition,
  HotspotId,
  PickResult,
  Settings,
  StormPeriod,
  StormPhase,
  SurfaceKind,
  VerseRef,
  ViewpointId,
  WorldControl,
  WorldState,
  WorldSystem,
} from './types';

// ---------------------------------------------------------------------------
// Input & player
// ---------------------------------------------------------------------------

export interface InputSnapshot {
  /** Strafe axis -1 (left) .. 1 (right). */
  moveX: number;
  /** Forward axis -1 (back) .. 1 (forward). */
  moveY: number;
  run: boolean;
  /** Accumulated yaw change (radians, positive = turn left) since the last consume(). */
  lookYaw: number;
  /** Accumulated pitch change (radians, positive = look up) since the last consume(). */
  lookPitch: number;
}

export type InputMode = 'free' | 'cinematic' | 'menu';

export type ShortcutAction =
  | 'pause' // P
  | 'help' // H or ?
  | 'mute' // M
  | 'chapters' // C
  | 'verses' // V
  | 'interact' // E or Enter: inspect what is under the crosshair
  | 'skip' // N (guided: next chapter)
  | 'prev' // B (guided: previous chapter)
  | 'replay' // R (guided: replay chapter)
  | 'togglePlay' // Space (guided: pause / resume narration)
  | 'escape'; // Escape when the pointer is NOT locked (close panel / open pause menu)

export interface IInputManager {
  readonly pointerLocked: boolean;
  /** The screen can be touched: joystick and touch layout. */
  readonly touchActive: boolean;
  /**
   * 'free': movement + look enabled.
   * 'cinematic': the story leads the camera; the view can be turned and zoomed.
   * 'menu': everything disabled, pointer lock released.
   */
  setMode(mode: InputMode): void;
  readonly mode: InputMode;
  /**
   * Returns movement axes and the look deltas accumulated since the last call
   * (then resets them).
   */
  consume(dt: number): InputSnapshot;
  exitPointerLock(): void;
  setLookSettings(sensitivity: number, reverseDrag: boolean): void;
  /** Click/tap selection. For a pointer-locked click the screen centre is reported. */
  onSelect(cb: (clientX: number, clientY: number) => void): () => void;
  /** Desktop hover position (null when not hovering or pointer-locked, where the centre is implied). */
  onHover(cb: (clientX: number | null, clientY: number | null) => void): () => void;
  onPointerLockChange(cb: (locked: boolean) => void): () => void;
  onShortcut(cb: (action: ShortcutAction) => void): () => void;
  dispose(): void;
}

export interface ICollision {
  groundHeight(x: number, z: number): number;
  /** True if a person may stand at (x, z) given the current state of the settlement. */
  isWalkable(x: number, z: number): boolean;
  /** Moves from (x, z) by (dx, dz), sliding along blocked areas. Writes and returns `out`. */
  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number };
  /** Nearest walkable point (searching outward). Writes and returns `out`. */
  nearestWalkable(x: number, z: number, out: { x: number; z: number }): { x: number; z: number };
  surfaceAt(x: number, z: number): SurfaceKind;
}

export interface IPlayerController {
  /** Eye position (world). */
  readonly position: THREE.Vector3;
  yaw: number;
  pitch: number;
  /** Current horizontal speed in m/s. */
  readonly speed: number;
  /** Normalised 0..1 walking intensity (for footsteps). */
  readonly walkIntensity: number;
  readonly surface: SurfaceKind;
  /** Moves the player and writes the camera transform. */
  update(dt: number, input: InputSnapshot): void;
  teleport(x: number, z: number, yawRad: number, pitchRad?: number): void;
  /** Adopts the camera's current pose, then snaps to the nearest walkable ground. */
  syncFromCamera(camera: THREE.PerspectiveCamera): void;
  /** If the current position is no longer walkable (e.g. the settlement changed), move to the nearest walkable point. Returns true if moved. */
  ensureValidPosition(): boolean;
}

// ---------------------------------------------------------------------------
// Interaction
// ---------------------------------------------------------------------------

export interface IPicker {
  /** Pick at normalised device coordinates (-1..1). */
  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null;
}

export interface IHotspotMarkers extends WorldSystem {
  setHighlighted(id: HotspotId | null): void;
  setVisible(visible: boolean): void;
  /** Marker meshes (userData.hotspot set) for picking. */
  readonly pickables: THREE.Object3D[];
}

// ---------------------------------------------------------------------------
// Narrative
// ---------------------------------------------------------------------------

export interface ICameraRig {
  readonly active: boolean;
  /** Plays shots back to back, blending from the camera's current pose over `blendIn` seconds. */
  play(shots: CameraShot[], opts?: { blendIn?: number; startTime?: number }): void;
  stop(): void;
  /** Advance by dt seconds and write the camera pose. Returns true while active. */
  update(dt: number, camera: THREE.PerspectiveCamera): boolean;
  /** With reduced motion, transitions become short fades/cuts and moves are slower and gentler. */
  reducedMotion: boolean;
}

export interface DirectorEvents {
  state: DirectorState;
  chapterStart: { index: number };
  chapterEnd: { index: number };
  narration: { chapterIndex: number; lineIndex: number };
  finished: Record<string, never>;
}

export interface IDirector {
  readonly state: Readonly<DirectorState>;
  readonly chapters: readonly ChapterDefinition[];
  /** Auto-advance to the next chapter a few seconds after a chapter ends. */
  autoAdvance: boolean;
  start(index?: number): void;
  pause(): void;
  resume(): void;
  togglePause(): void;
  next(): void;
  prev(): void;
  replay(): void;
  goTo(index: number): void;
  /** Leave guided mode; the camera stays where it is. */
  stop(): void;
  /** Real (unscaled) dt; the director advances its own timeline only when not paused. */
  update(dt: number, camera: THREE.PerspectiveCamera): void;
  on<K extends keyof DirectorEvents>(type: K, cb: (payload: DirectorEvents[K]) => void): () => void;
  /** Seconds left before auto-advancing (null if not counting down). */
  readonly autoAdvanceIn: number | null;
  dispose(): void;
}

export type { WorldControl };

// ---------------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------------

export interface UIActions {
  startGuided(): void;
  startFree(): void;
  /** Close the pause menu and continue. */
  resume(): void;
  openPause(): void;
  /** Restart the whole experience from the first chapter. */
  restart(): void;
  /** Leave guided mode and explore from the current camera position. */
  exitGuided(): void;
  /** Leave guided mode and explore from the chapter's suggested spot. */
  exploreHere(): void;
  /** Re-enter guided mode at the given chapter. */
  selectChapter(index: number): void;
  guidedTogglePause(): void;
  guidedNext(): void;
  guidedPrev(): void;
  guidedReplay(): void;
  returnToWebsite(): void;
  goToViewpoint(id: ViewpointId): void;
  /** Free mode: show the settlement before the storm, start the storm here, or show the aftermath. */
  freeWorld(state: WorldState): void;
  /** Free mode: pause or resume the storm clock. */
  stormTogglePause(): void;
  /** Watch the wind chapter (guided). */
  replayStorm(): void;
  openHotspot(id: HotspotId): void;
  settingsChanged(s: Settings): void;
  /** Called when any overlay opens/closes so the App can adjust input mode. */
  overlayChanged(blocking: boolean): void;
  /** User asked to (re)capture the mouse from a UI hint. */
}

export interface GuidedView {
  chapterIndex: number;
  chapterCount: number;
  paused: boolean;
  /** 0..1 progress through the current chapter. */
  progress: number;
  chapterEnded: boolean;
  /** Seconds until auto-advance, or null. */
  autoAdvanceIn: number | null;
  canPrev: boolean;
  canNext: boolean;
}

export type UIMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'error';

/** What the storm chip shows. */
export interface StormStatus {
  phase: StormPhase;
  period: StormPeriod | null;
  /** True when the storm clock is paused in free exploration. */
  paused: boolean;
  /** Free exploration (shows the pause button). */
  free: boolean;
}

export interface UIOptions {
  root: HTMLElement;
  actions: UIActions;
  settings: Settings;
  /** Coarse pointer / touch device at start-up (touch UI can also switch on later via setTouchActive). */
  isTouch: boolean;
  chapters: readonly ChapterDefinition[];
  viewpoints: readonly ViewpointId[];
  hotspots: readonly HotspotDefinition[];
  /** URL of the main website for "Return to website". */
  websiteUrl: string;
}

export interface IUI {
  setLoading(progress: number, label: string): void;
  hideLoading(): void;
  showIntro(): void;
  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void;
  setMode(mode: UIMode): void;
  readonly mode: UIMode;
  /** Guided mode: chapter index changed (updates title, refs, chapter list highlight). */
  setChapter(index: number): void;
  updateGuided(view: GuidedView): void;
  /** Narration line for the current chapter (null hides). */
  showNarration(lineIndex: number | null): void;
  /** Prominent card with one verse (Arabic + translation + reference), null hides. */
  showKeyVerse(ref: VerseRef | null): void;
  openInfo(id: HotspotId): void;
  closeInfo(): void;
  readonly infoOpen: boolean;
  openVerses(refs: VerseRef[], title?: string): void;
  openPassages(): void;
  openPause(): void;
  closePause(): void;
  openSettings(): void;
  openHelp(): void;
  openChapters(): void;
  showCompletion(): void;
  /** Small label near the crosshair / pointer naming what would be inspected (null hides). */
  setHoverLabel(text: string | null): void;
  setTouchActive(active: boolean): void;
  /** Free-mode world controls state. */
  setFreeWorldState(state: WorldState): void;
  /** Storm status chip (phase, day / night of the shortened account), null hides. */
  setStormStatus(status: StormStatus | null): void;
  setSettings(s: Settings): void;
  toast(message: string): void;
  /** True while a modal or panel that should suspend world input is open. */
  readonly blocking: boolean;
  /** Re-render all text (after a language change). */
  refreshText(): void;
  dispose(): void;
}

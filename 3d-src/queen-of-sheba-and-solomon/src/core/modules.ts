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
  LocationId,
  PassageId,
  PickResult,
  Settings,
  SurfaceKind,
  VerseRef,
  ViewpointId,
  WorldControl,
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
  setMode(mode: InputMode): void;
  readonly mode: InputMode;
  consume(dt: number): InputSnapshot;
  exitPointerLock(): void;
  setLookSettings(sensitivity: number, reverseDrag: boolean): void;
  onSelect(cb: (clientX: number, clientY: number) => void): () => void;
  onHover(cb: (clientX: number | null, clientY: number | null) => void): () => void;
  onPointerLockChange(cb: (locked: boolean) => void): () => void;
  onShortcut(cb: (action: ShortcutAction) => void): () => void;
  dispose(): void;
}

export interface ICollision {
  /** Height of the walkable surface (terrain, podiums, stairs, floors). */
  groundHeight(x: number, z: number): number;
  isWalkable(x: number, z: number): boolean;
  /** Whether there is room to stand for somebody of radius `r`, also from people. */
  isFree(x: number, z: number, r?: number): boolean;
  /** Moves from (x, z) by (dx, dz), sliding along blocked areas. Writes and returns `out`. */
  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number };
  /** Nearest walkable point (searching outward). Writes and returns `out`. */
  nearestWalkable(x: number, z: number, out: { x: number; z: number }): { x: number; z: number };
  surfaceAt(x: number, z: number): SurfaceKind;
}

export interface IPlayerController {
  readonly position: THREE.Vector3;
  yaw: number;
  pitch: number;
  readonly speed: number;
  readonly walkIntensity: number;
  readonly surface: SurfaceKind;
  update(dt: number, input: InputSnapshot): void;
  teleport(x: number, z: number, yawRad: number, pitchRad?: number): void;
  syncFromCamera(camera: THREE.PerspectiveCamera): void;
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
  readonly pickables: THREE.Object3D[];
}

// ---------------------------------------------------------------------------
// Narrative
// ---------------------------------------------------------------------------

export interface ICameraRig {
  readonly active: boolean;
  play(shots: CameraShot[], opts?: { blendIn?: number; startTime?: number }): void;
  stop(): void;
  update(dt: number, camera: THREE.PerspectiveCamera): boolean;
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
  autoAdvance: boolean;
  start(index?: number): void;
  pause(): void;
  resume(): void;
  togglePause(): void;
  next(): void;
  prev(): void;
  replay(): void;
  goTo(index: number): void;
  stop(): void;
  update(dt: number, camera: THREE.PerspectiveCamera): void;
  on<K extends keyof DirectorEvents>(type: K, cb: (payload: DirectorEvents[K]) => void): () => void;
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
  /** Free mode: set the world to the moment of a chapter and walk from its suggested spot. */
  exploreChapter(index: number): void;
  guidedTogglePause(): void;
  guidedNext(): void;
  guidedPrev(): void;
  guidedReplay(): void;
  returnToWebsite(): void;
  goToViewpoint(id: ViewpointId): void;
  /** Free mode: travel to the other place. */
  travel(location: LocationId): void;
  /** Free mode: watch the throne being brought, from wherever you stand. */
  watchTransfer(): void;
  /** Toggle the commentators' reading (water beneath the glass) on the glass floor. */
  setGlassReading(on: boolean): void;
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

export type UIMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'error' | 'text';

export interface UIOptions {
  root: HTMLElement;
  actions: UIActions;
  settings: Settings;
  isTouch: boolean;
  chapters: readonly ChapterDefinition[];
  viewpoints: readonly { id: ViewpointId; location: LocationId }[];
  hotspots: readonly HotspotDefinition[];
  websiteUrl: string;
}

export interface IUI {
  setLoading(progress: number, label: string): void;
  hideLoading(): void;
  showIntro(): void;
  showError(kind: 'context-lost' | 'generic', detail?: string): void;
  /** WebGL is unavailable: offer the account as text. */
  showTextFallback(reason: string): void;
  setMode(mode: UIMode): void;
  readonly mode: UIMode;
  setChapter(index: number): void;
  updateGuided(view: GuidedView): void;
  showNarration(lineIndex: number | null): void;
  showKeyVerse(ref: VerseRef | null, passage?: PassageId): void;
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
  openTimeline(): void;
  showCompletion(): void;
  setHoverLabel(text: string | null): void;
  setTouchActive(active: boolean): void;
  setFreeLocation(location: LocationId): void;
  setGlassReading(on: boolean): void;
  setSettings(s: Settings): void;
  toast(message: string): void;
  /** Brief fade from black (used when the camera cuts between the two places). */
  flashCut(): void;
  readonly blocking: boolean;
  refreshText(): void;
  dispose(): void;
}

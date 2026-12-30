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
  Speaker,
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
  | 'interact' // E or Enter
  | 'skip' // N
  | 'prev' // B
  | 'replay' // R
  | 'togglePlay' // Space
  | 'escape'; // Escape when the pointer is not locked

export interface IInputManager {
  readonly pointerLocked: boolean;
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
  groundHeight(x: number, z: number): number;
  isWalkable(x: number, z: number): boolean;
  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number };
  /** Whether one can walk away from there. */
  hasWayOut(x: number, z: number): boolean;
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
  ensureValidPosition(anew?: boolean): boolean;
}

// ---------------------------------------------------------------------------
// Interaction
// ---------------------------------------------------------------------------

export interface IPicker {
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
  resume(): void;
  openPause(): void;
  restart(): void;
  exitGuided(): void;
  exploreHere(): void;
  selectChapter(index: number): void;
  guidedTogglePause(): void;
  guidedNext(): void;
  guidedPrev(): void;
  guidedReplay(): void;
  returnToWebsite(): void;
  goToViewpoint(id: ViewpointId): void;
  /** Free mode: show the gardens at a given state (0 flourishing .. 1 ruined). */
  setGardenState(ruin: number, announce: boolean): void;
  replayDestruction(): void;
  openHotspot(id: HotspotId): void;
  settingsChanged(s: Settings): void;
  overlayChanged(blocking: boolean): void;
}

export interface GuidedView {
  chapterIndex: number;
  chapterCount: number;
  paused: boolean;
  progress: number;
  chapterEnded: boolean;
  autoAdvanceIn: number | null;
  canPrev: boolean;
  canNext: boolean;
}

export type UIMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'error';

export interface UIOptions {
  root: HTMLElement;
  actions: UIActions;
  settings: Settings;
  isTouch: boolean;
  chapters: readonly ChapterDefinition[];
  viewpoints: readonly ViewpointId[];
  hotspots: readonly HotspotDefinition[];
  websiteUrl: string;
}

export interface IUI {
  setLoading(progress: number, label: string): void;
  hideLoading(): void;
  showIntro(): void;
  showError(kind: 'webgl' | 'context-lost' | 'generic', detail?: string): void;
  setMode(mode: UIMode): void;
  readonly mode: UIMode;
  setChapter(index: number): void;
  updateGuided(view: GuidedView): void;
  showNarration(lineIndex: number | null): void;
  showKeyVerse(ref: VerseRef | null, speaker?: Speaker): void;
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
  setHoverLabel(text: string | null): void;
  setTouchActive(active: boolean): void;
  setGardenState(ruin: number): void;
  setSettings(s: Settings): void;
  toast(message: string): void;
  readonly blocking: boolean;
  refreshText(): void;
  dispose(): void;
}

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
  SurfaceKind,
  TimelineSpeed,
  VerseRef,
  ViewpointId,
  WorldControl,
} from './types';

// ---------------------------------------------------------------------------
// Input & player
// ---------------------------------------------------------------------------

export interface InputSnapshot {
  moveX: number;
  moveY: number;
  run: boolean;
  lookYaw: number;
  lookPitch: number;
}

export type InputMode = 'free' | 'cinematic' | 'menu';

export type ShortcutAction =
  | 'pause' // P
  | 'help' // H or ?
  | 'mute' // M
  | 'chapters' // C
  | 'verses' // V
  | 'timeline' // T (free: open / close the timeline)
  | 'compare' // X (compare inside and outside)
  | 'interact' // E or Enter
  | 'skip' // N
  | 'prev' // B
  | 'replay' // R
  | 'togglePlay' // Space
  | 'escape';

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
  /** Ground (or cave floor) under (x, z) for someone whose feet are near `feetY`. */
  groundHeight(x: number, z: number, feetY?: number): number;
  isWalkable(x: number, z: number, feetY?: number): boolean;
  move(x: number, z: number, dx: number, dz: number, feetY: number, out: { x: number; z: number }): { x: number; z: number };
  nearestWalkable(x: number, z: number, feetY: number | undefined, out: { x: number; z: number }): { x: number; z: number };
  surfaceAt(x: number, z: number, feetY?: number): SurfaceKind;
}

export interface IPlayerController {
  readonly position: THREE.Vector3;
  yaw: number;
  pitch: number;
  readonly speed: number;
  readonly walkIntensity: number;
  readonly surface: SurfaceKind;
  update(dt: number, input: InputSnapshot): void;
  teleport(x: number, z: number, yawRad: number, pitchRad?: number, inside?: boolean): void;
  syncFromCamera(camera: THREE.PerspectiveCamera): void;
  ensureValidPosition(): boolean;
}

// ---------------------------------------------------------------------------
// Interaction
// ---------------------------------------------------------------------------

export interface IPicker {
  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null;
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
  /** Read the account as text, without 3D (also the fallback when WebGL is unavailable). */
  startText(): void;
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
  openHotspot(id: HotspotId): void;
  /** Free mode: move the timeline to a year of the stay (0..309). */
  setYear(year: number): void;
  /** Free mode: play the timeline at a speed, or pause it (null). */
  playTimeline(speed: TimelineSpeed | null): void;
  setCompare(on: boolean): void;
  /** Open the timeline panel (switching to free exploration if needed). */
  openTimeline(): void;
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

export type UIMode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'error' | 'text';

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

export type { VerseRef };

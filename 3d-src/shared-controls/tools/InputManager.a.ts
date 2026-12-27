import { Disposer } from '../core/events';
import type { IInputManager, InputMode, InputSnapshot, ShortcutAction } from '../core/modules';
import { HaramControls, type HaramControlsOptions } from './haram';

export type InputManagerOptions = Omit<HaramControlsOptions, 'onTap' | 'onHover' | 'onPointerLockChange'>;

const SHORTCUTS: Record<string, ShortcutAction> = {
/*KEYS*/
};
/*SWIM*/
const RISE = ['Space', 'KeyQ', 'PageUp'];
const SINK = ['KeyZ', 'PageDown'];
/*END*/

function isFormField(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || t.isContentEditable;
}

/** Interactive elements that handle Enter/Space themselves. */
function isInteractive(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return isFormField(t) || t.tagName === 'BUTTON' || t.tagName === 'A' || t.getAttribute('role') === 'button' || (t.tabIndex >= 0 && t !== document.body);
}

/**
 * The controls shared by all simulations, which are those of the Masjid al-Haram explorer
 * (./haram), together with this page's own keyboard shortcuts.
 */
export class InputManager implements IInputManager {
  readonly controls: HaramControls;
  private readonly el: HTMLElement;
  private readonly d = new Disposer();
  private _mode: InputMode = 'menu';
  private readonly selectCbs = new Set<(x: number, y: number) => void>();
  private readonly hoverCbs = new Set<(x: number | null, y: number | null) => void>();
  private readonly lockCbs = new Set<(locked: boolean) => void>();
  private readonly shortcutCbs = new Set<(a: ShortcutAction) => void>();
/*SWIM*/
  private readonly held = new Set<string>();
/*END*/

  constructor(opts: InputManagerOptions) {
    this.el = opts.view;
    this.controls = new HaramControls({
      ...opts,
      onTap: (x, y) => {
        for (const cb of [...this.selectCbs]) cb(x, y);
      },
      onHover: (x, y) => {
        for (const cb of [...this.hoverCbs]) cb(x, y);
      },
      onPointerLockChange: (locked) => {
        for (const cb of [...this.lockCbs]) cb(locked);
      },
    });
    this.d.listen(window, 'keydown', this.onKeyDown as EventListener);
/*SWIM*/
    this.d.listen(window, 'keyup', ((e: KeyboardEvent) => {
      this.held.delete(e.code);
    }) as EventListener);
    this.d.listen(window, 'blur', () => this.held.clear());
/*END*/
  }

  get mode(): InputMode {
    return this._mode;
  }

  get pointerLocked(): boolean {
    return this.controls.pointerLocked;
  }

  get touchActive(): boolean {
    return this.controls.device.isTouch;
  }

  setMode(mode: InputMode): void {
    if (mode === this._mode) return;
    this._mode = mode;
    this.controls.setMode(mode === 'free' ? 'explore' : mode === 'cinematic' ? 'story' : 'off');
    // The buttons stay in their places while a menu is open over them.
    if (mode !== 'menu') this.controls.setButtonsVisible(mode === 'free');
    if (mode !== 'free') this.controls.setPickable(false);
/*SWIM*/
    this.held.clear();
/*END*/
  }

  setLookSettings(sensitivity: number, reverseDrag: boolean): void {
    this.controls.setSettings(sensitivity, reverseDrag);
  }

  consume(dt: number): InputSnapshot {
    const input = this.controls.consume(dt);
/*SWIM*/
    const down = (codes: string[]) => (codes.some((c) => this.held.has(c)) ? 1 : 0);
    const moveZ = Math.max(-1, Math.min(1, down(RISE) - down(SINK) + input.rise));
    return { moveX: input.x, moveY: input.y, moveZ, fast: input.fast, lookYaw: input.yaw, lookPitch: input.pitch };
/*END*/
/*NOTSWIM*/
    return { moveX: input.x, moveY: input.y, run: input.fast, lookYaw: input.yaw, lookPitch: input.pitch };
/*END*/
  }

  exitPointerLock(): void {
    this.controls.exitPointerLock();
  }

  onSelect(cb: (x: number, y: number) => void): () => void {
    this.selectCbs.add(cb);
    return () => this.selectCbs.delete(cb);
  }

  onHover(cb: (x: number | null, y: number | null) => void): () => void {
    this.hoverCbs.add(cb);
    return () => this.hoverCbs.delete(cb);
  }

  onPointerLockChange(cb: (locked: boolean) => void): () => void {
    this.lockCbs.add(cb);
    return () => this.lockCbs.delete(cb);
  }

  onShortcut(cb: (a: ShortcutAction) => void): () => void {
    this.shortcutCbs.add(cb);
    return () => this.shortcutCbs.delete(cb);
  }

  private emitShortcut(a: ShortcutAction): void {
    for (const cb of [...this.shortcutCbs]) cb(a);
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (isFormField(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    const { code } = e;
    const onWorld = !isInteractive(e.target) || (e.target instanceof Node && this.el.contains(e.target));
/*ARROWS*/
    if (this._mode === 'cinematic' && (code === 'ArrowLeft' || code === 'ArrowRight')) {
      e.preventDefault();
      this.emitShortcut(code === 'ArrowLeft' ? 'back' : 'forward');
      return;
    }
/*END*/
/*SWIM*/
    if (this._mode === 'free' && (RISE.includes(code) || SINK.includes(code)) && (code !== 'Space' || onWorld)) {
      if (code !== 'KeyQ' && code !== 'KeyZ') e.preventDefault();
      this.held.add(code);
      return;
    }
/*END*/
    if (e.repeat) return;
    if (SHORTCUTS[code]) this.emitShortcut(SHORTCUTS[code]);
    else if (code === 'Slash' && e.shiftKey) this.emitShortcut('help');
    else if (code === 'Enter' && onWorld) this.emitShortcut('interact');
    else if (code === 'Escape' && !this.pointerLocked) this.emitShortcut('escape');
    else if (code === 'Space' && onWorld) {
      e.preventDefault();
      this.emitShortcut('togglePlay');
    }
  };

  dispose(): void {
    this.d.dispose();
    this.controls.dispose();
    this.selectCbs.clear();
    this.hoverCbs.clear();
    this.lockCbs.clear();
    this.shortcutCbs.clear();
  }
}

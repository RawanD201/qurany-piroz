// The controls of the Haram explorer (haram-src/src/app/explorer.ts) for a simulation: keyboard,
// joystick, dragging, mouse look, pinch, wheel and the buttons on the screen, put together.
//
//   explore  the visitor walks: everything works, and the buttons are shown
//   story    the camera is led by the story: the visitor can turn their head and zoom
//   off      a menu or a panel is open
//
// These files are the same in every simulation; the master copy is in shared-controls/.

import './controls.css';
import type { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { ControlButtons, type ButtonOptions } from './buttons';
import { CAMERA, fieldOfView } from './config';
import { controlDevice, type ControlDevice } from './device';
import { VirtualJoystick } from './joystick';
import { KeyboardInput, isTextEntry } from './keyboard';
import { LookControls } from './look-controls';
import { PointPicker } from './point-picker';
import { STORY_REST } from './story-look';
import { controlTexts, type ControlTexts } from './texts';
import { WalkTo, type WalkToOptions } from './walk-to';
import type { MoveIntent } from './walker';

/** A click waits this long, in case it is the first of a double click (which walks instead of opening something). */
const CLICK_WAIT_MS = 280;

export type ControlMode = 'explore' | 'story' | 'off';

export interface HaramControlsOptions {
  /** The 3D view: receives dragging, tapping, the wheel and pinching. */
  view: HTMLElement;
  /** Holds the buttons on the screen: above the view, below menus and panels. */
  overlay: HTMLElement;
  camera: PerspectiveCamera;
  language: string;
  direction: 'ltr' | 'rtl';
  reducedMotion(): boolean;
  /** Shows a short notice. */
  notify(text: string): void;
  /** A tap or click at client coordinates; the centre of the view during mouse look. */
  onTap(clientX: number, clientY: number): void;
  /** Where the mouse is, or null when it is not over the view. */
  onHover?(clientX: number | null, clientY: number | null): void;
  onPointerLockChange?(locked: boolean): void;
  buttons?: ButtonOptions;
}

export interface ControlInput extends MoveIntent {
  /** Turn of the view since the last frame, radians. */
  yaw: number;
  pitch: number;
  /** Rising (1) or sinking (-1), with the buttons for it. */
  rise: number;
}

export class HaramControls {
  readonly device: ControlDevice = controlDevice();
  readonly texts: ControlTexts;
  readonly buttons: ControlButtons;
  private readonly look: LookControls;
  private readonly keyboard: KeyboardInput;
  private readonly joystick: VirtualJoystick | null;
  private readonly listeners = new AbortController();
  private _mode: ControlMode = 'off';
  private fastToggle = false;
  private rise = 0;
  private zoomTarget = 1;
  private walkTo: WalkTo | null = null;
  private goingTo: { picker: PointPicker; when?(): boolean; go(point: Vector3): boolean } | null = null;
  /** The story stands still: the view stays where the visitor turned and zoomed it. */
  storyPaused = false;
  private clickTimer = 0;
  /** Seconds until a story's own framing comes back. */
  private storyRest = 0;

  constructor(private readonly options: HaramControlsOptions) {
    const { view, camera } = options;
    this.texts = controlTexts(options.language);
    this.buttons = new ControlButtons(
      options.overlay,
      this.device,
      this.texts,
      {
        onMouseLook: () => {
          if (this.look.isPointerLocked) this.look.exitPointerLock();
          else
            void this.look.requestPointerLock().then((ok) => {
              if (!ok) options.notify(this.texts.mouseLookFailed);
            });
        },
        onFastToggle: (active) => {
          this.fastToggle = active;
        },
        onZoom: (factor) => this.zoomBy(factor),
        onRise: (direction) => {
          this.rise = direction;
        },
      },
      options.direction,
      options.buttons
    );
    this.buttons.setVisible(false);

    const onMoved = () => this.buttons.dismissHint();
    this.keyboard = new KeyboardInput((event) => this._mode !== 'explore' || isTextEntry(event.target), onMoved);
    this.keyboard.attach();
    this.joystick = this.device.isTouch ? new VirtualJoystick(this.buttons.bottomLeft, onMoved) : null;
    this.joystick?.attach();

    view.classList.add('hc-view');
    this.look = new LookControls(view, {
      onTap: (x, y, byMouse) => {
        window.clearTimeout(this.clickTimer);
        const tap = () => {
          if (this._mode !== 'off') options.onTap(x, y);
        };
        if (byMouse && this._mode === 'explore') this.clickTimer = window.setTimeout(tap, CLICK_WAIT_MS);
        else tap();
      },
      onDoubleClick: (x, y) => {
        window.clearTimeout(this.clickTimer);
        if (this._mode !== 'explore') return;
        if (this.goTo(x, y)) this.buttons.dismissHint();
        else options.onTap(x, y);
      },
      onHover: (x, y) => options.onHover?.(x, y),
      onPointerLockChange: (locked) => {
        this.buttons.setPointerLocked(locked);
        if (locked) options.notify(this.texts.mouseLookHint);
        options.onPointerLockChange?.(locked);
      },
      onActivity: () => {
        this.storyRest = STORY_REST;
        if (this._mode === 'explore') onMoved();
      },
      onZoom: (factor) => this.zoomBy(factor),
    });
    this.look.attach();

    const { signal } = this.listeners;
    document.addEventListener('pointerlockerror', () => options.notify(this.texts.mouseLookFailed), { signal });
    window.addEventListener(
      'keydown',
      (event) => {
        // + / − zoom (without Ctrl/⌘, which stay the browser's own page zoom).
        if (this._mode === 'off' || event.ctrlKey || event.metaKey || event.altKey || isTextEntry(event.target)) return;
        if (event.key === '+' || event.key === '=') this.zoomBy(CAMERA.zoomStep);
        else if (event.key === '-' || event.key === '_') this.zoomBy(1 / CAMERA.zoomStep);
        else return;
        event.preventDefault();
      },
      { signal }
    );
    camera.zoom = 1;
  }

  /** Double-clicking the ground walks there. */
  enableWalking(options: Omit<WalkToOptions, 'camera' | 'view' | 'overlay' | 'reducedMotion' | 'onNoWay'>): void {
    this.walkTo?.dispose();
    const { camera, view, overlay, reducedMotion, notify } = this.options;
    this.walkTo = new WalkTo({ ...options, camera, view, overlay, reducedMotion, onNoWay: () => notify(this.texts.cantWalk) });
  }

  /**
   * Where one does not walk (swimming, flying, circling around something), double-clicking goes to the point
   * one sees. `when`: only then, where one can also walk.
   */
  enableGoingTo(options: { renderer: WebGLRenderer; scene: Scene; when?(): boolean; go(point: Vector3): boolean }): void {
    this.goingTo?.picker.dispose();
    this.goingTo = { picker: new PointPicker(options.renderer, options.scene, this.options.camera), when: options.when, go: options.go };
  }

  private goTo(clientX: number, clientY: number): boolean {
    if (this.walkTo && !this.goingTo?.when?.()) return this.walkTo.go(clientX, clientY);
    const point = this.goingTo?.picker.pick(clientX, clientY, this.options.view);
    return point ? (this.goingTo?.go(point) ?? false) : false;
  }

  get mode(): ControlMode {
    return this._mode;
  }

  get pointerLocked(): boolean {
    return this.look.isPointerLocked;
  }

  setMode(mode: ControlMode): void {
    if (mode === this._mode) return;
    const before = this._mode;
    this._mode = mode;
    this.options.view.classList.toggle('is-looking', mode !== 'off');
    if (mode !== 'explore') {
      this.keyboard.reset();
      this.joystick?.release();
      this.rise = 0;
      this.look.exitPointerLock();
    }
    // A story frames its own pictures.
    if (mode === 'story' && before === 'explore') this.zoomTarget = 1;
    this.look.consume();
  }

  /** The buttons stay while a panel is open over the view, and go when one leaves exploring. */
  setButtonsVisible(visible: boolean): void {
    this.buttons.setVisible(visible);
    if (!visible) this.joystick?.release();
  }

  setSettings(sensitivity: number, reverseDrag: boolean): void {
    this.look.sensitivity = sensitivity;
    this.look.reverse = reverseDrag;
  }

  /** Movement and turning since the last frame; also eases the zoom. Call once a frame. */
  consume(dt: number): ControlInput {
    const turned = this.look.consume();
    this.walkTo?.update();
    if (this._mode === 'off') return { x: 0, y: 0, fast: false, yaw: 0, pitch: 0, rise: 0 };
    this.updateZoom(dt);
    const { zoom } = this.options.camera;
    const input: ControlInput = { x: 0, y: 0, fast: false, yaw: turned.yaw / zoom, pitch: turned.pitch / zoom, rise: 0 };
    if (this._mode === 'explore') {
      const keys = this.keyboard.intent();
      input.x = Math.max(-1, Math.min(1, keys.x + (this.joystick?.x ?? 0)));
      input.y = Math.max(-1, Math.min(1, keys.y + (this.joystick?.y ?? 0)));
      input.fast = keys.fast || this.fastToggle;
      input.rise = this.rise;
    }
    return input;
  }

  /** The field of view for exploring, which depends on the shape of the screen. */
  get fieldOfView(): number {
    return fieldOfView(this.options.camera.aspect);
  }

  /** Multiplies the zoom by a factor; 0 goes back to the normal view. */
  zoomBy(factor: number): void {
    if (this._mode === 'off') return;
    this.zoomTarget = factor === 0 ? 1 : Math.min(CAMERA.maxZoom, Math.max(1, this.zoomTarget * factor));
    this.storyRest = STORY_REST;
    if (this.zoomTarget > 1 && this._mode === 'explore') this.buttons.dismissHint();
  }

  /** At once back to the normal view (when the camera is used for something else). */
  resetZoom(): void {
    const { camera } = this.options;
    this.zoomTarget = 1;
    if (camera.zoom === 1) return;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    this.buttons.setZoom(1);
  }

  private updateZoom(dt: number): void {
    const { camera, reducedMotion } = this.options;
    if (this._mode === 'story' && this.zoomTarget > 1 && !this.storyPaused) {
      this.storyRest -= dt;
      if (this.storyRest < 0) this.zoomTarget = 1;
    }
    const current = camera.zoom;
    if (Math.abs(current - this.zoomTarget) < 0.001) return;
    const rate = this._mode === 'story' && this.zoomTarget === 1 ? 2.2 : 14;
    camera.zoom = reducedMotion() || Math.abs(current - this.zoomTarget) < 0.005 ? this.zoomTarget : current + (this.zoomTarget - current) * (1 - Math.exp(-rate * dt));
    camera.updateProjectionMatrix();
    this.buttons.setZoom(camera.zoom);
  }

  exitPointerLock(): void {
    this.look.exitPointerLock();
  }

  /** Shows a pointing hand over something that can be clicked. */
  setPickable(pickable: boolean): void {
    this.options.view.classList.toggle('is-pickable', pickable);
  }

  dispose(): void {
    window.clearTimeout(this.clickTimer);
    this.listeners.abort();
    this.walkTo?.dispose();
    this.goingTo?.picker.dispose();
    this.look.detach();
    this.keyboard.detach();
    this.joystick?.detach();
    this.buttons.remove();
  }
}

/** What the help says about the controls, in the visitor's language. */
export function controlHelp(language: string, walking = true): { desktop: string[]; touch: string[] } {
  const t = controlTexts(language);
  return {
    desktop: [t.desktopMove, t.desktopLook, ...(walking ? [t.desktopWalk] : []), t.desktopZoom],
    touch: [t.touchMove, t.touchLook, t.touchZoom],
  };
}

/**
 * First-person exploration on foot, with the controls of the Haram explorer (./haram).
 *
 * Walking on the ground, steps and the floors of carved dwellings
 * (WalkWorld.groundHeight); collisions slide along rock, walls and obstacles
 * (WalkWorld.blocked) and stop at figures and animals; slopes steeper than ~45°
 * and the edge of the area stop the walker.
 */
import { Euler, Vector3, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import type { FrameContext, SpawnPoint, ViewerState, WalkWorld } from '../core/types';
import type { Settings } from '../core/settings';
import { damp } from '../core/math';
import { HaramControls, StoryLook, Walker, clampPitch, wrapAngle, type ControlMode } from './haram';

export interface PlayerControllerOptions {
  camera: PerspectiveCamera;
  /** The WebGL canvas (pointer lock target, look/tap gestures). */
  canvas: HTMLCanvasElement;
  /** Holds the buttons and the joystick; above the canvas, below the HUD. */
  touchRoot: HTMLElement;
  renderer: WebGLRenderer;
  scene: Scene;
  walk: WalkWorld;
  /** How deep a body of radius `r` there would reach into a figure or an animal; 0 where it touches none. */
  crowd?: (x: number, z: number, r: number) => number;
  getSettings: () => Readonly<Settings>;
  language: string;
  direction: 'ltr' | 'rtl';
  reducedMotion: () => boolean;
  /** Shows a short notice. */
  notify: (text: string) => void;
}

export type BlockReason = 'edge';

const EYE = 1.7;
const RADIUS = 0.35;
/** Room kept beside obstacles when a way is looked for. */
const CLEARANCE = 0.12;
const STEP_UP = 0.6;
const MAX_SUBSTEP = 0.2;

export class PlayerController {
  readonly controls: HaramControls;
  readonly viewer: ViewerState = { indoors: false };
  /** Eye position in world space, valid after update(). */
  readonly eye = new Vector3();
  /** Where the mouse points (normalised device coordinates), or null when it is not over the view. */
  pointer: { x: number; y: number } | null = null;

  onTap: ((ndcX: number, ndcY: number) => void) | null = null;
  onInspect: (() => void) | null = null;
  onBlocked: ((reason: BlockReason) => void) | null = null;

  private readonly camera: PerspectiveCamera;
  private readonly canvas: HTMLCanvasElement;
  private readonly walk: WalkWorld;
  private readonly crowd: (x: number, z: number, r: number) => number;
  private readonly getSettings: () => Readonly<Settings>;
  private readonly walker = new Walker();
  private readonly head: StoryLook;
  private readonly listeners = new AbortController();

  private x = 0;
  private z = 0;
  private feet = 0;
  private feetSmooth = 0;
  private yaw = 0;
  private pitch = 0;
  private blockedTimer = 0;
  private readonly out = { x: 0, z: 0 };
  private led = false;
  /** Seconds until it is seen again whether one can still get away from here. */
  private lookout = 0;
  private readonly euler = new Euler(0, 0, 0, 'YXZ');

  constructor(opts: PlayerControllerOptions) {
    this.camera = opts.camera;
    this.canvas = opts.canvas;
    this.walk = opts.walk;
    this.crowd = opts.crowd ?? (() => 0);
    this.getSettings = opts.getSettings;
    this.head = new StoryLook(opts.camera);
    this.controls = new HaramControls({
      view: opts.canvas,
      overlay: opts.touchRoot,
      camera: opts.camera,
      language: opts.language,
      direction: opts.direction,
      reducedMotion: opts.reducedMotion,
      notify: opts.notify,
      onTap: (x, y) => {
        const p = this.toNdc(x, y);
        this.onTap?.(p.x, p.y);
      },
      onHover: (x, y) => {
        this.pointer = x === null || y === null ? null : this.toNdc(x, y);
      },
    });
    this.controls.enableWalking({
      renderer: opts.renderer,
      scene: opts.scene,
      walker: this.walker,
      ground: {
        groundHeight: (x, z) => this.walk.groundHeight(x, z),
        isFree: (x, z) => this.inBounds(x, z) && !this.walk.blocked(x, z, RADIUS + CLEARANCE),
      },
      position: () => ({ x: this.x, z: this.z }),
      place: ({ x, z }) => this.stand(x, z),
    });
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || this.controls.mode !== 'explore') return;
        if (e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) return;
        this.onInspect?.();
      },
      { signal: this.listeners.signal },
    );
  }

  private toNdc(clientX: number, clientY: number): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, y: -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1) };
  }

  /** 'explore': on foot. 'story': the story leads the camera, the head can be turned. 'off': a panel is open. */
  setMode(mode: ControlMode, buttons: boolean): void {
    this.controls.setMode(mode);
    this.controls.setButtonsVisible(buttons);
    if (mode !== 'explore') this.controls.setPickable(false);
  }

  // ---------------------------------------------------------------------------
  // Placement
  // ---------------------------------------------------------------------------

  /** Teleport to a spawn point (searching outward if something stands there). */
  spawn(sp: SpawnPoint): void {
    let { x, z } = sp;
    if (!this.isOpen(x, z)) {
      search: for (let r = 1; r <= 30; r += 1) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const px = x + Math.cos(ang) * r;
          const pz = z + Math.sin(ang) * r;
          if (this.isOpen(px, pz)) {
            x = px;
            z = pz;
            break search;
          }
        }
      }
    }
    this.yaw = wrapAngle(sp.yaw);
    this.pitch = clampPitch(sp.pitch ?? 0);
    this.stand(x, z);
  }

  /** Place the player at a camera position/heading (leaving guided mode). Returns false if not walkable. */
  placeAt(eye: Vector3, yaw: number, pitch: number): boolean {
    const g = this.walk.groundHeight(eye.x, eye.z);
    if (!this.inBounds(eye.x, eye.z) || Math.abs(eye.y - EYE - g) > 5 || !this.isOpen(eye.x, eye.z)) return false;
    this.yaw = wrapAngle(yaw);
    this.pitch = clampPitch(pitch);
    this.stand(eye.x, eye.z);
    return true;
  }

  private stand(x: number, z: number): void {
    this.x = x;
    this.z = z;
    this.feet = this.feetSmooth = this.walk.groundHeight(x, z);
    this.led = false;
    this.walker.stop();
    this.head.release();
    this.applyCamera(0);
  }

  private inBounds(x: number, z: number): boolean {
    return Math.hypot(x, z) < this.walk.boundsRadius;
  }

  /** Whether nothing stands here. */
  private isOpen(x: number, z: number): boolean {
    return !this.walk.blocked(x, z, RADIUS) && this.crowd(x, z, RADIUS) === 0;
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  /** While the story leads the camera (moved by `lead`), the visitor can turn their head and zoom. */
  followStory(dt: number, paused: boolean, lead: () => void): void {
    const st = this.getSettings();
    this.controls.setSettings(st.lookSensitivity, st.reverseDrag);
    const turned = this.controls.consume(dt);
    this.head.look(turned.yaw, turned.pitch);
    this.head.before();
    lead();
    this.head.after(paused ? 0 : dt);
    this.controls.storyPaused = paused;
  }

  update(ctx: FrameContext): void {
    const { dt } = ctx;
    const { walker } = this;
    const st = this.getSettings();
    this.controls.setSettings(st.lookSensitivity, st.reverseDrag);
    walker.speedMultiplier = st.walkSpeed;
    const input = this.controls.consume(dt);
    if (input.yaw !== 0 || input.pitch !== 0) {
      this.yaw = wrapAngle(this.yaw + input.yaw);
      this.pitch = clampPitch(this.pitch + input.pitch);
      walker.looked();
    }
    const { x, z } = this;
    this.yaw = walker.steer(dt, input, x, z, this.yaw);
    const mx = walker.vx * dt;
    const mz = walker.vz * dt;
    const steps = Math.ceil(Math.hypot(mx, mz) / MAX_SUBSTEP);
    for (let i = 0; i < steps; i++) this.move(mx / steps, mz / steps);
    this.makeWay(dt);
    walker.settle(dt, this.x - x, this.z - z);
    this.feet = this.walk.groundHeight(this.x, this.z);

    this.blockedTimer = Math.max(0, this.blockedTimer - dt);
    this.viewer.indoors = this.walk.indoors(this.x, this.z);
    this.applyCamera(dt);
  }

  /**
   * Where rubble comes to lie, or the she-camel appears, on the very spot, one is led out of it;
   * so is whoever stands where it has shut them in.
   */
  private makeWay(dt: number): void {
    const { out, walk } = this;
    this.lookout -= dt;
    if (!this.led) {
      const caught = walk.blocked(this.x, this.z, RADIUS) || this.crowd(this.x, this.z, RADIUS) >= 0.12;
      if (!caught && this.lookout > 0) return;
      this.lookout = 0.5;
      if (!caught && walk.wayOut(this.x, this.z, RADIUS)) return;
      out.x = this.x;
      out.z = this.z;
      this.led = walk.free(out, RADIUS + 0.02, (x, z) => this.crowd(x, z, RADIUS) === 0 && walk.wayOut(x, z, RADIUS));
      if (!this.led) return;
    }
    const far = Math.hypot(out.x - this.x, out.z - this.z);
    const k = Math.min(1, (6 * dt) / Math.max(1e-6, far));
    this.x += (out.x - this.x) * k;
    this.z += (out.z - this.z) * k;
    this.led = k < 1;
  }

  /** One substep: try the full move, then slide along each axis. */
  private move(dx: number, dz: number): void {
    if (this.tryMove(this.x + dx, this.z + dz)) return;
    if (Math.abs(dx) > 1e-6 && this.tryMove(this.x + dx, this.z)) return;
    if (Math.abs(dz) > 1e-6) this.tryMove(this.x, this.z + dz);
  }

  private tryMove(nx: number, nz: number): boolean {
    const w = this.walk;
    if (!this.inBounds(nx, nz)) {
      this.blocked('edge');
      return false;
    }
    if (w.blocked(nx, nz, RADIUS)) return false;
    // Not into anybody; but out of the way of somebody who has come close, always.
    const deep = this.crowd(nx, nz, RADIUS);
    if (deep > 0 && deep >= this.crowd(this.x, this.z, RADIUS)) return false;
    const ground = w.groundHeight(nx, nz);
    // Too steep to climb (steps up to STEP_UP are fine).
    if (ground - this.feet > Math.max(STEP_UP, Math.hypot(nx - this.x, nz - this.z) * 1.05)) return false;
    this.x = nx;
    this.z = nz;
    this.feet = ground;
    return true;
  }

  private blocked(reason: BlockReason): void {
    if (this.blockedTimer > 0) return;
    this.blockedTimer = 0.5;
    this.onBlocked?.(reason);
  }

  private applyCamera(dt: number): void {
    this.feetSmooth = dt > 0 ? damp(this.feetSmooth, this.feet, 14, dt) : this.feet;
    if (Math.abs(this.feetSmooth - this.feet) > 2) this.feetSmooth = this.feet;
    this.eye.set(this.x, this.feetSmooth + EYE, this.z);
    this.camera.position.copy(this.eye);
    this.euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this.euler);
    const { fieldOfView } = this.controls;
    if (Math.abs(this.camera.fov - fieldOfView) > 0.01) {
      this.camera.fov = fieldOfView;
      this.camera.updateProjectionMatrix();
    }
  }

  dispose(): void {
    this.listeners.abort();
    this.controls.dispose();
  }
}

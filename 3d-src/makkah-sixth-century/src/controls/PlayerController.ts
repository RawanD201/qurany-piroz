/**
 * Moving through the town, on foot or in the air, with the controls of the Haram explorer (./haram).
 *
 * On foot, collisions slide along walls, houses and other obstacles (WalkWorld.blocked);
 * slopes steeper than ~45° and the edge of the map (WalkWorld.inBounds) stop the walker.
 * In the air W follows the look, faster the higher one is; Space rises and C sinks, and
 * double-clicking glides to what one sees.
 */
import { Euler, Vector3, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import type { FrameContext, SpawnPoint, WalkWorld } from '../core/types';
import type { Settings } from '../core/settings';
import { clamp, clamp01, damp, dampAngle } from '../core/math';
import { HaramControls, Walker, clampPitch, wrapAngle, type ControlInput, type ControlMode } from './haram';

export interface PlayerControllerOptions {
  camera: PerspectiveCamera;
  /** The WebGL canvas (pointer lock target, look/tap gestures). */
  canvas: HTMLCanvasElement;
  /** Holds the buttons and the joystick; above the canvas, below the HUD. */
  touchRoot: HTMLElement;
  renderer: WebGLRenderer;
  scene: Scene;
  walk: WalkWorld;
  getSettings: () => Readonly<Settings>;
  language: string;
  direction: 'ltr' | 'rtl';
  reducedMotion: () => boolean;
  /** Shows a short notice. */
  notify: (text: string) => void;
  texts: { up: string; down: string; flyHint: string };
}

export type BlockReason = 'edge';
export type Travel = 'walk' | 'fly';

/** Where a flight ends and how one looks from there. */
export interface AirView {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

const EYE = 1.7;
const RADIUS = 0.35;
/** Room kept beside obstacles when a way is looked for. */
const CLEARANCE = 0.12;
const STEP_UP = 0.6;
const MAX_SUBSTEP = 0.2;
/** Lowest flight above the ground, and the clearance needed over a house. */
const LOW = 1.8;
const ROOF = 9.5;
const CEILING = 950;

const RISE_KEYS: Record<string, number> = { Space: 1, PageUp: 1, KeyC: -1, PageDown: -1 };

function isTypingTarget(t: EventTarget | null): boolean {
  return t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName));
}

export class PlayerController {
  readonly controls: HaramControls;
  /** Eye position in world space, valid after update(). */
  readonly eye = new Vector3();
  /** Where the mouse points (normalised device coordinates), or null when it is not over the view. */
  pointer: { x: number; y: number } | null = null;

  onTap: ((ndcX: number, ndcY: number) => void) | null = null;
  onInspect: (() => void) | null = null;
  onBlocked: ((reason: BlockReason) => void) | null = null;
  /** Double-clicked in the air: glides to where one sees that point well. */
  onGoTo: ((to: AirView) => void) | null = null;

  private readonly camera: PerspectiveCamera;
  private readonly canvas: HTMLCanvasElement;
  private readonly walk: WalkWorld;
  private readonly getSettings: () => Readonly<Settings>;
  private readonly flyHint: string;
  private readonly walker = new Walker();
  private readonly listeners = new AbortController();

  private way: Travel = 'walk';
  private toldOfFlight = false;
  private x = 0;
  private z = 0;
  private feet = 0;
  private feetSmooth = 0;
  private yaw = 0;
  private pitch = 0;
  private blockedTimer = 0;
  /** In the air: the height of the eye, and the speed. */
  private y = 0;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private readonly rising = new Set<string>();
  private flight: { from: AirView; to: AirView; t: number; seconds: number; arc: number; land: boolean } | null = null;
  private turn: { yaw: number; pitch: number; left: number } | null = null;
  private readonly euler = new Euler(0, 0, 0, 'YXZ');

  constructor(opts: PlayerControllerOptions) {
    this.camera = opts.camera;
    this.canvas = opts.canvas;
    this.walk = opts.walk;
    this.getSettings = opts.getSettings;
    this.flyHint = opts.texts.flyHint;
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
      buttons: { rise: opts.texts },
    });
    this.controls.buttons.setRiseVisible(false);
    this.controls.enableWalking({
      renderer: opts.renderer,
      scene: opts.scene,
      walker: this.walker,
      ground: {
        groundHeight: (x, z) => this.walk.groundHeight(x, z),
        isFree: (x, z) => this.walk.inBounds(x, z) && !this.walk.blocked(x, z, RADIUS + CLEARANCE),
      },
      position: () => ({ x: this.x, z: this.z }),
      place: ({ x, z }) => this.stand(x, z),
    });
    this.controls.enableGoingTo({ renderer: opts.renderer, scene: opts.scene, when: () => this.way === 'fly', go: (point) => this.goSee(point) });

    const { signal } = this.listeners;
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || this.controls.mode !== 'explore' || isTypingTarget(e.target)) return;
        if (e.code === 'KeyE' && !e.repeat) this.onInspect?.();
        // Space on a button presses the button.
        if (this.way !== 'fly' || !RISE_KEYS[e.code] || (e.code === 'Space' && e.target instanceof HTMLButtonElement)) return;
        this.rising.add(e.code);
        this.controls.buttons.dismissHint();
        e.preventDefault();
      },
      { signal },
    );
    window.addEventListener('keyup', (e) => this.rising.delete(e.code), { signal });
    window.addEventListener('blur', () => this.rising.clear(), { signal });
  }

  private toNdc(clientX: number, clientY: number): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, y: -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1) };
  }

  /** 'explore': on foot or in the air. 'off': a menu or a panel is open. */
  setMode(mode: ControlMode, buttons: boolean): void {
    this.controls.setMode(mode);
    this.controls.setButtonsVisible(buttons);
    if (mode === 'explore') return;
    this.controls.setPickable(false);
    this.rising.clear();
  }

  get travel(): Travel {
    return this.way;
  }

  private goBy(way: Travel): void {
    this.way = way;
    this.vx = this.vy = this.vz = 0;
    this.walker.stop();
    if (way === 'walk') this.rising.clear();
    const { buttons } = this.controls;
    buttons.setRiseVisible(way === 'fly');
    if (way === 'fly' && !this.toldOfFlight) {
      this.toldOfFlight = true;
      buttons.setHint(this.flyHint);
    }
  }

  // ---------------------------------------------------------------------------
  // Placement
  // ---------------------------------------------------------------------------

  /** Teleport to a spawn point (searching outward if something stands there). */
  spawn(sp: SpawnPoint): void {
    let { x, z } = sp;
    if (this.walk.blocked(x, z, RADIUS)) {
      search: for (let r = 1; r <= 30; r += 1) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const px = x + Math.cos(ang) * r;
          const pz = z + Math.sin(ang) * r;
          if (!this.walk.blocked(px, pz, RADIUS)) {
            x = px;
            z = pz;
            break search;
          }
        }
      }
    }
    this.flight = this.turn = null;
    this.yaw = wrapAngle(sp.yaw);
    this.pitch = clampPitch(sp.pitch ?? 0);
    this.goBy('walk');
    this.stand(x, z);
  }

  private stand(x: number, z: number): void {
    this.x = x;
    this.z = z;
    this.feet = this.feetSmooth = this.walk.groundHeight(x, z);
    this.walker.stop();
    this.applyCamera(0);
  }

  get view(): AirView {
    return { x: this.eye.x, y: this.eye.y, z: this.eye.z, yaw: this.yaw, pitch: this.pitch };
  }

  get flying(): boolean {
    return !!this.flight;
  }

  /** At once in the air, looking as told. */
  hover(v: AirView): void {
    this.goBy('fly');
    this.flight = this.turn = null;
    Object.assign(this, { x: v.x, y: v.y, z: v.z, yaw: wrapAngle(v.yaw), pitch: clampPitch(v.pitch) });
    this.applyCamera(0);
  }

  /** Glides there, high enough over what lies between; `land`: goes on on foot. */
  flyTo(to: AirView, land = false): void {
    const from = this.view;
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    // How far the mountains between rise above the straight way.
    let arc = land ? 0 : Math.min(60, far * 0.06);
    for (let i = 1; i < 24; i++) {
      const t = i / 24;
      const line = from.y + (to.y - from.y) * t;
      const need = this.walk.groundHeight(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t) + 14 - line;
      if (need > 0) arc = Math.max(arc, need / Math.max(0.25, 4 * t * (1 - t)));
    }
    this.goBy('fly');
    this.y = from.y;
    this.turn = null;
    this.flight = { from, to, t: 0, seconds: clamp(1.6 + (far + Math.abs(to.y - from.y)) / 170, 1.8, 7), arc: far < 30 ? 0 : arc, land };
  }

  /** Rises from where one stands. */
  takeOff(): void {
    const v = this.view;
    const back = 34;
    const [x, z] = [v.x + Math.sin(v.yaw) * back, v.z + Math.cos(v.yaw) * back];
    const at = this.walk.inAir(x, z) ? [x, z] : [v.x, v.z];
    this.flyTo({ x: at[0], z: at[1], y: Math.max(v.y + 34, this.walk.groundHeight(at[0], at[1]) + 26), yaw: v.yaw, pitch: Math.min(v.pitch, -0.32) });
  }

  /** Comes down on the nearest open ground beneath. */
  land(): void {
    const s = this.nearestOpen(this.eye.x, this.eye.z);
    this.flyTo({ x: s[0], z: s[1], y: this.walk.groundHeight(s[0], s[1]) + EYE, yaw: this.yaw, pitch: 0 }, true);
  }

  /** Turns the head toward a direction. */
  face(yaw: number, pitch: number): void {
    this.turn = { yaw: wrapAngle(yaw), pitch: clampPitch(pitch), left: 2.6 };
  }

  /** From the air: a place before the point, from which one sees it well. */
  private goSee(point: Vector3): boolean {
    const { eye, walk } = this;
    if (this.flight) return false;
    const [dx, dz] = [point.x - eye.x, point.z - eye.z];
    const far = Math.hypot(dx, dz);
    const near = Math.min(far, clamp(eye.distanceTo(point) * 0.25, 14, 110));
    const [ux, uz] = far > 1e-3 ? [dx / far, dz / far] : [-Math.sin(this.yaw), -Math.cos(this.yaw)];
    const [x, z] = [point.x - ux * near, point.z - uz * near];
    if (!walk.inAir(x, z)) return false;
    const y = Math.min(CEILING, Math.max(point.y + near * 0.62, walk.groundHeight(x, z) + ROOF));
    this.onGoTo?.({ x, y, z, yaw: Math.atan2(-ux, -uz), pitch: clampPitch(Math.atan2(point.y - y, Math.max(near, 1))) });
    return true;
  }

  private nearestOpen(x: number, z: number): [number, number] {
    const ok = (px: number, pz: number): boolean => {
      const w = this.walk;
      if (!w.inBounds(px, pz) || w.roof(px, pz) !== null || w.blocked(px, pz, RADIUS + 0.3)) return false;
      return Math.hypot(w.groundHeight(px + 2, pz) - w.groundHeight(px - 2, pz), w.groundHeight(px, pz + 2) - w.groundHeight(px, pz - 2)) < 2.6;
    };
    for (let r = 0; r <= 900; r += r < 40 ? 2 : 12) {
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2 + r;
        const [px, pz] = [x + Math.cos(ang) * r, z + Math.sin(ang) * r];
        if (ok(px, pz)) return [px, pz];
        if (r === 0) break;
      }
    }
    return [30, 26];
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(ctx: FrameContext): void {
    const { dt } = ctx;
    const { walker } = this;
    const st = this.getSettings();
    this.controls.setSettings(st.lookSensitivity, st.reverseDrag);
    const input = this.controls.consume(dt);
    if (this.flight) {
      this.glide(dt);
      return;
    }
    if (input.yaw !== 0 || input.pitch !== 0) {
      this.turn = null;
      this.yaw = wrapAngle(this.yaw + input.yaw);
      this.pitch = clampPitch(this.pitch + input.pitch);
      walker.looked();
    }
    if (this.turn) {
      const t = this.turn;
      this.yaw = dampAngle(this.yaw, t.yaw, 2.6, dt);
      this.pitch = damp(this.pitch, t.pitch, 2.6, dt);
      t.left -= dt;
      if (t.left <= 0 || Math.hypot(input.x, input.y) > 0.1) this.turn = null;
    }
    if (this.way === 'fly') {
      this.soar(input, st.walkSpeed, dt);
      return;
    }
    walker.speedMultiplier = st.walkSpeed;
    const { x, z } = this;
    this.yaw = walker.steer(dt, input, x, z, this.yaw);
    const mx = walker.vx * dt;
    const mz = walker.vz * dt;
    const steps = Math.ceil(Math.hypot(mx, mz) / MAX_SUBSTEP);
    for (let i = 0; i < steps; i++) this.move(mx / steps, mz / steps);
    walker.settle(dt, this.x - x, this.z - z);
    this.feet = this.walk.groundHeight(this.x, this.z);

    this.blockedTimer = Math.max(0, this.blockedTimer - dt);
    this.applyCamera(dt);
  }

  /** Free flight: along the look, faster the higher one is. */
  private soar(input: ControlInput, pace: number, dt: number): void {
    const w = this.walk;
    const ground = w.groundHeight(this.x, this.z);
    const high = Math.max(0, this.y - ground);
    const speed = clamp(9 + high * 0.5, 9, 150) * (input.fast ? 2.6 : 1) * pace;
    const size = Math.max(1, Math.hypot(input.x, input.y));
    const [ix, iy] = [input.x / size, input.y / size];
    const cp = Math.cos(this.pitch);
    const [sy, cy] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    let up = input.rise;
    for (const key of this.rising) up += RISE_KEYS[key];
    this.vx = damp(this.vx, (-sy * cp * iy + cy * ix) * speed, 5, dt);
    this.vz = damp(this.vz, (-cy * cp * iy - sy * ix) * speed, 5, dt);
    this.vy = damp(this.vy, (Math.sin(this.pitch) * iy + clamp(up, -1, 1) * 0.7) * speed, 5, dt);
    const [nx, nz] = [this.x + this.vx * dt, this.z + this.vz * dt];
    if (w.inAir(nx, nz)) [this.x, this.z] = [nx, nz];
    else {
      this.vx = this.vz = 0;
      this.blocked('edge');
    }
    this.blockedTimer = Math.max(0, this.blockedTimer - dt);
    const under = w.groundHeight(this.x, this.z);
    let floor = under + LOW;
    // Over the roofs, not through the walls.
    const roof = w.roof(this.x, this.z);
    if (roof !== null) floor = roof + LOW;
    else if (this.y < under + ROOF && w.blocked(this.x, this.z, 0.6)) floor = under + ROOF;
    this.y = Math.min(CEILING, this.y + this.vy * dt);
    if (this.y < floor) this.y = damp(this.y, floor, 9, dt);
    this.applyCamera(dt);
  }

  private glide(dt: number): void {
    const f = this.flight!;
    f.t = Math.min(1, f.t + dt / f.seconds);
    const e = f.t * f.t * f.t * (f.t * (f.t * 6 - 15) + 10);
    this.x = f.from.x + (f.to.x - f.from.x) * e;
    this.z = f.from.z + (f.to.z - f.from.z) * e;
    this.y = f.from.y + (f.to.y - f.from.y) * e + f.arc * 4 * e * (1 - e);
    // The head turns first toward the goal.
    const h = clamp01(e * 1.25);
    this.yaw = wrapAngle(f.from.yaw + wrapAngle(f.to.yaw - f.from.yaw) * h);
    this.pitch = f.from.pitch + (f.to.pitch - f.from.pitch) * h;
    if (f.t >= 1) {
      this.flight = null;
      if (f.land) {
        this.goBy('walk');
        this.feet = this.feetSmooth = this.walk.groundHeight(this.x, this.z);
      }
    }
    this.applyCamera(dt);
  }

  /** One substep: try the full move, then slide along each axis. */
  private move(dx: number, dz: number): void {
    if (this.tryMove(this.x + dx, this.z + dz)) return;
    if (Math.abs(dx) > 1e-6 && this.tryMove(this.x + dx, this.z)) return;
    if (Math.abs(dz) > 1e-6) this.tryMove(this.x, this.z + dz);
  }

  private tryMove(nx: number, nz: number): boolean {
    const w = this.walk;
    if (!w.inBounds(nx, nz)) {
      this.blocked('edge');
      return false;
    }
    if (w.blocked(nx, nz, RADIUS)) return false;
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
    if (this.way === 'fly') this.eye.set(this.x, this.y, this.z);
    else {
      this.feetSmooth = dt > 0 ? damp(this.feetSmooth, this.feet, 14, dt) : this.feet;
      if (Math.abs(this.feetSmooth - this.feet) > 2) this.feetSmooth = this.feet;
      this.eye.set(this.x, this.feetSmooth + EYE, this.z);
    }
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

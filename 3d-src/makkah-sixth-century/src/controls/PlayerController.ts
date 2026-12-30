/**
 * Moving through the town, on foot or in the air, with the controls of the Haram explorer (./haram).
 *
 * On foot, collisions slide along walls, houses and other obstacles (WalkWorld.blocked);
 * slopes steeper than ~45° and the edge of the map (WalkWorld.inBounds) stop the walker.
 * In the air W follows the look, faster the higher one is; Space rises and C sinks, and
 * double-clicking glides to what one sees. One flies over and between houses and trees,
 * never through them, and every glide is tried out beforehand (route).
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
  /** How deep a body of radius `r` would reach into a person or an animal there; 0 for not at all. */
  crowd?: (x: number, z: number, r: number) => number;
  /** Does something behind a short fade: used where there is no open way to glide. */
  jump: (mid: () => void) => void;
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
/** Lowest flight above the ground, and how high one hovers before a point in the distance. */
const LOW = 1.8;
const ROOF = 9.5;
const CEILING = 950;
/** Room kept around the eye in the air. */
const AIR = 0.55;
/** Nothing that people built or that grows here is this high. */
const SKY = 30;
/** Below this one could run into people and animals. */
const HEADS = 3.2;

type Path = (e: number) => [x: number, y: number, z: number];
const ease = (t: number): number => t * t * (3 - 2 * t);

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
  private readonly crowd: (x: number, z: number, r: number) => number;
  private readonly jump: (mid: () => void) => void;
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
  private flight: { from: AirView; to: AirView; t: number; seconds: number; path: Path; land: boolean } | null = null;
  private turn: { yaw: number; pitch: number; left: number } | null = null;
  private readonly euler = new Euler(0, 0, 0, 'YXZ');

  constructor(opts: PlayerControllerOptions) {
    this.camera = opts.camera;
    this.canvas = opts.canvas;
    this.walk = opts.walk;
    this.getSettings = opts.getSettings;
    this.flyHint = opts.texts.flyHint;
    this.crowd = opts.crowd ?? (() => 0);
    this.jump = opts.jump;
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

  /** Something now stands where one is: a step aside on the same floor, or in the air a little higher. */
  makeRoom(): void {
    const w = this.walk;
    if (this.travel === 'fly') {
      if (this.flight || w.blockedAt(this.x, this.y, this.z, 0.9)) this.hover(this.view);
      return;
    }
    if (!w.blocked(this.x, this.z, RADIUS)) return;
    for (let r = 0.15; r <= 8; r += 0.15) {
      for (let a = 0; a < 24; a++) {
        const ang = this.yaw + (a / 24) * Math.PI * 2;
        const [x, z] = [this.x + Math.sin(ang) * r, this.z + Math.cos(ang) * r];
        if (w.blocked(x, z, RADIUS) || !w.inBounds(x, z) || Math.abs(w.groundHeight(x, z) - this.feet) > 1) continue;
        this.stand(x, z);
        return;
      }
    }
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
  hover(to: AirView): void {
    this.goBy('fly');
    this.flight = this.turn = null;
    const v = this.raised(to);
    Object.assign(this, { x: v.x, y: v.y, z: v.z, yaw: wrapAngle(v.yaw), pitch: clampPitch(v.pitch) });
    this.applyCamera(0);
  }

  /** The same view from as much higher as it takes to touch nothing. */
  private raised(v: AirView): AirView {
    const w = this.walk;
    let y = Math.max(v.y, w.groundHeight(v.x, v.z) + LOW);
    const roof = w.roof(v.x, v.z);
    if (roof !== null) y = Math.max(y, roof + LOW);
    for (let i = 0; i < 60 && w.blockedAt(v.x, y, v.z, 0.9); i++) y += 1;
    return { ...v, y };
  }

  /** Whether the eye can be there: over the ground, and in nothing solid. */
  private open(x: number, y: number, z: number, r: number, low: number): boolean {
    const w = this.walk;
    const high = y - w.groundHeight(x, z);
    if (high < low) return false;
    const roof = w.roof(x, z);
    if (roof !== null && y < roof + 1) return false;
    return high > SKY || !w.blockedAt(x, y, z, r);
  }

  /** Whether one can glide all along a path; close to its ends there may be a little less room. */
  private clear(path: Path, length: number): boolean {
    const n = Math.max(24, Math.min(8000, Math.ceil(length / 0.3)));
    const [a, b] = [path(0), path(1)];
    for (let i = 1; i < n; i++) {
      const [x, y, z] = path(i / n);
      const end = Math.min(Math.hypot(x - a[0], y - a[1], z - a[2]), Math.hypot(x - b[0], y - b[1], z - b[2]));
      if (!this.open(x, y, z, end < 1.6 ? 0.3 : 0.5, end < 1.6 ? 1.2 : 1.5)) return false;
    }
    return true;
  }

  /** A way through the air that touches nothing: in one curve, or else up, across and down; null where there is none. */
  private route(from: AirView, to: AirView, land: boolean): Path | null {
    const w = this.walk;
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    const line = (t: number): [number, number] => [from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t];
    // How far the mountains between rise above the straight way.
    let arc = land || far < 30 ? 0 : Math.min(60, far * 0.06);
    let high = Math.max(from.y, to.y);
    const steps = Math.max(24, Math.ceil(far / 3));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [x, z] = line(t);
      const g = w.groundHeight(x, z);
      const need = g + 14 - from.y - (to.y - from.y) * t;
      if (far >= 30 && need > 0 && i && i < steps) arc = Math.max(arc, need / Math.max(0.25, 4 * t * (1 - t)));
      high = Math.max(high, g + 5, w.top(x, z, 2) + 2);
    }
    for (const a of [arc, arc + 12, arc * 1.7 + 34]) {
      const path: Path = (e) => {
        const [x, z] = line(e);
        return [x, from.y + (to.y - from.y) * e + a * 4 * e * (1 - e), z];
      };
      if (this.clear(path, far + Math.abs(to.y - from.y) + 2 * a)) return path;
    }
    for (const k of [0.1, 0.22, 0.36]) {
      const path: Path = (e) => {
        const [x, z] = line(ease(clamp01((e - k) / (1 - 2 * k))));
        return [x, e < 0.5 ? from.y + (high - from.y) * ease(clamp01(e / 0.42)) : to.y + (high - to.y) * (1 - ease(clamp01((e - 0.58) / 0.42))), z];
      };
      if (this.clear(path, far * 1.5 + 2 * (2 * high - from.y - to.y))) return path;
    }
    return null;
  }

  /** Glides there, high enough over what lies between; `land`: goes on on foot. */
  flyTo(goal: AirView, land = false): void {
    const from = this.view;
    const to = land ? goal : this.raised(goal);
    const path = this.route(from, to, land);
    if (!path) {
      // Under a roof, or closed in on every side.
      this.jump(() => {
        if (land) this.spawn(to);
        else this.hover(to);
      });
      return;
    }
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    const [, top] = path(0.5);
    this.goBy('fly');
    this.y = from.y;
    this.turn = null;
    this.flight = { from, to, t: 0, seconds: clamp(1.6 + (far + Math.max(Math.abs(to.y - from.y), 2 * top - from.y - to.y)) / 170, 1.8, 7), path, land };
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
      if (!w.inBounds(px, pz) || w.roof(px, pz) !== null || w.blocked(px, pz, RADIUS + 0.3) || this.crowd(px, pz, 0.7) > 0) return false;
      // Nothing overhead either, such as the crown of a palm.
      const g = w.groundHeight(px, pz);
      for (let y = g + EYE; y < g + SKY; y += 0.6) if (w.blockedAt(px, y, pz, 0.5)) return false;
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

  /** Free flight: along the look, faster the higher one is, and past what stands there. */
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
    const [x, y, z] = [this.x, this.y, this.z];
    const [mx, my, mz] = [this.vx * dt, this.vy * dt, this.vz * dt];
    // In small steps, so that nothing is jumped over; high above everything one will do.
    const steps = high > SKY + 15 && this.y - w.groundHeight(x + mx, z + mz) > SKY ? 1 : Math.ceil(Math.hypot(mx, my, mz) / 0.3);
    for (let i = 0; i < steps; i++) this.drift(mx / steps, my / steps, mz / steps);
    // Whoever has come too close to something rises out of it.
    if (!this.fits(this.x, this.y, this.z)) this.y = Math.min(CEILING, this.y + 4 * dt);
    if (dt > 0) {
      const [ax, ay, az] = [(this.x - x) / dt, (this.y - y) / dt, (this.z - z) / dt];
      if (Math.hypot(ax, az) < Math.hypot(this.vx, this.vz) - 0.05) [this.vx, this.vz] = [ax, az];
      if (Math.abs(ay) < Math.abs(this.vy) - 0.05) this.vy = ay;
    }
    this.blockedTimer = Math.max(0, this.blockedTimer - dt);
    this.applyCamera(dt);
  }

  private fits(x: number, y: number, z: number): boolean {
    const w = this.walk;
    const roof = w.roof(x, z);
    if (roof !== null && y < roof + LOW) return false;
    const high = y - w.groundHeight(x, z);
    return high > SKY || (!w.blockedAt(x, y, z, AIR) && (high > HEADS || this.crowd(x, z, AIR) <= 0));
  }

  /** One small step in the air: the full move, or else along whatever is in the way. */
  private drift(dx: number, dy: number, dz: number): void {
    const w = this.walk;
    if (!w.inAir(this.x + dx, this.z + dz)) {
      this.blocked('edge');
      dx = dz = 0;
    }
    for (const [ax, ay, az] of [[dx, dy, dz], [dx, dy, 0], [0, dy, dz], [dx, 0, dz], [dx, 0, 0], [0, 0, dz], [0, dy, 0]]) {
      const [x, z] = [this.x + ax, this.z + az];
      const y = Math.min(CEILING, Math.max(this.y + ay, w.groundHeight(x, z) + LOW));
      if (!w.inAir(x, z) || !this.fits(x, y, z)) continue;
      this.x = x;
      this.y = y;
      this.z = z;
      return;
    }
  }

  private glide(dt: number): void {
    const f = this.flight!;
    f.t = Math.min(1, f.t + dt / f.seconds);
    const e = f.t * f.t * f.t * (f.t * (f.t * 6 - 15) + 10);
    [this.x, this.y, this.z] = f.path(e);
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
    // Nor through people and animals; out of their way one can always step.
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

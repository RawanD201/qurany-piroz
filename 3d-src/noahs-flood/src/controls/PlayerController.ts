/**
 * First-person exploration on foot, with the controls of the Haram explorer (./haram).
 *
 * Walking: on the terrain (world space) or on the ark's surfaces (ark space,
 * riding the moving ark). One slides along everything that is drawn as solid and
 * along people and animals (world/SolidWorld.ts), and can always step out of
 * somebody's way; blocked by deep water, steep slopes and the edge of the
 * simulated area.
 */
import { Euler, Vector3, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import type { FrameContext, SpawnPoint, ViewerState, WalkSurface, WalkWorld } from '../core/types';
import type { Settings } from '../core/settings';
import { clamp, damp } from '../core/math';
import { HaramControls, StoryLook, Walker, clampPitch, wrapAngle, type ControlMode, type Point, type WalkableGround } from './haram';
import { RouteFinder } from './haram/navigation';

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
}

export type BlockReason = 'deep-water' | 'edge';

const EYE = 1.7;
const RADIUS = 0.35;
/** Room kept beside obstacles when a way is looked for. */
const CLEARANCE = 0.12;
const STEP_UP = 0.65;
const STEP_DOWN = 1.25;
const MAX_SUBSTEP = 0.2;
const DEEP = 1.1;
/** Ways past somebody who stands in the way: straight on, then to one side or the other (radians). */
const PAST = [0, 0.8, -0.8, 1.45, -1.45] as const;

type Space = 'world' | 'ark';
/** Whether a step was made, and if not, whether somebody was in the way or something. */
type Step = 'made' | 'crowd' | 'wall';

function insidePolygon(poly: ReadonlyArray<readonly [number, number]>, x: number, z: number): boolean {
  // Convex polygon test (works for either winding).
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i];
    const [bx, bz] = poly[(i + 1) % poly.length];
    const cross = (bx - ax) * (z - az) - (bz - az) * (x - ax);
    if (Math.abs(cross) < 1e-9) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

export class PlayerController {
  readonly controls: HaramControls;
  /** Current viewer state (onArk / inHold / sheltered), valid after update(). */
  readonly viewer: ViewerState = { onArk: false, inHold: false, sheltered: false };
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
  private readonly getSettings: () => Readonly<Settings>;
  private readonly walker = new Walker();
  private readonly head: StoryLook;
  private readonly listeners = new AbortController();

  // Pose
  private space: Space = 'world';
  private x = 0;
  private z = 0;
  private feet = 0;
  private feetSmooth = 0;
  private yaw = 0;
  private pitch = 0;
  private surface: WalkSurface | null = null;
  private lastArkYaw = 0;
  private blockedTimer = 0;
  private spawned = false;

  // Walking to a place that was double-clicked
  /** The height of the higher end of the way (ark space): of floors above each other, the ones below it are meant. */
  private level = 0;
  /** The way over the ark's floors in ark space, while the ark carries it along. */
  private carried: { points: Point[]; local: Vector3[] } | null = null;

  private readonly euler = new Euler(0, 0, 0, 'YXZ');
  private readonly tmp = new Vector3();
  private readonly tmp2 = new Vector3();

  constructor(opts: PlayerControllerOptions) {
    this.camera = opts.camera;
    this.canvas = opts.canvas;
    this.walk = opts.walk;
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
      ground: this.land(),
      isFloor: (point, distance) => this.isFloor(point, 0.45 + distance * 0.012),
      route: (from, target) => this.wayTo(from, target),
      movingDestination: () => this.carried && this.tmp2.copy(this.carried.local[this.carried.local.length - 1]).applyMatrix4(this.walk.ark().matrix),
      position: () => this.worldPosition(),
      place: ({ x, z }) => this.standIn(x, z),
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

  /** Teleport to a spawn point (y from the surface beneath). */
  spawn(sp: SpawnPoint): void {
    const ark = this.walk.ark();
    this.halt();
    this.pitch = clampPitch(sp.pitch ?? 0);
    if (sp.space === 'ark') {
      const s = this.findSurface(sp.x, sp.z, Infinity, true);
      if (s) {
        this.placeOnArk(s, sp.x, sp.z);
        this.yaw = wrapAngle(sp.yaw + ark.yaw);
        this.spawned = true;
        this.applyCamera(0);
        return;
      }
      // The ark is not walkable yet: fall back to the ground next to it.
      this.tmp.set(sp.x, 0, sp.z).applyMatrix4(ark.matrix);
      this.placeWorld(this.tmp.x, this.tmp.z, sp.yaw + ark.yaw);
      return;
    }
    this.placeWorld(sp.x, sp.z, sp.yaw);
  }

  private placeWorld(x: number, z: number, yaw: number): void {
    if (!this.isOpen('world', x, z, this.walk.groundHeight(x, z))) {
      const spot = this.around((px, pz) => this.isOpen('world', px, pz, this.walk.groundHeight(px, pz)), x, z);
      if (spot) [x, z] = spot;
    }
    this.space = 'world';
    this.surface = null;
    this.x = x;
    this.z = z;
    this.feet = this.feetSmooth = this.walk.groundHeight(x, z);
    this.yaw = wrapAngle(yaw);
    this.spawned = true;
    this.applyCamera(0);
  }

  /** Stands on a floor of the ark, or on the nearest free spot of it. */
  private placeOnArk(floor: WalkSurface, x: number, z: number): void {
    const feet = floor.heightAt(x, z);
    if (!this.isOpen('ark', x, z, feet)) {
      const spot = this.around((px, pz) => {
        const s = this.findSurface(px, pz, feet, false);
        return s !== null && this.isOpen('ark', px, pz, s.heightAt(px, pz));
      }, x, z);
      if (spot) {
        [x, z] = spot;
        floor = this.findSurface(x, z, feet, false)!;
      }
    }
    this.space = 'ark';
    this.surface = floor;
    this.x = x;
    this.z = z;
    this.feet = this.feetSmooth = floor.heightAt(x, z);
    this.lastArkYaw = this.walk.ark().yaw;
  }

  /** The nearest place around (x, z) that is `free`. */
  private around(free: (x: number, z: number) => boolean, x: number, z: number): [number, number] | null {
    for (let r = 0.5; r <= 30; r += r < 4 ? 0.5 : 1.5) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const spot: [number, number] = [x + Math.cos(ang) * r, z + Math.sin(ang) * r];
        if (free(...spot)) return spot;
      }
    }
    return null;
  }

  /** Whether nothing and nobody is where one would stand. */
  private isOpen(space: Space, x: number, z: number, feet: number, r = RADIUS): boolean {
    const { solid } = this.walk;
    return !solid.hit(space, x, z, feet, r) && solid.crowdAt(space, x, z, feet, r) <= 0;
  }

  /** Place the player at the given world eye position/heading (used when leaving guided mode). */
  placeAt(eye: Vector3, yaw: number, pitch: number): boolean {
    this.halt();
    const ark = this.walk.ark();
    // On (or in) the ark?
    const local = this.tmp.copy(eye).applyMatrix4(ark.inverse);
    const s = this.findSurface(local.x, local.z, local.y - EYE, false);
    if (s && Math.abs(s.heightAt(local.x, local.z) - (local.y - EYE)) < 3) {
      this.placeOnArk(s, local.x, local.z);
      this.yaw = wrapAngle(yaw);
      this.pitch = clampPitch(pitch);
      this.spawned = true;
      this.applyCamera(0);
      return true;
    }
    // On walkable ground near the camera?
    const g = this.walk.groundHeight(eye.x, eye.z);
    const deep = this.walk.waterLevel() - g > DEEP;
    const inBounds = Math.hypot(eye.x, eye.z) < this.walk.boundsRadius;
    if (!deep && inBounds && Math.abs(eye.y - EYE - g) < 6 && this.isOpen('world', eye.x, eye.z, g)) {
      this.placeWorld(eye.x, eye.z, yaw);
      this.pitch = clampPitch(pitch);
      return true;
    }
    return false;
  }

  /** True if the player's feet are under water deeper than ~1.2 m while not on the ark. */
  isSubmerged(): boolean {
    if (!this.spawned || this.space !== 'world') return false;
    return this.walk.waterLevel() - this.walk.groundHeight(this.x, this.z) > 1.2;
  }

  private halt(): void {
    this.walker.stop();
    this.head.release();
    this.carried = null;
  }

  // ---------------------------------------------------------------------------
  // Walking to a place that was double-clicked, on the ground, over the ramp and on the ark
  // ---------------------------------------------------------------------------

  /** Where the visitor stands in the world, also on the ark. */
  private worldPosition(): Point {
    if (this.space === 'world') return { x: this.x, z: this.z };
    const p = this.tmp.set(this.x, this.feet, this.z).applyMatrix4(this.walk.ark().matrix);
    return { x: p.x, z: p.z };
  }

  /** The point (x, z) of the world on the ark, about the height of the way. */
  private onArk(x: number, z: number): Vector3 {
    const ark = this.walk.ark();
    return this.tmp.set(x, ark.position.y + this.level, z).applyMatrix4(ark.inverse);
  }

  /** The highest floor of the ark at a place in ark space that the way can use. */
  private floorAt(x: number, z: number): WalkSurface | null {
    let best: WalkSurface | null = null;
    let height = -Infinity;
    for (const s of this.walk.arkSurfaces) {
      if (!s.enabled || !insidePolygon(s.polygon, x, z)) continue;
      const h = s.heightAt(x, z);
      if (h > height && h <= this.level + STEP_UP) {
        height = h;
        best = s;
      }
    }
    return best;
  }

  /** The ground and the ark's floors as one land, for finding a way. */
  private land(): WalkableGround {
    const w = this.walk;
    return {
      groundHeight: (x, z) => {
        const p = this.onArk(x, z);
        const floor = this.floorAt(p.x, p.z);
        return floor ? this.tmp.set(p.x, floor.heightAt(p.x, p.z), p.z).applyMatrix4(w.ark().matrix).y : w.groundHeight(x, z);
      },
      isFree: (x, z) => {
        if (Math.hypot(x, z) > w.boundsRadius) return false;
        const p = this.onArk(x, z);
        const floor = this.floorAt(p.x, p.z);
        if (floor) return this.isOpen('ark', p.x, p.z, floor.heightAt(p.x, p.z), RADIUS + CLEARANCE);
        const ground = w.groundHeight(x, z);
        return w.waterLevel() - ground <= DEEP && this.isOpen('world', x, z, ground, RADIUS + CLEARANCE);
      },
    };
  }

  /** Whether one could stand on this visible point: on the ground or on a floor of the ark. */
  private isFloor(point: Vector3, tolerance: number): boolean {
    const w = this.walk;
    const p = this.tmp.copy(point).applyMatrix4(w.ark().inverse);
    if (w.arkSurfaces.some((s) => s.enabled && insidePolygon(s.polygon, p.x, p.z) && Math.abs(s.heightAt(p.x, p.z) - p.y) < tolerance)) return true;
    return Math.abs(point.y - w.groundHeight(point.x, point.z)) < tolerance;
  }

  private wayTo(from: Point, target: Vector3): Point[] | null {
    const ark = this.walk.ark();
    const here = this.space === 'ark' ? this.feet : this.tmp.set(this.x, this.feet, this.z).applyMatrix4(ark.inverse).y;
    this.level = Math.max(here, this.tmp.copy(target).applyMatrix4(ark.inverse).y);
    const points = new RouteFinder(this.land(), from, target).find(from, target);
    this.carried = null;
    if (points && this.space === 'ark') {
      const local = points.map((q) => {
        const p = this.onArk(q.x, q.z);
        return new Vector3(p.x, this.floorAt(p.x, p.z)?.heightAt(p.x, p.z) ?? this.level, p.z);
      });
      this.carried = { points, local };
    }
    return points;
  }

  /** The ark moves on: so does the way over its floors. */
  private carryAlong(): void {
    if (!this.carried) return;
    if (!this.walker.isWalkingPath) {
      this.carried = null;
      return;
    }
    const { points, local } = this.carried;
    for (let i = 0; i < points.length; i++) {
      this.tmp.copy(local[i]).applyMatrix4(this.walk.ark().matrix);
      points[i].x = this.tmp.x;
      points[i].z = this.tmp.z;
    }
  }

  /** Stands at a place in the world, on the ark's floor if there is one. */
  private standIn(x: number, z: number): void {
    this.halt();
    const p = this.onArk(x, z);
    const floor = this.floorAt(p.x, p.z);
    if (!floor) {
      this.placeWorld(x, z, this.yaw);
      return;
    }
    this.placeOnArk(floor, p.x, p.z);
    this.applyCamera(0);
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
    const ark = this.walk.ark();

    // Riding the ark: turn with it.
    if (this.space === 'ark') {
      const dYaw = wrapAngle(ark.yaw - this.lastArkYaw);
      this.yaw = wrapAngle(this.yaw + dYaw);
      // If our surface was withdrawn (ramp raised), step to the nearest walkable spot.
      if (!this.surface || !this.surface.enabled) this.relocateOnArk();
    }
    this.lastArkYaw = ark.yaw;

    const st = this.getSettings();
    this.controls.setSettings(st.lookSensitivity, st.reverseDrag);
    walker.speedMultiplier = st.walkSpeed;
    this.carryAlong();
    const input = this.controls.consume(dt);
    if (input.yaw !== 0 || input.pitch !== 0) {
      this.yaw = wrapAngle(this.yaw + input.yaw);
      this.pitch = clampPitch(this.pitch + input.pitch);
      walker.looked();
    }
    const from = this.worldPosition();
    this.yaw = walker.steer(dt, input, from.x, from.z, this.yaw);

    // Move in substeps.
    let mx = walker.vx * dt;
    let mz = walker.vz * dt;
    const dist = Math.hypot(mx, mz);
    if (dist > 1e-5) {
      const steps = Math.ceil(dist / MAX_SUBSTEP);
      mx /= steps;
      mz /= steps;
      for (let i = 0; i < steps; i++) this.moveWorldDelta(mx, mz);
    } else {
      // Stay glued to the ground (terrain does not move, but keep feet exact).
      if (this.space === 'world') this.feet = this.walk.groundHeight(this.x, this.z);
      // Something came to where one stands (the ark is being built, its door swings): out of it.
      if (this.walk.solid.hit(this.space, this.x, this.z, this.feet, RADIUS)) this.move(0, 0);
    }

    const to = this.worldPosition();
    walker.settle(dt, to.x - from.x, to.z - from.z);

    this.blockedTimer = Math.max(0, this.blockedTimer - dt);
    this.applyCamera(dt);
  }

  /** Apply a world-space horizontal displacement, resolving surfaces and collisions. */
  private moveWorldDelta(dx: number, dz: number): void {
    for (const turn of PAST) {
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const step = this.move((dx * c + dz * s) * c, (dz * c - dx * s) * c);
      if (step === 'made' || (turn === 0 && step === 'wall')) return;
    }
  }

  private move(dx: number, dz: number): Step {
    if (this.space === 'world') return this.moveOnGround(dx, dz);
    // World displacement → ark-local (yaw only).
    const { yaw } = this.walk.ark();
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    return this.moveOnArk(dx * c - dz * s, dx * s + dz * c);
  }

  private readonly pushed: [number, number] = [0, 0];

  /** What would keep the visitor from standing there. */
  private stopped(space: Space, x: number, z: number, feet: number): Step {
    const { solid } = this.walk;
    if (solid.hit(space, x, z, feet, RADIUS) && !solid.hit(this.space, this.x, this.z, this.feet, RADIUS)) return 'wall';
    // Not into anybody, but always out of them.
    const deep = solid.crowdAt(space, x, z, feet, RADIUS);
    return deep > 0 && deep >= solid.crowdAt(this.space, this.x, this.z, this.feet, RADIUS) ? 'crowd' : 'made';
  }

  private moveOnGround(dx: number, dz: number): Step {
    const w = this.walk;
    let nx = this.x + dx;
    let nz = this.z + dz;

    // Edge of the simulated area.
    const r = Math.hypot(nx, nz);
    if (r > w.boundsRadius) {
      const k = w.boundsRadius / r;
      nx *= k;
      nz *= k;
      this.blocked('edge');
    }

    const at = this.pushed;
    [at[0], at[1]] = [nx, nz];
    w.solid.push('world', at, this.feet, RADIUS);
    [nx, nz] = at;

    // Step onto an ark surface (the ramp foot)?
    const ark = w.ark();
    this.tmp.set(nx, this.feet, nz).applyMatrix4(ark.inverse);
    const s = this.findSurface(this.tmp.x, this.tmp.z, this.tmp.y, false);
    if (s) {
      const { x, z } = this.tmp;
      const feet = s.heightAt(x, z);
      const step = this.stopped('ark', x, z, feet);
      if (step !== 'made') return step;
      this.space = 'ark';
      this.surface = s;
      this.x = x;
      this.z = z;
      this.feet = feet;
      this.feetSmooth = this.feet;
      this.lastArkYaw = ark.yaw;
      return 'made';
    }

    const ground = w.groundHeight(nx, nz);
    const horiz = Math.hypot(nx - this.x, nz - this.z);
    // Too steep to climb?
    if (horiz > 1e-4 && ground - this.feet > Math.max(0.12, horiz * 1.05)) return 'wall';
    // Too deep?
    const water = w.waterLevel();
    const depthNew = water - ground;
    const depthOld = water - this.feet;
    if (depthNew > DEEP && depthNew > depthOld - 0.01) {
      this.blocked('deep-water');
      return 'wall';
    }
    const step = this.stopped('world', nx, nz, ground);
    if (step !== 'made') return step;
    this.x = nx;
    this.z = nz;
    this.feet = ground;
    return 'made';
  }

  private moveOnArk(dx: number, dz: number): Step {
    const w = this.walk;
    const at = this.pushed;
    [at[0], at[1]] = [this.x + dx, this.z + dz];
    w.solid.push('ark', at, this.feet, RADIUS);
    const [nx, nz] = at;

    const s = this.findSurface(nx, nz, this.feet, false);
    if (s) {
      const feet = s.heightAt(nx, nz);
      const step = this.stopped('ark', nx, nz, feet);
      if (step !== 'made') return step;
      this.surface = s;
      this.x = nx;
      this.z = nz;
      this.feet = feet;
      return 'made';
    }

    // Stepping off the ark onto the ground (e.g. the foot of the ramp)?
    const ark = w.ark();
    this.tmp.set(nx, this.feet, nz).applyMatrix4(ark.matrix);
    const { x, y, z } = this.tmp;
    const ground = w.groundHeight(x, z);
    // Otherwise: an edge, a railing or a wall — stay put.
    if (Math.abs(ground - y) >= 0.8 || w.waterLevel() - ground >= DEEP) return 'wall';
    const step = this.stopped('world', x, z, ground);
    if (step !== 'made') return step;
    this.space = 'world';
    this.surface = null;
    this.x = x;
    this.z = z;
    this.feet = this.feetSmooth = ground;
    return 'made';
  }

  /**
   * The best enabled ark surface under (x, z): the highest one that can be stepped
   * onto from `feet` (any height when `anyHeight`).
   */
  private findSurface(x: number, z: number, feet: number, anyHeight: boolean): WalkSurface | null {
    let best: WalkSurface | null = null;
    let bestH = -Infinity;
    for (const s of this.walk.arkSurfaces) {
      if (!s.enabled || !insidePolygon(s.polygon, x, z)) continue;
      const h = s.heightAt(x, z);
      if (!anyHeight && (h > feet + STEP_UP || h < feet - STEP_DOWN)) continue;
      if (h > bestH) {
        bestH = h;
        best = s;
      }
    }
    return best;
  }

  private relocateOnArk(): void {
    let best: WalkSurface | null = null;
    let bx = 0;
    let bz = 0;
    let bestD = Infinity;
    for (const s of this.walk.arkSurfaces) {
      if (!s.enabled || s.interior) continue;
      let x0 = Infinity;
      let x1 = -Infinity;
      let z0 = Infinity;
      let z1 = -Infinity;
      for (const [px, pz] of s.polygon) {
        x0 = Math.min(x0, px);
        x1 = Math.max(x1, px);
        z0 = Math.min(z0, pz);
        z1 = Math.max(z1, pz);
      }
      const cx = clamp(this.x, x0 + 0.5, x1 - 0.5);
      const cz = clamp(this.z, z0 + 0.5, z1 - 0.5);
      const d = Math.hypot(cx - this.x, cz - this.z) + Math.abs(s.heightAt(cx, cz) - this.feet) * 0.5;
      if (d < bestD) {
        bestD = d;
        best = s;
        bx = cx;
        bz = cz;
      }
    }
    if (best) {
      this.placeOnArk(best, bx, bz);
    } else {
      // Nothing walkable on the ark: return to the ground beside it.
      this.tmp.set(this.x, this.feet, this.z).applyMatrix4(this.walk.ark().matrix);
      this.placeWorld(this.tmp.x, this.tmp.z, this.yaw);
    }
  }

  private blocked(reason: BlockReason): void {
    if (this.blockedTimer > 0) return;
    this.blockedTimer = 0.5;
    this.onBlocked?.(reason);
  }

  private applyCamera(dt: number): void {
    this.feetSmooth = dt > 0 ? damp(this.feetSmooth, this.feet, 16, dt) : this.feet;
    if (Math.abs(this.feetSmooth - this.feet) > 2) this.feetSmooth = this.feet;
    if (this.space === 'ark') {
      const ark = this.walk.ark();
      this.eye.set(this.x, this.feetSmooth, this.z).applyMatrix4(ark.matrix);
      this.eye.y += EYE;
      this.viewer.onArk = true;
      this.viewer.inHold = !!this.surface?.interior;
    } else {
      this.eye.set(this.x, this.feetSmooth + EYE, this.z);
      this.viewer.onArk = false;
      this.viewer.inHold = false;
    }
    this.viewer.sheltered = this.viewer.inHold;
    // Never below the water surface (e.g. while wading at the shore).
    const minY = this.walk.waterLevel() + 0.25;
    if (this.space === 'world' && this.eye.y < minY) this.eye.y = minY;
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

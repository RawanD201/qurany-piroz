import * as THREE from 'three';
import { clamp, damp, smooth01, wrapAngle } from '../core/math';
import type { IOrbitController, InputSnapshot } from '../core/modules';
import type { Collision } from './Collision';
import { MOVEMENT } from './haram/config';
import { CameraGuard, type Path } from './solid/guard';

const MIN_DISTANCE = 1.6;
const MAX_DISTANCE = 1800;
const PITCH_MIN = -1.3;
const PITCH_MAX = 1.45;
/** How fast the keys and the stick circle (radians/s) and zoom (e-folds/s). */
const ORBIT_SPEED = 1.1;
const ZOOM_SPEED = 1.3;
const FASTER = MOVEMENT.fastSpeed / MOVEMENT.walkSpeed;

/** Ways round what stands in the way: closer or further (e-folds), and higher or lower (radians), the nearest first. */
const ROUND: Array<{ far: number; high: number; cost: number }> = [];
for (const far of [0, 0.08, -0.08, 0.18, -0.18, 0.32, -0.32, 0.5, -0.5, 0.7, -0.7, 0.95, 1.25]) {
  for (const high of [0, 0.08, -0.08, 0.18, -0.18, 0.32, -0.32, 0.5, 0.75]) if (far || high) ROUND.push({ far, high, cost: Math.abs(far) + Math.abs(high) });
}
ROUND.sort((a, b) => a.cost - b.cost);
/** How quickly the view gives way and comes back (per second), and how long it takes to go to a point. */
const GIVE_WAY = 4;
const GO_SECONDS = 1.6;
/** Share of the usual room that is enough on the way from one frame to the next. */
const TIGHT = 0.6;

/**
 * Free exploration at the scale of a spider: the camera circles around a
 * target (the web, the retreat, the home…), closer or further. Yaw 0 is in
 * front of the web (+z); positive yaw moves round towards +x.
 *
 * It passes through nothing. Where a twig, the fence or the house is in the way,
 * the circle widens, narrows or rises for as long as it must; where there is no
 * way round, as at the web itself, it stops.
 */
export class OrbitController implements IOrbitController {
  readonly target = new THREE.Vector3(0, 70, 0);
  yaw = 0;
  pitch = 0.1;
  distance = 100;
  private wantYaw = 0;
  private wantPitch = 0.1;
  private wantDistance = 100;
  private readonly wantTarget = new THREE.Vector3(0, 70, 0);
  /** The visitor's speed setting (multiplier). */
  speedMultiplier = 1;
  /** True while something keeps the view from turning on. */
  stopped = false;
  private _moving = 0;
  private readonly guard: CameraGuard;
  /** By how much the view gives way now (e-folds of the distance, radians of the pitch), and by how much it should. */
  private far = 0;
  private high = 0;
  private toFar = 0;
  private toHigh = 0;
  /** The way to a point the visitor chose. */
  private way: Path | null = null;
  private wayTime = 0;
  private readonly wayFrom = new THREE.Vector3();
  private readonly at = new THREE.Vector3();
  private readonly tmp = new THREE.Vector3();

  constructor(private readonly camera: THREE.PerspectiveCamera, private readonly air: Collision) {
    this.guard = new CameraGuard(air);
  }

  get moving(): number {
    return this._moving;
  }

  update(dt: number, input: InputSnapshot, reducedMotion: boolean): void {
    if (this.way && !this.goOn(dt, input)) return;
    const step = Math.max(dt, 1 / 120);
    const pace = this.speedMultiplier * (input.run ? FASTER : 1) * dt;
    // Turning the view answers at once; circling and coming closer with the keys and the stick is smoothed.
    const was = this.yaw;
    this.yaw += input.lookYaw;
    this.wantYaw += input.lookYaw + input.moveX * ORBIT_SPEED * pace;
    const pitch = clamp(this.wantPitch - input.lookPitch, PITCH_MIN, PITCH_MAX);
    this.pitch += pitch - this.wantPitch;
    this.wantPitch = pitch;
    // What holds the view off does not let it be pulled further in, or pushed further out.
    const held = input.moveY > 0 ? this.toFar > 0.02 : this.toFar < -0.02;
    if (!held) this.wantDistance = clamp(this.wantDistance * Math.exp(-input.moveY * ZOOM_SPEED * pace), MIN_DISTANCE, MAX_DISTANCE);
    const k = damp(reducedMotion ? 18 : 10, step);
    const before = this.yaw + this.pitch + Math.log(this.distance);
    this.yaw += (this.wantYaw - this.yaw) * k;
    this.pitch += (this.wantPitch - this.pitch) * k;
    this.distance = Math.exp(Math.log(this.distance) + (Math.log(this.wantDistance) - Math.log(this.distance)) * k);
    this.target.lerp(this.wantTarget, damp(6, step));
    this._moving = Math.min(1, Math.abs(this.yaw + this.pitch + Math.log(this.distance) - before) * 30);
    this.place(was, step);
  }

  /** The point of the circle at `yaw`, with the view giving way by `far` and `high`. */
  private point(yaw: number, far: number, high: number, out: THREE.Vector3): THREE.Vector3 {
    const pitch = clamp(this.pitch + high, PITCH_MIN, PITCH_MAX);
    const cp = Math.cos(pitch);
    out.set(Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp).multiplyScalar(this.distance * Math.exp(far)).add(this.target);
    // Never below the ground.
    out.y = Math.max(out.y, this.guard.floor(out.x, out.y, out.z));
    return out;
  }

  /** Whether the camera can go from where it is to a point, without passing through anything. */
  private reaches(p: THREE.Vector3, share = 1): boolean {
    return this.guard.open(p.x, p.y, p.z, share) && this.guard.clear(this.camera.position, p, TIGHT);
  }

  /** Moves the camera to its place on the circle, or round what is in the way of it. `was`: the yaw it had. */
  private place(was: number, dt: number): void {
    const { camera, at } = this;
    this.free();
    let found = true;
    // Back onto the circle only where there is plenty of room: not to and fro at the edge of a thing.
    if (this.far || this.high || this.toFar || this.toHigh) {
      if (this.reaches(this.point(this.yaw, 0, 0, at), 1.6)) this.toFar = this.toHigh = 0;
      else if (!this.reaches(this.point(this.yaw, this.toFar, this.toHigh, at))) found = this.giveWay(was);
    } else if (!this.reaches(this.point(this.yaw, 0, 0, at))) found = this.giveWay(was);
    const k = damp(GIVE_WAY, dt);
    const far = this.near0(this.far + (this.toFar - this.far) * k, this.toFar);
    const high = this.near0(this.high + (this.toHigh - this.high) * k, this.toHigh);
    this.stopped = !found;
    if (this.reaches(this.point(this.yaw, far, high, at))) [this.far, this.high] = [far, high];
    else {
      // Something is in the way of turning on: first out to where there is a way.
      this.yaw = this.wantYaw = was;
      if (this.reaches(this.point(was, far, high, at))) [this.far, this.high] = [far, high];
      else {
        this.stopped = true;
        at.copy(camera.position);
        this.stay();
      }
    }
    camera.position.copy(at);
    camera.lookAt(this.target);
  }

  private near0(v: number, to: number): number {
    return Math.abs(v - to) < 0.002 ? to : v;
  }

  /** Finds the nearest way round: it must have room enough that the view does not end up between two leaves. */
  private giveWay(was: number): boolean {
    let best: { far: number; high: number } | null = null;
    let least = Infinity;
    for (const o of ROUND) {
      // Not to and fro between two ways: near the one it is on.
      const cost = o.cost + 0.6 * (Math.abs(o.far - this.far) + Math.abs(o.high - this.high));
      if (cost >= least) continue;
      const d = this.distance * Math.exp(o.far);
      if (d < MIN_DISTANCE || d > MAX_DISTANCE * 1.5) continue;
      if (this.reaches(this.point(this.yaw, o.far, o.high, this.tmp), 1.6)) [least, best] = [cost, o];
      // Or out along the ray it is on, and then on.
      else if (cost + 0.15 < least && this.guard.open(this.tmp.x, this.tmp.y, this.tmp.z, 1.6) && this.reaches(this.point(was, o.far, o.high, this.tmp), 1.3)) [least, best] = [cost + 0.15, o];
    }
    if (best) [this.toFar, this.toHigh] = [best.far, best.high];
    else [this.toFar, this.toHigh] = [this.far, this.high];
    return best !== null;
  }

  /** The view stays where it is: that is where the visitor has put it. */
  private stay(): void {
    const d = this.tmp.copy(this.camera.position).sub(this.target);
    const l = Math.max(d.length(), 1e-6);
    this.distance = this.wantDistance = clamp(l, MIN_DISTANCE, MAX_DISTANCE);
    this.yaw = this.wantYaw = this.yaw + wrapAngle(Math.atan2(d.x, d.z) - this.yaw);
    this.pitch = this.wantPitch = clamp(Math.asin(clamp(d.y / l, -1, 1)), PITCH_MIN, PITCH_MAX);
    this.far = this.high = this.toFar = this.toHigh = 0;
  }

  /** The web swings, and the scene can change: whatever has come to where the camera is moves it aside, on its own side of the web. */
  private free(): void {
    const p = this.camera.position;
    if (this.guard.open(p.x, p.y, p.z, TIGHT)) return;
    const side = this.air.side(p.x, p.y, p.z);
    const out = this.guard.aside(p, null, side ? { x: p.x, y: p.y, z: p.z + side * 3 } : p);
    if (!out) return;
    p.set(out.x, out.y, out.z);
    this.stay();
  }

  setView(position: THREE.Vector3, target: THREE.Vector3): void {
    this.way = null;
    this.wantTarget.copy(target);
    this.target.copy(target);
    this.camera.position.copy(position);
    this.stay();
    this.free();
    this.camera.lookAt(this.target);
  }

  /** Smoothly moves the view to circle around a new target, keeping the angle. */
  focus(target: THREE.Vector3, distance?: number): void {
    const d = clamp(distance ?? this.wantDistance, MIN_DISTANCE, MAX_DISTANCE);
    const from = this.camera.position.clone();
    const to = this.tmp.copy(from).sub(this.target).setLength(d).add(target).clone();
    to.y = Math.max(to.y, this.guard.floor(to.x, to.y, to.z));
    // Beside what stands there, and round what is between.
    const end = this.guard.open(to.x, to.y, to.z) ? to : this.guard.aside(to, null, from);
    this.way = end && this.guard.route(from, end);
    this.wayTime = 0;
    this.wayFrom.copy(this.target);
    this.wantTarget.copy(target);
    if (!this.way) this.wantDistance = Math.max(d, from.distanceTo(target));
  }

  /** Goes on to the chosen point. Returns whether the visitor circles again: from its end, or as soon as they move. */
  private goOn(dt: number, input: InputSnapshot): boolean {
    const moves = input.moveX || input.moveY || input.lookYaw || input.lookPitch;
    this.wayTime += dt / GO_SECONDS;
    const p = this.way!(smooth01(this.wayTime));
    if (moves || this.wayTime >= 1 || !this.guard.clear(this.camera.position, this.at.set(p.x, p.y, p.z), TIGHT)) {
      this.way = null;
      this.stay();
      return true;
    }
    this.camera.position.copy(this.at);
    this.target.lerpVectors(this.wayFrom, this.wantTarget, smooth01(this.wayTime * 1.4));
    this.camera.lookAt(this.target);
    this._moving = 1;
    return false;
  }

  /** Goes to a point one sees: circles around it, at half the distance. Returns whether it is within reach. */
  goTo(point: THREE.Vector3): boolean {
    const distance = point.distanceTo(this.camera.position);
    if (distance > MAX_DISTANCE) return false;
    this.focus(point, distance / 2);
    return true;
  }

  syncFromCamera(camera: THREE.PerspectiveCamera, target?: THREE.Vector3): void {
    let t = target;
    if (!t) {
      // Orbit around the point the camera looks at in the plane of the web (or 60 cm ahead).
      const dir = camera.getWorldDirection(new THREE.Vector3());
      const p = camera.position;
      let dist = 60;
      if (Math.abs(dir.z) > 1e-3) {
        const s = -p.z / dir.z;
        if (s > 2 && s < 600) dist = s;
      }
      t = p.clone().addScaledVector(dir, dist);
    }
    this.setView(camera.position.clone(), t);
  }
}

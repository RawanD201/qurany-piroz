import * as THREE from 'three';
import { clamp, damp } from '../core/math';
import type { IOrbitController, InputSnapshot } from '../core/modules';
import { MOVEMENT } from './haram/config';

const MIN_DISTANCE = 1.6;
const MAX_DISTANCE = 1800;
const PITCH_MIN = -1.3;
const PITCH_MAX = 1.45;
/** How fast the keys and the stick circle (radians/s) and zoom (e-folds/s). */
const ORBIT_SPEED = 1.1;
const ZOOM_SPEED = 1.3;
const FASTER = MOVEMENT.fastSpeed / MOVEMENT.walkSpeed;

/**
 * Free exploration at the scale of a spider: the camera circles around a
 * target (the web, the retreat, the home…), closer or further. Yaw 0 is in
 * front of the web (+z); positive yaw moves round towards +x.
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
  private _moving = 0;
  private readonly tmp = new THREE.Vector3();

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly groundHeight: (x: number, z: number) => number,
  ) {}

  get moving(): number {
    return this._moving;
  }

  update(dt: number, input: InputSnapshot, reducedMotion: boolean): void {
    const step = Math.max(dt, 1 / 120);
    const pace = this.speedMultiplier * (input.run ? FASTER : 1) * dt;
    // Turning the view answers at once; circling and coming closer with the keys and the stick is smoothed.
    this.yaw += input.lookYaw;
    this.wantYaw += input.lookYaw + input.moveX * ORBIT_SPEED * pace;
    const pitch = clamp(this.wantPitch - input.lookPitch, PITCH_MIN, PITCH_MAX);
    this.pitch += pitch - this.wantPitch;
    this.wantPitch = pitch;
    this.wantDistance = clamp(this.wantDistance * Math.exp(-input.moveY * ZOOM_SPEED * pace), MIN_DISTANCE, MAX_DISTANCE);
    const k = damp(reducedMotion ? 18 : 10, step);
    const before = this.yaw + this.pitch + Math.log(this.distance);
    this.yaw += (this.wantYaw - this.yaw) * k;
    this.pitch += (this.wantPitch - this.pitch) * k;
    this.distance = Math.exp(Math.log(this.distance) + (Math.log(this.wantDistance) - Math.log(this.distance)) * k);
    this.target.lerp(this.wantTarget, damp(6, step));
    this._moving = Math.min(1, Math.abs(this.yaw + this.pitch + Math.log(this.distance) - before) * 30);
    this.writeCamera();
  }

  private writeCamera(): void {
    const cp = Math.cos(this.pitch);
    const off = this.tmp.set(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp).multiplyScalar(this.distance);
    const pos = this.camera.position.copy(this.target).add(off);
    // Never below the ground.
    const g = this.groundHeight(pos.x, pos.z) + 0.8;
    if (pos.y < g) pos.y = g;
    this.camera.lookAt(this.target);
  }

  setView(position: THREE.Vector3, target: THREE.Vector3): void {
    this.wantTarget.copy(target);
    this.target.copy(target);
    const d = this.tmp.copy(position).sub(target);
    this.distance = this.wantDistance = clamp(d.length(), MIN_DISTANCE, MAX_DISTANCE);
    this.yaw = this.wantYaw = Math.atan2(d.x, d.z);
    this.pitch = this.wantPitch = clamp(Math.asin(clamp(d.y / Math.max(d.length(), 1e-6), -1, 1)), PITCH_MIN, PITCH_MAX);
    this.writeCamera();
  }

  /** Smoothly moves the view to circle around a new target, keeping the angle. */
  focus(target: THREE.Vector3, distance?: number): void {
    this.wantTarget.copy(target);
    if (distance !== undefined) this.wantDistance = clamp(distance, MIN_DISTANCE, MAX_DISTANCE);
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

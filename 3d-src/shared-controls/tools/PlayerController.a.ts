import * as THREE from 'three';
import type { ICollision, IPlayerController, InputSnapshot } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { clamp, damp } from '../core/math';
import { /*LAYOUT*/ } from '../world/layout';
import { Walker, clampPitch, wrapAngle, type Point, type WalkableGround } from './haram';

/** An unhurried step, for the sound of the feet. */
const WALK_SPEED = 3.2;
/** Room kept beside obstacles when a way is looked for, metres. */
const CLEARANCE = 0.15;

/** First-person walker that follows the terrain and respects collision. It moves as in the Haram explorer. */
export class PlayerController implements IPlayerController {
  readonly position = /*POSITION*/;
  yaw = 0;
  pitch = 0;
  readonly walker = new Walker();
/*AD*/
  /** 0..1 wind strength where the walker stands (walking into it is slower). */
  headwind = 0;
/*END*/
  private readonly tmp = { x: 0, z: 0 };
  private _speed = 0;
  private _surface: SurfaceKind = '/*SURFACE*/';
  private surfaceTimer = 0;
  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ');

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly collision: ICollision,
  ) {
    this.position.y = collision.groundHeight(this.position.x, this.position.z) + EYE_HEIGHT;
  }

  get speed(): number {
    return this._speed;
  }

  get walkIntensity(): number {
    return clamp(this._speed / WALK_SPEED, 0, 1.6) / 1.6;
  }

  get surface(): SurfaceKind {
    return this._surface;
  }

  /** What "double-click to walk there" needs to know. */
  get walking(): { walker: Walker; ground: WalkableGround; position: () => Point; place: (p: Point) => void } {
    const { collision } = this;
    const ground: WalkableGround = {
      groundHeight: (x, z) => collision.groundHeight(x, z),
      isFree: (x, z) =>
        collision.isWalkable(x, z) &&
        collision.isWalkable(x + CLEARANCE, z) &&
        collision.isWalkable(x - CLEARANCE, z) &&
        collision.isWalkable(x, z + CLEARANCE) &&
        collision.isWalkable(x, z - CLEARANCE),
    };
    return {
      walker: this.walker,
      ground,
      position: () => ({ x: this.position.x, z: this.position.z }),
      place: ({ x, z }) => this.teleport(x, z, this.yaw, this.pitch),
    };
  }

  update(dt: number, input: InputSnapshot): void {
    const { walker, position } = this;
    if (input.lookYaw !== 0 || input.lookPitch !== 0) {
      this.yaw = wrapAngle(this.yaw + input.lookYaw);
      this.pitch = clampPitch(this.pitch + input.lookPitch);
      walker.looked();
    }

    if (dt > 0) {
      const { x: px, z: pz } = position;
/*AD*/
      let pace = 1;
      if (this.headwind > 0.3 && walker.speed > 0.05) {
        // Against the wind: up to about half speed in the strongest gusts.
        const against = Math.max(0, -(walker.vx * WIND_DIR[0] + walker.vz * WIND_DIR[1]) / walker.speed);
        pace = 1 - 0.5 * against * Math.min(1, (this.headwind - 0.3) / 0.6);
      }
      this.yaw = walker.steer(dt, { x: input.moveX, y: input.moveY, fast: input.run }, px, pz, this.yaw, pace);
/*END*/
/*NOTAD*/
      this.yaw = walker.steer(dt, { x: input.moveX, y: input.moveY, fast: input.run }, px, pz, this.yaw);
/*END*/
      this.collision.move(px, pz, walker.vx * dt, walker.vz * dt, this.tmp);
      const movedX = this.tmp.x - px;
      const movedZ = this.tmp.z - pz;
      walker.settle(dt, movedX, movedZ);
      position.x = this.tmp.x;
      position.z = this.tmp.z;
      this._speed = Math.hypot(movedX, movedZ) / dt;

      const groundEye = this.collision.groundHeight(position.x, position.z) + EYE_HEIGHT;
      // Rise quickly (never sink into the ground), descend smoothly.
      if (groundEye > position.y) position.y += (groundEye - position.y) * damp(25, dt);
      else position.y += (groundEye - position.y) * damp(12, dt);
      position.y = Math.max(position.y, groundEye - 0.25);

      this.surfaceTimer -= dt;
      if (this.surfaceTimer <= 0) {
        this._surface = this.collision.surfaceAt(position.x, position.z);
        this.surfaceTimer = 0.25;
      }
    }
    this.writeCamera();
  }

  private writeCamera(): void {
    this.camera.position.copy(this.position);
    this.euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this.euler);
  }

  private standAt(x: number, z: number): void {
    this.collision.nearestWalkable(x, z, this.tmp);
    this.position.set(this.tmp.x, this.collision.groundHeight(this.tmp.x, this.tmp.z) + EYE_HEIGHT, this.tmp.z);
    this.walker.stop();
    this._speed = 0;
  }

  teleport(x: number, z: number, yawRad: number, pitchRad = 0): void {
    this.standAt(x, z);
    this.yaw = yawRad;
    this.pitch = clampPitch(pitchRad);
    this.writeCamera();
  }

  syncFromCamera(camera: THREE.PerspectiveCamera): void {
    this.euler.setFromQuaternion(camera.quaternion, 'YXZ');
    this.yaw = this.euler.y;
    this.pitch = clampPitch(this.euler.x);
    this.standAt(camera.position.x, camera.position.z);
    this.writeCamera();
  }

  ensureValidPosition(): boolean {
    if (this.collision.isWalkable(this.position.x, this.position.z)) return false;
    this.standAt(this.position.x, this.position.z);
    return true;
  }
}

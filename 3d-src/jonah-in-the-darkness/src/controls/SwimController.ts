import * as THREE from 'three';
import { clamp, damp } from '../core/math';
import { clampPitch, wrapAngle } from './haram';
import { MOVEMENT } from './haram/config';
import type { ISwimController, InputSnapshot } from '../core/modules';
import type { P3, StoryState } from '../core/types';
import { BOUNDS, EYE_HEIGHT, terrainHeight } from '../world/layout';
import { waveHeight } from '../world/ocean/waves';
import { CAVITY, insideCavity, whaleLocalToWorld, worldToWhaleLocal } from '../world/story';

/** Inside the fish there is little room: a third of the usual speed. */
const INSIDE_PACE = 0.35;
/** Double-clicking swims towards what one sees, up to this far, and stops this far before it (metres). */
const GOAL_RANGE = 220;
const GOAL_GAP = 1.5;
/** Half extents of the fish's body for collision (ellipsoid, local frame). */
const FISH = { rx: 3.4, ry: 3.6, rz: 17.5 };
/** Ship hull box (local frame). */
const SHIP = { hx: 3.8, y0: -2.2, y1: 6.5, hz: 12 };

/**
 * First-person explorer for free mode: swims where it looks under water,
 * hovers above the sea, walks on the shore, and — inside the great fish —
 * moves within the enclosed space in the fish's own frame. As quick and as
 * responsive as the walker of the Haram explorer.
 */
export class SwimController implements ISwimController {
  readonly position = new THREE.Vector3(-150, 6, 260);
  yaw = 0;
  pitch = 0;
  private readonly vel = new THREE.Vector3();
  private readonly local = new THREE.Vector3(0, 0.1, -1.6);
  private _inside = false;
  private intensity = 0;
  private story: StoryState | null = null;
  private waveT = 0;
  /** The visitor's speed setting (multiplier). */
  speedMultiplier = 1;
  /** Where a double-click leads (inside the fish: in its own frame), and whether one still gets closer to it. */
  private readonly goal = new THREE.Vector3();
  private going = false;
  private goalBest = Infinity;
  private goalStalled = 0;
  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly q = new THREE.Quaternion();
  private readonly qFish = new THREE.Quaternion();
  private readonly tmp = new THREE.Vector3();
  private readonly fwd = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly p3: P3 = { x: 0, y: 0, z: 0 };
  private readonly p3b: P3 = { x: 0, y: 0, z: 0 };

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  get inside(): boolean {
    return this._inside;
  }

  get moveIntensity(): number {
    return this.intensity;
  }

  /** The current story (positions of the fish and the ship) and wave clock. */
  setWorld(st: StoryState, waveT: number): void {
    this.story = st;
    this.waveT = waveT;
  }

  update(dt: number, input: InputSnapshot): void {
    this.yaw = wrapAngle(this.yaw + input.lookYaw);
    this.pitch = clampPitch(this.pitch + input.lookPitch);
    if (this._inside) this.updateInside(dt, input);
    else this.updateOutside(dt, input);
    this.writeCamera();
  }

  /** Moves towards a point one sees, and stops a little before it. Returns whether it is within reach. */
  goTo(point: THREE.Vector3, jump: boolean): boolean {
    const eye = this.camera.position;
    const distance = point.distanceTo(eye);
    if (distance > GOAL_RANGE || distance < 0.3) return false;
    this.goal.copy(point).sub(eye).multiplyScalar(Math.max(0, distance - (this._inside ? 0.5 : GOAL_GAP)) / distance).add(eye);
    if (this._inside && this.story) {
      const w = this.story.whale;
      this.p3.x = this.goal.x;
      this.p3.y = this.goal.y;
      this.p3.z = this.goal.z;
      worldToWhaleLocal(this.p3, w.pos, w.yaw, w.pitch, this.p3b);
      this.goal.set(this.p3b.x, this.p3b.y, this.p3b.z);
    }
    if (jump) {
      (this._inside ? this.local : this.position).copy(this.goal);
      this.halt();
      return true;
    }
    this.going = true;
    this.goalBest = Infinity;
    this.goalStalled = 0;
    return true;
  }

  private halt(): void {
    this.vel.set(0, 0, 0);
    this.going = false;
  }

  /** The way to the goal of a double-click, or false when there is none any more. */
  private towardsGoal(dt: number, from: THREE.Vector3, speed: number, level: boolean): boolean {
    if (!this.going) return false;
    this.tmp.copy(this.goal).sub(from);
    if (level) this.tmp.y = 0;
    const distance = this.tmp.length();
    if (distance < this.goalBest - 0.05) {
      this.goalBest = distance;
      this.goalStalled = 0;
    } else this.goalStalled += dt;
    if (distance < 0.2 || this.goalStalled > 1.2) {
      this.going = false;
      return false;
    }
    this.tmp.multiplyScalar(Math.min(speed, Math.max(0.5, distance * 2.2)) / distance);
    return true;
  }

  /** The speed one tends to, with the visitor's hands or towards a goal; leaves it in `tmp`. */
  private wanted(dt: number, input: InputSnapshot, speed: number, from: THREE.Vector3, level: boolean): void {
    const byHand = Math.hypot(input.moveX, input.moveY) > 0.01 || input.moveZ !== 0;
    if (byHand) this.going = false;
    const led = this.towardsGoal(dt, from, speed, level);
    if (!led) {
      this.euler.set(level ? 0 : this.pitch, this.yaw, 0, 'YXZ');
      this.fwd.set(0, 0, -1).applyEuler(this.euler);
      this.right.set(1, 0, 0).applyEuler(this.euler);
      const k = 1 / Math.max(1, Math.hypot(input.moveX, input.moveY));
      this.tmp
        .set(0, 0, 0)
        .addScaledVector(this.fwd, input.moveY * k * speed)
        .addScaledVector(this.right, input.moveX * k * speed);
      this.tmp.y += input.moveZ * speed * 0.8;
    }
    this.vel.lerp(this.tmp, damp(byHand || led ? MOVEMENT.acceleration : MOVEMENT.deceleration, dt));
    if (!byHand && !led && this.vel.length() < 0.02) this.vel.set(0, 0, 0);
  }

  private speedOf(input: InputSnapshot): number {
    return (input.fast ? MOVEMENT.fastSpeed : MOVEMENT.walkSpeed) * this.speedMultiplier;
  }

  private medium(): 'water' | 'air' | 'land' {
    const p = this.position;
    const ground = terrainHeight(p.x, p.z);
    if (ground > -0.3 && p.y < ground + EYE_HEIGHT + 2.5) return 'land';
    const sea = this.story ? waveHeight(p.x, p.z, this.waveT, this.story.sea) : 0;
    return p.y < sea ? 'water' : 'air';
  }

  private updateOutside(dt: number, input: InputSnapshot): void {
    if (dt <= 0) return;
    const m = this.medium();
    const speed = this.speedOf(input);
    // Forward follows the gaze (including pitch) except when walking on land.
    this.wanted(dt, input, speed, this.position, m === 'land');
    this.position.addScaledVector(this.vel, dt);

    // On land: settle onto the ground unless rising.
    const p = this.position;
    const ground = terrainHeight(p.x, p.z);
    if (m === 'land' && input.moveZ <= 0) {
      const eye = Math.max(ground, 0) + EYE_HEIGHT;
      p.y += (eye - p.y) * damp(6, dt);
    }
    this.constrain();
    this.intensity = clamp(this.vel.length() / speed, 0, 1);
  }

  private updateInside(dt: number, input: InputSnapshot): void {
    if (dt <= 0) return;
    const speed = this.speedOf(input) * INSIDE_PACE;
    this.wanted(dt, input, speed, this.local, false);
    this.local.addScaledVector(this.vel, dt);
    // Stay within the enclosed space (scaled ellipsoid).
    const ex = (this.local.x - CAVITY.x) / (CAVITY.rx * 0.78);
    const ey = (this.local.y - CAVITY.y) / (CAVITY.ry * 0.7);
    const ez = (this.local.z - CAVITY.z) / (CAVITY.rz * 0.85);
    const r = Math.hypot(ex, ey, ez);
    if (r > 1) {
      this.local.set(CAVITY.x + (ex / r) * CAVITY.rx * 0.78, CAVITY.y + (ey / r) * CAVITY.ry * 0.7, CAVITY.z + (ez / r) * CAVITY.rz * 0.85);
      this.vel.multiplyScalar(0.3);
    }
    this.intensity = clamp(this.vel.length() / speed, 0, 1);
  }

  /** Bounds, ground, the fish's body and the ship's hull. */
  private constrain(): void {
    const p = this.position;
    p.x = clamp(p.x, BOUNDS.minX, BOUNDS.maxX);
    p.z = clamp(p.z, BOUNDS.minZ, BOUNDS.maxZ);
    p.y = clamp(p.y, BOUNDS.minY, BOUNDS.maxY);
    const ground = terrainHeight(p.x, p.z);
    const minY = ground >= 0 ? ground + EYE_HEIGHT * 0.9 : ground + 1.0;
    if (p.y < minY) {
      p.y = minY;
      if (this.vel.y < 0) this.vel.y = 0;
    }
    const st = this.story;
    if (!st) return;
    // Keep the eye off the very surface of the water (it would cut the view in half).
    const sea = waveHeight(p.x, p.z, this.waveT, st.sea);
    if (ground < -0.5 && Math.abs(p.y - sea) < 0.35) p.y = sea + (p.y >= sea ? 0.35 : -0.35);
    const w = st.whale;
    if (w.visible) {
      this.p3.x = p.x;
      this.p3.y = p.y;
      this.p3.z = p.z;
      worldToWhaleLocal(this.p3, w.pos, w.yaw, w.pitch, this.p3b);
      const ex = this.p3b.x / FISH.rx;
      const ey = this.p3b.y / FISH.ry;
      const ez = this.p3b.z / FISH.rz;
      const r = Math.hypot(ex, ey, ez);
      if (r < 1 && r > 1e-4) {
        this.p3b.x = (ex / r) * FISH.rx;
        this.p3b.y = (ey / r) * FISH.ry;
        this.p3b.z = (ez / r) * FISH.rz;
        whaleLocalToWorld(this.p3b, w.pos, w.yaw, w.pitch, this.p3);
        p.set(this.p3.x, this.p3.y, this.p3.z);
        this.vel.multiplyScalar(0.2);
      }
    }
    const s = st.ship;
    if (s.visible) {
      const dx = p.x - s.pos.x;
      const dz = p.z - s.pos.z;
      const c = Math.cos(s.yaw);
      const sn = Math.sin(s.yaw);
      const lx = dx * c - dz * sn;
      const lz = dx * sn + dz * c;
      const ly = p.y - s.pos.y;
      if (Math.abs(lx) < SHIP.hx && Math.abs(lz) < SHIP.hz && ly > SHIP.y0 && ly < SHIP.y1) {
        // Push out sideways (the nearest face in the horizontal plane).
        const px = SHIP.hx - Math.abs(lx);
        const pz = SHIP.hz - Math.abs(lz);
        let nlx = lx;
        let nlz = lz;
        if (px < pz) nlx = Math.sign(lx || 1) * SHIP.hx;
        else nlz = Math.sign(lz || 1) * SHIP.hz;
        p.x = s.pos.x + nlx * c + nlz * sn;
        p.z = s.pos.z - nlx * sn + nlz * c;
        this.vel.multiplyScalar(0.2);
      }
    }
  }

  private writeCamera(): void {
    if (this._inside && this.story) {
      const w = this.story.whale;
      this.p3.x = this.local.x;
      this.p3.y = this.local.y;
      this.p3.z = this.local.z;
      whaleLocalToWorld(this.p3, w.pos, w.yaw, w.pitch, this.p3b);
      this.position.set(this.p3b.x, this.p3b.y, this.p3b.z);
      this.camera.position.copy(this.position);
      this.qFish.setFromEuler(this.euler.set(-w.pitch, w.yaw, 0, 'YXZ'));
      this.q.setFromEuler(this.euler.set(this.pitch, this.yaw, 0, 'YXZ'));
      this.camera.quaternion.copy(this.qFish).multiply(this.q);
      return;
    }
    this.camera.position.copy(this.position);
    this.camera.quaternion.setFromEuler(this.euler.set(this.pitch, this.yaw, 0, 'YXZ'));
  }

  teleport(x: number, y: number, z: number, yawRad: number, pitchRad = 0): void {
    this._inside = false;
    this.position.set(x, y, z);
    this.yaw = yawRad;
    this.pitch = clampPitch(pitchRad);
    this.halt();
    this.constrain();
    this.writeCamera();
  }

  enterInside(yawRad: number): void {
    this._inside = true;
    this.local.set(0, 0.1, -1.6);
    this.yaw = yawRad;
    this.pitch = -0.08;
    this.halt();
    this.writeCamera();
  }

  syncFromCamera(camera: THREE.PerspectiveCamera): void {
    // From a guided shot: if the camera is inside the fish, continue inside.
    const st = this.story;
    if (st && st.whale.visible) {
      this.p3.x = camera.position.x;
      this.p3.y = camera.position.y;
      this.p3.z = camera.position.z;
      worldToWhaleLocal(this.p3, st.whale.pos, st.whale.yaw, st.whale.pitch, this.p3b);
      if (insideCavity(this.p3b, 0.95)) {
        this._inside = true;
        this.local.set(this.p3b.x, this.p3b.y, this.p3b.z);
        this.qFish.setFromEuler(this.euler.set(-st.whale.pitch, st.whale.yaw, 0, 'YXZ'));
        this.q.copy(this.qFish).invert().multiply(camera.quaternion);
        this.euler.setFromQuaternion(this.q, 'YXZ');
        this.yaw = this.euler.y;
        this.pitch = clampPitch(this.euler.x);
        this.halt();
        this.writeCamera();
        return;
      }
    }
    this._inside = false;
    this.euler.setFromQuaternion(camera.quaternion, 'YXZ');
    this.yaw = this.euler.y;
    this.pitch = clampPitch(this.euler.x);
    this.position.copy(camera.position);
    this.halt();
    this.constrain();
    this.writeCamera();
  }

  ensureValidPosition(): boolean {
    if (this._inside) {
      if (!this.story?.whale.visible) {
        // The fish is not part of this world: leave the darkness.
        this._inside = false;
        return true;
      }
      return false;
    }
    const before = this.position.clone();
    this.constrain();
    return before.distanceToSquared(this.position) > 0.01;
  }
}

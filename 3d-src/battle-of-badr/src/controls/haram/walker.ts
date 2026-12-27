// How the visitor moves on foot, by hand or along a route: the movement of the Haram explorer
// (player/player.ts), without its collision, which every simulation has its own.

import { MOVEMENT, wrapAngle } from './config';
import type { Point } from './navigation';

export interface MoveIntent {
  /** Strafe, -1 (left) to 1 (right). */
  x: number;
  /** Forward, -1 (back) to 1 (forward). */
  y: number;
  fast: boolean;
}

interface WalkPath {
  points: Point[];
  index: number;
  /** Turn to face the way of travel, until the visitor looks around themselves. */
  autoTurn: boolean;
  /** Closest distance reached to the current waypoint, and time since it last improved. */
  best: number;
  stalled: number;
}

export class Walker {
  vx = 0;
  vz = 0;
  /** The visitor's walking-speed setting (multiplier). */
  speedMultiplier = 1;
  private path: WalkPath | null = null;

  get speed(): number {
    return Math.hypot(this.vx, this.vz);
  }

  get isWalkingPath(): boolean {
    return this.path !== null;
  }

  /** Walks a route; any movement by hand takes over, and it ends if the visitor gets stuck. */
  walkPath(points: Point[]): void {
    if (points.length > 0) this.path = { points, index: 0, autoTurn: true, best: Infinity, stalled: 0 };
  }

  cancelWalk(): void {
    this.path = null;
  }

  /** The visitor looks around: an automatic walk carries on, but no longer turns the view. */
  looked(): void {
    if (this.path) this.path.autoTurn = false;
  }

  stop(): void {
    this.vx = this.vz = 0;
    this.path = null;
  }

  /**
   * One frame: updates vx and vz for someone standing at (x, z) and facing `yaw`, and returns
   * the yaw, which an automatic walk turns. `pace` slows the visitor down (a strong headwind).
   */
  steer(dt: number, intent: MoveIntent, x: number, z: number, yaw: number, pace = 1): number {
    const step = Math.min(Math.max(dt, 0), MOVEMENT.maxFrameTime);
    let { x: ix, y: iy } = intent;
    const magnitude = Math.hypot(ix, iy);
    if (magnitude > 1) {
      ix /= magnitude;
      iy /= magnitude;
    }
    const speed = (intent.fast ? MOVEMENT.fastSpeed : MOVEMENT.walkSpeed) * this.speedMultiplier * pace;
    const manual = magnitude > 0.01;
    if (manual) this.path = null;
    let targetVx: number;
    let targetVz: number;
    let accelerating = manual;
    const auto = this.path ? this.followPath(step, speed, x, z, yaw) : null;
    if (auto) {
      targetVx = auto.vx;
      targetVz = auto.vz;
      yaw = auto.yaw;
      accelerating = true;
    } else {
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      targetVx = (-sin * iy + cos * ix) * speed;
      targetVz = (-cos * iy - sin * ix) * speed;
    }
    const blend = 1 - Math.exp(-(accelerating ? MOVEMENT.acceleration : MOVEMENT.deceleration) * step);
    this.vx += (targetVx - this.vx) * blend;
    this.vz += (targetVz - this.vz) * blend;
    if (!accelerating && this.speed < 0.02) this.vx = this.vz = 0;
    return yaw;
  }

  /**
   * After the step: when a wall shortened it, carry on with the velocity that actually happened,
   * so that the visitor slides along walls instead of pressing into them.
   */
  settle(dt: number, movedX: number, movedZ: number): void {
    if (dt <= 0) return;
    const vx = movedX / dt;
    const vz = movedZ / dt;
    if (Math.hypot(vx, vz) < this.speed - 0.05) {
      this.vx = vx;
      this.vz = vz;
    }
  }

  private followPath(step: number, speed: number, x: number, z: number, yaw: number): { vx: number; vz: number; yaw: number } | null {
    const path = this.path;
    if (!path) return null;
    let target = path.points[path.index];
    let distance = Math.hypot(target.x - x, target.z - z);
    // Pass the corners a little early, so that they are rounded off.
    while (path.index < path.points.length - 1 && distance < 0.7) {
      target = path.points[++path.index];
      path.best = Infinity;
      path.stalled = 0;
      distance = Math.hypot(target.x - x, target.z - z);
    }
    const last = path.index === path.points.length - 1;
    if (last && distance < 0.25) {
      this.path = null;
      return null;
    }
    // Give up if no progress is made for a while (something unexpected in the way).
    if (distance < path.best - 0.05) {
      path.best = distance;
      path.stalled = 0;
    } else if ((path.stalled += step) > 1.2) {
      this.path = null;
      return null;
    }
    const dx = target.x - x;
    const dz = target.z - z;
    if (path.autoTurn && distance > 0.3) {
      yaw = wrapAngle(yaw + wrapAngle(Math.atan2(-dx, -dz) - yaw) * (1 - Math.exp(-4.5 * step)));
    }
    // Slow down for the last couple of metres.
    const v = last ? Math.min(speed, Math.max(0.5, distance * 2.2)) : speed;
    return { vx: (dx / distance) * v, vz: (dz / distance) * v, yaw };
  }
}

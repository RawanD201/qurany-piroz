/**
 * The camera among solid things: the guard keeps it out of them, whoever leads it, and what
 * lies right before it is not cut open by the near plane.
 */
import type { PerspectiveCamera, Vector3 } from 'three';
import { type Air, CameraGuard, type Path } from './guard';

/** The near plane (m) with room around the camera, and beside something. The farther it lies, the finer the depth. */
const NEAR = { wide: 0.5, close: 0.1 };
const WIDE = 1.35;

export class Eye {
  readonly guard: CameraGuard;

  constructor(private readonly camera: PerspectiveCamera, private readonly air: Air) {
    this.guard = new CameraGuard(air, { room: 0.28, low: 0.5 });
  }

  /** The story has placed the camera: it steps aside if it would be in something. */
  keep(dt: number): void {
    this.guard.keep(this.camera.position, dt);
  }

  /** Every frame, once the camera is where it stays. */
  focus(): void {
    const { camera, air } = this;
    const { x, y, z } = camera.position;
    const near = y < air.groundHeight(x, z) + WIDE || air.blockedAt(x, y, z, WIDE) ? NEAR.close : NEAR.wide;
    if (camera.near === near) return;
    camera.near = near;
    camera.updateProjectionMatrix();
  }

  /** An open way for a glide, or null: then it is better to cut. */
  way(from: Vector3, to: Vector3): Path | null {
    return this.guard.route(from, to);
  }
}

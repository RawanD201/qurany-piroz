/**
 * Guided-mode camera: follows the shot's camera path (narrative/cameraPath.ts),
 * blends from wherever the camera is when a chapter starts, keeps above the
 * ground and outside walls, and adds a subtle hand-held drift (not with
 * reduced motion). The horizon always stays level.
 */
import { MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import type { ShotDef } from '../core/types';
import { easeInOutSine, lerp } from '../core/math';
import { worldNoise } from '../core/noise';
import type { StageLayout } from '../narrative/blocking';
import { createCameraSample, sampleCamera } from '../narrative/cameraPath';
import { hitsObstacle } from '../world/kit/ground';

export class CameraDirector {
  private readonly sample = createCameraSample();
  private readonly pos = new Vector3();
  private readonly look = new Vector3();
  private readonly blendPos = new Vector3();
  private readonly blendQuat = new Quaternion();
  private readonly targetQuat = new Quaternion();
  private blendFov = 50;
  private blendElapsed = 0;
  private blendDuration = 0;

  constructor(private readonly camera: PerspectiveCamera) {}

  blendFromCurrent(seconds: number): void {
    this.blendPos.copy(this.camera.position);
    this.blendQuat.copy(this.camera.quaternion);
    this.blendFov = this.camera.fov;
    this.blendElapsed = 0;
    this.blendDuration = seconds;
  }

  cancelBlend(): void {
    this.blendDuration = 0;
  }

  update(layout: StageLayout, shot: ShotDef, u: number, time: number, dt: number, reducedMotion: boolean): void {
    sampleCamera(layout, shot, u, this.sample);
    this.pos.fromArray(this.sample.pos);
    this.look.fromArray(this.sample.look);
    let fov = this.sample.fov;
    if (!reducedMotion) {
      const amp = 0.06;
      this.pos.x += worldNoise.noise(time * 0.13, 3.1) * amp;
      this.pos.y += worldNoise.noise(time * 0.11, 7.7) * amp * 0.6;
      this.look.x += worldNoise.noise(time * 0.07, 1.3) * amp * 2;
      this.look.y += worldNoise.noise(time * 0.09, 5.9) * amp;
    }
    keepClear(layout, this.pos);
    const cam = this.camera;
    cam.position.copy(this.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.look);
    if (this.blendDuration > 0) {
      this.blendElapsed += dt;
      const t = easeInOutSine(this.blendElapsed / this.blendDuration);
      this.targetQuat.copy(cam.quaternion);
      cam.position.lerpVectors(this.blendPos, this.pos, t);
      cam.quaternion.slerpQuaternions(this.blendQuat, this.targetQuat, t);
      fov = lerp(this.blendFov, fov, t);
      if (this.blendElapsed >= this.blendDuration) this.blendDuration = 0;
    }
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = MathUtils.clamp(fov, 20, 80);
      cam.updateProjectionMatrix();
    }
  }
}

/** Keep the camera above the ground and out of walls and other solids. */
export function keepClear(layout: StageLayout, p: Vector3): void {
  const floor = layout.ground(p.x, p.z) + 0.6;
  if (p.y < floor) p.y = floor;
  const solids = layout.solids;
  if (!solids) return;
  for (const o of solids) {
    if (!hitsObstacle(o, p.x, p.z, 0.25)) continue;
    // Push out along the shortest axis (boxes) or radially (circles).
    if (o.kind === 'circle') {
      const dx = p.x - o.x;
      const dz = p.z - o.z;
      const d = Math.hypot(dx, dz) || 1;
      const k = (o.r + 0.3) / d;
      p.x = o.x + dx * k;
      p.z = o.z + dz * k;
    } else {
      const c = Math.cos(o.yaw);
      const s = Math.sin(o.yaw);
      const dx = p.x - o.x;
      const dz = p.z - o.z;
      let lx = dx * c - dz * s;
      let lz = dx * s + dz * c;
      const px = o.halfX + 0.3 - Math.abs(lx);
      const pz = o.halfZ + 0.3 - Math.abs(lz);
      if (px < pz) lx = Math.sign(lx || 1) * (o.halfX + 0.3);
      else lz = Math.sign(lz || 1) * (o.halfZ + 0.3);
      p.x = o.x + lx * c + lz * s;
      p.z = o.z - lx * s + lz * c;
    }
  }
}

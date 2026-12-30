/**
 * Guided-mode camera: follows the shot's camera path (narrative/cameraPath.ts),
 * comes back to it from wherever the camera is on a way that touches nothing,
 * keeps above the ground and out of everything that stands on the stage, and
 * adds a subtle hand-held drift (not with reduced motion). The horizon always
 * stays level.
 */
import { MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import type { CameraGuard, Path } from '../controls/solid/guard';
import type { ShotDef } from '../core/types';
import { easeInOutSine, lerp } from '../core/math';
import { worldNoise } from '../core/noise';
import type { StageLayout } from '../narrative/blocking';
import { createCameraSample, sampleCamera } from '../narrative/cameraPath';
import type { Ways } from '../narrative/ways';

/** What the camera needs to know of the stage it is on (world/stages/BaseStage). */
export interface CameraStage {
  readonly layout: StageLayout;
  readonly guard: CameraGuard;
  waysOf(shot: ShotDef): Ways;
}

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
  private blendPath: Path | null = null;
  private readonly blendEnd = new Vector3();
  private shot: ShotDef | null = null;

  constructor(private readonly camera: PerspectiveCamera) {}

  blendFromCurrent(seconds: number): void {
    this.blendPos.copy(this.camera.position);
    this.blendQuat.copy(this.camera.quaternion);
    this.blendFov = this.camera.fov;
    this.blendElapsed = 0;
    this.blendDuration = seconds;
  }

  /** The camera is somewhere else now: no blend, and no looking back. */
  cancelBlend(): void {
    this.blendDuration = 0;
    this.shot = null;
  }

  update(stage: CameraStage, shot: ShotDef, u: number, time: number, dt: number, reducedMotion: boolean): void {
    const { guard } = stage;
    sampleCamera(stage.layout, shot, u, this.sample, stage.waysOf(shot));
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
    const cam = this.camera;
    // Another shot is a cut.
    if (shot !== this.shot) guard.reset();
    this.shot = shot;
    if (this.blendDuration > 0 && this.blendElapsed === 0) {
      this.blendEnd.copy(this.pos);
      this.blendPath = guard.route(this.blendPos, this.pos);
      // Where no way is open it cuts.
      if (!this.blendPath) this.blendDuration = 0;
    }
    cam.position.copy(this.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.look);
    if (this.blendDuration > 0) {
      this.blendElapsed += dt;
      const t = easeInOutSine(this.blendElapsed / this.blendDuration);
      this.targetQuat.copy(cam.quaternion);
      // The way found, moved along with where it leads.
      const p = this.blendPath!(t);
      cam.position.set(p.x + (this.pos.x - this.blendEnd.x) * t, p.y + (this.pos.y - this.blendEnd.y) * t, p.z + (this.pos.z - this.blendEnd.z) * t);
      cam.quaternion.slerpQuaternions(this.blendQuat, this.targetQuat, t);
      fov = lerp(this.blendFov, fov, t);
      if (this.blendElapsed >= this.blendDuration) this.blendDuration = 0;
    }
    guard.keep(cam.position, dt);
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = MathUtils.clamp(fov, 20, 80);
      cam.updateProjectionMatrix();
    }
  }
}

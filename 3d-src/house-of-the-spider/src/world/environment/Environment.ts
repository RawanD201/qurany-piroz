import * as THREE from 'three';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { Sky } from './Sky';
import { TimeOfDay } from './TimeOfDay';
import { fitShadowOffset } from '../../gfx/shadowOffset';

export interface EnvironmentOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
}

/**
 * Sky, lighting and fog. The key light's shadow frustum follows a focus chosen
 * by the App (around the web, or wider when the camera pulls back).
 */
export class Environment {
  readonly object = new THREE.Group();
  readonly timeOfDay: TimeOfDay;
  private readonly sky: Sky;
  private shadowsWanted = true;
  private quality: QualityProfile;
  private readonly shadowFocus = new THREE.Vector3(10, 60, 0);
  private shadowRadius = 140;

  constructor(private readonly opts: EnvironmentOptions) {
    this.object.name = 'Environment';
    this.quality = opts.quality;
    this.sky = new Sky(opts.shared.uTime);
    this.timeOfDay = new TimeOfDay(opts.shared, this.sky, opts.renderer);
    opts.scene.fog = this.timeOfDay.fog;
    const key = this.timeOfDay.keyLight;
    key.castShadow = opts.quality.shadows;
    key.shadow.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
    key.shadow.camera.near = 10;
    key.shadow.camera.far = 3200;
    this.object.add(this.sky.mesh, key, key.target, this.timeOfDay.hemi);
  }

  setShadowsEnabled(enabled: boolean): void {
    this.shadowsWanted = enabled;
    this.timeOfDay.keyLight.castShadow = enabled && this.quality.shadows;
  }

  /** Centre and radius (cm) of the area that receives sharp shadows. */
  setShadowFocus(center: THREE.Vector3, radius: number): void {
    this.shadowFocus.copy(center);
    this.shadowRadius = radius;
  }

  setQuality(q: QualityProfile): void {
    this.quality = q;
    const key = this.timeOfDay.keyLight;
    key.castShadow = this.shadowsWanted && q.shadows;
    if (key.shadow.mapSize.x !== q.shadowMapSize) {
      key.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      key.shadow.map?.dispose();
      key.shadow.map = null;
    }
  }

  update(ctx: FrameContext): void {
    this.timeOfDay.update(ctx.realDt);
    this.sky.update(ctx.camera);
    const key = this.timeOfDay.keyLight;
    // Snap the shadow focus to a coarse grid to avoid shimmering.
    const snap = Math.max(1, this.shadowRadius / 64);
    const fx = Math.round(this.shadowFocus.x / snap) * snap;
    const fy = Math.round(this.shadowFocus.y / snap) * snap;
    const fz = Math.round(this.shadowFocus.z / snap) * snap;
    key.target.position.set(fx, fy, fz);
    const dir = this.opts.shared.uSunDir.value;
    key.position.set(fx + dir.x * 1500, fy + Math.max(0.08, dir.y) * 1500, fz + dir.z * 1500);
    const cam = key.shadow.camera;
    const r = this.shadowRadius;
    if (cam.right !== r) {
      cam.left = -r;
      cam.right = r;
      cam.top = r;
      cam.bottom = -r;
      cam.updateProjectionMatrix();
    }
    fitShadowOffset(key.shadow);
  }

  dispose(): void {
    this.sky.dispose();
    this.timeOfDay.keyLight.shadow.map?.dispose();
    this.timeOfDay.keyLight.dispose();
    this.timeOfDay.hemi.dispose();
    this.object.removeFromParent();
  }
}

import * as THREE from 'three';
import type { FrameContext, IEnvironment, QualityProfile } from '../../core/types';
import { Sky } from '../../gfx/Sky';
import { fitShadowOffset } from '../../gfx/shadowOffset';
import { LightPool } from '../../story/LightPool';
import type { LandStage } from '../../story/LandStage';
import type { SharedUniforms } from '../sharedUniforms';
import { TimeOfDay } from './TimeOfDay';

export interface EnvironmentOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
}

/** Sky, lighting, haze and the small lights of fires; the lands themselves are in the Stages. */
export class Environment implements IEnvironment {
  readonly object = new THREE.Group();
  readonly timeOfDay: TimeOfDay;
  readonly sky: Sky;
  /** The small lights of fires, shared by everything. */
  lights: LightPool;
  private stage: LandStage | null = null;
  private quality: QualityProfile;
  private shadowsEnabled: boolean;
  private readonly focus = new THREE.Vector3();

  constructor(opts: EnvironmentOptions) {
    this.quality = opts.quality;
    this.object.name = 'Environment';
    this.sky = new Sky(opts.shared.uTime, opts.shared.uNoiseTex, opts.quality.level === 'high' ? 2 : opts.quality.level === 'medium' ? 1 : 0);
    this.timeOfDay = new TimeOfDay(opts.shared, this.sky, opts.renderer, opts.scene);
    this.lights = this.makeLights();
    this.object.add(this.sky.mesh, this.timeOfDay.keyLight, this.timeOfDay.keyLight.target, this.timeOfDay.hemiLight);
    this.shadowsEnabled = opts.quality.shadows;
    this.configureShadows();
  }

  private makeLights(): LightPool {
    const { level } = this.quality;
    const lights = new LightPool(level === 'low' ? 1 : level === 'medium' ? 3 : 4);
    this.object.add(lights.object);
    return lights;
  }

  setStage(stage: LandStage | null): void {
    this.stage = stage;
    if (stage) this.timeOfDay.stage = stage.id;
  }

  /** Height of the ground as it is drawn. */
  ground(x: number, z: number): number {
    return this.stage ? this.stage.ground(x, z) : 0;
  }

  private configureShadows(): void {
    const light = this.timeOfDay.keyLight;
    const enabled = this.shadowsEnabled && this.quality.shadows;
    light.castShadow = enabled;
    if (enabled) {
      const size = this.quality.shadowMapSize;
      if (light.shadow.mapSize.x !== size) {
        light.shadow.mapSize.set(size, size);
        light.shadow.map?.dispose();
        light.shadow.map = null;
      }
      const cam = light.shadow.camera;
      const half = this.quality.level === 'high' ? 110 : 80;
      cam.left = -half;
      cam.right = half;
      cam.top = half;
      cam.bottom = -half;
      cam.near = 10;
      cam.far = 1500;
      cam.updateProjectionMatrix();
      fitShadowOffset(light.shadow);
    }
  }

  setShadowsEnabled(enabled: boolean): void {
    this.shadowsEnabled = enabled;
    this.configureShadows();
  }

  update(ctx: FrameContext): void {
    this.timeOfDay.update(ctx.dt > 0 ? ctx.dt : ctx.realDt);
    this.sky.update(ctx.camera, ctx.reducedMotion);
    // Keep the shadow frustum centred slightly ahead of the camera, snapped to avoid shimmering.
    ctx.camera.getWorldDirection(this.focus);
    this.focus.y = 0;
    this.focus.normalize().multiplyScalar(40).add(ctx.camera.position);
    const snap = this.quality.level === 'high' ? 2 : 4;
    this.focus.set(Math.round(this.focus.x / snap) * snap, Math.round(this.focus.y / snap) * snap, Math.round(this.focus.z / snap) * snap);
    this.timeOfDay.placeKeyLight(this.focus);
    this.lights.begin();
    this.stage?.update(ctx.camera.position, 1 - Math.min(1, this.timeOfDay.daylight * 1.6));
  }

  setQuality(q: QualityProfile): void {
    const changed = q.level !== this.quality.level;
    this.quality = q;
    if (changed) {
      this.lights.dispose();
      this.lights = this.makeLights();
    }
    this.configureShadows();
  }

  dispose(): void {
    this.sky.dispose();
    this.lights.dispose();
    this.timeOfDay.keyLight.shadow.dispose();
    this.timeOfDay.keyLight.dispose();
    this.timeOfDay.hemiLight.dispose();
    this.object.removeFromParent();
  }
}

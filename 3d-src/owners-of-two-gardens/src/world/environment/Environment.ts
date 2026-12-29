import * as THREE from 'three';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { HeightGrid } from '../heightGrid';
import type { SharedUniforms } from '../sharedUniforms';
import { Sky } from './Sky';
import { Terrain } from './Terrain';
import { TimeOfDay } from './TimeOfDay';
import { Waterways } from './Waterways';
import { fitShadowOffset } from '../../gfx/shadowOffset';

export interface EnvironmentOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  detail: THREE.Texture;
  groundMap: THREE.Texture;
}

/**
 * Sky, lighting, fog, terrain and water. The key light's shadow frustum
 * follows a focus chosen by the App (the walker, or the estate when the
 * camera is far away).
 */
export class Environment {
  readonly object = new THREE.Group();
  readonly timeOfDay: TimeOfDay;
  readonly terrain: Terrain;
  readonly water: Waterways;
  private readonly sky: Sky;
  private shadowsWanted = true;
  private quality: QualityProfile;
  private readonly shadowFocus = new THREE.Vector3();
  private shadowRadius = 120;

  constructor(private readonly opts: EnvironmentOptions) {
    this.object.name = 'Environment';
    this.quality = opts.quality;
    this.sky = new Sky(opts.shared.uTime);
    this.timeOfDay = new TimeOfDay(opts.shared, this.sky, opts.renderer);
    opts.scene.fog = this.timeOfDay.fog;
    this.terrain = new Terrain({ shared: opts.shared, quality: opts.quality, detail: opts.detail, groundMap: opts.groundMap });
    this.water = new Waterways({ shared: opts.shared, grid: this.terrain.grid, quality: opts.quality });
    const key = this.timeOfDay.keyLight;
    key.castShadow = opts.quality.shadows;
    key.shadow.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
    key.shadow.camera.near = 10;
    key.shadow.camera.far = 2400;
    this.object.add(this.sky.mesh, this.terrain.mesh, this.water.object, key, key.target, this.timeOfDay.hemi);
  }

  get grid(): HeightGrid {
    return this.terrain.grid;
  }

  setShadowsEnabled(enabled: boolean): void {
    this.shadowsWanted = enabled;
    this.timeOfDay.keyLight.castShadow = enabled && this.quality.shadows;
  }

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
    this.water.update(ctx);
    const key = this.timeOfDay.keyLight;
    // Snap the shadow focus to a coarse grid to avoid shimmering.
    const snap = Math.max(1, this.shadowRadius / 64);
    const fx = Math.round(this.shadowFocus.x / snap) * snap;
    const fz = Math.round(this.shadowFocus.z / snap) * snap;
    key.target.position.set(fx, this.shadowFocus.y, fz);
    const dir = this.opts.shared.uSunDir.value;
    key.position.set(fx + dir.x * 1000, this.shadowFocus.y + Math.max(0.08, dir.y) * 1000, fz + dir.z * 1000);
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
    this.terrain.dispose();
    this.water.dispose();
    this.timeOfDay.keyLight.shadow.map?.dispose();
    this.timeOfDay.keyLight.dispose();
    this.timeOfDay.hemi.dispose();
    this.object.removeFromParent();
  }
}

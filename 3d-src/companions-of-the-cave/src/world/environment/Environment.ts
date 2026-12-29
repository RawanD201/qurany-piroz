import * as THREE from 'three';
import type { FrameContext, QualityProfile, TimeView } from '../../core/types';
import type { HeightGrid } from '../heightGrid';
import type { SharedUniforms } from '../sharedUniforms';
import { Atmosphere } from './Atmosphere';
import { Sky } from './Sky';
import { Terrain } from './Terrain';
import { Vegetation } from './Vegetation';
import { fitShadowOffset } from '../../gfx/shadowOffset';

export interface EnvironmentOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  scene: THREE.Scene;
  detail: THREE.Texture;
  pathMap: THREE.Texture;
  groundMap: THREE.Texture;
}

/**
 * Sky, lighting, fog, terrain and vegetation. The key light's shadow frustum
 * follows a focus chosen by the App (the walker, or the cave and its terrace).
 */
export class Environment {
  readonly object = new THREE.Group();
  readonly atmosphere: Atmosphere;
  readonly terrain: Terrain;
  readonly vegetation: Vegetation;
  private readonly sky: Sky;
  private shadowsWanted = true;
  private quality: QualityProfile;
  private readonly shadowFocus = new THREE.Vector3();
  private shadowRadius = 120;

  constructor(private readonly opts: EnvironmentOptions) {
    this.object.name = 'Environment';
    this.quality = opts.quality;
    this.sky = new Sky(opts.shared.uTime);
    this.atmosphere = new Atmosphere(opts.shared, this.sky);
    opts.scene.fog = this.atmosphere.fog;
    this.terrain = new Terrain({ shared: opts.shared, quality: opts.quality, detail: opts.detail, pathMap: opts.pathMap, groundMap: opts.groundMap });
    this.vegetation = new Vegetation({ shared: opts.shared, quality: opts.quality, grid: this.terrain.grid });
    const key = this.atmosphere.keyLight;
    key.castShadow = opts.quality.shadows;
    key.shadow.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
    key.shadow.camera.near = 10;
    key.shadow.camera.far = 2600;
    this.object.add(this.sky.mesh, this.terrain.mesh, this.vegetation.object, key, key.target, this.atmosphere.hemi);
  }

  get grid(): HeightGrid {
    return this.terrain.grid;
  }

  setShadowsEnabled(enabled: boolean): void {
    this.shadowsWanted = enabled;
    this.atmosphere.keyLight.castShadow = enabled && this.quality.shadows;
  }

  setShadowFocus(center: THREE.Vector3, radius: number): void {
    this.shadowFocus.copy(center);
    this.shadowRadius = radius;
  }

  setQuality(q: QualityProfile): void {
    this.quality = q;
    const key = this.atmosphere.keyLight;
    key.castShadow = this.shadowsWanted && q.shadows;
  }

  /** Keeps the sky dome centred on the camera that is about to render. */
  followCamera(camera: THREE.Camera): void {
    this.sky.update(camera);
  }

  update(ctx: FrameContext, tv: TimeView): void {
    this.atmosphere.update(tv, ctx.realDt);
    this.sky.update(ctx.camera);
    const key = this.atmosphere.keyLight;
    const snap = Math.max(1, this.shadowRadius / 64);
    const fx = Math.round(this.shadowFocus.x / snap) * snap;
    const fz = Math.round(this.shadowFocus.z / snap) * snap;
    key.target.position.set(fx, this.shadowFocus.y, fz);
    const dir = this.opts.shared.uSunDir.value;
    key.position.set(fx + dir.x * 1200, this.shadowFocus.y + dir.y * 1200, fz + dir.z * 1200);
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
    this.vegetation.dispose();
    this.atmosphere.keyLight.shadow.map?.dispose();
    this.atmosphere.keyLight.dispose();
    this.atmosphere.hemi.dispose();
    this.object.removeFromParent();
  }
}

import * as THREE from 'three';
import type { FrameContext, IEnvironment, QualityProfile } from '../../core/types';
import { Solids } from '../../controls/solid/solids';
import { Sky } from '../../gfx/Sky';
import type { SharedUniforms } from '../sharedUniforms';
import { City } from '../city/City';
import { cityFloor } from '../city/plan';
import { Camp } from './Camp';
import { Terrain, growthAt } from './Terrain';
import { TimeOfDay } from './TimeOfDay';
import { Vegetation } from './Vegetation';
import type { Model } from '../../figures/Company';
import type { FigureMaterials } from '../../figures/material';
import { fitShadowOffset } from '../../gfx/shadowOffset';
import { LightPool } from '../../story/LightPool';
import type { LandStage } from '../../story/LandStage';

export interface EnvironmentOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
}

/** Sky, lighting, haze, ground, plants, the camp and the city. */
export class Environment implements IEnvironment {
  readonly object = new THREE.Group();
  readonly timeOfDay: TimeOfDay;
  readonly sky: Sky;
  readonly terrain: Terrain;
  camp!: Camp;
  city!: City;
  plants!: Vegetation;
  /** What stands in Egypt and by its sea: houses, tents, trees, stones. */
  solids!: Solids;
  /** The small lights of fires, shared by everything. */
  lights!: LightPool;
  /** The land shown in place of Egypt and its sea. */
  private stage: LandStage | null = null;
  private quality: QualityProfile;
  private shadowsEnabled: boolean;
  private readonly focus = new THREE.Vector3();

  private cast: { people: readonly Model[]; materials: FigureMaterials } | null = null;
  private readonly shared: SharedUniforms;

  constructor(opts: EnvironmentOptions) {
    this.quality = opts.quality;
    this.shared = opts.shared;
    this.object.name = 'Environment';
    this.sky = new Sky(opts.shared.uTime, opts.shared.uNoiseTex, opts.quality.level === 'high' ? 2 : opts.quality.level === 'medium' ? 1 : 0);
    this.timeOfDay = new TimeOfDay(opts.shared, this.sky, opts.renderer, opts.scene);
    this.terrain = new Terrain(opts.shared, opts.quality);
    this.furnish();
    this.object.add(this.sky.mesh, this.terrain.mesh, this.timeOfDay.keyLight, this.timeOfDay.keyLight.target, this.timeOfDay.hemiLight);
    this.shadowsEnabled = opts.quality.shadows;
    this.configureShadows();
  }

  /** Everything that stands on the ground, at the present quality. */
  private furnish(): void {
    const { shared, quality } = this;
    const ground = (x: number, z: number): number => this.terrain.ground(x, z);
    this.lights = new LightPool(quality.level === 'low' ? 1 : quality.level === 'medium' ? 3 : 4);
    this.camp = new Camp(shared, quality, ground, this.lights);
    this.city = new City(shared, quality, ground);
    this.plants = new Vegetation(shared, quality, ground, growthAt);
    this.solids = new Solids((x, z) => cityFloor(ground(x, z), x, z), [...this.camp.solids, ...this.city.solids, ...this.plants.solids]);
    if (this.cast) this.city.populate(this.cast.people, this.cast.materials, this.solids);
    this.object.add(this.lights.object, this.camp.object, this.city.object, this.plants.object);
  }

  private clear(): void {
    this.lights.dispose();
    this.camp.dispose();
    this.city.dispose();
    this.plants.dispose();
  }

  /** Gives the city its people, once their models exist. */
  populate(people: readonly Model[], materials: FigureMaterials): void {
    this.cast = { people, materials };
    this.city.populate(people, materials, this.solids);
  }

  /** One of the signs: how red the river runs (0..1). */
  setRiver(red: number, seconds: number): void {
    this.city.river.setRed(red, seconds);
  }

  /** Shows one of the other lands, or (null) Egypt and the sea. */
  setStage(stage: LandStage | null): void {
    this.stage = stage;
    this.timeOfDay.land = stage !== null;
    const egypt = stage === null;
    this.terrain.mesh.visible = egypt;
    this.camp.object.visible = egypt;
    this.city.object.visible = egypt;
    this.plants.object.visible = egypt;
  }

  /** Height of the ground as it is drawn. */
  ground(x: number, z: number): number {
    return this.stage ? this.stage.ground(x, z) : this.terrain.ground(x, z);
  }

  get keyLight(): THREE.DirectionalLight {
    return this.timeOfDay.keyLight;
  }

  get pickables(): THREE.Object3D[] {
    return [...this.camp.pickables, ...this.city.pickables];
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

  /** 0..1 how deep the camera is inside the opened passage (set by the App each frame). */
  corridorFactor = 0;

  update(ctx: FrameContext): void {
    this.timeOfDay.update(ctx.dt > 0 ? ctx.dt : ctx.realDt, this.corridorFactor);
    this.sky.update(ctx.camera, ctx.reducedMotion);
    // Keep the shadow frustum centred slightly ahead of the camera, snapped to avoid shimmering.
    ctx.camera.getWorldDirection(this.focus);
    this.focus.y = 0;
    this.focus.normalize().multiplyScalar(40).add(ctx.camera.position);
    const snap = this.quality.level === 'high' ? 2 : 4;
    this.focus.set(Math.round(this.focus.x / snap) * snap, Math.round(this.focus.y / snap) * snap, Math.round(this.focus.z / snap) * snap);
    this.timeOfDay.placeKeyLight(this.focus);
    const night = 1 - Math.min(1, this.timeOfDay.daylight * 1.6);
    this.lights.begin();
    if (this.stage) {
      this.stage.update(ctx.camera.position);
      return;
    }
    this.camp.update(ctx.time, night, ctx.camera.position);
    this.city.update(ctx, night);
    this.plants.update(ctx);
  }

  /** The people of the city; after those whose places the story gives. */
  updateFolk(ctx: FrameContext): void {
    if (!this.stage) this.city.updateFolk(ctx);
  }

  setQuality(q: QualityProfile): void {
    const changed = q.level !== this.quality.level;
    this.quality = q;
    if (changed) {
      this.clear();
      this.terrain.setQuality(q);
      this.furnish();
      this.setStage(this.stage);
    }
    this.configureShadows();
  }

  dispose(): void {
    this.sky.dispose();
    this.terrain.dispose();
    this.clear();
    this.timeOfDay.keyLight.shadow.dispose();
    this.timeOfDay.keyLight.dispose();
    this.timeOfDay.hemiLight.dispose();
    this.object.removeFromParent();
  }
}

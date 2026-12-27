/** Which land is shown and which scene is played on it. Lands stay once they are made; scenes come and go. */
import { Group, type PerspectiveCamera } from 'three';
import type { ICollision } from '../core/modules';
import type { ChapterId, QualityProfile, StageId, SurfaceKind } from '../core/types';
import type { Environment } from '../world/environment/Environment';
import type { SharedUniforms } from '../world/sharedUniforms';
import type { Kit } from './Kit';
import { LandStage } from './LandStage';
import type { Scene } from './Scene';
import { SCENES } from './scenes';

export interface StagesOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  env: Environment;
  kit: Kit;
}

export class Stages implements ICollision {
  readonly object = new Group();
  /** Seconds the scene has been playing. */
  time = 0;
  private stageId: StageId | null = null;
  private sceneId: ChapterId | null = null;
  private playing: Scene | null = null;
  private quality: QualityProfile;
  private kit: Kit;
  private readonly lands = new Map<StageId, LandStage>();

  constructor(private readonly o: StagesOptions) {
    this.quality = o.quality;
    this.kit = o.kit;
    this.object.name = 'Story';
    this.object.add(o.kit.puffs.mesh);
  }

  get id(): StageId {
    return this.stageId ?? 'town';
  }

  get scene(): Scene | null {
    return this.playing;
  }

  private get land(): LandStage {
    return this.lands.get(this.id)!;
  }

  /** Goes to a land and begins a scene. True if anything had to be made for it. */
  enter(id: StageId, scene: ChapterId | null): boolean {
    let made = false;
    const moved = id !== this.stageId;
    if (moved || scene !== this.sceneId) {
      this.leave();
      if (!this.lands.has(id)) {
        const land = new LandStage(id, this.o.shared, this.quality);
        this.kit.connect(land.object);
        this.lands.set(id, land);
        this.object.add(land.object);
        made = true;
      }
      this.stageId = id;
      for (const [k, l] of this.lands) l.object.visible = k === id;
      this.o.env.setStage(this.land);
      const make = scene ? SCENES[scene] : undefined;
      this.sceneId = scene;
      if (make) {
        this.playing = make(this.kit, this.land);
        const { object } = this.playing;
        this.kit.connect(object);
        this.object.add(object);
        made = true;
      }
      this.land.obstacles = this.playing?.obstacles ?? [];
    }
    this.land.reset();
    this.kit.puffs.clear();
    if (moved) this.kit.prints.clear();
    this.time = 0;
    this.playing?.restart();
    return made;
  }

  private leave(): void {
    this.playing?.dispose();
    this.playing = null;
    this.sceneId = null;
  }

  update(dt: number, time: number, camera: PerspectiveCamera, night: number, unseen: boolean): void {
    this.time += dt;
    this.playing?.update({ t: this.time, dt, time, camera, night, unseen });
    this.kit.puffs.flush();
  }

  /** Everything is made anew at another level of quality. */
  setQuality(q: QualityProfile, kit: Kit): void {
    const [id, scene, t] = [this.id, this.sceneId, this.time];
    this.leave();
    for (const l of this.lands.values()) l.dispose();
    this.lands.clear();
    this.kit.puffs.mesh.removeFromParent();
    this.quality = q;
    this.kit = kit;
    this.object.add(kit.puffs.mesh);
    this.stageId = null;
    this.enter(id, scene);
    this.time = t;
  }

  // ---------------------------------------------------------------- ground under the camera and the walker

  /** Height for the camera. */
  height(x: number, z: number): number {
    return this.stageId ? this.land.floor(x, z) : 0;
  }

  groundHeight(x: number, z: number): number {
    return this.height(x, z);
  }

  isWalkable(x: number, z: number): boolean {
    return this.land.isWalkable(x, z);
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    return this.land.move(x, z, dx, dz, out);
  }

  nearestWalkable(x: number, z: number, out: { x: number; z: number }): { x: number; z: number } {
    return this.land.nearestWalkable(x, z, out);
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    return this.land.surfaceAt(x, z);
  }

  dispose(): void {
    this.leave();
    for (const l of this.lands.values()) l.dispose();
    this.lands.clear();
    this.object.removeFromParent();
  }
}

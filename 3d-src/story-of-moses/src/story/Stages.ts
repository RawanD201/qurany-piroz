/** Which land is shown and which scene is played on it. Lands stay once they are made; scenes come and go. */
import { Group, type PerspectiveCamera } from 'three';
import { present } from '../controls/solid/bodies';
import type { Air } from '../controls/solid/guard';
import type { ICollision } from '../core/modules';
import type { ChapterId, QualityProfile, StageId, SurfaceKind } from '../core/types';
import type { Environment } from '../world/environment/Environment';
import { cityFloor } from '../world/city/plan';
import { terrainHeight } from '../world/layout';
import type { SharedUniforms } from '../world/sharedUniforms';
import type { Kit } from './Kit';
import { LandStage } from './LandStage';
import type { CityHandle, Scene, Stage } from './Scene';
import { SCENES } from './scenes';
import type { LandId } from '../world/land/lands';

export interface StagesOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  env: Environment;
  kit: Kit;
  /** Walking in Egypt and through the sea. */
  egypt: ICollision;
}

export class Stages implements ICollision {
  readonly object = new Group();
  /** Seconds the scene has been playing. */
  time = 0;
  private stageId: StageId = 'egypt';
  private sceneId: ChapterId | null = null;
  private playing: Scene | null = null;
  private quality: QualityProfile;
  private kit: Kit;
  private readonly lands = new Map<LandId, LandStage>();
  private readonly egypt: Stage & { city: CityHandle };

  constructor(private readonly o: StagesOptions) {
    this.quality = o.quality;
    this.kit = o.kit;
    this.object.name = 'Story';
    this.object.add(o.kit.puffs.mesh);
    const { env } = o;
    this.egypt = {
      id: 'egypt',
      object: env.object,
      ground: (x, z) => env.terrain.ground(x, z),
      floor: (x, z) => cityFloor(env.terrain.ground(x, z), x, z),
      city: { folk: (on) => env.city.showFolk(on) },
    };
  }

  get id(): StageId {
    return this.stageId;
  }

  get onLand(): boolean {
    return this.stageId !== 'egypt';
  }

  get scene(): Scene | null {
    return this.playing;
  }

  private get land(): LandStage | null {
    return this.stageId === 'egypt' ? null : (this.lands.get(this.stageId) ?? null);
  }

  /** Goes to a land and begins a scene. True if anything had to be made for it. */
  enter(id: StageId, scene: ChapterId | null): boolean {
    let made = false;
    const moved = id !== this.stageId;
    if (moved || scene !== this.sceneId) {
      this.leave();
      if (id !== 'egypt' && !this.lands.has(id)) {
        const land = new LandStage(id, this.o.shared, this.quality);
        this.kit.connect(land.object);
        this.lands.set(id, land);
        this.object.add(land.object);
        made = true;
      }
      this.stageId = id;
      for (const [k, l] of this.lands) l.object.visible = k === id;
      this.o.env.setStage(this.land);
      this.egypt.city.folk(true);
      const make = scene ? SCENES[scene] : undefined;
      this.sceneId = scene;
      if (make) {
        this.playing = make(this.kit, this.land ?? this.egypt);
        this.kit.connect(this.playing.object);
        this.object.add(this.playing.object);
        this.playing.settle((this.land ?? this.o.env).solids);
        made = true;
      }
      if (this.land) this.land.things = this.playing?.things ?? null;
    }
    this.land?.setFall(0);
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
    const [id, scene, t] = [this.stageId, this.sceneId, this.time];
    this.leave();
    for (const l of this.lands.values()) l.dispose();
    this.lands.clear();
    this.kit.puffs.mesh.removeFromParent();
    this.quality = q;
    this.kit = kit;
    this.object.add(kit.puffs.mesh);
    this.stageId = 'egypt';
    this.enter(id, scene);
    this.time = t;
  }

  // ---------------------------------------------------------------- ground under the camera and the walker

  /** Height for the camera: the ground of the land that is shown. */
  height(x: number, z: number): number {
    return this.land ? this.land.ground(x, z) : terrainHeight(x, z);
  }

  /** Whether a body of radius `r` standing there (at height `y`, if not on the ground) would touch anything built, grown or set down. */
  hit(x: number, z: number, r: number, y?: number): boolean {
    return (this.land ?? this.o.env).solids.hit(x, z, r, y) || (this.playing?.things?.hit(x, z, r, y) ?? false);
  }

  /** The same for a ball in the air. */
  hitAt(x: number, y: number, z: number, r: number): boolean {
    return (this.land ?? this.o.env).solids.hitAt(x, y, z, r) || (this.playing?.things?.hitAt(x, y, z, r) ?? false);
  }

  /** And with people and animals. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.hitAt(x, y, z, r) || present.hitAt(x, y, z, r);
  }

  /** For the camera: the ground under it, or the paving of the city. */
  readonly air: Air = { blockedAt: (x, y, z, r) => this.blockedAt(x, y, z, r), groundHeight: (x, z) => (this.land ? this.land.ground(x, z) : cityFloor(terrainHeight(x, z), x, z)) };

  private get walk(): ICollision {
    return this.land ?? this.o.egypt;
  }

  groundHeight(x: number, z: number): number {
    return this.walk.groundHeight(x, z);
  }

  isWalkable(x: number, z: number): boolean {
    return this.walk.isWalkable(x, z);
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    return this.walk.move(x, z, dx, dz, out);
  }

  nearestWalkable(x: number, z: number, out: { x: number; z: number }): { x: number; z: number } {
    return this.walk.nearestWalkable(x, z, out);
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    return this.walk.surfaceAt(x, z);
  }

  dispose(): void {
    this.leave();
    for (const l of this.lands.values()) l.dispose();
    this.lands.clear();
    this.object.removeFromParent();
  }
}

/** For the tests: the whole story played without a picture, as src/app/App.ts plays it. */
import { PerspectiveCamera, Scene, Texture, TextureLoader, Vector3, type WebGLRenderer } from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { PlayerController } from '../src/controls/PlayerController';
import { present, visitor } from '../src/controls/solid/bodies';
import { Eye } from '../src/controls/solid/eye';
import type { Air } from '../src/controls/solid/guard';
import type { FrameContext, QualityLevel, WorldControl } from '../src/core/types';
import { personModels } from '../src/figures/Company';
import { Footprints } from '../src/figures/Footprints';
import { createFigureMaterials } from '../src/figures/material';
import { CameraRig } from '../src/narrative/CameraRig';
import { Director } from '../src/narrative/Director';
import { CHAPTERS } from '../src/narrative/chapters';
import { Kit } from '../src/story/Kit';
import { Stages } from '../src/story/Stages';
import { Crowd } from '../src/world/characters/Crowd';
import { Pursuers } from '../src/world/characters/Pursuers';
import { cityFloor } from '../src/world/city/plan';
import { Environment } from '../src/world/environment/Environment';
import { EYE_HEIGHT } from '../src/world/layout';
import { createSharedUniforms, kitUniforms } from '../src/world/sharedUniforms';
import { SeaController } from '../src/world/water/SeaController';

// Pictures need a browser; nothing here depends on them.
TextureLoader.prototype.load = () => new Texture() as Texture<HTMLImageElement>;

export interface Theatre {
  scene: Scene;
  camera: PerspectiveCamera;
  env: Environment;
  sea: SeaController;
  stages: Stages;
  crowd: Crowd;
  pursuers: Pursuers;
  rig: CameraRig;
  director: Director;
  eye: Eye;
  player: PlayerController;
  /** Where the story put the camera, before anything had to step aside. */
  put: Vector3;
  /** Whether a body standing there would touch anything built, grown or set down; and a ball in the air. */
  hit(x: number, z: number, r: number, y?: number): boolean;
  hitAt(x: number, y: number, z: number, r: number): boolean;
  /** The same with people and animals, and the ground. */
  air: Air;
  /** Height one stands at. */
  floor(x: number, z: number): number;
  /** One frame of the story. */
  step(dt: number): void;
  /** One frame of exploring: the visitor goes that way (`along` ahead, `beside` to the right). */
  walk(dt: number, along: number, beside?: number): void;
}

export function theatre(level: QualityLevel = 'low'): Theatre {
  const quality = { ...QUALITY_PROFILES[level], shadows: false };
  const shared = createSharedUniforms();
  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 16 / 9, 0.5, 30000);
  const env = new Environment({ shared, quality, renderer: { toneMappingExposure: 1 } as WebGLRenderer, scene });
  const sea = new SeaController(shared);
  const ground = (x: number, z: number): number => env.ground(x, z);
  const people = personModels(3, 1);
  const materials = createFigureMaterials(kitUniforms(shared));
  const prints = new Footprints(16, { uTime: shared.uTime, uSunDir: shared.uLightDir }, ground);
  env.populate(people, materials);
  const cast = { shared, quality, materials, prints, ground, people, getSeaState: () => sea.state, solid: (x: number, z: number, r: number, y: number): boolean => stages.hit(x, z, r, y) };
  const crowd = new Crowd(cast);
  const pursuers = new Pursuers(cast);
  crowd.t.heed(pursuers.t);
  const kit = new Kit({ shared, quality, prints, lights: env.lights, people, materials });
  const collision = new Collision(() => sea.state, (x, z, r): boolean => stages.hit(x, z, r));
  const stages: Stages = new Stages({ shared, quality, env, kit, egypt: collision });
  scene.add(env.object, stages.object);
  const floor = (x: number, z: number): number => (stages.onLand ? stages.height(x, z) : cityFloor(env.terrain.ground(x, z), x, z));
  const eye = new Eye(camera, stages.air);
  const put = new Vector3();
  let time = 0;
  let away = true;
  let unheard = false;
  let exploring = false;

  const advance = (dt: number): void => {
    camera.updateMatrixWorld(true);
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    present.begin();
    visitor.here = false;
    if (exploring) visitor.enter(player.position.x, player.position.y - EYE_HEIGHT, player.position.z);
    sea.update(dt, time);
    env.update(ctx);
    stages.update(dt, time, camera, 0, unheard);
    env.updateFolk(ctx);
    crowd.update(ctx);
    pursuers.update(ctx);
  };
  const world: WorldControl = {
    applySnapshot: (s) => {
      away = s.stage !== stages.id;
      stages.enter(s.stage, s.scene);
      env.timeOfDay.set(s.timeOfDay, 0);
      if (s.sea === 'open') sea.setOpen();
      else sea.setCalm();
      crowd.setFormation(s.crowd, true);
      pursuers.setFormation(s.pursuers, true);
    },
    runEvent: (e) => {
      if (e.type === 'seaOpen') sea.open(e.duration);
      else if (e.type === 'seaClose') sea.close(e.duration);
      else if (e.type === 'seaCalm') sea.setCalm();
      else if (e.type === 'seaOpenInstant') sea.setOpen();
      else if (e.type === 'crowd') crowd.setFormation(e.formation, e.instant);
      else if (e.type === 'pursuers') pursuers.setFormation(e.formation, e.instant);
    },
    pass: (seconds) => {
      unheard = true;
      for (let left = seconds; left > 1e-3; ) {
        const dt = Math.min(left, 0.15);
        time += dt;
        advance(dt);
        left -= dt;
      }
      unheard = false;
    },
    getFocus: (subject, out) => (subject === 'crowd' ? crowd.getFocus(out) : pursuers.getFocus(out)),
    groundHeight: (x, z) => stages.height(x, z),
  };
  const rig = new CameraRig({ groundHeight: (x, z) => stages.height(x, z), getFocus: world.getFocus, way: (a, b) => (away ? null : eye.way(a, b)) });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  const player = new PlayerController(camera, stages);
  const step = (dt: number): void => {
    exploring = false;
    time += dt;
    director.update(dt, camera);
    put.copy(camera.position);
    eye.keep(dt);
    eye.focus();
    advance(dt);
  };
  const walk = (dt: number, along: number, beside = 0): void => {
    exploring = true;
    time += dt;
    player.update(dt, { moveX: beside, moveY: along, run: false, lookYaw: 0, lookPitch: 0 });
    player.ensureValidPosition();
    eye.focus();
    advance(dt);
  };
  const hit = (x: number, z: number, r: number, y?: number): boolean => stages.hit(x, z, r, y);
  const hitAt = (x: number, y: number, z: number, r: number): boolean => stages.hitAt(x, y, z, r);
  return { hit, hitAt, air: stages.air, scene, floor, camera, env, sea, stages, crowd, pursuers, rig, director, eye, player, put, step, walk };
}

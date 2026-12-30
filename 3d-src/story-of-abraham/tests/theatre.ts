/** For the tests: the whole story played without a picture, as src/app/App.ts plays it. */
import { PerspectiveCamera, Scene, Texture, TextureLoader, Vector3, type WebGLRenderer } from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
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
import { Environment } from '../src/world/environment/Environment';
import { EYE_HEIGHT } from '../src/world/layout';
import { createSharedUniforms, kitUniforms } from '../src/world/sharedUniforms';

// Pictures need a browser; nothing here depends on them.
TextureLoader.prototype.load = () => new Texture() as Texture<HTMLImageElement>;

export interface Theatre {
  scene: Scene;
  camera: PerspectiveCamera;
  env: Environment;
  stages: Stages;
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
  const ground = (x: number, z: number): number => env.ground(x, z);
  const people = personModels(3, 1);
  const materials = createFigureMaterials(kitUniforms(shared));
  const prints = new Footprints(16, { uTime: shared.uTime, uSunDir: shared.uLightDir }, ground);
  const kit = new Kit({ shared, quality, prints, lights: env.lights, people, materials });
  const stages: Stages = new Stages({ shared, quality, env, kit });
  scene.add(env.object, stages.object);
  const floor = (x: number, z: number): number => stages.height(x, z);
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
    env.update(ctx);
    stages.update(dt, time, camera, 0, unheard);
  };
  const world: WorldControl = {
    applySnapshot: (s) => {
      away = s.stage !== stages.id;
      stages.enter(s.stage, s.scene);
      env.timeOfDay.set(s.timeOfDay, 0);
    },
    runEvent: () => {},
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
    groundHeight: (x, z) => stages.height(x, z),
  };
  const rig = new CameraRig({ groundHeight: (x, z) => stages.height(x, z), way: (a, b) => (away ? null : eye.way(a, b)) });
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
  return { hit, hitAt, air: stages.air, scene, floor, camera, env, stages, rig, director, eye, player, put, step, walk };
}

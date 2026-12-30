/** For the tests: both gardens without a renderer, stepped as the App steps them. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { Bodies } from '../src/controls/solid/bodies';
import { CameraGuard } from '../src/controls/solid/guard';
import { clamp01, easeInOutSine } from '../src/core/math';
import type { FrameContext, QualityLevel, WorldControl } from '../src/core/types';
import { CAMERA_ROOM, CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Characters } from '../src/world/characters/Characters';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Crops } from '../src/world/garden/Crops';
import { Palms } from '../src/world/garden/Palms';
import { Structures } from '../src/world/garden/Structures';
import { Vines } from '../src/world/garden/Vines';
import { buildHeightGrid } from '../src/world/heightGrid';
import { terrainHeight } from '../src/world/layout';
import { createSharedUniforms } from '../src/world/sharedUniforms';

export function stage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid(gridSpecFor(quality), terrainHeight);
  const blank = new THREE.Texture();
  const vines = new Vines({ shared, quality, grid, leafTexture: blank });
  const palms = new Palms({ shared, quality, grid, frondTexture: blank });
  const crops = new Crops({ shared, quality, grid, grainTexture: blank });
  const structures = new Structures({ shared, quality, grid, wallMap: blank, wallNormal: blank });
  const collision = new Collision(grid, () => shared.uRuin.value, quality.palmRows);
  const ground = (x: number, z: number): number => collision.groundHeight(x, z);
  const characters = new Characters(ground);
  for (const part of [vines, palms, crops, structures, characters]) collision.add(part.solids);
  const bodies = new Bodies();
  collision.bodies = bodies;
  const guard = new CameraGuard(collision, CAMERA_ROOM);
  const enter = (): void => {
    bodies.begin();
    characters.enter(bodies);
  };
  let blend = { from: 0, to: 0, t: 1, dur: 1 };
  const setRuin = (v: number): void => {
    shared.uRuin.value = v;
    blend = { from: v, to: v, t: 1, dur: 1 };
  };
  const world: WorldControl = {
    applySnapshot: (s) => {
      setRuin(s.ruin);
      characters.place('owner', s.owner);
      characters.place('companion', s.companion);
      characters.setWorkersVisible(s.workers);
      enter();
    },
    runEvent: (e) => {
      if (e.type === 'ruin') blend = { from: shared.uRuin.value, to: clamp01(e.value), t: 0, dur: Math.max(0.01, e.seconds) };
      else if (e.type === 'actor') characters.act(e.who, e);
      else if (e.type === 'workers') characters.setWorkersVisible(e.visible);
    },
    getFocus: (s, out) => characters.getFocus(s, out),
    groundHeight: ground,
  };
  const camera = new THREE.PerspectiveCamera(60, 1.6, 0.15, 9000);
  const rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => world.getFocus(s, out), guard });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  let time = 0;
  const step = (dt: number): void => {
    time += dt;
    director.update(dt, camera);
    guard.keep(camera.position, dt);
    if (blend.t < 1) {
      blend.t = Math.min(1, blend.t + dt / blend.dur);
      shared.uRuin.value = blend.from + (blend.to - blend.from) * easeInOutSine(blend.t);
    }
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    vines.update(ctx);
    characters.update(ctx);
    enter();
  };
  return { quality, shared, grid, ground, vines, palms, crops, structures, characters, collision, bodies, guard, world, camera, rig, director, setRuin, step };
}

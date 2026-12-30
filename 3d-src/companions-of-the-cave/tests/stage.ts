/** For the tests: the hill, the cave and the city without a renderer, stepped as the App steps them. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { Bodies } from '../src/controls/solid/bodies';
import { CameraGuard } from '../src/controls/solid/guard';
import type { FrameContext, QualityLevel, WorldControl, WorldSnapshot } from '../src/core/types';
import { CAMERA_ROOM, CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Dog } from '../src/world/cave/Dog';
import { Companions } from '../src/world/characters/Companions';
import { Crowd } from '../src/world/characters/Crowd';
import { City } from '../src/world/city/City';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { createSharedUniforms } from '../src/world/sharedUniforms';
import { TimeController } from '../src/world/time';

export function stage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid(gridSpecFor(quality));
  const terrain = (x: number, z: number): number => sampleGrid(grid, x, z);
  const vegetation = new Vegetation({ shared, quality, grid });
  const city = new City({ shared, grid, quality });
  const collision = new Collision(grid, () => shared.uYear.value);
  collision.add(vegetation.solids);
  collision.add(city.solids);
  const bodies = new Bodies();
  collision.bodies = bodies;
  const guard = new CameraGuard(collision, CAMERA_ROOM);
  const companions = new Companions(shared, (x, z) => collision.caveFloor(x, z) ?? terrain(x, z));
  const crowd = new Crowd(shared, quality.peopleCount, terrain, (x, z, r) => !collision.fits(x, z, r));
  const dog = new Dog(shared, { value: 0 });
  const clock = new TimeController();
  const setYear = (year: number): void => {
    shared.uYear.value = year;
  };
  const showYear = (): void => setYear(Math.max(-2, Math.min(400, clock.view().year)));
  const enter = (): void => {
    bodies.begin();
    companions.enter(bodies, dog.current === 'walking');
    crowd.enter(bodies);
  };
  const worldGround = (x: number, z: number, y?: number): number => (y === undefined ? (collision.caveFloor(x, z) ?? terrain(x, z)) : collision.floorUnder(x, y, z));
  const world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      clock.set(s.days);
      companions.set(s.companions, s.companionsU);
      dog.setState(s.dog);
      crowd.setState(s.crowd);
      showYear();
      enter();
    },
    runEvent: (e) => {
      if (e.type === 'time') clock.tweenTo(e.to, e.seconds, e.ease);
      else if (e.type === 'companions') companions.set(e.mode, e.u, e.toU, e.seconds);
      else if (e.type === 'dog') dog.setState(e.state);
      else if (e.type === 'crowd') crowd.setState(e.state);
    },
    getFocus: (subject, out) => (subject === 'dog' ? dog.getFocus(out) : companions.getFocus(out)),
    groundHeight: worldGround,
  };
  const camera = new THREE.PerspectiveCamera(60, 1.6, 0.08, 14000);
  const rig = new CameraRig({ groundHeight: worldGround, getFocus: (s, out) => world.getFocus(s, out), guard });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  let time = 0;
  const step = (dt: number): void => {
    time += dt;
    director.update(dt, camera);
    guard.keep(camera.position, dt);
    clock.update(dt);
    showYear();
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    companions.update(ctx);
    if (dog.current === 'walking') {
      dog.walkPos.copy(companions.dogPos);
      dog.walkYaw = companions.dogYaw;
    }
    dog.update(ctx);
    crowd.update(ctx);
    enter();
  };
  return { quality, shared, grid, terrain, worldGround, vegetation, city, collision, bodies, guard, companions, crowd, dog, world, camera, rig, director, step, setYear };
}

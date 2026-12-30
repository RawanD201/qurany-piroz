/** For the tests: the ruined town without a renderer, stepped as the App steps it. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { Bodies } from '../src/controls/solid/bodies';
import { CameraGuard } from '../src/controls/solid/guard';
import { clamp01, easeInOutSine, smooth01 } from '../src/core/math';
import type { FrameContext, QualityLevel, StorySnapshot, WorldControl } from '../src/core/types';
import { CAMERA_ROOM, CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Donkey } from '../src/world/characters/Donkey';
import { Traveller } from '../src/world/characters/Traveller';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { Provisions } from '../src/world/props/Provisions';
import { RuinedTown } from '../src/world/ruins/RuinedTown';
import { createFooting } from '../src/world/ruins/footing';
import { createSharedUniforms } from '../src/world/sharedUniforms';

// The donkey asks how high the window is, for the motes around it.
Object.assign(globalThis, { window: { innerHeight: 800 } });

export function stage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid(gridSpecFor(quality));
  const blank = new THREE.Texture();
  const groundAt = (x: number, z: number): number => sampleGrid(grid, x, z);
  const town = new RuinedTown({ shared, quality, stoneMap: blank, stoneNormal: blank, grid });
  const vegetation = new Vegetation({ shared, quality, grid });
  const traveller = new Traveller({ groundAt });
  const donkey = new Donkey({ groundAt });
  const provisions = new Provisions({ groundAt });
  const collision = new Collision(grid, quality.vegetationScale, createFooting(grid, town.mounds, town.solids));
  collision.add(town.solids);
  collision.add(vegetation.solids);
  const bodies = new Bodies();
  collision.bodies = bodies;
  const guard = new CameraGuard(collision, CAMERA_ROOM);
  let years = 0;
  let life = 0;
  let lapse: { t: number; dur: number; from: number } | null = null;
  let turn: { from: number; to: number; t: number; dur: number } | null = null;
  const show = (): void => {
    shared.uLife.value = life;
    vegetation.setYears(years / 100);
  };
  const enter = (): void => {
    bodies.begin();
    traveller.enter(bodies);
    donkey.enter(bodies);
  };
  const v = new THREE.Vector3();
  const world: WorldControl = {
    applySnapshot: (s: StorySnapshot) => {
      lapse = turn = null;
      traveller.setState(s.traveller, true);
      donkey.setState(s.donkey, true);
      if (s.donkey === 'arriving') {
        const f = traveller.getFocus(v);
        donkey.placeAt(f.x - Math.sin(traveller.yaw) * 2.4, f.z - Math.cos(traveller.yaw) * 2.4, traveller.yaw);
      }
      provisions.setVisible(s.provisions, true);
      years = s.years;
      life = s.life;
      show();
      enter();
    },
    runEvent: (e) => {
      if (e.type === 'traveller') traveller.setState(e.state);
      else if (e.type === 'donkey') donkey.setState(e.state);
      else if (e.type === 'provisions') provisions.setVisible(e.visible);
      else if (e.type === 'timelapse') lapse = { t: 0, dur: e.duration, from: years };
      else if (e.type === 'life') turn = { from: life, to: e.value, t: 0, dur: Math.max(0.01, e.seconds) };
    },
    getFocus: (s, out) => (s === 'traveller' ? traveller.getFocus(out) : s === 'donkey' ? donkey.getFocus(out) : provisions.getFocus(out)),
    groundHeight: groundAt,
  };
  const camera = new THREE.PerspectiveCamera(60, 1.6, 0.1, 14000);
  const rig = new CameraRig({ groundHeight: groundAt, getFocus: (s, out) => world.getFocus(s, out), guard });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  let time = 0;
  const step = (dt: number): void => {
    time += dt;
    director.update(dt, camera);
    guard.keep(camera.position, dt);
    if (lapse) {
      lapse.t += dt;
      const f = clamp01(lapse.t / lapse.dur);
      years = lapse.from + (100 - lapse.from) * easeInOutSine(f);
      life = (0.5 - 0.5 * Math.cos((lapse.t / 7) * Math.PI * 2)) * 0.42 * (1 - smooth01((f - 0.85) / 0.15));
      if (f > 0.12 && donkey.state === 'tethered') donkey.setState('fading');
      if (f >= 1) lapse = null;
    }
    if (turn) {
      turn.t += dt;
      life = turn.from + (turn.to - turn.from) * smooth01(turn.t / turn.dur);
      if (turn.t >= turn.dur) turn = null;
    }
    show();
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    traveller.update(ctx);
    donkey.leader = traveller.state === 'arriving' ? { x: traveller.getFocus(v).x, z: v.z, walking: traveller.walking } : null;
    donkey.update(ctx);
    provisions.update(ctx);
    enter();
  };
  /** The land as it is with so much life in it, after so many years. */
  const setLand = (l: number, y: number): void => {
    [life, years] = [l, y];
    show();
  };
  return { quality, shared, grid, groundAt, town, vegetation, traveller, donkey, provisions, collision, bodies, guard, world, camera, rig, director, step, setLand };
}

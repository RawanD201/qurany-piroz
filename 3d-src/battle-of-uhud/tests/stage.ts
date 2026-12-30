/** For the tests: the whole world as the app puts it together, only without a renderer. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { CameraGuard } from '../src/controls/solid/guard';
import { type Body, PERSON, type Shape } from '../src/controls/solid/throng';
import type { FrameContext, QualityLevel, TimelineEvent, WorldControl, WorldSnapshot } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { Director } from '../src/narrative/Director';
import { CHAPTERS } from '../src/narrative/chapters';
import { Forces } from '../src/world/characters/Forces';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, gridSpecFor, sampleGrid } from '../src/world/heightGrid';
import { LOCATIONS } from '../src/world/layout';
import { Settlements } from '../src/world/settlement/Settlements';
import { createSharedUniforms } from '../src/world/sharedUniforms';

export interface Somebody {
  who: string;
  x: number;
  z: number;
  /** Circles in a row along the way he faces: ahead of his middle, and how wide. */
  shape: Shape;
  heading: number;
}

export interface Mover extends Somebody {
  body: Body;
  /** Whether he is on his way somewhere. */
  going: boolean;
}

/** A horse with its rider, as it is modelled. */
const HORSE: Shape = [[-0.62, 0.38], [0.05, 0.4], [0.7, 0.34], [1.3, 0.28]];

export function createStage(level: QualityLevel = 'medium') {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid(gridSpecFor(quality));
  const ground = (x: number, z: number): number => sampleGrid(grid, x, z);
  const plants = new Vegetation({ shared, quality, grid });
  const settlements = new Settlements({ shared, quality, ground });
  const collision = new Collision(grid, quality, () => settlements.campVisible, () => settlements.memorialVisible);
  const forces = new Forces({ shared, quality, ground, walls: (x, z, r) => collision.solidAt(x, z, r) });
  collision.crowd = forces;
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.15, 16000);

  // As in App: what a snapshot and an event of the story do to the world.
  const world: WorldControl = {
    applySnapshot(s: WorldSnapshot) {
      settlements.setMemorial(s.memorial === 'shown');
      settlements.setCamp(s.quraysh !== 'hidden');
      forces.setBelievers(s.believers, true);
      forces.setWithdrawers(s.withdrawers);
      forces.setArchers(s.archers, true);
      forces.setQuraysh(s.quraysh, true);
      forces.setCavalry(s.cavalry, true);
    },
    runEvent(e: TimelineEvent) {
      if (e.type === 'believers') forces.setBelievers(e.formation, e.instant);
      else if (e.type === 'withdrawers') forces.setWithdrawers(e.formation);
      else if (e.type === 'archers') forces.setArchers(e.formation, e.instant);
      else if (e.type === 'quraysh') forces.setQuraysh(e.formation, e.instant);
      else if (e.type === 'cavalry') forces.setCavalry(e.formation, e.instant);
    },
    getFocus: (subject, out) => {
      if (subject === 'believers') return forces.focus(forces.believers, out, LOCATIONS.believers);
      if (subject === 'archers') return forces.focus(forces.archers, out, LOCATIONS.hill);
      return forces.focus(forces.cavalry, out, LOCATIONS.qurayshLine);
    },
    groundHeight: ground,
  };
  const rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => world.getFocus(s, out), guard: new CameraGuard(collision, { room: 0.6 }) });
  const director = new Director({ chapters: CHAPTERS, world, rig });

  let time = 0;
  /** Everything that moves, one step further; `free` while somebody walks about, otherwise the story leads. */
  const move = (dt: number, free = false): void => {
    time += dt;
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    if (!free) director.update(dt, camera);
    const eye = camera.position;
    forces.avoid(eye.y - ground(eye.x, eye.z) < 3.2 ? eye : null, free ? 0.35 : 0.7);
    forces.update(ctx);
  };

  /** Everyone who is shown, where he is drawn. */
  const people = (): Mover[] => {
    const out: Mover[] = [];
    for (const [who, c] of [['a believer', forces.believers], ['a withdrawer', forces.withdrawers], ['an archer', forces.archers], ['one of the Quraysh', forces.quraysh], ['a horseman', forces.cavalry]] as const) {
      for (const a of c.agents) if (a.visible && a.fade > 0.3) out.push({ who, x: a.x, z: a.z, heading: a.heading, shape: c === forces.cavalry ? HORSE : PERSON, body: a.body, going: a.seg < a.path.length && a.wait <= 0 });
    }
    return out;
  };
  return { quality, grid, ground, plants, settlements, forces, collision, camera, director, rig, world, move, people, standing: [settlements.object, plants.object] };
}

export type Stage = ReturnType<typeof createStage>;

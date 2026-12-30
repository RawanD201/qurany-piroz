/** For the tests: the whole world as the app puts it together, only without a renderer. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { CameraGuard } from '../src/controls/solid/guard';
import type { FrameContext, QualityLevel, TimelineEvent, WorldControl, WorldSnapshot } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { Director } from '../src/narrative/Director';
import { CHAPTERS } from '../src/narrative/chapters';
import { Army } from '../src/world/army/Army';
import { Camp } from '../src/world/army/Camp';
import { soldierAt } from '../src/world/army/formation';
import { Makkans } from '../src/world/characters/Makkans';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { EventController } from '../src/world/event';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { HALT_U } from '../src/world/layout';
import { Sanctuary } from '../src/world/sanctuary/Sanctuary';
import { createSharedUniforms } from '../src/world/sharedUniforms';

export interface Standing {
  x: number;
  z: number;
  /** Which block a soldier belongs to. */
  block: number;
}

export function createStage(level: QualityLevel = 'medium') {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid(gridSpecFor(quality));
  const blank = new THREE.Texture();
  const sanctuary = new Sanctuary({ shared, quality, wallMap: blank, wallNormal: blank });
  const camp = new Camp(grid);
  const plants = new Vegetation({ shared, quality, grid });
  const army = new Army({ shared, quality, grid });
  const collision = new Collision(grid, army, { vegetationScale: quality.vegetationScale, fires: camp.fires });
  const makkans = new Makkans({ shared, quality, grid, walls: (x, z, r) => collision.solidAt(x, z, r) });
  collision.crowd = makkans;
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.15, 14000);
  const ground = (x: number, z: number): number => sampleGrid(grid, x, z);
  const event = new EventController();

  // As in App: what a snapshot and an event of the story do to the world.
  const world: WorldControl = {
    applySnapshot(s: WorldSnapshot) {
      if (s.world === 'aftermath') event.setAftermath();
      else event.setBefore();
      army.setFormation(s.army, s.armyU !== undefined ? { headU: s.armyU, fromU: s.armyU, toU: s.armyU, seconds: 0.1 } : {});
      army.setKneel(s.kneel, true);
      makkans.setState(s.makkans, true);
    },
    runEvent(e: TimelineEvent) {
      if (e.type === 'army') army.setFormation(e.formation, { seconds: e.seconds, fromU: e.fromU, toU: e.toU });
      else if (e.type === 'kneel') army.setKneel(e.kneel);
      else if (e.type === 'makkans') makkans.setState(e.state, e.instant);
      else if (e.type === 'event') {
        army.setFormation('struck', { headU: HALT_U });
        event.play(e.from ?? 0);
      }
    },
    getFocus: (subject, out) => (subject === 'birds' ? out.set(600, 150, -300) : army.getFocus(subject, out)),
    groundHeight: ground,
  };
  const rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => world.getFocus(s, out), guard: new CameraGuard(collision, { room: 0.6 }) });
  const director = new Director({ chapters: CHAPTERS, world, rig });

  let time = 0;
  /** Everything that moves, one step further; `free` while somebody walks about, otherwise the story leads. */
  const move = (dt: number, free = false): void => {
    time += dt;
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    collision.tick();
    if (!free) director.update(dt, camera);
    const eye = camera.position;
    makkans.avoid(eye.y - ground(eye.x, eye.z) < 2.8 ? eye : null, free ? 0.35 : 0.7);
    army.visitor = free ? eye : null;
    event.update(dt);
    if (army.state === 'struck') {
      army.setEvent(event.state.time, event.state.settled);
      if (event.isAftermath && !event.isPlaying) army.setFormation('aftermath');
    }
    army.update(ctx);
    makkans.update(ctx);
  };

  const m = new THREE.Matrix4();
  /** Where the people of Makkah are drawn. */
  const people = (): Array<{ x: number; z: number }> => {
    const mesh = makkans.pickables[0] as THREE.InstancedMesh;
    const out: Array<{ x: number; z: number }> = [];
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      if (m.elements[5] > 0.1) out.push({ x: m.elements[12], z: m.elements[14] });
    }
    return out;
  };
  /** Where the shader puts the soldiers who are on their feet. */
  const soldiers = (only?: (block: number) => boolean): Standing[] => {
    const out: Standing[] = [];
    army.unitBoxes().forEach((b, block) => {
      if (only && !only(block)) return;
      const [c, s] = [Math.cos(b.rot), Math.sin(b.rot)];
      const since = army.unitSince(block);
      army.men[block].forEach((man, i) => {
        const at = soldierAt(man, army.runs[block][i], since);
        if (!at.fallen) out.push({ x: b.x - c * at.side + s * at.back, z: b.z + s * at.side + c * at.back, block });
      });
    });
    return out;
  };
  return { quality, grid, ground, camp, plants, army, makkans, collision, camera, director, rig, world, event, move, people, soldiers, standing: [sanctuary.object, camp.object, plants.object] };
}

export type Stage = ReturnType<typeof createStage>;

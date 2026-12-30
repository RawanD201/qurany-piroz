/** The whole world without a renderer, put together as the App does it, so that tests can play the story in it. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { everyone } from '../src/controls/solid/bodies';
import { PlayerController } from '../src/controls/PlayerController';
import type { FrameContext, QualityLevel, WorldControl, WorldSnapshot } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { CourtPalace } from '../src/world/architecture/CourtPalace';
import type { Materials } from '../src/world/architecture/materials';
import { ShebaPalace } from '../src/world/architecture/ShebaPalace';
import { Birds } from '../src/world/characters/Birds';
import { Crowds } from '../src/world/characters/Crowds';
import { Hoopoe, Letter } from '../src/world/characters/Hoopoe';
import { Queen } from '../src/world/characters/Queen';
import { SolomonLight } from '../src/world/characters/SolomonLight';
import { Throne } from '../src/world/characters/Throne';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { PLACES, PROCESSION_PATH, courtTerrain, locationAt, originX, shebaTerrain, walkHeight } from '../src/world/layout';
import { createSharedUniforms } from '../src/world/sharedUniforms';

const FREE_WORLD: WorldSnapshot = {
  timeOfDay: 'morning',
  throne: 'sheba',
  queen: 'enthroned',
  solomon: 'enthroned',
  hoopoe: 'sheba',
  letter: 'stand',
  sheba: 'daily',
  advisers: 'council',
  courtiers: 'hall',
  envoys: 'hidden',
  attendants: 'hidden',
  birds: 'scattered',
};

export function createStage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const plain = new THREE.MeshStandardMaterial();
  // The real materials paint their textures on a canvas; shapes need none.
  const materials = new Proxy({}, { get: () => plain }) as unknown as Materials;
  const grids = { sheba: buildHeightGrid(gridSpecFor(quality), shebaTerrain), court: buildHeightGrid(gridSpecFor(quality), courtTerrain) };
  const terrain = (x: number, z: number): number => sampleGrid(grids[locationAt(x)], x - originX(locationAt(x)), z);
  const ground = (x: number, z: number): number => walkHeight(x, z, terrain);
  const scene = new THREE.Scene();
  const throneAt = (anchor: { x: number; y: number; z: number }): Throne => new Throne({ shared, gold: plain, stone: plain, reflect: () => undefined, anchor, yaw: 0 });
  const palace = new ShebaPalace(materials, quality);
  const court = new CourtPalace(materials, quality);
  const shebaThrone = throneAt(PLACES.shebaThrone);
  const courtThrone = throneAt(PLACES.courtThrone);
  const queen = new Queen(shared, ground);
  const solomon = new SolomonLight();
  const hoopoe = new Hoopoe();
  const letter = new Letter();
  const crowds = new Crowds({ shared, ground });
  const birds = new Birds(shared);
  const vegetation = new Vegetation({ shared, quality, ground: terrain });
  scene.add(palace.object, court.object, shebaThrone.object, courtThrone.object, queen.object, solomon.object, hoopoe.object, letter.object, crowds.object, birds.object, vegetation.object);
  const people = everyone(crowds, queen, solomon, hoopoe, birds);
  const collision = new Collision({ atSheba: () => shebaThrone.isPresent, atCourt: () => courtThrone.isPresent }, terrain, [...palace.solids, ...court.solids, ...vegetation.solids], people);

  crowds.room = (x, z) => !collision.blocked(x, z, 0.4, 0.12);
  birds.room = (x, z, r) => collision.isFree(x, z, r, 0.24);

  hoopoe.onDrop = (at) => letter.setState('falling', at);
  letter.hoopoePoint = (out) => hoopoe.carryPoint(out);
  letter.handPoint = (out) => (queen.state === 'council' ? queen.leftHand(out) : queen.handsCenter(out));
  letter.handYaw = () => queen.yaw;
  queen.onPickUp = () => letter.setState('inHand');
  queen.attendantsHeld = () => crowds.attendantsHeld;
  crowds.attendantsLeader = () => (queen.processionU >= 0 ? { path: PROCESSION_PATH, u: queen.processionU, moving: queen.walking } : null);

  const setThrone = (state: WorldSnapshot['throne']): void => {
    shebaThrone.setPresent(state === 'sheba');
    courtThrone.setPresent(state !== 'sheba');
    courtThrone.setDisguised(state === 'courtDisguised', true);
  };
  const world: WorldControl = {
    applySnapshot: (s) => {
      setThrone(s.throne);
      queen.setState(s.queen, true);
      solomon.setState(s.solomon, true);
      hoopoe.setState(s.hoopoe);
      letter.setState(s.letter);
      for (const g of ['sheba', 'advisers', 'courtiers', 'envoys', 'attendants'] as const) crowds.setState(g, s[g]);
      birds.setState(s.birds);
    },
    runEvent: (e) => {
      if (e.type === 'queen') queen.setState(e.state, false);
      else if (e.type === 'solomon') solomon.setState(e.state, false);
      else if (e.type === 'hoopoe') hoopoe.setState(e.state);
      else if (e.type === 'letter') letter.setState(e.state);
      else if (e.type === 'group') {
        if (e.group === 'birds') birds.setState(e.state);
        else crowds.setState(e.group, e.state);
      } else if (e.type === 'throne') {
        if (e.action !== 'appear' && e.action !== 'disguise') shebaThrone.vanish(false);
        if (e.action === 'appear' || e.action === 'transfer') courtThrone.appear(false);
      }
    },
    getFocus: (subject, out) => (subject === 'queen' ? queen.focus(out) : subject === 'hoopoe' ? hoopoe.focus(out) : crowds.envoyFocus(out)),
    groundHeight: ground,
  };
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.1, 12000);
  const cuts = { n: 0 };
  const rig = new CameraRig({ groundHeight: ground, getFocus: world.getFocus, air: collision, onCut: () => cuts.n++ });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  const player = new PlayerController(camera, collision);
  let time = 0;
  /** Everything in the world moves on; the camera has been placed before. */
  const move = (dt: number): void => {
    time += dt;
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    for (const s of [shebaThrone, courtThrone, queen, solomon, hoopoe, letter, crowds, birds]) s.update(ctx);
  };
  /** With somebody on foot, before whom people stop. */
  const visit = (v: { x: number; z: number } | null): void => {
    crowds.visitor = queen.visitor = v;
  };
  const story = (dt: number): void => {
    director.update(dt, camera);
    move(dt);
  };
  return { quality, scene, palace, court, vegetation, shebaThrone, courtThrone, queen, solomon, hoopoe, letter, crowds, birds, collision, people, world, camera, rig, cuts, director, player, ground, terrain, move, story, visit, FREE_WORLD };
}
export type Stage = ReturnType<typeof createStage>;

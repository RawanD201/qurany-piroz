/** For the tests: the whole world without a renderer, stepped as the App steps it. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import type { FrameContext, QualityLevel, StormPhase, WorldControl } from '../src/core/types';
import { CameraGuard } from '../src/controls/solid/guard';
import { CAMERA_ROOM, CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Herd } from '../src/world/characters/Herd';
import { Townspeople } from '../src/world/characters/Townspeople';
import { LooseObjects } from '../src/world/effects/LooseObjects';
import { Traffic } from '../src/world/characters/traffic';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { createGround } from '../src/world/ground';
import { buildHeightGrid } from '../src/world/heightGrid';
import { Settlement } from '../src/world/settlement/Settlement';
import { createSharedUniforms } from '../src/world/sharedUniforms';
import { StormController } from '../src/world/storm';

export function stage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms(new THREE.DataTexture());
  const grid = buildHeightGrid(gridSpecFor(quality));
  const storm = new StormController();
  const settlement = new Settlement({ shared, quality, wallMap: new THREE.Texture(), wallNormal: new THREE.Texture(), grid });
  const plants = new Vegetation({ shared, quality, grid });
  const loose = new LooseObjects(shared, grid);
  const ground = createGround(grid, storm.state, settlement.heaps);
  const collision = new Collision(ground, settlement.fallenPieces, () => storm.isAftermath, () => storm.state.sand);
  collision.add([...settlement.solids, ...plants.solids, ...loose.solids]);
  const traffic = new Traffic(collision.hit);
  collision.bodies = traffic.bodies;
  const guard = new CameraGuard(collision, CAMERA_ROOM);
  const towns = new Townspeople({ shared, quality, ground, traffic });
  const herd = new Herd(level === 'low' ? 14 : 24, ground, traffic);
  storm.onPhase((phase: StormPhase) => {
    if (phase === 'arrival' && towns.formation !== 'hidden' && towns.formation !== 'sheltering') {
      towns.setFormation('sheltering');
      herd.setVisible(false);
    }
    if (phase === 'storm' || phase === 'abating' || phase === 'settling' || phase === 'done') {
      if (towns.formation !== 'hidden' && towns.formation !== 'sheltering') towns.setFormation('hidden', true);
      herd.setVisible(false);
    }
  });
  const world: WorldControl = {
    applySnapshot: (s) => {
      if (s.storm === 'calm') storm.setCalm();
      else if (s.storm === 'done') storm.setDone();
      else {
        storm.setTime(s.storm);
        if (s.stormPlaying) storm.play();
        else storm.pause();
      }
      sync();
      towns.setFormation(s.townspeople, true);
      herd.setVisible(s.herd);
    },
    runEvent: (e) => {
      if (e.type === 'townspeople') towns.setFormation(e.formation, e.instant);
      else if (e.type === 'herd') herd.setVisible(e.visible);
      else if (e.type === 'stormPlay') storm.play();
    },
    getFocus: (_s, out) => towns.getFocus(out),
    groundHeight: ground,
  };
  const camera = new THREE.PerspectiveCamera(60, 1.6, 0.3, 14000);
  const rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => world.getFocus(s, out), guard });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  let time = 0;
  const sync = (): void => {
    shared.uStormT.value = storm.state.time;
    shared.uDamage.value = storm.state.damage;
    shared.uStrip.value = storm.state.strip;
  };
  const step = (dt: number): void => {
    time += dt;
    director.update(dt, camera);
    guard.keep(camera.position, dt);
    storm.update(dt);
    sync();
    const at = camera.position;
    traffic.begin(at.x, at.z, at.y - ground(at.x, at.z));
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    towns.update(ctx);
    herd.update(ctx);
  };
  return { quality, shared, grid, storm, ground, settlement, plants, loose, towns, herd, collision, traffic, guard, world, camera, rig, director, step };
}

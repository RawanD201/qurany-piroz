/** For the tests: the whole world as the app puts it together, only without a renderer. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { CameraGuard } from '../src/controls/solid/guard';
import type { Body, Shape } from '../src/controls/solid/throng';
import type { FrameContext, FreeScene, QualityLevel, TimelineEvent, WorldControl, WorldSnapshot } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { Director } from '../src/narrative/Director';
import { CHAPTERS } from '../src/narrative/chapters';
import { Camp } from '../src/world/camp/Camp';
import { Herd } from '../src/world/characters/Camels';
import { Companions } from '../src/world/characters/Companions';
import { Envoys } from '../src/world/characters/Envoys';
import { ProphetLight } from '../src/world/characters/ProphetLight';
import { Column } from '../src/world/characters/column';
import { Crowd } from '../src/world/characters/crowd';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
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

const BASE: WorldSnapshot = { timeOfDay: 'afternoon', companions: 'camp', camels: 'camp', hady: 'grazing', camp: 'pitched', envoys: 'hidden', envoyParty: 'small', prophet: 'camp' };
/** As in App: the scenes that one can explore. */
export const SCENES: Readonly<Record<FreeScene, WorldSnapshot>> = {
  camp: BASE,
  pledge: { ...BASE, timeOfDay: 'golden', companions: 'pledge', prophet: 'tree' },
  treaty: { ...BASE, companions: 'treaty', envoys: 'atMeeting', envoyParty: 'suhayl', prophet: 'meeting' },
  evening: { ...BASE, timeOfDay: 'night' },
  empty: { ...BASE, timeOfDay: 'morning', companions: 'hidden', camels: 'hidden', hady: 'hidden', camp: 'none', prophet: 'hidden' },
};

export function createStage(level: QualityLevel = 'medium') {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid(gridSpecFor(quality));
  const ground = (x: number, z: number): number => sampleGrid(grid, x, z);
  const plants = new Vegetation({ shared, quality, grid });
  const camp = new Camp({ shared, quality, grid, hairMap: new THREE.Texture(), clothMap: new THREE.Texture() });
  const column = new Column();
  const collision = new Collision(grid, camp.tentList, (i) => camp.tentRaise(i), { vegetationScale: quality.vegetationScale, things: camp.things, pitched: () => camp.pitched });
  const prophet = new ProphetLight({ shared, grid, column });
  const walls = (x: number, z: number, r: number): boolean => collision.solidAt(x, z, r) || prophet.marks(x, z, r);
  const companions = new Companions({ shared, quality, grid, column, walls });
  const colLen = companions.columnLength;
  const camels = new Herd({
    shared, grid, column, count: quality.camelCount, garlanded: false, name: 'Camels', hotspot: 'camels',
    ranks: [12, colLen + 6], laterals: [-2.8, 2.8, -3.6, 3.6], riders: 0.35, walls,
  });
  const hady = new Herd({
    shared, grid, column, count: quality.hadyCount, garlanded: true, name: 'Hady', hotspot: 'hady',
    ranks: [16, 16 + quality.hadyCount * 1.6], laterals: [-5.2, 5.2, -6.6, 6.6], riders: 0, walls,
  });
  const envoys = new Envoys({ shared, grid });
  const crowd = new Crowd(walls, [companions, camels, hady, envoys]);
  collision.crowd = crowd;
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.15, 16000);

  // As in App: what a snapshot and an event of the story do to the world.
  const world: WorldControl = {
    applySnapshot(s: WorldSnapshot) {
      column.start(Companions.isColumn(s.companions) ? s.companions : null, s.columnTime ?? 0);
      camp.setState(s.camp, true);
      companions.setFormation(s.companions, true);
      camels.setCamelFormation(s.camels, true);
      hady.setHadyState(s.hady, true);
      envoys.hideAll();
      if (s.envoys !== 'hidden') envoys.setState(s.envoys, s.envoyParty);
      prophet.setState(s.prophet, true);
    },
    runEvent(e: TimelineEvent) {
      if (e.type === 'companions') {
        if (Companions.isColumn(e.formation)) column.start(e.formation, 0);
        companions.setFormation(e.formation, e.instant);
      } else if (e.type === 'camels') camels.setCamelFormation(e.formation, e.instant);
      else if (e.type === 'hady') hady.setHadyState(e.state, e.instant);
      else if (e.type === 'camp') camp.setState(e.state);
      else if (e.type === 'envoys') envoys.setState(e.state, e.party);
      else if (e.type === 'prophet') prophet.setState(e.state);
    },
    getFocus: (subject, out) => (subject === 'column' ? companions : subject === 'envoys' ? envoys : prophet).getFocus(out),
    groundHeight: ground,
  };
  const rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => world.getFocus(s, out), guard: new CameraGuard(collision, { room: 0.6 }) });
  const director = new Director({ chapters: CHAPTERS, world, rig });

  let time = 0;
  /** Everything that moves, one step further; `free` while somebody walks about, otherwise the story leads. */
  const move = (dt: number, free = false): void => {
    time += dt;
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: false };
    column.update(dt);
    if (!free) director.update(dt, camera);
    const eye = camera.position;
    crowd.avoid(eye.y - ground(eye.x, eye.z) < 3.2 ? eye : null, free ? 0.35 : 0.7);
    camp.update(ctx);
    crowd.update(ctx);
    prophet.update(ctx);
  };

  /** Everyone who is shown, where he is drawn. */
  const people = (): Mover[] => {
    const out: Mover[] = [];
    for (const [who, list] of [['a companion', companions.shown()], ['a camel', camels.shown()], ['a camel of the sacrifice', hady.shown()], ['an envoy', envoys.shown()]] as const) {
      for (const m of list) out.push({ who, x: m.body.x, z: m.body.z, heading: m.body.yaw, shape: m.body.shape, body: m.body, going: 'wait' in m && m.mode === 'walk' && m.wait <= 0 });
    }
    return out;
  };
  return { quality, grid, ground, plants, camp, column, companions, camels, hady, envoys, crowd, collision, camera, director, rig, world, move, people, standing: [camp.object, plants.object] };
}

export type Stage = ReturnType<typeof createStage>;

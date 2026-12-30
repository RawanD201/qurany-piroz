/** The whole world without a renderer: what stands there, everybody who moves, and the story's camera. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { CameraGuard } from '../src/controls/solid/guard';
import { Throng } from '../src/controls/solid/throng';
import type { FrameContext, QualityLevel, TimelineEvent, WorldSnapshot } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Procession } from '../src/world/characters/Procession';
import { Townspeople } from '../src/world/characters/Townspeople';
import { DestructionController, ruinHeight } from '../src/world/destruction';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { Settlement } from '../src/world/settlement/Settlement';
import { createRuinTexture, createSharedUniforms } from '../src/world/sharedUniforms';

export function buildStage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms(createRuinTexture());
  const grid = buildHeightGrid(gridSpecFor(quality));
  const map = new THREE.Texture();
  const settlement = new Settlement({ shared, quality, wallMap: map, wallNormal: map, fineMap: map, fineNormal: map, envMap: null, grid });
  const plants = new Vegetation({ shared, quality, grid });
  const destruction = new DestructionController();
  const throng = new Throng();
  const collision = new Collision(grid, () => destruction.isAftermath, [...settlement.solids, ...plants.solids], throng, () => destruction.state.ruin);
  collision.visitor = throng.add([[0, 0.3]]);
  const towns = new Townspeople({ shared, quality, grid, throng, walls: collision.hit });
  const procession = new Procession({ shared, grid, envMap: null, throng });
  const ground = (x: number, z: number): number => sampleGrid(grid, x, z) + ruinHeight(x, z, destruction.state.ruin);

  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.1, 14000);
  let time = 0;
  const world = {
    applySnapshot: (s: WorldSnapshot) => {
      if (s.settlement === 'aftermath') destruction.setAftermath();
      else destruction.setIntact();
      procession.setState(s.procession);
      towns.setFormation(s.townspeople, true);
    },
    runEvent: (e: TimelineEvent) => {
      if (e.type === 'townspeople') towns.setFormation(e.formation, e.instant);
      else if (e.type === 'procession') procession.setState(e.state);
      else if (e.type === 'destroy') destruction.play(e.duration);
      else if (e.type === 'settlement') world.applySnapshot({ timeOfDay: 'morning', settlement: e.state, townspeople: towns.formation, procession: procession.current, perspectives: false });
    },
    getFocus: (subject: string, out: THREE.Vector3) => (subject === 'procession' ? procession.getFocus(out) : towns.getFocus(subject === 'admirers' || subject === 'knowledgeable' ? subject : 'all', out)),
    groundHeight: ground,
  };
  const rig = new CameraRig({ groundHeight: ground, getFocus: world.getFocus, guard: new CameraGuard(collision, { room: 0.5, low: 0.8 }) });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  /** Everybody moves on by one frame. */
  const move = (dt: number, visitor: { x: number; z: number } | null = null): void => {
    time += dt;
    destruction.update(dt);
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: rig.reducedMotion };
    settlement.update(ctx, destruction.state, 1);
    towns.ruin = destruction.state.ruin;
    towns.update(ctx);
    procession.update(ctx, 1, visitor);
  };
  /** One frame of the story, in the order in which the app does it. */
  const frame = (dt: number): void => {
    director.update(dt, camera);
    move(dt);
  };
  return { quality, ground, plants, settlement, throng, collision, towns, procession, destruction, world, camera, rig, director, frame, move };
}

export type Stage = ReturnType<typeof buildStage>;

export interface Seen {
  name: string;
  x: number;
  z: number;
  r: number;
}

/** Everybody who can be seen now, by the places at which they are drawn; the litter as a row of three circles. */
export function seen({ towns, procession }: Stage): Seen[] {
  const all: Seen[] = [];
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const read = (root: THREE.Object3D, mesh: string, name: string, r: number, parts: readonly number[] = [0]): void => {
    if (!root.visible) return;
    root.traverse((o) => {
      if (!(o instanceof THREE.InstancedMesh) || (o.material as THREE.Material).name !== mesh) return;
      if (name !== 'person' && name !== 'member' && o.name !== name) return;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        const size = m.getMaxScaleOnAxis();
        if (size < 0.1) continue;
        for (const z of parts) {
          p.set(0, 0, z).applyMatrix4(m);
          all.push({ name: `${name} ${i}`, x: p.x, z: p.z, r: r * size });
        }
      }
    });
  };
  read(towns.object, 'Townspeople', 'person', 0.3);
  read(procession.object, 'ProcessionFigures', 'member', 0.3);
  read(procession.object, 'ProcessionCloth', 'Chests', 0.5);
  read(procession.object, 'ProcessionCloth', 'Litter', 0.95, [-1.1, 0, 1.1]);
  return all;
}

/** Those who stand in one another, deeper than `depth`. */
export function overlaps(all: readonly Seen[], depth: number): Array<[Seen, Seen, number]> {
  const out: Array<[Seen, Seen, number]> = [];
  all.forEach((a, i) => {
    for (let j = i + 1; j < all.length; j++) {
      const b = all[j];
      if (Math.abs(a.x - b.x) > 2 || Math.abs(a.z - b.z) > 2 || a.name === b.name) continue;
      const deep = a.r + b.r - Math.hypot(a.x - b.x, a.z - b.z);
      if (deep > depth) out.push([a, b, deep]);
    }
  });
  return out;
}

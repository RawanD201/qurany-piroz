/** The whole world without a renderer: what stands there, everybody who moves, and the story's camera. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { CameraGuard } from '../src/controls/solid/guard';
import { Throng } from '../src/controls/solid/throng';
import type { FrameContext, QualityLevel, TimelineEvent, WorldSnapshot } from '../src/core/types';
import { personModels } from '../src/figures/Company';
import { Footprints } from '../src/figures/Footprints';
import { createFigureMaterials } from '../src/figures/material';
import { CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Herd } from '../src/world/characters/Herd';
import { Household } from '../src/world/characters/Household';
import { Messengers } from '../src/world/characters/Messengers';
import { Townspeople } from '../src/world/characters/Townspeople';
import { DestructionController } from '../src/world/destruction';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { Plate } from '../src/world/settlement/Plate';
import { Settlement } from '../src/world/settlement/Settlement';
import { createRuinTexture, createSharedUniforms } from '../src/world/sharedUniforms';

/** What stands there. */
export function buildScene(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms(createRuinTexture());
  const grid = buildHeightGrid(gridSpecFor(quality));
  const settlement = new Settlement({ shared, quality, grid });
  const plate = new Plate({ shared, quality, grid });
  const plants = new Vegetation({ shared, quality, grid, info: new THREE.Texture(), groundMap: new THREE.Texture() });
  const destruction = new DestructionController();
  const throng = new Throng();
  const collision = new Collision(
    grid,
    () => destruction.isAftermath,
    { standing: [...settlement.solids, ...plants.solids], after: [...settlement.solidsAfter, ...plate.solidsAfter, ...plants.solidsAfter] },
    throng,
    () => destruction.state.ruin,
  );
  collision.visitor = throng.add([[0, 0.3]]);
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.1, 14000);
  const show = (ctx: FrameContext): void => {
    const d = destruction.state;
    plate.update(d, destruction.length);
    plants.update(ctx);
    plants.setRuin(d.ruin);
    settlement.update(ctx, d, 1, 0);
  };
  /** Shows what is there when seen from a place. */
  const still = (x: number, z: number): void => {
    camera.position.set(x, collision.groundHeight(x, z) + 1.65, z);
    show({ dt: 0, time: 0, realDt: 0, camera, reducedMotion: false });
  };
  return { quality, shared, grid, settlement, plate, plants, destruction, throng, collision, camera, show, still };
}

export function buildStage(level: QualityLevel) {
  const scene = buildScene(level);
  const { quality, shared, grid, plate, destruction, throng, collision, camera } = scene;
  const materials = createFigureMaterials(shared);
  const prints = new Footprints(16, shared, (x, z) => sampleGrid(grid, x, z), () => 0);
  // Shapes as rough as can be: only their places are looked at.
  const models = personModels(4.6, 1);
  const figures = { shared, quality, grid, materials, prints, throng };
  const towns = new Townspeople({ ...figures, models, walls: collision.hit });
  const household = new Household({ ...figures, models });
  const herd = new Herd({ ...figures, walls: collision.hit });
  const messengers = new Messengers({ shared, grid });
  const ground = (x: number, z: number): number => collision.groundHeight(x, z);

  let time = 0;
  const grazing = (): boolean => destruction.state.phase === 'none' && (towns.formation === 'daily' || towns.formation === 'assembly');
  const world = {
    applySnapshot: (s: WorldSnapshot) => {
      if (s.settlement === 'aftermath') destruction.setAftermath();
      else destruction.setIntact();
      herd.setPresent(s.settlement === 'intact' && (s.townspeople === 'daily' || s.townspeople === 'assembly'));
      towns.setFormation(s.townspeople, true);
      household.setFormation(s.household, true);
      household.setWife(s.wife);
      messengers.setState(s.messengers);
    },
    runEvent: (e: TimelineEvent) => {
      if (e.type === 'townspeople') towns.setFormation(e.formation, e.instant);
      else if (e.type === 'household') household.setFormation(e.formation, e.instant);
      else if (e.type === 'wife') household.setWife(e.state);
      else if (e.type === 'messengers') messengers.setState(e.state);
      else if (e.type === 'destroy') {
        towns.setFormation('hidden', true);
        household.setWife('hidden');
        destruction.play(e.duration);
      }
    },
    pass: (seconds: number) => {
      for (let left = seconds; left > 1e-3; left -= 0.15) move(Math.min(left, 0.15));
    },
    getFocus: (subject: string, out: THREE.Vector3) => (subject === 'crowd' ? towns.getFocus(out) : subject === 'household' ? household.getFocus(out) : messengers.getFocus(out)),
    groundHeight: ground,
  };
  const rig = new CameraRig({ groundHeight: ground, getFocus: world.getFocus, guard: new CameraGuard(collision, { room: 0.5, low: 0.8 }) });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  /** Everybody moves on by one frame. */
  const move = (dt: number, visitor: { x: number; z: number } | null = null): void => {
    time += dt;
    destruction.update(dt);
    plate.update(destruction.state, destruction.length);
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: rig.reducedMotion };
    herd.update(ctx, grazing());
    towns.update(ctx);
    household.update(ctx, visitor);
    messengers.update(ctx);
  };
  /** One frame of the story, in the order in which the app does it. */
  const frame = (dt: number): void => {
    director.update(dt, camera);
    move(dt);
  };
  return { ...scene, ground, towns, household, herd, world, rig, director, frame, move };
}

export type Stage = ReturnType<typeof buildStage>;

export interface Seen {
  name: string;
  x: number;
  z: number;
  r: number;
}

interface Figure {
  w: { x: number; z: number; yaw: number; scale: number };
}
/** Everybody who can be seen now, by the places at which they are drawn; animals as three circles in a row. */
export function seen({ towns, household, herd }: Stage): Seen[] {
  const all: Seen[] = [];
  const one = (name: string, { w }: Figure, parts: ReadonlyArray<readonly [number, number]> = [[0, 0.3]]): void => {
    for (const [ahead, r] of parts) all.push({ name, x: w.x + Math.sin(w.yaw) * ahead * w.scale, z: w.z + Math.cos(w.yaw) * ahead * w.scale, r: r * w.scale });
  };
  // Drawn figures are left out where nobody looks: read who is about from those who place them.
  const t = towns as unknown as { people: Array<Figure & { visible: boolean }> };
  t.people.forEach((p, i) => p.visible && one(`person ${i}`, p));
  const h = household as unknown as { walkers: Figure['w'][]; wifeWalker: Figure['w']; present(i: number): boolean };
  h.walkers.forEach((w, i) => h.present(i) && one(`household ${i}`, { w }));
  if (household.wife !== 'hidden') one('who stayed', { w: h.wifeWalker });
  const b = herd as unknown as { beasts: Array<Figure & { model: number }> };
  if (herd.object.visible) b.beasts.forEach((p, i) => one(`${['sheep', 'goat', 'donkey'][p.model]} ${i}`, p, p.model === 2 ? [[-0.46, 0.2], [0, 0.22], [0.5, 0.16]] : [[-0.28, 0.2], [0.05, 0.22], [0.42, 0.13]]));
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

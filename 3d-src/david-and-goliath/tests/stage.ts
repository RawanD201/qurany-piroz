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
import { Cast } from '../src/world/characters/Cast';
import { Vegetation } from '../src/world/environment/Vegetation';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { WALK_BOUNDS } from '../src/world/layout';
import { Camps } from '../src/world/settlement/Camps';
import { Settlement } from '../src/world/settlement/Settlement';
import { createSharedUniforms } from '../src/world/sharedUniforms';

export function buildStage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const grid = buildHeightGrid({ spacing: 5, x: { min: WALK_BOUNDS.minX, max: WALK_BOUNDS.maxX }, z: { min: WALK_BOUNDS.minZ, max: WALK_BOUNDS.maxZ }, growth: 1.1, extent: 4000 });
  const ground = (x: number, z: number): number => sampleGrid(grid, x, z);
  const cloth = new THREE.Texture();
  const plants = new Vegetation({ shared, quality, grid });
  const settlement = new Settlement({ shared, quality, wallMap: cloth, wallNormal: cloth, grid });
  const camps = new Camps({ shared, grid, cloth });
  const throng = new Throng();
  const collision = new Collision(grid, plants.solids, throng);
  collision.visitor = throng.add([[0, 0.3]]);
  const cast = new Cast({ shared, quality, ground, cloth, platformTop: Settlement.platformTop(grid), throng, walls: collision.hit });

  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.1, 14000);
  let time = 0;
  let falls = Infinity;
  const world = {
    applySnapshot: (s: WorldSnapshot) => {
      falls = Infinity;
      cast.apply(s);
    },
    runEvent: (e: TimelineEvent) => {
      if (e.type === 'confrontation') falls = time + 2.6;
      else cast.run(e);
    },
    getFocus: cast.getFocus.bind(cast),
    groundHeight: ground,
  };
  const rig = new CameraRig({ groundHeight: ground, getFocus: world.getFocus, guard: new CameraGuard(collision, { room: 0.5, low: 0.8 }) });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  /** One frame of the story, in the order in which the app does it. */
  const frame = (dt: number): void => {
    time += dt;
    director.update(dt, camera);
    if (time >= falls) {
      falls = Infinity;
      cast.jalutFalls();
    }
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion: rig.reducedMotion };
    cast.update(ctx);
  };
  return { quality, ground, plants, settlement, camps, throng, collision, cast, camera, rig, director, frame };
}

export type Stage = ReturnType<typeof buildStage>;

export interface Seen {
  name: string;
  x: number;
  z: number;
  r: number;
}

/** Everybody who can be seen now. */
export function seen({ cast }: Stage): Seen[] {
  const all: Seen[] = [];
  for (const [name, crowd] of [['towns', cast.towns], ['army', cast.talutArmy], ['Talut', cast.talut], ['hosts', cast.jalutArmy], ['Jalut', cast.jalut]] as const) {
    crowd.agents.forEach((a, i) => {
      if (a.fade > 0.3) all.push({ name: `${name} ${i}`, x: a.x, z: a.z, r: 0.3 * a.scale });
    });
  }
  return all;
}

/** Those who stand in one another, deeper than `depth`. */
export function overlaps(all: readonly Seen[], depth: number): Array<[Seen, Seen, number]> {
  const cells = new Map<number, Seen[]>();
  const key = (x: number, z: number): number => (Math.floor(x / 2) + 4096) * 8192 + Math.floor(z / 2) + 4096;
  const out: Array<[Seen, Seen, number]> = [];
  for (const a of all) {
    for (const dx of [-2, 0, 2]) {
      for (const dz of [-2, 0, 2]) {
        for (const b of cells.get(key(a.x + dx, a.z + dz)) ?? []) {
          const deep = a.r + b.r - Math.hypot(a.x - b.x, a.z - b.z);
          if (deep > depth) out.push([a, b, deep]);
        }
      }
    }
    const k = key(a.x, a.z);
    const list = cells.get(k);
    if (list) list.push(a);
    else cells.set(k, [a]);
  }
  return out;
}

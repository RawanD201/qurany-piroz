/** The list of solid things against what is really drawn: wherever one may walk or fly, nothing is touched. */
import { Box3, InstancedMesh, Matrix4, type Object3D, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createRng } from '../src/core/noise';
import { LOCATIONS, SHELF, tents, treePlacements } from '../src/world/layout';
import { Shapes } from './shapes';
import { createStage } from './stage';

// A busy computer may take its time.
vi.setConfig({ testTimeout: 90000 });

const stage = createStage();
const { collision, ground } = stage;
stage.world.applySnapshot({ timeOfDay: 'day', world: 'before', army: 'halt', kneel: false, makkans: 'hidden' });
stage.move(0.1, true);
const HALF = 45;

/** Where something stands, and how wide it is: points are chosen around these as well. */
const things: Array<[x: number, z: number, r: number]> = tents().map((t) => [t.x, t.z, t.size]);
stage.plants.object.traverse((o) => {
  if (!(o instanceof InstancedMesh)) return;
  const m = new Matrix4();
  const p = new Vector3();
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, m);
    p.setFromMatrixPosition(m);
    things.push([p.x, p.z, m.getMaxScaleOnAxis() * 1.7]);
  }
});
for (const e of stage.army.elephantSpots()) things.push([e.x, e.z, 4]);

const tree = treePlacements(0.7).find((t) => t.x > 1300 && t.x < 1700)!;
const lead = stage.army.elephantSpots()[0];
/** A place on the slopes with as many rocks around it as anywhere. */
const rocks = things.filter(([x, z]) => ground(x, z) > 30 && Math.hypot(x - SHELF.x, z - SHELF.z) < 700);
const crowd = ([x, z]: readonly number[]): number => rocks.filter((o) => Math.abs(o[0] - x) < HALF - 6 && Math.abs(o[1] - z) < HALF - 6).length;
const slope = rocks.reduce((a, b) => (crowd(b) > crowd(a) ? b : a));

describe('one touches nothing', () => {
  for (const [name, x, z] of [['the House', 10, 20], ['the dwellings', -70, 60], ['the camp', LOCATIONS.camp.x, LOCATIONS.camp.z], ['a tree of the plain', tree.x, tree.z], ['the elephants', lead.x, lead.z], ['the slopes', slope[0], slope[1]]] as const) {
    it(`at ${name}`, () => {
      const g = ground(x, z);
      const box = new Box3(new Vector3(x - HALF, g - 60, z - HALF), new Vector3(x + HALF, g + 60, z + HALF));
      // The shader gives the soldiers and their standards their places; the riders sit up there on purpose.
      const drawn = (o: Object3D): Shapes => new Shapes(o, { box, skip: (_m, path) => /Soldiers|Standards|Riders/.test(path) });
      const shapes = [...stage.standing, stage.army.object].map(drawn);
      const near = (px: number, y: number, pz: number, r: number): string[] => shapes.flatMap((s) => s.near(px, y, pz, r)?.name ?? []);
      const rng = createRng(5);
      const here = things.filter(([tx, tz]) => Math.abs(tx - x) < HALF - 6 && Math.abs(tz - z) < HALF - 6);
      const touched: string[] = [];
      let free = 0;
      for (let i = 0; i < 6000; i++) {
        let [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 3), z + (rng() - 0.5) * 2 * (HALF - 3)];
        if (i % 2 && here.length) {
          const [tx, tz, r] = here[Math.floor(rng() * here.length)];
          const a = rng() * Math.PI * 2;
          const l = Math.sqrt(rng()) * r;
          [px, pz] = [tx + Math.cos(a) * l, tz + Math.sin(a) * l];
        }
        const h = ground(px, pz);
        const at = `${px.toFixed(1)},${pz.toFixed(1)}`;
        const y = h + 1.5 + rng() * 9;
        if (!collision.blockedAt(px, y, pz, 0.55)) for (const n of near(px, y, pz, 0.3)) touched.push(`in the air ${at} at ${(y - h).toFixed(1)}: ${n}`);
        if (!collision.isWalkable(px, pz)) continue;
        free++;
        for (const up of [0.55, 1.1, 1.65]) for (const n of near(px, h + up, pz, 0.18)) touched.push(`on foot ${at} at ${up}: ${n}`);
        // Inside something large nothing is near: but its skin is overhead.
        for (const s of shapes) {
          const t = s.between({ x: px, y: h + 0.4, z: pz }, { x: px, y: h + 1.8, z: pz });
          if (t) touched.push(`on foot ${at} at ${(0.4 + t.d).toFixed(1)}: ${t.name}`);
        }
      }
      expect(touched).toEqual([]);
      // It is not free of everything because one can go nowhere.
      expect(free).toBeGreaterThan(2000);
    });
  }
});

/** Nothing passes through anything: not the young men, not their dog, not the people of the city, not the visitor, and no camera. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Bodies } from '../src/controls/solid/bodies';
import { CHAPTERS, COMPARE_INSIDE, COMPARE_OUTSIDE } from '../src/narrative/chapters';
import { FREE_START, VIEWPOINTS } from '../src/narrative/hotspots';
import { DOG } from '../src/world/cave/caveShape';
import { EYE_HEIGHT, LOCATIONS as L } from '../src/world/layout';
import { stage } from './stage';

const s = stage('low');
const { camera, collision, companions, crowd, director, dog, guard } = s;
const DT = 1 / 8;
const at = (p: THREE.Vector3): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

/** Everyone who is shown: where they stand, how wide they are, and to whom a part belongs. */
function people(): Array<{ who: string; x: number; z: number; r: number; feet: number }> {
  const out: Array<{ who: string; x: number; z: number; r: number; feet: number }> = [];
  let name = '';
  const list = {
    add: (_: object, x: number, z: number, heading: number, shape: ReadonlyArray<readonly [number, number]>, _size: number, top: number) => {
      const who = shape.length > 1 ? 'the dog' : `${name} ${out.length}`;
      for (const [ahead, r] of shape) out.push({ who, x: x - Math.sin(heading) * ahead, z: z - Math.cos(heading) * ahead, r, feet: top - (shape.length > 1 ? 0.9 : 1.8) });
    },
  } as unknown as Bodies;
  name = 'young man';
  companions.enter(list, dog.current === 'walking');
  name = 'one of the people';
  crowd.enter(list);
  return out;
}

/** Whether somebody stands in the ground, in the rock, in a wall or in a plant. */
function touches(a: ReturnType<typeof people>[number]): boolean {
  if (!collision.inCave(a.x, a.z, a.feet)) return Math.abs(a.feet - s.terrain(a.x, a.z)) > 0.1 || !collision.fits(a.x, a.z, a.r - 0.05);
  if (Math.abs(a.feet - collision.groundHeight(a.x, a.z, a.feet)) > 0.1) return true;
  // Not in themselves.
  collision.bodies = null;
  const heights = a.who === 'the dog' ? [0.5] : [0.5, 1, 1.5];
  const hit = heights.some((up) => collision.blockedAt(a.x, a.feet + up, a.z, a.r - 0.05));
  collision.bodies = s.bodies;
  return hit;
}

/** Whether the story cuts between these two moments of a chapter: from one shot to the next, or at once where no open way leads to its first. */
function cuts(c: number, from: number, to: number): boolean {
  let end = 0;
  return from <= 0 || CHAPTERS[c].shots.some((shot) => (end += shot.duration) >= from - 1e-6 && end <= to + 1e-6);
}

/** Plays chapter `c` on for some seconds, from its beginning, and looks where the camera and the people go. */
function watch(c: number, seconds: number, bad: Set<string>, when: string, dt = DT): void {
  const was = camera.position.clone();
  for (let t = 0; t < seconds; t += dt) {
    s.step(dt);
    const p = camera.position;
    const here = `${when} ${t.toFixed(1)} s`;
    if (collision.blockedAt(p.x, p.y, p.z, 0.3)) bad.add(`${here}, ${at(p)}: in something`);
    if (p.y < collision.floorUnder(p.x, p.y, p.z) + 0.5) bad.add(`${here}, ${at(p)}: in the ground`);
    if (!guard.clear(was, p, 0.2) && !cuts(c, t, t + dt)) bad.add(`${here}, ${at(p)}: through something from ${at(was)}`);
    was.copy(p);
    const all = people();
    all.forEach((a, i) => {
      if (touches(a)) bad.add(`${here}: ${a.who} in something at ${a.x.toFixed(1)},${a.z.toFixed(1)}`);
      for (let j = 0; j < i; j++) {
        const b = all[j];
        if (a.who !== b.who && a.r + b.r - Math.hypot(a.x - b.x, a.z - b.z) > 0.12) bad.add(`${here}: ${a.who} and ${b.who} in one another at ${a.x.toFixed(1)},${a.z.toFixed(1)}`);
      }
    });
  }
}

describe('the story', () => {
  CHAPTERS.forEach((ch, c) => {
    it(`keeps everyone and the camera out of everything: ${ch.id}`, () => {
      const bad = new Set<string>();
      director.goTo(c);
      watch(c, ch.duration, bad, ch.id);
      expect([...bad].slice(0, 12), `${bad.size}`).toEqual([]);
    });
  });

  it('is skipped, and entered from anywhere, without gliding through anything', () => {
    const bad = new Set<string>();
    for (const reduced of [false, true]) {
      s.rig.reducedMotion = reduced;
      for (let from = 0; from < CHAPTERS.length; from++) {
        for (const to of [(from + 1) % CHAPTERS.length, (from + 3) % CHAPTERS.length]) {
          director.goTo(from);
          // Not from its beginning only.
          for (let t = 0; t < 3 + ((from * 23 + to * 17) % 60); t += 0.5) s.step(0.5);
          director.goTo(to);
          // With less motion the blend is short, and its curve is seen only frame by frame.
          if (reduced) watch(to, 1.2, bad, `${from} to ${to} (less motion)`, 1 / 40);
          else watch(to, 3.5, bad, `${from} to ${to}`);
        }
      }
    }
    s.rig.reducedMotion = false;
    for (const v of [...VIEWPOINTS, { ...FREE_START, id: 'start', inside: false }]) {
      for (let c = 0; c < CHAPTERS.length; c++) {
        const p = collision.nearestWalkable(v.x, v.z, v.inside ? undefined : 1e6, { x: 0, z: 0 });
        camera.position.set(p.x, collision.groundHeight(p.x, p.z, v.inside ? undefined : 1e6) + EYE_HEIGHT, p.z);
        director.goTo(c);
        watch(c, 3.5, bad, `${v.id} to ${c}`);
      }
    }
    expect([...bad].slice(0, 12), `${bad.size}`).toEqual([]);
  });

  it('looks into the cave and out of it from open places, in every year', () => {
    for (let year = 0; year <= 309; year++) {
      s.setYear(year);
      for (const { position } of [COMPARE_INSIDE, COMPARE_OUTSIDE]) expect(guard.open(...(position as [number, number, number]), 0.3), `${position.join()} in year ${year}`).toBe(true);
    }
  });
});

/** Walks straight on for so many metres; how far one got. */
function walk(x: number, z: number, feet: number, dx: number, dz: number, far: number): { x: number; z: number; feet: number } {
  const out = { x, z };
  for (let d = 0; d < far; d += 0.05) {
    collision.move(out.x, out.z, dx * 0.05, dz * 0.05, feet, out);
    feet = collision.groundHeight(out.x, out.z, feet);
  }
  return { ...out, feet };
}

describe('the visitor', () => {
  it('goes in and out of the cave in every century, past the dog', () => {
    for (const year of [0, 60, 140, 200, 309]) {
      s.setYear(year);
      const start = collision.nearestWalkable(FREE_START.x, FREE_START.z, undefined, { x: 0, z: 0 });
      let p = { ...start, feet: collision.groundHeight(start.x, start.z) };
      for (const [x, z] of [[0.7, -3], [0.7, 6], [0.4, 12], [0.7, 6], [0.7, -3], [FREE_START.x, FREE_START.z]]) {
        const l = Math.hypot(x - p.x, z - p.z);
        p = walk(p.x, p.z, p.feet, (x - p.x) / l, (z - p.z) / l, l);
        expect(Math.hypot(p.x - x, p.z - z), `to ${x},${z} in year ${year}`).toBeLessThan(1);
      }
      expect(walk(DOG.x, -2, 140, 0, 1, 8).z, 'the dog').toBeLessThan(DOG.z - 1);
    }
  });

  it('is stopped by the houses, the walls, the old tree and the rocks', () => {
    s.setYear(0);
    const tree = walk(L.oldTree.x + 4, L.oldTree.z, 140, -1, 0, 8);
    expect(tree.x).toBeGreaterThan(L.oldTree.x + 0.5);
    s.setYear(300);
    // Later it has fallen and is gone, and a young one stands beside it.
    expect(walk(L.oldTree.x + 1.5, L.oldTree.z + 1, 140, -1, 0, 4).x, 'the old tree is gone').toBeLessThan(L.oldTree.x - 1.5);
    // The wider wall of the later city.
    const gate = walk(60, -846, 18, 0, -1, 60);
    expect(gate.z).toBeGreaterThan(-875);
  });
});

/** Nothing passes through anything: not the story's camera, not the people, not the procession, and not the visitor. */
import { describe, expect, it } from 'vitest';
import type { WorldSnapshot } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { buildStage, overlaps, seen } from './stage';

const stage = buildStage('low');
const { camera, collision, director, rig, frame, move, world, throng } = stage;
const DT = 0.1;
const at = (p: { x: number; y?: number; z: number }): string => [p.x, p.y, p.z].filter((v) => v !== undefined).map((v) => (v as number).toFixed(1)).join(',');

/** Whether something lies on the straight line between two places of the camera. */
function crosses(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): boolean {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.15);
  for (let i = 1; i < n; i++) if (collision.blockedAt(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, a.z + ((b.z - a.z) * i) / n, 0.12)) return true;
  return false;
}

interface Faults {
  camera: string[];
  walls: Map<string, string>;
  bodies: Map<string, string>;
  /** Metres walked by everybody together. */
  walked: number;
}

/** Plays a chapter to its end and a few seconds beyond. */
function play(index: number, seconds: number, faults: Faults, step = DT): void {
  const id = CHAPTERS[index].id;
  let was = camera.position.clone();
  let before = new Map<string, [number, number]>();
  const n = Math.round(seconds / step);
  for (let i = 0; i < n; i++) {
    frame(step);
    const now = `${id} ${(i * step).toFixed(1)}s`;
    const p = camera.position;
    if (collision.blockedAt(p.x, p.y, p.z, 0.3)) faults.camera.push(`${now} in something at ${at(p)}`);
    if (p.y < collision.groundHeight(p.x, p.z) + 0.5) faults.camera.push(`${now} in the ground at ${at(p)}`);
    if (!rig.cut && crosses(was, p)) faults.camera.push(`${now} through something, ${at(was)} to ${at(p)}`);
    was = p.clone();
    if (i % 4) continue;
    const all = seen(stage);
    const places = new Map<string, [number, number]>();
    for (const s of all) {
      if (collision.hit(s.x, s.z, s.r - 0.06)) faults.walls.set(`${id} ${s.name}`, `${now} ${s.name} at ${at(s)}`);
      const from = before.get(s.name);
      if (from) faults.walked += Math.min(2.5, Math.hypot(from[0] - s.x, from[1] - s.z));
      places.set(s.name, [s.x, s.z]);
    }
    before = places;
    for (const [a, b, deep] of overlaps(all, 0.12)) faults.bodies.set(`${id} ${a.name}|${b.name}`, `${now} ${a.name} in ${b.name} by ${deep.toFixed(2)} at ${at(a)}`);
  }
}
const none = (): Faults => ({ camera: [], walls: new Map(), bodies: new Map(), walked: 0 });
const clean = (f: Faults): void => {
  expect(f.camera.slice(0, 12), `the camera, ${f.camera.length}`).toEqual([]);
  expect([...f.walls.values()].slice(0, 12), `people in things, ${f.walls.size}`).toEqual([]);
  expect([...f.bodies.values()].slice(0, 12), `people in one another, ${f.bodies.size}`).toEqual([]);
};

describe('the story', () => {
  CHAPTERS.forEach((c, index) => {
    it(`${c.id}: camera and people go round everything`, () => {
      if (!director.state.active) {
        camera.position.set(-318, collision.groundHeight(-318, 26) + 1.65, 26);
        director.start(0);
      } else if (director.state.chapterIndex !== index) director.goTo(index);
      const f = none();
      // Seven seconds pass before the next chapter begins by itself.
      play(index, c.duration + 6.5, f);
      clean(f);
      if (['the-wealth', 'the-display', 'two-views'].includes(c.id)) expect(f.walked, 'they get on').toBeGreaterThan(1000);
    }, 120000);
  });

  it('skipping to and fro, and coming from exploring', () => {
    const f = none();
    for (const [from, to] of [[2, 5], [5, 1], [1, 4], [4, 0], [0, 3], [3, 2]]) {
      director.goTo(from);
      play(from, 7, f);
      director.goTo(to);
      play(to, 4, f);
    }
    for (const c of CHAPTERS) {
      const out = { x: 0, z: 0 };
      collision.nearestWalkable(c.exploreSpawn.x, c.exploreSpawn.z, out);
      camera.position.set(out.x, collision.groundHeight(out.x, out.z) + 1.65, out.z);
      director.goTo(CHAPTERS.indexOf(c));
      play(CHAPTERS.indexOf(c), 4, f);
    }
    clean(f);
  }, 120000);

  it('with reduced motion', () => {
    const f = none();
    rig.reducedMotion = true;
    CHAPTERS.forEach((c, i) => {
      director.goTo(i);
      play(i, 1, f, 0.05);
      play(i, c.duration, f, 0.25);
    });
    rig.reducedMotion = false;
    expect(f.camera.slice(0, 12)).toEqual([]);
  }, 120000);
});

describe('exploring', () => {
  const calm: WorldSnapshot = { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'daily', procession: 'hidden', perspectives: false };
  const spots: Array<[string, WorldSnapshot, number, number]> = [
    ['the street', calm, -64, 3],
    ['the square', calm, -15, 13],
    ['a storeroom', calm, 136, -30],
    ['the garden', calm, 151, 14],
    ['the gathering before the gate', { ...calm, townspeople: 'advisers' }, 50, 7],
    ['before the procession', { ...calm, townspeople: 'lining', procession: 'gate' }, 58, 0],
    ['amid the procession', { ...calm, townspeople: 'lining', procession: 'square' }, 40, 0.5],
    ['beside the procession', { ...calm, townspeople: 'lining', procession: 'gate' }, 34, 7],
    ['the rim', { ...calm, settlement: 'aftermath', townspeople: 'rim' }, 56, 8],
  ];

  it('people and the procession wait or go round the visitor, who can always walk on', () => {
    director.stop();
    const f = none();
    for (const [name, state, x, z] of spots) {
      world.applySnapshot(state);
      const me = { x, z };
      collision.nearestWalkable(x, z, me);
      let way = 0;
      let far = 0;
      for (let i = 0; i < 700; i++) {
        // Now standing, now walking on, and turning where it does not go on.
        if (i % 200 > 60) {
          const from = { ...me };
          collision.move(me.x, me.z, Math.sin(way) * 0.32, Math.cos(way) * 0.32, me);
          const went = Math.hypot(me.x - from.x, me.z - from.z);
          far += went;
          if (went < 0.05) way += 0.9;
        }
        throng.put(collision.visitor, me.x, me.z);
        move(DT, me);
        if (collision.hit(me.x, me.z, 0.3)) f.camera.push(`${name} ${at(me)} in a thing`);
        if (i % 4) continue;
        const all = seen(stage);
        for (const s of all) {
          if (Math.hypot(s.x - me.x, s.z - me.z) < s.r + 0.15) f.camera.push(`${name} ${(i * DT).toFixed(1)}s ${at(me)} at ${s.name}`);
          if (collision.hit(s.x, s.z, s.r - 0.06)) f.walls.set(s.name, `${name} ${s.name} at ${at(s)}`);
        }
        for (const [a, b, deep] of overlaps(all, 0.12)) f.bodies.set(`${a.name}|${b.name}`, `${name} ${a.name} in ${b.name} by ${deep.toFixed(2)} at ${at(a)}`);
      }
      expect(far, `getting away from ${name}`).toBeGreaterThan(40);
      throng.take(collision.visitor);
    }
    clean(f);
  }, 120000);
});

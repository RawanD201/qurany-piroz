/** Nothing passes through anything: not the story's camera, not the people, not the animals, and not the visitor. */
import { Matrix4, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { WorldSnapshot } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { PLATE_KEEL, plateDistance } from '../src/world/plate';
import { buildStage, overlaps, seen } from './stage';

// With the fullest crowd: with fewer people nearly all of them stand still.
const stage = buildStage('high');
const { camera, collision, director, rig, frame, move, world, throng, plate, destruction } = stage;
const DT = 0.1;
const at = (p: { x: number; y?: number; z: number }): string => [p.x, p.y, p.z].filter((v) => v !== undefined).map((v) => (v as number).toFixed(1)).join(',');

/** Whether something lies on the straight line between two places of the camera. */
function crosses(a: Vector3, b: Vector3): boolean {
  const n = Math.ceil(a.distanceTo(b) / 0.15);
  const p = new Vector3();
  for (let i = 1; i < n; i++) if (collision.blockedAt(p.lerpVectors(a, b, i / n).x, p.y, p.z, 0.12)) return true;
  return false;
}

const own = new Vector3();
const inverse = new Matrix4();
const piece = new Matrix4();
/** While the township is turned over nothing stands in its place: whether the camera meets the land on its way, or a piece of it. */
function struck(p: Vector3): boolean {
  if (plate.matrix.equals(inverse.identity())) return false;
  own.copy(p).applyMatrix4(inverse.copy(plate.matrix).invert());
  const g = collision.groundHeight(own.x, own.z);
  if (plateDistance(own.x, own.z) < 5 && own.y > g - PLATE_KEEL - 25 && own.y < g + 12) return true;
  for (const m of [plate.debris, plate.thrown]) {
    for (let i = 0; m.visible && i < m.count; i++) {
      m.getMatrixAt(i, piece);
      const size = piece.getMaxScaleOnAxis();
      if (size > 0 && own.setFromMatrixPosition(piece).distanceTo(p) < size * 1.1 + 0.4) return true;
    }
  }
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
    // The houses are away with the land once it is on the move.
    const gone = destruction.state.pit > 0;
    if (!gone && collision.blockedAt(p.x, p.y, p.z, 0.3)) faults.camera.push(`${now} in something at ${at(p)}`);
    if (p.y < collision.groundHeight(p.x, p.z) + 0.5) faults.camera.push(`${now} in the ground at ${at(p)}`);
    if (!gone && !rig.cut && crosses(was, p)) faults.camera.push(`${now} through something, ${at(was)} to ${at(p)}`);
    if (struck(p)) faults.camera.push(`${now} the land comes upon it at ${at(p)}`);
    was = p.clone();
    if (i % 4) continue;
    const all = seen(stage);
    const places = new Map<string, [number, number]>();
    for (const s of all) {
      if (collision.hit(s.x, s.z, s.r - 0.06)) faults.walls.set(`${id} ${s.name}`, `${now} ${s.name} at ${at(s)}`);
      const from = before.get(s.name);
      if (from && !places.has(s.name)) faults.walked += Math.min(2.5, Math.hypot(from[0] - s.x, from[1] - s.z));
      if (!places.has(s.name)) places.set(s.name, [s.x, s.z]);
    }
    before = places;
    for (const [a, b, deep] of overlaps(all, 0.12)) faults.bodies.set(`${id} ${a.name}|${b.name}`, `${now} ${a.name} in ${b.name} by ${deep.toFixed(2)} at ${at(a)}`);
  }
}
const none = (): Faults => ({ camera: [], walls: new Map(), bodies: new Map(), walked: 0 });
const clean = (f: Faults): void => {
  expect.soft(f.camera.slice(0, 12), `the camera, ${f.camera.length}`).toEqual([]);
  expect.soft([...f.walls.values()].slice(0, 12), `people in things, ${f.walls.size}`).toEqual([]);
  expect.soft([...f.bodies.values()].slice(0, 12), `people in one another, ${f.bodies.size}`).toEqual([]);
};
/** The least that everybody together walks in a chapter (m). */
const WALKED: Partial<Record<string, number>> = { entering: 2800, 'the-messengers': 2400, 'townspeople-approach': 11000, instruction: 1900, 'the-departure': 450 };

describe('the story', () => {
  CHAPTERS.forEach((c, index) => {
    it(`${c.id}: camera and people go round everything`, () => {
      if (!director.state.active) {
        camera.position.set(-330, collision.groundHeight(-330, 30) + 1.65, 30);
        director.start(0);
      } else if (director.state.chapterIndex !== index) director.goTo(index);
      const f = none();
      // Seven seconds pass before the next chapter begins by itself.
      play(index, c.duration + 6.5, f);
      clean(f);
      expect.soft(f.walked, 'they get on').toBeGreaterThanOrEqual(WALKED[c.id] ?? 0);
    }, 120000);
  });

  it('skipping to and fro, and coming from exploring', () => {
    const f = none();
    for (const [from, to] of [[4, 0], [0, 3], [3, 6], [6, 1], [1, 5], [5, 8], [8, 2], [2, 4], [4, 7], [9, 3]]) {
      director.goTo(from);
      play(from, 6, f);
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
    // Going to a moment of a chapter at once.
    for (const [i, t] of [[0, 30], [3, 25], [4, 20], [4, 45], [5, 20], [6, 20], [6, 45], [8, 20]]) {
      director.seek(i, t);
      frame(0.05);
      play(i, 3, f);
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
  const calm: WorldSnapshot = { timeOfDay: 'afternoon', settlement: 'intact', townspeople: 'daily', household: 'hidden', wife: 'hidden', messengers: 'hidden' };
  const spots: Array<[string, WorldSnapshot, number, number]> = [
    ['the west gate', calm, -200, 3],
    ['the gathering place', calm, -15, 13],
    ['a lane', calm, -108, 60],
    ['the flock', calm, -230, -36],
    ['the assembly', { ...calm, townspeople: 'assembly' }, 9, 7],
    ['those who come to the door', { ...calm, townspeople: 'approach' }, 140, 3],
    ['the crowd at the door', { ...calm, townspeople: 'atDoor' }, 150, 9],
    ['those who find no way', { ...calm, townspeople: 'atDoor' }, 141, 2],
    ['the household on its way', { ...calm, townspeople: 'hidden', household: 'departing', wife: 'stayed' }, 160, 5],
    ['the ruins', { ...calm, settlement: 'aftermath', townspeople: 'hidden' }, 36, 44],
  ];

  it('people and animals wait or go round the visitor, who can always walk on', () => {
    director.stop();
    const f = none();
    for (const [name, state, x, z] of spots) {
      world.applySnapshot(state);
      const me = { x, z };
      collision.nearestWalkable(x, z, me);
      if (name.startsWith('those who find')) world.runEvent({ at: 0, type: 'townspeople', formation: 'scatter' });
      let way = 0;
      let far = 0;
      for (let i = 0; i < 600; i++) {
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
      expect.soft(far, `getting away from ${name}`).toBeGreaterThan(30);
      throng.take(collision.visitor);
    }
    clean(f);
  }, 120000);
});

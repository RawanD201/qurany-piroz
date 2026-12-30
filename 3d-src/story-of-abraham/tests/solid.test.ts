/**
 * Nothing passes through anything: the story's camera in all its views and on its way from one to the next,
 * everybody who moves, and the visitor among them.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { present, visitor } from '../src/controls/solid/bodies';
import { VISITOR } from '../src/controls/solid/walk';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { theatre } from './theatre';

/** Seconds between two looks. */
const DT = 0.125;
/** Room the camera needs (m). */
const LENS = 0.24;
/** So far two may lean into each other or against a thing (m): it is clothes and wool. */
const TOUCH = 0.12;
/** A longer way than this between two looks is a cut to another view (m). */
const CUT = 4;
const LONG = 120000;

const T = theatre('low');
const at = (p: { x: number; y?: number; z: number }): string => `${p.x.toFixed(1)}, ${p.z.toFixed(1)}`;

/** The camera: in a chapter where the story puts it, before the guard has to do anything. */
function camera(p: Vector3): (when: string) => string | null {
  const last = new Vector3(NaN);
  return (when) => {
    const { air, eye } = T;
    const near = p.distanceTo(last) < CUT;
    const clear = !near || eye.guard.clear(last, p, LENS * 0.8);
    last.copy(p);
    if (air.blockedAt(p.x, p.y, p.z, LENS)) return `the camera is in something at ${when} s (${at(p)})`;
    if (p.y < air.groundHeight(p.x, p.z) + LENS) return `the camera is in the ground at ${when} s (${at(p)})`;
    return clear ? null : `the camera goes through something at ${when} s (${at(p)})`;
  };
}

/** Everybody who stands in a thing or in somebody else. */
function bodies(when: string, found: Set<string>): void {
  for (const c of present.circles) {
    // A staff held out, a hand.
    if (c.r <= TOUCH) continue;
    if (T.hit(c.x, c.z, c.r - TOUCH, c.from)) found.add(`somebody is in something at ${when} s (${at(c)})`);
    // Birds on the wing come over the slopes.
    if (c.top - c.from < 0.5 && c.from < T.floor(c.x, c.z) - TOUCH) found.add(`a bird is in the ground at ${when} s (${at(c)})`);
    present.around(c.x, c.z, c.r, (o) => {
      if (o.who === c.who || o.r <= TOUCH || o.x < c.x || o.from > c.top || c.from > o.top) return;
      const deep = o.r + c.r - Math.hypot(o.x - c.x, o.z - c.z);
      if (deep > TOUCH) found.add(`two are ${deep.toFixed(2)} m in each other at ${when} s (${at(c)})`);
    });
  }
}

describe('nothing passes through anything', () => {
  CHAPTERS.forEach((chapter, i) => {
    it(`in ${chapter.id}`, () => {
      const found = new Set<string>();
      const look = camera(T.put);
      T.director.goTo(i);
      for (let k = 1; k * DT < chapter.duration; k++) {
        T.step(DT);
        const when = T.director.state.time.toFixed(1);
        const fault = look(when);
        if (fault) found.add(fault);
        if (k % 2) bodies(when, found);
      }
      expect([...found]).toEqual([]);
    }, LONG);
  });

  it('when chapters are skipped, and when the story goes on after exploring', () => {
    const found = new Set<string>();
    const rng = createRng(5);
    CHAPTERS.forEach((chapter, i) => {
      if (i % 3) return;
      // From the middle of this one to another in the same land, and from where one explores.
      const near = CHAPTERS.map((c, k) => ({ c, k })).filter(({ c, k }) => k !== i && c.initial.stage === chapter.initial.stage);
      const { c: next, k: to } = near[Math.floor(rng() * near.length)];
      for (const from of ['the story', 'exploring']) {
        T.director.seek(i, 4 + rng() * 12);
        T.step(DT);
        if (from === 'exploring') {
          T.director.stop();
          T.player.teleport(chapter.exploreSpawn.x, chapter.exploreSpawn.z, 0);
          T.walk(DT, 1);
        }
        const look = camera(T.camera.position);
        T.director.goTo(to);
        for (let k = 0; k < 54; k++) {
          T.step(0.05);
          const fault = look(T.director.state.time.toFixed(2));
          if (fault) found.add(`${chapter.id} to ${next.id}, from ${from}: ${fault}`);
        }
      }
    });
    expect([...found]).toEqual([]);
  }, LONG);

  it('while the visitor walks about in every chapter', () => {
    const found = new Set<string>();
    const rng = createRng(8);
    CHAPTERS.forEach((chapter, i) => {
      T.director.seek(i, 4);
      T.step(DT);
      T.director.stop();
      T.player.teleport(chapter.exploreSpawn.x, chapter.exploreSpawn.z, rng() * 6.28);
      let turn = 0;
      for (let k = 0; k < 110; k++) {
        // Toward people, along them, away again.
        if (k % 25 === 0) turn = (rng() - 0.5) * 1.6;
        T.player.yaw += turn * 0.1;
        T.walk(0.1, 1);
        const { x, y, z } = T.player.position;
        const when = `${chapter.id}, ${(k * 0.1).toFixed(1)}`;
        if (T.hit(x, z, VISITOR - 0.02)) found.add(`the visitor is in something: ${when} s (${at({ x, z })})`);
        const deep = present.depth(x, z, VISITOR, visitor);
        if (deep > TOUCH) found.add(`the visitor is ${deep.toFixed(2)} m in somebody: ${when} s (${at({ x, z })})`);
        if (T.hitAt(x, y, z, LENS)) found.add(`the visitor's eyes are in something: ${when} s (${at({ x, z })})`);
      }
    });
    expect([...found]).toEqual([]);
  }, LONG);
});

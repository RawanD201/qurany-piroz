/** Nothing passes through anything: not the people, not the herd, and not the story's camera. */
import type { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { Mover } from '../src/world/characters/traffic';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { EYE_HEIGHT } from '../src/world/layout';
import { touches } from '../src/controls/solid/bodies';
import { stage } from './stage';

const s = stage('low');
const { camera, collision, director, ground, guard } = s;
const people = (s.towns as unknown as { people: Array<Mover & { visible: boolean; walking: number }> }).people;
const cows = (s.herd as unknown as { animals: Mover[] }).animals;
const DT = 1 / 8;
const at = (p: Vector3): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

/** Everybody who is about: in a wall, or in one another? */
function crowd(bad: Set<string>, when: string): void {
  const all: Mover[] = [...people.filter((p) => p.visible), ...(s.herd.visible ? cows : [])];
  for (const m of all) if (touches((x, z, r) => collision.hit(x, z, r - 0.05), m.x, m.z, m.heading, m.shape, m.size)) bad.add(`${when} in a wall ${m.x.toFixed(1)},${m.z.toFixed(1)}`);
  const parts = all.flatMap((m) => m.shape.map(([ahead, r]) => ({ m, x: m.x - Math.sin(m.heading) * ahead * m.size, z: m.z - Math.cos(m.heading) * ahead * m.size, r: r * m.size })));
  parts.sort((a, b) => a.x - b.x);
  for (let a = 0; a < parts.length; a++) {
    for (let b = a + 1; b < parts.length && parts[b].x - parts[a].x < 1.2; b++) {
      if (parts[a].m === parts[b].m) continue;
      const deep = parts[a].r + parts[b].r - Math.hypot(parts[a].x - parts[b].x, parts[a].z - parts[b].z);
      if (deep > 0.12) bad.add(`${when} in one another ${parts[a].x.toFixed(1)},${parts[a].z.toFixed(1)} by ${deep.toFixed(2)}`);
    }
  }
}

/** Whether the story cuts between these two moments of a chapter: from one shot to the next, or at once where no open way leads to its first. */
function cuts(c: number, from: number, to: number): boolean {
  let end = 0;
  return from <= 0 || CHAPTERS[c].shots.some((shot) => (end += shot.duration) >= from - 1e-6 && end <= to + 1e-6);
}

/** Plays chapter `c` on for some seconds, from `start` on, and looks where the camera goes. */
function watch(c: number, start: number, seconds: number, bad: Set<string>, when: string, dt = DT): void {
  const was = camera.position.clone();
  for (let t = start; t < start + seconds; t += dt) {
    s.step(dt);
    const p = camera.position;
    const here = `${when} ${t.toFixed(1)} s, ${at(p)}`;
    if (collision.blockedAt(p.x, p.y, p.z, 0.3)) bad.add(`${here}: in something`);
    if (p.y < ground(p.x, p.z) + 0.5) bad.add(`${here}: in the ground`);
    if (!guard.clear(was, p, 0.2) && !cuts(c, t, t + dt)) bad.add(`${here}: through something from ${at(was)}`);
    was.copy(p);
  }
}

describe('the story', () => {
  CHAPTERS.forEach((ch, c) => {
    it(`keeps everyone and the camera out of everything: ${ch.id}`, () => {
      const bad = new Set<string>();
      director.goTo(c);
      const was = new Map(people.map((p) => [p, [p.x, p.z]] as const));
      let walked = 0;
      for (let t = 0; t < ch.duration; t += 0.5) {
        watch(c, t, 0.5, bad, ch.id);
        crowd(bad, `${t} s`);
        for (const p of people) {
          const [x, z] = was.get(p)!;
          if (p.visible) walked += Math.min(1.5, Math.hypot(p.x - x, p.z - z));
          was.set(p, [p.x, p.z]);
        }
      }
      expect([...bad]).toEqual([]);
      if (ch.initial.townspeople === 'daily') expect(walked, 'and they get on').toBeGreaterThan(500);
    });
  });

  it('is skipped, and entered from anywhere, without gliding through anything', () => {
    const bad = new Set<string>();
    for (const reduced of [false, true]) {
      s.rig.reducedMotion = reduced;
      for (let from = 0; from < CHAPTERS.length; from++) {
        for (const to of [(from + 1) % CHAPTERS.length, (from + 4) % CHAPTERS.length]) {
          director.goTo(from);
          // Not from its beginning only.
          for (let t = 0; t < 3 + ((from * 7 + to * 11) % 40); t += 0.5) s.step(0.5);
          director.goTo(to);
          // With less motion the blend is short, and its curve is seen only frame by frame.
          if (reduced) watch(to, 0, 1.2, bad, `${from} to ${to} (less motion)`, 1 / 40);
          else watch(to, 0, 3.5, bad, `${from} to ${to}`);
        }
      }
    }
    s.rig.reducedMotion = false;
    for (const v of VIEWPOINTS) {
      for (let c = 0; c < CHAPTERS.length; c += 2) {
        const p = collision.nearestWalkable(v.x, v.z, { x: 0, z: 0 });
        camera.position.set(p.x, ground(p.x, p.z) + EYE_HEIGHT, p.z);
        director.goTo(c);
        watch(c, 0, 3.5, bad, `${v.id} to ${c}`);
      }
    }
    expect([...bad]).toEqual([]);
  });
});

describe('people', () => {
  it('walk through the streets to where they watch, and home when the wind comes', () => {
    director.goTo(0);
    director.stop();
    camera.position.set(0, 300, 0);
    for (let t = 0; t < 5; t += DT) s.step(DT);
    const bad = new Set<string>();
    s.towns.setFormation('watching');
    for (let t = 0; t < 60; t += DT) {
      s.step(DT);
      if (t % 1 === 0) crowd(bad, `watching ${t} s`);
    }
    const gone = people.filter((p) => p.visible).length;
    s.towns.setFormation('sheltering');
    for (let t = 0; t < 12; t += DT) {
      s.step(DT);
      if (t % 1 === 0) crowd(bad, `sheltering ${t} s`);
    }
    expect([...bad]).toEqual([]);
    expect(people.filter((p) => p.visible).length, 'most are indoors').toBeLessThan(gone * 0.7);
  });

  it('go round the visitor, and never shut them in', () => {
    director.goTo(1);
    director.stop();
    const bad = new Set<string>();
    const out = { x: 0, z: 0 };
    for (let k = 0; k < 16; k++) {
      s.towns.setFormation('assembly', true);
      const a = (k / 16) * Math.PI * 2;
      collision.nearestWalkable(Math.cos(a) * 6, Math.sin(a) * 6 + 4, out);
      let far = 0;
      for (let t = 0; t < 25; t += DT) {
        const [x, z] = [out.x, out.z];
        // Straight on, and to one side where that is taken.
        for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
          collision.move(x, z, Math.cos(a + turn) * 3 * DT, Math.sin(a + turn) * 3 * DT, out);
          if (Math.hypot(out.x - x, out.z - z) > 0.1) break;
        }
        far += Math.hypot(out.x - x, out.z - z);
        camera.position.set(out.x, ground(out.x, out.z) + EYE_HEIGHT, out.z);
        s.step(DT);
        for (const p of people) if (p.visible && Math.hypot(p.x - out.x, p.z - out.z) < 0.5) bad.add(`${k}: ${t} s, someone ${Math.hypot(p.x - out.x, p.z - out.z).toFixed(2)} m away`);
      }
      if (far < 12) bad.add(`${k}: shut in after ${far.toFixed(1)} m at ${out.x.toFixed(1)},${out.z.toFixed(1)}`);
    }
    expect([...bad]).toEqual([]);
  });
});

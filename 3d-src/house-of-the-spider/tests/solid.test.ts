/**
 * Nothing passes through anything: the whole story is played without a renderer, and the
 * garden is circled as a visitor would. At every step the camera, the spiders, the fly, the
 * young and the falling leaf are looked at. What is drawn is compared with the bodies used
 * here in shapes.test.ts.
 */
import * as THREE from 'three';
import { beforeEach, describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import type { StorySnapshot } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { POST_FACE_X, TEARS, tearOpening } from '../src/world/layout';
import { motionFrom, webOffset } from '../src/world/webMath';
import { createStage, type Stage } from './stage';

const STEP = 0.125;
const NOTHING = { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0 };
/** The three moments of free exploring (App.ts). */
const SCENES: StorySnapshot[] = [
  { timeOfDay: 'dawn', build: 1, damage: 0, dew: 1, rain: 0, female: 'hub', male: 'hidden', prey: 'wrapped', young: 'hidden', homeLit: 0 },
  { timeOfDay: 'storm', build: 1, damage: 1, dew: 0.6, rain: 0.6, female: 'sheltering', male: 'hidden', prey: 'wrapped', young: 'hidden', homeLit: 0.4 },
  { timeOfDay: 'overcast', build: 1, damage: 0.4, dew: 0.3, rain: 0, female: 'guarding', male: 'hidden', prey: 'none', young: 'clustered', homeLit: 0 },
];

let s: Stage;
let bad: Map<string, string>;
const say = (key: string, text: string): void => void (bad.has(key) || bad.set(key, text));
const at = (p: { x: number; y: number; z: number }): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;
const clean = (): void => expect([...bad].map(([k, t]) => `${k}: ${t}`)).toEqual([]);

/** Watches the camera from one step to the next. A cut is not looked at on the way. `share` of its room must be free. */
function watch(share: number): (name: string) => void {
  const last = s.camera.position.clone();
  let cuts = s.cuts.n;
  let shot: unknown = null;
  return (name) => {
    const { position: p } = s.camera;
    const now = (s.rig as unknown as { current: unknown }).current;
    const room = s.collision.roomAt(p.x, p.y, p.z) * share;
    if (s.collision.blockedAt(p.x, p.y, p.z, room)) say(`${name}: camera in something`, at(p));
    if (p.y < s.collision.groundHeight(p.x, p.z) + room) say(`${name}: camera at the ground`, at(p));
    const d = s.drawn.animals(p, room);
    if (d) say(`${name}: camera at ${d.name}`, at(p));
    if (now === shot && cuts === s.cuts.n) {
      const b = s.drawn.between(last, p);
      if (b) say(`${name}: camera through ${b.name}`, at(p));
      if (s.drawn.throughWeb(last, p)) say(`${name}: camera through the web`, `${at(last)} to ${at(p)}`);
    }
    last.copy(p);
    cuts = s.cuts.n;
    shot = now;
  };
}

const v = new THREE.Vector3();

/** The spiders keep out of the post and the plants, except where they live and where they climb. */
function spiders(name: string): void {
  for (const w of [s.story.female, s.story.male]) {
    if (!w.visible || w.fade > 0.9) continue;
    // In her leaf she is at home, and at the ends of the threads she holds on to a twig or the stalk.
    const d = s.drawn.things(w.getFocus(v), 0.45);
    if (d && !/Retreat|Stalk/.test(d.name)) say(`${name}: ${w.male ? 'he' : 'she'} is in ${d.name}`, at(v));
    const legs = (w as unknown as { legs: Array<{ foot: THREE.Vector3 }> }).legs;
    if (legs.some((l) => l.foot.x < POST_FACE_X)) say(`${name}: a foot in the post`, at(v));
  }
}

/** The fly and the leaf meet nothing on their way but the web, and that where it tears. */
function flying(name: string): void {
  const { fly, garden, web } = s.story;
  if (fly.state === 'flying') {
    const p = fly.object.position;
    const d = s.drawn.things(p, 0.8) ?? s.drawn.animals(p, 0.8, [s.story.female.object, s.story.male.object]);
    if (d) say(`${name}: the fly at ${d.name}`, at(p));
  }
  const leaf = (garden as unknown as { fallingLeaf: THREE.Mesh; fall: number }).fallingLeaf;
  if (!leaf.visible || (garden as unknown as { fall: number }).fall < 0) return;
  const p = leaf.position;
  const d = s.drawn.things(p, 2.5);
  if (d) say(`${name}: the leaf at ${d.name}`, at(p));
  const t = TEARS[0];
  const o = webOffset(motionFrom(s.shared), t.x, t.y, { x: 0, y: 0, z: 0 });
  if (Math.abs(p.z - o.z) < 1.5 && Math.hypot(p.x - o.x - t.x, p.y - o.y - t.y) + 1.5 > t.r * tearOpening(0, web.damage)) say(`${name}: the leaf goes through whole threads`, at(p));
}

/** The young sit beside each other, on the sac and on their mother. */
function young(name: string): void {
  const { young: y, eggSac, female } = s.story;
  if (!y.object.visible) return;
  const all = (y as unknown as { young: Array<{ pos: THREE.Vector3; home: THREE.Vector3; shown: number }> }).young.filter((a) => a.shown > 0.5);
  const sac = eggSac.object.position;
  all.forEach((a, i) => {
    v.copy(a.pos).sub(sac);
    // Those who hatch come out of the sac.
    if (y.state !== 'hatching' && Math.hypot(v.x / 0.78, v.y / 0.9, v.z / 0.7) < 0.98) say(`${name}: one of the young in the sac`, at(a.pos));
    if (female.visible && y.state !== 'hatching') {
      const out = v.copy(a.pos);
      female.pushOut(out);
      if (out.distanceTo(a.pos) > 0.03) say(`${name}: one of the young in its mother`, at(a.pos));
    }
    // Over their mother they crowd; on the sac each has its place.
    if (y.state === 'clustered') for (const b of all.slice(i + 1)) if (a.pos.distanceTo(b.pos) < 0.08) say(`${name}: two of the young in one another`, at(a.pos));
  });
}

beforeEach(() => {
  s = createStage('medium');
  bad = new Map();
});

describe('the story', { timeout: 180_000 }, () => {
  it('runs from beginning to end without anything passing through anything', () => {
    const look = watch(0.9);
    s.director.start(0);
    for (let i = 0; !s.director.state.finished && i < 6000; i++) {
      s.play(STEP);
      const { chapterIndex, time } = s.director.state;
      const name = `chapter ${chapterIndex + 1}`;
      look(name);
      // As each chapter goes on, every shot is where it was meant to be: the guard has nothing to do.
      const { off } = (s.rig as unknown as { guard: { off: THREE.Vector3 } }).guard;
      if (Math.hypot(off.x, off.y, off.z) > 0.05) say(`${name}: camera pushed aside`, `${time.toFixed(1)} at ${at(s.camera.position)}`);
      spiders(name);
      flying(name);
      if (i % 4 === 0) young(name);
    }
    expect(s.director.state.finished).toBe(true);
    // Only chapters that begin somewhere else altogether may begin with a cut.
    expect(s.cuts.n).toBe(0);
    clean();
  });

  it('holds with reduced motion', () => {
    s.rig.reducedMotion = true;
    const look = watch(0.9);
    s.director.start(0);
    for (let i = 0; !s.director.state.finished && i < 3000; i++) {
      s.play(STEP * 2, true);
      look(`chapter ${s.director.state.chapterIndex + 1}`);
    }
    clean();
  });

  it('goes from anywhere in one chapter to any other, and from any view into the story', () => {
    s.director.autoAdvance = false;
    let ways = 0;
    const into = (b: number, name: string): void => {
      s.director.goTo(b);
      const look = watch(0.5);
      for (let i = 0; i < 24; i++) {
        s.play(STEP);
        look(name);
      }
      ways++;
    };
    for (let a = 0; a < CHAPTERS.length; a++) {
      for (let b = 0; b < CHAPTERS.length; b++) {
        s.director.start(a);
        const share = 0.15 + 0.8 * (((a * 5 + b * 3) % 7) / 6);
        for (let i = 0; i < (CHAPTERS[a].duration * share) / 0.5; i++) s.play(0.5);
        into(b, `chapter ${a + 1} to ${b + 1}`);
      }
    }
    for (const view of VIEWPOINTS) {
      for (let b = 0; b < CHAPTERS.length; b++) {
        s.director.stop();
        s.orbit.setView(new THREE.Vector3(...view.position), new THREE.Vector3(...view.target));
        into(b, `${view.id} to chapter ${b + 1}`);
      }
    }
    // Most of them are flown.
    expect(s.cuts.n / ways).toBeLessThan(0.3);
    clean();
  });
});

describe('exploring', { timeout: 180_000 }, () => {
  it('circles, comes near and goes to what it sees without passing through anything', () => {
    const rng = createRng(11);
    for (const [k, scene] of SCENES.entries()) {
      s.world.applySnapshot(scene);
      s.move(0.05);
      for (const view of VIEWPOINTS) {
        s.orbit.setView(new THREE.Vector3(...view.position), new THREE.Vector3(...view.target));
        const name = `scene ${k + 1}, ${view.id}`;
        const look = watch(0.5);
        look(name);
        let input = NOTHING;
        for (let i = 0; i < 200; i++) {
          if (i % 25 === 0) input = { ...NOTHING, moveX: Math.sign(rng() - 0.35), moveY: rng() < 0.5 ? rng() * 2 - 1 : 0, run: rng() < 0.3, lookPitch: rng() < 0.3 ? (rng() - 0.5) * 0.08 : 0 };
          // Now and then to a point near the web or in the plants.
          if (i % 67 === 66) {
            s.orbit.goTo(v.set((rng() - 0.4) * 160, rng() * 120, (rng() - 0.6) * 160));
            input = NOTHING;
          }
          // A drag turns the view at once.
          s.orbit.update(1 / 20, i % 40 === 39 ? { ...input, lookYaw: (rng() - 0.5) * 1.2 } : input, false);
          look(name);
          s.move(1 / 20);
        }
      }
    }
    clean();
  });

  it('gets all the way round the web, the plants and the house, from every view', () => {
    s.world.applySnapshot(SCENES[0]);
    for (const view of VIEWPOINTS) {
      for (const way of [1, -1]) {
        s.orbit.setView(new THREE.Vector3(...view.position), new THREE.Vector3(...view.target));
        const from = s.orbit.yaw;
        for (let i = 0; i < 30 * 12; i++) {
          s.orbit.update(1 / 30, { ...NOTHING, moveX: way }, false);
          s.move(1 / 30);
        }
        if (Math.abs(s.orbit.yaw - from) < Math.PI * 2) say(`${view.id} ${way}`, `only ${(s.orbit.yaw - from).toFixed(2)}`);
      }
    }
    clean();
  });

  it('is let go of by whatever comes to where it is', () => {
    // Close in front of the calm web, where the storm blows it, and in a tear, which another scene closes.
    for (const p of [[2, 74, 1.7], [-5, 77, 0.3], [-5, 77, -0.3], [43, 104, 6]]) {
      for (const scene of SCENES) {
        s.world.applySnapshot(SCENES[1]);
        s.move(0.05);
        s.orbit.setView(new THREE.Vector3(...(p as [number, number, number])), new THREE.Vector3(0, 70, 0));
        s.world.applySnapshot(scene);
        s.move(0.05);
        // It can always be moved away: straight back, or once it has been turned a little to one side.
        const from = s.camera.position.clone();
        let out = 0;
        for (const turn of [0, 1, -1]) {
          s.orbit.setView(from, new THREE.Vector3(0, 70, 0));
          for (let i = 0; i < 60; i++) {
            s.orbit.update(1 / 30, { ...NOTHING, moveX: i < 20 ? turn : 0, moveY: i < 20 && turn ? 0 : -1 }, false);
            s.move(1 / 30);
          }
          const c = s.camera.position;
          if (s.collision.blockedAt(c.x, c.y, c.z, s.collision.roomAt(c.x, c.y, c.z) * 0.5)) say(`from ${p}`, at(c));
          out = Math.max(out, c.distanceTo(s.orbit.target));
        }
        if (out < 15) say(`from ${p}`, `held at ${out.toFixed(1)}`);
      }
    }
    clean();
  });

  it('takes over from the story where the camera is', () => {
    s.director.autoAdvance = false;
    for (let a = 0; a < CHAPTERS.length; a++) {
      s.director.start(a);
      for (let i = 0; i < CHAPTERS[a].duration * 2; i++) {
        s.play(0.5);
        if (i % 9 !== 8) continue;
        const was = s.camera.position.clone();
        s.director.stop();
        s.orbit.syncFromCamera(s.camera);
        s.orbit.update(1 / 60, NOTHING, false);
        const moved = was.distanceTo(s.camera.position);
        if (moved > 0.02 * was.distanceTo(s.orbit.target) + 0.4) say(`chapter ${a + 1}`, `moved by ${moved.toFixed(1)} from ${at(was)}`);
        s.director.start(a);
        for (let k = 0; k <= i; k++) s.play(0.5);
      }
    }
    clean();
  });
});

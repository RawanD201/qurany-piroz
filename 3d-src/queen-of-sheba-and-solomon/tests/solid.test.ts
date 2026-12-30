/**
 * Nothing passes through anything: the whole story is played without a renderer, and at every
 * step the camera, the people, the animals and the birds are looked at. What is drawn is
 * compared with the lists used here in shapes.test.ts.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { CAMEL, PERSON } from '../src/controls/solid/bodies';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { FREE_START, VIEWPOINTS } from '../src/narrative/hotspots';
import { ENVOY_PATH, PROCESSION_PATH, alongPath, cx, locationAt, sx } from '../src/world/layout';
import { createStage, type Stage } from './stage';

const STEP = 0.1;
/** Robes may brush against each other (m). */
const BRUSH = 0.12;

let s: Stage;
let bad: Map<string, string>;
const say = (key: string, text: string): void => void (bad.has(key) || bad.set(key, text));
const at = (p: { x: number; y?: number; z: number }): string => `${(p.x - (p.x < 0 ? -5000 : 5000)).toFixed(1)},${(p.y ?? 0).toFixed(1)},${p.z.toFixed(1)}`;
const clean = (): void => expect([...bad].map(([k, t]) => `${k}: ${t}`)).toEqual([]);

interface Somebody {
  id: string;
  x: number;
  z: number;
  r: number;
  seated: boolean;
}

/** Everybody who is there now, a camel as a row of posts under one name. */
function everybody(): Somebody[] {
  const { groups, camels } = s.crowds as unknown as {
    groups: Record<string, Array<{ x: number; z: number; seated: boolean }>>;
    camels: Array<{ root: { visible: boolean }; x: number; z: number; yaw: number; behind: number }>;
  };
  const out: Somebody[] = [];
  for (const [g, list] of Object.entries(groups)) list.forEach((m, k) => out.push({ id: `${g} ${k}`, x: m.x, z: m.z, r: PERSON.r, seated: m.seated }));
  for (const c of camels) if (c.root.visible) for (const [a, r] of CAMEL) out.push({ id: `camel ${c.behind}`, x: c.x + Math.sin(c.yaw) * a, z: c.z + Math.cos(c.yaw) * a, r, seated: false });
  const q = s.queen.object;
  // On her throne she is where she should be.
  if (q.visible) out.push({ id: 'queen', x: q.position.x, z: q.position.z, r: PERSON.r, seated: ['enthroned', 'council', 'receiving'].includes(s.queen.state) });
  return out;
}

function people(name: string): void {
  const all = everybody();
  all.forEach((a, i) => {
    if (!a.seated && s.collision.blocked(a.x, a.z, a.r - 0.06, 0.24)) say(`${name}: ${a.id} in something`, at(a));
    for (let k = i + 1; k < all.length; k++) {
      const b = all[k];
      if (a.id !== b.id && a.r + b.r - Math.hypot(a.x - b.x, a.z - b.z) > BRUSH) say(`${name}: ${a.id} in ${b.id}`, at(a));
    }
  });
}

interface Flying {
  x: number;
  y: number;
  z: number;
  scale: number;
  orbit: object | null;
}

function birds(name: string): void {
  const { position: cam } = s.camera;
  const flying = (s.birds as unknown as { birds: Flying[] }).birds.filter((b) => b.orbit && b.x < 0 === cam.x < 0);
  const { position: hoopoe, visible } = s.hoopoe.object;
  const far = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  flying.forEach((b, i) => {
    if (s.collision.blockedAt(b.x, b.y, b.z, 0.2 * b.scale)) say(`${name}: bird ${i} in something`, at(b));
    if (far(b, cam) < 1) say(`${name}: bird ${i} at the camera`, at(b));
    if (visible && far(b, hoopoe) < 0.2 * b.scale + 0.3) say(`${name}: bird ${i} at the hoopoe`, at(b));
    for (let k = i + 1; k < flying.length; k++) if (far(b, flying[k]) < 0.19 * (b.scale + flying[k].scale)) say(`${name}: birds ${i} and ${k}`, at(b));
  });
  if (!visible) return;
  if (far(hoopoe, cam) < 0.6) say(`${name}: hoopoe at the camera`, at(hoopoe));
  // It may touch what it lands on.
  const landing = !s.hoopoe.flying || (s.hoopoe as unknown as { flight: { u: number } }).flight.u > 0.985;
  if (!landing && s.collision.blockedAt(hoopoe.x, hoopoe.y, hoopoe.z, 0.13)) say(`${name}: hoopoe in something`, at(hoopoe));
}

/** Watches the camera from one step to the next. A cut is not looked at on the way. */
function watch(): (name: string) => void {
  const last = s.camera.position.clone();
  let cuts = s.cuts.n;
  let shot: unknown = null;
  return (name) => {
    const { position: p } = s.camera;
    const now = (s.rig as unknown as { current: unknown }).current;
    if (s.collision.blockedAt(p.x, p.y, p.z, 0.28)) say(`${name}: camera in something`, at(p));
    if (p.y < s.ground(p.x, p.z) + 0.4) say(`${name}: camera at the ground`, at(p));
    if (now === shot && cuts === s.cuts.n && last.distanceTo(p) < 100) {
      const n = Math.ceil(last.distanceTo(p) / 0.2);
      for (let i = 1; i < n; i++) {
        const q = last.clone().lerp(p, i / n);
        if (s.collision.blockedAt(q.x, q.y, q.z, 0.12)) say(`${name}: camera through something`, at(q));
      }
    }
    last.copy(p);
    cuts = s.cuts.n;
    shot = now;
  };
}

beforeEach(() => {
  s = createStage('medium');
  bad = new Map();
});

describe('the story', { timeout: 60_000 }, () => {
  it('runs from beginning to end without anything passing through anything', () => {
    const look = watch();
    s.director.start(0);
    for (let i = 0; !s.director.state.finished && i < 9000; i++) {
      s.story(STEP);
      const { chapterIndex, time } = s.director.state;
      const name = `chapter ${chapterIndex + 1} at ${time.toFixed(1)}`;
      look(name.replace(/ at.*/, ''));
      if (i % 2 === 0) birds(name.replace(/ at.*/, ''));
      if (i % 5 === 0) people(name.replace(/ at.*/, ''));
    }
    expect(s.director.state.finished).toBe(true);
    clean();
  });

  it('holds with reduced motion', () => {
    s.rig.reducedMotion = true;
    const look = watch();
    s.director.start(0);
    for (let i = 0; !s.director.state.finished && i < 4500; i++) {
      s.story(STEP * 2);
      look(`chapter ${s.director.state.chapterIndex + 1}`);
    }
    clean();
  });

  it('goes from anywhere in one chapter to any other', () => {
    s.director.autoAdvance = false;
    let flown = 0;
    let cut = 0;
    CHAPTERS.forEach((from, i) => {
      CHAPTERS.forEach((to, j) => {
        for (const part of [0.13, 0.55, 0.97]) {
          s.director.start(i);
          s.rig.play(from.shots, { blendIn: 0, startTime: from.duration * part });
          s.story(STEP);
          s.story(STEP);
          const look = watch();
          const before = s.cuts.n;
          s.director.goTo(j);
          for (let k = 0; k < 30; k++) {
            s.story(STEP);
            look(`${i + 1} (${part}) to ${j + 1}`);
          }
          if (from.location !== to.location) expect(s.cuts.n).toBe(before + 1);
          else if (s.cuts.n > before) cut++;
          else flown++;
        }
      });
    });
    clean();
    // Within one place most ways are still flown.
    expect(flown).toBeGreaterThan(cut * 0.6);
  });
});

describe('the visitor', { timeout: 60_000 }, () => {
  const rng = createRng(77);
  const spots = [...VIEWPOINTS, ...CHAPTERS.map((c) => c.exploreSpawn)];

  it('is set down where there is room, from every part of the story', () => {
    s.director.autoAdvance = false;
    for (const [i, c] of CHAPTERS.entries()) {
      s.director.start(i);
      s.rig.play(c.shots, { blendIn: 0 });
      for (let t = 0; t < c.duration; t += STEP * 4) {
        s.story(STEP * 4);
        if (rng() > 0.2) continue;
        const { position, quaternion } = s.camera;
        const [p, q] = [position.clone(), quaternion.clone()];
        s.player.syncFromCamera(s.camera);
        if (!s.collision.isFree(position.x, position.z)) say(`chapter ${i + 1}: set down in something`, at(position));
        position.copy(p);
        quaternion.copy(q);
      }
      s.world.applySnapshot({ ...c.initial, ...(c.final ?? {}) });
      s.player.teleport(c.exploreSpawn.x, c.exploreSpawn.z, 0);
      const { x, z } = s.player.position;
      if (!s.collision.isFree(x, z)) say(`chapter ${i + 1}: explore`, at(s.player.position));
      if (Math.hypot(x - c.exploreSpawn.x, z - c.exploreSpawn.z) > 1.5) say(`chapter ${i + 1}: explore far off`, at(s.player.position));
    }
    clean();
  });

  it('never gets into anything or anybody, and can always step out', () => {
    const out = { x: 0, z: 0 };
    for (const [i, c] of CHAPTERS.entries()) {
      s.world.applySnapshot({ ...c.initial, ...(c.final ?? {}), ...(i === 5 ? c.initial : {}), ...(i === 3 ? { envoys: 'arriving' as const } : {}) });
      for (const spot of spots.filter((v) => locationAt(v.x) === c.location)) {
        s.player.teleport(spot.x, spot.z, 0);
        const v = s.player.position;
        s.visit(v);
        let a = rng() * 6.28;
        for (let k = 0; k < 160; k++) {
          if (k % 12 === 0) a += (rng() - 0.5) * 2.4;
          s.collision.move(v.x, v.z, Math.sin(a) * 0.32, Math.cos(a) * 0.32, out);
          v.x = out.x;
          v.z = out.z;
          v.y = s.ground(v.x, v.z) + 1.62;
          s.camera.position.copy(v);
          s.move(STEP);
          if (s.collision.blocked(v.x, v.z, 0.33)) say(`chapter ${i + 1}: visitor in something`, at(v));
          const feet = v.y - 1.62;
          const deep = s.people.depth(v.x, v.z, 0.35, feet, feet + 1.8);
          if (deep > 0.1) say(`chapter ${i + 1}: visitor ${deep.toFixed(2)} in somebody`, at(v));
          if (k % 20 > 0) continue;
          let free = 0;
          for (let b = 0; b < 8; b++) {
            s.collision.move(v.x, v.z, Math.sin(b * 0.785) * 0.2, Math.cos(b * 0.785) * 0.2, out);
            if (Math.hypot(out.x - v.x, out.z - v.z) > 0.1) free++;
          }
          if (!free) say(`chapter ${i + 1}: shut in`, at(v));
        }
      }
    }
    clean();
  });

  it('is waited for by those who walk', () => {
    const wait = (seconds: number, name: string): void => {
      for (let t = 0; t < seconds; t += STEP) {
        s.move(STEP);
        const v = s.player.position;
        const deep = s.people.depth(v.x, v.z, 0.35, s.ground(v.x, v.z), v.y);
        if (deep > 0.02) say(name, `${deep.toFixed(2)} at ${at(v)}`);
      }
    };
    const stand = (x: number, z: number): void => {
      s.player.teleport(x, z, 0);
      s.visit(s.player.position);
    };
    // Before the envoys, the camels and the Queen, and on the way of the townspeople.
    s.world.applySnapshot({ ...CHAPTERS[3].initial });
    for (const u of [215, 200]) {
      const p = alongPath(ENVOY_PATH, u);
      stand(p.x + 0.8, p.z);
      wait(20, 'envoys');
    }
    for (const u of [6, 60, 128]) {
      s.world.applySnapshot({ ...CHAPTERS[5].initial });
      const p = alongPath(PROCESSION_PATH, u);
      stand(p.x, p.z);
      wait(u > 100 ? 140 : 12, 'the Queen');
      expect(Math.hypot(s.queen.object.position.x - p.x, s.queen.object.position.z - p.z)).toBeGreaterThan(0.7);
    }
    s.world.applySnapshot(s.FREE_WORLD);
    for (const [x, z] of [[1.8, 120], [-2.4, 150], [3.4, 170], [-4, 200], [0, 150]]) {
      stand(sx(x), z);
      wait(40, 'the townspeople');
    }
    clean();
  });

  it('still reaches every place on foot', () => {
    for (const loc of ['sheba', 'court'] as const) {
      s.world.applySnapshot({ ...s.FREE_WORLD, sheba: 'hidden', advisers: 'hidden', courtiers: 'hidden', throne: loc === 'sheba' ? 'court' : 'sheba' });
      s.visit(null);
      const g = 0.5;
      const start = FREE_START[loc];
      const key = (i: number, k: number): number => i * 100003 + k;
      const seen = new Set([key(0, 0)]);
      const queue: Array<[number, number]> = [[0, 0]];
      const out = { x: 0, z: 0 };
      for (let q = 0; q < queue.length; q++) {
        const [i, k] = queue[q];
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = key(i + di, k + dk);
          const [x, z] = [start.x + (i + di) * g, start.z + (k + dk) * g];
          // Only around the buildings: the fields would take long.
          if (seen.has(n) || z > start.z + 4 || Math.abs(x - start.x) > (z > 100 ? 8 : 140) || z < -100) continue;
          s.collision.move(start.x + i * g, start.z + k * g, di * g, dk * g, out);
          if (Math.hypot(out.x - x, out.z - z) > 0.05) continue;
          seen.add(n);
          queue.push([i + di, k + dk]);
        }
      }
      const goals: Array<[number, number]> = [...spots.filter((v) => locationAt(v.x) === loc).map((v): [number, number] => [v.x, v.z]), ...(loc === 'sheba' ? [[sx(0), -42], [sx(35), -25], [sx(-15), -30]] : [[cx(3), -78], [cx(-50), 60], [cx(50), 20], [cx(-128), 40], [cx(0), 80]]) as Array<[number, number]>];
      for (const [x, z] of goals) {
        const [i, k] = [Math.round((x - start.x) / g), Math.round((z - start.z) / g)];
        const near = [-2, -1, 0, 1, 2].some((a) => [-2, -1, 0, 1, 2].some((b) => seen.has(key(i + a, k + b))));
        if (!near) say(`${loc}: not reached`, at({ x, z }));
      }
    }
    clean();
  });
});

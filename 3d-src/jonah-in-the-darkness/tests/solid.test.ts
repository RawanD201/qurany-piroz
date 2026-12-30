/**
 * Nothing passes through anything: the whole story is played without a renderer, and the
 * visitor swims, hovers and walks among the ship, the fish, the rocks and the houses. At every
 * step the camera and all who move are held against what is drawn (stage.ts), not against the
 * bodies used in the simulation.
 */
import * as THREE from 'three';
import { beforeEach, describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import type { InputSnapshot } from '../src/core/modules';
import type { FreeWorld } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS, lookAngles } from '../src/narrative/hotspots';
import { BOUNDS, JETTY, REST, SHORE_X, SHORE_Z, TOWN } from '../src/world/layout';
import { FREE_SHIP, LIGHT_HALF, WHALE_NOSE } from '../src/world/story';
import { createStage, type Stage } from './stage';

const STEP = 0.125;
/** What a camera keeps free around itself: more than its near plane reaches (m). */
const CLEAR = 0.24;
const STILL: InputSnapshot = { moveX: 0, moveY: 0, moveZ: 0, fast: false, lookYaw: 0, lookPitch: 0 };

let s: Stage;
let bad: Map<string, string>;
const say = (key: string, text: string): void => void (bad.has(key) || bad.set(key, text));
const at = (p: { x: number; y: number; z: number }): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;
const clean = (): void => expect([...bad].map(([k, t]) => `${k}: ${t}`)).toEqual([]);

/** Watches the camera from one step to the next. What happens while the screen is black is not seen, and a cut has no way. */
function watch(): (name: string, cut?: boolean) => void {
  const follow = s.drawn.follow(s.camera.position);
  let dark = s.fade() > 0.99;
  let shot: unknown = null;
  return (name, cut = false) => {
    const p = s.camera.position;
    const now = (s.rig as unknown as { lastShot: unknown }).lastShot;
    const wasDark = dark;
    dark = s.fade() > 0.99;
    const t = follow(p, !cut && now === shot && !(dark || wasDark));
    shot = now;
    if (t) say(`${name}: camera through ${t.name}`, `${s.director.state.time.toFixed(1)} s, ${at(p)}`);
    if (dark) return;
    const n = s.drawn.near(p, CLEAR);
    if (n) say(`${name}: camera at ${n.name}`, `${s.director.state.time.toFixed(1)} s, ${n.d.toFixed(2)} m, ${at(p)}`);
    if (p.y < s.terrain.heightAt(p.x, p.z) + CLEAR) say(`${name}: camera at the ground`, at(p));
  };
}

const m = new THREE.Matrix4();
const v = new THREE.Vector3();
const sailorsNow = (): THREE.Vector3[] => {
  const all = s.ship.object.getObjectByName('Sailors') as THREE.InstancedMesh;
  return Array.from({ length: all.count }, (_, i) => {
    all.getMatrixAt(i, m);
    return new THREE.Vector3().setFromMatrixPosition(m);
  });
};

/** The sailors stand and walk beside each other, the light, the mast and the cargo; the light goes round all of it. */
function onBoard(name: string): void {
  const { ship, light } = s.story;
  if (!ship.visible) return;
  const l = s.drawn.inShip(v.set(light.pos.x, light.pos.y, light.pos.z));
  const aboard = light.phase === 'aboard' || light.phase === 'falling';
  const all = sailorsNow();
  // They are 0.27 to 0.33 m wide to each side; 0.12 m of cloth may touch.
  all.forEach((p, i) => {
    for (const [j, q] of all.entries()) if (j > i && Math.hypot(p.x - q.x, p.z - q.z) < 0.54) say(`${name}: sailors ${i} and ${j}`, `${s.director.state.time.toFixed(1)} s`);
    if (aboard && Math.hypot(p.x - l.x, p.z - l.z) < 0.5) say(`${name}: sailor ${i} in the light`, `${s.director.state.time.toFixed(1)} s`);
    for (const [h, r] of [[0.35, 0.2], [0.8, 0.15], [1.3, 0.16]]) {
      const t = s.drawn.timber.near(p.x, p.y + h, p.z, r);
      if (t) say(`${name}: sailor ${i} in ${t.name}`, `${s.director.state.time.toFixed(1)} s, ${at(p)}`);
    }
  });
  if (!aboard && light.phase !== 'ashore') return;
  // It is a glow that fades towards its ends.
  for (const h of [0.22 - LIGHT_HALF, -0.3, 0.3]) {
    const t = s.drawn.timber.near(l.x, l.y + h, l.z, 0.15) ?? s.drawn.standing[0].near(light.pos.x, light.pos.y + h, light.pos.z, 0.13);
    if (t) say(`${name}: the light in ${t.name}`, `${s.director.state.time.toFixed(1)} s, ${at(l)}, ${h.toFixed(2)}`);
  }
}

/** The ship and the fish keep off the ground, the rocks, the jetty and each other. */
function afloat(name: string): void {
  const look = (o: THREE.Object3D, points: number[][], r: number): void => {
    for (const p of points) {
      o.localToWorld(v.set(p[0], p[1], p[2]));
      if (v.y < s.terrain.heightAt(v.x, v.z) + 0.2) say(`${name}: ${o.name} at the ground`, `${s.director.state.time.toFixed(1)} s, ${at(v)}`);
      for (const g of s.drawn.standing) {
        const t = g.near(v.x, v.y, v.z, r);
        if (t) say(`${name}: ${o.name} at ${t.name}`, at(v));
      }
      if (o === s.whale.object && s.story.ship.visible && v.distanceTo(s.ship.object.position) < 14) say(`${name}: the fish at the ship`, at(v));
    }
  };
  const along = [-10, -7, -4, -1, 2, 5, 8, 10];
  if (s.story.ship.visible) look(s.ship.object, along.flatMap((z) => [[0, -1.5, z], [2.6, 0, z], [-2.6, 0, z], [6, 12.4, 1.6], [-6, 12.4, 1.6]]), 0.5);
  if (s.story.whale.visible) look(s.whale.object, [...along.flatMap((z) => [[0, -2.5, z], [2.3, 0, z], [-2.3, 0, z], [0, 2.6, z]]), [5.4, -3.6, 5], [-5.4, -3.6, 5], [5.6, 0, -16.5], [-5.6, 0, -16.5], [0, 0, WHALE_NOSE]], 0.3);
}

beforeEach(() => {
  s = createStage('low');
  bad = new Map();
});

describe('the story', { timeout: 180_000 }, () => {
  it('runs from beginning to end without anything passing through anything', () => {
    s.director.start(0);
    const look = watch();
    for (let i = 0; !s.director.state.finished && i < 6000; i++) {
      s.play(STEP);
      const { chapterIndex, time } = s.director.state;
      const name = `chapter ${chapterIndex + 1}`;
      look(name);
      // As each chapter goes on, every shot is where it was meant to be; only where it goes through the fish's side, while it is dark, it is held back at the wall.
      const { off } = (s.rig as unknown as { guard: { off: THREE.Vector3 } }).guard;
      if (s.fade() < 0.01 && Math.hypot(off.x, off.y, off.z) > 0.05) say(`${name}: camera pushed aside`, `${time.toFixed(1)} s, ${at(s.camera.position)}`);
      onBoard(name);
      if (i % 4 === 0) afloat(name);
    }
    expect(s.director.state.finished).toBe(true);
    clean();
  });

  it('holds with reduced motion', () => {
    s.rig.reducedMotion = true;
    s.director.start(0);
    const look = watch();
    for (let i = 0; !s.director.state.finished && i < 3000; i++) {
      s.play(STEP * 2);
      look(`chapter ${s.director.state.chapterIndex + 1}`);
    }
    clean();
  });

  it('goes from anywhere in one chapter to any other, and from any view into the story', () => {
    s.director.autoAdvance = false;
    let blended = 0;
    let ways = 0;
    const into = (b: number, name: string): void => {
      s.director.goTo(b);
      let look: ReturnType<typeof watch> | null = null;
      for (let i = 0; i < 30; i++) {
        look ??= watch();
        s.play(0.1);
        const flies = (s.rig as unknown as { blendIn: number }).blendIn > 0;
        if (i === 0) {
          ways++;
          if (flies) blended++;
        }
        look(name, i === 0 && !flies);
      }
    };
    for (let a = 0; a < CHAPTERS.length; a++) {
      for (const share of [0.02, 0.2, 0.55, 0.97]) {
        for (let b = 0; b < CHAPTERS.length; b++) {
          s.director.start(a);
          for (let i = 0; i < (CHAPTERS[a].duration * share) / 0.5; i++) s.play(0.5);
          into(b, `chapter ${a + 1} at ${share} to ${b + 1}`);
        }
      }
    }
    for (const view of VIEWPOINTS) {
      for (let b = 0; b < CHAPTERS.length; b++) {
        s.director.stop();
        s.setFreeWorld(view.world);
        setDown(view.id);
        into(b, `${view.id} to chapter ${b + 1}`);
      }
    }
    // The places lie far apart: most chapters begin with the sim's own cut from black, the near ones are flown to.
    expect(blended / ways).toBeGreaterThan(0.05);
    clean();
  });
});

const setDown = (id: string): void => {
  const w = VIEWPOINTS.find((q) => q.id === id)!;
  if (id === 'inside') return s.swim.enterInside(Math.PI);
  const a = lookAngles(w.x, w.y, w.z, w.look);
  s.swim.teleport(w.x, w.y, w.z, a.yaw, a.pitch);
};

/** Goes about near some place, again and again straight at something. */
function wander(name: string, world: FreeWorld, from: () => THREE.Vector3, goal: () => THREE.Vector3, seed: number, runs = 8, seconds = 9): void {
  const rng = createRng(seed);
  s.setFreeWorld(world);
  for (let run = 0; run < runs; run++) {
    const p = from().add(new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(26));
    s.swim.teleport(p.x, p.y, p.z, 0);
    const look = watch();
    look(name, true);
    let input = STILL;
    for (let i = 0; i < seconds * 20; i++) {
      if (i % 30 === 0) {
        const g = goal().add(new THREE.Vector3(rng() - 0.5, rng() - 0.3, rng() - 0.5).multiplyScalar(9));
        const c = s.swim.position;
        const a = lookAngles(c.x, c.y, c.z, [g.x, g.y, g.z]);
        s.swim.yaw = a.yaw;
        s.swim.pitch = a.pitch;
        input = { ...STILL, moveY: rng() < 0.85 ? 1 : 0, moveX: rng() < 0.4 ? rng() * 2 - 1 : 0, moveZ: rng() < 0.25 ? Math.sign(rng() - 0.5) : 0, fast: rng() < 0.7 };
      }
      s.explore(1 / 20, input);
      look(name);
      if (s.swim.ensureValidPosition()) say(`${name}: is set down again`, at(s.swim.position));
    }
  }
}

describe('exploring', { timeout: 180_000 }, () => {
  it('swims and hovers round the ship without passing through it', () => {
    const here = (): THREE.Vector3 => new THREE.Vector3(s.story.ship.pos.x, 3, s.story.ship.pos.z);
    wander('the ship', 'night', here, here, 3, 14);
    // Among the ropes and at the sail.
    wander('the sail', 'night', () => here().setY(13), () => here().setY(9), 4, 14);
    clean();
  });

  it('swims round the great fish, which waits for whoever is before it', () => {
    const there = (): THREE.Vector3 => new THREE.Vector3(s.story.whale.pos.x, s.story.whale.pos.y, s.story.whale.pos.z);
    wander('the fish', 'night', there, there, 5, 20);
    // Somebody floats before its head: it comes near and stops; when they leave it goes on.
    s.setFreeWorld('night');
    const ahead = s.whale.object.localToWorld(new THREE.Vector3(1, 0.5, WHALE_NOSE + 14));
    s.swim.teleport(ahead.x, ahead.y, ahead.z, 0);
    const was = s.swim.position.clone();
    const look = watch();
    for (let i = 0; i < 30 * 20; i++) {
      s.explore(1 / 20, STILL);
      look('before the fish');
    }
    expect(s.swim.position.distanceTo(was)).toBeLessThan(0.7);
    const waited = s.freeTime();
    for (let i = 0; i < 6 * 20; i++) s.explore(1 / 20, STILL);
    expect(s.freeTime() - waited).toBeLessThan(0.5);
    s.swim.teleport(ahead.x, ahead.y + 14, ahead.z, 0);
    for (let i = 0; i < 6 * 20; i++) s.explore(1 / 20, STILL);
    expect(s.freeTime() - waited).toBeGreaterThan(3);
    clean();
  });

  it('moves within the fish without touching its walls or the light', () => {
    s.setFreeWorld('night');
    const rng = createRng(9);
    s.swim.enterInside(Math.PI);
    const look = watch();
    let input = STILL;
    for (let i = 0; i < 60 * 20; i++) {
      if (i % 25 === 0) input = { ...STILL, moveY: 1, moveZ: rng() < 0.4 ? Math.sign(rng() - 0.5) : 0, fast: rng() < 0.5, lookYaw: (rng() - 0.5) * 0.2, lookPitch: (rng() - 0.5) * 0.06 };
      s.explore(1 / 20, input);
      look('within');
      const p = s.drawn.inFish(s.camera.position);
      const l = s.story.light.local!;
      if (Math.hypot(p.x - l.x, p.z - l.z) < 0.5 && p.y < l.y + LIGHT_HALF) say('within: in the light', at(p));
    }
    clean();
    // One can get past the light to the other side.
    s.swim.enterInside(Math.PI);
    for (let i = 0; i < 7 * 20; i++) {
      s.explore(1 / 20, i < 30 ? { ...STILL, moveX: 1 } : { ...STILL, moveY: 1 });
      look('past the light');
    }
    expect(s.drawn.inFish(s.camera.position).z).toBeGreaterThan(4);
    clean();
  });

  it('walks on the shore, among the houses and on the jetty', () => {
    const on = (x: number, z: number): (() => THREE.Vector3) => () => new THREE.Vector3(x, s.terrain.heightAt(x, z) + 1.65, z);
    wander('the plant', 'dawn', on(REST.x, REST.z), on(REST.x, REST.z), 6, 8);
    wander('the shore', 'dawn', on(SHORE_X + 60, SHORE_Z + 60), on(SHORE_X + 90, SHORE_Z + 120), 7, 6);
    wander('the town', 'dawn', on(TOWN.x - 60, TOWN.z), on(TOWN.x, TOWN.z + 40), 8, 14);
    wander('the jetty', 'dawn', on(JETTY.x0 - 15, JETTY.z), () => new THREE.Vector3(JETTY.x1 + 10, 2, JETTY.z), 9, 10);
    clean();
    // Up the beach onto the planks and along them to their end.
    s.swim.teleport(JETTY.x0 + 6, 3, JETTY.z, Math.PI / 2);
    for (let i = 0; i < 25 * 20 && s.swim.position.x > JETTY.x1 + 1; i++) s.explore(1 / 20, { ...STILL, moveY: 1 });
    expect(s.swim.position.x).toBeLessThan(JETTY.x1 + 2);
    expect(s.swim.position.y).toBeCloseTo(JETTY.deck + 1.65, 1);
  });

  it('keeps above the ground as it is drawn, also in the hills and in the deep', () => {
    const rng = createRng(12);
    s.setFreeWorld('dawn');
    for (let i = 0; i < 3000; i++) {
      const x = BOUNDS.minX + rng() * (BOUNDS.maxX - BOUNDS.minX);
      const z = BOUNDS.minZ + rng() * (BOUNDS.maxZ - BOUNDS.minZ);
      s.swim.teleport(x, i % 2 ? -400 : 2, z, 0);
      s.explore(1 / 20, { ...STILL, moveY: 1 });
      const p = s.swim.position;
      if (p.y < s.terrain.heightAt(p.x, p.z) + 0.9) say('below the ground', at(p));
    }
    clean();
  });

  it('is let go of by whatever comes to where it is', () => {
    // In the hull, under the sail, in the fish, in a house and in a rock; from another world, or as one jumps there.
    const places: Array<[FreeWorld, () => THREE.Vector3]> = [
      ['night', () => new THREE.Vector3(FREE_SHIP.x, 0.5, FREE_SHIP.z)],
      ['night', () => s.ship.object.localToWorld(new THREE.Vector3(0.4, 9, 2.4))],
      ['night', () => s.whale.object.localToWorld(new THREE.Vector3(1.2, 0.8, -7))],
      ['night', () => s.whale.object.localToWorld(new THREE.Vector3(3.5, -2.4, 6))],
      ['dawn', () => new THREE.Vector3(...middle(s.town.solids[3]))],
      ['dawn', () => new THREE.Vector3(...middle(s.terrain.solids.find((b) => b.hi[1] - b.lo[1] > 1.6 && b.lo[1] > 1)!))],
    ];
    for (const [i, [world, place]] of places.entries()) {
      s.setFreeWorld(world);
      s.explore(0.05, STILL);
      const p = place();
      s.swim.teleport(p.x, p.y, p.z, 0);
      s.explore(0.05, STILL);
      const start = s.swim.position.clone();
      const n = s.drawn.near(s.camera.position, CLEAR);
      if (n) say(`place ${i}`, `at ${n.name}`);
      if (start.distanceTo(p) > 9) say(`place ${i}`, `set down ${start.distanceTo(p).toFixed(1)} m away`);
      // From there one can go on.
      let far = 0;
      for (const yaw of [0, 1.6, 3.1, -1.6]) {
        s.swim.teleport(start.x, start.y, start.z, yaw);
        for (let k = 0; k < 60; k++) s.explore(0.05, { ...STILL, moveY: 1 });
        far = Math.max(far, start.distanceTo(s.swim.position));
      }
      if (far < 5) say(`place ${i}`, `only ${far.toFixed(1)} m further`);
    }
    clean();
  });

  it('takes over from the story where the camera is', () => {
    for (let a = 0; a < CHAPTERS.length; a++) {
      s.director.start(a);
      s.director.autoAdvance = false;
      for (let i = 0; i < CHAPTERS[a].duration * 4; i++) {
        s.play(0.25);
        if (i % 13 !== 12 || s.fade() > 0.5) continue;
        const was = s.camera.position.clone();
        // Exploring has its limits; the last chapter flies higher.
        was.y = Math.min(was.y, BOUNDS.maxY);
        s.swim.setWorld(s.story, s.time());
        s.swim.syncFromCamera(s.camera);
        const moved = was.distanceTo(s.camera.position);
        if (moved > 1.2) say(`chapter ${a + 1}`, `moved by ${moved.toFixed(1)} from ${at(was)}`);
        const n = s.drawn.near(s.camera.position, CLEAR);
        if (n) say(`chapter ${a + 1}: at ${n.name}`, at(was));
        s.camera.position.copy(was);
      }
    }
    clean();
  });
});

const middle = (b: { lo: readonly number[]; hi: readonly number[] }): [number, number, number] => [0, 1, 2].map((k) => (b.lo[k] + b.hi[k]) / 2) as [number, number, number];

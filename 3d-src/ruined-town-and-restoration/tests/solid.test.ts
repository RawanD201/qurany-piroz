/** Nothing passes through anything: not the man, not his donkey, not the birds, not the visitor, and not the story's camera. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Birds } from '../src/world/effects/Birds';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { EYE_HEIGHT, LOCATIONS as L, buildings, toWorld } from '../src/world/layout';
import { stage } from './stage';

const s = stage('medium');
const { camera, collision, director, donkey, groundAt, guard, traveller } = s;
const DT = 1 / 8;
const at = (p: THREE.Vector3): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

/** Whether the story cuts between these two moments of a chapter: from one shot to the next, or at once where no open way leads to its first. */
function cuts(c: number, from: number, to: number): boolean {
  let end = 0;
  return from <= 0 || CHAPTERS[c].shots.some((shot) => (end += shot.duration) >= from - 1e-6 && end <= to + 1e-6);
}

/** Plays chapter `c` on for some seconds, from its beginning, and looks where the camera, the man and the donkey go. */
function watch(c: number, seconds: number, bad: Set<string>, when: string, dt = DT): void {
  const was = camera.position.clone();
  const man = new THREE.Vector3();
  for (let t = 0; t < seconds; t += dt) {
    s.step(dt);
    const p = camera.position;
    const here = `${when} ${t.toFixed(1)} s, ${at(p)}`;
    if (collision.blockedAt(p.x, p.y, p.z, 0.3)) bad.add(`${here}: in something`);
    if (p.y < groundAt(p.x, p.z) + 0.5) bad.add(`${here}: in the ground`);
    if (!guard.clear(was, p, 0.2) && !cuts(c, t, t + dt)) bad.add(`${here}: through something from ${at(was)}`);
    was.copy(p);
    traveller.getFocus(man);
    const d = donkey.position;
    const there = { man: traveller.state !== 'hidden', donkey: donkey.state !== 'hidden' && donkey.state !== 'remains' };
    if (there.man && !collision.isWalkable(man.x, man.z)) bad.add(`${here}: the man in something`);
    if (there.donkey && !collision.isWalkable(d.x, d.z)) bad.add(`${here}: the donkey in something`);
    if (there.man && there.donkey && s.bodies.depth(man.x, man.z, 0.3, traveller) > 0.12) bad.add(`${here}: the man and the donkey in one another`);
  }
}

describe('the story', () => {
  CHAPTERS.forEach((ch, c) => {
    it(`keeps the man, the donkey and the camera out of everything: ${ch.id}`, () => {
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
    for (const v of VIEWPOINTS) {
      for (let c = 0; c < CHAPTERS.length; c++) {
        const p = collision.nearestWalkable(v.x, v.z, { x: 0, z: 0 });
        camera.position.set(p.x, collision.groundHeight(p.x, p.z) + EYE_HEIGHT, p.z);
        director.goTo(c);
        watch(c, 3.5, bad, `${v.id} to ${c}`);
      }
    }
    expect([...bad].slice(0, 12), `${bad.size}`).toEqual([]);
  });

  it('lets the birds fly round the hill and the trees', () => {
    s.setLand(1, 100);
    const birds = new Birds({ shared: s.shared, groundAt, scale: 1, blockedAt: (x, y, z, r) => collision.blockedAt(x, y, z, r) });
    birds.life = 1;
    const flock = birds.object.children[0] as THREE.InstancedMesh;
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const bad = new Set<string>();
    for (let t = 0; t < 40; t += 0.25) {
      birds.update({ dt: 0.25, time: t, realDt: 0.25, camera, reducedMotion: false });
      for (let i = 0; i < flock.count; i++) {
        flock.getMatrixAt(i, m);
        p.setFromMatrixPosition(m);
        if (p.y < groundAt(p.x, p.z) + 1 || collision.blockedAt(p.x, p.y, p.z, 0.4)) bad.add(`${t} s: bird ${i} at ${at(p)}`);
      }
    }
    expect([...bad].slice(0, 12), `${bad.size}`).toEqual([]);
  });
});

/** Walks straight on for so many metres; how far one got. */
function walk(x: number, z: number, dx: number, dz: number, far: number): { x: number; z: number } {
  const out = { x, z };
  for (let d = 0; d < far; d += 0.05) collision.move(out.x, out.z, dx * 0.05, dz * 0.05, out);
  return out;
}

/** Whether one can get this far away, whichever way round. */
function leaves(from: { x: number; z: number }, far: number): boolean {
  const seen = new Set<string>();
  const next = [from];
  while (next.length) {
    const p = next.pop()!;
    if (Math.hypot(p.x - from.x, p.z - from.z) > far) return true;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = collision.move(p.x, p.z, dx * 0.3, dz * 0.3, { x: 0, z: 0 });
      const key = `${Math.round((q.x - from.x) / 0.15)},${Math.round((q.z - from.z) / 0.15)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      // Steps that lead away are tried first.
      if (dx * (p.x - from.x) + dz * (p.z - from.z) >= 0) next.push(q);
      else next.unshift(q);
    }
  }
  return false;
}

describe('the visitor', () => {
  it('is stopped by the man and by the donkey, and can step away from them', () => {
    s.world.applySnapshot(CHAPTERS[7].initial);
    const r = L.recognition;
    expect(walk(r.x + 4, r.z, -1, 0, 6).x).toBeGreaterThan(r.x + 0.6);
    // Someone set down in front of the visitor does not hold them.
    expect(walk(r.x + 0.3, r.z, 1, 0, 2).x).toBeGreaterThan(r.x + 1.8);
    const d = L.donkey;
    expect(walk(d.x, d.z + 4, 0, -1, 6).z).toBeGreaterThan(d.z + 0.6);
    s.world.applySnapshot(CHAPTERS[0].initial);
    expect(walk(r.x + 4, r.z, -1, 0, 6).x, 'nobody there').toBeLessThan(r.x - 1);
  });

  it('gets into every house and out again', () => {
    s.world.applySnapshot(CHAPTERS[0].initial);
    const shut: number[] = [];
    for (const b of buildings()) {
      // Somewhere in it one can stand, and from there the square can be reached.
      let inside = false;
      for (let i = -3; i <= 3 && !inside; i++) {
        for (let j = -3; j <= 3 && !inside; j++) {
          const [x, z] = toWorld(b, (i / 3) * (b.w / 2 - 1), (j / 3) * (b.d / 2 - 1));
          inside = collision.isWalkable(x, z) && leaves({ x, z }, Math.hypot(b.w, b.d) + 3);
        }
      }
      if (!inside) shut.push(b.index);
    }
    expect(shut).toEqual([]);
  });
});

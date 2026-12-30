/** Nothing passes through anything: not the two men, not the visitor, and not the story's camera. */
import type { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { ARBOR_HALF, EYE_HEIGHT, GARDENS, WEST, vineRows } from '../src/world/layout';
import { stage } from './stage';

const s = stage('low');
const { camera, collision, director, ground, guard } = s;
const men = Object.values((s.characters as unknown as { actors: Record<string, { visible: boolean; x: number; z: number }> }).actors);
const DT = 1 / 8;
const at = (p: Vector3): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

/** Whether the story cuts between these two moments of a chapter: from one shot to the next, or at once where no open way leads to its first. */
function cuts(c: number, from: number, to: number): boolean {
  let end = 0;
  return from <= 0 || CHAPTERS[c].shots.some((shot) => (end += shot.duration) >= from - 1e-6 && end <= to + 1e-6);
}

/** Plays chapter `c` on for some seconds, from its beginning, and looks where the camera and the two men go. */
function watch(c: number, seconds: number, bad: Set<string>, when: string, dt = DT): void {
  const was = camera.position.clone();
  for (let t = 0; t < seconds; t += dt) {
    s.step(dt);
    const p = camera.position;
    const here = `${when} ${t.toFixed(1)} s, ${at(p)}`;
    if (collision.blockedAt(p.x, p.y, p.z, 0.3)) bad.add(`${here}: in something`);
    if (p.y < ground(p.x, p.z) + 0.5) bad.add(`${here}: in the ground`);
    if (!guard.clear(was, p, 0.2) && !cuts(c, t, t + dt)) bad.add(`${here}: through something from ${at(was)}`);
    was.copy(p);
    for (const m of men) if (m.visible && !collision.isWalkable(m.x, m.z)) bad.add(`${here}: one of the men in something at ${m.x.toFixed(1)},${m.z.toFixed(1)}`);
    if (men.every((m) => m.visible) && Math.hypot(men[0].x - men[1].x, men[0].z - men[1].z) < 0.7) bad.add(`${here}: the men in one another`);
  }
}

describe('the story', () => {
  CHAPTERS.forEach((ch, c) => {
    it(`keeps the two men and the camera out of everything: ${ch.id}`, () => {
      const bad = new Set<string>();
      director.goTo(c);
      watch(c, ch.duration, bad, ch.id);
      expect([...bad]).toEqual([]);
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
          for (let t = 0; t < 3 + ((from * 23 + to * 17) % 80); t += 0.5) s.step(0.5);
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
        camera.position.set(p.x, ground(p.x, p.z) + EYE_HEIGHT, p.z);
        director.goTo(c);
        watch(c, 3.5, bad, `${v.id} to ${c}`);
      }
    }
    expect([...bad]).toEqual([]);
  });
});

/** Walks straight on for so many metres; how far one got. */
function walk(x: number, z: number, dx: number, dz: number, far: number): { x: number; z: number } {
  const out = { x, z };
  for (let d = 0; d < far; d += 0.1) collision.move(out.x, out.z, dx * 0.1, dz * 0.1, out);
  return out;
}

/** How far away one can get, whichever way round, up to 20 m. */
function roam(from: { x: number; z: number }): number {
  const seen = new Set<string>();
  const next = [from];
  let far = 0;
  while (next.length && far < 20) {
    const p = next.pop()!;
    far = Math.max(far, Math.hypot(p.x - from.x, p.z - from.z));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = walk(p.x, p.z, dx, dz, 0.4);
      // Counted from the start, so that no step falls on the edge between two cells.
      const key = `${Math.round((q.x - from.x) / 0.2)},${Math.round((q.z - from.z) / 0.2)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      // Steps that lead away are tried first.
      if (dx * (p.x - from.x) + dz * (p.z - from.z) >= 0) next.push(q);
      else next.unshift(q);
    }
  }
  return far;
}

describe('the visitor', () => {
  it('is stopped by the two men and by the labourers, and can step away from them', () => {
    director.goTo(2);
    s.step(0.1);
    director.stop();
    const [owner] = men;
    const end = walk(owner.x + 4, owner.z, -1, 0, 6);
    expect(end.x).toBeGreaterThan(owner.x + 0.6);
    // Someone set down in front of the visitor does not hold them.
    const away = walk(owner.x + 0.3, owner.z, 1, 0, 2);
    expect(away.x).toBeGreaterThan(owner.x + 1.8);
    expect(collision.isWalkable(-34, 24), 'the reaper').toBe(false);
    s.characters.setWorkersVisible(false);
    expect(collision.isWalkable(-34, 24), 'nobody there').toBe(true);
    s.characters.setWorkersVisible(true);
  });

  it('goes over the bridge and through the gates, but not through rails, rows and posts', () => {
    s.setRuin(0);
    s.characters.place('owner', null);
    s.characters.place('companion', null);
    s.step(0.01);
    expect(walk(-40, -0.4, 1, 0, 80).x, 'over the bridge').toBeGreaterThan(38);
    const rail = walk(2, 0, 0, 1, 6);
    expect(rail.z).toBeLessThan(1.4);
    const [row] = vineRows();
    const mid = (row.x0 + row.x1) / 2;
    expect(Math.abs(walk(mid, row.z - 1.6, 0, 1, 4).z - row.z)).toBeGreaterThan(0.7);
    expect(walk(WEST.gateX + 6, 0, -1, 0, 40).x, 'under the arbor').toBeLessThan(WEST.gateX - 30);
  });

  it('is not shut in between fallen trellises', () => {
    s.setRuin(1);
    for (const g of GARDENS) {
      for (let x = g.arborX0 + 2; x < g.arborX1 - 2; x += 9) {
        const start = collision.nearestWalkable(x, 0, { x: 0, z: 0 });
        expect(Math.hypot(start.x - x, start.z), `near ${x}`).toBeLessThan(ARBOR_HALF * 2.5);
        expect(roam(start), `from ${x}`).toBeGreaterThan(18);
      }
    }
    s.setRuin(0);
  });
});

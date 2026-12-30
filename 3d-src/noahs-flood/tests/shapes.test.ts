/**
 * What is drawn against what is known to be solid: wherever a visitor may stand, and wherever the
 * story's camera comes close to something, the drawn shapes themselves are far enough away.
 */
import { Box3, Matrix4, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { mulberry32 } from '../src/core/math';
import { ARK_SITE, JUDI, SETTLEMENT } from '../src/world/layout';
import { terrainHeight } from '../src/world/terrainHeight';
import { ark, camera, frame, jump, land, solid, solver, timeline, visitor } from './scene';
import { Shapes } from './shapes';

/** Grass and reeds give way, and a flame is only light. */
const skip = (_mesh: unknown, path: string): boolean => /tuft|reed|grass|flame/.test(path);
const HEIGHTS = [0.55, 1.1, 1.7];

/** What is drawn on the land around a place at this moment. */
function around(x: number, z: number, far: number, low = 30): Shapes {
  const g = terrainHeight(x, z);
  return new Shapes(land, { box: new Box3(new Vector3(x - far, g - low, z - far), new Vector3(x + far, g + 30, z + far)), skip });
}

/** What is drawn of the ark at this moment, in its own space. */
function vessel(): Shapes {
  const { matrix } = solver.pose;
  const keep = matrix.clone();
  ark.vessel.matrixAutoUpdate = false;
  ark.vessel.matrix.identity();
  const shapes = new Shapes(ark.vessel, { box: new Box3(new Vector3(-17, -1, -73), new Vector3(17, 20, 73)), skip });
  ark.vessel.matrix.copy(keep);
  ark.vessel.updateMatrixWorld(true);
  return shapes;
}

describe('a visitor on foot', () => {
  const [px, pz] = SETTLEMENT.plaza.center;
  const [sx, sz] = ARK_SITE.center;
  const PLACES: Array<[string, number, number, number]> = [
    ['on the plaza', 0, px, pz],
    ['in the east of the town', 0, px + 45, pz + 40],
    ['in the west of the town', 0, px - 50, pz - 20],
    ['in the woods', 0, -60, 100],
    ['at the building site', 2, sx + 25, sz + 20],
    ['among the ruins', 8, px + 20, pz + 10],
    ['on the ledge', 8, JUDI.ledge.center[0], JUDI.ledge.center[1] + 26],
  ];
  for (const [name, chapter, cx, cz] of PLACES) {
    it(`stands in nothing ${name}`, () => {
      jump(chapter, CHAPTERS[chapter].duration);
      const far = 36;
      const shapes = around(cx, cz, far + 1);
      const rng = mulberry32(11);
      const bad: string[] = [];
      let open = 0;
      for (let i = 0; i < 4000; i++) {
        const [x, z] = [cx + (rng() * 2 - 1) * far, cz + (rng() * 2 - 1) * far];
        const y = terrainHeight(x, z);
        if (solid.hit('world', x, z, y, 0.35)) continue;
        open++;
        for (const h of HEIGHTS) {
          const t = shapes.near(x, y + h, z, 0.18);
          if (t) bad.push(`${t.name} ${t.d.toFixed(2)} m from ${x.toFixed(1)}, ${z.toFixed(1)} at ${h} m`);
        }
      }
      expect(bad.slice(0, 25)).toEqual([]);
      // There is still room to walk.
      expect(open).toBeGreaterThan(1200);
    });
  }

  it('stands in nothing on the ark, in it and on its ramp', () => {
    const bad = new Map<string, { n: number; at: string }>();
    const open = new Map<string, number>();
    const rng = mulberry32(12);
    // Afloat, and on the terrace with its door open and the ramp in place.
    for (const chapter of [5, 4]) {
      jump(chapter, 30);
      const shapes = vessel();
      for (const s of ark.surfaces) {
        if (!s.enabled) continue;
        const xs = s.polygon.map((p) => p[0]);
        const zs = s.polygon.map((p) => p[1]);
        for (let i = 0; i < 900; i++) {
          const x = Math.min(...xs) + rng() * (Math.max(...xs) - Math.min(...xs));
          const z = Math.min(...zs) + rng() * (Math.max(...zs) - Math.min(...zs));
          const y = s.heightAt(x, z);
          if (solid.hit('ark', x, z, y, 0.35)) continue;
          open.set(s.id, (open.get(s.id) ?? 0) + 1);
          for (const h of HEIGHTS) {
            const t = shapes.near(x, y + h, z, 0.18);
            if (!t) continue;
            const key = `${s.id}: ${t.name} at ${h} m`;
            const e = bad.get(key) ?? { n: 0, at: '' };
            if (++e.n < 4) e.at += ` ${x.toFixed(1)},${z.toFixed(1)}(${t.d.toFixed(2)})`;
            bad.set(key, e);
          }
        }
      }
    }
    expect([...bad].map(([k, e]) => `${k} ${e.n}x${e.at}`)).toEqual([]);
    expect([...open].filter(([, n]) => n < 60)).toEqual([]);
  });

  it('is set down clear of everything in every chapter', () => {
    CHAPTERS.forEach((c, i) => {
      jump(i);
      const me = visitor();
      me.spawn(c.spawn);
      const at = me.space === 'ark' ? new Vector3(me.x, me.feet, me.z).applyMatrix4(solver.pose.matrix) : new Vector3(me.x, me.feet, me.z);
      const shapes = me.space === 'ark' ? vessel() : around(at.x, at.z, 2);
      for (const h of HEIGHTS) expect(shapes.near(me.x, me.feet + h, me.z, 0.18), `${c.id} at ${h} m`).toBeNull();
    });
  });
});

describe('the camera of the story', () => {
  const ROOM = 0.24;
  const track: Array<{ c: number; t: number; p: Vector3; local: Vector3; near: boolean }> = [];
  const inverse = new Matrix4();

  it('passes what is drawn on the land with room to spare', () => {
    const bad: string[] = [];
    CHAPTERS.forEach((c, i) => {
      jump(i);
      let run: typeof track = [];
      const check = (): void => {
        if (!run.length) return;
        const box = new Box3().setFromPoints(run.map((q) => q.p)).expandByScalar(1);
        const shapes = new Shapes(land, { box, skip });
        run.forEach((q, k) => {
          const t = shapes.near(q.p.x, q.p.y, q.p.z, ROOM) ?? (k ? shapes.between(run[k - 1].p, q.p) : null);
          if (t) bad.push(`${c.id} ${q.t.toFixed(1)} s: ${t.name} ${t.d.toFixed(2)} m from ${q.p.toArray().map((v) => v.toFixed(1)).join()}`);
        });
        run = [run[run.length - 1]];
      };
      for (let k = 0; k < c.duration * 6; k++) {
        frame(1 / 6);
        const p = camera.position.clone();
        const local = p.clone().applyMatrix4(inverse.copy(solver.pose.inverse));
        const q = { c: i, t: timeline.time, p, local, near: Math.abs(local.x) < 17 && Math.abs(local.z) < 73 && local.y < 20 && timeline.env.arkBuild > 0.03 };
        track.push(q);
        if (p.y - terrainHeight(p.x, p.z) > 26) check();
        else {
          run.push(q);
          if (run[0].p.distanceTo(p) > 25) check();
        }
      }
      check();
    });
    expect(bad.slice(0, 25)).toEqual([]);
  });

  it('passes the ark, its floors, beams and stairs with room to spare', () => {
    const bad: string[] = [];
    let last: (typeof track)[number] | null = null;
    let shapes: Shapes | null = null;
    let built = '';
    for (const q of track) {
      if (!q.near) {
        last = null;
        continue;
      }
      if (last?.c !== q.c) last = null;
      jump(q.c, q.t);
      // While it is being built it changes from moment to moment; the door and the ramp come and go.
      const now = `${timeline.env.arkBuild.toFixed(2)} ${ark.parts.filter((p) => p.mesh.visible).length} ${ark.door.yaw.toFixed(1)} ${solver.pose.rampEnabled}`;
      if (now !== built) shapes = vessel();
      built = now;
      const t = shapes!.near(q.local.x, q.local.y, q.local.z, ROOM) ?? (last ? shapes!.between(last.local, q.local) : null);
      if (t) bad.push(`${CHAPTERS[q.c].id} ${q.t.toFixed(1)} s: ${t.name} ${t.d.toFixed(2)} m from ${q.local.toArray().map((v) => v.toFixed(1)).join()}`);
      last = q;
    }
    expect(bad.slice(0, 25)).toEqual([]);
    expect(track.filter((q) => q.near).length).toBeGreaterThan(500);
  });
});

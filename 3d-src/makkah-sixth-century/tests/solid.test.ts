/** Nothing passes through anything: not people, not animals, not caravans, and not the visitor's eye. */
import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Townsfolk } from '../src/life/Townsfolk';
import { PERSON_SHAPE, touches, type Shape } from '../src/life/bodies';
import { Paths } from '../src/life/paths';
import type { Walker } from '../src/figures/Company';
import { atHour } from '../src/sky/astronomy';
import { createSkyState, skyAt } from '../src/sky/SkyState';
import { Makkah } from '../src/world/Makkah';
import { Vegetation } from '../src/world/Vegetation';
import { KAABA, SANCTUARY_RADIUS, kaabaToWorld } from '../src/world/layout';
import { MAKKAH_PLACES } from '../src/world/makkahPlaces';
import { Solids } from '../src/world/solids';
import { toWorld } from '../src/world/town/building';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';

const q = { ...QUALITY_PRESETS.low, people: 170, animals: 60 };
const u = createSharedUniforms();
const makkah = new Makkah({ quality: q, uniforms: u });
const plants = new Vegetation({ quality: q, uniforms: u, taken: makkah.obstacles });
const solids = new Solids(floorHeight, [...makkah.obstacles, ...plants.obstacles]);
const walk = createWalkWorld(solids);
const folk = new Townsfolk({ uniforms: u, quality: q, paths: new Paths(solids.keepOff), solids, ground: floorHeight });

interface Seen {
  who: object;
  w: Walker;
  shape: Shape;
}
/** Everybody who can be seen from there. */
function seen(x: number, z: number): Seen[] {
  const all: Seen[] = [];
  const near = (w: Walker): boolean => w.fade > 0.15 && Math.hypot(w.x - x, w.z - z) < 260;
  for (const p of [...folk.people.filter((q2) => q2.way.length && !q2.lost), ...folk.standers]) if (near(p.w)) all.push({ who: p, w: p.w, shape: PERSON_SHAPE });
  for (const b of folk.beasts) if (near(b.w)) all.push({ who: b, w: b.w, shape: b.shape });
  for (const c of folk.caravans) for (const m of c.here) if (near(m.w)) all.push({ who: c, w: m.w, shape: m.shape });
  return all;
}
const circles = (s: Seen): Array<[number, number, number]> => s.shape.map(([ahead, r]) => [s.w.x + Math.sin(s.w.yaw) * ahead * s.w.scale, s.w.z + Math.cos(s.w.yaw) * ahead * s.w.scale, r * s.w.scale]);

const at = (id: string): readonly [number, number] => {
  const p = MAKKAH_PLACES.find((o) => o.id === id)!;
  return [p.x, p.z];
};
const PLACES: ReadonlyArray<readonly [string, number, number]> = (['hazwara', 'suq-layl', 'masfala-pass', 'sheep-market'] as const).map((id) => [id, ...at(id)] as const);

describe('people, animals and caravans', () => {
  for (const [name, x, z] of PLACES) {
    it(`walk around everything at ${name}`, () => {
      // Two caravans pass by and meet.
      folk.caravans.forEach((c, k) => {
        const here = { x: 0, z: 0, yaw: 0 };
        let best = Infinity;
        for (let s = 40; s < c.track.length; s += 4) {
          c.track.point(s, here);
          const d = Math.abs(Math.hypot(here.x - x, here.z - z) - 30 - k * 12);
          if (d < best) [best, c.s] = [d, s];
        }
      });
      const camera = new PerspectiveCamera(60, 1.6, 0.1, 5000);
      camera.position.set(x, floorHeight(x, z) + 1.7, z);
      camera.updateMatrixWorld();
      const sky = createSkyState();
      skyAt(atHour(Date.UTC(2026, 11, 27), 9.5), sky);
      const walls = new Map<object, string>();
      const bodies = new Map<string, string>();
      let most = 0;
      let walked = 0;
      let was = new Map<Walker, [number, number]>();
      for (let i = 0; i < 1500; i++) {
        folk.update({ dt: 0.06, time: i * 0.06, camera, sky } as unknown as FrameContext);
        if (i % 10 || i < 60) continue;
        const all = seen(x, z);
        most = Math.max(most, all.length);
        const now = new Map<Walker, [number, number]>();
        for (const s of all) {
          const before = was.get(s.w);
          if (before) walked += Math.min(1, Math.hypot(before[0] - s.w.x, before[1] - s.w.z));
          now.set(s.w, [s.w.x, s.w.z]);
          if (touches((a, b, r) => solids.hit(a, b, r - 0.06), s.w.x, s.w.z, s.w.yaw, s.shape, s.w.scale)) walls.set(s.who, `${s.w.x.toFixed(1)},${s.w.z.toFixed(1)} ${s.shape.length} at ${i}`);
        }
        was = now;
        const flat = all.flatMap((s) => circles(s).map((c) => ({ s, c })));
        for (let a = 0; a < flat.length; a++) {
          for (let b = a + 1; b < flat.length; b++) {
            const [p, r] = [flat[a], flat[b]];
            if (p.s.who === r.s.who || Math.abs(p.c[0] - r.c[0]) > 2) continue;
            const deep = p.c[2] + r.c[2] - Math.hypot(p.c[0] - r.c[0], p.c[1] - r.c[1]);
            if (deep > 0.12) bodies.set(`${p.s.w.seed}|${r.s.w.seed}`, `${p.c[0].toFixed(1)},${p.c[1].toFixed(1)} deep ${deep.toFixed(2)} shapes ${p.s.shape.length}/${r.s.shape.length} at ${i}`);
          }
        }
      }
      expect(most, 'somebody is there').toBeGreaterThan(15);
      expect(walked, 'and they get on').toBeGreaterThan(400);
      expect([...walls.values()], 'in walls').toEqual([]);
      expect([...bodies.values()], 'in one another').toEqual([]);
    });
  }
  it('have ways clear of every wall, past one another', () => {
    const here = { x: 0, z: 0, yaw: 0 };
    expect(folk.caravans.length).toBe(2);
    for (const c of folk.caravans) {
      for (let s = 0; s < c.track.length; s += 0.5) {
        c.track.point(s, here);
        expect(solids.hit(here.x, here.z, 0.72), `${here.x.toFixed(1)},${here.z.toFixed(1)}`).toBe(false);
        expect(Math.hypot(here.x, here.z)).toBeGreaterThan(SANCTUARY_RADIUS + 3);
      }
    }
  });
});

describe('what stands there', () => {
  it('is as high as it is built: one flies over it and not through it', () => {
    for (const b of makkah.buildings.slice(0, 400)) {
      if (!b.rooms.length) continue;
      const roof = b.baseY + Math.max(...b.rooms.map((r) => r.h));
      const [x, z] = b.kind === 'compound' ? toWorld(b, b.rooms[0].lx, b.rooms[0].lz) : [b.x, b.z];
      expect(walk.blockedAt(x, b.baseY + b.rooms[0].h - 1, z, 0.5), `${b.id} inside`).toBe(true);
      expect(walk.top(x, z, 0.5), `${b.id} top`).toBeGreaterThan(b.baseY + b.rooms[0].h);
      expect(walk.blockedAt(x, Math.max(roof, walk.top(x, z, 3)) + 3.6, z, 0.5), `${b.id} above`).toBe(false);
    }
  });
  it('keeps flight out of the walls of the Kaaba', () => {
    for (const [lx, lz] of [[-KAABA.halfX, 0], [KAABA.halfX, -3], [0, KAABA.halfZ], [0, -KAABA.halfZ]]) {
      const [x, z] = kaabaToWorld(lx, lz);
      for (const y of [1, 5, 8.5]) expect(walk.blockedAt(x, y, z, 0.5), `${lx},${lz} ${y}`).toBe(true);
    }
  });
});

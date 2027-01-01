/** Nothing passes through anything: not people, not animals, not caravans, and not the visitor's eye. */
import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { era } from '../src/core/era';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Townsfolk } from '../src/life/Townsfolk';
import { PERSON_SHAPE, touches, type Shape } from '../src/life/bodies';
import type { Walker } from '../src/figures/Company';
import { atHour } from '../src/sky/astronomy';
import { createSkyState, skyAt } from '../src/sky/SkyState';
import { Vegetation } from '../src/world/Vegetation';
import { Yathrib } from '../src/world/Yathrib';
import { laneEdge } from '../src/world/cover';
import { BAQI, BRIDGE, DRYING_FLOOR, NEW_MARKET, SAQIFA, SETTLEMENTS } from '../src/world/map/geography';
import { toMosque } from '../src/world/map/mosque';
import { Solids } from '../src/world/solids';
import { toWorld } from '../src/world/town/building';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';

const q = { ...QUALITY_PRESETS.low, people: 150, animals: 60 };
const u = createSharedUniforms();
const yathrib = new Yathrib({ quality: q, uniforms: u });
const { plan, things } = yathrib;
const plants = new Vegetation({ quality: q, uniforms: u, plan, wells: things.wells, taken: yathrib.obstacles });
const solids = new Solids(floorHeight, [...yathrib.obstacles, ...plants.obstacles]);
const walk = createWalkWorld(solids, plants.loose);
const folk = new Townsfolk({ uniforms: u, quality: q, plan, things, solids, loose: plants.loose, ground: floorHeight });
yathrib.town.room = (x, z, r) => laneEdge(x, z) > 0.1 && !solids.hit(x, z, r) && folk.leaves(x, z, r);
yathrib.town.onBuilt = (list) => solids.add(list);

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

const PLACES: ReadonlyArray<readonly [string, number, number]> = [['drying floor', 17, 24], ['bridge', BRIDGE.x + 8, BRIDGE.z - 40], ['Quba', 730, 2960], ['Banu Sa\'ida', SAQIFA[0], SAQIFA[1] + 14]];
const nadir = SETTLEMENTS.find((s) => s.id === 'nadir')!;
/** What came after the Prophet's arrival: the market, the graves, the trench where a road crosses it, and the ruins. */
const LATER: typeof PLACES = [['the way around the mosque', -32, 2], ['the new market', NEW_MARKET.x + 8, NEW_MARKET.z + 34], ['the graves', BAQI.x - 40, BAQI.z + 40], ['the trench', -395, -1500], ['Banu al-Nadir', nadir.x, nadir.z]];

describe('people, animals and caravans', () => {
  for (const [name, x, z] of era() === 'before' ? PLACES : LATER) {
    it(`walk around everything at ${name}`, () => {
      yathrib.settle(x, z);
      // Two caravans pass by and meet; the others are far away.
      folk.caravans.forEach((c, k) => {
        c.s = 0;
        if (k > 1) return;
        const at = { x: 0, z: 0, yaw: 0 };
        let best = Infinity;
        for (let s = 40; s < c.track.length; s += 4) {
          c.track.point(s, at);
          const d = Math.abs(Math.hypot(at.x - x, at.z - z) - 30 - k * 12);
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
      const inside = new Set<string>();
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
          if (era() === 'after' && toMosque(s.w.x, s.w.z) === 0) inside.add(`${s.w.x.toFixed(1)},${s.w.z.toFixed(1)} at ${i}`);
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
      expect([...inside], 'in the mosque').toEqual([]);
    });
  }
  it('go round the floor where the dates dry, and past one another', () => {
    const { x, z, yaw, half } = DRYING_FLOOR;
    const at = { x: 0, z: 0, yaw: 0 };
    for (const c of folk.caravans.slice(0, 2)) {
      for (let s = 0; s < c.track.length; s += 0.5) {
        c.track.point(s, at);
        const [dx, dz] = [at.x - x, at.z - z];
        const [lx, lz] = [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)];
        expect(Math.abs(lx) < half[0] + 0.9 && Math.abs(lz) < half[1] + 0.9, `${s}`).toBe(false);
        expect(solids.hit(at.x, at.z, 0.75), `${at.x.toFixed(1)},${at.z.toFixed(1)}`).toBe(false);
      }
    }
  });
});

describe('what stands there', () => {
  it.skipIf(era() === 'after')('stops a walker at the low walls of the drying floor, and lets one through its gaps', () => {
    const { x, z, yaw, half } = DRYING_FLOOR;
    const at = (lx: number, lz: number): [number, number] => toWorld({ x, z, rot: yaw }, lx, lz);
    const [hx, hz] = half;
    for (const [lx, lz] of [[-10, -hz], [10, -hz], [hx, -9], [-14, hz], [-hx, 8], [-hx, -9]]) expect(walk.blocked(...at(lx, lz), 0.35), `${lx},${lz}`).toBe(true);
    for (const [lx, lz] of [[-2, -hz], [hx, 1], [6, hz], [-hx, 0]]) expect(walk.blocked(...at(lx, lz), 0.35), `gap ${lx},${lz}`).toBe(false);
  });
  it('is as high as it is built: one flies over it and not through it', () => {
    for (const b of plan.buildings.slice(0, 400)) {
      const roof = b.baseY + Math.max(...b.rooms.map((r) => r.h));
      const [x, z] = b.kind === 'compound' ? toWorld(b, b.rooms[0].lx, b.rooms[0].lz) : [b.x, b.z];
      expect(walk.blockedAt(x, roof - 1, z, 0.5), `${b.id} inside`).toBe(true);
      expect(walk.top(x, z, 0.5), `${b.id} top`).toBeGreaterThan(roof);
      expect(walk.blockedAt(x, walk.top(x, z, 3) + 3.6, z, 0.5), `${b.id} above`).toBe(false);
    }
  });
});

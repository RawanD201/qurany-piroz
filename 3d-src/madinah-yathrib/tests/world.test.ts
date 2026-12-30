/** The oasis: where its quarters lie, where one can stand and where people go. */
import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { era } from '../src/core/era';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Townsfolk, bustle } from '../src/life/Townsfolk';
import { atHour } from '../src/sky/astronomy';
import { createSkyState, skyAt } from '../src/sky/SkyState';
import { Vegetation, palmsOf } from '../src/world/Vegetation';
import { Yathrib } from '../src/world/Yathrib';
import { bedAt, laneEdge, lavaIn } from '../src/world/cover';
import { BRIDGE, DRYING_FLOOR, KAB_FORT, ORIGIN, SETTLEMENTS, VALLEYS, WELLS, WORLD } from '../src/world/map/geography';
import { namedPlaces, reachable } from '../src/world/places';
import { terrainHeight } from '../src/world/terrainHeight';
import { airView, viewpoint } from '../src/world/viewpoints';
import { Solids } from '../src/world/solids';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const yathrib = new Yathrib({ quality: q, uniforms: u });
const { plan, things } = yathrib;
const plants = new Vegetation({ quality: q, uniforms: u, plan, wells: things.wells, taken: yathrib.obstacles });
const solids = new Solids(floorHeight, [...yathrib.obstacles, ...plants.obstacles]);
const walk = createWalkWorld(solids);
const folk = new Townsfolk({ uniforms: u, quality: q, plan, things, solids, ground: floorHeight });
const places = namedPlaces(plan, things);
const place = (id: string) => places.find((p) => p.id === id)!;

/** Metres east and south of the origin, from degrees. */
const metres = (lat: number, lon: number): [number, number] => [(lon - ORIGIN.lon) * 111320 * Math.cos((ORIGIN.lat * Math.PI) / 180), (ORIGIN.lat - lat) * 110790];

function frames(hour: number, x: number, z: number, seconds: number): void {
  const camera = new PerspectiveCamera(60, 1.6, 0.1, 5000);
  camera.position.set(x, terrainHeight(x, z) + 1.7, z);
  camera.updateMatrixWorld();
  const sky = createSkyState();
  skyAt(atHour(Date.UTC(2026, 11, 27), hour), sky);
  for (let t = 0; t < seconds; t += 0.05) folk.update({ dt: 0.05, time: t, camera, sky } as unknown as FrameContext);
}

describe('the land', () => {
  it('has the places that are still known where they stand today', () => {
    // Degrees of the mosque of Quba, Uhud and the fort of Ka'b ibn al-Ashraf.
    for (const [id, lat, lon, near] of [['quba', 24.4393, 39.6172, 350], ['uhud', 24.51, 39.614, 2200], ['kab', 24.4354, 39.6377, 60]] as const) {
      const [x, z] = metres(lat, lon);
      const p = place(id);
      expect(Math.hypot(p.x - x, p.z - z), id).toBeLessThan(near);
    }
    expect(Math.hypot(place('kab').x - KAB_FORT[0], place('kab').z - KAB_FORT[1])).toBeLessThan(12);
  });
  it('lies between two fields of lava, west and east', () => {
    expect(place('wabara').x).toBeLessThan(-1000);
    expect(place('waqim').x).toBeGreaterThan(1000);
    for (const id of ['wabara', 'waqim']) expect(lavaIn(place(id).x, place(id).z), id).toBeGreaterThan(0);
    expect(lavaIn(0, 0)).toBeLessThan(0);
  });
  it('has mountains above the plain and beds of valleys below their banks', () => {
    expect(terrainHeight(place('uhud').x, place('uhud').z) - terrainHeight(0, -3600)).toBeGreaterThan(150);
    let below = 0;
    let all = 0;
    for (const v of VALLEYS) {
      for (const [x, z] of v.line) {
        if (x < WORLD.x0 + 300 || x > WORLD.x1 - 300 || z < WORLD.z0 + 300 || z > WORLD.z1 - 300 || bedAt(x, z) > 0) continue;
        const rim = Array.from({ length: 16 }, (_, i) => terrainHeight(x + 40 * Math.cos((i * Math.PI) / 8), z + 40 * Math.sin((i * Math.PI) / 8)));
        all++;
        if (terrainHeight(x, z) < rim.reduce((a, b) => a + b, 0) / 16) below++;
      }
    }
    expect(all).toBeGreaterThan(20);
    expect(below / all).toBeGreaterThan(0.9);
  });
});

describe('the quarters', () => {
  it('each have their houses and towers', () => {
    for (const s of SETTLEMENTS) {
      const homes = plan.buildings.filter((b) => b.quarter === s.id);
      // Later many houses of Banu al-Nadir lie in ruins.
      const most = era() === 'after' && s.id === 'nadir' ? 0.4 : 0.8;
      expect(homes.length, s.id).toBeGreaterThanOrEqual(Math.round(s.houses * most));
      expect(plan.towers.get(s.id)?.length ?? 0, s.id).toBe(typeof s.towers === 'number' ? s.towers : s.towers.length);
    }
    expect(plan.buildings.length).toBeGreaterThan(900);
    expect(plan.gardens.length).toBeGreaterThan(350);
    expect(plan.fields.length).toBeGreaterThan(400);
  });
  it('stand on dry ground, off the ways and apart from one another', () => {
    for (const b of plan.buildings) {
      expect(bedAt(b.x, b.z), `${b.quarter} ${b.id} bed`).toBeGreaterThan(0);
      const c = [Math.cos(b.rot), Math.sin(b.rot)];
      for (let i = 0; i <= 10; i++) for (const [lx, lz] of [[-0.5, i / 10 - 0.5], [0.5, i / 10 - 0.5], [i / 10 - 0.5, -0.5], [i / 10 - 0.5, 0.5], [0, 0]]) {
        const [x, z] = [b.x + lx * b.w * c[0] + lz * b.d * c[1], b.z - lx * b.w * c[1] + lz * b.d * c[0]];
        expect(laneEdge(x, z), `${b.quarter} ${b.id} way`).toBeGreaterThan(-0.25);
      }
    }
    let close = Infinity;
    for (let i = 0; i < plan.buildings.length; i++) {
      for (let j = i + 1; j < plan.buildings.length; j++) {
        const [a, b] = [plan.buildings[i], plan.buildings[j]];
        close = Math.min(close, Math.hypot(a.x - b.x, a.z - b.z) - Math.min(a.w, a.d) / 2 - Math.min(b.w, b.d) / 2);
      }
    }
    expect(close).toBeGreaterThan(0);
  });
  it('have low houses: only the tower-houses rise high', () => {
    for (const b of plan.buildings) {
      const top = Math.max(...b.rooms.map((r) => r.h));
      if (b.kind === 'tower') expect(top, `${b.quarter} ${b.id}`).toBeGreaterThan(6);
      else expect(top, `${b.quarter} ${b.id}`).toBeLessThan(8);
    }
  });
  it('leave the floor for drying dates open: no mosque stands there yet', () => {
    const { x, z, half } = DRYING_FLOOR;
    for (const b of plan.buildings) expect(Math.abs(b.x - x) > half[0] || Math.abs(b.z - z) > half[1], `${b.id}`).toBe(true);
  });
  it('put the wells that stood in gardens among palms', () => {
    for (const w of WELLS.filter((v) => v.garden)) {
      const g = plan.gardens.find((q) => q.well && Math.hypot(q.x + q.well[0] * Math.cos(q.yaw) + q.well[1] * Math.sin(q.yaw) - w.x, q.z - q.well[0] * Math.sin(q.yaw) + q.well[1] * Math.cos(q.yaw) - w.z) < 0.01);
      expect(g, w.id).toBeDefined();
      expect(things.wells.filter((v) => Math.hypot(v.x - w.x, v.z - w.z) < 3).length, w.id).toBe(1);
    }
  });
  it('keep their palms out of houses, beds and ways', () => {
    let bad = 0;
    let all = 0;
    for (const g of plan.gardens) for (const t of palmsOf(g, 7.4)) {
      all++;
      if (bedAt(t.x, t.z) < 0 || laneEdge(t.x, t.z) < 0) bad++;
    }
    expect(all).toBeGreaterThan(8000);
    expect(bad / all).toBeLessThan(0.002);
  });
});

describe('the bridge over Buthan', () => {
  it('carries a walker from bank to bank without a step or a wall', () => {
    let last = NaN;
    for (let z = BRIDGE.z - 26; z <= BRIDGE.z + 26; z += 0.1) {
      expect(walk.blocked(BRIDGE.x, z, 0.38), `${z}`).toBe(false);
      const y = walk.groundHeight(BRIDGE.x, z);
      if (!Number.isNaN(last)) expect(Math.abs(y - last), `${z}`).toBeLessThan(0.35);
      last = y;
    }
    expect(walk.groundHeight(BRIDGE.x, BRIDGE.z) - terrainHeight(BRIDGE.x, BRIDGE.z)).toBeGreaterThan(0.6);
  });
});

describe('going to a place', () => {
  it('on foot sets one down on free ground within the map', () => {
    const crowd = folk.standing();
    for (const p of places.filter(reachable)) {
      const v = viewpoint(p, walk, crowd);
      expect(v, p.id).not.toBeNull();
      expect(walk.blocked(v!.x, v!.z, 0.45), p.id).toBe(false);
      expect(walk.inBounds(v!.x, v!.z), p.id).toBe(true);
    }
  });
  it('through the air stays above the land and within reach', () => {
    for (const p of places) {
      const v = airView(p, { x: 0, z: 60 }, walk);
      expect(v.y, p.id).toBeGreaterThan(terrainHeight(v.x, v.z) + 8);
      expect(walk.inAir(v.x, v.z), p.id).toBe(true);
    }
  });
});

describe('the people', () => {
  it('have long ways through the oasis for their caravans', () => {
    expect(folk.caravans.length).toBeGreaterThan(0);
    const at = { x: 0, z: 0, yaw: 0 };
    for (const c of folk.caravans) {
      expect(c.track.length).toBeGreaterThan(9000);
      // Never across country: a road is under their feet all the way.
      for (let s = 0; s < c.track.length; s += 15) {
        c.track.point(s, at);
        // Only around the floor where the dates dry do they leave it.
        if (walk.inBounds(at.x, at.z) && Math.hypot(at.x - DRYING_FLOOR.x, at.z - DRYING_FLOOR.z) > 45) expect(laneEdge(at.x, at.z), `${at.x.toFixed()},${at.z.toFixed()}`).toBeLessThan(8);
      }
    }
  });
  it('are in the lanes near the visitor and never in a wall', () => {
    for (const [x, z] of [[17, 24], [730, 2960], [455, 1100]]) {
      frames(9.5, x, z, 6);
      const near = folk.people.filter((p) => p.way.length && Math.hypot(p.w.x - x, p.w.z - z) < 300);
      expect(near.length, `${x},${z}`).toBeGreaterThan(8);
      expect(near.filter((p) => solids.keepOff(p.w.x, p.w.z, 0.2)).length, `${x},${z}`).toBe(0);
    }
  });
  it('are many in the morning, fewer at noon and hardly any at night', () => {
    expect(bustle(9.5)).toBeGreaterThan(0.95);
    expect(bustle(13.5)).toBeLessThan(0.6);
    expect(bustle(1)).toBeLessThan(0.1);
  });
});

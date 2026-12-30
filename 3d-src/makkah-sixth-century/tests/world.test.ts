/** The town: where one can stand, where people go, and that the sanctuary is left empty. */
import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { idolsStand } from '../src/core/era';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Paths } from '../src/life/paths';
import { Townsfolk, bustle } from '../src/life/Townsfolk';
import { atHour } from '../src/sky/astronomy';
import { createSkyState, skyAt } from '../src/sky/SkyState';
import { Makkah } from '../src/world/Makkah';
import { Vegetation } from '../src/world/Vegetation';
import { KAABA, KAABA_DOOR, KAABA_ROOM, KAABA_STEPS, SANCTUARY_RADIUS, insideKaaba, kaabaToWorld } from '../src/world/layout';
import { MAKKAH_MAP } from '../src/world/makkahGround';
import { makkahMarks } from '../src/world/makkahMarks';
import { kaabaPlaces, namedPlaces, reachable } from '../src/world/places';
import { Solids } from '../src/world/solids';
import { terrainHeight } from '../src/world/terrainHeight';
import { buildingTop } from '../src/world/town/building';
import { PLAN, makkahBuildings } from '../src/world/town/makkahPlan';
import { airView, viewpoint } from '../src/world/viewpoints';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const makkah = new Makkah({ quality: q, uniforms: u });
const plants = new Vegetation({ quality: q, uniforms: u, taken: makkah.obstacles });
const solids = new Solids(floorHeight, [...makkah.obstacles, ...plants.obstacles]);
const walk = createWalkWorld(solids);
const folk = new Townsfolk({ uniforms: u, quality: q, paths: new Paths(solids.keepOff), solids, ground: terrainHeight });
const places = namedPlaces(makkah.buildings);

function frames(hour: number, x: number, z: number, seconds: number): void {
  const camera = new PerspectiveCamera(60, 1.6, 0.1, 5000);
  camera.position.set(x, terrainHeight(x, z) + 1.7, z);
  camera.updateMatrixWorld();
  const sky = createSkyState();
  skyAt(atHour(Date.UTC(2026, 11, 27), hour), sky);
  for (let t = 0; t < seconds; t += 0.05) folk.update({ dt: 0.05, time: t, camera, sky } as unknown as FrameContext);
}

describe('the town', () => {
  it('has a house for every one on the map', () => {
    expect(PLAN.length).toBeGreaterThan(700);
    for (const h of PLAN) expect(h.x > MAKKAH_MAP.x0 && h.x < MAKKAH_MAP.x1 && h.z > MAKKAH_MAP.z0 && h.z < MAKKAH_MAP.z1).toBe(true);
  });
  it('builds every house with corners, none of them round', () => {
    const homes = makkahBuildings('high', { density: 1 }).filter((b) => b.kind !== 'tent');
    expect(homes.length).toBeGreaterThan(800);
    for (const b of homes) for (const r of b.rooms) expect(Math.min(r.w, r.d), `${b.id}`).toBeGreaterThan(2);
    expect(new Set(homes.map((b) => b.kind))).toEqual(new Set(['house', 'compound']));
    expect(homes.some((b) => b.pale)).toBe(true);
  });
  it('leaves the ground around the Kaaba open', () => {
    for (let a = 0; a < 48; a++) {
      const [c, s] = [Math.cos((a / 48) * 2 * Math.PI), Math.sin((a / 48) * 2 * Math.PI)];
      if (Math.hypot(c * 33 - 21, s * 33 + 6) > 9) expect(walk.blocked(c * 33, s * 33, 0.4), `${a}`).toBe(false);
    }
    for (const [lx, lz] of [[-KAABA.halfX, 0], [KAABA.halfX, -3], [0, KAABA.halfZ], [0, -KAABA.halfZ]]) expect(walk.blocked(...kaabaToWorld(lx, lz), 0.4), `${lx},${lz}`).toBe(true);
    expect(KAABA.height).toBeGreaterThan(8);
  });
});

describe('the dots of the names', () => {
  const buildings = makkahBuildings('high', { density: 1 });
  const marks = makkahMarks(buildings);
  it('lie on the roof of their own house', () => {
    for (const p of marks.filter((q) => q.kind === 'house')) {
      const over = buildings.filter((b) => {
        const [dx, dz, c, s] = [p.x - b.x, p.z - b.z, Math.cos(b.rot), Math.sin(b.rot)];
        return Math.abs(dx * c - dz * s) < b.w / 2 && Math.abs(dx * s + dz * c) < b.d / 2;
      });
      expect(over.map((b) => b.name), p.id).toEqual([p.id]);
      const up = p.y - buildingTop(over[0]);
      expect(up, p.id).toBeGreaterThan(0);
      expect(up, p.id).toBeLessThan(1);
    }
  });
  it('lie close to the ground everywhere else', () => {
    for (const p of marks.filter((q) => q.kind !== 'house')) {
      const up = p.y - terrainHeight(p.x, p.z);
      expect(up, p.id).toBeGreaterThan(1);
      expect(up, p.id).toBeLessThan(3.5);
    }
  });
  it('mark Safa on its low rock and the mountains on their own tops', () => {
    const safa = marks.find((p) => p.id === 'safa')!;
    expect(safa.y).toBeLessThan(13);
    for (const p of marks.filter((q) => q.kind === 'mountain' && q.id !== 'safa')) {
      for (let a = 0; a < 16; a++) {
        const [x, z] = [p.x + Math.cos((a * Math.PI) / 8) * 16, p.z + Math.sin((a * Math.PI) / 8) * 16];
        expect(terrainHeight(x, z), p.id).toBeLessThan(p.y);
      }
    }
  });
});

describe('going to a place', () => {
  it('on foot sets one down on free, level ground within the map', () => {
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
  it('have ways from one end of the town to the other', () => {
    expect(folk.caravans.length).toBe(2);
    for (const c of folk.caravans) expect(c.track.length).toBeGreaterThan(1200);
  });
  const nearest = (): number => Math.min(...[...folk.people, ...folk.standers].map((p) => Math.hypot(p.w.x, p.w.z)), ...folk.beasts.map((b) => Math.hypot(b.w.x, b.w.z)), ...folk.caravans.flatMap((c) => c.walkers.map((m) => (m.w.fade > 0.01 ? Math.hypot(m.w.x, m.w.z) : 999))));
  it('never enter the sanctuary, wherever the visitor stands', () => {
    for (const [x, z] of [[30, 20], [-36, 172], [121, -70], [36, 637]]) {
      frames(9.5, x, z, 12);
      expect(nearest(), `${x},${z}`).toBeGreaterThan(SANCTUARY_RADIUS + 2);
    }
  });
  it('do not stand in walls', () => {
    for (const p of [...folk.people, ...folk.standers]) expect(solids.keepOff(p.w.x, p.w.z, 0.2), `${p.w.x},${p.w.z}`).toBe(false);
  });
  it('are in the lanes near the visitor', () => {
    frames(9.5, 82, -100, 3);
    expect(folk.people.filter((p) => p.way.length && Math.hypot(p.w.x - 82, p.w.z + 100) < 290).length).toBeGreaterThan(20);
  });
  it('are many in the morning, fewer at noon and hardly any at night', () => {
    expect(bustle(9.5)).toBeGreaterThan(0.95);
    expect(bustle(13.5)).toBeLessThan(0.6);
    expect(bustle(1)).toBeLessThan(0.1);
  });
});

describe('the Kaaba', () => {
  const R = 0.38;
  const at = (lx: number, lz: number): [number, number] => kaabaToWorld(lx, lz);
  /** Heights along a straight walk in the Kaaba's own axes; NaN where the way is blocked. */
  const way = (x0: number, z0: number, x1: number, z1: number): number[] => {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.05);
    return Array.from({ length: n + 1 }, (_, i) => {
      const [x, z] = at(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n);
      return walk.blocked(x, z, R) ? NaN : walk.groundHeight(x, z);
    });
  };
  const door = makkah.door;
  const through = (off = 0): boolean => !way(KAABA_STEPS.to + 1.5, KAABA_DOOR.z + off, 2.9, KAABA_DOOR.z + off).some(Number.isNaN);
  it('is entered through its door only while that stands open', () => {
    door.setDoor(false, true);
    expect(through()).toBe(false);
    door.setDoor(true);
    // It has only begun to swing.
    expect(through()).toBe(false);
    door.setDoor(true, true);
    expect(through()).toBe(true);
    door.setDoor(false);
    expect(through()).toBe(false);
  });
  it('offers the door to those who stand before it and look at it', () => {
    const offered = (lx: number, lz: number, up: number, tx: number, tz: number): boolean => {
      const [x, z] = at(lx, lz);
      const [bx, bz] = at(tx, tz);
      return door.atDoor({ x, y: up, z }, { x: bx - x, y: 0, z: bz - z });
    };
    const [z, inside, landing] = [KAABA_DOOR.z, KAABA_ROOM.floor + 1.7, KAABA_ROOM.floor + 1.7];
    expect(offered(KAABA_STEPS.landing - 0.3, z, landing, 0, z), 'on the landing').toBe(true);
    expect(offered(KAABA_STEPS.to + 0.5, z, 1.7, 0, z), 'at the foot of the steps').toBe(true);
    expect(offered(KAABA_STEPS.landing - 0.3, z, landing, 12, z), 'turned away').toBe(false);
    expect(offered(0.6, z, inside, 9, z), 'inside').toBe(true);
    expect(offered(0.6, z, inside, -9, z), 'inside, turned away').toBe(false);
    expect(offered(KAABA.halfX - 0.2, z, inside, 9, z), 'in the doorway').toBe(false);
    // Where one comes to a stand against the closed door, on either side.
    expect(offered(KAABA.halfX + 0.6, z, landing, 0, z), 'against it outside').toBe(true);
    expect(offered(KAABA_ROOM.halfX - 0.35, z, inside, 9, z), 'against it inside').toBe(true);
    expect(offered(0, -12, 1.7, 0, 0), 'at another wall').toBe(false);
    expect(offered(20, z, 1.7, 0, z), 'from afar').toBe(false);
  });
  it('is entered up the steps and through the door, and left the same way', () => {
    door.setDoor(true, true);
    for (const off of [-0.4, 0, 0.4]) {
      const up = way(KAABA_STEPS.to + 1.5, KAABA_DOOR.z + off, 2.9, KAABA_DOOR.z + off);
      expect(up.some(Number.isNaN), `${off}`).toBe(false);
      for (let i = 1; i < up.length; i++) expect(Math.abs(up[i] - up[i - 1]), `${off} ${i}`).toBeLessThan(0.12);
      expect(up[up.length - 1]).toBeCloseTo(KAABA_ROOM.floor, 5);
    }
  });
  it('lets a visitor walk between the pillars from wall to wall', () => {
    for (const [a, b, c, d] of [[0, -4.4, 0, 4.4], [2.6, 1.65, -3.5, 1.65], [-2.7, -1.9, -2.7, 3.6], [2.6, 2.4, 2.6, 4.6]]) expect(way(a, b, c, d).some(Number.isNaN), `${a},${b}`).toBe(false);
  });
  it('has walls everywhere else', () => {
    door.setDoor(true, true);
    for (let z = -5; z <= 5; z += 0.25) {
      expect(way(7.4, z, 3.6, z).some(Number.isNaN), `door side ${z}`).toBe(Math.abs(z - KAABA_DOOR.z) > KAABA_DOOR.width / 2 - R);
      expect(way(-7.4, z, -3.6, z).some(Number.isNaN), `back ${z}`).toBe(true);
    }
    for (let x = -4; x <= 4; x += 0.25) for (const s of [-1, 1]) expect(way(x, s * 7.4, x, s * 4.6).some(Number.isNaN), `${x} ${s}`).toBe(true);
  });
  it('stops a step into the pit and keeps flight above the roof', () => {
    const [x, z] = at(-2.72, -3.45);
    expect(walk.blocked(x, z, R)).toBe(true);
    expect(walk.roof(...at(0, 0))).toBeGreaterThan(KAABA.height);
    expect(walk.roof(...at(12, 0))).toBeNull();
  });
  it('names what stands inside only there', () => {
    const inside = kaabaPlaces();
    expect(inside.length).toBe(idolsStand() ? 7 : 5);
    for (const p of inside) {
      expect(insideKaaba(p), p.id).toBe(true);
      expect(places.some((o) => o.id === p.id), p.id).toBe(false);
    }
  });
  it('is looked at from the side of its door', () => {
    const v = viewpoint(places.find((p) => p.id === 'kaaba')!, walk)!;
    const c = Math.cos(KAABA.yaw);
    expect(v.x * c - v.z * Math.sin(KAABA.yaw)).toBeGreaterThan(KAABA.halfX);
  });
});

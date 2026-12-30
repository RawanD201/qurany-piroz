/**
 * World integrity: ground, places, the path of light, walking and cameras.
 */
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { CAMERA_WAYS, CHAPTERS } from '../src/content/chapters';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { createEnv } from '../src/core/env';
import {
  JERUSALEM,
  KAABA,
  LANDING,
  LIGHT_START,
  MAKKAH_AREA,
  OVERLOOK,
  PLATFORM,
  RAMP,
  ROUTE_BEARING,
  ROUTE_LENGTH,
  ZAMZAM,
  kaabaToWorld,
  platformToWorld,
  worldToPlatform,
} from '../src/world/layout';
import { terrainHeight } from '../src/world/terrainHeight';
import { ASCENT_HEIGHT, JOURNEY, LIGHT_STAND, LightPoseSolver } from '../src/world/journeyPath';
import { Makkah } from '../src/world/Makkah';
import { makkahBuildings, MAP_HOUSES } from '../src/world/town/makkahPlan';
import { makkahMarks } from '../src/world/makkahMarks';
import { makkahNames, wayPlaces } from '../src/world/places';
import { buildingTop } from '../src/world/town/building';
import { TOWN_SITES } from '../src/world/townSites';
import { Towns } from '../src/world/Towns';
import { viewpoint } from '../src/world/viewpoints';
import { YATHRIB, alongAcross, realAt } from '../src/world/geography';
import { Jerusalem } from '../src/world/Jerusalem';
import { jerusalemBuildings } from '../src/world/town/jerusalemPlan';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';
import { regionAt } from '../src/interaction/Interactions';
import { skyBodies, dawnAmount } from '../src/env/Atmosphere';
import { EnvTimeline } from '../src/core/env';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const makkah = new Makkah({ quality: q, uniforms: u });
const jerusalem = new Jerusalem({ quality: q, uniforms: u });
const towns = new Towns({ quality: q, uniforms: u });
const vegetation = new Vegetation({ quality: q, uniforms: u, taken: [...makkah.obstacles, ...jerusalem.obstacles, ...towns.obstacles], open: CAMERA_WAYS });
const walk = createWalkWorld([...makkah.obstacles, ...jerusalem.obstacles, ...towns.obstacles, ...vegetation.obstacles], [...makkah.solids, ...jerusalem.solids, ...towns.solids, ...vegetation.solids]);

function lineClear(a: Vector3, b: Vector3, margin = 2): boolean {
  const n = Math.ceil(a.distanceTo(b) / 20);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    if (y < terrainHeight(x, z) + margin) return false;
  }
  return true;
}

describe('the houses of Makkah', () => {
  it('builds every house with corners, none of them round', () => {
    const homes = makkahBuildings('high', { density: 1 }).filter((b) => b.kind !== 'tent');
    expect(homes.length).toBeGreaterThan(800);
    for (const b of homes) for (const r of b.rooms) expect(Math.min(r.w, r.d), `${b.id}`).toBeGreaterThan(2);
    expect(new Set(homes.map((b) => b.kind))).toEqual(new Set(['house', 'compound']));
    expect(homes.some((b) => b.pale)).toBe(true);
  });
});

describe('Layout', () => {
  it('places Jerusalem in its true direction from Makkah', () => {
    const bearing = Math.atan2(JERUSALEM.x, -JERUSALEM.z);
    expect(bearing).toBeCloseTo(ROUTE_BEARING, 6);
    expect((bearing * 180) / Math.PI).toBeCloseTo(-21.7, 1);
    expect(Math.hypot(JERUSALEM.x, JERUSALEM.z)).toBeCloseTo(ROUTE_LENGTH, 3);
  });

  it('puts the Kaaba’s corners at the cardinal directions and its door on the north-east face', () => {
    const [ex, ez] = kaabaToWorld(KAABA.halfX, KAABA.halfZ);
    expect(Math.abs(Math.atan2(ex, -ez) * (180 / Math.PI) - 90)).toBeLessThan(6); // east corner
    const [nx, nz] = kaabaToWorld(1, 0); // the door face's normal
    expect(Math.atan2(nx, -nz) * (180 / Math.PI)).toBeCloseTo(45, 0); // north-east
    const [hx, hz] = kaabaToWorld(0, -1); // al-Hijr side
    expect(Math.atan2(hx, -hz) * (180 / Math.PI)).toBeCloseTo(-45, 0); // north-west
  });

  it('starts the light inside al-Hijr', () => {
    const d = Math.hypot(LIGHT_START.x, LIGHT_START.z);
    expect(d).toBeGreaterThan(KAABA.halfZ + 1);
    expect(d).toBeLessThan(KAABA.halfZ + 7);
    expect(Math.atan2(LIGHT_START.x, -LIGHT_START.z) * (180 / Math.PI)).toBeCloseTo(-45, 0);
  });
});

describe('Ground', () => {
  it('is finite everywhere the camera can see', () => {
    for (let x = -24000; x <= 20000; x += 1100) {
      for (let z = -32000; z <= 20000; z += 1300) {
        const h = terrainHeight(x, z);
        expect(Number.isFinite(h), `${x},${z}`).toBe(true);
        expect(h).toBeGreaterThan(-200);
        expect(h).toBeLessThan(2500);
      }
    }
  });

  it('keeps the sanctuary in Makkah level', () => {
    for (let a = 0; a < 6.28; a += 0.4) {
      for (const r of [0, 10, 25, 40]) expect(Math.abs(terrainHeight(Math.cos(a) * r, Math.sin(a) * r)), `${a},${r}`).toBeLessThan(0.6);
    }
  });

  it('surrounds Makkah with mountains', () => {
    // In nearly every direction a mountain stands before the edge of the map; only the valley itself stays open.
    let high = 0;
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      let top = 0;
      for (let r = 200; r <= 900; r += 20) top = Math.max(top, terrainHeight(Math.cos(a) * r, Math.sin(a) * r));
      if (top > 40) high++;
    }
    expect(high).toBeGreaterThan(24);
  });

  it('keeps the Jerusalem platform flat, raised on its walls', () => {
    for (let pu = -PLATFORM.halfU + 1; pu <= PLATFORM.halfU - 1; pu += 25) {
      for (let pv = -PLATFORM.halfV + 1; pv <= PLATFORM.halfV - 1; pv += 30) {
        const [x, z] = platformToWorld(pu, pv);
        expect(terrainHeight(x, z), `${pu},${pv}`).toBeCloseTo(PLATFORM.y, 6);
      }
    }
    // Outside the walls the ground is clearly lower (except at the ramp).
    let lower = 0;
    let total = 0;
    for (let pv = -PLATFORM.halfV; pv <= PLATFORM.halfV; pv += 20) {
      for (const pu of [-PLATFORM.halfU - PLATFORM.wall - 3, PLATFORM.halfU + PLATFORM.wall + 3]) {
        if (Math.abs(pv - RAMP.v) < RAMP.halfWidth + 3) continue;
        const [x, z] = platformToWorld(pu, pv);
        total++;
        if (terrainHeight(x, z) < PLATFORM.y - 6) lower++;
      }
    }
    expect(lower / total).toBeGreaterThan(0.95);
  });

  it('climbs gently up the ramp to the platform', () => {
    let prev = -Infinity;
    for (let pu = -PLATFORM.halfU - RAMP.length; pu <= -PLATFORM.halfU + 4; pu += 2) {
      const [x, z] = platformToWorld(pu, RAMP.v);
      const h = terrainHeight(x, z);
      if (prev > -Infinity) expect(h - prev, `${pu}`).toBeLessThan(0.8);
      prev = h;
    }
    expect(prev).toBeCloseTo(PLATFORM.y, 3);
  });
});

describe('The path of light', () => {
  const p = new Vector3();

  it('starts in al-Hijr and comes to rest on the platform', () => {
    JOURNEY.pointAt(0, p);
    expect(p.x).toBeCloseTo(LIGHT_START.x, 3);
    expect(p.z).toBeCloseTo(LIGHT_START.z, 3);
    expect(p.y).toBeCloseTo(terrainHeight(LIGHT_START.x, LIGHT_START.z) + LIGHT_STAND, 3);
    JOURNEY.pointAt(1, p);
    const [lx, lz] = platformToWorld(LANDING.u, LANDING.v);
    expect(p.x).toBeCloseTo(lx, 3);
    expect(p.z).toBeCloseTo(lz, 3);
    expect(p.y).toBeCloseTo(PLATFORM.y + LIGHT_STAND, 3);
    expect(JOURNEY.totalLength).toBeGreaterThan(ROUTE_LENGTH * 0.98);
    expect(JOURNEY.totalLength).toBeLessThan(ROUTE_LENGTH * 1.2);
  });

  it('clears the ground everywhere between the two ends', () => {
    for (let t = 0.003; t <= 0.997; t += 0.001) {
      JOURNEY.pointAt(t, p);
      const clear = p.y - terrainHeight(p.x, p.z);
      expect(clear, `u=${t.toFixed(3)}`).toBeGreaterThan(t < 0.05 || t > 0.95 ? 0.5 : 120);
    }
  });

  it('gives the light an upright pose on the ground and a point of light in the air', () => {
    const solver = new LightPoseSolver();
    const env = createEnv();
    env.light = 1;
    env.lightPath = 0;
    expect(solver.update(env).upright).toBeCloseTo(1, 3);
    env.lightPath = 0.5;
    const mid = solver.update(env);
    expect(mid.upright).toBe(0);
    expect(mid.height).toBeGreaterThan(150);
    // Heading roughly along the route on the way there…
    const along = Math.sin(mid.yaw) * Math.sin(ROUTE_BEARING) + Math.cos(mid.yaw) * -Math.cos(ROUTE_BEARING);
    expect(along).toBeGreaterThan(0.6);
    // …and fading out at the top of the ascent.
    env.lightPath = 1;
    env.ascend = 1;
    const top = solver.update(env);
    expect(top.visible).toBe(0);
    expect(top.position.y).toBeGreaterThan(PLATFORM.y + ASCENT_HEIGHT * 0.95);
  });

  it('can be seen passing from the overlook', () => {
    const eye = new Vector3(OVERLOOK.x, terrainHeight(OVERLOOK.x, OVERLOOK.z) + 1.7, OVERLOOK.z);
    let seen = 0;
    for (let t = 0.45; t <= 0.65; t += 0.02) {
      JOURNEY.pointAt(t, p);
      if (lineClear(eye, p)) seen++;
    }
    expect(seen).toBeGreaterThan(6);
  });
});

describe('Walking', () => {
  it('spawns every chapter on open, walkable ground', () => {
    for (const ch of CHAPTERS) {
      const s = ch.spawn;
      expect(walk.inBounds(s.x, s.z), ch.id).toBe(true);
      expect(walk.blocked(s.x, s.z, 0.35), ch.id).toBe(false);
    }
  });

  it('blocks the Kaaba, the wall of al-Hijr and the well', () => {
    expect(walk.blocked(0, 0, 0.35)).toBe(true);
    const [wx, wz] = kaabaToWorld(0, -KAABA.halfZ - 7.4 - 0.65);
    expect(walk.blocked(wx, wz, 0.35)).toBe(true);
    expect(walk.blocked(ZAMZAM.x, ZAMZAM.z, 0.35)).toBe(true);
    // Inside al-Hijr is open.
    expect(walk.blocked(LIGHT_START.x, LIGHT_START.z, 0.35)).toBe(false);
  });

  it('keeps a walkable ring around the Kaaba and lanes out of the sanctuary', () => {
    for (let a = 0; a < 6.28; a += 0.25) {
      const x = Math.cos(a) * 30;
      const z = Math.sin(a) * 30;
      expect(walk.blocked(x, z, 0.35), `ring ${a.toFixed(2)}`).toBe(false);
    }
    const houses = makkahBuildings('low', { density: q.density });
    expect(houses.length).toBeGreaterThan(40);
    for (const h of houses) expect(Math.hypot(h.x, h.z)).toBeGreaterThan(46);
  });

  it('lets a visitor climb the ramp onto the platform but not over its walls', () => {
    for (let pu = -PLATFORM.halfU - RAMP.length + 4; pu <= -PLATFORM.halfU + 10; pu += 4) {
      const [x, z] = platformToWorld(pu, RAMP.v);
      expect(walk.blocked(x, z, 0.35), `ramp ${pu}`).toBe(false);
      expect(walk.inBounds(x, z), `ramp ${pu}`).toBe(true);
    }
    const [ex, ez] = platformToWorld(PLATFORM.halfU + 2, 0);
    expect(walk.blocked(ex, ez, 0.35)).toBe(true);
    const [nx, nz] = platformToWorld(0, -PLATFORM.halfV - 2);
    expect(walk.blocked(nx, nz, 0.35)).toBe(true);
  });

  it('keeps the city clear of the platform and inside its wall', () => {
    for (const h of jerusalemBuildings('low', 1)) {
      const [pu, pv] = worldToPlatform(h.x, h.z);
      expect(Math.abs(pu) > PLATFORM.halfU + 10 || Math.abs(pv) > PLATFORM.halfV + 10, `${pu},${pv}`).toBe(true);
    }
  });

  it('limits walking to Makkah, the towns, the overlook and Jerusalem', () => {
    expect(walk.inBounds(0, 0)).toBe(true);
    expect(walk.inBounds(MAKKAH_AREA.radius + 50, 0)).toBe(true);
    expect(walk.inBounds(700, 0)).toBe(false);
    expect(walk.inBounds(YATHRIB.x, YATHRIB.z)).toBe(true);
    expect(walk.inBounds(JERUSALEM.x, JERUSALEM.z)).toBe(true);
    expect(walk.inBounds(OVERLOOK.x, OVERLOOK.z)).toBe(true);
    expect(walk.inBounds(-2000, -5000)).toBe(false);
  });
});

describe('Inspection regions', () => {
  it('names the ground by place', () => {
    expect(regionAt(10, 10)).toBe('sanctuary');
    expect(regionAt(200, -300)).toBe('makkah');
    expect(regionAt(JERUSALEM.x, JERUSALEM.z)).toBe('aqsa');
    const [ox, oz] = platformToWorld(700, 0);
    expect(regionAt(ox, oz)).toBe('olives');
    const [cx, cz] = platformToWorld(-450, -100);
    expect(regionAt(cx, cz)).toBe('jerusalem');
    expect(regionAt(OVERLOOK.x, OVERLOOK.z)).toBe('desert');
  });
});

describe('Sky and cameras', () => {
  it('keeps the night dark until the last chapter, where dawn begins', () => {
    const moon = new Vector3();
    const sun = new Vector3();
    for (let i = 0; i < 6; i++) {
      const env = new EnvTimeline(CHAPTERS[i].env).evaluate(1, createEnv());
      skyBodies(env.hour, moon, sun);
      expect(dawnAmount(sun.y), CHAPTERS[i].id).toBe(0);
    }
    const end = new EnvTimeline(CHAPTERS[6].env).evaluate(1, createEnv());
    skyBodies(end.hour, moon, sun);
    expect(dawnAmount(sun.y)).toBeGreaterThan(0.3);
    expect(sun.y).toBeLessThan(0); // before sunrise
  });

  it('keeps world-space camera keys above the ground', () => {
    for (const ch of CHAPTERS) {
      for (const k of ch.camera) {
        if (k.space === 'light') continue;
        expect(k.pos[1], `${ch.id} t=${k.t}`).toBeGreaterThan(terrainHeight(k.pos[0], k.pos[2]) + 1);
      }
    }
  });

  it('never flies the guided camera through a tree or a house', () => {
    for (const [c, keys] of CAMERA_WAYS.entries()) {
      for (let i = 0; i < keys.length - 1; i++) {
        if (keys[i + 1].cut) continue;
        for (let s = 0; s <= 40; s++) {
          const [x, y, z] = [0, 1, 2].map((k) => keys[i].pos[k] + ((keys[i + 1].pos[k] - keys[i].pos[k]) * s) / 40);
          const h = y - terrainHeight(x, z);
          const where = `${CHAPTERS[c].id} ${keys[i].t}`;
          if (h < 9) for (const o of vegetation.obstacles) expect(Math.hypot(o.x - x, o.z - z), where).toBeGreaterThan(4);
          if (h < 3) for (const o of [...towns.obstacles, ...makkah.obstacles, ...jerusalem.obstacles]) expect(o.kind === 'circle' ? Math.hypot(o.x - x, o.z - z) - o.r : 1, where).toBeGreaterThan(0);
        }
      }
    }
  });

  it('lets the return of the light be seen from Makkah', () => {
    const key = CHAPTERS[6].camera[1];
    const eye = new Vector3(key.pos[0], key.pos[1], key.pos[2]);
    const p = new Vector3();
    let seen = 0;
    for (let t = 0.1; t <= 0.6; t += 0.05) {
      JOURNEY.pointAt(t, p);
      if (lineClear(eye, p, 0)) seen++;
    }
    expect(seen).toBeGreaterThan(6);
  });
});

describe('Named places', () => {
  it('puts every town at its real latitude and longitude, harbours and Jericho apart', () => {
    for (const t of TOWN_SITES) {
      if (t.port || t.id === 'jericho') continue;
      const [a, c] = alongAcross(t.lat, t.lon);
      const [ra, rc] = realAt(t.x, t.z);
      expect(Math.hypot(a - ra, c - rc), t.id).toBeLessThan(1);
    }
  });

  it('names each of the 69 places of the map once', () => {
    const numbers = makkahNames(makkah.buildings).length - 1;
    expect(numbers).toBe(69);
    expect(Object.keys(MAP_HOUSES).length).toBeGreaterThanOrEqual(35);
  });

  it('finds open ground from which to look at every town and every place of Makkah', () => {
    for (const p of [...makkahNames(makkah.buildings), ...wayPlaces().filter((w) => w.kind === 'town')]) {
      const s = viewpoint(p, walk);
      expect(s, p.ref.id).not.toBeNull();
      expect(walk.inBounds(s!.x, s!.z), p.ref.id).toBe(true);
      expect(walk.blocked(s!.x, s!.z, 0.35), p.ref.id).toBe(false);
    }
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

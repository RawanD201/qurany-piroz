import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision, MAX_SLOPE } from '../src/controls/Collision';
import type { FrameContext, QualityProfile } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS, VIEWPOINTS } from '../src/narrative/hotspots';
import { Forces, REPORTED } from '../src/world/characters/Forces';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { type HeightGrid, buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  CAVALRY_ROUTE,
  GORGE,
  HILL,
  LOCATIONS,
  MARCH_ROUTE,
  WADI,
  closestOnPolyline,
  gorgeSlots,
  groundKind,
  hillHeight,
  hillSlots,
  pointOnPolyline,
  rankSlots,
  terrainHeight,
  uhudFootZ,
  uhudHeight,
  wadiDepth,
} from '../src/world/layout';

const LOW: QualityProfile = QUALITY_PROFILES.low;
let grid: HeightGrid;
let collision: Collision;
const ground = (x: number, z: number) => sampleGrid(grid, x, z);

beforeAll(() => {
  grid = buildHeightGrid(gridSpecFor(LOW));
  collision = new Collision(grid, LOW, () => true);
});

function ctx(dt: number): FrameContext {
  return { dt, time: 0, realDt: dt, camera: new THREE.PerspectiveCamera(), reducedMotion: false };
}

function run(forces: Forces, seconds: number): void {
  const c = ctx(0.1);
  for (let t = 0; t < seconds; t += 0.1) forces.update(c);
}

describe('terrain', () => {
  it('is finite everywhere and the plain is gentle near the believers', () => {
    for (let x = -7000; x <= 7000; x += 700) {
      for (let z = -7000; z <= 7000; z += 700) expect(Number.isFinite(terrainHeight(x, z))).toBe(true);
    }
    const b = LOCATIONS.believers;
    expect(Math.abs(terrainHeight(b.x, b.z))).toBeLessThan(16);
    expect(collision.slopeAt(b.x, b.z)).toBeLessThan(0.3);
  });

  it('Mount Uhud rises steeply to the north of the battlefield', () => {
    expect(uhudHeight(0, -100)).toBe(0);
    expect(terrainHeight(0, uhudFootZ(0) - 900)).toBeGreaterThan(140);
    expect(terrainHeight(800, uhudFootZ(800) - 900)).toBeGreaterThan(100);
  });

  it('the archers’ hill is a low hill and the wadi a shallow depression', () => {
    expect(hillHeight(HILL.x, HILL.z)).toBeGreaterThan(10);
    expect(hillHeight(HILL.x, HILL.z)).toBeLessThan(25);
    expect(hillHeight(HILL.x + 200, HILL.z)).toBe(0);
    const w = pointOnPolyline(WADI, WADI.length * 0.4);
    expect(wadiDepth(w.x, w.z).depth).toBeGreaterThan(1.5);
  });

  it('the gorge is lower than the mountain on either side', () => {
    const p = pointOnPolyline(GORGE, GORGE.length * 0.4);
    const floor = terrainHeight(p.x, p.z);
    const side1 = terrainHeight(p.x - p.tz * 90, p.z + p.tx * 90);
    const side2 = terrainHeight(p.x + p.tz * 90, p.z - p.tx * 90);
    expect(Math.max(side1, side2)).toBeGreaterThan(floor + 10);
  });

  it('names the ground under the pointer', () => {
    expect(groundKind(HILL.x, HILL.z)).toBe('archersHill');
    expect(groundKind(0, uhudFootZ(0) - 900)).toBe('mountUhud');
    const g = pointOnPolyline(GORGE, GORGE.length * 0.3);
    expect(groundKind(g.x, g.z)).toBe('gorge');
    expect(groundKind(LOCATIONS.qurayshCamp.x, LOCATIONS.qurayshCamp.z)).toBe('qurayshCamp');
    expect(groundKind(LOCATIONS.medina.x, LOCATIONS.medina.z)).toBe('medina');
    expect(groundKind(LOCATIONS.martyrs.x, LOCATIONS.martyrs.z, true)).toBe('martyrs');
  });
});

describe('walking', () => {
  it('free-exploration start, viewpoints and chapter spawns are walkable (or close to walkable ground)', () => {
    const out = { x: 0, z: 0 };
    const spots = [...VIEWPOINTS.map((v) => ({ id: v.id, x: v.x, z: v.z })), ...CHAPTERS.map((c) => ({ id: c.id, x: c.exploreSpawn.x, z: c.exploreSpawn.z }))];
    for (const s of spots) {
      collision.nearestWalkable(s.x, s.z, out);
      expect(Math.hypot(out.x - s.x, out.z - s.z), s.id).toBeLessThan(40);
    }
  });

  it('the march route, the plain and the hill top are walkable; sheer rock is not', () => {
    for (let u = 0; u < MARCH_ROUTE.length; u += 40) {
      const p = pointOnPolyline(MARCH_ROUTE, u);
      expect(collision.isWalkable(p.x, p.z), `route at ${u.toFixed(0)}`).toBe(true);
    }
    expect(collision.isWalkable(HILL.x, HILL.z)).toBe(true);
    // Somewhere on the south face of Uhud is too steep to walk.
    let blocked = 0;
    for (let x = -1500; x <= 1500; x += 50) {
      for (let d = 100; d <= 700; d += 50) if (collision.slopeAt(x, uhudFootZ(x) - d) > MAX_SLOPE) blocked++;
    }
    expect(blocked).toBeGreaterThan(5);
  });

  it('moving into a tent is blocked', () => {
    const out = { x: 0, z: 0 };
    const tent = collision.obstacles.find((o) => o.tag === 'tent');
    expect(tent).toBeDefined();
    if (!tent) return;
    expect(collision.isWalkable(tent.x, tent.z)).toBe(false);
    collision.move(tent.x - 20, tent.z, 30, 0, out);
    expect(out.x).toBeLessThan(tent.x);
  });
});

describe('formations', () => {
  it('rank slots fill the requested count and lie on gentle ground', () => {
    const b = LOCATIONS.believers;
    const slots = rankSlots(160, b.x, b.z, 170, 16, 1);
    expect(slots.length).toBe(160);
    for (const [x, z] of slots) {
      expect(hillHeight(x, z)).toBeLessThan(1);
      expect(collision.slopeAt(x, z)).toBeLessThan(0.35);
    }
  });

  it('the archers stand on the hill and the gorge slots are on the mountain', () => {
    for (const [x, z] of hillSlots(13)) expect(hillHeight(x, z)).toBeGreaterThan(8);
    for (const [x, z] of gorgeSlots(60)) {
      expect(uhudHeight(x, z)).toBeGreaterThan(0);
      expect(collision.slopeAt(x, z)).toBeLessThan(0.9);
    }
  });

  it('the horsemen ride round the far side of the hill to the believers’ rear', () => {
    const end = CAVALRY_ROUTE.pts[CAVALRY_ROUTE.pts.length - 1];
    const b = LOCATIONS.believers;
    // The route ends behind the ranks (between them and the mountain)…
    expect(end[1]).toBeLessThan(b.z);
    // …and keeps clear of the hill top.
    expect(closestOnPolyline(CAVALRY_ROUTE, HILL.x, HILL.z).d).toBeGreaterThan(60);
  });
});

describe('the forces', () => {
  it('keep the reported proportions between the groups', () => {
    const f = new Forces({ shared: sharedStub(), quality: LOW, ground });
    const n = LOW.menPerFigure;
    expect(f.believers.count).toBe(Math.round((REPORTED.believers - REPORTED.archers) / n));
    expect(f.archers.count).toBe(Math.round(REPORTED.archers / n));
    expect(f.quraysh.count).toBe(Math.round((REPORTED.quraysh - REPORTED.horsemen) / n));
    expect(f.withdrawers.count).toBe(Math.round(REPORTED.withdrawers / n));
    f.dispose();
  });

  it('stage the outline of the reports', () => {
    const f = new Forces({ shared: sharedStub(), quality: LOW, ground });
    // The column turns back partly at al-Shawt.
    f.setBelievers('march', true);
    f.setArchers('march', true);
    f.setWithdrawers('march');
    const z0 = avg(f.withdrawers.agents.map((a) => a.z));
    const head0 = f.believers.agents[0].z;
    run(f, 6);
    f.setWithdrawers('turnBack');
    run(f, 30);
    expect(avg(f.withdrawers.agents.filter((a) => a.visible).map((a) => a.z))).toBeGreaterThan(z0);
    expect(f.believers.agents[0].z).toBeLessThan(head0); // the rest walk on, north towards Uhud

    // The archers take the hill, then most leave it; a few stay.
    f.setArchers('atFoot', true);
    f.setArchers('onHill');
    run(f, 60);
    const onHill = f.archers.agents.filter((a) => a.visible && hillHeight(a.x, a.z) > 6).length;
    expect(onHill).toBe(f.archers.count);
    f.setArchers('descend');
    run(f, 120);
    const stayed = f.archers.agents.filter((a) => a.visible && hillHeight(a.x, a.z) > 6).length;
    expect(stayed).toBeGreaterThanOrEqual(1);
    expect(stayed).toBeLessThan(f.archers.count / 2);

    // The Quraysh fall back towards their camp.
    f.setQuraysh('deployed', true);
    const q0 = distTo(f.quraysh.agents, LOCATIONS.qurayshCamp);
    f.setQuraysh('fallBack');
    run(f, 120);
    expect(distTo(f.quraysh.agents, LOCATIONS.qurayshCamp)).toBeLessThan(q0);

    // The horsemen end up behind the believers' position.
    f.setCavalry('wing', true);
    f.setCavalry('sweep');
    run(f, 120);
    const end = CAVALRY_ROUTE.pts[CAVALRY_ROUTE.pts.length - 1];
    expect(distTo(f.cavalry.agents, { x: end[0], z: end[1] })).toBeLessThan(40);

    // Many withdraw up into the gorge.
    f.setBelievers('gorge');
    run(f, 200);
    const inGorge = f.believers.agents.filter((a) => a.visible && uhudHeight(a.x, a.z) > 0).length;
    expect(inGorge).toBe(f.believers.count);

    // The next day a smaller column goes out.
    f.setBelievers('hamra', true);
    expect(f.believers.agents.filter((a) => a.visible).length).toBe(f.hamraCount);
    f.dispose();
  });
});

describe('hotspots and shots', () => {
  it('markers sit on the ground and camera shots stay above it', () => {
    for (const h of HOTSPOTS) expect(Number.isFinite(terrainHeight(h.x, h.z)), h.id).toBe(true);
    for (const ch of CHAPTERS) {
      for (const s of ch.shots) {
        if (s.kind === 'static') {
          const [x, y, z] = s.position;
          if (typeof y === 'number') expect(y, ch.id).toBeGreaterThan(terrainHeight(x, z));
        }
      }
    }
  });
});

function avg(v: number[]): number {
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
}

function distTo(agents: Array<{ visible: boolean; x: number; z: number }>, p: { x: number; z: number }): number {
  const vis = agents.filter((a) => a.visible);
  return Math.hypot(avg(vis.map((a) => a.x)) - p.x, avg(vis.map((a) => a.z)) - p.z);
}

function sharedStub() {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 0 },
    uDust: { value: 0 },
    uNight: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color() },
    uSkyColor: { value: new THREE.Color() },
    uFogColor: { value: new THREE.Color() },
    uFogDensity: { value: 0 },
    uWind: { value: 0 },
  };
}

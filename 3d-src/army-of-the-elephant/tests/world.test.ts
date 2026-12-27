import { describe, expect, it } from 'vitest';
import { Collision, insideObstacle, staticObstacles } from '../src/controls/Collision';
import { UNIT_D, UNIT_W, blockShape, formation, placeOnRoute } from '../src/world/army/formation';
import { FLOCKS, flockParams, flockState, type FlockState } from '../src/world/birds/flight';
import { EVENT_SECONDS, EventController, TIMING, eventAt, phaseAt, unitStrikeTimes } from '../src/world/event';
import { axisCoords, buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  CAMP_U,
  HALT_U,
  KAABA,
  LOCATIONS,
  ROUTE,
  SANCTUARY_RADIUS,
  SHELF,
  houses,
  laneClearance,
  openness,
  pointOnPolyline,
  routeHalfWidth,
  tents,
  terrainHeight,
  toWorld,
} from '../src/world/layout';

describe('layout', () => {
  it('places the House on flat, open ground at the centre of the valley', () => {
    expect(KAABA.x).toBe(0);
    expect(KAABA.z).toBe(0);
    const h0 = terrainHeight(0, 0);
    for (const [x, z] of [
      [12, 0],
      [-12, 0],
      [0, 12],
      [0, -12],
      [25, 25],
    ]) {
      expect(Math.abs(terrainHeight(x, z) - h0)).toBeLessThan(0.6);
    }
    expect(openness(0, 0)).toBe(1);
  });

  it('generates deterministic dwellings clear of the open ground and the lanes', () => {
    const hs = houses();
    expect(hs.length).toBeGreaterThan(120);
    expect(houses()).toBe(hs);
    for (const h of hs) {
      for (const [fx, fz] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]) {
        const [x, z] = toWorld(h, fx * h.w, fz * h.d);
        expect(Math.hypot(x, z), `house ${h.id}`).toBeGreaterThan(SANCTUARY_RADIUS + 2);
        expect(laneClearance(x, z), `house ${h.id}`).toBeGreaterThan(-0.5);
      }
    }
  });

  it('the army’s road is a valley floor wide enough for the formation, rising gently to the east', () => {
    let prev = terrainHeight(ROUTE.pts[0][0], ROUTE.pts[0][1]);
    for (let u = 100; u < ROUTE.length - 100; u += 25) {
      const p = pointOnPolyline(ROUTE, u);
      expect(routeHalfWidth(u)).toBeGreaterThan(80);
      expect(openness(p.x, p.z), `u=${u}`).toBeGreaterThan(0.95);
      const h = terrainHeight(p.x, p.z);
      expect(Math.abs(h - prev), `grade at u=${u}`).toBeLessThan(3);
      prev = h;
    }
  });

  it('the halt is about a kilometre and a half from the House, the camp further east', () => {
    const halt = pointOnPolyline(ROUTE, HALT_U);
    const camp = pointOnPolyline(ROUTE, CAMP_U);
    expect(Math.hypot(halt.x, halt.z)).toBeGreaterThan(1100);
    expect(Math.hypot(camp.x, camp.z)).toBeGreaterThan(2000);
    expect(tents().length).toBeGreaterThan(60);
  });

  it('the people watching from the shelf can see the plain where the army halts', () => {
    const a = { x: SHELF.x, y: SHELF.y + 1.7, z: SHELF.z };
    const h = placeOnRoute(HALT_U, 60, 0);
    const b = { x: h.x, y: terrainHeight(h.x, h.z) + 2, z: h.z };
    for (let i = 1; i < 100; i++) {
      const t = i / 100;
      const y = a.y + (b.y - a.y) * t;
      expect(terrainHeight(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)).toBeLessThan(y);
    }
  });
});

describe('height grid', () => {
  it('has strictly increasing axes and matches the terrain at its vertices', () => {
    const spec = { core: [-100, 100] as [number, number], fine: 10, mediumMin: -200, mediumMax: 400, medium: 25, growth: 1.3, extent: 2000 };
    const xs = axisCoords(spec);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
    expect(xs[0]).toBe(-2000);
    expect(xs[xs.length - 1]).toBe(2000);
    const g = buildHeightGrid({ x: spec, z: spec });
    for (const [i, j] of [
      [3, 4],
      [10, 12],
      [20, 7],
    ]) {
      expect(sampleGrid(g, g.xs[i], g.zs[j])).toBeCloseTo(terrainHeight(g.xs[i], g.zs[j]), 3);
    }
  });
});

describe('the event timeline', () => {
  it('runs arrival → pelting → departure → settling → done', () => {
    expect(phaseAt(-1)).toBe('none');
    expect(phaseAt(1)).toBe('arrival');
    expect(phaseAt(TIMING.peltStart + 1)).toBe('pelting');
    expect(phaseAt(TIMING.departStart + 1)).toBe('departure');
    expect(phaseAt(TIMING.departEnd + 1)).toBe('settling');
    expect(phaseAt(EVENT_SECONDS + 1)).toBe('done');
    const s = eventAt(TIMING.peltStart + 10);
    expect(s.pelting).toBeGreaterThan(0.9);
    expect(eventAt(EVENT_SECONDS).settled).toBeCloseTo(1, 5);
    expect(eventAt(-1).pelting).toBe(0);
  });

  it('reaches the blocks from the front of the army to the rear, within the pelting', () => {
    const F = formation(64);
    const times = unitStrikeTimes(F.units.map((u) => u.rank * 10 + Math.abs(u.side) * 0.05));
    for (const t of times) {
      expect(t).toBeGreaterThan(TIMING.peltStart);
      expect(t).toBeLessThan(TIMING.peltEnd);
    }
    const first = times.filter((_, i) => F.units[i].rank === 0);
    const last = times.filter((_, i) => F.units[i].rank === 5);
    expect(Math.max(...first)).toBeLessThan(Math.min(...last));
  });

  it('the controller plays, can start part-way and ends in the aftermath', () => {
    const c = new EventController();
    const phases: string[] = [];
    c.onPhase((p) => phases.push(p));
    c.play(TIMING.peltStart - 1);
    expect(c.state.phase).toBe('arrival');
    for (let i = 0; i < 200; i++) c.update(0.5);
    expect(c.isAftermath).toBe(true);
    expect(phases).toContain('pelting');
    expect(phases[phases.length - 1]).toBe('done');
    c.setBefore();
    expect(c.state.phase).toBe('none');
    expect(c.isAftermath).toBe(false);
  });
});

describe('formation', () => {
  it('scales the soldiers with quality but keeps the footprint', () => {
    for (const n of [36, 64, 100]) {
      const { files, rows } = blockShape(n);
      expect(Math.abs(files * rows - n)).toBeLessThan(n * 0.2);
      const F = formation(n);
      expect(F.units.length).toBe(30);
      expect(F.elephants.length).toBe(9);
      expect(F.elephants.filter((e) => e.lead).length).toBe(1);
    }
    expect(UNIT_W).toBeGreaterThan(5);
    expect(UNIT_D).toBeGreaterThan(5);
  });

  it('faces the army towards the House along the route', () => {
    const p = placeOnRoute(HALT_U, 0, 0);
    const fx = -Math.sin(p.heading);
    const fz = -Math.cos(p.heading);
    const toHouse = Math.hypot(p.x + fx * 10, p.z + fz * 10);
    expect(toHouse).toBeLessThan(Math.hypot(p.x, p.z));
  });
});

describe('the flocks', () => {
  it('are deterministic, come in from the west and never fly low near the House', () => {
    expect(flockParams()).toBe(flockParams());
    expect(flockParams().length).toBe(FLOCKS);
    const s: FlockState = { visible: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spread: 0, released: 0 };
    for (let f = 0; f < FLOCKS; f++) {
      const p = flockParams()[f];
      flockState(f, p.delay + 0.01, s);
      expect(s.visible).toBe(true);
      expect(s.x).toBeLessThan(-500);
      for (let t = 0; t < EVENT_SECONDS; t += 0.5) {
        flockState(f, t, s);
        if (!s.visible) continue;
        if (Math.hypot(s.x, s.z) < 300) expect(s.y, `flock ${f} at t=${t}`).toBeGreaterThan(140);
      }
      flockState(f, TIMING.peltStart + 12, s);
      const halt = Math.hypot(s.x - LOCATIONS.halt.x, s.z - LOCATIONS.halt.z);
      expect(halt, `flock ${f} circles the army`).toBeLessThan(400);
    }
  });
});

describe('collision', () => {
  const grid = buildHeightGrid({
    x: { core: [-60, 60], fine: 4, medium: 20, growth: 1.3, extent: 4000 },
    z: { core: [-60, 60], fine: 4, medium: 20, growth: 1.3, extent: 4000 },
  });
  const noArmy = { unitBoxes: () => [], elephantSpots: () => [] };

  it('keeps visitors at a respectful distance from the House, and lets them walk around it', () => {
    const c = new Collision(grid, noArmy);
    expect(c.isWalkable(0, 0)).toBe(false);
    expect(c.isWalkable(KAABA.w / 2 + 0.5, 0)).toBe(false);
    expect(c.isWalkable(0, 30)).toBe(true);
    expect(c.isWalkable(30, 0)).toBe(true);
    const kaaba = staticObstacles().find((o) => o.tag === 'kaaba');
    expect(kaaba && insideObstacle(kaaba, 0, KAABA.d / 2 + 1, 0)).toBe(true);
  });

  it('blocks a standing formation but not the fallen', () => {
    const box = { x: 1400, z: -240, hw: 7, hd: 8, rot: 0, y0: 0, y1: 3, standing: true };
    const army = { unitBoxes: () => [box], elephantSpots: () => [] };
    const c = new Collision(grid, army);
    c.tick();
    expect(c.isWalkable(1400, -240)).toBe(false);
    box.standing = false;
    c.tick();
    expect(c.isWalkable(1400, -240)).toBe(true);
  });
});

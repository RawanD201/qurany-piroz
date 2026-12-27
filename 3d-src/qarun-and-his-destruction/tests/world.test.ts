import { describe, expect, it } from 'vitest';
import { Collision, insideObstacle, intactObstacles, ruinObstacles } from '../src/controls/Collision';
import {
  DESTRUCTION_SECONDS,
  DestructionController,
  HOLLOW_DEPTH,
  RUIN_MAP,
  TIMING,
  destructionAt,
  hollowSdf,
  ruinHeight,
  ruinMap,
  ruinShape,
  sampleRuin,
  tremorShape,
} from '../src/world/destruction';
import { axisCoords, buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  ESTATE,
  LOCATIONS,
  MAIN_STREET,
  PLAN,
  PROCESSION_ROUTE,
  ROUTE_GATE_U,
  ROUTE_SQUARE_U,
  SQUARE_RADIUS,
  TOWN_RADIUS,
  buildings,
  estateArea,
  estateSdf,
  inEstate,
  pointOnPolyline,
  storeroomInterior,
  streetClearance,
  terrainHeight,
  toWorld,
} from '../src/world/layout';
import { rimFragments } from '../src/world/ruins';

describe('layout', () => {
  const bs = buildings();

  it('generates a substantial, deterministic town', () => {
    expect(bs.length).toBeGreaterThan(120);
    expect(bs.filter((b) => b.kind === 'compound').length).toBeGreaterThan(15);
    expect(buildings()).toBe(bs);
  });

  it('keeps houses off the streets, the square, and clear of the dwelling and the ground that gives way', () => {
    for (const b of bs) {
      for (const [fx, fz] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
        [0, 0],
      ]) {
        const [x, z] = toWorld(b, fx * b.w, fz * b.d);
        expect(streetClearance(x, z).clearance, `building ${b.id}`).toBeGreaterThan(0.5);
        expect(Math.hypot(x, z)).toBeLessThan(TOWN_RADIUS + 0.01);
        expect(Math.hypot(x, z)).toBeGreaterThan(SQUARE_RADIUS + 2.9);
        expect(estateSdf(x, z, 9, 8), `building ${b.id} too close to the dwelling`).toBeGreaterThanOrEqual(0);
        // No house is lost with the dwelling: the town stands in the aftermath.
        expect(hollowSdf(x, z), `building ${b.id} inside the hollow`).toBeGreaterThan(0);
      }
    }
  });

  it('the dwelling stands on a raised terrace reached by a ramp from the main street', () => {
    expect(terrainHeight(ESTATE.x, ESTATE.z)).toBeCloseTo(ESTATE.y, 5);
    expect(terrainHeight(ESTATE.x + 30, ESTATE.z - 20)).toBeCloseTo(ESTATE.y, 5);
    const outside = terrainHeight(LOCATIONS.estatePlaza.x, LOCATIONS.estatePlaza.z);
    expect(ESTATE.y - outside).toBeGreaterThan(0.4);
    // The ramp climbs evenly (no step) up to the gateway.
    let prev = terrainHeight(LOCATIONS.estateGate.x - 16, 0);
    for (let x = LOCATIONS.estateGate.x - 15; x <= LOCATIONS.estateGate.x + 2; x += 1) {
      const h = terrainHeight(x, 0);
      expect(Math.abs(h - prev)).toBeLessThan(0.25);
      prev = h;
    }
  });

  it('the main street ends at the dwelling’s gateway and the procession route passes through it to the square', () => {
    const end = MAIN_STREET.pts[MAIN_STREET.pts.length - 1];
    expect(Math.abs(end[0] - LOCATIONS.estateGate.x)).toBeLessThan(3);
    const g = pointOnPolyline(PROCESSION_ROUTE, ROUTE_GATE_U);
    expect(Math.hypot(g.x - LOCATIONS.estateGate.x, g.z - LOCATIONS.estateGate.z)).toBeLessThan(0.01);
    const sq = pointOnPolyline(PROCESSION_ROUTE, ROUTE_SQUARE_U);
    expect(Math.hypot(sq.x, sq.z)).toBeLessThan(SQUARE_RADIUS + 3);
    expect(inEstate(PROCESSION_ROUTE.pts[0][0], PROCESSION_ROUTE.pts[0][1])).toBe(true);
  });

  it('labels the dwelling’s areas', () => {
    expect(estateArea(ESTATE.x - 30, 10)).toBe('forecourt');
    expect(estateArea(ESTATE.x + PLAN.hall.lx, 0)).toBe('hall');
    const r = storeroomInterior(2);
    expect(estateArea(ESTATE.x + (r.x0 + r.x1) / 2, ESTATE.z + (r.z0 + r.z1) / 2)).toBe('storerooms');
    expect(estateArea(ESTATE.x + 33, 10)).toBe('garden');
    expect(estateArea(0, 0)).toBe(null);
  });

  it('the hill with the old ruins rises above the town', () => {
    expect(terrainHeight(LOCATIONS.hill.x, LOCATIONS.hill.z)).toBeGreaterThan(terrainHeight(0, 0) + 30);
  });
});

describe('height grid', () => {
  const grid = buildHeightGrid({ spacing: 6, coreHalf: 120, growth: 1.1, extent: 2000 });

  it('has a uniform core and grows outwards to the extent', () => {
    const xs = axisCoords({ spacing: 6, coreHalf: 120, growth: 1.1, extent: 2000 });
    expect(xs[0]).toBe(-2000);
    expect(xs[xs.length - 1]).toBe(2000);
    const mid = Math.floor(xs.length / 2);
    expect(xs[mid + 1] - xs[mid]).toBeCloseTo(6);
  });

  it('samples exactly at vertices and stays between neighbours elsewhere', () => {
    const i = 40;
    const j = 37;
    expect(sampleGrid(grid, grid.xs[i], grid.zs[j])).toBeCloseTo(grid.h[j * grid.xs.length + i], 4);
    const x = (grid.xs[i] + grid.xs[i + 1]) / 2;
    const z = (grid.zs[j] + grid.zs[j + 1]) / 2;
    const v = sampleGrid(grid, x, z);
    const corners = [grid.h[j * grid.xs.length + i], grid.h[j * grid.xs.length + i + 1], grid.h[(j + 1) * grid.xs.length + i], grid.h[(j + 1) * grid.xs.length + i + 1]];
    expect(v).toBeGreaterThanOrEqual(Math.min(...corners) - 1e-4);
    expect(v).toBeLessThanOrEqual(Math.max(...corners) + 1e-4);
  });
});

describe('the sinking', () => {
  it('follows the staged order: trembling, the ground opening, sinking, settling, done', () => {
    const phases: string[] = [];
    for (let t = 0; t <= DESTRUCTION_SECONDS + 0.5; t += 0.25) {
      const p = destructionAt(t).phase;
      if (phases[phases.length - 1] !== p) phases.push(p);
    }
    expect(phases).toEqual(['tremor', 'opening', 'sinking', 'settling', 'done']);
  });

  it('cracks and sinking only increase, and the sequence ends with the dwelling gone', () => {
    let crack = 0;
    let sink = 0;
    for (let t = 0; t <= DESTRUCTION_SECONDS; t += 0.5) {
      const s = destructionAt(t);
      expect(s.crack).toBeGreaterThanOrEqual(crack - 1e-9);
      expect(s.sink).toBeGreaterThanOrEqual(sink - 1e-9);
      expect(s.ruin).toBe(s.sink);
      crack = s.crack;
      sink = s.sink;
    }
    // The fissures open before the dwelling starts to sink.
    expect(destructionAt(TIMING.sinkStart * DESTRUCTION_SECONDS).crack).toBeGreaterThan(0.4);
    expect(destructionAt(TIMING.sinkEnd * DESTRUCTION_SECONDS + 0.01).sink).toBeCloseTo(1, 5);
    const end = destructionAt(DESTRUCTION_SECONDS + 1);
    expect(end.phase).toBe('done');
    expect(end.ruin).toBe(1);
    expect(end.tremor).toBe(0);
  });

  it('the ground sinks only where the dwelling stood; the town is untouched', () => {
    expect(ruinShape(ESTATE.x, ESTATE.z)).toBeLessThan(-HOLLOW_DEPTH * 0.7);
    expect(ruinShape(ESTATE.x + 20, ESTATE.z - 15)).toBeLessThan(-HOLLOW_DEPTH * 0.6);
    expect(ruinShape(0, 0)).toBe(0);
    expect(ruinShape(LOCATIONS.estatePlaza.x - 10, 0)).toBe(0);
    expect(tremorShape(ESTATE.x, ESTATE.z)).toBeCloseTo(1, 3);
    expect(tremorShape(0, 0)).toBeLessThan(0.01);
  });

  it('the baked ruin map matches the analytic shape at texel centres and is zero outside', () => {
    const { res, size, minX, minZ } = RUIN_MAP;
    const step = size / (res - 1);
    for (const [i, j] of [
      [90, 90],
      [37, 120],
      [150, 20],
    ]) {
      const x = minX + i * step;
      const z = minZ + j * step;
      expect(sampleRuin(x, z)[0]).toBeCloseTo(ruinShape(x, z), 4);
    }
    expect(ruinHeight(5000, 5000)).toBe(0);
    expect(ruinMap().data.length).toBe(res * res * 4);
    expect(ruinHeight(ESTATE.x, ESTATE.z, 0)).toBe(0);
  });

  it('the controller plays through to the aftermath and notifies phase changes', () => {
    const c = new DestructionController();
    const seen: string[] = [];
    c.onPhase((p) => seen.push(p));
    c.play(20);
    for (let i = 0; i < 25 * 10; i++) c.update(0.1);
    expect(c.isAftermath).toBe(true);
    expect(c.isPlaying).toBe(false);
    expect(seen[0]).toBe('tremor');
    expect(seen).toContain('sinking');
    expect(seen[seen.length - 1]).toBe('done');
    c.setIntact();
    expect(c.state.ruin).toBe(0);
  });

  it('only a few fragments remain, at the rim', () => {
    const frags = rimFragments();
    expect(frags.length).toBeGreaterThan(10);
    expect(frags.length).toBeLessThan(60);
    for (const f of frags) expect(Math.abs(hollowSdf(f.x, f.z))).toBeLessThan(9);
  });
});

describe('collision', () => {
  const grid = buildHeightGrid({ spacing: 4, coreHalf: 320, growth: 1.08, extent: 3000 });
  let after = false;
  const col = new Collision(grid, () => after);

  it('houses block movement; streets, the square and the open ground before the gate are free', () => {
    const room = intactObstacles().find((o) => o.tag === 'houses');
    expect(room).toBeTruthy();
    if (room) expect(col.isWalkable(room.x, room.z)).toBe(false);
    expect(col.isWalkable(LOCATIONS.square.x + 12, LOCATIONS.square.z + 3)).toBe(true);
    expect(col.isWalkable(LOCATIONS.estatePlaza.x, LOCATIONS.estatePlaza.z)).toBe(true);
  });

  it('the dwelling can be entered through its gateway; walls, hall and pool block; storerooms have a walkable aisle', () => {
    expect(col.isWalkable(LOCATIONS.estateGate.x, LOCATIONS.estateGate.z)).toBe(true);
    expect(col.isWalkable(ESTATE.x - 36, 0)).toBe(true);
    expect(col.isWalkable(ESTATE.x - ESTATE.hw + 0.6, 20)).toBe(false);
    expect(col.isWalkable(ESTATE.x + PLAN.hall.lx, 0)).toBe(false);
    expect(col.isWalkable(ESTATE.x + PLAN.pool.lx, PLAN.pool.lz)).toBe(false);
    for (let i = 0; i < PLAN.storeCount; i++) {
      const r = storeroomInterior(i);
      const cx = ESTATE.x + (r.x0 + r.x1) / 2;
      // The doorway and the aisle are open; the stacked goods along the walls are not.
      expect(col.isWalkable(cx, ESTATE.z + PLAN.storeFront - 0.2), `storeroom ${i} doorway`).toBe(true);
      expect(col.isWalkable(cx, ESTATE.z + (r.z0 + r.z1) / 2), `storeroom ${i} aisle`).toBe(true);
      expect(col.isWalkable(ESTATE.x + r.x0 + 0.5, ESTATE.z + (r.z0 + r.z1) / 2), `storeroom ${i} goods`).toBe(false);
    }
    expect(col.isWalkable(ESTATE.x + 33.6, 14)).toBe(true);
  });

  it('the town enclosure blocks except at the gateways', () => {
    expect(col.isWalkable(LOCATIONS.westGate.x, LOCATIONS.westGate.z)).toBe(true);
    const wall = intactObstacles().find((o) => o.tag === 'wall');
    expect(wall && col.isWalkable(wall.x, wall.z)).toBe(false);
  });

  it('sliding movement never ends inside an obstacle', () => {
    const out = { x: 0, z: 0 };
    let x: number = LOCATIONS.square.x + 10;
    let z: number = LOCATIONS.square.z;
    for (let i = 0; i < 400; i++) {
      col.move(x, z, Math.cos(i * 0.37) * 0.6, Math.sin(i * 0.23) * 0.6, out);
      x = out.x;
      z = out.z;
      expect(col.isWalkable(x, z)).toBe(true);
    }
  });

  it('after the sinking, the dwelling no longer blocks, the ground follows the hollow and the town still blocks', () => {
    after = true;
    expect(col.isWalkable(ESTATE.x + PLAN.hall.lx, 0)).toBe(true);
    expect(col.groundHeight(ESTATE.x, ESTATE.z)).toBeCloseTo(sampleGrid(grid, ESTATE.x, ESTATE.z) + ruinHeight(ESTATE.x, ESTATE.z, 1), 5);
    expect(col.groundHeight(ESTATE.x, ESTATE.z)).toBeLessThan(ESTATE.y - HOLLOW_DEPTH * 0.6);
    expect(ruinObstacles().some((o) => o.tag === 'houses')).toBe(true);
    expect(ruinObstacles().some((o) => inEstate(o.x, o.z, 0.5))).toBe(false);
    expect(col.surfaceAt(ESTATE.x, ESTATE.z)).toBe('rubble');
    after = false;
  });

  it('obstacle containment respects rotation', () => {
    const o = { kind: 'rect' as const, tag: 'houses' as const, x: 0, z: 0, hw: 4, hd: 1, rot: Math.PI / 2, y0: 0, y1: 3 };
    // Rotated by 90°: the long side now runs along z.
    expect(insideObstacle(o, 0, 3, 0)).toBe(true);
    expect(insideObstacle(o, 3, 0, 0)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { Collision, campObstacles, insideObstacle } from '../src/controls/Collision';
import { Column, COLUMN_SPECS, type ColumnPose } from '../src/world/characters/column';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  CAMP_PATHS,
  CAMP_RADIUS,
  LOCATIONS,
  ROAD_EAST,
  ROUTE_NORTH,
  ROUTE_PASS_U,
  camelCampSlots,
  campSlots,
  closestOnPolyline,
  hadySlots,
  insideTent,
  meetingWatchSlots,
  pledgeSlots,
  pointOnPolyline,
  tentToWorld,
  tents,
  terrainHeight,
} from '../src/world/layout';
import { VIEWPOINTS, lookYawDeg } from '../src/narrative/hotspots';

describe('layout', () => {
  const list = tents();

  it('generates a deterministic camp of tents inside the camp radius', () => {
    expect(list.length).toBeGreaterThan(80);
    expect(tents()).toBe(list);
    for (const t of list) {
      for (const [fx, fz] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]) {
        const [x, z] = tentToWorld(t, fx * t.w, fz * t.d);
        expect(Math.hypot(x, z)).toBeLessThan(CAMP_RADIUS + 0.01);
      }
    }
  });

  it('keeps tents off the camp paths, the pit and each other', () => {
    for (const t of list) {
      for (const p of CAMP_PATHS) expect(closestOnPolyline(p, t.x, t.z).d, `tent ${t.id} on ${p.id}`).toBeGreaterThan(p.width / 2);
      expect(Math.hypot(t.x - LOCATIONS.well.x, t.z - LOCATIONS.well.z)).toBeGreaterThan(10);
      for (const o of list) {
        if (o === t) continue;
        expect(insideTent(o, t.x, t.z, 0), `tents ${t.id} and ${o.id} overlap`).toBe(false);
      }
    }
  });

  it('places people and animals on free ground', () => {
    const n = 110;
    for (const s of campSlots(240, n)) for (const t of list.slice(0, n)) expect(insideTent(t, s.x, s.z, 0.5)).toBe(false);
    const pledge = pledgeSlots(360);
    expect(pledge.length).toBe(360);
    // Nearest first: the line that comes forward to pledge starts close to the tree.
    expect(Math.hypot(pledge[0].x - LOCATIONS.tree.x, pledge[0].z - LOCATIONS.tree.z)).toBeLessThan(12);
    expect(Math.hypot(pledge[359].x - LOCATIONS.tree.x, pledge[359].z - LOCATIONS.tree.z)).toBeGreaterThan(30);
    expect(meetingWatchSlots(36).every((s) => Math.hypot(s.x - LOCATIONS.meeting.x, s.z - LOCATIONS.meeting.z) > 20)).toBe(true);
    expect(camelCampSlots(48).every((s) => Math.hypot(s.x, s.z) > CAMP_RADIUS)).toBe(true);
    expect(hadySlots(28).length).toBe(28);
  }, 30000);

  it('the valley floor is gentle where the camp, tree and meeting place stand', () => {
    const h0 = terrainHeight(0, 0);
    for (const p of [LOCATIONS.campCentre, LOCATIONS.well, LOCATIONS.meeting, LOCATIONS.hady]) {
      expect(Math.abs(terrainHeight(p.x, p.z) - h0)).toBeLessThan(6);
    }
    let maxSlope = 0;
    for (let x = -80; x <= 80; x += 4) {
      for (let z = -80; z <= 80; z += 4) maxSlope = Math.max(maxSlope, Math.abs(terrainHeight(x + 1, z) - terrainHeight(x - 1, z)) / 2);
    }
    expect(maxSlope).toBeLessThan(0.2);
  });

  it('the route and the road are walkable, with passes lower than the hills beside them', () => {
    for (const pl of [ROUTE_NORTH, ROAD_EAST]) {
      let maxGrade = 0;
      let prev = terrainHeight(pl.pts[0][0], pl.pts[0][1]);
      for (let u = 5; u <= Math.min(pl.length, 2400); u += 5) {
        const p = pointOnPolyline(pl, u);
        const h = terrainHeight(p.x, p.z);
        maxGrade = Math.max(maxGrade, Math.abs(h - prev) / 5);
        prev = h;
      }
      expect(maxGrade, pl.id).toBeLessThan(0.45);
    }
    const pass = LOCATIONS.northPass;
    const hp = terrainHeight(pass.x, pass.z);
    const side = Math.max(terrainHeight(pass.x - 320, pass.z + 60), terrainHeight(pass.x + 320, pass.z - 60));
    expect(side).toBeGreaterThan(hp + 15);
  });

  it('viewpoint yaw helper looks towards the target', () => {
    expect(lookYawDeg(0, 0, 0, -10)).toBeCloseTo(0);
    expect(lookYawDeg(0, 0, -10, 0)).toBeCloseTo(90);
    expect(VIEWPOINTS.length).toBe(8);
  });
});

describe('height grid', () => {
  it('samples exactly the terrain at grid nodes', () => {
    const g = buildHeightGrid({ spacing: 10, coreHalf: 60, growth: 1.3, extent: 400 });
    for (const [i, j] of [
      [3, 4],
      [10, 2],
    ]) {
      const x = g.xs[i];
      const z = g.zs[j];
      expect(sampleGrid(g, x, z)).toBeCloseTo(terrainHeight(x, z), 4);
    }
  });
});

describe('column', () => {
  it('walks the route towards the camp, members following the head', () => {
    const c = new Column();
    c.start('journey');
    const a: ColumnPose = { x: 0, z: 0, heading: 0, moving: false };
    const b: ColumnPose = { x: 0, z: 0, heading: 0, moving: false };
    c.pose(0, 0, a);
    const head0 = pointOnPolyline(ROUTE_NORTH, ROUTE_PASS_U - 70);
    expect(Math.hypot(a.x - head0.x, a.z - head0.z)).toBeLessThan(0.01);
    c.update(10);
    c.pose(0, 0, b);
    expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeCloseTo(COLUMN_SPECS.journey.speed * 10, 0);
    // Heading points along the route (towards the camp, i.e. south-east here).
    expect(Math.sin(b.heading) * (b.x - a.x) + Math.cos(b.heading) * (b.z - a.z)).toBeGreaterThan(0);
  });

  it('departs northwards from the camp end of the route', () => {
    const c = new Column();
    c.start('departing');
    const p: ColumnPose = { x: 0, z: 0, heading: 0, moving: false };
    c.pose(0, 0, p);
    const end = ROUTE_NORTH.pts[ROUTE_NORTH.pts.length - 1];
    expect(Math.hypot(p.x - end[0], p.z - end[1])).toBeGreaterThan(150);
    expect(Math.cos(p.heading)).toBeLessThan(0); // walking towards -z (north)
  });
});

describe('collision', () => {
  const grid = buildHeightGrid({ spacing: 8, coreHalf: 200, growth: 1.2, extent: 2000 });
  const list = tents();

  it('tents block movement only while they stand', () => {
    let raised = 1;
    const col = new Collision(grid, list, () => raised);
    const t = list[0];
    expect(col.isWalkable(t.x, t.z)).toBe(false);
    raised = 0;
    expect(col.isWalkable(t.x, t.z)).toBe(true);
  });

  it('the tree trunk and the pit block; open ground does not', () => {
    const col = new Collision(grid, list, () => 1);
    expect(col.isWalkable(LOCATIONS.tree.x, LOCATIONS.tree.z)).toBe(false);
    expect(col.isWalkable(LOCATIONS.well.x, LOCATIONS.well.z)).toBe(false);
    expect(col.isWalkable(LOCATIONS.tree.x - 6, LOCATIONS.tree.z + 6)).toBe(true);
    const out = { x: 0, z: 0 };
    col.nearestWalkable(list[3].x, list[3].z, out);
    expect(col.isWalkable(out.x, out.z)).toBe(true);
  });

  it('obstacle rotation matches the tent footprint', () => {
    const obs = campObstacles(list, () => 0);
    for (let i = 0; i < 20; i++) {
      const t = list[i];
      const o = obs[i];
      const [x, z] = tentToWorld(t, t.w * 0.45, t.d * 0.45);
      expect(insideObstacle(o, x, z, 0)).toBe(true);
      expect(insideTent(t, x, z, 0)).toBe(true);
    }
  });
});

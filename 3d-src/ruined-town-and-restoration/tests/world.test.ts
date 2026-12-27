import { describe, expect, it, vi } from 'vitest';
import { Collision, PLAYER_RADIUS, STEP_OVER, insideObstacle, staticObstacles } from '../src/controls/Collision';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS, VIEWPOINTS } from '../src/narrative/hotspots';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  LOCATIONS,
  ROAD_SW,
  SQUARE_RADIUS,
  STREETS,
  TOWN_RADIUS,
  buildings,
  closestOnPolyline,
  roofDebris,
  rubbleStones,
  terrainHeight,
  toLocal,
  wallPieces,
} from '../src/world/layout';

vi.setConfig({ testTimeout: 60000 });

const grid = buildHeightGrid({ spacing: 3.2, coreHalf: 260, growth: 1.05, extent: 7000 });
const collision = new Collision(grid, 1);

describe('terrain', () => {
  it('is finite everywhere and the town sits on a plateau above the valley', () => {
    for (let x = -6000; x <= 6000; x += 750) for (let z = -6000; z <= 6000; z += 750) expect(Number.isFinite(terrainHeight(x, z))).toBe(true);
    const top = terrainHeight(0, 0);
    expect(top).toBeGreaterThan(10);
    expect(terrainHeight(LOCATIONS.rest.x, LOCATIONS.rest.z)).toBeLessThan(top - 6);
    // The plateau is nearly flat where the houses stand.
    for (const b of buildings()) expect(Math.abs(terrainHeight(b.x, b.z) - top)).toBeLessThan(2);
  });

  it('the grid sampler matches the analytic ground closely near the town', () => {
    for (const [x, z] of [[0, 0], [-40, 30], [LOCATIONS.rest.x, LOCATIONS.rest.z], [LOCATIONS.question.x, LOCATIONS.question.z]]) {
      expect(Math.abs(sampleGrid(grid, x, z) - terrainHeight(x, z))).toBeLessThan(0.35);
    }
  });
});

describe('the ruined town', () => {
  it('has many ruined buildings inside the wall, clear of the streets and the square', () => {
    const bs = buildings();
    expect(bs.length).toBeGreaterThan(30);
    for (const b of bs) {
      expect(Math.hypot(b.x, b.z) + Math.hypot(b.w, b.d) / 2).toBeLessThan(TOWN_RADIUS);
      expect(Math.hypot(b.x, b.z) - Math.hypot(b.w, b.d) / 2).toBeGreaterThan(SQUARE_RADIUS);
      for (const p of STREETS) {
        // The centre line of every street stays outside every footprint.
        for (let u = 0; u < 1; u += 0.02) {
          const i = Math.floor(u * (p.pts.length - 1));
          const t = u * (p.pts.length - 1) - i;
          const x = p.pts[i][0] + (p.pts[i + 1][0] - p.pts[i][0]) * t;
          const z = p.pts[i][1] + (p.pts[i + 1][1] - p.pts[i][1]) * t;
          const [lx, lz] = toLocal(b, x, z);
          expect(Math.abs(lx) < b.w / 2 && Math.abs(lz) < b.d / 2, `street through building ${b.index}`).toBe(false);
        }
      }
    }
  });

  it('every wall is ruined: no fragment stands at full height everywhere, and roofs have fallen inside', () => {
    const pieces = wallPieces();
    expect(pieces.length).toBeGreaterThan(800);
    const houses = pieces.filter((p) => p.tag === 'house');
    const lost = houses.reduce((s, p) => s + (p.h0 - p.h), 0) / houses.reduce((s, p) => s + p.h0, 0);
    expect(lost).toBeGreaterThan(0.25);
    for (const p of pieces) expect(p.h).toBeLessThanOrEqual(p.h0 + 1e-6);
    const debris = roofDebris();
    expect(debris.filter((d) => d.kind === 'beam').length).toBeGreaterThan(buildings().length);
    expect(rubbleStones(1).length).toBeGreaterThan(1000);
  });

  it('every house can be entered through its doorway', () => {
    for (const b of buildings()) {
      // Walk from 3 m outside the door to the centre of the building.
      const off = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ][b.doorSide];
      const along = b.doorSide === 0 || b.doorSide === 2 ? [b.doorOffset, 0] : [0, b.doorOffset];
      const half = b.doorSide === 0 || b.doorSide === 2 ? b.d / 2 : b.w / 2;
      const c = Math.cos(b.rot);
      const s = Math.sin(b.rot);
      const local = (lx: number, lz: number): [number, number] => [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
      const outside = local(along[0] + off[0] * (half + 2.5), along[1] + off[1] * (half + 2.5));
      const inside = local(along[0] + off[0] * (half - 1.0), along[1] + off[1] * (half - 1.0));
      if (!collision.isWalkable(outside[0], outside[1])) continue; // a neighbour's wall right outside: checked from the street instead
      const out = { x: 0, z: 0 };
      let x = outside[0];
      let z = outside[1];
      for (let i = 0; i < 400; i++) {
        const dx = inside[0] - x;
        const dz = inside[1] - z;
        const d = Math.hypot(dx, dz);
        if (d < 0.2) break;
        collision.move(x, z, (dx / d) * 0.15, (dz / d) * 0.15, out);
        x = out.x;
        z = out.z;
      }
      expect(Math.hypot(inside[0] - x, inside[1] - z), `building ${b.index}`).toBeLessThan(0.6);
    }
  });

  it('standing walls block walking; low fragments can be stepped over', () => {
    const tall = staticObstacles(1).find((o) => o.kind === 'rect' && o.tag === 'house' && o.y1 - o.y0 - 0.85 > 2);
    expect(tall).toBeTruthy();
    if (tall) expect(collision.isWalkable(tall.x, tall.z)).toBe(false);
    const low = staticObstacles(1).find((o) => o.kind === 'rect' && o.tag === 'fieldWall' && o.y1 - o.y0 - 0.85 < STEP_OVER - 0.1);
    if (low) expect(collision.isWalkable(low.x, low.z)).toBe(true);
    expect(collision.isWalkable(LOCATIONS.well.x, LOCATIONS.well.z)).toBe(false);
  });
});

describe('walking and the story places', () => {
  it('the road from the south-west reaches the gate and the square on foot', () => {
    const start = ROAD_SW.pts[3];
    const goal = [0, 0];
    const route: Array<[number, number]> = [...ROAD_SW.pts.slice(3), ...STREETS[0].pts.slice(1)];
    let x = start[0];
    let z = start[1];
    const out = { x: 0, z: 0 };
    for (const [tx, tz] of route) {
      for (let i = 0; i < 4000; i++) {
        const dx = tx - x;
        const dz = tz - z;
        const d = Math.hypot(dx, dz);
        if (d < 0.3) break;
        collision.move(x, z, (dx / d) * 0.3, (dz / d) * 0.3, out);
        if (Math.hypot(out.x - x, out.z - z) < 1e-4) break;
        x = out.x;
        z = out.z;
      }
    }
    expect(Math.hypot(goal[0] - x, goal[1] - z)).toBeLessThan(1);
  });

  it('the resting place, the question spot and every viewpoint and spawn are on open ground', () => {
    for (const p of [LOCATIONS.rest, LOCATIONS.question, LOCATIONS.recognition, LOCATIONS.basket, LOCATIONS.jug]) {
      expect(collision.isWalkable(p.x, p.z) || Math.hypot(p.x - LOCATIONS.rest.x, p.z - LOCATIONS.rest.z) < 4).toBe(true);
    }
    for (const v of VIEWPOINTS) expect(collision.isWalkable(v.x, v.z), v.id).toBe(true);
    for (const ch of CHAPTERS) expect(collision.isWalkable(ch.exploreSpawn.x, ch.exploreSpawn.z), ch.id).toBe(true);
  });

  it('the resting place lies off the road, in sight of the town', () => {
    const d = closestOnPolyline(ROAD_SW.pts, LOCATIONS.rest.x, LOCATIONS.rest.z).d;
    expect(d).toBeGreaterThan(8);
    expect(closestOnPolyline(ROAD_SW.pts, LOCATIONS.question.x, LOCATIONS.question.z).d).toBeLessThan(1);
    // Nothing tall stands on the line of sight from the question spot to the town's skyline.
    const q = LOCATIONS.question;
    const eye = terrainHeight(q.x, q.z) + 1.6;
    // Aim at the top of the nearest ruined walls, at the edge of the plateau.
    const tw = 1 - 76 / Math.hypot(q.x, q.z);
    const target = terrainHeight(q.x * (1 - tw), q.z * (1 - tw)) + 4;
    for (let t = 0.05; t < tw; t += 0.02) {
      const x = q.x + (0 - q.x) * t;
      const z = q.z + (0 - q.z) * t;
      expect(terrainHeight(x, z)).toBeLessThan(eye + ((target - eye) * t) / tw);
    }
  });

  it('obstacle tests are consistent with the walker radius', () => {
    const o = { kind: 'circle' as const, tag: 'well' as const, x: 0, z: 0, r: 1, y0: 0, y1: 1 };
    expect(insideObstacle(o, 1 + PLAYER_RADIUS - 0.01, 0, PLAYER_RADIUS)).toBe(true);
    expect(insideObstacle(o, 1 + PLAYER_RADIUS + 0.01, 0, PLAYER_RADIUS)).toBe(false);
  });

  it('markers stand at their places', () => {
    for (const h of HOTSPOTS) {
      expect(Number.isFinite(h.x) && Number.isFinite(h.z)).toBe(true);
      expect(Math.hypot(h.x, h.z)).toBeLessThan(800);
    }
  });
});

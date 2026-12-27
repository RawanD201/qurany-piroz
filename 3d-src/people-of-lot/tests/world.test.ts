import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { renderStone, STONE_KINDS } from '../src/audio/blast';
import { CRASH_SECONDS, renderCrash } from '../src/audio/crash';
import { Collision, insideObstacle, intactObstacles } from '../src/controls/Collision';
import {
  DESTRUCTION_SECONDS,
  DestructionController,
  RUIN_MAP,
  SLAM_SECONDS,
  TIMING,
  destructionAt,
  ruinHeight,
  ruinMap,
  ruinShape,
  sampleRuin,
} from '../src/world/destruction';
import { axisCoords, buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  DEPARTURE_ROUTE,
  LOCATIONS,
  ROUTE_GATE_U,
  ROUTE_PASS_U,
  buildings,
  pointOnPolyline,
  squareDistance,
  streetClearance,
  terrainHeight,
  toWorld,
  townDistance,
} from '../src/world/layout';
import { PLATE_RISE, ejecta, ejectaAt, plateDistance, plateMatrix } from '../src/world/plate';
import { ruinFragments } from '../src/world/ruins';

describe('layout', () => {
  const bs = buildings();

  it('generates a substantial, deterministic township with Lot’s dwelling first', () => {
    expect(bs.length).toBeGreaterThan(150);
    expect(bs[0].kind).toBe('lot');
    expect(bs.filter((b) => b.kind === 'compound').length).toBeGreaterThan(20);
    expect(buildings()).toBe(bs);
  });

  it('keeps houses off the streets, the gathering place and the township edge', () => {
    for (const b of bs.slice(1)) {
      for (const [fx, fz] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
        [0, 0],
      ]) {
        const [x, z] = toWorld(b, fx * b.w, fz * b.d);
        expect(streetClearance(x, z).clearance, `building ${b.id}`).toBeGreaterThan(0.5);
        expect(townDistance(x, z)).toBeLessThan(-2);
        expect(squareDistance(x, z)).toBeGreaterThan(1);
      }
    }
  });

  it('the departure route is a walkable road up to the pass', () => {
    let prev = terrainHeight(DEPARTURE_ROUTE.pts[0][0], DEPARTURE_ROUTE.pts[0][1]);
    let maxGrade = 0;
    for (let u = ROUTE_GATE_U; u <= ROUTE_PASS_U; u += 5) {
      const p = pointOnPolyline(DEPARTURE_ROUTE, u);
      const h = terrainHeight(p.x, p.z);
      if (u > ROUTE_GATE_U) maxGrade = Math.max(maxGrade, Math.abs(h - prev) / 5);
      prev = h;
    }
    expect(maxGrade).toBeLessThan(0.16);
    expect(terrainHeight(LOCATIONS.pass.x, LOCATIONS.pass.z)).toBeGreaterThan(terrainHeight(0, 0) + 30);
  });

  it('the overlook sees down onto the township', () => {
    expect(terrainHeight(LOCATIONS.overlook.x, LOCATIONS.overlook.z)).toBeGreaterThan(80);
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

describe('destruction', () => {
  it('follows the staged order: gathering, the Cry, overturning, stones, settling, done', () => {
    const phases: string[] = [];
    for (let t = 0; t <= DESTRUCTION_SECONDS + 0.5; t += 0.25) {
      const p = destructionAt(t).phase;
      if (phases[phases.length - 1] !== p) phases.push(p);
    }
    expect(phases).toEqual(['gathering', 'cry', 'overturning', 'stones', 'settling', 'done']);
  });

  it('the land is raised, turned right over and cast down, and only then lies in ruins', () => {
    let prev = destructionAt(0);
    expect(prev.lift).toBe(0);
    expect(prev.turn).toBe(0);
    let highest = 0;
    const landed = TIMING.landed * DESTRUCTION_SECONDS;
    for (let t = 0; t <= DESTRUCTION_SECONDS; t += 0.05) {
      const s = destructionAt(t);
      expect(s.overturn).toBeGreaterThanOrEqual(prev.overturn - 1e-9);
      expect(s.turn).toBeGreaterThanOrEqual(prev.turn - 1e-9);
      expect(s.ruin).toBeGreaterThanOrEqual(prev.ruin - 1e-9);
      // No sudden jumps in height: nothing moves faster than a fall.
      expect(Math.abs(s.lift - prev.lift)).toBeLessThan(6);
      if (t < landed) expect(s.ruin).toBe(0);
      highest = Math.max(highest, s.lift);
      prev = s;
    }
    expect(highest).toBeCloseTo(PLATE_RISE, 0);
    expect(destructionAt(landed + SLAM_SECONDS + 0.01).turn).toBeCloseTo(Math.PI, 5);
    expect(destructionAt(TIMING.overturnEnd * DESTRUCTION_SECONDS + 0.01).overturn).toBeCloseTo(1, 5);
    const end = destructionAt(DESTRUCTION_SECONDS + 1);
    expect(end.phase).toBe('done');
    expect(end.ruin).toBe(1);
  });

  it('it falls faster and faster until it strikes', () => {
    const from = TIMING.fallStart * DESTRUCTION_SECONDS;
    const to = TIMING.landed * DESTRUCTION_SECONDS;
    let speed = 0;
    for (let t = from + 0.2; t < to - 0.2; t += 0.2) {
      const v = destructionAt(t).lift - destructionAt(t + 0.2).lift;
      expect(v).toBeGreaterThan(speed);
      speed = v;
    }
  });

  it('the raised land carries the whole township, and turning it over leaves it upside down', () => {
    for (const b of buildings()) expect(plateDistance(b.x, b.z)).toBeLessThan(0);
    const up = new THREE.Vector3(0, 1, 0).transformDirection(plateMatrix(0, Math.PI, new THREE.Matrix4()));
    expect(up.y).toBeCloseTo(-1, 5);
    expect(plateMatrix(0, 0, new THREE.Matrix4()).equals(new THREE.Matrix4())).toBe(true);
  });

  it('what is thrown out comes to rest on the ground, outside the walls or near them', () => {
    const at = new THREE.Vector3();
    for (const e of ejecta()) {
      expect(ejectaAt(e, 1e3, at).equals(e.end)).toBe(true);
      expect(Math.abs(e.end.y - terrainHeight(e.end.x, e.end.z))).toBeLessThan(e.size);
      expect(e.flight).toBeGreaterThan(0);
    }
  });

  /** Loudness of a sound between two moments, below or above a pitch (one-pole split). */
  const heard = ([l, r]: readonly [Float32Array, Float32Array], rate: number, from: number, to: number, above = 0): number => {
    const k = 1 - Math.exp((-2 * Math.PI * above) / rate);
    let e = 0;
    for (const ch of [l, r]) {
      let low = 0;
      for (let i = 0; i < Math.min(ch.length, to * rate); i++) {
        low += (ch[i] - low) * k;
        if (i >= from * rate) e += (above ? ch[i] - low : ch[i]) ** 2;
      }
    }
    return e / ((to - from) * rate);
  };

  it('the crash is loudest at the blow, bright at first, and rolls away without clipping', () => {
    const rate = 16000;
    const s = renderCrash(rate);
    for (const ch of s) for (const v of ch) if (!(Math.abs(v) <= 1)) throw new Error(`sample out of range: ${v}`);
    expect(heard(s, rate, 0.42, 1)).toBeGreaterThan(4 * heard(s, rate, 0, 0.4));
    expect(heard(s, rate, 0.42, 1)).toBeGreaterThan(8 * heard(s, rate, 4, 5));
    // The crack: far more brightness in the first instant than later on.
    expect(heard(s, rate, 0.42, 0.5, 2000)).toBeGreaterThan(30 * heard(s, rate, 2, 3, 2000));
    // It still rolls after three seconds, and is gone at the end.
    expect(heard(s, rate, 3, 4)).toBeGreaterThan(1e-3);
    expect(heard(s, rate, CRASH_SECONDS - 0.3, CRASH_SECONDS)).toBeLessThan(1e-4);
  });

  it('every stone strikes at once and none sounds like another', () => {
    const rate = 16000;
    const all = Array.from({ length: STONE_KINDS }, (_, k) => renderStone(rate, k));
    for (const s of all) {
      expect(heard(s, rate, 0, 0.15)).toBeGreaterThan(20 * heard(s, rate, 1, 1.5));
      expect(heard(s, rate, 0, 0.03, 2000)).toBeGreaterThan(1e-3);
    }
    expect(new Set(all.map(([l]) => l[400].toFixed(6))).size).toBe(STONE_KINDS);
  });

  it('the baked ruin map matches the analytic shape at texel centres and is zero outside', () => {
    const { res, size, minX, minZ } = RUIN_MAP;
    const step = size / (res - 1);
    for (const [i, j] of [
      [100, 100],
      [37, 160],
      [150, 20],
    ]) {
      const x = minX + i * step;
      const z = minZ + j * step;
      expect(sampleRuin(x, z)[0]).toBeCloseTo(ruinShape(x, z), 4);
    }
    expect(ruinHeight(5000, 5000)).toBe(0);
    expect(ruinMap().data.length).toBe(res * res * 4);
    expect(ruinHeight(0, 0, 0)).toBe(0);
  });

  it('the controller plays through to the aftermath and notifies phase changes', () => {
    const c = new DestructionController();
    const seen: string[] = [];
    c.onPhase((p) => seen.push(p));
    c.play(20);
    for (let i = 0; i < 25 * 10; i++) c.update(0.1);
    expect(c.isAftermath).toBe(true);
    expect(c.isPlaying).toBe(false);
    expect(seen[0]).toBe('gathering');
    expect(seen).toContain('cry');
    expect(seen[seen.length - 1]).toBe('done');
    c.setIntact();
    expect(c.state.ruin).toBe(0);
  });
});

describe('collision', () => {
  const grid = buildHeightGrid({ spacing: 4, coreHalf: 320, growth: 1.08, extent: 3000 });
  let after = false;
  const col = new Collision(grid, () => after);

  it('buildings block movement; streets, the square and courtyards are open', () => {
    const room = intactObstacles().find((o) => o.tag === 'houses');
    expect(room).toBeTruthy();
    if (room) expect(col.isWalkable(room.x, room.z)).toBe(false);
    expect(col.isWalkable(LOCATIONS.square.x + 12, LOCATIONS.square.z + 3)).toBe(true);
    expect(col.isWalkable(LOCATIONS.lotsStreet.x, LOCATIONS.lotsStreet.z)).toBe(true);
    // Inside Lot's courtyard, through the doorway.
    expect(col.isWalkable(LOCATIONS.lotsDoor.x, LOCATIONS.lotsDoor.z)).toBe(true);
    expect(col.isWalkable(LOCATIONS.lotsHouse.x - 3, LOCATIONS.lotsHouse.z - 2)).toBe(true);
  });

  it('the enclosure blocks except at the gateways', () => {
    expect(col.isWalkable(LOCATIONS.westGate.x, LOCATIONS.westGate.z)).toBe(true);
    expect(col.isWalkable(LOCATIONS.eastGate.x, LOCATIONS.eastGate.z)).toBe(true);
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

  it('after the overturning, the ground follows the ruin map and fragments block', () => {
    after = true;
    const x = 20;
    const z = -30;
    expect(col.groundHeight(x, z)).toBeCloseTo(sampleGrid(grid, x, z) + ruinHeight(x, z, 1), 5);
    const big = ruinFragments().find((f) => f.kind === 'slab' && f.h * Math.abs(Math.cos(f.tilt)) > 1.2);
    if (big) expect(col.isWalkable(big.x, big.z)).toBe(false);
    expect(col.surfaceAt(0, 0)).toBe('rubble');
    after = false;
  });

  it('obstacle containment respects rotation', () => {
    const o = { kind: 'rect' as const, tag: 'houses' as const, x: 0, z: 0, hw: 4, hd: 1, rot: Math.PI / 2, y0: 0, y1: 3 };
    // Rotated by 90°: the long side now runs along z.
    expect(insideObstacle(o, 0, 3, 0)).toBe(true);
    expect(insideObstacle(o, 3, 0, 0)).toBe(false);
  });
});

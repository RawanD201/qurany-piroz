import { describe, expect, it } from 'vitest';
import { Collision, insideObstacle, staticObstacles } from '../src/controls/Collision';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  CITY_RADIUS,
  HALL,
  HIGH_PLACES,
  LOCATIONS,
  PLAZA,
  STREETS,
  WALL_RADIUS,
  WIND_DIR,
  buildings,
  cityWall,
  duneHeight,
  hallColumns,
  monuments,
  streetClearance,
  terrainHeight,
  toWorld,
  windAlong,
} from '../src/world/layout';
import { FALL_SPAN, fallAxis, fallProgress } from '../src/world/settlement/MeshBuilder';
import {
  ARRIVE_WALL,
  PERIODS,
  PERIOD_SECONDS,
  STORM,
  StormController,
  driftHeight,
  frontAt,
  nightAt,
  periodAt,
  phaseAt,
  sampleDrift,
  stormAt,
  stormFactor,
  timeAtFront,
  windAt,
} from '../src/world/storm';

describe('layout', () => {
  it('generates many deterministic buildings inside the city, clear of streets, the plaza and the hall', () => {
    const bs = buildings();
    expect(bs.length).toBeGreaterThan(150);
    expect(buildings()).toBe(bs);
    for (const b of bs) {
      for (const [lx, lz] of [
        [-b.w / 2, -b.d / 2],
        [b.w / 2, b.d / 2],
        [0, 0],
      ]) {
        const [x, z] = toWorld(b, lx, lz);
        expect(Math.hypot(x, z)).toBeLessThan(CITY_RADIUS + 1);
        expect(Math.abs(x - PLAZA.x) < PLAZA.hw && Math.abs(z - PLAZA.z) < PLAZA.hd, `building ${b.id} in plaza`).toBe(false);
        expect(Math.abs(x - HALL.x) < HALL.hw && Math.abs(z - HALL.z) < HALL.hd, `building ${b.id} on the hall`).toBe(false);
      }
      expect(streetClearance(b.x, b.z).clearance).toBeGreaterThan(0);
      expect(b.storeys).toBeGreaterThanOrEqual(1);
    }
    expect(bs.filter((b) => b.kind === 'tower').length).toBeGreaterThan(60);
  });

  it('has a city wall with four gateways, columns on the hall and a monument on every high place', () => {
    const { segments, towers } = cityWall();
    expect(segments.length).toBeGreaterThan(50);
    expect(towers.filter((t) => t.gate).length).toBe(8);
    expect(hallColumns().length).toBe(50);
    expect(monuments().length).toBe(HIGH_PLACES.length);
    for (const m of monuments()) {
      // A high place: the monument stands well above the valley floor.
      expect(m.baseY).toBeGreaterThan(terrainHeight(0, 0) + 15);
    }
  });

  it('places wind-curved dunes upwind (west-south-west), not on the settlement', () => {
    expect(duneHeight(0, 0)).toBe(0);
    let maxDune = 0;
    for (let i = 0; i < 200; i++) maxDune = Math.max(maxDune, duneHeight(-700 - i * 6, 180 + i * 1.5));
    expect(maxDune).toBeGreaterThan(8);
    // Upwind means negative along-wind coordinate.
    expect(windAlong(LOCATIONS.dunes.x, LOCATIONS.dunes.z)).toBeLessThan(0);
  });

  it('the height grid matches the analytic terrain at its vertices', () => {
    const g = buildHeightGrid({ spacing: 8, coreHalf: 80, growth: 1.3, extent: 600 });
    for (let k = 0; k < 40; k++) {
      const i = (k * 7) % g.xs.length;
      const j = (k * 11) % g.zs.length;
      expect(sampleGrid(g, g.xs[i], g.zs[j])).toBeCloseTo(terrainHeight(g.xs[i], g.zs[j]), 4);
    }
  });
});

describe('storm timeline', () => {
  it('runs calm → approach → arrival → storm → abating → settling → done', () => {
    expect(phaseAt(-1)).toBe('calm');
    expect(phaseAt(1)).toBe('approach');
    expect(phaseAt(ARRIVE_WALL + 1)).toBe('arrival');
    expect(phaseAt(STORM.arriveCenter + 20)).toBe('storm');
    expect(phaseAt(STORM.stormEnd + 1)).toBe('abating');
    expect(phaseAt(STORM.abateEnd + 1)).toBe('settling');
    expect(phaseAt(STORM.end + 1)).toBe('done');
  });

  it('the leading edge moves downwind steadily and reaches the centre on time', () => {
    let prev = -Infinity;
    for (let t = 0; t <= STORM.stormEnd; t += 0.5) {
      const f = frontAt(t);
      expect(f).toBeGreaterThan(prev);
      prev = f;
    }
    expect(frontAt(STORM.arriveCenter)).toBeCloseTo(0, 6);
    expect(frontAt(ARRIVE_WALL)).toBeCloseTo(-WALL_RADIUS, 6);
    for (const s of [-2000, -300, 0, 150, 900]) expect(frontAt(timeAtFront(s))).toBeCloseTo(s, 6);
  });

  it('counts exactly eight days and seven nights (69:7), alternating, starting and ending with a day', () => {
    expect(PERIODS).toBe(15);
    const seen: string[] = [];
    for (let k = 0; k < PERIODS; k++) {
      const p = periodAt(STORM.arriveCenter + (k + 0.5) * PERIOD_SECONDS);
      expect(p).not.toBeNull();
      seen.push(`${p?.kind}${p?.n}`);
    }
    expect(seen).toEqual(['day1', 'night1', 'day2', 'night2', 'day3', 'night3', 'day4', 'night4', 'day5', 'night5', 'day6', 'night6', 'day7', 'night7', 'day8']);
    expect(periodAt(STORM.arriveCenter - 1)).toBeNull();
    expect(periodAt(STORM.stormEnd + 0.1)).toBeNull();
    // Shortened to under two minutes.
    expect(STORM.stormEnd - STORM.arriveCenter).toBeLessThan(120);
  });

  it('night darkness changes smoothly (no flashes)', () => {
    let prev = nightAt(STORM.arriveCenter);
    for (let t = STORM.arriveCenter; t < STORM.stormEnd; t += 1 / 30) {
      const n = nightAt(t);
      expect(Math.abs(n - prev)).toBeLessThan(0.05);
      prev = n;
    }
  });

  it('is deterministic and reaches the aftermath state', () => {
    const a = stormAt(97.3);
    const b = stormAt(97.3);
    expect(a).toEqual(b);
    const done = stormAt(STORM.end + 5);
    expect(done.phase).toBe('done');
    expect(done.damage).toBe(1);
    expect(done.sand).toBe(1);
    expect(done.dust).toBe(0);
    const calm = stormAt(-1);
    expect(calm.damage).toBe(0);
    expect(calm.sand).toBe(0);
    for (let t = 0; t < STORM.end; t += 2) {
      const s = stormAt(t);
      for (const k of ['windPre', 'windIn', 'gust', 'dust', 'haze', 'dark', 'night', 'damage', 'sand', 'strip', 'settle'] as const) {
        expect(s[k], `${k} at ${t}`).toBeGreaterThanOrEqual(0);
        expect(s[k], `${k} at ${t}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('the controller plays, pauses and reports phase changes', () => {
    const c = new StormController();
    const phases: string[] = [];
    c.onPhase((p) => phases.push(p));
    expect(c.isCalm).toBe(true);
    c.play();
    for (let i = 0; i < 60 * 30; i++) c.update(1 / 30);
    expect(phases[0]).toBe('approach');
    expect(phases).toContain('storm');
    c.pause();
    const t = c.state.time;
    c.update(1);
    expect(c.state.time).toBe(t);
    c.setDone();
    expect(c.isAftermath).toBe(true);
  });

  it('the wind field: strong behind the leading edge, light ahead of it', () => {
    const s = stormAt(30); // approaching, the front is still west of the settlement
    expect(stormFactor(0, 0, s.front)).toBeLessThan(0.01);
    expect(windAt(0, 0, s, 30)).toBeLessThan(0.5);
    const s2 = stormAt(100);
    expect(stormFactor(0, 0, s2.front)).toBeCloseTo(1, 5);
    expect(windAt(0, 0, s2, 100)).toBeGreaterThan(0.55);
  });
});

describe('sand drifts', () => {
  it('banks sand on the windward side of the city wall, more than on the lee side', () => {
    const r = WALL_RADIUS + 6;
    const windward = sampleDrift(-WIND_DIR[0] * r, -WIND_DIR[1] * r)[0];
    const lee = sampleDrift(WIND_DIR[0] * r, WIND_DIR[1] * r)[0];
    expect(windward).toBeGreaterThan(lee + 1);
    expect(windward).toBeLessThan(4.7);
  });

  it('scales with accumulation and stays within limits', () => {
    expect(driftHeight(10, 10, 0)).toBe(0);
    for (let i = 0; i < 100; i++) {
      const x = -500 + i * 10;
      const z = -300 + ((i * 37) % 600);
      const h = driftHeight(x, z, 1);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(4.7);
      expect(driftHeight(x, z, 0.5)).toBeCloseTo(h * 0.5, 6);
    }
  });
});

describe('structural damage', () => {
  it('a unit tips over downwind (the GLSL rotation axis convention)', () => {
    // Rodrigues rotation of the unit's top (0, 1, 0) about the fall axis by 90°.
    const angle = Math.atan2(WIND_DIR[1], WIND_DIR[0]);
    const [ax, az] = fallAxis(angle);
    // v' = v cos + (a × v) sin + a (a·v)(1 − cos); with v = up and θ = 90°: v' = a × up.
    const top = { x: -az, y: 0, z: ax };
    expect(top.x * WIND_DIR[0] + top.z * WIND_DIR[1]).toBeCloseTo(1, 6);
  });

  it('fall progress ramps over FALL_SPAN after the delay', () => {
    expect(fallProgress(0.3, 0.4)).toBe(0);
    expect(fallProgress(0.4 + FALL_SPAN / 2, 0.4)).toBeCloseTo(0.5, 6);
    expect(fallProgress(1, 0.4)).toBe(1);
  });
});

describe('collision', () => {
  const ground = (x: number, z: number) => terrainHeight(x, z);
  const col = new Collision(ground, [{ x: 500, z: 500, hw: 5, hd: 1, rot: 0, y0: 0, y1: 2 }], () => false, () => 0);

  it('blocks buildings, walls and columns; streets and the plaza are open', () => {
    const b = buildings().find((x) => x.kind === 'tower');
    expect(b).toBeTruthy();
    if (b) expect(col.isWalkable(b.x, b.z)).toBe(false);
    for (const s of STREETS.slice(0, 3)) {
      const mid = s.pts[Math.floor(s.pts.length / 2)];
      expect(col.isWalkable(mid[0], mid[1]), s.id).toBe(true);
    }
    expect(col.isWalkable(PLAZA.x, PLAZA.z)).toBe(true);
    const c = hallColumns()[12];
    expect(col.isWalkable(c.x, c.z)).toBe(false);
    expect(col.isWalkable(c.x + 2.5, c.z)).toBe(true);
    const seg = cityWall().segments[3];
    expect(col.isWalkable(seg.x, seg.z)).toBe(false);
  });

  it('gates let the walker through the wall', () => {
    expect(col.isWalkable(LOCATIONS.westGate.x, LOCATIONS.westGate.z)).toBe(true);
    expect(col.isWalkable(LOCATIONS.eastGate.x, LOCATIONS.eastGate.z)).toBe(true);
  });

  it('fallen pieces block only in the aftermath', () => {
    expect(col.isWalkable(500, 500)).toBe(true);
    const after = new Collision(ground, [{ x: 500, z: 500, hw: 5, hd: 1, rot: 0, y0: 0, y1: 2 }], () => true, () => 1);
    expect(after.isWalkable(500, 500)).toBe(false);
  });

  it('finds the nearest walkable point', () => {
    const b = buildings()[10];
    const out = { x: 0, z: 0 };
    col.nearestWalkable(b.x, b.z, out);
    expect(col.isWalkable(out.x, out.z)).toBe(true);
    expect(Math.hypot(out.x - b.x, out.z - b.z)).toBeLessThan(30);
    const o = staticObstacles(ground)[0];
    expect(insideObstacle(o, o.x, o.z, 0)).toBe(true);
  });
});

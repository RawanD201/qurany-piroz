import { describe, expect, it } from 'vitest';
import { Collision, buildObstacles, insideObstacle } from '../src/controls/Collision';
import { CHAPTERS } from '../src/narrative/chapters';
import { FREE_START, HOTSPOTS, VIEWPOINTS } from '../src/narrative/hotspots';
import { regionAt } from '../src/interaction/Picker';
import {
  COURT,
  HOOPOE_ARRIVE_PATH,
  HOOPOE_DELIVER_PATH,
  PLACES,
  PROCESSION_PATH,
  SHEBA,
  alongPath,
  courtTrees,
  cx,
  locationAt,
  pathLength,
  shebaTrees,
  surfaceAt,
  sx,
  terrainHeight,
  towerHouses,
  walkHeight,
} from '../src/world/layout';

const flags = { atSheba: () => true, atCourt: () => false };
const collision = new Collision(flags, terrainHeight);

describe('layout', () => {
  it('places the two courts far apart', () => {
    expect(locationAt(sx(0))).toBe('sheba');
    expect(locationAt(cx(0))).toBe('court');
    expect(cx(0) - sx(0)).toBeGreaterThan(5000);
  });

  it('builds walkable floors: podium, stair, dais, court hall and the glass floor', () => {
    expect(walkHeight(sx(0), 20)).toBeCloseTo(SHEBA.podium.top);
    expect(walkHeight(sx(0), -42)).toBeCloseTo(SHEBA.dais.top);
    const a = walkHeight(sx(0), 41);
    const b = walkHeight(sx(0), 47);
    expect(a).toBeGreaterThan(b);
    expect(walkHeight(cx(0), -50)).toBeCloseTo(COURT.hall.floor);
    expect(walkHeight(cx(0), -80)).toBeCloseTo(COURT.dais.top);
    expect(surfaceAt(cx(-100), 38)).toBe('glass');
    expect(surfaceAt(cx(-75), 38)).toBe('stone');
  });

  it('keeps tower houses clear of the palace and the gardens', () => {
    for (const t of towerHouses()) {
      const insidePodium = t.x > SHEBA.podium.x0 - 10 && t.x < SHEBA.podium.x1 + 10 && t.z > SHEBA.podium.z0 - 10 && t.z < SHEBA.stair.z1 + 10;
      const insideGardens = t.x > SHEBA.gardens.x0 && t.x < SHEBA.gardens.x1 && t.z > SHEBA.gardens.z0 && t.z < SHEBA.gardens.z1;
      expect(insidePodium || insideGardens).toBe(false);
    }
  });

  it('keeps trees off the processional ways and out of the halls', () => {
    for (const t of shebaTrees()) {
      expect(Math.abs(t.x) < SHEBA.gardens.way && t.z > SHEBA.gardens.z0).toBe(false);
      expect(t.x > SHEBA.hall.x0 && t.x < SHEBA.hall.x1 && t.z > SHEBA.hall.z0 && t.z < SHEBA.hall.z1).toBe(false);
    }
    for (const t of courtTrees()) {
      expect(Math.abs(t.x) < 4 && t.z > 0 && t.z < 96).toBe(false);
      expect(t.x > COURT.glassHall.x0 && t.x < COURT.glassHall.x1 && t.z > COURT.glassHall.z0 && t.z < COURT.glassHall.z1).toBe(false);
    }
  });

  it('measures paths and samples along them', () => {
    const len = pathLength(PROCESSION_PATH);
    expect(len).toBeGreaterThan(100);
    const end = alongPath(PROCESSION_PATH, len + 10);
    expect(end.x).toBeCloseTo(PLACES.queenBeforeThrone.x);
    expect(end.z).toBeCloseTo(PLACES.queenBeforeThrone.z);
  });

  it('flies the hoopoe above the ground', () => {
    for (const p of [...HOOPOE_ARRIVE_PATH.slice(0, -1), ...HOOPOE_DELIVER_PATH]) {
      expect(p.y, `${p.x},${p.z}`).toBeGreaterThan(walkHeight(p.x, p.z) - 0.01);
    }
  });
});

describe('collision', () => {
  it('every spawn point, viewpoint and story position is walkable', () => {
    const pts = [
      ...Object.values(FREE_START),
      ...VIEWPOINTS,
      ...CHAPTERS.map((c) => c.exploreSpawn),
      { x: PLACES.queenThreshold.x, z: PLACES.queenThreshold.z },
      { x: PLACES.queenStatement.x, z: PLACES.queenStatement.z },
      { x: PLACES.queenBeforeThrone.x, z: PLACES.queenBeforeThrone.z },
    ];
    for (const p of pts) expect(collision.isWalkable(p.x, p.z), `${p.x},${p.z}`).toBe(true);
  });

  it('the procession route is open', () => {
    const len = pathLength(PROCESSION_PATH);
    for (let u = 0; u <= len; u += 2) {
      const p = alongPath(PROCESSION_PATH, u);
      expect(collision.isWalkable(p.x, p.z), `u=${u}`).toBe(true);
    }
  });

  it('blocks the podium edge but not the stair', () => {
    const out = { x: 0, z: 0 };
    // Down the grand stair from the forecourt.
    let x = sx(0);
    let z = 30;
    for (let i = 0; i < 60; i++) {
      collision.move(x, z, 0, 0.5, out);
      x = out.x;
      z = out.z;
    }
    expect(z).toBeGreaterThan(SHEBA.stair.z1);
    // Off the east edge of the podium (a 3 m drop): blocked.
    x = sx(36);
    z = 20;
    for (let i = 0; i < 40; i++) {
      collision.move(x, z, 0.5, 0, out);
      x = out.x;
      z = out.z;
    }
    expect(x).toBeLessThan(sx(SHEBA.podium.x1));
  });

  it('the throne blocks only where it stands', () => {
    const obstacles = buildObstacles(flags);
    const thrones = obstacles.filter((o) => o.tag === 'throne');
    expect(thrones.length).toBe(2);
    const court = thrones.find((o) => o.x > 0);
    expect(court && court.when && court.when()).toBe(false);
    expect(collision.isWalkable(cx(COURT.throne.x), COURT.throne.z)).toBe(true);
    expect(collision.isWalkable(sx(SHEBA.throne.x), SHEBA.throne.z)).toBe(false);
    const sheba = thrones.find((o) => o.x < 0);
    expect(sheba && insideObstacle(sheba, sx(0), SHEBA.throne.z, 0)).toBe(true);
  });

  it('keeps the walker inside the walking area', () => {
    expect(collision.isWalkable(sx(0), 900)).toBe(false);
    expect(collision.isWalkable(cx(0), -900)).toBe(false);
  });
});

describe('picking regions', () => {
  it('maps ground points to the right information', () => {
    expect(regionAt(sx(0), -20)).toBe('shebaHall');
    expect(regionAt(sx(-6.4), -24)).toBe('advisers');
    expect(regionAt(sx(30), -20)).toBe('sunTerrace');
    expect(regionAt(sx(60), 150)).toBe('shebaGardens');
    expect(regionAt(cx(-100), 38)).toBe('glassHall');
    expect(regionAt(cx(0), -50)).toBe('courtHall');
    expect(regionAt(cx(20), 40)).toBe('court');
  });

  it('hotspot markers stand in their own place', () => {
    for (const h of HOTSPOTS) {
      if (!h.marker || h.dynamic || h.location === 'both') continue;
      expect(locationAt(h.x), h.id).toBe(h.location);
    }
  });
});

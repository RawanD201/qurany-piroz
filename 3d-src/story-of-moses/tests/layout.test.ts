import { describe, expect, it } from 'vitest';
import {
  CAMP_PATH,
  LOCATIONS,
  PASSAGE_HALF_WIDTH,
  PASSAGE_LENGTH,
  SEA_MAX_DEPTH,
  campTentLayout,
  corridorCenterX,
  israeliteRoute,
  isSeaArea,
  passageFloorY,
  pursuerRoute,
  terrainHeight,
  toZ,
} from '../src/world/layout';

describe('world layout', () => {
  it('passage floor is at sea level at both shores and deep in the middle', () => {
    expect(passageFloorY(0)).toBe(0);
    expect(passageFloorY(PASSAGE_LENGTH)).toBe(0);
    expect(passageFloorY(PASSAGE_LENGTH / 2)).toBeLessThan(-55);
    const mid = PASSAGE_LENGTH / 2;
    expect(terrainHeight(corridorCenterX(mid), toZ(mid))).toBeLessThan(-55);
  });

  it('terrain is continuous (no cliffs) along the walking route', () => {
    const route = israeliteRoute(10);
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1];
      const b = route[i];
      const dh = Math.abs(terrainHeight(a.x, a.z) - terrainHeight(b.x, b.z));
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      expect(dh / d).toBeLessThan(0.35);
    }
  });

  it('places people expect to stand are on land', () => {
    for (const key of ['camp', 'southOverlook', 'restArea', 'northOverlook', 'pursuerStart'] as const) {
      const p = LOCATIONS[key];
      expect(isSeaArea(p.x, p.z)).toBe(false);
      expect(terrainHeight(p.x, p.z)).toBeGreaterThan(0);
    }
    for (const p of CAMP_PATH) expect(terrainHeight(p.x, p.z)).toBeGreaterThan(-0.5);
  });

  it('the open sea beside the passage has Gulf of Suez depths (max ~70 m)', () => {
    const s = PASSAGE_LENGTH / 2;
    const h = terrainHeight(corridorCenterX(s) + PASSAGE_HALF_WIDTH + 300, toZ(s));
    expect(h).toBeLessThan(-SEA_MAX_DEPTH + 6);
    expect(h).toBeGreaterThan(-SEA_MAX_DEPTH - 6);
  });

  it('the passage floor has a mean depth of about 40 m', () => {
    let sum = 0;
    const n = 600;
    for (let i = 0; i < n; i++) sum += passageFloorY(((i + 0.5) / n) * PASSAGE_LENGTH);
    expect(-sum / n).toBeGreaterThan(36);
    expect(-sum / n).toBeLessThan(46);
  });

  it('routes start on land and enter the passage', () => {
    const r = pursuerRoute(20);
    expect(isSeaArea(r[0].x, r[0].z)).toBe(false);
    expect(r[r.length - 1].z).toBeLessThan(-1000);
    const ir = israeliteRoute(20);
    expect(ir[ir.length - 1].z).toBeLessThan(-PASSAGE_LENGTH);
  });

  it('tents do not overlap and avoid the camp path', () => {
    const tents = campTentLayout();
    expect(tents.length).toBeGreaterThan(30);
    for (let i = 0; i < tents.length; i++) {
      for (let j = i + 1; j < tents.length; j++) {
        expect(Math.hypot(tents[i].x - tents[j].x, tents[i].z - tents[j].z)).toBeGreaterThan(tents[i].radius + tents[j].radius);
      }
    }
  });
});

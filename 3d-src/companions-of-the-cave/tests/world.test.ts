import { describe, expect, it } from 'vitest';
import { Collision, RESPECT_DISTANCE, distanceToSleepers, inCaveFootprint } from '../src/controls/Collision';
import { QUALITY_PROFILES } from '../src/app/quality';
import { CAVE_BOUNDS, CAVE_ORIGIN, DOG, SLEEPERS, caveSDF, floorLocal, hash3i } from '../src/world/cave/caveShape';
import { sunVisibility } from '../src/world/cave/caveLighting';
import { surfaceNets } from '../src/world/cave/surfaceNets';
import { gridSpecFor } from '../src/world/environment/Terrain';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import { CITY, LOCATIONS, MOUNTAIN_PATH, cityBuildings, plantSize, pointOnPolyline, standing, terrainHeight, treePlacements } from '../src/world/layout';
import { STAY_DAYS, TimeController, YEAR_DAYS, blurFactors, dayOfYear, declinationDeg, seasonAt, sunDirection, sunDirectionFor } from '../src/world/time';

describe('time and the sun (artistic model)', () => {
  it('the sun rises in the east, culminates in the south and sets in the west', () => {
    const rise = sunDirectionFor(0, 6);
    const noon = sunDirectionFor(0, 12);
    const set = sunDirectionFor(0, 18);
    expect(rise.x).toBeGreaterThan(0.99);
    expect(Math.abs(rise.y)).toBeLessThan(1e-6);
    expect(set.x).toBeLessThan(-0.99);
    expect(noon.z).toBeGreaterThan(0); // south is +z
    expect(Math.asin(noon.y) * (180 / Math.PI)).toBeCloseTo(90 - 36, 3);
  });

  it('summer sunrise is north of east (so light can slant into a north-facing mouth)', () => {
    const s = sunDirectionFor(23.44, 5.5);
    expect(s.z).toBeLessThan(0);
    expect(declinationDeg(172)).toBeGreaterThan(23);
  });

  it('the stay is 309 years', () => {
    expect(STAY_DAYS / YEAR_DAYS).toBe(309);
  });

  it('averages days and then seasons when the clock runs fast (no flicker)', () => {
    expect(blurFactors(0.01).dayBlur).toBe(0);
    expect(blurFactors(5).dayBlur).toBe(1);
    expect(blurFactors(5).seasonBlur).toBe(0);
    expect(blurFactors(5 * YEAR_DAYS).seasonBlur).toBe(1);
    const tc = new TimeController();
    tc.set(0);
    tc.tweenTo(100 * YEAR_DAYS, 10, 'linear');
    for (let i = 0; i < 60; i++) tc.update(1 / 30);
    const v = tc.view();
    expect(v.dayBlur).toBe(1);
    expect(v.seasonBlur).toBe(1);
    expect(v.year).toBeGreaterThan(15);
  });

  it('has distinct seasons, and an average when they are blurred', () => {
    expect(seasonAt(100).green).toBeGreaterThan(0.9);
    expect(seasonAt(240).green).toBeLessThan(0.3);
    expect(seasonAt(15).snow).toBeGreaterThan(0.9);
    expect(seasonAt(200).snow).toBe(0);
    expect(seasonAt(200, 1).name).toBe('averaged');
    expect(dayOfYear(0)).toBeGreaterThan(150);
  });
});

describe('the cave', () => {
  it('shares one noise hash between the CPU and the GPU (32-bit integer maths)', () => {
    // Fixed values guard against accidental changes to the hash (the GLSL twin must match).
    expect(hash3i(0, 0, 0)).toBe(0);
    const a = hash3i(1, 2, 3);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(1);
    expect(hash3i(-5, 7, -11)).toBe(hash3i(-5, 7, -11));
  });

  it('has open space from the mouth through the passage to the chamber and the cleft', () => {
    for (const [x, z] of [
      [0, -0.5],
      [0, 3],
      [0.3, 8],
      [0.5, 15],
      [7.4, 17.6],
    ]) {
      expect(caveSDF(x, floorLocal(x, z) + 1.2, z), `${x},${z}`).toBeLessThan(-0.2);
    }
    // Solid rock deep inside the hill.
    expect(caveSDF(-6, 2, 4)).toBeGreaterThan(0);
    expect(caveSDF(0, 9, 15)).toBeGreaterThan(0);
  });

  it('meshes into a closed-looking shell of reasonable size', { timeout: 120000 }, () => {
    const b = CAVE_BOUNDS;
    const { positions, indices } = surfaceNets({ sdf: caveSDF, min: [b.minX, b.minY, b.minZ], max: [b.maxX, b.maxY, b.maxZ], cell: 0.45 });
    expect(positions.length / 3).toBeGreaterThan(1500);
    expect(indices.length / 3).toBeGreaterThan(3000);
    expect(indices.length % 3).toBe(0);
  });

  it('direct sunlight never reaches the sleepers in a whole year of days (18:17 as visualised)', { timeout: 120000 }, () => {
    let maxSleepers = 0;
    let maxMouth = 0;
    for (let d = 0; d < 366; d += 3) {
      for (let h = 3; h <= 21; h += 0.25) {
        const s = sunDirection(d + h / 24);
        if (s.y <= 0) continue;
        for (const [x, z] of [
          [SLEEPERS.x0, SLEEPERS.z0],
          [SLEEPERS.x0, SLEEPERS.z1],
          [(SLEEPERS.x0 + SLEEPERS.x1) / 2, (SLEEPERS.z0 + SLEEPERS.z1) / 2],
          [SLEEPERS.x1, SLEEPERS.z0],
        ]) {
          maxSleepers = Math.max(maxSleepers, sunVisibility(x, floorLocal(x, z) + 0.3, z, s.x, s.y, s.z));
        }
        // The walls of the passage just inside the mouth.
        for (const [x, z] of [
          [-2, 0.6],
          [-2.1, 1.4],
          [2, 0.6],
          [2.1, 1.4],
        ]) {
          maxMouth = Math.max(maxMouth, sunVisibility(x, 0.9, z, s.x, s.y, s.z));
        }
      }
    }
    expect(maxSleepers).toBe(0);
    // ...while it does slant into the mouth at some times of year.
    expect(maxMouth).toBeGreaterThan(0.5);
  });
});

describe('walking', { timeout: 120000 }, () => {
  const grid = buildHeightGrid(gridSpecFor(QUALITY_PROFILES.low));
  const col = new Collision(grid, () => 100, QUALITY_PROFILES.low.vegetationScale);

  it('lets a visitor walk from the terrace through the mouth into the chamber', () => {
    let x: number = LOCATIONS.terrace.x;
    let z: number = LOCATIONS.terrace.z;
    let feet = col.groundHeight(x, z);
    const out = { x: 0, z: 0 };
    const target = [0.4, 12];
    for (let i = 0; i < 600; i++) {
      const dx = target[0] - x;
      const dz = target[1] - z;
      const l = Math.hypot(dx, dz);
      if (l < 0.3) break;
      col.move(x, z, (dx / l) * 0.1, (dz / l) * 0.1, feet, out);
      x = out.x;
      z = out.z;
      feet = col.groundHeight(x, z, feet);
    }
    expect(Math.hypot(x - 0.4, z - 12)).toBeLessThan(1);
    expect(col.inCave(x, z, feet)).toBe(true);
    expect(feet).toBeLessThan(CAVE_ORIGIN.y + 1);
  });

  it('keeps a respectful distance from the sleepers and steps around the dog', () => {
    expect(col.isWalkable(CAVE_ORIGIN.x + 1.5, CAVE_ORIGIN.z + 13, CAVE_ORIGIN.y)).toBe(true);
    for (const [x, z] of [
      [SLEEPERS.x0 - 1, 17],
      [SLEEPERS.x0 - 2.5, 16],
      [(SLEEPERS.x0 + SLEEPERS.x1) / 2, 17.6],
    ]) {
      expect(col.isWalkable(x, z, CAVE_ORIGIN.y), `${x},${z}`).toBe(false);
      expect(distanceToSleepers(x, z)).toBeLessThan(RESPECT_DISTANCE);
    }
    expect(col.isWalkable(DOG.x, DOG.z, CAVE_ORIGIN.y)).toBe(false);
  });

  it('the cliff above the mouth cannot be walked up', () => {
    expect(col.isWalkable(8, 1.5, 150)).toBe(false);
  });

  it('the mountain path descends from the terrace to the city gate at a walkable grade', () => {
    let prev = terrainHeight(MOUNTAIN_PATH.pts[0][0], MOUNTAIN_PATH.pts[0][1]);
    let maxGrade = 0;
    for (let u = 4; u <= MOUNTAIN_PATH.length; u += 4) {
      const p = pointOnPolyline(MOUNTAIN_PATH, u);
      const h = terrainHeight(p.x, p.z);
      maxGrade = Math.max(maxGrade, Math.abs(h - prev) / 4);
      prev = h;
    }
    expect(maxGrade).toBeLessThan(0.5);
    const end = pointOnPolyline(MOUNTAIN_PATH, MOUNTAIN_PATH.length);
    expect(Math.hypot(end.x - CITY.x, end.z - CITY.z)).toBeLessThan(CITY.radius + 20);
  });

  it('inside and outside of the cave are told apart', () => {
    expect(inCaveFootprint(0, 6)).toBe(true);
    expect(inCaveFootprint(0, -10)).toBe(false);
    expect(sampleGrid(grid, 0, 10)).toBeGreaterThan(CAVE_ORIGIN.y + 20);
  });
});

describe('the world changes over the centuries (artistic)', () => {
  it('the city grows and is partly rebuilt', () => {
    const b = cityBuildings();
    const at0 = b.filter((x) => standing(x, 0)).length;
    const at309 = b.filter((x) => standing(x, 309)).length;
    expect(at309).toBeGreaterThan(at0 * 1.4);
    expect(b.some((x) => x.style === 2 && standing(x, 309) && !standing(x, 0))).toBe(true);
    expect(b.some((x) => standing(x, 0) && !standing(x, 309))).toBe(true);
  });

  it('the old tree on the terrace falls and a young tree grows in its place', { timeout: 120000 }, () => {
    const trees = treePlacements(1).filter((t) => Math.hypot(t.x - LOCATIONS.oldTree.x, t.z - LOCATIONS.oldTree.z) < 4);
    const old = trees.find((t) => t.born < 0);
    const young = trees.find((t) => t.born > 100);
    expect(old && plantSize(old, 0, 70)).toBeGreaterThan(0.9);
    expect(old && plantSize(old, 309, 70)).toBe(0);
    expect(young && plantSize(young, 309, 70)).toBeGreaterThan(0.6);
  });
});

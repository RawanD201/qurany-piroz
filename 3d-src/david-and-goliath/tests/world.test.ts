import { describe, expect, it } from 'vitest';
import { Collision, MAX_WADE_DEPTH, allObstacles, insideObstacle } from '../src/controls/Collision';
import type { Action } from '../src/world/characters/Crowd';
import {
  BANK_Z,
  EAST_ASSEMBLY_X,
  companySlot,
  fordGatherSlot,
  isFew,
  isScooper,
  jalutArmyPlans,
  jalutLayout,
  jalutSlot,
  talutArmyPlans,
  talutRoles,
  townsPlans,
} from '../src/world/characters/formations';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  BATTLE,
  FORD_HALF,
  FORD_Z,
  RIVER_HALF,
  RIVER_LEVEL,
  WALK_BOUNDS,
  buildings,
  inSettlement,
  riverX,
  tents,
  terrainHeight,
  toWorld,
} from '../src/world/layout';

const grid = buildHeightGrid({ spacing: 6, x: { min: WALK_BOUNDS.minX, max: WALK_BOUNDS.maxX }, z: { min: WALK_BOUNDS.minZ, max: WALK_BOUNDS.maxZ }, growth: 1.1, extent: 4000 });

describe('terrain and river', () => {
  it('the ford is shallow enough to wade, the main channel is not', () => {
    for (let d = -RIVER_HALF + 1; d <= RIVER_HALF - 1; d += 2) {
      const depth = RIVER_LEVEL - terrainHeight(riverX(FORD_Z) + d, FORD_Z);
      expect(depth).toBeLessThan(MAX_WADE_DEPTH);
    }
    for (const z of [-200, -120, 90, 160, 300]) {
      const depth = RIVER_LEVEL - terrainHeight(riverX(z), z);
      expect(depth, `z=${z}`).toBeGreaterThan(1.2);
    }
  });

  it('the battlefield is a valley between higher ground to the north and south', () => {
    for (const x of [300, 500, 700]) {
      const floor = terrainHeight(x, 0);
      expect(terrainHeight(x, -320)).toBeGreaterThan(floor + 20);
      expect(terrainHeight(x, 330)).toBeGreaterThan(floor + 12);
    }
  });

  it('the height grid matches the terrain at its nodes', () => {
    for (const [i, j] of [
      [10, 10],
      [200, 120],
      [300, 90],
    ]) {
      const x = grid.xs[i];
      const z = grid.zs[j];
      expect(sampleGrid(grid, x, z)).toBeCloseTo(terrainHeight(x, z), 4);
    }
  });
});

describe('settlement and camps', () => {
  it('buildings do not overlap and stand within the settlement', () => {
    const bs = buildings();
    expect(bs[0].kind).toBe('prophet');
    expect(bs.length).toBeGreaterThan(40);
    for (const b of bs) expect(inSettlement(b.x, b.z, 4), `building ${b.id}`).toBe(true);
    // Centres of main blocks are not inside another building's main block.
    for (const a of bs) {
      for (const b of bs) {
        if (a === b) continue;
        const [x, z] = toWorld(a, 0, 0);
        const ob = { kind: 'rect' as const, tag: 'houses' as const, x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, rot: b.rot, y0: 0, y1: 0 };
        expect(insideObstacle(ob, x, z, 0), `${a.id} in ${b.id}`).toBe(false);
      }
    }
  });

  it('tents belong to two separate camps', () => {
    const ts = tents();
    expect(ts.filter((t) => t.camp === 0).length).toBeGreaterThan(20);
    expect(ts.filter((t) => t.camp === 1).length).toBeGreaterThan(20);
    for (const t of ts) expect(t.camp === 0 ? t.x < riverX(t.z) : t.x > BATTLE.jalutLineX).toBe(true);
  });

  it('collision: houses block, the ford can be waded, the deep river cannot', () => {
    const c = new Collision(grid);
    const house = buildings()[5];
    expect(c.isWalkable(house.x, house.z)).toBe(false);
    expect(c.isWalkable(riverX(FORD_Z), FORD_Z)).toBe(true);
    expect(c.isWalkable(riverX(150), 150)).toBe(false);
    expect(allObstacles().length).toBeGreaterThan(buildings().length);
  });
});

/** Final position of a plan (start, then the last point of its last walk). */
function endOf(plan: { start?: { x: number; z: number }; actions: Action[] }, from: { x: number; z: number }): { x: number; z: number } {
  let p = plan.start ? { x: plan.start.x, z: plan.start.z } : from;
  for (const a of plan.actions) if (a.kind === 'walk' && a.path.length) p = { x: a.path[a.path.length - 1][0], z: a.path[a.path.length - 1][1] };
  return p;
}

describe('formations', () => {
  const roles = talutRoles(1000, 160);

  it('the few are few, Dawud is one of them, and some of the few take a handful', () => {
    let few = 0;
    let scoop = 0;
    for (let i = 0; i < roles.n; i++) {
      if (isFew(roles, i)) few++;
      if (isFew(roles, i) && isScooper(roles, i)) scoop++;
    }
    expect(few).toBe(160);
    expect(scoop).toBeGreaterThan(0);
    expect(scoop).toBeLessThan(few);
    expect(isFew(roles, roles.dawud)).toBe(true);
    expect(roles.standardBearers.every((b) => isFew(roles, b))).toBe(true);
  });

  it('at the river most drink, the few never drink deeply, and nobody stands in deep water', () => {
    const plans = talutArmyPlans('atRiver', roles, false, []);
    let drinkers = 0;
    plans.forEach((p, i) => {
      const poses = p.actions.filter((a): a is Extract<Action, { kind: 'pose' }> => a.kind === 'pose').map((a) => a.pose);
      if (poses.includes('drink')) drinkers++;
      if (isFew(roles, i)) expect(poses).not.toContain('drink');
      for (const a of p.actions) {
        if (a.kind !== 'walk') continue;
        for (const [x, z] of a.path) expect(RIVER_LEVEL - terrainHeight(x, z), `agent ${i}`).toBeLessThan(MAX_WADE_DEPTH);
      }
    });
    expect(drinkers).toBe(roles.n - roles.few);
    expect(BANK_Z).toBeGreaterThan(100);
  });

  it('the few cross only at the ford and assemble on the east bank', () => {
    const plans = talutArmyPlans('divided', roles, false, []);
    plans.forEach((p, i) => {
      if (!isFew(roles, i)) return;
      for (const a of p.actions) {
        if (a.kind !== 'walk') continue;
        for (const [x, z] of a.path) if (Math.abs(x - riverX(z)) < RIVER_HALF) expect(Math.abs(z - FORD_Z)).toBeLessThan(FORD_HALF);
      }
      const end = endOf(p, { x: 0, z: 0 });
      expect(end.x).toBeGreaterThan(riverX(end.z) + RIVER_HALF);
      expect(end.x).toBeLessThanOrEqual(EAST_ASSEMBLY_X + 1);
      const g = fordGatherSlot(roles, i);
      expect(g[0]).toBeLessThan(riverX(g[1]) - RIVER_HALF);
    });
  });

  it('the company faces Jalut’s hosts across open ground', () => {
    for (let i = 0; i < roles.n; i++) {
      if (!isFew(roles, i)) continue;
      const [x] = companySlot(roles, i, BATTLE.fieldX);
      expect(x).toBeLessThan(BATTLE.dawudMeetX);
    }
    const l = jalutLayout(1400);
    for (let i = 0; i < l.n; i += 37) expect(jalutSlot(l, i)[0]).toBeGreaterThan(BATTLE.jalutAdvanceX);
    expect(BATTLE.dawudMeetX).toBeLessThan(BATTLE.jalutAdvanceX);
  });

  it('the rout drops standards and every soldier leaves the field', () => {
    const l = jalutLayout(600);
    const plans = jalutArmyPlans('routed', l, false);
    for (const b of l.standardBearers) expect(plans[b].actions.some((a) => a.kind === 'drop')).toBe(true);
    for (const p of plans) expect(p.actions[p.actions.length - 1].kind).toBe('hide');
  });

  it('when the people turn away, most leave and a few remain (2:246)', () => {
    const plans = townsPlans('turnAway', 60, false);
    const leaving = plans.filter((p) => p.actions.some((a) => a.kind === 'hide')).length;
    expect(leaving).toBeGreaterThan(40);
    expect(leaving).toBeLessThan(60);
  });
});

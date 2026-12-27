import { describe, expect, it } from 'vitest';
import { Collision, buildObstacles, insideObstacle } from '../src/controls/Collision';
import { CHAPTERS, COMPANION_AT, FREE_START, OWNER_AT } from '../src/narrative/chapters';
import { HOTSPOTS, VIEWPOINTS } from '../src/narrative/hotspots';
import { waterLoss } from '../src/world/environment/Waterways';
import { gatePillars, wallBlocks } from '../src/world/garden/Structures';
import { VINE_PHASES } from '../src/world/garden/Vines';
import { buildHeightGrid, sampleGrid } from '../src/world/heightGrid';
import {
  ARBOR_HALF,
  BRIDGE,
  CHANNELS,
  FIELD,
  GARDENS,
  GATE_HALF,
  RIVER,
  WALK_CENTER,
  WALK_RADIUS,
  WORKERS,
  closestOnPolyline,
  cropPlacements,
  gardenAt,
  groundKind,
  palmPlacements,
  riverHalfWidth,
  terrainHeight,
  vineRows,
} from '../src/world/layout';
import { itemRuin } from '../src/world/sharedUniforms';

const grid = buildHeightGrid({ spacing: 4, coreHalf: 260, growth: 1.08, extent: 2000 }, terrainHeight);

describe('layout (18:32–33)', () => {
  it('has two gardens of vines, with the tillage between them and the river amid them', () => {
    expect(GARDENS.length).toBe(2);
    const [w, e] = GARDENS;
    expect(w.rect.x1).toBeLessThan(FIELD.x0);
    expect(e.rect.x0).toBeGreaterThan(FIELD.x1);
    // The river runs through the field, between the two gardens.
    for (let z = FIELD.z0; z <= FIELD.z1; z += 20) {
      const x = closestOnPolyline(RIVER, 0, z).x;
      expect(x).toBeGreaterThan(w.rect.x1);
      expect(x).toBeLessThan(e.rect.x0);
    }
    expect(vineRows().filter((r) => r.garden === 'west').length).toBeGreaterThan(20);
    expect(vineRows().filter((r) => r.garden === 'east').length).toBeGreaterThan(20);
  });

  it('surrounds both gardens with date palms on every side', () => {
    const palms = palmPlacements(1);
    for (const g of GARDENS) {
      const r = g.rect;
      const inside = palms.filter((p) => gardenAt(p.x, p.z) === g);
      const near = (side: (x: number, z: number) => number) => inside.filter((p) => side(p.x, p.z) < 14).length;
      expect(near((x) => x - r.x0)).toBeGreaterThan(10);
      expect(near((x) => r.x1 - x)).toBeGreaterThan(10);
      expect(near((_, z) => z - r.z0)).toBeGreaterThan(10);
      expect(near((_, z) => r.z1 - z)).toBeGreaterThan(10);
    }
  });

  it('keeps crops off the river, the paths and the channels', () => {
    const crops = cropPlacements(0.1);
    expect(crops.length).toBeGreaterThan(600);
    for (const c of crops) {
      const rh = closestOnPolyline(RIVER, c.x, c.z);
      expect(rh.d).toBeGreaterThan(riverHalfWidth(rh.u));
      expect(Math.abs(c.z)).toBeGreaterThan(1.4); // the causeway
    }
  }, 60000);

  it('feeds every garden channel network from an intake on the river', () => {
    const intakes = CHANNELS.filter((c) => c.order === 0);
    expect(intakes.length).toBe(2);
    for (const c of intakes) expect(closestOnPolyline(RIVER, c.pts[0][0], c.pts[0][1]).d).toBeLessThan(riverHalfWidth(100) + 2);
    for (const g of GARDENS) expect(CHANNELS.some((c) => c.garden === g.id)).toBe(true);
  });

  it('classifies the ground for picking', () => {
    expect(groundKind(BRIDGE.x, BRIDGE.z)).toBe('crossing');
    expect(groundKind(GARDENS[0].gateX - 30, 0)).toBe('arbor');
    expect(groundKind(-36, 44)).toBe('tillage');
    expect(groundKind(GARDENS[1].crossX + 10, 10.2)).toBe('grapevines');
    expect(groundKind(-300, 70)).toBe('surroundings');
  });
});

describe('collision', () => {
  const flourishing = new Collision(grid, () => 0, 1);
  const ruined = new Collision(grid, () => 1, 1);

  it('lets you through the gateways but not through the walls', () => {
    for (const g of GARDENS) {
      expect(flourishing.isWalkable(g.gateX, 0)).toBe(true);
      expect(flourishing.isWalkable(g.gateX, 40)).toBe(false);
    }
    expect(wallBlocks().length).toBeGreaterThan(50);
    expect(gatePillars().length).toBe(4);
    for (const p of gatePillars()) expect(Math.abs(p.z)).toBeGreaterThan(GATE_HALF);
  });

  it('blocks the river except on the bridge, and opens the dry river bed in the ruin', () => {
    const z = 60;
    const x = closestOnPolyline(RIVER, 0, z).x;
    expect(flourishing.isWalkable(x, z)).toBe(false);
    expect(ruined.isWalkable(x, z)).toBe(true);
    expect(flourishing.isWalkable(BRIDGE.x, BRIDGE.z)).toBe(true);
    expect(flourishing.groundHeight(BRIDGE.x, BRIDGE.z)).toBeGreaterThan(sampleGrid(grid, BRIDGE.x, BRIDGE.z) + 0.5);
  });

  it('keeps the vine rows solid but the corridors between them open', () => {
    const row = vineRows()[3];
    const mid = (row.x0 + row.x1) / 2;
    expect(flourishing.isWalkable(mid, row.z)).toBe(false);
    expect(flourishing.isWalkable(mid, row.z + 1.6 * Math.sign(row.z))).toBe(true);
  });

  it('every spawn, viewpoint and staging spot is walkable or reachable', () => {
    const out = { x: 0, z: 0 };
    const spots = [FREE_START, ...CHAPTERS.map((c) => c.exploreSpawn), ...VIEWPOINTS];
    for (const s of spots) {
      flourishing.nearestWalkable(s.x, s.z, out);
      expect(Math.hypot(out.x - s.x, out.z - s.z), JSON.stringify(s)).toBeLessThan(3);
    }
    for (const [x, z] of [OWNER_AT, COMPANION_AT]) {
      expect(Math.abs(z)).toBeLessThan(ARBOR_HALF);
      expect(flourishing.isWalkable(x, z)).toBe(true);
    }
    for (const w of WORKERS) expect(Math.hypot(w.x - WALK_CENTER.x, w.z - WALK_CENTER.z)).toBeLessThan(WALK_RADIUS);
  });

  it('builds obstacles for walls, rows, palms, the arbor and the bridge', () => {
    const obs = buildObstacles((x, z) => sampleGrid(grid, x, z), 1);
    const tags = new Set(obs.map((o) => o.tag));
    for (const t of ['wall', 'pillar', 'row', 'palm', 'arbor', 'bridge']) expect(tags.has(t as never), t).toBe(true);
    const bridge = obs.find((o) => o.tag === 'bridge');
    expect(bridge && insideObstacle(bridge, BRIDGE.x, BRIDGE.z, 0)).toBe(true);
  });
});

describe('ruin timing', () => {
  it('ruins each item gradually and at its own moment', () => {
    expect(itemRuin(0, 0.5)).toBe(0);
    expect(itemRuin(1, 0.9)).toBe(1);
    expect(itemRuin(0.3, 0)).toBeGreaterThan(itemRuin(0.3, 1));
    for (let r = 0; r <= 1; r += 0.25) {
      let prev = -1;
      for (let t = 0; t <= 1; t += 0.05) {
        const v = itemRuin(t, r);
        expect(v).toBeGreaterThanOrEqual(prev);
        prev = v;
      }
    }
  });

  it('ruins the fruit before the trellises fall (18:42), and the water goes gradually', () => {
    expect(VINE_PHASES.fruit[1]).toBeLessThanOrEqual(VINE_PHASES.collapse[0] + 0.01);
    expect(VINE_PHASES.leaves[0]).toBeLessThan(VINE_PHASES.collapse[0]);
    expect(waterLoss(0)).toBe(0);
    expect(waterLoss(1)).toBe(1);
    expect(waterLoss(0.5)).toBeGreaterThan(0.1);
    expect(waterLoss(0.5)).toBeLessThan(0.9);
  });

  it('places every marker inside the explorable area', () => {
    for (const h of HOTSPOTS) expect(Math.hypot(h.x - WALK_CENTER.x, h.z - WALK_CENTER.z), h.id).toBeLessThan(WALK_RADIUS);
  });
});

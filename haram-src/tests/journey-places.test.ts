import { describe, expect, it } from 'vitest';
import { JOURNEY, MIQATS, type PilgrimKind } from '../src/data/journey';
import { BARBER_CHAIR, CIRCUIT_RADIUS, COOLER_GAP, COOLER_ROWS, arrivalInMakkah, taskSpot } from '../src/data/journey-places';
import { hallColumns, masaColumns, porticoColumns } from '../src/data/structure';
import { hillStand, roundKaaba } from '../src/journey/progress';
import { buildCollisionWorld } from '../src/physics/build-colliders';
import { buildMiqatWorld } from '../src/physics/miqat-colliders';
import { NavGrid } from '../src/physics/navigation';
import type { Vec2 } from '../src/data/layout';

/** The same plan, with each miqat's own gate and minarets. */
const miqats = MIQATS.map((m) => ({ id: m.id, world: buildMiqatWorld(m.id) }));
const haram = buildCollisionWorld({ people: true });
const miqatGrids = miqats.map((m) => NavGrid.fromWorld(m.world));
const haramGrid = NavGrid.fromWorld(haram);

describe('the places of the journey', () => {
  it('lets the pilgrim stand at every task', () => {
    for (const who of ['man', 'woman'] as PilgrimKind[]) {
      for (const task of JOURNEY) {
        const spot = taskSpot(task.id, who);
        if (!spot) continue;
        const worlds = spot.level === 'miqat' ? miqats : [{ id: 'haram', world: haram }];
        for (const { id, world } of worlds) expect(world.isFree(spot.position.x, spot.position.z, 0.3), `${task.id} (${who}, ${id})`).toBe(true);
      }
    }
  });

  it('can be walked from each task to the next', () => {
    for (const who of ['man', 'woman'] as PilgrimKind[]) {
      let level: 'miqat' | 'ground' = 'miqat';
      let from: Vec2 = taskSpot('arrive', who)?.position ?? { x: 0, z: 0 };
      for (const task of JOURNEY) {
        if (task.id === 'travel') {
          level = 'ground';
          from = arrivalInMakkah().position;
        }
        if (task.id === 'hair') from = hillStand('marwah');
        const spot = taskSpot(task.id, who);
        if (!spot) continue;
        expect(spot.level).toBe(level);
        for (const grid of level === 'miqat' ? miqatGrids : [haramGrid]) {
          const path = grid.findPath(from, spot.position);
          expect(path, `to ${task.id} (${who})`).not.toBeNull();
          const end = (path as Vec2[])[(path as Vec2[]).length - 1];
          expect(Math.hypot(end.x - spot.position.x, end.z - spot.position.z), `${task.id} (${who})`).toBeLessThan(spot.radius);
        }
        from = spot.position;
      }
    }
  });

  it('keeps the circuit clear all the way round', () => {
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      const p = roundKaaba(a, CIRCUIT_RADIUS);
      expect(haram.isFree(p.x, p.z, 0.4)).toBe(true);
    }
  });

  it('stands the coolers clear of the columns', () => {
    const columns = [...hallColumns(), ...masaColumns(), ...porticoColumns()];
    for (const row of COOLER_ROWS) {
      const along = { x: Math.cos(row.rotationY), z: -Math.sin(row.rotationY) };
      for (let k = 0; k <= row.count * 2; k++) {
        const u = (k / (row.count * 2) - 0.5) * row.count * COOLER_GAP;
        const p = { x: row.x + along.x * u, z: row.z + along.z * u };
        const nearest = Math.min(...columns.map((c) => Math.hypot(c.x - p.x, c.z - p.z)));
        expect(nearest, `cooler row at ${row.x}, ${row.z}`).toBeGreaterThan(0.95);
      }
    }
  });

  it('puts the barber beside Marwah, out of the walkers’ way', () => {
    const marwah = hillStand('marwah');
    const away = Math.hypot(BARBER_CHAIR.x - marwah.x, BARBER_CHAIR.z - marwah.z);
    expect(away).toBeGreaterThan(8);
    // The Mas'a is over 40 m wide, and the barber sits at its side.
    expect(away).toBeLessThan(25);
  });
});

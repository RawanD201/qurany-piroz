// The miqat's collision world (its plan: data/miqat-plan.ts).

import {
  COACH,
  COACHES,
  GATE_TOWERS,
  IHRAM_STALL,
  MIQAT_ARCADE_THICKNESS,
  MIQAT_BOUNDS,
  MIQAT_LOOKS,
  MIQAT_MINARET,
  MIQAT_MOSQUE,
  NOTICE_BOARD,
  PALMS,
  WASHROOMS,
  miqatArcades,
  miqatColumns,
  miqatMinarets,
  miqatWalls,
} from '../data/miqat-plan';
import type { MiqatId } from '../data/journey';
import { CollisionWorld } from './collision';

export function buildMiqatWorld(id: MiqatId): CollisionWorld {
  const look = MIQAT_LOOKS[id];
  const world = new CollisionWorld(MIQAT_BOUNDS, 8);
  const { wall, gate, front, pier } = MIQAT_MOSQUE;
  // The mosque's marble floor and its carpet stand a little above the paving.
  const { half, back, hall } = MIQAT_MOSQUE;
  world.setRaised((x, z) => (Math.abs(x) < half && z > back && z < front + 0.4 ? (z < hall ? 0.05 : 0.04) : 0));
  for (const { a, b } of miqatWalls()) world.addSegment(a.x, a.z, b.x, b.z, wall / 2, { tall: true });
  for (const sign of [-1, 1]) world.addBox(sign * (gate / 2 + 0.6), front + 0.3, 0.6, 1.1, 0, { tall: true });
  for (const { a, dir, outward, length, bays } of miqatArcades()) {
    for (let k = 0; k <= bays; k++) {
      const u = (k * length) / bays;
      const half = MIQAT_ARCADE_THICKNESS / 2;
      const x = a.x + dir.x * u + outward.x * half;
      const z = a.z + dir.z * u + outward.z * half;
      world.addBox(x, z, dir.x ? pier / 2 : half, dir.x ? half : pier / 2, 0);
    }
  }
  for (const c of miqatColumns()) world.addCircle(c.x, c.z, 0.42);
  for (const m of miqatMinarets(look)) world.addBox(m.x, m.z, MIQAT_MINARET.half + 0.6, MIQAT_MINARET.half + 0.6, 0, { tall: true });
  if (look.gate === 'towers') for (const sign of [-1, 1]) world.addBox(sign * GATE_TOWERS.x, GATE_TOWERS.z, GATE_TOWERS.half, GATE_TOWERS.half, 0, { tall: true });
  for (const w of WASHROOMS) {
    world.addBox(w.x, w.z, w.halfX, w.halfZ, 0, { tall: true });
    // The basins along the side facing the forecourt.
    const side = w.x < 0 ? 1 : -1;
    world.addBox(w.x + side * (w.halfX + 0.95), w.z - 4, 0.55, 3.6, 0);
  }
  world.addBox(IHRAM_STALL.x, IHRAM_STALL.z, IHRAM_STALL.halfX, IHRAM_STALL.halfZ, 0);
  world.addBox(NOTICE_BOARD.x, NOTICE_BOARD.z, NOTICE_BOARD.halfX, NOTICE_BOARD.halfZ, 0);
  for (const c of COACHES) world.addBox(c.x, c.z, COACH.length / 2, COACH.width / 2, c.rotation, { tall: true });
  for (const p of PALMS) world.addCircle(p.x, p.z, 0.45);
  return world;
}

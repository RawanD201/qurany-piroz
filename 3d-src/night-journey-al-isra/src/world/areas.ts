/** Where a visitor may walk: all of Makkah on the traced map, the towns on the way, the overlook and Jerusalem. */
import { JERUSALEM_AREA, OVERLOOK_AREA } from './layout';
import { MAKKAH_MAP } from './makkahGround';
import { TOWN_SITES } from './townSites';

const ROUNDS = [OVERLOOK_AREA, JERUSALEM_AREA, ...TOWN_SITES.map((t) => ({ x: t.x, z: t.z, radius: Math.max(90, t.r * 1.45) }))];
const EDGE = 14;

export function walkable(x: number, z: number, margin = 0): boolean {
  const m = EDGE - margin;
  if (x > MAKKAH_MAP.x0 + m && x < MAKKAH_MAP.x1 - m && z > MAKKAH_MAP.z0 + m && z < MAKKAH_MAP.z1 - m) return true;
  for (const a of ROUNDS) if (Math.hypot(x - a.x, z - a.z) < a.radius + margin) return true;
  return false;
}

/** Where a visitor is set down to look at a named place: open, fairly level ground with a clear view of it. */
import type { SpawnPoint, WalkWorld } from '../core/types';
import type { NamedPlace, PlaceKind } from './places';
import { TOWN_SITE, type TownId } from './townSites';
import { terrainHeight } from './terrainHeight';

const AWAY: Partial<Record<PlaceKind, readonly number[]>> = {
  house: [9, 12, 16, 21, 28, 36],
  market: [14, 19, 26],
  sacred: [18, 26, 36],
  valley: [2, 12, 24],
  pass: [2, 14, 28],
  mountain: [70, 110, 160, 220, 290],
};

/** Outcrops such as Safa are looked at from close by. */
const ROCK = [24, 32, 42, 54];

export function viewpoint(p: NamedPlace, walk: WalkWorld): SpawnPoint | null {
  const town = p.ref.of === 'way' ? TOWN_SITE[p.ref.id as TownId] : undefined;
  const rings = town ? [0.62, 0.8, 1, 1.25].map((k) => k * town.r) : p.kind === 'mountain' && p.near < 20 ? ROCK : (AWAY[p.kind] ?? [60, 110, 170]);
  const eyeAt = p.at;
  let best: SpawnPoint | null = null;
  let score = -Infinity;
  for (const [k, r] of rings.entries()) {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const [x, z] = [p.x + Math.cos(a) * r, p.z + Math.sin(a) * r];
      if (!walk.inBounds(x, z) || walk.blocked(x, z, 0.7)) continue;
      const g = terrainHeight(x, z);
      const steep = Math.hypot(terrainHeight(x + 3, z) - terrainHeight(x - 3, z), terrainHeight(x, z + 3) - terrainHeight(x, z - 3)) / 6;
      if (steep > 0.5) continue;
      // Count what stands in the line of sight.
      let inWay = 0;
      for (let j = 1; j < 12; j++) {
        const t = j / 12;
        const [px, pz] = [x + (p.x - x) * t, z + (p.z - z) * t];
        if (terrainHeight(px, pz) > g + 1.7 + (eyeAt - g - 1.7) * t) inWay += p.kind === 'mountain' && t > 0.6 ? 0.2 : 2;
        else if (t < 0.7 && walk.blocked(px, pz, 0.3)) inWay += 1;
      }
      // Nor should a wall or a slope fill one side of the picture.
      for (const turn of [-0.55, -0.3, 0.3, 0.55]) {
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        const [ux, uz] = [((p.x - x) * c - (p.z - z) * s) / r, ((p.x - x) * s + (p.z - z) * c) / r];
        for (const d of [2.5, 5, 8, 12]) {
          if (d > r * 0.8) break;
          const [px, pz] = [x + ux * d, z + uz * d];
          if (terrainHeight(px, pz) > g + 1.2 + d * 0.12 || walk.blocked(px, pz, 0.2)) {
            inWay += 1.5 / (1 + d * 0.15);
            break;
          }
        }
      }
      const s = -inWay * 2 - steep * 5 - k * 0.6 - (p.kind === 'mountain' ? g * 0.06 : 0);
      if (s <= score) continue;
      score = s;
      const [dx, dz] = [p.x - x, p.z - z];
      best = { x, z, yaw: Math.atan2(-dx, -dz), pitch: Math.max(-0.2, Math.min(0.5, Math.atan2(eyeAt - g - 1.7, Math.hypot(dx, dz) + 1))) };
    }
  }
  return best;
}

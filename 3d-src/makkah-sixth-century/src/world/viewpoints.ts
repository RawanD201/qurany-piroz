/** Where a visitor stands or hovers to look at a named place, with a clear view of it. */
import type { AirView } from '../controls/PlayerController';
import type { SpawnPoint, WalkWorld } from '../core/types';
import { worldToKaaba } from './layout';
import type { NamedPlace, PlaceKind } from './places';
import { terrainHeight } from './terrainHeight';

const AWAY: Record<PlaceKind, readonly number[]> = {
  house: [9, 12, 16, 21, 28, 36],
  market: [9, 14, 19, 26],
  sacred: [18, 26, 36],
  idol: [9, 12, 15],
  valley: [2, 12, 24],
  pass: [2, 14, 28],
  mountain: [70, 110, 160, 220, 290],
};
/** Outcrops such as Safa are looked at from close by. */
const ROCK = [24, 32, 42, 54];
const isRock = (p: NamedPlace): boolean => p.kind === 'mountain' && p.near < 20;

/** `crowd`: where people and animals stand; a market is seen from where most of them are in view. */
export function viewpoint(p: NamedPlace, walk: WalkWorld, crowd: ReadonlyArray<{ x: number; z: number }> = []): SpawnPoint | null {
  const rings = p.id === 'kaaba' ? [30, 34, 38] : p.id === 'hijr' || p.id === 'zamzam' || p.id === 'isaf' ? [11, 14, 18] : isRock(p) ? ROCK : AWAY[p.kind];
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
      let seen = 0;
      // Nobody's back, nor a camel, right before one's eyes.
      for (const c of crowd) if (Math.hypot(c.x - x, c.z - z) < 4.5) inWay += 3;
      if (p.kind === 'market') {
        for (const c of crowd) {
          const [ux, uz] = [c.x - x, c.z - z];
          const d = Math.hypot(ux, uz);
          if (d < 4.5 || d > 40 || (ux * (p.x - x) + uz * (p.z - z)) / (d * r) < 0.78) continue;
          let hidden = false;
          for (let t = 1.5; t < d - 2 && !hidden; t += 1.5) hidden = walk.blocked(x + (ux / d) * t, z + (uz / d) * t, 0.1);
          if (!hidden) seen += 1 / (1 + d * 0.05);
        }
      }
      // The Kaaba is looked at from the side of its door.
      const face = p.id === 'kaaba' ? 4 * worldToKaaba(Math.cos(a), Math.sin(a))[0] : 0;
      const s = face + Math.min(9, seen) * 1.6 - inWay * 2 - steep * 5 - k * 0.6 - (p.kind === 'mountain' ? g * 0.06 : 0);
      if (s <= score) continue;
      score = s;
      const [dx, dz] = [p.x - x, p.z - z];
      best = { x, z, yaw: Math.atan2(-dx, -dz), pitch: Math.max(-0.2, Math.min(0.5, Math.atan2(eyeAt - g - 1.7, Math.hypot(dx, dz) + 1))) };
    }
  }
  return best;
}

const ABOVE: Record<PlaceKind, [away: number, up: number]> = { house: [46, 30], market: [70, 44], sacred: [80, 50], idol: [34, 22], valley: [150, 90], pass: [140, 80], mountain: [230, 95] };

/** Where one looks at a place from the air: on the side one comes from, unless a mountain stands there. */
export function airView(p: NamedPlace, from: { x: number; z: number }, walk: WalkWorld): AirView {
  const [away, up] = p.id === 'kaaba' ? [96, 58] : p.id === 'hijr' || p.id === 'zamzam' || p.kind === 'idol' ? [34, 22] : isRock(p) ? [84, 42] : ABOVE[p.kind];
  const target = p.at;
  const beyond = !walk.inAir(p.x, p.z);
  const turn = Math.atan2(from.z - p.z, from.x - p.x);
  let best: AirView | null = null;
  let score = -Infinity;
  for (let i = 0; i < 16; i++) {
    const side = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
    const a = turn + (side * Math.PI) / 8;
    let [x, z] = [p.x + Math.cos(a) * away, p.z + Math.sin(a) * away];
    if (beyond) {
      // Too far to go to: as near as one may, high over the mountains between.
      const l = Math.hypot(p.x, p.z);
      let t = 0.98;
      while (t > 0.1 && !walk.inAir((p.x / l) * l * t, (p.z / l) * l * t)) t -= 0.02;
      [x, z] = [p.x * t + side * 60, p.z * t];
    }
    if (!walk.inAir(x, z)) continue;
    let y = Math.max(target + up, terrainHeight(x, z) + 16);
    let steep = 0;
    for (let j = 1; j < 16; j++) {
      const t = j / 16;
      const need = terrainHeight(x + (p.x - x) * t, z + (p.z - z) * t) + 5 - (y + (target + 4 - y) * t);
      if (need > 0 && t < 0.85) {
        y += need / (1 - t);
        steep += need;
      }
    }
    const s = -Math.abs(side) * 9 - (y - target - up) * 0.6 - steep * 0.2;
    if (s <= score) continue;
    score = s;
    best = { x, y, z, yaw: Math.atan2(x - p.x, z - p.z), pitch: Math.atan2(target - y, Math.hypot(p.x - x, p.z - z)) };
    if (beyond) break;
  }
  return best ?? { x: p.x, y: target + 200, z: p.z + 200, yaw: 0, pitch: -0.7 };
}

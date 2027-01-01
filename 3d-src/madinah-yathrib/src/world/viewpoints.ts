/** Where a visitor stands or hovers to look at a named place, with a clear view of it. */
import type { AirView } from '../controls/PlayerController';
import { era } from '../core/era';
import type { SpawnPoint, WalkWorld } from '../core/types';
import { lavaAt } from './cover';
import { FLOOR, VIEWS, onSite } from './map/mosque';
import { WITHIN, wooded, type NamedPlace, type PlaceKind } from './places';
import { terrainHeight } from './terrainHeight';

const AWAY: Record<PlaceKind, readonly number[]> = {
  place: [15, 19, 24, 30, 38],
  clan: [16, 24, 34, 46, 60],
  tower: [20, 25, 31, 38, 48],
  well: [6.5, 8, 10, 13],
  market: [9, 14, 19, 26],
  valley: [3, 14, 26, 40],
  lava: [3, 14, 28],
  mountain: [90, 140, 200, 280, 380],
};
/** Low hills are looked at from close by. */
const LOW = [48, 62, 80, 100];
const isLow = (p: NamedPlace): boolean => p.kind === 'mountain' && p.r < 60;
const ringsOf = (p: NamedPlace): readonly number[] =>
  p.id === 'mirbad' ? [25, 28, 32] : p.id === 'baqi' ? [20, 50, 80, 110] : p.id === 'uhud' ? [2300, 2650, 3000] : isLow(p) ? LOW : AWAY[p.kind];

/** Places that are open to one side only, and which way that is (`x`, `z`). */
const OPEN: Partial<Record<string, readonly [number, number]>> = { saqifa: [0.343, 0.939] };

/** In the later time the mosque and its parts are looked at from where they are seen best. */
function ownView(id: string): SpawnPoint | null {
  const v = era() === 'after' && id in VIEWS ? VIEWS[id as keyof typeof VIEWS] : null;
  if (!v) return null;
  const [x, z] = onSite(v.from[0], v.from[1]);
  const [tx, tz] = onSite(v.to[0], v.to[2]);
  return { x, z, yaw: Math.atan2(x - tx, z - tz), pitch: Math.atan2(FLOOR + v.to[1] - terrainHeight(x, z) - 1.7, Math.hypot(tx - x, tz - z)) };
}

/** Where a walk begins: beside the drying floor of dates, looking across it toward Uhud; in the later time in the court of the mosque, looking toward the pulpit. */
export const startPoint = (): SpawnPoint => ownView('mirbad') ?? { x: 17, z: 24, yaw: 0.72, pitch: 0.03 };

/** `crowd`: where people and animals stand; a market is seen from where most of them are in view. */
export function viewpoint(p: NamedPlace, walk: WalkWorld, crowd: ReadonlyArray<{ x: number; z: number }> = []): SpawnPoint | null {
  const own = ownView(p.id);
  if (own && !walk.blocked(own.x, own.z, 0.35)) return own;
  const near = crowd.filter((c) => Math.hypot(c.x - p.x, c.z - p.z) < 160);
  const busy = p.kind === 'market' || p.kind === 'clan';
  const eyeAt = p.at;
  let best: SpawnPoint | null = null;
  let score = -Infinity;
  for (const [k, r] of ringsOf(p).entries()) {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const [x, z] = [p.x + Math.cos(a) * r, p.z + Math.sin(a) * r];
      if (!walk.inBounds(x, z) || walk.blocked(x, z, 0.7)) continue;
      const g = terrainHeight(x, z);
      const steep = Math.hypot(terrainHeight(x + 3, z) - terrainHeight(x - 3, z), terrainHeight(x, z + 3) - terrainHeight(x, z - 3)) / 6;
      if (steep > 0.5) continue;
      // Count what stands in the line of sight.
      let inWay = wooded(x, z) && p.kind !== 'well' ? 4 : 0;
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
      for (const c of near) {
        const [ux, uz] = [c.x - x, c.z - z];
        const d = Math.hypot(ux, uz);
        // Nobody's back, nor a camel, right before one's eyes.
        if (d < 4.5) inWay += 3;
        else if (busy && d < 40 && (ux * (p.x - x) + uz * (p.z - z)) / (d * r) > 0.78) {
          let hidden = false;
          for (let t = 1.5; t < d - 2 && !hidden; t += 1.5) hidden = walk.blocked(x + (ux / d) * t, z + (uz / d) * t, 0.1);
          if (!hidden) seen += 1 / (1 + d * 0.05);
        }
      }
      // Lava is looked at from upon it, a valley from its bank.
      const on = p.kind === 'lava' ? 3 * lavaAt(x, z) : 0;
      const face = OPEN[p.id];
      const front = face ? 7 * (Math.cos(a) * face[0] + Math.sin(a) * face[1]) : 0;
      const s = on + front + Math.min(9, seen) * 1.6 - inWay * 2 - steep * 5 - k * 0.6 - (p.kind === 'mountain' ? (g - terrainHeight(0, 0)) * 0.03 : 0);
      if (s <= score) continue;
      score = s;
      const [dx, dz] = [p.x - x, p.z - z];
      best = { x, z, yaw: Math.atan2(-dx, -dz), pitch: Math.max(-0.2, Math.min(0.5, Math.atan2(eyeAt - g - 1.7, Math.hypot(dx, dz) + 1))) };
    }
  }
  return best;
}

const ABOVE: Record<PlaceKind, [away: number, up: number]> = { place: [64, 38], clan: [150, 78], tower: [58, 30], well: [34, 20], market: [70, 44], valley: [210, 110], lava: [260, 130], mountain: [300, 120] };

/** Where one looks at a place from the air: on the side one comes from, unless a mountain stands there. */
export function airView(p: NamedPlace, from: { x: number; z: number }, walk: WalkWorld): AirView {
  const [away, up] = p.id === 'uhud' ? [1500, 330] : p.id === 'baqi' ? [170, 80] : isLow(p) ? [130, 60] : p.kind === 'clan' ? [60 + p.r * 1.1, 34 + p.r * 0.5] : WITHIN.includes(p.id) ? [30, 19] : ABOVE[p.kind];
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
      // Too far to go to: as near as one may.
      let t = 0.98;
      while (t > 0.1 && !walk.inAir(p.x * t, p.z * t)) t -= 0.02;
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

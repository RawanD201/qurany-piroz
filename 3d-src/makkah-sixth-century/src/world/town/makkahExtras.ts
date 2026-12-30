/**
 * What stands between the houses of Makkah on the traced map: walls around yards,
 * markets, the pens where sheep were sold, the walled graves of al-Hajun and the
 * heaps of stone at the foot of Jabal Umar. ARTISTIC RECONSTRUCTION in their places.
 */
import { Color } from 'three';
import { awning, basket, blockRings, box, heap, jar, mud, pole, rot, sack } from '../../build/kit';
import { mulberry32 } from '../../core/math';
import type { Obstacle } from '../../core/types';
import { MAP_CELLS } from '../makkahMap';
import { terrainHeight } from '../terrainHeight';
import { CEMETERY_WALLS, YARD_WALLS, wallPieces } from './makkahPlan';
import type { PieceCollector } from './pieces';

const hex = (h: number): Color => new Color().setHex(h);
const EARTH = [0x9c8767, 0x8d7a5d, 0xa9946f].map(hex);
const STONE = [0x8b7b64, 0x7b6c57, 0x9a8a71].map(hex);
const CLOTH = [0xa8936f, 0x574836, 0x947a58, 0x807262, 0x3b3029].map(hex);
const CLAY = [0xa8764e, 0xb48a63, 0x8f6445].map(hex);
const GOODS = [0xc2a05e, 0x4c2a1a, 0x8a6a42, 0xa77a4d, 0x5a4336].map(hex);
const WOOD = hex(0x6b5038);

/** World position of a pixel of the traced picture (0.6 m each, measured from its corner). */
export function onMap(px: number, py: number): [number, number] {
  return [MAP_CELLS.west + py * 0.6, MAP_CELLS.south - px * 0.6];
}

/** Where people traded: middle, spread along and across the map, number of stalls. */
const MARKETS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [1255, 1262, 78, 34, 16], // Suq al-Hazwara
  [1738, 1372, 34, 26, 9], // butchers, sandal-sellers and smiths
  [1612, 1540, 40, 26, 9], // Suq al-Layl, the night market
  [452, 1402, 60, 26, 11], // Suq Kathib
];
/** Pens for sheep: middle and radius. */
export const PENS: ReadonlyArray<readonly [number, number, number]> = [
  [2572, 1770, 21],
  [2628, 1762, 17],
  [2668, 1796, 19],
];
const GRAVES = [2905, 1385] as const;
/** Heaps of pale boulders under Jabal Umar: middle, spread, number. */
const BOULDERS: ReadonlyArray<readonly [number, number, number, number]> = [
  [743, 1052, 34, 30],
  [1112, 1004, 36, 34],
];

export interface ExtrasOptions {
  /** Where houses stand; nothing is set up there. */
  busy: (x: number, z: number, r: number) => boolean;
  fine: boolean;
}

export function addExtras(out: PieceCollector, obstacles: Obstacle[], o: ExtrasOptions): void {
  const rng = mulberry32(6002);
  const pick = <T>(l: readonly T[]): T => l[Math.floor(rng() * l.length)];
  const wall = (x: number, z: number, len: number, yaw: number, h: number, d: number, stone: boolean): void => {
    const y = Math.min(terrainHeight(x, z), terrainHeight(x + Math.cos(yaw) * len * 0.5, z - Math.sin(yaw) * len * 0.5), terrainHeight(x - Math.cos(yaw) * len * 0.5, z + Math.sin(yaw) * len * 0.5));
    out.at(x, z, terrainHeight(x, z));
    out.add(stone ? 'stone' : 'adobe', mud({ w: len + 0.35, d, step: o.fine ? 1.5 : 5, radius: 0.12, wobble: 0.07, ragged: stone ? 0.16 : 0.12, rings: blockRings(0, h + 0.5, 0.06, 0.16) }, x, y - 0.5, z, yaw, pick(stone ? STONE : EARTH)));
    obstacles.push({ kind: 'box', x, z, halfX: len / 2 + 0.15, halfZ: d / 2 + 0.04, yaw, top: y + h + 0.15 });
  };
  for (const p of wallPieces(YARD_WALLS, 5)) if (!o.busy(p.x, p.z, 0.2)) wall(p.x, p.z, p.len, p.yaw, 1.15 + rng() * 0.35, 0.42, false);
  for (const p of wallPieces(CEMETERY_WALLS, 6)) wall(p.x, p.z, p.len, p.yaw, 0.8, 0.55, true);

  for (const [px, py, r] of PENS) {
    const [cx, cz] = onMap(px, py);
    const rad = r * 0.6;
    const n = 13;
    for (let i = 0; i < n; i++) {
      // Left open on one side for the flock.
      if (i === 3) continue;
      const a = ((i + 0.5) / n) * Math.PI * 2;
      wall(cx + Math.cos(a) * rad, cz + Math.sin(a) * rad, (2 * Math.PI * rad) / n, Math.PI / 2 - a, 0.85, 0.5, true);
    }
  }

  // Rows of low graves, each a mound with a stone at its head.
  const [gx, gz] = onMap(...GRAVES);
  for (let i = 0; i < (o.fine ? 190 : 80); i++) {
    const x = gx + (rng() - 0.5) * 74;
    const z = gz + (rng() - 0.5) * 150;
    if (Math.hypot((x - gx) / 40, (z - gz) / 78) > 1) continue;
    const y = terrainHeight(x, z);
    out.at(x, z, y);
    const yaw = 0.12 * (rng() - 0.5);
    out.add('stone', mud({ w: 0.75, d: 1.9, step: 4, radius: 0.3, wobble: 0.05, rings: [[0, 0], [0.12, 0.24], [0.28, 0.32]] }, x, y - 0.08, z, yaw, pick(EARTH)));
    out.add('stone', box(0.4, 0.5 + rng() * 0.25, 0.14, x, y - 0.1, z - 0.95, yaw + (rng() - 0.5) * 0.3, pick(STONE)));
    obstacles.push({ kind: 'box', x, z: z - 0.04, halfX: 0.4, halfZ: 1, yaw, top: y + 0.6 });
  }

  // Boulders that came down from the mountain, the larger ones beneath.
  for (const [px, py, spread, count] of BOULDERS) {
    const [cx, cz] = onMap(px, py);
    for (let i = 0; i < count; i++) {
      const far = Math.sqrt(rng()) * spread * 0.6;
      const a = rng() * Math.PI * 2;
      const [x, z] = [cx + Math.cos(a) * far * 0.8, cz + Math.sin(a) * far];
      if (o.busy(x, z, 1.2)) continue;
      const size = (1.5 + rng() * 2.2) * (1.1 - (0.4 * far) / (spread * 0.6));
      const high = size * (0.6 + rng() * 0.3);
      const y = terrainHeight(x, z) + (i > count * 0.72 ? high * 0.55 : 0) - high * 0.22;
      out.at(x, z, y);
      const [w, d] = [size, size * (0.65 + rng() * 0.35)];
      const b = Math.min(w, d);
      out.add('stone', mud({ w, d, step: o.fine ? 0.5 : 1.4, radius: b * 0.42, wobble: 0.16, ragged: 0.12, rings: [[b * 0.16, 0], [0, high * 0.35], [b * 0.05, high * 0.65], [b * 0.2, high * 0.9], [b * 0.38, high]] }, x, y, z, rng() * 6, pick(STONE).clone().lerp(hex(0xb7ab95), 0.45)));
      obstacles.push({ kind: 'circle', x, z, r: size * 0.5, top: y + high });
    }
  }

  // Stalls: cloth on poles, with jars, sacks and heaps on mats beneath.
  for (const [px, py, sx, sy, count] of MARKETS) {
    let left = count;
    for (let tries = 0; tries < 260 && left > 0; tries++) {
      const [x, z] = onMap(px + (rng() - 0.5) * 2 * sx, py + (rng() - 0.5) * 2 * sy);
      if (o.busy(x, z, 2.2)) continue;
      left--;
      const yaw = rng() * Math.PI * 2;
      const [w, d] = [2.6 + rng() * 1.2, 2 + rng() * 0.6];
      const at = (lx: number, lz: number, h: number): [number, number, number] => {
        const [ox, oz] = rot(lx, lz, yaw);
        return [x + ox, terrainHeight(x + ox, z + oz) + h, z + oz];
      };
      out.at(x, z, terrainHeight(x, z));
      const hs = [1.9, 1.95, 2.25, 2.2].map((h) => h + (rng() - 0.5) * 0.12);
      const cs = [at(-w / 2, d / 2, hs[0]), at(w / 2, d / 2, hs[1]), at(w / 2, -d / 2, hs[2]), at(-w / 2, -d / 2, hs[3])];
      const feet = [at(-w / 2, d / 2, -0.2), at(w / 2, d / 2, -0.2), at(w / 2, -d / 2, -0.2), at(-w / 2, -d / 2, -0.2)];
      cs.forEach((c, i) => out.add('wood', pole(feet[i], c, 0.05, 0.04, WOOD, 6)));
      out.add('cloth', awning(cs, 0.22, 0.18, pick(CLOTH), rng() * 80));
      for (let i = 0; i < 5; i++) {
        const [gxx, gy, gzz] = at((rng() - 0.5) * (w - 0.5), (rng() - 0.5) * (d - 0.4), 0);
        const kind = rng();
        if (kind < 0.35) out.add('cloth', sack(gxx, gy, gzz, 0.55 + rng() * 0.25, pick(CLOTH)), 'fine');
        else if (kind < 0.6) out.add('clay', jar(Math.floor(rng() * 3), gxx, gy, gzz, 0.45 + rng() * 0.4, rng() * 6, pick(CLAY), 9), 'fine');
        else if (kind < 0.8) out.add('clay', basket(gxx, gy, gzz, 0.27, 0.28, hex(0xb39a63)), 'fine');
        else out.add('clay', heap(gxx, gy + 0.02, gzz, 0.4, 0.2, pick(GOODS)), 'fine');
      }
      obstacles.push({ kind: 'box', x, z, halfX: w / 2 + 0.1, halfZ: d / 2 + 0.1, yaw, top: terrainHeight(x, z) + 2.5 });
      o = { ...o, busy: ((before) => (bx: number, bz: number, r: number) => before(bx, bz, r) || Math.hypot(bx - x, bz - z) < 2.4 + r)(o.busy) };
    }
  }
}

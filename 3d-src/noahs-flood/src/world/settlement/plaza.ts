/** The open gathering place: its well, the market stalls and what they sell. */
import { Color, SphereGeometry, type BufferGeometry } from 'three';
import type { Obstacle } from '../../core/types';
import { mulberry32 } from '../../core/math';
import { terrainHeight } from '../terrainHeight';
import { SETTLEMENT } from '../layout';
import { CLAY, DARK, STRAW, UNDYED_CLOTH, WOOD, WOOD_LIGHT, type TownParts } from './buildings';
import { awning, basket, blockRings, box, heap, jar, mud, paint, pole, rot } from './kit';

const hex = (h: number): Color => new Color().setHex(h);
/** Barley, dates, lentils, almonds, figs. */
const GOODS = [0xc2a05e, 0x4c2a1a, 0x8a6a42, 0xa77a4d, 0x5a4336].map(hex);

function sack(x: number, y: number, z: number, s: number, color: Color): BufferGeometry {
  const g = new SphereGeometry(0.34, 14, 10);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 0.34;
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const pinch = t > 0.7 ? 1 - (t - 0.7) * 2.2 : 1;
    const k = pinch * (t < 0 ? 1.12 : 1) * (1 + Math.sin(a * 7) * 0.05 * Math.max(0, t));
    p.setXYZ(i, p.getX(i) * k, Math.max(p.getY(i) * 1.3, -0.3) + 0.3, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  g.scale(s, s, s);
  g.translate(x, y, z);
  return paint(g, color);
}

export function buildPlaza(parts: TownParts, obstacles: Obstacle[]): void {
  const rand = mulberry32(8123);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
  const [px, pz] = SETTLEMENT.plaza.center;
  const pg = terrainHeight(px, pz);

  // ---------------------------------------------------------------- the well
  {
    const wz = pz + 6;
    const n = 15;
    for (let course = 0; course < 3; course++) {
      for (let i = 0; i < n; i++) {
        const a = ((i + (course % 2) * 0.5) / n) * Math.PI * 2;
        const r = 1.56 - course * 0.03 + (rand() - 0.5) * 0.05;
        const tone = hex(0x958a7a).multiplyScalar(0.78 + rand() * 0.36);
        parts.stone.push(
          mud(
            { w: (Math.PI * 2 * 1.5) / n - 0.02 + rand() * 0.03, d: 0.4 + rand() * 0.08, radius: 0.07, wobble: 0.03, step: 9, rings: [[0.04, 0], [0, 0.06], [0, 0.25], [0.05, 0.32]] },
            px + Math.cos(a) * r, pg - 0.12 + course * 0.31, wz + Math.sin(a) * r, Math.PI / 2 - a, tone,
          ),
        );
      }
    }
    const water = new SphereGeometry(1.36, 20, 4, 0, Math.PI * 2, 0, Math.PI / 2);
    water.scale(1, 0.01, 1);
    water.translate(px, pg + 0.3, wz);
    parts.dark.push(paint(water, DARK));
    // Forked posts, a beam, and a skin bucket on a rope.
    for (const s of [-1, 1]) {
      const x = px + s * 1.95;
      parts.wood.push(pole([x, pg - 0.3, wz], [x - s * 0.08, pg + 2.35, wz], 0.1, 0.075, WOOD));
      parts.wood.push(pole([x - s * 0.08, pg + 2.3, wz], [x - s * 0.08, pg + 2.68, wz - 0.16], 0.06, 0.04, WOOD));
      parts.wood.push(pole([x - s * 0.08, pg + 2.3, wz], [x - s * 0.08, pg + 2.68, wz + 0.16], 0.06, 0.04, WOOD));
    }
    parts.wood.push(pole([px - 2.3, pg + 2.45, wz], [px + 2.3, pg + 2.47, wz], 0.075, 0.065, WOOD_LIGHT, 8));
    for (let i = 0; i < 6; i++) {
      const x = px + 0.24 + i * 0.045;
      parts.cloth.push(pole([x, pg + 2.36, wz], [x + 0.03, pg + 2.55, wz], 0.1, 0.1, STRAW, 8));
    }
    parts.cloth.push(pole([px + 0.3, pg + 1.35, wz], [px + 0.3, pg + 2.4, wz], 0.017, 0.017, STRAW, 5));
    parts.clay.push(basket(px + 0.3, pg + 1.05, wz, 0.17, 0.3, hex(0x6a4c33)));
    obstacles.push({ kind: 'circle', space: 'world', x: px, z: wz, r: 2.0, yMin: pg - 1, yMax: pg + 3 });
    for (const [a, r, s] of [[2.5, 2.7, 0.85], [2.75, 2.95, 0.7], [0.4, 2.6, 0.8]]) {
      const x = px + Math.cos(a) * r;
      const z = wz + Math.sin(a) * r;
      parts.clay.push(jar(1, x, terrainHeight(x, z) - 0.02, z, s, rand() * 6, pick(CLAY)));
    }
  }

  // -------------------------------------------------------------- the market
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const sx = px + Math.cos(a) * 17;
    const sz = pz + Math.sin(a) * 17;
    const yaw = Math.atan2(px - sx, pz - sz);
    const gy = terrainHeight(sx, sz);
    const at = (lx: number, lz: number): [number, number] => {
      const [ox, oz] = rot(lx, lz, yaw);
      return [sx + ox, sz + oz];
    };
    // Four crooked poles and a cloth of undyed wool or goat hair.
    const tops: Array<[number, number, number]> = [];
    for (const [lx, lz, h] of [[-1.75, 1.35, 2.15], [1.75, 1.35, 2.15], [1.7, -1.2, 2.6], [-1.7, -1.2, 2.6]]) {
      const [fx, fz] = at(lx + (rand() - 0.5) * 0.12, lz);
      const [tx, tz] = at(lx * 1.02, lz * 1.02);
      const y = gy + h + (rand() - 0.5) * 0.12;
      parts.wood.push(pole([fx, terrainHeight(fx, fz) - 0.25, fz], [tx, y + 0.12, tz], 0.06, 0.042, WOOD));
      tops.push([tx, y, tz]);
    }
    parts.cloth.push(awning(tops, 0.42, 0.26, UNDYED_CLOTH[i % UNDYED_CLOTH.length], i * 7.3));
    obstacles.push({ kind: 'box', space: 'world', x: sx, z: sz, halfX: 1.6, halfZ: 1.2, yaw, yMin: gy - 1, yMax: gy + 2.4 });

    // A counter of planks on mud-brick piers.
    for (const lx of [-1.05, 1.05]) {
      const [x, z] = at(lx, 0.45);
      parts.mud.push(mud({ w: 0.42, d: 0.75, radius: 0.06, wobble: 0.02, step: 9, rings: blockRings(0, 1.0, 0.02, 0.03) }, x, gy - 0.28, z, yaw, hex(0xab9068)));
    }
    for (let k = 0; k < 4; k++) {
      const [x, z] = at((rand() - 0.5) * 0.06, 0.12 + k * 0.225);
      parts.wood.push(box(2.7 + rand() * 0.14, 0.05, 0.215, x, gy + 0.72, z, yaw + (rand() - 0.5) * 0.01, WOOD_LIGHT.clone().multiplyScalar(0.8 + rand() * 0.35)));
    }
    const top = gy + 0.77;
    if (i % 3 === 0) {
      // The potter.
      for (let k = 0; k < 7; k++) {
        const [x, z] = at(-1.1 + k * 0.36, 0.4 + (rand() - 0.5) * 0.3);
        parts.clay.push(jar(Math.floor(rand() * 3), x, top, z, 0.3 + rand() * 0.18, rand() * 6, pick(CLAY), 14));
      }
    } else if (i % 3 === 1) {
      // Grain, dates and dried fruit in baskets.
      for (let k = 0; k < 5; k++) {
        const [x, z] = at(-1.04 + k * 0.52, 0.45 + (rand() - 0.5) * 0.12);
        const r = 0.2 + rand() * 0.035;
        parts.clay.push(basket(x, top, z, r, 0.18, STRAW.clone().multiplyScalar(0.8 + rand() * 0.3)));
        parts.clay.push(heap(x, top + 0.14, z, r * 0.9, 0.12, GOODS[k]));
      }
    } else {
      // Folded lengths of undyed wool and linen.
      for (let k = 0; k < 4; k++) {
        const [x, z] = at(-0.98 + k * 0.65, 0.45);
        const layers = 3 + Math.floor(rand() * 4);
        for (let l = 0; l < layers; l++) {
          parts.cloth.push(box(0.5 + rand() * 0.05, 0.058, 0.4 + rand() * 0.05, x, top + l * 0.06, z, yaw + (rand() - 0.5) * 0.12, pick(UNDYED_CLOTH)));
        }
      }
    }
    // Stock behind and beside the counter.
    for (let k = 0; k < 4; k++) {
      const [x, z] = at(-1.2 + k * 0.72 + (rand() - 0.5) * 0.15, -0.85 + (rand() - 0.5) * 0.2);
      const y = terrainHeight(x, z);
      if (rand() < 0.5) parts.clay.push(jar(0, x, y - 0.03, z, 0.7 + rand() * 0.35, rand() * 6, pick(CLAY)));
      else parts.cloth.push(sack(x, y - 0.02, z, 1 + rand() * 0.25, pick(UNDYED_CLOTH)));
    }
    for (const s of [-1, 1]) {
      const n = 1 + Math.floor(rand() * 3);
      for (let k = 0; k < n; k++) {
        const [x, z] = at(s * (2.05 + k * 0.5 + rand() * 0.1), 0.5 - rand() * 0.9);
        const y = terrainHeight(x, z);
        if (rand() < 0.3) {
          parts.clay.push(basket(x, y - 0.02, z, 0.28, 0.34, STRAW));
          parts.clay.push(heap(x, y + 0.24, z, 0.25, 0.14, pick(GOODS)));
        } else parts.clay.push(jar(Math.floor(rand() * 3), x, y - 0.03, z, 0.55 + rand() * 0.45, rand() * 6, pick(CLAY)));
      }
    }
  }
}

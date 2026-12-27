/** A walled town seen from afar, and the great house of a rich man. ARTISTIC; mud brick, wood and linen. */
import { type BufferGeometry, type Color, Group } from 'three';
import { awning, blockRings, box, houseRings, jar, mud, pole } from '../../build/kit';
import type { SurfaceKind } from '../../build/surfaces';
import { createRng } from '../../core/noise';
import type { XZ } from '../../world/layout';
import { type Kit, hex } from '../Kit';

type Lists = Partial<Record<SurfaceKind, BufferGeometry[]>>;
const MUD = [0xb79c74, 0xc3aa83, 0xa98d66, 0xcdb793].map(hex);

function build(kit: Kit, lists: Lists): Group {
  const out = new Group();
  for (const [kind, list] of Object.entries(lists) as Array<[SurfaceKind, BufferGeometry[]]>) if (list.length) out.add(kit.solid(kind, list));
  return out;
}

/** Walls in a ring with towers and one gate that looks toward `gate` (radians), houses crowded behind them. */
export function walledTown(kit: Kit, c: XZ, r: number, gate: number, ground: (x: number, z: number) => number, seed = 1): Group {
  const rng = createRng(seed);
  const adobe: BufferGeometry[] = [];
  const dark: BufferGeometry[] = [];
  const wood: BufferGeometry[] = [];
  const n = 18;
  const at = (i: number): [number, number, number] => {
    const a = gate + ((i + 0.5) / n) * Math.PI * 2;
    const k = r * (1 + 0.05 * Math.sin(i * 2.3 + seed));
    return [c.x + Math.sin(a) * k, c.z + Math.cos(a) * k, a];
  };
  const step = 3;
  for (let i = 0; i < n; i++) {
    const [ax, az] = at(i);
    const [bx, bz] = at(i + 1);
    const base = Math.min(ground(ax, az), ground(bx, bz), ground((ax + bx) / 2, (az + bz) / 2)) - 1.5;
    const top = Math.max(ground(ax, az), ground(bx, bz)) + 7.2;
    const yaw = Math.atan2(-(bz - az), bx - ax);
    const len = Math.hypot(bx - ax, bz - az);
    if (i < n - 1) adobe.push(mud({ w: len, d: 2.4, rings: blockRings(0, top - base, 0.3, 0.3), step }, (ax + bx) / 2, base, (az + bz) / 2, yaw, MUD[1]));
    const wide = i === 0 || i === n - 1;
    adobe.push(mud({ w: wide ? 7 : 5.2, d: wide ? 7 : 5.2, rings: blockRings(0, top - base + (wide ? 4 : 2.2), 0.35, 0.3), step }, ax, base, az, yaw, MUD[0]));
  }
  // The gate between its two towers.
  const [ax, az] = at(n - 1);
  const [bx, bz] = at(0);
  const [mx, mz] = [(ax + bx) / 2, (az + bz) / 2];
  const yaw = Math.atan2(-(bz - az), bx - ax);
  const y = ground(mx, mz) - 0.5;
  const len = Math.hypot(bx - ax, bz - az);
  adobe.push(mud({ w: len, d: 3, rings: blockRings(0, 3.4, 0.05, 0.2), step }, mx, y + 6, mz, yaw, MUD[1]));
  for (const s of [-1, 1]) adobe.push(mud({ w: (len - 4.4) / 2, d: 3, rings: blockRings(0, 6.4, 0.05, 0.1), step }, mx + s * Math.cos(yaw) * (len / 4 + 1.1), y, mz - s * Math.sin(yaw) * (len / 4 + 1.1), yaw, MUD[1]));
  wood.push(box(4.5, 6, 0.3, mx, y, mz, yaw, hex(0x5a4430)));
  for (let i = 0; i < 150; i++) {
    const a = rng() * 6.283;
    const d = Math.sqrt(rng()) * (r - 9);
    const [x, z] = [c.x + Math.cos(a) * d, c.z + Math.sin(a) * d];
    const g = ground(x, z);
    const h = 3.2 + rng() * 3 + (rng() < 0.2 ? 3 : 0) + (1 - d / r) * 3;
    const [w, dep, t] = [6 + rng() * 5, 5 + rng() * 4, gate + (rng() < 0.5 ? 0 : 1.57) + (rng() - 0.5) * 0.3];
    adobe.push(mud({ w, d: dep, rings: houseRings(-1.5, h, 0.4, 0.1), step: 4 }, x, g, z, t, MUD[Math.floor(rng() * 4)].clone().multiplyScalar(0.85 + rng() * 0.3)));
    for (let k = 0; k < 2; k++) dark.push(box(0.6, 0.8, 0.1, x + Math.sin(t) * (dep / 2 - 0.02) + Math.cos(t) * (k * 2.6 - 1.3), g + h * 0.58, z + Math.cos(t) * (dep / 2 - 0.02) - Math.sin(t) * (k * 2.6 - 1.3), t, hex(0x120e0a)));
  }
  return build(kit, { adobe, wood, clay: dark });
}

/** A house of many rooms around a court, on (0, 0), its gate toward +z. */
export function mansion(kit: Kit): Group {
  const adobe: BufferGeometry[] = [];
  const masonry: BufferGeometry[] = [];
  const wood: BufferGeometry[] = [];
  const cloth: BufferGeometry[] = [];
  const dark: BufferGeometry[] = [];
  const clay: BufferGeometry[] = [];
  const LIME = hex(0xe2d6bb);
  const STONE = hex(0xcdb891);
  const CEDAR = hex(0x7c5636);
  const step = kit.fine ? 1.6 : 3.5;
  const block = (w: number, d: number, h: number, x: number, z: number, y = 0, c: Color = LIME): void => void adobe.push(mud({ w, d, rings: houseRings(-3, h, 0.5, 0.14), step }, x, y, z, 0, c));
  // Main house, its upper storey, two wings, and the wall of the court with its gate.
  block(24, 9, 6.2, 0, -8.5);
  block(12, 7, 10.4, -3.5, -8.8);
  block(7, 14, 4.6, -11.5, 3.2);
  block(7, 14, 4.6, 11.5, 3.2);
  for (const s of [-1, 1]) {
    adobe.push(mud({ w: 9.4, d: 1, rings: blockRings(-3, 3.8, 0.08, 0.2), step }, s * 7.4, 0, 11.4, 0, LIME));
    masonry.push(mud({ w: 3, d: 3, rings: blockRings(-3, 7, 0.25, 0.15), step }, s * 3.4, 0, 11.4, 0, STONE));
  }
  masonry.push(mud({ w: 8.4, d: 2.2, rings: blockRings(0, 1.3, 0, 0.1), step }, 0, 5.2, 11.4, 0, STONE));
  for (const s of [-1, 1]) wood.push(box(1.9, 5, 0.16, s * 2.2, 0, 10.2, s * 1.25, CEDAR));
  // A colonnade of cedar before the main house, with linen stretched over the court.
  for (let i = 0; i < 6; i++) {
    const x = -9 + i * 3.6;
    masonry.push(mud({ w: 0.95, d: 0.95, rings: blockRings(0, 0.5, 0.05, 0.05), step }, x, 0, -1.6, 0, STONE));
    wood.push(pole([x, 0.45, -1.6], [x, 4.3, -1.6], 0.24, 0.19, CEDAR, 16));
  }
  wood.push(box(21, 0.35, 0.4, 0, 4.3, -1.6, 0, CEDAR));
  for (let i = 0; i < 16; i++) wood.push(pole([-9.8 + i * 1.3, 4.72, -1.2], [-9.8 + i * 1.3, 4.72, -4.2], 0.08, 0.08, CEDAR, 7));
  adobe.push(mud({ w: 21, d: 3.4, rings: blockRings(0, 0.3, 0.02, 0.05), step }, 0, 4.8, -2.8, 0, LIME));
  for (const s of [-1, 1]) cloth.push(awning([[s * 4 - 3.4, 3.3, 7], [s * 4 + 3.4, 3.3, 7], [s * 4 + 3.4, 4.1, 0.4], [s * 4 - 3.4, 4.1, 0.4]], 0.5, 0.3, hex(0xd9ccb0), 3 + s));
  for (const [x, z, y, yaw] of [[-3.5, -5.28, 7.6, 0], [-0.5, -5.28, 7.6, 0], [-6.5, -5.28, 7.6, 0], [-11.5, 10.28, 2.4, 0], [11.5, 10.28, 2.4, 0]] as const) dark.push(box(0.75, 1.25, 0.12, x, y, z, yaw, hex(0x120e0a)));
  dark.push(box(1.7, 2.7, 0.14, 0, 0, -3.98, 0, hex(0x120e0a)));
  for (let i = 0; i < 9; i++) clay.push(jar(i % 3, -7.4 + (i % 5) * 0.9, 0, -2.9 + Math.floor(i / 5) * 0.8, 0.8 + (i % 3) * 0.12, i, hex(0xb48a63), 18));
  return build(kit, { adobe, masonry, wood, cloth, clay: [...clay, ...dark] });
}

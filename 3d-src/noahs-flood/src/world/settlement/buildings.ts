/**
 * Flat-roofed mud-brick houses and walled courtyards, with plank doors, barred
 * windows, roof beams and the things people keep on a roof. An artistic
 * reconstruction: the Quran does not describe the houses of Noah's people.
 */
import { Color, type BufferGeometry } from 'three';
import type { Obstacle } from '../../core/types';
import { mulberry32 } from '../../core/math';
import { terrainHeight } from '../terrainHeight';
import { awning, basket, blockRings, box, houseRings, jar, mud, pole, rot } from './kit';

/** Parts of the town, gathered by the material that draws them. */
export interface TownParts {
  mud: BufferGeometry[];
  wood: BufferGeometry[];
  dark: BufferGeometry[];
  cloth: BufferGeometry[];
  stone: BufferGeometry[];
  clay: BufferGeometry[];
}

export interface Footprint {
  x: number;
  z: number;
  yaw: number;
  w: number;
  d: number;
  lo: number;
}

const hex = (h: number): Color => new Color().setHex(h);
const MUD = [0xb59a72, 0xa98d65, 0xc2a881, 0x9f8762, 0xb8a07c].map(hex);
const PLASTER_LIGHT = hex(0xcdb894);
/** Wool, goat hair and linen as they come: cloth of that age was not dyed. */
export const UNDYED_CLOTH = [0xc9bb9e, 0x574b3d, 0xa38c6c, 0x8d8577, 0x736450, 0xb7a68a].map(hex);
export const CLAY = [0xa8764e, 0xb48a63, 0x8f6445, 0xc09c78].map(hex);
export const WOOD = hex(0x6b5038);
export const WOOD_LIGHT = hex(0x8a6b48);
export const DARK = hex(0x120e0a);
export const STRAW = hex(0xb39a63);

export class TownBuilder {
  readonly parts: TownParts = { mud: [], wood: [], dark: [], cloth: [], stone: [], clay: [] };
  readonly footprints: Footprint[] = [];
  readonly obstacles: Obstacle[] = [];
  /** Small things get their own dice, so that they never move the houses. */
  private readonly small = mulberry32(5519);

  constructor(
    private readonly rand: () => number,
    private readonly detail: 'low' | 'medium' | 'high',
  ) {}

  private pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.small() * list.length)];
  }

  private groundUnder(x: number, z: number, hw: number, hd: number, yaw: number): { lo: number; hi: number } {
    let lo = Infinity;
    let hi = -Infinity;
    for (const [a, b] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [0, 0]]) {
      const [ox, oz] = rot(a, b, yaw);
      const h = terrainHeight(x + ox, z + oz);
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
    return { lo, hi };
  }

  house(x: number, z: number, yaw: number, w: number, d: number, h: number, storeys: 1 | 2): void {
    const { rand, small, parts } = this;
    const step = this.detail === 'low' ? 3 : 1.4;
    const col = MUD[Math.floor(rand() * MUD.length)].clone().multiplyScalar(0.92 + rand() * 0.14);
    const g = this.groundUnder(x, z, w / 2, d / 2, yaw);
    this.footprints.push({ x, z, yaw, w, d, lo: g.lo });
    const base = g.lo - 1.2;
    const roof = g.hi + h;
    const lean = 0.1 + small() * 0.08;
    parts.mud.push(mud({ w, d, step, rings: houseRings(0, roof - base, 0.42 + small() * 0.12, lean) }, x, base, z, yaw, col));
    this.obstacles.push({ kind: 'box', space: 'world', x, z, halfX: w / 2 + 0.2, halfZ: d / 2 + 0.2, yaw, yMin: base, yMax: roof + 1 });

    // Roof beams poking out of the front wall, uneven as cut branches are.
    for (let i = 0; i < Math.floor(w / 0.85); i++) {
      const lx = -w / 2 + 0.5 + i * 0.85 + (small() - 0.5) * 0.15;
      const [ax, az] = rot(lx, d / 2 - 0.3, yaw);
      const [bx, bz] = rot(lx + (small() - 0.5) * 0.08, d / 2 + 0.2 + small() * 0.28, yaw);
      const y = roof - 0.22 + (small() - 0.5) * 0.05;
      const r = 0.065 + small() * 0.03;
      parts.wood.push(pole([x + ax, y, z + az], [x + bx, y - 0.02, z + bz], r, r * 0.92, WOOD, 6));
    }

    const doorX = (rand() - 0.5) * (w - 2.2);
    this.door(x, z, yaw, doorX, d / 2 - lean * 0.45, undefined);
    for (const side of [-1, 1]) {
      this.window(x, z, yaw, side, w / 2 - lean * 0.75, (rand() - 0.5) * (d - 2), g.hi + h * 0.55);
    }

    if (storeys === 2) {
      const w2 = w * 0.6;
      const d2 = d * 0.6;
      const [ox, oz] = rot(-w * 0.15, -d * 0.15, yaw);
      const upper = col.clone().lerp(PLASTER_LIGHT, 0.25);
      parts.mud.push(mud({ w: w2, d: d2, step, rings: houseRings(0, 2.7, 0.36, 0.07) }, x + ox, roof - 0.05, z + oz, yaw, upper));
      this.door(x, z, yaw, -w * 0.15, -d * 0.15 + d2 / 2 - 0.02, roof);
      // Outside stair to the roof.
      for (let k = 0; k < 8; k++) {
        const [sx, sz] = rot(w / 2 + 0.42, -d / 2 + 0.6 + k * 0.45, yaw);
        const top = (k + 1) * (h / 8) + 0.5;
        parts.mud.push(mud({ w: 0.95, d: 0.47, radius: 0.05, wobble: 0.02, step: 9, rings: blockRings(0, top, 0, 0.05) }, x + sx, g.lo - 0.5, z + sz, yaw, col));
      }
    } else if (this.detail !== 'low') {
      this.roofThings(x, z, yaw, w, d, roof);
    }

    // A strip of shade in front of some houses.
    if (rand() < 0.35) this.porch(x, z, yaw, w, d, g.hi);
    else if (this.detail !== 'low' && small() < 0.5) this.byTheDoor(x, z, yaw, doorX, w, d);
  }

  /** Plank door in a timber frame; `floor` is set for doors that open on a roof. */
  private door(x: number, z: number, yaw: number, lx: number, lz: number, floor: number | undefined): void {
    const { small, parts } = this;
    const at = (a: number, b: number): [number, number] => {
      const [ox, oz] = rot(a, b, yaw);
      return [x + ox, z + oz];
    };
    const [cx, cz] = at(lx, lz);
    const y = floor ?? terrainHeight(cx, cz);
    const w = 0.98;
    const h = floor === undefined ? 2.0 : 1.75;
    parts.dark.push(box(w, h, 0.16, cx, y, cz, yaw, DARK));
    for (const s of [-1, 1]) {
      const [jx, jz] = at(lx + s * (w / 2 + 0.06), lz);
      parts.wood.push(box(0.14, h + 0.05, 0.3, jx, y - 0.05, jz, yaw, WOOD));
    }
    parts.wood.push(box(w + 0.62, 0.17, 0.34, cx, y + h, cz, yaw, WOOD_LIGHT));
    parts.stone.push(box(w + 0.4, 0.16, 0.6, ...((): [number, number, number] => { const [sx, sz] = at(lx, lz + 0.18); return [sx, y - 0.08, sz]; })(), yaw, STONE));
    const roll = small();
    if (roll < 0.55) {
      // Shut: uneven planks on two battens.
      const tone = 0.75 + small() * 0.35;
      for (let i = 0; i < 5; i++) {
        const pw = w / 5;
        const [px, pz] = at(lx - w / 2 + pw * (i + 0.5), lz + 0.09);
        parts.wood.push(box(pw - 0.012, h - 0.05 - small() * 0.03, 0.05, px, y + 0.03, pz, yaw, WOOD_LIGHT.clone().multiplyScalar(tone * (0.85 + small() * 0.3))));
      }
      for (const by of [0.35, h - 0.45]) {
        const [px, pz] = at(lx, lz + 0.125);
        parts.wood.push(box(w - 0.06, 0.11, 0.04, px, y + by, pz, yaw, WOOD));
      }
    } else if (roll < 0.8) {
      // A length of undyed cloth hung in the doorway.
      const top: Array<[number, number]> = [at(lx - w / 2, lz + 0.1), at(lx + w / 2, lz + 0.1)];
      const low: Array<[number, number]> = [at(lx - w / 2 + 0.05, lz + 0.15), at(lx + w / 2 - 0.08, lz + 0.15)];
      parts.cloth.push(
        awning(
          [[top[0][0], y + h - 0.02, top[0][1]], [top[1][0], y + h - 0.02, top[1][1]], [low[1][0], y + 0.2, low[1][1]], [low[0][0], y + 0.16, low[0][1]]],
          0.03, 0, this.pick(UNDYED_CLOTH), small() * 50,
        ),
      );
    }
  }

  /** Small high window with a timber frame and bars. */
  private window(x: number, z: number, yaw: number, side: number, lx: number, lz: number, y: number): void {
    const { parts } = this;
    const at = (a: number, b: number): [number, number] => {
      const [ox, oz] = rot(side * a, b, yaw);
      return [x + ox, z + oz];
    };
    const [cx, cz] = at(lx, lz);
    parts.dark.push(box(0.14, 0.55, 0.66, cx, y, cz, yaw, DARK));
    parts.wood.push(box(0.26, 0.09, 0.94, cx, y + 0.55, cz, yaw, WOOD));
    parts.wood.push(box(0.26, 0.07, 0.86, cx, y - 0.07, cz, yaw, WOOD));
    if (this.detail === 'low') return;
    for (let i = 0; i < 4; i++) {
      const [px, pz] = at(lx + 0.09, lz - 0.24 + i * 0.16);
      parts.wood.push(pole([px, y - 0.02, pz], [px, y + 0.57, pz], 0.017, 0.017, WOOD_LIGHT, 5));
    }
  }

  private roofThings(x: number, z: number, yaw: number, w: number, d: number, roof: number): void {
    const { small, parts } = this;
    const at = (a: number, b: number): [number, number] => {
      const [ox, oz] = rot(a, b, yaw);
      return [x + ox, z + oz];
    };
    // Dates and grain are spread on mats to dry.
    if (small() < 0.45) {
      const [mx, mz] = at((small() - 0.5) * (w - 3), (small() - 0.5) * (d - 3));
      const turn = yaw + (small() - 0.5) * 0.3;
      parts.cloth.push(box(1.7, 0.03, 1.1, mx, roof + 0.02, mz, turn, STRAW.clone().multiplyScalar(0.8 + small() * 0.3)));
      parts.clay.push(box(1.2, 0.035, 0.7, mx, roof + 0.045, mz, turn, small() < 0.5 ? hex(0x5b3421) : hex(0xb8955a)));
    }
    if (small() < 0.6) {
      const n = 1 + Math.floor(small() * 3);
      for (let i = 0; i < n; i++) {
        const [jx, jz] = at(w / 2 - 0.85 - i * 0.55, -d / 2 + 0.85 + small() * 0.3);
        parts.clay.push(jar(Math.floor(small() * 3), jx, roof, jz, 0.5 + small() * 0.35, small() * 6, this.pick(CLAY), 8));
      }
    }
    // A ladder up the side wall.
    if (small() < 0.3) {
      const lz = (small() - 0.5) * (d - 2.4);
      const foot = at(w / 2 + 1.0, lz);
      const gy = terrainHeight(foot[0], foot[1]);
      const rise = roof + 1.1 - gy;
      for (const s of [-0.24, 0.24]) {
        const a = at(w / 2 + 1.0, lz + s);
        const b = at(w / 2 - 0.12, lz + s * 0.85);
        parts.wood.push(pole([a[0], gy - 0.05, a[1]], [b[0], gy + rise, b[1]], 0.045, 0.035, WOOD_LIGHT, 6));
      }
      for (let k = 1; k < rise / 0.34; k++) {
        const t = (k * 0.34) / rise;
        const a = at(w / 2 + 1.0 - 1.12 * t, lz - 0.28);
        const b = at(w / 2 + 1.0 - 1.12 * t, lz + 0.28);
        parts.wood.push(pole([a[0], gy + rise * t, a[1]], [b[0], gy + rise * t, b[1]], 0.026, 0.026, WOOD_LIGHT, 5));
      }
    }
  }

  private porch(x: number, z: number, yaw: number, w: number, d: number, ground: number): void {
    const { small, parts } = this;
    const at = (a: number, b: number): [number, number] => {
      const [ox, oz] = rot(a, b, yaw);
      return [x + ox, z + oz];
    };
    const half = w * 0.35;
    const y = ground + 2.4;
    const fl = at(-half, d / 2 + 2.2);
    const fr = at(half, d / 2 + 2.2);
    const br = at(half, d / 2 - 0.05);
    const bl = at(-half, d / 2 - 0.05);
    for (const p of [fl, fr]) {
      parts.wood.push(pole([p[0], terrainHeight(p[0], p[1]) - 0.2, p[1]], [p[0], y - 0.12, p[1]], 0.075, 0.06, WOOD));
    }
    parts.wood.push(pole([fl[0], y - 0.15, fl[1]], [fr[0], y - 0.15, fr[1]], 0.06, 0.055, WOOD));
    parts.cloth.push(
      awning([[fl[0], y - 0.05, fl[1]], [fr[0], y - 0.05, fr[1]], [br[0], y + 0.25, br[1]], [bl[0], y + 0.25, bl[1]]], 0.28, 0.24, this.pick(UNDYED_CLOTH), small() * 50),
    );
    // A bench of mud brick against the wall.
    const [bx, bz] = at(-half * 0.55, d / 2 + 0.22);
    const gy = terrainHeight(bx, bz);
    parts.mud.push(mud({ w: Math.min(1.7, w * 0.3), d: 0.5, radius: 0.07, wobble: 0.02, rings: blockRings(0, 0.75, 0.02, 0.05) }, bx, gy - 0.3, bz, yaw, PLASTER_LIGHT));
  }

  private byTheDoor(x: number, z: number, yaw: number, doorX: number, w: number, d: number): void {
    const { small, parts } = this;
    const side = doorX > 0 ? -1 : 1;
    const n = 1 + Math.floor(small() * 3);
    for (let i = 0; i < n; i++) {
      const lx = doorX + side * (1.15 + i * 0.6);
      if (Math.abs(lx) > w / 2 - 0.3) break;
      const [ox, oz] = rot(lx, d / 2 + 0.35 + small() * 0.12, yaw);
      const gy = terrainHeight(x + ox, z + oz);
      if (small() < 0.25) parts.clay.push(basket(x + ox, gy - 0.02, z + oz, 0.27, 0.32, STRAW));
      else parts.clay.push(jar(Math.floor(small() * 3), x + ox, gy - 0.03, z + oz, 0.5 + small() * 0.45, small() * 6, this.pick(CLAY), 10));
    }
  }

  /** A walled courtyard with a house at the back. */
  compound(x: number, z: number, yaw: number, size: number): void {
    const { rand, small, parts } = this;
    const col = MUD[Math.floor(rand() * MUD.length)].clone().multiplyScalar(0.95);
    const wallH = 2.3;
    const t = 0.45;
    const half = size / 2;
    const walls: Array<[number, number, boolean, boolean]> = [
      [0, -half, true, false],
      [0, half, true, true],
      [-half, 0, false, false],
      [half, 0, false, false],
    ];
    for (const [lx, lz, along, gate] of walls) {
      const segs = gate ? [[-half - t / 2, -1.5], [1.5, half + t / 2]] : [[-half, half]];
      for (const [a, b] of segs) {
        // Short lengths let the wall follow the ground.
        const count = Math.max(1, Math.round((b - a) / 4));
        for (let i = 0; i < count; i++) {
          const len = (b - a) / count;
          const mid = a + len * (i + 0.5);
          const [ox, oz] = rot(along ? mid : lx, along ? lz : mid, yaw);
          const gy = terrainHeight(x + ox, z + oz);
          const w = along ? len + 0.12 : t;
          const d = along ? t : len + 0.12;
          parts.mud.push(mud({ w, d, radius: 0.1, ragged: 0.05, rings: blockRings(0, wallH + 1 + (small() - 0.5) * 0.08, 0.05, 0.12) }, x + ox, gy - 1, z + oz, yaw, col));
        }
        const mid = (a + b) / 2;
        const [ox, oz] = rot(along ? mid : lx, along ? lz : mid, yaw);
        const gy = terrainHeight(x + ox, z + oz);
        const len = b - a;
        this.obstacles.push({
          kind: 'box', space: 'world', x: x + ox, z: z + oz,
          halfX: (along ? len : t) / 2 + 0.15, halfZ: (along ? t : len) / 2 + 0.15, yaw, yMin: gy - 1, yMax: gy + wallH,
        });
      }
    }
    // Gate posts and their beam.
    for (const s of [-1, 1]) {
      const [ox, oz] = rot(s * 1.42, half, yaw);
      const gy = terrainHeight(x + ox, z + oz);
      parts.wood.push(pole([x + ox, gy - 0.3, z + oz], [x + ox, gy + 2.55, z + oz], 0.11, 0.09, WOOD));
    }
    {
      const [ax, az] = rot(-1.75, half, yaw);
      const [bx, bz] = rot(1.75, half, yaw);
      const y = Math.max(terrainHeight(x + ax, z + az), terrainHeight(x + bx, z + bz)) + 2.5;
      parts.wood.push(pole([x + ax, y, z + az], [x + bx, y, z + bz], 0.1, 0.09, WOOD));
    }
    const [hx, hz] = rot(0, -half + 3.2, yaw);
    this.house(x + hx, z + hz, yaw, size - 2.2, 5.2, 3.3, 1);
    // Jars along the courtyard wall.
    for (let i = 0; i < 4; i++) {
      const [ox, oz] = rot(-half + 0.75, half - 1.2 - i * 0.7, yaw);
      const gy = terrainHeight(x + ox, z + oz);
      parts.clay.push(jar(i % 2 === 0 ? 0 : 2, x + ox, gy - 0.05, z + oz, 0.75 + small() * 0.35, small() * 6, this.pick(CLAY), 10));
    }
  }
}

const STONE = hex(0x8d8272);

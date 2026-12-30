/**
 * Builds the township: flat-roofed mud-brick houses, walled courtyards, Lot's
 * dwelling, the enclosure with its gates, the well and the market, with plank
 * doors, barred windows, roof beams and the things people keep about a house.
 * All of it is a plausible ARTISTIC RECONSTRUCTION; the Quran does not describe
 * the township's buildings. Cloth is undyed wool, goat hair and linen.
 */
import { CircleGeometry, Color, type BufferGeometry } from 'three';
import { awning, basket, blockRings, box, heap, houseRings, jar, logs, mud, paint, pole, rot, sack } from '../../build/kit';
import type { SurfaceKind } from '../../build/surfaces';
import type { Obstacle } from '../../controls/obstacles';
import { clamp } from '../../core/math';
import { createRng } from '../../core/noise';
import type { QualityLevel } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Block, type Building, type GateTower, LOCATIONS, STALLS, buildings, enclosure, toWorld } from '../layout';
import { UnitBuilder, type Tier } from './units';

const hex = (h: number): Color => new Color().setHex(h);
const MUD = [0xb79c74, 0xab8f67, 0xc3aa83, 0xa18964, 0xbaa27e, 0xc9b18b].map(hex);
const LIME = hex(0xd3c1a0);
export const UNDYED_CLOTH = [0xc9bb9e, 0x574b3d, 0xa38c6c, 0x8d8577, 0x736450, 0xb7a68a].map(hex);
const CLAY = [0xa8764e, 0xb48a63, 0x8f6445, 0xc09c78].map(hex);
const WOOD = hex(0x6b5038);
const WOOD_LIGHT = hex(0x8a6b48);
const DARK = hex(0x120e0a);
const STRAW = hex(0xb39a63);
const STONE = hex(0x958a7a);
/** Barley, dates, lentils, almonds, figs. */
const GOODS = [0xc2a05e, 0x4c2a1a, 0x8a6a42, 0xa77a4d, 0x5a4336].map(hex);

type Side = 0 | 1 | 2 | 3;
/** Turns the local +z axis to face out of each side (-z, +x, +z, -x). */
const SIDE_YAW = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];

/** One wall face in the world: its middle, the direction it looks, its length. */
interface Face {
  x: number;
  z: number;
  yaw: number;
  len: number;
  /** Turns an offset along the building's own axis into one along this face. */
  sign: number;
}

/** What a piece takes up along the axes of the house it belongs to: least x, y, z, then greatest. */
type Extent = [number, number, number, number, number, number];
/** What stands out from a wall by less than this needs no place of its own in the list of solid things (m). */
const FLUSH = 0.12;

export class TownBuilder {
  readonly out = new UnitBuilder();
  /** Rooftops where hearth smoke rises in the daytime. */
  readonly smoke: Array<[number, number, number]> = [];
  /** Whatever of all this is solid, piece by piece as it is built. */
  readonly solids: Obstacle[] = [];
  private rng = createRng(1);
  /** The axes of what is being built, the walls it has so far, and the pieces that count as one. */
  private axes = { x: 0, z: 0, yaw: 0 };
  private walls: Extent[] = [];
  private joined: Extent | null = null;
  private readonly step: number;

  constructor(
    private readonly grid: HeightGrid,
    private readonly level: QualityLevel,
  ) {
    this.step = level === 'low' ? 3 : 1.4;
    for (const b of buildings()) this.building(b);
    this.enclosure();
    this.well();
    this.market();
    this.troughs();
  }

  // ------------------------------------------------------------------ helpers

  private pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rng() * list.length)];
  }

  private add(kind: SurfaceKind, g: BufferGeometry, tier: Tier = 'main', glow = 0): void {
    this.out.add(kind, g, tier, glow);
    // Openings are only painted on.
    if (kind === 'dark') return;
    const e = this.extent(g);
    if (!this.joined) this.solid(e, kind);
    else for (let i = 0; i < 6; i++) this.joined[i] = (i < 3 ? Math.min : Math.max)(this.joined[i], e[i]);
  }

  /** What is built meanwhile takes up one place together: a row of beams, a ladder, a stack of logs. */
  private together(kind: SurfaceKind, build: () => void): void {
    this.joined = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    build();
    const e = this.joined;
    this.joined = null;
    if (e[3] > e[0]) this.solid(e, kind);
  }

  private extent(g: BufferGeometry): Extent {
    const { x, z, yaw } = this.axes;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const p = g.getAttribute('position');
    const e: Extent = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.count; i++) {
      const dx = p.getX(i) - x;
      const dz = p.getZ(i) - z;
      const at = [dx * c - dz * s, p.getY(i), dx * s + dz * c];
      for (let k = 0; k < 3; k++) {
        if (at[k] < e[k]) e[k] = at[k];
        if (at[k] > e[k + 3]) e[k + 3] = at[k];
      }
    }
    return e;
  }

  private solid(e: Extent, kind: SurfaceKind): void {
    if (this.walls.some((w) => [0, 1, 2].every((k) => e[k] > w[k] - FLUSH && e[k + 3] < w[k + 3] + FLUSH))) return;
    const [w, h, d] = [e[3] - e[0], e[4] - e[1], e[5] - e[2]];
    if ((kind === 'adobe' || kind === 'masonry') && h > 1.8) this.walls.push(e);
    const { yaw } = this.axes;
    const [ox, oz] = rot((e[0] + e[3]) / 2, (e[2] + e[5]) / 2, yaw);
    const at = { x: this.axes.x + ox, z: this.axes.z + oz, y0: e[1], y1: e[4] };
    // Cloth stretched overhead: people walk under it with their heads against it.
    const tag = kind === 'cloth' && e[1] > this.ground(at.x, at.z) + 1.2 ? 'cloth' : 'part';
    const wide = Math.max(w, d);
    if (wide < 0.95 && Math.abs(w - d) < wide * 0.2) this.solids.push({ kind: 'circle', tag, ...at, r: wide / 2 });
    else this.solids.push({ kind: 'rect', tag, ...at, hw: w / 2, hd: d / 2, rot: yaw });
  }

  private ground(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  private face(b: Building, r: Pick<Block, 'lx' | 'lz' | 'w' | 'd'>, side: Side): Face {
    const lx = r.lx + (side === 1 ? r.w / 2 : side === 3 ? -r.w / 2 : 0);
    const lz = r.lz + (side === 2 ? r.d / 2 : side === 0 ? -r.d / 2 : 0);
    const [x, z] = toWorld(b, lx, lz);
    return { x, z, yaw: b.rot + SIDE_YAW[side], len: side % 2 === 0 ? r.w : r.d, sign: side < 2 ? -1 : 1 };
  }

  /** World position of a point `along` the face and `out` in front of it. */
  private at(f: Face, along: number, out: number): [number, number] {
    const [ox, oz] = rot(along, out, f.yaw);
    return [f.x + ox, f.z + oz];
  }

  /** Begins a piece of the township that keeps together, built along the axes that `yaw` gives. */
  private unitFor(x: number, y: number, z: number, tumble: number, axis: number, yaw: number): void {
    this.out.unit({ pivot: [x, y, z], axisAngle: axis, tumble });
    this.axes = { x, z, yaw };
    this.walls = [];
  }

  // ------------------------------------------------------------------ houses

  private building(b: Building): void {
    this.rng = createRng(Math.floor(b.seed * 1e9) + b.id * 7919);
    const { rng } = this;
    this.unitFor(b.x, b.baseY, b.z, 1.0 + rng() * 2.1, rng() * Math.PI * 2, b.rot);
    const tint = this.pick(MUD).clone().multiplyScalar(0.92 + rng() * 0.14);
    if (b.kind === 'house') {
      this.house(b, tint);
      return;
    }
    if (b.kind === 'lot') tint.copy(LIME).multiplyScalar(0.96);
    this.courtyard(b, tint);
  }

  /** The body of a room: walls leaning in, a rounded parapet and the roof inside it. */
  private body(b: Building, r: Block, tint: Color, parapet: number): number {
    const [x, z] = toWorld(b, r.lx, r.lz);
    const lean = 0.07 + this.rng() * 0.06;
    this.add('adobe', mud({ w: r.w, d: r.d, step: this.step, rings: houseRings(0, r.h + 0.8, parapet, lean) }, x, b.baseY - 0.8, z, b.rot, tint));
    return lean;
  }

  private house(b: Building, tint: Color): void {
    const { rng } = this;
    const r = b.rooms[0];
    const low = this.level === 'low';
    const roof = b.baseY + r.h;
    const lean = this.body(b, r, tint, 0.36 + rng() * 0.16);
    const front = this.face(b, r, b.doorSide);
    const doorAt = front.sign * b.doorOffset;
    const lived = rng() < 0.55;
    this.door(front, doorAt, -lean * 0.4, undefined, lived);
    this.windows(b, r, b.doorSide, doorAt, lean, roof);
    this.beams(front, roof, 0.55);
    if (r.h > 5.4) {
      // The floor of the upper storey shows as a second row of beams.
      if (!low) this.beams(front, b.baseY + r.h * 0.52, 1.0);
    }
    let upper = false;
    if (rng() < 0.34 && r.h < 5.5 && r.w > 5.6 && r.d > 5) {
      // A small room on the roof, with its own way out.
      upper = true;
      const [sx, sz] = [rng() < 0.5 ? -1 : 1, rng() < 0.5 ? -1 : 1];
      const w = r.w * 0.46;
      const d = r.d * 0.48;
      const room: Block = { lx: r.lx + sx * (r.w / 2 - w / 2 - 0.22), lz: r.lz + sz * (r.d / 2 - d / 2 - 0.22), w, d, h: 2.35 };
      const [ux, uz] = toWorld(b, room.lx, room.lz);
      this.add('adobe', mud({ w, d, step: this.step, rings: houseRings(0, 2.4, 0.3, 0.06) }, ux, roof - 0.05, uz, b.rot, tint.clone().lerp(LIME, 0.25)));
      this.door(this.face(b, room, (sz < 0 ? 2 : 0) as Side), 0, -0.03, roof, false);
    }
    if (low) return;
    if (!upper) this.roofThings(b, r, roof);
    const roll = rng();
    if (roll < 0.24) this.porch(front, doorAt, r, b.baseY);
    else if (roll < 0.75) this.byTheDoor(front, doorAt);
    if (rng() < 0.2) {
      const side = this.face(b, r, ((b.doorSide + (rng() < 0.5 ? 1 : 3)) % 4) as Side);
      const along = (rng() - 0.5) * (side.len - 2.4);
      const [x, z] = this.at(side, along, 0.5);
      const y = this.ground(x, z);
      this.together('wood', () => {
        for (const g of logs(x, y, z, side.yaw, 2 + Math.floor(rng() * 3), 1.4, WOOD_LIGHT, rng)) this.add('wood', g, 'fine');
      });
    }
  }

  /** Plank door in a timber frame; `floor` is set for doors that open on a roof. */
  private door(f: Face, along: number, out: number, floor: number | undefined, lit: boolean): void {
    const { rng } = this;
    const [cx, cz] = this.at(f, along, out);
    const y = floor ?? this.ground(...this.at(f, along, 0.3));
    const w = 0.98;
    const h = floor === undefined ? 2.02 : 1.72;
    const roll = rng();
    const shut = roll < 0.55;
    this.add('dark', box(w, h, 0.2, cx, y, cz, f.yaw, DARK), 'main', !shut && lit ? 0.5 : 0);
    for (const s of [-1, 1]) {
      const [jx, jz] = this.at(f, along + s * (w / 2 + 0.06), out);
      this.add('wood', box(0.14, h + 0.06, 0.34, jx, y - 0.05, jz, f.yaw, WOOD));
    }
    this.add('wood', box(w + 0.66, 0.17, 0.38, cx, y + h, cz, f.yaw, WOOD_LIGHT));
    const [sx, sz] = this.at(f, along, out + 0.22);
    this.add('stone', box(w + 0.45, 0.2, 0.62, sx, y - 0.12, sz, f.yaw, STONE));
    if (shut) {
      const tone = 0.7 + rng() * 0.4;
      if (this.level === 'low') {
        const [px, pz] = this.at(f, along, out + 0.11);
        this.add('wood', box(w, h - 0.04, 0.05, px, y + 0.02, pz, f.yaw, WOOD_LIGHT.clone().multiplyScalar(tone)));
        return;
      }
      // Shut: uneven planks on two battens.
      for (let i = 0; i < 5; i++) {
        const pw = w / 5;
        const [px, pz] = this.at(f, along - w / 2 + pw * (i + 0.5), out + 0.11);
        this.add('wood', box(pw - 0.012, h - 0.05 - rng() * 0.03, 0.05, px, y + 0.03, pz, f.yaw, WOOD_LIGHT.clone().multiplyScalar(tone * (0.85 + rng() * 0.3))));
      }
      for (const by of [0.35, h - 0.45]) {
        const [px, pz] = this.at(f, along, out + 0.145);
        this.add('wood', box(w - 0.06, 0.11, 0.04, px, y + by, pz, f.yaw, WOOD), 'fine');
      }
    } else if (roll < 0.85) {
      // A length of undyed cloth hung in the doorway.
      const a = this.at(f, along - w / 2, out + 0.13);
      const b = this.at(f, along + w / 2, out + 0.13);
      const c = this.at(f, along + w / 2 - 0.08, out + 0.18);
      const d = this.at(f, along - w / 2 + 0.05, out + 0.18);
      this.add('cloth', awning([[a[0], y + h - 0.02, a[1]], [b[0], y + h - 0.02, b[1]], [c[0], y + 0.2, c[1]], [d[0], y + 0.16, d[1]]], 0.03, 0, this.pick(UNDYED_CLOTH), rng() * 50));
    }
  }

  /** Small high windows with timber frames and bars; some are lit at night. */
  private windows(b: Building, r: Block, doorSide: Side, doorAt: number, lean: number, roof: number): void {
    const { rng } = this;
    for (let s = 0; s < 4; s++) {
      const f = this.face(b, r, s as Side);
      const n = Math.min(2, Math.floor(f.len / 3.4));
      const rows = r.h > 5.4 ? [2.0, r.h - 1.55] : [Math.min(r.h - 1.35, 2.05)];
      for (const h of rows) {
        for (let i = 0; i < n; i++) {
          if (rng() < 0.4) continue;
          const along = ((i + 0.5) / n - 0.5) * f.len * 0.78 + (rng() - 0.5) * 0.4;
          if (s === doorSide && h < 2.4 && Math.abs(along - doorAt) < 1.35) continue;
          this.window(f, along, -lean * (0.4 + (0.55 * h) / r.h), b.baseY + h, rng() < 0.5 ? 1 : 0);
        }
      }
    }
    void roof;
  }

  private window(f: Face, along: number, out: number, y: number, glow: number): void {
    const [x, z] = this.at(f, along, out);
    this.add('dark', box(0.6, 0.55, 0.1, x, y, z, f.yaw, DARK), 'main', glow);
    this.add('wood', box(0.9, 0.09, 0.24, x, y + 0.55, z, f.yaw, WOOD));
    if (this.level === 'low') return;
    this.add('wood', box(0.8, 0.07, 0.26, x, y - 0.07, z, f.yaw, WOOD), 'fine');
    for (let i = 0; i < 4; i++) {
      const [px, pz] = this.at(f, along - 0.21 + i * 0.14, out + 0.075);
      this.add('wood', pole([px, y - 0.02, pz], [px, y + 0.57, pz], 0.016, 0.016, WOOD_LIGHT, 5), 'fine');
    }
  }

  /** Roof beams poking out of a wall, uneven as cut branches are. */
  private beams(f: Face, y: number, keep: number): void {
    const { rng } = this;
    if (rng() > keep + 0.35) return;
    this.together('wood', () => {
      const n = Math.floor(f.len / 0.85);
      for (let i = 0; i < n; i++) {
        const a = -f.len / 2 + 0.5 + i * 0.85 + (rng() - 0.5) * 0.15;
        if (a > f.len / 2 - 0.3) break;
        const [ax, az] = this.at(f, a, -0.35);
        const [bx, bz] = this.at(f, a + (rng() - 0.5) * 0.08, 0.16 + rng() * 0.26);
        const by = y - 0.24 + (rng() - 0.5) * 0.05;
        const r = 0.062 + rng() * 0.03;
        this.add('wood', pole([ax, by, az], [bx, by - 0.02, bz], r, r * 0.92, WOOD, this.level === 'high' ? 6 : 5), this.level === 'low' ? 'fine' : 'main');
      }
    });
  }

  private roofThings(b: Building, r: Block, roof: number): void {
    const { rng } = this;
    const on = (lx: number, lz: number): [number, number] => toWorld(b, r.lx + lx, r.lz + lz);
    if (rng() < 0.4) {
      // Dates and grain are spread on mats to dry.
      const [mx, mz] = on((rng() - 0.5) * (r.w - 3), (rng() - 0.5) * (r.d - 3));
      const turn = b.rot + (rng() - 0.5) * 0.3;
      this.add('cloth', box(1.7, 0.03, 1.1, mx, roof + 0.02, mz, turn, STRAW.clone().multiplyScalar(0.8 + rng() * 0.3)), 'fine');
      this.add('clay', box(1.2, 0.035, 0.7, mx, roof + 0.045, mz, turn, this.pick(GOODS)), 'fine');
    }
    if (rng() < 0.5) {
      const n = 1 + Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) {
        const [jx, jz] = on(r.w / 2 - 0.85 - i * 0.55, -r.d / 2 + 0.85 + rng() * 0.3);
        this.add('clay', jar(Math.floor(rng() * 3), jx, roof, jz, 0.5 + rng() * 0.35, rng() * 6, this.pick(CLAY), 8), 'fine');
      }
    }
    if (rng() < 0.16 && r.w > 5.5) {
      // A shelter of poles and goat-hair cloth for the hot nights.
      const [w, d] = [2.6, 2.2];
      const [cx, cz] = [(rng() - 0.5) * (r.w - w - 1), (rng() - 0.5) * (r.d - d - 1)];
      const top: Array<[number, number, number]> = [];
      for (const [sx, sz, h] of [[-1, 1, 1.75], [1, 1, 1.7], [1, -1, 1.95], [-1, -1, 2.0]]) {
        const [px, pz] = on(cx + (sx * w) / 2, cz + (sz * d) / 2);
        this.add('wood', pole([px, roof - 0.1, pz], [px, roof + h + 0.08, pz], 0.045, 0.035, WOOD, 5));
        top.push([px, roof + h, pz]);
      }
      this.add('cloth', awning(top, 0.3, 0.15, this.pick(UNDYED_CLOTH), rng() * 50));
    }
    if (rng() < 0.3) this.ladder(this.face(b, r, ((b.doorSide + 1) % 4) as Side), roof);
  }

  private ladder(f: Face, roof: number): void {
    const { rng } = this;
    const along = (rng() - 0.5) * Math.max(0, f.len - 2.4);
    const foot = this.at(f, along, 0.95);
    const gy = this.ground(foot[0], foot[1]);
    const rise = roof + 1.1 - gy;
    this.together('wood', () => {
      for (const s of [-0.24, 0.24]) {
        const a = this.at(f, along + s, 0.95);
        const b = this.at(f, along + s * 0.85, -0.12);
        this.add('wood', pole([a[0], gy - 0.05, a[1]], [b[0], gy + rise, b[1]], 0.045, 0.035, WOOD_LIGHT, 6), 'fine');
      }
      for (let k = 1; k < rise / 0.34; k++) {
        const t = (k * 0.34) / rise;
        const a = this.at(f, along - 0.28, 0.95 - 1.07 * t);
        const b = this.at(f, along + 0.28, 0.95 - 1.07 * t);
        this.add('wood', pole([a[0], gy + rise * t, a[1]], [b[0], gy + rise * t, b[1]], 0.026, 0.026, WOOD_LIGHT, 5), 'fine');
      }
    });
  }

  /** A strip of shade in front of the door, on two poles. */
  private porch(f: Face, along: number, r: Block, base: number): void {
    const { rng } = this;
    const half = Math.min(1.6, f.len * 0.36);
    const mid = clamp(along, -f.len / 2 + half, f.len / 2 - half);
    const y = base + Math.min(2.62, r.h - 0.35);
    const depth = 1.45;
    const fl = this.at(f, mid - half, depth);
    const fr = this.at(f, mid + half, depth);
    const br = this.at(f, mid + half, -0.05);
    const bl = this.at(f, mid - half, -0.05);
    for (const p of [fl, fr]) this.add('wood', pole([p[0], this.ground(p[0], p[1]) - 0.2, p[1]], [p[0], y - 0.12, p[1]], 0.07, 0.055, WOOD));
    this.add('wood', pole([fl[0], y - 0.15, fl[1]], [fr[0], y - 0.15, fr[1]], 0.055, 0.05, WOOD));
    this.add('cloth', awning([[fl[0], y - 0.05, fl[1]], [fr[0], y - 0.05, fr[1]], [br[0], y + 0.25, br[1]], [bl[0], y + 0.25, bl[1]]], 0.24, 0.22, this.pick(UNDYED_CLOTH), rng() * 50));
    const s = along > mid ? -1 : 1;
    if (Math.abs(mid + s * half - along) > 1.4) this.bench(f, mid + s * (half - 0.5), 1.0);
  }

  /** A bench of mud brick against the wall. */
  private bench(f: Face, along: number, w: number): void {
    const [x, z] = this.at(f, along, 0.22);
    this.add('adobe', mud({ w, d: 0.48, radius: 0.07, wobble: 0.02, step: 9, rings: blockRings(0, 0.75, 0.02, 0.05) }, x, this.ground(x, z) - 0.3, z, f.yaw, LIME), 'fine');
  }

  private byTheDoor(f: Face, doorAt: number): void {
    const { rng } = this;
    const side = doorAt > 0 ? -1 : 1;
    if (rng() < 0.3 && Math.abs(doorAt + side * 2.2) < f.len / 2 - 0.4) {
      this.bench(f, doorAt + side * 1.75, 1.5);
      return;
    }
    const n = 1 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const a = doorAt + side * (1.1 + i * 0.58);
      if (Math.abs(a) > f.len / 2 - 0.25) break;
      const [x, z] = this.at(f, a, 0.34 + rng() * 0.12);
      const y = this.ground(x, z);
      if (rng() < 0.25) this.add('clay', basket(x, y - 0.02, z, 0.27, 0.32, STRAW), 'fine');
      else this.add('clay', jar(Math.floor(rng() * 3), x, y - 0.03, z, 0.5 + rng() * 0.45, rng() * 6, this.pick(CLAY), 10), 'fine');
    }
  }

  // ------------------------------------------------------------------ courtyards

  private courtyard(b: Building, tint: Color): void {
    const { rng } = this;
    const lot = b.kind === 'lot';
    for (const w of b.walls) {
      const [x, z] = toWorld(b, w.lx, w.lz);
      const wide = w.w >= w.d;
      // Walls run a little into each other so that their corners close.
      this.add('adobe', mud({ w: w.w + (wide ? 0 : 0.06), d: w.d + (wide ? 0 : 0.5), step: this.step, radius: 0.1, ragged: lot ? 0.03 : 0.07, rings: blockRings(0, w.h + 0.8, 0.05, 0.13) }, x, b.baseY - 0.8, z, b.rot, tint));
    }
    const gate = this.face(b, { lx: 0, lz: 0, w: b.w, d: b.d }, b.doorSide);
    const doorAt = gate.sign * b.doorOffset;
    const wallH = b.walls[0]?.h ?? 2.5;
    const t = lot ? 0.55 : 0.5;
    this.gateway(gate, doorAt, lot ? 1.8 : 1.6, wallH, t, b.baseY);
    b.rooms.forEach((r, i) => {
      const lean = this.body(b, r, tint.clone().multiplyScalar(0.96 + rng() * 0.08), 0.34 + rng() * 0.12);
      // Rooms open onto the courtyard.
      const inward: Side = Math.abs(r.lz) > Math.abs(r.lx) ? (r.lz > 0 ? 0 : 2) : r.lx > 0 ? 3 : 1;
      const f = this.face(b, r, inward);
      const doorIn = lot ? 0 : (rng() - 0.5) * Math.max(0, f.len - 2.5) * 0.6;
      this.door(f, doorIn, -lean * 0.4, undefined, true);
      this.windows(b, r, inward, doorIn, lean, b.baseY + r.h);
      this.beams(f, b.baseY + r.h, 1);
      if (this.level !== 'low') this.roofThings(b, r, b.baseY + r.h);
      if (i === 0 && f.len > 6) this.veranda(f, r, b.baseY);
    });
    if (!lot && this.smoke.length < 16 && rng() < 0.3) {
      const [x, z] = toWorld(b, b.rooms[0].lx, b.rooms[0].lz);
      this.smoke.push([x, b.baseY + b.rooms[0].h + 0.6, z]);
    }
    // The clay oven, its jars and a pile of brushwood, in the corner beside the way in.
    const inside = (lx: number, lz: number): [number, number, number] => {
      const [x, z] = toWorld(b, lx, lz);
      return [x, this.ground(x, z), z];
    };
    const free = this.freeCorner(b);
    if (free) {
      const [ox, oy, oz] = inside(free[0], free[1]);
      this.add('adobe', mud({ w: 1.15, d: 1.15, radius: 0.5, wobble: 0.03, step: 9, rings: [[0, 0], [0.02, 0.45], [0.12, 0.8], [0.27, 0.98], [0.33, 0.98]] }, ox, oy - 0.1, oz, 0.3, hex(0x9d7f5c)));
      this.add('dark', paint(new CircleGeometry(0.24, 14).rotateX(-Math.PI / 2).translate(ox, oy + 0.892, oz), DARK), 'main', 1);
      if (this.level !== 'low') {
        const toward = [Math.sign(-free[0]), Math.sign(-free[1])];
        for (let i = 0; i < 3; i++) {
          const [jx, jy, jz] = inside(free[0] + toward[0] * (1.05 + i * 0.52), free[1] - toward[1] * 0.12);
          this.add('clay', jar(i, jx, jy - 0.03, jz, 0.55 + rng() * 0.4, rng() * 6, this.pick(CLAY), 10), 'fine');
        }
        const [lx, ly, lz] = inside(free[0] - toward[0] * 0.02, free[1] + toward[1] * 1.3);
        this.together('wood', () => {
          for (const g of logs(lx, ly, lz, b.rot + Math.PI / 2, 2, 0.9, WOOD_LIGHT, rng)) this.add('wood', g, 'fine');
        });
      }
    }
  }

  /** A corner of the courtyard that no room stands in, near the entrance side. */
  private freeCorner(b: Building): [number, number] | null {
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const lx = sx * (b.w / 2 - 1.35);
      const lz = sz * (b.d / 2 - 1.35);
      const taken = b.rooms.some((r) => Math.abs(lx - r.lx) < r.w / 2 + 0.8 && Math.abs(lz - r.lz) < r.d / 2 + 0.8);
      const df = b.doorSide;
      const nearDoor = df % 2 === 0 ? sz === (df === 0 ? -1 : 1) && Math.abs(lx - b.doorOffset) < 2.2 : sx === (df === 1 ? 1 : -1) && Math.abs(lz - b.doorOffset) < 2.2;
      if (!taken && !nearDoor) return [lx, lz];
    }
    return null;
  }

  /** Timber posts, a beam and two plank leaves standing open against the inside of the wall. */
  private gateway(f: Face, along: number, w: number, wallH: number, t: number, base: number): void {
    const h = Math.min(2.3, wallH - 0.05);
    for (const s of [-1, 1]) {
      const [x, z] = this.at(f, along + s * (w / 2 - 0.02), -t / 2);
      this.add('wood', box(0.17, base + h - this.ground(x, z) + 0.2, t + 0.1, x, this.ground(x, z) - 0.2, z, f.yaw, WOOD));
    }
    const [cx, cz] = this.at(f, along, -t / 2);
    this.add('wood', box(w + 0.9, 0.2, t + 0.16, cx, base + h, cz, f.yaw, WOOD_LIGHT));
    this.add('adobe', mud({ w: w + 0.9, d: t + 0.04, radius: 0.1, wobble: 0.03, step: 1.2, rings: blockRings(0, 0.42, 0.03, 0.12) }, cx, base + h + 0.19, cz, f.yaw, LIME));
    const y = this.ground(cx, cz);
    this.add('stone', box(w + 0.1, 0.16, t + 0.3, cx, y - 0.1, cz, f.yaw, STONE));
    if (this.level === 'low') return;
    for (const s of [-1, 1]) {
      const leaf = w / 2 - 0.04;
      for (let i = 0; i < 4; i++) {
        const pw = leaf / 4;
        // Opened inward and folded back along the wall.
        const [px, pz] = this.at(f, along + s * (w / 2 + 0.12 + pw * (i + 0.5)), -t - 0.09);
        this.add('wood', box(pw - 0.012, h - 0.14, 0.055, px, y + 0.06, pz, f.yaw, WOOD_LIGHT.clone().multiplyScalar(0.72 + this.rng() * 0.3)));
      }
      for (const by of [0.4, h - 0.55]) {
        const [px, pz] = this.at(f, along + s * (w / 2 + 0.12 + leaf / 2), -t - 0.135);
        this.add('wood', box(leaf - 0.05, 0.12, 0.05, px, y + by, pz, f.yaw, WOOD), 'fine');
      }
    }
  }

  /** A shaded strip along the front of the main room: posts, a beam, brushwood on top. */
  private veranda(f: Face, r: Block, base: number): void {
    const { rng } = this;
    if (this.level === 'low' || rng() < 0.35) return;
    const half = f.len / 2 - 0.7;
    const y = base + Math.min(2.55, r.h - 0.45);
    const depth = 1.7;
    const n = Math.max(2, Math.round((half * 2) / 2.4)) + 1;
    for (let i = 0; i < n; i++) {
      const [x, z] = this.at(f, -half + (i * 2 * half) / (n - 1), depth);
      this.add('wood', pole([x, this.ground(x, z) - 0.2, z], [x, y - 0.05, z], 0.08, 0.065, WOOD, 7));
    }
    this.together('wood', () => {
      const a = this.at(f, -half - 0.3, depth);
      const b = this.at(f, half + 0.3, depth);
      this.add('wood', pole([a[0], y, a[1]], [b[0], y, b[1]], 0.085, 0.075, WOOD, 7));
      const m = Math.floor((half * 2) / 0.6);
      for (let i = 0; i <= m; i++) {
        const s = -half + (i * 2 * half) / m;
        const p = this.at(f, s, -0.1);
        const q = this.at(f, s + (rng() - 0.5) * 0.1, depth + 0.3 + rng() * 0.2);
        this.add('wood', pole([p[0], y + 0.16, p[1]], [q[0], y + 0.11, q[1]], 0.045, 0.04, WOOD_LIGHT, 5), 'fine');
      }
      const c = this.at(f, 0, depth / 2);
      this.add('cloth', mud({ w: half * 2 + 0.3, d: depth + 0.35, radius: 0.08, wobble: 0.06, ragged: 0.05, step: 0.9, rings: [[0, 0], [0.02, 0.09], [0.1, 0.13]] }, c[0], y + 0.18, c[1], f.yaw, STRAW.clone().multiplyScalar(0.72)));
    });
  }

  // ------------------------------------------------------------------ the enclosure

  private enclosure(): void {
    this.rng = createRng(555);
    const { rng } = this;
    const { segments, towers } = enclosure();
    const tint = hex(0xb39872);
    const fine = this.level !== 'low';
    for (const s of segments) {
      const y = this.ground(s.x, s.z) - 0.2;
      this.unitFor(s.x, y, s.z, 1.2 + rng() * 1.2, -s.rot + (rng() < 0.5 ? 0 : Math.PI), s.rot);
      // Mud brick on a footing of field stones, each stretch with a face of its own.
      const h = s.height + 1.6;
      const tone = tint.clone().multiplyScalar(0.93 + rng() * 0.14);
      this.add('adobe', mud({ w: s.length, d: s.thickness, step: this.step, radius: 0.05, wobble: 0.06, ragged: 0.14, rings: [[-0.02, 0], [0.04, 1.9], [0.2, h * 0.75], [0.24, h - 0.16], [0.3, h - 0.03], [0.46, h]] }, s.x, y - 1.6, s.z, s.rot, tone));
      const foot = 0.75 + rng() * 0.3;
      this.add('masonry', mud({ w: s.length, d: s.thickness + 0.34, step: this.step, radius: 0.05, wobble: 0.05, ragged: 0.1, rings: blockRings(0, foot + 1.6, 0.04, 0.09) }, s.x, y - 1.6, s.z, s.rot, STONE));
      if (!fine || s.length < 7 || rng() < 0.35) continue;
      // A buttress where two builders' lengths meet (+z is within the wall).
      const [bx, bz] = rot(-s.length / 2 + 0.4, -s.thickness / 2 - 0.25, s.rot);
      this.add('adobe', mud({ w: 1.3, d: 1.0, radius: 0.12, wobble: 0.05, step: 1.2, rings: blockRings(0, h * 0.8, 0.22, 0.2) }, s.x + bx, y - 1.6, s.z + bz, s.rot, tone));
    }
    towers.forEach((t, i) => {
      const y = this.ground(t.x, t.z) - 0.2;
      this.unitFor(t.x, y, t.z, 1.4 + rng(), rng() * 6.28, t.rot);
      this.add('adobe', mud({ w: t.size, d: t.depth, step: this.step, radius: 0.3, wobble: 0.05, rings: houseRings(0, t.height + 1.6, 0.75, 0.34) }, t.x, y - 1.6, t.z, t.rot, tint));
      this.add('masonry', mud({ w: t.size + 0.3, d: t.depth + 0.3, step: this.step, radius: 0.3, wobble: 0.05, ragged: 0.1, rings: blockRings(0, 2.75, 0.05, 0.1) }, t.x, y - 1.6, t.z, t.rot, STONE));
      const top = y + t.height;
      for (let side = 0; side < 4; side++) {
        const [along, through] = side % 2 === 0 ? [t.size, t.depth] : [t.depth, t.size];
        const yaw = t.rot + (side * Math.PI) / 2;
        // Rounded merlons along the parapet.
        const n = fine ? Math.max(2, Math.round((along - 0.9) / 1.05)) : 0;
        this.together('adobe', () => {
          for (let k = 0; k < n; k++) {
            const [mx, mz] = rot(-along / 2 + 0.75 + (k * (along - 1.5)) / (n - 1), through / 2 - 0.5, yaw);
            this.add('adobe', mud({ w: 0.62, d: 0.34, radius: 0.12, wobble: 0.02, step: 9, rings: blockRings(0, 0.62, 0.04, 0.16) }, t.x + mx, top + 0.66, t.z + mz, yaw, tint));
          }
        });
        const [ox, oz] = rot(0, through / 2, yaw);
        const f: Face = { x: t.x + ox, z: t.z + oz, yaw, len: along, sign: 1 };
        if (t.gate) this.window(f, 0, -0.26, y + 4.3, side % 2);
        this.beams({ ...f, len: along - 0.6 }, top - 0.1, 1);
      }
      // The two towers of a gate carry a deck of palm trunks between them.
      if (t.gate && i % 2 === 1) this.gateDeck(towers[i - 1], t, tint);
    });
    for (const [g, half] of [[LOCATIONS.northPostern, 1.3], [LOCATIONS.southGate, 1.9]] as const) this.opening(g.x, g.z, half, segments, tint);
  }

  /** A plain way through the wall: posts, a heavy lintel and brick above it. */
  private opening(x: number, z: number, half: number, segments: ReturnType<typeof enclosure>['segments'], tint: Color): void {
    const { rng } = this;
    const near = segments.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
    const y = this.ground(x, z);
    const yaw = near.rot;
    this.unitFor(x, y, z, 1.5, yaw, yaw);
    const h = 2.5;
    for (const s of [-1, 1]) {
      for (const d of [-0.95, 0, 0.95]) {
        const [px, pz] = rot(s * (half - 0.08), d, yaw);
        this.add('wood', pole([x + px, this.ground(x + px, z + pz) - 0.3, z + pz], [x + px, y + h + 0.05, z + pz], 0.12, 0.1, WOOD, 7));
      }
    }
    for (let i = 0; i < 5; i++) {
      const d = -1.05 + i * 0.525;
      const [ax, az] = rot(-half - 0.6, d, yaw);
      const [bx, bz] = rot(half + 0.6, d, yaw);
      this.add('wood', pole([x + ax, y + h + 0.12, z + az], [x + bx, y + h + 0.12 + (rng() - 0.5) * 0.05, z + bz], 0.14, 0.125, WOOD, 7));
    }
    this.add('adobe', mud({ w: half * 2 + 0.7, d: near.thickness - 0.35, step: 1.1, radius: 0.1, wobble: 0.05, ragged: 0.12, rings: blockRings(0, near.height - h - 0.2, 0.05, 0.14) }, x, y + h + 0.24, z, yaw, tint));
    const [cx, cz] = rot(0, 0, yaw);
    this.add('stone', box(half * 2, 0.18, near.thickness, x + cx, y - 0.13, z + cz, yaw, STONE));
  }

  private gateDeck(a: GateTower, b: GateTower, tint: Color): void {
    const { rng } = this;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    const yaw = -Math.atan2(dz, dx);
    const span = len - a.size + 0.7;
    const [mx, mz] = [(a.x + b.x) / 2, (a.z + b.z) / 2];
    const y = this.ground(mx, mz) + 4.15;
    for (let i = 0; i < 5; i++) {
      const lz = -0.9 + i * 0.45;
      const [px, pz] = rot(-span / 2, lz, yaw);
      const [qx, qz] = rot(span / 2, lz, yaw);
      const r = 0.15 + rng() * 0.03;
      this.add('wood', pole([mx + px, y, mz + pz], [mx + qx, y + (rng() - 0.5) * 0.06, mz + qz], r, r * 0.9, WOOD, 8));
    }
    this.add('adobe', mud({ w: span, d: 2.3, step: 1.1, radius: 0.12, wobble: 0.05, rings: houseRings(0, 0.45, 0.85, 0.04) }, mx, y + 0.12, mz, yaw, tint));
    // Tall leaves of heavy planks, standing open against the towers.
    for (const s of [-1, 1]) {
      const inner = (len - a.size) / 2 - 0.12;
      for (const face of [-1]) {
        for (let k = 0; k < 7; k++) {
          const [px, pz] = rot(s * inner, face * (0.55 + k * 0.42), yaw);
          const g = this.ground(mx + px, mz + pz);
          this.add('wood', box(0.09, 3.7 - rng() * 0.08, 0.405, mx + px, g + 0.05, mz + pz, yaw, WOOD_LIGHT.clone().multiplyScalar(0.62 + rng() * 0.28)));
        }
        for (const by of [0.6, 1.9, 3.1]) {
          const [px, pz] = rot(s * (inner - 0.07), face * (0.55 + 3 * 0.42), yaw);
          this.add('wood', box(0.07, 0.17, 2.85, mx + px, this.ground(mx + px, mz + pz) + by, mz + pz, yaw, WOOD));
        }
      }
    }
  }

  // ------------------------------------------------------------------ the gathering place

  private well(): void {
    this.rng = createRng(8123);
    const { rng } = this;
    const { x: wx, z: wz } = LOCATIONS.well;
    const y = this.ground(wx, wz);
    this.unitFor(wx, y, wz, 1.8, 0.7, 0);
    const n = 14;
    for (let course = 0; course < 3; course++) {
      for (let i = 0; i < n; i++) {
        const a = ((i + (course % 2) * 0.5) / n) * Math.PI * 2;
        const r = 1.2 - course * 0.02 + (rng() - 0.5) * 0.04;
        this.add(
          'stone',
          mud({ w: (Math.PI * 2 * 1.2) / n - 0.02 + rng() * 0.03, d: 0.36 + rng() * 0.07, radius: 0.07, wobble: 0.03, step: 9, rings: [[0.04, 0], [0, 0.06], [0, 0.25], [0.05, 0.32]] }, wx + Math.cos(a) * r, y - 0.12 + course * 0.31, wz + Math.sin(a) * r, Math.PI / 2 - a, STONE.clone().multiplyScalar(0.78 + rng() * 0.36)),
        );
      }
    }
    this.add('dark', paint(new CircleGeometry(1.06, 22).rotateX(-Math.PI / 2).translate(wx, y + 0.28, wz), DARK));
    // Forked posts, a beam, and a skin bucket on a rope.
    for (const s of [-1, 1]) {
      const x = wx + s * 1.6;
      this.add('wood', pole([x, y - 0.3, wz], [x - s * 0.08, y + 2.35, wz], 0.1, 0.075, WOOD));
      for (const t of [-0.16, 0.16]) this.add('wood', pole([x - s * 0.08, y + 2.3, wz], [x - s * 0.08, y + 2.68, wz + t], 0.06, 0.04, WOOD));
    }
    this.add('wood', pole([wx - 1.95, y + 2.45, wz], [wx + 1.95, y + 2.47, wz], 0.075, 0.065, WOOD_LIGHT, 8));
    for (let i = 0; i < 6; i++) {
      const x = wx + 0.24 + i * 0.045;
      this.add('cloth', pole([x, y + 2.36, wz], [x + 0.03, y + 2.55, wz], 0.1, 0.1, STRAW, 8), 'fine');
    }
    this.add('cloth', pole([wx + 0.3, y + 1.35, wz], [wx + 0.3, y + 2.4, wz], 0.017, 0.017, STRAW, 5));
    this.add('clay', basket(wx + 0.3, y + 1.05, wz, 0.17, 0.3, hex(0x6a4c33)));
    for (const [a, r, s] of [[2.5, 2.1, 0.85], [2.8, 2.3, 0.7], [0.4, 2.1, 0.8], [4.4, 2.0, 0.75], [4.7, 2.3, 0.9]]) {
      const x = wx + Math.cos(a) * r;
      const z = wz + Math.sin(a) * r;
      this.add('clay', jar(1, x, this.ground(x, z) - 0.02, z, s, rng() * 6, this.pick(CLAY)), 'fine');
    }
  }

  private market(): void {
    this.rng = createRng(6071);
    const { rng } = this;
    STALLS.forEach((st, i) => {
      const gy = this.ground(st.x, st.z);
      this.unitFor(st.x, gy, st.z, 1.6 + rng(), rng() * 6.28, st.yaw);
      const f: Face = { x: st.x, z: st.z, yaw: st.yaw, len: 3.5, sign: 1 };
      // Four crooked poles and a cloth of undyed wool or goat hair.
      const tops: Array<[number, number, number]> = [];
      for (const [lx, lz, h] of [[-1.75, 1.35, 2.15], [1.75, 1.35, 2.15], [1.7, -1.2, 2.6], [-1.7, -1.2, 2.6]]) {
        const [fx, fz] = this.at(f, lx + (rng() - 0.5) * 0.12, lz);
        const [tx, tz] = this.at(f, lx * 1.02, lz * 1.02);
        const y = gy + h + (rng() - 0.5) * 0.12;
        this.add('wood', pole([fx, gy - 0.25, fz], [tx, y + 0.12, tz], 0.06, 0.042, WOOD));
        tops.push([tx, y, tz]);
      }
      this.add('cloth', awning(tops, 0.42, 0.26, UNDYED_CLOTH[i % UNDYED_CLOTH.length], i * 7.3));
      // A counter of planks on mud-brick piers.
      for (const lx of [-1.05, 1.05]) {
        const [x, z] = this.at(f, lx, 0.45);
        this.add('adobe', mud({ w: 0.42, d: 0.75, radius: 0.06, wobble: 0.02, step: 9, rings: blockRings(0, 1.0, 0.02, 0.03) }, x, gy - 0.28, z, st.yaw, hex(0xab9068)));
      }
      for (let k = 0; k < 4; k++) {
        const [x, z] = this.at(f, (rng() - 0.5) * 0.06, 0.12 + k * 0.225);
        this.add('wood', box(2.7 + rng() * 0.14, 0.05, 0.215, x, gy + 0.72, z, st.yaw + (rng() - 0.5) * 0.01, WOOD_LIGHT.clone().multiplyScalar(0.8 + rng() * 0.35)));
      }
      const top = gy + 0.77;
      if (i % 3 === 0) {
        for (let k = 0; k < 7; k++) {
          const [x, z] = this.at(f, -1.1 + k * 0.36, 0.4 + (rng() - 0.5) * 0.3);
          this.add('clay', jar(Math.floor(rng() * 3), x, top, z, 0.3 + rng() * 0.18, rng() * 6, this.pick(CLAY), 14), 'fine');
        }
      } else if (i % 3 === 1) {
        for (let k = 0; k < 5; k++) {
          const [x, z] = this.at(f, -1.04 + k * 0.52, 0.45 + (rng() - 0.5) * 0.12);
          const r = 0.2 + rng() * 0.035;
          this.add('clay', basket(x, top, z, r, 0.18, STRAW.clone().multiplyScalar(0.8 + rng() * 0.3)), 'fine');
          this.add('clay', heap(x, top + 0.14, z, r * 0.9, 0.12, GOODS[k]), 'fine');
        }
      } else {
        for (let k = 0; k < 4; k++) {
          const [x, z] = this.at(f, -0.98 + k * 0.65, 0.45);
          const layers = 3 + Math.floor(rng() * 4);
          for (let l = 0; l < layers; l++) this.add('cloth', box(0.5 + rng() * 0.05, 0.058, 0.4 + rng() * 0.05, x, top + l * 0.06, z, st.yaw + (rng() - 0.5) * 0.12, this.pick(UNDYED_CLOTH)), 'fine');
        }
      }
      for (let k = 0; k < 4; k++) {
        // Far enough back to leave room for the keeper.
        const [x, z] = this.at(f, -1.2 + k * 0.72 + (rng() - 0.5) * 0.15, -1.22 + (rng() - 0.5) * 0.16);
        const y = this.ground(x, z);
        if (rng() < 0.5) this.add('clay', jar(0, x, y - 0.03, z, 0.7 + rng() * 0.35, rng() * 6, this.pick(CLAY)), 'fine');
        else this.add('cloth', sack(x, y - 0.02, z, 1 + rng() * 0.25, this.pick(UNDYED_CLOTH)), 'fine');
      }
    });
  }

  /** Stone troughs for the animals, by the well and inside the gates. */
  private troughs(): void {
    this.rng = createRng(77);
    const w = LOCATIONS.well;
    for (const [x, z, yaw] of [
      [w.x - 4, w.z - 2.2, 0.5],
      [LOCATIONS.westGate.x + 11, LOCATIONS.westGate.z + 6.6, 0.1],
      [LOCATIONS.eastGate.x - 11, LOCATIONS.eastGate.z - 6.8, -0.1],
    ]) {
      const y = this.ground(x, z);
      this.unitFor(x, y, z, 1.5, yaw, yaw);
      const put = (lx: number, lz: number, sx: number, sz: number, h: number, up: number): void => {
        const [ox, oz] = rot(lx, lz, yaw);
        this.add('stone', mud({ w: sx, d: sz, radius: 0.05, wobble: 0.02, step: 1.2, rings: blockRings(0, h, 0.02, 0.05) }, x + ox, y + up, z + oz, yaw, STONE));
      };
      put(0, 0.42, 2.4, 0.18, 0.66, -0.08);
      put(0, -0.42, 2.4, 0.18, 0.66, -0.08);
      put(1.12, 0, 0.18, 0.8, 0.66, -0.08);
      put(-1.12, 0, 0.18, 0.8, 0.66, -0.08);
      this.add('dark', box(2.1, 0.02, 0.7, x, y + 0.42, z, yaw, hex(0x1c211f)));
    }
  }
}

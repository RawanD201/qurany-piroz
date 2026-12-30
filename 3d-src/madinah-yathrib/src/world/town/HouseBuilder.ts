/**
 * Houses, walled courtyards and tower-houses of the old oasis: plank doors, small barred
 * windows, roof beams of palm trunks, and the things people keep about a house. Mud
 * plaster over stone and brick, flat-roofed. Cloth is undyed. A few lamps burn.
 * Every building can be made coarsely for far away and finely for close by: what is
 * seen from afar comes from `rng`, small things from `small`, so that both agree.
 * ARTISTIC RECONSTRUCTION.
 */
import { BufferGeometry, CircleGeometry, Color, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three';
import { awning, basket, blockRings, box, houseRings, jar, logs, mud, paint, pole, rot } from '../../build/kit';
import type { SurfaceKind } from '../../build/surfaces';
import { clamp } from '../../core/math';
import { createRng } from '../../core/noise';
import type { Obstacle, QualityLevel } from '../../core/types';
import { type Block, type Building, type Side, toWorld } from './building';
import type { PieceCollector, Tier } from './pieces';

const hex = (h: number): Color => new Color().setHex(h);
const UNDYED_CLOTH = [0xa8936f, 0x574836, 0x947a58, 0x807262, 0x695743, 0x9d8761].map(hex);
const CLAY = [0xa8764e, 0xb48a63, 0x8f6445, 0xc09c78].map(hex);
const WOOD = hex(0x6b5038);
const WOOD_LIGHT = hex(0x8a6b48);
const DARK = hex(0x120e0a);
const STRAW = hex(0xb39a63);
const STONE = hex(0x958a7a);
const TILE = hex(0x8d6550);
/** The black stone of the lava fields, greyed by dust. */
const LAVA_STONE = hex(0x5c534b);
/** Tents: the black hair of goats, or wool as it comes from the sheep. */
const BLACK_HAIR = [0x2b2520, 0x362c25, 0x241f1c, 0x3d3128].map(hex);
const PALE_WOOL = [0xa99574, 0x8c7759, 0xb8a685, 0x7a684f].map(hex);
/** Barley, dates, lentils, almonds, figs. */
const GOODS = [0xc2a05e, 0x4c2a1a, 0x8a6a42, 0xa77a4d, 0x5a4336].map(hex);

export interface TownStyle {
  walls: readonly Color[];
  kind: 'adobe' | 'masonry';
  /** Plaster of benches, upper rooms and domes. */
  lime: Color;
  /** Share of openings with a lamp behind them. */
  lit: number;
  /** Flat roofs: palm trunks and fronds under trodden earth, darker than the walls. */
  roofs?: Color;
}

export const YATHRIB_STYLE: TownStyle = {
  walls: [0xa98c68, 0x9a7f60, 0xb4997a, 0x8c755b, 0xbda686, 0xa08872].map(hex),
  kind: 'adobe',
  lime: hex(0xc4b295),
  lit: 0.12,
  roofs: hex(0x74604a),
};

/** A lamp behind an opening: where it is, which way it looks, how big the opening is. */
export interface Glow {
  x: number;
  y: number;
  z: number;
  /** Outward direction. */
  dx: number;
  dz: number;
  size: number;
}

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

export class HouseBuilder {
  /** Openings with a lamp behind them. */
  readonly glows: Glow[] = [];
  /** What stands about the houses and on their roofs, and can be run into. */
  readonly solids: Obstacle[] = [];
  private rng = createRng(1);
  private small = createRng(1);
  private step = 1.7;
  private level: QualityLevel = 'low';

  constructor(
    private readonly out: PieceCollector,
    private readonly ground: (x: number, z: number) => number,
    private readonly style: TownStyle,
    /** Whether there is room for something of radius `r` there. */
    private readonly room: (x: number, z: number, r: number) => boolean = () => true,
  ) {}

  // ------------------------------------------------------------------ helpers

  private pick<T>(list: readonly T[], rng = this.small): T {
    return list[Math.floor(rng() * list.length)];
  }

  private add(kind: SurfaceKind, g: BufferGeometry, tier: Tier = 'main', glow = 0): void {
    this.out.add(kind, g, tier, glow);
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

  /** Something `w` along the face and `d` deep stands there, from the ground (or `from`) up to `top`. */
  private solid(f: Face, along: number, out: number, w: number, d: number, top: number, from?: number): void {
    const [x, z] = this.at(f, along, out);
    this.solids.push({ kind: 'box', x, z, halfX: w / 2, halfZ: d / 2, yaw: f.yaw, top, ...(from === undefined ? {} : { from }) });
  }

  private round(x: number, z: number, r: number, top: number, from?: number): void {
    this.solids.push({ kind: 'circle', x, z, r, top, ...(from === undefined ? {} : { from }) });
  }

  // ------------------------------------------------------------------ houses

  building(b: Building, detail: QualityLevel): void {
    this.rng = createRng(Math.floor(b.seed * 1e9) + b.id * 7919);
    this.small = createRng(Math.floor(b.seed * 1e9) + b.id * 104729);
    const { rng } = this;
    this.level = detail;
    this.step = detail === 'low' ? 4 : detail === 'medium' ? 2.4 : 1.7;
    this.out.at(b.x, b.z, this.ground(b.x, b.z));
    const tint = this.pick(this.style.walls, rng).clone().multiplyScalar(0.92 + rng() * 0.14);
    if (b.fine) tint.lerp(this.style.lime, 0.55);
    if (b.pale && b.kind !== 'tent') tint.lerp(this.style.lime, 0.62);
    if (b.kind === 'tent') {
      this.tent(b);
      return;
    }
    if (b.kind === 'house') {
      this.house(b, tint);
      return;
    }
    if (b.kind === 'tower') {
      this.tower(b, tint);
      return;
    }
    this.courtyard(b, tint);
  }

  /** The body of a room: walls leaning in, a rounded parapet and the roof inside it. */
  private body(b: Building, r: Block, tint: Color, parapet: number): number {
    const [x, z] = toWorld(b, r.lx, r.lz);
    const stone = this.style.kind === 'masonry';
    const lean = stone ? 0.02 : 0.07 + this.rng() * 0.06;
    const rings: Array<[number, number]> = this.level === 'low' ? [[0, 0], [lean, r.h + 0.8 + parapet], [lean + 0.26, r.h + 0.78 + parapet], [lean + 0.3, r.h + 0.8]] : houseRings(0, r.h + 0.8, parapet, lean);
    const g = mud({ w: r.w, d: r.d, step: stone ? 7 : this.step, radius: stone ? 0.05 : b.pale ? 0.3 : 0.14, wobble: stone ? 0.012 : 0.035, rings }, x, b.baseY - 0.8, z, b.rot, tint);
    if (b.roof === 'flat') this.roofEarth(g, b.baseY + r.h + 0.2, b.pale);
    this.add(this.style.kind, g);
    return lean;
  }

  /** Colours what lies inside the parapet, below `y`, as the earth of the roof, or as its plaster. */
  private roofEarth(g: BufferGeometry, y: number, pale = false): void {
    const { roofs } = this.style;
    if (!roofs) return;
    const tone = (pale ? roofs.clone().lerp(this.style.lime, 0.72) : roofs.clone()).multiplyScalar((pale ? 0.8 : 0.82) + this.rng() * (pale ? 0.16 : 0.4));
    const [pos, nor, col] = [g.getAttribute('position'), g.getAttribute('normal'), g.getAttribute('color')];
    for (let i = 0; i < pos.count; i++) if (nor.getY(i) > 0.8 && pos.getY(i) < y) col.setXYZ(i, tone.r, tone.g, tone.b);
  }

  /** A tent of woven goat hair: three rows of poles, the long front open or half closed. */
  private tent(b: Building): void {
    const { small: rng } = this;
    const cloth = this.pick(b.pale ? PALE_WOOL : BLACK_HAIR);
    const long = b.w >= b.d;
    const [L, W] = long ? [b.w, b.d] : [b.d, b.w];
    const yaw = b.rot + (long ? 0 : Math.PI / 2) + (b.doorSide === 0 || b.doorSide === 3 ? Math.PI : 0);
    const p = (lx: number, h: number, lz: number): [number, number, number] => {
      const [ox, oz] = rot(lx, lz, yaw);
      const [x, z] = [b.x + ox, b.z + oz];
      return [x, this.ground(x, z) + h, z];
    };
    const [hl, hw] = [L / 2, W / 2];
    const ridge = 2.05 + rng() * 0.35;
    const eave = 1.5 + rng() * 0.25;
    const back = 1.05 + rng() * 0.2;
    const seed = rng() * 90;
    this.add('cloth', awning([p(-hl, eave, hw), p(hl, eave, hw), p(hl * 0.96, ridge, 0), p(-hl * 0.96, ridge, 0)], 0.2, 0.2, cloth, seed));
    this.add('cloth', awning([p(hl, back, -hw), p(-hl, back, -hw), p(-hl * 0.96, ridge, 0), p(hl * 0.96, ridge, 0)], 0.2, 0, cloth, seed + 7));
    // Hanging walls behind and at the ends, and across part of the front.
    const wall = (a: [number, number, number], c: [number, number, number], d: [number, number, number], e: [number, number, number], k: number): void => this.add('cloth', awning([a, c, d, e], 0.04, 0, cloth.clone().multiplyScalar(0.86), seed + k));
    wall(p(-hl, 0.02, -hw - 0.05), p(hl, 0.02, -hw - 0.05), p(hl, back, -hw), p(-hl, back, -hw), 1);
    for (const s of [-1, 1]) wall(p(s * hl, 0.02, hw * 0.92), p(s * hl, 0.02, -hw), p(s * hl * 0.97, (ridge + back) / 2 - 0.12, -hw * 0.5), p(s * hl * 0.97, eave - 0.05, hw * 0.8), 2 + s);
    if (rng() < 0.75) {
      const s = rng() < 0.5 ? -1 : 1;
      wall(p(s * hl, 0.03, hw), p(s * hl * 0.1, 0.03, hw), p(s * hl * 0.1, eave - 0.1, hw), p(s * hl, eave - 0.06, hw), 5);
    }
    const rows = this.level === 'low' ? [-1, 1] : [-1, 0, 1];
    for (const i of rows) {
      for (const [z, h] of [[hw, eave], [0, ridge], [-hw, back]] as const) {
        const [a, c] = [p(i * hl * 0.96, -0.15, z), p(i * hl * 0.96, h + 0.08, z)];
        this.add('wood', pole(a, c, 0.045, 0.035, WOOD, 5), 'fine');
      }
      // Ropes to the pegs.
      for (const s of [-1, 1]) {
        const high = s > 0 ? eave : back;
        const [a, c] = [p(i * hl * 0.96, high, s * hw), p(i * hl * 1.05, 0.04, s * (hw + 1.5))];
        this.add('wood', pole(a, c, 0.014, 0.014, STRAW, 4), 'fine');
        this.solids.push({ kind: 'box', x: (a[0] + c[0]) / 2, z: (a[2] + c[2]) / 2, halfX: Math.hypot(c[0] - a[0], c[2] - a[2]) / 2, halfZ: 0.04, yaw: Math.atan2(a[2] - c[2], c[0] - a[0]), top: a[1] });
      }
    }
    if (rng() < this.style.lit) {
      const [x, y, z] = p(0, 1, hw * 0.4);
      this.glows.push({ x, y, z, dx: Math.sin(yaw), dz: Math.cos(yaw), size: 0.8 });
    }
    if (this.level === 'low') return;
    for (let i = 0; i < 3; i++) {
      const [x, y, z] = p((rng() - 0.5) * L * 0.8, 0, hw + 0.3 + rng() * 0.6);
      this.round(x, z, 0.28, y + 0.8);
      if (rng() < 0.4) this.add('clay', basket(x, y - 0.02, z, 0.25, 0.3, STRAW), 'fine');
      else this.add('clay', jar(Math.floor(rng() * 3), x, y - 0.03, z, 0.5 + rng() * 0.4, rng() * 6, this.pick(CLAY), 8), 'fine');
    }
  }

  /**
   * An utum. Walls of dark lava stone as high as a man can throw, mud brick above, a few
   * slits, one low door, a parapet, and a watch-room on the roof.
   */
  private tower(b: Building, tint: Color): void {
    const { rng } = this;
    const r = b.rooms[0];
    const low = this.level === 'low';
    const step = low ? 6 : 1.5;
    const stone = Math.min(r.h * 0.46, 3.6 + rng() * 1.4);
    const lean = 0.36 + rng() * 0.16;
    const [x, z] = toWorld(b, r.lx, r.lz);
    const basalt = LAVA_STONE.clone().multiplyScalar(0.86 + rng() * 0.3);
    const foot: Array<[number, number]> = low ? [[0, 0], [lean * 0.45, stone + 0.8], [lean * 0.45 + 0.3, stone + 0.8]] : [[-0.08, 0], [0, 0.9], [lean * 0.25, stone * 0.55], [lean * 0.45, stone + 0.74], [lean * 0.45 + 0.06, stone + 0.8], [lean * 0.45 + 0.4, stone + 0.8]];
    this.add('masonry', mud({ w: r.w, d: r.d, step, radius: 0.12, wobble: 0.06, ragged: 0.03, rings: foot }, x, b.baseY - 0.8, z, b.rot, basalt));
    const [w, d] = [r.w - lean * 0.9 - 0.1, r.d - lean * 0.9 - 0.1];
    const h = r.h - stone;
    const top = mud({ w, d, step, radius: 0.16, wobble: 0.05, rings: low ? [[0, -0.4], [lean * 0.6, h + 0.75], [lean * 0.6 + 0.34, h + 0.72], [lean * 0.6 + 0.38, h]] : houseRings(-0.4, h, 0.75, lean * 0.6) }, x, b.baseY + stone, z, b.rot, tint);
    this.roofEarth(top, b.baseY + r.h + 0.2);
    this.add('adobe', top);
    const front = this.face(b, r, b.doorSide);
    const at = front.sign * b.doorOffset;
    this.door(front, at, -0.05, undefined, rng() < 0.5);
    for (let s = 0; s < 4; s++) {
      const f = this.face(b, r, s as Side);
      for (const [level, up] of [stone + 0.7, stone + 0.7 + (h - 1) * 0.55].entries()) {
        for (const k of [-0.27, 0.27]) {
          if (rng() < 0.2) continue;
          const y = b.baseY + up;
          const along = (k + (rng() - 0.5) * 0.08) * f.len;
          const lit = rng() < this.style.lit * 1.4;
          const [px, pz] = this.at(f, along, -lean * (0.5 + 0.55 * (up / r.h)) - 0.02);
          this.add('dark', box(level ? 0.42 : 0.2, 0.62, 0.12, px, y, pz, f.yaw, DARK), 'main', lit ? 1 : 0);
          if (lit) this.glow(f, along, 0.1, y + 0.3, 0.55);
          if (!low) this.add('wood', box(0.66, 0.1, 0.24, px, y + 0.62, pz, f.yaw, WOOD));
        }
      }
      if (!low) this.beams(f, b.baseY + r.h, 1);
    }
    // The room of the watch, with a view over the palms.
    const [sx, sz] = [rng() < 0.5 ? -1 : 1, rng() < 0.5 ? -1 : 1];
    const [rw, rd] = [w * 0.42, d * 0.42];
    const room: Block = { lx: sx * (w / 2 - rw / 2 - 0.75), lz: sz * (d / 2 - rd / 2 - 0.75), w: rw, d: rd, h: 2.3 };
    const [ux, uz] = toWorld(b, room.lx, room.lz);
    this.solids.push({ kind: 'box', x: ux, z: uz, halfX: rw / 2, halfZ: rd / 2, yaw: b.rot, from: b.baseY + r.h, top: b.baseY + r.h + 2.7 });
    this.add('adobe', mud({ w: rw, d: rd, step: low ? 5 : 1.6, rings: low ? [[0, 0], [0.08, 2.5], [0.4, 2.4]] : houseRings(0, 2.3, 0.3, 0.08) }, ux, b.baseY + r.h - 0.05, uz, b.rot, tint));
    this.door(this.face(b, room, (sz < 0 ? 2 : 0) as Side), 0, -0.03, b.baseY + r.h, false);
  }

  private house(b: Building, tint: Color): void {
    const { rng } = this;
    const r = b.rooms[0];
    const low = this.level === 'low';
    const roof = b.baseY + r.h;
    const lean = this.body(b, r, tint, b.roof === 'gable' ? 0.04 : 0.36 + rng() * 0.16);
    const front = this.face(b, r, b.doorSide);
    const doorAt = front.sign * b.doorOffset;
    const lived = rng() < this.style.lit * 1.6;
    this.door(front, doorAt, -lean * 0.4, undefined, lived);
    this.windows(b, r, b.doorSide, doorAt, lean, roof);
    if (b.roof !== 'flat') this.roof(b, r, roof, tint);
    else this.beams(front, roof, this.style.kind === 'adobe' ? 0.55 : 0);
    if (r.h > 5.4) {
      // The floor of the upper storey shows as a second row of beams.
      if (!low) this.beams(front, b.baseY + r.h * 0.52, 1.0);
    }
    let upper = false;
    if (b.roof === 'flat' && rng() < 0.3 && r.h < 5.5 && r.w > 5.6 && r.d > 5) {
      // A small room on the roof, with its own way out.
      upper = true;
      const [sx, sz] = [rng() < 0.5 ? -1 : 1, rng() < 0.5 ? -1 : 1];
      const w = r.w * 0.46;
      const d = r.d * 0.48;
      const room: Block = { lx: r.lx + sx * (r.w / 2 - w / 2 - 0.22), lz: r.lz + sz * (r.d / 2 - d / 2 - 0.22), w, d, h: 2.35 };
      const [ux, uz] = toWorld(b, room.lx, room.lz);
      this.solids.push({ kind: 'box', x: ux, z: uz, halfX: w / 2, halfZ: d / 2, yaw: b.rot, from: roof, top: roof + 2.8 });
      this.add('adobe', mud({ w, d, step: this.step, rings: houseRings(0, 2.4, 0.3, 0.06) }, ux, roof - 0.05, uz, b.rot, tint.clone().lerp(this.style.lime, 0.3)));
      this.door(this.face(b, room, (sz < 0 ? 2 : 0) as Side), 0, -0.03, roof, false);
    }
    if (low) return;
    const { small } = this;
    if (!upper && b.roof === 'flat') this.roofThings(b, r, roof);
    const roll = small();
    if (roll < 0.24) this.porch(front, doorAt, r, b.baseY);
    else if (roll < 0.75) this.byTheDoor(front, doorAt);
    if (small() < 0.2) {
      const side = this.face(b, r, ((b.doorSide + (small() < 0.5 ? 1 : 3)) % 4) as Side);
      const along = (small() - 0.5) * (side.len - 2.4);
      const [x, z] = this.at(side, along, 0.5);
      const y = this.ground(x, z);
      const rows = 2 + Math.floor(small() * 3);
      if (this.room(...this.at(side, along, 0.8), 0.6)) {
        this.solid(side, along, 0.48, 1.6, (rows + 2) * 0.17, y + rows * 0.15 + 0.1);
        for (const g of logs(x, y, z, side.yaw, rows, 1.4, WOOD_LIGHT, small)) this.add('wood', g, 'fine');
      }
    }
  }

  /** Plank door in a timber frame; `floor` is set for doors that open on a roof. */
  private door(f: Face, along: number, out: number, floor: number | undefined, lit: boolean): void {
    const { rng, small } = this;
    const [cx, cz] = this.at(f, along, out);
    const y = floor ?? this.ground(...this.at(f, along, 0.3));
    const w = 0.98;
    const h = floor === undefined ? 2.02 : 1.72;
    const roll = rng();
    const shut = roll < 0.55;
    const glow = !shut && lit;
    this.add('dark', box(w, h, 0.2, cx, y, cz, f.yaw, DARK), 'main', glow ? 0.55 : 0);
    if (glow) this.glow(f, along, out + 0.3, y + 1.1, 1);
    for (const s of [-1, 1]) {
      const [jx, jz] = this.at(f, along + s * (w / 2 + 0.06), out);
      this.add('wood', box(0.14, h + 0.06, 0.34, jx, y - 0.05, jz, f.yaw, WOOD));
    }
    this.add('wood', box(w + 0.66, 0.17, 0.38, cx, y + h, cz, f.yaw, WOOD_LIGHT));
    const [sx, sz] = this.at(f, along, out + 0.22);
    this.add('stone', box(w + 0.45, 0.2, 0.62, sx, y - 0.12, sz, f.yaw, STONE));
    if (shut) {
      const tone = 0.7 + small() * 0.4;
      if (this.level === 'low') {
        const [px, pz] = this.at(f, along, out + 0.11);
        this.add('wood', box(w, h - 0.04, 0.05, px, y + 0.02, pz, f.yaw, WOOD_LIGHT.clone().multiplyScalar(tone)));
        return;
      }
      // Shut: uneven planks on two battens.
      for (let i = 0; i < 5; i++) {
        const pw = w / 5;
        const [px, pz] = this.at(f, along - w / 2 + pw * (i + 0.5), out + 0.11);
        this.add('wood', box(pw - 0.012, h - 0.05 - small() * 0.03, 0.05, px, y + 0.03, pz, f.yaw, WOOD_LIGHT.clone().multiplyScalar(tone * (0.85 + small() * 0.3))));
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
      this.add('cloth', awning([[a[0], y + h - 0.02, a[1]], [b[0], y + h - 0.02, b[1]], [c[0], y + 0.2, c[1]], [d[0], y + 0.16, d[1]]], 0.03, 0, this.pick(UNDYED_CLOTH), small() * 50));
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
          const [gx, gz] = this.at(f, along, 0.3);
          // Not where the hill comes up against the wall.
          if (b.baseY + h < this.ground(gx, gz) + 1.15) continue;
          this.window(f, along, -lean * (0.4 + (0.55 * h) / r.h), b.baseY + h, rng() < this.style.lit ? 1 : 0);
        }
      }
    }
    void roof;
  }

  private window(f: Face, along: number, out: number, y: number, glow: number): void {
    const [x, z] = this.at(f, along, out);
    this.add('dark', box(0.6, 0.55, 0.1, x, y, z, f.yaw, DARK), 'main', glow);
    if (glow > 0) this.glow(f, along, out + 0.18, y + 0.3, 0.6);
    if (this.level === 'low') return;
    this.add('wood', box(0.9, 0.09, 0.24, x, y + 0.55, z, f.yaw, WOOD));
    this.add('wood', box(0.8, 0.07, 0.26, x, y - 0.07, z, f.yaw, WOOD), 'fine');
    for (let i = 0; i < 4; i++) {
      const [px, pz] = this.at(f, along - 0.21 + i * 0.14, out + 0.075);
      this.add('wood', pole([px, y - 0.02, pz], [px, y + 0.57, pz], 0.016, 0.016, WOOD_LIGHT, 5), 'fine');
    }
  }

  private glow(f: Face, along: number, out: number, y: number, size: number): void {
    const [x, z] = this.at(f, along, out);
    this.glows.push({ x, y, z, dx: Math.sin(f.yaw), dz: Math.cos(f.yaw), size });
  }

  /** A small dome on a low drum, or a tiled roof with two slopes. */
  private roof(b: Building, r: Block, roof: number, tint: Color): void {
    const [x, z] = toWorld(b, r.lx, r.lz);
    if (b.roof === 'dome') {
      const rad = Math.min(r.w, r.d) * 0.36;
      const pts: Vector2[] = [new Vector2(rad * 1.06, -0.1), new Vector2(rad * 1.06, 0.34), new Vector2(rad, 0.36)];
      const n = this.level === 'low' ? 5 : 9;
      for (let i = 1; i <= n; i++) {
        const a = (i / n) * (Math.PI / 2);
        pts.push(new Vector2(Math.max(0.001, Math.cos(a) * rad), 0.36 + Math.sin(a) * rad * 0.82));
      }
      const g = new LatheGeometry(pts, this.level === 'low' ? 12 : 22);
      g.translate(x, roof, z);
      this.add('stone', paint(g, this.style.lime.clone().multiplyScalar(0.92 + this.rng() * 0.12)));
      return;
    }
    const alongX = r.w >= r.d;
    const [L, W] = alongX ? [r.w, r.d] : [r.d, r.w];
    const yaw = b.rot + (alongX ? 0 : Math.PI / 2);
    for (const g of gableRoof(x, roof, z, L, W, 0.42, yaw, TILE.clone().multiplyScalar(0.85 + this.rng() * 0.3), tint)) this.add(g.kind, g.geometry);
  }

  /** Roof beams poking out of a wall, uneven as cut branches are. */
  private beams(f: Face, y: number, keep: number): void {
    const { small: rng } = this;
    if (rng() > keep + 0.35) return;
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
  }

  private roofThings(b: Building, r: Block, roof: number): void {
    const { small: rng } = this;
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
        this.round(jx, jz, 0.3, roof + 0.9, roof);
        this.add('clay', jar(Math.floor(rng() * 3), jx, roof, jz, 0.5 + rng() * 0.35, rng() * 6, this.pick(CLAY), 8), 'fine');
      }
    }
    if (rng() < 0.16 && r.w > 5.5) {
      // A shelter of poles and goat-hair cloth for the hot nights.
      const [w, d] = [2.6, 2.2];
      const [cx, cz] = [(rng() - 0.5) * (r.w - w - 1), (rng() - 0.5) * (r.d - d - 1)];
      const top: Array<[number, number, number]> = [];
      const [ax, az] = on(cx, cz);
      this.solids.push({ kind: 'box', x: ax, z: az, halfX: w / 2 + 0.1, halfZ: d / 2 + 0.1, yaw: b.rot, from: roof, top: roof + 2.2 });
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
    const { small: rng } = this;
    const along = (rng() - 0.5) * Math.max(0, f.len - 2.4);
    const foot = this.at(f, along, 0.95);
    const gy = this.ground(foot[0], foot[1]);
    const rise = roof + 1.1 - gy;
    if (!this.room(...this.at(f, along, 1), 0.5)) return;
    this.solid(f, along, 0.45, 0.68, 1.15, roof + 1.15);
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
  }

  /** A strip of shade in front of the door, on two poles. */
  private porch(f: Face, along: number, r: Block, base: number): void {
    const { small: rng } = this;
    const half = Math.min(1.6, f.len * 0.36);
    const mid = clamp(along, -f.len / 2 + half, f.len / 2 - half);
    const y = base + Math.min(2.62, r.h - 0.35);
    const depth = 1.45;
    const fl = this.at(f, mid - half, depth);
    const fr = this.at(f, mid + half, depth);
    const br = this.at(f, mid + half, -0.05);
    const bl = this.at(f, mid - half, -0.05);
    if (![fl, fr, this.at(f, mid, depth)].every(([x, z]) => this.room(x, z, 0.35))) return;
    for (const p of [fl, fr]) this.round(p[0], p[1], 0.09, y);
    this.solid(f, mid, depth / 2, half * 2 + 0.1, depth + 0.1, y + 0.35, y - 0.4);
    for (const p of [fl, fr]) this.add('wood', pole([p[0], this.ground(p[0], p[1]) - 0.2, p[1]], [p[0], y - 0.12, p[1]], 0.07, 0.055, WOOD));
    this.add('wood', pole([fl[0], y - 0.15, fl[1]], [fr[0], y - 0.15, fr[1]], 0.055, 0.05, WOOD));
    this.add('cloth', awning([[fl[0], y - 0.05, fl[1]], [fr[0], y - 0.05, fr[1]], [br[0], y + 0.25, br[1]], [bl[0], y + 0.25, bl[1]]], 0.24, 0.22, this.pick(UNDYED_CLOTH), rng() * 50));
    const s = along > mid ? -1 : 1;
    if (Math.abs(mid + s * half - along) > 1.4) this.bench(f, mid + s * (half - 0.5), 1.0);
  }

  /** A bench of mud brick against the wall. */
  private bench(f: Face, along: number, w: number): void {
    const [x, z] = this.at(f, along, 0.22);
    if (![-0.35, 0, 0.35].every((k) => this.room(...this.at(f, along + k * w, 0.75), 0.4))) return;
    this.solid(f, along, 0.22, w + 0.04, 0.52, this.ground(x, z) + 0.5);
    this.add('adobe', mud({ w, d: 0.48, radius: 0.07, wobble: 0.02, step: 9, rings: blockRings(0, 0.75, 0.02, 0.05) }, x, this.ground(x, z) - 0.3, z, f.yaw, this.style.lime), 'fine');
  }

  private byTheDoor(f: Face, doorAt: number): void {
    const { small: rng } = this;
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
      if (!this.room(...this.at(f, a, 0.75), 0.45)) continue;
      this.round(x, z, 0.3, y + 0.8);
      if (rng() < 0.25) this.add('clay', basket(x, y - 0.02, z, 0.27, 0.32, STRAW), 'fine');
      else this.add('clay', jar(Math.floor(rng() * 3), x, y - 0.03, z, 0.5 + rng() * 0.45, rng() * 6, this.pick(CLAY), 10), 'fine');
    }
  }

  // ------------------------------------------------------------------ courtyards

  private courtyard(b: Building, tint: Color): void {
    const { rng } = this;
    for (const w of b.walls) {
      const [x, z] = toWorld(b, w.lx, w.lz);
      const wide = w.w >= w.d;
      // Walls run a little into each other so that their corners close.
      this.add(this.style.kind, mud({ w: w.w + (wide ? 0 : 0.06), d: w.d + (wide ? 0 : 0.5), step: this.step, radius: 0.1, ragged: 0.07, rings: blockRings(0, w.h + 0.8, 0.05, 0.13) }, x, b.baseY - 0.8, z, b.rot, tint));
    }
    const gate = this.face(b, { lx: 0, lz: 0, w: b.w, d: b.d }, b.doorSide);
    const doorAt = gate.sign * b.doorOffset;
    const wallH = b.walls[0]?.h ?? 2.5;
    const t = 0.5;
    this.gateway(gate, doorAt, 1.6, wallH, t, b.baseY);
    b.rooms.forEach((r, i) => {
      const lean = this.body(b, r, tint.clone().multiplyScalar(0.96 + rng() * 0.08), 0.34 + rng() * 0.12);
      // Rooms open onto the courtyard.
      const inward: Side = r.door ? r.door.side : Math.abs(r.lz) > Math.abs(r.lx) ? (r.lz > 0 ? 0 : 2) : r.lx > 0 ? 3 : 1;
      const f = this.face(b, r, inward);
      const doorIn = r.door ? f.sign * (r.door.at - (inward % 2 === 0 ? r.lx : r.lz)) : (rng() - 0.5) * Math.max(0, f.len - 2.5) * 0.6;
      this.door(f, doorIn, -lean * 0.4, undefined, rng() < this.style.lit * 2);
      this.windows(b, r, inward, doorIn, lean, b.baseY + r.h);
      if (this.style.kind === 'adobe') this.beams(f, b.baseY + r.h, 1);
      if (this.level !== 'low') this.roofThings(b, r, b.baseY + r.h);
      if (i === 0 && !r.door && f.len > 6) this.veranda(f, r, b.baseY);
    });
    // The clay oven, its jars and a pile of brushwood, in the corner beside the way in.
    const inside = (lx: number, lz: number): [number, number, number] => {
      const [x, z] = toWorld(b, lx, lz);
      return [x, this.ground(x, z), z];
    };
    const free = this.freeCorner(b);
    if (free) {
      const [ox, oy, oz] = inside(free[0], free[1]);
      this.round(ox, oz, 0.6, oy + 0.95);
      this.add('adobe', mud({ w: 1.15, d: 1.15, radius: 0.5, wobble: 0.03, step: 9, rings: [[0, 0], [0.02, 0.45], [0.12, 0.8], [0.27, 0.98], [0.33, 0.98]] }, ox, oy - 0.1, oz, 0.3, hex(0x9d7f5c)));
      this.add('dark', paint(new CircleGeometry(0.24, 14).rotateX(-Math.PI / 2).translate(ox, oy + 0.892, oz), DARK), 'main', 0.3);
      if (this.level !== 'low') {
        const toward = [Math.sign(-free[0]), Math.sign(-free[1])];
        for (let i = 0; i < 3; i++) {
          const [jx, jy, jz] = inside(free[0] + toward[0] * (1.05 + i * 0.52), free[1] - toward[1] * 0.12);
          this.round(jx, jz, 0.28, jy + 0.9);
          this.add('clay', jar(i, jx, jy - 0.03, jz, 0.55 + this.small() * 0.4, this.small() * 6, this.pick(CLAY), 10), 'fine');
        }
        const [lx, ly, lz] = inside(free[0] - toward[0] * 0.02, free[1] + toward[1] * 1.3);
        this.solids.push({ kind: 'box', x: lx, z: lz, halfX: 0.5, halfZ: 0.34, yaw: b.rot + Math.PI / 2, top: ly + 0.45 });
        for (const g of logs(lx, ly, lz, b.rot + Math.PI / 2, 2, 0.9, WOOD_LIGHT, this.small)) this.add('wood', g, 'fine');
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
    // Where the hillside stands as high as the wall there is nothing to walk through.
    if (Math.max(...[-1, 0, 1].map((k) => this.ground(...this.at(f, along + k * (w / 2), -t / 2)))) > base + h - 1.1) return;
    for (const s of [-1, 1]) {
      const [x, z] = this.at(f, along + s * (w / 2 - 0.02), -t / 2);
      this.solid(f, along + s * (w / 2 - 0.02), -t / 2, 0.18, t + 0.12, base + h + 0.2);
      this.add('wood', box(0.17, base + h - this.ground(x, z) + 0.2, t + 0.1, x, this.ground(x, z) - 0.2, z, f.yaw, WOOD));
    }
    const [cx, cz] = this.at(f, along, -t / 2);
    this.solid(f, along, -t / 2, w + 0.9, t + 0.2, base + h + 0.65, base + h - 0.02);
    this.add('wood', box(w + 0.9, 0.2, t + 0.16, cx, base + h, cz, f.yaw, WOOD_LIGHT));
    this.add('adobe', mud({ w: w + 0.9, d: t + 0.04, radius: 0.1, wobble: 0.03, step: 1.2, rings: blockRings(0, 0.42, 0.03, 0.12) }, cx, base + h + 0.19, cz, f.yaw, this.style.lime));
    const y = this.ground(cx, cz);
    this.add('stone', box(w + 0.1, 0.16, t + 0.3, cx, y - 0.1, cz, f.yaw, STONE));
    if (this.level === 'low') return;
    for (const s of [-1, 1]) {
      const leaf = w / 2 - 0.04;
      this.solid(f, along + s * (w / 2 + 0.12 + leaf / 2), -t - 0.1, leaf, 0.14, base + h);
      for (let i = 0; i < 4; i++) {
        const pw = leaf / 4;
        // Opened inward and folded back along the wall.
        const [px, pz] = this.at(f, along + s * (w / 2 + 0.12 + pw * (i + 0.5)), -t - 0.09);
        this.add('wood', box(pw - 0.012, h - 0.14, 0.055, px, y + 0.06, pz, f.yaw, WOOD_LIGHT.clone().multiplyScalar(0.72 + this.small() * 0.3)));
      }
      for (const by of [0.4, h - 0.55]) {
        const [px, pz] = this.at(f, along + s * (w / 2 + 0.12 + leaf / 2), -t - 0.135);
        this.add('wood', box(leaf - 0.05, 0.12, 0.05, px, y + by, pz, f.yaw, WOOD), 'fine');
      }
    }
  }

  /** A shaded strip along the front of the main room: posts, a beam, brushwood on top. */
  private veranda(f: Face, r: Block, base: number): void {
    const { small: rng } = this;
    if (this.level === 'low' || rng() < 0.35) return;
    const half = f.len / 2 - 0.7;
    const y = base + Math.min(2.55, r.h - 0.45);
    const depth = 1.7;
    const n = Math.max(2, Math.round((half * 2) / 2.4)) + 1;
    for (let i = 0; i < n; i++) {
      const [x, z] = this.at(f, -half + (i * 2 * half) / (n - 1), depth);
      this.round(x, z, 0.1, y);
      this.add('wood', pole([x, this.ground(x, z) - 0.2, z], [x, y - 0.05, z], 0.08, 0.065, WOOD, 7));
    }
    this.solid(f, 0, depth / 2 + 0.1, half * 2 + 0.6, depth + 0.6, y + 0.4, y - 0.12);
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
  }
}

/** Two tiled slopes with their gable walls; the ridge runs along the local x axis. */
export function gableRoof(x: number, y: number, z: number, length: number, width: number, pitch: number, yaw: number, tile: Color, wall: Color): Array<{ kind: SurfaceKind; geometry: BufferGeometry }> {
  const over = 0.35;
  const hl = length / 2 + over * 0.6;
  const hw = width / 2;
  const rise = hw * pitch;
  const P = (lx: number, ly: number, lz: number): [number, number, number] => {
    const [ox, oz] = rot(lx, lz, yaw);
    return [x + ox, y + ly, z + oz];
  };
  const eave = -over * pitch;
  const slope = Math.hypot(hw + over, rise - eave);
  const quads: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const quad = (pts: Array<[number, number, number]>, uvs: Array<[number, number]>): void => {
    const o = quads.length / 3;
    for (const p of pts) quads.push(...p);
    for (const t of uvs) uv.push(...t);
    index.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  for (const s of [1, -1]) {
    quad(
      [P(-hl * s, eave, (hw + over) * s), P(hl * s, eave, (hw + over) * s), P(hl * s, rise, 0), P(-hl * s, rise, 0)],
      [[0, 0], [hl * 2, 0], [hl * 2, slope], [0, slope]],
    );
    // Underside of the eaves.
    quad(
      [P(hl * s, eave - 0.1, (hw + over) * s), P(-hl * s, eave - 0.1, (hw + over) * s), P(-hl * s, rise - 0.1, 0), P(hl * s, rise - 0.1, 0)],
      [[0, 0], [hl * 2, 0], [hl * 2, slope], [0, slope]],
    );
  }
  const roof = new BufferGeometry();
  roof.setAttribute('position', new Float32BufferAttribute(quads, 3));
  roof.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  roof.setIndex(index);
  roof.computeVertexNormals();
  const gp: number[] = [];
  const gi: number[] = [];
  for (const s of [1, -1]) {
    const o = gp.length / 3;
    const lx = (length / 2) * s;
    gp.push(...P(lx, -0.1, hw * s), ...P(lx, -0.1, -hw * s), ...P(lx, rise - 0.08, 0));
    gi.push(o, o + 1, o + 2);
  }
  const ends = new BufferGeometry();
  ends.setAttribute('position', new Float32BufferAttribute(gp, 3));
  ends.setIndex(gi);
  ends.computeVertexNormals();
  return [
    { kind: 'tile', geometry: paint(roof, tile, true) },
    { kind: 'masonry', geometry: paint(ends, wall) },
  ];
}

/**
 * The towns of the time on either side of the way (artistic reconstructions at their
 * true places, see townSites.ts): Yathrib with its scattered settlements and
 * tower-houses among date palms, the oases and harbours of the Hijaz, the empty
 * rock tombs of al-Hijr, and the stone towns of southern Syria with their churches.
 * Nobody is shown; it is night.
 */
import { Color, Group } from 'three';
import { blockRings, box, mud, rot } from '../build/kit';
import { mulberry32 } from '../core/math';
import type { FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import type { LampField } from '../gfx/nightLight';
import { YATHRIB } from './geography';
import { terrainHeight } from './terrainHeight';
import { TOWN_SITE, type TownSite } from './townSites';
import { gableRoof, JERUSALEM_STYLE, MAKKAH_STYLE, type Glow } from './town/HouseBuilder';
import { Town } from './town/Town';
import { archWindow, battlements, cap, drum, frameAt, groundAlong, leanRoof, tower } from './town/monuments';
import type { PieceCollector } from './town/pieces';
import { townPlans, type Fort, type TownPlan } from './town/townPlans';

const hex = (h: number): Color => new Color().setHex(h);
const MUD = [0x9a8262, 0x8c765a, 0xa58d6c].map(hex);
const BASALT = [0x4a4440, 0x55504a, 0x5f574f].map(hex);
const LIMESTONE = [0xbcae93, 0xb0a287, 0xc6b89d].map(hex);
const SANDSTONE = [0x9c6b4a, 0xa87552, 0x8d5f43].map(hex);
const TILES = hex(0x8b6450);
const DARK = hex(0x0d0a08);

/** A tower-house: stone below, mud above, one low door, slits for windows. */
function towerHouse(out: PieceCollector, f: Fort, glows: Glow[], rng: () => number): void {
  const h = f.size / 2;
  const [lo, hi] = groundAlong(f.x - h, f.z - h, f.x + h, f.z + h);
  const [stone, earth] = [BASALT[Math.floor(rng() * 3)], MUD[Math.floor(rng() * 3)]];
  out.at(f.x, f.z, lo);
  const foot = hi - lo + 3.4;
  out.add('stone', mud({ w: f.size + 0.5, d: f.size + 0.5, radius: 0.14, wobble: 0.05, step: 2, rings: blockRings(0, foot + 2, 0.16, 0.14) }, f.x, lo - 2, f.z, f.yaw, stone));
  const top = hi - lo + f.high;
  out.add('adobe', mud({ w: f.size, d: f.size, radius: 0.2, wobble: 0.05, step: 2, rings: [[0, foot + 1.6], [0.35, top + 1.3], [0.42, top + 2], [0.72, top + 2], [0.78, top + 1.1]] }, f.x, lo - 2, f.z, f.yaw, earth));
  const at = (lx: number, lz: number): [number, number] => {
    const [ox, oz] = rot(lx, lz, f.yaw);
    return [f.x + ox, f.z + oz];
  };
  // Stepped corners, as such houses still have in Arabia.
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [x, z] = at(sx * (h - 0.72), sz * (h - 0.72));
    out.add('adobe', box(0.62, 0.85, 0.62, x, lo + top - 0.05, z, f.yaw, earth));
  }
  for (let side = 0; side < 4; side++) {
    const a = (side * Math.PI) / 2;
    for (const [level, n] of [[0.45, 1], [0.75, 2]]) {
      for (let i = 0; i < n; i++) {
        const lit = rng() < 0.14;
        const off = n === 1 ? 0 : (i - 0.5) * f.size * 0.42;
        const [x, z] = at(Math.sin(a) * (h - 0.16) + Math.cos(a) * off, Math.cos(a) * (h - 0.16) - Math.sin(a) * off);
        out.add('dark', box(0.32, 0.7, 0.18, x, lo + top * level, z, f.yaw + a, DARK), 'main', lit ? 1 : 0);
        if (lit) glows.push({ x, y: lo + top * level + 0.3, z, dx: Math.sin(f.yaw + a), dz: Math.cos(f.yaw + a), size: 0.6 });
      }
    }
  }
  const [dx, dz] = at(0, h + 0.2);
  out.add('wood', box(1.05, 1.8, 0.14, dx, terrainHeight(dx, dz) - 0.05, dz, f.yaw, hex(0x5a432e)));
}

/** A stretch of wall in short pieces that follow the ground, with towers and gates. */
function ringWall(out: PieceCollector, pts: ReadonlyArray<readonly [number, number]>, o: { high: number; thick: number; stone: boolean; col: Color; towers: number; gates: number }, glows: Glow[]): void {
  pts.forEach(([ax, az], e) => {
    const [bx, bz] = pts[(e + 1) % pts.length];
    const len = Math.hypot(bx - ax, bz - az);
    const yaw = Math.atan2(-(bz - az), bx - ax);
    const n = Math.max(1, Math.round(len / 9));
    const gate = e % Math.ceil(pts.length / o.gates) === 0 ? Math.floor(n / 2) : -1;
    for (let k = 0; k < n; k++) {
      const [t0, t1] = [k / n, (k + 1) / n];
      const [px, pz, qx, qz] = [ax + (bx - ax) * t0, az + (bz - az) * t0, ax + (bx - ax) * t1, az + (bz - az) * t1];
      const [lo, hi] = groundAlong(px, pz, qx, qz);
      const [x, z] = [(px + qx) / 2, (pz + qz) / 2];
      out.at(x, z, lo);
      const top = hi + o.high;
      const w = len / n + 0.3;
      if (k === gate) {
        for (const s of [-1, 1]) {
          const [ox, oz] = rot(s * (w / 2 - 1.2), 0, yaw);
          out.add(o.stone ? 'masonry' : 'adobe', mud({ w: 2.6, d: o.thick + 1.6, radius: 0.1, wobble: o.stone ? 0.012 : 0.05, step: 5, rings: blockRings(0, top - lo + 3.4, 0.12, 0.12) }, x + ox, lo - 2, z + oz, yaw, o.col));
        }
        out.add(o.stone ? 'masonry' : 'adobe', box(w - 2, 1.5, o.thick, x, lo + 3.9, z, yaw, o.col));
        out.add('wood', box(w - 3.4, 4, 0.2, x, lo - 0.1, z, yaw, hex(0x54402c)));
        continue;
      }
      out.add(o.stone ? 'masonry' : 'adobe', mud({ w, d: o.thick, radius: 0.08, wobble: o.stone ? 0.012 : 0.06, ragged: o.stone ? 0 : 0.12, step: 6, rings: blockRings(0, top - lo + 2, o.stone ? 0.02 : 0.2, 0.1) }, x, lo - 2, z, yaw, o.col));
      if (o.stone) battlements(out, x, z, top - 0.04, w, 0, yaw, o.col);
    }
    for (let k = 0; k < o.towers; k++) {
      const t = k / o.towers;
      tower(out, ax + (bx - ax) * t, az + (bz - az) * t, yaw, o.thick * 1.5 + 2.6, o.high + 2.6, o.col, (e + k) % 4 === 1 ? glows : null);
    }
  });
}

/** A small basilica with a round apse to the east. */
function chapel(out: PieceCollector, c: { x: number; z: number; yaw: number; half: number }, glows: Glow[]): void {
  const f = frameAt(c.x, c.z, c.yaw);
  const [L, W] = [c.half * 2, c.half * 1.24];
  const nave = W * 0.54;
  const g = terrainHeight(c.x, c.z);
  const [hi, lo] = [c.half * 0.92, c.half * 0.5];
  const col = LIMESTONE[1];
  out.at(c.x, c.z, g);
  const block = (lx: number, lz: number, w: number, d: number, top: number): void => {
    const [x, z] = f.at(lx, lz);
    out.add('masonry', mud({ w, d, radius: 0.05, wobble: 0.01, step: 7, rings: [[0, 0], [0.08, top + 4]] }, x, g - 4, z, c.yaw, col));
  };
  block(0, 0, L, nave, hi);
  for (const r of gableRoof(c.x, g + hi, c.z, L, nave, 0.44, c.yaw, TILES, col)) out.add(r.kind, r.geometry);
  const aisle = (W - nave) / 2;
  for (const s of [-1, 1]) {
    block(0, s * (nave / 2 + aisle / 2), L, aisle, lo);
    out.add('tile', leanRoof(c.x, c.z, L + 0.6, s * (nave / 2 - 0.1), s * (W / 2 + 0.4), g + lo + 1.6, g + lo - 0.05, c.yaw, TILES));
    const n = Math.round(L / 4.4);
    for (let i = 0; i < n; i++) archWindow(out, f, -L / 2 + ((i + 0.5) * L) / n, s * (nave / 2 + 0.02), s > 0 ? 0 : Math.PI, g + hi - 2, 0.7, 1, i % 3 === 1 ? 0.24 : 0.08);
  }
  const [ax, az] = f.at(L / 2 - 0.2, 0);
  const r = nave * 0.42;
  out.add('masonry', drum(ax, g - 4, g + hi * 0.72, az, r, r - 0.04, 14, col, c.yaw, Math.PI));
  out.add('tile', cap(ax, g + hi * 0.72, az, [[r + 0.25, 0], [r * 0.6, r * 0.36], [0.01, r * 0.6]], 14, TILES, c.yaw, Math.PI));
  const [dx, dz] = f.at(-L / 2 - 0.02, 0);
  out.add('wood', box(1.9, 3, 0.16, dx, g - 0.1, dz, c.yaw - Math.PI / 2, hex(0x5d4530)));
  archWindow(out, f, -L / 2 - 0.03, 0, -Math.PI / 2, g + hi * 0.66, 1, 1.3, 0.2);
  glows.push({ x: dx - 0.5, y: g + 2.6, z: dz + 1.7, dx: -1, dz: 0, size: 0.8 });
}

/** The face of a tomb cut into a cliff: a smooth panel, corner pillars, a door, steps along the top. No figures. */
function tombFace(out: PieceCollector, x: number, z: number, yaw: number, y: number, w: number, h: number, col: Color): void {
  const f = frameAt(x, z, yaw);
  const pale = col.clone().multiplyScalar(1.14);
  const slab = (lx: number, ly: number, bw: number, bh: number, bd: number, out2: number, c: Color): void => {
    const [bx, bz] = f.at(lx, out2);
    out.add('stone', box(bw, bh, bd, bx, y + ly, bz, yaw, c));
  };
  slab(0, 0, w, h, 0.7, 0, pale);
  for (const s of [-1, 1]) slab(s * (w / 2 - 0.45), 0, 0.8, h * 0.68, 0.5, 0.45, pale);
  slab(0, h * 0.68, w + 0.3, 0.5, 0.8, 0.4, pale);
  slab(0, h * 0.76, w + 0.1, 0.3, 0.6, 0.35, pale);
  // Two flights of five steps that meet nowhere, as on most of the tombs of al-Hijr.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) slab(s * (w / 2 - (i + 0.5) * (w / 11)), h * 0.8 + 0.1, w / 11 + 0.02, (5 - i) * h * 0.038, 0.5, 0.35, pale);
  slab(0, 0, w * 0.34, h * 0.42, 0.4, 0.45, pale.clone().multiplyScalar(1.05));
  const [dx, dz] = f.at(0, 0.62);
  out.add('dark', box(w * 0.18, h * 0.3, 0.1, dx, y, dz, yaw, DARK), 'main', 0);
}

/** The rocks of al-Hijr on both sides of an open way: east and south of the middle, and which way they face. */
const HIJR_ROCKS = [[-46, 40, 0.42], [50, 52, -0.46], [-58, -22, 0.2], [44, -8, -0.3], [-34, -84, 0.3], [60, -76, -0.55], [8, -136, 0.06], [-112, 30, 0.5]];

/** Bare towers of sandstone with tombs cut into their faces. */
function rockTombs(out: PieceCollector, t: TownSite): void {
  const rng = mulberry32(Math.round(t.lat * 1000));
  const rocks = t.id === 'hijr' ? HIJR_ROCKS : [0.5, 2.9, 5.3].map((a) => [Math.cos(a) * t.r * 1.22, Math.sin(a) * t.r * 1.22, a]);
  for (let i = 0; i < rocks.length; i++) {
    const [x, z] = [t.x + rocks[i][0], t.z + rocks[i][1]];
    const [w, d, h] = [26 + rng() * 20, 17 + rng() * 11, 15 + rng() * 13];
    const yaw = rocks[i][2];
    const g = terrainHeight(x, z);
    const col = SANDSTONE[i % 3];
    out.at(x, z, g);
    // Banks of harder and softer stone, worn round at the top.
    const rings: Array<[number, number]> = [[-1.4, 0], [-0.4, 4]];
    for (let k = 1; k <= 7; k++) {
      const [y, back] = [4 + (h * k) / 7, 0.25 * k + 0.45 * Math.sin(k * 2.1 + i) + (k > 6 ? 1.4 : 0)];
      rings.push([back - 0.35, y - 0.9], [back + 0.35, y]);
    }
    rings.push([4.4, h + 5.6], [Math.min(w, d) * 0.4, h + 6.6]);
    out.add('stone', mud({ w, d, radius: Math.min(w, d) * 0.2, wobble: 0.42, ragged: 0.5, step: 1.5, rings }, x, g - 3, z, yaw, col));
    const f = frameAt(x, z, yaw);
    for (const s of [-1, 1]) {
      const flat = w - Math.min(w, d) * 0.4 - 1;
      const n = Math.max(1, Math.floor(flat / 9.6));
      for (let k = 0; k < n; k++) {
        const [tw, th] = [Math.min(flat, 6 + rng() * 2.4), Math.min(h - 3, 9 + rng() * 5)];
        const [fx, fz] = f.at((k - (n - 1) / 2) * (flat / n), s * (d / 2 + 0.35));
        tombFace(out, fx, fz, yaw + (s > 0 ? 0 : Math.PI), terrainHeight(fx, fz) - 0.2, tw, th, col);
      }
    }
  }
}

function extras(plans: readonly TownPlan[], out: PieceCollector): Glow[] {
  const glows: Glow[] = [];
  const rng = mulberry32(909);
  for (const p of plans) {
    const t = p.site;
    for (const f of p.forts) {
      if (!f.ring) {
        towerHouse(out, f, glows, rng);
        continue;
      }
      const h = f.size / 2;
      const corners = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]): [number, number] => {
        const [ox, oz] = rot(u, v, f.yaw);
        return [f.x + ox, f.z + oz];
      });
      ringWall(out, corners, { high: f.high, thick: 1.9, stone: false, col: t.id === 'khaybar' ? BASALT[2] : MUD[0], towers: 1, gates: 1 }, glows);
      towerHouse(out, { ...f, size: f.size * 0.36, high: f.high + 5 }, glows, rng);
    }
    if (p.wall.length) {
      const stone = t.manner !== 'oasis' && t.manner !== 'town';
      const long = t.manner === 'monastery' ? 9.5 : t.fort && stone ? 7.5 : 6;
      ringWall(out, p.wall, { high: long, thick: 1.9, stone, col: t.manner === 'monastery' ? hex(0x9a7a62) : stone ? LIMESTONE[t.id === 'bosra' ? 0 : 1].clone().multiplyScalar(t.id === 'bosra' ? 0.5 : 0.92) : MUD[1], towers: t.fort && stone ? 3 : 1, gates: t.manner === 'monastery' ? 1 : 3 }, glows);
    }
    for (const c of p.churches) chapel(out, c, glows);
    if (t.manner === 'tombs' || t.id === 'petra') rockTombs(out, t);
  }
  return glows;
}

export class Towns implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  /** The same, piece by piece as it is drawn. */
  readonly solids: Obstacle[];
  readonly interactables: Interactable[] = [];
  /** Lamps of Yathrib, the only one of these towns seen from close by. */
  readonly lampField: LampField;
  private readonly groups: Town[];

  constructor(opts: { quality: QualityProfile; uniforms: SharedUniforms }) {
    this.object.name = 'towns';
    const { level, density } = opts.quality;
    const plans = townPlans(level, density);
    const manner = (stone: boolean): TownPlan[] => plans.filter((p) => (p.site.manner === 'roman' || p.site.manner === 'monastery' || p.site.manner === 'tombs') === stone);
    this.groups = [false, true].map((stone) => {
      const some = manner(stone);
      return new Town({
        ...opts,
        style: stone ? JERUSALEM_STYLE : MAKKAH_STYLE,
        buildings: some.flatMap((p) => p.buildings),
        ground: terrainHeight,
        tile: 170,
        reach: level === 'low' ? 2600 : 5200,
        extra: (out) => extras(some, out),
      });
    });
    for (const g of this.groups) this.object.add(g.object);
    this.solids = this.groups.flatMap((g) => g.solids.splice(0));
    for (const p of plans) {
      for (const b of p.buildings) this.obstacles.push({ kind: 'box', x: b.x, z: b.z, halfX: b.w / 2, halfZ: b.d / 2, yaw: b.rot });
      for (const f of p.forts) this.obstacles.push({ kind: 'box', x: f.x, z: f.z, halfX: f.size / 2 + 0.4, halfZ: f.size / 2 + 0.4, yaw: f.yaw });
      for (const c of p.churches) this.obstacles.push({ kind: 'box', x: c.x, z: c.z, halfX: c.half + 1, halfZ: c.half, yaw: c.yaw });
      p.wall.forEach(([ax, az], i) => {
        const [bx, bz] = p.wall[(i + 1) % p.wall.length];
        this.obstacles.push({ kind: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, halfX: Math.hypot(bx - ax, bz - az) / 2, halfZ: 1.6, yaw: Math.atan2(-(bz - az), bx - ax) });
      });
    }
    const near = (s: { x: number; z: number }): boolean => Math.hypot(s.x - YATHRIB.x, s.z - YATHRIB.z) < TOWN_SITE.yathrib.r * 1.5;
    this.lampField = { x: YATHRIB.x, z: YATHRIB.z + 30, half: 440, spots: this.groups.flatMap((g) => g.spots).filter(near) };
  }

  update(ctx: FrameContext): void {
    for (const g of this.groups) g.update(ctx);
  }

  dispose(): void {
    for (const g of this.groups) g.dispose();
    this.object.removeFromParent();
  }
}

/**
 * What stands between the houses of Yathrib: walls around the palm gardens, wells with
 * their timber frames, market stalls, the drying floor of dates with its old graves and
 * ruins, the roofed place of Banu Sa'ida and the bridge over Buthan; and after the
 * Prophet's arrival the graves of al-Baqi', the ruins at Banu al-Nadir and the stones on
 * the bank of the trench. The Prophet's Mosque is built in mosque.ts. Each is a `Thing`
 * that can be made coarsely or finely. ARTISTIC RECONSTRUCTION in the places of the map.
 */
import { BufferGeometry, Color, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three';
import { awning, basket, blockRings, box, cobble, heap, jar, logs, mud, paint, pole, rot, sack } from '../../build/kit';
import { era } from '../../core/era';
import { TAU, mulberry32 } from '../../core/math';
import type { Obstacle, QualityLevel } from '../../core/types';
import { bedAt, curve, dugAt, laneEdge } from '../cover';
import { BAQI, BRIDGE, DRYING_FLOOR, SAQIFA, SETTLEMENTS, TRENCH, WELLS, markets } from '../map/geography';
import type { Plan } from '../map/plan';
import { BANK, terrainHeight } from '../terrainHeight';
import { type Building, toWorld } from './building';
import { mosque } from './mosque';
import type { PieceCollector } from './pieces';

export interface Thing {
  x: number;
  z: number;
  make: (out: PieceCollector, level: QualityLevel) => void;
}

/** A well: its mouth, and the slope down which a camel draws the rope, if one does. */
export interface WellSite {
  x: number;
  z: number;
  y: number;
  /** Direction in which the camel walks away (0 looks along +z). */
  yaw: number;
  r: number;
  drawn: boolean;
}

export interface Things {
  things: Thing[];
  obstacles: Obstacle[];
  wells: WellSite[];
  stalls: Array<{ x: number; z: number; yaw: number; d: number }>;
}

const hex = (h: number): Color => new Color().setHex(h);
const EARTH = [0x9c8262, 0x8f7759, 0xa98f6e].map(hex);
const BASALT = [0x5a5049, 0x4b433d, 0x665b51].map(hex);
const STONE = [0x8b7b64, 0x7b6c57, 0x9a8a71].map(hex);
const CLOTH = [0xa8936f, 0x574836, 0x947a58, 0x807262, 0x3b3029].map(hex);
const CLAY = [0xa8764e, 0xb48a63, 0x8f6445].map(hex);
/** Dates in all their colours, barley, and leaves of the date palm. */
const GOODS = [0x4c2a1a, 0x5f3318, 0x7a4a22, 0xc2a05e, 0x8a6a42, 0x3a2016].map(hex);
const TRUNK = hex(0x6f5b45);
const WOOD = hex(0x6b5038);
const FROND = hex(0x8c7a4c);
const DARK = hex(0x120e0a);

/** Height of the drawing frame over a well. */
export const FRAME = 2.5;

const wrap = (rng: () => number) => <T>(l: readonly T[]): T => l[Math.floor(rng() * l.length)];

/** A strip of wall on the ground, from one point to another. */
function wall(out: PieceCollector, a: readonly [number, number], b: readonly [number, number], h: number, thick: number, tint: Color, level: QualityLevel, stone = false): void {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dz);
  const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ys = [terrainHeight(...a), terrainHeight(x, z), terrainHeight(...b)];
  const low = Math.min(...ys);
  out.at(x, z, terrainHeight(x, z));
  const top = h + Math.max(...ys) - low;
  const coarse = level === 'low';
  out.add(stone ? 'masonry' : 'adobe', mud({ w: len + 0.3, d: thick, step: coarse ? 99 : 1.5, radius: 0.1, wobble: coarse ? 0 : 0.05, ragged: coarse ? 0 : stone ? 0.12 : 0.1, rings: coarse ? [[0, 0], [0.06, top + 0.5]] : blockRings(0, top + 0.5, 0.06, 0.12) }, x, low - 0.5, z, Math.atan2(-dz, dx), tint));
}

/** The stone ring, the frame of palm trunks with its pulley, and the basin of a well. */
function wellThing(w: WellSite, seed: number): Thing {
  return {
    x: w.x,
    z: w.z,
    make: (out, level) => {
      const rng = mulberry32(seed);
      const pick = wrap(rng);
      const { x, y, z, r, yaw } = w;
      out.at(x, z, y);
      const sides = level === 'low' ? 10 : 26;
      // From the foot outside over the rim and down the shaft.
      const ring = new LatheGeometry([[r + 0.42, -0.4], [r + 0.36, 0.4], [r + 0.28, 0.56], [r + 0.06, 0.58], [r, 0.46], [r - 0.02, -0.05]].map(([a, b]) => new Vector2(a, b)), sides);
      // Its surface is drawn in metres.
      const uv = ring.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * 2 * (r + 0.3), uv.getY(i) * 1.6);
      out.add('masonry', paint(ring.translate(x, y, z), pick(STONE), true));
      const shaft = new LatheGeometry([new Vector2(r, 0.02), new Vector2(r * 0.96, -1.6)], sides);
      out.add('stone', paint(shaft.translate(x, y, z), hex(0x2b241d)));
      const water = new LatheGeometry([new Vector2(r, -1.5), new Vector2(0.001, -1.5)], sides);
      out.add('dark', paint(water.translate(x, y, z), DARK));
      if (level === 'low') {
        if (!w.drawn) return;
      }
      const at = (lx: number, h: number, lz: number): [number, number, number] => {
        const [ox, oz] = rot(lx, lz, yaw);
        return [x + ox, y + h, z + oz];
      };
      if (w.drawn) {
        // Two posts of palm trunk beside the well, a beam, and the wheel over its middle.
        for (const s of [-1, 1]) out.add('wood', pole(at(s * (r + 0.5), -0.3, 0), at(s * (r + 0.36), FRAME + 0.15, 0), 0.13, 0.1, TRUNK, 7));
        out.add('wood', pole(at(-r - 0.7, FRAME, 0), at(r + 0.7, FRAME, 0), 0.075, 0.075, WOOD, 7));
        if (level !== 'low') {
          const [cx, cy, cz] = at(0, FRAME, 0);
          const wheel = new LatheGeometry([[0.05, -0.06], [0.2, -0.06], [0.16, 0], [0.2, 0.06], [0.05, 0.06]].map(([a, b]) => new Vector2(a, b)), 14);
          wheel.rotateZ(Math.PI / 2).rotateY(yaw).translate(cx, cy, cz);
          out.add('wood', paint(wheel, WOOD));
        }
        // The trough into which the skins are emptied, and its channel.
        const [tx, , tz] = at(r + 1.7, 0, 0.2);
        const ty = terrainHeight(tx, tz);
        const b = 0.16;
        for (const [ox, oz, sw, sd] of [[-0.55, 0, b, 1.9], [0.55, 0, b, 1.9], [0, -0.95, 1.26, b], [0, 0.95, 1.26, b]]) {
          const [qx, qz] = rot(ox, oz, yaw);
          out.add('adobe', box(sw, 0.5, sd, tx + qx, ty - 0.08, tz + qz, yaw, EARTH[0]));
        }
        out.add('dark', box(1, 0.04, 1.8, tx, ty + 0.26, tz, yaw, hex(0x1b2420)));
      } else if (level !== 'low') {
        const [jx, , jz] = at(-r - 0.7, 0, 0.2);
        out.add('clay', jar(1, jx, terrainHeight(jx, jz) - 0.03, jz, 0.7, rng() * 6, pick(CLAY), 10), 'fine');
        const [kx, , kz] = at(-r - 0.75, 0, -0.5);
        out.add('clay', jar(0, kx, terrainHeight(kx, kz) - 0.03, kz, 0.6, rng() * 6, pick(CLAY), 10), 'fine');
      }
    },
  };
}

/** A stall: a roof of palm fronds or cloth on poles, with goods on mats beneath. */
function stall(x: number, z: number, yaw: number, w: number, d: number, seed: number): Thing {
  return {
    x,
    z,
    make: (out, level) => {
      const rng = mulberry32(seed);
      const pick = wrap(rng);
      const at = (lx: number, lz: number, h: number): [number, number, number] => {
        const [ox, oz] = rot(lx, lz, yaw);
        return [x + ox, terrainHeight(x + ox, z + oz) + h, z + oz];
      };
      out.at(x, z, terrainHeight(x, z));
      const hs = [2, 2.05, 2.3, 2.25].map((h) => h + (rng() - 0.5) * 0.12);
      const cs = [at(-w / 2, d / 2, hs[0]), at(w / 2, d / 2, hs[1]), at(w / 2, -d / 2, hs[2]), at(-w / 2, -d / 2, hs[3])];
      const feet = [at(-w / 2, d / 2, -0.2), at(w / 2, d / 2, -0.2), at(w / 2, -d / 2, -0.2), at(-w / 2, -d / 2, -0.2)];
      cs.forEach((c, i) => out.add('wood', pole(feet[i], c, 0.06, 0.045, TRUNK, 6)));
      if (rng() < 0.55) out.add('cloth', awning(cs, 0.22, 0.18, pick(CLOTH), rng() * 80));
      else thatch(out, cs, rng, level);
      if (level === 'low') return;
      const [mx, my, mz] = at(0, 0, 0.02);
      out.add('cloth', box(w - 0.5, 0.03, d - 0.5, mx, my, mz, yaw, FROND.clone().multiplyScalar(0.8)), 'fine');
      for (let i = 0; i < 8; i++) {
        const [gx, gy, gz] = at((rng() - 0.5) * (w - 0.7), (rng() - 0.5) * (d - 0.6), 0.02);
        const kind = rng();
        if (kind < 0.24) out.add('cloth', sack(gx, gy, gz, 0.55 + rng() * 0.25, pick(CLOTH)), 'fine');
        else if (kind < 0.42) out.add('clay', jar(Math.floor(rng() * 3), gx, gy, gz, 0.45 + rng() * 0.4, rng() * 6, pick(CLAY), 9), 'fine');
        else if (kind < 0.76) {
          // Dates in baskets of plaited fronds.
          out.add('clay', basket(gx, gy, gz, 0.3, 0.3, FROND), 'fine');
          out.add('clay', heap(gx, gy + 0.2, gz, 0.27, 0.17, pick(GOODS)), 'fine');
        } else out.add('clay', heap(gx, gy + 0.01, gz, 0.42, 0.22, pick(GOODS)), 'fine');
      }
    },
  };
}

/** Dry palm fronds laid over a frame of four corners. */
function thatch(out: PieceCollector, c: ReadonlyArray<[number, number, number]>, rng: () => number, level: QualityLevel): void {
  const lerp3 = (a: readonly number[], b: readonly number[], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const n = level === 'low' ? 1 : Math.max(4, Math.round(Math.hypot(c[1][0] - c[0][0], c[1][2] - c[0][2]) / 0.34));
  const p: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k < n; k++) {
    const [t0, t1] = [(k - 0.35) / n, (k + 1.35) / n];
    const lift = 0.05 + 0.05 * (k % 2) + rng() * 0.05;
    const over = 0.12 + rng() * 0.3;
    const [a, b] = [lerp3(c[0], c[1], t0), lerp3(c[0], c[1], t1)];
    const [e, f] = [lerp3(c[3], c[2], t0), lerp3(c[3], c[2], t1)];
    const out0 = (q: [number, number, number], r: [number, number, number], s: number): [number, number, number] => [q[0] + (q[0] - r[0]) * s, q[1] + lift + (q[1] - r[1]) * s, q[2] + (q[2] - r[2]) * s];
    const o = p.length / 3;
    p.push(...out0(a, e, over), ...out0(b, f, over), ...out0(f, b, over * 0.5), ...out0(e, a, over * 0.5));
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  out.add('cloth', paint(g, FROND.clone().multiplyScalar(0.72 + rng() * 0.2)));
}

/** What is left of an old house on the drying floor: walls from point to point, and their height. */
const RUIN = [[7, 5.5, 14, 5.5, 1.3], [14, 5.5, 14, 11.5, 0.9], [7, 5.5, 7, 8.2, 0.55], [10.2, 11.5, 14, 11.5, 0.45]] as const;

/** A strip of wall as something that stands in the way. */
export function solidWall(a: readonly [number, number], b: readonly [number, number], thick: number, h: number): Obstacle {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  return { kind: 'box', x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, halfX: Math.hypot(dx, dz) / 2 + 0.15, halfZ: thick / 2 + 0.04, yaw: Math.atan2(-dz, dx), top: Math.max(terrainHeight(...a), terrainHeight(...b)) + h + 0.1 };
}

function mirbad(solids: Obstacle[]): Thing[] {
  const { x, z, yaw, half } = DRYING_FLOOR;
  const at = (lx: number, lz: number): [number, number] => toWorld({ x, z, rot: yaw }, lx, lz);
  const [hx, hz] = half;
  const things: Thing[] = [];
  // A low old wall, fallen in places.
  const parts: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [-hx, -hz, -5, -hz, 0.7], [1, -hz, hx, -hz, 0.55], [hx, -hz, hx, -3, 0.7], [hx, 5, hx, hz, 0.35], [-hx, hz, -8, hz, 0.45], [-hx, hz, -hx, 2, 0.75], [-hx, -2, -hx, -hz, 0.6],
  ];
  for (const [ax, az, bx, bz, h] of parts) {
    const [a, b] = [at(ax, az), at(bx, bz)];
    things.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, make: (out, level) => wall(out, a, b, h, 0.42, EARTH[1], level) });
    solids.push(solidWall(a, b, 0.42, h));
  }
  // The same places as below: the ruin, the mats and the graves, and the trunks that have been cut.
  for (const [ax, az, bx, bz, h] of RUIN) solids.push(solidWall(at(ax, az), at(bx, bz), 0.5, h));
  const put = (lx: number, lz: number, halfX: number, halfZ: number, up: number, more: { flat?: true; turn?: number } = {}): void => {
    const [px, pz] = at(lx, lz);
    solids.push({ kind: 'box', x: px, z: pz, halfX, halfZ, yaw: yaw + (more.turn ?? 0), top: terrainHeight(px, pz) + up, ...(more.flat ? { flat: true } : {}) });
  };
  for (let i = 0; i < 9; i++) {
    put(1.8 + (i % 3) * 4.2, -9.25 + Math.floor(i / 3) * 3.6, 2, 1.55, 0.3, { flat: true });
    put(-14.25 + (i % 3) * 2.3, 4.2 + Math.floor(i / 3) * 3.3, 0.72, 1.4, 0.7);
  }
  put(-13, -10, 1.95, 0.36, 0.4, { turn: 0.3 });
  for (const i of [1, 3, 5, 7]) {
    const [bx, bz] = at(3 + (i % 3) * 4.2, -8.2 + Math.floor(i / 3) * 3.6);
    solids.push({ kind: 'circle', x: bx, z: bz, r: 0.36, top: terrainHeight(bx, bz) + 0.4 });
  }
  things.push({
    x,
    z,
    make: (out, level) => {
      const rng = mulberry32(428);
      const pick = wrap(rng);
      out.at(x, z, terrainHeight(x, z));
      const put = (lx: number, lz: number): [number, number, number] => {
        const [px, pz] = at(lx, lz);
        return [px, terrainHeight(px, pz), pz];
      };
      // Dates spread on mats of plaited fronds to dry in the sun.
      for (let i = 0; i < 9; i++) {
        const [px, py, pz] = put(1.5 + (i % 3) * 4.2 + rng() * 0.6, -9.5 + Math.floor(i / 3) * 3.6 + rng() * 0.5);
        const turn = yaw + (rng() - 0.5) * 0.12;
        out.add('cloth', box(3.3, 0.05, 2.5, px, py + 0.02, pz, turn, FROND.clone().multiplyScalar(0.85 + rng() * 0.3)));
        out.add('clay', box(2.7, 0.05, 1.9, px, py + 0.06, pz, turn, pick(GOODS)));
        if (level === 'low') continue;
        const [bx, by, bz] = put(3 + (i % 3) * 4.2, -8.2 + Math.floor(i / 3) * 3.6);
        if (i % 2) out.add('clay', basket(bx, by, bz, 0.34, 0.34, FROND), 'fine');
      }
      // Old graves: low mounds with a rough stone at the head.
      for (let i = 0; i < 9; i++) {
        const [px, py, pz] = put(-14.5 + (i % 3) * 2.3 + rng() * 0.5, 4 + Math.floor(i / 3) * 3.3 + rng() * 0.6);
        out.add('adobe', mud({ w: 0.8, d: 1.95, step: level === 'low' ? 9 : 0.6, radius: 0.3, wobble: 0.06, rings: [[0, 0], [0.12, 0.2], [0.3, 0.27]] }, px, py - 0.06, pz, yaw + (rng() - 0.5) * 0.3, EARTH[i % 3]));
        out.add('stone', box(0.34, 0.42 + rng() * 0.2, 0.13, px - Math.sin(yaw) * 0.95, py - 0.1, pz - Math.cos(yaw) * 0.95, yaw + (rng() - 0.5) * 0.3, pick(STONE)));
      }
      // What is left of an old house.
      for (const [ax, az, bx, bz, h] of RUIN) wall(out, at(ax, az), at(bx, bz), h, 0.5, EARTH[0], level);
      for (let i = 0; i < (level === 'low' ? 6 : 26); i++) {
        const [px, py, pz] = put(7 + rng() * 7.5, 5 + rng() * 7.5);
        out.add('adobe', box(0.2 + rng() * 0.5, 0.12 + rng() * 0.25, 0.2 + rng() * 0.3, px, py - 0.03, pz, rng() * 6, pick(EARTH)), i > 8 ? 'fine' : 'main');
      }
      // Trunks of palms that have been cut.
      if (level !== 'low') {
        const [lx, ly, lz] = put(-13, -10);
        for (const g of logs(lx, ly, lz, yaw + 0.3, 2, 3.4, TRUNK, rng)) out.add('wood', g, 'fine');
      }
    },
  });
  return things;
}

function saqifa(solids: Obstacle[]): Thing[] {
  const [x, z] = SAQIFA;
  const [w, d, yaw] = [13, 7, 0.35];
  const at = (lx: number, lz: number, h: number): [number, number, number] => {
    const [ox, oz] = rot(lx, lz, yaw);
    return [x + ox, terrainHeight(x, z) + h, z + oz];
  };
  const two = (lx: number, lz: number): [number, number] => {
    const p = at(lx, lz, 0);
    return [p[0], p[2]];
  };
  const g = terrainHeight(x, z);
  solids.push(solidWall(two(-w / 2, -d / 2), two(w / 2, -d / 2), 0.5, 3.3));
  for (const s of [-1, 1]) {
    solids.push(solidWall(two((s * w) / 2, -d / 2), two((s * w) / 2, d * 0.18), 0.5, 3.3));
    const [bx, bz] = two(s * 3, -d / 2 + 0.6);
    solids.push({ kind: 'box', x: bx, z: bz, halfX: 2.5, halfZ: 0.32, yaw, top: g + 0.55 });
  }
  for (let i = 0; i <= 4; i++) {
    for (const k of [0, d / 2]) {
      const [px, pz] = two(-w / 2 + 0.4 + (i * (w - 0.8)) / 4, k);
      solids.push({ kind: 'circle', x: px, z: pz, r: 0.17, top: g + 3.2 });
    }
  }
  const [rx, rz] = two(0, 0.2);
  solids.push({ kind: 'box', x: rx, z: rz, halfX: w / 2 + 0.35, halfZ: d / 2 + 0.6, yaw, from: g + 2.6, top: g + 3.25 });
  return [
    { x, z, make: (out, level) => {
      const rng = mulberry32(90);
      out.at(x, z, terrainHeight(x, z));
      // Open to the south, walls behind and at the ends, a roof of fronds and earth on palm trunks.
      wall(out, two(-w / 2, -d / 2), two(w / 2, -d / 2), 2.7, 0.5, EARTH[2], level);
      for (const s of [-1, 1]) wall(out, two((s * w) / 2, -d / 2), two((s * w) / 2, d * 0.18), 2.7, 0.5, EARTH[2], level);
      for (let i = 0; i <= 4; i++) for (const k of [0, 1]) out.add('wood', pole(at(-w / 2 + 0.4 + (i * (w - 0.8)) / 4, k ? d / 2 : 0, -0.3), at(-w / 2 + 0.4 + (i * (w - 0.8)) / 4, k ? d / 2 : 0, 2.75), 0.15, 0.12, TRUNK, 8));
      for (const k of [0, d / 2]) out.add('wood', pole(at(-w / 2 - 0.2, k, 2.78), at(w / 2 + 0.2, k, 2.78), 0.12, 0.12, WOOD, 7));
      if (level !== 'low') for (let i = 0; i < 24; i++) out.add('wood', pole(at(-w / 2 + (i * w) / 23, -d / 2, 2.92), at(-w / 2 + (i * w) / 23, d / 2 + 0.4 + rng() * 0.2, 2.9), 0.05, 0.045, WOOD, 5), 'fine');
      const c = at(0, 0.2, 2.96);
      out.add('cloth', mud({ w: w + 0.6, d: d + 0.8, radius: 0.12, wobble: 0.05, ragged: 0.05, step: level === 'low' ? 9 : 0.9, rings: [[0, 0], [0.02, 0.12], [0.16, 0.2]] }, ...c, yaw, FROND.clone().multiplyScalar(0.66)));
      for (const s of [-1, 1]) {
        const b = at(s * 3, -d / 2 + 0.6, 0);
        out.add('adobe', mud({ w: 5, d: 0.6, radius: 0.08, wobble: 0.03, step: 2, rings: blockRings(0, 0.48, 0.02, 0.06) }, b[0], b[1] - 0.05, b[2], yaw, EARTH[2]), 'fine');
      }
    } },
  ];
}

interface Span {
  /** Its northern and southern end, and the height of its floor. */
  n: number;
  s: number;
  top: number;
}
let span: Span | null = null;

/** The bridge crosses from bank to bank, straight over the bed. */
function bridgeSpan(): Span {
  if (span) return span;
  const { x, z } = BRIDGE;
  let [n, s] = [0, 0];
  while (n < 60 && bedAt(x, z - n) < 5) n++;
  while (s < 60 && bedAt(x, z + s) < 5) s++;
  return (span = { n: z - n, s: z + s, top: Math.max(terrainHeight(x, z - n), terrainHeight(x, z + s)) + 0.3 });
}

/** Height of the floor of the bridge at a point; far below the ground beside it. */
export function bridgeFloor(x: number, z: number): number {
  if (Math.abs(x - BRIDGE.x) > 1.6 || Math.abs(z - BRIDGE.z) > 64) return -1e4;
  const { n, s, top } = bridgeSpan();
  // Ramps of earth lead up to it.
  const past = Math.max(n - z, z - s, 0);
  return past > 6 ? -1e4 : top + 0.32 - past * 0.12;
}

function bridge(solids: Obstacle[]): Thing[] {
  const { x, z } = BRIDGE;
  // Nobody of the town steps over its edge.
  const { n: north, s: south, top: deck } = bridgeSpan();
  for (const k of [-1, 1]) solids.push({ kind: 'box', x: x + k * 1.75, z: (north + south) / 2, halfX: 0.15, halfZ: (south - north) / 2 + 5, yaw: 0, top: deck + 0.5, flat: true });
  return [
    { x, z, make: (out, level) => {
      out.at(x, z, terrainHeight(x, z));
      const { n, s, top } = bridgeSpan();
      const len = s - n;
      const mid = (n + s) / 2;
      for (let i = 0; i <= 4; i++) {
        const pz = mid - len / 2 + (i * len) / 4;
        const g = Math.min(terrainHeight(x, pz), top - 0.4);
        out.add('masonry', mud({ w: 3.4, d: i % 4 === 0 ? 2.2 : 1.5, step: level === 'low' ? 9 : 0.8, radius: 0.3, wobble: 0.05, rings: blockRings(0, top - g + 0.7, 0.06, 0.1) }, x, g - 0.8, pz, 0, BASALT[i % 3]));
      }
      for (let i = -3; i <= 3; i++) out.add('wood', pole([x + i * 0.44, top + 0.08, mid - len / 2 - 0.6], [x + i * 0.44, top + 0.06, mid + len / 2 + 0.6], 0.17, 0.16, TRUNK, 7));
      out.add('adobe', mud({ w: 3, d: len + 2.4, step: level === 'low' ? 9 : 1, radius: 0.2, wobble: 0.06, rings: [[0, 0], [0.04, 0.14], [0.2, 0.17]] }, x, top + 0.18, mid, 0, EARTH[0]));
    } },
  ];
}

/** What is left of a house that was torn down: stumps of its walls, some corners higher, and rubble. */
function ruin(b: Building, solids: Obstacle[]): Thing {
  const rng = mulberry32(Math.floor(b.seed * 1e9) + 59);
  const at = (lx: number, lz: number): [number, number] => toWorld(b, lx, lz);
  const [w, d] = [b.w / 2 - 0.2, b.d / 2 - 0.2];
  const corners = [[-w, -d], [w, -d], [w, d], [-w, d]] as const;
  const parts: Array<{ a: [number, number]; b: [number, number]; h: number }> = [];
  for (let s = 0; s < 4; s++) {
    const [p, q] = [corners[s], corners[(s + 1) % 4]];
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.6));
    for (let i = 0; i < n; i++) {
      // Fallen in places, and open where the door was.
      if (rng() < 0.24 || (s === b.doorSide && i === n >> 1)) continue;
      const on = (t: number): [number, number] => at(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t);
      parts.push({ a: on(i / n), b: on((i + 1) / n), h: i === 0 || i === n - 1 ? 0.9 + rng() * 1.1 : 0.3 + rng() * 0.8 });
    }
  }
  for (const p of parts) solids.push(solidWall(p.a, p.b, 0.46, p.h));
  const tint = EARTH[Math.floor(b.seed * 3) % 3];
  return { x: b.x, z: b.z, make: (out, level) => {
    const r = mulberry32(Math.floor(b.seed * 1e9) + 61);
    for (const p of parts) wall(out, p.a, p.b, p.h, 0.46, tint, level);
    out.at(b.x, b.z, terrainHeight(b.x, b.z));
    // Heaps of fallen mud brick within.
    for (let i = 0; i < (level === 'low' ? 5 : 22); i++) {
      const [x, z] = at((r() * 2 - 1) * (w - 0.3), (r() * 2 - 1) * (d - 0.3));
      out.add('adobe', box(0.2 + r() * 0.5, 0.1 + r() * 0.2, 0.18 + r() * 0.3, x, terrainHeight(x, z) - 0.03, z, r() * 6, EARTH[i % 3]), i > 6 ? 'fine' : 'main');
    }
  } };
}

/**
 * The graves of al-Baqi': low mounds without any name, each with a rough stone at the
 * head, as the Prophet set one for Uthman ibn Maz'un (Sunan Abi Dawud 3206). They lie from
 * west to east, for the dead are laid on their right side, facing Makkah in the south.
 */
export function gravesOf(): Array<{ x: number; z: number; yaw: number }> {
  const rng = mulberry32(3206);
  const out: Array<{ x: number; z: number; yaw: number }> = [];
  for (let row = 0; row < 15; row++) {
    for (let i = 0; i < 19; i++) {
      const [x, z] = [BAQI.x - 74 + i * 4 + (row % 2) * 1.7 + rng() * 0.8, BAQI.z - 24 + row * 3.2 + rng() * 0.7];
      // They began in one place and spread from it.
      const far = Math.hypot((x - BAQI.x + 40) / 36, (z - BAQI.z) / 23);
      if (rng() < 0.12 + 0.75 * far * far || laneEdge(x, z) < 2.6) continue;
      out.push({ x, z, yaw: (rng() - 0.5) * 0.14 });
    }
  }
  return out;
}

function baqi(solids: Obstacle[]): Thing[] {
  const by = new Map<string, Array<{ x: number; z: number; yaw: number }>>();
  for (const g of gravesOf()) {
    solids.push({ kind: 'box', x: g.x, z: g.z, halfX: 1.3, halfZ: 0.45, yaw: g.yaw, top: terrainHeight(g.x, g.z) + 0.55 });
    const key = `${Math.floor(g.x / 24)}:${Math.floor(g.z / 24)}`;
    const at = by.get(key);
    if (at) at.push(g);
    else by.set(key, [g]);
  }
  return [...by.values()].map((list) => {
    const mid = (k: 'x' | 'z'): number => list.reduce((s, g) => s + g[k], 0) / list.length;
    const [x, z] = [mid('x'), mid('z')];
    return { x, z, make: (out, level) => {
      const rng = mulberry32(Math.floor(x * 31 + z * 17) + 5000);
      out.at(x, z, terrainHeight(x, z));
      list.forEach((g, i) => {
        const y = terrainHeight(g.x, g.z);
        out.add('adobe', mud({ w: 1.95, d: 0.8, step: level === 'low' ? 9 : 0.6, radius: 0.3, wobble: 0.06, rings: [[0, 0], [0.12, 0.2], [0.3, 0.27]] }, g.x + 0.12, y - 0.07, g.z, g.yaw, EARTH[i % 3]));
        const [hx, hz] = [g.x - Math.cos(g.yaw) * 1.12, g.z + Math.sin(g.yaw) * 1.12];
        out.add('stone', box(0.15 + rng() * 0.06, 0.5 + rng() * 0.16, 0.3 + rng() * 0.12, hx, terrainHeight(hx, hz) - 0.12, hz, g.yaw + (rng() - 0.5) * 0.3, STONE[Math.floor(rng() * 3)]));
      });
    } };
  });
}

/** Rows of stones that lay ready on the bank of the trench, on the side of the defenders. */
function trenchStones(solids: Obstacle[]): Thing[] {
  const rng = mulberry32(627);
  const things: Thing[] = [];
  for (const line of TRENCH) {
    const p = curve(line, 14, 5);
    for (let i = 1; i < p.length - 1; i++) {
      const [dx, dz] = [p[i + 1][0] - p[i - 1][0], p[i + 1][1] - p[i - 1][1]];
      const l = Math.hypot(dx, dz) || 1;
      // To the left of the line, as the bank.
      const off = BANK.mid + 0.4 + rng() * 1.1;
      const [x, z] = [p[i][0] + (dz / l) * off, p[i][1] - (dx / l) * off];
      if (rng() < 0.3 || dugAt(x, z) < 0.8 || laneEdge(x, z) < 3) continue;
      const [yaw, w, h, seed] = [Math.atan2(-dz, dx), 1.3 + rng() * 1.6, 0.34 + rng() * 0.24, Math.floor(rng() * 1e6)];
      solids.push({ kind: 'box', x, z, halfX: w / 2 + 0.1, halfZ: 0.42, yaw, top: terrainHeight(x, z) + h + 0.1 });
      things.push({ x, z, make: (out, level) => {
        const r = mulberry32(seed);
        out.at(x, z, terrainHeight(x, z));
        const n = level === 'low' ? 4 : 13;
        for (let k = 0; k < n; k++) {
          const [lx, lz, up] = [(r() - 0.5) * (w - 0.3), (r() - 0.5) * 0.5, k < n * 0.6 ? 0 : h * 0.45];
          const [ox, oz] = rot(lx * (up ? 0.7 : 1), lz * (up ? 0.5 : 1), yaw);
          const s = 0.24 + r() * 0.24;
          out.add('stone', cobble(s, x + ox, terrainHeight(x + ox, z + oz) - 0.05 + up, z + oz, r() * TAU, BASALT[k % 3]), k > 5 ? 'fine' : 'main');
        }
      } });
    }
  }
  return things;
}

/** Everything of the plan that is not a building. */
export function thingsOf(plan: Plan): Things {
  const things: Thing[] = [];
  const obstacles: Obstacle[] = [];
  const wells: WellSite[] = [];
  const stalls: Things['stalls'] = [];
  const rng = mulberry32(6002);
  for (const g of plan.gardens) {
    const at = (lx: number, lz: number): [number, number] => toWorld({ x: g.x, z: g.z, rot: g.yaw }, lx, lz);
    const [w, d] = [g.w / 2, g.d / 2];
    const h = 1.35 + g.seed * 0.6;
    const tint = EARTH[Math.floor(g.seed * 3)].clone().multiplyScalar(0.92 + ((g.seed * 7) % 1) * 0.16);
    const corners = [at(-w, -d), at(w, -d), at(w, d), at(-w, d)];
    for (let s = 0; s < 4; s++) {
      const [a, b] = [corners[s], corners[(s + 1) % 4]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // The gate is a gap in the middle of its side.
      const gap = 1.5 / len;
      const parts = s === g.gate ? [[0, 0.5 - gap], [0.5 + gap, 1]] : [[0, 1]];
      for (const [p, q] of parts) {
        const n = Math.max(1, Math.round(((q - p) * len) / 13));
        const on = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        for (let i = 0; i < n; i++) {
          const [e, f] = [on(p + ((q - p) * i) / n), on(p + ((q - p) * (i + 1)) / n)];
          things.push({ x: (e[0] + f[0]) / 2, z: (e[1] + f[1]) / 2, make: (out, level) => wall(out, e, f, h, 0.46, tint, level) });
          obstacles.push(solidWall(e, f, 0.46, h));
        }
      }
    }
    // Low banks that hold the water around the palms.
    const [c, step] = [Math.floor((g.d - 14) / 11), 11];
    for (let i = 0; i < c; i++) {
      const lz = -((c - 1) * step) / 2 + i * step + 2.6;
      const [mx, mz] = at(0, lz);
      things.push({ x: mx, z: mz, make: (out, level) => {
        if (level === 'low') return;
        out.at(mx, mz, terrainHeight(mx, mz));
        const n = 4;
        for (let k = 0; k < n; k++) {
          const lx = -w + 6 + ((k + 0.5) * (g.w - 12)) / n;
          const [px, pz] = at(lx, lz);
          out.add('adobe', mud({ w: (g.w - 12) / n + 0.3, d: 0.7, step: 3, radius: 0.2, wobble: 0.08, rings: [[0, 0], [0.12, 0.2], [0.24, 0.26]] }, px, terrainHeight(px, pz) - 0.1, pz, g.yaw, hex(0x7f6647)), 'fine');
        }
      } });
    }
    if (g.well) {
      const [x, z] = at(...g.well);
      wells.push({ x, z, y: terrainHeight(x, z), yaw: g.yaw + (g.well[1] > 0 ? Math.PI : 0), r: 1.15 + g.seed * 0.5, drawn: true });
    }
  }
  // The wells of named gardens were just built with their gardens.
  for (const w of WELLS) if (!w.garden) wells.push({ x: w.x, z: w.z, y: terrainHeight(w.x, w.z), yaw: (w.x * 0.7 + w.z) % 6, r: w.id === 'ruma' || w.id === 'aris' ? 1.9 : 1.5, drawn: false });
  for (const s of SETTLEMENTS) if (s.id !== 'malik') wells.push({ x: s.x + 4.5, z: s.z - 3.5, y: terrainHeight(s.x + 4.5, s.z - 3.5), yaw: s.x % 6, r: 1.1, drawn: false });
  wells.forEach((w, i) => {
    things.push(wellThing(w, 700 + i));
    const at = (lx: number, lz: number): { x: number; z: number } => {
      const [ox, oz] = rot(lx, lz, w.yaw);
      return { x: w.x + ox, z: w.z + oz };
    };
    obstacles.push({ kind: 'circle', x: w.x, z: w.z, r: w.r + 0.45, top: w.y + 0.65 });
    if (w.drawn) {
      for (const s of [-1, 1]) obstacles.push({ kind: 'circle', ...at(s * (w.r + 0.45), 0), r: 0.2, top: w.y + FRAME + 0.2 });
      obstacles.push({ kind: 'box', ...at(0, 0), halfX: w.r + 0.75, halfZ: 0.25, yaw: w.yaw, from: w.y + FRAME - 0.25, top: w.y + FRAME + 0.3 });
      obstacles.push({ kind: 'box', ...at(w.r + 1.7, 0.2), halfX: 0.68, halfZ: 1.06, yaw: w.yaw, top: w.y + 0.6 });
    } else obstacles.push({ kind: 'box', ...at(-w.r - 0.72, -0.15), halfX: 0.26, halfZ: 0.62, yaw: w.yaw, top: w.y + 0.75 });
  });

  markets().forEach((m, k) => {
    const n = Math.ceil(Math.sqrt(m.stalls * 1.4));
    const turn = 0.4 + k * 0.7;
    for (let i = 0; i < m.stalls; i++) {
      // Two and two with their backs together, and lanes between.
      const row = Math.floor(i / n);
      const [lx, lz] = [((i % n) - (n - 1) / 2) * 5.2 + (rng() - 0.5), (row - (Math.ceil(m.stalls / n) - 1) / 2) * 7.4 + (rng() - 0.5)];
      const [x, z] = toWorld({ x: m.x, z: m.z, rot: turn }, lx, lz);
      const yaw = turn + (row % 2 ? Math.PI : 0) + (rng() - 0.5) * 0.24;
      const [w, d] = [2.9 + rng() * 1.1, 2.1 + rng() * 0.6];
      things.push(stall(x, z, yaw, w, d, 40 + k * 100 + i));
      stalls.push({ x, z, yaw, d });
      const g = terrainHeight(x, z);
      obstacles.push({ kind: 'box', x, z, halfX: w / 2 + 0.1, halfZ: d / 2 + 0.1, yaw, top: g + 2.6 });
      // The fronds of its roof reach out over whoever stands before it.
      obstacles.push({ kind: 'box', x, z, halfX: w / 2 + 0.2, halfZ: d * 0.95, yaw, from: g + 1.96, top: g + 3 });
    }
  });

  // On the drying floor the mosque was built.
  if (era() === 'before') things.push(...mirbad(obstacles));
  else things.push(...mosque(obstacles), ...plan.ruins.map((b) => ruin(b, obstacles)), ...baqi(obstacles), ...trenchStones(obstacles));
  things.push(...saqifa(obstacles), ...bridge(obstacles));
  return { things, obstacles, wells, stalls };
}

/**
 * The Prophet's Mosque after it had been enlarged, following the return from Khaybar, with
 * the rooms of his family beside it, piece by piece and at true size: brick on a footing of
 * stone, trunks of palms for columns, over them beams and split rafters, ribs across, fronds
 * and a little mud, so that light, and in winter rain, falls through (Sahih al-Bukhari 446,
 * 669, 2018). The court is open and the floor is earth.
 *
 * What is known and what is reconstructed is told in map/mosque.ts and in the README. There
 * is no niche, no minaret and no dome, for none was built in his time, and no lamp is lit.
 * Nobody is shown, the rooms are closed with curtains, and nothing in them is made.
 */
import { BufferGeometry, Color, Float32BufferAttribute, LatheGeometry, Matrix4, SphereGeometry, Vector2 } from 'three';
import { basket, box, jar, mud, paint } from '../../build/kit';
import { Sheaf } from '../../build/sheaf';
import type { SurfaceKind } from '../../build/surfaces';
import { TAU, mulberry32 } from '../../core/math';
import { worldNoise } from '../../core/simplex';
import type { Obstacle, QualityLevel } from '../../core/types';
import { COLUMNS, COLUMN_R, CURTAIN, DOOR, DOORS, EAVES, FLOOR, HALF, LINE, PULPIT, ROOMS, ROWS, SITE, SUFFA, WALL, beamTop, onSite, type Room } from '../map/mosque';
import type { PieceCollector, Tier } from './pieces';
import type { Thing } from './things';

const hex = (h: number): Color => new Color().setHex(h);
const BRICK = hex(0xa89072);
const EARTH = [0x9c8262, 0x8f7759, 0xa98f6e].map(hex);
const FOOTING = hex(0x94846f);
const STONE = [0xa48f74, 0x998569, 0xb09a7e].map(hex);
const TRUNK = [0xb09a7c, 0xa08b6e, 0xbba688].map(hex);
const SPLIT = [0xa08258, 0x8c7049, 0xad9166, 0x7f6644].map(hex);
const RIB = [0xbea26e, 0xa88d5c, 0xcdb27c].map(hex);
const FROND = [0xbba36c, 0xa8925f, 0x937e54, 0xc9b27c, 0x85734f].map(hex);
/** The mud on the roof, washed thin by rain. */
const DUST = hex(0xb7a180);
const TAMARISK = [0xa07c57, 0x94714e, 0xac8862].map(hex);
const HAIR = [0x453a31, 0x4c4037, 0x3d342c].map(hex);
/** The same, bleached by years of sun. */
const WORN_HAIR = [0x5d4e41, 0x4f4238, 0x6a5a4a].map(hex);
const ROPE = hex(0x9b8255);
/** Mats plaited from palm leaves. */
const MAT = hex(0xc0ab84);
const CLAY = [0xa8764e, 0xb48a63, 0x8f6445].map(hex);
const DATE = [0x6b3516, 0x4f2712, 0x84481d].map(hex);

/** From the mosque's own axes into the world. */
const PLACED = new Matrix4().makeRotationY(SITE.rot).setPosition(SITE.x, FLOOR, SITE.z);

interface Opening {
  /** Its middle along the wall. */
  at: number;
  w: number;
  h: number;
}

interface Wall {
  a: readonly [number, number];
  b: readonly [number, number];
  thick: number;
  y0: number;
  y1: number;
  openings?: readonly Opening[];
  /** How far its faces wander, and its top. */
  rough: number;
  ragged: number;
  step: number;
  color: Color;
}

/** A long wall with openings: two faces laid by hand, the cheeks of the openings, and a worn top. */
function wallOf(o: Wall): BufferGeometry {
  const { a, b, thick, y0, y1, openings = [], rough, ragged, step } = o;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [nx, nz] = [-uz, ux];
  const breaks = (from: number, to: number, fixed: number[], every: number): number[] => {
    const all = [...new Set([from, to, ...fixed.filter((v) => v > from && v < to)])].sort((p, q) => p - q);
    return all.flatMap((v, i) => {
      if (i === all.length - 1) return [v];
      const n = Math.max(1, Math.round((all[i + 1] - v) / every));
      return Array.from({ length: n }, (_, k) => v + ((all[i + 1] - v) * k) / n);
    });
  };
  const us = breaks(0, len, openings.flatMap((q) => [q.at - q.w / 2, q.at + q.w / 2]), step);
  const vs = breaks(y0, y1 - 0.07, openings.map((q) => q.h), step * 0.8);
  const seed = a[0] * 1.7 + a[1] * 0.9;
  const open = (u: number, v: number): boolean => openings.some((q) => Math.abs(u - q.at) < q.w / 2 && v < q.h);
  const crest = (u: number): number => ragged * worldNoise.noise(u * 0.9 + seed, 7.7) + ragged * 0.6 * worldNoise.noise(u * 3.1 + seed, 2.2);
  const point = (u: number, v: number, side: number, inset = 0): [number, number, number] => {
    const high = (v - y0) / (y1 - y0);
    const off = thick / 2 - inset - 0.035 * high + rough * worldNoise.noise(u * 0.55 + seed, v * 0.8 + side * 19) + rough * 0.5 * worldNoise.noise(u * 1.9 + seed, v * 2.3 + side * 31);
    return [a[0] + ux * u + nx * off * side, v + crest(u) * Math.max(0, high) ** 3, a[1] + uz * u + nz * off * side];
  };
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  /** `out`: roughly where the surface looks. */
  const quad = (p: Array<[number, number, number]>, at: Array<[number, number]>, i: number[], out: readonly [number, number, number]): void => {
    if (!i.length) for (let k = 0; k < p.length; k++) {
      i.push(pos.length / 3);
      pos.push(...p[k]);
      uv.push(...at[k]);
    }
    const e = [0, 1, 2].map((k) => pos[i[1] * 3 + k] - pos[i[0] * 3 + k]);
    const f = [0, 1, 2].map((k) => pos[i[2] * 3 + k] - pos[i[0] * 3 + k]);
    const looks = (e[1] * f[2] - e[2] * f[1]) * out[0] + (e[2] * f[0] - e[0] * f[2]) * out[1] + (e[0] * f[1] - e[1] * f[0]) * out[2];
    if (looks > 0) idx.push(i[0], i[1], i[2], i[0], i[2], i[3]);
    else idx.push(i[0], i[2], i[1], i[0], i[3], i[2]);
  };
  const rows = [...vs, y1];
  for (const side of [1, -1]) {
    const m = us.length;
    const start = pos.length / 3;
    for (const v of rows) for (const u of us) {
      pos.push(...point(u, v, side, v === y1 ? 0.06 : 0));
      uv.push(u + seed, v);
    }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < m - 1; i++) {
      if (open((us[i] + us[i + 1]) / 2, (rows[j] + rows[j + 1]) / 2)) continue;
      const p = start + j * m + i;
      quad([], [], [p, p + 1, p + m + 1, p + m], [nx * side, 0, nz * side]);
    }
  }
  for (let i = 0; i < us.length - 1; i++) if (!open((us[i] + us[i + 1]) / 2, y1 - 1e-3)) quad([point(us[i], y1, 1, 0.06), point(us[i + 1], y1, 1, 0.06), point(us[i + 1], y1, -1, 0.06), point(us[i], y1, -1, 0.06)], [[us[i], 0], [us[i + 1], 0], [us[i + 1], thick], [us[i], thick]], [], [0, 1, 0]);
  const cheek = (u: number, looks: number, top: number): void => {
    for (let j = 0; j < rows.length - 1 && rows[j] < top - 1e-6; j++) quad([point(u, rows[j], 1, j === rows.length ? 0.06 : 0), point(u, rows[j + 1], 1), point(u, rows[j + 1], -1), point(u, rows[j], -1)], [[u, rows[j]], [u, rows[j + 1]], [u + thick, rows[j + 1]], [u + thick, rows[j]]], [], [ux * looks, 0, uz * looks]);
  };
  for (const q of openings) {
    cheek(q.at - q.w / 2, 1, q.h);
    cheek(q.at + q.w / 2, -1, q.h);
    if (q.h < y1) for (let i = 0; i < us.length - 1; i++) if (Math.abs((us[i] + us[i + 1]) / 2 - q.at) < q.w / 2) quad([point(us[i], q.h, 1), point(us[i + 1], q.h, 1), point(us[i + 1], q.h, -1), point(us[i], q.h, -1)], [[us[i], 0], [us[i + 1], 0], [us[i + 1], thick], [us[i], thick]], [], [0, -1, 0]);
  }
  cheek(0, -1, y1);
  cheek(len, 1, y1);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return paint(g, o.color, true);
}

/** Puts what is made on the mosque's own axes into the world. */
class Site {
  readonly low: boolean;
  readonly high: boolean;

  constructor(private readonly out: PieceCollector, level: QualityLevel) {
    this.low = level === 'low';
    this.high = level === 'high';
    out.at(SITE.x, SITE.z, FLOOR);
  }

  add(kind: SurfaceKind, g: BufferGeometry, tier: Tier = 'main'): void {
    this.out.add(kind, g.applyMatrix4(PLACED), tier);
  }

  sheaf(kind: SurfaceKind, s: Sheaf, tier: Tier = 'main'): void {
    if (!s.empty) this.add(kind, s.build(), tier);
  }
}

const wrap = (rng: () => number) => <T>(l: readonly T[]): T => l[Math.floor(rng() * l.length)];
const toned = (c: Color, k: number): Color => c.clone().multiplyScalar(k);

// ------------------------------------------------------------------ walls

type SideOf = 'north' | 'south' | 'west' | 'east';

/** Where the openings of one of the walls are, along it. */
function openingsOf(side: SideOf): { doors: number[]; small: number[] } {
  const along = (x: number, z: number): number => (side === 'north' || side === 'south' ? x : z);
  return {
    doors: DOORS.filter((d) => d.id === side).map((d) => along(d.x, d.z)),
    small: ROOMS.filter((r) => r.side === side).map((r) => r.door),
  };
}

function outerWall(s: Site, side: SideOf): void {
  const flat = side === 'north' || side === 'south';
  const sign = side === 'north' || side === 'west' ? -1 : 1;
  // The northern and southern wall run on over the corners.
  const [from, to] = flat ? [-HALF[0], HALF[0]] : [-HALF[1] + WALL.thick, HALF[1] - WALL.thick];
  const at = (v: number): [number, number] => (flat ? [v, sign * LINE[1]] : [sign * LINE[0], v]);
  const { doors, small } = openingsOf(side);
  const step = s.low ? 99 : s.high ? 0.55 : 1;
  const base = { a: at(from), b: at(to), step, color: BRICK };
  const through = doors.map((d): Opening => ({ at: d - from, w: DOOR.w + 2 * DOOR.jamb, h: DOOR.h + 0.17 }));
  const curtained = s.low ? [] : small.map((d): Opening => ({ at: d - from, w: CURTAIN.w, h: CURTAIN.h + 0.09 }));
  s.add('brick', wallOf({ ...base, thick: WALL.thick, y0: s.low ? -0.6 : WALL.footing - 0.06, y1: WALL.high, openings: [...through, ...curtained], rough: s.low ? 0 : 0.022, ragged: s.low ? 0 : 0.05 }));
  if (s.low) return;
  // Unseen within the wall: with it, no light creeps in under the brick.
  const ends = [from + 0.2, ...doors.flatMap((d) => [d - DOOR.w / 2 - DOOR.jamb - 0.1, d + DOOR.w / 2 + DOOR.jamb + 0.1]), to - 0.2];
  for (let i = 0; i < ends.length; i += 2) {
    const solid = [ends[i], ...small.filter((d) => d > ends[i] && d < ends[i + 1]).flatMap((d) => [d - CURTAIN.w / 2 - 0.08, d + CURTAIN.w / 2 + 0.08]), ends[i + 1]];
    for (let k = 0; k < solid.length; k += 2) {
      const [x, z] = at((solid[k] + solid[k + 1]) / 2);
      const l = solid[k + 1] - solid[k];
      s.add('brick', box(flat ? l : 0.3, WALL.high + 0.2, flat ? 0.3 : l, x, -0.6, z, 0, BRICK));
    }
  }
  const foot = flat ? base : { ...base, a: at(from - 0.05), b: at(to + 0.05) };
  s.add('masonry', wallOf({ ...foot, thick: WALL.foot, y0: -0.7, y1: WALL.footing, openings: [...through, ...curtained].map((q) => ({ ...q, at: q.at + (flat ? 0 : 0.05), h: 99 })), rough: 0.035, ragged: 0.05, color: FOOTING }));

  const wood = new Sheaf();
  const cloth = new Sheaf();
  const rng = mulberry32(side.length * 91 + 7);
  const pick = wrap(rng);
  const turn = flat ? 0 : Math.PI / 2;
  for (const d of doors) {
    // Its posts were of stone (Sahih al-Bukhari 428); trunks bear the brick above.
    for (const e of [-1, 1]) {
      let y = -0.4;
      for (const h of [0.95, 0.62, 0.55, DOOR.h + 0.4 - 2.12]) {
        const [x, z] = at(d + e * (DOOR.w / 2 + DOOR.jamb / 2 + rng() * 0.02));
        s.add('stone', mud({ w: DOOR.jamb + 0.05, d: WALL.foot - 0.02 + rng() * 0.05, step: 0.22, radius: 0.05, wobble: 0.03, ragged: 0.012, rings: [[0.022, 0], [0, 0.045], [0.004, h * 0.5], [0.002, h - 0.05], [0.03, h - 0.006]] }, x, y, z, turn + (rng() - 0.5) * 0.02, pick(STONE)));
        y += h;
      }
    }
    for (let i = 0; i < 4; i++) {
      const out = -WALL.thick / 2 + 0.095 + i * 0.187;
      const reach = DOOR.w / 2 + DOOR.jamb + 0.24;
      const [p, q] = [at(d - reach - rng() * 0.12), at(d + reach + rng() * 0.12)];
      const put = ([x, z]: [number, number]): [number, number, number] => (flat ? [x, DOOR.h + 0.09, z + out] : [x + out, DOOR.h + 0.09, z]);
      wood.rod(put(p), put(q), 0.1, 0.092, pick(SPLIT), 8);
    }
    // Flat stones that many feet have worn.
    for (const k of [-0.62, 0.02, 0.64]) {
      const [x, z] = at(d + k);
      s.add('stone', mud({ w: 0.6, d: 0.86, step: 0.5, radius: 0.12, wobble: 0.03, rings: [[0, 0], [0.02, 0.1], [0.05, 0.12]] }, x, -0.09, z, turn + (rng() - 0.5) * 0.06, pick(STONE)));
    }
  }
  const inward = -sign * (WALL.thick / 2 - 0.13);
  small.forEach((d, i) => {
    const [x, z] = at(d);
    const facing = flat ? (sign < 0 ? 0 : Math.PI) : sign < 0 ? Math.PI / 2 : -Math.PI / 2;
    s.add('wood', box(CURTAIN.w + 0.5, 0.1, WALL.thick + 0.03, x, CURTAIN.h, z, turn, SPLIT[i % 4]));
    // Black hair-cloth at the doors, as Ibn Sa'd relates.
    const put = flat ? [x, z + inward] : [x + inward, z];
    cloth.hanging(put[0], put[1], facing, CURTAIN.w + 0.02, 0.03, CURTAIN.h + 0.01, HAIR[i % 3], i * 3.7, 0.032);
  });
  s.sheaf('wood', wood);
  s.sheaf('cloth', cloth);
}

// ------------------------------------------------------------------- roofs

interface Roof {
  x0: number;
  x1: number;
  /** Lines of the beams, from the wall to the open side. */
  rows: readonly number[];
  /** Where the trunks of a beam meet. */
  nodes: readonly number[];
  /** Height of the top of the beams. */
  top: (z: number) => number;
  beam: number;
  /** Where the roof begins and ends. */
  back: number;
  eaves: number;
  seed: number;
}

/** Beams of palm trunks, split trunks across them, ribs over these, and fronds with a little mud. */
function roofOf(s: Site, o: Roof): void {
  const { x0, x1, rows, nodes, top, beam, back, eaves } = o;
  const rng = mulberry32(o.seed);
  const pick = wrap(rng);
  const dir = Math.sign(eaves - back);
  const [zMin, zMax] = [Math.min(back, eaves), Math.max(back, eaves)];
  if (s.low) {
    const h = top((back + eaves) / 2) + 0.16;
    s.add('adobe', box(x1 - x0, 0.26, zMax - zMin, (x0 + x1) / 2, h, (back + eaves) / 2, 0, toned(FROND[1], 0.86)));
    return;
  }
  const beams = new Sheaf();
  const wood = new Sheaf();
  const ribs = new Sheaf();
  const leaves = new Sheaf();
  const earth = new Sheaf();
  for (const z of rows) for (let i = 0; i < nodes.length - 1; i++) {
    const [a, b] = [nodes[i] - 0.16, nodes[i + 1] + 0.16];
    const y = top(z) - beam;
    const side = (i % 2 ? 1 : -1) * 0.035;
    beams.rod([a, y + rng() * 0.012, z + side], [b, y - 0.012 + rng() * 0.012, z + side + (rng() - 0.5) * 0.04], beam, beam * 0.88, toned(pick(TRUNK), 0.92), s.high ? 11 : 8, { rings: s.high ? 7 : 3, scales: Math.round((TAU * beam) / 0.115), from: rng() * 7, bend: (rng() - 0.5) * 0.02 });
  }
  // Split trunks from beam to beam, their round side down.
  const gap = s.high ? 0.52 : 0.68;
  const thick = 0.062;
  for (let k = 0; k < rows.length - 1; k++) {
    const last = k === rows.length - 2;
    const [za, zb] = [rows[k] - dir * (k ? 0.16 : Math.min(0.2, Math.abs(rows[0] - back))), last ? eaves - dir * (0.1 + 0) : rows[k + 1] + dir * 0.16];
    for (let x = x0 + 0.2 + rng() * 0.1; x < x1 - 0.1; x += gap * (0.88 + rng() * 0.24)) {
      const y = (z: number): number => top(z) + thick - 0.01 + (k % 2) * 0.006;
      const r = thick * (0.86 + rng() * 0.26);
      wood.rod([x, y(za), za], [x + (rng() - 0.5) * 0.08, y(zb), zb + dir * (last ? rng() * 0.22 : 0)], r, r * 0.84, toned(pick(SPLIT), 0.8 + rng() * 0.3), s.high ? 7 : 5, { rings: 1, from: rng() * 9 });
    }
  }
  const over = 2 * thick;
  for (let z = zMin + 0.1; z < zMax - 0.05; z += (s.high ? 0.2 : 0.34) * (0.8 + rng() * 0.4)) {
    for (let x = x0; x < x1 - 0.1; ) {
      const l = Math.min(x1 - x, 2.1 + rng() * 1.5);
      const tilt = (rng() - 0.5) * 0.06;
      const y = top(z) + over + 0.012 + rng() * 0.012;
      ribs.rod([x, y, z - tilt], [x + l + 0.1 > x1 ? x1 : x + l + 0.1, y, z + tilt], 0.017 + rng() * 0.008, 0.012, pick(RIB), s.high ? 5 : 4, { from: rng() * 9, caps: false });
      x += l;
    }
  }
  // The fronds, their ribs up and down the slope, each layer over the one before; some are missing.
  const [across, along] = s.high ? [0.27, 0.86] : [0.4, 1.15];
  const level = (z: number): number => top(z) + over + 0.035;
  for (let z = zMin; z < zMax - 0.2; z += along) {
    for (let x = x0 + 0.12; x < x1 - 0.05; x += across) {
      if (rng() < 0.08) continue;
      const len = 1.7 + rng() * 0.9;
      const forth = rng() < 0.5;
      const start = forth ? Math.max(zMin, z - 0.3 - rng() * 0.3) : Math.min(zMax, z + len * 0.7);
      const reach = Math.min(len, forth ? zMax + 0.05 - start : start - zMin + 0.05);
      const mid = start + (forth ? 1 : -1) * reach * 0.5;
      const h = level(mid) + rng() * 0.1;
      const slope = (level(start + (forth ? reach : -reach)) - level(start)) / 1;
      leaves.frond(x + (rng() - 0.5) * 0.14, h - slope / 2, start, (forth ? 0 : Math.PI) + (rng() - 0.5) * 0.3, reach, 0.5 + rng() * 0.14, toned(pick(FROND), 0.62 + rng() * 0.42), { rise: slope, parts: s.high ? 3 : 2, fold: 0.012 + rng() * 0.022 });
    }
  }
  // Along the court the tips hang over the edge.
  for (let x = x0 + 0.1; x < x1; x += s.high ? 0.17 : 0.3) {
    const len = 0.95 + rng() * 0.6;
    const out = 0.24 + rng() * 0.26;
    leaves.frond(x, level(eaves) + rng() * 0.07, eaves + dir * (out - len), (dir > 0 ? 0 : Math.PI) + (rng() - 0.5) * 0.34, len, 0.42 + rng() * 0.14, toned(pick(FROND), 0.7 + rng() * 0.4), { rise: 0.03, sink: 0.12 + rng() * 0.12, parts: 4, fold: 0.03 });
  }
  // A little mud, and light between.
  const area = (x1 - x0) * (zMax - zMin);
  for (let i = 0; i < area * 0.3; i++) {
    const r = 0.5 + rng() * rng() * 1.3;
    const [x, z] = [x0 + r * 0.7 + rng() * (x1 - x0 - 1.4 * r), zMin + r * 0.8 + rng() * (zMax - zMin - 1.6 * r)];
    earth.clod(x, level(z) + 0.075 + rng() * 0.03, z, r, 0.022 + rng() * 0.02, toned(DUST, 0.86 + rng() * 0.2), rng, s.high ? 16 : 10);
  }
  s.sheaf('trunk', beams);
  s.sheaf('wood', wood);
  s.sheaf('wood', ribs, 'fine');
  s.sheaf('frond', leaves);
  s.sheaf('adobe', earth);
}

/** A trunk set in the ground, and the rope that holds the beam on it. */
function columns(s: Site, xs: readonly number[], z: number, top: number, r: number, beam: number, seed: number): void {
  const rng = mulberry32(seed);
  const pick = wrap(rng);
  const trunks = new Sheaf();
  const rope = new Sheaf();
  const earth = new Sheaf();
  for (const x of xs) {
    const lean = s.low ? 0 : 0.03;
    const foot: [number, number, number] = [x + (rng() - 0.5) * lean, -0.4, z + (rng() - 0.5) * lean];
    const R = r * (0.9 + rng() * 0.14);
    trunks.rod(foot, [x, top - beam * 1.7, z], R, R * 0.86, toned(pick(TRUNK), 0.86 + rng() * 0.22), s.low ? 5 : s.high ? 18 : 12, { rings: s.low ? 1 : s.high ? 14 : 7, scales: 10, from: rng() * 9, bend: s.low ? 0 : (rng() - 0.5) * 0.03 });
    if (s.low) continue;
    earth.clod(x, -0.035, z, r * 1.75, 0.07, toned(pick(EARTH), 0.86), rng, 16, 0.3);
    if (!s.high) continue;
    for (let i = 0; i < 4; i++) rope.loop(x, top - beam * 2 - 0.05 - i * 0.026, z, R * 0.9 + 0.012, 0.0125, 0.012, i, toned(ROPE, 0.75 + rng() * 0.3));
    for (const e of [-1, 1]) for (let i = 0; i < 2; i++) {
      const k = e * (0.07 + i * 0.03);
      rope.rod([x + k, top - beam * 2 - 0.12, z + r * 0.86], [x + k * 0.4, top - beam * 0.6, z + beam * 1.13], 0.012, 0.012, ROPE, 4, { caps: false });
      rope.rod([x + k, top - beam * 2 - 0.12, z - r * 0.86], [x + k * 0.4, top - beam * 0.6, z - beam * 1.13], 0.012, 0.012, ROPE, 4, { caps: false });
    }
  }
  s.sheaf(s.low ? 'wood' : 'trunk', trunks);
  s.sheaf('adobe', earth, 'fine');
  s.sheaf('wood', rope, 'fine');
}

const BEAM = 0.135;
/** Where the two halves of the roofed part meet: upon a column. */
const MIDDLE = COLUMNS[4];

/** The roofed part toward the qibla, three aisles deep, in two halves. */
function hall(s: Site, half: 'west' | 'east'): void {
  const mine = COLUMNS.filter((x) => (half === 'west' ? x <= MIDDLE : x > MIDDLE));
  const inner = LINE[0] - 0.12;
  const [x0, x1] = half === 'west' ? [-inner, MIDDLE] : [MIDDLE, inner];
  ROWS.forEach((z, i) => columns(s, mine, z, beamTop(z), COLUMN_R, BEAM, 1100 + i * 31 + mine.length));
  roofOf(s, { x0, x1, rows: ROWS, nodes: half === 'west' ? [x0, ...mine] : [MIDDLE, ...mine, x1], top: beamTop, beam: BEAM, back: HALF[1] - WALL.thick + 0.06, eaves: EAVES, seed: half === 'west' ? 446 : 669 });
}

// ------------------------------------------------------------------ pulpit

/** Three steps of tamarisk from the woods of al-Ghaba, the third of them the seat (Sahih al-Bukhari 917, Sahih Muslim 544). */
function pulpit(s: Site): void {
  const { x, back, step, seat, w, h } = PULPIT;
  const rng = mulberry32(917);
  const pick = wrap(rng);
  const front = back - seat - 2 * step;
  const rise = h / 3;
  const levels = [
    { z0: front, z1: front + step, top: rise },
    { z0: front + step, z1: front + 2 * step, top: 2 * rise },
    { z0: back - seat, z1: back, top: h },
  ];
  if (s.low) {
    for (const l of levels) s.add('wood', box(w, l.top + 0.2, l.z1 - l.z0, x, -0.2, (l.z0 + l.z1) / 2, 0, TAMARISK[0]));
    return;
  }
  for (const l of levels) {
    const [mid, deep] = [(l.z0 + l.z1) / 2, l.z1 - l.z0];
    // Boards at the sides, two to each step, and a board before it.
    for (const e of [-1, 1]) for (const k of [0, 1]) s.add('wood', box(0.035, l.top - 0.03, deep / 2 - 0.006, x + e * (w / 2 - 0.018 + (k ? 0.003 : 0)), 0, l.z0 + deep * (0.25 + k * 0.5), 0, toned(pick(TAMARISK), 0.86 + rng() * 0.24)));
    s.add('wood', box(w - 0.07, rise - 0.03, 0.03, x, l.top - rise, l.z0 + 0.02, 0, toned(pick(TAMARISK), 0.78)));
    for (const k of [0, 1]) s.add('wood', box(w + 0.03, 0.036, deep / 2 + (k ? -0.004 : 0.012), x, l.top - 0.036, l.z0 + deep * (0.25 + k * 0.5) - (k ? 0 : 0.012), (rng() - 0.5) * 0.006, toned(pick(TAMARISK), 0.96 + rng() * 0.2)));
    s.add('wood', box(w - 0.08, 0.02, deep - 0.02, x, 0.01, mid, 0, toned(TAMARISK[1], 0.5)), 'fine');
  }
  const posts = new Sheaf();
  const post = (px: number, pz: number, top: number): void => {
    posts.rod([px, 0, pz], [px, top, pz], 0.032, 0.028, pick(TAMARISK), 8, { from: rng() * 5 });
    // The knob on which his hand lay when he sat.
    const knob = new LatheGeometry([[0.001, -0.02], [0.03, -0.015], [0.026, 0.005], [0.046, 0.035], [0.05, 0.058], [0.04, 0.085], [0.018, 0.1], [0.012, 0.112], [0.001, 0.116]].map(([a, b]) => new Vector2(a, b)), 14);
    s.add('wood', paint(knob.translate(px, top, pz), toned(TAMARISK[2], 1.05)));
  };
  for (const e of [-1, 1]) {
    post(x + e * (w / 2 + 0.012), back - seat + 0.03, h + 0.42);
    post(x + e * (w / 2 + 0.012), back - 0.03, h + 0.5);
    posts.rod([x + e * (w / 2 + 0.012), h + 0.3, back - seat + 0.03], [x + e * (w / 2 + 0.012), h + 0.34, back - 0.03], 0.02, 0.02, pick(TAMARISK), 6);
  }
  for (const y of [h + 0.2, h + 0.42]) s.add('wood', box(w, 0.075, 0.024, x, y, back - 0.03, 0, pick(TAMARISK)));
  for (const k of [-0.16, 0, 0.16]) posts.rod([x + k, h, back - 0.03], [x + k, h + 0.44, back - 0.03], 0.016, 0.016, pick(TAMARISK), 6);
  s.sheaf('wood', posts);
}

// ------------------------------------------------------------------- Suffa

const SUFFA_BACK = -LINE[1] + WALL.thick / 2 + 0.2;
const suffaPosts = (): number[] => Array.from({ length: SUFFA.posts }, (_, i) => SUFFA.x0 + 0.35 + (i * (SUFFA.x1 - SUFFA.x0 - 0.7)) / (SUFFA.posts - 1));
const suffaTop = (z: number): number => SUFFA.high + ((SUFFA.low - SUFFA.high) * (z - SUFFA_BACK)) / (SUFFA.front - SUFFA_BACK);
const SUFFA_BEAM = 0.1;
/** Where the jars stand, and what lies on the ground. */
const JARS: ReadonlyArray<readonly [number, number, number, number]> = [[-6.1, -23.75, 1, 0.86], [-6.95, -23.8, 0, 0.8], [-6.35, -22.95, 1, 0.74]];
const MATS: ReadonlyArray<readonly [number, number, number, number, number]> = [[-20.6, -22.9, 2, 1.15, 0.03], [-17.9, -22.75, 1.9, 1.1, -0.05], [-15.2, -22.95, 2.05, 1.2, 0.02], [-12.3, -22.8, 1.9, 1.15, 0.06], [-9.6, -22.9, 2, 1.1, -0.03]];

/** The shade at the back of the mosque where those stayed who had neither house nor kin (Sahih al-Bukhari 442, 6452). */
function suffa(s: Site): void {
  const xs = suffaPosts();
  for (const [i, z] of [SUFFA_BACK, SUFFA.front].entries()) columns(s, xs, z, suffaTop(z), 0.15, SUFFA_BEAM, 442 + i);
  roofOf(s, { x0: SUFFA.x0, x1: SUFFA.x1, rows: [SUFFA_BACK, SUFFA.front], nodes: xs, top: suffaTop, beam: SUFFA_BEAM, back: SUFFA_BACK - 0.16, eaves: SUFFA.front + 0.55, seed: 6452 });
  if (s.low) return;
  const rng = mulberry32(2987);
  for (const [x, z, w, d, turn] of MATS) s.add('cloth', mud({ w, d, step: 0.5, radius: 0.04, wobble: 0.02, rings: [[0, 0], [0.004, 0.022], [0.02, 0.026]] }, x, -0.004, z, turn, toned(MAT, 0.86 + rng() * 0.28)));
  // Water was carried into the mosque by day (Sahih Muslim 677).
  for (const [i, [x, z, kind, size]] of JARS.entries()) s.add('clay', jar(kind, x, -0.03, z, size, rng() * TAU, CLAY[i], s.high ? 26 : 14));
  s.add('clay', basket(-20.9, 0, -23.75, 0.3, 0.3, toned(FROND[0], 0.95)));
}

/** Two columns of the western aisle, at the court, between which dates were hung for the hungry. */
const HUNG = [1, 2] as const;
/** Bunches of dates on a rope between two columns, from which whoever was hungry ate (al-Tirmidhi 2987). */
function dates(s: Site): void {
  if (s.low) return;
  const rng = mulberry32(29);
  const pick = wrap(rng);
  const z = ROWS[3];
  const [a, b] = [COLUMNS[HUNG[0]] + COLUMN_R, COLUMNS[HUNG[1]] - COLUMN_R];
  const at = (t: number): [number, number, number] => [a + (b - a) * t, 2.47 - 0.09 * Math.sin(Math.PI * t), z];
  const rope = new Sheaf();
  for (let i = 0; i < 12; i++) rope.rod(at(i / 12), at((i + 1) / 12), 0.011, 0.011, ROPE, 5, { caps: false });
  for (const x of [COLUMNS[HUNG[0]], COLUMNS[HUNG[1]]]) for (const k of [0, 1]) rope.loop(x, 2.47 - k * 0.025, z, COLUMN_R * 0.93 + 0.01, 0.012, 0.01, k, ROPE);
  const fruit: BufferGeometry[] = [];
  for (const t of [0.16, 0.33, 0.52, 0.68, 0.85]) {
    const [x, y] = at(t);
    const long = 0.27 + rng() * 0.07;
    for (let i = 0; i < 13; i++) {
      const turn = rng() * TAU;
      const out = 0.03 + rng() * 0.075;
      const end: [number, number, number] = [x + Math.cos(turn) * out, y - long * (0.6 + rng() * 0.4), z + Math.sin(turn) * out];
      rope.rod([x, y - 0.01, z], end, 0.004, 0.003, FROND[3], 3, { caps: false });
      for (let k = 0; k < (s.high ? 5 : 2); k++) {
        const u = 0.45 + (k / 5) * 0.55 + rng() * 0.06;
        const g = new SphereGeometry(0.0145, s.high ? 6 : 5, 4);
        g.scale(1, 1.5, 1);
        g.translate(x + (end[0] - x) * u + (rng() - 0.5) * 0.028, y + (end[1] - y) * u, z + (end[2] - z) * u + (rng() - 0.5) * 0.028);
        fruit.push(paint(g, toned(pick(DATE), 0.8 + rng() * 0.5)));
      }
    }
  }
  s.sheaf('wood', rope, 'fine');
  for (const g of fruit) s.add('clay', g, 'fine');
}

// ------------------------------------------------------------------- rooms

const ROOM_HIGH = 2.86;

/** A house of his family from outside: brick with an enclosure of fronds and mud, or fronds and mud alone. */
function room(s: Site, r: Room, seed: number): void {
  const rng = mulberry32(seed);
  const pick = wrap(rng);
  const lying = r.side === 'north';
  const [x0, x1] = [r.x0 + r.yard, r.x1];
  const [w, d] = [x1 - x0, r.z1 - r.z0];
  const [cx, cz] = [(x0 + x1) / 2, (r.z0 + r.z1) / 2];
  const tint = toned(r.brick ? BRICK : pick(EARTH), 0.9 + rng() * 0.16);
  const step = s.low ? 99 : s.high ? 0.8 : 1.3;
  s.add(r.brick ? 'brick' : 'wattle', mud({ w, d, step, radius: 0.09, wobble: s.low ? 0 : 0.03, rings: s.low ? [[0, -0.6], [0.05, ROOM_HIGH]] : [[-0.01, -0.6], [0, 0.4], [0.02, 1.5], [0.045, ROOM_HIGH - 0.1], [0.06, ROOM_HIGH + 0.09]] }, cx, 0, cz, 0, tint));
  if (s.low) s.add('adobe', box(w + 0.12, 0.2, d + 0.12, cx, ROOM_HIGH, cz, 0, toned(EARTH[0], 0.84)));
  else {
    const roof = new Sheaf();
    roof.bed(cx - w / 2 - 0.07, cx + w / 2 + 0.07, cz - d / 2 - 0.07, cz + d / 2 + 0.07, ROOM_HIGH + 0.05, 0.13, s.high ? 0.4 : 0.8, toned(DUST, 0.86 + rng() * 0.12), (x, z) => worldNoise.noise(x * 0.9 + seed, z * 0.9));
    s.sheaf('adobe', roof);
  }
  if (r.yard) {
    for (const z of [r.z0 + 0.09, r.z1 - 0.09]) s.add('wattle', mud({ w: r.yard + 0.1, d: 0.17, step, radius: 0.05, wobble: s.low ? 0 : 0.02, ragged: s.low ? 0 : 0.05, rings: [[0, -0.6], [0.005, 1.3], [0.015, 2.28], [0.05, 2.34]] }, r.x0 + r.yard / 2, 0, z, 0, toned(pick(EARTH), 0.96)));
  }
  if (s.low) return;
  const wood = new Sheaf();
  const leaves = new Sheaf();
  const cloth = new Sheaf();
  // The ends of the beams, and the fronds that hang over the edge all around.
  for (let k = 0.45; k < (lying ? w : d) - 0.3; k += 0.72 + rng() * 0.16) {
    const y = ROOM_HIGH - 0.1;
    const [out, back] = [0.2 + rng() * 0.16, r.yard ? 0.2 : 0];
    if (lying) wood.rod([x0 + k, y, r.z1 - 0.3], [x0 + k + 0.02, y, r.z0 - out], 0.065, 0.058, pick(SPLIT), 7);
    else wood.rod([x0 - back, y, r.z0 + k], [x1 + out, y, r.z0 + k + 0.02], 0.065, 0.058, pick(SPLIT), 7);
  }
  const fringe = (ax: number, az: number, bx: number, bz: number, yaw: number): void => {
    const l = Math.hypot(bx - ax, bz - az);
    for (let k = 0; k < l; k += s.high ? 0.21 : 0.36) {
      const t = k / l;
      const long = 0.6 + rng() * 0.3;
      const [ox, oz] = [Math.sin(yaw) * (long - 0.26), Math.cos(yaw) * (long - 0.26)];
      leaves.frond(ax + (bx - ax) * t - ox, ROOM_HIGH + 0.02 + rng() * 0.03, az + (bz - az) * t - oz, yaw + (rng() - 0.5) * 0.4, long, 0.38, toned(pick(FROND), 0.7 + rng() * 0.36), { rise: 0.03, sink: 0.1 + rng() * 0.1, parts: 3, fold: 0.02 });
    }
  };
  // The fronds of the roof show where rain has washed the mud away, all laid one way.
  const lay = lying ? 0 : Math.PI / 2;
  for (let k = 0; k < w * d * (s.high ? 0.9 : 0.5); k++) {
    const yaw = lay + (rng() < 0.5 ? Math.PI : 0) + (rng() - 0.5) * 0.36;
    const len = Math.min(0.8 + rng() * 0.9, (lying ? d : w) - 0.6);
    const [half, room] = [len / 2 + 0.12, 0.3];
    const mid = lying ? [x0 + room + rng() * (w - 2 * room), r.z0 + half + rng() * (d - 2 * half)] : [x0 + half + rng() * (w - 2 * half), r.z0 + room + rng() * (d - 2 * room)];
    leaves.frond(mid[0] - (Math.sin(yaw) * len) / 2, ROOM_HIGH + 0.185 + rng() * 0.022, mid[1] - (Math.cos(yaw) * len) / 2, yaw, len, 0.38, toned(pick(FROND), 0.95 + rng() * 0.25), { parts: 2, fold: 0.012 });
  }
  if (!lying) fringe(x1, r.z0, x1, r.z1, Math.PI / 2);
  else fringe(x0, r.z0, x1, r.z0, Math.PI);
  if (r.yard) {
    fringe(x0, r.z0, x0, r.z1, -Math.PI / 2);
    // The door of the house: one leaf, of juniper or teak (al-Adab al-Mufrad 776).
    // Of that of 'A'isha one report says that it faced west (451), another north (776): it may have had two.
    s.add('wood', box(0.05, 1.72, 0.86, x0 - 0.02, 0, r.door, 0, pick(SPLIT)));
    for (const e of [-1, 1]) s.add('wood', box(0.09, 1.82, 0.08, x0 - 0.03, 0, r.door + e * 0.47, 0, toned(pick(SPLIT), 0.8)));
    s.add('wood', box(0.1, 0.09, 1.1, x0 - 0.03, 1.8, r.door, 0, toned(pick(SPLIT), 0.8)));
  } else {
    // Hair-cloth covered the fronds from outside (al-Adab al-Mufrad 451).
    const wide = (lying ? w : d) - 0.5;
    for (const k of [-0.25, 0.25]) {
      const [px, pz, yaw] = lying ? [cx + k * wide, r.z0 - 0.075, Math.PI] : [x1 + 0.075, cz + k * wide, Math.PI / 2];
      cloth.hanging(px, pz, yaw, wide / 2 + 0.06, 0.75 + rng() * 0.6, ROOM_HIGH - 0.2, pick(WORN_HAIR), seed + k * 9, 0.03);
    }
  }
  s.sheaf('wood', wood);
  s.sheaf('frond', leaves);
  s.sheaf('cloth', cloth);
}

// --------------------------------------------------------------- the whole

/** What stands in the way of the visitor. The rooms and their enclosures are closed. */
function solidsOf(): Obstacle[] {
  const list: Obstacle[] = [];
  const block = (x0: number, x1: number, z0: number, z1: number, top: number, from?: number): void => {
    const [x, z] = onSite((x0 + x1) / 2, (z0 + z1) / 2);
    list.push({ kind: 'box', x, z, halfX: (x1 - x0) / 2, halfZ: (z1 - z0) / 2, yaw: SITE.rot, top: FLOOR + top, ...(from === undefined ? {} : { from: FLOOR + from }) });
  };
  const post = (lx: number, lz: number, r: number, top: number): void => {
    const [x, z] = onSite(lx, lz);
    list.push({ kind: 'circle', x, z, r, top: FLOOR + top });
  };
  const thick = WALL.foot / 2 + 0.05;
  const high = WALL.high + 0.1;
  for (const side of ['north', 'south', 'west', 'east'] as const) {
    const flat = side === 'north' || side === 'south';
    const line = (side === 'north' || side === 'west' ? -1 : 1) * (flat ? LINE[1] : LINE[0]);
    const put = (a: number, b: number, from?: number): void => (flat ? block(a, b, line - thick, line + thick, high, from) : block(line - thick, line + thick, a, b, high, from));
    let at = -(flat ? HALF[0] : HALF[1]) - 0.1;
    for (const d of openingsOf(side).doors) {
      put(at, d - DOOR.w / 2 + 0.02);
      put(d - DOOR.w / 2, d + DOOR.w / 2, DOOR.h - 0.04);
      at = d + DOOR.w / 2 - 0.02;
    }
    put(at, (flat ? HALF[0] : HALF[1]) + 0.1);
  }
  for (const z of ROWS) for (const x of COLUMNS) post(x, z, COLUMN_R + 0.05, beamTop(z));
  block(-LINE[0], LINE[0], EAVES - 0.2, LINE[1], 3.5, 2.5);
  block(-LINE[0], LINE[0], EAVES - 0.75, EAVES + 0.4, 3.3, 2.3);
  block(COLUMNS[HUNG[0]], COLUMNS[HUNG[1]], ROWS[3] - 0.14, ROWS[3] + 0.14, 2.6, 1.98);
  const { x, back, step, seat, w } = PULPIT;
  block(x - w / 2 - 0.07, x + w / 2 + 0.07, back - seat - 2 * step - 0.03, back + 0.03, PULPIT.h + 0.65);
  for (const px of suffaPosts()) for (const z of [SUFFA_BACK, SUFFA.front]) post(px, z, 0.2, suffaTop(z));
  block(SUFFA.x0 - 0.2, SUFFA.x1 + 0.3, SUFFA_BACK - 0.3, SUFFA.front + 1.15, 3.1, 1.98);
  for (const [jx, jz, , size] of JARS) post(jx, jz, size * 0.34, size + 0.03);
  post(-20.9, -23.75, 0.34, 0.36);
  for (const [mx, mz, mw, md] of MATS) {
    const [px, pz] = onSite(mx, mz);
    list.push({ kind: 'box', x: px, z: pz, halfX: mw / 2, halfZ: md / 2, yaw: SITE.rot, top: FLOOR + 0.05, flat: true });
  }
  for (const r of ROOMS) {
    const [px, nz] = r.side === 'east' ? [0.15, 0.05] : [0.05, 0.15];
    block(r.x0, r.x1 + px, r.z0 - nz, r.z1 + 0.05, 3.15);
    block(r.x0, r.x1 + (r.side === 'east' ? 0.5 : 0.1), r.z0 - (r.side === 'east' ? 0.15 : 0.5), r.z1 + 0.15, 3.15, 2.4);
  }
  return list;
}

/** Everything of the mosque and the rooms. Each part belongs to the square of ground it mostly lies on. */
export function mosque(solids: Obstacle[]): Thing[] {
  solids.push(...solidsOf());
  const part = (lx: number, lz: number, build: (s: Site) => void): Thing => {
    const [x, z] = onSite(lx, lz);
    return { x, z, make: (out, level) => build(new Site(out, level)) };
  };
  return [
    part(-14, -12, (s) => {
      outerWall(s, 'north');
      suffa(s);
    }),
    part(-14, 16, (s) => {
      outerWall(s, 'south');
      outerWall(s, 'west');
      hall(s, 'west');
      pulpit(s);
      dates(s);
    }),
    part(14, 16, (s) => {
      hall(s, 'east');
      ROOMS.forEach((r, i) => {
        if (r.z1 > 6) room(s, r, 200 + i * 17);
      });
    }),
    part(14, -12, (s) => {
      outerWall(s, 'east');
      ROOMS.forEach((r, i) => {
        if (r.z1 <= 6) room(s, r, 200 + i * 17);
      });
    }),
  ];
}

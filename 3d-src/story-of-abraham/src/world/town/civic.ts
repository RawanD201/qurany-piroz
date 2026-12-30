/**
 * The court of the images and the hall of the man with kingship: thick walls of mud brick, floors of
 * stone, posts and beams of timber. ARTISTIC; nothing is written or painted on them.
 */
import { Color } from 'three';
import { awning, blockRings, box, jar, mud, pole } from '../../build/kit';
import { createRng } from '../../core/noise';
import type { QualityLevel } from '../../core/types';
import type { PieceCollector } from './pieces';
import { BENCH, BENCH_LIFT, COURT, COURT_LIFT, type Ground, KING, KING_LIFT, type Rect, WALK_WIDTH, courtFloor, kingFloor } from './plan';

const hex = (h: number): Color => new Color().setHex(h);
const PLASTER = hex(0xc3ab84);
const PLASTER_DARK = hex(0xa98f69);
const PAVING = hex(0x9b8d78);
const TIMBER = hex(0x5e4630);
const TIMBER_LIGHT = hex(0x82633f);
const THATCH = hex(0x8c7547);
const CLOTH = [0xb7a68a, 0x8d8577, 0xc9bb9e].map(hex);

type Out = PieceCollector;

/** A straight wall with a rounded top, from a to b along one axis. */
function wall(out: Out, x0: number, z0: number, x1: number, z1: number, y: number, h: number, t: number, step: number, tint = PLASTER): void {
  const wide = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const w = wide ? Math.abs(x1 - x0) : t;
  const d = wide ? t : Math.abs(z1 - z0);
  out.add('adobe', mud({ w, d, step, radius: 0.16, wobble: 0.05, ragged: 0.05, rings: blockRings(0, h + 1.2, 0.1, 0.18) }, (x0 + x1) / 2, y - 1.2, (z0 + z1) / 2, 0, tint));
}

/** A floor of flagstones that stands above the ground, its edge faced with stone. */
function floor(out: Out, r: Rect, y: number, deep: number): void {
  out.add('masonry', box(r.x1 - r.x0, deep, r.z1 - r.z0, (r.x0 + r.x1) / 2, y - deep, (r.z0 + r.z1) / 2, 0, PAVING));
}

/** A round post with a stone foot and a plain wooden head. */
function post(out: Out, x: number, z: number, y: number, h: number, r: number, sides: number): void {
  out.add('stone', mud({ w: r * 3.6, d: r * 3.6, radius: r * 0.7, wobble: 0.01, step: 9, rings: [[0, 0], [0.01, 0.2], [0.06, 0.27]] }, x, y - 0.02, z, 0, PAVING));
  out.add('wood', pole([x, y + 0.2, z], [x, y + h - 0.2, z], r, r * 0.84, TIMBER, sides));
  out.add('wood', box(r * 4.4, 0.2, r * 2.4, x, y + h - 0.22, z, 0, TIMBER_LIGHT));
}

/** Beams, poles across them, matting and a coat of earth. */
function roof(out: Out, r: Rect, y: number, rows: readonly number[], along: 'x' | 'z', rng: () => number, low: boolean): void {
  const [cx, cz] = [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
  for (const k of rows) {
    out.add('wood', along === 'x' ? box(r.x1 - r.x0, 0.32, 0.3, cx, y, k, 0, TIMBER) : box(0.3, 0.32, r.z1 - r.z0, k, y, cz, 0, TIMBER));
  }
  const len = along === 'x' ? r.x1 - r.x0 : r.z1 - r.z0;
  const n = Math.round(len / (low ? 1.6 : 0.75));
  for (let i = 0; i <= n; i++) {
    const at = (along === 'x' ? r.x0 : r.z0) + 0.2 + (i * (len - 0.4)) / n;
    const e = 0.35 + rng() * 0.2;
    const t = 0.075 + rng() * 0.02;
    if (along === 'x') out.add('wood', pole([at, y + 0.4, r.z0 - e * 0.2], [at + (rng() - 0.5) * 0.08, y + 0.38, r.z1 + e], t, t * 0.9, TIMBER_LIGHT, 6));
    else out.add('wood', pole([r.x0 - e * 0.2, y + 0.4, at], [r.x1 + e, y + 0.38, at + (rng() - 0.5) * 0.08], t, t * 0.9, TIMBER_LIGHT, 6));
  }
  out.add('cloth', mud({ w: r.x1 - r.x0 + 0.5, d: r.z1 - r.z0 + 0.5, radius: 0.1, wobble: 0.06, ragged: 0.04, step: 1.4, rings: [[0, 0], [0.02, 0.1], [0.08, 0.14]] }, cx, y + 0.47, cz, 0, THATCH));
  out.add('adobe', mud({ w: r.x1 - r.x0 + 0.1, d: r.z1 - r.z0 + 0.1, radius: 0.2, wobble: 0.05, step: 1.6, rings: [[0, 0], [0.03, 0.3], [0.12, 0.44], [0.3, 0.46], [0.34, 0.3]] }, cx, y + 0.58, cz, 0, PLASTER_DARK));
}

/** Broad steps along one side; `dir` points down them. */
function stairs(out: Out, x: number, z: number, y: number, lift: number, half: number, dir: readonly [number, number], run: number): void {
  const n = Math.max(3, Math.round(lift / 0.22));
  for (let i = 0; i < n; i++) {
    const h = lift - ((i + 1) * lift) / (n + 1);
    const o = ((i + 0.5) * run) / n;
    const deep = run / n + 0.06;
    const g = dir[1] ? box(half * 2, h + 0.7, deep, x, y - lift - 0.7, z + dir[1] * o, 0, PAVING) : box(deep, h + 0.7, half * 2, x + dir[0] * o, y - lift - 0.7, z, 0, PAVING);
    g.userData.step = true;
    out.add('masonry', g);
  }
}

export function buildCourt(out: Out, ground: Ground, level: QualityLevel): void {
  const rng = createRng(77);
  const low = level === 'low';
  const step = low ? 4 : 1.8;
  const sides = low ? 9 : 16;
  const y = courtFloor(ground);
  const { x0, x1, z0, z1 } = COURT;
  out.at(0, (z0 + z1) / 2);
  floor(out, COURT, y, COURT_LIFT + 0.9);
  stairs(out, 0, z1, y, COURT_LIFT, 4, [0, 1], 3.2);
  const h = 4.4;
  // The wall behind the images is the highest, with shallow piers that catch the light.
  wall(out, x0, z0, x1, z0, y, h + 2.4, 1.1, step);
  for (let i = -5; i <= 5; i++) {
    const x = i * 2.72;
    out.add('adobe', mud({ w: 0.95, d: 0.9, step, radius: 0.1, wobble: 0.03, rings: blockRings(0, h + 3.15 + (i % 2 ? 0 : 0.25), 0.05, 0.12) }, x, y - 1.2, z0 + 0.42, 0, i % 2 ? PLASTER : PLASTER_DARK));
  }
  for (const x of [x0 + 0.5, x1 - 0.5]) wall(out, x, z0, x, z1, y, h, 0.95, step);
  // The front, with a wide way in between two stout piers.
  for (const s of [-1, 1]) {
    wall(out, s * 3.6, z1 - 0.45, s * (x1 - 0.1), z1 - 0.45, y, h - 0.6, 0.9, step);
    out.add('adobe', mud({ w: 2.2, d: 1.9, step, radius: 0.2, wobble: 0.05, rings: blockRings(0, h + 2, 0.16, 0.2) }, s * 3.9, y - 1.2, z1 - 0.5, 0, PLASTER));
  }
  out.add('wood', box(7.2, 0.36, 0.8, 0, y + h - 0.55, z1 - 0.5, 0, TIMBER));
  // A roofed walk along either side.
  for (const s of [-1, 1]) {
    const inner = s * (x1 - 1 - WALK_WIDTH);
    for (let i = 0; i < 6; i++) post(out, inner, z0 + 5.4 + i * 5.1, y, h - 0.7, 0.23, sides);
    const r: Rect = { x0: Math.min(inner, s * (x1 - 0.6)), x1: Math.max(inner, s * (x1 - 0.6)), z0: z0 + 4.4, z1: z1 - 1 };
    roof(out, r, y + h - 0.7, [inner, s * (x1 - 1)], 'z', rng, low);
  }
  out.add('masonry', box(BENCH.x1 - BENCH.x0, BENCH_LIFT + 0.02, BENCH.z1 - BENCH.z0, 0, y - 0.02, (BENCH.z0 + BENCH.z1) / 2, 0, hex(0xa89a84)));
  if (low) return;
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1;
    out.add('clay', jar(i % 3, s * (x1 - 1.6 - (i % 3) * 0.2), y, z0 + 9 + i * 1.9, 0.75 + rng() * 0.35, rng() * 6, hex(0xa8764e), 14), 'fine');
  }
}

export function buildKingsHall(out: Out, ground: Ground, level: QualityLevel): void {
  const rng = createRng(911);
  const low = level === 'low';
  const step = low ? 4 : 1.8;
  const y = kingFloor(ground);
  const { x0, x1, z0, z1 } = KING;
  const mid = (z0 + z1) / 2;
  out.at((x0 + x1) / 2, mid);
  floor(out, KING, y, KING_LIFT + 1.2);
  stairs(out, x1, mid, y, KING_LIFT, 4, [1, 0], 4.2);
  const h = 5.6;
  // Walls on three sides; the east side is open.
  wall(out, x0 + 0.6, z0, x0 + 0.6, z1, y, h + 1.4, 1.2, step);
  for (const z of [z0 + 0.6, z1 - 0.6]) wall(out, x0, z, x1 - 6, z, y, h + 1.4, 1.2, step);
  const cols = [x0 + 9, x0 + 15.5, x1 - 6.6];
  for (const x of cols) for (const z of [mid - 9.4, mid - 4.2, mid + 4.2, mid + 9.4]) post(out, x, z, y, h + 0.6, 0.34, low ? 9 : 18);
  roof(out, { x0: x0 + 0.4, x1: x1 - 5.6, z0: z0 + 0.4, z1: z1 - 0.4 }, y + h + 0.6, cols, 'z', rng, low);
  // A low dais at the back, and a parapet round the open terrace.
  out.add('masonry', box(5, 0.5, 9, x0 + 4.2, y - 0.02, mid, 0, hex(0xa89a84)));
  for (const s of [-1, 1]) wall(out, x1 - 5.8, mid + s * 13.6, x1, mid + s * 13.6, y, 0.95, 0.7, step);
  for (const s of [-1, 1]) wall(out, x1 - 0.35, mid + s * 4.6, x1 - 0.35, mid + s * 13.9, y, 0.95, 0.7, step);
  if (low) return;
  // Undyed hangings between the posts at the back.
  for (const [i, s] of [-1, 1].entries()) {
    const zc = mid + s * 9;
    const x = x0 + 1.35;
    out.add('cloth', awning([[x + 0.12, y + 0.5, zc - 2.2], [x + 0.12, y + 0.5, zc + 2.2], [x, y + 4.2, zc + 2.2], [x, y + 4.2, zc - 2.2]], 0.06, 0, CLOTH[i], 31 + i * 9));
  }
  for (let i = 0; i < 6; i++) out.add('clay', jar(i % 3, x0 + 2.2 + (i % 2) * 0.8, y, (i < 3 ? z0 + 2 : z1 - 2) + ((i % 3) - 1) * 0.75, 0.8 + rng() * 0.4, rng() * 6, hex(0x9c6b46), 14), 'fine');
}

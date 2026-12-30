/**
 * The large buildings of Jerusalem: churches with a high nave between lower
 * aisles, tiled roofs and a round apse; the city wall with its towers, gates and
 * battlements. Generic forms of the time (ARTISTIC RECONSTRUCTION); none copies a
 * real building.
 */
import { BufferGeometry, CircleGeometry, Color, CylinderGeometry, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three';
import { blockRings, box, mud, paint, rot } from '../../build/kit';
import { mulberry32 } from '../../core/math';
import type { Obstacle } from '../../core/types';
import { PLATFORM, platformToWorld } from '../layout';
import { terrainHeight } from '../terrainHeight';
import { gableRoof, type Glow } from './HouseBuilder';
import type { PieceCollector } from './pieces';
import { CHURCHES, CITY_WALL, GATES, type ChurchSpot } from './jerusalemPlan';

const hex = (h: number): Color => new Color().setHex(h);
const STONE = hex(0xbcae93);
const TRIM = hex(0xcfc3aa);
const TILES = hex(0x8b6450);
const DARK = hex(0x0d0a08);

/** An upright round wall with its own metres along and up. */
export function drum(x: number, y0: number, y1: number, z: number, r0: number, r1: number, sides: number, color: Color, from = 0, span = Math.PI * 2): BufferGeometry {
  const g = new CylinderGeometry(r1, r0, y1 - y0, sides, 1, true, from, span);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * span * r0, y0 + uv.getY(i) * (y1 - y0));
  g.translate(x, (y0 + y1) / 2, z);
  return paint(g, color, true);
}

/** A cap turned from a profile (half dome, cone, whole dome). */
export function cap(x: number, y: number, z: number, profile: Array<[number, number]>, sides: number, color: Color, from = 0, span = Math.PI * 2): BufferGeometry {
  const g = new LatheGeometry(profile.map(([r, h]) => new Vector2(r, h)), sides, from, span);
  const uv = g.getAttribute('uv');
  const pos = g.getAttribute('position');
  const top = Math.max(...profile.map((p) => p[0]));
  let up = 0;
  const climb = profile.map(([r, h], i) => (up += i ? Math.hypot(r - profile[i - 1][0], h - profile[i - 1][1]) : 0));
  for (let i = 0; i < pos.count; i++) uv.setXY(i, uv.getX(i) * span * top, climb[i % profile.length]);
  g.translate(x, y, z);
  return paint(g, color, true);
}

const domeProfile = (r: number, h: number, n: number): Array<[number, number]> => Array.from({ length: n + 1 }, (_, i) => [Math.max(0.01, Math.cos((i / n) * (Math.PI / 2)) * r), Math.sin((i / n) * (Math.PI / 2)) * h]);

/** One slope of tiles from a high wall down over a lower one; the slope runs toward local +z. */
export function leanRoof(x: number, z: number, length: number, inner: number, outer: number, high: number, low: number, yaw: number, color: Color): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const h = length / 2;
  const run = Math.hypot(outer - inner, high - low);
  for (const [lx, lz, y, a, b] of [[-h, outer, low, 0, 0], [h, outer, low, length, 0], [h, inner, high, length, run], [-h, inner, high, 0, run]]) {
    const [ox, oz] = rot(lx, lz, yaw);
    pos.push(x + ox, y, z + oz);
    uv.push(a, b);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(outer > inner ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
  g.computeVertexNormals();
  return paint(g, color, true);
}

class Frame {
  constructor(
    readonly x: number,
    readonly z: number,
    readonly yaw: number,
  ) {}

  at(lx: number, lz: number): [number, number] {
    const [ox, oz] = rot(lx, lz, this.yaw);
    return [this.x + ox, this.z + oz];
  }
}

/** A tall window with a round head on the side that looks toward local ±z (turn 0 / π) or ±x (±π/2). */
export function archWindow(out: PieceCollector, f: Frame, lx: number, lz: number, turn: number, y: number, w: number, h: number, glow: number): void {
  const [x, z] = f.at(lx, lz);
  const yaw = f.yaw + turn;
  out.add('dark', box(w, h, 0.16, x, y, z, yaw, DARK), 'main', glow);
  const head = new CircleGeometry(w / 2, 10, 0, Math.PI);
  head.rotateY(yaw);
  head.translate(x + Math.sin(yaw) * 0.08, y + h, z + Math.cos(yaw) * 0.08);
  out.add('dark', paint(head, DARK), 'main', glow);
  out.add('masonry', box(w + 0.5, 0.18, 0.4, x, y - 0.18, z, yaw, TRIM));
}

function church(out: PieceCollector, c: ChurchSpot, glows: Glow[]): void {
  const [x, z] = platformToWorld(c.u, c.v);
  const f = new Frame(x, z, PLATFORM.yaw);
  const yaw = f.yaw;
  const g = terrainHeight(x, z);
  const L = c.halfL * 2;
  const nave = c.halfW * 1.04;
  const aisle = c.halfW - nave / 2;
  const [hi, lo] = [15.5, 7.6];
  out.at(x, z, g);
  const block = (lx: number, lz: number, w: number, d: number, top: number, col = STONE): void => {
    const [bx, bz] = f.at(lx, lz);
    out.add('masonry', mud({ w, d, radius: 0.06, wobble: 0.01, step: 6, rings: [[0, 0], [0.03, top + 8 - 0.1], [0.12, top + 8]] }, bx, g - 8, bz, yaw, col));
  };
  block(0, 0, L, nave, hi);
  for (const g2 of gableRoof(x, g + hi, z, L, nave, 0.44, yaw, TILES, STONE)) out.add(g2.kind, g2.geometry);
  for (const s of [-1, 1]) {
    block(0, s * (nave / 2 + aisle / 2), L, aisle, lo);
    out.add('tile', leanRoof(x, z, L + 0.8, s * (nave / 2 - 0.1), s * (c.halfW + 0.55), g + lo + 2.7, g + lo - 0.1, yaw, TILES));
    const n = Math.round(L / 5.2);
    for (let i = 0; i < n; i++) {
      const lx = -L / 2 + ((i + 0.5) * L) / n;
      // Lamps kept burning inside show faintly in the high windows.
      archWindow(out, f, lx, s * (nave / 2 + 0.02), s > 0 ? 0 : Math.PI, g + hi - 3.4, 1.05, 1.7, i % 4 === 2 ? 0.2 : 0.07);
      archWindow(out, f, lx, s * (c.halfW + 0.02), s > 0 ? 0 : Math.PI, g + 3.3, 0.95, 1.5, 0.05);
    }
  }
  // The apse looks east.
  const [ax, az] = f.at(L / 2 - 0.2, 0);
  const ar = nave * 0.4;
  out.add('masonry', drum(ax, g - 8, g + 10.4, az, ar, ar - 0.05, 20, STONE, yaw, Math.PI));
  out.add('tile', cap(ax, g + 10.3, az, [[ar + 0.4, 0], [ar * 0.62, ar * 0.36], [0.01, ar * 0.62]], 20, TILES, yaw, Math.PI));
  for (const a of [-0.8, 0, 0.8]) {
    const [wx, wz] = [L / 2 - 0.2 + Math.cos(a) * (ar + 0.01), Math.sin(a) * (ar + 0.01)];
    archWindow(out, f, wx, wz, Math.PI / 2 - a, g + 5.2, 0.9, 1.7, a === 0 ? 0.32 : 0.12);
  }
  // West front: three doors onto a court with a covered walk around it.
  for (const [lz, w, h] of [[0, 2.6, 4.2], [-nave / 2 - aisle / 2, 1.5, 2.7], [nave / 2 + aisle / 2, 1.5, 2.7]]) {
    const [dx, dz] = f.at(-L / 2 - 0.02, lz);
    out.add('wood', box(w, h, 0.18, dx, g - 0.1, dz, yaw - Math.PI / 2, hex(0x5d4530)));
    out.add('masonry', box(w + 1, 0.5, 0.5, dx, g + h - 0.1, dz, yaw - Math.PI / 2, TRIM));
  }
  archWindow(out, f, -L / 2 - 0.03, 0, -Math.PI / 2, g + 9.4, 1.5, 2.2, 0.16);
  const court = 17;
  const cx = -L / 2 - court / 2;
  for (const s of [-1, 1]) block(cx, s * (c.halfW - 0.4), court, 0.8, 4.6);
  block(-L / 2 - court, 0, 0.8, c.halfW * 2, 4.8);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const [px, pz] = f.at(cx - court / 2 + 1.8 + i * 3.3, s * (c.halfW - 4.2));
      out.add('stone', drum(px, g - 0.5, g + 3.5, pz, 0.27, 0.23, 9, TRIM));
      out.add('stone', box(0.7, 0.35, 0.7, px, g + 3.5, pz, yaw, TRIM));
    }
    out.add('tile', leanRoof(...f.at(cx, 0), court - 1.6, s * (c.halfW - 0.8), s * (c.halfW - 4.7), g + 5.1, g + 3.85, yaw, TILES));
  }
  const lamp = (lx: number, lz: number, y: number, turn: number, size: number): void => {
    const [gx, gz] = f.at(lx, lz);
    glows.push({ x: gx, y: g + y, z: gz, dx: Math.sin(yaw + turn), dz: Math.cos(yaw + turn), size });
  };
  lamp(-L / 2 - 0.5, 2.1, 3.3, -Math.PI / 2, 0.9);

  if (!c.rotunda) return;
  const [rx, rz] = f.at(-L / 2 - court - 17.5, 0);
  const rg = terrainHeight(rx, rz);
  const [R, r] = [16.5, 10.2];
  out.add('masonry', drum(rx, rg - 8, rg + 9, rz, R, R - 0.1, 40, STONE));
  out.add('tile', cap(rx, rg + 8.9, rz, [[R + 0.6, 0], [r - 0.1, 3.6]], 40, TILES));
  out.add('masonry', drum(rx, rg + 8, rg + 17.4, rz, r, r - 0.05, 32, STONE));
  out.add('masonry', drum(rx, rg + 17.2, rg + 17.9, rz, r + 0.35, r + 0.45, 32, TRIM));
  out.add('stone', cap(rx, rg + 17.9, rz, [[r + 0.45, 0], ...domeProfile(r - 0.3, 6.4, 9)], 32, hex(0xa9a498)));
  const rf = new Frame(rx, rz, yaw);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    archWindow(out, rf, Math.sin(a) * (r + 0.01), Math.cos(a) * (r + 0.01), a, rg + 13.2, 1, 1.9, i % 3 === 0 ? 0.26 : 0.1);
    archWindow(out, rf, Math.sin(a) * (R - 0.02), Math.cos(a) * (R - 0.02), a, rg + 3.6, 1, 1.8, 0.06);
  }
}

export function battlements(out: PieceCollector, x: number, z: number, y: number, along: number, off: number, yaw: number, col: Color): void {
  const n = Math.max(1, Math.round(along / 2.3));
  for (let i = 0; i < n; i++) {
    const [ox, oz] = rot(-along / 2 + ((i + 0.5) * along) / n, off, yaw);
    out.add('masonry', box(1.25, 1.15, 0.6, x + ox, y, z + oz, yaw, col));
  }
}

/** Highest and lowest ground under a stretch of wall. */
export function groundAlong(ax: number, az: number, bx: number, bz: number): [number, number] {
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i <= 4; i++) {
    const h = terrainHeight(ax + ((bx - ax) * i) / 4, az + ((bz - az) * i) / 4);
    lo = Math.min(lo, h);
    hi = Math.max(hi, h);
  }
  return [lo, hi];
}

function cityWall(out: PieceCollector, glows: Glow[], obstacles: Obstacle[]): void {
  const rng = mulberry32(88);
  const HIGH = 9.2;
  CITY_WALL.slice(0, -1).forEach(([ua, va], edge) => {
    const [ub, vb] = CITY_WALL[edge + 1];
    const len = Math.hypot(ub - ua, vb - va);
    const gate = GATES.find((g) => g.edge === edge);
    const steps = Math.round(len / 11);
    const yaw = PLATFORM.yaw + Math.atan2(-(vb - va), ub - ua);
    const at = (t: number): [number, number] => platformToWorld(ua + (ub - ua) * t, va + (vb - va) * t);
    // The town lies to the left of the wall as the list runs; its battlements stand on the other side.
    for (let k = 0; k < steps; k++) {
      const [t0, t1] = [k / steps, (k + 1) / steps];
      if (gate && gate.at > t0 - 0.004 && gate.at < t1 + 0.004) continue;
      const [ax, az] = at(t0);
      const [bx, bz] = at(t1);
      const [lo, hi] = groundAlong(ax, az, bx, bz);
      const top = Math.round((hi + HIGH) / 0.52) * 0.52;
      const [x, z] = [(ax + bx) / 2, (az + bz) / 2];
      const col = STONE.clone().multiplyScalar(0.86 + rng() * 0.05);
      out.at(x, z, lo);
      out.add('masonry', mud({ w: len / steps + 0.04, d: 2.9, radius: 0.05, wobble: 0.012, step: 8, rings: [[0, 0], [0, top - lo + 4]] }, x, lo - 4, z, yaw, col));
      battlements(out, x, z, top - 0.04, len / steps, 1.05, yaw, col);
    }
    const [mx, mz] = at(0.5);
    obstacles.push({ kind: 'box', x: mx, z: mz, halfX: len / 2 + 1, halfZ: 1.8, yaw });
    const towers = Math.max(1, Math.round(len / 52));
    for (let k = 0; k < towers; k++) {
      const t = k / towers;
      if (gate && Math.abs(gate.at - t) * len < 17) continue;
      tower(out, ...at(t), yaw, 8.4, HIGH + 4.4, STONE.clone().multiplyScalar(0.8 + rng() * 0.12), k % 3 === 1 ? glows : null);
    }
    if (gate) {
      const [x, z] = at(gate.at);
      const f = new Frame(x, z, yaw);
      for (const s of [-1, 1]) tower(out, ...f.at(s * 8.2, 0), yaw, 8.2, HIGH + 5.6, STONE, glows);
      const g = terrainHeight(x, z);
      out.at(x, z, g);
      // The wall over a round-headed passage, with its doors shut for the night.
      out.add('masonry', box(8.6, 5.2, 2.9, x, g + 6.2, z, yaw, STONE));
      for (const s of [-1, 1]) out.add('masonry', box(1.5, 7, 2.9, ...swap(f.at(s * 3.6, 0), g - 0.6), yaw, STONE));
      arch(out, f, 2.86, g + 3.55, 2.9, 0.75);
      for (const s of [-1, 1]) out.add('wood', box(2.8, 6.3, 0.24, ...swap(f.at(s * 1.42, -0.5), g - 0.2), yaw, hex(0x54402c)));
      battlements(out, x, z, g + 11.36, 8.6, 1.05, yaw, STONE);
    }
  });
}

const swap = ([x, z]: [number, number], y: number): [number, number, number] => [x, y, z];

/** Wedge stones of a round arch across the local x axis. */
export function arch(out: PieceCollector, f: Frame, radius: number, y: number, depth: number, thick: number, col = TRIM): void {
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI;
    const g = box(thick, ((Math.PI * (radius + thick / 2)) / n) * 1.02, depth + 0.12, 0, 0, 0, 0, col);
    g.translate(0, (-(Math.PI * (radius + thick / 2)) / n) * 0.51, 0);
    g.rotateZ(a);
    g.translate(Math.cos(a) * (radius + thick / 2), Math.sin(a) * (radius + thick / 2), 0);
    g.rotateY(f.yaw);
    g.userData.yaw = f.yaw;
    g.translate(f.x, y, f.z);
    out.add('masonry', g);
  }
}

export function frameAt(x: number, z: number, yaw: number): Frame {
  return new Frame(x, z, yaw);
}

export function tower(out: PieceCollector, x: number, z: number, yaw: number, size: number, high: number, col: Color, glows: Glow[] | null): void {
  const h = size / 2;
  const [lo, hi] = groundAlong(...rotated(x, z, -h, -h, yaw), ...rotated(x, z, h, h, yaw));
  const top = hi + high;
  out.at(x, z, lo);
  out.add('masonry', mud({ w: size, d: size, radius: 0.06, wobble: 0.014, step: 4, rings: blockRings(0, top - lo + 4, 0.22, 0.1) }, x, lo - 4, z, yaw, col));
  const f = new Frame(x, z, yaw);
  for (const s of [-1, 1]) {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const o = -h + 1 + ((i + 0.5) * (size - 2)) / n;
      out.add('masonry', box(1.3, 1.2, 0.6, ...swap(f.at(o, s * (h - 0.5)), top - 0.05), yaw, col));
      out.add('masonry', box(0.6, 1.2, 1.3, ...swap(f.at(s * (h - 0.5), o), top - 0.05), yaw, col));
    }
    out.add('dark', box(0.34, 1.3, 0.2, ...swap(f.at(0, s * (h - 0.2)), top - 3.6), yaw, DARK), 'main', glows ? 0.4 : 0);
  }
  if (glows) {
    const [gx, gz] = f.at(0, -h - 0.2);
    glows.push({ x: gx, y: top - 3, z: gz, dx: -Math.sin(yaw), dz: -Math.cos(yaw), size: 0.55 });
  }
}

function rotated(x: number, z: number, lx: number, lz: number, yaw: number): [number, number] {
  const [ox, oz] = rot(lx, lz, yaw);
  return [x + ox, z + oz];
}

export function monuments(out: PieceCollector, obstacles: Obstacle[]): Glow[] {
  const glows: Glow[] = [];
  for (const c of CHURCHES) church(out, c, glows);
  cityWall(out, glows, obstacles);
  return glows;
}

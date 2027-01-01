/**
 * Hundreds of small like things in one shape: poles, trunks, fronds, ropes, clods of mud and
 * hanging cloth, written straight into the buffers. For roofs and walls that are laid piece
 * by piece, where one geometry for each would take too long to build.
 */
import { BufferGeometry, Float32BufferAttribute, type Color } from 'three';
import { TAU } from '../core/math';

export type Point = readonly [number, number, number];

export class Sheaf {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly uv: number[] = [];
  private readonly col: number[] = [];
  private readonly idx: number[] = [];

  get empty(): boolean {
    return this.idx.length === 0;
  }

  private put(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: Color, tone = 1): number {
    const l = Math.hypot(nx, ny, nz) || 1;
    this.pos.push(x, y, z);
    this.nor.push(nx / l, ny / l, nz / l);
    this.uv.push(u, v);
    this.col.push(c.r * tone, c.g * tone, c.b * tone);
    return this.pos.length / 3 - 1;
  }

  /** A round pole from `a` to `b`, closed at its ends. `scales`: how many scales of a palm go around it. */
  rod(a: Point, b: Point, r0: number, r1: number, color: Color, sides = 6, o: { rings?: number; scales?: number; bend?: number; caps?: boolean; from?: number } = {}): void {
    const { rings = 1, scales = 0, bend = 0, caps = true, from = 0 } = o;
    const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(dx, dy, dz) || 1e-6;
    const [tx, ty, tz] = [dx / len, dy / len, dz / len];
    // Two directions across it.
    const flat = Math.hypot(tx, tz);
    const [ux, uy, uz] = flat > 0.3 ? [tz / flat, 0, -tx / flat] : [1, 0, 0];
    const [wx, wy, wz] = [ty * uz - tz * uy, tz * ux - tx * uz, tx * uy - ty * ux];
    const start = this.pos.length / 3;
    const around = scales ? scales * 0.115 : TAU * r0;
    for (let j = 0; j <= rings; j++) {
      const t = j / rings;
      const off = bend * Math.sin(Math.PI * t);
      for (let i = 0; i <= sides; i++) {
        const k = (i % sides) / sides;
        const [c, s] = [Math.cos(k * TAU), Math.sin(k * TAU)];
        // A trunk is thickest a little above the ground and never quite round.
        const r = (r0 + (r1 - r0) * t) * (scales ? 1 + 0.045 * Math.sin(k * TAU * 2 + from * 5 + t * 4) + 0.05 * Math.sin(t * 23 + from * 9) * Math.sin(k * TAU * 3 + t * 9) : 1);
        const [nx, ny, nz] = [ux * c + wx * s, uy * c + wy * s, uz * c + wz * s];
        this.put(a[0] + dx * t + ux * off + nx * r, a[1] + dy * t + uy * off + ny * r, a[2] + dz * t + uz * off + nz * r, nx, ny, nz, (i / sides) * around, from + len * t, color);
      }
    }
    const m = sides + 1;
    for (let j = 0; j < rings; j++) for (let i = 0; i < sides; i++) {
      const p = start + j * m + i;
      this.idx.push(p, p + 1, p + m, p + 1, p + m + 1, p + m);
    }
    if (!caps) return;
    for (const end of [0, 1]) {
      const at = start + end * rings * m;
      const sign = end ? 1 : -1;
      const ring: number[] = [];
      for (let i = 0; i < sides; i++) ring.push(this.put(this.pos[(at + i) * 3], this.pos[(at + i) * 3 + 1], this.pos[(at + i) * 3 + 2], tx * sign, ty * sign, tz * sign, Math.cos((i / sides) * TAU) * r0, Math.sin((i / sides) * TAU) * r0, color, 0.85));
      for (let i = 1; i < sides - 1; i++) this.idx.push(ring[0], end ? ring[i] : ring[i + 1], end ? ring[i + 1] : ring[i]);
    }
  }

  /** A dry frond laid with its rib along `yaw` (0 points along +z): its tip rises by `rise` and then sinks by `sink`. */
  frond(x: number, y: number, z: number, yaw: number, len: number, wide: number, color: Color, o: { rise?: number; sink?: number; parts?: number; fold?: number; roll?: number } = {}): void {
    const { rise = 0, sink = 0, parts = 3, fold = 0.035, roll = 0 } = o;
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
    const from = Math.floor(Math.abs(x * 37 + z * 91)) % 97;
    const start = this.pos.length / 3;
    for (let j = 0; j <= parts; j++) {
      const t = j / parts;
      const w = (wide / 2) * (0.42 + 0.58 * Math.sin(Math.PI * (0.12 + 0.76 * t)));
      const h = y + rise * t - sink * t * t;
      for (const k of [-1, 0, 1]) {
        const up = k === 0 ? 0 : fold + roll * k;
        this.put(x + s * len * t + c * w * k, h + up, z + c * len * t - s * w * k, -c * (fold / w) * k * 2.4, 1, s * (fold / w) * k * 2.4, k, from + len * t, color);
      }
    }
    for (let j = 0; j < parts; j++) for (const k of [0, 1]) {
      const p = start + j * 3 + k;
      this.idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4);
    }
  }

  /** A flat clod of mud, round and uneven, closed all around. */
  clod(x: number, y: number, z: number, r: number, h: number, color: Color, rng: () => number, points = 11, uneven = 1): void {
    const turn = rng() * TAU;
    const wide = Array.from({ length: points }, () => r * (0.93 + uneven * (rng() * 0.62 - 0.31)));
    const top = this.put(x, y + h, z, 0, 1, 0, x, z, color);
    const low = this.put(x, y - 0.03, z, 0, -1, 0, x, z, color, 0.7);
    const at = (k: number, share: number, up: number, ny: number): number => {
      const a = turn + (k / points) * TAU;
      const [px, pz] = [x + Math.cos(a) * wide[k] * share, z + Math.sin(a) * wide[k] * share];
      return this.put(px, y + up, pz, Math.cos(a) * 0.6, ny, Math.sin(a) * 0.6, px, pz, color, ny < 0 ? 0.7 : 1);
    };
    const inner = wide.map((_, k) => at(k, 0.72, h * 0.9, 1));
    const rim = wide.map((_, k) => at(k, 1, 0, 1.6));
    const under = wide.map((_, k) => at(k, 0.98, -0.02, -1));
    for (let k = 0; k < points; k++) {
      const n = (k + 1) % points;
      this.idx.push(top, inner[n], inner[k], inner[k], inner[n], rim[k], inner[n], rim[n], rim[k], low, under[k], under[n]);
    }
  }

  /** A bed of earth over a flat roof: its edges are rounded and wander, its top is uneven. */
  bed(x0: number, x1: number, z0: number, z1: number, y: number, h: number, step: number, color: Color, uneven: (x: number, z: number) => number): void {
    const [w, d] = [x1 - x0, z1 - z0];
    const line = (l: number): number[] => {
      const n = Math.max(1, Math.round((l - 0.24) / step));
      return [0, 0, 0.05, 0.12, ...Array.from({ length: n - 1 }, (_, i) => 0.12 + ((i + 1) * (l - 0.24)) / n), l - 0.12, l - 0.05, l, l];
    };
    const [us, vs] = [line(w), line(d)];
    const last = [us.length - 1, vs.length - 1];
    const at = (i: number, j: number): [number, number, number] => {
      const [u, v] = [us[i], vs[j]];
      const [px, pz] = [x0 + u, z0 + v];
      const skirt = i === 0 || j === 0 || i === last[0] || j === last[1];
      const edge = Math.min(u, v, w - u, d - v);
      const round = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, edge / 0.12)) ** 2));
      const wander = 0.05 * uneven(px * 0.8 + 9, pz * 0.8) * (edge < 0.2 ? 1 : 0);
      return [px + (u < w / 2 ? -wander : wander) * Number(u < 0.2 || u > w - 0.2), y + (skirt ? -0.02 : h * (0.55 + 0.45 * round) + 0.03 * uneven(px, pz)), pz + (v < d / 2 ? -wander : wander) * Number(v < 0.2 || v > d - 0.2)];
    };
    const start = this.pos.length / 3;
    const m = us.length;
    for (let j = 0; j < vs.length; j++) for (let i = 0; i < m; i++) {
      const [a, b, c, e] = [at(Math.max(i - 1, 0), j), at(Math.min(i + 1, last[0]), j), at(i, Math.max(j - 1, 0)), at(i, Math.min(j + 1, last[1]))];
      const [px, py, pz] = at(i, j);
      const [fx, fz] = [Math.max(Math.abs(b[0] - a[0]), 0.02), Math.max(Math.abs(e[2] - c[2]), 0.02)];
      this.put(px, py, pz, -(b[1] - a[1]) / fx, 1, -(e[1] - c[1]) / fz, px, pz, color);
    }
    for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < m - 1; i++) {
      const p = start + j * m + i;
      this.idx.push(p, p + m, p + 1, p + 1, p + m, p + m + 1);
    }
  }

  /** A rope wound once around something, `tilt` out of the level. */
  loop(x: number, y: number, z: number, r: number, thick: number, tilt: number, turn: number, color: Color, sides = 12): void {
    const at = (i: number): Point => {
      const a = (i / sides) * TAU;
      return [x + Math.cos(a) * r, y + Math.cos(a - turn) * tilt, z + Math.sin(a) * r];
    };
    for (let i = 0; i < sides; i++) this.rod(at(i), at(i + 1), thick, thick, color, 4, { caps: false });
  }

  /** Cloth that hangs from `y1` to `y0`, across `yaw` (0 faces +z), in folds. */
  hanging(x: number, z: number, yaw: number, w: number, y0: number, y1: number, color: Color, seed: number, folds = 0.03): void {
    const [nu, nv] = [Math.max(8, Math.round(w / 0.09)), 5];
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    const start = this.pos.length / 3;
    const depth = (u: number, v: number): number => folds * (0.35 + 0.65 * v) * (Math.sin(u * w * 13 + seed) + 0.5 * Math.sin(u * w * 29 + seed * 2.3 + v * 1.6));
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        const along = (u - 0.5) * w;
        const out = depth(u, v);
        const lean = (depth(u + 0.01, v) - depth(u - 0.01, v)) / (0.02 * w);
        // Its lower edge is uneven.
        const y = y1 + (y0 - y1) * v + (j === nv ? 0.02 * Math.sin(u * 17 + seed) : 0);
        this.put(x + along * c + out * s, y, z - along * s + out * c, s - lean * c, 0, c + lean * s, u * w, y, color);
      }
    }
    const m = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const p = start + j * m + i;
      this.idx.push(p, p + m, p + 1, p + 1, p + m, p + m + 1);
    }
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  }
}

/**
 * The land of the oasis for the simulations that are set around Madinah: heights, valleys,
 * lava, ways and gardens, all in the metres of geography.ts. The same ground as in "Madinah
 * (Yathrib)", from the same measurements. The master copy is shared-madinah/land.ts;
 * shared-madinah/share.mjs copies it into the simulations.
 */
import { HILLS, LAVA, SETTLEMENTS, VALLEYS, type XZ } from './geography';
import { Noise } from './noise';
import { FIELDS, GARDENS, WAYS } from './plan';
import { FAR, NEAR, type ReliefGrid } from './reliefData';

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
const smooth = (e0: number, e1: number, v: number): number => {
  const t = clamp((v - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// ------------------------------------------------------------------ what lies on the ground

const wander = new Noise(733);

/** A smooth line through points, in pieces of about `step` metres, straying up to `stray` metres as nature does. */
export function curve(p: readonly XZ[], step: number, stray = 0, closed = false): XZ[] {
  const out: XZ[] = [];
  const n = p.length;
  const get = (i: number): XZ => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      const f = (q: 0 | 1): number => b[q] + 0.5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + t * (3 * (b[q] - c[q]) + d[q] - a[q])));
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  if (!stray) return out;
  return out.map(([x, z], i) => {
    const hold = closed ? 1 : smooth(0, 3, Math.min(i, out.length - 1 - i));
    return [x + stray * hold * wander.fbm(x / 130, z / 130, 2), z + stray * hold * wander.fbm(x / 130 + 40, z / 130, 2)];
  });
}

/** Distances are kept in sixteenths of a metre. */
const UNIT = 16;
const FAR_OFF = 32767;

/** How far each point is from the bed of a valley, the edge of the lava and a trodden way, and where gardens are. */
class Cover {
  readonly nx: number;
  readonly nz: number;
  readonly bed: Int16Array;
  readonly deep: Uint8Array;
  readonly lava: Int16Array;
  readonly way: Int16Array;
  readonly garden: Uint8Array;

  constructor(readonly x0: number, readonly z0: number, x1: number, z1: number, readonly cell: number) {
    this.nx = Math.round((x1 - x0) / cell);
    this.nz = Math.round((z1 - z0) / cell);
    const n = this.nx * this.nz;
    this.bed = new Int16Array(n).fill(FAR_OFF);
    this.deep = new Uint8Array(n);
    this.lava = new Int16Array(n).fill(-FAR_OFF);
    this.way = new Int16Array(n).fill(FAR_OFF);
    this.garden = new Uint8Array(n);
    for (const v of VALLEYS) this.line(this.bed, curve(v.line, 45, v.half), v.half, 70, (k) => (this.deep[k] = Math.round(v.deep * 10)));
    for (const f of LAVA) this.area(curve(f.edge, 45, 26, true));
  }

  /** Writes the distance to a line, less `half`, wherever that is nearer than what is there. */
  line(to: Int16Array, p: readonly XZ[], half: number, reach: number, also?: (k: number) => void): void {
    const { x0, z0, cell, nx, nz } = this;
    const r = half + reach;
    for (let s = 0; s < p.length - 1; s++) {
      const [[ax, az], [bx, bz]] = [p[s], p[s + 1]];
      const [dx, dz] = [bx - ax, bz - az];
      const l2 = dx * dx + dz * dz || 1;
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / cell));
      const i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + r - x0) / cell));
      const j0 = Math.max(0, Math.floor((Math.min(az, bz) - r - z0) / cell));
      const j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz) + r - z0) / cell));
      for (let j = j0; j <= j1; j++) {
        const pz = z0 + (j + 0.5) * cell - az;
        for (let i = i0; i <= i1; i++) {
          const px = x0 + (i + 0.5) * cell - ax;
          const t = clamp((px * dx + pz * dz) / l2, 0, 1);
          const d = Math.hypot(px - dx * t, pz - dz * t);
          if (d > r) continue;
          const k = j * nx + i;
          const v = Math.round((d - half) * UNIT);
          if (v >= to[k]) continue;
          to[k] = v;
          also?.(k);
        }
      }
    }
  }

  /** Marks what lies inside a closed outline, with the distance to its edge. */
  private area(p: readonly XZ[]): void {
    const { x0, z0, cell, nx, nz } = this;
    const edge = new Int16Array(nx * nz).fill(FAR_OFF);
    this.line(edge, [...p, p[0]], 0, 90);
    const cross: number[] = [];
    for (let j = 0; j < nz; j++) {
      const z = z0 + (j + 0.5) * cell;
      cross.length = 0;
      for (let s = 0; s < p.length; s++) {
        const [[ax, az], [bx, bz]] = [p[s], p[(s + 1) % p.length]];
        if (az > z !== bz > z) cross.push(ax + ((z - az) / (bz - az)) * (bx - ax));
      }
      cross.sort((a, b) => a - b);
      let c = 0;
      for (let i = 0; i < nx; i++) {
        const x = x0 + (i + 0.5) * cell;
        while (c < cross.length && cross[c] < x) c++;
        const k = j * nx + i;
        const v = c & 1 ? edge[k] : -edge[k];
        if (v > this.lava[k]) this.lava[k] = v;
      }
    }
  }

  /** Marks a rectangle turned by `yaw` about its middle. */
  till(x: number, z: number, w: number, d: number, yaw: number, mark: number): void {
    const { x0, z0, cell, nx, nz, garden } = this;
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    const r = Math.hypot(w, d) / 2 + cell;
    for (let j = Math.max(0, Math.floor((z - r - z0) / cell)); j <= Math.min(nz - 1, Math.ceil((z + r - z0) / cell)); j++) {
      for (let i = Math.max(0, Math.floor((x - r - x0) / cell)); i <= Math.min(nx - 1, Math.ceil((x + r - x0) / cell)); i++) {
        const [dx, dz] = [x0 + (i + 0.5) * cell - x, z0 + (j + 0.5) * cell - z];
        const inside = Math.min(w / 2 - Math.abs(dx * c - dz * s), d / 2 - Math.abs(dx * s + dz * c));
        const v = Math.round(255 * mark * clamp(0.5 + inside / cell, 0, 1));
        const k = j * nx + i;
        if (v > garden[k]) garden[k] = v;
      }
    }
  }

  holds(x: number, z: number): boolean {
    const [u, v] = [(x - this.x0) / this.cell, (z - this.z0) / this.cell];
    return u > 1 && v > 1 && u < this.nx - 1 && v < this.nz - 1;
  }

  /** Smooth value between the cells. */
  read(a: Int16Array | Uint8Array, x: number, z: number): number {
    const u = clamp((x - this.x0) / this.cell - 0.5, 0, this.nx - 1.001);
    const v = clamp((z - this.z0) / this.cell - 0.5, 0, this.nz - 1.001);
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [f, g] = [u - i, v - j];
    const k = j * this.nx + i;
    return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + this.nx] * (1 - f) + a[k + this.nx + 1] * f) * g;
  }

  depth(x: number, z: number): number {
    const i = clamp(Math.floor((x - this.x0) / this.cell), 0, this.nx - 1);
    const j = clamp(Math.floor((z - this.z0) / this.cell), 0, this.nz - 1);
    return this.deep[j * this.nx + i] / 10;
  }
}

/** The oasis in cells of 7 m, and the country around it in coarser ones. */
const FINE = new Cover(-4720, -5520, 4020, 4720, 7);
const COARSE = new Cover(-9600, -9600, 9600, 9600, 24);
for (const w of WAYS) FINE.line(FINE.way, w.line, w.half, 30);
for (const [x, z, w, d, yaw] of GARDENS) FINE.till(x, z, w, d, yaw, 1);
for (const [x, z, w, d, yaw] of FIELDS) FINE.till(x, z, w, d, yaw, 0.75);
const of = (x: number, z: number): Cover => (FINE.holds(x, z) ? FINE : COARSE);

/** Metres to the bed of the nearest valley (up to about 70), less than 0 within it. */
export function bedAt(x: number, z: number): number {
  const c = of(x, z);
  return Math.min(200, c.read(c.bed, x, z) / UNIT);
}

/** Metres into the lava, less than 0 outside it (within about 90 m of its edge). */
export function lavaIn(x: number, z: number): number {
  const c = of(x, z);
  return clamp(c.read(c.lava, x, z) / UNIT, -200, 200);
}

/** 0..1 how much of the ground is lava. */
export function lavaAt(x: number, z: number): number {
  const d = lavaIn(x, z);
  return d < -14 ? 0 : d > 20 ? 1 : smooth(-14, 20, d);
}

/** Metres to the edge of the nearest trodden way (up to about 30), less than 0 on it. */
export const wayEdge = (x: number, z: number): number => (FINE.holds(x, z) ? Math.min(200, FINE.read(FINE.way, x, z) / UNIT) : 200);

/** 0..1 how much of the ground is a garden; about 0.75 in open fields. */
export const gardenAt = (x: number, z: number): number => (FINE.holds(x, z) ? FINE.read(FINE.garden, x, z) / 255 : 0);

/** What a ground shader needs to draw ways, gardens and beds finer than the mesh: red = metres to the edge of a way and blue = to a bed, both (v + 8) * 8; green = gardens. */
export function coverPixels(): { data: Uint8Array; nx: number; nz: number; x0: number; z0: number; cell: number } {
  const { nx, nz, x0, z0, cell, way, bed, garden } = FINE;
  const data = new Uint8Array(nx * nz * 4);
  const metres = (v: number): number => clamp(Math.round((v / UNIT + 8) * 8), 0, 255);
  for (let k = 0; k < nx * nz; k++) {
    data[k * 4] = metres(way[k]);
    data[k * 4 + 1] = garden[k];
    data[k * 4 + 2] = metres(bed[k]);
    data[k * 4 + 3] = 255;
  }
  return { data, nx, nz, x0, z0, cell };
}

/** The quarter that is nearest to a point, and how far its edge is (less than 0 within it). */
export function quarterAt(x: number, z: number): { id: string; edge: number } {
  let best = { id: '', edge: Infinity };
  for (const s of SETTLEMENTS) {
    const edge = Math.hypot(x - s.x, z - s.z) - s.r;
    if (edge < best.edge) best = { id: s.id, edge };
  }
  return best;
}

// ------------------------------------------------------------------ heights

interface Grid {
  half: number;
  n: number;
  h: Float32Array;
}

function unpack(g: ReliefGrid): Grid {
  const bytes = atob(g.rows);
  const h = new Float32Array(g.n * g.n);
  for (let i = 0; i < h.length; i++) h[i] = (bytes.charCodeAt(i * 2) | (bytes.charCodeAt(i * 2 + 1) << 8)) / 4 - 100;
  return { half: g.half, n: g.n, h };
}

/** The lowest ground within `r` cells, smoothed: the floors of the valleys, without the mountains. */
function floorOf(g: Grid, r: number): Grid {
  let from = g.h;
  for (const low of [true, false, false]) {
    for (const [step, jump] of [[1, g.n], [g.n, 1]]) {
      const out = new Float32Array(from.length);
      for (let l = 0; l < g.n; l++) {
        for (let i = 0; i < g.n; i++) {
          let v = low ? Infinity : 0;
          for (let q = -r; q <= r; q++) {
            const at = from[l * jump + clamp(i + q, 0, g.n - 1) * step];
            if (low) v = Math.min(v, at);
            else v += at / (2 * r + 1);
          }
          out[l * jump + i * step] = v;
        }
      }
      from = out;
    }
  }
  return { half: g.half, n: g.n, h: from };
}

const near = unpack(NEAR);
const far = unpack(FAR);
const nearFloor = floorOf(near, 4);
const farFloor = floorOf(far, 2);

const cubic = (a: number, b: number, c: number, d: number, t: number): number => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

const col = [0, 0, 0, 0];
/** Smooth height between the measured points. */
function sample(g: Grid, x: number, z: number): number {
  const at = (v: number): number => clamp(((v + g.half) / (2 * g.half)) * (g.n - 1), 0, g.n - 1.0001);
  const [u, v] = [at(x), at(z)];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  for (let q = 0; q < 4; q++) {
    const row = clamp(j + q - 1, 0, g.n - 1) * g.n;
    const p = (k: number): number => g.h[row + clamp(i + k, 0, g.n - 1)];
    col[q] = cubic(p(-1), p(0), p(1), p(2), u - i);
  }
  return cubic(col[0], col[1], col[2], col[3], v - j);
}

/** Height above the sea of the site of the Prophet's Mosque, which is 0 here. */
const BASE = 604;

const measuredOut = { h: 0, floor: 0 };
function measured(x: number, z: number): typeof measuredOut {
  const w = smooth(0.86, 0.99, Math.max(Math.abs(x), Math.abs(z)) / near.half);
  let [h, floor] = [0, 0];
  if (w < 1) [h, floor] = [sample(near, x, z), sample(nearFloor, x, z)];
  if (w > 0) {
    h += (sample(far, x, z) - h) * w;
    floor += (sample(farFloor, x, z) - floor) * w;
  }
  measuredOut.h = h - BASE;
  measuredOut.floor = floor - BASE;
  return measuredOut;
}

const rough = new Noise(4127);
const world = new Noise(1949);

const hill = (id: string): (typeof HILLS)[number] => HILLS.find((h) => h.id === id)!;
/** Hills smaller than what the satellite could see: middle, half axes, height. */
const KNOLLS = [
  { at: hill('dhubab'), a: 46, b: 34, up: 11 },
  { at: hill('rumah'), a: 78, b: 34, up: 13 },
];

/** How high a point rises above the floor of the land around it: large on mountains, about 0 on the plain. */
export function riseAt(x: number, z: number): number {
  const { h, floor } = measured(x, z);
  return Math.max(0, h - floor);
}

/** Height of the untouched ground in metres, 0 at the site of the Prophet's Mosque. `archers`: with the hill of the archers. */
export function landHeight(x: number, z: number, archers = true): number {
  const { h, floor } = measured(x, z);
  const rise = Math.max(0, h - floor);
  const steep = smooth(9, 48, rise);
  let y = h;
  if (steep > 0) {
    const e = 24;
    const gx = (measured(x + e, z).h - h) / e;
    const gz = (measured(x, z + e).h - h) / e;
    // Satellites round the crests off: they are drawn sharper and a little higher here.
    const crest = world.crests(x / 620 + 4.1, z / 620 - 2.3, 4, 0.48);
    y = floor + rise * (1 + steep * (0.5 * Math.pow(crest, 1.15) - 0.16));
    y += 1.25 * steep * world.erosion(x, z, gx, gz, 260, 4);
    y += steep * (9 * (rough.ridged(x / 130, z / 130, 3) - 0.4) + 2.4 * rough.noise(x / 31, z / 31));
  }
  if (steep < 1) y += (0.55 * rough.fbm(x / 170, z / 170, 2) + 0.07 * rough.noise(x / 9, z / 9)) * (1 - steep);
  for (const { at, a, b, up } of archers ? KNOLLS : KNOLLS.slice(0, 1)) {
    const d = Math.hypot((x - at.x) / a, (z - at.z) / b);
    if (d < 1.3) y += up * (1 - smooth(0.1, 1.15 + 0.15 * rough.noise(x / 22, z / 22), d)) * (0.8 + 0.4 * rough.ridged(x / 38, z / 38, 2));
  }
  const bed = bedAt(x, z);
  const lava = lavaIn(x, z);
  if (lava > -24) {
    // A flood of lava that froze: a ragged edge, then humps, cracks and hollows.
    const on = smooth(-20, 14, lava + 12 * rough.noise(x / 34, z / 34)) * smooth(4, 34, bed) * (1 - steep);
    if (on > 0) y += on * (1.5 + 2.3 * rough.ridged(x / 74, z / 74, 3) + 0.55 * rough.noise(x / 11, z / 11));
  }
  if (bed < 14) {
    // The bed is cut into the plain, with steep banks of silt and bars of gravel.
    const cut = 1 - smooth(-2.5, 7 + 3 * rough.noise(x / 26, z / 26), bed);
    if (cut > 0) y -= cut * (of(x, z).depth(x, z) - 0.35 * rough.noise(x / 19, z / 19));
  }
  return y;
}

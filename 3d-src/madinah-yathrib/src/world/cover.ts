/**
 * What lies on the ground, drawn from the geography (map/geography.ts) into rasters: how
 * far a point is from the bed of a valley, from the edge of the lava and from a trodden
 * way, and where gardens are. A fine raster covers the land one can walk over, a coarse
 * one the country around it. The ground's shader reads the same rasters as textures.
 */
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RGFormat, UnsignedByteType } from 'three';
import { clamp, clamp01, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { LAVA, TRENCH, VALLEYS, WORLD, type XZ } from './map/geography';

const wander = new SimplexNoise2D(733);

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
    const hold = closed ? 1 : smoothstep(0, 3, Math.min(i, out.length - 1 - i));
    return [x + stray * hold * wander.fbm(x / 130, z / 130, 2), z + stray * hold * wander.fbm(x / 130 + 40, z / 130, 2)];
  });
}

/** Distances are kept in sixteenths of a metre. */
const UNIT = 16;
const FAR_OFF = 32767;

class Raster {
  readonly nx: number;
  readonly nz: number;
  /** Metres to the bed of the nearest valley, less than 0 within it. */
  readonly bed: Int16Array;
  /** Depth of that valley, in tenths of a metre. */
  readonly deep: Uint8Array;
  /** Metres into the lava, less than 0 outside it. */
  readonly lava: Int16Array;
  /** Metres to the edge of the nearest way, less than 0 on it. */
  readonly lane: Int16Array;
  readonly garden: Uint8Array;
  /** Metres from the middle of the trench, less than 0 on its outer side; and how deep it is there, 0..255. */
  readonly ditch: Int16Array;
  readonly dug: Uint8Array;

  constructor(readonly x0: number, readonly z0: number, x1: number, z1: number, readonly cell: number) {
    this.nx = Math.round((x1 - x0) / cell);
    this.nz = Math.round((z1 - z0) / cell);
    const n = this.nx * this.nz;
    this.bed = new Int16Array(n).fill(FAR_OFF);
    this.deep = new Uint8Array(n);
    this.lava = new Int16Array(n).fill(-FAR_OFF);
    this.lane = new Int16Array(n).fill(FAR_OFF);
    this.garden = new Uint8Array(n);
    this.ditch = new Int16Array(n).fill(FAR_OFF);
    this.dug = new Uint8Array(n);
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
          const t = clamp01((px * dx + pz * dz) / l2);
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

  near(a: Uint8Array, x: number, z: number): number {
    const i = clamp(Math.floor((x - this.x0) / this.cell), 0, this.nx - 1);
    const j = clamp(Math.floor((z - this.z0) / this.cell), 0, this.nz - 1);
    return a[j * this.nx + i];
  }

  /** Red: ways; green: lava; blue: beds of the valleys; alpha: gardens. 0.5 is the edge of each of the first three. */
  texture(): DataTexture {
    const { nx, nz, lane, lava, bed, garden } = this;
    const data = new Uint8Array(nx * nz * 4);
    // A way 4 m wide must not vanish in a coarse raster.
    const sharp = (v: number, m: number): number => clamp(Math.round(127.5 - (v / UNIT / m) * 127.5), 0, 255);
    for (let k = 0, o = 0; k < nx * nz; k++, o += 4) {
      data[o] = sharp(lane[k], 6);
      data[o + 1] = sharp(-lava[k], 40);
      data[o + 2] = sharp(bed[k], 16);
      data[o + 3] = garden[k];
    }
    const t = new DataTexture(data, nx, nz, RGBAFormat, UnsignedByteType);
    t.magFilter = LinearFilter;
    t.minFilter = LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = ClampToEdgeWrapping;
    t.needsUpdate = true;
    return t;
  }
}

const M = 120;
export const FINE = new Raster(WORLD.x0 - M, WORLD.z0 - M, WORLD.x1 + M, WORLD.z1 + M, 5);
export const COARSE = new Raster(-9600, -9600, 9600, 9600, 24);

const of = (x: number, z: number): Raster => (FINE.holds(x, z) ? FINE : COARSE);

/** Metres to the bed of the nearest valley (up to about 70), less than 0 within it. */
export function bedAt(x: number, z: number): number {
  const r = of(x, z);
  return Math.min(200, r.read(r.bed, x, z) / UNIT);
}

/** How deep that valley is cut. */
export function bedDepth(x: number, z: number): number {
  const r = of(x, z);
  return r.near(r.deep, x, z) / 10;
}

/** Metres into the lava, less than 0 outside it (within about 90 m of its edge). */
export function lavaIn(x: number, z: number): number {
  const r = of(x, z);
  return clamp(r.read(r.lava, x, z) / UNIT, -200, 200);
}

/** 0..1 how much of the ground is lava. */
export const lavaAt = (x: number, z: number): number => {
  const d = lavaIn(x, z);
  return d < -14 ? 0 : d > 20 ? 1 : smoothstep(-14, 20, d);
};

/** Metres to the edge of the nearest trodden way (up to about 30), less than 0 on it. */
export const laneEdge = (x: number, z: number): number => (FINE.holds(x, z) ? Math.min(200, FINE.read(FINE.lane, x, z) / UNIT) : 200);

/** 0..1 how trodden the ground is. */
export const laneAt = (x: number, z: number): number => 1 - smoothstep(-0.4, 2.2, laneEdge(x, z));

export const gardenAt = (x: number, z: number): number => (FINE.holds(x, z) ? FINE.read(FINE.garden, x, z) / 255 : 0);

/** Draws a trodden way; `half` is half its width. */
export function tread(p: readonly XZ[], half: number): void {
  FINE.line(FINE.lane, p, half, 30);
}

/** Clears the trodden ways from a rectangle, and treads all of it instead. */
export function treadPlace(x: number, z: number, hw: number, hd: number, yaw: number): void {
  const { x0, z0, cell, nx, nz, lane } = FINE;
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  const r = Math.hypot(hw, hd) + 3 * cell;
  for (let j = Math.max(0, Math.floor((z - r - z0) / cell)); j <= Math.min(nz - 1, Math.ceil((z + r - z0) / cell)); j++) {
    for (let i = Math.max(0, Math.floor((x - r - x0) / cell)); i <= Math.min(nx - 1, Math.ceil((x + r - x0) / cell)); i++) {
      const [dx, dz] = [x0 + (i + 0.5) * cell - x, z0 + (j + 0.5) * cell - z];
      const out = Math.max(Math.abs(dx * c - dz * s) - hw, Math.abs(dx * s + dz * c) - hd);
      const k = j * nx + i;
      lane[k] = Math.min(lane[k], Math.round(out * UNIT));
    }
  }
}

/** How far to either side of its middle the trench and its bank are kept. */
const DITCH_REACH = 22;

/**
 * Digs a trench along a line; its bank lies to the left of whoever follows the line, and
 * the ground runs through where a road crosses it.
 */
export function dig(p: readonly XZ[]): void {
  const { x0, z0, cell, nx, nz, ditch, dug } = FINE;
  const at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const whole = at[at.length - 1];
  for (let s = 0; s < p.length - 1; s++) {
    const [[ax, az], [bx, bz]] = [p[s], p[s + 1]];
    const [dx, dz] = [bx - ax, bz - az];
    const l = Math.hypot(dx, dz) || 1;
    const r = DITCH_REACH;
    for (let j = Math.max(0, Math.floor((Math.min(az, bz) - r - z0) / cell)); j <= Math.min(nz - 1, Math.ceil((Math.max(az, bz) + r - z0) / cell)); j++) {
      const pz = z0 + (j + 0.5) * cell - az;
      for (let i = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / cell)); i <= Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + r - x0) / cell)); i++) {
        const px = x0 + (i + 0.5) * cell - ax;
        const t = clamp01((px * dx + pz * dz) / (l * l));
        const d = Math.hypot(px - dx * t, pz - dz * t);
        const k = j * nx + i;
        if (d > r || Math.round(d * UNIT) >= Math.abs(ditch[k])) continue;
        ditch[k] = Math.round((pz * dx - px * dz < 0 ? d : -d) * UNIT);
        const along = at[s] + t * l;
        dug[k] = Math.round(255 * smoothstep(0, 16, Math.min(along, whole - along)) * smoothstep(3, 10, laneEdge(x0 + (i + 0.5) * cell, z0 + (j + 0.5) * cell)));
      }
    }
  }
}

/** Metres from the middle of the trench: positive on the side of its bank, far more than its width where there is none. */
export const ditchAt = (x: number, z: number): number => (FINE.holds(x, z) ? FINE.read(FINE.ditch, x, z) / UNIT : 200);
/** Metres from the middle of the trench that its picture tells apart, on either side. */
export const DITCH_SPAN = 20;

/** The ground about the trench as a picture: red the distance from its middle, green how deep it is; and where it lies. */
export function ditchMap(): { map: DataTexture; at: readonly [number, number, number, number] } {
  const { x0, z0, cell, nx, ditch, dug } = FINE;
  const all = TRENCH.flat();
  const [xs, zs] = [all.map((p) => p[0]), all.map((p) => p[1])];
  const cellOf = (v: number, from: number): number => Math.round((v - from) / cell);
  const [i0, i1] = [cellOf(Math.min(...xs) - 60, x0), cellOf(Math.max(...xs) + 60, x0)];
  const [j0, j1] = [cellOf(Math.min(...zs) - 60, z0), cellOf(Math.max(...zs) + 60, z0)];
  const [w, h] = [i1 - i0, j1 - j0];
  const data = new Uint8Array(w * h * 2);
  for (let j = 0, o = 0; j < h; j++) {
    for (let i = 0; i < w; i++, o += 2) {
      const k = (j0 + j) * nx + i0 + i;
      data[o] = clamp(Math.round(127.5 + (ditch[k] / UNIT / DITCH_SPAN) * 127.5), 0, 255);
      data[o + 1] = dug[k];
    }
  }
  const map = new DataTexture(data, w, h, RGFormat, UnsignedByteType);
  map.unpackAlignment = 1;
  map.magFilter = map.minFilter = LinearFilter;
  map.wrapS = map.wrapT = ClampToEdgeWrapping;
  map.needsUpdate = true;
  return { map, at: [x0 + i0 * cell, z0 + j0 * cell, 1 / (w * cell), 1 / (h * cell)] };
}

/** 0..1 how deep it is there. */
export const dugAt = (x: number, z: number): number => (FINE.holds(x, z) ? FINE.read(FINE.dug, x, z) / 255 : 0);

/** How strongly open fields of clover and of barley are marked, against 1 for a garden; the ground's shader tells them apart by it. */
export const FIELD_MARK = { clover: 0.71, barley: 0.84 } as const;

/** Marks a garden or a field: a rectangle turned by `yaw` about its middle. */
export function till(x: number, z: number, w: number, d: number, yaw: number, mark = 1): void {
  const { x0, z0, cell, nx, nz, garden } = FINE;
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  const r = Math.hypot(w, d) / 2 + cell;
  for (let j = Math.max(0, Math.floor((z - r - z0) / cell)); j <= Math.min(nz - 1, Math.ceil((z + r - z0) / cell)); j++) {
    for (let i = Math.max(0, Math.floor((x - r - x0) / cell)); i <= Math.min(nx - 1, Math.ceil((x + r - x0) / cell)); i++) {
      const [dx, dz] = [x0 + (i + 0.5) * cell - x, z0 + (j + 0.5) * cell - z];
      const inside = Math.min(w / 2 - Math.abs(dx * c - dz * s), d / 2 - Math.abs(dx * s + dz * c));
      const v = Math.round(255 * mark * clamp01(0.5 + inside / cell));
      const k = j * nx + i;
      if (v > garden[k]) garden[k] = v;
    }
  }
}

/**
 * A rectilinear height grid: fine spacing around the sanctuary, medium spacing
 * over the valley where the army marches and halts, then growing geometrically
 * towards the horizon. The terrain mesh is built from it, and collision samples
 * it with exactly the same triangle interpolation, so the walker follows what
 * is drawn.
 */
import { terrainHeight } from './layout';

export interface HeightGrid {
  xs: Float64Array;
  zs: Float64Array;
  /** Heights, row-major: h[j * xs.length + i] for (xs[i], zs[j]). */
  h: Float32Array;
}

/** One axis: a fine core, optional medium bands on either side, then geometric growth to ±extent. */
export interface AxisSpec {
  /** Fine core [min, max] and its spacing. */
  core: [number, number];
  fine: number;
  /** Medium band reaching down to this coordinate (<= core[0]) — omit for none. */
  mediumMin?: number;
  /** Medium band reaching up to this coordinate (>= core[1]) — omit for none. */
  mediumMax?: number;
  medium: number;
  /** Geometric growth of the spacing per step outside the bands. */
  growth: number;
  /** The axis spans [-extent, extent]. */
  extent: number;
}

export interface GridSpec {
  x: AxisSpec;
  z: AxisSpec;
}

/** Axis coordinates for an AxisSpec (strictly increasing). */
export function axisCoords(spec: AxisSpec): Float64Array {
  const out: number[] = [];
  const [c0, c1] = spec.core;
  const lo = spec.mediumMin ?? c0;
  const hi = spec.mediumMax ?? c1;
  // Outward from the low end: medium band, then growth.
  const left: number[] = [];
  let x = c0;
  while (x - spec.medium >= lo - 1e-6 && lo < c0) {
    x -= spec.medium;
    left.push(x);
  }
  let s = lo < c0 ? spec.medium : spec.fine;
  while (x > -spec.extent) {
    s *= spec.growth;
    x = Math.max(-spec.extent, x - s);
    left.push(x);
  }
  out.push(...left.reverse());
  // The fine core.
  const n = Math.max(1, Math.round((c1 - c0) / spec.fine));
  for (let i = 0; i <= n; i++) out.push(c0 + ((c1 - c0) * i) / n);
  // Outward from the high end.
  x = c1;
  while (x + spec.medium <= hi + 1e-6 && hi > c1) {
    x += spec.medium;
    out.push(x);
  }
  s = hi > c1 ? spec.medium : spec.fine;
  while (x < spec.extent) {
    s *= spec.growth;
    x = Math.min(spec.extent, x + s);
    out.push(x);
  }
  return Float64Array.from(out);
}

export function buildHeightGrid(spec: GridSpec, height: (x: number, z: number) => number = terrainHeight): HeightGrid {
  const xs = axisCoords(spec.x);
  const zs = axisCoords(spec.z);
  const h = new Float32Array(xs.length * zs.length);
  for (let j = 0; j < zs.length; j++) {
    for (let i = 0; i < xs.length; i++) h[j * xs.length + i] = height(xs[i], zs[j]);
  }
  return { xs, zs, h };
}

/** Index of the cell containing v (0 .. len-2), by binary search. */
export function cellIndex(axis: Float64Array, v: number): number {
  let lo = 0;
  let hi = axis.length - 1;
  if (v <= axis[0]) return 0;
  if (v >= axis[hi]) return hi - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (axis[mid] <= v) lo = mid;
    else hi = mid;
  }
  return lo;
}

/**
 * Height at (x, z) on the rendered triangles. Each cell (a = (i, j), b = (i+1, j),
 * c = (i, j+1), d = (i+1, j+1)) is split into triangles (a, c, b) and (b, c, d),
 * matching the index order used by the terrain mesh.
 */
export function sampleGrid(g: HeightGrid, x: number, z: number): number {
  const nx = g.xs.length;
  const i = cellIndex(g.xs, x);
  const j = cellIndex(g.zs, z);
  const x0 = g.xs[i];
  const x1 = g.xs[i + 1];
  const z0 = g.zs[j];
  const z1 = g.zs[j + 1];
  const fx = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  const fz = Math.min(1, Math.max(0, (z - z0) / (z1 - z0)));
  const ha = g.h[j * nx + i];
  const hb = g.h[j * nx + i + 1];
  const hc = g.h[(j + 1) * nx + i];
  const hd = g.h[(j + 1) * nx + i + 1];
  if (fx + fz <= 1) return ha + (hb - ha) * fx + (hc - ha) * fz;
  return hd + (hc - hd) * (1 - fx) + (hb - hd) * (1 - fz);
}

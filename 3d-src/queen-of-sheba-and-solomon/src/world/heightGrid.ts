/**
 * A rectilinear height grid: uniform spacing around a palace and its
 * walkable surroundings, growing geometrically towards the horizon. The
 * terrain mesh is built from it, and collision samples it with exactly the
 * same triangle interpolation, so the walker follows what is drawn.
 */

export interface HeightGrid {
  xs: Float64Array;
  zs: Float64Array;
  /** Heights, row-major: h[j * xs.length + i] for (xs[i], zs[j]). */
  h: Float32Array;
}

export interface GridSpec {
  /** Spacing inside the core (metres). */
  spacing: number;
  /** Half-size of the uniform core (metres). */
  coreHalf: number;
  /** Geometric growth of the spacing per step outside the core. */
  growth: number;
  /** Half-size of the whole grid (metres). */
  extent: number;
}

/** Axis coordinates: uniform core, then geometric growth to ±extent. */
export function axisCoords(spec: GridSpec): Float64Array {
  const pos: number[] = [];
  const n = Math.ceil(spec.coreHalf / spec.spacing);
  for (let i = 0; i <= n; i++) pos.push(i * spec.spacing);
  let x = pos[pos.length - 1];
  let s = spec.spacing;
  while (x < spec.extent) {
    s *= spec.growth;
    x += s;
    pos.push(Math.min(x, spec.extent));
  }
  const all = [...pos.slice(1).reverse().map((v) => -v), ...pos];
  return Float64Array.from(all);
}

/** Builds a grid in local coordinates around a place (height(lx, lz)). */
export function buildHeightGrid(spec: GridSpec, height: (x: number, z: number) => number): HeightGrid {
  const xs = axisCoords(spec);
  const zs = axisCoords(spec);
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

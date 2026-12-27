/**
 * Rectilinear height grids. The ground meshes are built from them, and people,
 * props and the walker sample them with exactly the same triangle
 * interpolation, so everyone stands on what is drawn.
 */

export interface HeightGrid {
  xs: Float64Array;
  zs: Float64Array;
  /** Heights, row-major: h[j * xs.length + i] for (xs[i], zs[j]). */
  h: Float32Array;
}

export function buildHeightGrid(xs: readonly number[], zs: readonly number[], height: (x: number, z: number) => number): HeightGrid {
  const h = new Float32Array(xs.length * zs.length);
  // Column by column: what depends on x alone (the coastlines) is then worked out once.
  for (let i = 0; i < xs.length; i++) for (let j = 0; j < zs.length; j++) h[j * xs.length + i] = height(xs[i], zs[j]);
  return { xs: Float64Array.from(xs), zs: Float64Array.from(zs), h };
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

export const inGrid = (g: HeightGrid, x: number, z: number, margin = 0): boolean =>
  x > g.xs[0] + margin && x < g.xs[g.xs.length - 1] - margin && z > g.zs[0] + margin && z < g.zs[g.zs.length - 1] - margin;

/**
 * Height at (x, z) on the rendered triangles. Each cell (a = (i, j), b = (i+1, j),
 * c = (i, j+1), d = (i+1, j+1)) is split into triangles (a, c, b) and (b, c, d),
 * matching the index order used by the ground meshes.
 */
export function sampleGrid(g: HeightGrid, x: number, z: number): number {
  const nx = g.xs.length;
  const i = cellIndex(g.xs, x);
  const j = cellIndex(g.zs, z);
  const fx = Math.min(1, Math.max(0, (x - g.xs[i]) / (g.xs[i + 1] - g.xs[i])));
  const fz = Math.min(1, Math.max(0, (z - g.zs[j]) / (g.zs[j + 1] - g.zs[j])));
  const ha = g.h[j * nx + i];
  const hb = g.h[j * nx + i + 1];
  const hc = g.h[(j + 1) * nx + i];
  const hd = g.h[(j + 1) * nx + i + 1];
  if (fx + fz <= 1) return ha + (hb - ha) * fx + (hc - ha) * fz;
  return hd + (hc - hd) * (1 - fx) + (hb - hd) * (1 - fz);
}

/**
 * A rectilinear height grid: fine spacing around the cave and its cliff,
 * uniform spacing over the valley, the path and the city, growing
 * geometrically towards the horizon. The terrain mesh is built from it, and
 * walking samples it with exactly the same triangle interpolation, so the
 * walker follows what is drawn.
 */
import { terrainHeight } from './layout';

export interface HeightGrid {
  xs: Float64Array;
  zs: Float64Array;
  /** Heights, row-major: h[j * xs.length + i] for (xs[i], zs[j]). */
  h: Float32Array;
}

export interface AxisSpec {
  /** Fine region [min, max] and its spacing. */
  fineMin: number;
  fineMax: number;
  fine: number;
  /** Uniform region [min, max] (contains the fine region) and its spacing. */
  uniMin: number;
  uniMax: number;
  uniform: number;
  /** Half-extent of the whole grid. */
  extent: number;
}

export interface GridSpec {
  x: AxisSpec;
  z: AxisSpec;
}

/** Walks outward from the fine region: fine -> uniform (smooth ramp) -> geometric growth to ±extent. */
export function axisCoords(a: AxisSpec): Float64Array {
  const pos: number[] = [];
  const n = Math.max(1, Math.round((a.fineMax - a.fineMin) / a.fine));
  for (let i = 0; i <= n; i++) pos.push(a.fineMin + ((a.fineMax - a.fineMin) * i) / n);
  const walk = (start: number, dir: 1 | -1, uniEnd: number): number[] => {
    const out: number[] = [];
    let x = start;
    let s = a.fine;
    const limit = dir * a.extent;
    while (dir > 0 ? x < limit : x > limit) {
      const inUniform = dir > 0 ? x < uniEnd : x > uniEnd;
      const target = inUniform ? a.uniform : a.uniform * 40;
      s = Math.min(target, s * (inUniform ? 1.12 : 1.065));
      if (!inUniform && s < a.uniform) s = a.uniform;
      x += dir * s;
      out.push(dir > 0 ? Math.min(x, limit) : Math.max(x, limit));
    }
    return out;
  };
  const right = walk(a.fineMax, 1, a.uniMax);
  const left = walk(a.fineMin, -1, a.uniMin);
  return Float64Array.from([...left.reverse(), ...pos, ...right]);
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

/** Slope (rise over run) of the rendered surface at (x, z). */
export function gridSlope(g: HeightGrid, x: number, z: number, step = 0.6): number {
  const dx = sampleGrid(g, x + step, z) - sampleGrid(g, x - step, z);
  const dz = sampleGrid(g, x, z + step) - sampleGrid(g, x, z - step);
  return Math.hypot(dx, dz) / (2 * step);
}

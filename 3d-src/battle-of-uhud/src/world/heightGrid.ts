/**
 * The heights of the land as far as the horizon, in squares of 32 by 32 cells: fine
 * on the battlefield, the hill and in the gorge, coarser with the distance from them. The
 * terrain mesh is built from it, and collision samples it with exactly the same triangles,
 * so the walker follows what is drawn. Where a square meets a coarser one, its edge
 * follows the coarser edge: there are no gaps and no steps between them.
 */
import type { QualityProfile } from '../core/types';
import { FIELD, GORGE, HAMRA_ROAD, HILL, LOCATIONS, MARCH_ROUTE, type Polyline, closestOnPolyline, outsideWalkArea, polyline, terrainHeight } from './layout';

/** Cells along each side of a square. */
export const CELLS = 32;
/** Heights along each side, with one more row all around (for the slopes at the edge). */
const ROW = CELLS + 3;
/** The smallest squares (m), with cells of 4 m, and the largest. */
const SMALLEST = 128;
const LARGEST = 4096;
/** The land that is drawn: from the hill as far as this to the north-west and the south-east. */
const X0 = -8192;
const Z0 = -8192;
const X1 = 8192;
const Z1 = 12288;

export interface Square {
  x0: number;
  z0: number;
  cell: number;
  /** Heights, row by row, from one cell before the corner. */
  h: Float32Array;
}

export interface HeightGrid {
  squares: Square[];
  /** Which square covers each piece of the smallest size. */
  at: Uint16Array;
}

/** The largest cells (m) a square may have whose middle is (x, z) and whose corners are `r` away from it. */
export type GridSpec = (x: number, z: number, r: number) => number;

const NX = (X1 - X0) / SMALLEST;
const NZ = (Z1 - Z0) / SMALLEST;

export function gridSpecFor(q: Pick<QualityProfile, 'level'>): GridSpec {
  const share = q.level === 'high' ? 1 : q.level === 'medium' ? 0.7 : 0.45;
  /** The first part of the way to Hamraʾ al-Asad, as far as it is walked. */
  const out: Polyline = polyline(HAMRA_ROAD.pts.slice(0, 10));
  return (x, z, r) => {
    const beyond = outsideWalkArea(x, z) - r;
    let cell = beyond < 0 ? 16 : beyond < 1500 * share ? 32 : beyond < 3600 ? 64 : 128;
    const near = (d: number, reach: number, to: number): void => {
      if (d - r < reach) cell = Math.min(cell, to);
    };
    const field = closestOnPolyline(FIELD, x, z).d;
    const gorge = closestOnPolyline(GORGE, x, z).d;
    near(Math.hypot(x - HILL.x, z - HILL.z), 100, 4);
    near(field, 260 * share, 4);
    near(field, 620 * share, 8);
    near(gorge, 90 * share, 4);
    near(gorge, 330 * share, 8);
    near(closestOnPolyline(MARCH_ROUTE, x, z).d, 90 * share, 8);
    near(closestOnPolyline(out, x, z).d, 90 * share, 8);
    near(Math.hypot(x - LOCATIONS.medina.x, z - LOCATIONS.medina.z), 220 * share, 8);
    // The face of Uhud above the field, and its crests on the horizon.
    if (Math.abs(x - 100) - r < 1500 && Math.abs(z + 900) - r < 700) near(0, 1, 16);
    if (Math.abs(x - 1400) - r < 2900 && Math.abs(z + 2100) - r < 1300) near(0, 1, 32);
    return cell;
  };
}

function buildSquare(x0: number, z0: number, size: number, height: (x: number, z: number) => number): Square {
  const cell = size / CELLS;
  const h = new Float32Array(ROW * ROW);
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) h[j * ROW + i] = height(x0 + (i - 1) * cell, z0 + (j - 1) * cell);
  return { x0, z0, cell, h };
}

/** The height at a corner of a cell: (i, j) from 0 to CELLS (and one beyond). */
export const heightAt = (s: Square, i: number, j: number): number => s.h[(j + 1) * ROW + i + 1];

function squareAt(g: HeightGrid, x: number, z: number): Square | null {
  const i = Math.floor((x - X0) / SMALLEST);
  const j = Math.floor((z - Z0) / SMALLEST);
  return i < 0 || j < 0 || i >= NX || j >= NZ ? null : g.squares[g.at[j * NX + i]];
}

/** Lays the edge of every square along the edge of a coarser neighbour. */
function stitch(g: HeightGrid): void {
  for (const s of g.squares) {
    const size = s.cell * CELLS;
    for (let side = 0; side < 4; side++) {
      const flat = side < 2;
      const far = side % 2 === 1;
      const [mx, mz] = flat ? [s.x0 + 1, far ? s.z0 + size + 1 : s.z0 - 1] : [far ? s.x0 + size + 1 : s.x0 - 1, s.z0 + 1];
      const o = squareAt(g, mx, mz);
      if (!o || o.cell <= s.cell) continue;
      // The corners are corners of a cell of the other square as well.
      for (let k = 1; k < CELLS; k++) {
        const along = ((flat ? s.x0 - o.x0 : s.z0 - o.z0) + k * s.cell) / o.cell;
        const a = Math.floor(along);
        const t = along - a;
        if (t === 0) continue;
        const across = far ? 0 : CELLS;
        const [p, q] = flat ? [heightAt(o, a, across), heightAt(o, a + 1, across)] : [heightAt(o, across, a), heightAt(o, across, a + 1)];
        const [i, j] = flat ? [k, far ? CELLS : 0] : [far ? CELLS : 0, k];
        s.h[(j + 1) * ROW + i + 1] = p + (q - p) * t;
      }
    }
  }
}

export function buildHeightGrid(spec: GridSpec, height: (x: number, z: number) => number = terrainHeight): HeightGrid {
  const g: HeightGrid = { squares: [], at: new Uint16Array(NX * NZ) };
  const split = (x: number, z: number, size: number): void => {
    const half = size / 2;
    if (size > SMALLEST && size / CELLS > spec(x + half, z + half, half * Math.SQRT2)) {
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) split(x + i * half, z + j * half, half);
      return;
    }
    const n = g.squares.push(buildSquare(x, z, size, height)) - 1;
    const [i0, j0, m] = [(x - X0) / SMALLEST, (z - Z0) / SMALLEST, size / SMALLEST];
    for (let j = 0; j < m; j++) g.at.fill(n, (j0 + j) * NX + i0, (j0 + j) * NX + i0 + m);
  };
  for (let z = Z0; z < Z1; z += LARGEST) for (let x = X0; x < X1; x += LARGEST) split(x, z, LARGEST);
  stitch(g);
  return g;
}

const clampTo = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

/**
 * Height at (x, z) on the rendered triangles. Each cell (a = (i, j), b = (i+1, j),
 * c = (i, j+1), d = (i+1, j+1)) is split into triangles (a, c, b) and (b, c, d),
 * matching the index order used by the terrain mesh.
 */
export function sampleGrid(g: HeightGrid, x: number, z: number): number {
  const px = clampTo(x, X0, X1 - 1e-6);
  const pz = clampTo(z, Z0, Z1 - 1e-6);
  const s = squareAt(g, px, pz) as Square;
  const u = (px - s.x0) / s.cell;
  const v = (pz - s.z0) / s.cell;
  const i = Math.min(CELLS - 1, Math.floor(u));
  const j = Math.min(CELLS - 1, Math.floor(v));
  const fx = u - i;
  const fz = v - j;
  const k = (j + 1) * ROW + i + 1;
  const hb = s.h[k + 1];
  const hc = s.h[k + ROW];
  if (fx + fz <= 1) {
    const ha = s.h[k];
    return ha + (hb - ha) * fx + (hc - ha) * fz;
  }
  const hd = s.h[k + ROW + 1];
  return hd + (hc - hd) * (1 - fx) + (hb - hd) * (1 - fz);
}

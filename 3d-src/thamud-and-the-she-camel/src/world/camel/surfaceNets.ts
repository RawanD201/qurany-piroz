/**
 * Naive Surface Nets: polygonises the zero level set of a signed distance
 * function sampled on a regular grid. One vertex per grid cell that the surface
 * crosses (the average of the edge crossings), one quad per grid edge with a
 * sign change. Produces a smooth, watertight, indexed mesh without lookup tables.
 */

export interface SdfGrid {
  /** Minimum corner of the sampled box. */
  min: readonly [number, number, number];
  /** Number of samples along x, y, z. */
  size: readonly [number, number, number];
  /** Spacing between samples. */
  cell: number;
}

export interface NetsMesh {
  positions: Float32Array;
  indices: Uint32Array;
}

/** Edges of a cube as pairs of corner indices (corner bit 0 = +x, bit 1 = +y, bit 2 = +z). */
const EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export function surfaceNets(grid: SdfGrid, sdf: (x: number, y: number, z: number) => number): NetsMesh {
  const [nx, ny, nz] = grid.size;
  const [ox, oy, oz] = grid.min;
  const h = grid.cell;
  const field = new Float32Array(nx * ny * nz);
  const idx = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  // Sample in blocks: a block whose centre is far from the surface cannot contain
  // a sign change, so it is filled with the centre's value (only signs matter there).
  const BS = 4;
  const halfDiag = ((BS - 1) * h * Math.sqrt(3)) / 2;
  for (let bk = 0; bk < nz; bk += BS) {
    for (let bj = 0; bj < ny; bj += BS) {
      for (let bi = 0; bi < nx; bi += BS) {
        const ei = Math.min(nx, bi + BS);
        const ej = Math.min(ny, bj + BS);
        const ek = Math.min(nz, bk + BS);
        const dc = sdf(ox + ((bi + ei - 1) / 2) * h, oy + ((bj + ej - 1) / 2) * h, oz + ((bk + ek - 1) / 2) * h);
        const far = Math.abs(dc) > halfDiag * 1.6 + 2 * h;
        for (let k = bk; k < ek; k++) {
          const z = oz + k * h;
          for (let j = bj; j < ej; j++) {
            const y = oy + j * h;
            for (let i = bi; i < ei; i++) field[idx(i, j, k)] = far ? dc : sdf(ox + i * h, y, z);
          }
        }
      }
    }
  }

  const cx = nx - 1;
  const cy = ny - 1;
  const cz = nz - 1;
  const cellVert = new Int32Array(cx * cy * cz).fill(-1);
  const cidx = (i: number, j: number, k: number) => i + cx * (j + cy * k);
  const pos: number[] = [];
  const corner = new Float32Array(8);

  for (let k = 0; k < cz; k++) {
    for (let j = 0; j < cy; j++) {
      for (let i = 0; i < cx; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const v = field[idx(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))];
          corner[c] = v;
          if (v < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let count = 0;
        for (const [a, b] of EDGES) {
          const va = corner[a];
          const vb = corner[b];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          const ax = a & 1;
          const ay = (a >> 1) & 1;
          const az = (a >> 2) & 1;
          const bx = b & 1;
          const by = (b >> 1) & 1;
          const bz = (b >> 2) & 1;
          sx += ax + (bx - ax) * t;
          sy += ay + (by - ay) * t;
          sz += az + (bz - az) * t;
          count++;
        }
        cellVert[cidx(i, j, k)] = pos.length / 3;
        pos.push(ox + (i + sx / count) * h, oy + (j + sy / count) * h, oz + (k + sz / count) * h);
      }
    }
  }

  const tris: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) tris.push(a, c, b, a, d, c);
    else tris.push(a, b, c, a, c, d);
  };
  // For each grid edge crossing the surface, connect the four cells around it.
  for (let k = 1; k < cz; k++) {
    for (let j = 1; j < cy; j++) {
      for (let i = 0; i < cx; i++) {
        // Edge along +x from (i, j, k).
        const v0 = field[idx(i, j, k)];
        const v1 = field[idx(i + 1, j, k)];
        if (v0 < 0 === v1 < 0) continue;
        quad(cellVert[cidx(i, j - 1, k - 1)], cellVert[cidx(i, j, k - 1)], cellVert[cidx(i, j, k)], cellVert[cidx(i, j - 1, k)], v1 < 0);
      }
    }
  }
  for (let k = 1; k < cz; k++) {
    for (let j = 0; j < cy; j++) {
      for (let i = 1; i < cx; i++) {
        const v0 = field[idx(i, j, k)];
        const v1 = field[idx(i, j + 1, k)];
        if (v0 < 0 === v1 < 0) continue;
        quad(cellVert[cidx(i - 1, j, k - 1)], cellVert[cidx(i - 1, j, k)], cellVert[cidx(i, j, k)], cellVert[cidx(i, j, k - 1)], v1 < 0);
      }
    }
  }
  for (let k = 0; k < cz; k++) {
    for (let j = 1; j < cy; j++) {
      for (let i = 1; i < cx; i++) {
        const v0 = field[idx(i, j, k)];
        const v1 = field[idx(i, j, k + 1)];
        if (v0 < 0 === v1 < 0) continue;
        quad(cellVert[cidx(i - 1, j - 1, k)], cellVert[cidx(i, j - 1, k)], cellVert[cidx(i, j, k)], cellVert[cidx(i - 1, j, k)], v1 < 0);
      }
    }
  }
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(tris) };
}

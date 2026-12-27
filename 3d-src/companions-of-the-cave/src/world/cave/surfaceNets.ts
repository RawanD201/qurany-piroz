/**
 * Naive surface nets: turns a signed distance field into a smooth triangle
 * mesh. One vertex per grid cell that the surface crosses (at the mean of the
 * edge crossings) and one quad per crossed grid edge. Front faces point into
 * the NEGATIVE side of the field (the open space of the cave).
 */

export interface SurfaceNetsOptions {
  sdf: (x: number, y: number, z: number) => number;
  min: [number, number, number];
  max: [number, number, number];
  cell: number;
  /**
   * Optional cheap field used to skip far-away samples: if |coarse| is larger
   * than `coarseMargin`, its value is used instead of `sdf` (only the sign
   * matters away from the surface).
   */
  coarse?: (x: number, y: number, z: number) => number;
  coarseMargin?: number;
}

export interface SurfaceNetsResult {
  positions: Float32Array;
  indices: Uint32Array;
}

export function surfaceNets(o: SurfaceNetsOptions): SurfaceNetsResult {
  const [x0, y0, z0] = o.min;
  const c = o.cell;
  const nx = Math.ceil((o.max[0] - x0) / c) + 1;
  const ny = Math.ceil((o.max[1] - y0) / c) + 1;
  const nz = Math.ceil((o.max[2] - z0) / c) + 1;
  const field = new Float32Array(nx * ny * nz);
  const idx = (i: number, j: number, k: number) => (k * ny + j) * nx + i;
  const margin = o.coarseMargin ?? 1;
  for (let k = 0; k < nz; k++) {
    const z = z0 + k * c;
    for (let j = 0; j < ny; j++) {
      const y = y0 + j * c;
      for (let i = 0; i < nx; i++) {
        const x = x0 + i * c;
        let v: number;
        if (o.coarse) {
          const cv = o.coarse(x, y, z);
          v = Math.abs(cv) > margin ? cv : o.sdf(x, y, z);
        } else v = o.sdf(x, y, z);
        // Never exactly zero: keeps the inside/outside test unambiguous.
        field[idx(i, j, k)] = v === 0 ? 1e-6 : v;
      }
    }
  }

  // Cell vertices.
  const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cidx = (i: number, j: number, k: number) => (k * (ny - 1) + j) * (nx - 1) + i;
  const pos: number[] = [];
  const corner = new Float32Array(8);
  const EDGES: Array<[number, number]> = [
    [0, 1], [2, 3], [4, 5], [6, 7], // along x
    [0, 2], [1, 3], [4, 6], [5, 7], // along y
    [0, 4], [1, 5], [2, 6], [3, 7], // along z
  ];
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        let neg = 0;
        for (let q = 0; q < 8; q++) {
          const v = field[idx(i + (q & 1), j + ((q >> 1) & 1), k + ((q >> 2) & 1))];
          corner[q] = v;
          if (v < 0) neg++;
        }
        if (neg === 0 || neg === 8) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let n = 0;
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
          n++;
        }
        cellVert[cidx(i, j, k)] = pos.length / 3;
        pos.push(x0 + (i + sx / n) * c, y0 + (j + sy / n) * c, z0 + (k + sz / n) * c);
      }
    }
  }

  // Quads for every crossed grid edge whose four neighbouring cells exist.
  const tris: number[] = [];
  const quad = (a: number, b: number, cc: number, d: number) => {
    if (a < 0 || b < 0 || cc < 0 || d < 0) return;
    // Split along the shorter diagonal.
    const da = (pos[a * 3] - pos[cc * 3]) ** 2 + (pos[a * 3 + 1] - pos[cc * 3 + 1]) ** 2 + (pos[a * 3 + 2] - pos[cc * 3 + 2]) ** 2;
    const db = (pos[b * 3] - pos[d * 3]) ** 2 + (pos[b * 3 + 1] - pos[d * 3 + 1]) ** 2 + (pos[b * 3 + 2] - pos[d * 3 + 2]) ** 2;
    if (da <= db) tris.push(a, b, cc, a, cc, d);
    else tris.push(a, b, d, b, cc, d);
  };
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const v0 = field[idx(i, j, k)];
        // Edge along x: neighbours in (y, z).
        if (i < nx - 1 && j > 0 && k > 0 && j < ny - 1 && k < nz - 1) {
          const v1 = field[idx(i + 1, j, k)];
          if (v0 < 0 !== v1 < 0) {
            const a = cellVert[cidx(i, j, k)];
            const b = cellVert[cidx(i, j - 1, k)];
            const cc = cellVert[cidx(i, j - 1, k - 1)];
            const d = cellVert[cidx(i, j, k - 1)];
            // Normal +x (b = y, c = z) when the open side (negative) is at +x.
            if (v1 < 0) quad(a, b, cc, d);
            else quad(d, cc, b, a);
          }
        }
        // Edge along y: neighbours in (z, x).
        if (j < ny - 1 && i > 0 && k > 0 && i < nx - 1 && k < nz - 1) {
          const v1 = field[idx(i, j + 1, k)];
          if (v0 < 0 !== v1 < 0) {
            const a = cellVert[cidx(i, j, k)];
            const b = cellVert[cidx(i, j, k - 1)];
            const cc = cellVert[cidx(i - 1, j, k - 1)];
            const d = cellVert[cidx(i - 1, j, k)];
            if (v1 < 0) quad(a, b, cc, d);
            else quad(d, cc, b, a);
          }
        }
        // Edge along z: neighbours in (x, y).
        if (k < nz - 1 && i > 0 && j > 0 && i < nx - 1 && j < ny - 1) {
          const v1 = field[idx(i, j, k + 1)];
          if (v0 < 0 !== v1 < 0) {
            const a = cellVert[cidx(i, j, k)];
            const b = cellVert[cidx(i - 1, j, k)];
            const cc = cellVert[cidx(i - 1, j - 1, k)];
            const d = cellVert[cidx(i, j - 1, k)];
            if (v1 < 0) quad(a, b, cc, d);
            else quad(d, cc, b, a);
          }
        }
      }
    }
  }
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(tris) };
}

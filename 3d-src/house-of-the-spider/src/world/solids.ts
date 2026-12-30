/**
 * The plants, the fence, the house and the trees as simple bodies, recorded where they are
 * drawn, so that no camera passes through them. Units are centimetres.
 */

/** A rod with round ends, thicker or thinner towards its end: a twig, a leaf, a trunk. A ball where both ends are one. */
export interface Rod {
  kind: 'rod';
  a: readonly [number, number, number];
  b: readonly [number, number, number];
  ra: number;
  rb: number;
}

/** An upright box, given by its middle and its half sizes. */
export interface Block {
  kind: 'block';
  at: readonly [number, number, number];
  half: readonly [number, number, number];
}

/** A gable roof: its ridge runs along x, `rise` above its eaves. */
export interface Gable {
  kind: 'gable';
  at: readonly [number, number, number];
  hx: number;
  hz: number;
  rise: number;
}

export type Solid = Rod | Block | Gable;

export const ball = (at: readonly [number, number, number], r: number): Rod => ({ kind: 'rod', a: at, b: at, ra: r, rb: r });

/** How far a point is from the surface of a body (less than 0 inside it). */
export function distanceTo(s: Solid, x: number, y: number, z: number): number {
  if (s.kind === 'rod') {
    const [ex, ey, ez] = [s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]];
    const [px, py, pz] = [x - s.a[0], y - s.a[1], z - s.a[2]];
    const l2 = ex * ex + ey * ey + ez * ez;
    const t = l2 > 0 ? Math.max(0, Math.min(1, (px * ex + py * ey + pz * ez) / l2)) : 0;
    return Math.hypot(px - ex * t, py - ey * t, pz - ez * t) - (s.ra + (s.rb - s.ra) * t);
  }
  const dx = Math.abs(x - s.at[0]);
  const dz = Math.abs(z - s.at[2]);
  if (s.kind === 'block') {
    const qx = dx - s.half[0];
    const qy = Math.abs(y - s.at[1]) - s.half[1];
    const qz = dz - s.half[2];
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz));
  }
  const slope = (y - s.at[1] - s.rise * (1 - dz / s.hz)) / Math.hypot(1, s.rise / s.hz);
  return Math.max(dx - s.hx, s.at[1] - y, slope);
}

function reach(s: Solid): [number[], number[]] {
  if (s.kind === 'rod') {
    const r = Math.max(s.ra, s.rb);
    return [s.a.map((v, i) => Math.min(v, s.b[i]) - r), s.a.map((v, i) => Math.max(v, s.b[i]) + r)];
  }
  const half = s.kind === 'block' ? s.half : [s.hx, 0, s.hz];
  const top = s.kind === 'block' ? s.half[1] : s.rise;
  return [
    [s.at[0] - half[0], s.at[1] - half[1], s.at[2] - half[2]],
    [s.at[0] + half[0], s.at[1] + top, s.at[2] + half[2]],
  ];
}

/** Finds the bodies near a point quickly: each is listed in every cell it reaches into. */
export class SolidGrid {
  private readonly cells = new Map<number, Solid[]>();

  constructor(solids: readonly Solid[], private readonly cell: number) {
    for (const s of solids) {
      const [lo, hi] = reach(s);
      const [a, b] = [lo.map((v) => Math.floor(v / cell)), hi.map((v) => Math.floor(v / cell))];
      for (let i = a[0]; i <= b[0]; i++) {
        for (let j = a[1]; j <= b[1]; j++) {
          for (let k = a[2]; k <= b[2]; k++) {
            const key = SolidGrid.key(i, j, k);
            const list = this.cells.get(key);
            if (list) list.push(s);
            else this.cells.set(key, [s]);
          }
        }
      }
    }
  }

  private static key(i: number, j: number, k: number): number {
    return ((i + 512) * 1024 + (j + 512)) * 1024 + (k + 512);
  }

  /** Whether a ball of radius `r` there touches one of them. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    const c = this.cell;
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++) {
      for (let j = Math.floor((y - r) / c); j <= Math.floor((y + r) / c); j++) {
        for (let k = Math.floor((z - r) / c); k <= Math.floor((z + r) / c); k++) {
          const list = this.cells.get(SolidGrid.key(i, j, k));
          if (list) for (const s of list) if (distanceTo(s, x, y, z) < r) return true;
        }
      }
    }
    return false;
  }
}

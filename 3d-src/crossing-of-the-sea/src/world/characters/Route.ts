import type { XZ } from '../layout';

/**
 * Arc-length parameterised polyline on the ground plane (x/z).
 * `sample(u)` returns the point and the unit tangent at distance u.
 */
export class Route {
  readonly points: ReadonlyArray<XZ>;
  readonly cumulative: Float64Array;
  readonly length: number;

  constructor(points: ReadonlyArray<XZ>) {
    // Remove duplicate consecutive points.
    const pts: XZ[] = [];
    for (const p of points) {
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.z - p.z) > 1e-3) pts.push({ x: p.x, z: p.z });
    }
    this.points = pts;
    this.cumulative = new Float64Array(pts.length);
    for (let i = 1; i < pts.length; i++) {
      this.cumulative[i] = this.cumulative[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    }
    this.length = this.cumulative[pts.length - 1];
  }

  /** Index of the segment containing u (binary search). */
  private segment(u: number): number {
    let lo = 0;
    let hi = this.points.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.cumulative[mid] <= u) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  /** Writes position and tangent at distance u (clamped) into `out`. */
  sample(u: number, out: { x: number; z: number; tx: number; tz: number }): { x: number; z: number; tx: number; tz: number } {
    const uu = Math.min(Math.max(u, 0), this.length);
    const i = this.segment(uu);
    const a = this.points[i];
    const b = this.points[i + 1] ?? a;
    const segLen = this.cumulative[i + 1] - this.cumulative[i] || 1;
    const t = (uu - this.cumulative[i]) / segLen;
    out.x = a.x + (b.x - a.x) * t;
    out.z = a.z + (b.z - a.z) * t;
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    out.tx = (b.x - a.x) / len;
    out.tz = (b.z - a.z) / len;
    return out;
  }

  /** Arc length of the route point closest to (x, z). */
  project(x: number, z: number): number {
    let best = Infinity;
    let bestU = 0;
    for (let i = 0; i < this.points.length - 1; i++) {
      const a = this.points[i];
      const b = this.points[i + 1];
      const abx = b.x - a.x;
      const abz = b.z - a.z;
      const len2 = abx * abx + abz * abz || 1;
      const t = Math.min(1, Math.max(0, ((x - a.x) * abx + (z - a.z) * abz) / len2));
      const px = a.x + abx * t;
      const pz = a.z + abz * t;
      const d = (x - px) ** 2 + (z - pz) ** 2;
      if (d < best) {
        best = d;
        bestU = this.cumulative[i] + Math.sqrt(len2) * t;
      }
    }
    return bestU;
  }
}

/**
 * A smooth path through the XZ plane (centripetal Catmull-Rom through the given
 * points), resampled densely and parameterised by arc length in metres.
 * Used for the she-camel's route and the believers' path out of the valley.
 */
import { clamp } from '../core/math';

export type XZ = readonly [number, number];

export class PathXZ {
  /** Dense samples (x, z) and cumulative arc length. */
  private readonly xs: Float64Array;
  private readonly zs: Float64Array;
  private readonly cum: Float64Array;
  /** Arc length at each control point. */
  readonly marks: number[] = [];

  constructor(readonly points: readonly XZ[], samplesPerSegment = 24) {
    const n = points.length;
    if (n < 2) throw new Error('PathXZ needs at least two points');
    const xs: number[] = [];
    const zs: number[] = [];
    const markIndex: number[] = [];
    for (let i = 0; i < n - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(n - 1, i + 2)];
      markIndex.push(xs.length);
      for (let s = 0; s < samplesPerSegment; s++) {
        const [x, z] = centripetal(p0, p1, p2, p3, s / samplesPerSegment);
        xs.push(x);
        zs.push(z);
      }
    }
    markIndex.push(xs.length);
    xs.push(points[n - 1][0]);
    zs.push(points[n - 1][1]);
    this.xs = Float64Array.from(xs);
    this.zs = Float64Array.from(zs);
    this.cum = new Float64Array(xs.length);
    for (let i = 1; i < xs.length; i++) {
      this.cum[i] = this.cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
    }
    for (const k of markIndex) this.marks.push(this.cum[k]);
  }

  get length(): number {
    return this.cum[this.cum.length - 1];
  }

  /**
   * Point at arc length `d` (clamped) written into out[0..1]; returns the heading
   * yaw (radians, local +Z along the path: direction = (sin yaw, cos yaw)).
   */
  at(d: number, out: [number, number]): number {
    const c = this.cum;
    const n = c.length;
    const x = clamp(d, 0, c[n - 1]);
    // Binary search for the segment.
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (c[mid] <= x) lo = mid;
      else hi = mid;
    }
    const span = c[hi] - c[lo];
    const t = span > 1e-9 ? (x - c[lo]) / span : 0;
    out[0] = this.xs[lo] + (this.xs[hi] - this.xs[lo]) * t;
    out[1] = this.zs[lo] + (this.zs[hi] - this.zs[lo]) * t;
    // Heading from the stretch just travelled (so a walker stopping at a point keeps
    // facing the way it arrived), looking ahead only at the very start.
    let a = Math.max(0, x - 1.0);
    let b = Math.min(c[n - 1], x + 0.05);
    if (b - a < 0.5) {
      a = 0;
      b = Math.min(c[n - 1], 0.6);
    }
    this.rawAt(a);
    const ax = this.tmp[0];
    const az = this.tmp[1];
    this.rawAt(b);
    return Math.atan2(this.tmp[0] - ax, this.tmp[1] - az);
  }

  private readonly tmp: [number, number] = [0, 0];

  private rawAt(d: number): void {
    const c = this.cum;
    let lo = 0;
    let hi = c.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (c[mid] <= d) lo = mid;
      else hi = mid;
    }
    const span = c[hi] - c[lo];
    const t = span > 1e-9 ? (d - c[lo]) / span : 0;
    this.tmp[0] = this.xs[lo] + (this.xs[hi] - this.xs[lo]) * t;
    this.tmp[1] = this.zs[lo] + (this.zs[hi] - this.zs[lo]) * t;
  }
}

function centripetal(p0: XZ, p1: XZ, p2: XZ, p3: XZ, t: number): [number, number] {
  const alpha = 0.5;
  const d = (a: XZ, b: XZ) => Math.max(1e-4, Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), alpha));
  const t0 = 0;
  const t1 = t0 + d(p0, p1);
  const t2 = t1 + d(p1, p2);
  const t3 = t2 + d(p2, p3);
  const tt = t1 + (t2 - t1) * t;
  const out: [number, number] = [0, 0];
  for (let k = 0; k < 2; k++) {
    const A1 = ((t1 - tt) / (t1 - t0)) * p0[k] + ((tt - t0) / (t1 - t0)) * p1[k];
    const A2 = ((t2 - tt) / (t2 - t1)) * p1[k] + ((tt - t1) / (t2 - t1)) * p2[k];
    const A3 = ((t3 - tt) / (t3 - t2)) * p2[k] + ((tt - t2) / (t3 - t2)) * p3[k];
    const B1 = ((t2 - tt) / (t2 - t0)) * A1 + ((tt - t0) / (t2 - t0)) * A2;
    const B2 = ((t3 - tt) / (t3 - t1)) * A2 + ((tt - t1) / (t3 - t1)) * A3;
    out[k] = ((t2 - tt) / (t2 - t1)) * B1 + ((tt - t1) / (t2 - t1)) * B2;
  }
  return out;
}

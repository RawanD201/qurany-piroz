/**
 * Everything solid as simple bodies, recorded where it is drawn, so that neither the visitor
 * nor any camera passes through it. The ship and the fish keep theirs in their own frame.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';

type Vec = readonly [number, number, number];

export interface Body {
  /** The upright box round it. */
  lo: Vec;
  hi: Vec;
  /** How far a point is from its surface, or a little less; below 0 inside it. */
  distance(x: number, y: number, z: number): number;
  /** Height of its flat top, on which one can stand. */
  top?: number;
}

/** A rod with round ends, thicker or thinner towards its end. */
export function rod(a: Vec, b: Vec, ra: number, rb = ra): Body {
  const [ax, ay, az] = a;
  const [ex, ey, ez] = [b[0] - ax, b[1] - ay, b[2] - az];
  const l2 = ex * ex + ey * ey + ez * ez;
  const r = Math.max(ra, rb);
  return {
    lo: [Math.min(ax, b[0]) - r, Math.min(ay, b[1]) - r, Math.min(az, b[2]) - r],
    hi: [Math.max(ax, b[0]) + r, Math.max(ay, b[1]) + r, Math.max(az, b[2]) + r],
    distance(x, y, z) {
      const t = l2 > 0 ? clamp01(((x - ax) * ex + (y - ay) * ey + (z - az) * ez) / l2) : 0;
      return Math.hypot(x - ax - ex * t, y - ay - ey * t, z - az - ez * t) - (ra + (rb - ra) * t);
    },
  };
}

/** Rods along a curve. */
export function bough(curve: THREE.Curve<THREE.Vector3>, n: number, r: number): Body[] {
  const p = curve.getPoints(n).map((v): Vec => [v.x, v.y, v.z]);
  return p.slice(1).map((q, i) => rod(p[i], q, r));
}

/** An upright box turned by `yaw`; `stand`: one can stand on it. */
export function box(x0: number, y0: number, z0: number, hx: number, hy: number, hz: number, yaw = 0, stand = false): Body {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const rx = Math.abs(c) * hx + Math.abs(s) * hz;
  const rz = Math.abs(s) * hx + Math.abs(c) * hz;
  return {
    lo: [x0 - rx, y0 - hy, z0 - rz],
    hi: [x0 + rx, y0 + hy, z0 + rz],
    ...(stand ? { top: y0 + hy } : {}),
    distance(x, y, z) {
      const dx = x - x0;
      const dz = z - z0;
      const qx = Math.abs(dx * c - dz * s) - hx;
      const qy = Math.abs(y - y0) - hy;
      const qz = Math.abs(dx * s + dz * c) - hz;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz));
    },
  };
}

/** A body without hollows, such as a rock, by the planes of its sides. */
export function convex(shape: THREE.BufferGeometry, m: THREE.Matrix4): Body {
  const p = shape.attributes.position;
  const at = (i: number): THREE.Vector3 => new THREE.Vector3().fromBufferAttribute(p, shape.index ? shape.index.getX(i) : i).applyMatrix4(m);
  const n = shape.index?.count ?? p.count;
  const bounds = new THREE.Box3();
  const planes: THREE.Plane[] = [];
  for (let i = 0; i + 2 < n; i += 3) {
    const [a, b, c] = [at(i), at(i + 1), at(i + 2)];
    bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    const plane = new THREE.Plane().setFromCoplanarPoints(a, b, c);
    if (!planes.some((q) => q.normal.dot(plane.normal) > 0.9999)) planes.push(plane);
  }
  return {
    lo: bounds.min.toArray(),
    hi: bounds.max.toArray(),
    distance(x, y, z) {
      let d = -Infinity;
      for (const { normal: k, constant } of planes) d = Math.max(d, k.x * x + k.y * y + k.z * z + constant);
      return d;
    },
  };
}

/** A flat board of any outline: `u` and `v` are its directions in space, `half` half its thickness, `grow` how far its rim stands out. */
export class Plate implements Body {
  lo: Vec = [0, 0, 0];
  hi: Vec = [0, 0, 0];
  private readonly w = new THREE.Vector3();

  constructor(
    private readonly outline: ReadonlyArray<readonly [number, number]>,
    readonly at: THREE.Vector3,
    readonly u: THREE.Vector3,
    readonly v: THREE.Vector3,
    private readonly half: number,
    private readonly grow = 0,
  ) {
    this.turned();
  }

  /** To be called after it has been moved or turned. */
  turned(): void {
    this.w.crossVectors(this.u, this.v);
    const b = new THREE.Box3();
    const p = new THREE.Vector3();
    for (const [x, y] of this.outline) b.expandByPoint(p.copy(this.at).addScaledVector(this.u, x).addScaledVector(this.v, y));
    b.expandByScalar(this.half + this.grow);
    this.lo = b.min.toArray();
    this.hi = b.max.toArray();
  }

  distance(x: number, y: number, z: number): number {
    const { at, u, v, w, outline } = this;
    const [dx, dy, dz] = [x - at.x, y - at.y, z - at.z];
    const a = dx * u.x + dy * u.y + dz * u.z;
    const b = dx * v.x + dy * v.y + dz * v.z;
    let rim = Infinity;
    let within = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [px, py] = outline[j];
      const [qx, qy] = outline[i];
      const [ex, ey] = [qx - px, qy - py];
      const t = clamp01(((a - px) * ex + (b - py) * ey) / (ex * ex + ey * ey || 1));
      rim = Math.min(rim, (a - px - ex * t) ** 2 + (b - py - ey * t) ** 2);
      if (py > b !== qy > b && a < px + ((b - py) / (qy - py)) * ex) within = !within;
    }
    const out = (within ? -1 : 1) * Math.sqrt(rim) - this.grow;
    const off = Math.abs(dx * w.x + dy * w.y + dz * w.z) - this.half;
    return Math.hypot(Math.max(out, 0), Math.max(off, 0)) + Math.min(0, Math.max(out, off));
  }
}

const CELL = 12;
const key = (i: number, j: number): number => (i + 2048) * 4096 + (j + 2048);

/** Finds the bodies near a point quickly: each is listed in every square of the ground it reaches into. */
export class BodyGrid {
  private readonly cells = new Map<number, Body[]>();

  constructor(bodies: readonly Body[]) {
    for (const b of bodies) {
      for (let i = Math.floor(b.lo[0] / CELL); i <= Math.floor(b.hi[0] / CELL); i++) {
        for (let j = Math.floor(b.lo[2] / CELL); j <= Math.floor(b.hi[2] / CELL); j++) {
          const list = this.cells.get(key(i, j));
          if (list) list.push(b);
          else this.cells.set(key(i, j), [b]);
        }
      }
    }
  }

  /** The nearest body within `r`, by `out.d`; what `out` holds already is kept where it is nearer. */
  nearest(x: number, y: number, z: number, r: number, out: Nearest, skip?: (b: Body) => boolean): void {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.cells.get(key(i, j));
        if (list) nearestOf(list, x, y, z, r, out, skip);
      }
    }
  }

  /** The highest top under a point on which one can stand; -Infinity where there is none. */
  topUnder(x: number, y: number, z: number): number {
    let top = -Infinity;
    for (const b of this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      if (b.top !== undefined && b.top <= y && b.top > top && b.distance(x, b.top - 0.01, z) < 0) top = b.top;
    }
    return top;
  }
}

export interface Nearest {
  body: Body | null;
  d: number;
}

export function nearestOf(list: readonly Body[], x: number, y: number, z: number, r: number, out: Nearest, skip?: (b: Body) => boolean): void {
  for (const b of list) {
    if (x < b.lo[0] - r || x > b.hi[0] + r || y < b.lo[1] - r || y > b.hi[1] + r || z < b.lo[2] - r || z > b.hi[2] + r) continue;
    if (skip?.(b)) continue;
    const d = b.distance(x, y, z);
    if (d < r && d < out.d) {
      out.body = b;
      out.d = d;
    }
  }
}

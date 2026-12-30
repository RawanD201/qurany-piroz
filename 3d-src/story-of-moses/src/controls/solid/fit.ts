/**
 * The room a drawn piece takes up, as upright cylinders and turned boxes, one layer above
 * another: so that whatever is built is also in the way, and nothing has to be listed twice.
 */
import { type BufferGeometry, type Matrix4, Vector3 } from 'three';
import type { Obstacle } from './solids';

export interface FitOptions {
  /** How high one layer is (m). */
  layer?: number;
  /** At most so many layers. */
  most?: number;
}

type P2 = [number, number];

const cross = (o: P2, a: P2, b: P2): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Eight ways to look in, one after the other around. */
const WAYS: readonly P2[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Without the points that lie well within the outline: they are most of them, and sorting them takes long. */
function outer(points: P2[]): P2[] {
  if (points.length < 24) return points;
  const far: P2[] = [];
  for (const [x, z] of WAYS) {
    let best = points[0];
    let most = -Infinity;
    for (let i = 0; i < points.length; i++) {
      const d = points[i][0] * x + points[i][1] * z;
      if (d <= most) continue;
      most = d;
      best = points[i];
    }
    if (best !== far[far.length - 1]) far.push(best);
  }
  const out: P2[] = [];
  for (let i = 0; i < points.length; i++) {
    let within = true;
    for (let k = 0; k < far.length && within; k++) {
      const [a, b] = [far[k], far[(k + 1) % far.length]];
      within = cross(a, b, points[i]) > 1e-7 || a === b;
    }
    if (!within) out.push(points[i]);
  }
  return out;
}

/** The outline around some points. */
function hull(all: P2[]): P2[] {
  const points = outer(all);
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]): P2[] => {
    const out: P2[] = [];
    for (const p of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], p) <= 1e-9) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(points), ...half(points.slice().reverse())];
}

/** The narrowest box or circle around some points on the ground. */
function around(points: P2[], from: number, top: number): Obstacle {
  const h = hull(points);
  if (h.length < 2) return { kind: 'circle', x: points[0][0], z: points[0][1], r: 0.01, from, top };
  let best = Infinity;
  let box: Obstacle = { kind: 'circle', x: h[0][0], z: h[0][1], r: 0.01, from, top };
  for (let i = 0; i < h.length; i++) {
    const [a, b] = [h[i], h[(i + 1) % h.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let [p0, p1, q0, q1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [x, z] of h) {
      const p = x * ux + z * uz;
      const q = -x * uz + z * ux;
      p0 = Math.min(p0, p);
      p1 = Math.max(p1, p);
      q0 = Math.min(q0, q);
      q1 = Math.max(q1, q);
    }
    const size = (p1 - p0 + 0.01) * (q1 - q0 + 0.01);
    if (size >= best) continue;
    best = size;
    const [p, q] = [(p0 + p1) / 2, (q0 + q1) / 2];
    box = { kind: 'box', x: p * ux - q * uz, z: p * uz + q * ux, halfX: (p1 - p0) / 2, halfZ: (q1 - q0) / 2, yaw: -Math.atan2(uz, ux), from, top };
  }
  const r = h.reduce((m, [x, z]) => Math.max(m, Math.hypot(x - box.x, z - box.z)), 0);
  return Math.PI * r * r < best ? { kind: 'circle', x: box.x, z: box.z, r, from, top } : box;
}

/** Two layers of the same outline are one. */
function joined(a: Obstacle, b: Obstacle): boolean {
  if (a.kind !== b.kind || Math.hypot(a.x - b.x, a.z - b.z) > 0.05) return false;
  if (a.kind === 'circle' && b.kind === 'circle') {
    if (Math.abs(a.r - b.r) > 0.08) return false;
    a.r = Math.max(a.r, b.r);
  } else if (a.kind === 'box' && b.kind === 'box') {
    const turn = Math.abs(Math.sin(a.yaw - b.yaw));
    const [bx, bz] = turn < 0.02 ? [b.halfX, b.halfZ] : turn > 0.9998 ? [b.halfZ, b.halfX] : [-9, -9];
    if (Math.abs(a.halfX - bx) > 0.08 || Math.abs(a.halfZ - bz) > 0.08) return false;
    a.halfX = Math.max(a.halfX, bx);
    a.halfZ = Math.max(a.halfZ, bz);
  }
  a.top = b.top;
  return true;
}

const v = new Vector3();

/** What a piece takes up, in the space `place` puts it in. */
export function fit(g: BufferGeometry, place: Matrix4 | null = null, o: FitOptions = {}): Obstacle[] {
  const pos = g.getAttribute('position');
  const n = pos.count;
  const at = new Float64Array(n * 3);
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    if (place) v.applyMatrix4(place);
    at[i * 3] = v.x;
    at[i * 3 + 1] = v.y;
    at[i * 3 + 2] = v.z;
    lo = Math.min(lo, v.y);
    hi = Math.max(hi, v.y);
  }
  if (!(hi >= lo)) return [];
  // What one walks up along, such as a ramp, asks for thin layers (`userData.layer`): each is then less than a step.
  const thin = g.userData.layer as number | undefined;
  const layers = Math.max(1, Math.min(o.most ?? (thin ? 90 : 24), Math.ceil((hi - lo) / (thin ?? o.layer ?? 0.6) - 0.01)));
  const step = (hi - lo) / layers || 1;
  const sets: P2[][] = Array.from({ length: layers }, () => []);
  const index = g.getIndex();
  const count = index ? index.count : n;
  const edge = (a: number, b: number): void => {
    let [y0, y1] = [at[a * 3 + 1], at[b * 3 + 1]];
    if (y0 > y1) {
      [a, b] = [b, a];
      [y0, y1] = [y1, y0];
    }
    const k0 = Math.max(0, Math.min(layers - 1, Math.floor((y0 - lo) / step + 1e-6)));
    const k1 = Math.max(k0, Math.min(layers - 1, Math.ceil((y1 - lo) / step - 1e-6) - 1));
    const put = (k: number, y: number): void => {
      const t = y1 - y0 > 1e-9 ? Math.min(1, Math.max(0, (y - y0) / (y1 - y0))) : 0;
      sets[k].push([at[a * 3] + (at[b * 3] - at[a * 3]) * t, at[a * 3 + 2] + (at[b * 3 + 2] - at[a * 3 + 2]) * t]);
    };
    for (let k = k0; k <= k1; k++) {
      put(k, Math.max(y0, lo + k * step));
      put(k, Math.min(y1, lo + (k + 1) * step));
    }
    if (y1 - y0 <= 1e-9) sets[k0].push([at[b * 3], at[b * 3 + 2]]);
  };
  for (let i = 0; i + 2 < count; i += 3) {
    const [a, b, c] = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2];
    edge(a, b);
    edge(b, c);
    edge(c, a);
  }
  const out: Obstacle[] = [];
  sets.forEach((points, k) => {
    if (!points.length) return;
    const one = around(points, lo + k * step, lo + (k + 1) * step);
    const last = out[out.length - 1];
    if (!last || last.top < one.from - 1e-3 || !joined(last, one)) out.push(one);
  });
  return out;
}

/** For something vast and hollowed, such as a mountain in the air: upright posts between its under and its upper side. */
export function posts(g: BufferGeometry, cell: number): Obstacle[] {
  const pos = g.getAttribute('position');
  const at = new Map<string, Obstacle>();
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const [a, b] = [Math.round(x / cell), Math.round(z / cell)];
    const p = at.get(`${a},${b}`);
    if (!p) at.set(`${a},${b}`, { kind: 'box', x: a * cell, z: b * cell, halfX: cell / 2, halfZ: cell / 2, yaw: 0, from: y, top: y });
    else {
      p.from = Math.min(p.from, y);
      p.top = Math.max(p.top, y);
    }
  }
  return [...at.values()];
}

/** The same things set down elsewhere: moved, turned about the upright and enlarged by `m`. */
export function moved(list: readonly Obstacle[], m: Matrix4, when?: () => boolean): Obstacle[] {
  const e = m.elements;
  const size = Math.hypot(e[0], e[1], e[2]);
  const yaw = Math.atan2(-e[2], e[0]);
  return list.map((o) => {
    const [x, z] = [e[0] * o.x + e[8] * o.z + e[12], e[2] * o.x + e[10] * o.z + e[14]];
    const high = { from: o.from * size + e[13], top: o.top * size + e[13], ...(when && { when }) };
    if (o.kind === 'circle') return { kind: 'circle', x, z, r: o.r * size, ...high };
    return { kind: 'box', x, z, halfX: o.halfX * size, halfZ: o.halfZ * size, yaw: o.yaw + yaw, ...high };
  });
}

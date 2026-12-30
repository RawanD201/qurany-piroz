/** What a drawn shape takes up: the smallest upright box or cylinder around it. */
import type { BufferGeometry } from 'three';
import type { Obstacle } from '../../core/types';

/** The foot of a shape up to here may be stepped over, so only what rises above it counts for how wide it is. */
const FOOT = 0.3;
const TURNS = 12;

const at: number[] = [];

/** Points of the shape that lie above `y`, and where its edges come through it. */
function above(g: BufferGeometry, y: number): void {
  const p = g.getAttribute('position');
  const index = g.index;
  at.length = 0;
  for (let i = 0; i < p.count; i++) if (p.getY(i) >= y) at.push(p.getX(i), p.getZ(i));
  const n = index ? index.count : p.count;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i % 3 === 2 ? i - 2 : i + 1].map((k) => (index ? index.getX(k) : k));
    const [ya, yb] = [p.getY(a), p.getY(b)];
    if (ya < y === yb < y) continue;
    const t = (y - ya) / (yb - ya);
    at.push(p.getX(a) + (p.getX(b) - p.getX(a)) * t, p.getZ(a) + (p.getZ(b) - p.getZ(a)) * t);
  }
}

/** `yaw`: how it is turned, where that is known. */
export function outline(g: BufferGeometry, space: Obstacle['space'] = 'world', yaw = g.userData.yaw as number | undefined): Obstacle | null {
  const p = g.getAttribute('position');
  let [from, top] = [Infinity, -Infinity];
  for (let i = 0; i < p.count; i++) {
    from = Math.min(from, p.getY(i));
    top = Math.max(top, p.getY(i));
  }
  above(g, top - from > FOOT + 0.05 ? from + FOOT : -Infinity);
  if (at.length < 4) return null;
  let best = Infinity;
  let box = { x: 0, z: 0, halfX: 0, halfZ: 0, yaw: 0 };
  for (let k = 0; k < (yaw === undefined ? TURNS : 1); k++) {
    const a = yaw ?? (k / TURNS) * (Math.PI / 2);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let i = 0; i < at.length; i += 2) {
      const [u, v] = [at[i] * c - at[i + 1] * s, at[i] * s + at[i + 1] * c];
      u0 = Math.min(u0, u);
      u1 = Math.max(u1, u);
      v0 = Math.min(v0, v);
      v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (area >= best) continue;
    best = area;
    const [u, v] = [(u0 + u1) / 2, (v0 + v1) / 2];
    box = { x: u * c + v * s, z: -u * s + v * c, halfX: (u1 - u0) / 2, halfZ: (v1 - v0) / 2, yaw: a };
  }
  let r = 0;
  for (let i = 0; i < at.length; i += 2) r = Math.max(r, Math.hypot(at[i] - box.x, at[i + 1] - box.z));
  return Math.PI * r * r < best ? { kind: 'circle', space, x: box.x, z: box.z, r, yMin: from, yMax: top } : { kind: 'box', space, ...box, yMin: from, yMax: top };
}

/** What a plant takes up, trunk and crown: a pile of discs, each as wide as whatever is at its height. */
export function layers(g: BufferGeometry, high = 0.4): Array<{ x: number; z: number; r: number; from: number; top: number }> {
  const p = g.getAttribute('position');
  const { index } = g;
  const wide: Array<[number, number, number, number]> = [];
  const n = index ? index.count : p.count;
  for (let i = 0; i + 2 < n; i += 3) {
    const ids = [i, i + 1, i + 2].map((k) => (index ? index.getX(k) : k));
    const ys = ids.map((k) => p.getY(k));
    for (let k = Math.max(0, Math.floor(Math.min(...ys) / high)); k <= Math.max(...ys) / high; k++) {
      const w = (wide[k] ??= [Infinity, -Infinity, Infinity, -Infinity]);
      for (const j of ids) {
        w[0] = Math.min(w[0], p.getX(j));
        w[1] = Math.max(w[1], p.getX(j));
        w[2] = Math.min(w[2], p.getZ(j));
        w[3] = Math.max(w[3], p.getZ(j));
      }
    }
  }
  const out: Array<{ x: number; z: number; r: number; from: number; top: number }> = [];
  wide.forEach(([x0, x1, z0, z1], k) => {
    const o = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.max(x1 - x0, z1 - z0) / 2, from: k * high, top: (k + 1) * high };
    const under = out[out.length - 1];
    if (under && under.top === o.from && Math.abs(under.r - o.r) < 0.25 * o.r && Math.hypot(under.x - o.x, under.z - o.z) < 0.3) {
      under.top = o.top;
      under.r = Math.max(under.r, o.r);
    } else out.push(o);
  });
  return out;
}

/** An inclined plank from (zA, yA) to (zB, yB), as in ark/hull.ts. */
export interface Slope {
  x0: number;
  x1: number;
  zA: number;
  yA: number;
  zB: number;
  yB: number;
  thick: number;
}

/** What a shape takes up: one box or cylinder; an inclined one is a row of short pieces, so that one can walk on it and under it. */
export function solidsOf(g: BufferGeometry, space: Obstacle['space'] = 'world'): Obstacle[] {
  if (g.userData.solid === false) return [];
  const s = g.userData.slope as Slope | undefined;
  if (!s) {
    const o = outline(g, space);
    return o ? [o] : [];
  }
  // The steeper, the shorter, so that no piece rises above a step over the one before it.
  const long = Math.abs(s.zB - s.zA);
  const n = Math.ceil(long / Math.min(0.4, (0.06 * long) / Math.max(1e-3, Math.abs(s.yB - s.yA))));
  const rise = (s.yB - s.yA) / n;
  return Array.from({ length: n }, (_, i): Obstacle => {
    const t = (i + 0.5) / n;
    const y = s.yA + (s.yB - s.yA) * t;
    return {
      kind: 'box', space, yaw: 0,
      x: (s.x0 + s.x1) / 2, z: s.zA + (s.zB - s.zA) * t,
      halfX: Math.abs(s.x1 - s.x0) / 2, halfZ: Math.abs(s.zB - s.zA) / n / 2,
      yMin: y - Math.abs(rise) / 2 - s.thick * 1.05, yMax: y + Math.abs(rise) / 2,
    };
  });
}

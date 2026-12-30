/**
 * Everything solid, with its heights: walls, columns, trunks, rocks, and what the wind
 * throws down, wherever it is in its fall. Whoever moves asks here: the visitor, the people,
 * the herd, and every camera.
 */
interface Placed {
  x: number;
  z: number;
  /** Heights of its lower and upper edge. */
  y0: number;
  y1: number;
  /** Only while this says so. */
  when?: () => boolean;
}

/** How something tips over about a line on the ground through its pivot, and sinks. */
export interface Fall {
  pivot: readonly [number, number, number];
  /** The horizontal axis it turns about (x, z). */
  axis: readonly [number, number];
  /** The angle at the end (radians), and how far it has sunk by then (m). */
  tilt: number;
  drop: number;
  /** How far the fall has come at this moment (0..1). */
  at: () => number;
}

/** A turned box, an upright cylinder, a rock (a box's worth of ellipsoid), or a box that tips over. */
export type Solid = Placed &
  (
    | { kind: 'rect'; hw: number; hd: number; rot: number }
    | { kind: 'circle'; r: number }
    | { kind: 'rock'; hw: number; hd: number; rot: number }
    /** x, z, y0, y1, hw, hd, rot: as it stood; `reach`: how far from its pivot it can ever be. */
    | { kind: 'falling'; hw: number; hd: number; rot: number; fall: Fall; reach: number }
  );

const CELL = 8;
const key = (i: number, j: number): number => (i + 4096) * 8192 + j + 4096;

/** Square of the distance from a point to a turned box between two heights; 0 within it. */
function toBox(o: { x: number; z: number; y0: number; y1: number; hw: number; hd: number; rot: number }, x: number, y: number, z: number): number {
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const dx = x - o.x;
  const dz = z - o.z;
  const qx = Math.max(Math.abs(dx * c - dz * s) - o.hw, 0);
  const qz = Math.max(Math.abs(dx * s + dz * c) - o.hd, 0);
  const qy = Math.max(o.y0 - y, y - o.y1, 0);
  return qx * qx + qy * qy + qz * qz;
}

/** Square of the distance from a point to a solid as it is now; 0 within it. */
export function apart(o: Solid, x: number, y: number, z: number): number {
  switch (o.kind) {
    case 'rect':
      return toBox(o, x, y, z);
    case 'circle': {
      const d = Math.max(0, Math.hypot(x - o.x, z - o.z) - o.r);
      const up = Math.max(o.y0 - y, y - o.y1, 0);
      return d * d + up * up;
    }
    case 'rock': {
      const c = Math.cos(o.rot);
      const s = Math.sin(o.rot);
      const dx = x - o.x;
      const dz = z - o.z;
      const dy = y - (o.y0 + o.y1) / 2;
      const k = Math.hypot((dx * c - dz * s) / o.hw, dy / ((o.y1 - o.y0) / 2), (dx * s + dz * c) / o.hd);
      if (k <= 1) return 0;
      const d = Math.hypot(dx, dy, dz) * (1 - 1 / k);
      return d * d;
    }
    case 'falling': {
      const { pivot, axis, tilt, drop, at } = o.fall;
      const t = at();
      if (t <= 0) return toBox(o, x, y, z);
      // The point is turned back to where it would be if nothing had fallen.
      const a = -tilt * t * t;
      const u = Math.min(1, Math.max(0, (t - 0.3) / 0.7));
      const vx = x - pivot[0];
      const vy = y + drop * u * u * (3 - 2 * u) - pivot[1];
      const vz = z - pivot[2];
      const c = Math.cos(a);
      const s = Math.sin(a);
      const along = (axis[0] * vx + axis[1] * vz) * (1 - c);
      return toBox(
        o,
        pivot[0] + vx * c - axis[1] * vy * s + axis[0] * along,
        pivot[1] + vy * c + (axis[1] * vx - axis[0] * vz) * s,
        pivot[2] + vz * c + axis[0] * vy * s + axis[1] * along,
      );
    }
  }
}

export class Solids<T extends Solid = Solid> {
  private readonly grid = new Map<number, T[]>();

  constructor(list: readonly T[] = []) {
    this.add(list);
  }

  add(list: readonly T[]): void {
    for (const o of list) {
      const falls = o.kind === 'falling';
      const [x, z] = falls ? [o.fall.pivot[0], o.fall.pivot[2]] : [o.x, o.z];
      const reach = falls ? o.reach : o.kind === 'circle' ? o.r : o.kind === 'rock' ? Math.max(o.hw, o.hd) : Math.hypot(o.hw, o.hd);
      for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++) {
        for (let j = Math.floor((z - reach) / CELL); j <= Math.floor((z + reach) / CELL); j++) {
          const at = this.grid.get(key(i, j));
          if (at) at.push(o);
          else this.grid.set(key(i, j), [o]);
        }
      }
    }
  }

  /** Whether a ball of radius `r` would touch something. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get(key(i, j));
        if (!list) continue;
        for (const o of list) {
          const d2 = apart(o, x, y, z);
          if ((d2 < r * r || d2 === 0) && (o.when?.() ?? true)) return true;
        }
      }
    }
    return false;
  }

  /** Whether someone of radius `r` standing there, from `low` to `high`, would touch something. */
  blocks(x: number, z: number, r: number, low: number, high: number): boolean {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get(key(i, j));
        if (!list) continue;
        for (const o of list) if (this.meets(o, x, z, r, low, high) && (o.when?.() ?? true)) return true;
      }
    }
    return false;
  }

  private meets(o: T, x: number, z: number, r: number, low: number, high: number): boolean {
    if (o.kind === 'rect' || o.kind === 'circle') return o.y0 < high && o.y1 > low && apart(o, x, Math.min(o.y1, Math.max(o.y0, low)), z) < r * r;
    // What lies or leans, and rocks: looked at from the knees to the head.
    for (let y = low; ; y += 0.3) {
      const h = Math.min(y, high);
      if (apart(o, x, h, z) < r * r) return true;
      if (h >= high) return false;
    }
  }
}

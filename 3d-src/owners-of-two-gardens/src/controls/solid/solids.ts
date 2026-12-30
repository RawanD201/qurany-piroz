/**
 * Everything solid, with its heights: walls, trellises, trunks, rocks, and what slumps and
 * falls in the ruin, wherever it is by then. The visitor and every camera ask here.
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

/** How a stretch of wall tips over about a line along its foot, and sinks. */
export interface Slump {
  pivot: readonly [number, number, number];
  /** The horizontal axis it turns about (x, z). */
  axis: readonly [number, number];
  /** Its angle at this moment (radians), and how far it has sunk (m). */
  angle: () => number;
  sunk: () => number;
}

/** A turned box, an upright cylinder, a rock (a box's worth of ellipsoid), a box that tips over, or a trellis that leans. */
export type Solid = Placed &
  (
    | { kind: 'rect'; hw: number; hd: number; rot: number }
    | { kind: 'circle'; r: number }
    | { kind: 'rock'; hw: number; hd: number; rot: number }
    /** x, z, y0, y1, hw, hd, rot: as it stood; `reach`: how far from its pivot it can ever be. */
    | { kind: 'slump'; hw: number; hd: number; rot: number; fall: Slump; reach: number }
    /**
     * Something along x whose posts lean over from their feet (x, foot, z) towards +z or -z:
     * from `low` to `high` along the posts, `half` thick to either side.
     */
    | { kind: 'lean'; hw: number; half: number; foot: number; low: number; high: number; angle: () => number; sunk: () => number }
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
    case 'slump': {
      const { pivot, axis, angle, sunk } = o.fall;
      // The point is turned back to where it would be if nothing had fallen.
      const a = -angle();
      const vx = x - pivot[0];
      const vy = y + sunk() - pivot[1];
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
    case 'lean': {
      const a = o.angle();
      const c = Math.cos(a);
      const s = Math.sin(a);
      const dx = Math.max(Math.abs(x - o.x) - o.hw, 0);
      const dy = y - o.foot + o.sunk();
      const dz = z - o.z;
      // Across the row it is a parallelogram: so far up the posts, so far beside them.
      const up = dy / c;
      const off = dz - s * up;
      let d2 = 0;
      if (up < o.low || up > o.high || Math.abs(off) > o.half) {
        d2 = Infinity;
        for (const e of [-o.half, o.half]) {
          const t = Math.min(o.high, Math.max(o.low, (dz - e) * s + dy * c));
          d2 = Math.min(d2, (dz - e - s * t) ** 2 + (dy - c * t) ** 2);
        }
        for (const h of [o.low, o.high]) {
          const t = Math.min(o.half, Math.max(-o.half, dz - s * h));
          d2 = Math.min(d2, (dz - s * h - t) ** 2 + (dy - c * h) ** 2);
        }
      }
      return dx * dx + d2;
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
      const [x, z] = o.kind === 'slump' ? [o.fall.pivot[0], o.fall.pivot[2]] : [o.x, o.z];
      const reach = o.kind === 'slump' ? o.reach : o.kind === 'circle' ? o.r : o.kind === 'lean' ? o.hw : o.kind === 'rock' ? Math.max(o.hw, o.hd) : Math.hypot(o.hw, o.hd);
      const across = o.kind === 'lean' ? o.half + o.high : reach;
      for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++) {
        for (let j = Math.floor((z - across) / CELL); j <= Math.floor((z + across) / CELL); j++) {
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
          if (o.when && !o.when()) continue;
          const d2 = apart(o, x, y, z);
          if (d2 < r * r || d2 === 0) return true;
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
        for (const o of list) if ((!o.when || o.when()) && this.meets(o, x, z, r, low, high)) return true;
      }
    }
    return false;
  }

  private meets(o: T, x: number, z: number, r: number, low: number, high: number): boolean {
    if (o.kind === 'rect' || o.kind === 'circle') return o.y0 < high && o.y1 > low && apart(o, x, Math.min(o.y1, Math.max(o.y0, low)), z) < r * r;
    // One steps over a trellis that lies on the ground.
    if (o.kind === 'lean' && Math.cos(o.angle()) * o.high < 0.75) return false;
    // What lies or leans, and rocks: looked at from the knees to the head.
    for (let y = low; ; y += 0.3) {
      const h = Math.min(y, high);
      if (apart(o, x, h, z) < r * r) return true;
      if (h >= high) return false;
    }
  }
}

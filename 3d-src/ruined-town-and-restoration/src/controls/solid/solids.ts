/**
 * Everything solid, with its heights: walls, loose blocks, fallen beams and slabs, stones,
 * trunks and crowns. The visitor and every camera ask here.
 */
type V3 = readonly [number, number, number];

/** Drawn smaller or larger about a point than listed here (the growing tree, leaves that come back). */
export interface Swell {
  at: V3;
  /** At this moment; never more than 1. */
  by: () => number;
}

export type Solid = {
  /** From the ground up, one after the other. */
  swell?: readonly Swell[];
} & (
  | { kind: 'rect'; x: number; z: number; y0: number; y1: number; hw: number; hd: number; rot: number }
  | { kind: 'circle'; x: number; z: number; y0: number; y1: number; r: number }
  /** A round beam or a limb of a tree, from one end to the other. */
  | { kind: 'rod'; a: V3; b: V3; r: number }
  /** A box or a lump of any turn; `axes`: where its own three axes point. */
  | { kind: 'slab' | 'lump'; at: V3; half: V3; axes: readonly number[] }
);

const CELL = 8;
const key = (i: number, j: number): number => (i + 4096) * 8192 + j + 4096;

/** Square of the distance from a point to a solid as it is listed; 0 within it. */
function toSolid(o: Solid, x: number, y: number, z: number): number {
  switch (o.kind) {
    case 'rect': {
      const c = Math.cos(o.rot);
      const s = Math.sin(o.rot);
      const dx = x - o.x;
      const dz = z - o.z;
      const qx = Math.max(Math.abs(dx * c - dz * s) - o.hw, 0);
      const qz = Math.max(Math.abs(dx * s + dz * c) - o.hd, 0);
      const qy = Math.max(o.y0 - y, y - o.y1, 0);
      return qx * qx + qy * qy + qz * qz;
    }
    case 'circle': {
      const d = Math.max(0, Math.hypot(x - o.x, z - o.z) - o.r);
      const up = Math.max(o.y0 - y, y - o.y1, 0);
      return d * d + up * up;
    }
    case 'rod': {
      const { a, b } = o;
      const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz)));
      const d = Math.max(0, Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - o.r);
      return d * d;
    }
    default: {
      const { at, half, axes } = o;
      const [dx, dy, dz] = [x - at[0], y - at[1], z - at[2]];
      const lx = dx * axes[0] + dy * axes[1] + dz * axes[2];
      const ly = dx * axes[3] + dy * axes[4] + dz * axes[5];
      const lz = dx * axes[6] + dy * axes[7] + dz * axes[8];
      if (o.kind === 'slab') return Math.max(Math.abs(lx) - half[0], 0) ** 2 + Math.max(Math.abs(ly) - half[1], 0) ** 2 + Math.max(Math.abs(lz) - half[2], 0) ** 2;
      const k = Math.hypot(lx / half[0], ly / half[1], lz / half[2]);
      if (k <= 1) return 0;
      const d = Math.hypot(dx, dy, dz) * (1 - 1 / k);
      return d * d;
    }
  }
}

/** Square of the distance from a point to a solid as it is now; 0 within it. */
export function apart(o: Solid, x: number, y: number, z: number): number {
  if (!o.swell) return toSolid(o, x, y, z);
  // The point is moved to where it would be if the thing had its full size.
  let size = 1;
  for (const { at, by } of o.swell) {
    const k = Math.max(1e-3, by());
    x = at[0] + (x - at[0]) / k;
    y = at[1] + (y - at[1]) / k;
    z = at[2] + (z - at[2]) / k;
    size *= k;
  }
  return toSolid(o, x, y, z) * size * size;
}

/** Its middle and how far it reaches from there, seen from above. */
function spread(o: Solid): [x: number, z: number, reach: number] {
  switch (o.kind) {
    case 'rect':
      return [o.x, o.z, Math.hypot(o.hw, o.hd)];
    case 'circle':
      return [o.x, o.z, o.r];
    case 'rod':
      return [(o.a[0] + o.b[0]) / 2, (o.a[2] + o.b[2]) / 2, Math.hypot(o.b[0] - o.a[0], o.b[2] - o.a[2]) / 2 + o.r];
    case 'slab':
      return [o.at[0], o.at[2], Math.hypot(...o.half)];
    default:
      return [o.at[0], o.at[2], Math.max(...o.half)];
  }
}

export class Solids {
  private readonly grid = new Map<number, Solid[]>();

  constructor(list: readonly Solid[] = []) {
    this.add(list);
  }

  add(list: readonly Solid[]): void {
    for (const o of list) {
      let [x, z, reach] = spread(o);
      // What is drawn smaller moves towards the point it shrinks to.
      for (const { at } of o.swell ?? []) {
        const far = Math.hypot(x - at[0], z - at[2]);
        [x, z, reach] = [at[0], at[2], reach + far];
      }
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
        for (const o of list) if (this.meets(o, x, z, r, low, high)) return true;
      }
    }
    return false;
  }

  private meets(o: Solid, x: number, z: number, r: number, low: number, high: number): boolean {
    if (o.kind === 'rect' || o.kind === 'circle') return o.y0 < high && o.y1 > low && apart(o, x, Math.min(o.y1, Math.max(o.y0, low)), z) < r * r;
    // What lies or leans, stones and trees: looked at from the knees to the head.
    for (let y = low; ; y += 0.3) {
      const h = Math.min(y, high);
      if (apart(o, x, h, z) < r * r) return true;
      if (h >= high) return false;
    }
  }
}

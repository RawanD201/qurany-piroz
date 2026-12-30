/**
 * Everything solid, in one place: walls, houses, posts, jars, trunks and crowns of trees.
 * Whoever moves asks here first: the visitor, the story's camera, people, animals and boats.
 */
/** A thing that stands in the way: an upright cylinder or a turned box. `from`, `top`: heights of its lower and upper edge. */
export type Obstacle = ({ kind: 'circle'; x: number; z: number; r: number } | { kind: 'box'; x: number; z: number; halfX: number; halfZ: number; yaw: number }) & {
  from: number;
  top: number;
  /** Only while this says so. */
  when?: () => boolean;
};

const CELL = 6;
/** What hangs higher than this over the ground is walked under. */
export const HEAD = 1.95;
/** What rises no higher than this over the ground is stepped over. */
export const STEP = 0.37;

const reachOf = (o: Obstacle): number => (o.kind === 'circle' ? o.r : Math.hypot(o.halfX, o.halfZ));

/** Square of the distance from a point to the outline of an obstacle on the ground; 0 within it. */
function apart(o: Obstacle, x: number, z: number): number {
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') {
    const d = Math.max(0, Math.hypot(dx, dz) - o.r);
    return d * d;
  }
  const c = Math.cos(o.yaw);
  const s = Math.sin(o.yaw);
  // World → local (inverse of the Object3D yaw rotation).
  const qx = Math.max(Math.abs(dx * c - dz * s) - o.halfX, 0);
  const qz = Math.max(Math.abs(dx * s + dz * c) - o.halfZ, 0);
  return qx * qx + qz * qz;
}

export class Solids {
  private readonly grid = new Map<number, Obstacle[]>();
  count = 0;

  /** `floor`: the height one stands at. */
  constructor(private readonly floor: (x: number, z: number) => number, list: readonly Obstacle[] = []) {
    this.add(list);
  }

  add(list: readonly Obstacle[]): void {
    this.count += list.length;
    for (const o of list) {
      const reach = reachOf(o);
      for (let i = Math.floor((o.x - reach) / CELL); i <= Math.floor((o.x + reach) / CELL); i++) {
        for (let j = Math.floor((o.z - reach) / CELL); j <= Math.floor((o.z + reach) / CELL); j++) {
          const key = (i + 4096) * 8192 + j + 4096;
          const at = this.grid.get(key);
          if (at) at.push(o);
          else this.grid.set(key, [o]);
        }
      }
    }
  }

  /** Whether a body of radius `r` standing at (x, z) would touch something; `y` where it does not stand on the ground. */
  readonly hit = (x: number, z: number, r: number, y = NaN): boolean => {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get((i + 4096) * 8192 + j + 4096);
        if (!list) continue;
        for (const o of list) {
          const d2 = apart(o, x, z);
          if (d2 >= r * r && d2 > 0) continue;
          if (Number.isNaN(y)) y = this.floor(x, z);
          if (o.top > y + STEP && o.from < y + HEAD && (o.when?.() ?? true)) return true;
        }
      }
    }
    return false;
  };

  /** The same for a ball in the air whose middle is at height `y`. */
  hitAt(x: number, y: number, z: number, r: number): boolean {
    return this.at(x, y, z, r) !== null;
  }

  /** What a ball in the air touches. */
  at(x: number, y: number, z: number, r: number): Obstacle | null {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get((i + 4096) * 8192 + j + 4096);
        if (!list) continue;
        for (const o of list) {
          const up = Math.max(o.from - y, y - o.top, 0);
          if (up >= r) continue;
          const d2 = apart(o, x, z);
          if ((up === 0 && d2 === 0) || d2 + up * up < r * r) if (o.when?.() ?? true) return o;
        }
      }
    }
    return null;
  }
}

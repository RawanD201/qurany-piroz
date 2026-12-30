/**
 * Everything solid, in one place: walls, houses, posts, jars, trunks and crowns of trees.
 * Whoever moves asks here first: the visitor on foot and in the air, people, animals and
 * caravans. More can be added at any time, such as what stands about a house once it is
 * built in its fine form.
 */
/** A thing that stands in the way: an upright cylinder or a turned box. `from`, `top`: heights of its lower and upper edge. */
export type Obstacle = ({ kind: 'circle'; x: number; z: number; r: number } | { kind: 'box'; x: number; z: number; halfX: number; halfZ: number; yaw: number }) & {
  from?: number;
  top?: number;
  /** One may step over it. */
  flat?: true;
  /** Only while this says so. */
  when?: () => boolean;
};

/** What has a shape of its own: rock, with rooms cut into it. */
export interface Land {
  blocked(x: number, z: number, r: number): boolean;
  blockedAt(x: number, y: number, z: number, r: number): boolean;
}

const CELL = 12;
/** What hangs higher than this over the ground is walked under. */
export const HEAD = 1.95;
/** What says nothing of its height reaches this far up. */
const TALL = 4;

interface Solid {
  o: Obstacle;
  from: number;
  top: number;
  /** It hangs above everyone's head. */
  over: boolean;
}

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
  private readonly grid = new Map<number, Solid[]>();

  constructor(private readonly ground: (x: number, z: number) => number, list: readonly Obstacle[] = [], private readonly land: Land | null = null) {
    this.add(list);
  }

  add(list: readonly Obstacle[]): void {
    for (const o of list) {
      const g = this.ground(o.x, o.z);
      const s: Solid = { o, from: o.from ?? -Infinity, top: o.top ?? g + TALL, over: o.from !== undefined && o.from > g + HEAD };
      const reach = reachOf(o);
      for (let i = Math.floor((o.x - reach) / CELL); i <= Math.floor((o.x + reach) / CELL); i++) {
        for (let j = Math.floor((o.z - reach) / CELL); j <= Math.floor((o.z + reach) / CELL); j++) {
          const key = (i + 4096) * 8192 + j + 4096;
          const at = this.grid.get(key);
          if (at) at.push(s);
          else this.grid.set(key, [s]);
        }
      }
    }
  }

  clear(): void {
    this.grid.clear();
  }

  /** The first solid within `r` of (x, z) that `counts`. */
  private find(x: number, z: number, r: number, counts: (s: Solid, d2: number) => boolean): boolean {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const list = this.grid.get((i + 4096) * 8192 + j + 4096);
        if (!list) continue;
        for (const s of list) {
          const d2 = apart(s.o, x, z);
          if ((d2 < r * r || d2 === 0) && counts(s, d2) && (s.o.when?.() ?? true)) return true;
        }
      }
    }
    return false;
  }

  /** Whether a body of radius `r` standing at (x, z) would touch something. */
  readonly hit = (x: number, z: number, r: number): boolean => this.find(x, z, r, (s) => !s.over && !s.o.flat) || !!this.land?.blocked(x, z, r);

  /** The same for the people and animals of the town, who do not tread on what is spread out either. */
  readonly keepOff = (x: number, z: number, r: number): boolean => this.find(x, z, r, (s) => !s.over) || !!this.land?.blocked(x, z, r);

  /** The same for a body in the air whose middle is at height `y`. */
  hitAt(x: number, y: number, z: number, r: number): boolean {
    const thing = this.find(x, z, r, (s, d2) => {
      const up = Math.max(s.from - y, y - s.top, 0);
      return up === 0 || d2 + up * up < r * r;
    });
    return thing || !!this.land?.blockedAt(x, y, z, r);
  }

  /** Moves a body of radius `r` out of whatever it stands in, by the shortest way. True if it had to. */
  free(p: { x: number; z: number }, r: number): boolean {
    let moved = false;
    this.find(p.x, p.z, r, ({ o, over }) => {
      if (over || o.when?.() === false) return false;
      const [dx, dz] = [p.x - o.x, p.z - o.z];
      if (o.kind === 'circle') {
        const d = Math.hypot(dx, dz);
        const out = o.r + r - d;
        if (out <= 0) return false;
        p.x += d > 1e-6 ? (dx / d) * out : out;
        p.z += d > 1e-6 ? (dz / d) * out : 0;
      } else {
        const c = Math.cos(o.yaw);
        const s = Math.sin(o.yaw);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        const [qx, qz] = [Math.abs(lx) - o.halfX, Math.abs(lz) - o.halfZ];
        let [mx, mz] = [0, 0];
        if (qx <= 0 && qz <= 0) {
          if (qx > qz) mx = Math.sign(lx || 1) * (r - qx);
          else mz = Math.sign(lz || 1) * (r - qz);
        } else {
          const [ex, ez] = [Math.max(qx, 0), Math.max(qz, 0)];
          const d = Math.hypot(ex, ez);
          if (d >= r) return false;
          mx = Math.sign(lx) * (ex / d) * (r - d);
          mz = Math.sign(lz) * (ez / d) * (r - d);
        }
        p.x += mx * c + mz * s;
        p.z += -mx * s + mz * c;
      }
      moved = true;
      return false;
    });
    return moved;
  }

  /** Height of whatever stands highest within `r` of (x, z); -Infinity where nothing does. */
  top(x: number, z: number, r: number): number {
    let most = -Infinity;
    this.find(x, z, r, (s) => {
      if (s.top > most && (s.o.when?.() ?? true)) most = s.top;
      return false;
    });
    return most;
  }
}

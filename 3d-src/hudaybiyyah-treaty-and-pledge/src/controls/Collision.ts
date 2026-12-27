import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { HILLS, LOCATIONS, WALK_RADIUS, type Tent, onTrack, valleyEdge } from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'tent' | 'tree' | 'well' | 'shade';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number; tent?: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number };

const CELL = 8;

class SpatialHash {
  private readonly cells = new Map<number, number[]>();
  constructor(readonly items: Obstacle[]) {
    items.forEach((o, i) => {
      const ext = o.kind === 'circle' ? o.r : Math.hypot(o.hw, o.hd);
      for (let cx = Math.floor((o.x - ext) / CELL); cx <= Math.floor((o.x + ext) / CELL); cx++) {
        for (let cz = Math.floor((o.z - ext) / CELL); cz <= Math.floor((o.z + ext) / CELL); cz++) {
          const k = SpatialHash.key(cx, cz);
          let list = this.cells.get(k);
          if (!list) this.cells.set(k, (list = []));
          list.push(i);
        }
      }
    });
  }

  static key(cx: number, cz: number): number {
    return (cx + 4096) * 8192 + (cz + 4096);
  }

  query(x: number, z: number): number[] | undefined {
    return this.cells.get(SpatialHash.key(Math.floor(x / CELL), Math.floor(z / CELL)));
  }
}

/** True if (x, z) is inside obstacle `o` expanded by `margin`. */
export function insideObstacle(o: Obstacle, x: number, z: number, margin: number): boolean {
  if (o.kind === 'circle') return Math.hypot(x - o.x, z - o.z) < o.r + margin;
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const dx = x - o.x;
  const dz = z - o.z;
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < o.hw + margin && Math.abs(lz) < o.hd + margin;
}

/** Obstacles of the camp: tents (only while standing), the tree's trunk, the pit and the shade's poles. */
export function campObstacles(list: readonly Tent[], ground: (x: number, z: number) => number): Obstacle[] {
  const out: Obstacle[] = [];
  list.forEach((t, i) => {
    const y = ground(t.x, t.z);
    out.push({ kind: 'rect', tag: 'tent', x: t.x, z: t.z, hw: t.w / 2, hd: t.d / 2, rot: t.rot, y0: y - 0.5, y1: y + t.h, tent: i });
  });
  const tr = LOCATIONS.tree;
  out.push({ kind: 'circle', tag: 'tree', x: tr.x, z: tr.z, r: 0.75, y0: ground(tr.x, tr.z) - 1, y1: ground(tr.x, tr.z) + 6 });
  const w = LOCATIONS.well;
  out.push({ kind: 'circle', tag: 'well', x: w.x, z: w.z, r: 1.7, y0: ground(w.x, w.z) - 1, y1: ground(w.x, w.z) + 0.6 });
  const m = LOCATIONS.meeting;
  for (const [px, pz] of [[-3.4, -2.6], [3.4, -2.6], [-3.4, 2.6], [3.4, 2.6], [0, -2.6], [0, 2.6]]) {
    out.push({ kind: 'circle', tag: 'shade', x: m.x + px, z: m.z + pz, r: 0.12, y0: ground(m.x, m.z) - 1, y1: ground(m.x, m.z) + 3 });
  }
  return out;
}

/**
 * Walkability and ground height. Tents block movement while they stand; the
 * tree's trunk, the pit and the shade's poles always do. Everything else is
 * open ground (slopes are walkable).
 */
export class Collision implements ICollision {
  private readonly hash: SpatialHash;

  constructor(
    private readonly grid: HeightGrid,
    tentList: readonly Tent[],
    /** 0..1 raised amount of tent i (tents block only when mostly up). */
    private readonly tentRaise: (i: number) => number,
  ) {
    this.hash = new SpatialHash(campObstacles(tentList, (x, z) => sampleGrid(grid, x, z)));
  }

  /** Obstacles that currently exist (for picking). */
  get obstacles(): readonly Obstacle[] {
    return this.hash.items.filter((o) => o.kind !== 'rect' || o.tent === undefined || this.tentRaise(o.tent) > 0.5);
  }

  groundHeight(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > WALK_RADIUS) return false;
    const list = this.hash.query(x, z);
    if (!list) return true;
    for (const i of list) {
      const o = this.hash.items[i];
      if (o.kind === 'rect' && o.tent !== undefined && this.tentRaise(o.tent) < 0.5) continue;
      if (insideObstacle(o, x, z, PLAYER_RADIUS)) return false;
    }
    return true;
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.25));
    let cx = x;
    let cz = z;
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (this.isWalkable(cx + sx, cz + sz)) {
        cx += sx;
        cz += sz;
      } else if (Math.abs(sx) > 1e-6 && this.isWalkable(cx + sx, cz)) {
        cx += sx;
      } else if (Math.abs(sz) > 1e-6 && this.isWalkable(cx, cz + sz)) {
        cz += sz;
      } else {
        break;
      }
    }
    out.x = cx;
    out.z = cz;
    return out;
  }

  nearestWalkable(x: number, z: number, out: { x: number; z: number }): { x: number; z: number } {
    if (this.isWalkable(x, z)) {
      out.x = x;
      out.z = z;
      return out;
    }
    for (let r = 0.5; r <= 400; r += r < 10 ? 0.5 : 4) {
      const n = Math.max(12, Math.round(r * 2));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const px = x + Math.cos(a) * r;
        const pz = z + Math.sin(a) * r;
        if (this.isWalkable(px, pz)) {
          out.x = px;
          out.z = pz;
          return out;
        }
      }
    }
    out.x = LOCATIONS.campCentre.x;
    out.z = LOCATIONS.campCentre.z;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (onTrack(x, z) || Math.hypot(x, z) < 110) return 'track';
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.8 || valleyEdge(x, z) > 1 || HILLS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r * 0.5)) return 'rock';
    const n = Math.sin(x * 0.05) * Math.cos(z * 0.043);
    return n > 0.3 ? 'gravel' : 'sand';
  }
}

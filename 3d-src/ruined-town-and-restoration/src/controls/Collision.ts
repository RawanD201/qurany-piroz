import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { LOCATIONS, TOWN_RADIUS, WALK_RADIUS, buildings, groundKind, olivePlacements, toLocal, wallPieces } from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** Wall fragments lower than this can be stepped over. */
export const STEP_OVER = 0.8;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'house' | 'hall' | 'townWall' | 'tower' | 'fieldWall' | 'well' | 'tree' | 'donkey' | 'traveller';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number; building?: number }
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

const staticCache = new Map<number, Obstacle[]>();

/** Every wall fragment (all heights, for picking), the well and the trees (as drawn at this vegetation scale). */
export function staticObstacles(vegetationScale = 1): Obstacle[] {
  const cached = staticCache.get(vegetationScale);
  if (cached) return cached;
  const out: Obstacle[] = [];
  for (const p of wallPieces()) {
    out.push({ kind: 'rect', tag: p.tag, x: p.x, z: p.z, hw: p.len / 2, hd: p.thick / 2, rot: p.rot, y0: p.base - 0.6, y1: p.base + p.h + 0.25, building: p.building });
  }
  const w = LOCATIONS.well;
  out.push({ kind: 'circle', tag: 'well', x: w.x, z: w.z, r: 1.5, y0: -50, y1: 999 });
  for (const t of [LOCATIONS.oldTree, LOCATIONS.sapling]) out.push({ kind: 'circle', tag: 'tree', x: t.x, z: t.z, r: 0.45, y0: -50, y1: 999 });
  for (const o of olivePlacements(vegetationScale)) out.push({ kind: 'circle', tag: 'tree', x: o.x, z: o.z, r: 0.45 * o.scale, y0: -50, y1: 999 });
  staticCache.set(vegetationScale, out);
  return out;
}

/** True when a static obstacle blocks walking (low wall fragments can be stepped over). */
function blocking(o: Obstacle): boolean {
  if (o.kind === 'circle') return true;
  return o.y1 - 0.25 - (o.y0 + 0.6) >= STEP_OVER;
}

/**
 * Walkability and ground height. Standing wall fragments (higher than a
 * step), the well and tree trunks block movement; doorways, breaches and
 * the fallen parts of walls are open, so every ruined house can be entered.
 * The donkey (when present) is a small moving obstacle.
 */
export class Collision implements ICollision {
  private readonly hash: SpatialHash;
  private readonly all: Obstacle[];
  /** Dynamic obstacles (the donkey and the man), refreshed by the App. */
  readonly dynamic: Obstacle[] = [];

  constructor(
    private readonly grid: HeightGrid,
    vegetationScale = 1,
  ) {
    this.all = staticObstacles(vegetationScale);
    this.hash = new SpatialHash(this.all.filter(blocking));
  }

  /** Every obstacle (for picking), including the dynamic ones. */
  get obstacles(): readonly Obstacle[] {
    return this.dynamic.length ? [...this.all, ...this.dynamic] : this.all;
  }

  groundHeight(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > WALK_RADIUS) return false;
    const list = this.hash.query(x, z);
    if (list) for (const i of list) if (insideObstacle(this.hash.items[i], x, z, PLAYER_RADIUS)) return false;
    for (const o of this.dynamic) if (insideObstacle(o, x, z, PLAYER_RADIUS)) return false;
    return true;
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.2));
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
    for (let r = 0.4; r <= 400; r += r < 10 ? 0.4 : 4) {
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
    out.x = LOCATIONS.square.x + 6;
    out.z = LOCATIONS.square.z + 6;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    const k = groundKind(x, z);
    if (k === 'streets' || k === 'square' || k === 'road') return 'street';
    if (Math.hypot(x, z) < TOWN_RADIUS + 4) {
      // Inside the houses the floors are covered with fallen material.
      for (const b of buildings()) {
        const [lx, lz] = toLocal(b, x, z);
        if (Math.abs(lx) < b.w / 2 && Math.abs(lz) < b.d / 2) return 'rubble';
      }
      return 'earth';
    }
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.9) return 'rock';
    return 'earth';
  }
}

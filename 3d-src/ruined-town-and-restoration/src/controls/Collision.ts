import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { LOCATIONS, TOWN_RADIUS, WALK_RADIUS, buildings, groundKind, olivePlacements, toLocal, wallPieces } from '../world/layout';
import { STEP_OVER, createFooting } from '../world/ruins/footing';
import type { Bodies } from './solid/bodies';
import type { Air } from './solid/guard';
import { type Solid, Solids } from './solid/solids';

export { STEP_OVER };

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** What is no higher than this above the feet is stepped over. */
const STEP = 0.36;
/** Room a standing person needs above the ground. */
const TALL = 1.8;
/** The visitor among the `Bodies`. */
export const VISITOR = {};

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'house' | 'hall' | 'townWall' | 'tower' | 'fieldWall' | 'well' | 'tree' | 'donkey' | 'traveller';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number; building?: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number };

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

/** What stands there for good, without its picking margins. A tree is as high as its trunk here: `Vegetation.solids` knows the rest. */
function standing(o: Obstacle, ground: number): Obstacle {
  if (o.kind === 'rect') return { ...o, y1: o.y1 - 0.25 };
  return { ...o, y0: ground - 1, y1: ground + (o.tag === 'well' ? 1 : 1.4) };
}

/**
 * Walkability, ground height and, for the cameras, the open air. Wall
 * fragments higher than a step, fallen beams and slabs, the well, stones and
 * trees block movement; doorways, breaches and the fallen parts of walls are
 * open, and one climbs over mounds of rubble and what is left of low walls.
 * The man and his donkey (`bodies`) stop the visitor too.
 */
export class Collision implements ICollision, Air {
  private readonly solids: Solids;
  private readonly all: Obstacle[];
  /** The donkey and the man as they are picked, refreshed by the App. */
  readonly dynamic: Obstacle[] = [];
  /** Those who are there at this moment. */
  bodies: Bodies | null = null;

  constructor(
    private readonly grid: HeightGrid,
    vegetationScale = 1,
    private readonly footing: (x: number, z: number) => number = createFooting(grid),
  ) {
    this.all = staticObstacles(vegetationScale);
    this.solids = new Solids(this.all.map((o) => standing(o, sampleGrid(grid, o.x, o.z))));
  }

  /** More that one cannot pass through. */
  add(list: readonly Solid[]): void {
    this.solids.add(list);
  }

  /** Every obstacle (for picking), including the dynamic ones. */
  get obstacles(): readonly Obstacle[] {
    return this.dynamic.length ? [...this.all, ...this.dynamic] : this.all;
  }

  groundHeight(x: number, z: number): number {
    return this.footing(x, z);
  }

  /** Whether a ball of radius `r` in the air would touch anything (for the cameras). */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.solids.blockedAt(x, y, z, r) || (this.bodies?.depth(x, z, r, VISITOR, y - r) ?? 0) > 0;
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > WALK_RADIUS) return false;
    const feet = this.footing(x, z);
    return !this.solids.blocks(x, z, PLAYER_RADIUS, feet + STEP, feet + TALL);
  }

  /** Whether one can step from one point to another: no wall, no ledge, and no closer to somebody than before. */
  private canStep(x: number, z: number, nx: number, nz: number): boolean {
    if (!this.isWalkable(nx, nz)) return false;
    if (Math.abs(this.footing(nx, nz) - this.footing(x, z)) > STEP_OVER + 0.05 + 1.2 * Math.hypot(nx - x, nz - z)) return false;
    const near = this.bodies?.depth(nx, nz, PLAYER_RADIUS, VISITOR) ?? 0;
    return near <= 0 || near < (this.bodies?.depth(x, z, PLAYER_RADIUS, VISITOR) ?? 0);
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.2));
    let cx = x;
    let cz = z;
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (this.canStep(cx, cz, cx + sx, cz + sz)) {
        cx += sx;
        cz += sz;
      } else if (Math.abs(sx) > 1e-6 && this.canStep(cx, cz, cx + sx, cz)) {
        cx += sx;
      } else if (Math.abs(sz) > 1e-6 && this.canStep(cx, cz, cx, cz + sz)) {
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
    const open = (px: number, pz: number): boolean => this.isWalkable(px, pz) && !(this.bodies && this.bodies.depth(px, pz, PLAYER_RADIUS, VISITOR) > 0);
    if (open(x, z)) {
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
        if (open(px, pz)) {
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

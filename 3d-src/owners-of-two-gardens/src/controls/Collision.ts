import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import {
  ARBOR_HALF,
  ARBOR_HEIGHT,
  BRIDGE,
  GARDENS,
  RIVER,
  WALK_CENTER,
  WALK_RADIUS,
  WALL_HEIGHT,
  WALL_THICK,
  closestOnPolyline,
  groundKind,
  palmPlacements,
  pathAt,
  riverHalfWidth,
  vineRows,
} from '../world/layout';
import { bridgeDeckY, gatePillars, wallBlocks } from '../world/garden/Structures';
import { waterLoss } from '../world/environment/Waterways';
import type { Bodies } from './solid/bodies';
import type { Air } from './solid/guard';
import { type Solid, Solids } from './solid/solids';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.33;
/** What is no higher than this is stepped over or on. */
const STEP = 0.5;
/** Room a standing person needs above the ground. */
const TALL = 1.8;
/** The visitor among the `Bodies`. */
export const VISITOR = {};

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'wall' | 'pillar' | 'row' | 'palm' | 'palmCrown' | 'arbor' | 'bridge';

/** An oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number; block: boolean }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number; block: boolean };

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

/** Obstacles of the estate (heights filled from the ground). */
export function buildObstacles(ground: (x: number, z: number) => number, palmRows: number): Obstacle[] {
  const out: Obstacle[] = [];
  for (const b of wallBlocks()) {
    const g = ground(b.x, b.z);
    out.push({ kind: 'rect', tag: 'wall', x: b.x, z: b.z, hw: b.len / 2, hd: WALL_THICK / 2, rot: Math.atan2(-b.az, b.ax), y0: g - 1, y1: g + WALL_HEIGHT + 0.2, block: true });
  }
  for (const p of gatePillars()) {
    const g = ground(p.x, p.z);
    out.push({ kind: 'rect', tag: 'pillar', x: p.x, z: p.z, hw: 0.5, hd: 0.5, rot: 0, y0: g - 1, y1: g + 2.8, block: true });
  }
  for (const r of vineRows()) {
    const x = (r.x0 + r.x1) / 2;
    const g = ground(x, r.z);
    out.push({ kind: 'rect', tag: 'row', x, z: r.z, hw: (r.x1 - r.x0) / 2 + 0.1, hd: 0.52, rot: 0, y0: g - 1, y1: g + 2.1, block: true });
  }
  for (const p of palmPlacements(palmRows)) {
    const g = ground(p.x, p.z);
    out.push({ kind: 'circle', tag: 'palm', x: p.x, z: p.z, r: 0.32 * p.scale, y0: g - 1, y1: g + 10 * p.scale, block: true });
    // Crown (pick only).
    out.push({ kind: 'circle', tag: 'palmCrown', x: p.x + 0.6 * p.scale, z: p.z, r: 3.2 * p.scale, y0: g + 8.4 * p.scale, y1: g + 11.6 * p.scale, block: false });
  }
  for (const gd of GARDENS) {
    const x = (gd.arborX0 + gd.arborX1) / 2;
    const g = ground(x, 0);
    // Canopy volume (pick only) and the posts along both sides (they block).
    out.push({ kind: 'rect', tag: 'arbor', x, z: 0, hw: (gd.arborX1 - gd.arborX0) / 2, hd: ARBOR_HALF + 0.7, rot: 0, y0: g + ARBOR_HEIGHT - 0.6, y1: g + ARBOR_HEIGHT + 0.6, block: false });
    const n = Math.round((gd.arborX1 - gd.arborX0) / 3);
    for (let i = 0; i <= n; i++) {
      const px = gd.arborX0 + ((gd.arborX1 - gd.arborX0) * i) / n;
      for (const s of [-1, 1]) out.push({ kind: 'circle', tag: 'arbor', x: px, z: s * ARBOR_HALF, r: 0.12, y0: g - 1, y1: g + ARBOR_HEIGHT + 0.2, block: true });
    }
  }
  const deck = bridgeDeckY();
  out.push({ kind: 'rect', tag: 'bridge', x: BRIDGE.x, z: BRIDGE.z, hw: BRIDGE.halfLength, hd: BRIDGE.halfWidth, rot: 0, y0: deck - 0.6, y1: deck + 1, block: false });
  return out;
}

/**
 * Walkability, ground height and, for the cameras, the open air. Walls (except
 * at the gateways), vine rows, trunks, posts, rocks and people block movement;
 * the river can be crossed on the footbridge — or anywhere once its water has
 * been lost in the ruin. Walls and trellises stand as listed here until they
 * begin to give way; from then on they are where the ruin has brought them
 * (`add`: Structures.solids and Vines.solids).
 */
export class Collision implements ICollision, Air {
  private readonly items: Obstacle[];
  private readonly solids: Solids;
  private readonly deckY = bridgeDeckY();
  /** Those who stand or walk about at this moment. */
  bodies: Bodies | null = null;

  constructor(
    private readonly grid: HeightGrid,
    private readonly ruin: () => number,
    palmRows: number,
  ) {
    this.items = buildObstacles((x, z) => sampleGrid(grid, x, z), palmRows);
    const whole = (): boolean => ruin() <= 0;
    const gives = (o: Obstacle): boolean => o.tag === 'wall' || o.tag === 'row' || o.tag === 'arbor';
    this.solids = new Solids<Solid>(this.items.filter((o) => o.block).map((o) => (gives(o) ? { ...o, when: whole } : o)));
  }

  /** More that one cannot pass through. */
  add(list: readonly Solid[]): void {
    this.solids.add(list);
  }

  get obstacles(): readonly Obstacle[] {
    return this.items;
  }

  /** Whether a ball of radius `r` in the air would touch anything (for the cameras). */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.solids.blockedAt(x, y, z, r) || (this.bodies?.depth(x, z, r, VISITOR, y - r) ?? 0) > 0;
  }

  private onBridge(x: number, z: number): boolean {
    return Math.abs(x - BRIDGE.x) <= BRIDGE.halfLength + 0.3 && Math.abs(z - BRIDGE.z) <= BRIDGE.halfWidth - 0.15;
  }

  groundHeight(x: number, z: number): number {
    const h = sampleGrid(this.grid, x, z);
    return this.onBridge(x, z) ? Math.max(h, this.deckY) : h;
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x - WALK_CENTER.x, z - WALK_CENTER.z) > WALK_RADIUS) return false;
    if (!this.onBridge(x, z) && waterLoss(this.ruin()) < 0.85) {
      const hit = closestOnPolyline(RIVER, x, z);
      if (hit.u > 3 && hit.d < riverHalfWidth(hit.u) + 0.4) return false;
    }
    if (this.onBridge(x, z) && Math.abs(z - BRIDGE.z) > BRIDGE.halfWidth - 0.45) return false;
    const feet = this.groundHeight(x, z);
    return !this.solids.blocks(x, z, PLAYER_RADIUS, feet + STEP, feet + TALL);
  }

  /** Whether one can step from one point to another: no wall, no ledge, and no closer to somebody than before. */
  private canStep(x: number, z: number, nx: number, nz: number): boolean {
    if (!this.isWalkable(nx, nz)) return false;
    if (Math.abs(this.groundHeight(nx, nz) - this.groundHeight(x, z)) > STEP + 1.2 * Math.hypot(nx - x, nz - z)) return false;
    const near = this.bodies?.depth(nx, nz, PLAYER_RADIUS, VISITOR) ?? 0;
    return near <= 0 || near < (this.bodies?.depth(x, z, PLAYER_RADIUS, VISITOR) ?? 0);
  }

  /** Whether one can walk away from there: fallen trellises can close a place in. `shut` remembers the places from which one cannot. */
  hasWayOut(x: number, z: number, shut = new Set<number>()): boolean {
    if (this.ruin() <= 0) return true;
    const step = 0.4;
    const place = (i: number, j: number): number => Math.round(x / step + i) * 10000 + Math.round(z / step + j);
    if (shut.has(place(0, 0))) return false;
    const pocket: number[] = [];
    const seen = new Set<number>([0]);
    const next: Array<[number, number]> = [[0, 0]];
    const to = { x: 0, z: 0 };
    // Steps that lead away are tried first: the way out is nearly always straight ahead.
    while (next.length) {
      const [i, j] = next.pop()!;
      if (Math.hypot(i, j) * step > 20) return true;
      pocket.push(place(i, j));
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = (i + di) * 1000 + j + dj;
        if (seen.has(key)) continue;
        this.move(x + i * step, z + j * step, di * step, dj * step, to);
        if (Math.hypot(to.x - x - (i + di) * step, to.z - z - (j + dj) * step) > 0.01) continue;
        seen.add(key);
        if (di * i + dj * j >= 0) next.push([i + di, j + dj]);
        else next.unshift([i + di, j + dj]);
      }
    }
    for (const at of pocket) shut.add(at);
    return false;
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
    const shut = new Set<number>();
    const open = (px: number, pz: number): boolean =>
      this.isWalkable(px, pz) && !(this.bodies && this.bodies.depth(px, pz, PLAYER_RADIUS, VISITOR) > 0) && this.hasWayOut(px, pz, shut);
    if (open(x, z)) {
      out.x = x;
      out.z = z;
      return out;
    }
    for (let r = 0.4; r <= 300; r += r < 8 ? 0.4 : 3) {
      const n = Math.max(12, Math.round(r * 2.5));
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
    out.x = -30;
    out.z = 0;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (this.onBridge(x, z)) return 'wood';
    const ruin = this.ruin();
    const k = groundKind(x, z);
    if (pathAt(x, z)) return ruin > 0.5 && (k === 'arbor' || k === 'grapevines') ? 'leaves' : 'path';
    if (k === 'spring' || k === 'overlook') return 'stone';
    if (ruin > 0.5 && (k === 'grapevines' || k === 'arbor' || k === 'datePalms')) return 'leaves';
    if (ruin < 0.5 && (k === 'river' || k === 'channels' || k === 'datePalms' || k === 'tillage')) return 'grass';
    return 'earth';
  }
}

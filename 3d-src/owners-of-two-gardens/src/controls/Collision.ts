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

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.33;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'wall' | 'pillar' | 'row' | 'palm' | 'palmCrown' | 'arbor' | 'bridge';

/** An oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number; block: boolean }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number; block: boolean };

const CELL = 8;

class SpatialHash {
  private readonly cells = new Map<number, number[]>();
  constructor(readonly items: Obstacle[]) {
    items.forEach((o, i) => {
      if (!o.block) return;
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
    out.push({ kind: 'rect', tag: 'row', x, z: r.z, hw: (r.x1 - r.x0) / 2 + 0.1, hd: 0.48, rot: 0, y0: g - 1, y1: g + 2.1, block: true });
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
 * Walkability and ground height. Walls (except at the gateways), vine rows,
 * palm trunks and arbor posts block movement; the river can be crossed on
 * the footbridge — or anywhere once its water has been lost in the ruin.
 */
export class Collision implements ICollision {
  private readonly hash: SpatialHash;
  private readonly deckY = bridgeDeckY();

  constructor(
    private readonly grid: HeightGrid,
    private readonly ruin: () => number,
    palmRows: number,
  ) {
    this.hash = new SpatialHash(buildObstacles((x, z) => sampleGrid(grid, x, z), palmRows));
  }

  get obstacles(): readonly Obstacle[] {
    return this.hash.items;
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
    const list = this.hash.query(x, z);
    if (!list) return true;
    for (const i of list) {
      const o = this.hash.items[i];
      if (o.block && insideObstacle(o, x, z, PLAYER_RADIUS)) return false;
    }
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
    for (let r = 0.4; r <= 300; r += r < 8 ? 0.4 : 3) {
      const n = Math.max(12, Math.round(r * 2.5));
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

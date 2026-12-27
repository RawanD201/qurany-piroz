import type { ICollision } from '../core/modules';
import type { QualityProfile, SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import {
  LOCATIONS,
  MARCH_ROUTE,
  boulderPlacements,
  campAnimals,
  campTents,
  closestOnPolyline,
  hillHeight,
  insideWalkArea,
  medinaHouses,
  uhudHeight,
  wadiDepth,
} from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** Steepest walkable ground (rise over run). Steeper rock faces block like walls. */
export const MAX_SLOPE = 1.05;

export type ObstacleTag = 'tent' | 'house' | 'boulder' | 'animal';

export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number }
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

/** Fixed obstacles (heights filled in from the grid). */
/** Number of camels at the camp for a quality level (must match Settlements). */
export function campCamelCount(q: QualityProfile): number {
  return q.level === 'low' ? 26 : 48;
}

export function staticObstacles(grid: HeightGrid, quality: QualityProfile, withCamp: boolean): Obstacle[] {
  const out: Obstacle[] = [];
  const g = (x: number, z: number) => sampleGrid(grid, x, z);
  if (withCamp) {
    for (const t of campTents()) {
      const y = g(t.x, t.z);
      out.push({ kind: 'rect', tag: 'tent', x: t.x, z: t.z, hw: 3 * t.scale, hd: 2.1 * t.scale, rot: t.rot, y0: y - 0.5, y1: y + 2 * t.scale });
    }
    for (const a of campAnimals(campCamelCount(quality), 1711)) {
      const y = g(a.x, a.z);
      out.push({ kind: 'circle', tag: 'animal', x: a.x, z: a.z, r: 1.1, y0: y, y1: y + 2.3 });
    }
  }
  for (const h of medinaHouses()) {
    const y = g(h.x, h.z);
    out.push({ kind: 'rect', tag: 'house', x: h.x, z: h.z, hw: h.w / 2, hd: h.d / 2, rot: h.rot, y0: y - 0.5, y1: y + h.h });
  }
  for (const b of boulderPlacements(quality.vegetationScale)) {
    if (b.scale < 1.3) continue;
    const y = g(b.x, b.z);
    out.push({ kind: 'circle', tag: 'boulder', x: b.x, z: b.z, r: 1.05 * b.scale, y0: y - 1, y1: y + 0.8 * b.scale });
  }
  return out;
}

/**
 * Walkability and ground height. The visitor can walk the plain, the wadi,
 * the archers' hill, the gorge and the slopes of Uhud; rock faces steeper
 * than MAX_SLOPE, tents, houses and large boulders block movement.
 */
export class Collision implements ICollision {
  private readonly withCamp: SpatialHash;
  private readonly withoutCamp: SpatialHash;

  constructor(
    private readonly grid: HeightGrid,
    quality: QualityProfile,
    private readonly campShown: () => boolean,
  ) {
    this.withCamp = new SpatialHash(staticObstacles(grid, quality, true));
    this.withoutCamp = new SpatialHash(staticObstacles(grid, quality, false));
  }

  private get hash(): SpatialHash {
    return this.campShown() ? this.withCamp : this.withoutCamp;
  }

  get obstacles(): readonly Obstacle[] {
    return this.hash.items;
  }

  groundHeight(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  slopeAt(x: number, z: number): number {
    const e = 1.2;
    const dx = (sampleGrid(this.grid, x + e, z) - sampleGrid(this.grid, x - e, z)) / (2 * e);
    const dz = (sampleGrid(this.grid, x, z + e) - sampleGrid(this.grid, x, z - e)) / (2 * e);
    return Math.hypot(dx, dz);
  }

  isWalkable(x: number, z: number): boolean {
    if (!insideWalkArea(x, z)) return false;
    if (this.slopeAt(x, z) > MAX_SLOPE) return false;
    const hash = this.hash;
    const list = hash.query(x, z);
    if (!list) return true;
    for (const i of list) if (insideObstacle(hash.items[i], x, z, PLAYER_RADIUS)) return false;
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
    for (let r = 0.5; r <= 600; r += r < 10 ? 0.5 : 4) {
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
    out.x = LOCATIONS.believers.x;
    out.z = LOCATIONS.believers.z + 40;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (uhudHeight(x, z) > 3 || hillHeight(x, z) > 2) return 'rock';
    if (wadiDepth(x, z).depth > 0.8) return 'sand';
    if (closestOnPolyline(MARCH_ROUTE, x, z).d < 4) return 'track';
    return 'earth';
  }
}

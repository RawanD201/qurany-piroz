import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import type { ElephantSpot, UnitBox } from '../world/army/Army';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { KAABA, KAABA_MARGIN, LOCATIONS, WALK_BOUNDS, groundKind, houses, tents, toWorld } from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'kaaba' | 'makkah' | 'zamzam' | 'camp' | 'army' | 'elephant';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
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

let staticCache: Obstacle[] | null = null;

/**
 * Fixed obstacles: the Sacred House (with a respectful margin — visitors can
 * approach and look, but cannot touch or enter it), the dwellings and their
 * yard walls, the well and the tents. Heights are relative to the ground and
 * filled in by Collision.
 */
export function staticObstacles(): Obstacle[] {
  if (staticCache) return staticCache;
  const out: Obstacle[] = [];
  out.push({ kind: 'rect', tag: 'kaaba', x: KAABA.x, z: KAABA.z, hw: KAABA.w / 2 + 0.35 + KAABA_MARGIN, hd: KAABA.d / 2 + 0.35 + KAABA_MARGIN, rot: KAABA.rot, y0: -2, y1: KAABA.h + 0.5 });
  for (const h of houses()) {
    const H = h.h + 0.8 + (h.upper ? 2.6 : 0);
    out.push({ kind: 'rect', tag: 'makkah', x: h.x, z: h.z, hw: h.w / 2, hd: h.d / 2, rot: h.rot, y0: h.baseY - 1, y1: h.baseY + H });
    if (h.yard > 0) {
      const zc = h.d / 2 + h.yard / 2;
      const gate = 1.6;
      const sideW = (h.w - gate) / 2;
      const walls: Array<[number, number, number, number]> = [
        [-h.w / 2 + 0.15, zc, 0.15, h.yard / 2],
        [h.w / 2 - 0.15, zc, 0.15, h.yard / 2],
        [-h.w / 2 + sideW / 2, h.d / 2 + h.yard - 0.15, sideW / 2, 0.15],
        [h.w / 2 - sideW / 2, h.d / 2 + h.yard - 0.15, sideW / 2, 0.15],
      ];
      for (const [lx, lz, hw, hd] of walls) {
        const [x, z] = toWorld(h, lx, lz);
        out.push({ kind: 'rect', tag: 'makkah', x, z, hw, hd, rot: h.rot, y0: h.baseY - 1, y1: h.baseY + 1.9 });
      }
    }
  }
  out.push({ kind: 'circle', tag: 'zamzam', x: LOCATIONS.zamzam.x, z: LOCATIONS.zamzam.z, r: 1.5, y0: -2, y1: 2.6 });
  for (const t of tents()) {
    const r = t.kind === 0 ? t.size * 0.75 : t.kind === 1 ? t.size * 0.58 : t.size * 0.6;
    out.push({ kind: 'circle', tag: 'camp', x: t.x, z: t.z, r, y0: -2, y1: t.kind === 2 ? 5 : t.size * 0.6 + 0.5 });
  }
  staticCache = out;
  return out;
}

export interface DynamicObstacleSource {
  unitBoxes(): readonly UnitBox[];
  elephantSpots(): readonly ElephantSpot[];
}

/**
 * Walkability and ground height. The House, dwellings, the well and tents
 * always block movement; standing formations and the elephants block it too
 * (fallen soldiers do not).
 */
export class Collision implements ICollision {
  private readonly fixed: SpatialHash;
  private readonly dynamic: Obstacle[] = [];
  private readonly blocking: Obstacle[] = [];
  private dynamicFrame = -1;
  private frame = 0;

  constructor(
    private readonly grid: HeightGrid,
    private readonly army: DynamicObstacleSource,
  ) {
    const items = staticObstacles().map((o) => {
      if (o.tag === 'makkah') return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g + o.y0, y1: g + o.y1 };
    });
    this.fixed = new SpatialHash(items);
  }

  /** Call once per frame so moving obstacles are refreshed lazily. */
  tick(): void {
    this.frame++;
  }

  /** Moving obstacles: every formation block (standing or fallen) and the elephants. */
  private dynamicList(): Obstacle[] {
    if (this.dynamicFrame === this.frame) return this.dynamic;
    this.dynamicFrame = this.frame;
    this.dynamic.length = 0;
    this.blocking.length = 0;
    for (const b of this.army.unitBoxes()) {
      const o: Obstacle = { kind: 'rect', tag: 'army', x: b.x, z: b.z, hw: b.hw, hd: b.hd, rot: b.rot, y0: b.y0, y1: b.y1 };
      this.dynamic.push(o);
      if (b.standing) this.blocking.push(o);
    }
    for (const e of this.army.elephantSpots()) {
      const o: Obstacle = { kind: 'circle', tag: 'elephant', x: e.x - Math.sin(e.heading) * 0.6, z: e.z - Math.cos(e.heading) * 0.6, r: 2.0, y0: e.y - 1, y1: e.y + 3.8 };
      this.dynamic.push(o);
      this.blocking.push(o);
    }
    return this.dynamic;
  }

  /** Obstacles that can be picked (fixed and moving). */
  get obstacles(): readonly Obstacle[] {
    return [...this.fixed.items, ...this.dynamicList()];
  }

  groundHeight(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  isWalkable(x: number, z: number): boolean {
    if (x < WALK_BOUNDS.minX || x > WALK_BOUNDS.maxX || z < WALK_BOUNDS.minZ || z > WALK_BOUNDS.maxZ) return false;
    const list = this.fixed.query(x, z);
    if (list) for (const i of list) if (insideObstacle(this.fixed.items[i], x, z, PLAYER_RADIUS)) return false;
    this.dynamicList();
    for (const o of this.blocking) if (insideObstacle(o, x, z, PLAYER_RADIUS)) return false;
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
    out.x = 0;
    out.z = 60;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    const k = groundKind(x, z);
    if (k === 'sanctuary' || k === 'makkah') return 'packed';
    if (k === 'mountains') return 'rock';
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.9) return 'rock';
    return k === 'route' || k === 'halt' ? 'gravel' : 'sand';
  }
}

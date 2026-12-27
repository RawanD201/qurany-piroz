import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { ejecta } from '../world/plate';
import { ruinHeight } from '../world/destruction';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { LOCATIONS, STALLS, WALK_RADIUS, buildings, enclosure, groundKind, toWorld, townDistance } from '../world/layout';
import { ruinBlocks, ruinFragments } from '../world/ruins';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'houses' | 'courtyard' | 'lotsHouse' | 'wall' | 'tower' | 'well' | 'stall' | 'ruin';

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

let intactCache: Obstacle[] | null = null;
let ruinCache: Obstacle[] | null = null;

/** Obstacles of the standing township (buildings, compound walls, enclosure, well). */
export function intactObstacles(): Obstacle[] {
  if (intactCache) return intactCache;
  const out: Obstacle[] = [];
  for (const b of buildings()) {
    const roomTag: ObstacleTag = b.kind === 'lot' ? 'lotsHouse' : b.kind === 'compound' ? 'courtyard' : 'houses';
    for (const r of b.rooms) {
      const [x, z] = toWorld(b, r.lx, r.lz);
      out.push({ kind: 'rect', tag: roomTag, x, z, hw: r.w / 2, hd: r.d / 2, rot: b.rot, y0: b.baseY - 0.7, y1: b.baseY + r.h + 0.45 });
    }
    for (const w of b.walls) {
      const [x, z] = toWorld(b, w.lx, w.lz);
      out.push({ kind: 'rect', tag: roomTag, x, z, hw: w.w / 2, hd: w.d / 2, rot: b.rot, y0: b.baseY - 0.7, y1: b.baseY + w.h + 0.12 });
    }
  }
  const { segments, towers } = enclosure();
  for (const s of segments) out.push({ kind: 'rect', tag: 'wall', x: s.x, z: s.z, hw: s.length / 2, hd: s.thickness / 2, rot: s.rot, y0: -50, y1: 999 });
  for (const t of towers) out.push({ kind: 'rect', tag: 'tower', x: t.x, z: t.z, hw: t.size / 2, hd: t.depth / 2, rot: t.rot, y0: -50, y1: 999 });
  for (const s of STALLS) out.push({ kind: 'rect', tag: 'stall', x: s.x, z: s.z, hw: 1.7, hd: 1.35, rot: s.yaw, y0: -50, y1: 999 });
  out.push({ kind: 'circle', tag: 'well', x: LOCATIONS.well.x, z: LOCATIONS.well.z, r: 1.4, y0: -50, y1: 999 });
  // Absolute heights for the enclosure and well are filled in by Collision (needs the grid).
  intactCache = out;
  return out;
}

/** Obstacles of the aftermath (larger fragments and rubble mounds). */
export function ruinObstacles(): Obstacle[] {
  if (ruinCache) return ruinCache;
  const out: Obstacle[] = [];
  for (const f of ruinFragments()) {
    if (f.kind === 'mound') {
      if (f.r > 1.8) out.push({ kind: 'circle', tag: 'ruin', x: f.x, z: f.z, r: f.r * 0.7, y0: f.y - f.r, y1: f.y + f.h * f.r });
      continue;
    }
    const upright = Math.abs(Math.cos(f.tilt));
    const height = f.h * upright;
    if (height < 0.9) continue;
    const depth = f.t / 2 + Math.abs(Math.sin(f.tilt)) * f.h * 0.5;
    out.push({ kind: 'rect', tag: 'ruin', x: f.x, z: f.z, hw: f.w / 2, hd: depth, rot: f.yaw, y0: f.y - f.h, y1: f.y + f.h });
  }
  for (const b of ruinBlocks()) out.push({ kind: 'circle', tag: 'ruin', x: b.x, z: b.z, r: b.r * 0.86, y0: b.y - b.thick, y1: b.y + b.thick });
  for (const e of ejecta()) if (e.size > 1.1) out.push({ kind: 'circle', tag: 'ruin', x: e.end.x, z: e.end.z, r: e.size * 0.75, y0: e.end.y - e.size, y1: e.end.y + e.size * 0.7 });
  ruinCache = out;
  return out;
}

/**
 * Walkability and ground height. The standing township blocks movement at
 * its buildings, compound walls and enclosure (courtyards and streets are
 * open); after the overturning the ground follows the ruin map and the larger
 * fragments block movement.
 */
export class Collision implements ICollision {
  private readonly intact: SpatialHash;
  private readonly ruins: SpatialHash;

  constructor(
    private readonly grid: HeightGrid,
    private readonly isAftermath: () => boolean,
  ) {
    const items = intactObstacles().map((o) => {
      if (o.tag !== 'wall' && o.tag !== 'tower' && o.tag !== 'well' && o.tag !== 'stall') return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g - 1, y1: g + (o.tag === 'tower' ? 6.8 : o.tag === 'wall' ? 4.4 : 2.6) };
    });
    this.intact = new SpatialHash(items);
    this.ruins = new SpatialHash(ruinObstacles());
  }

  /** Obstacles of the current state (for picking). */
  get obstacles(): readonly Obstacle[] {
    return this.isAftermath() ? this.ruins.items : this.intact.items;
  }

  groundHeight(x: number, z: number): number {
    const h = sampleGrid(this.grid, x, z);
    return this.isAftermath() ? h + ruinHeight(x, z, 1) : h;
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > WALK_RADIUS) return false;
    const hash = this.isAftermath() ? this.ruins : this.intact;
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
    out.x = LOCATIONS.square.x + 10;
    out.z = LOCATIONS.square.z + 10;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (this.isAftermath() && townDistance(x, z) < 40) return 'rubble';
    const k = groundKind(x, z);
    if (k === 'streets' || k === 'square' || k === 'gate' || k === 'road' || k === 'route') return 'street';
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.9) return 'rock';
    return 'earth';
  }
}

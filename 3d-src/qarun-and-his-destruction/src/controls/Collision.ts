import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { hollowSdf, ruinHeight } from '../world/destruction';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import {
  type Block,
  ESTATE,
  LOCATIONS,
  PLAN,
  WALK_RADIUS,
  buildings,
  enclosure,
  estateWalls,
  gardenPalms,
  gateTowers,
  groundKind,
  inEstate,
  oldRuins,
  storeroomStacks,
  storeroomWalls,
  terrainHeight,
  toWorld,
} from '../world/layout';
import { rimFragments } from '../world/ruins';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag =
  | 'houses'
  | 'courtyard'
  | 'wall'
  | 'tower'
  | 'well'
  | 'oldRuin'
  | 'estateWall'
  | 'estateGate'
  | 'colonnade'
  | 'pool'
  | 'hall'
  | 'storerooms'
  | 'treasures'
  | 'household'
  | 'garden'
  | 'ruin';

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

/** Obstacles of the dwelling (local blocks and circles), shared by both states' builders. */
function estateObstacles(out: Obstacle[]): void {
  const y0 = ESTATE.y - 1;
  const rect = (tag: ObstacleTag, b: Block, extra = 0) =>
    out.push({ kind: 'rect', tag, x: ESTATE.x + b.lx, z: ESTATE.z + b.lz, hw: b.w / 2 + extra, hd: b.d / 2 + extra, rot: 0, y0, y1: ESTATE.y + b.h + 0.3 });
  const circle = (tag: ObstacleTag, lx: number, lz: number, r: number, h: number) =>
    out.push({ kind: 'circle', tag, x: ESTATE.x + lx, z: ESTATE.z + lz, r, y0, y1: ESTATE.y + h });
  for (const w of estateWalls()) rect('estateWall', w);
  for (const t of gateTowers()) rect('estateGate', t);
  for (const sz of [-1, 1]) for (const x of PLAN.colonnadeX) circle('colonnade', x, sz * PLAN.colonnadeZ, 0.62, 5.6);
  rect('pool', PLAN.pool);
  rect('hall', PLAN.hall);
  for (let i = 0; i < 7; i++) circle('hall', PLAN.porticoX, -12 + i * 4, 0.7, 8.6);
  for (const z of [-3.4, 3.4]) circle('hall', -7.4, z, 0.35, 2);
  for (let i = 0; i < PLAN.storeCount; i++) {
    for (const w of storeroomWalls(i)) rect('storerooms', w);
    for (const st of storeroomStacks(i)) rect('treasures', st);
  }
  for (const b of PLAN.south) rect('household', b);
  for (const b of PLAN.beds) rect('garden', b);
  for (const pl of gardenPalms()) if (pl.x < 0) rect('colonnade', { lx: pl.x, lz: pl.z, w: 2, d: 2, h: 1 });
  circle('garden', PLAN.fountain.lx, PLAN.fountain.lz, PLAN.fountain.r + 0.15, 1);
  const pv = PLAN.pavilion;
  const hs = pv.size / 2 - 0.4;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) circle('garden', pv.lx + sx * hs, pv.lz + sz * hs, 0.5, pv.h);
  rect('garden', { lx: pv.lx, lz: pv.lz, w: 2.8, d: 4.6, h: 1 });
}

/** Obstacles of the standing town and dwelling (buildings, compound walls, enclosure, well, the dwelling's parts). */
export function intactObstacles(): Obstacle[] {
  if (intactCache) return intactCache;
  const out: Obstacle[] = [];
  for (const b of buildings()) {
    const roomTag: ObstacleTag = b.kind === 'compound' ? 'courtyard' : 'houses';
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
  for (const t of towers) out.push({ kind: 'rect', tag: 'tower', x: t.x, z: t.z, hw: t.size / 2, hd: t.size / 2, rot: t.rot, y0: -50, y1: 999 });
  out.push({ kind: 'circle', tag: 'well', x: LOCATIONS.well.x, z: LOCATIONS.well.z, r: 1.4, y0: -50, y1: 999 });
  // Absolute heights for the enclosure and well are filled in by Collision (needs the grid).
  for (const r of oldRuins()) {
    const g = terrainHeight(r.x, r.z);
    if (r.kind === 1) out.push({ kind: 'circle', tag: 'oldRuin', x: r.x, z: r.z, r: 0.7, y0: g - 1, y1: g + r.h });
    else out.push({ kind: 'rect', tag: 'oldRuin', x: r.x, z: r.z, hw: r.w / 2, hd: r.d / 2, rot: r.rot, y0: g - 1, y1: g + r.h });
  }
  estateObstacles(out);
  intactCache = out;
  return out;
}

/** Obstacles of the aftermath: the town as before, without the dwelling, plus the larger fragments at the rim. */
export function ruinObstacles(): Obstacle[] {
  if (ruinCache) return ruinCache;
  const out: Obstacle[] = intactObstacles().filter((o) => !inEstate(o.x, o.z, 0.5) && o.tag !== 'estateGate');
  for (const f of rimFragments()) {
    const upright = Math.abs(Math.cos(f.tilt));
    const height = f.h * upright;
    if (height < 0.9) continue;
    const depth = f.t / 2 + Math.abs(Math.sin(f.tilt)) * f.h * 0.5;
    out.push({ kind: 'rect', tag: 'ruin', x: f.x, z: f.z, hw: f.w / 2, hd: depth, rot: f.yaw, y0: f.y - f.h, y1: f.y + f.h });
  }
  ruinCache = out;
  return out;
}

/**
 * Walkability and ground height. The town and the dwelling block movement at
 * their buildings, walls, columns and stacked goods (streets, courts, the
 * garden paths and the storerooms' aisles are open). After the sinking the
 * ground follows the ruin map — the hollow can be walked into — and the town
 * still blocks movement.
 */
export class Collision implements ICollision {
  private readonly intact: SpatialHash;
  private readonly ruins: SpatialHash;

  constructor(
    private readonly grid: HeightGrid,
    private readonly isAftermath: () => boolean,
  ) {
    const ground = (o: Obstacle): Obstacle => {
      if (o.tag !== 'wall' && o.tag !== 'tower' && o.tag !== 'well') return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g - 1, y1: g + (o.tag === 'tower' ? 6.2 : o.tag === 'wall' ? 3.5 : 2.6) };
    };
    this.intact = new SpatialHash(intactObstacles().map(ground));
    this.ruins = new SpatialHash(ruinObstacles().map(ground));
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
    if (this.isAftermath() && hollowSdf(x, z) < 2) return 'rubble';
    const k = groundKind(x, z);
    if (k === 'garden') return 'earth';
    if (k === 'forecourt' || k === 'hall' || k === 'storerooms' || k === 'estate' || k === 'square') return 'paving';
    if (k === 'streets' || k === 'townGate' || k === 'estateGate') return 'street';
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.9) return 'rock';
    return 'earth';
  }
}

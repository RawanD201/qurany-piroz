import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import {
  CISTERN,
  HALL,
  HALL_COLUMN,
  LOCATIONS,
  PLAZA,
  SPRINGS,
  WALK_RADIUS,
  buildings,
  cityWall,
  duneMask,
  groundKind,
  hallColumns,
  monuments,
  stronghold,
  toWorld,
} from '../world/layout';
import type { FallenPiece } from '../world/settlement/Settlement';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'towerHouses' | 'palace' | 'courtyard' | 'wall' | 'tower' | 'gateTower' | 'column' | 'fallen' | 'monument' | 'stronghold' | 'water';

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
 * Obstacles that stand before and after the storm: the lower parts of the
 * buildings, compound walls, the city wall and towers, the hall's columns
 * (their bases remain), the monuments, the stronghold and the water.
 * Heights are approximate (used for picking).
 */
export function staticObstacles(ground: (x: number, z: number) => number): Obstacle[] {
  if (staticCache) return staticCache;
  const out: Obstacle[] = [];
  for (const b of buildings()) {
    const tag: ObstacleTag = b.kind === 'compound' ? 'courtyard' : b.kind === 'palace' ? 'palace' : 'towerHouses';
    for (const r of b.rooms) {
      const [x, z] = toWorld(b, r.lx, r.lz);
      out.push({ kind: 'rect', tag, x, z, hw: r.w / 2, hd: r.d / 2, rot: b.rot, y0: b.baseY - 0.8, y1: b.baseY + r.h + 1.5 });
    }
    for (const w of b.walls) {
      const [x, z] = toWorld(b, w.lx, w.lz);
      out.push({ kind: 'rect', tag, x, z, hw: w.w / 2, hd: w.d / 2, rot: b.rot, y0: b.baseY - 0.8, y1: b.baseY + w.h + 0.2 });
    }
  }
  const { segments, towers } = cityWall();
  for (const s of segments) {
    const g = ground(s.x, s.z);
    out.push({ kind: 'rect', tag: 'wall', x: s.x, z: s.z, hw: s.length / 2, hd: s.thickness / 2, rot: s.rot, y0: g - 1, y1: g + s.height + 1 });
  }
  for (const t of towers) {
    const g = ground(t.x, t.z);
    out.push({ kind: 'rect', tag: t.gate ? 'gateTower' : 'tower', x: t.x, z: t.z, hw: t.size / 2, hd: t.size / 2, rot: t.rot, y0: g - 1, y1: g + t.height + 1.5 });
  }
  const top = ground(HALL.x, HALL.z) + HALL.height;
  for (const c of hallColumns()) {
    out.push({ kind: 'circle', tag: 'column', x: c.x, z: c.z, r: HALL_COLUMN.radius * 1.25, y0: top - 0.5, y1: top + HALL_COLUMN.height + 0.7 });
  }
  for (const m of monuments()) {
    out.push({ kind: 'rect', tag: 'monument', x: m.x, z: m.z, hw: m.size * 0.8, hd: m.size * 0.8, rot: m.rot, y0: m.baseY - 1, y1: m.baseY + m.height });
  }
  const s = stronghold();
  const sw = [
    { lx: 0, lz: -s.d / 2, w: s.w + 8, d: 4 },
    { lx: 0, lz: s.d / 2, w: s.w + 8, d: 4 },
    { lx: -s.w / 2, lz: 0, w: 8, d: s.d },
    { lx: s.w / 2, lz: 0, w: 8, d: s.d },
    { lx: s.keep.lx, lz: s.keep.lz, w: s.keep.size, d: s.keep.size },
  ];
  for (const r of sw) {
    const [x, z] = toWorld(s, r.lx, r.lz);
    out.push({ kind: 'rect', tag: 'stronghold', x, z, hw: r.w / 2, hd: r.d / 2, rot: s.rot, y0: s.baseY - 1, y1: s.baseY + s.keep.h });
  }
  out.push({ kind: 'rect', tag: 'water', x: CISTERN.x, z: CISTERN.z, hw: CISTERN.w / 2 + 0.6, hd: CISTERN.d / 2 + 0.6, rot: CISTERN.rot, y0: ground(CISTERN.x, CISTERN.z) - 4, y1: ground(CISTERN.x, CISTERN.z) + 0.8 });
  for (const sp of SPRINGS) out.push({ kind: 'circle', tag: 'water', x: sp.x, z: sp.z, r: sp.r + 0.3, y0: ground(sp.x, sp.z) - 2, y1: ground(sp.x, sp.z) + 0.5 });
  staticCache = out;
  return out;
}

/**
 * Walkability and ground height. Buildings, walls, towers, columns and
 * monuments block movement (streets, the plaza, courtyards and the hall's
 * platform are open). After the storm the fallen columns block too, and the
 * walker follows the sand drifts (the ground function includes them).
 */
export class Collision implements ICollision {
  private readonly base: SpatialHash;
  private readonly fallen: SpatialHash;

  constructor(
    private readonly ground: (x: number, z: number) => number,
    fallenPieces: readonly FallenPiece[],
    private readonly isAftermath: () => boolean,
    private readonly sand: () => number,
  ) {
    this.base = new SpatialHash(staticObstacles(ground));
    this.fallen = new SpatialHash(fallenPieces.map((p) => ({ kind: 'rect' as const, tag: 'fallen' as const, ...p })));
  }

  /** Obstacles of the current state (for picking). */
  get obstacles(): readonly Obstacle[] {
    return this.isAftermath() ? [...this.base.items, ...this.fallen.items] : this.base.items;
  }

  groundHeight(x: number, z: number): number {
    return this.ground(x, z);
  }

  private blockedBy(hash: SpatialHash, x: number, z: number): boolean {
    const list = hash.query(x, z);
    if (!list) return false;
    for (const i of list) if (insideObstacle(hash.items[i], x, z, PLAYER_RADIUS)) return true;
    return false;
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > WALK_RADIUS) return false;
    if (this.blockedBy(this.base, x, z)) return false;
    if (this.isAftermath() && this.blockedBy(this.fallen, x, z)) return false;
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
    out.x = LOCATIONS.plaza.x;
    out.z = LOCATIONS.plaza.z + 10;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (this.sand() > 0.5) return 'sand';
    const k = groundKind(x, z);
    if (k === 'plaza' || k === 'columnHall') return 'stone';
    if (k === 'streets' || k === 'gate') return 'street';
    if (duneMask(x, z) > 0.3) return 'sand';
    if (Math.abs(x - PLAZA.x) < PLAZA.hw && Math.abs(z - PLAZA.z) < PLAZA.hd) return 'stone';
    const h0 = this.ground(x - 1, z);
    const h1 = this.ground(x + 1, z);
    const h2 = this.ground(x, z - 1);
    const h3 = this.ground(x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.9) return 'rock';
    return 'earth';
  }
}

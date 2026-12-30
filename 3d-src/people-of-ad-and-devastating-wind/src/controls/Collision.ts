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
import type { Bodies } from './solid/bodies';
import type { Air } from './solid/guard';
import { type Solid, Solids } from './solid/solids';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** What is no higher than this is stepped over or on. */
const STEP = 0.5;
/** Room a standing person needs above the ground. */
const TALL = 1.85;

/** The visitor among the `Bodies`: their own body does not stop them. */
export const VISITOR = {};

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'towerHouses' | 'palace' | 'courtyard' | 'wall' | 'tower' | 'gateTower' | 'column' | 'fallen' | 'monument' | 'stronghold' | 'water';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number }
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
      out.push({ kind: 'rect', tag, x, z, hw: r.w / 2, hd: r.d / 2, rot: b.rot, y0: b.baseY - 0.8, y1: b.baseY + r.h + 1.85 });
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
    { lx: 0, lz: -s.d / 2, w: s.w, d: 4, h: s.wallH },
    { lx: 0, lz: s.d / 2, w: s.w, d: 4, h: s.wallH },
    { lx: -s.w / 2, lz: 0, w: 4, d: s.d, h: s.wallH },
    { lx: s.w / 2, lz: 0, w: 4, d: s.d, h: s.wallH },
    ...s.towers.map((t) => ({ lx: t.lx, lz: t.lz, w: t.size, d: t.size, h: t.h })),
    { lx: s.keep.lx, lz: s.keep.lz, w: s.keep.size, d: s.keep.size, h: s.keep.h },
  ];
  for (const r of sw) {
    const [x, z] = toWorld(s, r.lx, r.lz);
    out.push({ kind: 'rect', tag: 'stronghold', x, z, hw: r.w / 2, hd: r.d / 2, rot: s.rot, y0: s.baseY - 2, y1: s.baseY + r.h + 1.7 });
  }
  // Nobody steps over the rim into the water, not even from where the ground around it is higher.
  const rim = (x: number, z: number, r: number): number => Math.max(...Array.from({ length: 16 }, (_, i) => ground(x + Math.cos(i * 0.3927) * r, z + Math.sin(i * 0.3927) * r))) + 0.9;
  out.push({ kind: 'rect', tag: 'water', x: CISTERN.x, z: CISTERN.z, hw: CISTERN.w / 2 + 0.6, hd: CISTERN.d / 2 + 0.6, rot: CISTERN.rot, y0: ground(CISTERN.x, CISTERN.z) - 4, y1: rim(CISTERN.x, CISTERN.z, CISTERN.w / 2) });
  for (const sp of SPRINGS) out.push({ kind: 'circle', tag: 'water', x: sp.x, z: sp.z, r: sp.r + 0.9, y0: ground(sp.x, sp.z) - 2, y1: rim(sp.x, sp.z, sp.r) });
  staticCache = out;
  return out;
}

/**
 * Walkability, ground height and, for the cameras, the open air. Buildings, walls, towers,
 * columns, monuments, trunks, rocks and things block movement; streets, the plaza,
 * courtyards and the hall's platform (by its steps) are open. What the storm throws down is
 * solid from the moment it falls. People and animals (`bodies`) stop the visitor too.
 */
export class Collision implements ICollision, Air {
  private readonly solids: Solids;
  private readonly base: Obstacle[];
  private readonly fallen: Obstacle[];
  /** Everybody who is about at this moment. */
  bodies: Bodies | null = null;

  constructor(
    private readonly ground: (x: number, z: number) => number,
    fallenPieces: readonly FallenPiece[],
    private readonly isAftermath: () => boolean,
    private readonly sand: () => number,
  ) {
    this.base = staticObstacles(ground);
    this.fallen = fallenPieces.map((p) => ({ kind: 'rect' as const, tag: 'fallen' as const, ...p }));
    // Of a column broken by the wind the settlement knows what is left and where it lies.
    const standing = this.base.map((o): Solid => (o.tag === 'column' ? { ...o, when: () => !isAftermath() } : o));
    // What has fallen lies on the ground there, and nobody climbs over it.
    const lying = this.fallen.map((o): Solid => ({ ...o, y1: Math.max(o.y1, ground(o.x, o.z) + 0.9), when: isAftermath }));
    this.solids = new Solids<Solid>([...standing, ...lying]);
  }

  /** More that one cannot pass through. */
  add(list: readonly Solid[]): void {
    this.solids.add(list);
  }

  /** Obstacles of the current state (for picking). */
  get obstacles(): readonly Obstacle[] {
    return this.isAftermath() ? [...this.base, ...this.fallen] : this.base;
  }

  groundHeight(x: number, z: number): number {
    return this.ground(x, z);
  }

  /** Whether a ball of radius `r` in the air would touch anything (for the cameras). */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.solids.blockedAt(x, y, z, r) || (this.bodies?.depth(x, z, r, VISITOR, y - r) ?? 0) > 0;
  }

  /** Whether somebody of radius `r` standing there would touch something that stands or lies there. */
  readonly hit = (x: number, z: number, r: number): boolean => {
    const feet = this.ground(x, z);
    return this.solids.blocks(x, z, r, feet + STEP, feet + TALL);
  };

  isWalkable(x: number, z: number): boolean {
    return Math.hypot(x, z) <= WALK_RADIUS && !this.hit(x, z, PLAYER_RADIUS);
  }

  /** Whether one can step from one point to another: no wall, no ledge, and no closer to somebody than before. */
  private canStep(x: number, z: number, nx: number, nz: number): boolean {
    if (!this.isWalkable(nx, nz)) return false;
    if (Math.abs(this.ground(nx, nz) - this.ground(x, z)) > STEP + 1.2 * Math.hypot(nx - x, nz - z)) return false;
    const near = this.bodies?.depth(nx, nz, PLAYER_RADIUS, VISITOR) ?? 0;
    return near <= 0 || near < (this.bodies?.depth(x, z, PLAYER_RADIUS, VISITOR) ?? 0);
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.25));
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
    for (let r = 0.5; r <= 400; r += r < 10 ? 0.5 : 4) {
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

import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import type { ElephantSpot, UnitBox } from '../world/army/Army';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import {
  KAABA,
  KAABA_MARGIN,
  LOCATIONS,
  type Placement,
  WALK_BOUNDS,
  groundKind,
  houses,
  rockPlacements,
  shrubPlacements,
  tents,
  toWorld,
  treePlacements,
} from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** What is lower than this one steps over, and what is higher than the other passes overhead (m). */
const STEP = 0.3;
const HEAD = 1.95;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'kaaba' | 'makkah' | 'zamzam' | 'camp' | 'army' | 'elephant' | 'scenery';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number };

const CELL = 8;
/** The most room that is ever asked for around a point (m). */
const REACH = 1.2;

class SpatialHash {
  private readonly cells = new Map<number, number[]>();
  constructor(readonly items: Obstacle[]) {
    items.forEach((o, i) => {
      const ext = (o.kind === 'circle' ? o.r : Math.hypot(o.hw, o.hd)) + REACH;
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
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') return dx * dx + dz * dz < (o.r + margin) * (o.r + margin);
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  return Math.abs(dx * c - dz * s) < o.hw + margin && Math.abs(dx * s + dz * c) < o.hd + margin;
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
    const { x, z, rot, size } = t;
    if (t.kind === 1) out.push({ kind: 'circle', tag: 'camp', x, z, r: size * 0.6, y0: -2, y1: size * 0.5 + 1.8 });
    else if (t.kind === 0) out.push({ kind: 'rect', tag: 'camp', x, z, rot, hw: size * 0.75, hd: size * 0.5, y0: -2, y1: size * 0.48 });
    else out.push({ kind: 'rect', tag: 'camp', x, z, rot, hw: size * 0.53, hd: size * 0.4, y0: -2, y1: size * 0.32 + 3.7 });
  }
  staticCache = out;
  return out;
}

/** Parts of a plant or a rock: [middle x, middle z, half-widths or radius, from, to], as they are modelled. */
type Part = readonly [x: number, z: number, hw: number, hd: number | null, y0: number, y1: number];
const ACACIA: readonly Part[] = [
  [0.13, 0.03, 0.42, null, -1, 2],
  [0.25, 0.2, 0.75, null, 2, 2.4],
  [0.1, 0.25, 1.35, null, 2.4, 2.8],
  // The crown sways a little.
  [0.15, 0.4, 4.15, null, 2.8, 5.3],
];
const SHRUB: readonly Part[] = [[0.02, 0.07, 1.05, null, -1, 0.75], [0, 0, 0.75, null, 0.75, 1]];
const ROCK: readonly Part[] = [
  [-0.07, -0.09, 1.45, 1.1, -2, 0.32],
  [-0.09, -0.13, 1.18, 1, 0.32, 0.47],
  [-0.06, -0.01, 0.92, 0.79, 0.47, 0.62],
  [-0.09, -0.08, 0.7, 0.55, 0.62, 0.93],
];

/** Trees, shrubs and rocks, where Vegetation draws them. */
function plantObstacles(scale: number, ground: (x: number, z: number) => number): Obstacle[] {
  const out: Obstacle[] = [];
  const add = (list: readonly Placement[], parts: readonly Part[], sink: number): void => {
    for (const p of list) {
      const y = ground(p.x, p.z) - sink * p.scale;
      for (const [lx, lz, hw, hd, y0, y1] of parts) {
        const [x, z] = toWorld(p, lx * p.scale, lz * p.scale);
        const heights = { y0: y + y0 * p.scale, y1: y + y1 * p.scale };
        out.push(hd === null ? { kind: 'circle', tag: 'scenery', x, z, r: hw * p.scale, ...heights } : { kind: 'rect', tag: 'scenery', x, z, hw: hw * p.scale, hd: hd * p.scale, rot: p.rot, ...heights });
      }
    }
  };
  add(treePlacements(scale), ACACIA, 0.15);
  add(shrubPlacements(scale), SHRUB, 0.1);
  add(rockPlacements(scale), ROCK, 0.35);
  return out;
}

export interface DynamicObstacleSource {
  unitBoxes(): readonly UnitBox[];
  elephantSpots(): readonly ElephantSpot[];
}

/** People who walk about: how deep a body there would reach into one of them (m; 0: not at all). */
export interface Crowd {
  depth(x: number, z: number, r: number): number;
}

export interface CollisionOptions {
  /** How many of the plants and rocks there are (as in the quality profile); none are listed without it. */
  vegetationScale?: number;
  /** Fire places of the encampment. */
  fires?: ReadonlyArray<{ x: number; z: number }>;
}

/**
 * Walkability, ground height and room in the air. The House, dwellings, the
 * well, tents, trees, shrubs and rocks always block; standing formations and
 * the elephants do so too (fallen soldiers do not), and people who walk about
 * stop whoever walks into them.
 */
export class Collision implements ICollision {
  private readonly fixed: SpatialHash;
  private readonly scenery: SpatialHash;
  private readonly dynamic: Obstacle[] = [];
  private readonly blocking: Obstacle[] = [];
  private dynamicFrame = -1;
  private frame = 0;
  crowd: Crowd | null = null;

  constructor(
    private readonly grid: HeightGrid,
    private readonly army: DynamicObstacleSource,
    opts: CollisionOptions = {},
  ) {
    const items = staticObstacles().map((o) => {
      if (o.tag === 'makkah') return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g + o.y0, y1: g + o.y1 };
    });
    this.fixed = new SpatialHash(items);
    const more = opts.vegetationScale ? plantObstacles(opts.vegetationScale, (x, z) => sampleGrid(grid, x, z)) : [];
    for (const { x, z } of opts.fires ?? []) {
      const g = sampleGrid(grid, x, z);
      more.push({ kind: 'circle', tag: 'scenery', x, z, r: 0.8, y0: g - 1, y1: g + 0.8 });
    }
    this.scenery = new SpatialHash(more);
  }

  /** Call once per frame so moving obstacles are refreshed lazily. */
  tick(): void {
    this.frame++;
  }

  /** Moving obstacles: every formation block (standing or fallen) and the elephants, from trunk to tail. */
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
      const o: Obstacle = { kind: 'rect', tag: 'elephant', x: e.x - Math.sin(e.heading) * 0.75, z: e.z - Math.cos(e.heading) * 0.75, hw: 1.2, hd: 2.85, rot: e.heading, y0: e.y - 1, y1: e.y + 4.2 };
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

  /** Whether a column of radius `r` between two heights touches something that stands there for good. */
  private touches(x: number, z: number, r: number, y0: number, y1: number): boolean {
    for (const hash of [this.fixed, this.scenery]) {
      const list = hash.query(x, z);
      if (!list) continue;
      for (const i of list) {
        const o = hash.items[i];
        if (o.y1 > y0 && o.y0 < y1 && insideObstacle(o, x, z, r)) return true;
      }
    }
    return false;
  }

  /** Whether somebody of radius `r` would stand in something there; the army and other people are not looked at. */
  solidAt(x: number, z: number, r: number): boolean {
    const g = sampleGrid(this.grid, x, z);
    return this.touches(x, z, r, g + STEP, g + HEAD);
  }

  /** Whether a ball of radius `r` in the air would touch something solid. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    if (this.touches(x, z, r, y - r, y + r)) return true;
    this.dynamicList();
    for (const o of this.blocking) if (o.y1 > y - r && o.y0 < y + r && insideObstacle(o, x, z, r)) return true;
    return false;
  }

  isWalkable(x: number, z: number): boolean {
    if (x < WALK_BOUNDS.minX || x > WALK_BOUNDS.maxX || z < WALK_BOUNDS.minZ || z > WALK_BOUNDS.maxZ) return false;
    if (this.solidAt(x, z, PLAYER_RADIUS)) return false;
    this.dynamicList();
    for (const o of this.blocking) if (insideObstacle(o, x, z, PLAYER_RADIUS)) return false;
    return true;
  }

  /** One step: not into anything, nor further into somebody; away from them one always gets. */
  private canStep(x: number, z: number, nx: number, nz: number): boolean {
    if (!this.isWalkable(nx, nz)) return false;
    const deep = this.crowd?.depth(nx, nz, PLAYER_RADIUS) ?? 0;
    return deep <= 0 || deep < (this.crowd?.depth(x, z, PLAYER_RADIUS) ?? 0);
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

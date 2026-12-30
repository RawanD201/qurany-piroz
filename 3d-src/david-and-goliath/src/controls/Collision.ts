import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import {
  ALL_PATHS,
  GATHERING,
  LOCATIONS,
  RIVER_HALF,
  RIVER_LEVEL,
  WALK_BOUNDS,
  buildings,
  campfires,
  closestOnPolyline,
  inSettlement,
  riverX,
  tents,
  toWorld,
} from '../world/layout';
import { ARK_PLATFORM, WELL } from '../world/settlement/Settlement';
import type { Air } from './solid/guard';
import type { Throng } from './solid/throng';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** The same beside people: one can pass between two who stand in a rank. */
export const PLAYER_AMONG_PEOPLE = 0.25;
/** What is no higher than this is stepped over, and what hangs higher than HEAD is walked under (m). */
const STEP = 0.35;
const HEAD = 1.95;
/** Deepest water a walker may wade through (m) — the ford, not the main channel. */
export const MAX_WADE_DEPTH = 0.75;

/** What an obstacle belongs to (used for picking as well). */
export type PlaceTag = 'houses' | 'prophet' | 'tent' | 'jalutTent' | 'well' | 'arkPlatform';
/** Things that only stand in the way: rooms on roofs, campfires, plants and rocks. */
export type ObstacleTag = PlaceTag | 'roof' | 'fire' | 'plant' | 'rock';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number };

const CELL = 8;
/** The largest radius that may be asked about (m). */
const REACH = 1;

class SpatialHash {
  private readonly cells = new Map<number, number[]>();
  constructor(readonly items: Obstacle[]) {
    items.forEach((o, i) => {
      const ext = REACH + (o.kind === 'circle' ? o.r : Math.hypot(o.hw, o.hd));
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

/** Square of the distance from (x, z) to the outline of an obstacle on the ground; 0 within it. */
function apart(o: Obstacle, x: number, z: number): number {
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') {
    const d = Math.max(0, Math.sqrt(dx * dx + dz * dz) - o.r);
    return d * d;
  }
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const qx = Math.max(0, Math.abs(dx * c - dz * s) - o.hw);
  const qz = Math.max(0, Math.abs(dx * s + dz * c) - o.hd);
  return qx * qx + qz * qz;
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

let cache: Obstacle[] | null = null;

/** Obstacles: houses (their yard walls and the rooms on their roofs), tents, campfires, the well and the ark's platform. */
export function allObstacles(): Obstacle[] {
  if (cache) return cache;
  const out: Obstacle[] = [];
  for (const b of buildings()) {
    const tag: ObstacleTag = b.kind === 'prophet' ? 'prophet' : 'houses';
    for (const k of b.blocks) {
      if (k.part === 3) continue; // parapets are counted with the house
      const [x, z] = toWorld(b, k.lx, k.lz);
      out.push({ kind: 'rect', tag: k.part === 1 ? 'roof' : tag, x, z, hw: k.w / 2, hd: k.d / 2, rot: b.rot, y0: b.baseY + (k.part === 1 ? k.ly : -1.2), y1: b.baseY + k.ly + k.h + (k.part === 0 ? 0.42 : 0) });
    }
  }
  for (const t of tents()) {
    out.push({ kind: 'rect', tag: t.camp === 0 ? 'tent' : 'jalutTent', x: t.x, z: t.z, hw: t.w / 2, hd: t.d / 2, rot: t.rot, y0: -50, y1: 999 });
  }
  for (const f of campfires()) out.push({ kind: 'circle', tag: 'fire', x: f.x, z: f.z, r: 0.95, y0: -50, y1: 999 });
  out.push({ kind: 'circle', tag: 'well', x: WELL.x, z: WELL.z, r: WELL.r + 0.1, y0: -50, y1: 999 });
  out.push({ kind: 'rect', tag: 'arkPlatform', x: ARK_PLATFORM.x, z: ARK_PLATFORM.z, hw: ARK_PLATFORM.w / 2, hd: Math.max(ARK_PLATFORM.d / 2, 1.55), // the poles of the ark reach beyond it
    rot: 0, y0: -50, y1: 999 });
  cache = out;
  return out;
}

/** Heights above the ground of what has no height of its own in the list. */
const TALL: Partial<Record<ObstacleTag, number>> = { well: 0.9, arkPlatform: 2.2, fire: 1.4 };

/**
 * Walkability and ground height, and what is solid for everybody else: people and cameras.
 * Houses, yard walls, tents, fires, trees, larger rocks, the well and the ark's platform
 * block movement, and so do people; the river can be waded only at the ford.
 */
export class Collision implements ICollision, Air {
  private readonly hash: SpatialHash;
  /** Which obstacles stand in the way of someone on foot. */
  private readonly onFoot: boolean[];

  /** `scenery`: plants and rocks (see Vegetation). `people`: everybody who is about. */
  constructor(
    private readonly grid: HeightGrid,
    scenery: readonly Obstacle[] = [],
    private readonly people: Throng | null = null,
  ) {
    const items = allObstacles().map((o) => {
      if (o.y1 < 900) return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g - 1, y1: g + (TALL[o.tag] ?? 3.4) };
    });
    items.push(...scenery);
    this.onFoot = items.map((o) => {
      const g = sampleGrid(grid, o.x, o.z);
      if (o.y1 <= g + STEP) return false;
      if (o.y0 < g + HEAD || o.kind === 'rect') return o.y0 < g + HEAD;
      // Under a crown the ground may rise on one side, so that a head reaches the leaves there.
      for (let k = 0; k < 8; k++) if (o.y0 < sampleGrid(grid, o.x + Math.cos((k * Math.PI) / 4) * o.r, o.z + Math.sin((k * Math.PI) / 4) * o.r) + HEAD) return true;
      return false;
    });
    this.hash = new SpatialHash(items);
  }

  get obstacles(): readonly Obstacle[] {
    return this.hash.items;
  }

  groundHeight(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  /** Whether someone of radius `r` standing there would touch a thing (not a person), or stand in deep water. */
  readonly hit = (x: number, z: number, r: number): boolean => {
    if (Math.abs(x - riverX(z)) < RIVER_HALF + 1 && RIVER_LEVEL - this.groundHeight(x, z) > MAX_WADE_DEPTH) return true;
    const list = this.hash.query(x, z);
    if (!list) return false;
    for (const i of list) {
      if (!this.onFoot[i]) continue;
      const d2 = apart(this.hash.items[i], x, z);
      if (d2 < r * r || d2 === 0) return true;
    }
    return false;
  };

  /** Whether a ball in the air would touch a thing or a person. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    const list = this.hash.query(x, z);
    if (list) {
      for (const i of list) {
        const o = this.hash.items[i];
        const up = Math.max(o.y0 - y, y - o.y1, 0);
        if (up >= r && up > 0) continue;
        const d2 = apart(o, x, z);
        if (d2 + up * up < r * r) return true;
      }
    }
    return this.people !== null && this.people.hitAt(x, y, z, r, this.groundHeight(x, z), this.visitor);
  }

  private standable(x: number, z: number): boolean {
    if (x < WALK_BOUNDS.minX || x > WALK_BOUNDS.maxX || z < WALK_BOUNDS.minZ || z > WALK_BOUNDS.maxZ) return false;
    return !this.hit(x, z, PLAYER_RADIUS);
  }

  private crowded(x: number, z: number): number {
    return this.people ? this.people.depth(x, z, PLAYER_AMONG_PEOPLE, this.visitor) : 0;
  }

  /** The visitor's own body among the people. */
  visitor = -1;

  isWalkable(x: number, z: number): boolean {
    return this.standable(x, z) && this.crowded(x, z) <= 0;
  }

  /** Whether one may step from a place to the next; out of somebody's way always. */
  private open(x: number, z: number, nx: number, nz: number): boolean {
    if (!this.standable(nx, nz)) return false;
    const there = this.crowded(nx, nz);
    return there <= 0 || there < this.crowded(x, z);
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.25));
    let cx = x;
    let cz = z;
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (this.open(cx, cz, cx + sx, cz + sz)) {
        cx += sx;
        cz += sz;
      } else if (Math.abs(sx) > 1e-6 && this.open(cx, cz, cx + sx, cz)) {
        cx += sx;
      } else if (Math.abs(sz) > 1e-6 && this.open(cx, cz, cx, cz + sz)) {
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
    out.x = LOCATIONS.gathering.x;
    out.z = LOCATIONS.gathering.z + GATHERING.r - 3;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (Math.abs(x - riverX(z)) < RIVER_HALF && RIVER_LEVEL - this.groundHeight(x, z) > 0.05) return 'water';
    if (inSettlement(x, z)) return 'street';
    for (const p of ALL_PATHS) if (closestOnPolyline(p, x, z).d < p.width / 2 + 0.5) return 'street';
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.9) return 'rock';
    if (Math.abs(x - riverX(z)) < 160) return 'grass';
    return 'earth';
  }
}

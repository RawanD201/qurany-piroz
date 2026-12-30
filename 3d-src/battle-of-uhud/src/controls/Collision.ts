import type { ICollision } from '../core/modules';
import type { QualityProfile, SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import {
  LOCATIONS,
  MARCH_ROUTE,
  type Placement,
  acaciaPlacements,
  boulderPlacements,
  campAnimals,
  campFires,
  campHorses,
  campTents,
  closestOnPolyline,
  hillHeight,
  insideWalkArea,
  memorialStones,
  shrubPlacements,
  uhudHeight,
  wadiDepth,
  wayAt,
} from '../world/layout';
import { inReach, palmPlacements, town } from '../world/town';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** Steepest walkable ground (rise over run). Steeper rock faces block like walls. */
export const MAX_SLOPE = 1.05;

/** What is lower than this one steps over, and what is higher than the other passes overhead (m). */
const STEP = 0.3;
const HEAD = 1.95;

export type ObstacleTag = 'tent' | 'house' | 'boulder' | 'animal' | 'scenery';

export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number };

const CELL = 8;
/** The most room that is ever asked for around a point (m). */
const REACH = 1.5;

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

export function insideObstacle(o: Obstacle, x: number, z: number, margin: number): boolean {
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') return dx * dx + dz * dz < (o.r + margin) * (o.r + margin);
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < o.hw + margin && Math.abs(lz) < o.hd + margin;
}

/** Number of camels at the camp for a quality level (must match Settlements). */
export function campCamelCount(q: QualityProfile): number {
  return q.level === 'low' ? 26 : 48;
}

/** The blocks of the town on this land: the bodies of its houses and towers, which can be picked, and its walls, posts, beams and steps. */
const townOf = new WeakMap<HeightGrid, { houses: Obstacle[]; rest: Obstacle[] }>();
function townObstacles(grid: HeightGrid): { houses: Obstacle[]; rest: Obstacle[] } {
  let all = townOf.get(grid);
  if (all) return all;
  townOf.set(grid, (all = { houses: [], rest: [] }));
  for (const part of town((x, z) => sampleGrid(grid, x, z))) {
    for (const b of part.blocks) {
      if (!b.solid) continue;
      const large = b.w > 2 && b.d > 2 && b.y1 - b.y0 > 2;
      (large ? all.houses : all.rest).push({ kind: 'rect', tag: large ? 'house' : 'scenery', x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, rot: b.rot, y0: b.y0, y1: b.y1 });
    }
  }
  return all;
}

/** Fixed obstacles that can be picked (heights filled in from the grid). */
export function staticObstacles(grid: HeightGrid, quality: QualityProfile, withCamp: boolean): Obstacle[] {
  const out: Obstacle[] = [];
  const g = (x: number, z: number) => sampleGrid(grid, x, z);
  if (withCamp) {
    for (const t of campTents()) {
      const y = g(t.x, t.z);
      out.push({ kind: 'rect', tag: 'tent', x: t.x, z: t.z, hw: 3 * t.scale, hd: 2.1 * t.scale, rot: t.rot, y0: y - 0.5, y1: y + 2 * t.scale });
    }
    for (const a of [...campAnimals(campCamelCount(quality), 1711), ...campHorses(quality.level === 'low' ? 10 : 18)]) {
      const y = g(a.x, a.z);
      out.push({ kind: 'rect', tag: 'animal', x: a.x, z: a.z, hw: 0.44 * a.scale, hd: 1.12 * a.scale, rot: a.rot, y0: y - 0.5, y1: y + 2.4 * a.scale });
    }
  }
  out.push(...townObstacles(grid).houses);
  for (const b of boulderPlacements(quality.vegetationScale)) {
    if (b.scale < 1.3) continue;
    const y = g(b.x, b.z);
    out.push({ kind: 'circle', tag: 'boulder', x: b.x, z: b.z, r: 1.05 * b.scale, y0: y - 1, y1: y + 0.8 * b.scale });
  }
  return out;
}

/** Parts of what stands there: [middle x, middle z, half-widths or radius, from, to], as they are modelled. */
type Part = readonly [x: number, z: number, hw: number, hd: number | null, y0: number, y1: number];
const ACACIA: readonly Part[] = [
  [0.12, 0.04, 0.4, null, -1, 2],
  [0.17, 0.25, 0.8, null, 2, 2.6],
  [0.13, 0.4, 1.3, null, 2.6, 3.4],
  // The crown sways a little.
  [-0.1, 0.45, 4, null, 3.4, 5.4],
];
const PALM: readonly Part[] = [
  [0.05, 0.02, 0.4, null, -1, 4.6],
  [0.25, 0, 0.6, null, 4.6, 6.2],
  [0.7, 0, 5.4, null, 6.2, 11.5],
];
const SHRUB: readonly Part[] = [[0.02, 0.07, 1.05, null, -1, 0.75], [0, 0, 0.7, null, 0.75, 0.95]];
const BOULDER: readonly Part[] = [
  [-0.06, -0.08, 1.27, 1.05, -2, 0.32],
  [-0.07, -0.11, 1.14, 0.97, 0.32, 0.47],
  [-0.08, -0.05, 1.01, 0.88, 0.47, 0.62],
  [-0.05, -0.04, 0.84, 0.71, 0.62, 0.77],
  [-0.08, -0.08, 0.62, 0.54, 0.77, 1.15],
];
/** The neck and head of a camel reach out in front of it, above whoever stands there. */
const NECK: readonly Part[] = [[0, -1.55, 0.36, 0.65, 1.75, 2.95]];
const HORSE_NECK: readonly Part[] = [[0, -1.35, 0.3, 0.45, 1.05, 2.25]];
const STONE: readonly Part[] = [[0, 0, 0.3, 0.17, -0.5, 0.8]];

export interface DrawnParts {
  /** Always there. */
  land: Obstacle[];
  /** Only while the camp stands. */
  camp: Obstacle[];
  /** Only while the stones over the fallen are shown. */
  memorial: Obstacle[];
}

/** Everything else that is drawn: trees, palms, shrubs, boulders of every size, fires, stones, and what is small in the town. */
function sceneryObstacles(grid: HeightGrid, quality: QualityProfile): DrawnParts {
  const g = (x: number, z: number) => sampleGrid(grid, x, z);
  const add = (out: Obstacle[], list: readonly Placement[], parts: readonly Part[], sink: number): void => {
    for (const p of list) {
      const y = g(p.x, p.z) - sink * p.scale;
      const c = Math.cos(p.rot) * p.scale;
      const s = Math.sin(p.rot) * p.scale;
      for (const [lx, lz, hw, hd, y0, y1] of parts) {
        const at = { tag: 'scenery' as const, x: p.x + lx * c + lz * s, z: p.z - lx * s + lz * c, y0: y + y0 * p.scale, y1: y + y1 * p.scale };
        out.push(hd === null ? { kind: 'circle', r: hw * p.scale, ...at } : { kind: 'rect', hw: hw * p.scale, hd: hd * p.scale, rot: p.rot, ...at });
      }
    }
  };
  const all: DrawnParts = { land: [...townObstacles(grid).rest], camp: [], memorial: [] };
  const k = quality.vegetationScale;
  add(all.land, acaciaPlacements(k), ACACIA, 0.1);
  add(all.land, palmPlacements(k).filter(inReach), PALM, 0.2);
  add(all.land, shrubPlacements(k), SHRUB, 0.1);
  add(all.land, boulderPlacements(k), BOULDER, 0.3);
  add(all.camp, campAnimals(campCamelCount(quality), 1711), NECK, 0);
  add(all.camp, campHorses(quality.level === 'low' ? 10 : 18), HORSE_NECK, 0);
  for (const [x, z] of campFires()) all.camp.push({ kind: 'circle', tag: 'scenery', x, z, r: 0.6, y0: g(x, z) - 0.5, y1: g(x, z) + 1.4 });
  add(all.memorial, memorialStones(), STONE, 0.05 / 0.8);
  return all;
}

/** People and riders who move about: how deep a body there would reach into one of them (m; 0: not at all). */
export interface Moving {
  depth(x: number, z: number, r: number): number;
}

/**
 * Walkability, ground height and room in the air. The visitor can walk the
 * plain, the wadi, the archers' hill, the gorge and the slopes of Uhud; rock
 * faces steeper than MAX_SLOPE and everything solid that is drawn block
 * movement, and people and horses stop whoever walks into them.
 */
export class Collision implements ICollision {
  private readonly withCamp: SpatialHash;
  private readonly withoutCamp: SpatialHash;
  private readonly land: SpatialHash;
  private readonly campParts: SpatialHash;
  private readonly memorial: SpatialHash;
  crowd: Moving | null = null;

  constructor(
    private readonly grid: HeightGrid,
    quality: QualityProfile,
    private readonly campShown: () => boolean,
    private readonly memorialShown: () => boolean = () => false,
  ) {
    this.withCamp = new SpatialHash(staticObstacles(grid, quality, true));
    this.withoutCamp = new SpatialHash(staticObstacles(grid, quality, false));
    const parts = sceneryObstacles(grid, quality);
    this.land = new SpatialHash(parts.land);
    this.campParts = new SpatialHash(parts.camp);
    this.memorial = new SpatialHash(parts.memorial);
  }

  private get hash(): SpatialHash {
    return this.campShown() ? this.withCamp : this.withoutCamp;
  }

  /** Obstacles that can be picked. */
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

  private hits(hash: SpatialHash, x: number, z: number, r: number, y0: number, y1: number): boolean {
    const list = hash.query(x, z);
    if (!list) return false;
    for (const i of list) {
      const o = hash.items[i];
      if (o.y1 > y0 && o.y0 < y1 && insideObstacle(o, x, z, r)) return true;
    }
    return false;
  }

  /** Whether a column of radius `r` between two heights touches something that stands there. */
  private touches(x: number, z: number, r: number, y0: number, y1: number): boolean {
    return (
      this.hits(this.hash, x, z, r, y0, y1) ||
      this.hits(this.land, x, z, r, y0, y1) ||
      (this.campShown() && this.hits(this.campParts, x, z, r, y0, y1)) ||
      (this.memorialShown() && this.hits(this.memorial, x, z, r, y0, y1))
    );
  }

  /** Whether somebody of radius `r` would stand in something there; other people are not looked at. */
  solidAt(x: number, z: number, r: number): boolean {
    const g = sampleGrid(this.grid, x, z);
    return this.touches(x, z, r, g + STEP, g + HEAD);
  }

  /** Whether a ball of radius `r` in the air would touch something solid. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.touches(x, z, r, y - r, y + r);
  }

  isWalkable(x: number, z: number): boolean {
    if (!insideWalkArea(x, z)) return false;
    if (this.slopeAt(x, z) > MAX_SLOPE) return false;
    return !this.solidAt(x, z, PLAYER_RADIUS);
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
    if (wayAt(x, z) < 0.5 || closestOnPolyline(MARCH_ROUTE, x, z).d < 4) return 'track';
    return 'earth';
  }
}

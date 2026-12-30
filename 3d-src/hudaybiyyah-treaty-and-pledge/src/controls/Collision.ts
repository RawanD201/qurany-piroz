import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { HILLS, LOCATIONS, type Placement, WALK_RADIUS, type Tent, acaciaPlacements, onTrack, rockPlacements, shrubPlacements, valleyEdge } from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;

/** What is lower than this one steps over, and what is higher than the other passes overhead (m). */
const STEP = 0.3;
const HEAD = 1.95;

/** What an obstacle belongs to (used for picking as well). */
export type ObstacleTag = 'tent' | 'tree' | 'well' | 'shade' | 'scenery';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number; tent?: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; y0: number; y1: number };

const CELL = 8;
/** The most room that is ever asked for around a point (m). */
const REACH = 1.9;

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
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < o.hw + margin && Math.abs(lz) < o.hd + margin;
}

/** Obstacles of the camp: tents (only while standing), the tree's trunk, the pit and the shade's poles. */
export function campObstacles(list: readonly Tent[], ground: (x: number, z: number) => number): Obstacle[] {
  const out: Obstacle[] = [];
  list.forEach((t, i) => {
    const y = ground(t.x, t.z);
    out.push({ kind: 'rect', tag: 'tent', x: t.x, z: t.z, hw: t.w / 2, hd: t.d / 2, rot: t.rot, y0: y - 0.5, y1: y + t.h, tent: i });
  });
  const tr = LOCATIONS.tree;
  out.push({ kind: 'circle', tag: 'tree', x: tr.x, z: tr.z, r: 0.75, y0: ground(tr.x, tr.z) - 1, y1: ground(tr.x, tr.z) + 6 });
  const w = LOCATIONS.well;
  out.push({ kind: 'circle', tag: 'well', x: w.x, z: w.z, r: 1.95, y0: ground(w.x, w.z) - 1, y1: ground(w.x, w.z) + 0.6 });
  const m = LOCATIONS.meeting;
  for (const [px, pz] of [[-3.4, -2.6], [3.4, -2.6], [-3.4, 2.6], [3.4, 2.6], [0, -2.6], [0, 2.6]]) {
    out.push({ kind: 'circle', tag: 'shade', x: m.x + px, z: m.z + pz, r: 0.12, y0: ground(m.x, m.z) - 1, y1: ground(m.x, m.z) + 3 });
  }
  return out;
}

/** Parts of what stands there: [middle x, middle z, half-widths or radius, from, to], as they are modelled. */
type Part = readonly [x: number, z: number, hw: number, hd: number | null, y0: number, y1: number];
/** The three kinds of acacia: trunks that lean apart, branches, and the crown, which sways a little. */
const ACACIAS: ReadonlyArray<readonly Part[]> = [
  [[0.05, 0.1, 0.56, null, -1, 1.2], [0.08, 0.13, 0.78, null, 1.2, 2], [0.09, 0.05, 0.98, null, 2, 2.4], [0.13, 0.2, 1.3, null, 2.4, 2.8], [0.1, 0.25, 1.7, null, 2.8, 3.2], [0, 0.3, 2.3, null, 3.2, 3.8], [-0.5, 0.4, 5.3, null, 3.8, 6.2]],
  [[0, -0.02, 0.44, null, -1, 0.8], [0, -0.12, 0.56, null, 0.8, 1.6], [0, -0.2, 0.7, null, 1.6, 2], [0.17, -0.12, 1, null, 2, 2.4], [0.4, -0.35, 1.5, null, 2.4, 2.8], [0.95, -0.5, 3.7, null, 2.8, 5.2]],
  [[0.08, 0.05, 0.5, null, -1, 0.8], [0.15, 0.08, 0.82, null, 0.8, 1.6], [0.22, 0.1, 1.05, null, 1.6, 2.4], [0.38, 0.2, 1.4, null, 2.4, 3.2], [0.75, 0.05, 2, null, 3.2, 4], [1.15, 0.05, 2.7, null, 4, 4.7], [0.85, -0.3, 5.2, null, 4.7, 6.6]],
];
const PLEDGE_TREE: readonly Part[] = [[0.05, -0.04, 0.45, null, -1, 0.8], [0.17, -0.15, 0.68, null, 0.8, 1.6], [0.3, -0.27, 0.9, null, 1.6, 2.4], [0.35, -0.28, 1.25, null, 2.4, 2.8], [0.6, -0.33, 1.6, null, 2.8, 3.2], [0.95, -0.1, 2.7, null, 3.2, 4], [0.9, 0.2, 3.9, null, 4, 4.7], [1.35, 0.8, 7.5, null, 4.7, 7.5]];
const SHRUB: readonly Part[] = [[0.02, 0.07, 1.05, null, -1, 0.75], [0, 0, 0.7, null, 0.75, 0.95]];
const ROCK: readonly Part[] = [[-0.07, -0.08, 1.42, 1.08, -2, 0.32], [-0.1, -0.1, 1.18, 0.98, 0.32, 0.47], [-0.07, -0.03, 0.91, 0.75, 0.47, 0.62], [-0.11, -0.11, 0.65, 0.47, 0.62, 0.77], [0.05, -0.15, 0.2, 0.3, 0.77, 0.95]];

/** Something low that lies in the camp: a bundle beside a tent, or a fire. */
export interface CampThing {
  x: number;
  z: number;
  r: number;
  h: number;
}

export interface CollisionOptions {
  /** How much grows there, as it is drawn. */
  vegetationScale?: number;
  /** Bundles and fires, which are there while the tents stand. */
  things?: readonly CampThing[];
  /** The tents stand, or are just being raised: nobody goes where they will be. */
  pitched?: () => boolean;
}

/** People and animals who move about: how deep a body there would reach into one of them (m; 0: not at all). */
export interface Moving {
  depth(x: number, z: number, r: number): number;
}

/** Everything else that is drawn and stays where it is. */
function sceneryObstacles(g: (x: number, z: number) => number, scale: number): Obstacle[] {
  const out: Obstacle[] = [];
  const add = (p: Placement, parts: readonly Part[], sink: number): void => {
    const y = g(p.x, p.z) - sink * p.scale;
    const c = Math.cos(p.rot) * p.scale;
    const s = Math.sin(p.rot) * p.scale;
    for (const [lx, lz, hw, hd, y0, y1] of parts) {
      const at = { tag: 'scenery' as const, x: p.x + lx * c + lz * s, z: p.z - lx * s + lz * c, y0: y + y0 * p.scale, y1: y + y1 * p.scale };
      out.push(hd === null ? { kind: 'circle', r: hw * p.scale, ...at } : { kind: 'rect', hw: hw * p.scale, hd: hd * p.scale, rot: p.rot, ...at });
    }
  };
  acaciaPlacements(scale).forEach((p, i) => add(p, ACACIAS[i % ACACIAS.length], 0.05));
  for (const p of shrubPlacements(scale)) add(p, SHRUB, 0.1);
  for (const p of rockPlacements(scale)) add(p, ROCK, 0.35);
  add({ ...LOCATIONS.tree, rot: 0.6, scale: 1 }, PLEDGE_TREE, 0.05);
  // The cloth over the meeting place.
  const m = LOCATIONS.meeting;
  out.push({ kind: 'rect', tag: 'scenery', x: m.x, z: m.z, hw: 3.7, hd: 2.9, rot: 0, y0: g(m.x, m.z) + 2.2, y1: g(m.x, m.z) + 3.05 });
  return out;
}

/**
 * Walkability, ground height and room in the air. Tents, bundles and fires block
 * movement while the camp stands; trees, shrubs, rocks, the pit and the meeting
 * shade always do, and people and animals stop whoever walks into them.
 * Everything else is open ground (slopes are walkable).
 */
export class Collision implements ICollision {
  private readonly hash: SpatialHash;
  private readonly scenery: SpatialHash;
  private readonly things: SpatialHash;
  private readonly pitched: () => boolean;
  crowd: Moving | null = null;

  constructor(
    private readonly grid: HeightGrid,
    tentList: readonly Tent[],
    /** 0..1 raised amount of tent i (tents block only when mostly up). */
    private readonly tentRaise: (i: number) => number,
    opts: CollisionOptions = {},
  ) {
    const g = (x: number, z: number): number => sampleGrid(grid, x, z);
    this.hash = new SpatialHash(campObstacles(tentList, g));
    this.scenery = new SpatialHash(opts.vegetationScale === undefined ? [] : sceneryObstacles(g, opts.vegetationScale));
    this.things = new SpatialHash((opts.things ?? []).map((t) => ({ kind: 'circle', tag: 'scenery', x: t.x, z: t.z, r: t.r, y0: g(t.x, t.z) - 0.5, y1: g(t.x, t.z) + t.h })));
    this.pitched = opts.pitched ?? (() => false);
  }

  /** Obstacles that currently exist (for picking). */
  get obstacles(): readonly Obstacle[] {
    return this.hash.items.filter((o) => o.kind !== 'rect' || o.tent === undefined || this.tentRaise(o.tent) > 0.5);
  }

  groundHeight(x: number, z: number): number {
    return sampleGrid(this.grid, x, z);
  }

  private hits(hash: SpatialHash, x: number, z: number, r: number, y0: number, y1: number, camp: boolean): boolean {
    const list = hash.query(x, z);
    if (!list) return false;
    for (const i of list) {
      const o = hash.items[i];
      if (o.y1 <= y0 || o.y0 >= y1) continue;
      if (o.kind === 'rect' && o.tent !== undefined && !camp && this.tentRaise(o.tent) < 0.02) continue;
      if (insideObstacle(o, x, z, r)) return true;
    }
    return false;
  }

  /** Whether a column of radius `r` between two heights touches something that stands there. */
  private touches(x: number, z: number, r: number, y0: number, y1: number): boolean {
    const camp = this.pitched();
    return this.hits(this.hash, x, z, r, y0, y1, camp) || this.hits(this.scenery, x, z, r, y0, y1, camp) || (camp && this.hits(this.things, x, z, r, y0, y1, camp));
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
    return Math.hypot(x, z) <= WALK_RADIUS && !this.solidAt(x, z, PLAYER_RADIUS);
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
    out.x = LOCATIONS.campCentre.x;
    out.z = LOCATIONS.campCentre.z;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (onTrack(x, z) || Math.hypot(x, z) < 110) return 'track';
    const h0 = sampleGrid(this.grid, x - 1, z);
    const h1 = sampleGrid(this.grid, x + 1, z);
    const h2 = sampleGrid(this.grid, x, z - 1);
    const h3 = sampleGrid(this.grid, x, z + 1);
    if (Math.hypot(h1 - h0, h3 - h2) > 0.8 || valleyEdge(x, z) > 1 || HILLS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r * 0.5)) return 'rock';
    const n = Math.sin(x * 0.05) * Math.cos(z * 0.043);
    return n > 0.3 ? 'gravel' : 'sand';
  }
}

import type { ICollision } from '../core/modules';
import type { HotspotId, SurfaceKind } from '../core/types';
import {
  COURT,
  SHEBA,
  WALK_RADIUS,
  courtTrees,
  cx,
  locationAt,
  originX,
  shebaTrees,
  surfaceAt,
  sx,
  terrainHeight,
  towerHouses,
  walkHeight,
  type GardenTree,
} from '../world/layout';
import { NOBODY, type People } from './solid/bodies';
import type { Air } from './solid/guard';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** Highest step the walker can climb or descend at once (stairs are ramps of small steps). */
export const MAX_STEP = 0.65;
/** What reaches no higher than this above the feet is stepped over: a kerb, the edge of a stair. */
const STEP_OVER = 0.45;
/** What hangs higher than this above the feet is walked under. */
const HEAD_ROOM = 1.95;

const TREE_HEIGHT: Record<GardenTree['kind'], number> = { palm: 10.2, fruit: 4, cypress: 9.6, olive: 3.3, shrub: 1.1 };

/** What an obstacle belongs to (also used for picking). */
export type ObstacleTag = HotspotId | 'tree' | 'wall';

/**
 * An obstacle in world coordinates: an oriented box (rect) or a vertical
 * cylinder (circle), with a height range. `when` makes it conditional (the
 * Queen's throne stands in one place or the other). Those without a tag come
 * from what is drawn (walls, crowns of trees) and are not picked.
 */
export type Obstacle = ({ kind: 'rect'; x: number; z: number; hw: number; hd: number; rot: number } | { kind: 'circle'; x: number; z: number; r: number }) & {
  tag?: ObstacleTag;
  y0: number;
  y1: number;
  when?: () => boolean;
};

/** One that says what it belongs to. */
export type NamedObstacle = Obstacle & { tag: ObstacleTag };

const CELL = 8;

/** Square of the distance from (x, z) to the outline of an obstacle on the ground; 0 within it. */
function apart(o: Obstacle, x: number, z: number): number {
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') return Math.max(0, Math.hypot(dx, dz) - o.r) ** 2;
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const qx = Math.max(Math.abs(dx * c - dz * s) - o.hw, 0);
  const qz = Math.max(Math.abs(dx * s + dz * c) - o.hd, 0);
  return qx * qx + qz * qz;
}

class SpatialHash {
  private readonly cells = new Map<number, Obstacle[]>();

  add(items: readonly Obstacle[]): void {
    for (const o of items) {
      const ex = o.kind === 'circle' ? o.r : Math.abs(Math.cos(o.rot)) * o.hw + Math.abs(Math.sin(o.rot)) * o.hd;
      const ez = o.kind === 'circle' ? o.r : Math.abs(Math.sin(o.rot)) * o.hw + Math.abs(Math.cos(o.rot)) * o.hd;
      for (let gx = Math.floor((o.x - ex) / CELL); gx <= Math.floor((o.x + ex) / CELL); gx++) {
        for (let gz = Math.floor((o.z - ez) / CELL); gz <= Math.floor((o.z + ez) / CELL); gz++) {
          const k = SpatialHash.key(gx, gz);
          const list = this.cells.get(k);
          if (list) list.push(o);
          else this.cells.set(k, [o]);
        }
      }
    }
  }

  static key(gx: number, gz: number): number {
    return (gx + 4096) * 8192 + (gz + 4096);
  }

  /**
   * Whether anything between the heights y0 and y1 is closer to (x, z) than r. With
   * `ball`, r is the radius of a ball at that height rather than of an upright post.
   */
  touches(x: number, z: number, r: number, y0: number, y1: number, ball: boolean): boolean {
    for (let gx = Math.floor((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++) {
      for (let gz = Math.floor((z - r) / CELL); gz <= Math.floor((z + r) / CELL); gz++) {
        const list = this.cells.get(SpatialHash.key(gx, gz));
        if (!list) continue;
        for (const o of list) {
          const up = Math.max(o.y0 - y1, y0 - o.y1, 0);
          if (up > 0 && (!ball || up >= r)) continue;
          if (apart(o, x, z) + up * up < r * r && (!o.when || o.when())) return true;
        }
      }
    }
    return false;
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

/** Axis-aligned box from local min/max in a place (helper for the builders below). */
function box(tag: ObstacleTag, wx: (l: number) => number, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): NamedObstacle {
  return { kind: 'rect', tag, x: wx((x0 + x1) / 2), z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, rot: 0, y0, y1 };
}

export interface ThroneFlags {
  atSheba: () => boolean;
  atCourt: () => boolean;
}

/** Every obstacle of both places (world coordinates). */
export function buildObstacles(flags: ThroneFlags): NamedObstacle[] {
  const out: NamedObstacle[] = [];
  const S = SHEBA;
  const top = S.podium.top;

  // --- Sheba: the hall.
  const h = S.hall;
  const hTop = top + h.height;
  out.push(box('shebaHall', sx, h.x0 - h.wall, h.x0, h.z0 - h.wall, h.z1 + h.wall, top - 1, hTop));
  out.push(box('shebaHall', sx, h.x1, h.x1 + h.wall, h.z0 - h.wall, h.z1 + h.wall, top - 1, hTop));
  out.push(box('shebaHall', sx, h.x0 - h.wall, h.x1 + h.wall, h.z0 - h.wall, h.z0, top - 1, hTop));
  out.push(box('shebaHall', sx, h.x0 - h.wall, -h.door, h.z1, h.z1 + h.wall, top - 1, hTop));
  out.push(box('shebaHall', sx, h.door, h.x1 + h.wall, h.z1, h.z1 + h.wall, top - 1, hTop));
  for (const x of S.pillarX) for (const z of S.pillarZ) out.push(box('shebaHall', sx, x - 0.55, x + 0.55, z - 0.55, z + 0.55, top, hTop));
  for (const x of S.propylonX) out.push(box('shebaPalace', sx, x - 0.5, x + 0.5, S.propylonZ - 0.5, S.propylonZ + 0.5, top, top + 10.5));
  // The throne and its canopy on the dais.
  const t = S.throne;
  out.push({ ...box('throne', sx, t.x - 1.4, t.x + 1.4, t.z - 1.1, t.z + 1.4, t.y, t.y + 3.6), when: flags.atSheba });
  for (const ox of [-2.6, 2.6]) for (const oz of [-2.4, 2.6]) out.push({ kind: 'circle', tag: 'shebaHall', x: sx(t.x + ox), z: t.z + oz, r: 0.2, y0: t.y, y1: t.y + 5.8 });
  // Council benches.
  for (const bx of S.benchX) out.push(box('advisers', sx, bx - S.bench.depth / 2, bx + S.bench.depth / 2, S.bench.z0, S.bench.z1, top, top + S.bench.height + 0.9));
  for (const b of S.burners) out.push({ kind: 'circle', tag: 'shebaHall', x: sx(b.x), z: b.z, r: 0.45, y0: top, y1: top + 1.6 });
  out.push({ kind: 'circle', tag: 'letter', x: sx(S.letterStand.x), z: S.letterStand.z, r: 0.32, y0: top, y1: top + 1.1 });
  // Parapets around the podium (opening for the stair).
  const pd = S.podium;
  const pt = 0.6;
  out.push(box('shebaPalace', sx, pd.x0, pd.x1, pd.z0, pd.z0 + pt, top - 3, top + 1.1));
  out.push(box('shebaPalace', sx, pd.x0, pd.x0 + pt, pd.z0, pd.z1, top - 3, top + 1.1));
  out.push(box('shebaPalace', sx, pd.x1 - pt, pd.x1, pd.z0, pd.z1, top - 3, top + 1.1));
  out.push(box('shebaPalace', sx, pd.x0, S.stair.x0, pd.z1 - pt, pd.z1, top - 3, top + 1.1));
  out.push(box('shebaPalace', sx, S.stair.x1, pd.x1, pd.z1 - pt, pd.z1, top - 3, top + 1.1));
  // Sun terrace: altar, stele and a parapet on the open sides.
  const tr = S.terrace;
  out.push(box('sunTerrace', sx, S.altar.x - 0.8, S.altar.x + 0.8, S.altar.z - 0.8, S.altar.z + 0.8, tr.top, tr.top + 1.1));
  out.push(box('sunTerrace', sx, S.stele.x - 0.35, S.stele.x + 0.35, S.stele.z - 1.6, S.stele.z + 1.6, tr.top, tr.top + 4.6));
  out.push(box('sunTerrace', sx, tr.x0, tr.x0 + 0.5, tr.z0, tr.z1, tr.top - 1.2, tr.top + 1));
  out.push(box('sunTerrace', sx, tr.x0, tr.x1, tr.z0, tr.z0 + 0.5, tr.top - 1.2, tr.top + 1));
  out.push(box('sunTerrace', sx, tr.x0, S.terraceSteps.x0, tr.z1 - 0.5, tr.z1, tr.top - 1.2, tr.top + 1));
  out.push(box('sunTerrace', sx, S.terraceSteps.x1, tr.x1, tr.z1 - 0.5, tr.z1, tr.top - 1.2, tr.top + 1));
  // City.
  for (const th of towerHouses()) {
    out.push({ kind: 'rect', tag: 'towerHouses', x: sx(th.x), z: th.z, hw: th.w / 2, hd: th.d / 2, rot: th.rot, y0: -5, y1: th.h });
  }
  const treeTop = (x: number, tree: GardenTree): number => terrainHeight(x, tree.z) + TREE_HEIGHT[tree.kind] * tree.scale;
  for (const tree of shebaTrees()) {
    if (tree.kind === 'shrub') continue;
    out.push({ kind: 'circle', tag: 'tree', x: sx(tree.x), z: tree.z, r: tree.kind === 'palm' ? 0.35 : 0.45, y0: -5, y1: treeTop(sx(tree.x), tree) });
  }

  // --- Solomon's court.
  const C = COURT;
  const p = C.platform;
  const wt = C.wall.thickness;
  const wh = C.wall.height;
  out.push(box('wall', cx, p.x0, p.x1, p.z0, p.z0 + wt, -10, wh));
  out.push(box('wall', cx, p.x0, p.x0 + wt, p.z0, p.z1, -10, wh));
  out.push(box('wall', cx, p.x1 - wt, p.x1, p.z0, p.z1, -10, wh));
  out.push(box('wall', cx, p.x0, -C.gate.halfWidth, p.z1 - wt, p.z1, -10, wh));
  out.push(box('wall', cx, C.gate.halfWidth, p.x1, p.z1 - wt, p.z1, -10, wh));
  const gs = C.gate.towerSize;
  for (const side of [-1, 1]) {
    const gx = side * (C.gate.halfWidth + gs / 2);
    out.push(box('court', cx, gx - gs / 2, gx + gs / 2, p.z1 - gs / 2 - 1, p.z1 + gs / 2 - 1, -10, C.gate.towerHeight));
  }
  // Audience hall.
  const ch = C.hall;
  const cTop = ch.floor + ch.height;
  out.push(box('courtHall', cx, ch.x0 - ch.wall, ch.x0, ch.z0 - ch.wall, ch.z1 + ch.wall, 0, cTop));
  out.push(box('courtHall', cx, ch.x1, ch.x1 + ch.wall, ch.z0 - ch.wall, ch.z1 + ch.wall, 0, cTop));
  out.push(box('courtHall', cx, ch.x0 - ch.wall, ch.x1 + ch.wall, ch.z0 - ch.wall, ch.z0, 0, cTop));
  out.push(box('courtHall', cx, ch.x0 - ch.wall, -ch.door, ch.z1, ch.z1 + ch.wall, 0, cTop));
  out.push(box('courtHall', cx, ch.door, ch.x1 + ch.wall, ch.z1, ch.z1 + ch.wall, 0, cTop));
  for (const x of C.porticoColumnsX) out.push({ kind: 'circle', tag: 'courtHall', x: cx(x), z: C.porticoColumnZ, r: 0.6, y0: 0, y1: 12 });
  for (const x of C.hallColumnX) for (const z of C.hallColumnZ) out.push({ kind: 'circle', tag: 'courtHall', x: cx(x), z, r: 0.6, y0: ch.floor, y1: cTop });
  out.push(box('solomon', cx, C.seat.x - 1, C.seat.x + 1, C.seat.z - 1, C.seat.z + 1, C.dais.top, C.dais.top + 2.4));
  const ct = C.throne;
  out.push({ ...box('throne', cx, ct.x - 1.4, ct.x + 1.4, ct.z - 1.1, ct.z + 1.4, ct.y, ct.y + 3.6), when: flags.atCourt });
  // Colonnades.
  for (const z of C.colonnadeColumnsZ) {
    out.push({ kind: 'circle', tag: 'court', x: cx(C.eastColonnade.columnX), z, r: 0.45, y0: 0, y1: 7.5 });
    out.push({ kind: 'circle', tag: 'court', x: cx(C.westColonnade.columnX), z, r: 0.45, y0: 0, y1: 7.5 });
  }
  const cz = C.colonnadeZ;
  out.push(box('court', cx, C.eastColonnade.wallX, C.eastColonnade.wallX + 1.2, cz.z0, cz.z1, 0, 7.5));
  const wo = C.westColonnade.opening;
  out.push(box('court', cx, C.westColonnade.wallX - 1.2, C.westColonnade.wallX, cz.z0, wo.z0, 0, 7.5));
  out.push(box('court', cx, C.westColonnade.wallX - 1.2, C.westColonnade.wallX, wo.z1, cz.z1, 0, 7.5));
  // Passage to the hall of glass.
  const ps = C.passage;
  out.push(box('glassHall', cx, ps.x0, ps.x1, ps.z0 - 1, ps.z0, 0, 9));
  out.push(box('glassHall', cx, ps.x0, ps.x1, ps.z1, ps.z1 + 1, 0, 9));
  // The hall of glass.
  const g = C.glassHall;
  const gw = g.wall;
  out.push(box('glassHall', cx, g.x0 - gw, g.x1 + gw, g.z0 - gw, g.z0, 0, g.height));
  out.push(box('glassHall', cx, g.x0 - gw, g.x1 + gw, g.z1, g.z1 + gw, 0, g.height));
  out.push(box('glassHall', cx, g.x0 - gw, g.x0, g.z0, g.z1, 0, g.height));
  out.push(box('glassHall', cx, g.x1, g.x1 + gw, g.z0, g.door.z0, 0, g.height));
  out.push(box('glassHall', cx, g.x1, g.x1 + gw, g.door.z1, g.z1, 0, g.height));
  for (const c of glassHallColumns()) out.push({ kind: 'circle', tag: 'glassHall', x: cx(c[0]), z: c[1], r: 0.6, y0: 0, y1: g.height });
  for (const tree of courtTrees()) {
    if (tree.kind === 'shrub') continue;
    out.push({ kind: 'circle', tag: 'tree', x: cx(tree.x), z: tree.z, r: tree.kind === 'olive' ? 0.5 : 0.4, y0: -50, y1: treeTop(cx(tree.x), tree) });
  }
  return out;
}

/** Columns standing on the stone border around the glass floor (local x, z). */
export function glassHallColumns(): Array<[number, number]> {
  const g = COURT.glass;
  const out: Array<[number, number]> = [];
  const xs = [g.x0 - 1.6, g.x1 + 1.6];
  const zs = [g.z0 - 1.6, g.z1 + 1.6];
  const nx = 7;
  const nz = 7;
  for (let i = 0; i < nx; i++) {
    const x = xs[0] + ((xs[1] - xs[0]) * i) / (nx - 1);
    out.push([x, zs[0]], [x, zs[1]]);
  }
  for (let j = 1; j < nz - 1; j++) {
    const z = zs[0] + ((zs[1] - zs[0]) * j) / (nz - 1);
    // Leave the entrance (east) side open between the door posts.
    out.push([xs[0], z]);
    if (z < COURT.glassHall.door.z0 - 2 || z > COURT.glassHall.door.z1 + 2) out.push([xs[1], z]);
  }
  return out;
}

/**
 * Collision for both places: obstacles in a spatial hash, the walk radius
 * around each place, and a step-height rule (podium edges, the dais and
 * terrace edges block; stairs, built as ramps, do not). People and animals
 * (`people`) stop the visitor too. The story's camera asks here as well.
 */
export class Collision implements ICollision, Air {
  /** What can be picked: the named buildings, furniture and trees. */
  readonly obstacles: NamedObstacle[];
  private readonly hash = new SpatialHash();

  constructor(
    flags: ThroneFlags,
    private readonly terrain: (x: number, z: number) => number,
    /** Everything else that is drawn and solid. */
    drawn: readonly Obstacle[] = [],
    private readonly people: People = NOBODY,
  ) {
    this.obstacles = buildObstacles(flags);
    this.hash.add(this.obstacles);
    this.hash.add(drawn);
  }

  groundHeight(x: number, z: number): number {
    return walkHeight(x, z, this.terrain);
  }

  /** Whether somebody of radius `r` standing at (x, z) would touch something higher than `over`; people do not count. */
  blocked(x: number, z: number, r = PLAYER_RADIUS, over = STEP_OVER): boolean {
    const loc = locationAt(x);
    if (Math.hypot(x - originX(loc), z) > WALK_RADIUS[loc]) return true;
    const feet = this.groundHeight(x, z);
    return this.hash.touches(x, z, r, feet + over, feet + HEAD_ROOM, false);
  }

  /** Whether a ball of radius `r` in the air would touch something, people included. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.hash.touches(x, z, r, y, y, true) || this.people.depth(x, z, r, y) > 0;
  }

  isWalkable(x: number, z: number): boolean {
    return !this.blocked(x, z);
  }

  /** Whether there is room to stand, also from people. */
  isFree(x: number, z: number, r = PLAYER_RADIUS, over = STEP_OVER): boolean {
    return !this.blocked(x, z, r, over) && this.depth(x, z, r) === 0;
  }

  /** How deep somebody standing at (x, z) reaches into somebody else. */
  private depth(x: number, z: number, r: number): number {
    const feet = this.groundHeight(x, z);
    return this.people.depth(x, z, r, feet, feet + HEAD_ROOM);
  }

  private canStep(x0: number, z0: number, x1: number, z1: number): boolean {
    if (this.blocked(x1, z1)) return false;
    // One can always step out of somebody's way, but not further into them.
    const deep = this.depth(x1, z1, PLAYER_RADIUS);
    if (deep > 0 && deep >= this.depth(x0, z0, PLAYER_RADIUS)) return false;
    return Math.abs(this.groundHeight(x1, z1) - this.groundHeight(x0, z0)) <= MAX_STEP;
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.25));
    let px = x;
    let pz = z;
    const sx1 = dx / steps;
    const sz1 = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (this.canStep(px, pz, px + sx1, pz + sz1)) {
        px += sx1;
        pz += sz1;
      } else if (sx1 !== 0 && this.canStep(px, pz, px + sx1, pz)) {
        px += sx1;
      } else if (sz1 !== 0 && this.canStep(px, pz, px, pz + sz1)) {
        pz += sz1;
      } else {
        break;
      }
    }
    out.x = px;
    out.z = pz;
    return out;
  }

  nearestWalkable(x: number, z: number, out: { x: number; z: number }): { x: number; z: number } {
    if (this.isFree(x, z)) {
      out.x = x;
      out.z = z;
      return out;
    }
    for (let r = 0.5; r < 60; r += 0.5) {
      const n = Math.max(8, Math.round(r * 6));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const qx = x + Math.cos(a) * r;
        const qz = z + Math.sin(a) * r;
        if (this.isFree(qx, qz)) {
          out.x = qx;
          out.z = qz;
          return out;
        }
      }
    }
    out.x = x;
    out.z = z;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    return surfaceAt(x, z);
  }
}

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
  palmOutline,
  storeroomInterior,
  storeroomStacks,
  storeroomWalls,
  terrainHeight,
  toWorld,
} from '../world/layout';
import { rimFragments } from '../world/ruins';
import type { Air } from './solid/guard';
import type { Throng } from './solid/throng';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** The same beside people: one can pass between two who stand close together. */
export const PLAYER_AMONG_PEOPLE = 0.25;
/** What is no higher than this is stepped over, and what hangs higher than HEAD is walked under (m). */
const STEP = 0.35;
const HEAD = 1.95;

/** What an obstacle belongs to (used for picking as well). */
export type PlaceTag =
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
/** Things that only stand in the way: what is built onto houses, what lies about, plants and rocks. */
export type ObstacleTag = PlaceTag | 'part' | 'prop' | 'plant' | 'rock';

/** An obstacle: an oriented box (rect) or a vertical cylinder (circle), with a height range. */
export type Obstacle =
  | { kind: 'rect'; tag: ObstacleTag; x: number; z: number; hw: number; hd: number; rot: number; y0: number; y1: number }
  | { kind: 'circle'; tag: ObstacleTag; x: number; z: number; r: number; rot?: undefined; y0: number; y1: number };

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

let intactCache: Obstacle[] | null = null;
let ruinCache: Obstacle[] | null = null;

/** Floor of the garden pavilion, above the terrace (m). The foot is lifted a little before its edge. */
const PAVILION_FLOOR = 0.4;
const inPavilion = (x: number, z: number): boolean =>
  Math.abs(x - ESTATE.x - PLAN.pavilion.lx) < PLAN.pavilion.size / 2 + 0.5 && Math.abs(z - ESTATE.z - PLAN.pavilion.lz) < PLAN.pavilion.size / 2 + 0.5;

/** Obstacles of the dwelling (local blocks and circles), with what is carried by its walls and columns. */
function estateObstacles(out: Obstacle[]): void {
  /** From `from` to `to` metres above the terrace. */
  const box = (tag: ObstacleTag, lx: number, lz: number, w: number, d: number, from: number, to: number) =>
    out.push({ kind: 'rect', tag, x: ESTATE.x + lx, z: ESTATE.z + lz, hw: w / 2, hd: d / 2, rot: 0, y0: ESTATE.y + from, y1: ESTATE.y + to });
  const rect = (tag: ObstacleTag, b: Block, over = 0.3) => box(tag, b.lx, b.lz, b.w, b.d, -1, b.h + over);
  const circle = (tag: ObstacleTag, lx: number, lz: number, r: number, h: number, from = -1) =>
    out.push({ kind: 'circle', tag, x: ESTATE.x + lx, z: ESTATE.z + lz, r, y0: ESTATE.y + from, y1: ESTATE.y + h });
  /** A column: its square foot, and the wide capital under the roof. */
  const column = (tag: ObstacleTag, lx: number, lz: number, h: number, r = 1) => {
    box(tag, lx, lz, 1.25 * r, 1.25 * r, -1, h);
    box('part', lx, lz, 1.9 * r, 1.9 * r, h - 0.9, h);
  };
  const { hw, hd, wallT } = ESTATE;
  for (const w of estateWalls()) rect('estateWall', w, 1.2);
  for (const t of gateTowers()) {
    rect('estateGate', t, 1.3);
    box('part', t.lx, t.lz, t.w + 0.5, t.d + 0.5, t.h - 0.1, t.h + 1.3);
  }
  // The storey over the gate, and its doors, which stand open against the passage.
  box('estateGate', -hw + 0.6, 0, 7, ESTATE.gateHalf * 2 + 0.4, 7.05, 9.7);
  for (const s of [-1, 1]) box('estateGate', -hw + 2.2, s * (ESTATE.gateHalf - 0.12), 3.4, 0.4, -1, 6.4);
  const x0 = PLAN.colonnadeX[0] - 3;
  const x1 = PLAN.colonnadeX[PLAN.colonnadeX.length - 1] + 3;
  for (const sz of [-1, 1]) {
    const z = sz * PLAN.colonnadeZ;
    const back = sz * (hd - wallT);
    for (const x of PLAN.colonnadeX) column('colonnade', x, z, 5.1);
    box('part', (x0 + x1) / 2, (z + back) / 2 - sz * 0.15, x1 - x0, Math.abs(back - z) + 1.2, 5.05, 5.75);
  }
  rect('pool', PLAN.pool);
  const { hall, upper } = PLAN;
  rect('hall', hall);
  box('part', hall.lx, hall.lz, hall.w + 0.7, hall.d + 0.9, hall.h - 0.1, hall.h + 1.3);
  box('part', upper.lx, upper.lz, upper.w + 0.4, upper.d + 0.4, hall.h, hall.h + upper.h + 0.2);
  // The awning on its roof.
  box('part', hall.lx - hall.w / 2 + 3.2, 0, 5, 10, hall.h, hall.h + 3.6);
  for (let i = 0; i < 7; i++) column('hall', PLAN.porticoX, -12 + i * 4, 8.1, 1.15);
  box('part', (PLAN.porticoX - 1 + hall.lx - hall.w / 2) / 2, 0, hall.lx - hall.w / 2 - PLAN.porticoX + 1.9, 30, 8.05, 9.05);
  for (const z of [-3.4, 3.4]) circle('hall', -7.4, z, 0.38, 2.4);
  for (let i = 0; i < PLAN.storeCount; i++) {
    for (const w of storeroomWalls(i)) rect('storerooms', w);
    for (const st of storeroomStacks(i)) rect('treasures', st, st.h < 1.5 ? 0.8 : 0.45);
    const r = storeroomInterior(i);
    const mid = (r.x0 + r.x1) / 2;
    const front = PLAN.storeFront;
    // The roof, the wall over the doorway, and the lamps beside it.
    box('part', mid, (front - hd + wallT) / 2, PLAN.storeW, front + hd - wallT + 0.5, PLAN.storeH - 0.02, PLAN.storeH + 0.45);
    box('part', mid, front - 0.2, PLAN.storeDoor + 0.6, 0.7, 3.2, PLAN.storeH);
    for (const lx of [r.x0 + 1.9, r.x1 - 1.9]) circle('part', lx, r.z1 - 0.7, 0.24, 1.9);
  }
  for (const b of PLAN.south) {
    rect('household', b);
    // The awning over the door.
    box('part', b.lx, b.lz - b.d / 2 - 1.1, 3.6, 2.2, 2.85, 2.95);
  }
  for (const b of PLAN.beds) box('garden', b.lx, b.lz, b.w + 0.1, b.d + 0.1, -1, 1.15);
  for (const { x, z, scale } of gardenPalms()) {
    // Two of them stand in planters beside the gate.
    if (x < 0) rect('colonnade', { lx: x, lz: z, w: 2, d: 2, h: 1 });
    for (const p of palmOutline(scale)) circle('plant', x, z, p.r, (x < 0 ? 0.75 : 0.2) + p.to, (x < 0 ? 0.75 : 0.2) + p.from);
  }
  const f = PLAN.fountain;
  circle('garden', f.lx, f.lz, f.r + 0.15, 0.7);
  circle('part', f.lx, f.lz, 0.65, 1.95);
  const pv = PLAN.pavilion;
  const hs = pv.size / 2 - 0.4;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) column('garden', pv.lx + sx * hs, pv.lz + sz * hs, pv.h, 0.8);
  rect('garden', { lx: pv.lx, lz: pv.lz, w: 3.1, d: 4.3, h: 1 });
  box('part', pv.lx, pv.lz, pv.size + 0.4, pv.size + 0.4, pv.h - 0.02, pv.h + 2.6);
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
    // They lie askew: what of their height leans over adds to their depth and width, and the other way round.
    const [tilt, roll] = [Math.abs(Math.sin(f.tilt)), Math.abs(Math.sin(f.roll))];
    const up = (f.h + tilt * f.t + roll * f.w) / 2;
    out.push({ kind: 'rect', tag: 'ruin', x: f.x, z: f.z, hw: (f.w + roll * f.h) / 2, hd: (f.t + tilt * f.h) / 2, rot: f.yaw, y0: f.y - up, y1: f.y + up });
  }
  ruinCache = out;
  return out;
}

/** What stands there in one state of the world, and which of it is in the way of someone on foot. */
class Things {
  private readonly hash: SpatialHash;
  private readonly onFoot: boolean[];

  constructor(items: Obstacle[], ground: (x: number, z: number) => number) {
    this.hash = new SpatialHash(items);
    this.onFoot = items.map((o) => {
      // On a slope it is higher from one side, and hangs lower from the other.
      let [low, high] = [Infinity, -Infinity];
      const c = Math.cos(o.rot ?? 0);
      const s = Math.sin(o.rot ?? 0);
      const [w, d] = o.kind === 'circle' ? [o.r * 0.7, o.r * 0.7] : [o.hw, o.hd];
      for (const i of [-1, 0, 1]) {
        for (const j of [-1, 0, 1]) {
          const g = ground(o.x + i * w * c + j * d * s, o.z - i * w * s + j * d * c);
          low = Math.min(low, g);
          high = Math.max(high, g);
        }
      }
      return o.y1 > low + STEP && o.y0 < high + HEAD;
    });
  }

  get items(): readonly Obstacle[] {
    return this.hash.items;
  }

  hit(x: number, z: number, r: number): boolean {
    const list = this.hash.query(x, z);
    if (!list) return false;
    for (const i of list) {
      if (!this.onFoot[i]) continue;
      const d2 = apart(this.hash.items[i], x, z);
      if (d2 < r * r || d2 === 0) return true;
    }
    return false;
  }

  hitAt(x: number, y: number, z: number, r: number): boolean {
    const list = this.hash.query(x, z);
    if (!list) return false;
    for (const i of list) {
      const o = this.hash.items[i];
      const up = Math.max(o.y0 - y, y - o.y1, 0);
      if (up >= r && up > 0) continue;
      if (apart(o, x, z) + up * up < r * r) return true;
    }
    return false;
  }
}

/**
 * Walkability and ground height, and what is solid for everybody else: people and cameras.
 * The town and the dwelling block movement at their buildings, walls, columns, plants and
 * stacked goods (streets, courts, the garden paths and the storerooms' aisles are open), and
 * so do people. After the sinking the ground follows the ruin map — the hollow can be walked
 * into — and the town still blocks movement.
 */
export class Collision implements ICollision, Air {
  private readonly intact: Things;
  private readonly ruins: Things;
  /** The visitor's own body among the people. */
  visitor = -1;

  /** `scenery`: what the town and the land around it have besides (see Settlement and Vegetation). `people`: everybody who is about. */
  constructor(
    private readonly grid: HeightGrid,
    private readonly isAftermath: () => boolean,
    scenery: readonly Obstacle[] = [],
    private readonly people: Throng | null = null,
    /** How far the ground has given way (0..1), also while it does. */
    private readonly ruin: () => number = () => (isAftermath() ? 1 : 0),
  ) {
    const rooted = (o: Obstacle): Obstacle => {
      if (o.tag !== 'wall' && o.tag !== 'tower' && o.tag !== 'well') return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g - 1, y1: g + (o.tag === 'tower' ? 6.2 : o.tag === 'wall' ? 3.5 : 2.7) };
    };
    this.intact = new Things([...intactObstacles().map(rooted), ...scenery], (x, z) => sampleGrid(grid, x, z));
    this.ruins = new Things([...ruinObstacles().map(rooted), ...scenery], (x, z) => sampleGrid(grid, x, z) + ruinHeight(x, z, 1));
  }

  private get things(): Things {
    return this.isAftermath() ? this.ruins : this.intact;
  }

  /** Obstacles of the current state (for picking). */
  get obstacles(): readonly Obstacle[] {
    return this.things.items;
  }

  groundHeight(x: number, z: number): number {
    const h = sampleGrid(this.grid, x, z);
    const ruin = this.ruin();
    if (ruin > 0) return h + ruinHeight(x, z, ruin);
    return inPavilion(x, z) ? ESTATE.y + PAVILION_FLOOR : h;
  }

  /** Whether someone of radius `r` standing there would touch a thing (not a person). */
  readonly hit = (x: number, z: number, r: number): boolean => this.things.hit(x, z, r);

  /** Whether a ball in the air would touch a thing or a person. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.things.hitAt(x, y, z, r) || (this.people !== null && this.people.hitAt(x, y, z, r, this.groundHeight(x, z), this.visitor));
  }

  private standable(x: number, z: number): boolean {
    return Math.hypot(x, z) <= WALK_RADIUS && !this.hit(x, z, PLAYER_RADIUS);
  }

  private crowded(x: number, z: number): number {
    return this.people ? this.people.depth(x, z, PLAYER_AMONG_PEOPLE, this.visitor) : 0;
  }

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

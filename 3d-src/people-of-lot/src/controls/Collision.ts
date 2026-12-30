import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { Euler, Quaternion } from 'three';
import { ejecta } from '../world/plate';
import { ruinHeight } from '../world/destruction';
import { type HeightGrid, sampleGrid } from '../world/heightGrid';
import { LOCATIONS, STALLS, WALK_RADIUS, buildings, enclosure, groundKind, toWorld, townDistance } from '../world/layout';
import { blockOutline, ruinBlocks, ruinFragments } from '../world/ruins';
import { type Obstacle, type ObstacleTag, apart, tilted, touchesTilted } from './obstacles';
import type { Air } from './solid/guard';
import type { Throng } from './solid/throng';

export { type Obstacle, type ObstacleTag, insideObstacle } from './obstacles';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.35;
/** The same beside people: one can pass between two who stand close together. */
export const PLAYER_AMONG_PEOPLE = 0.25;
/** What is no higher than this is stepped over, and what hangs higher than HEAD is walked under (m). */
const STEP = 0.35;
const HEAD = 1.9;

const CELL = 6;
/** The largest radius that may be asked about (m). */
const REACH = 1;

class SpatialHash {
  private readonly cells = new Map<number, number[]>();
  constructor(readonly items: readonly Obstacle[]) {
    items.forEach((o, i) => {
      const ext = REACH + (o.kind === 'circle' ? o.r : o.kind === 'rect' ? Math.hypot(o.hw, o.hd) : o.reach);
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

/** Obstacles of the aftermath: fragments of walls and roofs, heaps of rubble, blocks of the land itself, and what was thrown out. */
export function ruinObstacles(): Obstacle[] {
  if (ruinCache) return ruinCache;
  const out: Obstacle[] = [];
  const e = new Euler();
  for (const f of ruinFragments()) {
    if (f.kind === 'mound') {
      // A heap, narrower towards its top.
      for (const [from, to] of [[0, 0.35], [0.35, 0.7], [0.7, 1.1]]) {
        out.push({ kind: 'circle', tag: 'ruin', x: f.x, z: f.z, r: 1.1 * f.r * Math.cos(Math.asin(Math.pow(from, 1 / 1.3))), y0: f.y - f.r, y1: f.y + f.h * f.r * to });
      }
      continue;
    }
    const turn = new Quaternion().setFromEuler(e.set(f.tilt, f.yaw, f.roll, 'YXZ'));
    // Its faces are uneven, and its upper edge is ragged.
    const more = f.tone === 2 ? 0.15 : 0.45;
    out.push(tilted('ruin', f, turn, { x: f.w / 2 + 0.1, y: (f.h + more) / 2, z: f.t / 2 + 0.1 }, { shift: { y: more / 2 } }));
  }
  for (const b of ruinBlocks()) {
    const { rim, low, high } = blockOutline(b);
    const r = Math.max(...rim);
    out.push(tilted('ruin', b, new Quaternion().setFromEuler(e.set(b.tilt, b.yaw, b.roll, 'YXZ')), { x: r, y: (high - low) / 2, z: r }, { round: true, rim, shift: { y: (high + low) / 2 } }));
  }
  for (const p of ejecta()) if (p.size > 1.1) out.push({ kind: 'circle', tag: 'ruin', x: p.end.x, z: p.end.z, r: p.size * 0.75, y0: p.end.y - p.size, y1: p.end.y + p.size * 0.7 });
  ruinCache = out;
  return out;
}

/** What stands there in one state of the world. */
class Things {
  private readonly hash: SpatialHash;

  constructor(
    items: readonly Obstacle[],
    private readonly ground: (x: number, z: number) => number,
  ) {
    this.hash = new SpatialHash(items);
  }

  get items(): readonly Obstacle[] {
    return this.hash.items;
  }

  /** Whether someone standing there would touch something. The people of the town go under their awnings and stand in their stalls. */
  hit(x: number, z: number, r: number, townsman: boolean): boolean {
    const list = this.hash.query(x, z);
    if (!list) return false;
    let g = NaN;
    for (const i of list) {
      const o = this.hash.items[i];
      if (townsman && (o.tag === 'stall' || o.tag === 'cloth')) continue;
      if (o.kind === 'tilted') {
        const near = o.reach + r;
        if ((x - o.x) ** 2 + (z - o.z) ** 2 > near * near) continue;
        if (g !== g) g = this.ground(x, z);
        if (o.y1 < g + STEP || o.y0 > g + HEAD) continue;
        // From above the ankles to the crown of the head.
        for (let y = g + STEP + r; ; y += 0.4) {
          const top = g + HEAD - r;
          if (touchesTilted(o, x, Math.min(y, top), z, r)) return true;
          if (y >= top) break;
        }
        continue;
      }
      const d2 = apart(o, x, z);
      if (d2 >= r * r && d2 > 0) continue;
      if (g !== g) g = this.ground(x, z);
      if (o.y1 > g + STEP && o.y0 < g + HEAD) return true;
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
      if (o.kind === 'tilted' ? touchesTilted(o, x, y, z, r) : apart(o, x, z) + up * up < r * r) return true;
    }
    return false;
  }
}

/** What there is besides houses and walls: things built onto them, plants, stones (see Settlement, Vegetation, Plate). */
export interface Scenery {
  standing: readonly Obstacle[];
  after: readonly Obstacle[];
}

/**
 * Walkability and ground height, and what is solid for everybody else: people, animals and
 * cameras. The standing township blocks movement at its buildings, compound walls, enclosure,
 * plants and whatever stands about (courtyards and streets are open), and so do people and
 * animals; after the overturning the ground follows the ruin map and the fragments block movement.
 */
export class Collision implements ICollision, Air {
  private readonly intact: Things;
  private readonly ruins: Things;
  /** The visitor's own body among the people. */
  visitor = -1;

  constructor(
    private readonly grid: HeightGrid,
    private readonly isAftermath: () => boolean,
    scenery: Scenery = { standing: [], after: [] },
    /** Everybody who is about. */
    private readonly people: Throng | null = null,
    /** How far the ground has taken its last shape (0..1), also while it does. */
    private readonly ruin: () => number = () => (isAftermath() ? 1 : 0),
  ) {
    const items = intactObstacles().map((o) => {
      if (o.tag !== 'wall' && o.tag !== 'tower' && o.tag !== 'well' && o.tag !== 'stall') return o;
      const g = sampleGrid(grid, o.x, o.z);
      return { ...o, y0: g - 1, y1: g + (o.tag === 'tower' ? 6.8 : o.tag === 'wall' ? 4.4 : 2.6) };
    });
    this.intact = new Things([...items, ...scenery.standing], (x, z) => sampleGrid(grid, x, z));
    this.ruins = new Things([...ruinObstacles(), ...scenery.after], (x, z) => sampleGrid(grid, x, z) + ruinHeight(x, z, 1));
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
    return ruin > 0 ? h + ruinHeight(x, z, ruin) : h;
  }

  /** Whether one of the people, or an animal, of radius `r` standing there would touch a thing (not a person). */
  readonly hit = (x: number, z: number, r: number): boolean => this.things.hit(x, z, r, true);

  /** Whether a ball in the air would touch a thing or a person. */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.things.hitAt(x, y, z, r) || (this.people !== null && this.people.hitAt(x, y, z, r, this.groundHeight(x, z), this.visitor));
  }

  private standable(x: number, z: number): boolean {
    return Math.hypot(x, z) <= WALK_RADIUS && !this.things.hit(x, z, PLAYER_RADIUS, false);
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

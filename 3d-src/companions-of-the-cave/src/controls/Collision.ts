import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { CAVE_BOUNDS, CAVE_ORIGIN, DOG, SLEEPERS, floorLocal, wallSDF } from '../world/cave/caveShape';
import { type HeightGrid, gridSlope, sampleGrid } from '../world/heightGrid';
import { CITY, WALK_BOUNDS, cityBuildings, groundKind, standing, treePlacements, wallSegments } from '../world/layout';

/** Radius of the walker (m). */
export const PLAYER_RADIUS = 0.32;
/**
 * The closest a visitor may come to the sleepers (metres from the edge of the
 * drape). 18:18: "If thou hadst observed them closely thou hadst assuredly
 * turned away from them in flight, and hadst been filled with awe of them."
 */
export const RESPECT_DISTANCE = 3.6;
/** Steepest walkable ground (rise over run). */
const MAX_SLOPE = 0.95;

interface Rect {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
  born: number;
  gone: number;
}

interface Circle {
  x: number;
  z: number;
  r: number;
  born: number;
  gone: number;
}

const CELL = 8;
const key = (cx: number, cz: number) => (cx + 4096) * 8192 + (cz + 4096);

class Hash<T extends { x: number; z: number }> {
  private readonly cells = new Map<number, T[]>();
  constructor(items: T[], ext: (t: T) => number) {
    for (const t of items) {
      const e = ext(t);
      for (let cx = Math.floor((t.x - e) / CELL); cx <= Math.floor((t.x + e) / CELL); cx++) {
        for (let cz = Math.floor((t.z - e) / CELL); cz <= Math.floor((t.z + e) / CELL); cz++) {
          const k = key(cx, cz);
          let list = this.cells.get(k);
          if (!list) this.cells.set(k, (list = []));
          list.push(t);
        }
      }
    }
  }
  query(x: number, z: number): T[] | undefined {
    return this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
  }
}

function insideRect(o: Rect, x: number, z: number, margin: number): boolean {
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const dx = x - o.x;
  const dz = z - o.z;
  // Buildings are rotated by -rot about y (see City): undo it.
  const lx = dx * c + dz * s;
  const lz = -dx * s + dz * c;
  return Math.abs(lx) < o.hw + margin && Math.abs(lz) < o.hd + margin;
}

/** True if (local x, z) lies inside the cave's open space at body height (the "footprint"). */
export function inCaveFootprint(lx: number, lz: number): boolean {
  const b = CAVE_BOUNDS;
  if (lx < b.minX || lx > b.maxX || lz < -2.6 || lz > b.maxZ) return false;
  return wallSDF(lx, floorLocal(lx, lz) + 1.0, lz) < -0.05;
}

/** Distance (local) from a point to the edge of the sleepers' drape. */
export function distanceToSleepers(lx: number, lz: number): number {
  const dx = Math.max(SLEEPERS.x0 - lx, 0, lx - SLEEPERS.x1);
  const dz = Math.max(SLEEPERS.z0 - lz, 0, lz - SLEEPERS.z1);
  return Math.hypot(dx, dz);
}

/**
 * Walkability and ground height: the terrain (steep cliffs block), the cave
 * (its floor and walls come from the same distance field as the mesh), the
 * respectful distance around the sleepers, the dog on the threshold, and the
 * city's buildings and the trunks of trees standing in the current year.
 */
export class Collision implements ICollision {
  private readonly buildings: Hash<Rect>;
  private readonly trees: Hash<Circle>;

  constructor(
    private readonly grid: HeightGrid,
    private readonly year: () => number,
    vegetationScale = 1,
  ) {
    const rects: Rect[] = [...cityBuildings(), ...wallSegments()].map((b) => ({ x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, rot: b.rot, born: b.born, gone: b.gone }));
    this.buildings = new Hash(rects, (r) => Math.hypot(r.hw, r.hd) + 1);
    const trunks: Circle[] = treePlacements(vegetationScale).map((t) => ({ x: t.x, z: t.z, r: 0.32 * t.scale, born: t.born + 8, gone: t.died + 1 }));
    this.trees = new Hash(trunks, (c) => c.r + 0.5);
  }

  /** The cave floor (world y) under (x, z) if it is in the cave's footprint, else null. */
  caveFloor(x: number, z: number): number | null {
    const lx = x - CAVE_ORIGIN.x;
    const lz = z - CAVE_ORIGIN.z;
    if (!inCaveFootprint(lx, lz)) return null;
    return CAVE_ORIGIN.y + floorLocal(lx, lz);
  }

  /** True when someone at (x, z) with feet at feetY is in the cave rather than on the hill above it. */
  inCave(x: number, z: number, feetY?: number): boolean {
    const f = this.caveFloor(x, z);
    if (f === null) return false;
    return feetY === undefined || feetY < f + 2.5;
  }

  groundHeight(x: number, z: number, feetY?: number): number {
    const f = this.caveFloor(x, z);
    if (f !== null && (feetY === undefined || feetY < f + 2.5)) return f;
    return sampleGrid(this.grid, x, z);
  }

  isWalkable(x: number, z: number, feetY?: number): boolean {
    if (x < WALK_BOUNDS.minX || x > WALK_BOUNDS.maxX || z < WALK_BOUNDS.minZ || z > WALK_BOUNDS.maxZ) return false;
    if (this.inCave(x, z, feetY)) {
      const lx = x - CAVE_ORIGIN.x;
      const lz = z - CAVE_ORIGIN.z;
      const fl = floorLocal(lx, lz);
      if (wallSDF(lx, fl + 0.4, lz) > -PLAYER_RADIUS) return false;
      if (wallSDF(lx, fl + 1.4, lz) > -PLAYER_RADIUS * 0.8) return false;
      if (distanceToSleepers(lx, lz) < RESPECT_DISTANCE) return false;
      if (Math.hypot(lx - DOG.x, lz - (DOG.z - 0.2)) < 0.75) return false;
      return true;
    }
    if (gridSlope(this.grid, x, z) > MAX_SLOPE) return false;
    const year = this.year();
    if (Math.hypot(x - CITY.x, z - CITY.z) < CITY.radius + 15) {
      const list = this.buildings.query(x, z);
      if (list) for (const r of list) if (standing(r, year) && insideRect(r, x, z, PLAYER_RADIUS)) return false;
    }
    const trees = this.trees.query(x, z);
    if (trees) for (const t of trees) if (year > t.born && year < t.gone && Math.hypot(x - t.x, z - t.z) < t.r + PLAYER_RADIUS) return false;
    return true;
  }

  move(x: number, z: number, dx: number, dz: number, feetY: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.2));
    let cx = x;
    let cz = z;
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (this.isWalkable(cx + sx, cz + sz, feetY)) {
        cx += sx;
        cz += sz;
      } else if (Math.abs(sx) > 1e-6 && this.isWalkable(cx + sx, cz, feetY)) {
        cx += sx;
      } else if (Math.abs(sz) > 1e-6 && this.isWalkable(cx, cz + sz, feetY)) {
        cz += sz;
      } else {
        break;
      }
    }
    out.x = cx;
    out.z = cz;
    return out;
  }

  nearestWalkable(x: number, z: number, feetY: number | undefined, out: { x: number; z: number }): { x: number; z: number } {
    if (this.isWalkable(x, z, feetY)) {
      out.x = x;
      out.z = z;
      return out;
    }
    for (let r = 0.25; r <= 300; r += r < 8 ? 0.25 : 3) {
      const n = Math.max(12, Math.round(r * 3));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const px = x + Math.cos(a) * r;
        const pz = z + Math.sin(a) * r;
        if (this.isWalkable(px, pz, feetY)) {
          out.x = px;
          out.z = pz;
          return out;
        }
      }
    }
    out.x = 2;
    out.z = -11;
    return out;
  }

  surfaceAt(x: number, z: number, feetY?: number): SurfaceKind {
    if (this.inCave(x, z, feetY)) return 'cave';
    const k = groundKind(x, z);
    if (k === 'path' || k === 'terrace') return 'path';
    if (k === 'city') return 'street';
    if (gridSlope(this.grid, x, z) > 0.55) return 'rock';
    return k === 'valley' ? 'grass' : 'earth';
  }
}

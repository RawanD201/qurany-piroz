import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import { CAVE_BOUNDS, CAVE_ORIGIN, DOG, SLEEPERS, caveSDF, floorLocal, inCaveBounds, wallSDF } from '../world/cave/caveShape';
import { type HeightGrid, gridSlope, sampleGrid } from '../world/heightGrid';
import { WALK_BOUNDS, groundKind } from '../world/layout';
import type { Bodies } from './solid/bodies';
import type { Air } from './solid/guard';
import { type Solid, Solids } from './solid/solids';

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

/** What is no higher than this above the feet is stepped over. */
const STEP = 0.36;
/** Room a standing person needs above the ground. */
const TALL = 1.8;
/** Room left between the visitor's eyes and the rock of the cave. */
const HEAD_ROOM = 0.22;
/** The field of the cave is no exact distance: so much more of it is asked for than the ball is wide. */
const SKIN = 1.6;
/** The cliff rises no faster than this (rise over run). */
const STEEPEST = 10;

/** Points of a ball around its middle, to find out whether it touches rock. */
const BALL: ReadonlyArray<readonly [number, number, number]> = (() => {
  const out: Array<[number, number, number]> = [];
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) out.push([x / Math.hypot(x, y, z), y / Math.hypot(x, y, z), z / Math.hypot(x, y, z)]);
  return out;
})();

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
 * Walkability, ground height and, for the cameras, the open air: the terrain
 * (steep cliffs block), the cave (its floor, walls and roof come from the same
 * distance field as the mesh), the respectful distance around the sleepers,
 * the dog on the threshold, and the buildings, plants and rocks that are there
 * in the current year (`add`).
 */
export class Collision implements ICollision, Air {
  private readonly solids: Solids;
  /** The people of the story, while they are shown: no camera passes through them. */
  bodies: Bodies | null = null;

  constructor(
    private readonly grid: HeightGrid,
    year: () => number,
  ) {
    this.solids = new Solids(year);
    // The sleepers on their ledge.
    const y = CAVE_ORIGIN.y;
    this.solids.add([
      {
        kind: 'rect',
        x: CAVE_ORIGIN.x + (SLEEPERS.x0 + SLEEPERS.x1) / 2,
        z: CAVE_ORIGIN.z + (SLEEPERS.z0 + SLEEPERS.z1) / 2,
        hw: (SLEEPERS.x1 - SLEEPERS.x0) / 2,
        hd: (SLEEPERS.z1 - SLEEPERS.z0) / 2,
        rot: 0,
        y0: y,
        y1: y + 1.4,
      },
    ]);
  }

  /** More that one cannot pass through. */
  add(list: readonly Solid[]): void {
    this.solids.add(list);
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

  /** Height of the ground under a point in the air: the cave's floor for a point in the hill, else the terrain. */
  floorUnder(x: number, y: number, z: number): number {
    const t = sampleGrid(this.grid, x, z);
    const [lx, ly, lz] = [x - CAVE_ORIGIN.x, y - CAVE_ORIGIN.y, z - CAVE_ORIGIN.z];
    const b = CAVE_BOUNDS;
    if (lx < b.minX || lx > b.maxX || lz < b.minZ || lz > b.maxZ) return t;
    // The terrain is cut away where the cave's open space is.
    return y < t - 1 || (ly < b.maxY && wallSDF(lx, ly, lz) < 0) ? CAVE_ORIGIN.y + floorLocal(lx, lz) : t;
  }

  /** Whether a point is in the ground or in the rock around the cave. */
  private buried(x: number, y: number, z: number): boolean {
    if (y > sampleGrid(this.grid, x, z)) return false;
    const [lx, ly, lz] = [x - CAVE_ORIGIN.x, y - CAVE_ORIGIN.y, z - CAVE_ORIGIN.z];
    return !inCaveBounds(lx, ly, lz) || caveSDF(lx, ly, lz) > 0;
  }

  /** Whether a ball of radius `r` in the air would touch anything (for the cameras). */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    const [lx, ly, lz] = [x - CAVE_ORIGIN.x, y - CAVE_ORIGIN.y, z - CAVE_ORIGIN.z];
    // High above the ground, or far from every wall of the cave, there is no need to look all round.
    const wide = y - sampleGrid(this.grid, x, z) > STEEPEST * r || (inCaveBounds(lx, ly, lz) && caveSDF(lx, ly, lz) < -SKIN * r - 0.1);
    if (!wide) {
      if (this.buried(x, y, z)) return true;
      for (const [dx, dy, dz] of BALL) if (this.buried(x + dx * r, y + dy * r, z + dz * r)) return true;
    }
    return this.solids.blockedAt(x, y, z, r) || (this.bodies?.depth(x, z, r, null, y - r) ?? 0) > 0;
  }

  isWalkable(x: number, z: number, feetY?: number): boolean {
    if (x < WALK_BOUNDS.minX || x > WALK_BOUNDS.maxX || z < WALK_BOUNDS.minZ || z > WALK_BOUNDS.maxZ) return false;
    if (this.inCave(x, z, feetY)) {
      const lx = x - CAVE_ORIGIN.x;
      const lz = z - CAVE_ORIGIN.z;
      const fl = floorLocal(lx, lz);
      if (wallSDF(lx, fl + 0.4, lz) > -PLAYER_RADIUS) return false;
      if (wallSDF(lx, fl + 1.4, lz) > -PLAYER_RADIUS * 0.8) return false;
      if (wallSDF(lx, fl + 1.75, lz) > -HEAD_ROOM) return false;
      if (distanceToSleepers(lx, lz) < RESPECT_DISTANCE) return false;
      // The dog, from its paws to its tail.
      if (Math.hypot(lx - DOG.x, Math.max(0, Math.abs(lz - DOG.z + 0.08) - 0.5)) < 0.24 + PLAYER_RADIUS) return false;
      return !this.solids.blocks(x, z, PLAYER_RADIUS, CAVE_ORIGIN.y + fl + STEP, CAVE_ORIGIN.y + fl + TALL);
    }
    return this.fits(x, z, PLAYER_RADIUS);
  }

  /** Whether there is room on the hill or in the city for somebody of radius `r`. */
  fits(x: number, z: number, r: number): boolean {
    if (gridSlope(this.grid, x, z) > MAX_SLOPE) return false;
    const feet = sampleGrid(this.grid, x, z);
    return !this.solids.blocks(x, z, r, feet + STEP, feet + TALL);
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

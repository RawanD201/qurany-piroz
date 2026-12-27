import type { ICollision } from '../core/modules';
import type { SurfaceKind } from '../core/types';
import {
  LOCATIONS,
  PASSAGE_LENGTH,
  WADE_LIMIT,
  WALK_BOUNDS,
  campTentLayout,
  corridorCenterX,
  isSeaArea,
  terrainHeight,
  terrainNormal,
  toS,
  type TentPlacement,
} from '../world/layout';
import { type SeaState, corridorHalfWidth, seaClose, seaOpen } from '../world/seaMath';

/** Keep this far (m) from the water walls. */
export const WALL_MARGIN = 1.4;

/**
 * Walkability rules:
 *  - inside WALK_BOUNDS;
 *  - on land, or in shallow water near the shore (ground >= WADE_LIMIT);
 *  - on the passage floor only where the sea is fully parted locally, and at
 *    least WALL_MARGIN metres from the water walls;
 *  - not inside a tent.
 */
export class Collision implements ICollision {
  private readonly tents: readonly TentPlacement[];

  constructor(private readonly getSeaState: () => Readonly<SeaState>) {
    this.tents = campTentLayout();
  }

  groundHeight(x: number, z: number): number {
    return terrainHeight(x, z);
  }

  /** True if (x, z) lies on the exposed passage floor (sea parted here). */
  inOpenPassage(x: number, z: number, margin = WALL_MARGIN): boolean {
    const s = toS(z);
    if (s <= 0 || s >= PASSAGE_LENGTH) return false;
    const st = this.getSeaState();
    if (seaOpen(s, st) < 0.97 || seaClose(s, st) > 0.01) return false;
    const hw = corridorHalfWidth(s, st);
    return Math.abs(x - corridorCenterX(s)) < hw - margin;
  }

  isWalkable(x: number, z: number): boolean {
    const s = toS(z);
    if (x < WALK_BOUNDS.minX || x > WALK_BOUNDS.maxX || s < WALK_BOUNDS.minS || s > WALK_BOUNDS.maxS) return false;
    if (this.inOpenPassage(x, z)) return true;
    const h = terrainHeight(x, z);
    if (h < WADE_LIMIT) return false;
    // Inside the sea area but not in the open passage: only shallow water, and never
    // inside the parted region (where walls stand) unless fully open.
    if (isSeaArea(x, z) && s > 0 && s < PASSAGE_LENGTH) {
      const st = this.getSeaState();
      const hw = corridorHalfWidth(s, st);
      if (hw > 0.05 && Math.abs(x - corridorCenterX(s)) < hw + WALL_MARGIN && h < 0) return false;
    }
    if (Math.hypot(x - LOCATIONS.camp.x, z - LOCATIONS.camp.z) < 160) {
      for (const t of this.tents) {
        if (Math.hypot(x - t.x, z - t.z) < t.radius) return false;
      }
    }
    return true;
  }

  move(x: number, z: number, dx: number, dz: number, out: { x: number; z: number }): { x: number; z: number } {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.75));
    let cx = x;
    let cz = z;
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      if (this.isWalkable(cx + sx, cz + sz)) {
        cx += sx;
        cz += sz;
      } else if (Math.abs(sx) > 1e-6 && this.isWalkable(cx + sx, cz)) {
        cx += sx;
      } else if (Math.abs(sz) > 1e-6 && this.isWalkable(cx, cz + sz)) {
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
    for (let r = 2; r <= 900; r += r < 40 ? 2 : 8) {
      const n = Math.max(12, Math.round(r * 0.6));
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
    out.x = 6;
    out.z = 24;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    if (this.inOpenPassage(x, z, 0)) return 'seabed';
    const h = terrainHeight(x, z);
    if (h < 0.15) return 'seabed';
    const n = terrainNormal(x, z, 1.5);
    if (n.y < 0.8) return 'rock';
    return 'sand';
  }
}

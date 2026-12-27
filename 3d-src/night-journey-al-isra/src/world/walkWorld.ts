/**
 * Walking: the floor height, what blocks a step, and where one may walk
 * (world/areas.ts). Obstacles are stored in a coarse grid.
 */
import type { Obstacle, WalkWorld } from '../core/types';
import { walkable } from './areas';
import { PLATFORM, RAMP, platformDistance, worldToPlatform } from './layout';
import { terrainHeight } from './terrainHeight';

const CELL = 16;

function obstacleRadius(o: Obstacle): number {
  return o.kind === 'circle' ? o.r : Math.hypot(o.halfX, o.halfZ);
}

function hits(o: Obstacle, x: number, z: number, r: number): boolean {
  if (o.kind === 'circle') {
    const dx = x - o.x;
    const dz = z - o.z;
    return dx * dx + dz * dz < (o.r + r) * (o.r + r);
  }
  const c = Math.cos(o.yaw);
  const s = Math.sin(o.yaw);
  const dx = x - o.x;
  const dz = z - o.z;
  // World → local (inverse of the Object3D yaw rotation).
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  const qx = Math.max(Math.abs(lx) - o.halfX, 0);
  const qz = Math.max(Math.abs(lz) - o.halfZ, 0);
  return qx * qx + qz * qz < r * r;
}

export function createWalkWorld(obstacles: readonly Obstacle[]): WalkWorld {
  const grid = new Map<string, Obstacle[]>();
  for (const o of obstacles) {
    const rad = obstacleRadius(o) + 1;
    const x0 = Math.floor((o.x - rad) / CELL);
    const x1 = Math.floor((o.x + rad) / CELL);
    const z0 = Math.floor((o.z - rad) / CELL);
    const z1 = Math.floor((o.z + rad) / CELL);
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const k = `${gx},${gz}`;
        let list = grid.get(k);
        if (!list) grid.set(k, (list = []));
        list.push(o);
      }
    }
  }

  return {
    groundHeight: (x, z) => terrainHeight(x, z),
    blocked(x, z, r) {
      // The retaining walls and parapet of the platform (open only at the ramp's gateway).
      const [u, v] = worldToPlatform(x, z);
      const d = platformDistance(u, v);
      if (d > -r && d < PLATFORM.wall + r + 0.3) {
        const atGate = u < 0 && Math.abs(v - RAMP.v) < RAMP.halfWidth - r;
        if (!atGate) return true;
      }
      // Low walls along the ramp.
      if (u < -PLATFORM.halfU && u > -PLATFORM.halfU - PLATFORM.wall - RAMP.length - 2) {
        const off = Math.abs(v - RAMP.v);
        if (off > RAMP.halfWidth - 0.1 - r && off < RAMP.halfWidth + 1.1 + r) return true;
      }
      const gx0 = Math.floor((x - r) / CELL);
      const gx1 = Math.floor((x + r) / CELL);
      const gz0 = Math.floor((z - r) / CELL);
      const gz1 = Math.floor((z + r) / CELL);
      for (let gx = gx0; gx <= gx1; gx++) {
        for (let gz = gz0; gz <= gz1; gz++) {
          const list = grid.get(`${gx},${gz}`);
          if (!list) continue;
          for (const o of list) if (hits(o, x, z, r)) return true;
        }
      }
      return false;
    },
    inBounds: (x, z) => walkable(x, z),
  };
}

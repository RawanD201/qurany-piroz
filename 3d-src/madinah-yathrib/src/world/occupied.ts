import type { Obstacle } from '../core/types';

/** Quick test whether a point lies in or against one of the obstacles. */
export function occupied(list: readonly Obstacle[]): (x: number, z: number, r: number) => boolean {
  const cell = 24;
  const grid = new Map<number, Obstacle[]>();
  for (const o of list) {
    const reach = o.kind === 'circle' ? o.r : Math.hypot(o.halfX, o.halfZ);
    for (let i = Math.floor((o.x - reach - 3) / cell); i <= Math.floor((o.x + reach + 3) / cell); i++) {
      for (let j = Math.floor((o.z - reach - 3) / cell); j <= Math.floor((o.z + reach + 3) / cell); j++) {
        const key = (i + 2048) * 4096 + j + 2048;
        const at = grid.get(key);
        if (at) at.push(o);
        else grid.set(key, [o]);
      }
    }
  }
  return (x, z, r) =>
    (grid.get((Math.floor(x / cell) + 2048) * 4096 + Math.floor(z / cell) + 2048) ?? []).some((o) => {
      if (o.kind === 'circle') return Math.hypot(x - o.x, z - o.z) < o.r + r;
      const c = Math.cos(o.yaw);
      const s = Math.sin(o.yaw);
      const [dx, dz] = [x - o.x, z - o.z];
      return Math.abs(dx * c - dz * s) < o.halfX + r && Math.abs(dx * s + dz * c) < o.halfZ + r;
    });
}

/**
 * Circles that must stay free of trees and rocks: the free-exploration spawn
 * points and the ground under low stretches of the guided camera's path, so
 * nothing ever fills the view.
 */
import { CHAPTERS } from '../content/chapters';
import { ARK_SITE, OPEN_SPOTS, type XZ } from './layout';
import { terrainHeight } from './terrainHeight';

export interface Clearing {
  x: number;
  z: number;
  r: number;
}

const COS = Math.cos(ARK_SITE.yaw);
const SIN = Math.sin(ARK_SITE.yaw);
/** Ark-local → world while the ark stands on its building site. */
const site = (x: number, z: number): XZ => [ARK_SITE.center[0] + x * COS + z * SIN, ARK_SITE.center[1] - x * SIN + z * COS];

export const CLEARINGS: readonly Clearing[] = (() => {
  const out: Clearing[] = OPEN_SPOTS.map(([x, z]) => ({ x, z, r: 9 }));
  CHAPTERS.forEach((ch, index) => {
    if (ch.spawn.space === 'world') out.push({ x: ch.spawn.x, z: ch.spawn.z, r: 8 });
    // From chapter 6 on the ark floats, so ark-space keys no longer refer to the site.
    const keys = ch.camera.filter((k) => k.space !== 'ark' || index < 5);
    const at = keys.map((k): [number, number, number] => {
      if (k.space !== 'ark') return [k.pos[0], k.pos[1], k.pos[2]];
      const [x, z] = site(k.pos[0], k.pos[2]);
      return [x, ARK_SITE.groundY + k.pos[1], z];
    });
    for (let i = 0; i < at.length; i++) {
      const a = at[i];
      const b = at[Math.min(i + 1, at.length - 1)];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 8));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t;
        const z = a[2] + (b[2] - a[2]) * t;
        const above = y - terrainHeight(x, z);
        if (above < 26) out.push({ x, z, r: above < 14 ? 13 : 9 });
      }
    }
  });
  return out;
})();

export function inClearing(x: number, z: number, margin = 0): boolean {
  for (const c of CLEARINGS) {
    const dx = x - c.x;
    const dz = z - c.z;
    const r = c.r + margin;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

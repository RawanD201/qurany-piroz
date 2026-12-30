/** The camera behind the intro screen: a slow circle round the valley, above the rock it comes past. */
import type { Vector3 } from 'three';
import { lerp, smoothstep } from '../core/math';
import { SQUARE } from '../world/layout';
import { MASSIF_SHAPES, terrainHeight } from '../world/terrainHeight';

const RADIUS = 210;
/** How far over a massif, and from how far away the camera begins to rise (m). */
const OVER = 14;
const FROM = 60;

/** Where the camera is at `time` (s), and what it looks at. */
export function orbitCamera(time: number, reducedMotion: boolean, position: Vector3, look: Vector3): void {
  const a = 0.9 + time * (reducedMotion ? 0.004 : 0.012);
  const cx = SQUARE.center[0] + 10;
  const cz = SQUARE.center[1] - 30;
  const x = cx + Math.cos(a) * RADIUS;
  const z = cz + Math.sin(a) * RADIUS;
  const low = Math.max(terrainHeight(x, z) + 30, 48);
  let y = low;
  for (const s of MASSIF_SHAPES) {
    if (s.def.tier === 'far') continue;
    const away = Math.hypot(x - s.cx, z - s.cz) - s.maxRadius;
    y = Math.max(y, lerp(low, s.def.height + OVER, 1 - smoothstep(0, FROM, away)));
  }
  position.set(x, y, z);
  look.set(cx - 20, 14, cz - 40);
}

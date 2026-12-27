/**
 * The single analytic ground function used by the terrain mesh, placement,
 * walking, the guided camera and the she-camel's feet.
 *
 * A flat valley floor around the settlement and gardens, low swells, dunes
 * further out, hills beyond the walkable area, and sand banked against the
 * foot of every rock massif (except in front of carved facades).
 */
import { lerp, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { MASSIFS, SPRING } from './layout';
import { MassifShape } from './rock/massifShape';

/** Shape evaluators for every massif, in layout order. */
export const MASSIF_SHAPES: readonly MassifShape[] = MASSIFS.map((d) => new MassifShape(d));

/** Ground without the sand banks against rock. */
export function baseHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  let h = 0.7 * worldNoise.fbm(x * 0.0055 + 3, z * 0.0055 - 7, 3);
  const dunes = smoothstep(140, 380, r);
  if (dunes > 0) {
    h += dunes * (3.2 * worldNoise.ridged(x * 0.0075 + 1.3, z * 0.014 - 2.1, 3) + 1.6 * (worldNoise.fbm(x * 0.0028, z * 0.0028, 2) + 0.5));
  }
  const outer = smoothstep(440, 1150, r);
  if (outer > 0) h += outer * (35 + 110 * (0.5 + 0.5 * worldNoise.fbm(x * 0.0011 + 7, z * 0.0011 - 3, 4)));
  // The valley floor around the settlement and the gardens is nearly flat.
  const flat = 1 - smoothstep(110, 175, Math.hypot(x - 40, z - 45));
  if (flat > 0) h = lerp(h, 0.12 * worldNoise.noise(x * 0.03, z * 0.03), flat * 0.85);
  // The spring's basin.
  const ds = Math.hypot(x - SPRING.center[0], z - SPRING.center[1]);
  if (ds < SPRING.radius + 3) h -= 1.4 * (1 - smoothstep(SPRING.radius - 2.5, SPRING.radius + 3, ds));
  return h;
}

export function terrainHeight(x: number, z: number): number {
  let h = baseHeight(x, z);
  for (const s of MASSIF_SHAPES) {
    const dx = x - s.cx;
    const dz = z - s.cz;
    const lim = s.maxRadius + 18;
    const d2 = dx * dx + dz * dz;
    if (d2 > lim * lim) continue;
    const d = Math.sqrt(d2);
    const th = Math.atan2(dz, dx);
    const dist = d - s.natural(th, 0.5);
    let bank = 1 - smoothstep(-2, 16, dist);
    if (bank <= 0) continue;
    if (s.facades.length) bank *= s.facadeClearance(th);
    h += bank * (s.def.tier === 'far' ? 6 : 2.2);
  }
  return h;
}

for (const s of MASSIF_SHAPES) s.resolveGround(terrainHeight);

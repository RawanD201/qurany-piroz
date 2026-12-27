/**
 * Analytic terrain height function — deterministic and shared by every module
 * (terrain mesh, placement of houses/trees, walking, the water shader's depth
 * texture, the ark's grounding, camera paths).
 *
 * The landscape is an artistic reconstruction: a river plain ringed by hills,
 * a knoll to the north-east (the son's hill) and a large mountain to the north
 * standing in for Mount al-Judi.
 */
import { clamp01, distToSegment, smoothstep } from '../core/math';
import type { EnvState } from '../core/types';
import { worldNoise } from '../core/noise';
import { ARK_SITE, JUDI, RIVER, SETTLEMENT, SON_HILL, WORLD } from './layout';

const n = worldNoise;

const SITE_COS = Math.cos(ARK_SITE.yaw);
const SITE_SIN = Math.sin(ARK_SITE.yaw);

function riverDistance(x: number, z: number): number {
  const pts = RIVER.points;
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

/** Soft rectangular mask in a rotated frame: 1 inside, falling to 0 over `feather` metres. */
function rectMask(lx: number, lz: number, halfX: number, halfZ: number, feather: number): number {
  const dx = Math.max(Math.abs(lx) - halfX, 0);
  const dz = Math.max(Math.abs(lz) - halfZ, 0);
  const d = Math.sqrt(dx * dx + dz * dz);
  return 1 - smoothstep(0, feather, d);
}

/** The broad shape of the land, before water has cut into it. */
function broadHeight(x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);

  // Gently rolling plain.
  let h = 6 + n.fbm(x * 0.0045, z * 0.0045, 4) * 5 + n.fbm(x * 0.02, z * 0.02, 2) * 0.8;

  // Ring of hills around the plain, kept low in the corridor toward the mountain
  // (north) so the ark's path stays over water during the flood.
  const towardJudi = smoothstep(0.55, 0.9, -z / Math.max(r, 1)) * (1 - smoothstep(560, 760, r));
  const ring = smoothstep(380, 760, r) * (1 - towardJudi * 0.85);
  const hills = 20 + 92 * n.crests(x * 0.0021 + 7.1, z * 0.0021 - 3.3, 2, 0.3) + 34 * n.fbm(x * 0.0034 - 2.2, z * 0.0034 + 6.1, 3);
  h += ring * hills;

  // Far field: distant ranges that the flood eventually covers.
  const far = smoothstep(900, 1600, r) * (1 - smoothstep(3200, 4400, r));
  h += far * (20 + 190 * n.crests(x * 0.0009 + 2.0, z * 0.0009 + 5.0, 3, 0.34) + 50 * n.fbm(x * 0.0021, z * 0.0021, 2));
  h -= smoothstep(3600, 4500, r) * 60;

  // The son's hill: a rocky knoll.
  {
    const dx = x - SON_HILL.center[0];
    const dz = z - SON_HILL.center[1];
    const d = Math.sqrt(dx * dx + dz * dz) / SON_HILL.radius;
    const knoll = Math.exp(-d * d * 2.2);
    h += knoll * (SON_HILL.peakY - 8) + knoll * (n.fbm(x * 0.05, z * 0.05, 2) * 2.5 + (n.crests(x * 0.045, z * 0.045, 3) - 0.45) * 7 * smoothstep(0.08, 0.3, d));
  }

  // The mountain (al-Judi in the simulation).
  {
    const dx = x - JUDI.peak[0];
    const dz = z - JUDI.peak[1];
    const d = Math.sqrt(dx * dx + dz * dz);
    const t = clamp01(1 - d / JUDI.radius);
    if (t > 0) {
      // Spurs run out from the summit; gullies between them deepen on the way down.
      const spurs = n.crests(x * 0.0043 + 1.7, z * 0.0043 - 2.9, 3, 0.36);
      const body = Math.pow(t, 1.35) * (0.7 + 0.42 * spurs) + 0.13 * (spurs - 0.45) * smoothstep(0, 0.3, t);
      h += JUDI.peakY * body;
    }
  }

  return h;
}

/** Natural landscape before any flattening: the broad shape, cut by gullies. */
function baseHeight(x: number, z: number): number {
  const h = broadHeight(x, z);
  const r = Math.sqrt(x * x + z * z);
  const hilly = Math.max(smoothstep(360, 560, r), 1 - smoothstep(JUDI.radius * 0.85, JUDI.radius * 1.05, Math.hypot(x - JUDI.peak[0], z - JUDI.peak[1])));
  if (hilly <= 0) return h;
  const e = 7;
  const gx = (broadHeight(x + e, z) - h) / e;
  const gz = (broadHeight(x, z + e) - h) / e;
  const far = smoothstep(1000, 1700, r);
  return h + n.erosion(x, z, gx, gz, 110 + far * 190, far > 0.5 ? 3 : 4) * hilly;
}

/** Terrain height (world Y) at world position (x, z). */
export function terrainHeight(x: number, z: number): number {
  let h = baseHeight(x, z);

  // River channel.
  {
    const d = riverDistance(x, z);
    const channel = 1 - smoothstep(RIVER.halfWidth * 0.55, RIVER.halfWidth * 2.2, d);
    if (channel > 0) {
      const bed = RIVER.bedY + smoothstep(0, RIVER.halfWidth, d) * (RIVER.bankY - RIVER.bedY) * 0.6;
      h = h + (Math.min(h, bed) - h) * channel;
    }
  }

  // Settlement: gently levelled ground.
  {
    const dx = x - SETTLEMENT.center[0];
    const dz = z - SETTLEMENT.center[1];
    const d = Math.sqrt(dx * dx + dz * dz);
    const m = 1 - smoothstep(SETTLEMENT.radius * 0.6, SETTLEMENT.radius * 1.35, d);
    const target = SETTLEMENT.groundY + n.fbm(x * 0.012, z * 0.012, 2) * 0.9;
    h += (target - h) * m * 0.92;
  }

  // Ark construction terrace (flat), aligned with the ark on site.
  {
    const dx = x - ARK_SITE.center[0];
    const dz = z - ARK_SITE.center[1];
    // Rotate into ark-local axes: local X = (cos, -sin), local Z = (sin, cos).
    const lx = dx * SITE_COS - dz * SITE_SIN;
    const lz = dx * SITE_SIN + dz * SITE_COS;
    const m = rectMask(lx, lz, ARK_SITE.terraceHalfWidth, ARK_SITE.terraceHalfLength, 40);
    h += (ARK_SITE.groundY - h) * m;
  }

  // Ledge on the mountain where the ark comes to rest.
  {
    const L = JUDI.ledge;
    const c = Math.cos(L.yaw);
    const s = Math.sin(L.yaw);
    const dx = x - L.center[0];
    const dz = z - L.center[1];
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    const m = rectMask(lx, lz, L.halfWidth, L.halfLength, 26);
    h += (L.y - h) * m;
  }

  return h;
}

/** No point of the land is higher than this. */
export const HIGHEST_GROUND = 330;
/** Water over the highest summit once the flood has closed over the land (deeper than any trough). */
const OVER_SUMMIT = 25;
/** The hills begin this far from the origin; the plain, the town and the son's hill keep their height. */
const HILLS_FROM = 300;
const HILLS_TO = 420;

/**
 * At the height of the flood no mountain is in sight. Raising the sea by hundreds of metres would
 * drown the son's hill long before the wave reaches him, so the hills go down by as much instead:
 * from the ark the two look the same. Returns how far, in metres.
 */
export function landSink(env: Readonly<EnvState>): number {
  return env.covered * Math.max(0, HIGHEST_GROUND + OVER_SUMMIT - env.waterLevel);
}

/** The part of the sink that applies at (x, z): 0 on the plain, 1 from the first hills outward. */
export function sinkShare(x: number, z: number): number {
  return smoothstep(HILLS_FROM, HILLS_TO, Math.sqrt(x * x + z * z));
}

/** The same in GLSL. Needs the uLandSink uniform. */
export const LAND_SINK_GLSL = /* glsl */ `
uniform float uLandSink;
float landSunk(vec2 xz) { return uLandSink * smoothstep(${HILLS_FROM.toFixed(1)}, ${HILLS_TO.toFixed(1)}, length(xz)); }
`;

/** Height of the land as it is seen now: terrainHeight() less what the flood has taken. */
export function seenHeight(x: number, z: number, env: Readonly<EnvState>): number {
  return terrainHeight(x, z) - landSink(env) * sinkShare(x, z);
}

/** Approximate surface normal via central differences (allocation-free: writes into out). */
export function terrainNormal(x: number, z: number, out: { x: number; y: number; z: number }, eps = 1): void {
  const hl = terrainHeight(x - eps, z);
  const hr = terrainHeight(x + eps, z);
  const hd = terrainHeight(x, z - eps);
  const hu = terrainHeight(x, z + eps);
  let nx = hl - hr;
  let ny = 2 * eps;
  let nz = hd - hu;
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  nx /= len;
  ny /= len;
  nz /= len;
  out.x = nx;
  out.y = ny;
  out.z = nz;
}

/** True if (x, z) lies within the detailed terrain disc. */
export function insideTerrain(x: number, z: number): boolean {
  return x * x + z * z <= WORLD.terrainRadius * WORLD.terrainRadius;
}

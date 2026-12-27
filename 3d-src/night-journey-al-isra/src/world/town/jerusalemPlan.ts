/**
 * Plan of the walled city beside the sanctuary platform, around 620 CE: streets
 * and lanes between blocks of stone houses, gardens and gaps, a few large
 * churches. ARTISTIC RECONSTRUCTION: the course of the wall and the main street
 * follow the general picture given by excavations and the Madaba mosaic map; no
 * street, house or church here copies a real one.
 */
import { mulberry32, smoothstep } from '../../core/math';
import { SimplexNoise2D } from '../../core/noise';
import type { QualityLevel } from '../../core/types';
import { PLATFORM, RAMP, platformDistance, platformToWorld } from '../layout';
import { terrainHeight, terrainSlope } from '../terrainHeight';
import { makeBuilding, type Building, type Roof, type Side } from './building';

const bend = new SimplexNoise2D(3307);

/** The city wall, in platform coordinates (from the platform's north-east corner round to its south-east corner). */
export const CITY_WALL: ReadonlyArray<readonly [number, number]> = [
  [PLATFORM.halfU + 4, -PLATFORM.halfV - 4],
  [PLATFORM.halfU + 6, -520],
  [-470, -600],
  [-870, -470],
  [-930, 0],
  [-860, 330],
  [-600, 540],
  [-200, 600],
  [120, 560],
  [215, 330],
  [PLATFORM.halfU + 4, PLATFORM.halfV + 4],
];

/** Generic large churches (platform coordinates, half sizes; their apses look east). */
export interface ChurchSpot {
  u: number;
  v: number;
  halfL: number;
  halfW: number;
  rotunda: boolean;
}

export const CHURCHES: readonly ChurchSpot[] = [
  { u: -585, v: -175, halfL: 34, halfW: 15, rotunda: true },
  { u: -430, v: 335, halfL: 30, halfW: 14, rotunda: false },
  { u: -230, v: -470, halfL: 24, halfW: 11, rotunda: false },
];

/** Gates in the wall: which stretch, and how far along it. */
export const GATES: ReadonlyArray<{ edge: number; at: number }> = [
  { edge: 1, at: 0.52 },
  { edge: 4, at: 0.35 },
  { edge: 6, at: 0.55 },
];

function insidePolygon(u: number, v: number, poly: ReadonlyArray<readonly [number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ui, vi] = poly[i];
    const [uj, vj] = poly[j];
    if (vi > v !== vj > v && u < ((uj - ui) * (v - vi)) / (vj - vi) + ui) inside = !inside;
  }
  return inside;
}

/** True inside the city wall (including the platform). */
export function insideCity(u: number, v: number): boolean {
  return insidePolygon(u, v, CITY_WALL);
}

function wallDistance(u: number, v: number): number {
  let best = Infinity;
  for (let i = 0; i < CITY_WALL.length - 1; i++) {
    const [ua, va] = CITY_WALL[i];
    const [ub, vb] = CITY_WALL[i + 1];
    const [du, dv] = [ub - ua, vb - va];
    const t = Math.min(1, Math.max(0, ((u - ua) * du + (v - va) * dv) / (du * du + dv * dv)));
    best = Math.min(best, Math.hypot(u - ua - du * t, v - va - dv * t));
  }
  return best;
}

/** Blocks along u and v, and the streets between them (m). */
const BLOCK_U = 44;
const BLOCK_V = 33;
const LANE = 4.4;

const FINER: Record<QualityLevel, readonly QualityLevel[]> = {
  low: ['low', 'low', 'low'],
  medium: ['medium', 'low', 'low'],
  high: ['high', 'medium', 'low'],
};

export function jerusalemBuildings(level: QualityLevel, density: number): Building[] {
  const rng = mulberry32(3307);
  const out: Building[] = [];
  /** Lanes bend with the slope of the hill. */
  const warp = (u: number, v: number): [number, number] => [u + 15 * bend.noise(u / 310, v / 260), v + 13 * bend.noise(u / 270 + 9, v / 300)];
  const put = (u: number, v: number, w: number, d: number, side: Side, compound: boolean): void => {
    const [pu, pv] = warp(u, v);
    const [keep, tall, turn, kind] = [rng(), rng(), rng(), rng()];
    const reach = Math.max(w, d) * 0.6;
    if (!insideCity(pu, pv) || wallDistance(pu, pv) < 7 + reach) return;
    const away = platformDistance(pu, pv);
    if (away < PLATFORM.wall + 9 + reach) return;
    // The main street, and the way up to the platform.
    if (Math.abs(pu + 700) < 7 + reach) return;
    if (pu < -PLATFORM.halfU && Math.abs(pv - RAMP.v) < (pu > -PLATFORM.halfU - RAMP.length - 25 ? 17 : 5) + reach) return;
    if (CHURCHES.some((c) => pu > c.u - c.halfL - (c.rotunda ? 58 : 26) - reach && pu < c.u + c.halfL + 18 + reach && Math.abs(pv - c.v) < c.halfW + 13 + reach)) return;
    // Gardens and waste ground between the quarters, more of them toward the wall.
    const open = 0.5 + 0.5 * bend.noise(pu / 120 + 40, pv / 120);
    const far = smoothstep(120, 640, away);
    if (open > 0.86 - 0.3 * far) return;
    if (keep > (0.96 - 0.3 * far) * (away < 90 ? 1 : 0.42 + 0.58 * density)) return;
    const [x, z] = platformToWorld(pu, pv);
    if (terrainSlope(x, z, 5) > 0.42) return;
    const detail = FINER[level][away < 60 ? 0 : away < 170 ? 1 : 2];
    const roof: Roof = compound || kind < 0.6 ? 'flat' : kind < 0.82 ? 'dome' : 'gable';
    const lean = Math.atan2(bend.noise(pu / 310 + 0.3, pv / 260) - bend.noise(pu / 310, pv / 260), 6.2);
    out.push(makeBuilding(out.length, { x, z, rot: PLATFORM.yaw + lean + (turn - 0.5) * 0.09, w, d, side, compound, storeys: tall < 0.4 ? 2 : tall < 0.46 ? 3 : 1, roof, detail }, terrainHeight, rng));
  };
  for (let bv = -625; bv < 620; bv += BLOCK_V + LANE) {
    for (let bu = -960; bu < 240; bu += BLOCK_U + LANE) {
      const rows: Array<[number, number, Side]> = [[bv + 5.5, 10.6, 0], [bv + BLOCK_V / 2, 10.8, rng() < 0.5 ? 0 : 2], [bv + BLOCK_V - 5.5, 10.6, 2]];
      for (const [v, deep, side] of rows) {
        let u = bu;
        while (u < bu + BLOCK_U - 6) {
          const compound = rng() < 0.27;
          const w = Math.min(compound ? 11 + rng() * 4 : 6.6 + rng() * 3.6, bu + BLOCK_U - u);
          const d = compound ? deep - rng() * 0.8 : Math.min(deep, 6.2 + rng() * 3.6);
          if (w < 5.4) break;
          put(u + w / 2, v + (side === 0 ? -1 : 1) * ((deep - d) / 2) * 0.9, w - 0.15, d, side, compound && w > 9.5);
          u += w + 0.1;
        }
      }
    }
  }
  return out;
}

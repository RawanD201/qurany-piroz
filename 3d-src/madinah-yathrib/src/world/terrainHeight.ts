/**
 * The ground, 0 at the drying floor in the middle of the oasis. The land is the real one:
 * heights measured from space (reliefData.ts), sharpened with the ridges, gullies and
 * boulders that so coarse a measurement leaves out. The valleys and the trench are cut
 * into it and the lava lies on it where cover.ts has them.
 */
import { era } from '../core/era';
import { clamp, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { worldNoise } from '../core/simplex';
import { bedAt, bedDepth, ditchAt, dugAt, lavaIn } from './cover';
import { FLOOR, toMosque } from './map/mosque';
import { FAR, NEAR, type ReliefGrid } from './reliefData';

interface Grid {
  half: number;
  n: number;
  h: Float32Array;
}

function unpack(g: ReliefGrid): Grid {
  const bytes = atob(g.rows);
  const h = new Float32Array(g.n * g.n);
  for (let i = 0; i < h.length; i++) h[i] = (bytes.charCodeAt(i * 2) | (bytes.charCodeAt(i * 2 + 1) << 8)) / 4 - 100;
  return { half: g.half, n: g.n, h };
}

/** The lowest ground within `r` cells, smoothed: the floors of the valleys, without the mountains. */
function floorOf(g: Grid, r: number): Grid {
  let from = g.h;
  for (const low of [true, false, false]) {
    for (const [step, jump] of [[1, g.n], [g.n, 1]]) {
      const out = new Float32Array(from.length);
      for (let l = 0; l < g.n; l++) {
        for (let i = 0; i < g.n; i++) {
          let v = low ? Infinity : 0;
          for (let q = -r; q <= r; q++) {
            const at = from[l * jump + clamp(i + q, 0, g.n - 1) * step];
            if (low) v = Math.min(v, at);
            else v += at / (2 * r + 1);
          }
          out[l * jump + i * step] = v;
        }
      }
      from = out;
    }
  }
  return { half: g.half, n: g.n, h: from };
}

const near = unpack(NEAR);
const far = unpack(FAR);
const nearFloor = floorOf(near, 4);
const farFloor = floorOf(far, 2);

function cubic(a: number, b: number, c: number, d: number, t: number): number {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

const col = [0, 0, 0, 0];
/** Smooth height between the measured points; x east, z south, real metres. */
function sample(g: Grid, x: number, z: number): number {
  const at = (v: number): number => clamp(((v + g.half) / (2 * g.half)) * (g.n - 1), 0, g.n - 1.0001);
  const [u, v] = [at(x), at(z)];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  for (let q = 0; q < 4; q++) {
    const row = clamp(j + q - 1, 0, g.n - 1) * g.n;
    const p = (k: number): number => g.h[row + clamp(i + k, 0, g.n - 1)];
    col[q] = cubic(p(-1), p(0), p(1), p(2), u - i);
  }
  return cubic(col[0], col[1], col[2], col[3], v - j);
}

/** Height of the drying floor above the sea, as measured. */
export const BASE = 604;

const blend = { h: 0, floor: 0 };
function measured(x: number, z: number): typeof blend {
  const w = smoothstep(0.86, 0.99, Math.max(Math.abs(x), Math.abs(z)) / near.half);
  let [h, floor] = [0, 0];
  if (w < 1) [h, floor] = [sample(near, x, z), sample(nearFloor, x, z)];
  if (w > 0) {
    h += (sample(far, x, z) - h) * w;
    floor += (sample(farFloor, x, z) - floor) * w;
  }
  blend.h = h - BASE;
  blend.floor = floor - BASE;
  return blend;
}

const rough = new SimplexNoise2D(4127);

/** Hills smaller than what the satellite could see: middle, half axes, height. */
const KNOLLS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [106, -3895, 78, 34, 13], // the hill of the archers
  [-774, -1465, 46, 34, 11], // Dhubab
];

/** Half the width of the trench at its top and at its floor, and its depth: its sides have begun to crumble. */
export const DITCH = { top: 3.3, floor: 0.8, deep: 1.9 } as const;
/** The earth thrown up beside it: the middle of the bank, half its width and its height. */
export const BANK = { mid: 6.6, half: 3, up: 1.25 } as const;

/** What the trench takes from the ground at a point, or its bank adds to it. */
function trench(x: number, z: number): number {
  const d = ditchAt(x, z);
  if (Math.abs(d) > 12) return 0;
  const k = dugAt(x, z);
  if (k <= 0) return 0;
  // Neither edge runs quite straight.
  const at = d + 0.45 * rough.noise(x / 6.5, z / 6.5);
  const cut = clamp((DITCH.top - Math.abs(at)) / (DITCH.top - DITCH.floor), 0, 1);
  const bank = Math.max(0, 1 - ((at - BANK.mid) / BANK.half) ** 2);
  return k * (BANK.up * bank * (0.86 + 0.24 * rough.noise(x / 11, z / 11)) - DITCH.deep * cut);
}

/** The ground of the mosque was levelled before it was built, and slopes away to the lanes around. */
function levelled(x: number, z: number, y: number): number {
  if (Math.abs(x) > 60 || Math.abs(z) > 60 || era() === 'before') return y;
  return FLOOR + (y - FLOOR) * smoothstep(0.6, 9, toMosque(x, z));
}

/** Height of the ground at (x, z) in metres. */
export function terrainHeight(x: number, z: number): number {
  const { h, floor } = measured(x, z);
  const rise = Math.max(0, h - floor);
  const steep = smoothstep(9, 48, rise);
  let y = h;
  if (steep > 0) {
    const e = 24;
    const gx = (measured(x + e, z).h - h) / e;
    const gz = (measured(x, z + e).h - h) / e;
    // Satellites round the crests off: they are drawn sharper and a little higher here.
    const crest = worldNoise.crests(x / 620 + 4.1, z / 620 - 2.3, 4, 0.48);
    y = floor + rise * (1 + steep * (0.5 * Math.pow(crest, 1.15) - 0.16));
    y += 1.25 * steep * worldNoise.erosion(x, z, gx, gz, 260, 4);
    y += steep * (9 * (rough.ridged(x / 130, z / 130, 3) - 0.4) + 2.4 * rough.noise(x / 31, z / 31));
  }
  if (steep < 1) y += (0.55 * rough.fbm(x / 170, z / 170, 2) + 0.07 * rough.noise(x / 9, z / 9)) * (1 - steep);
  for (const [kx, kz, a, b, up] of KNOLLS) {
    const d = Math.hypot((x - kx) / a, (z - kz) / b);
    if (d < 1.3) y += up * (1 - smoothstep(0.1, 1.15 + 0.15 * rough.noise(x / 22, z / 22), d)) * (0.8 + 0.4 * rough.ridged(x / 38, z / 38, 2));
  }
  const bed = bedAt(x, z);
  const lava = lavaIn(x, z);
  if (lava > -24) {
    // A flood of lava that froze: a ragged edge, then humps, cracks and hollows.
    const on = smoothstep(-20, 14, lava + 12 * rough.noise(x / 34, z / 34)) * smoothstep(4, 34, bed) * (1 - steep);
    if (on > 0) y += on * (1.5 + 2.3 * rough.ridged(x / 74, z / 74, 3) + 0.55 * rough.noise(x / 11, z / 11));
  }
  if (bed < 14) {
    // The bed is cut into the plain, with steep banks of silt and bars of gravel.
    const cut = 1 - smoothstep(-2.5, 7 + 3 * rough.noise(x / 26, z / 26), bed);
    if (cut > 0) y -= cut * (bedDepth(x, z) - 0.35 * rough.noise(x / 19, z / 19));
  }
  return levelled(x, z, y + trench(x, z));
}

/** Broad level of the land, without its hills: where haze gathers. */
export function baseLevel(x: number, z: number): number {
  return measured(x, z).floor;
}

/** Approximate slope (rise over run) at (x, z). */
export function terrainSlope(x: number, z: number, eps = 2): number {
  const hx = terrainHeight(x + eps, z) - terrainHeight(x - eps, z);
  const hz = terrainHeight(x, z + eps) - terrainHeight(x, z - eps);
  return Math.hypot(hx, hz) / (2 * eps);
}

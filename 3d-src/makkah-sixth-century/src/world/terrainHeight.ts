/**
 * The ground, 0 at the sanctuary. On the map, Makkah's mountains and valleys are the
 * traced ones (makkahGround.ts). Around it stands the real land: heights measured
 * from space (reliefData.ts), sharpened with the ridges, gullies and boulders that so
 * coarse a measurement leaves out.
 *
 * The map is drawn smaller than nature toward its edges, so the land around it is drawn
 * nearer too: every mountain keeps its true bearing from the Kaaba and stands up to about
 * 800 m closer than it is (toReal).
 */
import { clamp, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { worldNoise } from '../core/simplex';
import { makkahHeight, makkahOutside } from './makkahGround';
import { FAR, NEAR, type ReliefGrid } from './reliefData';

const DRAWN_CLOSER = 765;
const REACH = 900;

/** Real distances (metres east and south of the Kaaba) of a point in the scene. */
export function toReal(x: number, z: number): [number, number] {
  const r = Math.hypot(x, z);
  if (r < 1) return [x, z];
  const k = 1 + (DRAWN_CLOSER * (1 - Math.exp(-r / REACH))) / r;
  return [x * k, z * k];
}

/** Where a place at latitude and longitude stands in the scene. */
export function sceneAt(lat: number, lon: number): [number, number] {
  const x = (lon - 39.8262) * Math.cos((21.4225 * Math.PI) / 180) * 111320;
  const z = -(lat - 21.4225) * 110750;
  const real = Math.hypot(x, z);
  let r = real;
  for (let i = 0; i < 24; i++) r += real - (r + DRAWN_CLOSER * (1 - Math.exp(-r / REACH)));
  return [(x * r) / real, (z * r) / real];
}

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

/** Height of the sanctuary above the sea, as measured. */
export const BASE = 282;

const blend = { h: 0, floor: 0 };
function measured(x: number, z: number): typeof blend {
  const [rx, rz] = toReal(x, z);
  const w = smoothstep(0.82, 0.98, Math.max(Math.abs(rx), Math.abs(rz)) / near.half);
  let [h, floor] = [0, 0];
  if (w < 1) [h, floor] = [sample(near, rx, rz), sample(nearFloor, rx, rz)];
  if (w > 0) {
    h += (sample(far, rx, rz) - h) * w;
    floor += (sample(farFloor, rx, rz) - floor) * w;
  }
  blend.h = h - BASE;
  blend.floor = floor - BASE;
  return blend;
}

const rough = new SimplexNoise2D(4127);

/** The land around the map. */
function country(x: number, z: number): number {
  const e = 24;
  const { h, floor } = measured(x, z);
  const rise = Math.max(0, h - floor);
  if (rise < 1) return h + 1.1 * rough.fbm(x / 160, z / 160, 3);
  const gx = (measured(x + e, z).h - h) / e;
  const gz = (measured(x, z + e).h - h) / e;
  const steep = smoothstep(4, 46, rise);
  // Satellites round the crests off: they are drawn sharper and a little higher here.
  const crest = worldNoise.crests(x / 620 + 4.1, z / 620 - 2.3, 4, 0.48);
  let y = floor + rise * (1 + steep * (0.62 * Math.pow(crest, 1.15) - 0.2));
  y += 1.25 * steep * worldNoise.erosion(x, z, gx, gz, 260, 4);
  y += steep * (9 * (rough.ridged(x / 130, z / 130, 3) - 0.4) + 2.4 * rough.noise(x / 31, z / 31));
  return y + 1.1 * rough.fbm(x / 160, z / 160, 3) * (1 - steep);
}

const EDGE = 460;

/** Height of the ground at (x, z) in metres. */
export function terrainHeight(x: number, z: number): number {
  const out = makkahOutside(x, z);
  if (out <= 0) return makkahHeight(x, z);
  const h = country(x, z);
  if (out >= EDGE) return h;
  return h + (makkahHeight(x, z) - h) * (1 - smoothstep(0, EDGE, out));
}

/** Broad level of the land, without its hills: where haze gathers. */
export function baseLevel(x: number, z: number): number {
  const w = smoothstep(400, 2600, Math.hypot(x, z));
  return w > 0 ? measured(x, z).floor * w : 0;
}

/** Approximate slope (rise over run) at (x, z). */
export function terrainSlope(x: number, z: number, eps = 2): number {
  const hx = terrainHeight(x + eps, z) - terrainHeight(x - eps, z);
  const hz = terrainHeight(x, z + eps) - terrainHeight(x, z - eps);
  return Math.hypot(hx, hz) / (2 * eps);
}

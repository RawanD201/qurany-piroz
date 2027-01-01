/**
 * The ground of Makkah after the traced map (makkahMap.ts): mountains rise where the
 * map shows bare rock, steeply at their feet and rounder toward the middle, and the
 * lanes between the houses are worn a little into the floor of the valley.
 */
import { clamp01, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { worldNoise } from '../core/simplex';
import { LANE_ROWS, MAP_CELLS, ROCK_ROWS } from './makkahMap';

const { size, alongs: W, acrosses: H, south, west } = MAP_CELLS;

/** What the map covers, in world metres. */
export const MAKKAH_MAP = { x0: west, x1: west + H * size, z0: south - W * size, z1: south } as const;

function decode(rows: string): Uint8Array {
  const out = new Uint8Array(W * H);
  let line = '';
  rows.split('|').forEach((row, j) => {
    if (row !== '=') line = row;
    let i = 0;
    let v = 0;
    for (const run of line.split(' ')) {
      const n = parseInt(run, 36) || 0;
      if (v) out.fill(1, j * W + i, j * W + i + n);
      i += n;
      v ^= 1;
    }
  });
  return out;
}

/** Distance in metres from every cell of the mask to the nearest cell outside it. */
function depthOf(mask: Uint8Array): Float32Array {
  const d = new Float32Array(W * H);
  const far = 1e6;
  for (let k = 0; k < d.length; k++) d[k] = mask[k] ? far : 0;
  const [a, b, c] = [size, size * Math.SQRT2, size * Math.sqrt(5)];
  const reach: Array<[number, number, number]> = [[-1, 0, a], [0, -1, a], [-1, -1, b], [1, -1, b], [-2, -1, c], [2, -1, c], [-1, -2, c], [1, -2, c]];
  for (const s of [1, -1]) {
    for (let n = 0; n < d.length; n++) {
      const k = s > 0 ? n : d.length - 1 - n;
      if (!d[k]) continue;
      const i = k % W;
      const j = (k - i) / W;
      let v = d[k];
      for (const [di, dj, l] of reach) {
        const [x, y] = [i + di * s, j + dj * s];
        if (x >= 0 && y >= 0 && x < W && y < H) v = Math.min(v, d[y * W + x] + l);
      }
      d[k] = v;
    }
  }
  return d;
}

/** Slides a window of 2r+1 cells over rows and then columns. */
function window2(src: Float32Array, r: number, combine: 'max' | 'mean'): Float32Array {
  let from = src;
  for (const [len, step, lines, jump] of [[W, 1, H, W], [H, W, W, 1]]) {
    const out = new Float32Array(src.length);
    for (let l = 0; l < lines; l++) {
      for (let i = 0; i < len; i++) {
        let v = 0;
        for (let q = -r; q <= r; q++) {
          const at = from[l * jump + Math.max(0, Math.min(len - 1, i + q)) * step];
          if (combine === 'max') v = Math.max(v, at);
          else v += at / (2 * r + 1);
        }
        out[l * jump + i * step] = v;
      }
    }
    from = out;
  }
  return from;
}

const fields = (() => {
  const depth = depthOf(decode(ROCK_ROWS));
  // How broad the mountain is here: Safa and Marwa are only outcrops at a man's scale.
  const broad = window2(depth, 17, 'max');
  const rise = new Float32Array(depth.length);
  for (let k = 0; k < rise.length; k++) {
    const d = depth[k];
    if (d <= 0) continue;
    rise[k] = (138 * (1 - Math.exp(-d / 92)) + 0.24 * Math.max(0, d - 85)) * (0.36 + 0.64 * smoothstep(22, 70, broad[k]));
  }
  return { rise: window2(rise, 1, 'mean'), lanes: window2(Float32Array.from(decode(LANE_ROWS)), 1, 'mean') };
})();

/** Smooth cubic interpolation between the cells. */
function sample(f: Float32Array, x: number, z: number): number {
  const u = Math.max(0, Math.min(W - 1.001, (south - z) / size - 0.5));
  const v = Math.max(0, Math.min(H - 1.001, (x - west) / size - 0.5));
  const [i0, j0] = [Math.floor(u), Math.floor(v)];
  const [tu, tv] = [u - i0, v - j0];
  const [wu, wv] = [weights(tu, WU), weights(tv, WV)];
  let sum = 0;
  for (let j = 0; j < 4; j++) {
    const row = Math.max(0, Math.min(H - 1, j0 + j - 1)) * W;
    let line = 0;
    for (let i = 0; i < 4; i++) line += f[row + Math.max(0, Math.min(W - 1, i0 + i - 1))] * wu[i];
    sum += line * wv[j];
  }
  return sum;
}

const WU = [0, 0, 0, 0];
const WV = [0, 0, 0, 0];
function weights(t: number, w: number[]): number[] {
  const u = 1 - t;
  w[0] = (u * u * u) / 6;
  w[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
  w[2] = (3 * u * u * u - 6 * u * u + 4) / 6;
  w[3] = (t * t * t) / 6;
  return w;
}

const noise = new SimplexNoise2D(1715);
const detail = new SimplexNoise2D(3391);

/** The bare mountains, before water cut them. */
export function makkahMountains(x: number, z: number): number {
  const h = sample(fields.rise, x, z);
  if (h < 0.4) return h;
  return h * (0.74 + 0.5 * Math.pow(worldNoise.crests(x / 430 + 2.2, z / 430 - 1.7, 3, 0.46), 1.1));
}

/** 0..1: trodden lanes and open places. */
export function makkahLane(x: number, z: number): number {
  if (makkahOutside(x, z) > 0) return 0;
  return clamp01(sample(fields.lanes, x, z));
}

/** Metres outside the map; 0 within it. */
export function makkahOutside(x: number, z: number): number {
  return Math.hypot(Math.max(MAKKAH_MAP.x0 - x, x - MAKKAH_MAP.x1, 0), Math.max(MAKKAH_MAP.z0 - z, z - MAKKAH_MAP.z1, 0));
}

/** Height of the ground, 0 at the sanctuary. */
export function makkahHeight(x: number, z: number): number {
  // The sanctuary itself is level.
  const open = smoothstep(46, 105, Math.hypot(x, z));
  if (open <= 0) return 0;
  // The bed of the valley falls from al-Ma'lah in the north-east to al-Masfala in the south.
  const floor = (-0.0125 * z + 0.9 * detail.fbm(x / 90, z / 90, 2) + 0.12 * detail.noise(x / 17, z / 17)) * open;
  const m = makkahMountains(x, z);
  if (m < 0.05) return floor - 0.16 * open * makkahLane(x, z);
  let h = m;
  if (m > 0.6) {
    const e = 7;
    h += 0.9 * smoothstep(1, 14, m) * worldNoise.erosion(x, z, (makkahMountains(x + e, z) - m) / e, (makkahMountains(x, z + e) - m) / e, 150, 4);
    // Spurs and boulders of bare rock.
    const bare = smoothstep(3, 26, m);
    // Two readings a few steps apart: granite weathers round, and a single one would leave needles on the summits.
    const spurs = (noise.ridged((x + 3) / 46, (z + 2) / 46, 2) + noise.ridged((x - 3) / 46, (z - 2) / 46, 2)) / 2;
    h += bare * (5.2 * spurs + 1.9 * detail.noise(x / 13, z / 13) - 1.4);
  }
  return floor + Math.max(h, 0.4 * m);
}

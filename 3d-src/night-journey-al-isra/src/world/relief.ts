/**
 * The broad shape of the real land: heights, how rugged it is, where the seas and
 * the Dead Sea lie, and what the ground is made of. Everything is asked for in real
 * kilometres along and across the great circle (see geography.ts).
 *
 * Heights are drawn about 25 times steeper than they are, because distances are a
 * hundred times shorter; otherwise the highest mountains here would be 25 m tall.
 */
import { clamp01, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { alongAcross } from './geography';
import { FAR, FINE, NEAR, NORTH, type ReliefGrid } from './reliefData';

/** Metres here for each real metre of height. */
export const HEIGHT_SCALE = 0.24;
/** Real height (m) of the valley floor in Makkah, which is y = 0 here. */
const ZERO_AT = 300;

/** Height in the scene of a real height above sea level. */
export function sceneHeight(metres: number): number {
  return (metres - ZERO_AT) * HEIGHT_SCALE;
}

/** Surface of the Red Sea and the Mediterranean. */
export const SEA_LEVEL = sceneHeight(0);
/** Surface of the Dead Sea, the lowest place on earth. */
export const DEAD_SEA_LEVEL = sceneHeight(-400);
/** Surface of the Sea of Galilee. */
export const GALILEE_LEVEL = sceneHeight(-212);
/** The level of the lake near a place: the Dead Sea, or beyond this many kilometres along the way that of Galilee. */
export const lakeLevel = (along: number): number => (along > 1290 ? GALILEE_LEVEL : DEAD_SEA_LEVEL);

function bytes(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

class Grid {
  private readonly h: Float32Array;
  private readonly rough: Uint8Array;
  private readonly water: Uint8Array;
  private readonly deep: Uint8Array;

  constructor(private readonly g: ReliefGrid) {
    const raw = bytes(g.h);
    const view = new DataView(raw.buffer);
    this.h = new Float32Array(g.ns * g.nc);
    for (let i = 0; i < this.h.length; i++) this.h[i] = view.getInt16(i * 2, true);
    this.rough = bytes(g.rough);
    this.water = bytes(g.water);
    this.deep = bytes(g.deep);
  }

  /** 1 well inside the grid, 0 at its edge. */
  inside(s: number, c: number): number {
    const { s0, ds, ns, c0, dc, nc } = this.g;
    const edge = Math.min((s - s0) / ds, ns - 1 - (s - s0) / ds, (c - c0) / dc, nc - 1 - (c - c0) / dc);
    return smoothstep(1, 5, edge);
  }

  /** Adds this grid's values, times `w`. */
  add(s: number, c: number, w: number, out: Broad): void {
    const { s0, ds, ns, c0, dc, nc } = this.g;
    const fs = Math.max(0, Math.min(ns - 1.001, (s - s0) / ds));
    const fc = Math.max(0, Math.min(nc - 1.001, (c - c0) / dc));
    const [j0, i0] = [Math.floor(fs), Math.floor(fc)];
    const [ty, tx] = [fs - j0, fc - i0];
    const by = spline(ty, W0);
    const bx = spline(tx, W1);
    let [h, r] = [0, 0];
    for (let j = 0; j < 4; j++) {
      const row = Math.max(0, Math.min(ns - 1, j0 + j - 1)) * nc;
      let [hr, rr] = [0, 0];
      for (let i = 0; i < 4; i++) {
        const k = row + Math.max(0, Math.min(nc - 1, i0 + i - 1));
        hr += this.h[k] * bx[i];
        rr += this.rough[k] * bx[i];
      }
      h += hr * by[j];
      r += rr * by[j];
    }
    out.h += h * w;
    out.rough += r * 3 * w;
    let [sea, lake, deep] = [0, 0, 0];
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 2; i++) {
        const at = (j0 + j) * nc + i0 + i;
        const v = this.water[at];
        const k = (j ? ty : 1 - ty) * (i ? tx : 1 - tx);
        if (v >= 128) lake += (v - 128) * k;
        else sea += v * k;
        deep += this.deep[at] * k;
      }
    }
    out.sea += (sea / 127) * w;
    out.lake += (lake / 127) * w;
    out.deep += deep * 4 * w;
  }
}

const W0 = [0, 0, 0, 0];
const W1 = [0, 0, 0, 0];
/** Weights of the four neighbours in a smooth cubic spline. */
function spline(t: number, w: number[]): number[] {
  const u = 1 - t;
  w[0] = (u * u * u) / 6;
  w[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
  w[2] = (3 * u * u * u - 6 * u * u + 4) / 6;
  w[3] = (t * t * t) / 6;
  return w;
}

export interface Broad {
  /** Real height in metres, smoothed. */
  h: number;
  /** How much the land rises and falls around it, in real metres. */
  rough: number;
  /** 0..1 share of open sea, and of a lake. */
  sea: number;
  lake: number;
  /** Depth of the sea in real metres, up to 1000. */
  deep: number;
}

export const newBroad = (): Broad => ({ h: 0, rough: 0, sea: 0, lake: 0, deep: 0 });

/** The finer grids come first; each gives way to the next at its edges. */
const GRIDS = [FINE, NORTH, NEAR].map((g) => new Grid(g));
const far = new Grid(FAR);

/** Islands too small for the grids: kilometres along and across, half their length, real height. */
const ISLANDS = [
  { id: 'Tiran', at: alongAcross(27.95, 34.56), r: 9.5, top: 420 },
  { id: 'Sanafir', at: alongAcross(27.93, 34.7), r: 4, top: 60 },
] as const;

function islands(along: number, across: number, out: Broad): Broad {
  for (const { at, r, top } of ISLANDS) {
    const d = Math.hypot(along - at[0], across - at[1]) / r;
    if (d >= 1.5) continue;
    const land = 1 - smoothstep(0.55, 1.5, d);
    out.sea *= 1 - land;
    out.h = Math.max(out.h, top * Math.max(0, 1 - d) ** 1.25);
    out.rough = Math.max(out.rough, top * 0.12 * land);
    out.deep *= 1 - 0.8 * land;
  }
  return out;
}

export function broadAt(along: number, across: number, out: Broad): Broad {
  measured(along, across, out);
  return along > 855 && along < 895 && across < -195 && across > -250 ? islands(along, across, out) : out;
}

function measured(along: number, across: number, out: Broad): Broad {
  out.h = out.rough = out.sea = out.lake = out.deep = 0;
  let left = 1;
  for (const g of GRIDS) {
    const w = left * g.inside(along, across);
    if (w <= 0) continue;
    g.add(along, across, w, out);
    left -= w;
    if (left < 1e-4) return out;
  }
  far.add(along, across, left, out);
  return out;
}

// ---------------------------------------------------------------------------
// What the ground is made of
// ---------------------------------------------------------------------------

type Outline = ReadonlyArray<readonly [lat: number, lon: number]>;

/** Outlines drawn by hand after geological maps of the region: rough, but in their places. */
const LAVA: readonly Outline[] = [
  // Harrat Rahat, from Makkah's country up to Yathrib.
  [[24.42, 39.66], [24.5, 39.85], [24.2, 40.05], [23.6, 40.35], [22.9, 40.45], [22.2, 40.35], [21.85, 40.15], [21.85, 39.85], [22.5, 39.75], [23.2, 39.65], [23.9, 39.6]],
  // Harrat Khaybar, with Kura and Ithnayn.
  [[24.85, 39.95], [25.15, 39.45], [25.6, 39.36], [26, 39.45], [26.35, 39.75], [26.75, 40.1], [26.7, 40.4], [26.3, 40.42], [25.7, 40.42], [25.2, 40.35]],
  // Harrat Lunayyir.
  [[24.95, 37.6], [25.1, 37.95], [25.35, 37.9], [25.4, 37.6], [25.2, 37.45]],
  // Harrat al-Uwayrid and ar-Raha, west of Wadi al-Qura and al-Hijr.
  [[26.55, 37.72], [26.75, 37.52], [27, 37.25], [27.35, 36.95], [27.75, 36.5], [28.15, 36.1], [28.2, 36.35], [27.9, 36.75], [27.6, 37.25], [27.2, 37.6], [26.85, 37.8]],
  // Harrat Kishb.
  [[22.5, 41.1], [23.2, 41], [23.25, 41.55], [22.6, 41.65]],
  // Harrat ash-Sham, the black desert of the north-east.
  [[29.6, 37.7], [30.5, 37.3], [31.5, 36.9], [32.4, 36.6], [33.3, 36.3], [33.3, 38.5], [31.5, 39.3], [30, 38.9]],
];

/** Red sandstone and sand: Wadi al-Qura, al-Hijr, Tayma, Tabuk, the Hisma. */
const SANDSTONE: readonly Outline[] = [
  [[26.2, 37.98], [26.5, 37.76], [26.95, 37.86], [27.35, 37.6], [27.75, 37.2], [28.1, 36.6], [28.4, 36], [29, 35.62], [29.5, 35.3], [29.75, 35.4], [29.8, 36.2], [29, 37.3], [28.4, 38.5], [27.9, 39.2], [27, 39.2], [26.4, 38.6]],
];

const DUNES: readonly Outline[] = [
  // An-Nafud.
  [[27.6, 39], [28.3, 39.3], [29.2, 39.5], [29.6, 40.8], [29, 42.5], [27.6, 42.3], [27.3, 40.6]],
  // The sands of Sinai's coast, toward Gaza.
  [[31.25, 32.5], [31.32, 34.2], [30.9, 34.3], [30.6, 33.5], [30.7, 32.6]],
];

const LIMESTONE: readonly Outline[] = [
  [[29.8, 35.45], [29.9, 38], [34, 39], [34.5, 34], [31.4, 34.1], [30.9, 34.2], [30, 34.2], [29.6, 34.75], [29.75, 35.05]],
];

const CELL = 6;
const S0 = -150;
const C0 = -420;
const NS = Math.ceil((1500 - S0) / CELL);
const NC = Math.ceil((420 - C0) / CELL);

/** Share of each cell that lies within the outlines, softened at the edges. */
function raster(shapes: readonly Outline[]): Float32Array {
  const polys = shapes.map((o) => o.map(([lat, lon]) => alongAcross(lat, lon)));
  const boxes = polys.map((p) => [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))]);
  const hit = new Float32Array(NS * NC);
  for (let j = 0; j < NS; j++) {
    const s = S0 + j * CELL;
    for (let i = 0; i < NC; i++) {
      const c = C0 + i * CELL;
      for (let n = 0; n < polys.length; n++) {
        const b = boxes[n];
        if (s < b[0] || s > b[1] || c < b[2] || c > b[3]) continue;
        const p = polys[n];
        let inside = false;
        for (let k = 0, l = p.length - 1; k < p.length; l = k++) {
          if (p[k][1] > c !== p[l][1] > c && s < ((p[l][0] - p[k][0]) * (c - p[k][1])) / (p[l][1] - p[k][1]) + p[k][0]) inside = !inside;
        }
        if (inside) hit[j * NC + i] = 1;
      }
    }
  }
  const soft = new Float32Array(hit.length);
  for (let j = 0; j < NS; j++) {
    for (let i = 0; i < NC; i++) {
      let sum = 0;
      for (let q = -1; q <= 1; q++) {
        for (let p = -1; p <= 1; p++) sum += hit[Math.max(0, Math.min(NS - 1, j + q)) * NC + Math.max(0, Math.min(NC - 1, i + p))] * (q ? 1 : 2) * (p ? 1 : 2);
      }
      soft[j * NC + i] = sum / 16;
    }
  }
  return soft;
}

const MAPS = { lava: raster(LAVA), sandstone: raster(SANDSTONE), dunes: raster(DUNES), limestone: raster(LIMESTONE) };

export type GroundKind = keyof typeof MAPS;

const ragged = new SimplexNoise2D(2203);

/** 0..1: how far the ground at a place is of one kind. Its edges are ragged. */
export function madeOf(kind: GroundKind, along: number, across: number): number {
  const fs = (along - S0) / CELL;
  const fc = (across - C0) / CELL;
  if (fs < 0 || fc < 0 || fs >= NS - 1 || fc >= NC - 1) return 0;
  const [j, i] = [Math.floor(fs), Math.floor(fc)];
  const [ty, tx] = [fs - j, fc - i];
  const m = MAPS[kind];
  const k = j * NC + i;
  const v = (m[k] * (1 - tx) + m[k + 1] * tx) * (1 - ty) + (m[k + NC] * (1 - tx) + m[k + NC + 1] * tx) * ty;
  if (v <= 0.02) return 0;
  if (v >= 0.98) return 1;
  const rag = 0.24 * ragged.noise(along / 21, across / 21) + 0.13 * ragged.noise(along / 7 + 4, across / 7);
  return smoothstep(0.4, 0.6, clamp01(v + rag));
}

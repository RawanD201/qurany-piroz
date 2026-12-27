/**
 * Environment state helpers: copying, blending and evaluating chapter keyframes.
 * All functions write into caller-provided objects to avoid per-frame allocation.
 */
import type { EnvKey, EnvKeyframe, EnvState } from './types';
import { clamp01 } from './math';

export const ENV_KEYS: readonly EnvKey[] = [
  'sunElevation', 'sunAzimuth', 'haze', 'cloud', 'rain', 'wet', 'caravan', 'caravanPath', 'march', 'camp',
  'qMarch', 'qCamp', 'fires', 'rest', 'ranks', 'advance', 'clash', 'rout', 'gather', 'light', 'support', 'dust',
];

export function createEnv(): EnvState {
  return {
    sunElevation: 35, sunAzimuth: 220, haze: 0.15, cloud: 0, rain: 0, wet: 0, caravan: 0, caravanPath: 0,
    march: 0, camp: 0, qMarch: 0, qCamp: 0, fires: 0, rest: 0, ranks: 0, advance: 0, clash: 0, rout: 0,
    gather: 0, light: 0, support: 0, dust: 0,
  };
}

export function copyEnv(out: EnvState, src: Readonly<EnvState>): EnvState {
  for (const k of ENV_KEYS) out[k] = src[k];
  return out;
}

export function lerpEnv(out: EnvState, a: Readonly<EnvState>, b: Readonly<EnvState>, t: number): EnvState {
  for (const k of ENV_KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}

/** One key's keyframes, pre-extracted for fast evaluation. */
interface Track {
  key: EnvKey;
  t: Float64Array;
  v: Float64Array;
  /** Monotone cubic tangents (Fritsch–Carlson). */
  m: Float64Array;
}

/**
 * Precompiled evaluator for a chapter's env keyframes. Each key is its own track,
 * interpolated with monotone cubic Hermite splines: smooth, and never overshoots
 * (so a column never walks backwards between two keyframes).
 */
export class EnvTimeline {
  private readonly tracks: Track[] = [];

  constructor(keyframes: readonly EnvKeyframe[]) {
    const sorted = [...keyframes].sort((a, b) => a.t - b.t);
    for (const key of ENV_KEYS) {
      const ts: number[] = [];
      const vs: number[] = [];
      for (const kf of sorted) {
        const v = kf[key];
        if (typeof v === 'number') {
          ts.push(kf.t);
          vs.push(v);
        }
      }
      if (ts.length === 0) throw new Error(`EnvTimeline: key "${key}" has no keyframe (t=0 must be complete)`);
      this.tracks.push({ key, t: Float64Array.from(ts), v: Float64Array.from(vs), m: monotoneTangents(ts, vs) });
    }
  }

  /** Evaluates the state at normalised time u (0..1) into `out`. */
  evaluate(u: number, out: EnvState): EnvState {
    const x = clamp01(u);
    for (const tr of this.tracks) out[tr.key] = evalTrack(tr, x);
    return out;
  }
}

function monotoneTangents(t: number[], v: number[]): Float64Array {
  const n = t.length;
  const m = new Float64Array(n);
  if (n < 2) return m;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dt = t[i + 1] - t[i];
    d.push(dt > 0 ? (v[i + 1] - v[i]) / dt : 0);
  }
  // Ease in/out at the ends: zero slope at the first and last keyframes.
  m[0] = 0;
  m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      // Harmonic mean keeps the curve monotone between keyframes.
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }
  return m;
}

function evalTrack(tr: Track, x: number): number {
  const { t, v, m } = tr;
  const n = t.length;
  if (n === 1 || x <= t[0]) return v[0];
  if (x >= t[n - 1]) return v[n - 1];
  let i = 0;
  while (i < n - 2 && x > t[i + 1]) i++;
  const h = t[i + 1] - t[i];
  if (h <= 0) return v[i + 1];
  const s = (x - t[i]) / h;
  const s2 = s * s;
  const s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1;
  const h10 = s3 - 2 * s2 + s;
  const h01 = -2 * s3 + 3 * s2;
  const h11 = s3 - s2;
  return h00 * v[i] + h10 * h * m[i] + h01 * v[i + 1] + h11 * h * m[i + 1];
}

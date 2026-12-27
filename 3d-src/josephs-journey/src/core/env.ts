/**
 * Environment state helpers: defaults, copying, blending and evaluating shot
 * keyframes. All functions write into caller-provided objects to avoid
 * per-frame allocation.
 */
import type { EnvKey, EnvKeyframe, EnvState } from './types';
import { clamp01 } from './math';

const DEFAULTS: Readonly<EnvState> = {
  sunElevation: 38,
  sunAzimuth: 140,
  haze: 0.12,
  cycle: 0,
  cycleMix: 0,
  lamps: 0,
  dream: 0,
  bodies: 0,
  bow: 0,
  campLife: 1,
  falseShirt: 0,
  gladShirt: 0,
  homeCamels: 0,
  wellLight: 0,
  pail: 0,
  wellCaravan: 0,
  travel: 0,
  coins: 0,
  garden: 0.5,
  doors: 0,
  exitDoor: 0,
  tornShirt: 0,
  banquet: 0,
  amazed: 0,
  wineDream: 0,
  breadDream: 0,
  prisonDoor: 0,
  notables: 1,
  fatCows: 0,
  leanCows: 0,
  devour: 0,
  greenEars: 0,
  dryEars: 0,
  mist: 0,
  fields: 1,
  crop: 0.5,
  stored: 0,
  seekers: 0,
  year: 0,
  measure: 0,
  marketCamels: 0,
  cup: 0,
  dais: 1,
};

export const ENV_KEYS: readonly EnvKey[] = Object.keys(DEFAULTS) as EnvKey[];

export function createEnv(): EnvState {
  return { ...DEFAULTS };
}

export function defaultValue(key: EnvKey): number {
  return DEFAULTS[key];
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
 * Precompiled evaluator for a shot's env keyframes. Each key is its own track,
 * interpolated with monotone cubic Hermite splines (smooth, never overshooting).
 * Keys without keyframes keep their default value for the whole shot.
 */
export class EnvTimeline {
  private readonly tracks: Track[] = [];
  private readonly constants: Array<[EnvKey, number]> = [];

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
      if (ts.length === 0) this.constants.push([key, DEFAULTS[key]]);
      else this.tracks.push({ key, t: Float64Array.from(ts), v: Float64Array.from(vs), m: monotoneTangents(ts, vs) });
    }
  }

  /** Evaluates the state at normalised time u (0..1) into `out`. */
  evaluate(u: number, out: EnvState): EnvState {
    const x = clamp01(u);
    for (const [k, v] of this.constants) out[k] = v;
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
  m[0] = 0;
  m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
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

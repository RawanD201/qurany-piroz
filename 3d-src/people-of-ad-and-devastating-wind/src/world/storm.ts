/**
 * The storm: a deterministic, artistic timeline and the wind field derived
 * from it, with GLSL twins of the functions that shaders need.
 *
 * The Quran says the people of ʿĀd saw "a dense cloud coming toward their
 * valleys" (46:24), and that God imposed on them a fierce roaring wind "for
 * seven long nights and eight long days" (69:6–7). It gives no measurements
 * and describes no meteorological mechanism; none is claimed here. Every value
 * below (speeds, densities, colours, timings) is a visual choice. The seven
 * nights and eight days are SHORTENED for display: each day or night lasts
 * PERIOD_SECONDS seconds of the storm clock.
 *
 * Everything is a pure function of the storm clock, so the guided narrative
 * can jump to any moment and always shows the same state.
 */
import { clamp, clamp01, lerp, smoothstep } from '../core/math';
import { valueNoise2 } from '../core/noise';
import type { StormPeriod, StormPhase, StormState } from '../core/types';
import { CITY_RADIUS, WALL, WALL_RADIUS, WIND_DIR, buildings, cityWall, toWorld, windAcross, windAlong } from './layout';

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

/** Seconds of storm clock per day or night of the shortened account. */
export const PERIOD_SECONDS = 7;
/** Eight days and seven nights: D1 N1 D2 N2 … N7 D8 (69:7). */
export const PERIODS = 15;

export const STORM = {
  /** Along-wind position of the leading edge when the clock starts (far to the west-south-west). */
  frontStart: -2900,
  /** The leading edge reaches the settlement's centre; the counted days begin. */
  arriveCenter: 52,
  /** Speed of the leading edge after it has passed the centre (m/s). */
  speedAfter: 40,
  /** End of the seven nights and eight days. */
  stormEnd: 52 + PERIODS * PERIOD_SECONDS,
  /** The wind has died down. */
  abateEnd: 52 + PERIODS * PERIOD_SECONDS + 14,
  /** The dust has settled: the aftermath. */
  end: 52 + PERIODS * PERIOD_SECONDS + 36,
} as const;

/** Along-wind position of the leading edge at storm time t. */
export function frontAt(t: number): number {
  if (t < 0) return -1e5;
  if (t <= STORM.arriveCenter) return lerp(STORM.frontStart, 0, t / STORM.arriveCenter);
  return (t - STORM.arriveCenter) * STORM.speedAfter;
}

/** Storm time at which the leading edge reaches along-wind position s. */
export function timeAtFront(s: number): number {
  if (s <= 0) return clamp((s - STORM.frontStart) / -STORM.frontStart, 0, 1) * STORM.arriveCenter;
  return STORM.arriveCenter + s / STORM.speedAfter;
}

/** The leading edge reaches the western wall. */
export const ARRIVE_WALL = timeAtFront(-WALL_RADIUS);
/** The leading edge has crossed the whole settlement. */
export const ARRIVE_DONE = timeAtFront(WALL_RADIUS) + 2;

export function phaseAt(t: number): StormPhase {
  if (t < 0) return 'calm';
  if (t < ARRIVE_WALL) return 'approach';
  if (t < ARRIVE_DONE) return 'arrival';
  if (t < STORM.stormEnd) return 'storm';
  if (t < STORM.abateEnd) return 'abating';
  if (t < STORM.end) return 'settling';
  return 'done';
}

/** Day / night of the shortened seven nights and eight days at storm time t (null outside them). */
export function periodAt(t: number): StormPeriod | null {
  if (t < STORM.arriveCenter || t >= STORM.stormEnd) return null;
  const k = Math.floor((t - STORM.arriveCenter) / PERIOD_SECONDS);
  return k % 2 === 0 ? { kind: 'day', n: k / 2 + 1 } : { kind: 'night', n: (k + 1) / 2 };
}

/** 0..1 darkness of the storm's nights, with smooth 1.8 s transitions. */
export function nightAt(t: number): number {
  const p = periodAt(t);
  if (!p || p.kind === 'day') return 0;
  const local = (t - STORM.arriveCenter) % PERIOD_SECONDS;
  return smoothstep(0, 1.8, local) * (1 - smoothstep(PERIOD_SECONDS - 1.8, PERIOD_SECONDS, local));
}

/** Deterministic gustiness of the wind at storm time t (0..1). */
export function gustAt(t: number): number {
  const a = valueNoise2(t * 0.55, 3.1, 901);
  const b = valueNoise2(t * 1.7, 7.7, 902);
  return clamp01(a * 0.65 + b * 0.35);
}

/** Fills `out` with the storm state at storm time t (t < 0 calm; t >= STORM.end done). */
export function stormAt(t: number, out: StormState = emptyStorm()): StormState {
  out.time = t;
  out.phase = phaseAt(t);
  out.period = periodAt(t);
  if (t < 0) {
    Object.assign(out, CALM_VALUES);
    out.front = -1e5;
    return out;
  }
  if (t >= STORM.end) {
    Object.assign(out, DONE_VALUES);
    out.front = 1e5;
    out.progress = 1;
    return out;
  }
  const { stormEnd, abateEnd, end } = STORM;
  out.progress = clamp01(t / end);
  out.front = frontAt(t);
  out.gust = gustAt(t);
  out.windPre = 0.12 + 0.3 * smoothstep(8, ARRIVE_WALL, t);
  // Behind the leading edge: strongest as it arrives, sustained, then dying down.
  const sustained = 0.86 + 0.1 * valueNoise2(t * 0.08, 1.3, 903) + 0.12 * (1 - smoothstep(0, 10, t - STORM.arriveCenter + 6));
  const abate = smoothstep(stormEnd, abateEnd, t);
  out.windIn = clamp01(lerp(sustained, 0.1, abate) - 0.05 * smoothstep(abateEnd, end, t));
  out.dust = clamp01(lerp(0.92 + 0.08 * valueNoise2(t * 0.11, 4.2, 904), 0.3, abate) * (1 - smoothstep(abateEnd, end, t)));
  out.haze = clamp01(0.04 + 0.6 * smoothstep(4, ARRIVE_WALL, t) + 0.36 * smoothstep(ARRIVE_WALL - 6, STORM.arriveCenter, t)) * lerp(1, 0.45, smoothstep(stormEnd, end, t));
  out.dark = clamp01(0.58 * smoothstep(12, ARRIVE_WALL + 2, t) + 0.27 * smoothstep(ARRIVE_WALL, STORM.arriveCenter + 4, t)) * (1 - smoothstep(stormEnd - 2, end, t));
  out.night = nightAt(t);
  out.damage = smoothstep(STORM.arriveCenter + 2, stormEnd - 6, t);
  out.sand = smoothstep(STORM.arriveCenter, abateEnd + 4, t);
  out.strip = smoothstep(STORM.arriveCenter + 14, stormEnd - 8, t);
  out.settle = smoothstep(stormEnd, end, t);
  return out;
}

const CALM_VALUES = {
  progress: 0, windPre: 0.12, windIn: 0.12, gust: 0.4, dust: 0, haze: 0.04, dark: 0, night: 0,
  damage: 0, sand: 0, strip: 0, settle: 0,
} as const;

const DONE_VALUES = {
  windPre: 0.07, windIn: 0.07, gust: 0.3, dust: 0, haze: 0.2, dark: 0, night: 0, damage: 1, sand: 1, strip: 1, settle: 1,
} as const;

export function emptyStorm(): StormState {
  return {
    phase: 'calm', time: -1, playing: false, progress: 0, front: -1e5, windPre: 0.12, windIn: 0.12, gust: 0.4, dust: 0, haze: 0.04,
    dark: 0, night: 0, damage: 0, sand: 0, strip: 0, settle: 0, period: null,
  };
}

// ---------------------------------------------------------------------------
// Wind field (CPU twins of GLSL_WIND)
// ---------------------------------------------------------------------------

/** 0..1: the leading edge has passed (x, z). */
export function stormFactor(x: number, z: number, front: number): number {
  return smoothstep(front + 140, front - 60, windAlong(x, z));
}

/** Travelling bands of stronger wind (0..1), moving downwind. */
export function gustBands(x: number, z: number, time: number): number {
  const s = windAlong(x, z);
  const l = windAcross(x, z);
  return 0.5 + 0.5 * Math.sin((s - time * 26) / 46 + 1.7 * Math.sin(l / 95 + time * 0.05));
}

/** 0..1 wind strength at (x, z) including gusts. */
export function windAt(x: number, z: number, s: Readonly<StormState>, time: number): number {
  const f = stormFactor(x, z, s.front);
  const base = lerp(s.windPre, s.windIn, f);
  return clamp01(base * (0.7 + 0.35 * s.gust + 0.25 * gustBands(x, z, time) * f));
}

/** GLSL twin. Requires uniforms uWindDir (vec2), uFront, uWindPre, uWindIn, uGust, uTime. */
export const GLSL_WIND = /* glsl */ `
uniform vec2 uWindDir;
uniform float uFront;
uniform float uWindPre;
uniform float uWindIn;
uniform float uGust;
uniform float uTime;
float windAlongXZ(vec2 xz) { return dot(xz, uWindDir); }
float windAcrossXZ(vec2 xz) { return -xz.x * uWindDir.y + xz.y * uWindDir.x; }
float stormFactor(vec2 xz) {
  float s = windAlongXZ(xz);
  return smoothstep(uFront + 140.0, uFront - 60.0, s);
}
float gustBands(vec2 xz) {
  float s = windAlongXZ(xz);
  float l = windAcrossXZ(xz);
  return 0.5 + 0.5 * sin((s - uTime * 26.0) / 46.0 + 1.7 * sin(l / 95.0 + uTime * 0.05));
}
float windAt(vec2 xz) {
  float f = stormFactor(xz);
  float base = mix(uWindPre, uWindIn, f);
  return clamp(base * (0.7 + 0.35 * uGust + 0.25 * gustBands(xz) * f), 0.0, 1.0);
}
`;

// ---------------------------------------------------------------------------
// Sand drifts (where sand accumulates as the storm goes on)
// ---------------------------------------------------------------------------

/** World rectangle and resolution of the drift map. */
export const DRIFT_MAP = { minX: -520, minZ: -520, size: 1040, res: 256 } as const;

export interface DriftMap {
  /** RGBA float: R drift height (m, at full sand), G sand cover weight (0..1). */
  data: Float32Array;
  res: number;
}

let driftCache: DriftMap | null = null;

/**
 * Bakes the final sand drifts: a thin sheet everywhere, banks against the
 * windward faces of buildings and of the city wall, tails in their lee, and
 * sand filling the streets. Deterministic.
 */
export function driftMap(): DriftMap {
  if (driftCache) return driftCache;
  const { res, size, minX, minZ } = DRIFT_MAP;
  const h = new Float32Array(res * res);
  const cell = size / (res - 1);
  const wx = (i: number) => minX + i * cell;
  const wz = (j: number) => minZ + j * cell;
  // Sheet of sand with ripples.
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const x = wx(i);
      const z = wz(j);
      const n = valueNoise2(windAlong(x, z) / 26, windAcross(x, z) / 70, 911) * 0.6 + valueNoise2(x / 9, z / 9, 912) * 0.4;
      h[j * res + i] = 0.22 + 0.55 * n;
    }
  }
  const raise = (i: number, j: number, v: number) => {
    if (i < 0 || j < 0 || i >= res || j >= res) return;
    const k = j * res + i;
    if (v > h[k]) h[k] = v;
  };
  const [Wx, Wz] = WIND_DIR;
  // Buildings: a bank on the windward side and a tail in the lee.
  for (const b of buildings()) {
    const blocks = [...b.rooms, ...b.walls];
    for (const r of blocks) {
      const [cx, cz] = toWorld(b, r.lx, r.lz);
      const c = Math.cos(b.rot);
      const sn = Math.sin(b.rot);
      // Half extents of the block projected on the wind axes.
      const ax: [number, number] = [c, -sn];
      const az: [number, number] = [sn, c];
      const hs = Math.abs((ax[0] * Wx + ax[1] * Wz) * (r.w / 2)) + Math.abs((az[0] * Wx + az[1] * Wz) * (r.d / 2));
      const hl = Math.abs((ax[0] * -Wz + ax[1] * Wx) * (r.w / 2)) + Math.abs((az[0] * -Wz + az[1] * Wx) * (r.d / 2));
      const top = Math.min(3.2, 0.9 + r.h * 0.12);
      const reach = Math.max(hs, hl) + 30;
      const i0 = Math.floor((cx - reach - minX) / cell);
      const i1 = Math.ceil((cx + reach - minX) / cell);
      const j0 = Math.floor((cz - reach - minZ) / cell);
      const j1 = Math.ceil((cz + reach - minZ) / cell);
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const dx = wx(i) - cx;
          const dz = wz(j) - cz;
          const s = dx * Wx + dz * Wz;
          const l = -dx * Wz + dz * Wx;
          const lat = 1 - smoothstep(hl * 0.7, hl + 4, Math.abs(l));
          if (lat <= 0) continue;
          if (s < -hs) raise(i, j, top * Math.exp((s + hs) / 4.5) * lat + 0.3);
          else if (s > hs) raise(i, j, top * 0.7 * Math.exp(-(s - hs) / 11) * lat + 0.3);
          else raise(i, j, top);
        }
      }
    }
  }
  // The city wall: a high bank outside its windward half, a tail inside.
  const inner = WALL_RADIUS - WALL.thickness / 2;
  const outer = WALL_RADIUS + WALL.thickness / 2;
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const x = wx(i);
      const z = wz(j);
      const r = Math.hypot(x, z) || 1;
      // Outward normal facing into the wind on the windward side (wind comes from -WIND_DIR).
      const facing = clamp01(-(x / r) * Wx - (z / r) * Wz);
      if (facing <= 0) continue;
      if (r > outer) raise(i, j, 4.2 * Math.exp(-(r - outer) / 10) * facing + 0.25);
      else if (r < inner && r > CITY_RADIUS - 40) raise(i, j, 2.1 * Math.exp(-(inner - r) / 13) * facing + 0.25);
    }
  }
  // Wall towers make small banks too.
  for (const t of cityWall().towers) {
    const i0 = Math.floor((t.x - 20 - minX) / cell);
    const j0 = Math.floor((t.z - 20 - minZ) / cell);
    for (let j = j0; j <= j0 + Math.ceil(40 / cell); j++) {
      for (let i = i0; i <= i0 + Math.ceil(40 / cell); i++) {
        const dx = wx(i) - t.x;
        const dz = wz(j) - t.z;
        const s = dx * Wx + dz * Wz;
        const l = Math.abs(-dx * Wz + dz * Wx);
        if (s < 0 && l < t.size) raise(i, j, 3.4 * Math.exp(s / 6) * (1 - l / t.size) + 0.3);
      }
    }
  }
  const data = new Float32Array(res * res * 4);
  for (let k = 0; k < res * res; k++) {
    const v = Math.min(4.6, h[k]);
    data[k * 4] = v;
    data[k * 4 + 1] = clamp01(0.45 + v / 2.2);
  }
  driftCache = { data, res };
  return driftCache;
}

/** Bilinear sample of the drift map (identical to `driftSample` in GLSL_DRIFT), faded at the map's edges. */
export function sampleDrift(x: number, z: number): [number, number] {
  const { res, size, minX, minZ } = DRIFT_MAP;
  const n = res - 1;
  const gx = ((x - minX) / size) * n;
  const gz = ((z - minZ) / size) * n;
  if (gx < 0 || gz < 0 || gx > n || gz > n) return [0, 0];
  const map = driftMap();
  const i = Math.min(n - 1, Math.floor(gx));
  const j = Math.min(n - 1, Math.floor(gz));
  const fx = gx - i;
  const fz = gz - j;
  const d = map.data;
  const out: [number, number] = [0, 0];
  for (let c = 0; c < 2; c++) {
    const a = d[(j * res + i) * 4 + c];
    const b = d[(j * res + i + 1) * 4 + c];
    const e = d[((j + 1) * res + i) * 4 + c];
    const f = d[((j + 1) * res + i + 1) * 4 + c];
    out[c] = (a + (b - a) * fx) * (1 - fz) + (e + (f - e) * fx) * fz;
  }
  const u = gx / n;
  const v = gz / n;
  const edge = smoothstep(0, 0.08, Math.min(u, 1 - u, v, 1 - v));
  out[0] *= edge;
  out[1] *= edge;
  return out;
}

/** Height of the sand at (x, z) for a given accumulation (0..1). */
export function driftHeight(x: number, z: number, sand: number): number {
  if (sand <= 0) return 0;
  return sampleDrift(x, z)[0] * sand;
}

/** GLSL twin of sampleDrift. Requires uniforms uDriftMap (sampler2D) and uDriftBounds (vec4). */
export const GLSL_DRIFT = /* glsl */ `
uniform sampler2D uDriftMap;
uniform vec4 uDriftBounds; // minX, minZ, size, res
vec2 driftSample(vec2 xz) {
  float n = uDriftBounds.w - 1.0;
  vec2 g = (xz - uDriftBounds.xy) / uDriftBounds.z * n;
  if (g.x < 0.0 || g.y < 0.0 || g.x > n || g.y > n) return vec2(0.0);
  ivec2 i = min(ivec2(floor(g)), ivec2(int(n) - 1));
  vec2 f = g - vec2(i);
  vec4 a = texelFetch(uDriftMap, i, 0);
  vec4 b = texelFetch(uDriftMap, i + ivec2(1, 0), 0);
  vec4 c = texelFetch(uDriftMap, i + ivec2(0, 1), 0);
  vec4 d = texelFetch(uDriftMap, i + ivec2(1, 1), 0);
  vec2 v = mix(mix(a, b, f.x), mix(c, d, f.x), f.y).xy;
  vec2 uv = g / n;
  float edge = smoothstep(0.0, 0.08, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  return v * edge;
}
`;

// ---------------------------------------------------------------------------
// Controller
// ---------------------------------------------------------------------------

type PhaseListener = (phase: StormPhase, prev: StormPhase) => void;

/**
 * Owns the storm clock. The App mirrors `state` into shared uniforms each frame.
 * `setTime` jumps (used by chapter snapshots); `play` / `pause` run the clock.
 */
export class StormController {
  readonly state: StormState = emptyStorm();
  private readonly listeners = new Set<PhaseListener>();

  constructor() {
    stormAt(-1, this.state);
  }

  /** Calm settlement before the storm. */
  setCalm(): void {
    this.state.playing = false;
    this.setTime(-1);
  }

  /** The aftermath (everything settled). */
  setDone(): void {
    this.state.playing = false;
    this.setTime(STORM.end + 1);
  }

  setTime(t: number): void {
    const prev = this.state.phase;
    stormAt(t, this.state);
    if (this.state.phase !== prev) this.emit(prev);
  }

  play(): void {
    if (this.state.time < 0) this.setTime(0);
    this.state.playing = this.state.time < STORM.end;
  }

  pause(): void {
    this.state.playing = false;
  }

  get isAftermath(): boolean {
    return this.state.phase === 'done' || this.state.phase === 'settling';
  }

  get isCalm(): boolean {
    return this.state.phase === 'calm';
  }

  onPhase(cb: PhaseListener): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit(prev: StormPhase): void {
    for (const cb of [...this.listeners]) cb(this.state.phase, prev);
  }

  update(dt: number): void {
    if (!this.state.playing || dt <= 0) return;
    const t = this.state.time + dt;
    this.setTime(t);
    if (t >= STORM.end) this.state.playing = false;
  }
}

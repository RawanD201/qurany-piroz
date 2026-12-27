/**
 * The sinking of Qarun's dwelling: its timeline and the final shape of the
 * ground where the dwelling stood.
 *
 * The Quran says: "So We caused the earth to swallow him and his
 * dwelling-place" (fa-khasafna bihi wa bi-darihi al-arḍ, 28:81). It does not
 * describe how the ground gave way, how long it took, or what remained. Every
 * shape, timing and effect below is an ARTISTIC VISUALISATION of those words —
 * no geological mechanism is claimed. There are deliberately no explosions,
 * fire or lava: the ground trembles, opens, and the dwelling sinks into it.
 *
 * The final ground shape is baked into a height map used both by the terrain
 * shader (as a texture, sampled with the same bilinear scheme) and by
 * collision on the CPU, so the walker stands exactly on what is drawn.
 */
import { clamp01, smoothstep } from '../core/math';
import { fbm2, hash2 } from '../core/noise';
import type { DestructionPhase, DestructionState } from '../core/types';
import { ESTATE, estateSdf } from './layout';

/** Square region covered by the ruin height map (centred on the dwelling, 1 m texels). */
export const RUIN_MAP = { minX: ESTATE.x - 90, minZ: ESTATE.z - 90, size: 180, res: 181 } as const;

/** Depth (m) of the hollow left where the dwelling stood. */
export const HOLLOW_DEPTH = 9.5;
/** How far (m) beyond the outer wall the ground gives way. */
export const HOLLOW_GROW = 6;
/** Distance (m) beyond the hollow's edge over which fissures run into the surrounding ground. */
export const CRACK_REACH = 30;

const SLAB = 7;

/** Signed distance from the edge of the area that gives way (negative inside). */
export function hollowSdf(x: number, z: number): number {
  return estateSdf(x, z, HOLLOW_GROW, 14);
}

/** Final height offset relative to the standing ground. Deterministic. */
export function ruinShape(x: number, z: number): number {
  const d = hollowSdf(x, z);
  if (d > 16) return 0;
  // Steep, crumbling banks, then an uneven floor of broken, churned ground.
  const inner = smoothstep(0, 13, -d);
  const bank = d < 0 ? -HOLLOW_DEPTH * Math.pow(inner, 0.7) : 0;
  const gx = x / SLAB;
  const gz = z / SLAB;
  const cx = Math.floor(gx);
  const cz = Math.floor(gz);
  const lx = (gx - cx - 0.5) * SLAB;
  const lz = (gz - cz - 0.5) * SLAB;
  const hCell = (hash2(cx, cz, 101) - 0.5) * 2.6;
  const tx = (hash2(cx, cz, 202) - 0.5) * 0.55;
  const tz = (hash2(cx, cz, 303) - 0.5) * 0.55;
  const slab = (hCell + lx * tx + lz * tz) * inner;
  const rough = (fbm2(x / 6, z / 6, 3, 71) - 0.5) * 1.4 * smoothstep(-2, -10, d);
  // The lip slumps slightly towards the hollow; beyond it the ground is only cracked.
  const lip = d >= 0 ? -1.1 * Math.exp(-((d / 3.2) ** 2)) : 0;
  return bank + slab + rough + lip;
}

/** 0..1 how much bare, broken subsoil shows (inside the hollow and on its banks). */
export function ruinSoil(x: number, z: number): number {
  const d = hollowSdf(x, z);
  return clamp01(1 - smoothstep(-1, 4, d)) * (0.75 + 0.25 * fbm2(x / 11, z / 11, 2, 91));
}

export interface RuinMap {
  res: number;
  /** RGBA float per texel: height offset, d/dx, d/dz, bare soil. Row-major, z rows. */
  data: Float32Array;
}

let ruinCache: RuinMap | null = null;

/** Bakes the final ground shape (height, gradient, soil) into a texel grid. */
export function ruinMap(): RuinMap {
  if (ruinCache) return ruinCache;
  const { res, size, minX, minZ } = RUIN_MAP;
  const step = size / (res - 1);
  const heights = new Float32Array(res * res);
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) heights[j * res + i] = ruinShape(minX + i * step, minZ + j * step);
  }
  const data = new Float32Array(res * res * 4);
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const k = j * res + i;
      const hl = heights[j * res + Math.max(0, i - 1)];
      const hr = heights[j * res + Math.min(res - 1, i + 1)];
      const hd = heights[Math.max(0, j - 1) * res + i];
      const hu = heights[Math.min(res - 1, j + 1) * res + i];
      const sx = (i > 0 && i < res - 1 ? 2 : 1) * step;
      const sz = (j > 0 && j < res - 1 ? 2 : 1) * step;
      data[k * 4] = heights[k];
      data[k * 4 + 1] = (hr - hl) / sx;
      data[k * 4 + 2] = (hu - hd) / sz;
      data[k * 4 + 3] = ruinSoil(minX + i * step, minZ + j * step);
    }
  }
  ruinCache = { res, data };
  return ruinCache;
}

/**
 * Bilinear sample of the ruin map (identical to `ruinSample` in GLSL_RUIN).
 * Returns zeros outside the map.
 */
export function sampleRuin(x: number, z: number, out: [number, number, number, number] = [0, 0, 0, 0]): [number, number, number, number] {
  const { res, size, minX, minZ } = RUIN_MAP;
  const gx = ((x - minX) / size) * (res - 1);
  const gz = ((z - minZ) / size) * (res - 1);
  if (gx < 0 || gz < 0 || gx > res - 1 || gz > res - 1) {
    out[0] = out[1] = out[2] = out[3] = 0;
    return out;
  }
  const map = ruinMap();
  const i = Math.min(res - 2, Math.floor(gx));
  const j = Math.min(res - 2, Math.floor(gz));
  const fx = gx - i;
  const fz = gz - j;
  const d = map.data;
  for (let c = 0; c < 4; c++) {
    const a = d[(j * res + i) * 4 + c];
    const b = d[(j * res + i + 1) * 4 + c];
    const e = d[((j + 1) * res + i) * 4 + c];
    const f = d[((j + 1) * res + i + 1) * 4 + c];
    out[c] = (a + (b - a) * fx) * (1 - fz) + (e + (f - e) * fx) * fz;
  }
  return out;
}

const tmp4: [number, number, number, number] = [0, 0, 0, 0];

/** Height offset of the sunken ground at (x, z), scaled by `ruin` (0..1). */
export function ruinHeight(x: number, z: number, ruin = 1): number {
  if (ruin <= 0) return 0;
  return sampleRuin(x, z, tmp4)[0] * ruin;
}

/** 0..1 strength of the trembling at (x, z): strongest under the dwelling, fading over the nearby streets. */
export function tremorShape(x: number, z: number): number {
  return 1 - smoothstep(-10, 70, hollowSdf(x, z));
}

/** GLSL twin of sampleRuin / tremorShape / hollowSdf. Requires uniforms uRuinMap (sampler2D) and uRuinBounds (vec4). */
export const GLSL_RUIN = /* glsl */ `
uniform sampler2D uRuinMap;
uniform vec4 uRuinBounds; // minX, minZ, size, res
vec4 ruinSample(vec2 xz) {
  float n = uRuinBounds.w - 1.0;
  vec2 g = (xz - uRuinBounds.xy) / uRuinBounds.z * n;
  if (g.x < 0.0 || g.y < 0.0 || g.x > n || g.y > n) return vec4(0.0);
  ivec2 i = min(ivec2(floor(g)), ivec2(int(n) - 1));
  vec2 f = g - vec2(i);
  vec4 a = texelFetch(uRuinMap, i, 0);
  vec4 b = texelFetch(uRuinMap, i + ivec2(1, 0), 0);
  vec4 c = texelFetch(uRuinMap, i + ivec2(0, 1), 0);
  vec4 d = texelFetch(uRuinMap, i + ivec2(1, 1), 0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float hollowSdf(vec2 xz) {
  vec2 q = abs(xz - vec2(${ESTATE.x.toFixed(1)}, ${ESTATE.z.toFixed(1)})) - vec2(${(ESTATE.hw + HOLLOW_GROW - 14).toFixed(1)}, ${(ESTATE.hd + HOLLOW_GROW - 14).toFixed(1)});
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 14.0;
}
float tremorShape(vec2 xz) {
  return 1.0 - smoothstep(-10.0, 70.0, hollowSdf(xz));
}
`;

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

/** Default length of the sequence (seconds). */
export const DESTRUCTION_SECONDS = 40;

/** Fractions of the sequence at which each stage happens. */
export const TIMING = {
  /** Trembling begins at once and builds. */
  tremorPeak: 0.16,
  /** Fissures spread from under the dwelling outwards. */
  crackStart: 0.06,
  crackEnd: 0.34,
  /** The ground gives way and the dwelling sinks. */
  sinkStart: 0.22,
  sinkEnd: 0.84,
} as const;

const ramp = (a: number, b: number, t: number) => clamp01((t - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);

export function intactState(): DestructionState {
  return { phase: 'none', time: -1, progress: 0, tremor: 0, crack: 0, sink: 0, dust: 0, ruin: 0 };
}

export function aftermathState(): DestructionState {
  return { phase: 'done', time: -1, progress: 1, tremor: 0, crack: 1, sink: 1, dust: 0.12, ruin: 1 };
}

/** All destruction values `t` seconds into a sequence lasting `total` seconds. Pure. */
export function destructionAt(t: number, total = DESTRUCTION_SECONDS): DestructionState {
  if (t < 0) return intactState();
  if (t >= total) return aftermathState();
  const u = t / total;
  const crack = ease(ramp(TIMING.crackStart, TIMING.crackEnd, u));
  const sink = ease(ramp(TIMING.sinkStart, TIMING.sinkEnd, u));
  const tremor = ease(ramp(0, TIMING.tremorPeak, u)) * (1 - ease(ramp(TIMING.sinkEnd - 0.08, 0.92, u)));
  const dustUp = ease(ramp(TIMING.crackStart + 0.05, 0.5, u));
  const dustDown = ease(ramp(0.66, 1, u));
  const dust = dustUp * (1 - 0.82 * dustDown);
  let phase: DestructionPhase;
  if (u < TIMING.crackStart + 0.06) phase = 'tremor';
  else if (u < TIMING.sinkStart) phase = 'opening';
  else if (u < TIMING.sinkEnd) phase = 'sinking';
  else phase = 'settling';
  return { phase, time: t, progress: u, tremor, crack, sink, dust, ruin: sink };
}

export type DestructionListener = (phase: DestructionPhase) => void;

/**
 * Plays the timeline and exposes its live state. The App mirrors the state
 * into shared uniforms each frame; it is the only writer.
 */
export class DestructionController {
  private st: DestructionState = intactState();
  private total = DESTRUCTION_SECONDS;
  private playing = false;
  private t = 0;
  private readonly listeners = new Set<DestructionListener>();

  get state(): Readonly<DestructionState> {
    return this.st;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  /** True once the dwelling has been swallowed (sequence finished or aftermath shown). */
  get isAftermath(): boolean {
    return this.st.phase === 'done';
  }

  setIntact(): void {
    this.playing = false;
    this.set(intactState());
  }

  setAftermath(): void {
    this.playing = false;
    this.set(aftermathState());
  }

  play(seconds = DESTRUCTION_SECONDS): void {
    this.total = Math.max(8, seconds);
    this.t = 0;
    this.playing = true;
    this.set(destructionAt(0, this.total));
  }

  update(dt: number): void {
    if (!this.playing) return;
    this.t += dt;
    const next = destructionAt(this.t, this.total);
    if (this.t >= this.total) this.playing = false;
    this.set(next);
  }

  onPhase(cb: DestructionListener): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private set(s: DestructionState): void {
    const changed = s.phase !== this.st.phase;
    this.st = s;
    if (changed) for (const cb of [...this.listeners]) cb(s.phase);
  }
}

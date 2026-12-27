/**
 * The destruction sequence: its timeline and the final shape of the
 * overturned ground.
 *
 * The Quran says "We made its highest part its lowest" (ja'alna 'aliyaha
 * safilaha, 11:82, 15:74) and "rained upon it stones of baked clay" (11:82,
 * 15:74, 51:33), that "the Cry" overtook them at sunrise (15:73), and speaks of
 * "a fury from the sky" (29:34). It does not describe the physical mechanism.
 * The township is shown turned over whole, with the land it stands on (plate.ts).
 * Every shape, timing and effect below is an ARTISTIC VISUALISATION of those
 * words, not a claim about how the event happened.
 *
 * The final ground shape is baked into a height map that is used both by the
 * terrain shader (as a texture, sampled with the same bilinear scheme) and by
 * collision on the CPU, so the walker stands exactly on what is drawn.
 */
import { clamp01, smoothstep } from '../core/math';
import { createRng, fbm2, hash2 } from '../core/noise';
import type { DestructionPhase, DestructionState } from '../core/types';
import { randomTownPoint, townDistanceOnLand } from './layout';
import { PLATE_RISE } from './plate';

/** Square region covered by the ruin height map. */
export const RUIN_MAP = { minX: -300, minZ: -300, size: 600, res: 201 } as const;

/** Reach of the transient heaving of the ground beyond the middle of the township; it is shorter from north to south. */
export const DOME_RADIUS = 270;
const DOME_NARROW = 1.45;
/** Peak height of the transient heaving (metres). */
export const DOME_HEIGHT = 9;

const SLAB = 17;

/** Final (fully overturned) height offset relative to the standing ground. Deterministic. */
export function ruinShape(x: number, z: number): number {
  // Follows the township's own outline: `off` is the distance outside its wall, ragged.
  const off = townDistanceOnLand(x, z) + (fbm2(x / 38 + 2, z / 38, 3, 79) - 0.5) * 44;
  if (off > 90) return 0;
  const inner = 1 - smoothstep(-30, 32, off);
  const basin = -7.5 * Math.pow(smoothstep(0, 86, 6 - off), 1.2);
  const rim = 4.6 * Math.exp(-(((off - 20) / 22) ** 2)) * (0.55 + 0.9 * fbm2(x / 52, z / 52 + 7, 2, 80));
  // Upturned slabs of broken ground: uneven plates, each tilted its own way, split by clefts.
  const gx = x / SLAB + (fbm2(x / 31, z / 31, 2, 77) - 0.5) * 0.9;
  const gz = z / SLAB + (fbm2(x / 31 + 9, z / 31, 2, 78) - 0.5) * 0.9;
  let d1 = 9;
  let d2 = 9;
  let cx = 0;
  let cz = 0;
  let lx = 0;
  let lz = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const ix = Math.floor(gx) + i;
      const iz = Math.floor(gz) + j;
      const ox = gx - (ix + 0.15 + 0.7 * hash2(ix, iz, 401));
      const oz = gz - (iz + 0.15 + 0.7 * hash2(ix, iz, 402));
      const dd = Math.hypot(ox, oz);
      if (dd < d1) {
        d2 = d1;
        d1 = dd;
        cx = ix;
        cz = iz;
        lx = ox * SLAB;
        lz = oz * SLAB;
      } else if (dd < d2) d2 = dd;
    }
  }
  const hCell = (hash2(cx, cz, 101) - 0.5) * 5;
  const lean = hash2(cx, cz, 202) * Math.PI * 2;
  const steep = 0.12 + 0.62 * hash2(cx, cz, 303) ** 1.6;
  const slab = hCell + (lx * Math.cos(lean) + lz * Math.sin(lean)) * steep - 2.2 * (1 - smoothstep(0, 0.16, d2 - d1));
  const rough = (fbm2(x / 9, z / 9, 3, 71) - 0.5) * 1.6;
  const d = inner * (basin + slab * 0.85 + rough) + rim * (1 - 0.6 * inner);
  return d * (1 - smoothstep(54, 88, off));
}

/** 0..1 how scorched / ash-covered the ground is after the event. */
export function ruinAsh(x: number, z: number): number {
  const inner = 1 - smoothstep(-46, 62, townDistanceOnLand(x, z));
  return clamp01(inner * (0.55 + 0.6 * (fbm2(x / 23, z / 23, 3, 91) - 0.3)));
}

export interface RuinMap {
  res: number;
  /** RGBA float per texel: height offset, d/dx, d/dz, ash. Row-major, z rows. */
  data: Float32Array;
}

let ruinCache: RuinMap | null = null;

/** Bakes the final ground shape (height, gradient, ash) into a texel grid. */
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
      data[k * 4 + 3] = ruinAsh(minX + i * step, minZ + j * step);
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

/** Height offset of the overturned ground at (x, z), scaled by `ruin` (0..1). */
export function ruinHeight(x: number, z: number, ruin = 1): number {
  if (ruin <= 0) return 0;
  return sampleRuin(x, z, tmp4)[0] * ruin;
}

/** Transient heaving of the ground (0..1 shape; scaled by upheave × DOME_HEIGHT). */
export function domeShape(x: number, z: number): number {
  return 1 - smoothstep(0, DOME_RADIUS, Math.hypot(x, z * DOME_NARROW));
}

/** GLSL twin of sampleRuin / domeShape. Requires uniforms uRuinMap (sampler2D) and uRuinBounds (vec4). */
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
float domeShape(vec2 xz) {
  return 1.0 - smoothstep(0.0, ${DOME_RADIUS.toFixed(1)}, length(xz * vec2(1.0, ${DOME_NARROW.toFixed(2)})));
}
`;

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

/** Default length of the destruction sequence (seconds). */
export const DESTRUCTION_SECONDS = 54;

/**
 * Fractions of the sequence at which each stage happens. The order is that of
 * the verses: the Cry (15:73), then the overturning, then the stones (15:74).
 */
export const TIMING = {
  cry: 0.111,
  /** The land breaks around the township. */
  breakStart: 0.124,
  liftStart: 0.141,
  liftEnd: 0.417,
  turnStart: 0.315,
  /** It is let go, and falls. */
  fallStart: 0.546,
  /** Its lower edge strikes the ground; the rest comes down after it. */
  landed: 0.661,
  settleStart: 0.677,
  overturnEnd: 0.722,
  stonesStart: 0.69,
  stonesFull: 0.735,
  stonesFadeStart: 0.861,
  stonesEnd: 0.935,
} as const;

/** How far from lying flat it still is when its edge strikes (radians), and how high its middle is then (metres). */
const EDGE_ON = 0.1;
const EDGE_HIGH = 15;
/** Seconds the rest of it takes to come down after the edge. */
export const SLAM_SECONDS = 0.42;

const ramp = (a: number, b: number, t: number) => clamp01((t - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Starts and stops more gently still. */
const swell = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function intactState(): DestructionState {
  return { phase: 'none', time: -1, progress: 0, gather: 0, crySince: -1, upheave: 0, overturn: 0, lift: 0, turn: 0, pit: 0, looseSince: -1, landedSince: -1, stones: 0, dust: 0, ruin: 0 };
}

export function aftermathState(): DestructionState {
  return { ...intactState(), phase: 'done', progress: 1, gather: 0.22, overturn: 1, turn: Math.PI, dust: 0.3, ruin: 1 };
}

/** All destruction values `t` seconds into a sequence lasting `total` seconds. Pure. */
export function destructionAt(t: number, total = DESTRUCTION_SECONDS): DestructionState {
  if (t < 0) return intactState();
  if (t >= total) return aftermathState();
  const u = t / total;
  const T = TIMING;
  const cryT = T.cry * total;
  const since = (at: number): number => (u >= at ? t - at * total : -1);
  const struck = since(T.landed);
  const slam = clamp01(struck / SLAM_SECONDS);
  // Turned by force until it is let go; from then on it keeps the turn it had, as falling things do.
  const w = (0.068 * 54) / total;
  const turning = Math.max(0, Math.min(u, T.landed) - T.turnStart) * total;
  const early = (3 / 54) * total;
  const coast = w * (turning < early ? (turning * turning) / (2 * early) : turning - early / 2);
  const coastAll = w * ((T.landed - T.turnStart) * total - early / 2);
  const turn = (Math.PI - EDGE_ON - coastAll) * swell(ramp(T.turnStart, T.fallStart, u)) + coast + EDGE_ON * slam * slam;
  const settle = ease(ramp(T.settleStart, T.overturnEnd, u));
  let lift = PLATE_RISE * swell(ramp(T.liftStart, T.liftEnd, u));
  // It falls faster and faster under its own weight.
  lift -= (PLATE_RISE - EDGE_HIGH) * ramp(T.fallStart, T.landed, u) ** 2;
  if (struck >= 0) {
    // The rest slams down, crushing what is under it, and rebounds a little; then it sinks into its own pit.
    const after = Math.max(0, struck - SLAM_SECONDS);
    lift = slam < 1 ? EDGE_HIGH + (-5 - EDGE_HIGH) * slam * slam : -5 + 2.6 * Math.exp(-3.2 * after) * Math.sin(8.5 * after);
    lift -= 22 * settle;
  }
  const upheave = 0.45 * Math.sin(Math.PI * ramp(T.cry, T.liftStart + 0.03, u));
  const stones = ease(ramp(T.stonesStart, T.stonesFull, u)) * (1 - ease(ramp(T.stonesFadeStart, T.stonesEnd, u)));
  const dust = Math.max(0.34 * ease(ramp(T.cry, 0.3, u)), ease(ramp(T.landed, T.landed + 0.035, u))) * (1 - 0.7 * ease(ramp(0.78, 1, u)));
  const gather = ease(ramp(0, T.cry - 0.01, u)) * (1 - 0.78 * ease(ramp(0.86, 1, u)));
  let phase: DestructionPhase;
  if (u < T.cry) phase = 'gathering';
  else if (u < T.breakStart) phase = 'cry';
  else if (u < T.overturnEnd) phase = 'overturning';
  else if (u < T.stonesEnd) phase = 'stones';
  else phase = 'settling';
  return {
    phase,
    time: t,
    progress: u,
    gather,
    crySince: t >= cryT ? t - cryT : -1,
    upheave,
    overturn: ramp(T.breakStart, T.overturnEnd, u),
    lift,
    turn,
    pit: ease(ramp(T.breakStart, T.liftStart + 0.02, u)) * (1 - settle),
    looseSince: since(T.turnStart + (T.fallStart - T.turnStart) * 0.5),
    landedSince: struck,
    stones,
    dust,
    ruin: settle,
  };
}

export type DestructionListener = (phase: DestructionPhase) => void;

/**
 * Plays the destruction timeline and exposes its live state. The App mirrors
 * the state into shared uniforms each frame; it is the only writer.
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

  /** Length of the current sequence (seconds). */
  get length(): number {
    return this.total;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  /** True once the township lies in ruins (sequence finished or aftermath shown). */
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

/** Positions of scattered fallen stones on the aftermath ground (deterministic). */
export function fallenStonePlacements(count: number): Array<{ x: number; z: number; scale: number; rot: number }> {
  const rng = createRng(777);
  const out: Array<{ x: number; z: number; scale: number; rot: number }> = [];
  for (let i = 0; i < count; i++) {
    const [x, z] = randomTownPoint(rng, 48);
    out.push({ x, z, scale: 0.25 + rng() * rng() * 0.9, rot: rng() * Math.PI * 2 });
  }
  return out;
}

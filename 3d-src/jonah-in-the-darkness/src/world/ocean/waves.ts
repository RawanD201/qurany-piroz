/**
 * Gerstner wave model of the open sea, with a CPU twin of the GPU code so the
 * ship can ride exactly the waves that are drawn, the camera can tell whether
 * it is above or below the surface, and tests can check both.
 *
 * Sea level is y = 0. `scale` (0..1+) multiplies every amplitude: a long
 * swell at night, an almost calm sea at dawn (both artistic choices; the
 * Quran does not describe the state of the sea).
 */

export interface Wave {
  /** Direction of travel (normalised on load). */
  dirX: number;
  dirZ: number;
  /** Wavelength in metres. */
  length: number;
  /** Amplitude in metres at scale 1. */
  amp: number;
  /** Phase offset (radians). */
  phase: number;
}

export const GRAVITY = 9.81;
/** Overall crest sharpness (sum of Q·k·A stays below 1, so crests never loop). */
export const STEEPNESS = 0.55;

const RAW: Wave[] = [
  { dirX: 0.8, dirZ: 0.6, length: 92, amp: 0.55, phase: 0.0 },
  { dirX: 0.62, dirZ: 0.78, length: 61, amp: 0.34, phase: 1.3 },
  { dirX: 0.95, dirZ: -0.31, length: 39, amp: 0.21, phase: 2.1 },
  { dirX: 0.33, dirZ: 0.94, length: 24, amp: 0.13, phase: 4.0 },
  { dirX: 0.9, dirZ: 0.43, length: 15.3, amp: 0.075, phase: 0.7 },
  { dirX: -0.2, dirZ: 0.98, length: 10.7, amp: 0.05, phase: 5.2 },
  { dirX: 0.71, dirZ: -0.7, length: 7.1, amp: 0.03, phase: 3.3 },
  { dirX: 0.99, dirZ: 0.12, length: 4.9, amp: 0.018, phase: 1.9 },
];

export interface WaveConst {
  dx: number;
  dz: number;
  k: number;
  omega: number;
  amp: number;
  /** Horizontal displacement amplitude at scale 1 (Q·A). */
  qa: number;
  phase: number;
  length: number;
}

export const WAVES: readonly WaveConst[] = RAW.map((w) => {
  const len = Math.hypot(w.dirX, w.dirZ);
  const k = (2 * Math.PI) / w.length;
  return {
    dx: w.dirX / len,
    dz: w.dirZ / len,
    k,
    omega: Math.sqrt(GRAVITY * k),
    amp: w.amp,
    qa: Math.min(STEEPNESS / (k * RAW.length), 1.5 * w.amp),
    phase: w.phase,
    length: w.length,
  };
});

/** Total amplitude at scale 1 (for bounds). */
export const MAX_AMPLITUDE = WAVES.reduce((s, w) => s + w.amp, 0);

/** Displacement of the surface point that rests at (x, z). Writes [dx, dy, dz]. */
export function gerstner(x: number, z: number, t: number, scale: number, out: [number, number, number]): [number, number, number] {
  let ox = 0;
  let oy = 0;
  let oz = 0;
  for (const w of WAVES) {
    const th = w.k * (w.dx * x + w.dz * z) - w.omega * t + w.phase;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const q = w.qa * scale;
    ox += q * w.dx * c;
    oz += q * w.dz * c;
    oy += w.amp * scale * s;
  }
  out[0] = ox;
  out[1] = oy;
  out[2] = oz;
  return out;
}

const tmp: [number, number, number] = [0, 0, 0];

/**
 * Height of the water surface above the world point (x, z). The Gerstner
 * surface moves points sideways, so the rest position is found by a short
 * fixed-point iteration.
 */
export function waveHeight(x: number, z: number, t: number, scale: number): number {
  if (scale <= 0) return 0;
  let px = x;
  let pz = z;
  for (let i = 0; i < 3; i++) {
    gerstner(px, pz, t, scale, tmp);
    px = x - tmp[0];
    pz = z - tmp[2];
  }
  return gerstner(px, pz, t, scale, tmp)[1];
}

const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

/**
 * GLSL twin of gerstner(): `void gerstnerWaves(vec2 p, float t, float scale,
 * float dist, out vec3 disp, out vec3 normal, out float jac)`. Waves shorter
 * than the grid can resolve at `dist` metres from the camera fade out.
 */
export const GLSL_WAVES = /* glsl */ `
const int WAVE_COUNT = ${WAVES.length};
const vec4 WAVE_A[${WAVES.length}] = vec4[${WAVES.length}](
  ${WAVES.map((w) => `vec4(${f(w.dx)}, ${f(w.dz)}, ${f(w.k)}, ${f(w.omega)})`).join(',\n  ')}
);
const vec4 WAVE_B[${WAVES.length}] = vec4[${WAVES.length}](
  ${WAVES.map((w) => `vec4(${f(w.amp)}, ${f(w.qa)}, ${f(w.phase)}, ${f(w.length)})`).join(',\n  ')}
);
void gerstnerWaves(vec2 p, float t, float scale, float dist, out vec3 disp, out vec3 normal, out float jac) {
  disp = vec3(0.0);
  vec3 n = vec3(0.0, 1.0, 0.0);
  float j = 1.0;
  for (int i = 0; i < WAVE_COUNT; i++) {
    vec4 a = WAVE_A[i];
    vec4 b = WAVE_B[i];
    float fade = 1.0 - smoothstep(b.w * 7.0, b.w * 20.0, dist);
    if (fade <= 0.0) continue;
    float amp = b.x * scale * fade;
    float qa = b.y * scale * fade;
    float th = a.z * dot(a.xy, p) - a.w * t + b.z;
    float c = cos(th);
    float s = sin(th);
    disp.x += qa * a.x * c;
    disp.z += qa * a.y * c;
    disp.y += amp * s;
    float wa = a.z * amp;
    n.x -= a.x * wa * c;
    n.z -= a.y * wa * c;
    n.y -= a.z * qa * s;
    j -= a.z * qa * s;
  }
  normal = normalize(n);
  jac = j;
}
`;

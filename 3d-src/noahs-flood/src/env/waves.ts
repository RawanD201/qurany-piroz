/**
 * Shared wave model. The GPU water shader (env/water.ts) MUST use exactly the
 * same components and formula for the vertical displacement so the ark and
 * camera ride the visible swell:
 *
 *   k     = 2π / wavelength
 *   ω     = sqrt(9.81 · k)                     (deep-water dispersion)
 *   θ     = k · (dir · (x, z)) − ω · time + phase
 *   y    += amplitude · waves · sin(θ)
 *
 * The shader may add horizontal Gerstner displacement (steepness · A · dir · cos θ)
 * and high-frequency normal detail, but not extra vertical displacement beyond
 * small ripples (< 0.15 m).
 *
 * At waves = 1 the swell reaches ~5–6 m amplitude: "waves like mountains"
 * (Quran 11:42) rendered within what a real-time ocean can show convincingly.
 */

export interface WaveComponent {
  /** Unit direction of travel in XZ. */
  readonly dirX: number;
  readonly dirZ: number;
  readonly wavelength: number;
  /** Amplitude in metres at waves = 1. */
  readonly amplitude: number;
  /** How far the shader draws the water toward the crests, in amplitudes: 1 is a true trochoidal wave, sharp above and broad below. */
  readonly steepness: number;
  readonly phase: number;
}

function comp(dx: number, dz: number, wavelength: number, amplitude: number, steepness: number, phase: number): WaveComponent {
  const len = Math.hypot(dx, dz);
  return { dirX: dx / len, dirZ: dz / len, wavelength, amplitude, steepness, phase };
}

export const WAVE_SET: readonly WaveComponent[] = [
  comp(0.8, -0.6, 150, 2.4, 1.25, 0.0),
  comp(0.95, 0.3, 96, 1.5, 1.25, 1.3),
  comp(0.4, -0.92, 61, 0.9, 1.15, 2.1),
  comp(-0.3, -0.95, 35, 0.45, 1.0, 0.7),
  comp(0.99, -0.1, 21, 0.24, 0.9, 4.0),
  comp(-0.7, 0.7, 13, 0.11, 0.8, 2.6),
];

export const WAVE_COUNT = WAVE_SET.length;

const K: number[] = WAVE_SET.map((w) => (2 * Math.PI) / w.wavelength);
const OMEGA: number[] = K.map((k) => Math.sqrt(9.81 * k));

/** Wave number k for component i (exported for the shader uniforms). */
export function waveK(i: number): number {
  return K[i];
}

/** Angular frequency ω for component i. */
export function waveOmega(i: number): number {
  return OMEGA[i];
}

/** Vertical wave displacement (metres, relative to the mean water level). */
export function waveHeightAt(x: number, z: number, time: number, waves: number): number {
  if (waves <= 0) return 0;
  let y = 0;
  for (let i = 0; i < WAVE_COUNT; i++) {
    const w = WAVE_SET[i];
    const theta = K[i] * (w.dirX * x + w.dirZ * z) - OMEGA[i] * time + w.phase;
    y += w.amplitude * Math.sin(theta);
  }
  return y * waves;
}

/** Packs the wave set into flat arrays for shader uniforms: [dirX, dirZ, k, omega] and [amplitude, steepness, phase, 0]. */
export function packWaveUniforms(): { a: number[]; b: number[] } {
  const a: number[] = [];
  const b: number[] = [];
  for (let i = 0; i < WAVE_COUNT; i++) {
    const w = WAVE_SET[i];
    a.push(w.dirX, w.dirZ, K[i], OMEGA[i]);
    b.push(w.amplitude, w.steepness, w.phase, 0);
  }
  return { a, b };
}

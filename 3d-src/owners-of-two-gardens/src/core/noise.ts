/**
 * Deterministic value noise used for procedural terrain, prop placement and
 * coastline shapes. The GLSL twin lives in src/world/shaders/chunks.ts
 * (GLSL_NOISE) but they are NOT required to match bit-for-bit: the CPU noise
 * shapes geometry, the GPU noise only adds surface detail.
 */

/** Integer hash -> [0, 1). */
export function hash2(ix: number, iy: number, seed = 0): number {
  let h = (ix | 0) * 374761393 + (iy | 0) * 668265263 + (seed | 0) * 1442695041;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

/** Smooth 2D value noise in [0, 1). */
export function valueNoise2(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/** Fractal value noise in approximately [0, 1). */
export function fbm2(x: number, y: number, octaves = 5, seed = 0): number {
  let amp = 0.5;
  let sum = 0;
  let norm = 0;
  let px = x;
  let py = y;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2(px, py, seed + i * 17);
    norm += amp;
    px = px * 2.03 + 17.1;
    py = py * 2.03 + 9.2;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Ridged fractal noise in [0, 1): sharp crests, useful for hills and mountains. */
export function ridged2(x: number, y: number, octaves = 5, seed = 0): number {
  let amp = 0.5;
  let sum = 0;
  let norm = 0;
  let px = x;
  let py = y;
  let weight = 1;
  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(valueNoise2(px, py, seed + i * 31) * 2 - 1);
    n *= n * weight;
    weight = Math.min(1, Math.max(0, n * 1.6));
    sum += amp * n;
    norm += amp;
    px = px * 2.11 + 3.7;
    py = py * 2.11 + 1.3;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Seeded pseudo-random generator (mulberry32) for reproducible scattering. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

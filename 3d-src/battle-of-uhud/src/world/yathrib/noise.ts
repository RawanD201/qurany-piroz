/**
 * Seeded 2D simplex noise and fractal helpers.
 * Based on Stefan Gustavson's public-domain simplex noise algorithm.
 * Deterministic: the same seed always yields the same world.
 */

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;
const GRAD: ReadonlyArray<readonly [number, number]> = [
  [1, 1], [-1, 1], [1, -1], [-1, -1],
  [1, 0], [-1, 0], [0, 1], [0, -1],
];

/** Deterministic PRNG (mulberry32). Returns a function producing floats in [0, 1). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Noise {
  private readonly perm = new Uint8Array(512);

  constructor(seed = 1) {
    const rand = mulberry32(seed);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = p[i];
      p[i] = p[j];
      p[j] = t;
    }
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
  }

  /** Simplex noise in roughly [-1, 1]. */
  noise(xin: number, yin: number): number {
    const perm = this.perm;
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);
    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;
    const ii = i & 255;
    const jj = j & 255;

    let n0 = 0;
    let n1 = 0;
    let n2 = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) {
      const g = GRAD[perm[ii + perm[jj]] & 7];
      t0 *= t0;
      n0 = t0 * t0 * (g[0] * x0 + g[1] * y0);
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) {
      const g = GRAD[perm[ii + i1 + perm[jj + j1]] & 7];
      t1 *= t1;
      n1 = t1 * t1 * (g[0] * x1 + g[1] * y1);
    }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) {
      const g = GRAD[perm[ii + 1 + perm[jj + 1]] & 7];
      t2 *= t2;
      n2 = t2 * t2 * (g[0] * x2 + g[1] * y2);
    }
    return 70 * (n0 + n1 + n2);
  }

  /** Ridges with rounded crests, in about [0, 1]: the broad shape of hills. */
  crests(x: number, y: number, octaves = 3, gain = 0.42): number {
    let amp = 1;
    let sum = 0;
    let norm = 0;
    let px = x + this.noise(x * 0.6 + 5.2, y * 0.6 - 1.3) * 0.22;
    let py = y + this.noise(x * 0.6 - 8.1, y * 0.6 + 3.7) * 0.22;
    for (let o = 0; o < octaves; o++) {
      const v = this.noise(px, py);
      const r = 1.06 - Math.sqrt(v * v + 0.03);
      sum += amp * r * r;
      norm += amp;
      amp *= gain;
      // Turn each octave so the ridges never line up with a grid.
      const nx = (px * 0.8 - py * 0.6) * 2.03 + 3.1;
      py = (px * 0.6 + py * 0.8) * 2.03 - 1.7;
      px = nx;
    }
    return sum / norm;
  }

  private readonly gully: [number, number, number] = [0, 0, 0];

  /**
   * Furrows running along (dx, dy), a unit vector pointing downhill: writes the
   * height (-1 in the gully, 1 on the spur) and its slope. One furrow per cell.
   */
  private furrow(x: number, y: number, dx: number, dy: number): void {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let h = 0;
    let s = 0;
    let wt = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const k = this.perm[((xi + i) & 255) + this.perm[(yi + j) & 255]];
        const ox = xi + i + 0.5 + (k / 255 - 0.5) * 0.7 - x;
        const oy = yi + j + 0.5 + (this.perm[k + 7] / 255 - 0.5) * 0.7 - y;
        const w = Math.max(0, 1 - (ox * ox + oy * oy) * 0.44);
        const ww = w * w * w;
        const across = (ox * -dy + oy * dx) * Math.PI * 2;
        h += Math.cos(across) * ww;
        s += Math.sin(across) * ww;
        wt += ww;
      }
    }
    const g = this.gully;
    g[0] = h / wt;
    // Slope across the furrow, turned back into x and y.
    g[1] = (s / wt) * -dy;
    g[2] = (s / wt) * dx;
  }

  /**
   * Height to add (metres) where water has cut a slope. (gx, gy) is the slope of the
   * uncut ground; every finer set of gullies also drains into the ones before it.
   */
  erosion(x: number, y: number, gx: number, gy: number, wavelength: number, octaves: number): number {
    const steep = Math.hypot(gx, gy);
    if (steep < 0.02) return 0;
    let sum = 0;
    let sx = gx;
    let sy = gy;
    let wave = wavelength;
    // Flat ground and shelves keep their shape; steep faces are cut deepest.
    const cut = Math.min(1, (steep - 0.02) / 0.4);
    for (let o = 0; o < octaves; o++) {
      const l = Math.hypot(sx, sy) || 1;
      this.furrow(x / wave + o * 17.3, y / wave - o * 9.1, -sx / l, -sy / l);
      const amp = wave * (0.056 - o * 0.007) * cut;
      sum += this.gully[0] * amp;
      const turn = (amp / wave) * 6.28 * 0.8;
      sx += this.gully[1] * turn;
      sy += this.gully[2] * turn;
      wave *= 0.46;
    }
    return sum;
  }

  /** Fractal Brownian motion, normalised to roughly [-1, 1]. */
  fbm(x: number, y: number, octaves = 4, lacunarity = 2, gain = 0.5): number {
    let amp = 1;
    let freq = 1;
    let sum = 0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * this.noise(x * freq, y * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  }

  /** Ridged fractal noise in [0, 1] (sharp crests — good for hills and rock). */
  ridged(x: number, y: number, octaves = 4, lacunarity = 2, gain = 0.5): number {
    let amp = 0.5;
    let freq = 1;
    let sum = 0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      const n = 1 - Math.abs(this.noise(x * freq, y * freq));
      sum += amp * n * n;
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  }
}

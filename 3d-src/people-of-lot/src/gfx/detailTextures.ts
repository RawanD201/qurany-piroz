/**
 * Small tileable detail textures generated once at load and shared by the
 * terrain, water, sky and building shaders. Everything is procedural (no image
 * files) and deterministic.
 *
 *   noise  — R, G: soft fractal noise · B: cell distance · A: fine grain
 *   ground — RG: surface normal · B: height · A: pebble mask
 *   rock   — RG: surface normal · B: height · A: 1 = open face, 0 = crack
 *   water  — RG: ripple normal · B: lacy foam pattern · A: ripple height
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, UnsignedByteType } from 'three';
import { clamp01, smoothstep } from '../core/math';
import { createRng } from '../core/noise';

export interface DetailTextures {
  noise: DataTexture;
  ground: DataTexture;
  rock: DataTexture;
  water: DataTexture;
}

const TAU = Math.PI * 2;

/** Tileable gradient noise over a lattice that repeats every `period` cells (~[-1, 1]). */
class TileNoise {
  private readonly gx = new Float32Array(4096);
  private readonly gy = new Float32Array(4096);

  constructor(seed: number) {
    const rand = createRng(seed);
    for (let i = 0; i < 4096; i++) {
      const a = rand() * TAU;
      this.gx[i] = Math.cos(a);
      this.gy[i] = Math.sin(a);
    }
  }

  at(x: number, y: number, period: number, periodY = period): number {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const x0 = ((xi % period) + period) % period;
    const y0 = ((yi % periodY) + periodY) % periodY;
    const x1 = (x0 + 1) % period;
    const y1 = (y0 + 1) % periodY;
    const g = (ix: number, iy: number, dx: number, dy: number): number => {
      const k = (ix * 73 + iy * 1579 + period * 31) & 4095;
      return this.gx[k] * dx + this.gy[k] * dy;
    };
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const a = g(x0, y0, fx, fy);
    const b = g(x1, y0, fx - 1, fy);
    const c = g(x0, y1, fx, fy - 1);
    const d = g(x1, y1, fx - 1, fy - 1);
    return (a + (b - a) * u + (c - a + (a - b - c + d) * u) * v) * 1.5;
  }

  fbm(u: number, v: number, period: number, octaves: number, gain = 0.5): number {
    let sum = 0;
    let amp = 1;
    let norm = 0;
    let p = period;
    for (let o = 0; o < octaves; o++) {
      sum += amp * this.at(u * p, v * p, p);
      norm += amp;
      amp *= gain;
      p *= 2;
    }
    return sum / norm;
  }
}

/** Tileable cellular noise: writes [nearest, second nearest] distances (in cells). */
class TileCells {
  private readonly px: Float32Array;
  private readonly py: Float32Array;
  private readonly faces: Float32Array;
  readonly out: [number, number] = [0, 0];

  constructor(private readonly n: number, seed: number) {
    const rand = createRng(seed);
    this.px = new Float32Array(n * n);
    this.py = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) {
      this.px[i] = rand();
      this.py[i] = rand();
    }
    this.faces = new Float32Array(n * n * 3);
    for (let i = 0; i < this.faces.length; i++) this.faces[i] = rand() * 2 - 1;
  }

  /**
   * Broken stone: every cell is a flat face, set at its own depth and tilt. Returns
   * its height (about -1..1); `out` still holds the distances, for the cracks between.
   */
  face(u: number, v: number): number {
    const n = this.n;
    const x = u * n;
    const y = v * n;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let f1 = 9;
    let f2 = 9;
    let best = 0;
    let bx = 0;
    let by = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const k = ((((yi + j) % n) + n) % n) * n + ((((xi + i) % n) + n) % n);
        const dx = xi + i + this.px[k] - x;
        const dy = yi + j + this.py[k] - y;
        // Blocky rather than round: faces meet along straighter, squarer edges.
        const d = Math.max(Math.abs(dx), Math.abs(dy)) * 0.6 + Math.hypot(dx, dy) * 0.4;
        if (d < f1) {
          f2 = f1;
          f1 = d;
          best = k;
          bx = dx;
          by = dy;
        } else if (d < f2) f2 = d;
      }
    }
    this.out[0] = f1;
    this.out[1] = f2;
    const t = this.faces;
    return t[best * 3] * 0.5 + (t[best * 3 + 1] * bx + t[best * 3 + 2] * by) * 0.9;
  }

  at(u: number, v: number): [number, number] {
    const n = this.n;
    const x = u * n;
    const y = v * n;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let f1 = 9;
    let f2 = 9;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (((xi + i) % n) + n) % n;
        const cy = (((yi + j) % n) + n) % n;
        const k = cy * n + cx;
        const dx = xi + i + this.px[k] - x;
        const dy = yi + j + this.py[k] - y;
        const d = dx * dx + dy * dy;
        if (d < f1) {
          f2 = f1;
          f1 = d;
        } else if (d < f2) f2 = d;
      }
    }
    this.out[0] = Math.sqrt(f1);
    this.out[1] = Math.sqrt(f2);
    return this.out;
  }
}

function toTexture(data: Uint8Array, size: number, anisotropy: number): DataTexture {
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

const byte = (v: number): number => Math.round(clamp01(v) * 255);

/** Packs a height field's normal (RG), the height (B) and an extra channel (A). */
function packHeight(size: number, height: Float32Array, blue: Float32Array, alpha: Float32Array, strength: number): Uint8Array {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const yu = ((y + 1) % size) * size;
    const yd = ((y + size - 1) % size) * size;
    for (let x = 0; x < size; x++) {
      const xr = (x + 1) % size;
      const xl = (x + size - 1) % size;
      const nx = (height[y * size + xl] - height[y * size + xr]) * strength;
      const ny = (height[yd + x] - height[yu + x]) * strength;
      const l = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const k = (y * size + x) * 4;
      data[k] = byte(nx * l * 0.5 + 0.5);
      data[k + 1] = byte(ny * l * 0.5 + 0.5);
      data[k + 2] = byte(blue[y * size + x]);
      data[k + 3] = byte(alpha[y * size + x]);
    }
  }
  return data;
}

export function createDetailTextures(size = 256): DetailTextures {
  const N = size * size;
  const na = new TileNoise(101);
  const nb = new TileNoise(202);
  const cells8 = new TileCells(8, 303);
  const cells18 = new TileCells(18, 404);

  // --- noise
  const noise = new Uint8Array(N * 4);
  for (let y = 0, k = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++, k += 4) {
      const u = x / size;
      noise[k] = byte(na.fbm(u, v, 4, 5, 0.55) * 0.85 + 0.5);
      noise[k + 1] = byte(nb.fbm(u, v, 6, 5, 0.55) * 0.85 + 0.5);
      noise[k + 2] = byte(cells8.at(u, v)[0]);
      noise[k + 3] = byte(nb.fbm(u, v, 32, 3, 0.6) * 0.8 + 0.5);
    }
  }

  // --- ground: clods, grit and small stones
  const lumpy = new TileCells(15, 505);
  const h = new Float32Array(N);
  const b = new Float32Array(N);
  const a = new Float32Array(N);
  for (let y = 0, k = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++, k++) {
      const u = x / size;
      const soft = na.fbm(u, v, 6, 5, 0.62);
      const [f1] = cells18.at(u + soft * 0.01, v);
      const stone = 1 - smoothstep(0.1, 0.27, f1 + nb.at(u * 24, v * 24, 24) * 0.12);
      const keep = nb.at(u * 9 + 3.3, v * 9, 9) > 0.12 ? 1 : 0;
      const s = stone * keep;
      const grit = nb.fbm(u + 0.4, v, 40, 3, 0.7);
      const clod = lumpy.face(u + soft * 0.02, v + soft * 0.02);
      const gap = smoothstep(0.0, 0.16, lumpy.out[1] - lumpy.out[0]);
      h[k] = soft * 0.42 + s * 0.4 + grit * 0.2 + clod * 0.1 + gap * 0.06;
      b[k] = clamp01(0.5 + soft * 0.42 + grit * 0.42 + clod * 0.1 - (1 - gap) * 0.14);
      a[k] = s;
    }
  }
  const ground = packHeight(size, h, b, a, 5.5);

  // --- rock: blocks split along beds and joints, down to chips, roughened by weather
  const blocks = new TileCells(5, 909);
  const lumps = new TileCells(11, 910);
  const chips = new TileCells(29, 911);
  for (let y = 0, k = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++, k++) {
      const u = x / size;
      const wx = u + na.fbm(u, v, 6, 4) * 0.035;
      const wy = v + nb.fbm(u, v, 6, 4) * 0.03;
      const rough = na.fbm(wx, wy, 8, 5, 0.62);
      const fa = blocks.face(wx, wy);
      const ca = smoothstep(0.0, 0.07, blocks.out[1] - blocks.out[0] + rough * 0.03);
      const fb = lumps.face(wx + 0.37, wy + 0.11);
      const cb = smoothstep(0.0, 0.1, lumps.out[1] - lumps.out[0] + rough * 0.05);
      const fc = chips.face(wx, wy + 0.23);
      // Not every joint has opened.
      const opened = smoothstep(-0.25, 0.2, nb.at(u * 4 + 0.6, v * 4, 4));
      const crack = Math.min(1 - (1 - ca) * (0.35 + 0.65 * opened), 1 - (1 - cb) * 0.6 * opened);
      h[k] = fa * 0.42 + fb * 0.24 + fc * 0.07 + rough * 0.3 + crack * 0.14;
      b[k] = clamp01(0.5 + fa * 0.16 + fb * 0.13 + fc * 0.08 + rough * 0.42 - (1 - crack) * 0.12);
      a[k] = crack;
    }
  }
  const rock = packHeight(size, h, b, a, 6);

  // --- water: ripples (directional sine sum, sharpened) and lacy foam
  {
    const rand = createRng(606);
    const waves: Array<[number, number, number, number]> = [];
    for (let i = 0; i < 40; i++) {
      const ang = (rand() - 0.5) * 4.6 + 0.6;
      const f = 2 + Math.pow(rand(), 1.4) * 17;
      const kx = Math.round(Math.cos(ang) * f);
      const ky = Math.round(Math.sin(ang) * f);
      const len = Math.hypot(kx, ky) || 1;
      waves.push([kx * TAU, ky * TAU, rand() * TAU, 1 / Math.pow(len, 1.05)]);
    }
    const foamA = new TileCells(7, 707);
    const foamB = new TileCells(17, 808);
    for (let y = 0, k = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++, k++) {
        const u = x / size;
        let s = 0;
        for (const [kx, ky, ph, amp] of waves) {
          const w = Math.sin(kx * u + ky * v + ph);
          s += amp * (w * 0.55 + (1 - Math.abs(w)) * 0.6 - 0.22);
        }
        h[k] = s * 0.4;
        const wx = u + na.at(u * 8, v * 8, 8) * 0.045;
        const wy = v + nb.at(u * 8, v * 8, 8) * 0.045;
        const [p1, p2] = foamA.at(wx, wy);
        const web1 = 1 - smoothstep(0.02, 0.3, p2 - p1);
        const [q1, q2] = foamB.at(wx, wy);
        const web2 = 1 - smoothstep(0.02, 0.42, q2 - q1);
        const patchy = na.fbm(u, v, 5, 4, 0.55) * 0.5 + 0.5;
        b[k] = clamp01(web1 * 0.5 + web2 * 0.34 + (patchy - 0.35) * 0.55);
        a[k] = s * 0.25 + 0.5;
      }
    }
  }
  const water = packHeight(size, h, b, a, 6);

  return {
    noise: toTexture(noise, size, 2),
    ground: toTexture(ground, size, 8),
    rock: toTexture(rock, size, 8),
    water: toTexture(water, size, 8),
  };
}

export function disposeDetailTextures(t: DetailTextures): void {
  t.noise.dispose();
  t.ground.dispose();
  t.rock.dispose();
  t.water.dispose();
}

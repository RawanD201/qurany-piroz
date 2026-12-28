// Helpers shared by the painted textures (textures.ts, masa-textures.ts, facade-textures.ts): seeded
// noise, canvases, and the detail maps derived from a height field.

// ---- seeded, tileable value noise --------------------------------------------------------

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Value noise on a lattice with the given period, so it repeats exactly across [0, 1). */
class TileNoise {
  private readonly values: Float32Array;

  constructor(
    private readonly period: number,
    seed: number
  ) {
    const random = mulberry32(seed);
    this.values = new Float32Array(period * period);
    for (let i = 0; i < this.values.length; i++) this.values[i] = random();
  }

  sample(u: number, v: number): number {
    const p = this.period;
    const x = u * p;
    const y = v * p;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    let fx = x - ix;
    let fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const x0 = ((ix % p) + p) % p;
    const y0 = ((iy % p) + p) % p;
    const x1 = (x0 + 1) % p;
    const y1 = (y0 + 1) % p;
    const a = this.values[y0 * p + x0];
    const b = this.values[y0 * p + x1];
    const c = this.values[y1 * p + x0];
    const d = this.values[y1 * p + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
}

export class Fbm {
  private readonly octaves: TileNoise[];
  private readonly norm: number;

  constructor(basePeriod: number, count: number, seed: number) {
    this.octaves = [];
    let norm = 0;
    for (let i = 0; i < count; i++) {
      this.octaves.push(new TileNoise(basePeriod << i, seed + i * 101));
      norm += 1 / (1 << i);
    }
    this.norm = norm;
  }

  sample(u: number, v: number): number {
    let sum = 0;
    for (let i = 0; i < this.octaves.length; i++) sum += this.octaves[i].sample(u, v) / (1 << i);
    return sum / this.norm;
  }
}

/** Deterministic pseudo-random value for an integer cell. */
export function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const TAU = Math.PI * 2;

// ---- canvas helpers ------------------------------------------------------------------------

export function makeCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas unavailable');
  return { canvas, ctx };
}

/** A canvas from interleaved RGB bytes. */
export function rgbCanvas(width: number, height: number, rgb: Uint8ClampedArray): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
    image.data[j] = rgb[i];
    image.data[j + 1] = rgb[i + 1];
    image.data[j + 2] = rgb[i + 2];
    image.data[j + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Red channel of a canvas as 0–1 values. */
export function readChannel(canvas: HTMLCanvasElement): Float32Array {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas unavailable');
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const out = new Float32Array(canvas.width * canvas.height);
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4] / 255;
  return out;
}

/**
 * A tangent-space normal map (OpenGL convention, +Y up) from a height field. Sampling wraps,
 * so tileable heights give tileable normals.
 */
export function normalCanvas(height: Float32Array, width: number, h: number, strength: number): HTMLCanvasElement {
  const rgb = new Uint8ClampedArray(width * h * 3);
  for (let y = 0; y < h; y++) {
    const up = ((y - 1 + h) % h) * width;
    const down = ((y + 1) % h) * width;
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const left = (x - 1 + width) % width;
      const right = (x + 1) % width;
      const dx = (height[row + right] - height[row + left]) * strength;
      // Canvas rows run downwards while texture v runs upwards, hence the sign.
      const dy = (height[down + x] - height[up + x]) * strength;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (row + x) * 3;
      rgb[i] = (-dx * inv * 0.5 + 0.5) * 255;
      rgb[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
      rgb[i + 2] = (inv * 0.5 + 0.5) * 255;
    }
  }
  return rgbCanvas(width, h, rgb);
}

/** Roughness in green and metalness in blue, as three.js reads them. */
export function surfaceCanvas(width: number, h: number, roughness: Float32Array, metalness?: Float32Array): HTMLCanvasElement {
  const rgb = new Uint8ClampedArray(width * h * 3);
  for (let i = 0; i < roughness.length; i++) {
    rgb[i * 3] = 255;
    rgb[i * 3 + 1] = roughness[i] * 255;
    rgb[i * 3 + 2] = metalness ? metalness[i] * 255 : 0;
  }
  return rgbCanvas(width, h, rgb);
}

/** Scales a canvas up (smoothly) for the colour map; the detail maps stay at base size. */
export function upscale(source: HTMLCanvasElement, width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (source.width === width && source.height === height) {
    const ctx = source.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    return { canvas: source, ctx };
  }
  const out = makeCanvas(width, height);
  out.ctx.imageSmoothingEnabled = true;
  out.ctx.drawImage(source, 0, 0, width, height);
  return out;
}

export interface Painted {
  color: HTMLCanvasElement;
  normal?: HTMLCanvasElement;
  surface?: HTMLCanvasElement;
  hasMetal?: boolean;
  emissive?: HTMLCanvasElement;
  normalStrength: number;
}

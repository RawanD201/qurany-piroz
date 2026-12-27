/**
 * One small atlas for all foliage, drawn at load:
 *   lower left  — a broad-leaved sprig (trees)
 *   lower right — a small-leaved sprig (shrubs)
 *   middle      — a palm frond, its stem along u
 *   top         — bark (opaque)
 * RGB is a light grey-green shading that vertex colours tint; A is coverage.
 */
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';
import { clamp01 } from '../core/math';
import { createRng } from '../core/noise';
import { worldNoise } from '../core/simplex';

/** UV rectangles [u0, v0, u1, v1]. */
export const LEAF_UV = {
  broad: [0.004, 0.004, 0.496, 0.496],
  small: [0.504, 0.004, 0.996, 0.496],
  frond: [0.004, 0.51, 0.996, 0.8],
  bark: [0.004, 0.84, 0.996, 0.98],
} as const;

export function createLeafTexture(size = 512): DataTexture {
  const S = size;
  const data = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) data.set([168, 172, 140, 0], i * 4);
  const rand = createRng(5150);

  const put = (x: number, y: number, shade: number, a: number): void => {
    if (a <= 0 || x < 0 || y < 0 || x >= S || y >= S) return;
    const k = (y * S + x) * 4;
    const old = data[k + 3] / 255;
    const mix = Math.max(a, old) <= 0 ? 0 : a / Math.max(a, old * (1 - a) + a);
    const c = [shade * 1.0, shade * 1.02, shade * 0.86];
    for (let j = 0; j < 3; j++) data[k + j] = Math.round(data[k + j] * (1 - mix) + clamp01(c[j]) * 255 * mix);
    data[k + 3] = Math.round(clamp01(old + a * (1 - old)) * 255);
  };

  /** A pointed leaf from (x, y) in direction `ang`; clipped to the box. */
  const leaf = (x: number, y: number, ang: number, len: number, wid: number, shade: number, box: readonly number[]): void => {
    const cx = Math.cos(ang);
    const cy = Math.sin(ang);
    const x0 = Math.max(box[0], Math.floor(Math.min(x, x + cx * len) - wid - 1));
    const x1 = Math.min(box[2], Math.ceil(Math.max(x, x + cx * len) + wid + 1));
    const y0 = Math.max(box[1], Math.floor(Math.min(y, y + cy * len) - wid - 1));
    const y1 = Math.min(box[3], Math.ceil(Math.max(y, y + cy * len) + wid + 1));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const t = ((px - x) * cx + (py - y) * cy) / len;
        if (t < 0 || t > 1) continue;
        const s = (py - y) * cx - (px - x) * cy;
        const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)), 0.75);
        const a = clamp01(w - Math.abs(s) + 0.5);
        if (a <= 0) continue;
        const rib = Math.exp(-Math.abs(s) * 1.3) * 0.12;
        put(px, py, shade * (0.88 + t * 0.16 + (s > 0 ? 0.05 : -0.05)) + rib, a);
      }
    }
  };

  const sprig = (uv: readonly number[], count: number, len: number, wid: number): void => {
    const box = [uv[0] * S, uv[1] * S, uv[2] * S, uv[3] * S].map(Math.round);
    const mx = (box[0] + box[2]) / 2;
    const my = (box[1] + box[3]) / 2;
    const R = (box[2] - box[0]) / 2;
    for (let i = 0; i < count; i++) {
      // Outer leaves first, so the middle of the sprig lies on top.
      const r = Math.sqrt(1 - i / count) * (R - len * 0.72);
      const a = rand() * Math.PI * 2;
      leaf(mx + Math.cos(a) * r, my + Math.sin(a) * r, a + (rand() - 0.5) * 2.2, len * (0.75 + rand() * 0.45), wid * (0.8 + rand() * 0.4), 0.5 + rand() * 0.42, box);
    }
  };
  sprig(LEAF_UV.broad, 150, S * 0.066, S * 0.0135);
  sprig(LEAF_UV.small, 260, S * 0.036, S * 0.0072);

  {
    const [u0, v0, u1, v1] = LEAF_UV.frond;
    const box = [u0 * S, v0 * S, u1 * S, v1 * S].map(Math.round);
    const y = (box[1] + box[3]) / 2;
    const half = (box[3] - box[1]) / 2;
    const L = box[2] - box[0];
    const n = 74;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const reach = half * (0.35 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.22)));
      for (const s of [1, -1]) {
        const ang = s * (0.95 - t * 0.55 + (rand() - 0.5) * 0.12);
        leaf(box[0] + L * (0.05 + t * 0.9), y, ang, reach / Math.max(0.45, Math.abs(Math.sin(ang))), S * 0.0046, 0.6 + rand() * 0.3, box);
      }
    }
    for (let x = box[0]; x < box[2]; x++) {
      const w = 2.4 * (1 - (x - box[0]) / L) + 0.7;
      for (let k = -3; k <= 3; k++) put(x, Math.round(y + k), 0.92, clamp01(w - Math.abs(k) + 0.5));
    }
  }

  {
    const y0 = Math.round(0.82 * S);
    for (let y = y0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const n = worldNoise.noise(x * 0.02, y * 0.16) * 0.5 + worldNoise.noise(x * 0.09 + 9, y * 0.35) * 0.35;
        const v = Math.round(clamp01(0.72 + n * 0.4) * 255);
        data.set([v, v, v, 255], (y * S + x) * 4);
      }
    }
  }

  const tex = new DataTexture(data, S, S, RGBAFormat, UnsignedByteType);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural textures generated at run time (no image files): mud brick,
 * ground detail, the ground map that paints paths, cultivated soil and green
 * banks onto the terrain, vine leaves, palm fronds and grain. All original,
 * made in code for this project.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { createRng, hash2 } from '../core/noise';
import { CHANNELS, FIELD, GARDENS, GROUND_MAP, PATHS, RIVER, SPRING, VINE_INSET, pointOnPolyline, riverHalfWidth, vineRows } from './layout';

/** Tileable value noise (lattice wraps every `period` cells). */
function pnoise(x: number, y: number, period: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const w = (v: number) => ((v % period) + period) % period;
  const a = hash2(w(ix), w(iy), seed);
  const b = hash2(w(ix + 1), w(iy), seed);
  const c = hash2(w(ix), w(iy + 1), seed);
  const d = hash2(w(ix + 1), w(iy + 1), seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/** Tileable fractal noise over a unit square sampled at (u, v) in [0, 1). */
function pfbm(u: number, v: number, base: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let p = base;
  for (let i = 0; i < octaves; i++) {
    sum += amp * pnoise(u * p, v * p, p, seed + i * 13);
    norm += amp;
    amp *= 0.5;
    p *= 2;
  }
  return sum / norm;
}

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  return { canvas, ctx };
}

/** Builds a tangent-space normal map from a height array. */
function normalsFromHeight(height: Float32Array, size: number, strength: number): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1);
      const k = (y * size + x) * 4;
      out[k] = ((-dx / l) * 0.5 + 0.5) * 255;
      out[k + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      out[k + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      out[k + 3] = 255;
    }
  }
  return out;
}

function finish<T extends THREE.Texture>(t: T, repeat: boolean, srgb: boolean): T {
  t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.userData.shared = true;
  t.needsUpdate = true;
  return t;
}

/** Metres covered by one tile of the wall texture. */
export const WALL_TILE_METRES = 2.4;

/** Sun-dried mud brick with mud mortar and a thin, worn mud render. */
export function createWallTextures(size = 512): { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const height = new Float32Array(size * size);
  const color = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  const bricksX = 6;
  const rows = 20;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const blot = pfbm(u, v, 4, 5, 3);
      const fine = pfbm(u, v, 32, 3, 9);
      const worn = clamp01((pfbm(u, v, 2, 4, 17) - 0.48) * 3) * 0.9;
      const row = Math.floor(v * rows);
      const off = (row % 2) * 0.5;
      const bu = u * bricksX + off;
      const bx = bu - Math.floor(bu);
      const by = v * rows - row;
      const mortar = Math.max(1 - clamp01(Math.min(bx, 1 - bx) * 26), 1 - clamp01(Math.min(by, 1 - by) * 9));
      const tone = hash2(Math.floor(bu) % bricksX, row, 41);
      const pr = 172 + (blot - 0.5) * 24 + (fine - 0.5) * 14;
      const pg = 140 + (blot - 0.5) * 20 + (fine - 0.5) * 12;
      const pb = 104 + (blot - 0.5) * 14 + (fine - 0.5) * 10;
      const br = 150 + (tone - 0.5) * 30 + (fine - 0.5) * 18 - mortar * 22;
      const bg = 116 + (tone - 0.5) * 22 + (fine - 0.5) * 12 - mortar * 14;
      const bb = 82 + (tone - 0.5) * 14 + (fine - 0.5) * 10 - mortar * 8;
      const k = (y * size + x) * 4;
      color[k] = pr + (br - pr) * worn;
      color[k + 1] = pg + (bg - pg) * worn;
      color[k + 2] = pb + (bb - pb) * worn;
      color[k + 3] = 255;
      height[y * size + x] = (1 - worn) * (0.6 + blot * 0.5 + fine * 0.25) + worn * (0.35 - mortar * 0.32 + fine * 0.15);
    }
  }
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.putImageData(new ImageData(color, size, size), 0, 0);
  const n = makeCanvas(size, size);
  n.ctx.putImageData(new ImageData(normalsFromHeight(height, size, 3.2), size, size), 0, 0);
  return { map: finish(new THREE.CanvasTexture(canvas), true, true), normalMap: finish(new THREE.CanvasTexture(n.canvas), true, false) };
}

/**
 * Ground detail (tileable): R fine grain and pebbles, G broad blotches, B small
 * stones, A crack pattern (used for dried, barren ground).
 */
export function createGroundDetailTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  // Cracks: distance to the nearest edge of a jittered cell pattern (tileable).
  const cells = 9;
  const pts: Array<[number, number]> = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) pts.push([(i + 0.15 + hash2(i, j, 91) * 0.7) / cells, (j + 0.15 + hash2(i, j, 92) * 0.7) / cells]);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const k = (y * size + x) * 4;
      const grain = pfbm(u, v, 16, 4, 51);
      const blot = pfbm(u, v, 4, 4, 61);
      const cell = pnoise(u * 24, v * 24, 24, 71);
      const stones = clamp01((cell - 0.62) * 5) * (0.6 + 0.4 * pfbm(u, v, 48, 2, 81));
      let d1 = 9;
      let d2 = 9;
      const ci = Math.floor(u * cells);
      const cj = Math.floor(v * cells);
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const ii = (ci + di + cells) % cells;
          const jj = (cj + dj + cells) % cells;
          // Unwrapped position of the neighbouring cell's point (keeps the pattern tileable).
          const [px, py] = pts[jj * cells + ii];
          const dx = u - (px + (ci + di - ii) / cells);
          const dy = v - (py + (cj + dj - jj) / cells);
          const d = Math.hypot(dx, dy);
          if (d < d1) {
            d2 = d1;
            d1 = d;
          } else if (d < d2) d2 = d;
        }
      }
      const crack = 1 - clamp01((d2 - d1) * cells * 9);
      data[k] = clamp01(grain * 1.15 - 0.05) * 255;
      data[k + 1] = blot * 255;
      data[k + 2] = stones * 255;
      data[k + 3] = crack * 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return finish(tex, true, false);
}

/**
 * Ground map over GROUND_MAP:
 *  R paths (compacted earth),
 *  G cultivated soil (1 in the gardens, ~0.55 in the tillage),
 *  B green, watered ground (river banks, channel sides, the spring, under the palms),
 *  A furrows / ridges along the vine rows and across the field.
 */
export function createGroundMapTexture(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];
  const stroke = (c: CanvasRenderingContext2D, pts: Array<[number, number]>, width: number) => {
    c.lineWidth = Math.max(1, width * scale);
    c.beginPath();
    pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) c.moveTo(cx, cy);
      else c.lineTo(cx, cy);
    });
    c.stroke();
  };
  const layer = () => {
    const l = makeCanvas(px, px);
    l.ctx.fillStyle = '#000';
    l.ctx.fillRect(0, 0, px, px);
    l.ctx.strokeStyle = '#fff';
    l.ctx.fillStyle = '#fff';
    l.ctx.lineCap = 'round';
    l.ctx.lineJoin = 'round';
    return l;
  };
  const rect = (c: CanvasRenderingContext2D, x0: number, z0: number, x1: number, z1: number) => {
    const [a, b] = toPx(x0, z0);
    const [cc, d] = toPx(x1, z1);
    c.fillRect(a, b, cc - a, d - b);
  };

  // R: paths.
  const paths = layer();
  for (const p of PATHS) stroke(paths.ctx, p.pts, p.width);
  paths.ctx.filter = 'blur(1px)';

  // G: cultivated soil — 1.0 in the gardens, about 0.55 in the tillage (the shader tells them apart).
  const soil = layer();
  for (const g of GARDENS) rect(soil.ctx, g.rect.x0 + 0.5, g.rect.z0 + 0.5, g.rect.x1 - 0.5, g.rect.z1 - 0.5);
  soil.ctx.fillStyle = 'rgb(140,140,140)';
  rect(soil.ctx, FIELD.x0, FIELD.z0, FIELD.x1, FIELD.z1);

  // B: green, watered ground.
  const green = layer();
  const gc = green.ctx;
  gc.globalAlpha = 0.9;
  for (let u = 0; u < RIVER.length; u += 3) {
    const { x, z } = pointOnPolyline(RIVER, u);
    const w = riverHalfWidth(u) + 6 - Math.min(4, u / 260);
    const [cx, cy] = toPx(x, z);
    gc.beginPath();
    gc.arc(cx, cy, Math.max(1, w * scale), 0, Math.PI * 2);
    gc.fill();
  }
  gc.globalAlpha = 0.75;
  for (const c of CHANNELS) stroke(gc, c.pts, 3.2);
  gc.globalAlpha = 1;
  {
    const [cx, cy] = toPx(SPRING.x, SPRING.z);
    gc.beginPath();
    gc.arc(cx, cy, 15 * scale, 0, Math.PI * 2);
    gc.fill();
  }
  // Under the palms, inside each garden's palm belt.
  gc.globalAlpha = 0.65;
  for (const g of GARDENS) {
    const r = g.rect;
    rect(gc, r.x0 + 1, r.z0 + 1, r.x1 - 1, r.z0 + VINE_INSET - 2);
    rect(gc, r.x0 + 1, r.z1 - VINE_INSET + 2, r.x1 - 1, r.z1 - 1);
    rect(gc, r.x0 + 1, r.z0 + 1, r.x0 + VINE_INSET - 2, r.z1 - 1);
    rect(gc, r.x1 - VINE_INSET + 2, r.z0 + 1, r.x1 - 1, r.z1 - 1);
  }
  gc.globalAlpha = 1;
  // Paths stay bare.
  gc.globalCompositeOperation = 'destination-out';
  for (const p of PATHS) stroke(gc, p.pts, p.width + 0.6);
  gc.globalCompositeOperation = 'source-over';

  // A: ridges along the vine rows, furrows across the field.
  const rows = layer();
  const rc = rows.ctx;
  for (const r of vineRows()) stroke(rc, [[r.x0, r.z], [r.x1, r.z]], 1.5);
  rc.globalAlpha = 0.7;
  for (let z = FIELD.z0 + 1; z < FIELD.z1; z += 1.6) stroke(rc, [[FIELD.x0, z], [FIELD.x1, z]], 0.55);
  rc.globalAlpha = 1;

  const blurred = (c: HTMLCanvasElement, r: number) => {
    const out = makeCanvas(px, px);
    out.ctx.filter = `blur(${r}px)`;
    out.ctx.drawImage(c, 0, 0);
    return out.ctx.getImageData(0, 0, px, px).data;
  };
  const R = blurred(paths.canvas, Math.max(0.6, scale * 0.45));
  const G = blurred(soil.canvas, Math.max(0.6, scale * 0.8));
  const B = blurred(green.canvas, Math.max(1, scale * 1.6));
  const A = blurred(rows.canvas, 0.6);
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    data[k] = R[k];
    data[k + 1] = G[k];
    data[k + 2] = B[k];
    data[k + 3] = A[k];
  }
  const tex = new THREE.DataTexture(data, px, px, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return finish(tex, false, false);
}

/** A grape leaf outline (5 lobes, serrated, with a notch at the stalk). */
function leafPath(c: CanvasRenderingContext2D, cx: number, cy: number, size: number, rot: number): void {
  c.beginPath();
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    // Angle measured from the tip (up); the notch is at the bottom (t = PI).
    const lobes = 0.78 + 0.22 * Math.cos(5 * t);
    const notch = 1 - 0.55 * Math.exp(-Math.pow((t - Math.PI) / 0.32, 2));
    const serr = 1 + 0.035 * Math.abs(Math.sin(t * 22));
    const r = size * lobes * notch * serr;
    const a = rot + t - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
}

/**
 * Vine foliage card (tileable left–right): overlapping grape leaves with
 * veins, gaps and woody canes. The alpha channel carries a per-leaf id
 * (0.5..0.97 for leaves, 1 for canes) so the shader can let individual leaves
 * fall as the vines wither; tinting (green → yellow → brown) is done there too.
 */
export function createVineLeafTexture(w = 512, h = 256): THREE.CanvasTexture {
  const col = makeCanvas(w, h);
  const ids = makeCanvas(w, h);
  const ctx = col.ctx;
  const ic = ids.ctx;
  ctx.clearRect(0, 0, w, h);
  ic.fillStyle = '#000';
  ic.fillRect(0, 0, w, h);
  const rng = createRng(77);
  // Woody canes first, so leaves cover them where they cross.
  for (let i = 0; i < 6; i++) {
    const lw = 1.5 + rng() * 1.5;
    let y = h * (0.35 + rng() * 0.3);
    const pts: Array<[number, number]> = [[-4, y]];
    for (let x = 0; x <= w + 4; x += 16) {
      y += (rng() - 0.5) * 8;
      pts.push([x, y]);
    }
    for (const [c, style] of [
      [ctx, 'rgba(88, 64, 40, 1)'],
      [ic, '#fff'],
    ] as const) {
      c.strokeStyle = style;
      c.lineWidth = lw;
      c.beginPath();
      pts.forEach(([x, yy], k) => (k === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy)));
      c.stroke();
    }
  }
  const leaves = Math.round((w * h) / 1500);
  for (let i = 0; i < leaves; i++) {
    const size = 14 + rng() * 20;
    const x = rng() * w;
    const y = h * (0.5 + (rng() - 0.5) * (0.55 + 0.45 * rng()));
    const rot = (rng() - 0.5) * 1.4;
    const l = 30 + rng() * 22;
    const sat = 38 + rng() * 22;
    const hue = 82 + rng() * 26;
    const id = Math.round(rng() * 240);
    for (const ox of [-w, 0, w]) {
      if (x + ox < -size * 1.3 || x + ox > w + size * 1.3) continue;
      leafPath(ctx, x + ox, y, size, rot);
      const g = ctx.createRadialGradient(x + ox, y - size * 0.3, size * 0.1, x + ox, y, size * 1.1);
      g.addColorStop(0, `hsl(${hue}, ${sat}%, ${l + 10}%)`);
      g.addColorStop(1, `hsl(${hue + 4}, ${sat - 6}%, ${l - 8}%)`);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = `hsla(${hue - 8}, ${sat - 10}%, ${l + 18}%, 0.55)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let v = 0; v < 5; v++) {
        const a = rot - Math.PI / 2 + ((v - 2) * Math.PI) / 3.2;
        ctx.moveTo(x + ox, y + size * 0.25);
        ctx.lineTo(x + ox + Math.cos(a) * size * 0.8, y + size * 0.25 + Math.sin(a) * size * 0.8);
      }
      ctx.stroke();
      leafPath(ic, x + ox, y, size, rot);
      ic.fillStyle = `rgb(${id}, ${id}, ${id})`;
      ic.fill();
    }
  }
  const c = ctx.getImageData(0, 0, w, h);
  const d = ic.getImageData(0, 0, w, h).data;
  const px = c.data;
  for (let i = 0; i < w * h; i++) {
    const k = i * 4;
    const a = px[k + 3] / 255;
    if (a <= 0) continue;
    // Keep the coverage (anti-aliased edges) and scale it by the leaf id.
    const id = d[k] / 255;
    px[k + 3] = Math.round(255 * a * (0.5 + 0.5 * id));
  }
  ctx.putImageData(c, 0, 0);
  const tex = new THREE.CanvasTexture(col.canvas);
  tex.premultiplyAlpha = false;
  return finish(tex, true, true);
}

/** Date-palm frond: a rachis along u with pinnate leaflets on both sides (alpha). */
export function createFrondTexture(w = 256, h = 64): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);
  const rng = createRng(78);
  const mid = h / 2;
  ctx.lineCap = 'round';
  for (let x = 6; x < w - 2; x += 3.2) {
    const t = x / w;
    const len = (h / 2 - 2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05)));
    for (const s of [-1, 1]) {
      const l = 26 + rng() * 14;
      ctx.strokeStyle = `hsl(${78 + rng() * 14}, ${30 + rng() * 14}%, ${l}%)`;
      ctx.lineWidth = 1.6 + rng() * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, mid);
      ctx.lineTo(x + len * 0.55, mid + s * len);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'hsl(60, 25%, 30%)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, mid);
  ctx.lineTo(w, mid);
  ctx.stroke();
  return finish(new THREE.CanvasTexture(canvas), false, true);
}

/** Grain card: a tuft of stalks with ears (alpha), tinted in the shader. */
export function createGrainTexture(w = 256, h = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);
  const rng = createRng(79);
  ctx.lineCap = 'round';
  const k = w / 128;
  for (let i = 0; i < 64; i++) {
    const x0 = w * (0.12 + rng() * 0.76);
    const top = h * (0.06 + rng() * 0.28);
    const lean = (rng() - 0.5) * w * 0.28;
    const l = 42 + rng() * 22;
    ctx.strokeStyle = `hsl(${68 + rng() * 22}, ${34 + rng() * 14}%, ${l}%)`;
    ctx.lineWidth = (0.9 + rng() * 0.7) * k;
    ctx.beginPath();
    ctx.moveTo(x0, h);
    ctx.quadraticCurveTo(x0 + lean * 0.3, h * 0.55, x0 + lean, top + 8 * k);
    ctx.stroke();
    // Ear of grain with awns.
    const ex = x0 + lean;
    const ey = top + 3 * k;
    ctx.fillStyle = `hsl(${55 + rng() * 14}, ${45 + rng() * 12}%, ${l + 14}%)`;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 1.8 * k, 7 * k, lean * 0.004, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `hsla(55, 40%, ${l + 20}%, 0.8)`;
    ctx.lineWidth = 0.5 * k;
    ctx.beginPath();
    for (let a = 0; a < 4; a++) {
      ctx.moveTo(ex, ey - 4 * k + a * 2 * k);
      ctx.lineTo(ex + (rng() - 0.5) * 8 * k, ey - 12 * k - a * 2 * k);
    }
    ctx.stroke();
    // A few leaves.
    if (rng() < 0.4) {
      ctx.strokeStyle = `hsl(${85 + rng() * 15}, 40%, ${l - 4}%)`;
      ctx.lineWidth = 1.6 * k;
      ctx.beginPath();
      ctx.moveTo(x0 + lean * 0.2, h * 0.72);
      ctx.quadraticCurveTo(x0 + lean * 0.2 + (rng() - 0.5) * 24 * k, h * 0.52, x0 + (rng() - 0.5) * 30 * k, h * 0.48);
      ctx.stroke();
    }
  }
  return finish(new THREE.CanvasTexture(canvas), false, true);
}

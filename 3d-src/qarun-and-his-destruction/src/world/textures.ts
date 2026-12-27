/**
 * Procedural textures generated at run time (no image files): plaster and
 * mud-brick for walls, ground detail noise, and the ground map that paints
 * streets, paving and fields onto the terrain. All original, made in code.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { hash2 } from '../core/noise';
import { ALL_PATHS, GROUND_MAP, LOCATIONS, SQUARE_RADIUS, buildings, fields, toWorld } from './layout';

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

/** Metres covered by one tile of the wall texture. */
export const WALL_TILE_METRES = 2.4;

/**
 * Lime/mud plaster over mud brick. Where the plaster has worn away the brick
 * courses show (`wear` 0 gives smooth, well-kept plaster, as on Qarun's
 * dwelling). Returns the colour map and a matching normal map.
 */
export function createWallTextures(size = 512, wear = 1): { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const height = new Float32Array(size * size);
  const color = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  // 6 bricks per row and 20 courses per tile (40 cm × 12 cm bricks).
  const bricksX = 6;
  const rows = 20;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const blot = pfbm(u, v, 4, 5, 3);
      const fine = pfbm(u, v, 32, 3, 9);
      // Plaster worn away in a few broad patches (not spots), with soft edges.
      const worn = clamp01((pfbm(u, v, 2, 4, 17) - 0.63) * 3.2) * 0.85 * wear;
      // Brick pattern
      const row = Math.floor(v * rows);
      const off = (row % 2) * 0.5;
      const bu = u * bricksX + off;
      const bx = bu - Math.floor(bu);
      const by = v * rows - row;
      const mortar = Math.max(1 - clamp01(Math.min(bx, 1 - bx) * 26), 1 - clamp01(Math.min(by, 1 - by) * 9));
      const brickTone = hash2(Math.floor(bu) % bricksX, row, 41);
      // Plaster colour: pale ochre with blotches.
      const blotK = 0.35 + 0.65 * wear;
      const pr = 206 + 20 * (1 - wear) + ((blot - 0.5) * 22 * blotK + (fine - 0.5) * 14);
      const pg = 186 + 18 * (1 - wear) + ((blot - 0.5) * 20 * blotK + (fine - 0.5) * 12);
      const pb = 152 + 20 * (1 - wear) + ((blot - 0.5) * 16 * blotK + (fine - 0.5) * 10);
      // Brick colour: darker, warmer earth.
      const br = 178 + (brickTone - 0.5) * 26 + (fine - 0.5) * 16 - mortar * 14;
      const bg = 146 + (brickTone - 0.5) * 20 + (fine - 0.5) * 12 - mortar * 8;
      const bb = 108 + (brickTone - 0.5) * 14 + (fine - 0.5) * 10 - mortar * 4;
      const k = (y * size + x) * 4;
      color[k] = pr + (br - pr) * worn;
      color[k + 1] = pg + (bg - pg) * worn;
      color[k + 2] = pb + (bb - pb) * worn;
      color[k + 3] = 255;
      height[y * size + x] = (1 - worn) * (0.6 + blot * 0.5 + fine * 0.25) + worn * (0.35 - mortar * 0.3 + fine * 0.15);
    }
  }
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.putImageData(new ImageData(color, size, size), 0, 0);
  const n = makeCanvas(size, size);
  n.ctx.putImageData(new ImageData(normalsFromHeight(height, size, 3.2), size, size), 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = new THREE.CanvasTexture(n.canvas);
  for (const t of [map, normalMap]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    t.userData.shared = true;
  }
  return { map, normalMap };
}

/**
 * Ground detail (tileable): R fine grain and pebbles, G broad blotches, B small
 * stones. Sampled at several world scales by the terrain shader.
 */
export function createGroundDetailTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const k = (y * size + x) * 4;
      const grain = pfbm(u, v, 16, 4, 51);
      const blot = pfbm(u, v, 4, 4, 61);
      const cell = pnoise(u * 24, v * 24, 24, 71);
      const stones = clamp01((cell - 0.62) * 5) * (0.6 + 0.4 * pfbm(u, v, 48, 2, 81));
      data[k] = clamp01(grain * 1.15 - 0.05) * 255;
      data[k + 1] = blot * 255;
      data[k + 2] = stones * 255;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

/**
 * Ground map over GROUND_MAP: R streets and roads, G fields (with furrows),
 * B paving, A crop type (0 green, 0.5 grain, 1 ploughed).
 */
export function createGroundMapTexture(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];

  // Streets and roads.
  const streets = makeCanvas(px, px);
  const sc = streets.ctx;
  sc.fillStyle = '#000';
  sc.fillRect(0, 0, px, px);
  sc.strokeStyle = '#fff';
  sc.lineCap = 'round';
  sc.lineJoin = 'round';
  for (const p of ALL_PATHS) {
    sc.lineWidth = p.width * scale;
    sc.globalAlpha = p.kind === 'road' ? 0.8 : 1;
    sc.beginPath();
    p.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) sc.moveTo(cx, cy);
      else sc.lineTo(cx, cy);
    });
    sc.stroke();
  }
  sc.globalAlpha = 1;
  // Trampled earth inside compounds and around the gates and the well.
  sc.fillStyle = 'rgba(255,255,255,0.45)';
  for (const b of buildings()) {
    if (b.kind === 'house') continue;
    sc.save();
    const [cx, cy] = toPx(b.x, b.z);
    sc.translate(cx, cy);
    sc.rotate(-b.rot);
    sc.fillRect((-b.w / 2) * scale, (-b.d / 2) * scale, b.w * scale, b.d * scale);
    sc.restore();
  }
  for (const g of [LOCATIONS.westGate, LOCATIONS.estatePlaza]) {
    const [cx, cy] = toPx(g.x, g.z);
    sc.beginPath();
    sc.arc(cx, cy, 12 * scale, 0, Math.PI * 2);
    sc.fill();
  }

  // Paving: the square and the open ground before the dwelling's gateway.
  const paving = makeCanvas(px, px);
  const pc = paving.ctx;
  pc.fillStyle = '#000';
  pc.fillRect(0, 0, px, px);
  pc.fillStyle = '#fff';
  {
    const [cx, cy] = toPx(LOCATIONS.square.x, LOCATIONS.square.z);
    pc.beginPath();
    pc.arc(cx, cy, (SQUARE_RADIUS - 1) * scale, 0, Math.PI * 2);
    pc.fill();
    const [gx, gy] = toPx(LOCATIONS.estatePlaza.x, LOCATIONS.estatePlaza.z);
    pc.fillRect(gx - 12 * scale, gy - 10 * scale, 26 * scale, 20 * scale);
  }
  // Threshing floors among the fields.
  pc.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [x, z] of [
    [-236, 150],
    [-90, 236],
    [120, 232],
  ]) {
    const [cx, cy] = toPx(x, z);
    pc.beginPath();
    pc.arc(cx, cy, 7 * scale, 0, Math.PI * 2);
    pc.fill();
  }

  // Fields: mask with furrows along the long side, crop type in a second canvas.
  const fieldC = makeCanvas(px, px);
  const fc = fieldC.ctx;
  fc.fillStyle = '#000';
  fc.fillRect(0, 0, px, px);
  const cropC = makeCanvas(px, px);
  const cc = cropC.ctx;
  cc.fillStyle = '#000';
  cc.fillRect(0, 0, px, px);
  for (const f of fields()) {
    const [cx, cy] = toPx(f.x, f.z);
    for (const c of [fc, cc]) {
      c.save();
      c.translate(cx, cy);
      c.rotate(-f.rot);
    }
    fc.fillStyle = 'rgb(140,140,140)';
    fc.fillRect((-f.w / 2) * scale, (-f.d / 2) * scale, f.w * scale, f.d * scale);
    fc.fillStyle = '#fff';
    const furrow = 2.6;
    for (let z = -f.d / 2 + furrow / 2; z < f.d / 2; z += furrow) {
      fc.fillRect((-f.w / 2) * scale, (z - 0.55) * scale, f.w * scale, Math.max(1, 1.1 * scale));
    }
    cc.fillStyle = f.crop === 0 ? 'rgb(40,40,40)' : f.crop === 1 ? 'rgb(128,128,128)' : 'rgb(255,255,255)';
    cc.fillRect((-f.w / 2) * scale, (-f.d / 2) * scale, f.w * scale, f.d * scale);
    fc.restore();
    cc.restore();
  }

  const s = streets.ctx.getImageData(0, 0, px, px).data;
  const p = paving.ctx.getImageData(0, 0, px, px).data;
  const f = fieldC.ctx.getImageData(0, 0, px, px).data;
  const c = cropC.ctx.getImageData(0, 0, px, px).data;
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    data[k] = s[k];
    data[k + 1] = f[k];
    data[k + 2] = p[k];
    data[k + 3] = f[k] > 0 ? Math.max(1, c[k]) : 0;
  }
  const tex = new THREE.DataTexture(data, px, px, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

/** Converts an sRGB hex colour to linear components (for vertex colours and shader constants). */
export function linear(hex: number): THREE.Color {
  return new THREE.Color(hex);
}

/** Helper for placing footprint-relative points in world space (re-exported for builders). */
export { toWorld };

/**
 * Procedural textures generated at run time (no image files): weathered stone
 * masonry for the ruins, ground detail noise, and the ground map that paints
 * streets, roads, paving and the abandoned fields onto the terrain. All
 * original, made in code.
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

/** Metres covered by one tile of the masonry texture. */
export const WALL_TILE_METRES = 2.4;

/**
 * Rough coursed masonry of pale limestone: blocks of uneven length in
 * courses of uneven height, recessed weathered joints, lichen and dust.
 * Returns the colour map and a matching normal map.
 */
export function createStoneTextures(size = 512): { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const height = new Float32Array(size * size);
  const color = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  // Course boundaries (fractions of the tile), uneven.
  const courses = [0, 0.13, 0.27, 0.38, 0.52, 0.63, 0.77, 0.88, 1];
  for (let y = 0; y < size; y++) {
    const v = y / size;
    let row = 0;
    while (row < courses.length - 2 && v >= courses[row + 1]) row++;
    const c0 = courses[row];
    const c1 = courses[row + 1];
    const by = (v - c0) / (c1 - c0);
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Blocks per course: 3-5 of uneven length (tileable along u).
      const n = 3 + (row % 3);
      const off = hash2(row, 7, 3);
      // Uneven block lengths: warp the coordinate along the course (still tileable).
      const warp = 0.18 * Math.sin((u + off) * Math.PI * 2 * n * 0.5 + row * 1.7) / n;
      const bu = (u + off + warp) * n;
      const cell = Math.floor(bu);
      const bx = bu - cell;
      const edge = Math.min(Math.min(bx, 1 - bx) * (c1 - c0) * 10, Math.min(by, 1 - by) * 1.6);
      const joint = 1 - clamp01(edge * 9);
      const tone = hash2(cell % n, row, 41);
      const blot = pfbm(u, v, 4, 5, 3);
      const fine = pfbm(u, v, 32, 3, 9);
      const pits = clamp01((pfbm(u, v, 64, 2, 21) - 0.62) * 4);
      const lichen = clamp01((pfbm(u, v, 3, 4, 29) - 0.6) * 3.5);
      // Pale buff limestone with warm and grey variations.
      let r = 214 + (tone - 0.5) * 30 + (blot - 0.5) * 26 + (fine - 0.5) * 18;
      let g = 202 + (tone - 0.5) * 28 + (blot - 0.5) * 22 + (fine - 0.5) * 16;
      let b = 178 + (tone - 0.5) * 22 + (blot - 0.5) * 18 + (fine - 0.5) * 14;
      // Dusty joints, filled with earth.
      r -= joint * 46;
      g -= joint * 44;
      b -= joint * 40;
      r -= pits * 30;
      g -= pits * 30;
      b -= pits * 26;
      // Grey-green lichen patches.
      r += (150 - r) * lichen * 0.45;
      g += (152 - g) * lichen * 0.45;
      b += (128 - b) * lichen * 0.45;
      const k = (y * size + x) * 4;
      color[k] = r;
      color[k + 1] = g;
      color[k + 2] = b;
      color[k + 3] = 255;
      // Blocks bulge slightly; joints are recessed.
      const bulge = Math.sin(Math.PI * clamp01(bx)) * Math.sin(Math.PI * clamp01(by));
      height[y * size + x] = (1 - joint) * (0.55 + 0.25 * Math.sqrt(bulge) + fine * 0.2) - pits * 0.15;
    }
  }
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.putImageData(new ImageData(color, size, size), 0, 0);
  const n = makeCanvas(size, size);
  n.ctx.putImageData(new ImageData(normalsFromHeight(height, size, 3.4), size, size), 0, 0);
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
 * Ground map over GROUND_MAP: R streets and roads, G abandoned fields (with
 * faint old furrows), B paving (the square, the well, house floors), A the
 * resting place (soft sand that drifts while the hundred years pass).
 */
export function createGroundMapTexture(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];

  const streets = makeCanvas(px, px);
  const sc = streets.ctx;
  sc.fillStyle = '#000';
  sc.fillRect(0, 0, px, px);
  sc.strokeStyle = '#fff';
  sc.lineCap = 'round';
  sc.lineJoin = 'round';
  for (const p of ALL_PATHS) {
    sc.lineWidth = p.width * scale;
    sc.globalAlpha = p.kind === 'road' ? 0.75 : 0.95;
    sc.beginPath();
    p.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) sc.moveTo(cx, cy);
      else sc.lineTo(cx, cy);
    });
    sc.stroke();
  }
  sc.globalAlpha = 1;

  // Paving: the square, a ring around the well, and the beaten floors of the houses.
  const paving = makeCanvas(px, px);
  const pc = paving.ctx;
  pc.fillStyle = '#000';
  pc.fillRect(0, 0, px, px);
  pc.fillStyle = '#fff';
  {
    const [cx, cy] = toPx(LOCATIONS.square.x, LOCATIONS.square.z);
    pc.beginPath();
    pc.arc(cx, cy, (SQUARE_RADIUS - 0.5) * scale, 0, Math.PI * 2);
    pc.fill();
  }
  pc.fillStyle = 'rgba(255,255,255,0.45)';
  for (const b of buildings()) {
    const corners = [toWorld(b, -b.w / 2, -b.d / 2), toWorld(b, b.w / 2, -b.d / 2), toWorld(b, b.w / 2, b.d / 2), toWorld(b, -b.w / 2, b.d / 2)];
    pc.beginPath();
    corners.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) pc.moveTo(cx, cy);
      else pc.lineTo(cx, cy);
    });
    pc.closePath();
    pc.fill();
  }

  // Fields: mask with faint furrows along the long side.
  const fieldC = makeCanvas(px, px);
  const fc = fieldC.ctx;
  fc.fillStyle = '#000';
  fc.fillRect(0, 0, px, px);
  for (const f of fields()) {
    const [cx, cy] = toPx(f.x, f.z);
    fc.save();
    fc.translate(cx, cy);
    fc.rotate(-f.rot);
    fc.fillStyle = 'rgb(150,150,150)';
    fc.fillRect((-f.w / 2) * scale, (-f.d / 2) * scale, f.w * scale, f.d * scale);
    fc.fillStyle = 'rgb(210,210,210)';
    const furrow = 2.8;
    for (let z = -f.d / 2 + furrow / 2; z < f.d / 2; z += furrow) {
      fc.fillRect((-f.w / 2) * scale, (z - 0.5) * scale, f.w * scale, Math.max(1, 0.9 * scale));
    }
    fc.restore();
  }

  // Drift: soft sand around the resting place (revealed with the years).
  const driftC = makeCanvas(px, px);
  const dc = driftC.ctx;
  dc.fillStyle = '#000';
  dc.fillRect(0, 0, px, px);
  {
    const [cx, cy] = toPx(LOCATIONS.rest.x - 2, LOCATIONS.rest.z + 1);
    const grad = dc.createRadialGradient(cx, cy, 0, cx, cy, 22 * scale);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    dc.fillStyle = grad;
    dc.fillRect(0, 0, px, px);
  }

  const s = streets.ctx.getImageData(0, 0, px, px).data;
  const p = paving.ctx.getImageData(0, 0, px, px).data;
  const f = fieldC.ctx.getImageData(0, 0, px, px).data;
  const dr = driftC.ctx.getImageData(0, 0, px, px).data;
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    data[k] = s[k];
    data[k + 1] = f[k];
    data[k + 2] = p[k];
    data[k + 3] = dr[k];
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

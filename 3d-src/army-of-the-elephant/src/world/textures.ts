/**
 * Procedural textures generated at run time (no image files): stone-and-clay
 * walls, ground detail noise, and the ground map that paints lanes, the
 * army's road, the open ground around the House and gravel channels onto the
 * terrain. All original, made in code.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { hash2 } from '../core/noise';
import { LANES, ROUTE, SANCTUARY_RADIUS, WEST_VALLEY, houses, routeHalfWidth, tents, type Polyline } from './layout';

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
 * Walls of rough local stone laid in clay, partly rendered with clay plaster.
 * Returns the colour map and a matching normal map.
 */
export function createWallTextures(size = 512): { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const height = new Float32Array(size * size);
  const color = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  // Irregular courses of stones: 7 courses per tile, stones of varying length.
  const rows = 7;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const blot = pfbm(u, v, 4, 5, 3);
      const fine = pfbm(u, v, 32, 3, 9);
      // Clay render covering the stone in broad patches.
      const render = clamp01((pfbm(u, v, 2, 4, 17) - 0.32) * 3);
      const row = Math.floor(v * rows);
      const per = 3 + Math.floor(hash2(row, 0, 5) * 3);
      const off = hash2(row, 1, 6);
      const su = u * per + off;
      const sx = su - Math.floor(su);
      const sy = v * rows - row;
      const stoneId = Math.floor(su) % per;
      // Rounded stone edges with clay joints.
      const edge = Math.min(Math.min(sx, 1 - sx) * per * 0.55, Math.min(sy, 1 - sy) * 1.6);
      const joint = (1 - clamp01(edge * 7)) * 0.75;
      const tone = hash2(stoneId, row, 41);
      // Stone: grey-brown granite and darker basalt-like pieces.
      const dark = tone < 0.3 ? 0.72 : 1;
      const sr = (122 + (tone - 0.5) * 46 + (fine - 0.5) * 30) * dark;
      const sg = (114 + (tone - 0.5) * 40 + (fine - 0.5) * 26) * dark;
      const sb = (106 + (tone - 0.5) * 36 + (fine - 0.5) * 22) * dark;
      // Clay (joints and render): pale, dusty ochre.
      const cr = 184 + (blot - 0.5) * 24 + (fine - 0.5) * 14;
      const cg = 164 + (blot - 0.5) * 20 + (fine - 0.5) * 12;
      const cb = 134 + (blot - 0.5) * 16 + (fine - 0.5) * 10;
      const clay = clamp01(Math.max(joint, render * 0.92));
      const k = (y * size + x) * 4;
      color[k] = sr + (cr - sr) * clay;
      color[k + 1] = sg + (cg - sg) * clay;
      color[k + 2] = sb + (cb - sb) * clay;
      color[k + 3] = 255;
      const stoneH = 0.55 + 0.35 * clamp01(edge * 3) + fine * 0.2;
      height[y * size + x] = stoneH * (1 - clay) + clay * (0.35 + blot * 0.3 + fine * 0.1);
    }
  }
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.putImageData(new ImageData(color, size, size), 0, 0);
  const n = makeCanvas(size, size);
  n.ctx.putImageData(new ImageData(normalsFromHeight(height, size, 3.6), size, size), 0, 0);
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

/** World rectangle covered by the ground map texture. */
export const GROUND_MAP = { minX: -520, minZ: -720, sizeX: 3680, sizeZ: 1320 } as const;

/**
 * Ground map over GROUND_MAP: R lanes and the army's trampled road, G the open
 * ground around the House and other packed ground (yards, the encampment),
 * B gravel in the valley floor's channels.
 */
export function createGroundMapTexture(pxX = 2048): THREE.DataTexture {
  const pxZ = Math.round((pxX * GROUND_MAP.sizeZ) / GROUND_MAP.sizeX);
  const scale = pxX / GROUND_MAP.sizeX;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];
  const stroke = (c: CanvasRenderingContext2D, pl: Polyline, width: number, from = 0, to = Infinity) => {
    c.lineWidth = width * scale;
    c.beginPath();
    let started = false;
    pl.pts.forEach(([x, z], i) => {
      if (pl.cum[i] < from - 60 || pl.cum[i] > to + 60) return;
      const [cx, cy] = toPx(x, z);
      if (!started) c.moveTo(cx, cy);
      else c.lineTo(cx, cy);
      started = true;
    });
    c.stroke();
  };

  const roads = makeCanvas(pxX, pxZ);
  const rc = roads.ctx;
  rc.fillStyle = '#000';
  rc.fillRect(0, 0, pxX, pxZ);
  rc.strokeStyle = '#fff';
  rc.lineCap = 'round';
  rc.lineJoin = 'round';
  rc.filter = `blur(${Math.max(1, 2 * scale)}px)`;
  // The road through the valleys, wide and trampled; lanes in the valley of Makkah.
  rc.globalAlpha = 0.75;
  stroke(rc, ROUTE, 26, 60);
  rc.globalAlpha = 0.9;
  stroke(rc, ROUTE, 8);
  stroke(rc, WEST_VALLEY, 7, 0, 700);
  for (const l of LANES) stroke(rc, l, 5.5);
  rc.globalAlpha = 1;

  const packed = makeCanvas(pxX, pxZ);
  const pc = packed.ctx;
  pc.fillStyle = '#000';
  pc.fillRect(0, 0, pxX, pxZ);
  pc.filter = `blur(${Math.max(1, 1.5 * scale)}px)`;
  pc.fillStyle = '#fff';
  {
    const [cx, cy] = toPx(0, 0);
    pc.beginPath();
    pc.arc(cx, cy, (SANCTUARY_RADIUS - 2) * scale, 0, Math.PI * 2);
    pc.fill();
  }
  pc.fillStyle = 'rgba(255,255,255,0.55)';
  for (const h of houses()) {
    if (!h.yard) continue;
    pc.save();
    const [cx, cy] = toPx(h.x, h.z);
    pc.translate(cx, cy);
    pc.rotate(-h.rot);
    pc.fillRect((-h.w / 2) * scale, (h.d / 2) * scale, h.w * scale, h.yard * scale);
    pc.restore();
  }
  pc.fillStyle = 'rgba(255,255,255,0.35)';
  for (const t of tents()) {
    const [cx, cy] = toPx(t.x, t.z);
    pc.beginPath();
    pc.arc(cx, cy, (t.size + 3) * scale, 0, Math.PI * 2);
    pc.fill();
  }

  // Gravel channels meandering along the valley floor.
  const gravel = makeCanvas(pxX, pxZ);
  const gc = gravel.ctx;
  gc.fillStyle = '#000';
  gc.fillRect(0, 0, pxX, pxZ);
  gc.strokeStyle = '#fff';
  gc.lineCap = 'round';
  gc.filter = `blur(${Math.max(1, 3 * scale)}px)`;
  for (const [offset, width, seed] of [
    [0.55, 16, 1],
    [-0.4, 10, 2],
  ] as const) {
    gc.lineWidth = width * scale;
    gc.beginPath();
    for (let u = 200; u < ROUTE.length; u += 20) {
      const hw = routeHalfWidth(u);
      const wob = Math.sin(u * 0.011 + seed * 2) * 0.25 + Math.sin(u * 0.027 + seed) * 0.12;
      const i = ROUTE.cum.findIndex((c) => c > u);
      const k = Math.max(1, i);
      const [ax, az] = ROUTE.pts[k - 1];
      const [bx, bz] = ROUTE.pts[k];
      const t = (u - ROUTE.cum[k - 1]) / (ROUTE.cum[k] - ROUTE.cum[k - 1]);
      const l = Math.hypot(bx - ax, bz - az);
      const nx = -(bz - az) / l;
      const nz = (bx - ax) / l;
      const side = (offset + wob) * hw;
      const [cx, cy] = toPx(ax + (bx - ax) * t + nx * side, az + (bz - az) * t + nz * side);
      if (u === 200) gc.moveTo(cx, cy);
      else gc.lineTo(cx, cy);
    }
    gc.stroke();
  }

  const r = roads.ctx.getImageData(0, 0, pxX, pxZ).data;
  const p = packed.ctx.getImageData(0, 0, pxX, pxZ).data;
  const g = gravel.ctx.getImageData(0, 0, pxX, pxZ).data;
  const data = new Uint8Array(pxX * pxZ * 4);
  for (let i = 0; i < pxX * pxZ; i++) {
    const k = i * 4;
    data[k] = r[k];
    data[k + 1] = p[k];
    data[k + 2] = g[k];
    data[k + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, pxX, pxZ, THREE.RGBAFormat);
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

/**
 * Procedural textures generated at run time (no image files): limestone and
 * plaster for walls, woven cloth for tents and standards, ground detail noise,
 * and the ground map that paints roads, trampled camp ground and fields onto
 * the terrain. All original, made in code.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { hash2 } from '../core/noise';
import { ALL_PATHS, CAMP, GATHERING, GROUND_MAP, JALUT_CAMP, LOCATIONS, SETTLEMENT, buildings, fields, tents, toWorld } from './layout';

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
export const WALL_TILE_METRES = 3;

/**
 * Rough fieldstone courses on the lower walls and lime-washed plaster above,
 * worn in places. Returns the colour map and a matching normal map. The v
 * coordinate is height (0 at the ground): the stone shows below about 1.2 m.
 */
export function createWallTextures(size = 512): { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const height = new Float32Array(size * size);
  const color = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  const rows = 9;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const blot = pfbm(u, v, 4, 5, 3);
      const fine = pfbm(u, v, 32, 3, 9);
      // Irregular stone courses (fieldstones of varied length).
      const row = Math.floor(v * rows);
      const rowJ = hash2(row, 0, 5);
      const bu = u * (3 + Math.floor(rowJ * 3)) + rowJ * 7;
      const bx = bu - Math.floor(bu);
      const by = v * rows - row;
      const joint = Math.max(1 - clamp01(Math.min(bx, 1 - bx) * 18), 1 - clamp01(Math.min(by, 1 - by) * 7));
      const stoneTone = hash2(Math.floor(bu), row, 41);
      const lump = pfbm(u, v, 16, 3, 23);
      const sr = 196 + (stoneTone - 0.5) * 40 + (lump - 0.5) * 30 - joint * 70;
      const sg = 184 + (stoneTone - 0.5) * 36 + (lump - 0.5) * 26 - joint * 66;
      const sb = 160 + (stoneTone - 0.5) * 30 + (lump - 0.5) * 22 - joint * 58;
      // Lime plaster (pale) with blotches; worn patches reveal the stones.
      const worn = clamp01((pfbm(u, v, 3, 4, 17) - 0.56) * 3) * 0.9;
      const pr = 214 + (blot - 0.5) * 24 + (fine - 0.5) * 12;
      const pg = 202 + (blot - 0.5) * 22 + (fine - 0.5) * 10;
      const pb = 178 + (blot - 0.5) * 18 + (fine - 0.5) * 8;
      const k = (y * size + x) * 4;
      color[k] = pr + (sr - pr) * worn;
      color[k + 1] = pg + (sg - pg) * worn;
      color[k + 2] = pb + (sb - pb) * worn;
      color[k + 3] = 255;
      height[y * size + x] = (1 - worn) * (0.65 + blot * 0.4 + fine * 0.2) + worn * (0.55 + lump * 0.4 - joint * 0.45);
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

/** Coarse woven cloth (tents, standards): a greyscale weave tinted per instance. */
export function createClothTexture(size = 128): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const warp = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 48);
      const weft = 0.5 + 0.5 * Math.sin(v * Math.PI * 2 * 48);
      const weave = 0.85 + 0.15 * (warp * 0.5 + weft * 0.5);
      const stain = pfbm(u, v, 3, 4, 91);
      const stripe = 0.94 + 0.06 * Math.sin(v * Math.PI * 2 * 4);
      const g = clamp01(weave * stripe * (0.82 + 0.3 * (stain - 0.5)));
      const k = (y * size + x) * 4;
      data[k] = g * 255;
      data[k + 1] = g * 255;
      data[k + 2] = g * 255;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

/**
 * Ground detail (tileable): R fine grain and pebbles, G broad blotches, B small
 * stones, A grass tufts. Sampled at several world scales by the terrain shader.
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
      const tuft = clamp01((pfbm(u, v, 32, 3, 91) - 0.45) * 3.5);
      data[k] = clamp01(grain * 1.15 - 0.05) * 255;
      data[k + 1] = blot * 255;
      data[k + 2] = stones * 255;
      data[k + 3] = tuft * 255;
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
 * Ground map over GROUND_MAP: R roads, lanes and tracks, G fields (with
 * furrows), B trampled ground (camps, the gathering place, around houses),
 * A crop type (0 none, ~0.16 green, 0.5 grain, 1 ploughed).
 */
export function createGroundMapTexture(pxX = 2048): THREE.DataTexture {
  const pxZ = Math.round((pxX * GROUND_MAP.sizeZ) / GROUND_MAP.sizeX);
  const scale = pxX / GROUND_MAP.sizeX;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];

  const roads = makeCanvas(pxX, pxZ);
  const rc = roads.ctx;
  rc.fillStyle = '#000';
  rc.fillRect(0, 0, pxX, pxZ);
  rc.strokeStyle = '#fff';
  rc.lineCap = 'round';
  rc.lineJoin = 'round';
  for (const p of ALL_PATHS) {
    rc.lineWidth = Math.max(1, p.width * scale);
    rc.globalAlpha = p.kind === 'track' ? 0.45 : p.kind === 'road' ? 0.85 : 1;
    rc.beginPath();
    p.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) rc.moveTo(cx, cy);
      else rc.lineTo(cx, cy);
    });
    rc.stroke();
  }
  rc.globalAlpha = 1;

  // Trampled ground: camps, the gathering place, the settlement's lanes.
  const tr = makeCanvas(pxX, pxZ);
  const tc = tr.ctx;
  tc.fillStyle = '#000';
  tc.fillRect(0, 0, pxX, pxZ);
  tc.fillStyle = 'rgba(255,255,255,0.75)';
  {
    const [cx, cy] = toPx(SETTLEMENT.x, SETTLEMENT.z);
    tc.beginPath();
    tc.ellipse(cx, cy, (SETTLEMENT.a - 4) * scale, (SETTLEMENT.b - 4) * scale, 0, 0, Math.PI * 2);
    tc.fill();
  }
  tc.fillStyle = 'rgba(255,255,255,1)';
  {
    const [cx, cy] = toPx(GATHERING.x, GATHERING.z);
    tc.beginPath();
    tc.arc(cx, cy, (GATHERING.r + 2) * scale, 0, Math.PI * 2);
    tc.fill();
  }
  for (const c of [CAMP, JALUT_CAMP]) {
    const [cx, cy] = toPx(c.x, c.z);
    tc.fillStyle = 'rgba(255,255,255,0.8)';
    tc.beginPath();
    tc.ellipse(cx, cy, (c.w / 2 + 16) * scale, (c.d / 2 + 14) * scale, 0, 0, Math.PI * 2);
    tc.fill();
  }
  // Muster ground between Talut's camp and the road.
  {
    const [cx, cy] = toPx(CAMP.x, CAMP.z - CAMP.d / 2 - 12);
    tc.fillStyle = 'rgba(255,255,255,0.7)';
    tc.beginPath();
    tc.ellipse(cx, cy, 62 * scale, 22 * scale, 0, 0, Math.PI * 2);
    tc.fill();
  }
  // The drinking bank and the ford approaches, worn by many feet.
  for (const p of [LOCATIONS.fordWest, LOCATIONS.fordEast]) {
    const [cx, cy] = toPx(p.x, p.z);
    tc.fillStyle = 'rgba(255,255,255,0.55)';
    tc.beginPath();
    tc.ellipse(cx, cy, 22 * scale, 26 * scale, 0, 0, Math.PI * 2);
    tc.fill();
  }
  tc.fillStyle = 'rgba(255,255,255,0.5)';
  for (const t of tents()) {
    const [cx, cy] = toPx(t.x, t.z);
    tc.beginPath();
    tc.ellipse(cx, cy, (t.w / 2 + 2) * scale, (t.d / 2 + 2) * scale, -t.rot, 0, Math.PI * 2);
    tc.fill();
  }
  for (const b of buildings()) {
    const [x, z] = toWorld(b, 0, b.d / 2 + 2);
    const [cx, cy] = toPx(x, z);
    tc.beginPath();
    tc.arc(cx, cy, 3 * scale, 0, Math.PI * 2);
    tc.fill();
  }

  // Fields: mask with furrows along the long side, crop type in a second canvas.
  const fieldC = makeCanvas(pxX, pxZ);
  const fc = fieldC.ctx;
  fc.fillStyle = '#000';
  fc.fillRect(0, 0, pxX, pxZ);
  const cropC = makeCanvas(pxX, pxZ);
  const cc = cropC.ctx;
  cc.fillStyle = '#000';
  cc.fillRect(0, 0, pxX, pxZ);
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

  const r = roads.ctx.getImageData(0, 0, pxX, pxZ).data;
  const t = tr.ctx.getImageData(0, 0, pxX, pxZ).data;
  const f = fieldC.ctx.getImageData(0, 0, pxX, pxZ).data;
  const c = cropC.ctx.getImageData(0, 0, pxX, pxZ).data;
  const data = new Uint8Array(pxX * pxZ * 4);
  for (let i = 0; i < pxX * pxZ; i++) {
    const k = i * 4;
    data[k] = r[k];
    data[k + 1] = f[k];
    data[k + 2] = t[k];
    data[k + 3] = f[k] > 0 ? Math.max(1, c[k]) : 0;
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

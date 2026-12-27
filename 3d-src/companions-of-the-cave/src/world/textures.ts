/**
 * Procedural textures generated at run time (no image files): ground detail
 * noise, the map of the mountain path, and the map of the city's streets and
 * fields (with the year each field was first worked). All original, made in code.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { hash2 } from '../core/noise';
import { BLOCK, CITY, MOUNTAIN_PATH, cityToWorld, fields } from './layout';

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

function dataTexture(data: Uint8Array, w: number, h: number, repeat: boolean): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

/**
 * Ground detail (tileable): R fine grain, G broad blotches, B small stones,
 * A thin cracks. Sampled at several world scales by the terrain and rock shaders.
 */
export function createDetailTexture(size = 256): THREE.DataTexture {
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
      const crack = 1 - clamp01(Math.abs(pfbm(u, v, 8, 3, 91) - 0.5) * 18);
      data[k] = clamp01(grain * 1.15 - 0.05) * 255;
      data[k + 1] = blot * 255;
      data[k + 2] = stones * 255;
      data[k + 3] = crack * 255;
    }
  }
  return dataTexture(data, size, size, true);
}

/** Area covered by the path map (around the mountain path). */
export const PATH_MAP = { minX: -80, minZ: -900, sizeX: 160, sizeZ: 920 } as const;

/** R: the worn path; G: trampled earth on the terrace. */
export function createPathMap(pxPerMetre = 1.2): THREE.DataTexture {
  const w = Math.round(PATH_MAP.sizeX * pxPerMetre);
  const h = Math.round(PATH_MAP.sizeZ * pxPerMetre);
  const { ctx } = makeCanvas(w, h);
  const toPx = (x: number, z: number): [number, number] => [(x - PATH_MAP.minX) * pxPerMetre, (z - PATH_MAP.minZ) * pxPerMetre];
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // A soft verge and a firmer centre line.
  for (const [width, alpha] of [
    [3.4, 0.45],
    [2.1, 1],
  ] as const) {
    ctx.strokeStyle = `rgba(255,0,0,${alpha})`;
    ctx.lineWidth = width * pxPerMetre;
    ctx.beginPath();
    MOUNTAIN_PATH.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }
  // The terrace in front of the cave: bare, trodden ground.
  const [tx, ty] = toPx(0, -8);
  const g = ctx.createRadialGradient(tx, ty, 2 * pxPerMetre, tx, ty, 15 * pxPerMetre);
  g.addColorStop(0, 'rgba(0,255,0,0.85)');
  g.addColorStop(1, 'rgba(0,255,0,0)');
  ctx.fillStyle = g;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillRect(0, 0, w, h);
  const src = ctx.getImageData(0, 0, w, h).data;
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = src[i * 4];
    data[i * 4 + 1] = src[i * 4 + 1];
    data[i * 4 + 3] = 255;
  }
  return dataTexture(data, w, h, false);
}

/** Area covered by the ground map (the city and its fields). */
export const GROUND_MAP = { minX: CITY.x - 900, minZ: CITY.z - 760, size: 1800 } as const;
/** Field years are stored as (born - FIELD_YEAR0) / FIELD_YEAR_SPAN. */
export const FIELD_YEAR0 = -400;
export const FIELD_YEAR_SPAN = 800;

/**
 * Ground map over GROUND_MAP: R streets and squares of the city, G fields
 * (with furrows), B the year the field was first worked, A crop type.
 */
export function createGroundMap(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];
  const streets = makeCanvas(px, px);
  const sc = streets.ctx;
  sc.fillStyle = '#000';
  sc.fillRect(0, 0, px, px);
  sc.strokeStyle = '#fff';
  sc.lineCap = 'butt';
  const span = Math.ceil(CITY.radius / BLOCK) + 1;
  const line = (ax: number, az: number, bx: number, bz: number, width: number) => {
    const [x0, y0] = toPx(...cityToWorld(ax, az));
    const [x1, y1] = toPx(...cityToWorld(bx, bz));
    sc.lineWidth = Math.max(1, width * scale);
    sc.beginPath();
    sc.moveTo(x0, y0);
    sc.lineTo(x1, y1);
    sc.stroke();
  };
  const R = 200;
  for (let i = -span; i <= span; i++) {
    const c = (i + 0.5) * BLOCK;
    if (Math.abs(c) > R) continue;
    const half = Math.sqrt(Math.max(0, R * R - c * c));
    line(c, -half, c, half, 3);
    line(-half, c, half, c, 3);
  }
  // The main road from the south gate, and the squares.
  line(0, 0, 0, R + 30, 5);
  sc.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [bx, bz] of [
    [0, 0],
    [3 * BLOCK, -2 * BLOCK],
  ]) {
    const [cx, cy] = toPx(...cityToWorld(bx, bz));
    sc.beginPath();
    sc.arc(cx, cy, 14 * scale, 0, Math.PI * 2);
    sc.fill();
  }
  // Fields.
  const fieldC = makeCanvas(px, px);
  const fc = fieldC.ctx;
  fc.fillStyle = '#000';
  fc.fillRect(0, 0, px, px);
  const yearC = makeCanvas(px, px);
  const yc = yearC.ctx;
  // Outside fields the year is "never", so filtered field edges do not appear early.
  yc.fillStyle = '#fff';
  yc.fillRect(0, 0, px, px);
  const cropC = makeCanvas(px, px);
  const cc = cropC.ctx;
  cc.fillStyle = '#000';
  cc.fillRect(0, 0, px, px);
  for (const f of fields()) {
    const [cx, cy] = toPx(f.x, f.z);
    for (const c of [fc, yc, cc]) {
      c.save();
      c.translate(cx, cy);
      c.rotate(-f.rot);
    }
    fc.fillStyle = 'rgb(140,140,140)';
    fc.fillRect((-f.w / 2) * scale, (-f.d / 2) * scale, f.w * scale, f.d * scale);
    fc.fillStyle = '#fff';
    for (let z = -f.d / 2 + 1.3; z < f.d / 2; z += 2.6) fc.fillRect((-f.w / 2) * scale, (z - 0.55) * scale, f.w * scale, Math.max(1, 1.1 * scale));
    const yv = Math.round(clamp01((f.born - FIELD_YEAR0) / FIELD_YEAR_SPAN) * 255);
    yc.fillStyle = `rgb(${yv},${yv},${yv})`;
    yc.fillRect((-f.w / 2) * scale, (-f.d / 2) * scale, f.w * scale, f.d * scale);
    const cv = Math.round(f.crop * 255);
    cc.fillStyle = `rgb(${cv},${cv},${cv})`;
    cc.fillRect((-f.w / 2) * scale, (-f.d / 2) * scale, f.w * scale, f.d * scale);
    for (const c of [fc, yc, cc]) c.restore();
  }
  const s = sc.getImageData(0, 0, px, px).data;
  const fd = fc.getImageData(0, 0, px, px).data;
  const yd = yc.getImageData(0, 0, px, px).data;
  const cd = cc.getImageData(0, 0, px, px).data;
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    data[k] = s[k];
    data[k + 1] = fd[k];
    data[k + 2] = yd[k];
    data[k + 3] = cd[k];
  }
  return dataTexture(data, px, px, false);
}

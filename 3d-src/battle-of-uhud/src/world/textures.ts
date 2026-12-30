/**
 * Procedural textures generated at run time (no image files): ground detail
 * noise and the ground map that paints the tracks of the event and trampled
 * earth onto the terrain. All original, made in code.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { hash2 } from '../core/noise';
import { DEPART_ROUTE, GROUND_MAP, LOCATIONS, MARCH_ROUTE, type Polyline, campTents, polyline } from './layout';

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

/**
 * Ground detail (tileable): R fine grain and gravel, G broad blotches, B small
 * stones, A streaks (for rock faces). Sampled at several world scales.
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
      const stones = clamp01((cell - 0.6) * 5) * (0.6 + 0.4 * pfbm(u, v, 48, 2, 81));
      const streak = pfbm(u * 0.25, v * 4, 8, 3, 91);
      data[k] = clamp01(grain * 1.15 - 0.05) * 255;
      data[k + 1] = blot * 255;
      data[k + 2] = stones * 255;
      data[k + 3] = streak * 255;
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
 * Ground map over GROUND_MAP: R the tracks of the event where there is no road, B trampled earth
 * (the camp and the ground before the mountain), G and A unused.
 */
export function createGroundMapTexture(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];
  const stroke = (ctx: CanvasRenderingContext2D, pl: Polyline, width: number) => {
    ctx.lineWidth = Math.max(1, width * scale);
    ctx.beginPath();
    pl.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  };

  const tracks = makeCanvas(px, px);
  const tc = tracks.ctx;
  tc.fillStyle = '#000';
  tc.fillRect(0, 0, px, px);
  tc.strokeStyle = '#fff';
  tc.lineCap = 'round';
  tc.lineJoin = 'round';
  // Beyond the road of the map, which the terrain draws itself.
  tc.globalAlpha = 0.6;
  stroke(tc, polyline(MARCH_ROUTE.pts.slice(-9)), 4);
  stroke(tc, DEPART_ROUTE, 5);
  tc.globalAlpha = 1;

  const trod = makeCanvas(px, px);
  const rc = trod.ctx;
  rc.fillStyle = '#000';
  rc.fillRect(0, 0, px, px);
  const blob = (x: number, z: number, r: number, a: number) => {
    const [cx, cy] = toPx(x, z);
    const g = rc.createRadialGradient(cx, cy, 0, cx, cy, r * scale);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    rc.fillStyle = g;
    rc.beginPath();
    rc.arc(cx, cy, r * scale, 0, Math.PI * 2);
    rc.fill();
  };
  blob(LOCATIONS.qurayshCamp.x, LOCATIONS.qurayshCamp.z, 170, 0.75);
  for (const t of campTents()) blob(t.x, t.z, 9, 0.5);
  blob(LOCATIONS.believers.x, LOCATIONS.believers.z, 120, 0.35);

  const t = tracks.ctx.getImageData(0, 0, px, px).data;
  const r = trod.ctx.getImageData(0, 0, px, px).data;
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    data[k] = t[k];
    data[k + 2] = r[k];
    data[k + 3] = 255;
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

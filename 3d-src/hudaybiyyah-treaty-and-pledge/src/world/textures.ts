/**
 * Procedural textures generated at run time (no image files): woven goat-hair
 * and cloth for the tents, ground detail noise, and the ground map that paints
 * tracks and trampled ground onto the terrain. All original, made in code.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { hash2 } from '../core/noise';
import { ALL_PATHS, CAMP_RADIUS, GROUND_MAP, LOCATIONS, tents } from './layout';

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
 * Tent fabrics (tileable, 1 tile ≈ 2 m): dark woven goat-hair strips sewn
 * side by side, and pale undyed cloth with seams. Returns two colour maps.
 */
export function createTentTextures(size = 256): { hair: THREE.CanvasTexture; cloth: THREE.CanvasTexture } {
  const make = (paint: (u: number, v: number) => [number, number, number]) => {
    const data = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [r, g, b] = paint(x / size, y / size);
        const k = (y * size + x) * 4;
        data[k] = r;
        data[k + 1] = g;
        data[k + 2] = b;
        data[k + 3] = 255;
      }
    }
    const { canvas, ctx } = makeCanvas(size, size);
    ctx.putImageData(new ImageData(data, size, size), 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.userData.shared = true;
    return tex;
  };
  // Goat hair: four woven strips per tile (each ~50 cm), with weave texture and a seam.
  const hair = make((u, v) => {
    const strip = Math.floor(u * 4);
    const su = u * 4 - strip;
    const tone = hash2(strip, 3, 11);
    const weave = 0.5 + 0.5 * Math.sin(v * size * 1.4 + Math.sin(u * size * 0.7) * 0.6);
    const fine = pfbm(u, v, 32, 3, 5);
    const seam = 1 - clamp01(Math.min(su, 1 - su) * 40);
    const lift = (tone - 0.5) * 18 + (fine - 0.5) * 22 + weave * 7 - seam * 14;
    return [44 + lift, 36 + lift * 0.9, 31 + lift * 0.8];
  });
  // Undyed cloth / hide: pale, blotched, with sewn panels.
  const cloth = make((u, v) => {
    const panel = Math.floor(u * 3);
    const pu = u * 3 - panel;
    const blot = pfbm(u, v, 4, 4, 23);
    const fine = pfbm(u, v, 48, 2, 29);
    const seam = 1 - clamp01(Math.min(pu, 1 - pu) * 60);
    const stain = clamp01((pfbm(u, v, 3, 3, 37) - 0.6) * 4) * 26;
    const l = (blot - 0.5) * 26 + (fine - 0.5) * 12 - seam * 26 - stain;
    return [206 + l, 190 + l, 160 + l * 0.9];
  });
  return { hair, cloth };
}

/**
 * Ground map over GROUND_MAP: R worn tracks and paths, G trampled ground in
 * and around the camp, B gravel pavement, A unused (1).
 */
export function createGroundMapTexture(px = 1024): THREE.DataTexture {
  const scale = px / GROUND_MAP.size;
  const toPx = (x: number, z: number): [number, number] => [(x - GROUND_MAP.minX) * scale, (z - GROUND_MAP.minZ) * scale];

  const tracks = makeCanvas(px, px);
  const tc = tracks.ctx;
  tc.fillStyle = '#000';
  tc.fillRect(0, 0, px, px);
  tc.strokeStyle = '#fff';
  tc.lineCap = 'round';
  tc.lineJoin = 'round';
  for (const p of ALL_PATHS) {
    tc.lineWidth = Math.max(1, p.width * scale);
    tc.globalAlpha = p.kind === 'path' ? 0.75 : 1;
    tc.beginPath();
    p.pts.forEach(([x, z], i) => {
      const [cx, cy] = toPx(x, z);
      if (i === 0) tc.moveTo(cx, cy);
      else tc.lineTo(cx, cy);
    });
    tc.stroke();
  }
  tc.globalAlpha = 1;

  // Trampled ground: the camp, the well, the hady ground, the tree and the meeting place.
  const trod = makeCanvas(px, px);
  const rc = trod.ctx;
  rc.fillStyle = '#000';
  rc.fillRect(0, 0, px, px);
  const blob = (x: number, z: number, r: number, a: number) => {
    const [cx, cy] = toPx(x, z);
    const g = rc.createRadialGradient(cx, cy, 0, cx, cy, r * scale);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.65, `rgba(255,255,255,${a * 0.75})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    rc.fillStyle = g;
    rc.beginPath();
    rc.arc(cx, cy, r * scale, 0, Math.PI * 2);
    rc.fill();
  };
  blob(0, 0, CAMP_RADIUS + 22, 0.85);
  blob(LOCATIONS.well.x, LOCATIONS.well.z, 14, 1);
  blob(LOCATIONS.hady.x, LOCATIONS.hady.z, 34, 0.7);
  blob(LOCATIONS.tree.x, LOCATIONS.tree.z, 40, 0.55);
  blob(LOCATIONS.meeting.x, LOCATIONS.meeting.z, 22, 0.8);
  // Darker trodden patches at the tents' doorways.
  rc.fillStyle = 'rgba(255,255,255,0.35)';
  for (const t of tents()) {
    const [cx, cy] = toPx(t.x + Math.sin(t.rot) * t.d * 0.7, t.z + Math.cos(t.rot) * t.d * 0.7);
    rc.beginPath();
    rc.arc(cx, cy, 2.4 * scale, 0, Math.PI * 2);
    rc.fill();
  }

  const s = tracks.ctx.getImageData(0, 0, px, px).data;
  const r = trod.ctx.getImageData(0, 0, px, px).data;
  const data = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    const k = i * 4;
    const x = i % px;
    const y = Math.floor(i / px);
    data[k] = s[k];
    data[k + 1] = r[k];
    data[k + 2] = clamp01((pfbm(x / px, y / px, 12, 4, 91) - 0.52) * 3) * 255;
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

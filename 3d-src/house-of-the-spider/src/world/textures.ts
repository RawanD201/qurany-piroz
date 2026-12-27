/**
 * Procedural textures generated at run time (no image files): weathered wood
 * for the fence, the garden ground, leaves and plaster for the house. All
 * original, made in code.
 */
import * as THREE from 'three';
import { createRng, fbm2 } from '../core/noise';

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  return { canvas, ctx };
}

function finish(canvas: HTMLCanvasElement, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  t.anisotropy = 8;
  return t;
}

/** Weathered, grey-brown wood with vertical grain, cracks and a few knots (v runs along the grain). */
export function createWoodTexture(size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size, size * 2);
  const img = ctx.createImageData(size, size * 2);
  const d = img.data;
  for (let y = 0; y < size * 2; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / (size * 2);
      const grain = fbm2(u * 40 + fbm2(u * 3, v * 2, 3, 5) * 6, v * 3, 4, 9);
      const streak = Math.sin(u * 140 + grain * 9) * 0.5 + 0.5;
      const crack = Math.pow(Math.abs(Math.sin(u * 23 + fbm2(u * 2, v * 6, 3, 2) * 3)), 40);
      const k = 0.5 + grain * 0.35 + streak * 0.12 - crack * 0.35;
      const i = (y * size + x) * 4;
      d[i] = 120 * k + 18;
      d[i + 1] = 108 * k + 14;
      d[i + 2] = 92 * k + 10;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const rng = createRng(17);
  for (let i = 0; i < 3; i++) {
    const x = rng() * size;
    const y = rng() * size * 2;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 9 + rng() * 6);
    g.addColorStop(0, 'rgba(40, 28, 18, 0.85)');
    g.addColorStop(1, 'rgba(40, 28, 18, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(canvas);
}

/** Garden ground: short grass over soil, tileable. */
export function createGroundTexture(size = 512): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      // Tileable noise: sample on a torus of four corners.
      const n = (fbm2(u * 8, v * 8, 4, 3) + fbm2((u + 1) * 8 - 8, v * 8, 4, 3)) * 0.5;
      const fine = fbm2(u * 64, v * 64, 2, 8);
      const soil = Math.max(0, Math.min(1, (n - 0.52) * 4));
      const gr = [62 + fine * 40, 88 + fine * 50, 38 + fine * 20];
      const so = [92 + fine * 30, 74 + fine * 24, 52 + fine * 18];
      const i = (y * size + x) * 4;
      d[i] = gr[0] + (so[0] - gr[0]) * soil;
      d[i + 1] = gr[1] + (so[1] - gr[1]) * soil;
      d[i + 2] = gr[2] + (so[2] - gr[2]) * soil;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // Blades of grass drawn over it.
  const rng = createRng(5);
  for (let i = 0; i < size * 14; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const l = 3 + rng() * 7;
    ctx.strokeStyle = `rgba(${70 + rng() * 60}, ${100 + rng() * 70}, ${40 + rng() * 30}, 0.5)`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 3, y - l);
    ctx.stroke();
  }
  return finish(canvas);
}

/** A leaf: green blade with a midrib and veins; transparent around it. `autumn` 0..1 browns it. */
export function createLeafTexture(autumn = 0, size = 128): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size, size * 2);
  const w = size;
  const h = size * 2;
  ctx.clearRect(0, 0, w, h);
  const green = [74, 118, 46];
  const brown = [146, 108, 52];
  const mix = (a: number[], b: number[], t: number) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const [r, g, b] = mix(green, brown, autumn);
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.beginPath();
  ctx.moveTo(w / 2, h);
  ctx.bezierCurveTo(w * 1.05, h * 0.7, w * 0.95, h * 0.2, w / 2, 0);
  ctx.bezierCurveTo(w * 0.05, h * 0.2, -w * 0.05, h * 0.7, w / 2, h);
  ctx.fill();
  ctx.strokeStyle = `rgba(${Math.min(255, r + 50)}, ${Math.min(255, g + 50)}, ${Math.min(255, b + 30)}, 0.7)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2, h);
  ctx.lineTo(w / 2, 4);
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let i = 1; i < 9; i++) {
    const y = h - (i / 9) * h * 0.9;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(w / 2, y);
      ctx.quadraticCurveTo(w / 2 + s * w * 0.2, y - h * 0.04, w / 2 + s * w * 0.4, y - h * 0.09);
      ctx.stroke();
    }
  }
  const t = finish(canvas, false);
  return t;
}

/** Lime-washed plaster over stone, for the house. */
export function createPlasterTexture(size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2((x / size) * 6, (y / size) * 6, 5, 21);
      const k = 0.82 + n * 0.22;
      const i = (y * size + x) * 4;
      d[i] = 222 * k;
      d[i + 1] = 210 * k;
      d[i + 2] = 190 * k;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finish(canvas);
}

/** Clay roof tiles in rows. */
export function createTileTexture(size = 256): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#8c4a2c';
  ctx.fillRect(0, 0, size, size);
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const y = (r / rows) * size;
    const off = r % 2 ? size / 16 : 0;
    for (let c = -1; c < 9; c++) {
      const x = c * (size / 8) + off;
      const g = ctx.createLinearGradient(x, y, x + size / 8, y);
      g.addColorStop(0, 'rgba(60, 25, 12, 0.5)');
      g.addColorStop(0.5, 'rgba(200, 120, 80, 0.25)');
      g.addColorStop(1, 'rgba(60, 25, 12, 0.5)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, size / 8, size / rows - 2);
    }
  }
  return finish(canvas);
}

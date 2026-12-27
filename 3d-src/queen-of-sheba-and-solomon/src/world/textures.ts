import * as THREE from 'three';
import { createRng } from '../core/noise';

/**
 * Procedural textures drawn on canvases at load time (original; no image
 * files). Each returns sRGB colour maps and, where useful, a normal map
 * derived from a height field.
 */

function canvas(size: number): { c: HTMLCanvasElement; g: CanvasRenderingContext2D } {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  return { c, g };
}

function finish(tex: THREE.Texture, srgb: boolean, repeat = true): THREE.Texture {
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Adds fine speckle noise to a canvas (stone grain). */
function grain(g: CanvasRenderingContext2D, size: number, amount: number, seed: number): void {
  const img = g.getImageData(0, 0, size, size);
  const d = img.data;
  const rng = createRng(seed);
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.9));
  }
  g.putImageData(img, 0, 0);
}

/** Normal map from a greyscale height canvas (Sobel). */
function normalFromHeight(src: HTMLCanvasElement, strength: number): THREE.Texture {
  const size = src.width;
  const sg = src.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  const h = sg.getImageData(0, 0, size, size).data;
  const { c, g } = canvas(size);
  const out = g.createImageData(size, size);
  const at = (x: number, y: number) => h[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      out.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  return finish(new THREE.CanvasTexture(c), false);
}

export interface StoneTextures {
  map: THREE.Texture;
  normalMap: THREE.Texture;
}

/**
 * Dressed ashlar masonry: courses of blocks with fine joints, per-block tint
 * and a slightly drafted (bevelled) margin. One texture tile = 4 m × 4 m.
 */
export function ashlarTextures(size: number, base: THREE.ColorRepresentation, seed: number, courses = 8): StoneTextures {
  const col = canvas(size);
  const hgt = canvas(size);
  const rng = createRng(seed);
  const baseC = new THREE.Color(base);
  const rowH = size / courses;
  col.g.fillStyle = `#${baseC.clone().multiplyScalar(0.62).getHexString()}`;
  col.g.fillRect(0, 0, size, size);
  hgt.g.fillStyle = '#000';
  hgt.g.fillRect(0, 0, size, size);
  const joint = Math.max(1, Math.round(size / 256));
  for (let r = 0; r < courses; r++) {
    let x = -rng() * rowH * 2;
    while (x < size) {
      const w = rowH * (1.3 + rng() * 1.6);
      const tint = 0.86 + rng() * 0.22;
      const c = baseC.clone().multiplyScalar(tint);
      c.r *= 0.97 + rng() * 0.06;
      c.b *= 0.95 + rng() * 0.06;
      const y0 = r * rowH + joint;
      const bw = w - joint * 2;
      const bh = rowH - joint * 2;
      // Wrap blocks horizontally so the texture tiles.
      for (const ox of [0, -size, size]) {
        const bx = x + ox + joint;
        if (bx > size || bx + bw < 0) continue;
        col.g.fillStyle = `#${c.getHexString()}`;
        col.g.fillRect(bx, y0, bw, bh);
        // Drafted margin: slightly darker rim.
        col.g.strokeStyle = `rgba(0,0,0,0.08)`;
        col.g.lineWidth = Math.max(1, rowH * 0.08);
        col.g.strokeRect(bx + rowH * 0.04, y0 + rowH * 0.04, bw - rowH * 0.08, bh - rowH * 0.08);
        const grad = hgt.g.createLinearGradient(0, y0, 0, y0 + bh);
        grad.addColorStop(0, '#9a9a9a');
        grad.addColorStop(0.12, '#ffffff');
        grad.addColorStop(0.88, '#f0f0f0');
        grad.addColorStop(1, '#8a8a8a');
        hgt.g.fillStyle = grad;
        hgt.g.fillRect(bx, y0, bw, bh);
      }
      x += w;
    }
  }
  grain(col.g, size, 26, seed + 1);
  grain(hgt.g, size, 40, seed + 2);
  return { map: finish(new THREE.CanvasTexture(col.c), true), normalMap: normalFromHeight(hgt.c, 2.2) };
}

/** Polished floor slabs with a darker inlaid border line every slab. One tile = 4 m × 4 m (2 × 2 slabs). */
export function floorTextures(size: number, base: THREE.ColorRepresentation, inlay: THREE.ColorRepresentation, seed: number): StoneTextures {
  const col = canvas(size);
  const hgt = canvas(size);
  const rng = createRng(seed);
  const baseC = new THREE.Color(base);
  const n = 2;
  const s = size / n;
  hgt.g.fillStyle = '#fff';
  hgt.g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const c = baseC.clone().multiplyScalar(0.92 + rng() * 0.12);
      col.g.fillStyle = `#${c.getHexString()}`;
      col.g.fillRect(i * s, j * s, s, s);
      // Soft veins.
      col.g.strokeStyle = `rgba(120, 100, 80, 0.10)`;
      col.g.lineWidth = Math.max(1, size / 300);
      for (let v = 0; v < 4; v++) {
        col.g.beginPath();
        let vx = i * s + rng() * s;
        let vy = j * s;
        col.g.moveTo(vx, vy);
        for (let k = 0; k < 8; k++) {
          vx += (rng() - 0.5) * s * 0.25;
          vy += s / 8;
          col.g.lineTo(vx, vy);
        }
        col.g.stroke();
      }
    }
  }
  const inlayC = new THREE.Color(inlay);
  col.g.strokeStyle = `#${inlayC.getHexString()}`;
  col.g.lineWidth = Math.max(2, size / 90);
  hgt.g.strokeStyle = '#555';
  hgt.g.lineWidth = Math.max(1, size / 300);
  for (let i = 0; i <= n; i++) {
    col.g.beginPath();
    col.g.moveTo(i * s, 0);
    col.g.lineTo(i * s, size);
    col.g.moveTo(0, i * s);
    col.g.lineTo(size, i * s);
    col.g.stroke();
    hgt.g.beginPath();
    hgt.g.moveTo(i * s, 0);
    hgt.g.lineTo(i * s, size);
    hgt.g.moveTo(0, i * s);
    hgt.g.lineTo(size, i * s);
    hgt.g.stroke();
  }
  grain(col.g, size, 10, seed + 3);
  return { map: finish(new THREE.CanvasTexture(col.c), true), normalMap: normalFromHeight(hgt.c, 1.2) };
}

/** Cedar-like wood grain. One tile = 2 m × 2 m. */
export function woodTexture(size: number, seed: number): THREE.Texture {
  const { c, g } = canvas(size);
  const rng = createRng(seed);
  g.fillStyle = '#6b3f24';
  g.fillRect(0, 0, size, size);
  const planks = 6;
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const tint = 0.85 + rng() * 0.3;
    g.fillStyle = `rgb(${Math.round(118 * tint)}, ${Math.round(72 * tint)}, ${Math.round(42 * tint)})`;
    g.fillRect(p * pw + 1, 0, pw - 2, size);
    g.strokeStyle = 'rgba(40, 20, 8, 0.22)';
    g.lineWidth = 1;
    for (let k = 0; k < 14; k++) {
      g.beginPath();
      let x = p * pw + rng() * pw;
      g.moveTo(x, 0);
      for (let y = 0; y <= size; y += size / 16) {
        x += (rng() - 0.5) * 3;
        g.lineTo(Math.min(p * pw + pw - 2, Math.max(p * pw + 2, x)), y);
      }
      g.stroke();
    }
  }
  grain(g, size, 14, seed + 5);
  return finish(new THREE.CanvasTexture(c), true);
}

/** Lime plaster (upper storeys of the tower houses), tinted by vertex colours. */
export function plasterTexture(size: number, seed: number): THREE.Texture {
  const { c, g } = canvas(size);
  g.fillStyle = '#ebe3d5';
  g.fillRect(0, 0, size, size);
  const rng = createRng(seed);
  for (let k = 0; k < 220; k++) {
    g.fillStyle = `rgba(${150 + rng() * 60}, ${130 + rng() * 50}, ${100 + rng() * 40}, ${0.04 + rng() * 0.05})`;
    const r = size * (0.02 + rng() * 0.08);
    g.beginPath();
    g.arc(rng() * size, rng() * size, r, 0, Math.PI * 2);
    g.fill();
  }
  grain(g, size, 18, seed + 7);
  return finish(new THREE.CanvasTexture(c), true);
}

/** Greyscale detail noise for the terrain (multiplied in the shader). */
export function groundDetailTexture(size: number): THREE.Texture {
  const { c, g } = canvas(size);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  const rng = createRng(91);
  for (let k = 0; k < size * 6; k++) {
    const v = Math.floor(90 + rng() * 80);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    const r = 1 + rng() * size * 0.012;
    g.beginPath();
    g.arc(rng() * size, rng() * size, r, 0, Math.PI * 2);
    g.fill();
  }
  grain(g, size, 50, 92);
  return finish(new THREE.CanvasTexture(c), false);
}

/**
 * A carved frieze band (one tile = one repeat of the motif): a row of stylised
 * ibexes for Sheba (the animal is common in ancient South Arabian art) or a
 * row of palmettes for Solomon's court. Original simple drawings.
 */
export function friezeTexture(kind: 'ibex' | 'palmette', width: number, height: number): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const bg = kind === 'ibex' ? '#c9ab78' : '#ddd2bd';
  const fg = kind === 'ibex' ? '#7a5a32' : '#8a7a62';
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);
  g.fillStyle = 'rgba(0,0,0,0.15)';
  g.fillRect(0, 0, width, height * 0.08);
  g.fillRect(0, height * 0.92, width, height * 0.08);
  g.strokeStyle = fg;
  g.fillStyle = fg;
  g.lineCap = 'round';
  g.lineWidth = height * 0.05;
  const cxm = width / 2;
  const cy = height * 0.58;
  if (kind === 'ibex') {
    // Body.
    g.beginPath();
    g.ellipse(cxm, cy, width * 0.22, height * 0.13, 0, 0, Math.PI * 2);
    g.fill();
    // Legs.
    for (const lx of [-0.15, -0.08, 0.1, 0.16]) {
      g.beginPath();
      g.moveTo(cxm + lx * width, cy + height * 0.08);
      g.lineTo(cxm + lx * width, cy + height * 0.3);
      g.stroke();
    }
    // Neck and head.
    g.beginPath();
    g.moveTo(cxm + width * 0.18, cy - height * 0.05);
    g.lineTo(cxm + width * 0.27, cy - height * 0.2);
    g.stroke();
    g.beginPath();
    g.ellipse(cxm + width * 0.29, cy - height * 0.21, width * 0.04, height * 0.05, 0.4, 0, Math.PI * 2);
    g.fill();
    // Great curved horn sweeping back.
    g.lineWidth = height * 0.045;
    g.beginPath();
    g.arc(cxm + width * 0.2, cy - height * 0.22, height * 0.17, -Math.PI * 0.1, -Math.PI * 0.95, true);
    g.stroke();
  } else {
    // Palmette: fan of leaves over a volute base.
    g.lineWidth = height * 0.04;
    for (let k = -4; k <= 4; k++) {
      const a = -Math.PI / 2 + k * 0.28;
      g.beginPath();
      g.moveTo(cxm, cy + height * 0.12);
      g.quadraticCurveTo(cxm + Math.cos(a) * height * 0.2, cy + Math.sin(a) * height * 0.2, cxm + Math.cos(a) * height * 0.38, cy + Math.sin(a) * height * 0.38 + height * 0.05);
      g.stroke();
    }
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(cxm + s * height * 0.14, cy + height * 0.2, height * 0.09, 0, Math.PI * 2);
      g.stroke();
    }
  }
  return finish(new THREE.CanvasTexture(c), true);
}

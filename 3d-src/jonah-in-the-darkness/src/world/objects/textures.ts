import * as THREE from 'three';
import { createRng, fbm2 } from '../../core/noise';

/** Canvas textures generated in code (no image files). */

function canvas(w: number, h: number): { c: HTMLCanvasElement | OffscreenCanvas; g: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D } | null {
  try {
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      return g ? { c, g } : null;
    }
    if (typeof OffscreenCanvas !== 'undefined') {
      const c = new OffscreenCanvas(w, h);
      const g = c.getContext('2d');
      return g ? { c, g } : null;
    }
  } catch {
    /* no canvas */
  }
  return null;
}

function finish(c: HTMLCanvasElement | OffscreenCanvas | null, repeat: [number, number]): THREE.Texture {
  const tex = c ? new THREE.CanvasTexture(c as HTMLCanvasElement) : new THREE.Texture();
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Weathered wooden planks; seams run along the texture's u direction. */
export function createPlankTexture(size = 512, planks = 12): THREE.Texture {
  const cv = canvas(size, size);
  if (!cv) return finish(null, [1, 1]);
  const { c, g } = cv;
  const rng = createRng(8812);
  const img = g.createImageData(size, size);
  const ph = size / planks;
  for (let y = 0; y < size; y++) {
    const plank = Math.floor(y / ph);
    const tone = 0.78 + 0.22 * (((plank * 7919) % 13) / 13);
    for (let x = 0; x < size; x++) {
      const grain = fbm2(x * 0.012 + plank * 9.1, y * 0.18, 4, 2);
      const v = tone * (0.7 + 0.45 * grain);
      const inPlank = (y % ph) / ph;
      const seam = inPlank < 0.05 || inPlank > 0.96 ? 0.45 : 1;
      const k = (y * size + x) * 4;
      img.data[k] = Math.min(255, 118 * v * seam);
      img.data[k + 1] = Math.min(255, 86 * v * seam);
      img.data[k + 2] = Math.min(255, 58 * v * seam);
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // Butt joints.
  g.fillStyle = 'rgba(20, 12, 6, 0.6)';
  for (let p = 0; p < planks; p++) {
    const x = Math.floor(rng() * size);
    g.fillRect(x, p * ph, 2, ph);
  }
  return finish(c, [1, 1]);
}

/** Undyed linen sail cloth with vertical seams and soft weathering. */
export function createSailTexture(size = 256): THREE.Texture {
  const cv = canvas(size, size);
  if (!cv) return finish(null, [1, 1]);
  const { c, g } = cv;
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2(x * 0.02, y * 0.02, 4, 6);
      const weave = 0.96 + 0.04 * Math.sin(x * 1.7) * Math.sin(y * 1.9);
      const seam = x % Math.floor(size / 8) < 2 ? 0.82 : 1;
      const band = y % Math.floor(size / 6) < 2 ? 0.88 : 1;
      const v = (0.78 + 0.22 * n) * weave * seam * band;
      const k = (y * size + x) * 4;
      img.data[k] = 216 * v;
      img.data[k + 1] = 200 * v;
      img.data[k + 2] = 168 * v;
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return finish(c, [1, 1]);
}

/** Lime-plastered walls for the distant town. */
export function createWallTexture(size = 128): THREE.Texture {
  const cv = canvas(size, size);
  if (!cv) return finish(null, [1, 1]);
  const { c, g } = cv;
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2(x * 0.05, y * 0.05, 4, 13);
      const v = 0.75 + 0.3 * n;
      const k = (y * size + x) * 4;
      img.data[k] = 200 * v;
      img.data[k + 1] = 186 * v;
      img.data[k + 2] = 160 * v;
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return finish(c, [1, 1]);
}

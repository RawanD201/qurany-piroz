// The kiswah as it is: its woven calligraphy, its gold embroidery and its door curtain.
//
// The explorer first shows a generated kiswah (so nothing waits on these files); once it is running,
// these pictures are loaded and swapped in. If they cannot be loaded, the generated one stays.
//
// Sources and licences (see ASSETS_LICENSES.md):
//   - embroidery.webp: the belt and the pieces beneath it, drawn for this explorer with their own
//     verses, piece by piece, by scripts/make-kiswah-embroidery.sh from data/kiswah-plan.ts. The
//     dedication panel in it is from a photograph of the real one: "Kiswah, Kaaba - 7 May 2016
//     (cropped-01)" by Abdullah Shakoor (Wikimedia Commons, CC0).
//   - sitara.webp: the door curtain, from "Kiswah of the Golden Door of Kaaba - 2016" by
//     Abdullah Shakoor (Wikimedia Commons, CC0), cropped to the curtain and scaled.
//   - weave.webp: one repeat of the calligraphy woven into the black silk, from "Kiswah
//     fragment, Rarities of Muslim culture (2021-07-06) 01.jpg" by Vyacheslav Kirillin
//     (Wikimedia Commons, CC BY-SA 4.0), made with scripts/process-kiswah-weave.py; this
//     adaptation is shared under CC BY-SA 4.0.

import { RepeatWrapping, SRGBColorSpace, Texture } from 'three';
import embroideryUrl from '../assets/kiswah/embroidery.webp?url';
import sitaraUrl from '../assets/kiswah/sitara.webp?url';
import weaveUrl from '../assets/kiswah/weave.webp?url';
import { normalCanvas, surfaceCanvas } from './canvas';
import type { TextureSet } from './textures';

export interface KiswahPhotoOptions {
  anisotropy: number;
  detailMaps: boolean;
  /** The widest the embroidery's picture may be, pixels. */
  embroideryWidth: number;
}

export interface KiswahPhotos {
  embroidery: TextureSet;
  sitara: TextureSet;
  weave: TextureSet;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });
}

/** How the thread and the cloth of a picture take the light. */
interface Look {
  /** How metallic the thread is, and the black cloth. (Black as a metal reflects nothing, so the
   *  cloth of the embroidery stays as black as the silk it lies on instead of mirroring the sky.) */
  metal: number;
  cloth: number;
  /** How rough the cloth is, and how much smoother the thread. */
  dull: number;
  polish: number;
  /** How strongly the relief shows. */
  relief: number;
}

/**
 * Relief and metal maps from the photograph itself: the gold and silver thread is the bright
 * part of the image, so brightness gives both where the embroidery is raised and where it is
 * metal. Computed at a reduced size; these maps only need to be approximate.
 */
function detailFrom(image: HTMLImageElement | HTMLCanvasElement, most: number, look: Look): { normal: HTMLCanvasElement; surface: HTMLCanvasElement } {
  const sourceWidth = image instanceof HTMLImageElement ? image.naturalWidth : image.width;
  const sourceHeight = image instanceof HTMLImageElement ? image.naturalHeight : image.height;
  const width = Math.min(most, sourceWidth);
  const height = Math.round((sourceHeight / sourceWidth) * width);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.drawImage(image, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height).data;
  const heightMap = new Float32Array(width * height);
  const metal = new Float32Array(width * height);
  const rough = new Float32Array(width * height);
  for (let i = 0; i < heightMap.length; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const thread = Math.min(1, Math.max(0, (luminance - 0.22) / 0.25));
    heightMap[i] = luminance;
    metal[i] = look.cloth + (look.metal - look.cloth) * thread;
    rough[i] = look.dull - thread * look.polish;
  }
  return { normal: normalCanvas(heightMap, width, height, look.relief), surface: surfaceCanvas(width, height, rough, metal) };
}

/** The picture no wider than `width` (smaller graphics cards are spared the full size). */
function atMost(image: HTMLImageElement, width: number): HTMLImageElement | HTMLCanvasElement {
  if (image.naturalWidth <= width) return image;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((image.naturalHeight / image.naturalWidth) * width);
  const ctx = canvas.getContext('2d');
  if (!ctx) return image;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function toTexture(source: HTMLImageElement | HTMLCanvasElement, colour: boolean, anisotropy: number, repeat = false): Texture {
  const texture = new Texture(source);
  if (colour) texture.colorSpace = SRGBColorSpace;
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

async function loadSet(
  url: string,
  options: KiswahPhotoOptions,
  size: { width: number; detail: number },
  look: Look
): Promise<TextureSet> {
  const image = atMost(await loadImage(url), size.width);
  const set: TextureSet = { map: toTexture(image, true, options.anisotropy), normalStrength: 0.9 };
  if (options.detailMaps) {
    const detail = detailFrom(image, size.detail, look);
    set.normalMap = toTexture(detail.normal, false, options.anisotropy);
    const surface = toTexture(detail.surface, false, options.anisotropy);
    set.roughnessMap = surface;
    set.metalnessMap = surface;
  }
  return set;
}

/** The black silk (sRGB): the ground, and the woven letters a shade lighter, as they read. */
const SILK = [10, 10, 12];
const LETTERS = [60, 60, 66];

/**
 * The silk from the weave tile (letters light, ground dark): its colour; its relief (the letters
 * stand slightly proud, with the twill's fine ribs and a soft fold); and its sheen (the woven
 * letters are smoother than the ground, so they catch the light differently). The tile repeats.
 */
async function loadWeave(options: { anisotropy: number; detailMaps: boolean }): Promise<TextureSet> {
  const image = await loadImage(weaveUrl);
  const read = (width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('2D canvas unavailable');
    ctx.drawImage(image, 0, 0, width, height);
    return { canvas, ctx, pixels: ctx.getImageData(0, 0, width, height) };
  };
  const full = read(image.naturalWidth, image.naturalHeight);
  const data = full.pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const m = data[i] / 255;
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(SILK[c] + (LETTERS[c] - SILK[c]) * m);
  }
  full.ctx.putImageData(full.pixels, 0, 0);
  const set: TextureSet = { map: toTexture(full.canvas, true, options.anisotropy, true), normalStrength: 0.6 };
  if (options.detailMaps) {
    const w = Math.round(image.naturalWidth / 2);
    const h = Math.round(image.naturalHeight / 2);
    const half = read(w, h).pixels.data;
    const heightMap = new Float32Array(w * h);
    const rough = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = y * w + x;
        const m = half[k * 4] / 255;
        const twill = ((x + y) % 4) / 4;
        const fold = Math.sin((x / w) * Math.PI * 2) * 0.5 + 0.5;
        heightMap[k] = m * 0.6 + twill * 0.1 + fold * 0.35;
        rough[k] = 0.86 - m * 0.44;
      }
    }
    set.normalMap = toTexture(normalCanvas(heightMap, w, h, 1.5), false, options.anisotropy, true);
    set.roughnessMap = toTexture(surfaceCanvas(w, h, rough), false, options.anisotropy, true);
  }
  return set;
}

export async function loadKiswahPhotos(options: KiswahPhotoOptions): Promise<KiswahPhotos> {
  const [embroidery, sitara, weave] = await Promise.all([
    loadSet(embroideryUrl, options, { width: options.embroideryWidth, detail: 2048 }, { metal: 0.45, cloth: 1, dull: 0.92, polish: 0.5, relief: 1.1 }),
    loadSet(sitaraUrl, options, { width: 4096, detail: 512 }, { metal: 1, cloth: 0, dull: 0.66, polish: 0.36, relief: 2.2 }),
    loadWeave(options),
  ]);
  return { embroidery, sitara, weave };
}

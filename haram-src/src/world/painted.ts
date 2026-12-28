// Small painted textures used in more than one place: signs, prayer carpets, palm leaves and the
// map of the miqats. Drawn on canvases at run time, like those of textures.ts.
//
// Signs name places in Arabic, as the real ones do; they carry no verses.

import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { mulberry32 } from './canvas';

export const ARABIC_FONTS = '"Geeza Pro", "Noto Naskh Arabic", "Noto Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif';

export function paintCanvas(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, anisotropy = 4): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

export interface SignLine {
  text: string;
  /** Height of the letters, as a fraction of the sign's height. */
  size: number;
  color?: string;
}

/** Lines of text centred on `ctx`, shrunk to fit its width. */
export function centredLines(ctx: CanvasRenderingContext2D, lines: readonly SignLine[], color: string, margin = 0.08): void {
  const { width, height } = ctx.canvas;
  const total = lines.reduce((sum, line) => sum + line.size * 1.45, 0);
  let y = height / 2 - (total * height) / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of lines) {
    const row = line.size * 1.45 * height;
    let size = line.size * height;
    ctx.direction = /[\u0600-\u06ff]/.test(line.text) ? 'rtl' : 'ltr';
    ctx.font = `bold ${size}px ${ARABIC_FONTS}`;
    const fit = (width * (1 - 2 * margin)) / Math.max(1, ctx.measureText(line.text).width);
    if (fit < 1) {
      size *= fit;
      ctx.font = `bold ${size}px ${ARABIC_FONTS}`;
    }
    ctx.fillStyle = line.color ?? color;
    ctx.fillText(line.text, width / 2, y + row / 2 + size * 0.06);
    y += row;
  }
}

/** A sign: a plain panel with a thin double border. `aspect` is its width over its height. */
export function signTexture(lines: readonly SignLine[], aspect: number, style: { ground: string; ink: string; edge?: string }, height = 256): CanvasTexture {
  return paintCanvas(Math.round(height * aspect), height, (ctx) => {
    const { width } = ctx.canvas;
    ctx.fillStyle = style.ground;
    ctx.fillRect(0, 0, width, height);
    const shade = ctx.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, 'rgba(255,255,255,0.10)');
    shade.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = style.edge ?? style.ink;
    const inset = height * 0.055;
    ctx.lineWidth = height * 0.022;
    ctx.strokeRect(inset, inset, width - 2 * inset, height - 2 * inset);
    ctx.lineWidth = height * 0.008;
    ctx.strokeRect(inset * 1.7, inset * 1.7, width - 3.4 * inset, height - 3.4 * inset);
    centredLines(ctx, lines, style.ink);
  });
}

/** A sign of the Mas'a: plain lettering on white, or on a ground that runs from navy to green, with arrows. */
export function masaSignTexture(lines: readonly SignLine[], aspect: number, ground: readonly [string, string], ink: string, arrows: 'up' | 'down' | null, anisotropy = 4): CanvasTexture {
  const height = 320;
  return paintCanvas(
    Math.round(height * aspect),
    height,
    (ctx) => {
      const { width } = ctx.canvas;
      const shade = ctx.createLinearGradient(0, 0, width, 0);
      shade.addColorStop(0, ground[0]);
      shade.addColorStop(1, ground[1]);
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
      centredLines(ctx, lines, ink, arrows ? 0.15 : 0.06);
      if (!arrows) return;
      ctx.fillStyle = ink;
      for (const x of [width * 0.075, width * 0.925]) {
        ctx.save();
        ctx.translate(x, height / 2);
        if (arrows === 'up') ctx.rotate(Math.PI);
        ctx.fillRect(-height * 0.022, -height * 0.26, height * 0.044, height * 0.36);
        ctx.beginPath();
        ctx.moveTo(-height * 0.085, height * 0.08);
        ctx.lineTo(height * 0.085, height * 0.08);
        ctx.lineTo(0, height * 0.26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    },
    anisotropy
  );
}

/** Metres covered by one repeat of the carpet: one place to pray across, one row deep. */
export const CARPET_REPEAT = { width: 0.72, depth: 1.25 } as const;

/** A mosque carpet: rows of places to pray, each under a plain arch pointing towards v = 1. */
export function carpetTexture(base: string, light: string, dark: string, anisotropy = 4): CanvasTexture {
  const texture = paintCanvas(
    256,
    448,
    (ctx) => {
      const { width: w, height: h } = ctx.canvas;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      // The line between two rows.
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, w, h * 0.022);
      ctx.fillRect(0, h * 0.036, w, h * 0.008);
      const arch = (inset: number) => {
        const x0 = w * inset;
        const x1 = w * (1 - inset);
        ctx.beginPath();
        ctx.moveTo(x0, h);
        ctx.lineTo(x0, h * (0.33 + inset * 0.3));
        ctx.quadraticCurveTo(x0, h * (0.2 + inset * 0.25), w / 2, h * (0.07 + inset * 0.5));
        ctx.quadraticCurveTo(x1, h * (0.2 + inset * 0.25), x1, h * (0.33 + inset * 0.3));
        ctx.lineTo(x1, h);
      };
      arch(0.06);
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.strokeStyle = light;
      ctx.lineWidth = w * 0.018;
      ctx.stroke();
      arch(0.13);
      ctx.fillStyle = base;
      ctx.fill();
      ctx.lineWidth = w * 0.007;
      ctx.stroke();
      // A small eight-pointed flower under the arch, and the pile's fine grain.
      ctx.translate(w / 2, h * 0.33);
      ctx.fillStyle = light;
      for (let k = 0; k < 8; k++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -w * 0.07, w * 0.018, w * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 9000; i++) {
        const x = (i * 97.13) % w;
        const y = (i * 57.71 + ((i * 31) % 17)) % h;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)';
        ctx.fillRect(x, y, 1.6, 2.4);
      }
    },
    anisotropy
  );
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** A date palm's leaf, from its stem (v = 0) to its tip, cut out by its alpha. */
export function palmLeafTexture(): CanvasTexture {
  return paintCanvas(128, 512, (ctx) => {
    const { width: w, height: h } = ctx.canvas;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 74; i++) {
      const t = i / 74;
      const y = h * (1 - t);
      const reach = w * 0.49 * Math.sin(Math.PI * (0.1 + 0.82 * t)) ** 0.7;
      for (const side of [-1, 1]) {
        const green = 74 + ((i * 29 + (side > 0 ? 11 : 0)) % 34);
        ctx.strokeStyle = `rgb(${green * 0.72}, ${green + 16}, ${green * 0.46})`;
        ctx.lineWidth = 4.4 - 2 * t;
        ctx.beginPath();
        ctx.moveTo(w / 2, y);
        ctx.quadraticCurveTo(w / 2 + side * reach * 0.55, y - h * 0.035, w / 2 + side * reach, y - h * (0.075 + 0.02 * ((i * 7) % 3)));
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#9a9a5c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w / 2, h);
    ctx.lineTo(w / 2, h * 0.04);
    ctx.stroke();
  });
}

/** Plain hand-laid plaster: nearly white, with faint clouds and trowel marks, to be tinted. It repeats. */
export function plasterTexture(anisotropy: number): CanvasTexture {
  const size = 512;
  const random = mulberry32(611);
  const texture = paintCanvas(
    size,
    size,
    (ctx) => {
      ctx.fillStyle = '#fbfaf7';
      ctx.fillRect(0, 0, size, size);
      // Drawn again across the edges, so that the pattern has no seam.
      const wrapped = (x: number, y: number, r: number, draw: (x: number, y: number) => void) => {
        for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) if (x + dx > -r && x + dx < size + r && y + dy > -r && y + dy < size + r) draw(x + dx, y + dy);
      };
      for (let k = 0; k < 46; k++) {
        const r = 30 + random() * 90;
        const shade = random() < 0.5 ? '120,100,70' : '255,255,255';
        const strength = 0.025 + random() * 0.03;
        wrapped(random() * size, random() * size, r, (x, y) => {
          const cloud = ctx.createRadialGradient(x, y, 0, x, y, r);
          cloud.addColorStop(0, `rgba(${shade},${strength})`);
          cloud.addColorStop(1, `rgba(${shade},0)`);
          ctx.fillStyle = cloud;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        });
      }
      ctx.lineWidth = 1;
      for (let k = 0; k < 420; k++) {
        const turn = random() * Math.PI;
        const long = 8 + random() * 26;
        ctx.strokeStyle = random() < 0.5 ? 'rgba(110,92,64,0.07)' : 'rgba(255,255,255,0.16)';
        wrapped(random() * size, random() * size, 40, (x, y) => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(turn) * long, y + Math.sin(turn) * long);
          ctx.stroke();
        });
      }
    },
    anisotropy
  );
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/**
 * What Quraysh painted inside the Kaaba. Al-Azraqi says that they adorned its ceiling,
 * its walls and its pillars, with trees among other pictures. Only the plants are shown
 * here: the pictures of prophets and angels that he also mentions are left out on
 * purpose. The drawings themselves are a reconstruction, in earth colours.
 *
 * One picture: the upper half a frieze that repeats sideways, below it a palm, a
 * second tree, and a star for the ceiling.
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { mulberry32 } from '../core/math';

const INK = '#2f2119';
const RED = '#8a3318';
const GREEN = '#4a5a34';
const OCHRE = '#b07a2c';
const SIZE = 2048;

type Pen = CanvasRenderingContext2D;

/** A leaf from (x, y) along `a`. */
function leaf(g: Pen, x: number, y: number, a: number, l: number, w: number, fill: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.45, -w, l, 0);
  g.quadraticCurveTo(l * 0.45, w, 0, 0);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();
  g.beginPath();
  g.moveTo(l * 0.12, 0);
  g.lineTo(l * 0.84, 0);
  g.stroke();
  g.restore();
}

/** A vine that runs in waves between two borders. */
function frieze(g: Pen, w: number, h: number, rand: () => number): void {
  for (const [y, t, c] of [[14, 20, RED], [44, 7, INK], [h - 34, 20, RED], [h - 51, 7, INK]] as const) {
    g.fillStyle = c;
    g.fillRect(0, y, w, t);
  }
  // Beads between the lines.
  for (let x = 0; x < w; x += 64) {
    for (const y of [72, h - 78]) {
      g.fillStyle = OCHRE;
      g.beginPath();
      g.arc(x + 32, y, 9, 0, 7);
      g.fill();
    }
  }
  const mid = h / 2;
  const high = h * 0.19;
  const waves = 4;
  const at = (x: number): number => mid + Math.sin((x / w) * waves * Math.PI * 2) * high;
  g.strokeStyle = GREEN;
  g.lineWidth = 15;
  g.lineCap = 'round';
  g.beginPath();
  for (let x = -20; x <= w + 20; x += 8) g.lineTo(x, at(x));
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.stroke();
  for (let i = 0; i < waves * 2; i++) {
    // Into each bend a tendril curls, and carries grapes and leaves.
    const x = ((i + 0.75) / (waves * 2)) * w;
    const up = i % 2 ? 1 : -1;
    const cy = mid + up * high * 0.12;
    g.strokeStyle = GREEN;
    g.lineWidth = 9;
    g.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * Math.PI * 2.4;
      const r = 118 - k * 1.9;
      g.lineTo(x + Math.cos(a * up - 2.4) * r, cy + Math.sin(a * up - 2.4) * r * 0.92);
    }
    g.stroke();
    for (let row = 0; row < 5; row++) {
      for (let k = 0; k < 5 - row; k++) {
        g.fillStyle = RED;
        g.beginPath();
        g.arc(x + (k - (4 - row) / 2) * 21, cy - 30 + row * 18, 11.5, 0, 7);
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 2;
        g.stroke();
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + 0.3;
      leaf(g, x + Math.cos(a) * 112, cy + Math.sin(a) * 104, a + 0.7 * up, 52 + rand() * 12, 21, k % 3 ? GREEN : OCHRE);
    }
  }
}

function palm(g: Pen, w: number, h: number): void {
  const cx = w / 2;
  const crown = h * 0.34;
  g.fillStyle = OCHRE;
  g.beginPath();
  g.moveTo(cx - 34, h - 60);
  g.lineTo(cx - 17, crown);
  g.lineTo(cx + 17, crown);
  g.lineTo(cx + 34, h - 60);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  for (let y = crown + 26; y < h - 70; y += 30) {
    const half = 17 + ((y - crown) / (h - 60 - crown)) * 17;
    g.beginPath();
    g.moveTo(cx - half, y - 11);
    g.lineTo(cx, y + 9);
    g.lineTo(cx + half, y - 11);
    g.stroke();
  }
  // Fronds rise and bow under their own weight.
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + ((i - 5) / 5) * 1.75;
    const l = 214 - Math.abs(i - 5) * 9;
    const path: Array<[number, number]> = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14;
      path.push([cx + Math.cos(a) * l * t * 1.05, crown + Math.sin(a) * l * t + 118 * t * t * (0.35 + Math.abs(i - 5) * 0.13)]);
    }
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.beginPath();
    for (const [x, y] of path) g.lineTo(x, y);
    g.stroke();
    g.lineWidth = 5.5;
    g.strokeStyle = GREEN;
    for (let k = 2; k < 14; k++) {
      const [x, y] = path[k];
      const dir = Math.atan2(path[k + 1][1] - path[k - 1][1], path[k + 1][0] - path[k - 1][0]);
      const r = 47 * (1 - (k / 14) * 0.6);
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(dir + s * 0.85) * r, y + Math.sin(dir + s * 0.85) * r);
        g.stroke();
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 16; k++) {
      g.fillStyle = RED;
      g.beginPath();
      g.arc(cx + s * (44 + (k % 4) * 11 - Math.floor(k / 4) * 3), crown + 44 + Math.floor(k / 4) * 19, 9, 0, 7);
      g.fill();
    }
  }
  g.fillStyle = RED;
  g.fillRect(40, h - 60, w - 80, 12);
}

/** A tree with paired branches, fruit at the end of each. */
function fruitTree(g: Pen, w: number, h: number): void {
  const cx = w / 2;
  g.strokeStyle = INK;
  g.lineCap = 'round';
  g.lineWidth = 20;
  g.beginPath();
  g.moveTo(cx, h - 60);
  g.lineTo(cx, 150);
  g.stroke();
  for (let i = 0; i < 6; i++) {
    const y = h - 230 - i * 112;
    const l = 176 - i * 17;
    for (const s of [-1, 1]) {
      g.lineWidth = 11 - i;
      g.strokeStyle = INK;
      g.beginPath();
      g.moveTo(cx, y);
      g.quadraticCurveTo(cx + s * l * 0.62, y - 8, cx + s * l, y - 92);
      g.stroke();
      for (let k = 1; k <= 4; k++) {
        const t = k / 4.4;
        const [x, yy] = [cx + s * l * (1.24 * t - 0.24 * t * t), y - 16 * t * (1 - t) - 92 * t * t];
        leaf(g, x, yy, (s > 0 ? -0.2 : Math.PI + 0.2) - s * 0.9, 52, 16, GREEN);
        leaf(g, x, yy, (s > 0 ? 0.5 : Math.PI - 0.5) + s * 0.4, 46, 15, GREEN);
      }
      g.fillStyle = RED;
      g.beginPath();
      g.arc(cx + s * l, y - 104, 22, 0, 7);
      g.fill();
      g.lineWidth = 4;
      g.stroke();
    }
  }
  leaf(g, cx, 160, -Math.PI / 2, 92, 30, GREEN);
  g.fillStyle = RED;
  g.fillRect(40, h - 60, w - 80, 12);
}

function star(g: Pen, w: number): void {
  const c = w / 2;
  g.strokeStyle = RED;
  g.lineWidth = 12;
  g.strokeRect(26, 26, w - 52, w - 52);
  for (let i = 0; i < 8; i++) leaf(g, c, c, (i * Math.PI) / 4, i % 2 ? 150 : 196, i % 2 ? 26 : 40, i % 2 ? GREEN : OCHRE);
  g.fillStyle = RED;
  g.beginPath();
  g.arc(c, c, 34, 0, 7);
  g.fill();
}

export function drawPaintings(): Texture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d');
  if (!g) return null;
  const half = SIZE / 2;
  const quarter = SIZE / 4;
  frieze(g, SIZE, half, mulberry32(605));
  const place = (x: number, w: number, h: number, draw: (w: number, h: number) => void): void => {
    g.save();
    g.translate(x, half);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    draw(w, h);
    g.restore();
  };
  place(0, quarter, half, (w, h) => palm(g, w, h));
  place(quarter, quarter, half, (w, h) => fruitTree(g, w, h));
  g.save();
  g.translate(half, half);
  g.scale(1, 2);
  star(g, quarter);
  g.restore();
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  return tex;
}

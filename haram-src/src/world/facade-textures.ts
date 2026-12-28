// The mosque from outside, painted from photographs of it as it is today: grey-veined marble walls with
// cream carved bands and thin green lines, triple windows, the patterned facing of the great gates with
// their black-and-white arches, and the minarets' white shafts on grey bases. One sheet for all of it,
// and one repeating pattern for the gates' facing.

import { TAU, makeCanvas, mulberry32, normalCanvas, readChannel, type Painted } from './canvas';
import { mouldings, paintSheet, veins, type Ctx, type Pass, type Region } from './sheet';

export const FACADE_SHEET = {
  /** One bay of the outer wall: its foot, a storey of windows, and the cornice under the roof. */
  base: { x: 0, y: 0, w: 352, h: 410, size: [9, 10.5] },
  storey: { x: 0, y: 426, w: 352, h: 312, size: [9, 8] },
  cornice: { x: 0, y: 754, w: 352, h: 72, size: [9, 1.8] },
  grey: { x: 0, y: 842, w: 352, h: 182, size: [5, 2.6] },
  /** One side of a minaret's square foot, and one of its eight-sided shaft. */
  minaretBase: { x: 368, y: 0, w: 240, h: 800, size: [7.2, 24] },
  shaft: { x: 624, y: 0, w: 128, h: 500, size: [2.4, 9] },
  /** A triple window over a gate. */
  triple: { x: 768, y: 0, w: 256, h: 256, size: [4.4, 4.4] },
  voussoirs: { x: 768, y: 272, w: 256, h: 64, size: [2.4, 0.6] },
  gateCornice: { x: 768, y: 352, w: 256, h: 136, size: [3, 1.6] },
  cream: { x: 768, y: 504, w: 256, h: 136, size: [4, 2.1] },
  balcony: { x: 768, y: 656, w: 256, h: 128, size: [2, 1.1] },
  frieze: { x: 768, y: 800, w: 256, h: 70, size: [4, 1.1] },
} as const satisfies Record<string, Region>;

const CREAM = '#eee5d2';
const CREAM_DARK = '#d5c7a9';
const GREEN = '#4f7d63';
const GOLD = '#c4993f';

/** Courses of grey marble, each block with its own tone and veins. */
function greyMarble(ctx: Ctx, pass: Pass, random: () => number, x: number, y: number, w: number, h: number, course = 0.75, block = 1.5): void {
  const rows = Math.max(1, Math.round(h / course));
  const tall = h / rows;
  for (let r = 0; r < rows; r++) {
    const columns = Math.max(1, Math.round(w / block));
    const wide = w / columns;
    for (let c = -1; c <= columns; c++) {
      const bx = Math.max(x, x + (c + (r % 2 ? 0.5 : 0)) * wide);
      const right = Math.min(x + w, x + (c + 1 + (r % 2 ? 0.5 : 0)) * wide);
      if (right - bx < 0.02) continue;
      if (pass === 'height') {
        ctx.fillStyle = '#777';
        ctx.fillRect(bx, y + r * tall, right - bx, tall);
        ctx.fillStyle = '#ddd';
        ctx.fillRect(bx + 0.02, y + r * tall + 0.02, right - bx - 0.04, tall - 0.04);
        continue;
      }
      const t = (random() - 0.5) * 16;
      const warm = (random() - 0.5) * 8;
      ctx.fillStyle = `rgb(${188 + t + warm}, ${188 + t}, ${189 + t - warm})`;
      ctx.fillRect(bx, y + r * tall, right - bx, tall);
      veins(ctx, random, bx, y + r * tall, right - bx, tall, '#8b8780', 5, 0.022);
      veins(ctx, random, bx, y + r * tall, right - bx, tall, '#d9d6d1', 2, 0.02);
      ctx.strokeStyle = 'rgba(96,92,86,0.6)';
      ctx.lineWidth = 0.02;
      ctx.strokeRect(bx, y + r * tall, right - bx, tall);
    }
  }
}

/** A window with a pointed head. */
function pointed(ctx: Ctx, cx: number, top: number, bottom: number, half: number): void {
  const rise = half * 1.35;
  ctx.beginPath();
  ctx.moveTo(cx - half, bottom);
  ctx.lineTo(cx - half, top + rise);
  ctx.quadraticCurveTo(cx - half * 0.9, top + rise * 0.35, cx, top);
  ctx.quadraticCurveTo(cx + half * 0.9, top + rise * 0.35, cx + half, top + rise);
  ctx.lineTo(cx + half, bottom);
  ctx.closePath();
}

/** Its frame, dark glass and bronze lattice. */
function latticeWindow(ctx: Ctx, pass: Pass, cx: number, top: number, bottom: number, half: number): void {
  const colour = pass === 'color';
  for (const [grow, tone, raised] of [
    [0.3, CREAM, '#fff'],
    [0.2, CREAM_DARK, '#aaa'],
    [0.12, '#f6efe0', '#ddd'],
  ] as const) {
    pointed(ctx, cx, top - grow, bottom + grow * 0.6, half + grow);
    ctx.fillStyle = colour ? tone : raised;
    ctx.fill();
  }
  pointed(ctx, cx, top, bottom, half);
  ctx.save();
  ctx.clip();
  const glass = ctx.createLinearGradient(0, top, 0, bottom);
  glass.addColorStop(0, '#2c3338');
  glass.addColorStop(1, '#4b555b');
  ctx.fillStyle = colour ? glass : '#111';
  ctx.fillRect(cx - half, top, half * 2, bottom - top);
  ctx.strokeStyle = colour ? '#8a6c43' : '#888';
  ctx.lineWidth = 0.045;
  const cell = 0.34;
  ctx.beginPath();
  for (let k = -24; k < 34; k++) {
    ctx.moveTo(cx - half + k * cell, top);
    ctx.lineTo(cx - half + k * cell + (bottom - top), bottom);
    ctx.moveTo(cx + half - k * cell, top);
    ctx.lineTo(cx + half - k * cell - (bottom - top), bottom);
  }
  ctx.stroke();
  ctx.restore();
}

/** A band of cream marble carved with a row of flowers between two green lines. */
function carvedBand(ctx: Ctx, pass: Pass, x: number, y: number, w: number, h: number, count: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? CREAM : '#fff';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colour ? GREEN : '#999';
  for (const v of [0.13, 0.82]) ctx.fillRect(x, y + h * v, w, h * 0.05);
  const wide = w / count;
  for (let k = 0; k < count; k++) {
    const cx = x + (k + 0.5) * wide;
    const cy = y + h * 0.5;
    const r = Math.min(wide * 0.42, h * 0.25);
    ctx.fillStyle = colour ? CREAM_DARK : '#888';
    ctx.save();
    ctx.translate(cx, cy);
    for (const turn of [0, Math.PI / 4]) {
      ctx.save();
      ctx.rotate(turn);
      ctx.fillRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      ctx.restore();
    }
    ctx.fillStyle = colour ? '#f8f2e4' : '#fff';
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * TAU;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.34, r * 0.13, a, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

function wallBase(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const random = mulberry32(301);
  greyMarble(ctx, pass, random, -0.2, 0, w + 0.4, h - 1.1);
  // A blind arch of paler marble with a lattice window, and the dark foot.
  latticeWindow(ctx, pass, w / 2, 2.6, 7.4, 1.35);
  for (const cx of [w / 2 - 3.1, w / 2 + 3.1]) {
    ctx.strokeStyle = pass === 'color' ? CREAM : '#fff';
    ctx.lineWidth = 0.16;
    ctx.strokeRect(cx - 0.72, 2.7, 1.44, 5.6);
    ctx.strokeStyle = pass === 'color' ? GREEN : '#888';
    ctx.lineWidth = 0.05;
    ctx.strokeRect(cx - 0.56, 2.86, 1.12, 5.28);
  }
  carvedBand(ctx, pass, -0.2, 0, w + 0.4, 1.25, 8);
  mouldings(ctx, pass, -0.2, h - 1.25, w + 0.4, [
    [0.16, CREAM, 255],
    [0.1, CREAM_DARK, 180],
    [1.1, '#6d6964', 220],
  ]);
  if (pass === 'color') veins(ctx, random, -0.2, h - 0.98, w + 0.4, 0.98, '#a39d94', 40, 0.02);
}

function wallStorey(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const random = mulberry32(302);
  greyMarble(ctx, pass, random, -0.2, -0.1, w + 0.4, h + 0.2);
  // Three windows side by side, the middle one taller, under one frame.
  ctx.strokeStyle = pass === 'color' ? CREAM : '#fff';
  ctx.lineWidth = 0.22;
  ctx.strokeRect(w / 2 - 2.75, 0.75, 5.5, 6.35);
  ctx.strokeStyle = pass === 'color' ? GREEN : '#888';
  ctx.lineWidth = 0.06;
  ctx.strokeRect(w / 2 - 2.55, 0.95, 5.1, 5.95);
  for (const [u, top] of [
    [-1.65, 2.3],
    [1.65, 2.3],
    [0, 1.6],
  ])
    latticeWindow(ctx, pass, w / 2 + u, top, 6.4, 0.56);
  mouldings(ctx, pass, -0.2, h - 0.5, w + 0.4, [
    [0.14, CREAM_DARK, 180],
    [0.2, CREAM, 255],
    [0.1, GREEN, 150],
    [0.2, CREAM, 255],
  ]);
}

function wallCornice(ctx: Ctx, pass: Pass, w: number, h: number): void {
  carvedBand(ctx, pass, -0.2, 0.42, w + 0.4, h - 0.3, 9);
  mouldings(ctx, pass, -0.2, -0.1, w + 0.4, [
    [0.3, '#f7f1e4', 255],
    [0.14, CREAM_DARK, 170],
    [0.1, CREAM, 220],
  ]);
}

function minaretFoot(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const random = mulberry32(303);
  greyMarble(ctx, pass, random, -0.2, -0.1, w + 0.4, h + 0.2, 0.8, 1.8);
  ctx.fillStyle = pass === 'color' ? CREAM : '#fff';
  for (const x of [-0.2, w - 0.42]) ctx.fillRect(x, -0.1, 0.62, h + 0.2);
  for (const [top, bottom] of [
    [2, 10.2],
    [12.4, 20.8],
  ]) {
    ctx.strokeStyle = pass === 'color' ? CREAM : '#fff';
    ctx.lineWidth = 0.24;
    pointed(ctx, w / 2, top, bottom, 1.9);
    ctx.stroke();
    ctx.strokeStyle = pass === 'color' ? GREEN : '#888';
    ctx.lineWidth = 0.07;
    pointed(ctx, w / 2, top + 0.3, bottom - 0.2, 1.68);
    ctx.stroke();
    latticeWindow(ctx, pass, w / 2, top + 2.2, bottom - 1.6, 0.7);
  }
  carvedBand(ctx, pass, -0.2, 0, w + 0.4, 1.2, 6);
  carvedBand(ctx, pass, -0.2, 10.75, w + 0.4, 1.1, 6);
  mouldings(ctx, pass, -0.2, h - 1.3, w + 0.4, [
    [0.16, CREAM, 255],
    [1.3, '#6d6964', 220],
  ]);
}

function minaretShaft(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? '#f1eee7' : '#ddd';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  if (colour) veins(ctx, mulberry32(304), -0.1, 0, w + 0.2, h, '#cfcbc3', 60, 0.016);
  ctx.strokeStyle = colour ? 'rgba(150,143,130,0.5)' : '#999';
  ctx.lineWidth = 0.02;
  for (let y = 0.75; y < h; y += 0.75) {
    ctx.beginPath();
    ctx.moveTo(-0.1, y);
    ctx.lineTo(w + 0.1, y);
    ctx.stroke();
  }
  // A slender blind arch down each side.
  pointed(ctx, w / 2, 0.9, h - 0.9, 0.66);
  ctx.fillStyle = colour ? '#dcd6c8' : '#888';
  ctx.fill();
  pointed(ctx, w / 2, 1.05, h - 1, 0.54);
  ctx.fillStyle = colour ? '#f5f2eb' : '#bbb';
  ctx.fill();
  mouldings(ctx, pass, -0.2, h - 0.42, w + 0.4, [
    [0.12, CREAM_DARK, 170],
    [0.3, '#f8f4ea', 255],
  ]);
}

function tripleWindow(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? CREAM : '#ddd';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  ctx.strokeStyle = colour ? GREEN : '#777';
  ctx.lineWidth = 0.09;
  ctx.strokeRect(0.12, 0.12, w - 0.24, h - 0.24);
  ctx.strokeStyle = colour ? GOLD : '#fff';
  ctx.lineWidth = 0.045;
  ctx.strokeRect(0.24, 0.24, w - 0.48, h - 0.48);
  for (const [u, top] of [
    [-1.28, 1.2],
    [1.28, 1.2],
    [0, 0.75],
  ])
    latticeWindow(ctx, pass, w / 2 + u, top, h - 0.6, 0.42);
}

function voussoirBand(ctx: Ctx, pass: Pass, w: number, h: number): void {
  for (let k = -1; k < 9; k++) {
    const dark = k % 2 === 0;
    ctx.fillStyle = pass === 'color' ? (dark ? '#2b2a2a' : '#f2eee5') : '#ddd';
    ctx.fillRect((k * w) / 8, -0.2, w / 8, h + 0.4);
    ctx.fillStyle = pass === 'color' ? 'rgba(60,54,46,0.5)' : '#777';
    ctx.fillRect((k * w) / 8 - 0.008, -0.2, 0.016, h + 0.4);
  }
  ctx.fillStyle = pass === 'color' ? CREAM : '#fff';
  ctx.fillRect(-0.2, -0.2, w + 0.4, 0.27);
}

/** Rows of small niches, each stepping out over the one below. */
function nicheCornice(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? CREAM : '#fff';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    const y = 0.32 + r * 0.42;
    const n = 6;
    for (let k = -1; k <= n; k++) {
      const cx = ((k + (r % 2 ? 0.5 : 0) + 0.5) * w) / n;
      pointed(ctx, cx, y, y + 0.42, 0.19);
      ctx.fillStyle = colour ? ['#c9b88f', '#bba878', '#ad9867'][r] : ['#999', '#666', '#333'][r];
      ctx.fill();
      pointed(ctx, cx, y + 0.1, y + 0.42, 0.11);
      ctx.fillStyle = colour ? '#efe6d3' : '#aaa';
      ctx.fill();
    }
  }
  ctx.fillStyle = colour ? GREEN : '#888';
  ctx.fillRect(-0.2, 0.2, w + 0.4, 0.06);
}

function creamMarble(ctx: Ctx, pass: Pass, w: number, h: number): void {
  ctx.fillStyle = pass === 'color' ? CREAM : '#ddd';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  if (pass === 'color') veins(ctx, mulberry32(305), 0, 0, w, h, '#cdbf9f', 26, 0.02);
}

function balconyRail(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? '#f3efe6' : '#eee';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  // Pierced stars.
  for (let k = 0; k < 4; k++) {
    const cx = ((k + 0.5) * w) / 4;
    for (const turn of [0, Math.PI / 4]) {
      ctx.save();
      ctx.translate(cx, h / 2 + 0.04);
      ctx.rotate(turn);
      ctx.fillStyle = colour ? '#8d867a' : '#444';
      ctx.fillRect(-0.15, -0.15, 0.3, 0.3);
      ctx.restore();
    }
    ctx.fillStyle = colour ? '#f3efe6' : '#eee';
    ctx.beginPath();
    ctx.arc(cx, h / 2 + 0.04, 0.09, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = colour ? '#d9d0bd' : '#999';
  ctx.fillRect(-0.2, 0.17, w + 0.4, 0.04);
  ctx.fillRect(-0.2, h - 0.18, w + 0.4, 0.04);
}

/** The mosque's outside (see FACADE_SHEET). */
export function facadeAtlas(size: number, detail: boolean): Painted {
  return paintSheet(size, detail, '#d9d3c6', FACADE_SHEET, {
    base: wallBase,
    storey: wallStorey,
    cornice: wallCornice,
    grey: (c, p, w, h) => greyMarble(c, p, mulberry32(306), -0.2, -0.13, w + 0.4, h + 0.26, 0.72, 1.35),
    minaretBase: minaretFoot,
    shaft: minaretShaft,
    triple: tripleWindow,
    voussoirs: voussoirBand,
    gateCornice: nicheCornice,
    cream: creamMarble,
    balcony: balconyRail,
    frieze: (c, p, w, h) => carvedBand(c, p, -0.2, -0.05, w + 0.4, h + 0.1, 5),
  });
}

/** The great gates' facing: cream stone inlaid with yellow stars and green crosses, 2 m to a repeat. */
export function gatePattern(size: number, detail: boolean): Painted {
  const s = Math.min(size, 512);
  const paint = (pass: Pass) => {
    const { canvas, ctx } = makeCanvas(s, s);
    const colour = pass === 'color';
    ctx.scale(s / 2, s / 2);
    ctx.fillStyle = colour ? '#efe6d2' : '#fff';
    ctx.fillRect(0, 0, 2, 2);
    const star = (cx: number, cy: number, r: number, tone: string, raised: string) => {
      ctx.fillStyle = colour ? tone : raised;
      for (const turn of [0, Math.PI / 4]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(turn);
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
    };
    for (let i = 0; i <= 2; i++) {
      for (let j = 0; j <= 2; j++) {
        star(i, j, 0.27, '#d6b878', '#999');
        star(i, j, 0.235, '#f2ead8', '#ddd');
        star(i, j, 0.15, '#cda24f', '#999');
        star(i, j, 0.06, '#f2ead8', '#fff');
        if (i < 2 && j < 2) {
          star(i + 0.5, j + 0.5, 0.17, '#5f8a70', '#888');
          star(i + 0.5, j + 0.5, 0.14, '#f2ead8', '#ddd');
          star(i + 0.5, j + 0.5, 0.07, '#5f8a70', '#888');
        }
      }
    }
    ctx.strokeStyle = colour ? '#c9b27c' : '#888';
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    for (let k = -2; k <= 4; k++) {
      ctx.moveTo(k, 0);
      ctx.lineTo(k + 2, 2);
      ctx.moveTo(k, 0);
      ctx.lineTo(k - 2, 2);
    }
    ctx.stroke();
    return canvas;
  };
  const color = paint('color');
  if (!detail) return { color, normalStrength: 1 };
  return { color, normal: normalCanvas(readChannel(paint('height')), s, s, 1.6), normalStrength: 0.6 };
}

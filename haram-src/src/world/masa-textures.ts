// The Mas'a's surfaces, painted from photographs of it as it is today: square piers of white marble
// with an inlaid panel over a dado of dark red marble, walls of tall bronze lattice windows, beams
// with rows of round openings, the inlaid band round the opening over Safa, balustrades of black and
// gold lattice, and the coffered ceiling. The band of writing over Safa is an ornament here: it carries
// no letters (see textures.ts).
//
// Everything but the ceiling shares one sheet, so that the whole gallery is drawn at once.

import { TAU, makeCanvas, mulberry32, normalCanvas, readChannel, type Painted } from './canvas';
import { mouldings, paintSheet, veins, type Ctx, type Pass, type Region } from './sheet';

export const MASA_SHEET = {
  /** One face of a pier, from the floor to the beams. */
  pier: { x: 0, y: 0, w: 176, h: 1024, size: [1.3, 9.5] },
  /** One bay of the outer wall, from the floor to the ceiling: a tall window between two half piers. */
  wall: { x: 192, y: 0, w: 512, h: 1024, size: [4, 10.9] },
  beam: { x: 720, y: 0, w: 304, h: 136, size: [4, 1.4] },
  /** The band round the opening over Safa. */
  ring: { x: 720, y: 152, w: 304, h: 136, size: [3, 1.3] },
  rail: { x: 720, y: 304, w: 304, h: 136, size: [2, 0.95] },
  /** The carved parapet of the floors above. */
  parapet: { x: 720, y: 456, w: 304, h: 136, size: [2, 1.1] },
  /** The gold ornament over that band. */
  ornament: { x: 720, y: 608, w: 304, h: 72, size: [3, 0.62] },
  /** The underside of a beam. */
  soffit: { x: 720, y: 696, w: 304, h: 96, size: [4, 1.2] },
  /** Plain white marble, for whatever has none of its own. */
  plain: { x: 720, y: 808, w: 304, h: 216, size: [3, 2.1] },
} as const satisfies Record<string, Region>;

const CREAM = '#efe5d0';
const CREAM_DARK = '#d9c9a8';
const GOLD = '#c79a3e';

/** Slabs of the pale marble, `slab` metres tall, each with its own tone and veins. */
function whiteMarble(ctx: Ctx, pass: Pass, random: () => number, x: number, y: number, w: number, h: number, slab: number): void {
  if (pass === 'height') {
    ctx.fillStyle = '#ddd';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#888';
    for (let v = slab; v < h - 0.05; v += slab) ctx.fillRect(x, y + v - 0.008, w, 0.016);
    return;
  }
  for (let v = 0; v < h; v += slab) {
    const tall = Math.min(slab, h - v);
    const tone = 232 + Math.round((random() - 0.5) * 9);
    ctx.fillStyle = `rgb(${tone}, ${tone - 2}, ${tone - 7})`;
    ctx.fillRect(x, y + v, w, tall + 0.01);
    veins(ctx, random, x, y + v, w, tall, '#b9b6b2', Math.ceil(w * tall * 5), 0.012);
    ctx.fillStyle = 'rgba(120,114,104,0.55)';
    if (v > 0) ctx.fillRect(x, y + v - 0.005, w, 0.01);
  }
}

/** The dark red-brown marble of the dados, with its pale veins, in one raised panel. */
function darkMarble(ctx: Ctx, pass: Pass, random: () => number, x: number, y: number, w: number, h: number, panel = true): void {
  const edge = 0.09;
  if (pass === 'height') {
    ctx.fillStyle = '#bbb';
    ctx.fillRect(x, y, w, h);
    if (panel) {
      ctx.fillStyle = '#777';
      ctx.fillRect(x + edge, y + edge, w - 2 * edge, h - 2 * edge);
      ctx.fillStyle = '#ddd';
      ctx.fillRect(x + edge + 0.03, y + edge + 0.03, w - 2 * edge - 0.06, h - 2 * edge - 0.06);
    }
    return;
  }
  ctx.fillStyle = '#54251f';
  ctx.fillRect(x, y, w, h);
  for (let k = 0; k < w * h * 26; k++) {
    ctx.fillStyle = random() < 0.5 ? 'rgba(122,58,46,0.35)' : 'rgba(34,14,12,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + random() * w, y + random() * h, 0.03 + random() * 0.12, 0.02 + random() * 0.06, random() * TAU, 0, TAU);
    ctx.fill();
  }
  veins(ctx, random, x, y, w, h, '#cdb3a4', Math.ceil(w * h * 6), 0.011);
  if (panel) {
    ctx.strokeStyle = 'rgba(20,8,6,0.7)';
    ctx.lineWidth = 0.022;
    ctx.strokeRect(x + edge, y + edge, w - 2 * edge, h - 2 * edge);
    ctx.strokeStyle = 'rgba(214,176,156,0.35)';
    ctx.lineWidth = 0.01;
    ctx.strokeRect(x + edge + 0.022, y + edge + 0.022, w - 2 * edge - 0.044, h - 2 * edge - 0.044);
  }
}

/** A tall panel whose ends step in, as the inlays on the piers have. */
function steppedPanel(ctx: Ctx, x: number, y: number, w: number, h: number, step: number): void {
  const s = w / 6;
  ctx.beginPath();
  ctx.moveTo(x, y + 2 * step);
  ctx.lineTo(x + s, y + 2 * step);
  ctx.lineTo(x + s, y + step);
  ctx.lineTo(x + 2 * s, y + step);
  ctx.lineTo(x + 2 * s, y);
  ctx.lineTo(x + w - 2 * s, y);
  ctx.lineTo(x + w - 2 * s, y + step);
  ctx.lineTo(x + w - s, y + step);
  ctx.lineTo(x + w - s, y + 2 * step);
  ctx.lineTo(x + w, y + 2 * step);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
}

const CAPITAL = [
  [0.16, CREAM, 255],
  [0.1, CREAM_DARK, 190],
  [0.12, '#f6efdf', 230],
  [0.05, GOLD, 200],
  [0.14, CREAM_DARK, 150],
] as const;

function pierFace(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const random = mulberry32(41);
  whiteMarble(ctx, pass, random, -0.1, 0, w + 0.2, h, 1.3);
  const top = mouldings(ctx, pass, -0.1, 0, w + 0.2, CAPITAL);
  // The inlay: a dark frame, honey-coloured marble inside it.
  const x = 0.27;
  const y = top + 0.75;
  const inner = w - 2 * x;
  const tall = 7.02 - y - 0.55;
  steppedPanel(ctx, x, y, inner, tall, 0.13);
  ctx.fillStyle = pass === 'color' ? '#4b2a20' : '#888';
  ctx.fill();
  steppedPanel(ctx, x + 0.055, y + 0.055, inner - 0.11, tall - 0.11, 0.13);
  ctx.fillStyle = pass === 'color' ? '#d6a960' : '#bbb';
  ctx.fill();
  if (pass === 'color') {
    ctx.save();
    ctx.clip();
    for (let k = 0; k < 150; k++) {
      ctx.fillStyle = random() < 0.55 ? 'rgba(236,194,120,0.35)' : 'rgba(176,122,62,0.22)';
      ctx.beginPath();
      ctx.ellipse(x + random() * inner, y + random() * tall, 0.05 + random() * 0.16, 0.03 + random() * 0.07, random() * TAU, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    veins(ctx, random, x + 0.06, y + 0.3, inner - 0.12, tall - 0.36, '#8f5a25', 16, 0.01);
  }
  const dado = mouldings(ctx, pass, -0.1, 7.02, w + 0.2, [
    [0.07, CREAM, 255],
    [0.09, '#6b3229', 220],
    [0.05, '#2c1512', 160],
  ]);
  darkMarble(ctx, pass, random, -0.1, dado, w + 0.2, h - dado - 0.3, false);
  darkMarble(ctx, pass, random, 0.08, dado + 0.05, w - 0.16, h - dado - 0.42);
  ctx.fillStyle = pass === 'color' ? '#171513' : '#eee';
  ctx.fillRect(-0.1, h - 0.3, w + 0.2, 0.4);
}

function wallBay(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const random = mulberry32(77);
  whiteMarble(ctx, pass, random, -0.1, 0, w + 0.2, h, 1.3);
  mouldings(ctx, pass, -0.1, 0, w + 0.2, [
    [0.2, CREAM, 255],
    [0.12, CREAM_DARK, 180],
    [0.5, '#f3ead6', 225],
    [0.06, GOLD, 200],
    [0.12, CREAM_DARK, 150],
  ]);
  // The window: a cream frame with a pointed head, bronze lattice over bright glass.
  const outline = (inset: number) => {
    const l = 0.72 + inset;
    const r = w - 0.72 - inset;
    const spring = 3.2;
    ctx.beginPath();
    ctx.moveTo(l, 8.9 - inset);
    ctx.lineTo(l, spring);
    ctx.quadraticCurveTo(l + 0.1, 1.95 + inset, w / 2, 1.45 + inset);
    ctx.quadraticCurveTo(r - 0.1, 1.95 + inset, r, spring);
    ctx.lineTo(r, 8.9 - inset);
    ctx.closePath();
  };
  outline(0);
  ctx.fillStyle = pass === 'color' ? CREAM : '#fff';
  ctx.fill();
  outline(0.13);
  ctx.fillStyle = pass === 'color' ? CREAM_DARK : '#aaa';
  ctx.fill();
  outline(0.2);
  ctx.save();
  ctx.clip();
  if (pass === 'color') {
    const glass = ctx.createLinearGradient(0, 1.5, 0, 8.9);
    glass.addColorStop(0, '#dfe7ea');
    glass.addColorStop(0.6, '#c3ced2');
    glass.addColorStop(1, '#9aa3a3');
    ctx.fillStyle = glass;
  } else ctx.fillStyle = '#222';
  ctx.fillRect(0, 1, w, 8.2);
  // Eight-pointed stars between bars.
  const cell = 0.305;
  ctx.strokeStyle = pass === 'color' ? '#3b2a1d' : '#aaa';
  for (let i = -1; i < 10; i++) {
    for (let j = -1; j < 26; j++) {
      const cx = w / 2 + (i - 4) * cell;
      const cy = 1.5 + j * cell;
      ctx.lineWidth = 0.026;
      for (const turn of [0, Math.PI / 4]) {
        const r = cell * 0.36;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(turn);
        ctx.strokeRect(-r, -r, 2 * r, 2 * r);
        ctx.restore();
      }
    }
  }
  ctx.strokeStyle = pass === 'color' ? '#2a1c12' : '#eee';
  ctx.lineWidth = 0.075;
  ctx.beginPath();
  for (const x of [w / 2 - 0.62, w / 2 + 0.62]) {
    ctx.moveTo(x, 1);
    ctx.lineTo(x, 9);
  }
  for (const y of [3.2, 5.1, 7]) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();
  const dado = mouldings(ctx, pass, -0.1, 8.86, w + 0.2, [
    [0.07, CREAM, 255],
    [0.09, '#6b3229', 220],
    [0.05, '#2c1512', 160],
  ]);
  darkMarble(ctx, pass, random, -0.1, dado, w + 0.2, h - dado, false);
  for (const [x, wide] of [
    [0.08, 1.2],
    [1.36, 1.28],
    [2.72, 1.2],
  ])
    darkMarble(ctx, pass, random, x, dado + 0.06, wide, h - dado - 0.42);
  ctx.fillStyle = pass === 'color' ? '#171513' : '#eee';
  ctx.fillRect(-0.1, h - 0.3, w + 0.2, 0.4);
}

function beamSide(ctx: Ctx, pass: Pass, w: number): void {
  mouldings(ctx, pass, -0.2, -0.1, w + 0.4, [
    [0.26, CREAM, 255],
    [0.1, CREAM_DARK, 190],
    [0.05, '#b27a46', 170],
    [0.66, '#f1e8d6', 210],
    [0.05, '#b27a46', 170],
    [0.16, CREAM_DARK, 230],
    [0.3, CREAM, 255],
  ]);
  for (let k = 0; k < 5; k++) {
    const cx = (k + 0.5) * (w / 5);
    const cy = 0.65;
    for (const [r, tone, raised] of [
      [0.21, CREAM_DARK, '#fff'],
      [0.17, GOLD, '#ddd'],
      [0.135, '#241a12', '#000'],
    ] as const) {
      ctx.fillStyle = pass === 'color' ? tone : raised;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.fill();
    }
  }
}

/** A long panel with pointed ends. */
function lozenge(ctx: Ctx, x0: number, x1: number, y0: number, y1: number, point: number): void {
  const mid = (y0 + y1) / 2;
  ctx.beginPath();
  ctx.moveTo(x0, mid);
  ctx.lineTo(x0 + point, y0);
  ctx.lineTo(x1 - point, y0);
  ctx.lineTo(x1, mid);
  ctx.lineTo(x1 - point, y1);
  ctx.lineTo(x0 + point, y1);
  ctx.closePath();
}

function safaRing(ctx: Ctx, pass: Pass, w: number): void {
  const colour = pass === 'color';
  mouldings(ctx, pass, -0.2, -0.1, w + 0.4, [
    [0.2, CREAM, 255],
    [0.06, GOLD, 200],
    [0.12, '#e8d9b4', 180],
    [0.72, '#eee0bd', 150],
    [0.12, '#e8d9b4', 180],
    [0.06, GOLD, 200],
    [0.4, CREAM, 255],
  ]);
  const random = mulberry32(12);
  lozenge(ctx, 0.3, w - 0.3, 0.33, 0.95, 0.24);
  ctx.fillStyle = colour ? GOLD : '#fff';
  ctx.fill();
  lozenge(ctx, 0.36, w - 0.36, 0.37, 0.91, 0.22);
  ctx.fillStyle = colour ? '#e8d9b4' : '#ccc';
  ctx.fill();
  lozenge(ctx, 0.47, w - 0.47, 0.43, 0.85, 0.18);
  ctx.fillStyle = colour ? '#97544c' : '#777';
  ctx.fill();
  if (colour) {
    ctx.save();
    ctx.clip();
    veins(ctx, random, 0.4, 0.4, w - 0.8, 0.5, '#c58d80', 26, 0.014);
    ctx.restore();
  }
  // Small flowers where the panels meet.
  for (const cx of [0, w]) {
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = colour ? (k % 2 ? GOLD : '#97544c') : '#fff';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos((k / 8) * TAU) * 0.11, 0.64 + Math.sin((k / 8) * TAU) * 0.11, 0.075, 0.034, (k / 8) * TAU, 0, TAU);
      ctx.fill();
    }
  }
}

function railPanel(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.clearRect(-1, -1, w + 2, h + 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0.1, 0.1, w - 0.2, h - 0.2);
  ctx.clip();
  // Black diamonds, a gold flower where the bars cross.
  const cell = 0.2;
  ctx.strokeStyle = colour ? '#191613' : '#bbb';
  ctx.lineWidth = 0.034;
  ctx.beginPath();
  for (let k = -6; k < 16; k++) {
    ctx.moveTo(k * cell, 0);
    ctx.lineTo(k * cell + h, h);
    ctx.moveTo(k * cell, 0);
    ctx.lineTo(k * cell - h, h);
  }
  ctx.stroke();
  ctx.fillStyle = colour ? '#d2a546' : '#fff';
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 6; j++) {
      const cx = (i + (j % 2 ? 0.5 : 0)) * cell;
      const cy = (j * cell) / 2 + 0.2;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos((k * TAU) / 4) * 0.025, cy + Math.sin((k * TAU) / 4) * 0.025, 0.026, 0.016, (k * TAU) / 4, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  ctx.strokeStyle = colour ? '#191613' : '#ccc';
  ctx.lineWidth = 0.05;
  ctx.strokeRect(0.11, 0.13, w - 0.22, h - 0.26);
  // The marble round it.
  ctx.fillStyle = colour ? '#eceae4' : '#fff';
  ctx.fillRect(-0.1, -0.1, w + 0.2, 0.22);
  ctx.fillRect(-0.1, h - 0.12, w + 0.2, 0.22);
  for (const x of [-0.1, w - 0.09]) ctx.fillRect(x, -0.1, 0.19, h + 0.2);
}

function parapetPanel(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? '#f1eee7' : '#ddd';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  ctx.strokeStyle = colour ? '#c9c2b2' : '#666';
  ctx.lineWidth = 0.03;
  ctx.strokeRect(0.12, 0.14, w - 0.24, h - 0.3);
  ctx.strokeStyle = colour ? '#d6cfbf' : '#888';
  ctx.lineWidth = 0.022;
  // Scrolls either side of a flower.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(w / 2 + side * (0.24 + k * 0.2), h / 2 + (k % 2 ? 0.08 : -0.08), 0.13, 0, TAU * 0.8);
      ctx.stroke();
    }
  }
  ctx.fillStyle = colour ? '#cbbf9f' : '#fff';
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.ellipse(w / 2 + Math.cos((k / 8) * TAU) * 0.08, h / 2 + Math.sin((k / 8) * TAU) * 0.08, 0.06, 0.025, (k / 8) * TAU, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = colour ? '#fbf8f1' : '#fff';
  ctx.fillRect(-0.2, -0.2, w + 0.4, 0.29);
}

/** Interlaced gold on cream, where the real band has its writing. */
function ornamentBand(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? '#f0e3c2' : '#999';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  ctx.strokeStyle = colour ? '#b98932' : '#fff';
  ctx.lineWidth = 0.034;
  for (const phase of [0, Math.PI]) {
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const x = (i / 90) * (w + 0.2) - 0.1;
      const y = h / 2 + Math.sin((x / w) * TAU * 4 + phase) * h * 0.26;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = colour ? '#b98932' : '#fff';
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.arc(((k + 0.5) * w) / 8, h / 2, 0.045, 0, TAU);
    ctx.fill();
  }
  for (const y of [0.03, h - 0.06]) ctx.fillRect(-0.1, y, w + 0.2, 0.03);
}

function soffitPanel(ctx: Ctx, pass: Pass, w: number, h: number): void {
  const colour = pass === 'color';
  ctx.fillStyle = colour ? CREAM : '#fff';
  ctx.fillRect(-0.2, -0.2, w + 0.4, h + 0.4);
  ctx.strokeStyle = colour ? '#b98a5a' : '#777';
  ctx.lineWidth = 0.035;
  ctx.strokeRect(0.2, 0.2, w - 0.4, h - 0.4);
  ctx.lineWidth = 0.018;
  ctx.strokeRect(0.29, 0.29, w - 0.58, h - 0.58);
}

/** The Mas'a's sheet (see MASA_SHEET). */
export function masaAtlas(size: number, detail: boolean): Painted {
  return paintSheet(size, detail, '#e8e2d5', MASA_SHEET, {
    pier: pierFace,
    wall: wallBay,
    beam: beamSide,
    ring: safaRing,
    rail: railPanel,
    parapet: parapetPanel,
    ornament: ornamentBand,
    soffit: soffitPanel,
    plain: (c, p, w, h) => whiteMarble(c, p, mulberry32(5), -0.2, -0.2, w + 0.4, h + 0.4, 1.25),
  });
}

/** One coffer of the ceiling, 4 m across: cream mouldings round a peach panel with a rosette. */
export function masaCeiling(size: number, detail: boolean): Painted {
  const s = Math.min(size, 512);
  const paint = (pass: Pass) => {
    const sheet = makeCanvas(s, s);
    const { ctx } = sheet;
    const colour = pass === 'color';
    ctx.scale(s / 4, s / 4);
    const square = (inset: number, tone: string, raised: string) => {
      ctx.fillStyle = colour ? tone : raised;
      ctx.fillRect(inset, inset, 4 - 2 * inset, 4 - 2 * inset);
    };
    square(0, '#efe6d3', '#fff');
    square(0.34, '#cdb48a', '#ccc');
    square(0.4, '#f3ebda', '#bbb');
    square(0.56, '#b9946a', '#888');
    square(0.6, '#edd0a8', '#666');
    square(0.92, '#b9946a', '#777');
    square(0.96, '#f2e9d8', '#444');
    // Corners cut across the peach border.
    ctx.fillStyle = colour ? '#f2e9d8' : '#777';
    for (const [x, y] of [
      [0.76, 0.76],
      [3.24, 0.76],
      [0.76, 3.24],
      [3.24, 3.24],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-0.12, -0.12, 0.24, 0.24);
      ctx.restore();
    }
    const petals = (count: number, reach: number, long: number, wide: number, tone: string, raised: string) => {
      ctx.fillStyle = colour ? tone : raised;
      for (let k = 0; k < count; k++) {
        const a = (k / count) * TAU;
        ctx.beginPath();
        ctx.ellipse(2 + Math.cos(a) * reach, 2 + Math.sin(a) * reach, long, wide, a, 0, TAU);
        ctx.fill();
      }
    };
    ctx.strokeStyle = colour ? '#c08d55' : '#bbb';
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.arc(2, 2, 0.8, 0, TAU);
    ctx.stroke();
    petals(16, 0.55, 0.19, 0.065, '#e0bd8c', '#999');
    petals(8, 0.3, 0.2, 0.085, '#c0935c', '#ddd');
    petals(1, 0, 0.11, 0.11, '#efd9a8', '#fff');
    return sheet.canvas;
  };
  const color = paint('color');
  if (!detail) return { color, normalStrength: 1 };
  return { color, normal: normalCanvas(readChannel(paint('height')), s, s, 3), normalStrength: 0.8 };
}

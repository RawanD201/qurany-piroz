// A laid page on a canvas, for the preview: the letters are drawn from the fonts' own outlines, as in the PDF.

import { band, frame, times } from './art.js';

const paths = new Map();
const pathOf = (d) => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };

function drawing(c, shapes, pictures) {
  for (const s of shapes) {
    c.save();
    if (s.m) c.transform(...s.m);
    if (s.shapes) { if (s.clip) c.clip(new Path2D(s.clip)); drawing(c, s.shapes, pictures); }
    else if (s.picture) { const it = pictures && pictures[s.of || 'arabesque']; if (it) c.drawImage(it, ...s.picture, ...s.to); }
    else {
      const p = new Path2D(s.d);
      if (s.fill) { c.fillStyle = s.fill; c.fill(p, s.hole ? 'evenodd' : 'nonzero'); }
      if (s.stroke) { c.strokeStyle = s.stroke; c.lineWidth = s.width; c.lineJoin = s.round ? 'round' : 'miter'; c.stroke(p); }
    }
    c.restore();
  }
}
/** A frame by itself, on a small page of the same shape. */
export function drawFrame(c, name, width, height, edge, unit, pictures) { if (name && name !== 'none') drawing(c, frame(name, width, height, edge, unit), pictures); }
export function drawBand(c, name, width, pictures) { drawing(c, band(name, width), pictures); }

/** Page `page` of `book` at `k` dots to a point. `pictures` are those of `picturesOf` its look, by their names. */
export function drawPage(c, book, page, k, pictures) {
  const { source, look } = book, words = { quran: source.quran, hevi: source.kurdish, readings: source.said };
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = '#fff';
  c.fillRect(0, 0, look.width, look.height);
  if (look.frame) drawing(c, frame(look.frame, look.width, look.height, look.edge, look.unit), pictures);
  for (const op of page.ops) {
    if (op[0] === 'r') { c.fillStyle = op[1]; c.fillRect(op[2], op[3], op[4], op[5]); continue; }
    if (op[0] === 'a') { c.save(); c.translate(op[1], op[2]); drawBand(c, look.band, op[3], pictures); c.restore(); continue; }
    const [, face, size, colour, x, y, id, bold, across] = op, F = source.fonts[face], u = size / F.unit;
    c.fillStyle = colour;
    if (bold) { c.strokeStyle = colour; c.lineWidth = bold / u; c.lineJoin = 'round'; }
    words[face].each(words[face].runs[id], (g, gx, gy) => {
      const d = F.outline(g);
      if (!d) return;
      c.setTransform(...times([k, 0, 0, k, 0, 0], [u * across, 0, 0, u, x + gx * u * across, y - gy * u]));
      const p = pathOf(d);
      c.fill(p);
      if (bold) c.stroke(p);
    });
    c.setTransform(k, 0, 0, k, 0, 0);
  }
}

/** A drawing as a PNG, `dots` to a point: the band and the frame of a book for Word. */
export async function picture(shapes, width, height, dots, pictures) {
  const canvas = new OffscreenCanvas(Math.round(width * dots), Math.round(height * dots)), c = canvas.getContext('2d');
  c.scale(canvas.width / width, canvas.height / height);
  drawing(c, shapes, pictures);
  return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
}

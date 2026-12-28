// Prints the kiswah's embroidery plan (src/data/kiswah-plan.ts) as JSON, piece by piece, for
// make-kiswah-embroidery.swift. Needs Node 23.6 or later (it reads the TypeScript file directly).
import { EDGING, EMBROIDERY, IKHLAS_SQUARE, KISWAH_BELT, KISWAH_LANTERNS, KISWAH_PANELS, LANTERN_OUTLINE, MIZAB_PIECE, beltRect } from '../src/data/kiswah-plan.ts';

const pieces = [];
for (const { side, joins, pieces: four } of KISWAH_BELT) {
  const strip = beltRect(side);
  const ends = [0, ...joins, 1];
  four.forEach((piece, i) => {
    // Fractions run from the wall's right-hand end; the picture from its left.
    const left = Math.round(strip.w * (1 - ends[i + 1]));
    const right = Math.round(strip.w * (1 - ends[i]));
    pieces.push({ kind: 'belt', name: `belt-${side}-${i + 1}`, rect: { x: left, y: strip.y, w: right - left, h: strip.h }, text: piece.text });
  });
}
KISWAH_PANELS.forEach((panel, i) => pieces.push({ kind: panel.verses ? 'panel' : 'photo', name: `panel-${panel.side}-${i + 1}`, rect: panel.rect, text: panel.text }));
for (const [name, { text, rect }] of Object.entries(KISWAH_LANTERNS)) pieces.push({ kind: 'lantern', name, rect, text });
pieces.push({ kind: 'square', name: 'ikhlas', rect: IKHLAS_SQUARE.rect, text: IKHLAS_SQUARE.text, centreText: IKHLAS_SQUARE.centreText });
pieces.push({ kind: 'edging', name: 'edging', rect: EDGING.rect, text: '' }, { kind: 'mizab', name: 'mizab', rect: MIZAB_PIECE.rect, text: '' });
process.stdout.write(JSON.stringify({ width: EMBROIDERY.width, height: EMBROIDERY.height, outline: LANTERN_OUTLINE, pieces }));

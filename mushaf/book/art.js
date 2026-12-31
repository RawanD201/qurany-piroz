// What is drawn round the words: the band a surah's name stands in, and the frame of a page. Both are the ones of
// the app — mushaf_jamana_frame.dart, mushaf_page_frame.dart and the three جامانە bands — from the same numbers. Its
// other six bands are an engraver's work in six colours, and stay the pictures they are there.
//
// A drawing is a list of shapes: {d: a path's words, m: [a b c d e f], fill, stroke, width, round}, with {clip: d,
// m, shapes} where a part is cut to a path, and {picture: [x y w h], to: [x y w h], m, of} for a piece of
// a picture of data/, the arabesque where `of` names no other. pdf.js, draw.js and `svg` below each draw it in their own way.

const mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
export const times = mul;
const move = (x, y) => [1, 0, 0, 1, x, y];
const scale = (x, y = x) => [x, 0, 0, y, 0, 0];
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const ring = (x, y, w, h, t) => `${box(x, y, w, h)}M${x + t} ${y + t}v${h - 2 * t}h${w - 2 * t}v${-(h - 2 * t)}Z`;
const disc = (x, y, r) => { const k = r * 0.5523; return `M${x + r} ${y}C${x + r} ${y + k} ${x + k} ${y + r} ${x} ${y + r}C${x - k} ${y + r} ${x - r} ${y + k} ${x - r} ${y}C${x - r} ${y - k} ${x - k} ${y - r} ${x} ${y - r}C${x + k} ${y - r} ${x + r} ${y - k} ${x + r} ${y}Z`; };

const DIAMOND = 'M-3 -18H3V-15H6V-12H9V-9H12V-6H15V-3H18V3H15V6H12V9H9V12H6V15H3V18H-3V15H-6V12H-9V9H-12V6H-15V3H-18V-3H-15V-6H-12V-9H-9V-12H-6V-15H-3Z';

// ── The bands ──

export const BAND = { x: 10.24, y: 12.5, width: 1179.52, height: 143, ratio: 8.2484 };
const PANEL = 'M398 30H802Q812 30 815 38C830 38 837 46 837 57Q838 68 848 72Q845 79 854 84Q845 89 848 96Q838 100 837 111C837 122 830 130 815 130Q812 138 802 138H398Q388 138 385 130C370 130 363 122 363 111Q362 100 352 96Q355 89 346 84Q355 79 352 72Q362 68 363 57C363 46 370 38 385 38Q388 30 398 30Z';
const STITCH = 'M-10 0h5v2H5V0h5v4H8v2H6v2H4v2H2v2h-4v-2h-2V8h-2V6h-2V4h-2Z';

/** The woven field of the ink and the crimson band, from 96 to 1104: a stitch every 24, and one between. */
function weave(ink) {
  const shapes = [];
  for (let y = 48; y <= 120; y += 12) for (let x = 96 + (((y - 48) / 12) % 2 ? 0 : 12); x <= 1104; x += 24) shapes.push({ d: STITCH, m: move(x, y), fill: ink });
  return { clip: box(96, 48, 1008, 72), shapes };
}
const rows = (d, step, from, to, y, look) => { const out = []; for (let x = from; x < to + step; x += step) out.push({ d, m: move(x, y), ...look }); return out; };

function panel(ink, ground, paper, wide, inner, thin) {
  return [[ink, wide], [ground, inner], [ink, thin]].map(([stroke, width]) => ({ d: PANEL, fill: paper, stroke, width, round: true }));
}

const BANDS = {
  ink() {
    const ink = '#1c1b19', ground = '#f7f4ee';
    const zig = (y) => ({ clip: box(30, y, 1140, 14), shapes: [0, 7].flatMap((n) => rows('M0 6L8 1L16 6', 16, 16, 1184, 0, { stroke: ink, width: 1.55 }).map((s) => ({ ...s, m: move(s.m[4], Math.floor(y / 7) * 7 + n) }))).concat(rows('M0 6L8 1L16 6', 16, 16, 1184, Math.floor(y / 7) * 7 + 14, { stroke: ink, width: 1.55 })) });
    const eye = (x) => [{ d: DIAMOND, m: move(x, 84), fill: ink }, { d: DIAMOND, m: mul(move(x, 84), scale(0.55)), fill: ground }, { d: box(-2.5, -2.5, 5, 5), m: move(x, 84), fill: ink }];
    return [
      { d: box(16, 14, 1168, 140), fill: ground, stroke: ink, width: 2.5 }, { d: box(21, 19, 1158, 130), fill: ground, stroke: '#918d86', width: 1 }, { d: box(25, 23, 1150, 122), fill: ground, stroke: ink, width: 1.5 },
      zig(28), zig(126),
      { d: 'M30 45h1140M30 123h1140M88 48v72M92 48v72M1108 48v72M1112 48v72', stroke: '#4c4944', width: 1 },
      weave(ink), ...eye(58), ...eye(1142), ...panel(ink, ground, '#fffdf8', 9, 6, 1.6),
    ];
  },
  ecru() {
    const ink = '#1c1b19', ground = '#ece3d2';
    const hem = (m) => ({ clip: box(0, 0, 1134, 18), m, shapes: [0, 3.6, 7.2, 10.8].flatMap((y) => rows('M-7 6.2L0 1L7 6.2', 14, 0, 1134, y, { stroke: ink, width: 1.45 })) });
    const wing = (m) => {
      const squares = [];
      for (let y = 0; y < 72; y += 18) for (let x = 0; x < 324; x += 18) squares.push(`M${x + 2.25} ${y + 2.25}h4.5v4.5h-4.5ZM${x + 11.25} ${y + 11.25}h4.5v4.5h-4.5Z`);
      return [{ d: box(-4, -3, 332, 78), m, stroke: '#8d8578', width: 1.2 }, { d: box(0, 0, 324, 72), m, fill: ink }, { d: squares.join(''), m, fill: ground }];
    };
    const eye = (x) => [{ d: DIAMOND, m: move(x, 84), fill: ink }, { d: DIAMOND, m: mul(move(x, 84), scale(0.55)), fill: ground }, { d: box(-2.5, -2.5, 5, 5), m: move(x, 84), fill: ink }];
    return [
      { d: box(16, 14, 1168, 140), fill: ground, stroke: ink, width: 2.5 }, { d: box(21, 19, 1158, 130), stroke: '#8d8578', width: 1.6 }, { d: box(25, 23, 1150, 122), stroke: ink, width: 1.2 },
      hem(move(33, 26)), hem([1, 0, 0, -1, 33, 142]), ...wing(move(96, 48)), ...wing([-1, 0, 0, 1, 1104, 48]), ...eye(58), ...eye(1142), ...panel(ink, ground, '#f8f2e7', 8.5, 5.5, 1.4),
    ];
  },
  crimson() {
    const ink = '#b70d32', ground = '#fbf7ef';
    const hem = (m) => ({ clip: box(0, 0, 1128, 18), m, shapes: [0, 5, 10].flatMap((y) => rows('M-3 7H3V5H6V3H9V1H15V3H18V5H21V7H27', 24, 0, 1128, y, { stroke: ink, width: 1.9 })) });
    const eye = (x) => { const m = mul(move(x, 84), scale(0.88)); return [{ d: DIAMOND, m, fill: ink }, { d: DIAMOND, m: mul(m, scale(0.66)), fill: ground }]; };
    return [
      { d: box(16, 14, 1168, 140), fill: ground, stroke: ink, width: 2.5 }, { d: box(22, 20, 1156, 128), stroke: '#d3424f', width: 3.6 }, { d: box(27, 25, 1146, 118), stroke: ink, width: 1.2 },
      hem(move(36, 27)), hem([1, 0, 0, -1, 36, 141]),
      { d: 'M36 46.5H1164M36 121.5H1164M88 50v68M92 50v68M1108 50v68M1112 50v68', stroke: '#c9434e', width: 1.2 },
      weave(ink), ...eye(58), ...eye(1142), ...panel(ink, ground, '#fffaf3', 8.5, 5.5, 1.4),
    ];
  },
};
/** The bands that are pictures, and the file of each in data/. That of the print itself is the arabesque. */
export const PRINTED = { madinah: 'arabesque', madinahCream: 'band-cream', night: 'band-night', green: 'band-green', sepia: 'band-sepia', teal: 'band-teal' };
/** The files of data/ that a book of this look is drawn with. */
export const picturesOf = (look) => [...new Set([...(/arabesque/i.test(look.frame || '') ? ['arabesque'] : []), ...(PRINTED[look.band] ? [PRINTED[look.band]] : [])])];
/** The band, `width` across, from 0 0. */
export function band(name, width) {
  if (PRINTED[name]) return [{ picture: [0, 0, ARABESQUE.width, ARABESQUE.height], to: [0, 0, width, width / BAND.ratio], of: PRINTED[name] }];
  const k = width / BAND.width;
  return [{ m: mul(scale(k), move(-BAND.x, -BAND.y)), clip: box(BAND.x, BAND.y, BAND.width, BAND.height), shapes: BANDS[name]() }];
}

// ── The frames ──

const KNOT = 'M-1 -6H1V-3H3V-1H6V1H3V3H1V6H-1V3H-3V1H-6V-1H-3V-3H-1Z';
const SMALL = 'M-1 -3H1V-1H3V1H1V3H-1V1H-3V-1H-1Z';
const OPEN = 'M-1.5 -6.5H1.5V-3.5H3.5V-1.5H6.5V1.5H3.5V3.5H1.5V6.5H-1.5V3.5H-3.5V1.5H-6.5V-1.5H-3.5V-3.5H-1.5Z';
const OPEN_RED = 'M-2 -8H2V-6H4V-4H6V-2H8V2H6V4H4V6H2V8H-2V6H-4V4H-6V2H-8V-2H-6V-4H-4V-6H-2Z';
const OPEN_RED_SMALL = 'M-1.5 -3.5H1.5v2h2v3h-2v2h-3v-2h-2v-3h2Z';
const INK = '#1c1b19', CREAM = '#f7f4ee', ECRU = '#ece3d2', RED = '#b70d32', ROSE = '#fbf7ef';
const third = scale(2 / 3);

/** In the units the app has them in, 620 across a page: from the outermost rule, at 8, to the inner one. */
const JAMANA = {
  jamanaInk: { opening: 42, ink: INK, ground: CREAM, hem: 'zigzag', rows: 3, top: 19, depth: 21, run: 6, tongue: 9.5, knot: KNOT, knotAt: 29.5, eyeAt: 29.5, eye: [[DIAMOND, INK, third], [OPEN, CREAM], [box(-1.5, -1.5, 3, 3), INK]], rules: [[8, 10.5, INK], [12.5, 13.5, '#918d86'], [15.25, 16.75, INK], [41, 42, '#4c4944']] },
  jamanaInkSlim: { opening: 26, ink: INK, ground: CREAM, hem: 'zigzag', rows: 1, top: 16.5, depth: 7, run: 3, tongue: 2.5, knot: SMALL, knotAt: 20, eyeAt: 20, eye: [[KNOT, INK], [SMALL, CREAM], [box(-1, -1, 2, 2), INK]], rules: [[8, 10.5, INK], [11.5, 12.5, '#918d86'], [13.75, 15.25, INK], [25, 26, '#4c4944']] },
  jamanaEcru: { opening: 42, ink: INK, ground: ECRU, hem: 'threads', top: 15, depth: 25.5, run: 6, tongue: 12, knot: KNOT, knotAt: 28, eyeAt: 28, eye: [[DIAMOND, INK, third], [OPEN, ECRU], [box(-1.5, -1.5, 3, 3), INK]], rules: [[8, 10.5, INK], [11.2, 12.8, '#8d8578'], [13.4, 14.6, INK], [40.8, 42, '#8d8578']] },
  jamanaEcruSlim: { opening: 26, ink: INK, ground: ECRU, hem: 'wing', top: 16.5, depth: 7, run: 3, tongue: 2.5, knot: SMALL, knotAt: 20, eyeAt: 20, eye: [[KNOT, INK], [SMALL, ECRU], [box(-1, -1, 2, 2), INK]], rules: [[8, 10.5, INK], [11.2, 12.8, '#8d8578'], [13.9, 15.1, INK], [24.8, 26, '#8d8578']] },
  jamanaCrimson: { opening: 42, ink: RED, ground: ROSE, hem: 'braid', rows: 3, top: 21, depth: 18, run: 6, tongue: 8, knot: KNOT, knotAt: 30, eyeAt: 30, eye: [[DIAMOND, RED, third], [OPEN_RED, ROSE]], rules: [[8, 10.5, RED], [11.7, 15.3, '#d3424f'], [16.4, 17.6, RED], [40.8, 42, '#c9434e']] },
  jamanaCrimsonSlim: { opening: 26, ink: RED, ground: ROSE, hem: 'braid', rows: 1, top: 16.5, depth: 8, run: 3, tongue: 3, knot: SMALL, knotAt: 20.5, eyeAt: 20, eye: [[KNOT, RED], [OPEN_RED_SMALL, ROSE]], rules: [[8, 10.5, RED], [10.7, 14.3, '#d3424f'], [14.9, 16.1, RED], [24.8, 26, '#c9434e']] },
};

const HEMS = {
  zigzag(f, length) {
    const out = [];
    for (let row = 0; row < f.rows; row++) out.push(zigzag(f.ink, length, 16, row * 7, 1.55));
    return out;
  },
  threads: (f, length) => [...[0, 3.5, 7, 11].map((top) => zigzag(f.ink, length, 14, top, 1.45)), ...squares(f, length, 19, 6.5)],
  wing: (f, length) => squares(f, length, 0, 7),
  braid(f, length) {
    const out = [];
    const steps = [[3, 7], [3, 5], [6, 5], [6, 3], [9, 3], [9, 1], [15, 1], [15, 3], [18, 3], [18, 5], [21, 5], [21, 7]];
    for (let row = 0; row < f.rows; row++) {
      let d = `M-3 ${row * 5 + 7}`, at = 0;
      for (; at <= length; at += 24) for (const [x, y] of steps) d += `L${at + x} ${row * 5 + y}`;
      out.push({ d: `${d}L${at + 3} ${row * 5 + 7}`, stroke: f.ink, width: 1.9 });
    }
    return out;
  },
};
function zigzag(ink, length, period, top, width) {
  const half = period / 2;
  let d = `M${-half} ${top + 6}`;
  for (let n = 0; ; n++) { d += `L${n * half} ${top + (n % 2 ? 6 : 1)}`; if (n * half > length + half) break; }
  return { d, stroke: ink, width };
}
function squares(f, length, top, depth) {
  let d = '';
  for (let x = 2; x < length; x += 18) d += box(x, top + 1, 4.5, 4.5);
  return [{ d: box(0, top, length, depth), fill: f.ink }, { d, fill: f.ground }];
}

function jamana(f, width, height) {
  const out = [{ d: ring(8, 8, width - 16, height - 16, f.opening - 8), fill: f.ground, hole: true }];
  const side = (m, length) => {
    const run = length / 2 - f.opening;
    if (run <= f.run) return;
    const cut = box(0, 0, run - f.run, f.depth) + box(run - f.run, f.tongue, f.run, 2);
    for (const n of [[1, 0, 0, 1, f.opening, f.top], [-1, 0, 0, 1, length - f.opening, f.top]]) out.push({ clip: cut, m: mul(m, n), shapes: HEMS[f.hem](f, run) });
    out.push({ d: f.knot, m: mul(m, move(length / 2, f.knotAt)), fill: f.ink });
  };
  side([1, 0, 0, 1, 0, 0], width);
  side([1, 0, 0, -1, 0, height], width);
  side([0, 1, 1, 0, 0, 0], height);
  side([0, 1, -1, 0, width, 0], height);
  for (const [x, y] of [[f.eyeAt, f.eyeAt], [width - f.eyeAt, f.eyeAt], [f.eyeAt, height - f.eyeAt], [width - f.eyeAt, height - f.eyeAt]])
    for (const [d, fill, m] of f.eye) out.push({ d, fill, m: m ? mul(move(x, y), m) : move(x, y) });
  for (const [a, b, fill] of f.rules) out.push({ d: ring(a, a, width - 2 * a, height - 2 * a, b - a), fill, hole: true });
  return out;
}

const NAVY = '#231f20', CYAN = '#29b8ef', PINK = '#f7a8d4', MAGENTA = '#e20f80', GOLD = '#9a8262';
const rule = (b, w, fill) => ({ d: ring(b[0], b[1], b[2], b[3], w), fill, hole: true });
const less = (b, by) => [b[0] + by, b[1] + by, b[2] - 2 * by, b[3] - 2 * by];
const corners = (b) => [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[3]], [b[0], b[1] + b[3]]];
function floret([x, y], r) {
  const out = [];
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; out.push({ d: disc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48), fill: PINK, stroke: NAVY, width: 1 }); }
  return [...out, { d: disc(x, y, r * 0.32), fill: MAGENTA }];
}
/** The arabesque of the print's own band, run round the page: mashaf_page_frame.dart's _arabesque. */
export const ARABESQUE = { width: 1328, height: 161, unit: [71, 10, 210, 142], cap: [9, 10, 142, 142] };
function arabesque(b, thick) {
  const out = [rule(b, 2, NAVY)];
  const f = less(b, 3);
  const side = (m, length) => {
    const tile = (ARABESQUE.unit[2] * thick) / ARABESQUE.unit[3];
    const shapes = [];
    let mirror = false;
    for (let x = 0; x < length; x += tile, mirror = !mirror) shapes.push({ picture: ARABESQUE.unit, to: [0, 0, tile, thick], m: mirror ? [-1, 0, 0, 1, x + tile, 0] : move(x, 0) });
    out.push({ clip: box(0, 0, length, thick), m, shapes });
  };
  const across = f[2] - 2 * thick, down = f[3] - 2 * thick;
  side(move(f[0] + thick, f[1]), across);
  side([1, 0, 0, -1, f[0] + thick, f[1] + f[3]], across);
  side([0, 1, 1, 0, f[0], f[1] + thick], down);
  side([0, 1, -1, 0, f[0] + f[2], f[1] + thick], down);
  [[f[0], f[1]], [f[0] + f[2] - thick, f[1]], [f[0] + f[2] - thick, f[1] + f[3] - thick], [f[0], f[1] + f[3] - thick]].forEach(([x, y], turn) => {
    const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][turn];
    out.push({ picture: ARABESQUE.cap, to: [-thick / 2, -thick / 2, thick, thick], m: [c, s, -s, c, x + thick / 2, y + thick / 2] });
  });
  return [...out, rule(f, 2, NAVY), rule(less(f, thick), 2, NAVY)];
}
const CLASSIC = {
  gold: [10, 6, (b) => [rule(b, 2, GOLD), rule(less(b, 5), 1, GOLD)]],
  navy: [10, 9, (b) => { const i = less(b, 7); return [rule(b, 3, NAVY), rule(i, 2, NAVY), ...corners(i).flatMap((c) => floret(c, 9))]; }],
  cyanGround: [10, 22, (b) => {
    const o = less(b, 6), i = less(o, 16);
    const out = [rule(b, 2, NAVY), { d: ring(...o, 16), fill: CYAN, hole: true }, rule(o, 3, NAVY), rule(i, 3, NAVY)];
    for (let x = o[0] + 86; x < o[0] + o[2] - 43; x += 86) out.push(...floret([x, o[1] + 11], 7), ...floret([x, o[1] + o[3] - 11], 7));
    for (let y = o[1] + 86; y < o[1] + o[3] - 43; y += 86) out.push(...floret([o[0] + 11, y], 7), ...floret([o[0] + o[2] - 11, y], 7));
    return [...out, ...corners(less(o, 11)).flatMap((c) => floret(c, 10))];
  }],
  arabesque: [8, 37, (b) => arabesque(b, 34)],
  ottoman: [10, 15, (b) => [rule(b, 5, GOLD), rule(less(b, 7), 1, NAVY), rule(less(b, 13), 2, GOLD)]],
  beads: [10, 16, (b) => {
    const o = less(b, 5), i = less(o, 11);
    const out = [rule(b, 2, NAVY), { d: ring(...o, 11), fill: CYAN, hole: true }, rule(o, 2, NAVY), rule(i, 2, NAVY)];
    const bead = (x, y) => out.push({ d: disc(x, y, 3), fill: '#fffcf7', stroke: NAVY, width: 1 }, { d: disc(x, y, 1.2), fill: MAGENTA });
    // A whole number of beads on each side, so that a corner has one and two never meet.
    const string = (length) => { const n = Math.round((length - 12) / 17); return Array.from({ length: n + 1 }, (_, k) => 6 + (k * (length - 12)) / n); };
    for (const x of string(o[2])) { bead(o[0] + x, o[1] + 6); bead(o[0] + x, o[1] + o[3] - 6); }
    for (const y of string(o[3]).slice(1, -1)) { bead(o[0] + 6, o[1] + y); bead(o[0] + o[2] - 6, o[1] + y); }
    return out;
  }],
  slimArabesque: [16, 23, (b) => arabesque(b, 20)],
  navyCyan: [10, 13, (b) => [rule(b, 4, NAVY), rule(less(b, 6), 3, CYAN), rule(less(b, 12), 1, NAVY)]],
};
export const FRAMES = [...Object.keys(JAMANA), ...Object.keys(CLASSIC)];

/** How deep a frame is, in the app's units: from its outermost rule to its inner face. */
export const depth = (name) => (JAMANA[name] ? JAMANA[name].opening - 8 : CLASSIC[name][1]);

/** A frame whose outermost rule is `edge` in from the sides of a page, `unit` points to one of the app's units. */
export function frame(name, width, height, edge, unit) {
  const from = JAMANA[name] ? 8 : 10;
  // The page as the app would have it: the frame's own edge in it, and no more.
  const w = (width - 2 * edge) / unit + 2 * from, h = (height - 2 * edge) / unit + 2 * from;
  const shapes = JAMANA[name] ? jamana(JAMANA[name], w, h) : CLASSIC[name][2]([from, from, w - 2 * from, h - 2 * from]);
  return [{ m: [unit, 0, 0, unit, edge - from * unit, edge - from * unit], shapes }];
}

/** A drawing as an SVG's words. `pictures` has the address of each file of data/ it is drawn with. */
export function svg(shapes, width, height, pictures = {}, size = [width, height]) {
  let n = 0;
  const at = (m) => (m ? ` transform="matrix(${m.map((x) => +x.toFixed(5)).join(' ')})"` : '');
  const draw = (s) => {
    if (s.shapes) {
      const id = s.clip ? `c${n++}` : '';
      return `<g${at(s.m)}>${id ? `<clipPath id="${id}"><path d="${s.clip}"/></clipPath><g clip-path="url(#${id})">` : ''}${s.shapes.map(draw).join('')}${id ? '</g>' : ''}</g>`;
    }
    if (s.picture) {
      const [x, y, w, h] = s.picture, t = s.to, k = `c${n++}`;
      return `<g${at(s.m)}><clipPath id="${k}"><path d="${box(...t)}"/></clipPath><g clip-path="url(#${k})"><image href="${pictures[s.of || 'arabesque']}" x="${t[0] - (x * t[2]) / w}" y="${t[1] - (y * t[3]) / h}" width="${(ARABESQUE.width * t[2]) / w}" height="${(ARABESQUE.height * t[3]) / h}" preserveAspectRatio="none"/></g></g>`;
    }
    return `<path d="${s.d}"${at(s.m)} fill="${s.fill || 'none'}"${s.hole ? ' fill-rule="evenodd"' : ''}${s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.width}"` : ''}${s.round ? ' stroke-linejoin="round"' : ''}/>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size[0]}" height="${size[1]}" viewBox="0 0 ${width} ${height}">${shapes.map(draw).join('')}</svg>`;
}

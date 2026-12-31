// A TrueType font, read as far as the book needs it: how wide a glyph is, what box it fills, its outline — and a
// new one written out of its glyphs, for Word (see `readingFonts` in word.js).

export class Font {
  constructor(bytes) {
    this.bytes = bytes;
    const v = (this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    this.tables = {};
    for (let i = 0; i < v.getUint16(4); i++) {
      const at = 12 + i * 16;
      const tag = String.fromCharCode(...bytes.subarray(at, at + 4));
      this.tables[tag] = { at: v.getUint32(at + 8), length: v.getUint32(at + 12) };
    }
    const head = this.tables.head.at;
    this.unit = v.getUint16(head + 18);
    this.box = [36, 38, 40, 42].map((n) => v.getInt16(head + n));
    this.long = v.getInt16(head + 50) === 1;
    this.count = v.getUint16(this.tables.maxp.at + 4);
    this.ascent = v.getInt16(this.tables.hhea.at + 4);
    this.descent = v.getInt16(this.tables.hhea.at + 6);
    this.metrics = v.getUint16(this.tables.hhea.at + 34);
    this.outlines = [];
  }

  advance(g) {
    return this.view.getUint16(this.tables.hmtx.at + 4 * Math.min(g, this.metrics - 1));
  }

  /** Where a glyph's outline is in the file, or null for one without: a space. */
  place(g) {
    const at = this.tables.loca.at;
    const [a, b] = this.long
      ? [this.view.getUint32(at + g * 4), this.view.getUint32(at + g * 4 + 4)]
      : [this.view.getUint16(at + g * 2) * 2, this.view.getUint16(at + g * 2 + 2) * 2];
    return b > a ? { at: this.tables.glyf.at + a, length: b - a } : null;
  }

  /** [left, bottom, right, top] of what is drawn, or null. */
  bounds(g) {
    const p = this.place(g);
    return p && [2, 4, 6, 8].map((n) => this.view.getInt16(p.at + n));
  }

  /** The outline, as contours of [x, y, on the curve]. */
  contours(g) {
    const p = this.place(g);
    if (!p) return [];
    const v = this.view;
    let at = p.at + 10;
    const n = v.getInt16(p.at);
    if (n < 0) {
      const out = [];
      for (let more = true; more; ) {
        const flags = v.getUint16(at);
        const part = v.getUint16(at + 2);
        at += 4;
        let dx, dy;
        if (flags & 1) { dx = v.getInt16(at); dy = v.getInt16(at + 2); at += 4; }
        else { dx = v.getInt8(at); dy = v.getInt8(at + 1); at += 2; }
        let a = 1, b = 0, c = 0, d = 1;
        const f = () => { const x = v.getInt16(at) / 16384; at += 2; return x; };
        if (flags & 8) a = d = f();
        else if (flags & 64) { a = f(); d = f(); }
        else if (flags & 128) { a = f(); b = f(); c = f(); d = f(); }
        for (const line of this.contours(part)) out.push(line.map(([x, y, on]) => [a * x + c * y + dx, b * x + d * y + dy, on]));
        more = Boolean(flags & 32);
      }
      return out;
    }
    const ends = [];
    for (let i = 0; i < n; i++, at += 2) ends.push(v.getUint16(at));
    at += 2 + v.getUint16(at);
    const points = ends[n - 1] + 1;
    const flags = [];
    while (flags.length < points) {
      const f = v.getUint8(at++);
      flags.push(f);
      if (f & 8) for (let k = v.getUint8(at++); k > 0; k--) flags.push(f);
    }
    const read = (short, same) => {
      let x = 0;
      return flags.map((f) => {
        if (f & short) { const d = v.getUint8(at++); x += f & same ? d : -d; }
        else if (!(f & same)) { x += v.getInt16(at); at += 2; }
        return x;
      });
    };
    const xs = read(2, 16);
    const ys = read(4, 32);
    let from = 0;
    return ends.map((end) => {
      const line = [];
      for (let i = from; i <= end; i++) line.push([xs[i], ys[i], flags[i] & 1]);
      from = end + 1;
      return line;
    });
  }

  /** The outline in a path's words, with y down the page, in the font's units. */
  outline(g) {
    if (this.outlines[g] !== undefined) return this.outlines[g];
    let d = '';
    const p = (x, y) => `${Math.round(x)} ${Math.round(-y)}`;
    for (const line of this.contours(g)) {
      if (line.length < 2) continue;
      let start = line.findIndex((q) => q[2]);
      let first;
      if (start < 0) { start = 0; first = [(line[0][0] + line[line.length - 1][0]) / 2, (line[0][1] + line[line.length - 1][1]) / 2]; }
      else first = line[start++];
      d += `M${p(first[0], first[1])}`;
      let held = null;
      for (let i = 0; i < line.length; i++) {
        const q = line[(start + i) % line.length];
        if (q[2]) { d += held ? `Q${p(...held)} ${p(q[0], q[1])}` : `L${p(q[0], q[1])}`; held = null; }
        else { if (held) d += `Q${p(...held)} ${p((held[0] + q[0]) / 2, (held[1] + q[1]) / 2)}`; held = [q[0], q[1]]; }
      }
      if (held) d += `Q${p(...held)} ${p(first[0], first[1])}`;
      d += 'Z';
    }
    return (this.outlines[g] = d);
  }
}

/** Writes numbers one after another, the big end first, as a font has them. */
class Bytes {
  constructor() { this.parts = []; this.length = 0; }
  add(...numbers) { this.parts.push(numbers); this.length += numbers.length; return this; }
  u8(...n) { return this.add(...n.map((x) => x & 255)); }
  u16(...n) { for (const x of n) this.add((x >> 8) & 255, x & 255); return this; }
  u32(...n) { for (const x of n) this.add((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255); return this; }
  text(s) { return this.add(...[...s].map((c) => c.charCodeAt(0))); }
  raw(bytes) { this.parts.push(bytes); this.length += bytes.length; return this; }
  out() { const o = new Uint8Array(this.length); let at = 0; for (const p of this.parts) { o.set(p, at); at += p.length; } return o; }
}

/**
 * A font of `glyphs` — each {code: [code points], width, raw: bytes, or parts: [[glyph of this font, x, y, across, up]]} —
 * after the first, which is what stands for a letter the font lacks.
 */
export function writeFont({ family, copyright, unit, ascent, descent, glyphs, ranges = [0, 1 << 28, 0, 0], pages = [1, 0] }) {
  const f2 = (x) => Math.round(x * 16384);
  const box = [0, 0, 0, 0];
  const boxes = [];
  const outlines = glyphs.map((g) => {
    if (g.raw) {
      const v = new DataView(g.raw.buffer, g.raw.byteOffset, g.raw.byteLength);
      const b = g.raw.length ? [2, 4, 6, 8].map((n) => v.getInt16(n)) : null;
      boxes.push(b);
      return g.raw;
    }
    if (!g.parts || !g.parts.length) { boxes.push(null); return new Uint8Array(0); }
    let b = null;
    const w = new Bytes();
    g.parts.forEach(([part, x, y, across, up], i) => {
      const p = boxes[part];
      if (p) {
        const q = [x + p[0] * across, y + p[1] * up, x + p[2] * across, y + p[3] * up];
        b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q;
      }
      // words, places in x and y, an x and a y scale, and places that are not themselves scaled
      w.u16(1 | 2 | 64 | 0x1000 | (i < g.parts.length - 1 ? 32 : 0), part, Math.round(x), Math.round(y), f2(across), f2(up));
    });
    b = (b || [0, 0, 0, 0]).map((n, i) => (i < 2 ? Math.floor(n) : Math.ceil(n)));
    boxes.push(b);
    const out = new Bytes().u16(-1, ...b).raw(w.out());
    if (out.length % 4) out.raw(new Uint8Array(4 - (out.length % 4)));
    return out.out();
  });
  for (const b of boxes) if (b) { box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]); box[2] = Math.max(box[2], b[2]); box[3] = Math.max(box[3], b[3]); }

  const glyf = new Bytes(), loca = new Bytes(), hmtx = new Bytes();
  let points = 0, lines = 0, deepest = 0;
  glyphs.forEach((g, i) => {
    loca.u32(glyf.length);
    glyf.raw(outlines[i]);
    if (glyf.length % 4) glyf.raw(new Uint8Array(4 - (glyf.length % 4)));
    hmtx.u16(Math.round(g.width), boxes[i] ? boxes[i][0] : 0);
    if (g.raw && g.raw.length) {
      const v = new DataView(g.raw.buffer, g.raw.byteOffset, g.raw.byteLength);
      const n = v.getInt16(0);
      g.lines = Math.max(n, 0); g.points = n > 0 ? v.getUint16(10 + 2 * n - 2) + 1 : 0;
    }
  });
  loca.u32(glyf.length);
  let mostPoints = 0, mostLines = 0;
  for (const g of glyphs) {
    if (g.raw) { points = Math.max(points, g.points || 0); lines = Math.max(lines, g.lines || 0); }
    else if (g.parts) {
      deepest = Math.max(deepest, g.parts.length);
      mostPoints = Math.max(mostPoints, g.parts.reduce((n, p) => n + (glyphs[p[0]].points || 0), 0));
      mostLines = Math.max(mostLines, g.parts.reduce((n, p) => n + (glyphs[p[0]].lines || 0), 0));
    }
  }

  // Which code points are which glyphs: runs whose glyphs follow one another.
  const codes = glyphs.flatMap((g, i) => (g.code || []).map((c) => [c, i])).sort((a, b) => a[0] - b[0]);
  const runs = [];
  for (const [c, i] of codes) {
    const r = runs[runs.length - 1];
    if (r && c === r[1] + 1 && i - c === r[2]) r[1] = c; else runs.push([c, c, i - c]);
  }
  runs.push([0xffff, 0xffff, 1]);
  const power = Math.floor(Math.log2(runs.length));
  const sub = new Bytes().u16(4, 16 + runs.length * 8, 0, runs.length * 2, 2 ** (power + 1), power, runs.length * 2 - 2 ** (power + 1));
  sub.u16(...runs.map((r) => r[1])).u16(0).u16(...runs.map((r) => r[0])).u16(...runs.map((r) => r[2])).u16(...runs.map(() => 0));
  const cmap = new Bytes().u16(0, 2, 0, 3).u32(20).u16(3, 1).u32(20).raw(sub.out());

  const names = [[0, copyright], [1, family], [2, 'Regular'], [3, `${family};documents`], [4, family], [5, 'Version 2.000'], [6, `${family.replace(/ /g, '')}-Regular`],
    [13, 'This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org'], [14, 'https://openfontlicense.org']];
  const texts = new Bytes(), name = new Bytes().u16(0, names.length, 6 + names.length * 12);
  for (const [id, t] of names) { name.u16(3, 1, 0x409, id, t.length * 2, texts.length); for (const c of t) texts.u16(c.charCodeAt(0)); }
  name.raw(texts.out());

  const widest = Math.max(...glyphs.map((g) => Math.round(g.width)));
  const tables = {
    'OS/2': new Bytes().u16(4, Math.round(unit / 2), 400, 5, 0, 650, 699, 0, 140, 650, 699, 0, 479, 49, 258, 0).u8(0, 0, 0, 0, 0, 0, 0, 0, 0, 0).u32(...ranges).text('PIRZ')
      .u16(0x40 | 0x80, codes[0][0], Math.min(codes[codes.length - 1][0], 0xffff), ascent, -descent, 0, Math.max(ascent, box[3]), Math.max(descent, -box[1])).u32(...pages).u16(0, 0, 0, 32, 1).out(),
    cmap: cmap.out(),
    glyf: glyf.out(),
    head: new Bytes().u32(0x10000, 0x20000, 0, 0x5f0f3cf5).u16(0x000b, unit).u32(0, 0xe2000000, 0, 0xe2000000).u16(...box, 0, 6, 2, 1, 0).out(),
    hhea: new Bytes().u32(0x10000).u16(ascent, -descent, 0, widest, box[0], 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length).out(),
    hmtx: hmtx.out(),
    loca: loca.out(),
    maxp: new Bytes().u32(0x10000).u16(glyphs.length, points, lines, mostPoints, mostLines, 1, 0, 0, 0, 0, 0, 0, deepest, 1).out(),
    name: name.out(),
    post: new Bytes().u32(0x30000, 0).u16(-100, 50).u32(0, 0, 0, 0, 0).out(),
  };
  const tags = Object.keys(tables).sort((a, b) => (a < b ? -1 : 1));
  const step = Math.floor(Math.log2(tags.length));
  const sum = (d) => { let s = 0; for (let i = 0; i < d.length; i += 4) s = (s + (((d[i] << 24) | ((d[i + 1] || 0) << 16) | ((d[i + 2] || 0) << 8) | (d[i + 3] || 0)) >>> 0)) >>> 0; return s; };
  const file = new Bytes().u32(0x10000).u16(tags.length, 16 * 2 ** step, step, 16 * (tags.length - 2 ** step));
  let at = 12 + 16 * tags.length;
  for (const t of tags) { file.text(t).u32(sum(tables[t]), at, tables[t].length); at += (tables[t].length + 3) & ~3; }
  let head = 0;
  for (const t of tags) { if (t === 'head') head = file.length; file.raw(tables[t]); if (file.length % 4) file.raw(new Uint8Array(4 - (file.length % 4))); }
  const out = file.out();
  new DataView(out.buffer).setUint32(head + 8, (0xb1b0afba - sum(out)) >>> 0);
  return out;
}

// The laid book as a PDF. Nothing is drawn that is not text or a line: the letters are the fonts' own, and the
// frame and the bands are written once and shown on every page they are on.

import { band, frame, ARABESQUE, BAND, PRINTED, picturesOf } from './art.js';
import { deflated } from './zip.js';
import { inDigits } from './book.js';

const n = (x) => { const r = Math.round(x * 100) / 100; return Object.is(r, -0) ? '0' : String(r); };
const fine = (x) => { const r = Math.round(x * 1e4) / 1e4; return Object.is(r, -0) ? '0' : String(r); };
const rgb = (c) => [1, 3, 5].map((i) => fine(parseInt(c.slice(i, i + 2), 16) / 255)).join(' ');
const hex = (x) => x.toString(16).padStart(4, '0').toUpperCase();
const utf16 = (s) => { let o = ''; for (let i = 0; i < s.length; i++) o += hex(s.charCodeAt(i)); return `<FEFF${o}>`; };

/** A path's words as a PDF's. */
function path(d) {
  const t = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g);
  let i = 0, x = 0, y = 0, sx = 0, sy = 0, c = '', out = '';
  const num = () => +t[i++];
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++];
    const rel = c === c.toLowerCase();
    const at = () => { const a = num() + (rel ? x : 0), b = num() + (rel ? y : 0); return [a, b]; };
    switch (c.toUpperCase()) {
      case 'M': [x, y] = at(); [sx, sy] = [x, y]; out += `${fine(x)} ${fine(y)} m\n`; c = rel ? 'l' : 'L'; break;
      case 'L': [x, y] = at(); out += `${fine(x)} ${fine(y)} l\n`; break;
      case 'H': x = num() + (rel ? x : 0); out += `${fine(x)} ${fine(y)} l\n`; break;
      case 'V': y = num() + (rel ? y : 0); out += `${fine(x)} ${fine(y)} l\n`; break;
      case 'C': { const a = at(), b = at(), e = at(); [x, y] = e; out += `${[...a, ...b, ...e].map(fine).join(' ')} c\n`; break; }
      case 'Q': { const a = at(), e = at(); const p = [x + (2 / 3) * (a[0] - x), y + (2 / 3) * (a[1] - y), e[0] + (2 / 3) * (a[0] - e[0]), e[1] + (2 / 3) * (a[1] - e[1])]; [x, y] = e; out += `${[...p, ...e].map(fine).join(' ')} c\n`; break; }
      case 'Z': out += 'h\n'; [x, y] = [sx, sy]; break;
      default: throw new Error(`a path with ${c}`);
    }
  }
  return out;
}
/** A drawing of art.js as a page's words, with y down. */
export function drawing(shapes) {
  return shapes.map((s) => {
    let o = 'q\n';
    if (s.m) o += `${s.m.map(fine).join(' ')} cm\n`;
    if (s.shapes) return `${o}${s.clip ? `${path(s.clip)}W n\n` : ''}${drawing(s.shapes)}Q\n`;
    if (s.picture) {
      const [x, y, w, h] = s.picture, [a, b, c, d] = s.to;
      // A picture is one unit high with y up; here y goes down.
      return `${o}${fine(a)} ${fine(b)} ${fine(c)} ${fine(d)} re W n\n${fine((ARABESQUE.width * c) / w)} 0 0 ${fine((-ARABESQUE.height * d) / h)} ${fine(a - (x * c) / w)} ${fine(b - (y * d) / h + (ARABESQUE.height * d) / h)} cm\n/${s.of || 'arabesque'} Do\nQ\n`;
    }
    if (s.fill) o += `${rgb(s.fill)} rg\n`;
    if (s.stroke) o += `${rgb(s.stroke)} RG ${fine(s.width)} w ${s.round ? '1 j\n' : ''}`;
    return `${o}${path(s.d)}${s.fill && s.stroke ? 'B' : s.stroke ? 'S' : s.hole ? 'f*' : 'f'}\nQ\n`;
  }).join('');
}

class File {
  constructor() { this.parts = []; this.length = 0; this.at = [0]; this.enc = new TextEncoder(); this.put('%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n'); }
  put(x) { const b = typeof x === 'string' ? this.enc.encode(x) : x; this.parts.push(b); this.length += b.length; }
  /** The number of an object that is written later. */
  later() { this.at.push(0); return this.at.length - 1; }
  object(body, id = this.later()) { this.at[id] = this.length; this.put(`${id} 0 obj\n${body}\nendobj\n`); return id; }
  async stream(dict, data, id = this.later()) {
    const small = await deflated(typeof data === 'string' ? this.enc.encode(data) : data);
    return this.raw(`${dict} /Filter /FlateDecode`, small, id);
  }
  raw(dict, bytes, id = this.later()) { this.at[id] = this.length; this.put(`${id} 0 obj\n<<${dict} /Length ${bytes.length}>>\nstream\n`); this.put(bytes); this.put('\nendstream\nendobj\n'); return id; }
  end(root, info) {
    const from = this.length;
    this.put(`xref\n0 ${this.at.length}\n0000000000 65535 f \n${this.at.slice(1).map((a) => `${String(a).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${this.at.length} /Root ${root} 0 R /Info ${info} 0 R>>\nstartxref\n${from}\n%%EOF\n`);
    return this.parts;
  }
}

const NAMES = { quran: ['/Q', 'KFGQPCUthmanicScriptHAFS'], hevi: ['/H', 'Rabar_009'], readings: ['/R', 'PirozQuranReadings'] };

/** The words of one page. */
function content(book, page, marks) {
  const { source, look } = book;
  const H = look.height;
  const words = { quran: source.quran, hevi: source.kurdish, readings: source.said };
  let out = look.frame ? '/Frame Do\n' : '', open = false, font = '', colour = '', bold = 0, across = 1, rise = 0;
  const shut = () => { if (open) { if (rise) out += '0 Ts '; if (across !== 1) out += '100 Tz '; if (bold) out += '0 Tr '; out += 'ET\n'; open = false; font = ''; rise = 0; across = 1; bold = 0; } };
  for (const op of page.ops) {
    if (op[0] === 'r') { shut(); if (colour !== op[1]) { out += `${rgb(op[1])} rg `; colour = op[1]; } out += `${n(op[2])} ${n(H - op[3] - op[5])} ${n(op[4])} ${fine(op[5])} re f\n`; continue; }
    if (op[0] === 'a') { shut(); out += `q 1 0 0 1 ${n(op[1])} ${n(H - op[2])} cm /Band Do Q\n`; continue; }
    const [, face, size, c, x, y, id, strong, narrow, silent] = op;
    if (!open) { out += 'BT\n'; open = true; }
    if (colour !== c) { out += `${rgb(c)} rg `; colour = c; }
    const f = `${NAMES[face][0]} ${n(size)} Tf`;
    if (font !== f) { out += `${f} `; font = f; }
    if (bold !== strong) { out += strong ? `${rgb(c)} RG ${fine(strong)} w 2 Tr ` : '0 Tr '; bold = strong; }
    if (across !== narrow) { out += `${n(narrow * 100)} Tz `; across = narrow; }
    // The word itself, for whoever looks or copies in it. A reading is not a second text beside it.
    out += face === 'readings' || silent ? '/Artifact BMC ' : `/Span <</ActualText ${marks(words[face].words[id])}>> BDC `;
    out += `1 0 0 1 ${n(x)} ${n(H - y)} Tm `;
    const F = source.fonts[face], k = 1000 / F.unit;
    let pen = 0, row = '', held = '';
    const flush = () => { if (held) row += `<${held}>`; held = ''; };
    const send = () => { flush(); if (row) out += `[${row}]TJ `; row = ''; };
    words[face].each(words[face].runs[id], (g, gx, gy) => {
      const r = gy * k * size / 1000;
      if (Math.abs(r - rise) > 0.004) { send(); out += `${n(r)} Ts `; rise = r; }
      const off = (gx - pen) * k;
      if (Math.abs(off) > 0.5) { flush(); row += n(-off); pen = gx; }
      held += hex(g); pen += F.advance(g);
      F.used ??= new Set(); F.used.add(g);
    });
    send();
    out += 'EMC\n';
  }
  shut();
  return out;
}

export async function pdf(book, { step = null, title = '' } = {}) {
  const { source, look, pages } = book;
  const file = new File();
  const tree = file.later(), root = file.later(), outlines = file.later();
  const fonts = {}, shown = new Map();
  for (const face of Object.keys(NAMES)) { fonts[face] = file.later(); source.fonts[face].used = new Set(); }
  const marks = (w) => { if (!shown.has(w)) shown.set(w, utf16(`${w} `)); return shown.get(w); };

  // the pictures the frame and the band are made of, as their PNGs have them
  const art = {};
  for (const name of picturesOf(look)) {
    const png = await source.get(`data/${name}.png`), v = new DataView(png.buffer, png.byteOffset, png.byteLength), data = [];
    for (let at = 8; at < png.length; at += 12 + v.getUint32(at)) if (String.fromCharCode(...png.subarray(at + 4, at + 8)) === 'IDAT') data.push(png.subarray(at + 8, at + 8 + v.getUint32(at)));
    const all = new Uint8Array(await new Blob(data).arrayBuffer());
    art[name] = `/XObject <</${name} ${file.raw(`/Type /XObject /Subtype /Image /Width ${ARABESQUE.width} /Height ${ARABESQUE.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms <</Predictor 15 /Colors 3 /Columns ${ARABESQUE.width}>>`, all)} 0 R>>`;
  }
  const form = (box, m, shapes, extra = '') => file.stream(`/Type /XObject /Subtype /Form /BBox [${box.map(n).join(' ')}] /Matrix [${m.map(n).join(' ')}] /Resources <<${extra}>>`, drawing(shapes));
  const bandAt = await form([0, 0, look.text, look.text / BAND.ratio], [1, 0, 0, -1, 0, 0], band(look.band, look.text), art[PRINTED[look.band]]);
  const frameAt = look.frame ? await form([0, 0, look.width, look.height], [1, 0, 0, -1, 0, look.height], frame(look.frame, look.width, look.height, look.edge, look.unit), art.arabesque) : 0;
  const resources = file.object(`<</Font <<${Object.keys(NAMES).map((f) => `${NAMES[f][0]} ${fonts[f]} 0 R`).join(' ')}>> /XObject <</Band ${bandAt} 0 R${frameAt ? ` /Frame ${frameAt} 0 R` : ''}>>>>`);

  const ids = pages.map(() => file.later());
  const starts = new Map();
  pages.forEach((p, i) => p.starts.forEach((s) => { if (!starts.has(s)) starts.set(s, [i, p.ops.find((o) => o[0] === 'a')]); }));
  const place = (s) => { const [i, op] = starts.get(s); const bands = pages[i].ops.filter((o) => o[0] === 'a'); const own = bands[pages[i].starts.indexOf(s)] || op; return `[${ids[i]} 0 R /XYZ 0 ${n(look.height - own[2] + 12)} 0]`; };
  for (const [i, p] of pages.entries()) {
    const c = await file.stream('', content(book, p, marks));
    const links = p.links.filter((l) => starts.has(l[4])).map(([x, y, w, h, s]) => file.object(`<</Type /Annot /Subtype /Link /Rect [${n(x)} ${n(look.height - y - h)} ${n(x + w)} ${n(look.height - y)}] /Border [0 0 0] /Dest ${place(s)}>>`));
    file.object(`<</Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${n(look.width)} ${n(look.height)}] /Resources ${resources} 0 R /Contents ${c} 0 R${links.length ? ` /Annots [${links.map((l) => `${l} 0 R`).join(' ')}]` : ''}>>`, ids[i]);
    if (step && i % 20 === 0) await step(i / pages.length);
  }
  file.object(`<</Type /Pages /Count ${pages.length} /Kids [${ids.map((x) => `${x} 0 R`).join(' ')}]>>`, tree);

  for (const face of Object.keys(NAMES)) {
    const F = source.fonts[face], name = NAMES[face][1], k = 1000 / F.unit, used = [...F.used].sort((a, b) => a - b);
    const data = await file.stream(`/Length1 ${F.bytes.length}`, F.bytes);
    const about = file.object(`<</Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${F.box.map((x) => Math.round(x * k)).join(' ')}] /ItalicAngle 0 /Ascent ${Math.round(F.ascent * k)} /Descent ${Math.round(F.descent * k)} /CapHeight 700 /StemV 80 /FontFile2 ${data} 0 R>>`);
    const own = file.object(`<</Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>> /FontDescriptor ${about} 0 R /DW 0 /CIDToGIDMap /Identity /W [${used.map((g) => `${g} [${fine(F.advance(g) * k)}]`).join(' ')}]>>`);
    const letters = Object.entries(source.letters[face] || {}).filter(([g]) => F.used.has(+g)).map(([g, t]) => `<${hex(+g)}> <${[...t].map((c) => hex(c.charCodeAt(0))).join('')}>`);
    let map = '';
    if (letters.length) {
      let m = '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
      for (let i = 0; i < letters.length; i += 100) { const part = letters.slice(i, i + 100); m += `${part.length} beginbfchar\n${part.join('\n')}\nendbfchar\n`; }
      map = ` /ToUnicode ${await file.stream('', `${m}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`)} 0 R`;
    }
    file.object(`<</Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${own} 0 R]${map}>>`, fonts[face]);
  }

  const marksOf = [...starts.keys()].sort((a, b) => a - b), items = marksOf.map(() => file.later());
  marksOf.forEach((s, i) => file.object(`<</Title ${utf16(`${inDigits(s)}. ${source.surats[s - 1][0]}`)} /Parent ${outlines} 0 R /Dest ${place(s)}${i ? ` /Prev ${items[i - 1]} 0 R` : ''}${i < items.length - 1 ? ` /Next ${items[i + 1]} 0 R` : ''}>>`, items[i]));
  file.object(items.length ? `<</Type /Outlines /First ${items[0]} 0 R /Last ${items[items.length - 1]} 0 R /Count ${items.length}>>` : '<</Type /Outlines>>', outlines);
  file.object(`<</Type /Catalog /Pages ${tree} 0 R /Outlines ${outlines} 0 R /Lang (ku) /ViewerPreferences <</Direction /R2L /DisplayDocTitle true>>>>`, root);
  const info = file.object(`<</Title ${utf16(title)} /Author ${utf16('qurany-piroz.com')} /Creator (qurany-piroz.com)>>`);
  return file.end(root, info);
}

// The book for Word: the same words, sizes and colours, but Word lays its pages by itself.
//
// Word has nothing that stands over a word of a right-to-left line, so the readings are letters of fonts that are
// made here for this very book: each reading is one letter, set after its word, whose ink hangs back over the word.
// After it and not before it: whatever line the word is on, a letter without a width still has room there.
// Word knows 6,400 letters of one's own to a font, and a whole Quran wants more, so there are several.

import { writeFont } from './ttf.js';
import { zip } from './zip.js';
import { band, frame, BAND, PRINTED } from './art.js';
import { SPACE } from './layout.js';
import { wanted, parts, preface, covering, rights, sayings, weight, inDigits, MARK } from './book.js';

const SLOTS = [];
for (let c = 0xe000; c < 0xf8c0; c++) if (c < 0xf000 || c > 0xf0ff) SLOTS.push(c);
const BLANK = 0xf8c0; // and the blank that makes room after a word, by twentieths of a thousandth … see `place` in book.js
const RLM = '\u200F', JOIN = '\u2060'; // a reading does not part from its word, and what follows it goes on from right to left
const OFL = 'Kurdish letters: Copyright 2015 The Vazirmatn Project Authors (https://github.com/rastikerdar/vazirmatn). Readings of the words of the Quran: Copyright 2026 Aland Kawa Ali.';
const QURAN = 'KFGQPC Uthmanic Script HAFS', HEVI = 'Rabar_009', DIGITS = 'Piroz Quran Digits';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const safe = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tw = (pt) => Math.round(pt * 20); // twentieths of a point
const emu = (pt) => Math.round(pt * 12700);
const c6 = (c) => c.slice(1).toUpperCase();

const run = (style, text) => `<w:r><w:rPr><w:rStyle w:val="${style}"/><w:rtl/></w:rPr><w:t xml:space="preserve">${safe(text)}</w:t></w:r>`;
const plain = (text) => `<w:r><w:rPr><w:rtl/></w:rPr><w:t xml:space="preserve">${safe(text)}</w:t></w:r>`;
const p = (style, inner, extra = '') => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${extra}</w:pPr>${inner}</w:p>`;
const field = (code, shown, style = '') => {
  const pr = `<w:rPr>${style ? `<w:rStyle w:val="${style}"/>` : ''}<w:rtl/></w:rPr>`;
  return `<w:r>${pr}<w:fldChar w:fldCharType="begin"/></w:r><w:r>${pr}<w:instrText xml:space="preserve"> ${code} </w:instrText></w:r><w:r>${pr}<w:fldChar w:fldCharType="separate"/></w:r><w:r>${pr}<w:t>${shown}</w:t></w:r><w:r>${pr}<w:fldChar w:fldCharType="end"/></w:r>`;
};

/** The readings that are used, each given a letter. */
class Readings {
  constructor(source, look) { Object.assign(this, { source, look, list: [], seen: new Map(), pads: new Set() }); }
  /** → [which font, its letter, the blank before the word or ''] */
  of(word, said) {
    const at = this.source.place(word, said, this.look.reading);
    const x = at.x + this.source.quran.width(word) + at.pad; // from the left of the word and of the room that is left there
    const key = `${said} ${x} ${at.y} ${at.across} ${at.pad}`;
    if (!this.seen.has(key)) { this.seen.set(key, this.list.length); this.list.push([said, { ...at, x }]); }
    const n = this.seen.get(key);
    if (at.pad) this.pads.add(at.pad / 20);
    return [Math.floor(n / SLOTS.length) + 1, String.fromCharCode(SLOTS[n % SLOTS.length]), at.pad ? String.fromCharCode(BLANK + at.pad / 20) : ''];
  }
  fonts() {
    const { source, look } = this, F = source.fonts.readings, u = F.unit / 1000, size = look.reading;
    const letters = Array.from({ length: F.count }, (_, g) => { const q = F.place(g); return { raw: q ? F.bytes.subarray(q.at, q.at + q.length) : new Uint8Array(0), width: 0 }; });
    const out = [];
    for (let n = 0; n < this.list.length; n += SLOTS.length) {
      const glyphs = letters.map((g) => ({ ...g }));
      this.list.slice(n, n + SLOTS.length).forEach(([said, at], i) => {
        const pieces = [];
        source.said.each(source.said.runs[said], (g, x, y) => { if (F.place(g)) pieces.push([g, at.x * u + x * size * at.across, at.y * u + y * size, size * at.across, size]); });
        glyphs.push({ code: [SLOTS[i]], width: at.pad * u, parts: pieces });
      });
      for (const pad of this.pads) glyphs.push({ code: [BLANK + pad], width: pad * 20 * u });
      glyphs.push({ code: [0x20], width: 450 * (F.unit / 2048) }, { code: [0x200b, 0x200f, 0x2060], width: 0 });
      const family = `Piroz Quran Readings ${out.length + 1}`;
      out.push([family, writeFont({ family, copyright: OFL, unit: F.unit, ascent: Math.round(look.up * F.unit), descent: Math.round(look.down * F.unit), glyphs })]);
    }
    return out;
  }
}
/** ٠–٩ for the numbers Word counts by itself — notes, pages, the index: it writes them 0–9, and this font draws those as ٠–٩. */
function digits(source) {
  const F = source.fonts.readings, bytes = (g) => { const q = F.place(g); return q ? F.bytes.subarray(q.at, q.at + q.length) : new Uint8Array(0); };
  const glyphs = [{ raw: bytes(0), width: F.advance(0) }, ...source.digits.map((g, i) => ({ raw: bytes(g), width: F.advance(g), code: [0x30 + i, 0x660 + i] })), { code: [0x20], width: F.unit * 0.2 }];
  return [DIGITS, writeFont({ family: DIGITS, copyright: OFL.split(' Readings of')[0], unit: F.unit, ascent: F.ascent, descent: -F.descent, glyphs, ranges: [1, 0, 0, 0] })];
}

function styles(look, count) {
  const each = (f) => `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:eastAsia="${f}" w:cs="${f}"/>`;
  const sz = (pt) => `<w:sz w:val="${Math.round(pt * 2)}"/><w:szCs w:val="${Math.round(pt * 2)}"/>`;
  const col = (c) => `<w:color w:val="${c6(c)}"/>`;
  const para = (id, name, ppr, rpr = '') => `<w:style w:type="paragraph" w:customStyle="1" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  // How far apart the lines of an ayah are: against what its fonts want by themselves.
  const own = look.reading ? look.up + look.down : 3600 / 2048;
  const lines = Math.round((240 * ((look.up + look.down) * look.ayah + look.between)) / (own * look.ayah));
  const exact = (pt) => `w:line="${tw(pt)}" w:lineRule="exact"`;
  const bold = '<w:b/><w:bCs/>';
  // A cell has no margins of its own, so that a title's rule meets the one between the columns: its text is indented.
  const { inner } = look, under = Math.min(look.after, look.row) * 0.35;
  const ind = (start, end) => (look.kind === 'opposite' ? `<w:ind w:left="${tw(start)}" w:right="${tw(end)}"/>` : '');
  // Word puts what a line of Hevi's is higher than usual above its letters, so the first has it already and the last has
  // none under it. That of an ayah goes under its letters, the last line's too.
  const over = look.pitch - look.hevi * 1.62;
  const edge = look.titleRule === 'over' ? 'top' : 'bottom';
  // In a line that runs from right to left Word calls its right side the start.
  const stand = (a) => `<w:jc w:val="${{ right: 'start', center: 'center', left: 'end', justify: 'both' }[a]}"/>`;
  const out = [
    `<w:docDefaults><w:rPrDefault><w:rPr>${each(HEVI)}${sz(look.body)}<w:lang w:val="ku-Arab-IQ" w:eastAsia="en-US" w:bidi="ku-Arab-IQ"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults>`,
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0"/></w:pPr></w:style>',
    '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/></w:style>',
    '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>',
    `<w:style w:type="table" w:customStyle="1" w:styleId="Facing"><w:name w:val="Facing"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders><w:insideV w:val="single" w:sz="${Math.round(6.4 * look.k)}" w:space="0" w:color="${c6(look.rule)}"/></w:tblBorders><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="${tw(look.spine === 'whole' ? look.after : under)}" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>`,
    para('Above', 'Above', `<w:keepNext/><w:spacing ${exact(look.over)}/>`, sz(2)),
    para('Surah', 'Surah', `<w:keepNext/><w:spacing w:after="${tw(look.text / 8.2484 / 2 - look.size * 0.05)}" ${exact(look.size * 1.7)}/><w:jc w:val="center"/><w:outlineLvl w:val="0"/>`, `${bold}${col(look.named)}${sz(look.size)}`),
    para('SurahNote', 'Surah note', `<w:keepNext/><w:spacing w:after="${tw(look.near)}"/><w:jc w:val="center"/>`, `${col(look.soft)}${sz(look.info)}`),
    para('Ayah', 'Ayah', `<w:spacing${look.kind === 'beneath' ? ` w:before="${tw(Math.max(0, look.after + look.near * 0.25 + over))}"` : ''} w:line="${lines}" w:lineRule="auto"/>${ind(inner, look.pair)}${stand(look.alignQuran)}`, `${col(look.ink)}${sz(look.ayah)}`),
    para('Basmala', 'Basmala', `<w:keepNext/><w:spacing w:after="${tw(look.near)}"/><w:jc w:val="center"/>`, `${col(look.ink)}${sz(look.ayah)}`),
    para('Section', 'Section', `<w:keepNext/><w:pBdr><w:${edge} w:val="single" w:sz="4" w:space="3" w:color="${c6(look.rule)}"/></w:pBdr><w:spacing w:before="${tw(look.gap * 0.7)}" w:after="${tw(look.titled)}"/><w:outlineLvl w:val="1"/>`, `${bold}${col(look.accent)}${sz(look.part)}`),
    para('Hevi', 'Hevi', `<w:spacing w:before="${tw(Math.max(0, (look.kind === 'opposite' ? look.up * look.ayah - look.hevi * 1.1 : look.pair - look.near * 0.2 - Math.max(0, look.between - look.near)) - over))}" ${exact(look.pitch)}/>${ind(look.pair, inner)}${stand(look.alignHevi)}`, `${col(look.ink)}${sz(look.hevi)}`),
    para('Gap', 'Gap', '<w:spacing w:line="20" w:lineRule="exact"/>', sz(1)),
    // The same title in the row of its ayah, its rule as wide as the cell, and what is between them; and the names that
    // the head of each page is made of.
    para('SectionRow', 'Section row', `<w:keepNext/><w:pBdr><w:${edge} w:val="single" w:sz="4" w:space="3" w:color="${c6(look.rule)}"/></w:pBdr><w:spacing w:before="${tw(look.gap * 0.35)}" w:after="0"/><w:outlineLvl w:val="1"/>`, `${bold}${col(look.accent)}${sz(look.part)}`),
    para('Air', 'Air', `<w:keepNext/><w:spacing ${exact(Math.max(1, look.titled))}/>`, sz(1)),
    ...['SurahName', 'SurahNumber'].map((id) => `<w:style w:type="character" w:customStyle="1" w:styleId="${id}"><w:name w:val="${id}"/></w:style>`),
    para('Seam', 'Seam', '<w:spacing w:line="1" w:lineRule="exact"/>', sz(1)),
    para('Between', 'Between', `<w:spacing ${exact(look.spine === 'whole' ? look.row * 0.65 : Math.max(1, look.after - under))}/>`, sz(1)),
    para('Cover', 'Cover', `<w:spacing w:before="${tw(look.height * 0.36 - look.top - look.cover)}" w:after="${tw(look.over * 0.5)}"/><w:jc w:val="center"/>`, `${bold}${col(look.ink)}${sz(look.cover)}`),
    para('CoverNote', 'Cover note', '<w:spacing w:after="120"/><w:jc w:val="center"/>', `${col(look.soft)}${sz(look.head)}`),
    para('Small', 'Small', `<w:spacing w:after="80" ${exact(look.body * 1.72)}/>`, `${col(look.ink)}${sz(look.body)}`),
    // Not justified: some programs fill such a line by stretching the letters of its words.
    para('Prose', 'Prose', `<w:spacing w:after="${tw(look.body * 0.8)}" ${exact(look.body * 1.72)}/>`, `${col(look.ink)}${sz(look.body)}`),
    para('Signed', 'Signed', `<w:spacing ${exact(look.body * 1.72)}/>`, `${col(look.ink)}${sz(look.body)}`),
    para('Head', 'Head', '<w:keepNext/><w:spacing w:before="200" w:after="100"/>', `${bold}${col(look.ink)}${sz(look.head)}`),
    para('Index', 'Index', `<w:tabs><w:tab w:val="end" w:leader="dot" w:pos="${tw((look.text - look.over) / 2) - 40}"/></w:tabs><w:spacing ${exact(look.index * 1.72)}/>`, `${col(look.ink)}${sz(look.index)}`),
    `<w:style w:type="paragraph" w:styleId="Header"><w:name w:val="header"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr>${col(look.soft)}${sz(look.info)}</w:rPr></w:style>`,
    `<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr>${col(look.soft)}${sz(look.info)}</w:rPr></w:style>`,
    `<w:style w:type="paragraph" w:styleId="FootnoteText"><w:name w:val="footnote text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="${tw(look.note * 0.45)}" ${exact(look.note * 1.5)}/></w:pPr><w:rPr>${sz(look.note)}</w:rPr></w:style>`,
    `<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr>${each(DIGITS)}${col(MARK)}<w:vertAlign w:val="superscript"/></w:rPr></w:style>`,
    `<w:style w:type="character" w:customStyle="1" w:styleId="Num"><w:name w:val="Number"/><w:rPr>${each(DIGITS)}</w:rPr></w:style>`,
    `<w:style w:type="character" w:customStyle="1" w:styleId="Hard"><w:name w:val="Hard word"/><w:rPr>${bold}${col(look.ink)}</w:rPr></w:style>`,
    `<w:style w:type="character" w:customStyle="1" w:styleId="Q"><w:name w:val="Quran"/><w:rPr>${each(QURAN)}</w:rPr></w:style>`,
  ];
  if (count) out.push(`<w:style w:type="character" w:customStyle="1" w:styleId="Room"><w:name w:val="Room for a reading"/><w:rPr>${each('Piroz Quran Readings 1')}</w:rPr></w:style>`);
  for (let k = 1; k <= count; k++) out.push(`<w:style w:type="character" w:customStyle="1" w:styleId="K${k}"><w:name w:val="Reading ${k}"/><w:rPr>${each(`Piroz Quran Readings ${k}`)}${col(look.readColor)}</w:rPr></w:style>`);
  return `<w:styles ${NS}>${out.join('')}</w:styles>`;
}

/** A picture that lies behind the words. */
const behind = (id, name, rel, w, h, across, down) => `<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${id}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>${across}${down}<wp:extent cx="${emu(w)}" cy="${emu(h)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${id}" name="${name} ${id}" descr="جامانە"/><wp:cNvGraphicFramePr/>`
  + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rel}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu(w)}" cy="${emu(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;

/** A white point. The head of a page is the same in all of a section, so on a page where a surah begins a white box, set
 *  with the surah's name, lies over it. */
const WHITE = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGP4DwABAQEAsTj2FAAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));
const veil = (look, id) => behind(id, 'White', 'rId10', look.text, look.info * 2.6, '<wp:positionH relativeFrom="page"><wp:align>center</wp:align></wp:positionH>', `<wp:positionV relativeFrom="page"><wp:posOffset>${emu(look.headAt - look.info * 1.5)}</wp:posOffset></wp:positionV>`).replace('behindDoc="1"', 'behindDoc="0"').replace(' descr="جامانە"', '');

/** A font as Word wants it inside a file: its first 32 bytes mixed with a key that is written beside it. */
function hidden(bytes) {
  const key = crypto.getRandomValues(new Uint8Array(16)), out = bytes.slice();
  key[6] = (key[6] & 15) | 64; key[8] = (key[8] & 63) | 128;
  const h = [...key].map((x) => x.toString(16).padStart(2, '0').toUpperCase());
  for (let i = 0; i < 32; i++) out[i] ^= key[15 - (i % 16)];
  return [`{${[h.slice(0, 4), h.slice(4, 6), h.slice(6, 8), h.slice(8, 10), h.slice(10)].map((x) => x.join('')).join('-')}}`, out];
}

export async function word(source, look, { pick = null, step = null, picture, title }) {
  const readings = new Readings(source, look), tally = { readings: 0, words: 0, ayat: 0, notes: 0, sections: 0, surahs: 0 };
  const want = wanted(source, pick, look), body = [], foot = [], text = (ids) => ids.reduce((t, w, i) => t + (w < 0 ? source.kurdish.words[-1 - w] : `${i ? ' ' : ''}${source.kurdish.words[w]}`), '');
  const said = (name) => text(source.front[name]);
  const ayah = (s, v, number = true) => {
    const words = source.ayat[s - 1][v - 1], r = source.readings(look, s, v);
    let out = '';
    words.forEach((w, i) => {
      const letters = source.quran.words[w], gap = i === words.length - 1 ? '' : ' ';
      tally.words++;
      if (r[i] < 0) { out += run('Q', letters + gap); return; }
      const [k, letter, blank] = readings.of(w, r[i]);
      out += (blank && run('Room', blank + RLM)) + run('Q', letters) + run(`K${k}`, JOIN + letter + RLM + gap);
      tally.readings++;
    });
    if (number) out += run('Q', `\u00a0${inDigits(v)}`);
    return out;
  };
  // A word just explained is not explained again for about a page. Word alone knows where its pages end, so this is by letters.
  const far = 900 * ((look.text * (look.foot - look.top)) / (482 * 720)) * (look.kind === 'opposite' ? 290 / (look.ayah * look.ayah) : 400 / (look.ayah * look.ayah));
  let told = new Map(), at = 0;
  const translation = (s, v) => {
    const words = source.text[s - 1][v - 1], here = new Map();
    if (look.notes) for (const [n, kind] of source.notes[s - 1][v - 1]) {
      const about = source.hard[kind][0].join(' ');
      if (at - (told.get(about) ?? -1e9) < far) continue;
      told.set(about, at); here.set(n, [...(here.get(n) || []), kind]);
    }
    let out = '', from = 0;
    const piece = (a, z) => (z > a ? plain(`${a && words[a] >= 0 ? ' ' : ''}${text(words.slice(a, z).map((w, i) => (i === 0 && w < 0 ? -1 - w : w)))}`) : '');
    for (const [n, kinds] of [...here].sort((a, b) => a[0] - b[0])) {
      const id = foot.length + 1;
      foot.push(`<w:footnote w:id="${id}">${p('FootnoteText', `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/><w:rtl/></w:rPr><w:footnoteRef/></w:r>${plain(' ')}${kinds.map((k, i) => `${i ? plain(' ') : ''}${run('Hard', text(source.hard[k][0]))}${plain(`: ${text(source.hard[k][1])}`)}`).join('')}`)}</w:footnote>`);
      out += `${piece(from, n)}<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/><w:rtl/></w:rPr><w:footnoteReference w:id="${id}"/></w:r>`;
      from = n; tally.notes++;
    }
    at += weight(source, s, v);
    return out + piece(from, words.length);
  };
  // One table to an ayah: LibreOffice leaves half a page empty where a longer one has notes, and never ends with tables
  // that touch. So a paragraph is between them, too low to be seen (`Seam`), and the rule runs on.
  const cell = tw(look.text / 2), whole = look.kind === 'opposite' && look.spine === 'whole';
  const side = (x) => `<w:tc><w:tcPr><w:tcW w:w="${cell}" w:type="dxa"/></w:tcPr>${x}</w:tc>`;
  const facing = (row) => `<w:tbl><w:tblPr><w:tblStyle w:val="Facing"/><w:bidiVisual/><w:tblW w:w="${cell * 2}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="${cell}"/><w:gridCol w:w="${cell}"/></w:tblGrid><w:tr>${row}</w:tr></w:tbl>`;
  const titled = (s, v) => { const t = look.sections && source.sections.get(s * 1000 + v); if (t) tally.sections++; return t; };
  const section = (t) => (t ? p('Section', plain(text(t))) : '');
  /** Whether a title leaves the middle of the page free, and the rule between the columns goes on beside it. */
  const narrow = (t) => (t.reduce((n, w) => n + source.kurdish.width(w) + SPACE.hevi, 0) * look.part * 1.05) / 1000 < look.text / 2;
  const high = look.text / BAND.ratio;
  for (const [i, [s, verses]] of want.entries()) {
    const [, , , count, [name, meaning, ayat, city]] = source.surats[s - 1], out = [];
    tally.surahs++; told = new Map(); at = 0;
    const art = behind(i + 10, 'Band', 'rId7', look.text, high, '<wp:positionH relativeFrom="margin"><wp:align>center</wp:align></wp:positionH>', `<wp:positionV relativeFrom="paragraph"><wp:posOffset>${emu(-(high - look.size * 1.7) / 2)}</wp:posOffset></wp:positionV>`);
    // The first is at the head of its page: its band is as near to the frame there as at its sides.
    out.push(p('Above', '', i ? '' : `<w:spacing w:line="${tw((high - look.size * 1.7) / 2)}" w:lineRule="exact"/>`), p('Surah', `${art}<w:bookmarkStart w:id="${s}" w:name="s${s}"/>${plain(`${text(name.slice(0, 1))} "`)}${run('SurahName', text(source.surats[s - 1][5]))}${plain('"')}<w:bookmarkEnd w:id="${s}"/>${i ? veil(look, i + 200) : ''}`));
    out.push(p('SurahNote', plain(`${said('number')} `) + run('SurahNumber', inDigits(s)) + plain(` — ${text(meaning)} — ${text(ayat)} ${inDigits(count)} — ${text(city)}`)));
    if (verses[0] === 1 && s !== 1 && s !== 9) out.push(p('Basmala', ayah(1, 1, false)));
    if (look.kind === 'text') for (const part of parts(source, look, s, verses)) { out.push(section(titled(s, part[0])), p('Ayah', part.map((v) => ayah(s, v)).join(run('Q', ' ')))); tally.ayat += part.length; }
    else for (const v of verses) {
      tally.ayat++;
      const long = source.ayat[s - 1][v - 1].reduce((n, w) => n + source.quran.words[w].length + 1, 0), named = titled(s, v);
      // A title that the rule goes beside is in the row of its ayah, and both columns begin under it.
      const beside = named && whole && narrow(named), short = long < (beside ? 300 : 160);
      const over = beside ? [plain(text(named)), ''].map((x) => p('SectionRow', x) + p('Air', '')) : ['', ''];
      if (!beside) out.push(section(named));
      if (look.kind === 'beneath') out.push(p('Ayah', ayah(s, v), `${short ? '<w:keepNext/>' : ''}${named || v === verses[0] ? `<w:spacing w:before="${tw(look.near * 0.5)}"/>` : ''}`), p('Hevi', translation(s, v)));
      else out.push(facing(`${short ? '<w:trPr><w:cantSplit/></w:trPr>' : ''}${side(over[0] + p('Ayah', ayah(s, v)))}${side(over[1] + p('Hevi', translation(s, v)))}`), p(whole ? 'Seam' : 'Between', ''));
    }
    if (whole) out.push(p('Between', ''));
    body.push(out.join(''));
    if (step) await step(((i + 1) / want.length) * 0.4);
  }

  // Before the surahs: the cover, how the book is read, and the index in two columns.
  const page = `<w:pgSz w:w="${tw(look.width)}" w:h="${tw(look.height)}"/><w:pgMar w:top="${tw(look.top)}" w:right="${tw(look.side)}" w:bottom="${tw(look.bottom)}" w:left="${tw(look.side)}" w:header="${tw(look.headAt - look.info * 1.35)}" w:footer="${tw(look.height - look.footAt - look.info * 0.75)}" w:gutter="0"/>`;
  // The surahs' own pages begin where the first of them does; on the others the head, which is as high as that, holds the text down.
  const nearer = page.replace(/w:top="\d+"/, `w:top="${tw(look.crown)}"`);
  const sect = (kind, columns, refs, first = false) => `<w:sectPr>${refs}<w:footnotePr><w:numFmt w:val="decimal"/><w:numRestart w:val="eachPage"/></w:footnotePr><w:type w:val="${kind}"/>${first ? nearer : page}<w:pgNumType w:fmt="decimal"/><w:cols w:num="${columns}" w:space="${tw(look.over)}"/>${first ? '<w:titlePg/>' : ''}<w:bidi/></w:sectPr>`;
  const bare = '<w:headerReference w:type="default" r:id="rId8"/><w:footerReference w:type="default" r:id="rId9"/>', full = '<w:headerReference w:type="default" r:id="rId4"/><w:headerReference w:type="first" r:id="rId8"/><w:footerReference w:type="default" r:id="rId5"/><w:footerReference w:type="first" r:id="rId5"/>';
  const front = [p('Cover', plain(said('name'))), ...covering(source, look).map((ids) => p('CoverNote', plain(text(ids))))];
  front.push(`<w:p><w:pPr><w:pStyle w:val="Gap"/>${sect('nextPage', 1, bare)}</w:pPr></w:p>`);
  // Whose the book is, and what its writer says, each on a page of its own.
  const own = (title, paragraphs, i) => front.push(p('Head', plain(text(title)), i ? '<w:pageBreakBefore/>' : ''), ...paragraphs.flatMap((lines) => lines.map((ids) => p(lines.length > 1 ? 'Signed' : 'Prose', plain(text(ids))))));
  const [heading, whose] = rights(source, look);
  own(heading, whose.map((ids) => [ids]), 0);
  for (const [name, all] of sayings(source, look)) own(name, all, 1);
  front.push(`<w:p><w:pPr><w:pStyle w:val="Gap"/>${sect('nextPage', 1, bare)}</w:pPr></w:p>`);
  for (const [name, about] of preface(look)) front.push(p('Head', plain(said(name))), p('Small', plain(about.map(said).join(' '))));
  front.push(p('Head', plain(said('index'))), `<w:p><w:pPr><w:pStyle w:val="Gap"/>${sect('nextPage', 1, bare)}</w:pPr></w:p>`);
  for (const [s] of want) front.push(p('Index', `<w:hyperlink w:anchor="s${s}" w:history="1">${plain(`${inDigits(s)}. ${text(source.surats[s - 1][5])}`)}<w:r><w:tab/></w:r>${field(`PAGEREF s${s} \\h`, '1', 'Num')}</w:hyperlink>`));
  front.push(`<w:p><w:pPr><w:pStyle w:val="Gap"/>${sect('continuous', 2, bare)}</w:pPr></w:p>`);

  const art = look.frame ? behind(1, 'Frame', 'rId1', look.width, look.height, '<wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>', '<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>') : '';
  const lone = (i, t, x) => `<w:footnote w:type="${t}" w:id="${i}"><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:${x}/></w:r></w:p></w:footnote>`;
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006', CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  const fonts = [[QURAN, source.fonts.quran.bytes], [HEVI, source.fonts.hevi.bytes], digits(source), ...(look.reading ? readings.fonts() : [])];
  const files = [];
  const put = (name, xml) => files.push([name, Array.isArray(xml) ? xml : HEAD + xml]);
  const list = [['styles', 'styles.xml'], ['settings', 'settings.xml'], ['fontTable', 'fontTable.xml'], ['header', 'header1.xml'], ['footer', 'footer1.xml'], ['footnotes', 'footnotes.xml'], ['image', 'media/band.png'], ['header', 'header2.xml'], ['footer', 'footer2.xml'], ['image', 'media/white.png']];
  put('[Content_Types].xml', `<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/><Override PartName="/word/document.xml" ContentType="${CT}document.main+xml"/>${list.filter(([t]) => t !== 'image').map(([t, f]) => `<Override PartName="/word/${f}" ContentType="${CT}${t}+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`);
  put('_rels/.rels', `<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${P}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
  put('docProps/core.xml', `<cp:coreProperties xmlns:cp="${P}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${safe(title)}</dc:title><dc:creator>qurany-piroz.com</dc:creator><dc:language>ku-Arab-IQ</dc:language></cp:coreProperties>`);
  put('word/document.xml', [`${HEAD}<w:document ${NS}><w:body>`, ...front, ...body, `${sect('nextPage', 1, full, true)}</w:body></w:document>`]);
  put('word/_rels/document.xml.rels', `<Relationships xmlns="${P}/relationships">${list.map(([t, f], i) => `<Relationship Id="rId${i + 1}" Type="${R}/${t}" Target="${f}"/>`).join('')}</Relationships>`);
  put('word/styles.xml', styles(look, fonts.length - 3));
  put('word/footnotes.xml', [`${HEAD}<w:footnotes ${NS}>${lone(-1, 'separator', 'separator')}${lone(0, 'continuationSeparator', 'continuationSeparator')}`, ...foot, '</w:footnotes>']);
  // «سوورەتی "…" (سوورەتی ژمارە …)», of the surah that begins on the page or goes on there.
  const [ofName, ofNumber] = [text(source.surats[want[0][0] - 1][5]), inDigits(want[0][0])];
  const over = text(source.surats[want[0][0] - 1][6]).split(new RegExp(`(${ofName}|${ofNumber})`)).map((x) => (x === ofName ? field('STYLEREF SurahName', x) : x === ofNumber ? field('STYLEREF SurahNumber', x) : plain(x))).join('');
  const tall = look.top - (look.headAt - look.info * 1.35), lines = look.info * 1.7;
  put('word/header1.xml', `<w:hdr ${NS}>${p('Header', `${art}${over}`, `<w:spacing w:line="${tw(lines)}" w:lineRule="exact"/>`)}${p('Gap', '', `<w:spacing w:line="${tw(Math.max(1, tall - lines))}" w:lineRule="exact"/>`)}</w:hdr>`);
  put('word/header2.xml', `<w:hdr ${NS}>${p('Gap', art)}</w:hdr>`);
  put('word/footer1.xml', `<w:ftr ${NS}>${p('Footer', field('PAGE', '1', 'Num'))}</w:ftr>`);
  put('word/footer2.xml', `<w:ftr ${NS}>${p('Footer', '')}</w:ftr>`);
  put('word/settings.xml', `<w:settings ${NS}><w:zoom w:percent="100"/><w:embedTrueTypeFonts/><w:saveSubsetFonts/><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:updateFields w:val="true"/><w:footnotePr><w:numFmt w:val="decimal"/><w:numRestart w:val="eachPage"/><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><w:themeFontLang w:val="en-US" w:bidi="ku-Arab-IQ"/></w:settings>`);
  let table = '', rels = '';
  fonts.forEach(([name, bytes], i) => {
    const [key, mixed] = hidden(bytes);
    files.push([`word/fonts/font${i + 1}.odttf`, mixed]);
    table += `<w:font w:name="${name}"><w:charset w:val="${i < 2 ? 'B2' : '00'}"/><w:family w:val="auto"/><w:pitch w:val="variable"/><w:embedRegular r:id="rId${i + 1}" w:fontKey="${key}"/></w:font>`;
    rels += `<Relationship Id="rId${i + 1}" Type="${R}/font" Target="fonts/font${i + 1}.odttf"/>`;
  });
  put('word/fontTable.xml', `<w:fonts ${NS}>${table}</w:fonts>`);
  put('word/_rels/fontTable.xml.rels', `<Relationships xmlns="${P}/relationships">${rels}</Relationships>`);
  // 220 dots to an inch, which is what Word itself keeps of a picture.
  const dots = 220 / 72;
  files.push(['word/media/white.png', WHITE]);
  files.push(['word/media/band.png', PRINTED[look.band] ? await source.get(`data/${PRINTED[look.band]}.png`) : await picture(band(look.band, look.text), look.text, high, dots)]);
  if (look.frame) {
    files.push(['word/media/frame.png', await picture(frame(look.frame, look.width, look.height, look.edge, look.unit), look.width, look.height, dots)]);
    for (const h of ['header1', 'header2']) put(`word/_rels/${h}.xml.rels`, `<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/image" Target="media/frame.png"/></Relationships>`);
  }
  let done = 0;
  const pieces = await zip(files, () => { done++; if (step) return step(0.4 + (0.6 * done) / files.length); return null; });
  return { parts: pieces, tally };
}

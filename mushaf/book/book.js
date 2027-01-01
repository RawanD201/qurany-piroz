// The book: what can be chosen, the measures that follow from it, and the words it is made of.
// Everything is in points, 72 to an inch, and y goes down the page.

import { Font } from './ttf.js';
import { depth } from './art.js';

export const KINDS = ['text', 'beneath', 'opposite'];
export const READINGS = ['wasl', 'waqf', 'none'];
export const LETTERS = ['arabic', 'kurdish'];
export const BANDS = ['ink', 'ecru', 'crimson', 'madinah', 'madinahCream', 'night', 'green', 'sepia', 'teal'];
/** How the lines of a text stand: at the right, in the middle, at the left, or as wide as the page. */
export const ALIGNS = ['right', 'center', 'left', 'justify'];
/** The rule between an ayah and what it says, where they stand side by side: one down the page, or one to an ayah. */
export const SPINES = ['whole', 'broken'];
/** The rule of a section's title, as wide as the page: under the title or over it. */
export const TITLE_RULES = ['under', 'over'];
export const PAPERS = { a3: [841.89, 1190.55], a4: [595.28, 841.89], b5: [498.9, 708.66], a5: [419.53, 595.28] };

/** What is given to someone who has chosen nothing. */
export const PLAIN = { kind: 'text', notes: true, sections: false, readings: 'wasl', letters: 'arabic', band: 'ink', frame: 'jamanaInk', paper: 'a4', sizes: null, spaces: null, alignQuran: null, alignHevi: null, spine: 'whole', titleRule: 'under', readColor: null, volumes: 1, volume: 0 };
/** The three volumes: whole surahs, and as near to a third of the text each as those allow (34, 33 and 33 in a hundred). */
export const VOLUMES = [[1, 9], [10, 29], [30, 114]];
/** The ayat run on in the first kind, and are as wide as the page; in the other two each stands by itself. */
export const usualAlign = (kind) => ({ quran: kind === 'text' ? 'justify' : 'right', hevi: 'right' });

// ink, a softer ink, the rules, the titles of the sections, and the name in the band where the app has another ink for it
const INKS = { ink: ['#1c1b19', '#5f5b55', '#8a857d', '#1c1b19'], ecru: ['#1c1b19', '#5f5b55', '#8a857d', '#1c1b19'], crimson: ['#211b19', '#6b5e5b', '#b70d32', '#a50c2d'],
  madinah: ['#1c1b19', '#5f5b55', '#7fa9bd', '#0e6a96', '#010000'], madinahCream: ['#1c1b19', '#5f5b55', '#7fa9bd', '#0e6a96', '#010000'], night: ['#1c1b19', '#5f5b55', '#7f87a3', '#24305f', '#1c223c'],
  green: ['#1c1b19', '#5f5b55', '#7d9a8e', '#17533f', '#10342a'], sepia: ['#1c1b19', '#5f5b55', '#a58c76', '#7a4a24', '#3e2618'], teal: ['#1c1b19', '#5f5b55', '#7fa3a8', '#1f616b', '#122c34'] };
/** The readings over the words, until their colour is changed, and the numbers of the notes. */
export const READ = '#0b6e63', MARK = '#0b7a6f';

const A4 = { side: 56.7, top: 65, bottom: 56.7, lines: 15, near: 8, gap: 25, row: 21, size: 17, info: 10, over: 30, part: 12.5, index: 11, body: 11.5, cover: 42, head: 16, edge: 24 };
const A5 = { side: 36, top: 50, bottom: 44, lines: 11, near: 6, gap: 20, row: 17, size: 12.5, info: 8.5, over: 22, part: 10.5, index: 8.6, body: 9.5, cover: 32, head: 13, edge: 15 };
const SIZES = {
  a4: { text: [22], beneath: [20, 12, 9], opposite: [17, 11, 9] },
  a5: { text: [16.5], beneath: [15.5, 10.5, 8], opposite: [13, 9.5, 8] },
};
/** The widest word of the Quran with the number of its ayah, against the size of its letters (15:24 and 19:1 are 4.9). */
const WIDEST = 5;
const between = (a, b, t) => a + (b - a) * t;
const half = (x) => Math.round(x * 2) / 2;
const spread = (paper) => (PAPERS[paper][0] - PAPERS.a5[0]) / (PAPERS.a4[0] - PAPERS.a5[0]);

/** The sizes a book of this kind has on this paper until they are changed: of the ayah, its reading (against the ayah), Hevi, the notes. */
export function usual(kind, paper) {
  const [a, b] = [SIZES.a4[kind], SIZES.a5[kind]];
  const at = (n) => half(paper === 'a3' ? (a[n] || 11) * Math.SQRT2 : between(b[n] || 9.5, a[n] || 11, spread(paper)));
  return { quran: at(0), reading: 42, hevi: at(1), note: at(2) };
}

/** The choices as the book is laid by them. */
export class Look {
  constructor(chosen) {
    Object.assign(this, PLAIN, chosen);
    [this.width, this.height] = PAPERS[this.paper];
    for (const key of Object.keys(A4)) this[key] = this.paper === 'a3' ? A4[key] * Math.SQRT2 : between(A5[key], A4[key], spread(this.paper));
    Object.assign(this, { ayah: usual(this.kind, this.paper).quran });
    const sizes = { ...usual(this.kind, this.paper), ...this.sizes };
    this.ayah = sizes.quran; this.hevi = sizes.hevi; this.note = sizes.note; this.reading = this.readings === 'none' ? 0 : sizes.reading / 100;
    [this.ink, this.soft, this.rule, this.accent, this.named = this.ink] = INKS[this.band];
    this.notes = this.notes && this.kind !== 'text';
    this.alignQuran ||= usualAlign(this.kind).quran; this.alignHevi ||= usualAlign(this.kind).hevi;
    this.k = this.info / 10;
    this.readColor = /^#[0-9a-f]{6}$/i.test(this.readColor || '') ? this.readColor : READ;
    // What a line of the Quran is, above its baseline and below: with the reading's own height, where there is one.
    this.up = this.reading ? 1.16 + this.reading * 0.62 : 1.08;
    this.down = 0.62;
    if (this.frame && this.frame !== 'none') {
      // The page is laid inside the frame, as in the app: its head and foot too.
      this.unit = (this.width - 2 * this.edge) / 604;
      const inner = this.edge + depth(this.frame) * this.unit;
      const air = this.side * 0.24;
      this.side = inner + air;
      this.headAt = inner + this.info * 1.55;
      this.top = inner + this.info * 1.55 + this.info * 1.35;
      this.footAt = this.height - inner - this.info * 0.8;
      this.bottom = inner + this.info * 2.5;
    } else {
      this.frame = null;
      this.headAt = this.top * 0.58;
      this.footAt = this.height - this.bottom * 0.48;
    }
    this.text = this.width - 2 * this.side;
    // A surah that begins at the head of a page has its band there, as far from the frame as at its sides.
    this.crown = Math.min(this.top, this.side);
    // The spaces, each in hundredths of what it is until it is changed: between two lines of the Quran, from one line of
    // Hevi to the next, between an ayah and what it says (on each side of the rule, where they stand side by side), and
    // from one ayah to the next; and from a section's title to its ayah.
    const { quran, hevi, pair, ayat, title } = { quran: 100, hevi: 100, pair: 100, ayat: 100, title: 100, ...this.spaces };
    this.between = ((this.kind === 'text' ? this.lines : this.near) * quran) / 100;
    this.pitch = this.hevi * (1 + (0.62 * hevi) / 100);
    this.after = ((this.kind === 'opposite' ? this.row : this.gap) * ayat) / 100;
    this.titled = (this.near * 1.8 * title) / 100;
    this.inner = this.near * 1.1;
    this.pair = ((this.kind === 'opposite' ? this.inner : this.near * 0.5) * pair) / 100;
    // The two columns part no further than leaves room for the widest word.
    if (this.kind === 'opposite') this.pair = Math.min(this.pair, Math.max(this.inner, this.text / 2 - this.inner - WIDEST * this.ayah));
    this.foot = this.height - this.bottom;
  }
}

const S = 1000;
/** Words, each with its glyphs: how wide it is, and what stands over which part of it. */
class Words {
  constructor(font, words, runs) { this.font = font; this.words = words; this.runs = runs; this.wide = new Float64Array(words.length).fill(-1); this.skies = []; }
  add(words, runs) { this.words = this.words.concat(words); this.runs = this.runs.concat(runs); const w = new Float64Array(this.words.length).fill(-1); w.set(this.wide); this.wide = w; }
  /** Its glyphs, one after another: [glyph, x, y, width], in the font's units. */
  each(run, f) {
    for (let i = 0, x = 0; i < run.length; ) {
      if (run[i] < 0) { f(-1 - run[i], x + run[i + 1], run[i + 2]); x += run[i + 3]; i += 4; }
      else { f(run[i], x, 0); x += this.font.advance(run[i]); i++; }
    }
  }
  /** In thousandths of the size. */
  width(id) {
    if (this.wide[id] < 0) this.wide[id] = this.breadth(this.runs[id]);
    return this.wide[id];
  }
  breadth(run) {
    let w = 0;
    for (let i = 0; i < run.length; ) { if (run[i] < 0) { w += run[i + 3]; i += 4; } else { w += this.font.advance(run[i]); i++; } }
    return (w * S) / this.font.unit;
  }
  sky(id) {
    if (!this.skies[id]) {
      const k = S / this.font.unit, out = [];
      this.each(this.runs[id], (g, x, y) => { const b = this.font.bounds(g); if (b) out.push([(x + b[0]) * k, (x + b[2]) * k, (y + b[3]) * k, (y + b[1]) * k]); });
      this.skies[id] = out;
    }
    return this.skies[id];
  }
}

/** The texts are kept packed and mixed, so that their files are of no use away from the page (`pack` in data.py does it). */
async function unpack(bytes) {
  const out = new Uint8Array(bytes.length);
  for (let i = 0, x = 0x9e3779b9 ^ bytes.length; i < bytes.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; out[i] = bytes[i] ^ (x & 255); }
  return JSON.parse(await new Response(new Blob([out]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}

/** Everything the book is made of, once it is here. `get(name)` gives a file of /mushaf/ as bytes. */
export class Source {
  static async load(get) {
    const s = new Source();
    const [q, a, b, c] = await Promise.all([get('data/quran.dat').then(unpack), get('fonts/quran.ttf'), get('fonts/hevi.ttf'), get('fonts/readings.ttf')]);
    s.get = get;
    s.fonts = { quran: new Font(a), hevi: new Font(b), readings: new Font(c) };
    s.quran = new Words(s.fonts.quran, q.words, q.runs);
    s.said = new Words(s.fonts.readings, q.said, q.saidRuns);
    s.kurdish = new Words(s.fonts.hevi, q.kurdish, q.kurdishRuns);
    Object.assign(s, { ayat: q.ayat, wasl: q.wasl, waqf: q.waqf, same: q.same, surats: q.surats, front: q.front, about: q.about, dot: q.dot, dash: q.dash, digits: q.digits, letters: q.letters });
    s.sections = new Map(q.sections.map(([su, v, t]) => [su * 1000 + v, t]));
    s.places = new Map();
    return s;
  }
  /** Hevi's text, which only two of the three kinds need. */
  async translation() {
    if (!this.text) {
      this.coming ??= this.get('data/hevi.dat').then(unpack).then((h) => {
        this.kurdish.add(h.words, h.runs);
        Object.assign(this, { text: h.text, notes: h.notes, hard: h.hard });
      });
      await this.coming;
    }
  }

  /** The readings of an ayah's words, as numbers in `said`; under zero for a word without one. */
  readings(look, s, v) {
    const words = this.ayat[s - 1][v - 1];
    if (look.readings === 'none') return words.map(() => -1);
    const said = look.readings === 'waqf' ? words.map((w) => this.waqf[w]) : this.wasl[s - 1][v - 1];
    return look.letters === 'kurdish' ? said.map((r) => (r < 0 ? r : this.same[r])) : said;
  }

  /**
   * How a reading stands over its word — kfont.py's own rule, which makes the app's font: over the middle of the word,
   * a step narrower where the word is short, no lower than BASE and clear of every mark under it.
   * → {x, y: where it begins, from the word's right end, across: how much narrower, pad: what the word wants on each side}
   */
  place(word, said, size) {
    const key = `${word} ${said} ${size}`;
    let p = this.places.get(key);
    if (p) return p;
    const w = this.quran.width(word), sky = this.quran.sky(word), full = this.said.width(said) * size;
    const across = full + 30 > w ? 0.86 : 1;
    const r = full * across, base = 1130;
    const pad = Math.max(0, Math.ceil((r + 30 - w) / 40)) * 20;
    const left = -w / 2 - r / 2;
    let y = base;
    for (const [a, b, , low] of this.said.sky(said)) {
      const from = left + a * size * across, to = left + b * size * across;
      for (const [l, rr, top] of sky) if (l - w < to + 12 && rr - w > from - 12) y = Math.max(y, top + 70 - low * size);
    }
    p = { x: left, y: Math.ceil(y / 20) * 20, across, pad };
    this.places.set(key, p);
    return p;
  }
}

/** ٠–٩ for a number, as words of the Kurdish font. The digits are its first ten words that are digits. */
export const digitsOf = (n) => [...String(n)].map(Number);
export const inDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

/** The surahs and ayat asked for: [[surah, first, last], …], or null for all of the book or of its volume. */
export function wanted(source, pick, look) {
  const [first, last] = look.volume ? VOLUMES[look.volume - 1] : [1, 114];
  return (pick || source.surats.map((s, i) => [i + 1, 1, s[3]]).slice(first - 1, last)).map(([s, a, z]) => [s, Array.from({ length: z - a + 1 }, (_, i) => a + i)]);
}

/** A surah's ayat for the running text: a new part at each ۞ and, if asked for, at each section. */
export function parts(source, look, s, verses) {
  const out = [[]];
  for (const v of verses) {
    const now = out[out.length - 1];
    if (now.length && (source.quran.words[source.ayat[s - 1][v - 1][0]] === '\u06DE' || (look.sections && source.sections.has(s * 1000 + v)))) out.push([v]);
    else now.push(v);
  }
  return out;
}

/** Whose the book is, on the page after its cover: [title, paragraphs]. */
export const rights = ({ front }, look) => [front.rights, [...front.rightsOfBook, ...(look.kind === 'text' ? [] : [front.rightsOfHevi]), front.rightsYear]];
/** What its writer says before it, [title, [the lines of a paragraph, …]] each: once in a set of three volumes, in the first. */
export const sayings = (source, look) => (look.volume > 1 ? [] : source.about);

/** What is said before the surahs of how the book is to be read: [[heading, text], …], in the names of front.py. */
export function preface(look) {
  const out = [];
  if (look.reading) out.push(['readings', [look.letters, look.readings, look.letters === 'arabic' ? 'letters' : 'noLetters']]);
  if (look.kind !== 'text') out.push(look.notes ? ['translationNotes', ['withNotes']] : ['translation', ['withoutNotes']]);
  if (look.sections) out.push(['sections', ['aboutSections']]);
  return out;
}
/** The lines under the name on the cover, as words. */
export function covering(source, look) {
  const { front, surats } = source, out = [];
  if (look.volume) {
    const [first, last] = VOLUMES[look.volume - 1].map((s) => surats[s - 1][4][0]);
    out.push(front.volume[look.volume - 1], [...front.from, ...first, ...front.to, ...last]);
  }
  out.push(front[look.kind]);
  if (look.reading) out.push(front[look.letters === 'arabic' ? 'coverArabic' : 'coverKurdish']);
  return out;
}

/** An ayah's weight in letters: how much of a page it takes, near enough. */
export function weight(source, s, v) {
  if (!source.weights) source.weights = new Map();
  const key = s * 1000 + v;
  if (!source.weights.has(key)) source.weights.set(key, source.ayat[s - 1][v - 1].reduce((n, w) => n + source.quran.words[w].length + 1, 0) * 0.55 + (source.text ? source.text[s - 1][v - 1].reduce((n, w) => n + source.kurdish.words[w < 0 ? -1 - w : w].length + (w < 0 ? 0 : 1), 0) : 0));
  return source.weights.get(key);
}

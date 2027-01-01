// The book laid out: words into lines, lines onto pages, each note at the foot of the page its word is on.
//
// A page is {surah, ops, links, starts}. An op is one of
//   ['w', font, size, colour, x, y, word, bold, across]   a word of `font`, its left end at x and its baseline at y
//   ['r', colour, x, y, width, height]                    a filled box
//   ['a', x, y, width]                                    the band of a surah's name
// and what is drawn on every page, the frame, is not among them.

import { Look, wanted, parts, preface, covering, rights, sayings, MARK } from './book.js';

const EM = 1000;
// The space of each face, in thousandths of its size.
export const SPACE = { quran: (450 / 2048) * EM, hevi: (400 / 2048) * EM };

export async function lay(source, chosen, { pick = null, step = null, front = true } = {}) {
  const look = chosen instanceof Look ? chosen : new Look(chosen);
  if (look.kind !== 'text') await source.translation();
  const book = new Setter(source, look);
  const want = wanted(source, pick, look);
  for (const [i, [s, verses]] of want.entries()) {
    book.surah(s, verses);
    if (step) await step((i + 1) / want.length);
  }
  book.end();
  if (!front) { book.pages.forEach((p, i) => book.finish(p, i + 1)); return book; }
  // The index is laid twice: once to know how many pages come before the first surah, once with the pages' numbers.
  const body = book.pages;
  const lead = () => { book.pages = []; book.cover(); book.foreword(); book.opening(want, (s) => body.findIndex((p) => p.starts.includes(s)) + 1 + before); return book.pages; };
  let before = 0;
  before = lead().length;
  const first = lead();
  book.pages = [...first, ...body];
  book.before = before;
  book.pages.forEach((p, i) => book.finish(p, i + 1));
  return book;
}

class Setter {
  constructor(source, look) {
    Object.assign(this, { source, look, pages: [], page: null, before: 0, tally: { readings: 0, words: 0, ayat: 0, notes: 0, sections: 0, surahs: 0, alone: 0 } });
    this.gapOf = SPACE;
  }

  // ── Pages ──

  open(surah) {
    const { look } = this;
    this.page = { surah, ops: [], links: [], starts: [], notes: [], told: new Set(), foot: 0, first: null };
    this.y = this.head ? look.crown : look.top;
    this.pages.push(this.page);
  }
  /** What is left of the page above its notes, if `more` of them were added. */
  left(more = 0) { const f = this.page.foot + more; return this.look.foot - this.y - (f ? f + this.look.note * 1.9 : 0); }
  end() {
    const { look, page } = this;
    if (!page) return;
    if (page.notes.length) {
      let y = look.foot - page.foot;
      const right = look.width - look.side;
      page.ops.push(['r', look.soft, right - look.text * 0.3, y - look.note * 0.95, look.text * 0.3, 0.5 * look.k]);
      for (const n of page.notes) for (const line of n.lines) { this.kurdishLine(line, y + look.note * 1.02, look.note, look.ink); y += line.pitch; }
    }
    this.page = null;
  }
  /** The name of the surah over each page but the one it begins on, where the band says it, and the page's number under it. */
  finish(page, n) {
    const { look, source } = this;
    if (page.bare) return;
    const size = look.info;
    if (page.surah && !page.starts.length) { const words = source.surats[page.surah - 1][6]; this.centred(page, words.map((w) => ({ w })), look.headAt, size, look.soft); }
    this.centred(page, [{ n }], look.footAt, size, look.soft);
  }
  /** Goes on to a new page of the same surah. */
  turn() { const s = this.page && this.page.surah; this.end(); this.open(s); }

  // ── Kurdish ──

  wide(item) {
    const { kurdish } = this.source;
    if (item.n !== undefined) return [...String(item.n)].reduce((w, d) => w + kurdish.width(+d), 0) * (item.small ? 0.72 : 1);
    return kurdish.width(item.w);
  }
  /** Items — {w: word} or {n: number}, with `tight` where no space comes before — as lines of `width`. */
  lines(items, size, width, pitch) {
    const out = [];
    let line = { items: [], wide: 0, pitch };
    const gap = this.gapOf.hevi;
    for (let i = 0; i < items.length; ) {
      let j = i + 1;
      while (j < items.length && items[j].tight) j++;
      const run = items.slice(i, j);
      const w = run.reduce((n, x) => n + this.wide(x), 0);
      if (line.items.length && ((line.wide + gap + w) * size) / EM > width) { out.push(line); line = { items: [], wide: 0, pitch }; }
      line.wide += (line.items.length ? gap : 0) + w;
      run.forEach((x, k) => line.items.push(k === 0 && line.items.length ? { ...x, space: true } : x));
      i = j;
    }
    if (line.items.length) out.push(line);
    return out;
  }
  /** A line from its right end. */
  kurdishLine(line, y, size, colour, right = this.look.width - this.look.side, page = this.page, space = (this.gapOf.hevi * size) / EM) {
    const { kurdish } = this.source;
    let x = right;
    for (const item of line.items) {
      if (item.space) x -= space;
      const w = (this.wide(item) * size) / EM;
      const c = item.colour || colour;
      if (item.n !== undefined) {
        let at = x - w;
        const own = item.small ? size * 0.72 : size;
        for (const d of String(item.n)) { page.ops.push(['w', 'hevi', own, c, at, y - (item.small ? size * 0.42 : 0), +d, 0, 1]); at += (kurdish.width(+d) * own) / EM; }
      } else page.ops.push(['w', 'hevi', size, c, x - w, y, item.w, item.bold ? size * 0.03 : 0, 1, item.shut]);
      x -= w;
    }
    return x;
  }
  centred(page, items, y, size, colour, bold) {
    const [line] = this.lines(items.map((x) => (bold ? { ...x, bold } : x)), size, 1e9, 0);
    this.kurdishLine(line, y, size, colour, this.look.width / 2 + (line.wide * size) / EM / 2, page);
  }
  words(name) { return this.source.front[name].map((w) => ({ w })); }

  // ── The Quran ──

  /** An ayah as items: {w: word, r: reading, wide, pad}, its number held to the last word. */
  ayah(s, v, number = true) {
    const { source, look } = this;
    const words = source.ayat[s - 1][v - 1], said = source.readings(look, s, v);
    const out = words.map((w, i) => {
      const place = said[i] < 0 ? null : source.place(w, said[i], look.reading);
      const pad = place ? place.pad : 0;
      return { w, r: said[i], place, pad, wide: source.quran.width(w) + 2 * pad, at: number ? [s, v] : null };
    });
    if (number) { const w = v - 1; out.push({ w, r: -1, pad: 0, wide: source.quran.width(w), held: true }); }
    return out;
  }
  /** Items as lines of `width`; `full` stretches the spaces of all but the last. */
  quranLines(items, width) {
    const { look } = this, k = look.ayah / EM, gap = this.gapOf.quran, out = [];
    let line = { items: [], wide: 0 };
    for (let i = 0; i < items.length; ) {
      const run = [items[i]];
      while (items[i + run.length] && items[i + run.length].held) run.push(items[i + run.length]);
      const w = run.reduce((n, x) => n + x.wide, 0) + gap * (run.length - 1);
      if (line.items.length && (line.wide + gap + w) * k > width) { out.push(line); line = { items: [], wide: 0 }; }
      if (!line.at) line.at = run[0].at;
      line.wide += (line.items.length ? gap : 0) + w;
      line.items.push(...run);
      i += run.length;
    }
    if (line.items.length) out.push(line);
    return out;
  }
  get rise() { return this.look.up * this.look.ayah; }
  get line() { return (this.look.up + this.look.down) * this.look.ayah; }
  /** A line in a column that ends at `right` and is `width` wide; the last of a text is never stretched. */
  quranLine(line, y, right, width = 0, last = true) {
    const { look, page, source } = this, k = look.ayah / EM;
    const [from, space] = width ? this.stand(look.alignQuran, line.wide * k, right, width, line.items.length - 1, this.gapOf.quran * k, last) : [right, this.gapOf.quran * k];
    let x = from;
    if (!page.first && line.at) page.first = line.at;
    line.items.forEach((item, i) => {
      if (i) x -= space;
      const end = x - item.pad * k;
      const w = source.quran.width(item.w) * k;
      page.ops.push(['w', 'quran', look.ayah, look.ink, end - w, y, item.w, 0, 1]);
      this.tally.words++;
      if (item.place) {
        page.ops.push(['w', 'readings', look.ayah * look.reading, look.readColor, end + item.place.x * k, y - item.place.y * k, item.r, 0, item.place.across]);
        this.tally.readings++;
      }
      x -= item.wide * k;
    });
  }
  /** Where a line begins, and how wide its spaces are. A line too short to be stretched well stands at the right. */
  stand(align, wide, right, width, gaps, space, last) {
    const over = width - wide;
    if (align === 'center') return [right - over / 2, space];
    if (align === 'left') return [right - over, space];
    if (align === 'justify' && !last && gaps > 0) { const more = over / gaps; if (more < space * 4) return [right, space + more]; }
    return [right, space];
  }

  // ── A surah ──

  surah(s, verses) {
    const { look, source } = this;
    this.head = this.title(s, verses[0] === 1);
    if (!this.page) this.open(s);
    this.tally.surahs++;
    if (look.kind === 'text') {
      for (const part of parts(source, look, s, verses)) {
        const section = this.section(s, part[0]);
        const lines = this.quranLines(part.flatMap((v) => this.ayah(s, v)), look.text);
        this.tally.ayat += part.length;
        this.flow(lines.map((line, i) => ({
          height: this.line + (i ? look.between : 0),
          draw: (y) => this.quranLine(line, y - this.line + this.rise, look.width - look.side, look.text, i === lines.length - 1),
        })), section, s, 2);
        this.y += look.lines;
      }
      this.y += look.over - look.lines;
      return;
    }
    for (const v of verses) {
      const section = this.section(s, v);
      this.tally.ayat++;
      if (look.kind === 'beneath') this.beneath(s, v, section); else this.opposite(s, v, section);
    }
    this.y += look.over * 0.6;
  }

  /** What stands before the ayat of a surah: the band with its name, what it is, and the basmala. */
  title(s, begins) {
    const { look, source } = this;
    const [, , , count, [name, meaning, ayat, city]] = source.surats[s - 1];
    const all = (words) => words.map((w) => ({ w })), dash = { w: source.dash };
    const high = look.text / 8.2484;
    const items = [...all(source.front.number), { n: s }, dash, ...all(meaning), dash, ...all(ayat), { n: count }, dash, ...all(city)];
    const info = this.lines(items, look.info, look.text, look.info * 1.6);
    const basmala = begins && s !== 1 && s !== 9 ? this.quranLines(this.ayah(1, 1, false), look.text) : [];
    const height = high + look.near + info.length * look.info * 1.6 + (basmala.length ? look.lines * 0.45 + this.line + look.near : look.lines);
    return {
      height, surah: s,
      draw: (y) => {
        const { page } = this;
        page.starts.push(s);
        page.ops.push(['a', look.side, y, look.text]);
        // The name in the middle of the band: its letters stand from 0.78 over the baseline to 0.22 under it.
        this.centred(page, name.map((w) => ({ w })), y + high / 2 + look.size * 0.28, look.size, look.named, true);
        y += high + look.near;
        for (const line of info) { y += look.info * 1.6; this.kurdishLine(line, y - look.info * 0.5, look.info, look.soft, look.width / 2 + (line.wide * look.info) / EM / 2); }
        if (!basmala.length) return;
        y += look.lines * 0.45;
        const [line] = basmala;
        this.quranLine(line, y + this.rise, look.width / 2 + (line.wide * look.ayah) / EM / 2);
      },
    };
  }
  /** The title of a section that begins at this ayah, or null. */
  section(s, v) {
    const { look, source } = this, title = look.sections && source.sections.get(s * 1000 + v);
    if (!title) return null;
    const size = look.part, pitch = size * 1.6;
    const lines = this.lines(title.map((w) => ({ w, bold: true })), size, look.text * 0.86, pitch);
    const wide = (Math.max(...lines.map((line) => line.wide)) * size) / EM, high = lines.length * pitch;
    const over = look.titleRule === 'over', before = look.gap * 0.35, air = over ? look.near * 0.5 : 0, after = look.titled;
    return {
      narrow: wide + size * 0.8 < look.text / 2, // it leaves the middle of the page free
      over,
      below: over ? air + high + after : after, // from its rule to what comes after it
      height: before + air + high + after,
      draw: (y) => {
        this.tally.sections++;
        y += before;
        this.page.ops.push(['r', look.rule, look.side, y + (over ? 0 : high) - 0.25 * look.k, look.text, 0.5 * look.k]);
        y += air;
        for (const line of lines) { y += pitch; this.kurdishLine(line, y - size * 0.5, size, look.accent); }
      },
    };
  }

  /** Draws what stands before a block, and forgets it. */
  heads(section) {
    if (this.head) { this.head.draw(this.y); this.y += this.head.height; this.page.surah = this.head.surah; this.head = null; }
    if (section) { section.draw(this.y); this.y += section.height; }
  }
  before_(section) { return (this.head ? this.head.height : 0) + (section ? section.height : 0); }
  /** A new page, where `height` does not fit here. The first ayah of a surah is not left alone under its band. */
  room(height, s) {
    if (this.y > this.look.top + 0.01 && height > this.left() + 0.01) { this.end(); this.open(s); }
    else if (this.head) this.page.surah = this.page.surah || s;
  }
  /** Lines one after another, from page to page; `least` of them stay with what stands before. */
  flow(lines, section, s, least) {
    const first = lines.slice(0, least).reduce((n, l) => n + l.height, 0);
    this.room(this.before_(section) + first, s);
    this.heads(section);
    lines.forEach((l, i) => {
      if (l.height > this.left() + 0.01 && this.y > this.look.top + 0.01) this.turn();
      const height = i && this.y === this.look.top ? l.height - this.look.between : l.height;
      this.y += height;
      l.draw(this.y);
    });
  }

  // ── Hevi ──

  /**
   * Hevi's words from item `from` on, in lines, as they would be on this page: the notes that are told here already are
   * not told again, and the rest are numbered on from what the page has.
   */
  translation(s, v, width, from = 0) {
    const { source, look } = this;
    const text = source.text[s - 1][v - 1], pitch = look.pitch;
    const at = new Map();
    if (look.notes) for (const [n, kind] of source.notes[s - 1][v - 1]) at.set(n, [...(at.get(n) || []), kind]);
    const told = new Set(this.page.told);
    let count = this.page.notes.length;
    const items = [];
    text.forEach((w, i) => {
      if (i >= from) items.push({ w: w < 0 ? -1 - w : w, tight: w < 0 && i > from, i });
      const kinds = (i + 1 > from && at.get(i + 1) ? at.get(i + 1) : []).filter((k) => !told.has(this.about(k)));
      if (!kinds.length || i < from) return;
      kinds.forEach((k) => told.add(this.about(k)));
      count++;
      items.push({ n: count, small: true, colour: MARK, tight: true, note: this.note(count, kinds), i });
    });
    const lines = this.lines(items, look.hevi, width, pitch);
    for (const line of lines) { line.notes = line.items.filter((x) => x.note).map((x) => x.note); line.next = line.items[line.items.length - 1].i + 1; }
    return lines;
  }
  /** The hard word a meaning is of. */
  about(kind) { return this.source.hard[kind][0].join(' '); }
  note(n, kinds) {
    const { source, look } = this, size = look.note, pitch = size * 1.5;
    const items = [{ n, small: true, colour: MARK }];
    for (const k of kinds) {
      const [word, meaning] = source.hard[k];
      word.forEach((w) => items.push({ w, bold: true }));
      items.push({ w: source.dot[1], tight: true }, ...meaning.map((w) => (w < 0 ? { w: -1 - w, tight: true } : { w })));
    }
    const lines = this.lines(items, size, look.text, pitch);
    return { lines, kinds, height: lines.length * pitch };
  }
  /** How much more the foot of the page takes for these notes. */
  footing(notes) { return notes.reduce((n, x) => n + x.height, 0) + Math.max(0, notes.length - (this.page.notes.length ? 0 : 1)) * this.look.note * 0.45; }
  keep(notes) {
    if (!notes.length) return;
    this.page.foot += this.footing(notes);
    for (const n of notes) {
      if (this.page.notes.length) { const last = this.page.notes[this.page.notes.length - 1]; last.lines[last.lines.length - 1] = { ...last.lines[last.lines.length - 1], pitch: last.lines[last.lines.length - 1].pitch + this.look.note * 0.45 }; }
      this.page.notes.push(n);
      n.kinds.forEach((k) => this.page.told.add(this.about(k)));
      this.tally.notes++;
    }
  }

  /** The ayah, and what it says under it. */
  beneath(s, v, section) {
    const { look } = this, right = look.width - look.side, pitch = look.pitch;
    const ayah = this.quranLines(this.ayah(s, v), look.text);
    const high = ayah.length * this.line + (ayah.length - 1) * look.between + look.pair;
    const fits = (lines) => this.before_(section) + high + lines.length * pitch <= this.left(this.footing(lines.flatMap((l) => l.notes))) + 0.01;
    let lines = this.translation(s, v, look.text);
    if (!fits(lines) && this.y > look.top + 0.01) {
      // On a page of its own it may be whole; where it is not even there, it goes on from here.
      const long = high + lines.length * pitch > (look.foot - look.top) * 0.72;
      if (!long || this.before_(section) + this.line * 2 + look.between > this.left()) { this.end(); this.open(s); lines = this.translation(s, v, look.text); }
    }
    this.heads(section);
    for (const [i, line] of ayah.entries()) {
      if (this.line > this.left() + 0.01 && this.y > look.top + 0.01) this.turn();
      this.quranLine(line, this.y + this.rise, right, look.text, i === ayah.length - 1);
      this.y += this.line + (i < ayah.length - 1 ? look.between : look.pair);
    }
    this.hevi(s, v, right, look.text);
    this.y += look.after;
  }
  /** A line of Hevi's, as his lines are to stand. A single word wider than its column (a few with «/») is drawn smaller. */
  heviLine(line, y, right, width, last) {
    const { look } = this, size = Math.min(look.hevi, (width * EM) / line.wide), gap = (this.gapOf.hevi * size) / EM;
    const [from, space] = this.stand(look.alignHevi, (line.wide * size) / EM, right, width, line.items.filter((x) => x.space).length, gap, last);
    this.kurdishLine(line, y, size, look.ink, from, this.page, space);
  }
  /** Hevi's lines from here on, page after page. */
  hevi(s, v, right, width) {
    const { look } = this, pitch = look.pitch;
    for (let from = 0; ; ) {
      const lines = this.translation(s, v, width, from);
      let turned = false;
      for (const line of lines) {
        if (pitch > this.left(this.footing(line.notes)) + 0.01 && this.y > look.top + 0.01) { this.turn(); turned = true; break; }
        this.keep(line.notes);
        this.heviLine(line, this.y + look.hevi * 1.1, right, width, line === lines[lines.length - 1]);
        this.y += pitch;
        from = line.next;
      }
      if (!turned) return;
    }
  }

  /** The ayah on the right, what it says on the left, and a rule between. */
  opposite(s, v, section) {
    const { look } = this, pitch = look.pitch;
    const width = look.text / 2 - look.inner - look.pair, middle = look.width / 2;
    const ayah = this.quranLines(this.ayah(s, v), width);
    const drop = Math.max(0, this.rise - look.hevi * 1.1);
    const highA = (n) => (n ? n * this.line + (n - 1) * look.between : 0);
    const total = (lines) => Math.max(highA(ayah.length), drop + lines.length * pitch);
    let lines = this.translation(s, v, width);
    const foot = () => this.footing(lines.flatMap((l) => l.notes));
    if (this.before_(section) + total(lines) > this.left(foot()) + 0.01 && this.y > look.top + 0.01) {
      const long = total(lines) > (look.foot - look.top) * 0.72;
      if (!long || this.before_(section) + this.line * 2 + look.between > this.left()) { this.end(); this.open(s); }
    }
    // The rule between the columns goes on from the ayah above, beside a title that leaves it room. A longer title parts
    // it: then it goes on from the title's own rule where that is under the title, and down to it where it is over it.
    const above = look.spine === 'whole' && !this.head && this.spine && this.spine.page === this.page ? this.spine.op : null;
    const on = !section || section.narrow ? above : null;
    if (above && !on && section.over) above[5] = this.y + section.height - section.below - above[3];
    this.heads(section);
    let a = 0, from = 0, ended = false, begun = false;
    while (a < ayah.length || !ended) {
      const top = this.y, lead = a < ayah.length ? drop : 0;
      let ya = 0, yh = lead, stuckA = false, stuckH = ended;
      lines = ended ? [] : this.translation(s, v, width, from);
      let h = 0;
      while ((a < ayah.length && !stuckA) || (h < lines.length && !stuckH)) {
        const isA = a < ayah.length && !stuckA && (stuckH || h >= lines.length || ya + this.line <= yh + pitch);
        if (isA) {
          const more = (ya ? look.between : 0) + this.line;
          if (Math.max(ya + more, yh) > this.left() + 0.01 && top > look.top + 0.01 || (Math.max(ya + more, yh) > this.left() + 0.01 && ya > 0)) { stuckA = true; continue; }
          this.quranLine(ayah[a], top + ya + more - this.line + this.rise, look.width - look.side - look.inner, width, a === ayah.length - 1);
          ya += more; a++;
        } else {
          const line = lines[h];
          if (Math.max(ya, yh + pitch) > this.left(this.footing(line.notes)) + 0.01 && (yh > lead || top > look.top + 0.01)) { stuckH = true; continue; }
          this.keep(line.notes);
          this.heviLine(line, top + yh + look.hevi * 1.1, middle - look.pair, width, h === lines.length - 1);
          yh += pitch; h++; from = line.next;
        }
      }
      if (h >= lines.length) ended = true;
      const deep = Math.max(ya, yh > lead ? yh : 0);
      if (deep) {
        const end = top + deep + (a >= ayah.length && ended ? Math.min(look.after, look.row) * 0.35 : 0);
        if (on && this.spine.page === this.page) on[5] = end - on[3]; // the rule of the ayah above goes on
        else {
          const start = top - (look.spine === 'whole' && section && (section.narrow || !section.over) && !begun ? section.below : 0); // it hangs from the title's rule
          const op = ['r', look.rule, middle - 0.4 * look.k, start, 0.8 * look.k, end - start];
          this.page.ops.push(op);
          this.spine = { page: this.page, op };
        }
        begun = true;
      }
      this.y = top + deep;
      if (a < ayah.length || !ended) this.turn();
    }
    this.y += look.after;
  }

  // ── Before the surahs ──

  cover() {
    const { look } = this;
    this.open(0);
    this.page.bare = true;
    let y = look.height * 0.36;
    this.centred(this.page, this.words('name'), y, look.cover, look.ink, true);
    y += look.cover * 0.62 + look.over;
    for (const words of covering(this.source, look)) { for (const line of this.lines(words.map((w) => ({ w })), look.head, look.text, 0)) { this.kurdishLine(line, y, look.head, look.soft, look.width / 2 + (line.wide * look.head) / EM / 2); y += look.head * 1.75; } }
    this.end();
  }
  heading(words) {
    const { look } = this;
    this.y += this.y > look.top + 0.01 ? look.head * 0.9 : 0;
    const [line] = this.lines(words.map((w) => ({ w, bold: true })), look.head, look.text, 0);
    this.kurdishLine(line, this.y + look.head * 1.1, look.head, look.ink);
    this.y += look.head * 2;
  }
  /** A paragraph as wide as the page, and on to the next page where this one ends. */
  prose(words) {
    const { look } = this, size = look.body, pitch = size * 1.72, right = look.width - look.side;
    const lines = this.lines(words.map((w) => (w < 0 ? { w: -1 - w, tight: true } : { w })), size, look.text, pitch);
    lines.forEach((line, i) => {
      if (this.left() < pitch) { this.end(); this.open(0); }
      const [from, space] = this.stand('justify', (line.wide * size) / EM, right, look.text, line.items.length - 1, (this.gapOf.hevi * size) / EM, i === lines.length - 1);
      this.kurdishLine(line, this.y + size * 1.1, size, look.ink, from, this.page, space);
      this.y += pitch;
    });
  }
  /** Between the cover and the way the book is to be read: whose it is, and what its writer says. */
  foreword() {
    const { look, source } = this, [title, paragraphs] = rights(source, look), air = look.body * 0.8;
    this.open(0);
    this.heading(title);
    for (const words of paragraphs) { this.prose(words); this.y += air; }
    this.end();
    for (const [name, all] of sayings(source, look)) {
      this.open(0);
      this.heading(name);
      for (const lines of all) { for (const words of lines) this.prose(words); this.y += air; }
      this.end();
    }
  }
  opening(want, pageOf) {
    const { look, source } = this;
    this.open(0);
    const right = look.width - look.side;
    for (const [name, about] of preface(look)) {
      this.heading(source.front[name]);
      this.prose(about.flatMap((x) => source.front[x]));
    }
    this.heading(source.front.index);
    const size = look.index, pitch = size * 1.72, gutter = look.over, width = (look.text - gutter) / 2;
    const dot = source.dot[0], dotWide = (source.kurdish.width(dot) * size) / EM + 2.2 * look.k;
    for (let at = 0; at < want.length; ) {
      const fit = Math.max(1, Math.floor(this.left() / pitch)), left = want.length - at;
      const rows = Math.min(fit, Math.ceil(left / 2)), first = rows, both = Math.min(left, rows * 2);
      for (let i = 0; i < both; i++) {
        const [s] = want[at + i], col = i < first ? 0 : 1;
        const from = right - col * (width + gutter), y = this.y + (i % first) * pitch + size * 1.1;
        const [line] = this.lines([{ n: s }, { w: dot, tight: true }, ...source.surats[s - 1][5].map((w) => ({ w }))], size, 1e9, 0);
        const x = this.kurdishLine(line, y, size, look.ink, from);
        const n = pageOf(s), wide = (this.wide({ n }) * size) / EM, end = from - width;
        this.kurdishLine({ items: [{ n }] }, y, size, look.ink, end + wide);
        for (let d = Math.ceil((end + wide + size * 0.5) / dotWide) * dotWide; d < x - size * 0.5; d += dotWide) this.page.ops.push(['w', 'hevi', size, look.rule, d, y, dot, 0, 1, true]);
        this.page.links.push([end, y - size * 1.05, width, pitch, s]);
      }
      at += both;
      if (at < want.length) { this.end(); this.open(0); }
    }
    this.end();
  }
}

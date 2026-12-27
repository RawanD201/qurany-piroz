import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification, PassageId } from '../src/core/types';
import { CHAPTERS, THRONE_CHAPTER } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [27, 15, 44],
  [34, 15, 15],
];

/** References written in prose, e.g. "27:44", "27:22–26" or "27:30-31". */
function refsInText(text: string): string[] {
  return [...text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)].map((m) => (m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`));
}

/** Text between typographic double quotes. */
function quotesInText(text: string): string[] {
  return [...text.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
}

const translationOf = (refs: string[]) =>
  refs
    .flatMap((r) => refKeys(r))
    .map((k) => (pickthall.verses as Record<string, string>)[k] ?? '')
    .join(' ');

describe('Quran data', () => {
  it('bundles exactly the cited ranges, with Arabic text and a translation for every verse', () => {
    const expected = RANGES.reduce((n, [, a, b]) => n + (b - a + 1), 0);
    expect(allVerseKeys().length).toBe(expected);
    for (const [s, a, b] of RANGES) {
      const verses = getVerses(`${s}:${a}-${b}`);
      expect(verses.length).toBe(b - a + 1);
      for (const v of verses) {
        expect(v.arabic).toMatch(/[ء-ي]/);
        expect(v.translation.length).toBeGreaterThan(5);
      }
    }
  });

  it('keeps the Tanzil copyright notice and source information', () => {
    expect(arabic.meta.notice).toContain('Tanzil Quran Text');
    expect(arabic.meta.notice).toContain('CHANGING IT IS NOT ALLOWED');
    expect(arabic.meta.sourceUrl).toBe('https://tanzil.net');
    expect(pickthall.meta.translator).toContain('Pickthall');
  });

  it('key verses are present verbatim', () => {
    expect(getVerses('27:23')[0].translation).toContain('hers is a mighty throne');
    expect(getVerses('27:40')[0].translation).toContain('before thy gaze returneth unto thee');
    expect(getVerses('27:44')[0].translation).toContain('Lo! it is a hall, made smooth, of glass.');
    expect(getVerses('27:44')[0].translation).toContain('I surrender with Solomon unto Allah, the Lord of the Worlds.');
    // Compared in canonical (NFD) form: sources order combining marks differently.
    const nfd = (s: string) => s.normalize('NFD');
    // "sarhun mumarradun min qawarir" — a hall made smooth, of glass.
    expect(nfd(getVerses('27:44')[0].arabic)).toContain(nfd('صَرْحٌ مُّمَرَّدٌ مِّن قَوَارِيرَ'));
    // The letter opens with the basmala (27:30).
    expect(nfd(getVerses('27:30')[0].arabic)).toContain(nfd('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'));
  });
});

describe('narrative content', () => {
  it('has eight scenes in the order of 27:20–44', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      'the-hoopoe',
      'the-letter',
      'the-consultation',
      'the-present',
      'the-throne',
      'the-arrival',
      'the-glass-hall',
      'the-recognition',
    ]);
    // Each scene's main reference (listed first) follows the order of the surah.
    const starts = CHAPTERS.map((c) => parseRef(c.refs[0]).from);
    for (let i = 1; i < starts.length; i++) expect(starts[i]).toBeGreaterThanOrEqual(starts[i - 1]);
  });

  it('every chapter has text, matching narration timings and resolvable references', () => {
    for (const ch of CHAPTERS) {
      const text = en.chapters[ch.id];
      expect(text.title.length).toBeGreaterThan(2);
      expect(text.narration.length).toBe(ch.narrationTimes.length);
      for (const ref of ch.refs) expect(isRefAvailable(ref), `${ch.id} ${ref}`).toBe(true);
      for (const e of ch.events) {
        if (e.type === 'keyVerse' && e.ref) expect(isRefAvailable(e.ref), `${ch.id} key ${e.ref}`).toBe(true);
        expect(e.at).toBeLessThanOrEqual(ch.duration);
      }
      const shotTime = ch.shots.reduce((t, s) => t + s.duration, 0);
      expect(shotTime).toBeGreaterThanOrEqual(ch.duration);
      for (let i = 1; i < ch.narrationTimes.length; i++) expect(ch.narrationTimes[i]).toBeGreaterThan(ch.narrationTimes[i - 1]);
      expect(ch.narrationTimes[ch.narrationTimes.length - 1]).toBeLessThan(ch.duration);
    }
  });

  it('narration references point at bundled verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        for (const ref of refsInText(line)) expect(isRefAvailable(ref), `${ch.id}: ${ref}`).toBe(true);
      }
    }
  });

  it('quotations in the narration are verbatim from the cited verses', () => {
    let quoted = 0;
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        const quotes = quotesInText(line);
        if (!quotes.length) continue;
        const refs = refsInText(line);
        expect(refs.length, `${ch.id}: quotation without a reference: ${line}`).toBeGreaterThan(0);
        const source = translationOf(refs);
        for (const q of quotes) {
          expect(source, `${ch.id}: “${q}”`).toContain(q);
          quoted++;
        }
      }
    }
    expect(quoted).toBeGreaterThan(20);
  });

  it('stages the throne as the verses order it: brought, then disguised', () => {
    const ch = CHAPTERS[THRONE_CHAPTER];
    const at = (action: string) => ch.events.find((e) => e.type === 'throne' && e.action === action)?.at ?? -1;
    expect(at('vanish')).toBeGreaterThan(0);
    expect(at('appear')).toBeGreaterThanOrEqual(at('vanish'));
    expect(at('disguise')).toBeGreaterThan(at('appear'));
    const arrival = CHAPTERS.find((c) => c.id === 'the-arrival');
    expect(arrival?.initial.throne).toBe('courtDisguised');
  });

  it('stages the hall of glass: she gathers her hem before walking onto it, and the glass is shown as smooth', () => {
    const ch = CHAPTERS.find((c) => c.id === 'the-glass-hall');
    const lift = ch?.events.find((e) => e.type === 'queen' && e.state === 'liftHem')?.at ?? -1;
    const cross = ch?.events.find((e) => e.type === 'queen' && e.state === 'crossing')?.at ?? -1;
    const gleam = ch?.events.find((e) => e.type === 'glass')?.at ?? -1;
    expect(lift).toBeGreaterThan(0);
    expect(gleam).toBeGreaterThan(lift);
    expect(cross).toBeGreaterThan(gleam);
  });

  it('every passage card has a title and note', () => {
    const ids: PassageId[] = ['report', 'letter', 'statement'];
    for (const id of ids) {
      expect(en.passages[id].title.length).toBeGreaterThan(3);
      expect(en.passages[id].note.length).toBeGreaterThan(10);
    }
    const used = CHAPTERS.flatMap((c) => c.events).filter((e) => e.type === 'keyVerse' && e.passage);
    expect(used.length).toBe(3);
  });
});

describe('information panels', () => {
  const KINDS: Classification[] = ['quran', 'interpretation', 'tradition', 'artistic'];

  it('every hotspot has classified content with resolvable references', () => {
    for (const h of HOTSPOTS) {
      const info = en.hotspots[h.id];
      expect(info, h.id).toBeTruthy();
      expect(info.statements.some((s) => s.kind === 'artistic'), `${h.id}: needs an artistic-reconstruction statement`).toBe(true);
      for (const st of info.statements) {
        expect(KINDS).toContain(st.kind);
        if (st.kind === 'quran') expect(st.refs?.length, `${h.id}: quran statement needs refs`).toBeGreaterThan(0);
        for (const r of st.refs ?? []) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
      }
      for (const r of info.refs) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
    }
  });

  it('quotations in Quranic statements are verbatim from their references', () => {
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind !== 'quran') continue;
        const source = translationOf(st.refs ?? []);
        for (const q of quotesInText(st.text)) expect(source, `${h.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('the names Bilqis and Makeda only appear as qualified, non-Quranic identifications', () => {
    const all: Array<{ where: string; kind: Classification | 'narration' | 'ui'; text: string }> = [];
    for (const h of HOTSPOTS) for (const s of en.hotspots[h.id].statements) all.push({ where: h.id, kind: s.kind, text: s.text });
    for (const ch of CHAPTERS) for (const n of en.chapters[ch.id].narration) all.push({ where: ch.id, kind: 'narration', text: n });
    for (const ch of CHAPTERS) all.push({ where: ch.id, kind: 'narration', text: `${en.chapters[ch.id].title} ${en.chapters[ch.id].subtitle}` });
    for (const [k, v] of Object.entries(en.ui)) all.push({ where: k, kind: 'ui', text: v });
    const mentions = all.filter((x) => /Bilqis|Bilqīs|Makeda/.test(x.text));
    expect(mentions.length).toBeGreaterThan(0);
    for (const m of mentions) {
      expect(m.kind, `${m.where}: must not be presented as a Quranic statement or narration`).not.toBe('quran');
      expect(m.kind).not.toBe('narration');
      expect(m.text, `${m.where}: must be qualified`).toMatch(/tradition|later|popular|not .*Quran|Quran does not/i);
    }
  });

  it('states that Solomon is not depicted, and that the light is a convention', () => {
    expect(en.ui['intro.notice2']).toMatch(/never shown with a face/);
    expect(en.ui['intro.notice2']).toMatch(/not a claim/);
    expect(en.hotspots.solomon.role).toMatch(/figure of light/);
    expect(en.hotspots.solomon.role).toMatch(/not a claim/);
  });

  it('never claims a mechanism for the throne’s transfer', () => {
    const texts = [
      ...CHAPTERS.flatMap((c) => en.chapters[c.id].narration),
      ...HOTSPOTS.flatMap((h) => en.hotspots[h.id].statements.map((s) => s.text)),
    ].join(' ');
    expect(texts).not.toMatch(/teleport|wormhole|technology|quantum|machine/i);
    expect(en.hotspots.transfer.statements.some((s) => s.kind === 'interpretation' && /no mechanism/i.test(s.text))).toBe(true);
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('27:22-26')).toEqual({ surah: 27, from: 22, to: 26 });
    expect(() => parseRef('27:26-22')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [2, 246, 252],
  [4, 163, 163],
  [21, 78, 80],
  [34, 10, 11],
  [38, 17, 20],
];

/** References written in prose, e.g. "2:251", "2:249–251" or "2:246-248" (biblical "1 Samuel 17:4" is skipped). */
function refsInText(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)) {
    const before = text.slice(Math.max(0, (m.index ?? 0) - 10), m.index);
    if (/(Samuel|Exodus|Judges|Kings|Genesis|Numbers|Hebrews)\s*$/.test(before)) continue;
    out.push(m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`);
  }
  return out;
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

/** Quranic references only (surahs bundled here); biblical chapter:verse pairs are ignored. */
const quranRefs = (text: string) => refsInText(text).filter((r) => [2, 4, 21, 34, 38].includes(parseRef(r).surah));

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
    expect(getVerses('2:249')[0].translation).toContain('But they drank thereof, all save a few of them');
    expect(getVerses('2:251')[0].translation).toContain('David slew Goliath');
    expect(getVerses('2:248')[0].translation).toContain('the angels bearing it');
    // Arabic names: Talut (2:247), Jalut and Dawud (2:251).
    expect(getVerses('2:247')[0].arabic).toContain('طَالُوتَ');
    expect(getVerses('2:251')[0].arabic).toContain('جَالُوتَ');
    expect(getVerses('2:251')[0].arabic).toContain('دَاوُۥدُ');
  });
});

describe('narrative content', () => {
  it('has ten chapters in six parts, in order', () => {
    expect(CHAPTERS.length).toBe(10);
    const parts = CHAPTERS.map((c) => c.part);
    expect(new Set(parts)).toEqual(new Set([1, 2, 3, 4, 5, 6]));
    for (let i = 1; i < parts.length; i++) expect(parts[i]).toBeGreaterThanOrEqual(parts[i - 1]);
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

  it('the primary passage 2:246–251 is covered in order by the chapters', () => {
    const covered = new Set(CHAPTERS.flatMap((c) => c.refs.flatMap((r) => refKeys(r))));
    for (let a = 246; a <= 251; a++) expect(covered.has(`2:${a}`), `2:${a}`).toBe(true);
  });

  it('narration references point at bundled verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        for (const ref of quranRefs(line)) expect(isRefAvailable(ref), `${ch.id}: ${ref}`).toBe(true);
      }
    }
  });

  it('quotations in the narration are verbatim from the cited verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        const quotes = quotesInText(line);
        if (!quotes.length) continue;
        const refs = quranRefs(line);
        expect(refs.length, `${ch.id}: quotation without a reference: ${line}`).toBeGreaterThan(0);
        const source = translationOf(refs);
        for (const q of quotes) expect(source, `${ch.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('quotations in captions and interface texts that cite a verse are verbatim', () => {
    const texts = [...Object.values(en.captions), ...Object.values(en.ui)];
    for (const text of texts) {
      const refs = quranRefs(text);
      if (!refs.length) continue;
      const source = translationOf(refs);
      for (const q of quotesInText(text)) expect(source, `“${q}”`).toContain(q);
    }
  });

  it('the sling and stone never appear in narration or Quranic statements except as a labelled, non-Quranic depiction', () => {
    const narration = CHAPTERS.flatMap((c) => en.chapters[c.id].narration);
    for (const line of narration) {
      if (/sling/i.test(line)) expect(line).toMatch(/Bible|1 Samuel|traditional/i);
    }
    for (const h of HOTSPOTS) {
      for (const s of en.hotspots[h.id].statements) {
        if (/sling|five stones|six cubits/i.test(s.text)) expect(s.kind, `${h.id}: ${s.text}`).not.toBe('quran');
      }
    }
  });

  it('the confrontation is staged without the sling by default, and is followed by the rout', () => {
    const ch = CHAPTERS.find((c) => c.id === 'dawud-and-jalut');
    expect(ch).toBeTruthy();
    const conf = ch?.events.find((e) => e.type === 'confrontation');
    const rout = ch?.events.find((e) => e.type === 'jalutArmy' && e.formation === 'routed');
    expect(conf && rout && rout.at > conf.at).toBe(true);
    expect(ch?.initial.dawud).not.toBe('hidden');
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

  it('biblical and traditional details are never presented as Quranic statements', () => {
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind === 'quran') expect(st.text, `${h.id}`).not.toMatch(/Samuel|Exodus|Judges|Bukhari|Philistin|Elah|Shamwil/);
      }
    }
  });

  it('every classification has a label and description; every part, moment and caption has text', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
    for (const p of [1, 2, 3, 4, 5, 6] as const) expect(en.parts[p].length).toBeGreaterThan(3);
    for (const m of ['settlement', 'river', 'battlefield', 'aftermath'] as const) expect(en.moments[m].name.length).toBeGreaterThan(3);
    for (const c of Object.values(en.captions)) expect(c.length).toBeGreaterThan(10);
  });

  it('parses references strictly', () => {
    expect(parseRef('2:249-251')).toEqual({ surah: 2, from: 249, to: 251 });
    expect(() => parseRef('2:251-249')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

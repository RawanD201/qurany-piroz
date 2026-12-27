import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [7, 80, 84],
  [11, 69, 83],
  [15, 51, 77],
  [21, 74, 75],
  [26, 160, 175],
  [27, 54, 58],
  [29, 28, 35],
  [37, 133, 138],
  [51, 24, 37],
  [53, 53, 54],
  [54, 33, 39],
  [66, 10, 10],
  [69, 9, 9],
];

/** References written in prose, e.g. "11:81", "11:74–76" or "15:53-58". */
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
    expect(getVerses('11:82')[0].translation).toContain('rained upon it stones of clay');
    expect(getVerses('15:73')[0].translation).toContain('Cry overtook them at the sunrise');
    expect(getVerses('11:81')[0].translation).toContain('their tryst is (for) the morning');
    // "ja'alna 'aliyaha safilaha" — "We made its highest part its lowest".
    expect(getVerses('11:82')[0].arabic).toContain('عَٰلِيَهَا سَافِلَهَا');
  });
});

describe('narrative content', () => {
  it('every chapter has text, matching narration timings and resolvable references', () => {
    expect(CHAPTERS.length).toBe(10);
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
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        const quotes = quotesInText(line);
        if (!quotes.length) continue;
        const refs = refsInText(line);
        expect(refs.length, `${ch.id}: quotation without a reference: ${line}`).toBeGreaterThan(0);
        const source = translationOf(refs);
        for (const q of quotes) expect(source, `${ch.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('the destruction is staged at sunrise, the departure by night (as the verses state)', () => {
    const departure = CHAPTERS.find((c) => c.id === 'the-departure');
    const destruction = CHAPTERS.find((c) => c.id === 'the-destruction');
    expect(departure?.initial.timeOfDay).toBe('night');
    expect(destruction?.events.some((e) => e.type === 'timeOfDay' && e.name === 'sunrise')).toBe(true);
    expect(destruction?.events.some((e) => e.type === 'destroy')).toBe(true);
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

  it('Sodom and Gomorrah only appear as a qualified, non-Quranic identification', () => {
    const all: Array<{ where: string; kind: Classification | 'narration' | 'ui'; text: string }> = [];
    for (const h of HOTSPOTS) for (const s of en.hotspots[h.id].statements) all.push({ where: h.id, kind: s.kind, text: s.text });
    for (const ch of CHAPTERS) for (const n of en.chapters[ch.id].narration) all.push({ where: ch.id, kind: 'narration', text: n });
    for (const [k, v] of Object.entries(en.ui)) all.push({ where: k, kind: 'ui', text: v });
    const mentions = all.filter((x) => /Sodom|Gomorrah/.test(x.text));
    expect(mentions.length).toBeGreaterThan(0);
    for (const m of mentions) {
      expect(m.kind, `${m.where}: must not be presented as a Quranic statement or narration`).not.toBe('quran');
      expect(m.kind).not.toBe('narration');
      expect(m.text, `${m.where}: must be qualified`).toMatch(/not|tradition|Bible|Genesis|later/i);
    }
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('11:81-83')).toEqual({ surah: 11, from: 81, to: 83 });
    expect(() => parseRef('11:83-81')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

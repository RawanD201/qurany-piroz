import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { PRIMARY_REFS, allVerseKeys, getVerses, isRefAvailable, parseRef, quranComUrl, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** The ranges bundled by scripts/fetch-quran-data.mjs. */
const RANGES: Array<[number, number, number]> = [
  [7, 65, 72],
  [11, 50, 60],
  [26, 123, 140],
  [29, 38, 38],
  [41, 15, 16],
  [46, 21, 26],
  [51, 41, 42],
  [54, 18, 21],
  [69, 6, 8],
  [89, 6, 8],
];

const KINDS: Classification[] = ['quran', 'interpretation', 'artistic'];

/** References written in prose, e.g. "46:25", "26:128–134" or "15:53-58". */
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

  it('includes the three primary passages in full', () => {
    expect(PRIMARY_REFS).toEqual(['41:15-16', '46:21-25', '69:6-8']);
    for (const r of PRIMARY_REFS) expect(isRefAvailable(r), r).toBe(true);
  });

  it('keeps the Tanzil copyright notice and source information', () => {
    expect(arabic.meta.notice).toContain('Tanzil Quran Text');
    expect(arabic.meta.notice).toContain('CHANGING IT IS NOT ALLOWED');
    expect(arabic.meta.sourceUrl).toBe('https://tanzil.net');
    expect(pickthall.meta.translator).toContain('Pickthall');
  });

  it('key verses are present verbatim', () => {
    expect(getVerses('69:7')[0].translation).toContain('seven long nights and eight long days');
    expect(getVerses('46:25')[0].translation).toContain('naught could be seen save their dwellings');
    expect(getVerses('46:24')[0].translation).toContain('Here is a cloud bringing us rain');
    expect(getVerses('41:15')[0].translation).toContain('Who is mightier than us in power?');
    // "sabʿa layālin wa thamāniyata ayyāmin" — seven nights and eight days.
    expect(getVerses('69:7')[0].arabic).toContain('سَبْعَ لَيَالٍ');
    // "rīḥan ṣarṣaran" — a raging wind.
    expect(getVerses('41:16')[0].arabic).toContain('رِيحًا صَرْصَرًا');
  });

  it('links references to Quran.com', () => {
    expect(quranComUrl('46:21-25')).toBe('https://quran.com/46/21-25');
    expect(quranComUrl('69:7')).toBe('https://quran.com/69/7');
  });
});

describe('narrative content', () => {
  it('has seven chapters covering the six stages, with matching narration and resolvable references', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['the-settlement', 'the-warning', 'the-sky-darkens', 'the-wind', 'seven-nights', 'the-aftermath', 'reflection']);
    for (const ch of CHAPTERS) {
      const text = en.chapters[ch.id];
      expect(text.title.length).toBeGreaterThan(2);
      expect(text.narration.length, ch.id).toBe(ch.narrationTimes.length);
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

  it('every narration line is labelled, and Quranic lines cite verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        expect(KINDS).toContain(line.kind);
        if (line.kind === 'quran') expect(refsInText(line.text).length, `${ch.id}: ${line.text}`).toBeGreaterThan(0);
        for (const ref of refsInText(line.text)) expect(isRefAvailable(ref), `${ch.id}: ${ref}`).toBe(true);
      }
    }
  });

  it('quotations in the narration are verbatim from the cited verses, and appear only in Quranic lines', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        const quotes = quotesInText(line.text);
        if (!quotes.length) continue;
        expect(line.kind, `${ch.id}: quotation in a non-Quranic line`).toBe('quran');
        const source = translationOf(refsInText(line.text));
        for (const q of quotes) expect(source, `${ch.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('the main passages are each cited by a chapter', () => {
    const cited = CHAPTERS.flatMap((c) => c.refs.flatMap((r) => refKeys(r)));
    for (const r of PRIMARY_REFS) for (const k of refKeys(r)) expect(cited, k).toContain(k);
  });

  it('the duration of the wind is stated from 69:7 and the shortening is disclosed', () => {
    const nights = en.chapters['seven-nights'].narration;
    expect(nights.some((l) => l.kind === 'quran' && l.text.includes('seven long nights and eight long days') && l.text.includes('69:7'))).toBe(true);
    expect(nights.some((l) => l.kind === 'artistic' && /shortened/i.test(l.text))).toBe(true);
    expect(en.ui['storm.shortened']).toMatch(/69:7/);
  });

  it('the aftermath shows the dwellings remaining (46:25) and the reflection disclaims judgements about modern disasters', () => {
    expect(en.chapters['the-aftermath'].narration[0].text).toContain('naught could be seen save their dwellings');
    const refl = en.chapters.reflection.narration;
    expect(refl.some((l) => l.kind === 'interpretation' && /not mean that every storm or disaster is a punishment/.test(l.text))).toBe(true);
    expect(refl.some((l) => l.kind === 'quran')).toBe(true);
  });

  it('makes no measured weather claims and names no modern site as ʿĀd', () => {
    const texts: string[] = [];
    for (const ch of CHAPTERS) for (const l of en.chapters[ch.id].narration) texts.push(l.text);
    for (const h of HOTSPOTS) for (const s of en.hotspots[h.id].statements) texts.push(s.text);
    texts.push(...Object.values(en.ui));
    for (const tx of texts) {
      expect(tx, tx).not.toMatch(/\d+\s?(km\/h|mph|m\/s|knots|°C|°F|hPa|mbar)/i);
      // Traditional identifications may only appear qualified.
      if (/Ubar|Shisr|Hadramawt|Empty Quarter|Oman|Yemen/.test(tx)) expect(tx).toMatch(/not|tradition|disputed|later/i);
    }
  });
});

describe('information panels', () => {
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

  it('quotations in statements are verbatim from their references', () => {
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        const quotes = quotesInText(st.text);
        if (!quotes.length) continue;
        expect(st.refs?.length, `${h.id}: quotation without a reference: ${st.text}`).toBeGreaterThan(0);
        const source = translationOf(st.refs ?? []);
        for (const q of quotes) expect(source, `${h.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('reflection quotations are verbatim', () => {
    const items: Array<[string, string[]]> = [
      [en.ui['reflection.q1'], ['41:15']],
      [en.ui['reflection.q2'], ['41:15']],
      [en.ui['reflection.q3'], ['46:26']],
      [en.ui['reflection.q4'], ['26:139']],
    ];
    for (const [text, refs] of items) for (const q of quotesInText(text)) expect(translationOf(refs)).toContain(q);
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
    expect(en.classifications.quran.label).toBe('Quranic account');
    expect(en.classifications.interpretation.label).toBe('Interpretation');
    expect(en.classifications.artistic.label).toBe('Artistic reconstruction');
  });

  it('parses references strictly', () => {
    expect(parseRef('46:21-25')).toEqual({ surah: 46, from: 21, to: 25 });
    expect(() => parseRef('46:25-21')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

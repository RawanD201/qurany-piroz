import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef } from '../src/content/quran/quran';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [2, 49, 74],
  [5, 20, 26],
  [7, 103, 162],
  [7, 171, 171],
  [10, 75, 92],
  [18, 60, 82],
  [19, 51, 53],
  [20, 9, 98],
  [26, 10, 68],
  [27, 7, 14],
  [28, 3, 43],
  [28, 76, 82],
  [32, 23, 24],
  [33, 69, 69],
  [37, 114, 122],
  [40, 23, 37],
  [43, 46, 56],
  [44, 17, 33],
];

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

  it('key verse 26:63 is present verbatim', () => {
    const [v] = getVerses('26:63');
    expect(v.translation).toContain('Smite the sea with thy staff');
  });
});

describe('narrative content', () => {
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
    }
  });

  it('narration references in the text point at bundled verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        for (const m of line.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)) {
          const ref = m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`;
          expect(isRefAvailable(ref), `${ch.id}: ${ref}`).toBe(true);
        }
      }
    }
  });

  it('every hotspot has classified content with resolvable references', () => {
    for (const h of HOTSPOTS) {
      const info = en.hotspots[h.id];
      expect(info, h.id).toBeTruthy();
      expect(info.statements.some((s) => s.kind === 'artistic')).toBe(true);
      for (const st of info.statements) {
        if (st.kind === 'quran') expect(st.refs?.length, `${h.id}: quran statement needs refs`).toBeGreaterThan(0);
        for (const r of st.refs ?? []) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
      }
      for (const r of info.refs) expect(isRefAvailable(r)).toBe(true);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('26:61-63')).toEqual({ surah: 26, from: 61, to: 63 });
    expect(() => parseRef('26:63-61')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

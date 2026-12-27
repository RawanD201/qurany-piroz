import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef } from '../src/content/quran/quran';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [2, 124, 132],
  [2, 135, 136],
  [2, 258, 258],
  [2, 260, 260],
  [3, 65, 68],
  [3, 95, 97],
  [4, 125, 125],
  [6, 74, 84],
  [6, 161, 163],
  [9, 114, 114],
  [11, 69, 76],
  [14, 35, 41],
  [15, 51, 60],
  [16, 120, 123],
  [19, 41, 50],
  [21, 51, 73],
  [22, 26, 29],
  [26, 69, 104],
  [29, 16, 18],
  [29, 24, 27],
  [29, 31, 32],
  [37, 83, 113],
  [43, 26, 28],
  [51, 24, 37],
  [53, 36, 41],
  [60, 4, 6],
  [87, 14, 19],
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

  it('key verse 21:69 is present verbatim', () => {
    const [v] = getVerses('21:69');
    expect(v.translation).toContain('be coolness and peace for Abraham');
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
      expect(shotTime).toBeGreaterThan(ch.duration - 1e-6);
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
    expect(parseRef('21:68-70')).toEqual({ surah: 21, from: 68, to: 70 });
    expect(() => parseRef('21:70-68')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

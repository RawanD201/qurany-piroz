import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [28, 76, 83],
  [29, 39, 40],
  [40, 23, 24],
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
    expect(getVerses('28:76')[0].translation).toContain('Exult not; lo! Allah loveth not the exultant');
    expect(getVerses('28:79')[0].translation).toContain('Then went he forth before his people in his pomp');
    expect(getVerses('28:81')[0].translation).toContain('So We caused the earth to swallow him and his dwelling-place');
    expect(getVerses('28:82')[0].translation).toContain('And morning found those who had coveted his place');
    // "fa-khasafna bihi wa bi-darihi al-arḍ" — "So We caused the earth to swallow him and his dwelling".
    expect(getVerses('28:81')[0].arabic).toContain('فَخَسَفْنَا بِهِۦ وَبِدَارِهِ ٱلْأَرْضَ');
    // The name Qārūn appears in the Arabic of 28:76, 28:79, 29:39 and 40:24.
    for (const key of ['28:76', '28:79', '29:39', '40:24']) expect(getVerses(key)[0].arabic).toMatch(/قَٰرُون/);
  });
});

describe('narrative content', () => {
  it('every chapter has text, matching narration timings and resolvable references', () => {
    expect(CHAPTERS.length).toBe(6);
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

  it('follows the six stages of 28:76–82 in order and cites each passage', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['the-wealth', 'the-advice', 'the-display', 'two-views', 'the-swallowing', 'the-aftermath']);
    const cites = (i: number, key: string) => CHAPTERS[i].refs.some((r) => refKeys(r).includes(key));
    expect(cites(0, '28:76')).toBe(true);
    expect(cites(1, '28:77') && cites(1, '28:78')).toBe(true);
    expect(cites(2, '28:79')).toBe(true);
    expect(cites(3, '28:79') && cites(3, '28:80')).toBe(true);
    expect(cites(4, '28:81')).toBe(true);
    expect(cites(5, '28:82')).toBe(true);
  });

  it('only the swallowing chapter destroys the dwelling, and the aftermath is a morning (28:82)', () => {
    const destroying = CHAPTERS.filter((c) => c.events.some((e) => e.type === 'destroy'));
    expect(destroying.map((c) => c.id)).toEqual(['the-swallowing']);
    const after = CHAPTERS.find((c) => c.id === 'the-aftermath');
    expect(after?.initial.settlement).toBe('aftermath');
    expect(after?.initial.timeOfDay).toBe('aftermath');
    expect(after?.initial.townspeople).toBe('rim');
  });

  it('the swallowing is staged without people near the dwelling', () => {
    const ch = CHAPTERS.find((c) => c.id === 'the-swallowing');
    expect(ch?.initial.townspeople).toBe('hidden');
    expect(ch?.initial.procession).toBe('hidden');
    expect(ch?.events.some((e) => e.type === 'townspeople' || e.type === 'procession')).toBe(false);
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

  const allText = () => {
    const all: Array<{ where: string; kind: Classification | 'narration' | 'ui'; text: string }> = [];
    for (const h of HOTSPOTS) for (const st of en.hotspots[h.id].statements) all.push({ where: h.id, kind: st.kind, text: st.text });
    for (const h of HOTSPOTS) all.push({ where: `${h.id}:summary`, kind: 'ui', text: `${en.hotspots[h.id].summary} ${en.hotspots[h.id].role}` });
    for (const ch of CHAPTERS) for (const n of en.chapters[ch.id].narration) all.push({ where: ch.id, kind: 'narration', text: n });
    for (const [k, v] of Object.entries(en.ui)) all.push({ where: k, kind: 'ui', text: v });
    return all;
  };

  it('the Biblical Korah appears only as a qualified, non-Quranic source', () => {
    const mentions = allText().filter((x) => /Numbers|Bible|Levite|Aaron/.test(x.text));
    expect(mentions.length).toBeGreaterThan(0);
    for (const m of mentions) {
      expect(m.kind, `${m.where}: must not be presented as a Quranic statement or narration`).not.toBe('quran');
      expect(m.kind).not.toBe('narration');
    }
  });

  it('"Korah" is only used as Pickthall’s rendering of the name (inside quotations or when explaining it)', () => {
    for (const m of allText()) {
      if (!/Korah/.test(m.text)) continue;
      const outsideQuotes = m.text.replace(/“[^”]*”/g, '');
      if (!/Korah/.test(outsideQuotes)) continue;
      expect(outsideQuotes, `${m.where}: explain the name when using it`).toMatch(/Pickthall|translation|Numbers|name/);
    }
  });

  it('claims no figure for the wealth and no historical location as fact', () => {
    for (const m of allText()) {
      // No counts of keys, chests, riders or coins, and no sums of money.
      expect(m.text, m.where).not.toMatch(/\b\d{2,}\s*(keys|chests|riders|camels|mules|men|coins|talents|dinars|dirhams)\b/i);
      expect(m.text, m.where).not.toMatch(/\b(forty|sixty|seventy|four thousand|thousands of) (keys|riders|mules|camels)\b/i);
      // Places are only mentioned as views of commentators, never as Quranic statements.
      if (/Egypt|Sinai|wilderness/i.test(m.text)) expect(m.kind, m.where).toBe('interpretation');
    }
  });

  it('the sinking is presented as an artistic visualisation, not a mechanism', () => {
    const swallowing = en.chapters['the-swallowing'].narration.join(' ');
    expect(swallowing).toMatch(/artistic visualisation/);
    expect(swallowing).toMatch(/no mechanism is claimed/);
    for (const m of allText()) expect(m.text, m.where).not.toMatch(/\b(lava|volcan|explosion|explode|sinkhole caused by|earthquake caused)/i);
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

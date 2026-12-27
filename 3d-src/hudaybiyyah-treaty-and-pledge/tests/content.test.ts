import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, arabicLetters, getVerse, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import { SOURCES } from '../src/content/sources';
import type { Classification, SourceId } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** References written in prose, e.g. "48:18", "48:24–26" or "48:11-12". */
function refsInText(text: string): string[] {
  return [...text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)].map((m) => (m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`));
}

/** Text between typographic double quotes. */
function quotesInText(text: string): string[] {
  return [...text.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
}

/** Pickthall uses straight apostrophes; the interface uses typographic ones. */
const norm = (s: string) => s.replace(/[‘’]/g, "'");

const translationOf = (refs: string[]) =>
  norm(
    refs
      .flatMap((r) => refKeys(r))
      .map((k) => (pickthall.verses as Record<string, string>)[k] ?? '')
      .join(' '),
  );

const KINDS: Classification[] = ['quran', 'report', 'interpretation', 'artistic'];
const SOURCE_IDS = Object.keys(SOURCES) as SourceId[];

describe('Quran data', () => {
  it('bundles exactly Surat al-Fath (48:1–29), with Arabic text and a translation for every verse', () => {
    expect(allVerseKeys()).toEqual(Array.from({ length: 29 }, (_, i) => `48:${i + 1}`));
    for (const v of getVerses('48:1-29')) {
      expect(v.arabic).toMatch(/[ء-ي]/);
      expect(v.translation.length).toBeGreaterThan(5);
    }
  });

  it('keeps the Tanzil copyright notice and source information', () => {
    expect(arabic.meta.notice).toContain('Tanzil Quran Text');
    expect(arabic.meta.notice).toContain('CHANGING IT IS NOT ALLOWED');
    expect(arabic.meta.sourceUrl).toBe('https://tanzil.net');
    expect(pickthall.meta.translator).toContain('Pickthall');
  });

  it('shows the basmalah separately from verse 48:1 without altering the bundled text', () => {
    const raw = (arabic.verses as Record<string, string>)['48:1'];
    const v = getVerse('48:1');
    expect(arabicLetters(v?.basmala ?? '')).toBe('بسم الله الرحمن الرحيم');
    expect(`${v?.basmala} ${v?.arabic}`).toBe(raw);
    expect(arabicLetters(v?.arabic ?? '')).toBe('إنا فتحنا لك فتحا مبينا');
    expect(getVerse('48:2')?.basmala).toBeUndefined();
  });

  it('key verses are present verbatim', () => {
    expect(getVerses('48:1')[0].translation).toContain('a signal victory');
    expect(getVerses('48:18')[0].translation).toContain('swore allegiance unto thee beneath the tree');
    expect(arabicLetters(getVerses('48:18')[0].arabic)).toContain('تحت الشجرة');
    expect(getVerses('48:10')[0].translation).toContain('The Hand of Allah is above their hands');
    expect(getVerses('48:26')[0].translation).toContain('the zealotry of the Age of Ignorance');
    expect(getVerses('48:27')[0].translation).toContain('Allah hath fulfilled the vision');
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

  it('every narration line is classified; reports and interpretations are cited', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        expect(KINDS).toContain(line.kind);
        if (line.kind === 'report') expect(line.sources?.length, `${ch.id}: report without a citation: ${line.text}`).toBeGreaterThan(0);
        for (const s of line.sources ?? []) expect(SOURCE_IDS).toContain(s);
        if (line.kind === 'quran') expect(refsInText(line.text).length, `${ch.id}: Quran line without a reference`).toBeGreaterThan(0);
      }
    }
  });

  it('narration references point at bundled verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        for (const ref of refsInText(line.text)) expect(isRefAvailable(ref), `${ch.id}: ${ref}`).toBe(true);
      }
    }
  });

  it('quotations in the narration are verbatim from the cited verses', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        const quotes = quotesInText(line.text);
        if (!quotes.length) continue;
        const refs = refsInText(line.text);
        expect(refs.length, `${ch.id}: quotation without a reference: ${line.text}`).toBeGreaterThan(0);
        const source = translationOf(refs);
        for (const q of quotes) expect(source, `${ch.id}: “${q}”`).toContain(norm(q));
      }
    }
  });

  it('only Quran lines use double quotation marks (reports are paraphrased, not quoted)', () => {
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        if (line.kind === 'report' || line.kind === 'artistic') expect(quotesInText(line.text), `${ch.id}: ${line.text}`).toEqual([]);
      }
    }
  });

  it('stages the return journey at night, as Bukhari 4177 reports', () => {
    const ret = CHAPTERS.find((c) => c.id === 'the-return');
    expect(ret?.initial.timeOfDay).toBe('night');
    expect(ret?.initial.companions).toBe('departing');
  });

  it('never stages the Prophet ﷺ as a figure: only the abstract light states are used', () => {
    const allowed = ['hidden', 'caravan', 'camp', 'tree', 'meeting', 'hady', 'departing', 'nextYear'];
    for (const ch of CHAPTERS) {
      expect(allowed).toContain(ch.initial.prophet);
      for (const e of ch.events) if (e.type === 'prophet') expect(allowed).toContain(e.state);
    }
  });
});

describe('information panels', () => {
  /** Hotspots that correspond to something drawn in 3D must say what is reconstruction. */
  const DRAWN = new Set(['valley', 'camp', 'well', 'tree', 'meeting', 'hady', 'routeNorth', 'roadMakkah', 'hills', 'companions', 'camels', 'envoys', 'prophet']);

  it('every hotspot has classified content with resolvable references and citations', () => {
    for (const h of HOTSPOTS) {
      const info = en.hotspots[h.id];
      expect(info, h.id).toBeTruthy();
      if (DRAWN.has(h.id)) expect(info.statements.some((s) => s.kind === 'artistic'), `${h.id}: needs an artistic-reconstruction statement`).toBe(true);
      for (const st of info.statements) {
        expect(KINDS).toContain(st.kind);
        if (st.kind === 'quran') expect(st.refs?.length, `${h.id}: quran statement needs refs`).toBeGreaterThan(0);
        if (st.kind === 'report') expect(st.sources?.length, `${h.id}: report needs a citation`).toBeGreaterThan(0);
        for (const r of st.refs ?? []) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
        for (const s of st.sources ?? []) expect(SOURCE_IDS).toContain(s);
      }
      for (const r of info.refs) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
      for (const r of info.related ?? []) expect(en.hotspots[r], `${h.id} → ${r}`).toBeTruthy();
    }
  });

  it('quotations in Quranic statements are verbatim from their references', () => {
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind !== 'quran') continue;
        const source = translationOf(st.refs ?? []);
        for (const q of quotesInText(st.text)) expect(source, `${h.id}: “${q}”`).toContain(norm(q));
      }
    }
  });

  it('the Prophet ﷺ panel states that he is not depicted and the light is only a symbol', () => {
    const p = en.hotspots.prophet;
    const text = p.statements.map((s) => s.text).join(' ');
    expect(p.title).toMatch(/not depicted/);
    expect(text).toMatch(/not depicted/);
    expect(text).toMatch(/does not mean that he emitted light/);
  });

  it('the terms panel does not present an invented treaty text', () => {
    const terms = en.hotspots.terms;
    expect(terms.summary).toMatch(/No copy of the document survives/);
    for (const st of terms.statements) expect(quotesInText(st.text)).toEqual([]);
  });

  it('every classification and every cited source is described', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
    for (const id of SOURCE_IDS) {
      const s = SOURCES[id];
      expect(s.short.length).toBeGreaterThan(2);
      expect(s.full.length).toBeGreaterThan(20);
      if (s.url) expect(s.url).toMatch(/^https:\/\/sunnah\.com\/(bukhari|muslim|abudawud):\d+[a-z]?$/);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('48:24-26')).toEqual({ surah: 48, from: 24, to: 26 });
    expect(() => parseRef('48:26-24')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, quranComUrl, refKeys } from '../src/content/quran/quran';
import { SOURCES, getSource } from '../src/content/sources';
import type { Classification, InfoStatement } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { FREE_SCENES, FREE_SCENE_IDS, HOTSPOTS } from '../src/narrative/hotspots';

/** References written in prose, e.g. "3:152", "3:124–125" or "3:153-155". */
function refsInText(text: string): string[] {
  return [...text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)].map((m) => (m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`));
}

/** Quotations between typographic double quotes, with leading/trailing ellipses removed. */
function quotesInText(text: string): Array<{ quote: string; end: number }> {
  return [...text.matchAll(/“([^”]+)”/g)].map((m) => ({ quote: m[1].replace(/^…\s*/, '').replace(/\s*…$/, '').trim(), end: (m.index ?? 0) + m[0].length }));
}

const verseText = (refs: string[]) =>
  refs
    .flatMap((r) => refKeys(r))
    .map((k) => (pickthall.verses as Record<string, string>)[k] ?? '')
    .join(' ');

/** Normalises apostrophes so a typographic ’ in prose matches Pickthall's straight '. */
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

/**
 * Every quotation must appear verbatim in the verse(s) cited right after it
 * (the first reference following the closing quotation mark).
 */
function checkQuotes(text: string, where: string): void {
  for (const { quote, end } of quotesInText(text)) {
    const after = text.slice(end);
    const refs = refsInText(after);
    expect(refs.length, `${where}: quotation without a following reference: “${quote}”`).toBeGreaterThan(0);
    const first = refs[0];
    expect(norm(verseText([first])), `${where}: “${quote}” is not verbatim in ${first}`).toContain(norm(quote));
  }
}

describe('Quran data', () => {
  it('bundles exactly Al ʿImran 3:121–180, with Arabic and a translation for every verse', () => {
    expect(allVerseKeys().length).toBe(60);
    const verses = getVerses('3:121-180');
    expect(verses.length).toBe(60);
    expect(verses[0].key).toBe('3:121');
    expect(verses[59].key).toBe('3:180');
    for (const v of verses) {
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

  it('key verses are present verbatim', () => {
    expect(getVerses('3:121')[0].translation).toContain('settedst forth at daybreak');
    expect(getVerses('3:152')[0].translation).toContain('ye disagreed about the order and ye disobeyed');
    expect(getVerses('3:153')[0].translation).toContain('the messenger, in your rear, was calling you');
    expect(getVerses('3:169')[0].translation).toContain('Nay, they are living');
    expect(getVerses('3:123')[0].arabic).toContain('بِبَدْرٍ');
  });

  it('builds Quran.com links for verses and ranges', () => {
    expect(quranComUrl('3:152')).toBe('https://quran.com/3/152');
    expect(quranComUrl('3:152-153')).toBe('https://quran.com/3/152-153');
  });
});

describe('sources', () => {
  it('every source has a unique id, a citation and an https link', () => {
    const ids = new Set<string>();
    for (const s of SOURCES) {
      expect(ids.has(s.id), s.id).toBe(false);
      ids.add(s.id);
      expect(s.citation.length).toBeGreaterThan(30);
      expect(s.url).toMatch(/^https:\/\//);
    }
  });

  it('hadith links point to sunnah.com with the cited number', () => {
    for (const s of SOURCES.filter((x) => x.kind === 'hadith' && /\d{3,4}$/.test(x.short))) {
      const n = s.short.match(/(\d{3,4})$/)?.[1];
      expect(s.url, s.id).toContain('sunnah.com');
      expect(s.url, s.id).toContain(n);
    }
  });
});

describe('narrative content', () => {
  it('has ten chapters with text, matching narration timings, sources and resolvable references', () => {
    expect(CHAPTERS.length).toBe(10);
    for (const ch of CHAPTERS) {
      const text = en.chapters[ch.id];
      expect(text.title.length).toBeGreaterThan(2);
      expect(text.narration.length, ch.id).toBe(ch.narrationTimes.length);
      for (const ref of ch.refs) expect(isRefAvailable(ref), `${ch.id} ${ref}`).toBe(true);
      for (const s of ch.sources) expect(getSource(s), `${ch.id} ${s}`).toBeDefined();
      for (const e of ch.events) {
        expect(e.at).toBeGreaterThanOrEqual(0);
        expect(e.at).toBeLessThanOrEqual(ch.duration);
        if (e.type === 'keyVerse' && e.ref) expect(isRefAvailable(e.ref), `${ch.id} ${e.ref}`).toBe(true);
      }
      const total = ch.shots.reduce((n, s) => n + s.duration, 0);
      expect(total, `${ch.id} shots cover the chapter`).toBeGreaterThanOrEqual(ch.duration - 0.01);
      for (let i = 1; i < ch.narrationTimes.length; i++) expect(ch.narrationTimes[i]).toBeGreaterThan(ch.narrationTimes[i - 1]);
      expect(ch.narrationTimes[ch.narrationTimes.length - 1]).toBeLessThan(ch.duration);
    }
  });

  it('follows the structure asked for: preparation, deployment, changing circumstances, consequences, trials, reflection', () => {
    const order = CHAPTERS.map((c) => c.id);
    expect(order).toEqual([
      'mount-uhud',
      'setting-out',
      'positions',
      'first-encounter',
      'archers-hill',
      'reversal',
      'grief-and-security',
      'the-fallen',
      'hamra-al-asad',
      'reflection',
    ]);
  });

  it('every narration line is labelled; Quran lines cite verses; history and interpretation cite sources', () => {
    const kinds: Classification[] = ['quran', 'history', 'interpretation', 'artistic'];
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        expect(kinds).toContain(line.kind);
        if (line.kind === 'quran') expect(refsInText(line.text).length, line.text).toBeGreaterThan(0);
        if (line.kind === 'history' || line.kind === 'interpretation') {
          expect(line.sources?.length ?? 0, line.text).toBeGreaterThan(0);
          for (const s of line.sources ?? []) expect(getSource(s), s).toBeDefined();
          // The chapter's source list includes every source its narration cites.
          for (const s of line.sources ?? []) expect(ch.sources, `${ch.id} lists ${s}`).toContain(s);
        }
        for (const r of refsInText(line.text)) expect(isRefAvailable(r), `${ch.id}: ${r}`).toBe(true);
        checkQuotes(line.text, `${ch.id}`);
      }
    }
  });

  it('Quran quotations in panels and UI text are verbatim', () => {
    for (const [id, info] of Object.entries(en.hotspots)) {
      for (const s of info.statements) checkQuotes(s.text, id);
    }
    checkQuotes(en.ui['complete.text'], 'complete.text');
  });

  it('every panel statement is classified; Quran statements have references; reports and interpretations have sources', () => {
    const all: Array<[string, InfoStatement]> = [];
    for (const h of HOTSPOTS) {
      const info = en.hotspots[h.id];
      expect(info, h.id).toBeDefined();
      expect(info.title.length).toBeGreaterThan(2);
      for (const r of info.refs) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
      for (const s of info.statements) all.push([h.id, s]);
    }
    for (const [id, s] of all) {
      if (s.kind === 'quran') expect(s.refs?.length ?? 0, `${id}: ${s.text}`).toBeGreaterThan(0);
      if (s.kind === 'history' || s.kind === 'interpretation') expect(s.sources?.length ?? 0, `${id}: ${s.text}`).toBeGreaterThan(0);
      for (const r of s.refs ?? []) expect(isRefAvailable(r), `${id} ${r}`).toBe(true);
      for (const src of s.sources ?? []) expect(getSource(src), `${id} ${src}`).toBeDefined();
    }
  });

  it('does not reduce the outcome to one person', () => {
    const reflection = en.chapters.reflection.narration.map((l) => l.text).join(' ');
    expect(reflection).toMatch(/do not reduce what happened to the act of any one person/);
    const hill = en.chapters['archers-hill'].narration.map((l) => l.text).join(' ');
    expect(hill).toMatch(/does not place the outcome on any one person/);
  });

  it('does not reduce the outcome to one person in Kurdish and Arabic either', () => {
    const text = (b: typeof en, id: 'reflection' | 'archers-hill') => b.chapters[id].narration.map((l) => l.text).join(' ');
    expect(text(ckb, 'reflection')).toMatch(/بۆ کردەوەی هیچ تاکە کەسێک کورت ناکەنەوە/);
    expect(text(ckb, 'archers-hill')).toMatch(/ناخاتە ئەستۆی هیچ تاکە کەسێک/);
    expect(text(ar, 'reflection')).toMatch(/لا تختزل ما حدث في فعل شخص واحد/);
    expect(text(ar, 'archers-hill')).toMatch(/لا تُلقي تبعة ما جرى على شخص واحد/);
    // The same lines keep the 'interpretation' label and the commentary source.
    for (const b of [ckb, ar]) {
      for (const id of ['reflection', 'archers-hill'] as const) {
        const line = b.chapters[id].narration.find((l) => l.kind === 'interpretation');
        expect(line?.sources, `${b.code} ${id}`).toContain('ibn-kathir-152');
      }
    }
  });

  it('the depiction policy is stated and the symbolic light is described as a symbol only', () => {
    const light = en.hotspots.light.statements.map((s) => s.text).join(' ');
    expect(light).toMatch(/not a claim that he literally emitted light/);
    expect(en.ui['intro.notice2']).toMatch(/never depicted/);
    expect(en.ui['intro.notice3']).toMatch(/not a combat game/);
  });

  it('casualty and troop numbers appear only in sourced historical statements', () => {
    const numberWords = /\b(seventy|seven hundred|three thousand|fifty|a thousand|twelve)\b/i;
    for (const ch of CHAPTERS) {
      for (const line of en.chapters[ch.id].narration) {
        if (numberWords.test(line.text) && line.kind !== 'quran') {
          expect(['history', 'artistic'], `${ch.id}: ${line.text}`).toContain(line.kind);
          if (line.kind === 'history') expect(line.sources?.length ?? 0).toBeGreaterThan(0);
        }
      }
    }
  });

  it('free-exploration moments are complete', () => {
    for (const id of FREE_SCENE_IDS) {
      expect(FREE_SCENES[id]).toBeDefined();
      expect(en.scenes[id].title.length).toBeGreaterThan(2);
    }
  });
});

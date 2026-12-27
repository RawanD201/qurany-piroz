import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import type { LocaleBundle } from '../src/content/i18n';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

const RANGES: Array<[number, number, number]> = [
  [2, 125, 127],
  [3, 96, 97],
  [5, 97, 97],
  [14, 37, 37],
  [105, 1, 5],
  [106, 1, 4],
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

  it('Surah Al-Fil is present verbatim (Pickthall and Tanzil Uthmani)', () => {
    const fil = getVerses('105:1-5');
    expect(fil.map((v) => v.translation)).toEqual([
      'Hast thou not seen how thy Lord dealt with the owners of the Elephant?',
      'Did He not bring their stratagem to naught,',
      'And send against them swarms of flying creatures,',
      'Which pelted them with stones of baked clay,',
      'And made them like green crops devoured (by cattle)?',
    ]);
    // Compared letter by letter (editors may reorder combining marks such as shadda and fatha).
    const letters = (x: string) =>
      x
        .normalize('NFC')
        .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
        .replace(/\u0671/g, '\u0627');
    expect(letters(fil[0].arabic)).toContain(letters('بأصحب الفيل'));
    expect(letters(fil[2].arabic)).toContain(letters('طيرا أبابيل'));
    expect(letters(fil[3].arabic)).toContain(letters('بحجارة من سجيل'));
    expect(letters(fil[4].arabic)).toContain(letters('كعصف مأكول'));
  });

  it('keeps the basmala out of verse 1 and stores it once', () => {
    const basmala = (arabic.meta as { basmala?: string }).basmala ?? '';
    expect(basmala.length).toBeGreaterThan(10);
    for (const key of ['105:1', '106:1']) {
      const text = (arabic.verses as Record<string, string>)[key];
      expect(text.startsWith(basmala), key).toBe(false);
      expect(text.startsWith('بِسْمِ'), key).toBe(false);
    }
    expect(getVerses('105:1')[0].arabic.startsWith('أَلَمْ تَرَ')).toBe(true);
  });
});

describe('narrative content', () => {
  it('every chapter has text, matching narration timings and resolvable references', () => {
    expect(CHAPTERS.length).toBe(7);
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

  it('follows the order of the surah: the army, the birds, the stones, then the aftermath', () => {
    const ids = CHAPTERS.map((c) => c.id);
    expect(ids).toEqual(['the-house', 'the-army', 'the-advance', 'the-birds', 'the-stones', 'the-aftermath', 'reflection']);
    const verseOf = (id: string) => {
      const e = CHAPTERS.find((c) => c.id === id)?.events.find((x) => x.type === 'keyVerse' && x.ref);
      return e && e.type === 'keyVerse' ? e.ref : null;
    };
    expect(verseOf('the-advance')).toBe('105:2');
    expect(verseOf('the-birds')).toBe('105:3');
    expect(verseOf('the-stones')).toBe('105:4');
    expect(verseOf('the-aftermath')).toBe('105:5');
    expect(CHAPTERS.find((c) => c.id === 'the-birds')?.events.some((e) => e.type === 'event')).toBe(true);
    expect(CHAPTERS.find((c) => c.id === 'the-aftermath')?.initial.world).toBe('aftermath');
  });

  it('every verse of Surah Al-Fil is cited by the guided account', () => {
    const cited = new Set(CHAPTERS.flatMap((c) => c.refs.flatMap((r) => refKeys(r))));
    for (let a = 1; a <= 5; a++) expect(cited.has(`105:${a}`), `105:${a}`).toBe(true);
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

  it('the traditional account (Abraha, dates, names, places) is never presented as the Quran', () => {
    const all: Array<{ where: string; kind: Classification | 'narration' | 'ui'; text: string }> = [];
    for (const h of HOTSPOTS) for (const s of en.hotspots[h.id].statements) all.push({ where: h.id, kind: s.kind, text: s.text });
    for (const ch of CHAPTERS) for (const n of en.chapters[ch.id].narration) all.push({ where: ch.id, kind: 'narration', text: n });
    for (const [k, v] of Object.entries(en.ui)) all.push({ where: k, kind: 'ui', text: v });
    const mentions = all.filter((x) => /\bAbraha\b|Year of the Elephant|Mahmud|Mughammis|Muhassir|\b570\b/.test(x.text));
    expect(mentions.length).toBeGreaterThan(5);
    for (const m of mentions) {
      expect(m.kind, `${m.where}: must not be presented as a Quranic statement`).not.toBe('quran');
      if (m.kind === 'narration' || m.kind === 'ui' || m.kind === 'artistic') {
        expect(m.text, `${m.where}: must be qualified as tradition`).toMatch(/tradition|later|historical|accounts|reports|sources|not part of the Quranic text|No figure/i);
      }
    }
  });

  // The same rule in Kurdish and Arabic: Abraha (ئەبرەهە / أبرهة), the Year of the Elephant
  // (ساڵی فیل / عام الفيل), Mahmud, al-Mughammis, Muhassir and 570 (٥٧٠) are always tradition.
  const LOCALE_RULES: Array<[LocaleBundle, RegExp, RegExp]> = [
    [
      ckb,
      /ئەبرەهە|ساڵی فیل|مەحموود|موغەممیس|موحەسسیر|٥٧٠|570/,
      /نەریت|دواتر|مێژوو|گێڕانەوە|ڕاپۆرت|سەرچاوە|بەشێک نییە لە دەقی قورئان|هیچ وێنەیەک/,
    ],
    [
      ar,
      /أبرهة|عام الفيل|محمود|المغم[ّ]?س|محس[ِّ]*ر|٥٧٠|570/,
      /تقليدي|لاحق|تاريخي|الروايات|الأخبار|أخبار|المصادر|المؤرخ|ليس جزءًا من نص القرآن|لا يمثّل/,
    ],
  ];
  it.each(LOCALE_RULES)('the traditional account is never presented as the Quran (%#: ckb, ar)', (bundle, mentionRe, qualifierRe) => {
    const all: Array<{ where: string; kind: Classification | 'narration' | 'ui'; text: string }> = [];
    for (const h of HOTSPOTS) for (const s of bundle.hotspots[h.id].statements) all.push({ where: h.id, kind: s.kind, text: s.text });
    for (const ch of CHAPTERS) for (const n of bundle.chapters[ch.id].narration) all.push({ where: ch.id, kind: 'narration', text: n });
    for (const [k, v] of Object.entries(bundle.ui)) all.push({ where: k, kind: 'ui', text: v });
    const mentions = all.filter((x) => mentionRe.test(x.text));
    // At least as many mentions as in English: nothing was silently dropped.
    const enCount = [
      ...HOTSPOTS.flatMap((h) => en.hotspots[h.id].statements.map((s) => s.text)),
      ...CHAPTERS.flatMap((ch) => en.chapters[ch.id].narration),
      ...Object.values(en.ui),
    ].filter((t) => /\bAbraha\b|Year of the Elephant|Mahmud|Mughammis|Muhassir|\b570\b/.test(t)).length;
    expect(mentions.length, bundle.code).toBeGreaterThanOrEqual(enCount);
    for (const m of mentions) {
      expect(m.kind, `${bundle.code} ${m.where}: must not be presented as a Quranic statement`).not.toBe('quran');
      if (m.kind === 'narration' || m.kind === 'ui' || m.kind === 'artistic') {
        expect(m.text, `${bundle.code} ${m.where}: must be qualified as tradition`).toMatch(qualifierRe);
      }
    }
  });

  it('uncertain details are labelled (numbers, species, the stones)', () => {
    const text = (id: keyof typeof en.hotspots) => en.hotspots[id].statements.map((s) => `${s.kind}: ${s.text}`).join('\n');
    expect(text('army')).toMatch(/artistic: .*number/i);
    expect(text('elephant')).toMatch(/tradition: .*differ/i);
    expect(text('birds')).toMatch(/kind is not known/);
    expect(text('stones')).toMatch(/artistic: .*not a reconstruction/);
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

import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** References written in prose, e.g. "18:22", "18:23–24" or "18:9-12". */
function refsInText(text: string): string[] {
  return [...text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)].map((m) => (m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`));
}

/** Arabic letters only: harakat, Quranic marks and tatweel removed, alef wasla as alef. */
function letters(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/\u0671/g, '\u0627')
    .replace(/\s+/g, ' ')
    .trim();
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

/** Every piece of English text the experience can show (with where it comes from). */
function allText(): Array<{ where: string; kind: Classification | 'narration' | 'ui' | 'summary'; text: string }> {
  const out: Array<{ where: string; kind: Classification | 'narration' | 'ui' | 'summary'; text: string }> = [];
  for (const h of HOTSPOTS) {
    const info = en.hotspots[h.id];
    out.push({ where: `${h.id}.title`, kind: 'summary', text: info.title }, { where: `${h.id}.summary`, kind: 'summary', text: info.summary }, { where: `${h.id}.role`, kind: 'summary', text: info.role });
    for (const s of info.statements) out.push({ where: h.id, kind: s.kind, text: s.text });
  }
  for (const ch of CHAPTERS) for (const n of en.chapters[ch.id].narration) out.push({ where: ch.id, kind: 'narration', text: n });
  for (const [k, v] of Object.entries(en.ui)) out.push({ where: k, kind: 'ui', text: v });
  return out;
}

describe('Quran data', () => {
  it('bundles exactly Al-Kahf 18:9–26, with Arabic text and a translation for every verse', () => {
    expect(allVerseKeys()).toEqual(Array.from({ length: 18 }, (_, i) => `18:${9 + i}`));
    for (const v of getVerses('18:9-26')) {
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
    expect(getVerses('18:25')[0].translation).toContain('three hundred years and add nine');
    expect(getVerses('18:26')[0].translation).toContain('Allah is Best Aware how long they tarried');
    expect(getVerses('18:22')[0].translation).toContain('My Lord is Best Aware of their number');
    expect(getVerses('18:17')[0].translation).toContain('move away from their cave to the right');
    expect(getVerses('18:18')[0].translation).toContain('their dog stretching out his paws on the threshold');
    expect(getVerses('18:19')[0].translation).toContain('a day or some part of a day');
    // "thalātha mi'atin sinīna wazdādū tis'ā" — three hundred years, and they added nine.
    // Letters only (diacritics removed): "thalātha mi'atin sinīna wazdādū tis'ā"; "aṣḥāb al-kahf wa-l-raqīm".
    expect(letters(getVerses('18:25')[0].arabic)).toContain('ثلث مائة سنين وازدادوا تسعا');
    expect(letters(getVerses('18:9')[0].arabic)).toContain('أصحب الكهف والرقيم');
  });
});

describe('narrative content', () => {
  it('has the six chapters of the brief, in order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['faith', 'retreat', 'sleep', 'time', 'awakening', 'made-known']);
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

  it('the chapters cover the passage, with the focus verses of the brief', () => {
    const covered = new Set(CHAPTERS.flatMap((c) => c.refs.flatMap((r) => refKeys(r))));
    for (const key of ['18:10', '18:13', '18:14', '18:15', '18:16', '18:17', '18:18', '18:19', '18:20', '18:21', '18:22', '18:25', '18:26']) {
      expect(covered.has(key), key).toBe(true);
    }
  });

  it('narration references point at bundled verses', () => {
    for (const ch of CHAPTERS) for (const line of en.chapters[ch.id].narration) for (const ref of refsInText(line)) expect(isRefAvailable(ref), `${ch.id}: ${ref}`).toBe(true);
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

  it('the time-lapse reaches exactly the stated 309 years, and waking follows it', () => {
    const time = CHAPTERS.find((c) => c.id === 'time');
    const last = time?.events.filter((e) => e.type === 'time').pop();
    expect(last && last.type === 'time' ? last.to / 365.2422 : 0).toBeCloseTo(309, 3);
    const waking = CHAPTERS.find((c) => c.id === 'awakening');
    expect((waking?.initial.days ?? 0) / 365.2422).toBeGreaterThanOrEqual(309);
    expect(time?.initial.compare).toBe(true);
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

  it('the quoted claims about their number and the duration are verbatim', () => {
    const v22 = translationOf(['18:22']);
    for (const k of ['claims.0', 'claims.1', 'claims.2', 'claims.3'] as const) for (const q of quotesInText(en.ui[k])) expect(v22).toContain(q);
    const v19 = translationOf(['18:19']);
    for (const q of quotesInText(en.ui['timeline.note'])) expect(v19 + translationOf(['18:25', '18:26'])).toContain(q);
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('18:9-12')).toEqual({ surah: 18, from: 9, to: 12 });
    expect(() => parseRef('18:12-9')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

describe('accuracy safeguards', () => {
  it('never presents a number of companions as certain', () => {
    // Number words next to the young men only appear inside the reported claims of 18:22.
    const re = /\b(three|five|seven|3|5|7)\s+(young men|youths|sleepers|companions|of them)\b|\bthey were (three|five|seven)\b/i;
    for (const x of allText()) {
      // "the Seven Sleepers" is the name of a later legend (checked separately below).
      if (!re.test(x.text.replace(/Seven Sleepers/g, 'the Sleepers'))) continue;
      const isClaim = /18:22|claims|“\(Some\) will say/.test(x.where + x.text) || x.where.startsWith('claims.');
      expect(isClaim, `${x.where}: ${x.text}`).toBe(true);
    }
  });

  it('does not invent names, dates or identities', () => {
    const banned = /Yamlikha|Tamlikha|Maximian|Maximilian|Malchus|Martinian|Dionysius|Constantine|Serapion|Decius|Daqyanus|Theodosius|Qitmir|Kitmir|\b(2|3)\d\d\s*(AD|CE|BC)\b/i;
    for (const x of allText()) expect(banned.test(x.text), `${x.where}: ${x.text}`).toBe(false);
  });

  it('names proposed sites only as later, unconfirmed identifications', () => {
    const mentions = allText().filter((x) => /Ephesus|Amman|al-Rajib|Tarsus|Seven Sleepers/.test(x.text));
    expect(mentions.length).toBeGreaterThan(0);
    for (const m of mentions) {
      expect(m.kind, `${m.where}: must not be presented as a Quranic statement or narration`).not.toBe('quran');
      expect(m.kind).not.toBe('narration');
      expect(m.text, `${m.where}: must be qualified`).toMatch(/not|later|tradition|legend|proposed|propos/i);
    }
  });

  it('labels the light near the sleepers as artistic, and the time-lapse as a visualisation', () => {
    const sleepers = en.hotspots.sleepers.statements;
    expect(sleepers.some((s) => s.kind === 'artistic' && /light/i.test(s.text) && /does not say/i.test(s.text))).toBe(true);
    const timeline = en.hotspots.timeline.statements;
    expect(timeline.some((s) => s.kind === 'artistic' && /not a scientific reconstruction/i.test(s.text))).toBe(true);
    expect(en.ui['timeline.artistic']).toMatch(/artistic/i);
  });
});

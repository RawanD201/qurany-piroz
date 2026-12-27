import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import { allVerseKeys, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** The parable (18:32–44) with the verses just before and after it for context. */
const RANGE: [number, number, number] = [18, 28, 46];

/** References written in prose, e.g. "18:42", "18:37–41" or "18:32-33". */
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
  it('bundles exactly Al-Kahf 18:28–46, with Arabic text and a translation for every verse', () => {
    const [s, a, b] = RANGE;
    expect(allVerseKeys().length).toBe(b - a + 1);
    const verses = getVerses(`${s}:${a}-${b}`);
    expect(verses.length).toBe(b - a + 1);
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

  it('key verses of the parable are present verbatim', () => {
    expect(getVerses('18:32')[0].translation).toContain('two gardens of grapes');
    expect(getVerses('18:32')[0].translation).toContain('surrounded both with date-palms');
    expect(getVerses('18:33')[0].translation).toContain('We caused a river to gush forth therein');
    expect(getVerses('18:39')[0].translation).toContain('That which Allah willeth (will come to pass)! There is no strength save in Allah!');
    expect(getVerses('18:42')[0].translation).toContain('it was all ruined on its trellises');
    // Compared in NFC: the order of stacked marks (e.g. shadda + fatha) may differ in typed text.
    const ar = (ref: string) => getVerses(ref)[0].arabic.normalize('NFC');
    const nfc = (s: string) => s.normalize('NFC');
    // "jannatayni min a'nābin" (two gardens of grapes) and "khāwiyatun 'alā 'urūshihā" (fallen on its trellises).
    expect(ar('18:32')).toContain(nfc('جَنَّتَيْنِ مِنْ أَعْنَٰبٍ'));
    expect(ar('18:42')).toContain(nfc('خَاوِيَةٌ عَلَىٰ عُرُوشِهَا'));
    // "mā shā'a Allāh, lā quwwata illā billāh".
    expect(ar('18:39')).toContain(nfc('مَا شَآءَ ٱللَّهُ لَا قُوَّةَ إِلَّا بِٱللَّهِ'));
  });
});

describe('narrative content', () => {
  it('has the five stages, each with text, matching narration timings and resolvable references', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['two-gardens', 'wealth-and-pride', 'the-conversation', 'the-destruction', 'reflection']);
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
      expect(shotTime, `${ch.id}: shots must cover the chapter`).toBeGreaterThanOrEqual(ch.duration);
      for (let i = 1; i < ch.narrationTimes.length; i++) expect(ch.narrationTimes[i]).toBeGreaterThan(ch.narrationTimes[i - 1]);
      expect(ch.narrationTimes[ch.narrationTimes.length - 1]).toBeLessThan(ch.duration);
    }
  });

  it('the stages follow the order of the passage (18:32–33, 34–36, 37–41, 42–43, 44–46)', () => {
    const firstAyah = CHAPTERS.map((c) => Math.min(...c.refs.map((r) => parseRef(r).from)));
    expect(firstAyah[0]).toBe(32);
    expect(firstAyah[1]).toBe(34);
    expect(firstAyah[2]).toBe(37);
    expect(firstAyah[4]).toBeLessThanOrEqual(44);
    const destruction = CHAPTERS[3];
    expect(destruction.refs.some((r) => refKeys(r).includes('18:42'))).toBe(true);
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

  it('dialogue cards show the right speaker for the verses the Quran attributes to each man', () => {
    const speakers = new Map<string, string>();
    for (const ch of CHAPTERS) for (const e of ch.events) if (e.type === 'keyVerse' && e.ref && e.speaker) speakers.set(e.ref, e.speaker);
    // The owner speaks in 18:34–36 (and his regret in 18:42); the companion replies in 18:37–41.
    for (const ref of ['18:34', '18:35', '18:36']) expect(speakers.get(ref), ref).toBe('owner');
    for (const ref of ['18:37', '18:38', '18:39', '18:40', '18:41']) expect(speakers.get(ref), ref).toBe('companion');
    expect(speakers.get('18:42')).toBe('owner');
    // Narrative verses carry no speaker.
    for (const ref of ['18:32', '18:33', '18:43', '18:44', '18:45', '18:46']) expect(speakers.has(ref), ref).toBe(false);
  });

  it('the destruction is gradual and ends with the gardens ruined, revealed by morning', () => {
    const d = CHAPTERS[3];
    const ruinEvents = d.events.filter((e) => e.type === 'ruin');
    expect(ruinEvents.length).toBeGreaterThan(1);
    for (const e of ruinEvents) if (e.type === 'ruin') expect(e.seconds).toBeGreaterThanOrEqual(10);
    const last = ruinEvents[ruinEvents.length - 1];
    expect(last.type === 'ruin' && last.value).toBe(1);
    expect(d.events.some((e) => e.type === 'timeOfDay' && (e.name === 'dawn' || e.name === 'overcast'))).toBe(true);
    expect(CHAPTERS[4].initial.ruin).toBe(1);
    // The companion and the labourers are gone; the owner is alone (18:43).
    expect(CHAPTERS[4].initial.companion).toBeNull();
    expect(CHAPTERS[4].initial.workers).toBe(false);
  });
});

describe('information panels', () => {
  const KINDS: Classification[] = ['quran', 'interpretation', 'artistic'];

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

  it('no names, place or period are given to the two men', () => {
    const all: string[] = [];
    for (const h of HOTSPOTS) for (const s of en.hotspots[h.id].statements) all.push(s.text);
    for (const ch of CHAPTERS) all.push(...en.chapters[ch.id].narration);
    all.push(...Object.values(en.ui));
    const text = all.join('\n');
    // Names that some later reports attach to the two men must not appear.
    expect(text).not.toMatch(/Yahudh|Qutrus|Qurtus|Tamlikh|Fatrus|Bani Isra/i);
    // Statements about their identity are interpretation, and say the reports are not established.
    const ids = en.hotspots.identities.statements.filter((s) => s.kind === 'interpretation').map((s) => s.text).join(' ');
    expect(ids).toMatch(/not established/);
  });

  it('the ruin mechanism is never presented as Quranic fact', () => {
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind === 'quran') expect(st.text, h.id).not.toMatch(/dried|ran dry|drought|lightning/i);
      }
    }
    expect(en.hotspots.lostWater.statements.some((s) => s.kind === 'artistic' && /not a statement of how/.test(s.text))).toBe(true);
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('18:37-41')).toEqual({ surah: 18, from: 37, to: 41 });
    expect(() => parseRef('18:41-37')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

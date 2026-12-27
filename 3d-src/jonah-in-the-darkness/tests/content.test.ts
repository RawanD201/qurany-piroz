import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import simple from '../src/content/quran/data/quran-simple.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { en } from '../src/content/locales/en';
import {
  SUPPLICATION,
  allVerseKeys,
  formatRef,
  getVerses,
  isRefAvailable,
  parseRef,
  quranComUrl,
  refKeys,
  simpleVerse,
  supplicationTranslation,
} from '../src/content/quran/quran';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** The passages the experience is built on (and two that name Yunus among the prophets). */
const RANGES: Array<[number, number, number]> = [
  [4, 163, 163],
  [6, 86, 86],
  [10, 98, 98],
  [21, 87, 88],
  [37, 139, 148],
  [68, 48, 50],
];

/** References written in prose, e.g. "21:87", "37:143–144" or "68:49-50". */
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

/** Letters only: removes harakat and Quranic marks, normalises alef forms (for comparing scripts). */
function skeleton(s: string): string {
  return s
    .normalize('NFC')
    // The Uthmani script writes some long vowels with a superscript alef; the Simple script with a full alef.
    .replace(/ٰ/g, 'ا')
    .replace(/[ؐ-ًؚ-ٟۖ-ۭـ]/g, '')
    .replace(/[ٱآأإ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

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

  it('keeps the Tanzil copyright notices and source information', () => {
    expect(arabic.meta.notice).toContain('Tanzil Quran Text (Uthmani');
    expect(arabic.meta.notice).toContain('CHANGING IT IS NOT ALLOWED');
    expect(simple.meta.notice).toContain('Tanzil Quran Text (Simple');
    expect(arabic.meta.sourceUrl).toBe('https://tanzil.net');
    expect(pickthall.meta.translator).toContain('Pickthall');
  });

  it('key verses are present verbatim', () => {
    expect(getVerses('37:142')[0].translation).toBe('And the fish swallowed him while he was blameworthy;');
    expect(getVerses('21:88')[0].translation).toBe('Then we heard his prayer and saved him from the anguish. Thus we save believers.');
    // Compared in Unicode NFC: the data stores some marks in a different (equivalent) order.
    const has = (key: string, text: string) => expect(getVerses(key)[0].arabic.normalize('NFC')).toContain(text.normalize('NFC'));
    has('37:140', 'ٱلْفُلْكِ ٱلْمَشْحُونِ');
    has('21:87', 'فِى ٱلظُّلُمَٰتِ');
    has('37:146', 'يَقْطِينٍ');
  });

  it('formats references and links', () => {
    expect(formatRef('37:139-148')).toBe('As-Saffat 37:139–148');
    expect(formatRef('21:87')).toBe("Al-Anbiya' 21:87");
    expect(quranComUrl('21:87-88')).toBe('https://quran.com/21/87-88');
    expect(quranComUrl('68:48')).toBe('https://quran.com/68/48');
  });
});

describe('the supplication (21:87)', () => {
  it('is taken verbatim from the Tanzil Simple text of the verse', () => {
    const verse = simpleVerse('21:87') as string;
    expect(verse).toBeTruthy();
    // In the verse the first word carries a shadda (أَن لَّا); standing alone it is لَا — the only change.
    const inVerse = SUPPLICATION.arabic.replace(/^\u0644\u064E\u0627/, '\u0644\u0651\u064E\u0627');
    expect(inVerse).not.toBe(SUPPLICATION.arabic);
    expect(verse.endsWith(inVerse)).toBe(true);
  });

  it('is the text given for the experience (identical after Unicode normalisation)', () => {
    expect(SUPPLICATION.arabic.normalize('NFC')).toBe('لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ'.normalize('NFC'));
  });

  it('has the same letters as the Uthmani verse', () => {
    const uthmani = getVerses('21:87')[0].arabic;
    expect(skeleton(uthmani).endsWith(skeleton(SUPPLICATION.arabic))).toBe(true);
  });

  it('the word-by-word list covers the whole supplication in order', () => {
    expect(SUPPLICATION.words.map((w) => w.arabic).join(' ')).toBe(SUPPLICATION.arabic);
    for (const w of SUPPLICATION.words) {
      expect(w.meaning.length).toBeGreaterThan(3);
      expect(w.transliteration.length).toBeGreaterThan(2);
    }
  });

  it("uses Pickthall's own words for the translation", () => {
    const tr = supplicationTranslation();
    expect(tr).toBe('There is no Allah save Thee. Be Thou Glorified! Lo! I have been a wrong-doer.');
    expect(getVerses('21:87')[0].translation).toContain(tr);
  });
});

describe('narrative content', () => {
  it('has the seven stages in the order of the account', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['departure', 'the-ship', 'the-great-fish', 'threefold-darkness', 'the-supplication', 'deliverance', 'reflection']);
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

  it('the supplication is shown in its chapter, and the deliverance is staged at dawn on the shore', () => {
    const supp = CHAPTERS.find((c) => c.id === 'the-supplication');
    expect(supp?.events.some((e) => e.type === 'supplication' && e.stage === 'arabic')).toBe(true);
    expect(supp?.events.some((e) => e.type === 'supplication' && e.stage === 'full')).toBe(true);
    expect(supp?.refs).toContain('21:87');
    const deliver = CHAPTERS.find((c) => c.id === 'deliverance');
    expect(deliver?.events.some((e) => e.type === 'timeOfDay' && e.name === 'dawn')).toBe(true);
    expect(deliver?.initial.scene).toBe('deliverance');
    const dark = CHAPTERS.find((c) => c.id === 'threefold-darkness');
    const captions = dark?.events.flatMap((e) => (e.type === 'caption' && e.id ? [e.id] : []));
    expect(captions).toEqual(['darkness-belly', 'darkness-sea', 'darkness-night']);
  });

  it('every primary passage is cited somewhere in the guided account', () => {
    const cited = new Set(CHAPTERS.flatMap((c) => c.refs.flatMap((r) => refKeys(r))));
    for (const k of ['21:87', '21:88', '37:139', '37:142', '37:145', '37:146', '37:147', '37:148', '10:98', '68:48', '68:49', '68:50']) {
      expect(cited.has(k), k).toBe(true);
    }
  });

  it('labels the threefold darkness as an interpretation, not a statement of the verse', () => {
    const lines = en.chapters['threefold-darkness'].narration.join(' ');
    expect(lines).toMatch(/does not list three/);
    for (const id of ['darkness-belly', 'darkness-sea', 'darkness-night'] as const) expect(en.captions[id].note).toMatch(/interpretation|commentators/i);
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

  it('includes the required interactive objects', () => {
    const ids = HOTSPOTS.map((h) => h.id);
    for (const id of ['ship', 'fish', 'light', 'supplication', 'shore'] as const) expect(ids).toContain(id);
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

  it('the light is labelled as a symbol, never as a description from the Quran', () => {
    const light = en.hotspots.light;
    const artistic = light.statements.filter((s) => s.kind === 'artistic').map((s) => s.text).join(' ');
    expect(artistic).toMatch(/symbol/);
    expect(artistic).toMatch(/not a description of how he looked/);
    expect(artistic).toMatch(/does not say that Yunus gave off light/);
    expect(en.ui['hud.symbol']).toMatch(/symbol/);
    expect(en.ui['intro.notice2']).toMatch(/symbol/);
  });

  it('the whale-like form, the storm, Nineveh and the three days are never stated as Quranic', () => {
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind !== 'quran') continue;
        expect(st.text, `${h.id}`).not.toMatch(/whale|storm|Nineveh|three days|Tarshish|Joppa/i);
      }
    }
  });

  it('the hadith about the supplication is labelled as tradition with its source', () => {
    const hadith = en.hotspots.supplication.statements.find((s) => /Tirmidhi/.test(s.text));
    expect(hadith?.kind).toBe('tradition');
    expect(hadith?.text).toMatch(/3505/);
    expect(hadith?.text).toMatch(/not a verse of the Quran/);
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('parses references strictly', () => {
    expect(parseRef('37:139-148')).toEqual({ surah: 37, from: 139, to: 148 });
    expect(() => parseRef('37:148-139')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

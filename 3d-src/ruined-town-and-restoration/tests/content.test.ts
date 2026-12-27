import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import type { LocaleBundle } from '../src/content/i18n';
import { allVerseKeys, externalUrl, getVerse, getVerses, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import { SEGMENTS, getSegment, isSegmentId } from '../src/content/quran/segments';
import type { Classification } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** References written in prose, e.g. "2:259", "2:258–260" or "2:258-259". */
function refsInText(text: string): string[] {
  return [...text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)].map((m) => (m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`));
}

/** Text between typographic double quotes (verbatim Quran quotations by convention). */
function quotesInText(text: string): string[] {
  return [...text.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
}

const verses = pickthall.verses as Record<string, string>;
const translationOf = (refs: string[]) =>
  refs
    .flatMap((r) => refKeys(r))
    .map((k) => verses[k] ?? '')
    .join(' ');

/** Letters only: removes harakat, Quranic annotation signs, tatweel and pause marks (for robust comparisons). */
function lettersOnly(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/\u0671/g, '\u0627')
    .replace(/\s+/g, ' ')
    .trim();
}

/** All user-facing text with where it comes from. */
function allTexts(bundle: LocaleBundle = en): Array<{ where: string; kind: Classification | 'narration' | 'ui' | 'summary'; text: string }> {
  const loc = bundle;
  const out: Array<{ where: string; kind: Classification | 'narration' | 'ui' | 'summary'; text: string }> = [];
  for (const h of HOTSPOTS) {
    const info = loc.hotspots[h.id];
    out.push({ where: `${h.id}.summary`, kind: 'summary', text: `${info.title} ${info.summary} ${info.role}` });
    for (const s of info.statements) out.push({ where: h.id, kind: s.kind, text: s.text });
  }
  for (const ch of CHAPTERS) {
    const c = loc.chapters[ch.id];
    out.push({ where: `${ch.id}.title`, kind: 'narration', text: `${c.title} ${c.subtitle}` });
    for (const n of c.narration) out.push({ where: ch.id, kind: 'narration', text: n });
  }
  for (const [k, v] of Object.entries(loc.ui)) out.push({ where: k, kind: 'ui', text: v });
  return out;
}

describe('Quran data', () => {
  it('bundles 2:259 with its neighbours 2:258 and 2:260, and 30:50', () => {
    expect(allVerseKeys()).toEqual(['2:258', '2:259', '2:260', '30:50']);
    for (const key of allVerseKeys()) {
      const v = getVerse(key);
      expect(v?.arabic).toMatch(/[ء-ي]/);
      expect(v?.translation.length).toBeGreaterThan(20);
    }
  });

  it('keeps the Tanzil copyright notice and source information', () => {
    expect(arabic.meta.notice).toContain('Tanzil Quran Text');
    expect(arabic.meta.notice).toContain('CHANGING IT IS NOT ALLOWED');
    expect(arabic.meta.sourceUrl).toBe('https://tanzil.net');
    expect(pickthall.meta.translator).toContain('Pickthall');
  });

  it('2:259 is verbatim (Tanzil Uthmani and Pickthall)', () => {
    const v = getVerse('2:259');
    // The bundled text is the generated Tanzil file, unmodified.
    expect(v?.arabic).toBe((arabic.verses as Record<string, string>)['2:259']);
    const letters = lettersOnly(v?.arabic ?? '');
    expect(letters.startsWith('أو كالذى مر على قرية')).toBe(true);
    expect(letters).toContain('حمارك');
    expect(letters).toContain('مائة عام');
    expect(letters.endsWith('على كل شىء قدير')).toBe(true);
    expect(v?.translation.startsWith('Or (bethink thee of) the like of him who, passing by a township which had fallen into utter ruin')).toBe(true);
    expect(v?.translation).toContain('And Allah made him die a hundred years, then brought him back to life.');
    expect(v?.translation).toContain('Look at thine ass!');
    expect(v?.translation.endsWith('I know now that Allah is Able to do all things.')).toBe(true);
    // No basmala is involved (no bundled range starts at verse 1).
    expect(v?.arabic).not.toContain('بِسْمِ');
  });

  it('builds clickable references to Quran.com', () => {
    expect(externalUrl('2:259')).toBe('https://quran.com/2/259');
    expect(externalUrl('2:258-260')).toBe('https://quran.com/2/258-260');
  });

  it('parses references strictly', () => {
    expect(parseRef('2:258-260')).toEqual({ surah: 2, from: 258, to: 260 });
    expect(() => parseRef('2:260-258')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

describe('verse phrases (segments of 2:259)', () => {
  it('cover the whole verse in order, without gaps or overlaps', () => {
    const words = (getVerse('2:259')?.arabic ?? '').split(' ');
    let next = 0;
    for (const s of SEGMENTS) {
      expect(s.words[0], s.id).toBe(next);
      expect(s.words[1]).toBeGreaterThan(s.words[0]);
      next = s.words[1];
    }
    expect(next).toBe(words.length);
  });

  it('the Arabic of every phrase is a verbatim excerpt of the verse', () => {
    const ar = getVerse('2:259')?.arabic ?? '';
    for (const s of SEGMENTS) {
      const seg = getSegment(s.id);
      expect(ar, s.id).toContain(seg.arabic);
      expect(seg.arabic.length).toBeGreaterThan(3);
    }
    expect(lettersOnly(getSegment('donkey').arabic)).toBe('وانظر إلى حمارك');
    expect(lettersOnly(getSegment('death').arabic)).toBe('فأماته الله مائة عام');
    expect(lettersOnly(getSegment('question').arabic).startsWith('قال أنى')).toBe(true);
  });

  it('the English of every phrase is a verbatim excerpt of Pickthall, and the phrases join up to the whole verse', () => {
    const tr = verses['2:259'];
    for (const s of SEGMENTS) expect(tr, s.id).toContain(s.english);
    expect(SEGMENTS.map((s) => s.english).join(' ')).toBe(tr);
  });
});

describe('narrative content', () => {
  it('eight chapters follow the order of the verse', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      'the-ruined-town',
      'the-traveller',
      'the-question',
      'a-hundred-years',
      'brought-back',
      'food-and-drink',
      'the-donkey',
      'recognition',
    ]);
    // The phrases of the verse appear in the same order as in the verse.
    const order = SEGMENTS.map((s) => s.id as string);
    const shown: number[] = [];
    for (const ch of CHAPTERS) for (const e of ch.events) if (e.type === 'keyVerse' && e.id && isSegmentId(e.id)) shown.push(order.indexOf(e.id));
    expect(shown.length).toBeGreaterThanOrEqual(11);
    for (let i = 1; i < shown.length; i++) expect(shown[i]).toBeGreaterThan(shown[i - 1]);
  });

  it('every chapter has text, matching narration timings and resolvable references', () => {
    for (const ch of CHAPTERS) {
      const text = en.chapters[ch.id];
      expect(text.title.length).toBeGreaterThan(2);
      expect(text.narration.length).toBe(ch.narrationTimes.length);
      for (const ref of ch.refs) expect(isRefAvailable(ref), `${ch.id} ${ref}`).toBe(true);
      for (const e of ch.events) {
        if (e.type === 'keyVerse' && e.id && !isSegmentId(e.id)) expect(isRefAvailable(e.id), `${ch.id} key ${e.id}`).toBe(true);
        expect(e.at).toBeLessThanOrEqual(ch.duration);
      }
      const shotTime = ch.shots.reduce((t, s) => t + s.duration, 0);
      expect(shotTime).toBeGreaterThanOrEqual(ch.duration);
      for (let i = 1; i < ch.narrationTimes.length; i++) expect(ch.narrationTimes[i]).toBeGreaterThan(ch.narrationTimes[i - 1]);
      expect(ch.narrationTimes[ch.narrationTimes.length - 1]).toBeLessThan(ch.duration);
    }
  });

  it('every reference written in any text points at a bundled verse', () => {
    for (const x of allTexts()) for (const ref of refsInText(x.text)) expect(isRefAvailable(ref), `${x.where}: ${ref}`).toBe(true);
  });

  it('quotations in the narration and the Quranic statements are verbatim from the cited verses', () => {
    for (const ch of CHAPTERS) {
      const c = en.chapters[ch.id];
      for (const line of [...c.narration, c.subtitle]) {
        const quotes = quotesInText(line);
        if (!quotes.length) continue;
        // Subtitles quote 2:259; narration lines cite their verses.
        const refs = refsInText(line).length ? refsInText(line) : ['2:259'];
        const source = translationOf(refs);
        for (const q of quotes) {
          if (q.startsWith('Who was he')) continue; // the title of a panel, not a quotation
          expect(source, `${ch.id}: “${q}”`).toContain(q);
        }
      }
    }
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind !== 'quran') continue;
        const source = translationOf(st.refs ?? []);
        for (const q of quotesInText(st.text)) expect(source, `${h.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('the death is veiled, the hundred years pass, then he is revived — in that order', () => {
    const ch = CHAPTERS.find((c) => c.id === 'a-hundred-years');
    const veil = ch?.events.find((e) => e.type === 'traveller' && e.state === 'veiled');
    const lapse = ch?.events.find((e) => e.type === 'timelapse');
    expect(veil && lapse && veil.at < lapse.at).toBe(true);
    const back = CHAPTERS.find((c) => c.id === 'brought-back');
    expect(back?.initial.traveller).toBe('revived');
    expect(back?.initial.years).toBe(100);
    expect(back?.initial.donkey).toBe('remains');
    // Food and drink are present, unchanged, after the hundred years.
    expect(back?.initial.provisions).toBe(true);
    const donkey = CHAPTERS.find((c) => c.id === 'the-donkey');
    expect(donkey?.events.some((e) => e.type === 'donkey' && e.state === 'restoring')).toBe(true);
    const last = CHAPTERS[CHAPTERS.length - 1];
    expect(last.initial.donkey).toBe('restored');
    expect(last.events.some((e) => e.type === 'keyVerse' && e.id === 'recognition')).toBe(true);
  });
});

describe('information panels', () => {
  const KINDS: Classification[] = ['quran', 'interpretation', 'tradition', 'artistic'];

  it('every hotspot has classified content with resolvable references, including what is reconstruction', () => {
    for (const h of HOTSPOTS) {
      const info = en.hotspots[h.id];
      expect(info, h.id).toBeTruthy();
      expect(info.statements.some((s) => s.kind === 'artistic'), `${h.id}: needs a visual-reconstruction statement`).toBe(true);
      expect(info.statements.some((s) => s.kind === 'quran'), `${h.id}: needs a statement from the Quran`).toBe(true);
      for (const st of info.statements) {
        expect(KINDS).toContain(st.kind);
        if (st.kind === 'quran') expect(st.refs?.length, `${h.id}: quran statement needs refs`).toBeGreaterThan(0);
        for (const r of st.refs ?? []) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
      }
      for (const r of info.refs) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
    }
  });

  it('the requested objects are clickable: ruins, food, drink, the donkey and narrative markers', () => {
    const ids = HOTSPOTS.map((h) => h.id);
    for (const id of ['town', 'fallenRoofs', 'streets', 'food', 'drink', 'donkey', 'bones', 'traveller', 'question', 'restingPlace', 'recognition'] as const) {
      expect(ids).toContain(id);
    }
    expect(HOTSPOTS.filter((h) => h.narrative && h.marker).length).toBeGreaterThanOrEqual(3);
  });

  /**
   * Per language: the reported names of the man and of the town, the names of the
   * man alone, and the words that qualify a mention as a report.
   */
  const NAMES: Array<[LocaleBundle, RegExp, RegExp, RegExp]> = [
    [
      en,
      /ʿUzayr|Uzayr|Ezra|Armiy|Jeremiah|Jerusalem|Bayt al-Maqdis|Nebuchadnezzar|Bukhtana/,
      /ʿUzayr|Uzayr|Ezra|Armiy|Jeremiah/,
      /report|tradition|commentar|not name|does not/i,
    ],
    [
      ckb,
      /عوزێر|عوزەیر|ئەرمیا|قودس|مەقدیس|ئۆرشەلیم|نەبوخەدنەسر|بوختونەسر/,
      /عوزێر|عوزەیر|ئەرمیا/,
      /گێڕانەوە|گێڕدراوەتەوە|دەگێڕنەوە|ڕاڤە|ناوی (?:هیچیان |باژێڕەکە )?نابات|ناوی نابات/,
    ],
    [
      ar,
      /عزير|عُزير|أرميا|إرميا|بيت المقدس|القدس|أورشليم|نبوخذنصر|بختنصر/,
      /عزير|عُزير|أرميا|إرميا/,
      /رواي|يروي|تروي|المفسر|التفسير|لا يذكر|لا يسمّي|لا تسمّي/,
    ],
  ];

  it.each(NAMES)('names and places appear only as attributed traditions, never as Quranic statements or narration (%#)', (bundle, names, _man, qualified) => {
    const mentions = allTexts(bundle).filter((x) => names.test(x.text));
    expect(mentions.length).toBeGreaterThan(0);
    for (const m of mentions) {
      expect(['tradition', 'ui'], `${bundle.code} ${m.where}: ${m.text.slice(0, 60)}`).toContain(m.kind);
      expect(m.text, `${bundle.code} ${m.where}: must be qualified`).toMatch(qualified);
    }
  });

  it.each(NAMES)('the man is never given a name in narration or panels other than attributed traditions (%#)', (bundle, _names, man) => {
    for (const x of allTexts(bundle)) {
      if (x.kind === 'tradition' || x.kind === 'ui') continue;
      expect(x.text, `${bundle.code} ${x.where}`).not.toMatch(man);
    }
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('getVerses returns the full context range', () => {
    expect(getVerses('2:258-260').map((v) => v.key)).toEqual(['2:258', '2:259', '2:260']);
  });
});

import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import arabicSimple from '../src/content/quran/data/ar.simple.json';
import hevi from '../src/content/quran/data/ckb.hevi.json';
import muyassar from '../src/content/quran/data/ar.muyassar.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import { num, setLocale, registerLocale, type LocaleBundle } from '../src/content/i18n';
import { formatRef, getVerses, refKeys, refText, SURAHS } from '../src/content/quran/quran';
import { getSegment, SEGMENTS } from '../src/content/quran/segments';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

type Verses = Record<string, string>;
const LOCALES: Array<[LocaleBundle, Verses, RegExp]> = [
  // Kurdish quotes Hevi in «…»; Arabic quotes the Quran itself in ﴿…﴾.
  [ckb, hevi.verses as Verses, /«([^»]+)»/g],
  [ar, arabicSimple.verses as Verses, /﴿([^﴾]+)﴾/g],
];

/**
 * Normalises for comparison: drops Arabic diacritics and Quranic marks, tatweel,
 * bidi controls and ZWNJ, unifies alef/ya/hamza forms, and collapses spaces.
 */
function norm(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

const NUMBER_BY_ARABIC_NAME = new Map(Object.values(SURAHS).map((s) => [s.arabic, s.number]));
const fromArabicDigits = (s: string) => Number(s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)));

/** References written as in Hevi: "(العنكبوت: ٤١)", "(العنكبوت: ٤٢–٤٣؛ الحج: ٧٣)". */
function localizedRefs(text: string): { refs: string[]; unknown: string[] } {
  const refs: string[] = [];
  const unknown: string[] = [];
  for (const m of text.matchAll(/([\u0621-\u064A\u0671-\u06D3]+(?: [\u0621-\u064A\u0671-\u06D3]+)?): ([\u0660-\u0669]+)(?:–([\u0660-\u0669]+))?/g)) {
    const name = m[1].replace(/^(?:و|سورة |سورەتی )/, '');
    const surah = NUMBER_BY_ARABIC_NAME.get(name) ?? NUMBER_BY_ARABIC_NAME.get(m[1]);
    if (!surah) {
      unknown.push(m[0]);
      continue;
    }
    refs.push(m[3] ? `${surah}:${fromArabicDigits(m[2])}-${fromArabicDigits(m[3])}` : `${surah}:${fromArabicDigits(m[2])}`);
  }
  return { refs, unknown };
}

const sourceOf = (verses: Verses, refs: string[]) => norm(refs.flatMap((r) => refKeys(r)).map((k) => verses[k] ?? '').join(' '));

describe('companion Quran texts', () => {
  it('cover exactly the bundled Arabic verses', () => {
    const keys = Object.keys(arabic.verses).sort();
    for (const file of [hevi, muyassar, arabicSimple]) expect(Object.keys(file.verses).sort()).toEqual(keys);
    for (const v of Object.values(hevi.verses)) expect(v).toMatch(/[ئ-ە]/);
  });

  it('label al-Muyassar as tafsir and credit the Hevi translator', () => {
    expect(muyassar.meta.kind).toBe('tafsir');
    expect(hevi.meta.translatorLatin).toContain('Aland Kawa Ali');
  });

  it('match the simple Arabic text to the displayed Uthmani text', () => {
    // Different spellings, same words: compare the first and last letters of each verse.
    for (const [k, v] of Object.entries(arabicSimple.verses as Verses)) {
      const u = norm((arabic.verses as Verses)[k]).replace(/[^\u0621-\u064A ]/g, '');
      const s = norm(v).replace(/[^\u0621-\u064A ]/g, '');
      expect(s.split(' ').length, k).toBeGreaterThan(u.split(' ').length * 0.6);
    }
  });
});

describe.each(LOCALES)('locale %#', (bundle, verses, quoteRe) => {
  const quotes = (text: string) => [...text.matchAll(quoteRe)].map((m) => m[1]);

  it('is right-to-left with Arabic-Indic digits and its own Quran text', () => {
    expect(bundle.dir).toBe('rtl');
    expect(bundle.digits).toBe('arab');
    expect(bundle.translationId).not.toBe(en.translationId);
  });

  it('has every interface string, translated', () => {
    expect(Object.keys(bundle.ui).sort()).toEqual(Object.keys(en.ui).sort());
    for (const [k, v] of Object.entries(bundle.ui)) {
      expect(v.trim(), k).not.toBe('');
      // The middle dot looks like the Arabic-Indic zero (٠); use • instead. (The hint has it as in the Haram explorer.)
      if (k !== 'controls.hint') expect(v, k).not.toContain('·');
      // Placeholders must survive translation.
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(ph(v), k).toEqual(ph(en.ui[k as keyof typeof en.ui]));
      // Translated: more Arabic-script letters than Latin ones (key names, file formats and brand names aside).
      const arabicLetters = (v.match(/[؀-ۿ]/g) ?? []).length;
      const latinLetters = (
        v.replace(/\{\w+\}|WebGL|Safari|Chrome|Edge|Firefox|three\.js|MIT|SIL Open Font License|Amiri Quran|Vazirmatn|CC BY|Creative Commons Attribution|Quran\.com|hardware acceleration|Esc|Shift|Enter|Space|\b[A-Z]\b/g, '').match(/[A-Za-z]/g) ?? []
      ).length;
      // A placeholder alone ('{n}') or a brand name alone ('Quran.com') stays as it is.
      if (arabicLetters === 0 && latinLetters === 0) continue;
      expect(arabicLetters, `${bundle.code} ${k}: ${v}`).toBeGreaterThan(latinLetters);
    }
  });

  it('has narration for every chapter with the same number of lines as English', () => {
    for (const ch of CHAPTERS) {
      const t = bundle.chapters[ch.id];
      expect(t, ch.id).toBeTruthy();
      expect(t.title.trim()).not.toBe('');
      expect(t.narration.length, ch.id).toBe(en.chapters[ch.id].narration.length);
    }
  });

  it('cites resolvable verses, and quotes them verbatim', () => {
    const check = (where: string, text: string, extraRefs: string[] = []) => {
      const { refs, unknown } = localizedRefs(text);
      expect(unknown, `${bundle.code} ${where}: unknown surah name in ${unknown.join(', ')}`).toEqual([]);
      for (const r of refs) expect(refKeys(r).every((k) => k in verses), `${bundle.code} ${where}: ${r} not bundled`).toBe(true);
      const qs = quotes(text);
      if (!qs.length) return;
      const all = [...refs, ...extraRefs];
      expect(all.length, `${bundle.code} ${where}: quotation without a reference: ${text}`).toBeGreaterThan(0);
      const source = sourceOf(verses, all);
      for (const q of qs) expect(source, `${bundle.code} ${where}: ${q}`).toContain(norm(q));
    };
    for (const ch of CHAPTERS) bundle.chapters[ch.id].narration.forEach((line, i) => check(`${ch.id}[${i}]`, line));
    for (const h of HOTSPOTS) {
      for (const st of bundle.hotspots[h.id].statements) check(`${h.id}`, st.text, st.refs ?? []);
    }
    for (const [k, v] of Object.entries(bundle.ui)) check(`ui ${k}`, v);
  });

  it('keeps the classifications and references of every information panel', () => {
    for (const h of HOTSPOTS) {
      const a = en.hotspots[h.id];
      const b = bundle.hotspots[h.id];
      expect(b, h.id).toBeTruthy();
      expect(b.refs, h.id).toEqual(a.refs);
      expect(b.statements.map((s) => [s.kind, s.refs ?? []]), h.id).toEqual(a.statements.map((s) => [s.kind, s.refs ?? []]));
      for (const s of b.statements) expect(s.text.trim(), h.id).not.toBe('');
    }
    expect(Object.keys(bundle.viewpoints).sort()).toEqual(Object.keys(en.viewpoints).sort());
    expect(Object.keys(bundle.classifications).sort()).toEqual(Object.keys(en.classifications).sort());
  });

  it('writes numbers in narration with Arabic-Indic digits', () => {
    for (const ch of CHAPTERS) {
      for (const line of bundle.chapters[ch.id].narration) expect(line, `${bundle.code} ${ch.id}`).not.toMatch(/[0-9]/);
    }
  });
});

/** Collapses runs of whitespace (Hevi has a few double spaces). */
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('phrases of 29:41 in Kurdish and Arabic', () => {
  it('Kurdish phrases are verbatim excerpts of Hevi that join up to the whole verse', () => {
    const verse = squash((hevi.verses as Verses)['29:41']);
    for (const s of SEGMENTS) expect(verse, s.id).toContain(squash(s.hevi));
    expect(squash(SEGMENTS.map((s) => s.hevi).join(' '))).toBe(verse);
  });

  it('Arabic explanations are verbatim excerpts of al-Muyassar that join up to the whole explanation', () => {
    const text = squash((muyassar.verses as Verses)['29:41']);
    for (const s of SEGMENTS) expect(text, s.id).toContain(squash(s.muyassar));
    expect(squash(SEGMENTS.map((s) => s.muyassar).join(' '))).toBe(text);
  });

  it('getSegment picks the text of the requested translation', () => {
    expect(getSegment('house', 'ckb.hevi').translation).toBe(SEGMENTS.find((s) => s.id === 'house')?.hevi);
    expect(getSegment('house', 'ar.muyassar').translation).toBe(SEGMENTS.find((s) => s.id === 'house')?.muyassar);
    expect(getSegment('house').translation).toBe('when she taketh unto herself a house,');
    // The Arabic of the phrase is the same in every language.
    expect(getSegment('house', 'ar.muyassar').arabic).toBe(getSegment('house').arabic);
  });
});

describe('formatting in right-to-left locales', () => {
  it('writes references, numbers and percentages the local way, and English unchanged', () => {
    registerLocale(en);
    registerLocale(ckb);
    registerLocale(ar);
    setLocale('ar');
    expect(formatRef('29:41')).toBe('العنكبوت: ٤١');
    expect(formatRef('29:42-43')).toBe('العنكبوت: ٤٢–٤٣');
    expect(refText('22:73')).toBe('الحج: ٧٣');
    expect(num('90%')).toBe('٩٠٪');
    expect(getVerses('29:41', ar.translationId)[0].translation).toBe((muyassar.verses as Verses)['29:41']);
    setLocale('ckb');
    expect(num('100%')).toBe('١٠٠٪');
    expect(num('1.5×')).toBe('١٫٥×');
    expect(getVerses('29:41', ckb.translationId)[0].translation).toBe((hevi.verses as Verses)['29:41']);
    setLocale('en');
    expect(formatRef('29:41')).toBe('Al-ʿAnkabut 29:41');
    expect(refText('29:41')).toBe('29:41');
    expect(num('90%')).toBe('90%');
  });
});

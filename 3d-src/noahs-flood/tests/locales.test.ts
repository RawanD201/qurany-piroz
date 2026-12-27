/**
 * Central Kurdish (ckb) and Arabic (ar) locales: complete, faithful to the
 * English structure, and quoting the Quran verbatim.
 *
 *  - ckb quotes the Hevi translation (ckb.hevi.json); 'quran' cues are verbatim
 *    excerpts of it, and «…» in any other text holds Hevi words of a cited verse.
 *  - ar quotes the Quran text itself (ar.simple.json, Tanzil simple spelling);
 *    'quran' cues are stretches of it, and ﴿…﴾ elsewhere holds Quran words.
 */
import { describe, expect, it } from 'vitest';
import arabicSimple from '../src/content/quran/ar.simple.json';
import hevi from '../src/content/quran/ckb.hevi.json';
import muyassar from '../src/content/quran/ar.muyassar.json';
import { QURAN_ARABIC } from '../src/content/quran/arabic';
import { SURAHS, translationSource } from '../src/content/quran';
import { CHAPTERS } from '../src/content/chapters';
import { OBJECTS } from '../src/content/objects';
import { bundle, setLocale, type LocaleBundle } from '../src/i18n';
import { content as en } from '../src/i18n/en/content';
import { ui as enUi } from '../src/i18n/en/ui';
import type { VerseKey } from '../src/core/types';
import { formatRange, formatRefList, formatVerseKey, sharesNextExplanation, verseLabel } from '../src/content/quran';

type Verses = Record<string, string>;
const LOCALES: Array<[string, LocaleBundle, Verses, RegExp]> = [
  ['ckb', bundle('ckb'), hevi.verses as Verses, /«([^»]+)»/g],
  ['ar', bundle('ar'), arabicSimple.verses as Verses, /﴿([^﴾]+)﴾/g],
];

/**
 * Normalises for comparison: drops Arabic diacritics and Quranic marks, tatweel,
 * bidi controls, ZWNJ and quotation marks, unifies alef/ya/hamza forms, and
 * collapses spaces.
 */
function norm(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[«»”“"]/g, '')
    .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

const NUMBER_BY_ARABIC_NAME = new Map(Object.values(SURAHS).map((s) => [s.nameAr, s.number]));
const fromArabicDigits = (s: string) => Number(s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)));

/** References written as "(هود: ٤٢)", "(هود: ٤٥–٤٧)" → verse keys. */
function localizedRefs(text: string): { keys: string[]; unknown: string[] } {
  const keys: string[] = [];
  const unknown: string[] = [];
  for (const m of text.matchAll(/([\u0621-\u064A\u0671-\u06D3]+): ([\u0660-\u0669]+)(?:\u2013([\u0660-\u0669]+))?/g)) {
    const name = m[1].replace(/^(?:و|سورة |سورەتی )/, '');
    const surah = NUMBER_BY_ARABIC_NAME.get(name) ?? NUMBER_BY_ARABIC_NAME.get(m[1]);
    if (!surah) {
      unknown.push(m[0]);
      continue;
    }
    const from = fromArabicDigits(m[2]);
    const to = m[3] ? fromArabicDigits(m[3]) : from;
    for (let a = from; a <= to; a++) keys.push(`${surah}:${a}`);
  }
  return { keys, unknown };
}

/** Every string in a nested object, with its path. */
function flatten(obj: unknown, path = ''): Array<[string, string]> {
  if (typeof obj === 'string') return [[path, obj]];
  if (Array.isArray(obj)) return obj.flatMap((v, i) => flatten(v, `${path}[${i}]`));
  if (obj && typeof obj === 'object') return Object.entries(obj).flatMap(([k, v]) => flatten(v, path ? `${path}.${k}` : k));
  return [];
}

describe('companion Quran texts', () => {
  it('cover exactly the bundled Arabic verses', () => {
    const keys = Object.keys(QURAN_ARABIC).sort();
    for (const file of [hevi, muyassar, arabicSimple]) expect(Object.keys(file.verses).sort()).toEqual(keys);
    for (const v of Object.values(hevi.verses)) expect(v).toMatch(/[ئ-ە]/);
  });

  it('label al-Muyassar as tafsir and credit the Hevi translator', () => {
    expect(muyassar.meta.kind).toBe('tafsir');
    expect(translationSource('ar').kind).toBe('tafsir');
    expect(translationSource('ckb').kind).toBe('translation');
    expect(hevi.meta.translatorLatin).toContain('Aland Kawa Ali');
  });

  it('localises references and groups repeated al-Muyassar explanations', () => {
    setLocale('ar');
    try {
      expect(formatVerseKey('11:44')).toBe('هود: ٤٤');
      expect(formatRange({ surah: 11, from: 25, to: 49 })).toBe('هود: ٢٥–٤٩');
      expect(formatRefList(['11:42', '11:43', '54:11'])).toBe('هود: ٤٢–٤٣؛ القمر: ١١');
      expect(verseLabel('11:44')).toBe('٤٤');
      // The last verse of every group shows the explanation.
      const keys = Object.keys(QURAN_ARABIC) as VerseKey[];
      expect(sharesNextExplanation(keys, keys.length - 1)).toBe(false);
    } finally {
      setLocale('en');
    }
    expect(formatRefList(['11:42', '11:43', '54:11'])).toBe('11:42–43; 54:11');
  });
});

describe.each(LOCALES)('locale %s', (code, b, verses, quoteRe) => {
  const quotes = (text: string) => [...text.matchAll(quoteRe)].map((m) => m[1]);
  const sourceOf = (keys: string[]) => norm(keys.map((k) => verses[k] ?? '').join(' '));

  it('is right-to-left with Arabic-Indic digits', () => {
    expect(b.dir).toBe('rtl');
    expect(b.digits).toBe('arab');
    expect(translationSource(code).lang).toBe(code);
  });

  it('has every interface string, translated', () => {
    const mine = new Map(flatten(b.ui));
    const english = flatten(enUi);
    expect([...mine.keys()].sort()).toEqual(english.map(([k]) => k).sort());
    for (const [k, enValue] of english) {
      const v = mine.get(k)!;
      if (enValue.trim() !== '') expect(v.trim(), k).not.toBe('');
      // The middle dot looks like the Arabic-Indic zero (٠); use • instead.
      expect(v, k).not.toContain('·');
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(ph(v), k).toEqual(ph(enValue));
      const withoutNames = v.replace(/WebGL 2|CC BY 3\.0|License 1\.1/g, '');
      expect(withoutNames, `${code} ${k}: Western digits`).not.toMatch(/[0-9]/);
      // Translated: more Arabic-script letters than Latin ones (keys, brands and licences aside).
      const rest = v.replace(/\{\w+\}|WebGL|tanzil\.net|api\.alquran\.cloud|api\.quran\.com|ar\.muyassar|Aland Kawa Ali Ahmad|SIL Open Font License|Amiri Quran|Vazirmatn|CC BY|Esc|Shift|Space|\b[A-Z]\b/g, '');
      const latin = (rest.match(/[A-Za-z]/g) ?? []).length;
      const arabic = (v.match(/[؀-ۿ]/g) ?? []).length;
      if (latin > 0) expect(arabic, `${code} ${k}: ${v}`).toBeGreaterThan(latin);
    }
  });

  it('has a title, subtitle and text for every chapter cue and object section', () => {
    for (const ch of CHAPTERS) {
      const t = b.content.chapters[ch.id];
      expect(t.title.trim(), ch.id).not.toBe('');
      expect(t.subtitle.trim(), ch.id).not.toBe('');
      expect(Object.keys(t.cues).sort(), ch.id).toEqual(Object.keys(en.chapters[ch.id].cues).sort());
      for (const cue of ch.cues) expect(t.cues[cue.key]?.trim() ?? '', `${ch.id}.${cue.key}`).not.toBe('');
    }
    for (const def of Object.values(OBJECTS)) {
      const t = b.content.objects[def.id];
      expect(t.name.trim(), def.id).not.toBe('');
      expect(Object.keys(t.sections).sort(), def.id).toEqual(Object.keys(en.objects[def.id].sections).sort());
    }
    expect(Object.keys(b.content.sourceKinds).sort()).toEqual(Object.keys(en.sourceKinds).sort());
  });

  /** All texts with the verse keys they are attached to. */
  const texts = (): Array<{ where: string; kind: string; text: string; refs: string[] }> => {
    const out: Array<{ where: string; kind: string; text: string; refs: string[] }> = [];
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) out.push({ where: `${ch.id}.${cue.key}`, kind: cue.kind, text: b.content.chapters[ch.id].cues[cue.key], refs: cue.refs });
      out.push({ where: `${ch.id}.title`, kind: 'title', text: b.content.chapters[ch.id].title + ' ' + b.content.chapters[ch.id].subtitle, refs: [] });
    }
    for (const def of Object.values(OBJECTS)) {
      for (const s of def.sections) out.push({ where: `${def.id}.${s.key}`, kind: s.kind, text: b.content.objects[def.id].sections[s.key], refs: s.refs });
    }
    for (const [k, v] of Object.entries(b.content.sourceKinds)) out.push({ where: `kind ${k}`, kind: 'label', text: v.label + ' ' + v.description, refs: [] });
    for (const [k, v] of flatten(b.ui)) out.push({ where: `ui ${k}`, kind: 'ui', text: v, refs: [] });
    return out;
  };

  it('shows the Quran text verbatim in every Quran cue and section', () => {
    for (const t of texts()) {
      if (t.kind !== 'quran') continue;
      expect(t.refs.length, t.where).toBeGreaterThan(0);
      expect(t.text, `${t.where}: the interface adds the quotation marks`).not.toMatch(code === 'ckb' ? /[«»]/ : /[﴿﴾]/);
      expect(norm(verses[t.refs[0]]), `${code} ${t.where} not found in ${t.refs[0]}`).toContain(norm(t.text));
    }
  });

  it('cites resolvable verses and quotes them verbatim elsewhere', () => {
    for (const t of texts()) {
      if (t.kind === 'quran') continue;
      const { keys, unknown } = localizedRefs(t.text);
      expect(unknown, `${code} ${t.where}: unknown surah name`).toEqual([]);
      for (const k of keys) expect(k in verses, `${code} ${t.where}: ${k} not bundled`).toBe(true);
      const qs = quotes(t.text);
      if (!qs.length) continue;
      const all = [...keys, ...t.refs];
      expect(all.length, `${code} ${t.where}: quotation without a reference`).toBeGreaterThan(0);
      for (const q of qs) expect(sourceOf(all), `${code} ${t.where}: ${q}`).toContain(norm(q));
    }
  });

  it('paraphrases Genesis instead of quoting it, and keeps the Bible label', () => {
    expect(b.content.sourceKinds.bible.label).toMatch(code === 'ckb' ? /کتێبی پیرۆز \(پەیدابوون\)/ : /الكتاب المقدس \(سفر التكوين\)/);
    for (const t of texts()) {
      if (t.kind !== 'bible') continue;
      // Names of things may be quoted (”…“ in Kurdish, «…» in Arabic); Genesis itself is not.
      expect(t.text, t.where).not.toMatch(code === 'ckb' ? /[«»﴿﴾"]/ : /[﴿﴾“”"]/);
      expect(t.text, t.where).not.toMatch(/[A-Za-z]/);
    }
  });

  it('writes numbers in narration and panels with Arabic-Indic digits and no middle dot', () => {
    for (const t of texts()) {
      if (t.kind === 'ui') continue;
      expect(t.text, `${code} ${t.where}`).not.toMatch(/[0-9]/);
      expect(t.text, `${code} ${t.where}`).not.toContain('·');
    }
  });
});

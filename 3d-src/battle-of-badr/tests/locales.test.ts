/**
 * Kurdish (ckb) and Arabic (ar) locales: complete, faithful in structure to
 * English, Quran excerpts verbatim, references resolvable, Arabic-Indic digits.
 */
import { describe, expect, it } from 'vitest';
import arabicSimple from '../src/content/quran/ar.simple.json';
import hevi from '../src/content/quran/ckb.hevi.json';
import muyassar from '../src/content/quran/ar.muyassar.json';
import { QURAN_ARABIC } from '../src/content/quran/arabic';
import { CHAPTERS } from '../src/content/chapters';
import { OBJECTS, REFLECTION } from '../src/content/objects';
import { SOURCE_ORDER } from '../src/content/sources';
import { SURAHS, formatRefList, formatVerseKey, keysInRange, sharesNextExplanation, translationSource } from '../src/content/quran';
import { setLocale, strings, type ContentStrings, type UiStrings } from '../src/i18n';
import { content as arContent } from '../src/i18n/ar/content';
import { ui as arUi } from '../src/i18n/ar/ui';
import { content as ckbContent } from '../src/i18n/ckb/content';
import { ui as ckbUi } from '../src/i18n/ckb/ui';
import { content as enContent } from '../src/i18n/en/content';
import { ui as enUi } from '../src/i18n/en/ui';

type Verses = Record<string, string>;

/**
 * Normalises for comparison: drops Arabic diacritics and Quranic marks, tatweel,
 * bidi controls and ZWNJ, quotation marks, unifies alef/ya/hamza forms, and collapses spaces.
 */
function norm(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\u00AB\u00BB\u201C\u201D]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

const NUMBER_BY_ARABIC_NAME = new Map(Object.values(SURAHS).map((s) => [s.nameAr, s.number]));
const fromArabicDigits = (s: string) => Number(s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)));

/** References written "(الأنفال: ٩)", "(آل عمران: ١٢٤–١٢٥؛ الأنفال: ٩)" (surah names may have two words). */
function localizedRefs(text: string): { refs: string[]; unknown: string[] } {
  const refs: string[] = [];
  const unknown: string[] = [];
  for (const m of text.matchAll(/((?:آل )?[ء-يٱ-ۓ]+): ([٠-٩]+)(?:–([٠-٩]+))?/g)) {
    const surah = NUMBER_BY_ARABIC_NAME.get(m[1]);
    if (!surah) {
      unknown.push(m[0]);
      continue;
    }
    const from = fromArabicDigits(m[2]);
    const to = m[3] ? fromArabicDigits(m[3]) : from;
    for (let a = from; a <= to; a++) refs.push(`${surah}:${a}`);
  }
  return { refs, unknown };
}

const sourceOf = (verses: Verses, refs: readonly string[]) => norm(refs.map((k) => verses[k] ?? '').join(' '));

interface Case {
  code: string;
  ui: UiStrings;
  content: ContentStrings;
  /** Text each 'quran' excerpt must come from (Hevi for Kurdish, the Quran for Arabic). */
  verses: Verses;
  /** Quotation marks around Quran text inside other text. */
  quote: RegExp;
}

const CASES: Case[] = [
  { code: 'ckb', ui: ckbUi, content: ckbContent, verses: hevi.verses as Verses, quote: /«([^»]+)»/g },
  { code: 'ar', ui: arUi, content: arContent, verses: arabicSimple.verses as Verses, quote: /﴿([^﴾]+)﴾/g },
];

/** Flattens a nested strings object into [path, value] pairs. */
function leaves(obj: unknown, path = ''): Array<[string, string]> {
  if (typeof obj === 'string') return [[path, obj]];
  if (Array.isArray(obj)) return obj.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (obj && typeof obj === 'object') return Object.entries(obj).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}

const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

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
    expect(translationSource('en').translator).toContain('Pickthall');
  });

  it('match the simple Arabic text to the displayed Uthmani text', () => {
    for (const [k, v] of Object.entries(arabicSimple.verses as Verses)) {
      const u = norm(QURAN_ARABIC[k]).replace(/[^ء-ي ]/g, '');
      const s = norm(v).replace(/[^ء-ي ]/g, '');
      expect(s.split(' ').length, k).toBeGreaterThan(u.split(' ').length * 0.6);
    }
  });

  it('shows a repeated al-Muyassar explanation once, after the last verse of its group', () => {
    for (const r of [{ surah: 3, from: 123, to: 127 }, { surah: 8, from: 5, to: 19 }, { surah: 8, from: 41, to: 48 }]) {
      const keys = keysInRange(r);
      let shown = 0;
      keys.forEach((_, i) => {
        if (!sharesNextExplanation(keys, i, 'ar')) shown++;
      });
      const distinct = new Set(keys.map((k) => muyassar.verses[k as keyof typeof muyassar.verses])).size;
      expect(shown).toBeGreaterThanOrEqual(distinct);
      expect(shown).toBeLessThanOrEqual(keys.length);
      // Hevi gives every verse its own text.
      expect(keys.filter((_, i) => sharesNextExplanation(keys, i, 'ckb')).length).toBe(0);
    }
  });
});

describe('localised references', () => {
  it('writes Arabic surah names and Arabic-Indic digits in Kurdish and Arabic', () => {
    setLocale('ckb');
    expect(formatVerseKey('8:9')).toBe('الأنفال: ٩');
    expect(formatRefList(['8:9', '8:10', '3:123'])).toBe('الأنفال: ٩–١٠؛ آل عمران: ١٢٣');
    expect(strings().dir).toBe('rtl');
    setLocale('ar');
    expect(formatVerseKey('54:45')).toBe('القمر: ٤٥');
    setLocale('en');
    expect(formatVerseKey('8:9')).toBe('Al-Anfal 8:9');
    expect(formatRefList(['8:9', '8:10', '3:123'])).toBe('8:9–10; 3:123');
  });
});

describe.each(CASES)('locale $code', ({ code, ui, content, verses, quote }) => {
  const quotes = (text: string) => [...text.matchAll(quote)].map((m) => m[1]);

  /** References in the text resolve, and any Quran quotation is verbatim from them (or from `extra`). */
  function checkText(where: string, text: string, extra: readonly string[] = []): void {
    const { refs, unknown } = localizedRefs(text);
    expect(unknown, `${code} ${where}: unknown surah name in ${unknown.join(', ')}`).toEqual([]);
    for (const r of refs) expect(r in verses, `${code} ${where}: ${r} not bundled`).toBe(true);
    const qs = quotes(text);
    if (!qs.length) return;
    const all = [...refs, ...extra];
    expect(all.length, `${code} ${where}: quotation without a reference`).toBeGreaterThan(0);
    const source = sourceOf(verses, all);
    for (const q of qs) expect(source, `${code} ${where}: ${q}`).toContain(norm(q));
  }

  it('has every interface string, translated, with the same placeholders', () => {
    const en = new Map(leaves(enUi));
    const mine = leaves(ui);
    expect(mine.map(([k]) => k).sort()).toEqual([...en.keys()].sort());
    for (const [k, v] of mine) {
      expect(v.trim(), k).not.toBe('');
      expect(v, `${code} ${k}: use • not ·`).not.toContain('·');
      expect(placeholders(v), k).toEqual(placeholders(en.get(k)!));
      if (k === 'hud.inspectKey') continue;
      const arabicLetters = (v.match(/[؀-ۿ]/g) ?? []).length;
      const latin = v.replace(/\{\w+\}|WebGL|Shift|Space|Esc|Amiri Quran|Vazirmatn|SIL Open Font License|CC BY|Creative Commons Attribution|tanzil\.net|quran\.com|sunnah\.com|api\.alquran\.cloud|api\.quran\.com|\b[A-Z]\b/g, '');
      const latinLetters = (latin.match(/[A-Za-z]/g) ?? []).length;
      expect(arabicLetters, `${code} ${k}: ${v}`).toBeGreaterThanOrEqual(latinLetters);
      if (latinLetters > 0) expect(arabicLetters, `${code} ${k}: ${v}`).toBeGreaterThan(latinLetters);
      checkText(`ui ${k}`, v);
    }
  });

  it('keeps English digits out of prose (keys, licences and URLs aside)', () => {
    const texts = [...leaves(ui), ...leaves(content)];
    for (const [k, v] of texts) {
      const stripped = v.replace(/WebGL 2|CC BY 3\.0|Attribution 3\.0|License 1\.1|api\.\S+|tanzil\.net|sunnah\.com/g, '');
      expect(stripped, `${code} ${k}`).not.toMatch(/[0-9]/);
      expect(v, `${code} ${k}: use • not ·`).not.toContain('·');
    }
  });

  it('has the same source-kind labels, chapters, cues, objects and reflection keys as English', () => {
    expect(Object.keys(content.sourceKinds).sort()).toEqual(Object.keys(enContent.sourceKinds).sort());
    for (const ch of CHAPTERS) {
      const t = content.chapters[ch.id];
      expect(t.title.trim(), ch.id).not.toBe('');
      expect(t.subtitle.trim(), ch.id).not.toBe('');
      expect(Object.keys(t.cues).sort(), ch.id).toEqual(Object.keys(enContent.chapters[ch.id].cues).sort());
    }
    for (const o of Object.values(OBJECTS)) {
      expect(content.objects[o.id].name.trim(), o.id).not.toBe('');
      expect(Object.keys(content.objects[o.id].sections).sort(), o.id).toEqual(Object.keys(enContent.objects[o.id].sections).sort());
    }
    expect(Object.keys(content.reflection).sort()).toEqual(Object.keys(enContent.reflection).sort());
  });

  it('quotes the verse verbatim in every Quran cue and section', () => {
    const check = (where: string, text: string, refs: readonly string[]) => {
      expect(refs.length, where).toBeGreaterThan(0);
      expect(text.trim().length, where).toBeGreaterThan(5);
      expect(norm(verses[refs[0]]), `${code} ${where} not verbatim in ${refs[0]}: ${text}`).toContain(norm(text));
    };
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        const text = content.chapters[ch.id].cues[cue.key];
        if (cue.kind === 'quran') check(`${ch.id}.${cue.key}`, text, cue.refs);
        else checkText(`${ch.id}.${cue.key}`, text, cue.refs);
      }
      const t = content.chapters[ch.id];
      const chapterRefs = [...ch.refs, ...ch.cues.flatMap((c) => c.refs), ...ch.reading.flatMap(keysInRange)];
      checkText(`${ch.id}.title`, t.title, chapterRefs);
      checkText(`${ch.id}.subtitle`, t.subtitle, chapterRefs);
    }
    for (const o of Object.values(OBJECTS)) {
      for (const s of o.sections) {
        const text = content.objects[o.id].sections[s.key];
        if (s.kind === 'quran') check(`${o.id}.${s.key}`, text, s.refs);
        else checkText(`${o.id}.${s.key}`, text, s.refs);
      }
    }
    for (const s of REFLECTION) checkText(`reflection.${s.key}`, content.reflection[s.key], s.refs);
  });

  it('keeps the depiction caveats for the Prophet and the angels', () => {
    const cues = Object.values(content.chapters).flatMap((c) => Object.values(c.cues));
    const all = [...cues, ...Object.values(content.objects).flatMap((o) => Object.values(o.sections))].join(' ');
    if (code === 'ckb') {
      expect(all).toContain('پەیامبەر موحەممەد (د.خ) وێنا ناکرێت');
      expect(all).toContain('فریشتەکان وێنا ناکرێن');
      expect(ui.hud.chipSupport).toContain('فریشتەکان وێنا ناکرێن');
      expect(ui.hud.chipLight).toContain('وێنا ناکرێت');
    } else {
      expect(all).toContain('لا يُصوَّر النبي محمد ﷺ');
      expect(all).toContain('لا يُصوَّر الملائكة');
      expect(ui.hud.chipSupport).toContain('الملائكة لا يُصوَّرون');
      expect(ui.hud.chipLight).toContain('لا يُصوَّر');
    }
    // The symbolic texts carry the "symbol of 8:9" meaning and refer to the unseen.
    expect(content.chapters.supplication.cues.s7).toContain(code === 'ckb' ? 'پەنهان' : 'الغيب');
    expect(ui.hud.chipSupport).toContain('الأنفال: ٩');
  });

  it('names a source in every historical report and interpretation', () => {
    const names = SOURCE_ORDER.map((id) => content.sources[id].short.replace(/ [٠-٩]+$/, ''));
    const check = (where: string, text: string) => expect(names.some((n) => text.includes(n)), `${code} ${where}: ${text}`).toBe(true);
    for (const ch of CHAPTERS) for (const cue of ch.cues) if (cue.kind === 'history' || cue.kind === 'interpretation') check(`${ch.id}.${cue.key}`, content.chapters[ch.id].cues[cue.key]);
    for (const o of Object.values(OBJECTS)) for (const s of o.sections) if (s.kind === 'history' || s.kind === 'interpretation') check(`${o.id}.${s.key}`, content.objects[o.id].sections[s.key]);
    for (const id of SOURCE_ORDER) {
      expect(content.sources[id].title.trim(), id).not.toBe('');
      expect(content.sources[id].note.trim(), id).not.toBe('');
    }
  });

  it('cites no Quran reference in the encounter notice and keeps its no-injury caveat', () => {
    expect(localizedRefs(ui.sensitive.body).refs).toEqual([]);
    expect(ui.sensitive.body).toContain(code === 'ckb' ? 'هیچ برینێک' : 'ولا جراح');
  });
});

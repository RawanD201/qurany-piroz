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
import { SOURCES } from '../src/content/sources';
import type { ObjectId, SourceId } from '../src/core/types';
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
    for (const r of [{ surah: 33, from: 9, to: 27 }]) {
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
    expect(formatVerseKey('33:9')).toBe('الأحزاب: ٩');
    expect(formatRefList(['33:9', '33:10', '33:22'])).toBe('الأحزاب: ٩–١٠؛ الأحزاب: ٢٢');
    expect(strings().dir).toBe('rtl');
    expect(translationSource().id).toBe('ckb.hevi');
    setLocale('ar');
    expect(formatVerseKey('33:27')).toBe('الأحزاب: ٢٧');
    expect(translationSource().kind).toBe('tafsir');
    setLocale('en');
    expect(formatVerseKey('33:9')).toBe('Al-Ahzab 33:9');
    expect(formatRefList(['33:9', '33:10', '33:22'])).toBe('33:9–10; 33:22');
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
    for (const id of Object.keys(OBJECTS) as ObjectId[]) {
      expect(content.objects[id].name.trim(), id).not.toBe('');
      expect(Object.keys(content.objects[id].sections).sort(), id).toEqual(Object.keys(enContent.objects[id].sections).sort());
    }
    expect(Object.keys(content.reflection).sort()).toEqual(Object.keys(enContent.reflection).sort());
    expect(Object.keys(content.sources).sort()).toEqual(Object.keys(SOURCES).sort());
    for (const ch of CHAPTERS) expect(content.chapters[ch.id].stage.trim(), ch.id).not.toBe('');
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
    for (const [id, o] of Object.entries(OBJECTS)) {
      for (const s of o.sections) {
        const text = content.objects[id as ObjectId].sections[s.key];
        if (s.kind === 'quran') check(`${id}.${s.key}`, text, s.refs);
        else checkText(`${id}.${s.key}`, text, s.refs);
      }
    }
    for (const s of REFLECTION) checkText(`reflection.${s.key}`, content.reflection[s.key], s.refs);
  });

  it('keeps the caveats: the Prophet not depicted, the unseen hosts without appearance, no combat', () => {
    const cues = Object.values(content.chapters).flatMap((c) => Object.values(c.cues));
    const all = [...cues, ...Object.values(content.objects).flatMap((o) => Object.values(o.sections))].join(' ');
    if (code === 'ckb') {
      expect(all).toContain('پەیامبەر موحەممەد (د.خ) بە هیچ شێوەیەک وێنا ناکرێت');
      expect(ui.intro.depiction).toContain('بە هیچ شێوەیەک وێنا ناکرێت');
      expect(ui.about.depiction).toContain('هەرگیز وێنا ناکرێت');
      expect(content.objects['unseen-hosts'].sections.notShown).toContain('هیچ شێوەیەکیان پێ نادات');
      expect(ui.intro.violenceNote).toContain('هیچ شەڕێک نییە');
      expect(content.chapters.strongholds.cues.s1).toContain('هیچ توندوتیژییەک');
    } else {
      expect(all).toContain('لا يُصوَّر النبي محمد ﷺ بأي صورة');
      expect(ui.about.depiction).toContain('لا يُصوَّر النبي محمد ﷺ أبدًا');
      expect(content.objects['unseen-hosts'].sections.notShown).toContain('لا تعطيهم المحاكاة أي هيئة');
      expect(ui.intro.violenceNote).toContain('لا قتال');
      expect(content.chapters.strongholds.cues.s1).toContain('لا يُعرض عنف');
    }
  });

  it('names a source in every historical report and interpretation', () => {
    // The author part of each short citation ("ئیبن ئیسحاق، سیرە" → "ئیبن ئیسحاق", "صحيح البخاري ٤١٠١" → "صحيح البخاري").
    const names = (Object.keys(SOURCES) as SourceId[]).map((id) => content.sources[id].short.split('،')[0].replace(/ [٠-٩]+$/, '').trim());
    const check = (where: string, text: string) => expect(names.some((n) => text.includes(n)), `${code} ${where}: ${text}`).toBe(true);
    for (const ch of CHAPTERS) for (const cue of ch.cues) if (cue.kind === 'history' || cue.kind === 'interpretation') check(`${ch.id}.${cue.key}`, content.chapters[ch.id].cues[cue.key]);
    for (const [id, o] of Object.entries(OBJECTS)) for (const s of o.sections) if (s.kind === 'history' || s.kind === 'interpretation') check(`${id}.${s.key}`, content.objects[id as ObjectId].sections[s.key]);
    for (const id of Object.keys(SOURCES) as SourceId[]) {
      expect(content.sources[id].short.trim(), id).not.toBe('');
      expect(content.sources[id].full.trim(), id).not.toBe('');
      checkText(`sources.${id}`, content.sources[id].full);
    }
  });

  it('never labels the trench, the camps or the tribes as Quran or Quranic summary', () => {
    const banned = code === 'ckb' ? /خەندەق|سەلمان|چادر|قوڕەیزە|قوڕەیش|غەتەفان/ : /الخندق|سلمان|خيام|قريظة|قريش|غطفان/;
    for (const ch of CHAPTERS) for (const cue of ch.cues) if (cue.kind === 'quran' || cue.kind === 'summary') expect(banned.test(content.chapters[ch.id].cues[cue.key]), `${ch.id}.${cue.key}`).toBe(false);
    for (const [id, o] of Object.entries(OBJECTS)) {
      for (const s of o.sections) {
        if (s.kind !== 'quran' && s.kind !== 'summary') continue;
        if (id === 'trench' && s.key === 'notInQuran') continue; // says the Quran does not mention the trench
        expect(banned.test(content.objects[id as ObjectId].sections[s.key]), `${id}.${s.key}`).toBe(false);
      }
    }
  });
});

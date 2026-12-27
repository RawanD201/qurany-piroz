/**
 * Kurdish (ckb) and Arabic (ar) locales: complete, faithful in structure to
 * English, Quran excerpts verbatim, references resolvable, Arabic-Indic digits,
 * hadith cited by number, and the depiction caveats kept.
 */
import { describe, expect, it } from 'vitest';
import arabicSimple from '../src/content/quran/ar.simple.json';
import hevi from '../src/content/quran/ckb.hevi.json';
import muyassar from '../src/content/quran/ar.muyassar.json';
import { QURAN_ARABIC } from '../src/content/quran/arabic';
import { CHAPTERS, PHRASE_CHAPTER } from '../src/content/chapters';
import { OBJECTS } from '../src/content/objects';
import { SOURCES } from '../src/content/sources';
import type { ObjectId, SourceId } from '../src/core/types';
import { ISRA_VERSE, PHRASES, SURAHS, formatRange, formatRefList, formatVerseKey, keysInRange, sharesNextExplanation, translationSource, verseLabel } from '../src/content/quran';
import { num, setLocale, strings, type ContentStrings, type UiStrings } from '../src/i18n';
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

/** True if `text` is a verbatim stretch of `source`; " … " marks omitted words, each part verbatim and in order. */
function verbatimIn(source: string, text: string): boolean {
  const src = norm(source);
  let pos = 0;
  for (const part of text.split('…').map((p) => norm(p)).filter(Boolean)) {
    const at = src.indexOf(part, pos);
    if (at < 0) return false;
    pos = at + part.length;
  }
  return true;
}

const NUMBER_BY_ARABIC_NAME = new Map(Object.values(SURAHS).map((s) => [s.nameAr, s.number]));
const fromArabicDigits = (s: string) => Number(s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)));
const toArabicDigits = (s: string) => s.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** References written "(الإسراء: ١)", "(النجم: ١٣–١٨؛ الإسراء: ٦٠)". */
function localizedRefs(text: string): { refs: string[]; unknown: string[] } {
  const refs: string[] = [];
  const unknown: string[] = [];
  for (const m of text.matchAll(/([ء-يٱ-ۓ]+): ([٠-٩]+)(?:–([٠-٩]+))?/g)) {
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

interface Case {
  code: 'ckb' | 'ar';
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

  it('render the Night Journey as Hevi does', () => {
    expect(hevi.verses['17:1']).toContain('شەوڕەویی بە بەندەکەی خۆی کرد');
    expect(ckbUi.app.title).toBe('شەوڕەوی');
  });

  it('shows the grouped al-Muyassar explanation of 53:13–18 once, after 53:18', () => {
    const keys = keysInRange({ surah: 53, from: 13, to: 18 });
    const shown = keys.filter((_, i) => !sharesNextExplanation(keys, i, 'ar'));
    expect(shown).toEqual(['53:18']);
    expect(keys.filter((_, i) => sharesNextExplanation(keys, i, 'ckb'))).toEqual([]);
    expect(keys.filter((_, i) => sharesNextExplanation(keys, i, 'en'))).toEqual([]);
  });
});

describe('localised references', () => {
  it('writes Arabic surah names and Arabic-Indic digits in Kurdish and Arabic', () => {
    setLocale('ckb');
    expect(formatVerseKey('17:1')).toBe('الإسراء: ١');
    expect(formatRefList(['53:13', '53:14', '53:15', '17:60'])).toBe('النجم: ١٣–١٥؛ الإسراء: ٦٠');
    expect(formatRange({ surah: 53, from: 13, to: 18 })).toBe('النجم: ١٣–١٨');
    expect(verseLabel('53:13')).toBe('١٣');
    expect(num('90%')).toBe('٩٠٪');
    expect(strings().dir).toBe('rtl');
    setLocale('ar');
    expect(formatVerseKey('53:18')).toBe('النجم: ١٨');
    setLocale('en');
    expect(formatVerseKey('17:1')).toBe('Al-Isra 17:1');
    expect(formatRefList(['53:13', '53:14'])).toBe('53:13–14');
    expect(num('90%')).toBe('90%');
  });
});

describe('English is unchanged', () => {
  it('keeps the English phrases in step with PHRASES and the sources with SOURCES', () => {
    expect(enContent.phrases).toEqual(PHRASES.map((p) => p.en));
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(enContent.sources[id as SourceId]).toEqual({ cite: s.cite, detail: s.detail });
    }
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
    const source = all.map((k) => verses[k] ?? '').join(' ');
    for (const q of qs) expect(verbatimIn(source, q), `${code} ${where}: ${q}`).toBe(true);
  }

  it('has every interface string, translated, with the same placeholders', () => {
    const en = new Map(leaves(enUi));
    const mine = leaves(ui);
    expect(mine.map(([k]) => k).sort()).toEqual([...en.keys()].sort());
    for (const [k, v] of mine) {
      expect(v.trim(), k).not.toBe('');
      expect(v, `${code} ${k}: use • not ·`).not.toContain('·');
      expect(placeholders(v), k).toEqual(placeholders(en.get(k)!));
      if (k === 'hud.inspectKey' || /^help\.rows\[\d+\]\[0\]$/.test(k)) continue;
      const arabicLetters = (v.match(/[؀-ۿ]/g) ?? []).length;
      const latin = v.replace(/\{\w+\}|WebGL|Shift|Space|Esc|Amiri Quran|Vazirmatn|SIL Open Font License|CC BY|Creative Commons Attribution|tanzil\.net|sunnah\.com|api\.alquran\.cloud|api\.quran\.com|Quran\.com|quran\.com|\b[A-Z]\b/g, '');
      const latinLetters = (latin.match(/[A-Za-z]/g) ?? []).length;
      expect(arabicLetters, `${code} ${k}: ${v}`).toBeGreaterThanOrEqual(latinLetters);
      if (latinLetters > 0) expect(arabicLetters, `${code} ${k}: ${v}`).toBeGreaterThan(latinLetters);
      checkText(`ui ${k}`, v);
    }
  });

  it('keeps English digits out of prose (keys, licences and URLs aside)', () => {
    const texts = [...leaves(ui), ...leaves(content)].filter(([k]) => !/^help\.rows\[\d+\]\[0\]$/.test(k));
    for (const [k, v] of texts) {
      const stripped = v.replace(/WebGL 2|CC BY 3\.0|Attribution 3\.0|License 1\.1|api\.\S+|tanzil\.net|sunnah\.com|ETOPO1/g, '');
      expect(stripped, `${code} ${k}`).not.toMatch(/[0-9]/);
      expect(v, `${code} ${k}: use • not ·`).not.toContain('·');
    }
  });

  it('has the same source kinds, sources, chapters, cues and objects as English', () => {
    expect(Object.keys(content.sourceKinds).sort()).toEqual(Object.keys(enContent.sourceKinds).sort());
    expect(Object.keys(content.sources).sort()).toEqual(Object.keys(SOURCES).sort());
    for (const ch of CHAPTERS) {
      const t = content.chapters[ch.id];
      for (const f of ['title', 'subtitle', 'short'] as const) expect(t[f].trim(), `${ch.id}.${f}`).not.toBe('');
      expect(Object.keys(t.cues).sort(), ch.id).toEqual(Object.keys(enContent.chapters[ch.id].cues).sort());
    }
    for (const id of Object.keys(OBJECTS) as ObjectId[]) {
      expect(content.objects[id].name.trim(), id).not.toBe('');
      expect(Object.keys(content.objects[id].sections).sort(), id).toEqual(Object.keys(enContent.objects[id].sections).sort());
    }
  });

  it('gives the seven phrases of 17:1 verbatim, one per chapter', () => {
    // Each phrase is verbatim; their order follows the Arabic, which Hevi's Kurdish word order may not (by night).
    expect(content.phrases.length).toBe(PHRASES.length);
    for (const p of content.phrases) expect(verbatimIn(verses[ISRA_VERSE], p), p).toBe(true);
    // In Arabic the phrases rebuild the whole verse (without its single pause mark).
    if (code === 'ar') expect(content.phrases.join(' ')).toBe(verses[ISRA_VERSE].replace(' ۚ', ''));
    CHAPTERS.forEach((ch, i) => {
      const cue = ch.cues.find((c) => c.kind === 'quran' && c.refs[0] === ISRA_VERSE)!;
      expect(content.chapters[ch.id].cues[cue.key], ch.id).toBe(content.phrases[PHRASE_CHAPTER.indexOf(i)]);
    });
  });

  it('quotes the verse verbatim in every Quran cue and section', () => {
    const check = (where: string, text: string, refs: readonly string[]) => {
      expect(refs.length, where).toBeGreaterThan(0);
      expect(text.trim().length, where).toBeGreaterThan(3);
      expect(verbatimIn(verses[refs[0]], text), `${code} ${where} not verbatim in ${refs[0]}: ${text}`).toBe(true);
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
    for (const [id, def] of Object.entries(OBJECTS) as Array<[ObjectId, (typeof OBJECTS)[ObjectId]]>) {
      for (const s of def.sections) {
        const text = content.objects[id].sections[s.key];
        if (s.kind === 'quran') check(`${id}.${s.key}`, text, s.refs);
        else checkText(`${id}.${s.key}`, text, s.refs);
      }
    }
    for (const [id, s] of Object.entries(content.sources)) checkText(`sources.${id}`, `${s.cite} ${s.detail}`);
  });

  it('cites every hadith by its number, in the text and in the sources list', () => {
    const blocks = [
      ...CHAPTERS.flatMap((ch) => ch.cues.map((c) => ({ where: `${ch.id}.${c.key}`, kind: c.kind, sources: c.sources ?? [], text: content.chapters[ch.id].cues[c.key] }))),
      ...(Object.entries(OBJECTS) as Array<[ObjectId, (typeof OBJECTS)[ObjectId]]>).flatMap(([id, def]) =>
        def.sections.map((s) => ({ where: `${id}.${s.key}`, kind: s.kind, sources: s.sources ?? [], text: content.objects[id].sections[s.key] })),
      ),
    ];
    const numberOf = (id: SourceId) => toArabicDigits(id.split('-')[1].replace(/[a-z]+$/, ''));
    for (const b of blocks.filter((x) => x.kind === 'hadith')) {
      const named = b.sources.filter((s) => SOURCES[s].type === 'hadith').some((s) => b.text.includes(numberOf(s)));
      expect(named, `${code} ${b.where}`).toBe(true);
    }
    for (const [id, s] of Object.entries(SOURCES) as Array<[SourceId, (typeof SOURCES)[SourceId]]>) {
      if (s.type === 'hadith') expect(content.sources[id].cite.endsWith(numberOf(id)), id).toBe(true);
    }
  });

  it('never presents hadith details as if they were in the verse', () => {
    const banned = code === 'ckb' ? /بوراق|جیبریل|حەوت ئاسمان|ئاسمانەکان|هەواڵدەران|نوێژ|شیر|میعراج/ : /البراق|جبريل|السماوات|الأنبياء|الصلاة|اللبن|المعراج/;
    for (const ch of CHAPTERS) {
      for (const c of ch.cues.filter((x) => x.kind === 'quran' || x.kind === 'summary')) {
        expect(banned.test(content.chapters[ch.id].cues[c.key]), `${ch.id}.${c.key}`).toBe(false);
      }
    }
    for (const [id, def] of Object.entries(OBJECTS) as Array<[ObjectId, (typeof OBJECTS)[ObjectId]]>) {
      for (const s of def.sections.filter((x) => x.kind === 'quran' || x.kind === 'summary')) {
        expect(banned.test(content.objects[id].sections[s.key]), `${id}.${s.key}`).toBe(false);
      }
    }
  });

  it('keeps the light and depiction caveats: never a claim that the verse describes him as light', () => {
    const caveat = code === 'ckb' ? /بانگەشەی ئەوە نییە|نەک بانگەشەی ئەوەی|هەرگیز وێنا ناکرێت/ : /ليس ادعاءً|لا يُصوَّر/;
    const lightTexts = [content.chapters.makkah.cues.m5, content.objects.light.sections.symbol, content.objects.light.sections.verse, ui.intro.depiction, ui.about.depiction];
    for (const t of lightTexts.filter((x) => x !== content.objects.light.sections.symbol)) expect(caveat.test(t), t).toBe(true);
    expect(content.objects.light.sections.symbol).toMatch(code === 'ckb' ? /هیچ ڕوخسار/ : /لا وجه له/);
    expect(ui.settings.lightPoint.trim()).not.toBe('');
  });

  it('labels the verses of An-Najm as not part of 17:1', () => {
    const not = code === 'ckb' ? 'نەک لە (الإسراء: ١)' : 'لا من (الإسراء: ١)';
    expect(content.chapters.signs.cues.s5).toContain(not);
    expect(content.objects.ascension.sections.connection).toContain(not);
  });

  it('gives captions time to be read', () => {
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        const words = content.chapters[ch.id].cues[cue.key].split(/\s+/).length;
        expect(cue.dur, `${code} ${ch.id}.${cue.key} (${words} words)`).toBeGreaterThanOrEqual(words / 3.4);
      }
    }
  });
});

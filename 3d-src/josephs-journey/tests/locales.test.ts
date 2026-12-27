/**
 * Kurdish (ckb) and Arabic (ar) locales: complete, faithful in structure to
 * English, Quran excerpts verbatim, references resolvable, Arabic-Indic digits,
 * and the project's restraint rules (no invented names, dates or well location).
 */
import { describe, expect, it } from 'vitest';
import arabicSimple from '../src/content/quran/ar.simple.json';
import hevi from '../src/content/quran/ckb.hevi.json';
import muyassar from '../src/content/quran/ar.muyassar.json';
import { QURAN_ARABIC } from '../src/content/quran/arabic';
import { CHAPTERS } from '../src/content/chapters';
import { DREAM_SYMBOLS, OBJECTS, REFLECTION } from '../src/content/objects';
import { PASSAGE, SECTIONS, SURAHS, formatRange, formatRefList, formatVerseKey, keysInRange, sharesNextExplanation, translationSource, verseLabel } from '../src/content/quran';
import { num, setLocale, strings, type ContentStrings, type UiStrings } from '../src/i18n';
import { content as arContent } from '../src/i18n/ar/content';
import { ui as arUi } from '../src/i18n/ar/ui';
import { content as ckbContent } from '../src/i18n/ckb/content';
import { ui as ckbUi } from '../src/i18n/ckb/ui';
import { content as enContent } from '../src/i18n/en/content';
import { ui as enUi } from '../src/i18n/en/ui';
import { SYMBOL_ORDER } from '../src/world/stages/dream/layout';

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

/** References written "(يوسف: ٤)", "(يوسف: ٤٧–٤٩؛ يوسف: ٥٥)". */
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
  it('cover exactly the bundled Arabic verses (12:4–101)', () => {
    const keys = Object.keys(QURAN_ARABIC).sort();
    expect(keys.length).toBe(98);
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
    for (const r of [PASSAGE, ...SECTIONS.map((s) => s.range)]) {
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

describe('localised references and numbers', () => {
  it('writes the Arabic surah name and Arabic-Indic digits in Kurdish and Arabic', () => {
    setLocale('ckb');
    expect(formatVerseKey('12:4')).toBe('يوسف: ٤');
    expect(formatRange({ surah: 12, from: 4, to: 101 })).toBe('يوسف: ٤–١٠١');
    expect(formatRefList(['12:47', '12:48', '12:49', '12:55'])).toBe('يوسف: ٤٧–٤٩، ٥٥');
    expect(verseLabel('12:100')).toBe('١٠٠');
    expect(num('90%')).toBe('٩٠٪');
    expect(strings().dir).toBe('rtl');
    setLocale('ar');
    expect(formatVerseKey('12:43')).toBe('يوسف: ٤٣');
    expect(strings().lang).toBe('ar');
    setLocale('en');
    expect(formatVerseKey('12:4')).toBe('Yusuf 12:4');
    expect(formatRefList(['12:47', '12:48', '12:49', '12:55'])).toBe('12:47–49; 12:55');
    expect(num('90%')).toBe('90%');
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

  const verbatim = (where: string, text: string, ref: string) => {
    expect(text.trim().length, where).toBeGreaterThan(5);
    expect(norm(verses[ref]), `${code} ${where} not verbatim in ${ref}: ${text}`).toContain(norm(text));
  };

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
      const latin = v.replace(/\{\w+\}|WebGL|Shift|Space|Esc|Amiri Quran|Vazirmatn|SIL Open Font License|CC BY|Creative Commons Attribution|tanzil\.net|api\.alquran\.cloud|api\.quran\.com|\b[A-Z]\b/g, '');
      const latinLetters = (latin.match(/[A-Za-z]/g) ?? []).length;
      expect(arabicLetters, `${code} ${k}: ${v}`).toBeGreaterThanOrEqual(latinLetters);
      if (latinLetters > 0) expect(arabicLetters, `${code} ${k}: ${v}`).toBeGreaterThan(latinLetters);
      checkText(`ui ${k}`, v);
    }
  });

  it('keeps English digits out of prose (keys, licences and URLs aside)', () => {
    const texts = [...leaves(ui), ...leaves(content)];
    for (const [k, v] of texts) {
      const stripped = v.replace(/WebGL 2|CC BY 3\.0|Attribution 3\.0|License 1\.1|api\.\S+|tanzil\.net/g, '');
      expect(stripped, `${code} ${k}`).not.toMatch(/[0-9]/);
      expect(v, `${code} ${k}: use • not ·`).not.toContain('·');
    }
  });

  it('has the same source-kind labels, shots, cues, objects, dream symbols and reflection keys as English', () => {
    expect(Object.keys(content.sourceKinds).sort()).toEqual(Object.keys(enContent.sourceKinds).sort());
    for (const ch of CHAPTERS) {
      const t = content.chapters[ch.id];
      expect(t.title.trim(), ch.id).not.toBe('');
      expect(t.subtitle.trim(), ch.id).not.toBe('');
      expect(t.shots.length, ch.id).toBe(enContent.chapters[ch.id].shots.length);
      ch.shots.forEach((sh, si) => {
        expect(Object.keys(t.shots[si]).sort(), `${ch.id} ${si}`).toEqual(sh.cues.map((c) => c.key).sort());
        for (const c of sh.cues) expect(t.shots[si][c.key].trim(), `${ch.id} ${si} ${c.key}`).not.toBe('');
      });
    }
    for (const id of Object.keys(OBJECTS) as Array<keyof typeof OBJECTS>) {
      expect(content.objects[id].name.trim(), id).not.toBe('');
      expect(Object.keys(content.objects[id].sections).sort(), id).toEqual(Object.keys(enContent.objects[id].sections).sort());
    }
    expect(Object.keys(content.dream.symbols).sort()).toEqual([...SYMBOL_ORDER].sort());
    expect(Object.keys(content.reflection).sort()).toEqual(Object.keys(enContent.reflection).sort());
  });

  it('quotes the verse verbatim in every Quran cue, section and dream text', () => {
    for (const ch of CHAPTERS) {
      const t = content.chapters[ch.id];
      const chapterRefs = [...ch.refs, ...ch.shots.flatMap((s) => s.cues.flatMap((c) => c.refs)), ...ch.reading.flatMap(keysInRange)];
      ch.shots.forEach((sh, si) => {
        for (const cue of sh.cues) {
          const text = t.shots[si][cue.key];
          const where = `${ch.id}.${si}.${cue.key}`;
          if (cue.kind === 'quran') verbatim(where, text, cue.refs[0]);
          else checkText(where, text, cue.refs);
        }
      });
      checkText(`${ch.id}.title`, t.title, chapterRefs);
      checkText(`${ch.id}.subtitle`, t.subtitle, chapterRefs);
    }
    for (const o of Object.entries(OBJECTS)) {
      const [id, def] = o as [keyof typeof OBJECTS, (typeof OBJECTS)[keyof typeof OBJECTS]];
      for (const s of def.sections) {
        const text = content.objects[id].sections[s.key];
        if (s.kind === 'quran') verbatim(`${id}.${s.key}`, text, s.refs[0]);
        else checkText(`${id}.${s.key}`, text, s.refs);
      }
    }
    for (const d of DREAM_SYMBOLS) {
      const st = content.dream.symbols[d.id];
      verbatim(`dream.${d.id}.seen`, st.seen, d.seenRef);
      verbatim(`dream.${d.id}.answer`, st.answer, d.answerRef);
      checkText(`dream.${d.id}.meaning`, st.meaning, [...d.meaningRefs, d.seenRef]);
    }
    verbatim('dream.reliefQuote', content.dream.reliefQuote, '12:49');
    for (const k of ['intro', 'reliefNote', 'onlyFour', 'timelineTitle'] as const) checkText(`dream.${k}`, content.dream[k], ['12:43', '12:49']);
    for (const s of REFLECTION) checkText(`reflection.${s.key}`, content.reflection[s.key], s.refs);
  });

  it('attributes every interpretation to named commentators or marks it as a note on the words', () => {
    const attribution = code === 'ckb' ? /(تەبەری|ئیبن کەسیر|ڕاڤەکاران|تێبینیی وەرگێڕان|هێڤی)/ : /(الطبري|ابن كثير|المفسرين|ملاحظة لغوية)/;
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        for (const c of sh.cues) if (c.kind === 'interpretation') expect(content.chapters[ch.id].shots[si][c.key], `${ch.id} ${si} ${c.key}`).toMatch(attribution);
      });
    }
    for (const [id, def] of Object.entries(OBJECTS) as Array<[keyof typeof OBJECTS, (typeof OBJECTS)[keyof typeof OBJECTS]]>) {
      for (const s of def.sections) if (s.kind === 'interpretation') expect(content.objects[id].sections[s.key], `${id}.${s.key}`).toMatch(attribution);
    }
    for (const d of DREAM_SYMBOLS) expect(content.dream.symbols[d.id].meaning).toMatch(attribution);
    expect(content.dream.reliefNote).toMatch(attribution);
  });

  it('keeps the depiction convention for Yusuf and Ya‘qub (outline of light, labelled as a convention)', () => {
    if (code === 'ckb') {
      expect(ui.intro.depiction).toContain('هێڵێکی نەرمی ڕووناکی');
      expect(ui.intro.depiction).toContain('ڕێسایەکی دیزاینە');
      expect(content.objects.joseph.sections.depiction).toContain('ڕێسایەکی دیزاینە');
      expect(ui.about.depiction).toContain('یەعقوب');
    } else {
      expect(ui.intro.depiction).toContain('خطٌّ خفيف من النور');
      expect(ui.intro.depiction).toContain('عُرفٌ في التصميم');
      expect(content.objects.joseph.sections.depiction).toContain('عُرفٌ في التصميم');
      expect(ui.about.depiction).toContain('يعقوب');
    }
  });

  it('limits the king’s dream to the four symbols of 12:43', () => {
    expect(localizedRefs(content.dream.intro).refs).toEqual(['12:43']);
    expect(content.dream.intro).toContain(code === 'ckb' ? 'چوار' : 'أربع');
    expect(content.dream.onlyFour).toContain(code === 'ckb' ? 'هیچ هێمایەکی دیکە' : 'لا تُعرض رموز أخرى');
  });

  const allText = JSON.stringify(content) + JSON.stringify(ui);

  it('does not use names the Quran does not give', () => {
    const names =
      code === 'ckb'
        ? ['زولەیخا', 'زلیخا', 'زولەیخە', 'زلێخا', 'پۆتیفار', 'قیتفیر', 'ئیتفیر', 'بنیامین', 'بنیامین', 'ڕاحیل', 'ڕاحێل', 'یەهودا', 'ڕوبیل', 'ڕەئووبێن', 'شەمعون', 'ڕەییان', 'فیرعەون']
        : ['زليخا', 'زُليخا', 'زليخة', 'بوتيفار', 'فوطيفار', 'قطفير', 'إطفير', 'أطفير', 'بنيامين', 'راحيل', 'يهوذا', 'روبيل', 'رأوبين', 'شمعون', 'الريان', 'فرعون'];
    for (const name of names) expect(allText.includes(name), `${code}: ${name}`).toBe(false);
  });

  it('gives no historical dates', () => {
    const t = JSON.stringify(content);
    expect(/[٠-٩]{3,4}\s?(ق\.? ?م|پ\.? ?ز|م\.|ز\.|میلادی|ميلادي|هـ)/.test(t)).toBe(false);
    expect(/(سەردەمی هەکسۆس|الهكسوس|هيكسوس|الأسرة الفرعونية|بنەماڵەی فیرعەون)/.test(t)).toBe(false);
  });

  it('does not place the well', () => {
    const t = JSON.stringify(content);
    expect(/(دوثان|دۆسان|نابلس|نابلوس|شكيم|شەکیم|الأردن|ئوردن|طبرية|تەبەریا|الخليل|خەلیل)/.test(t)).toBe(false);
  });
});

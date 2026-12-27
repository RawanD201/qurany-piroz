import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import arabicSimple from '../src/content/quran/data/ar.simple.json';
import hevi from '../src/content/quran/data/ckb.hevi.json';
import muyassar from '../src/content/quran/data/ar.muyassar.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import type { LocaleBundle } from '../src/content/i18n';
import { getVerse, refKeys, SURAHS } from '../src/content/quran/quran';
import { SOURCES } from '../src/content/sources';
import type { SourceId } from '../src/core/types';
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
 * bidi controls, ZWNJ and quotation marks (Hevi quotes speech inside verses with
 * «…», which a quotation renders as ”…“), unifies alef/ya/hamza forms, and
 * collapses spaces.
 */
function norm(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[«»”“]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

const NUMBER_BY_ARABIC_NAME = new Map(Object.values(SURAHS).map((s) => [s.arabic, s.number]));
const fromArabicDigits = (s: string) => Number(s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)));

/** References written as in Hevi: "(الفتح: ٢٧)", "(الفتح: ٤؛ الفتح: ١٨)". */
function localizedRefs(text: string): { refs: string[]; unknown: string[] } {
  const refs: string[] = [];
  const unknown: string[] = [];
  for (const m of text.matchAll(/([ء-يٱ-ۓ]+(?: [ء-يٱ-ۓ]+)?): ([٠-٩]+)(?:–([٠-٩]+))?/g)) {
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

  it('do not repeat the basmalah in 48:1 (it is shown separately, above the verse)', () => {
    expect(norm(hevi.verses['48:1'])).not.toContain('بە ناوی خودا');
    expect(norm(arabicSimple.verses['48:1']).startsWith('انا فتحنا')).toBe(true);
    expect(norm(muyassar.verses['48:1'])).not.toMatch(/^بسم/);
  });

  it('match the simple Arabic text to the displayed Uthmani text', () => {
    for (const [k, v] of Object.entries(arabicSimple.verses as Verses)) {
      const u = norm(getVerse(k)?.arabic ?? '').replace(/[^ء-ي ]/g, '');
      const s = norm(v).replace(/[^ء-ي ]/g, '');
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
      // The middle dot looks like the Arabic-Indic zero (٠); use • instead.
      expect(v, k).not.toContain('·');
      // Placeholders must survive translation.
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(ph(v), k).toEqual(ph(en.ui[k as keyof typeof en.ui]));
      // Translated: more Arabic-script letters than Latin ones (key names, file formats and brand names aside).
      const arabicLetters = (v.match(/[؀-ۿ]/g) ?? []).length;
      const latinLetters = (
        v
          .replace(
            /\{\w+\}|WebGL|Safari|Chrome|Edge|Firefox|three\.js|MIT|SIL Open Font License|Amiri Quran|Vazirmatn|CC BY|hardware acceleration|sunnah\.com|Esc|Shift|Enter|Space|\b[A-Z]\b/g,
            '',
          )
          .match(/[A-Za-z]/g) ?? []
      ).length;
      expect(arabicLetters, `${bundle.code} ${k}: ${v}`).toBeGreaterThan(latinLetters);
      // Numbers in prose use Arabic-Indic digits (keyboard keys and licence versions aside).
      expect(v.replace(/CC BY 3\.0|License 1\.1|WebGL 2/g, ''), `${bundle.code} ${k}`).not.toMatch(/[0-9]/);
    }
  });

  it('has narration for every chapter, line for line with the same classifications and citations', () => {
    for (const ch of CHAPTERS) {
      const t = bundle.chapters[ch.id];
      const e = en.chapters[ch.id];
      expect(t, ch.id).toBeTruthy();
      expect(t.title.trim()).not.toBe('');
      expect(t.subtitle.trim()).not.toBe('');
      expect(t.narration.map((l) => [l.kind, l.sources ?? []]), ch.id).toEqual(e.narration.map((l) => [l.kind, l.sources ?? []]));
      for (const l of t.narration) expect(l.text.trim(), ch.id).not.toBe('');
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
    for (const ch of CHAPTERS) bundle.chapters[ch.id].narration.forEach((line, i) => check(`${ch.id}[${i}]`, line.text));
    for (const h of HOTSPOTS) {
      const info = bundle.hotspots[h.id];
      for (const st of info.statements) check(`${h.id}`, st.text, st.refs ?? []);
      for (const field of [info.title, info.summary, info.role]) check(`${h.id} (heading)`, field, info.refs);
    }
    for (const [k, v] of Object.entries(bundle.ui)) check(`ui ${k}`, v);
    for (const [id, s] of Object.entries(bundle.sources ?? {})) check(`source ${id}`, s.full);
  });

  it('puts only Quranic text in Quran quotation marks: reports and reconstructions are paraphrased', () => {
    for (const ch of CHAPTERS) {
      for (const line of bundle.chapters[ch.id].narration) {
        if (line.kind === 'report' || line.kind === 'artistic') expect(quotes(line.text), `${bundle.code} ${ch.id}: ${line.text}`).toEqual([]);
        if (line.kind === 'quran') expect(localizedRefs(line.text).refs.length, `${bundle.code} ${ch.id}: Quran line without a reference`).toBeGreaterThan(0);
      }
    }
    for (const h of HOTSPOTS) {
      for (const st of bundle.hotspots[h.id].statements) {
        if (st.kind === 'report' || st.kind === 'artistic') expect(quotes(st.text), `${bundle.code} ${h.id}: ${st.text}`).toEqual([]);
      }
    }
    for (const s of Object.values(bundle.sources ?? {})) expect(quotes(s.full)).toEqual([]);
    // The terms panel summarises the reports; it presents no treaty text.
    for (const st of bundle.hotspots.terms.statements) expect(quotes(st.text)).toEqual([]);
  });

  it('keeps the classifications and references of every information panel', () => {
    for (const h of HOTSPOTS) {
      const a = en.hotspots[h.id];
      const b = bundle.hotspots[h.id];
      expect(b, h.id).toBeTruthy();
      expect(b.refs, h.id).toEqual(a.refs);
      expect(b.related, h.id).toEqual(a.related);
      expect(b.statements.map((s) => [s.kind, s.refs ?? [], s.sources ?? []]), h.id).toEqual(a.statements.map((s) => [s.kind, s.refs ?? [], s.sources ?? []]));
      for (const s of b.statements) expect(s.text.trim(), h.id).not.toBe('');
      for (const f of [b.title, b.summary, b.role]) expect(f.trim(), h.id).not.toBe('');
    }
    expect(Object.keys(bundle.viewpoints).sort()).toEqual(Object.keys(en.viewpoints).sort());
    expect(Object.keys(bundle.scenes).sort()).toEqual(Object.keys(en.scenes).sort());
    expect(Object.keys(bundle.classifications).sort()).toEqual(Object.keys(en.classifications).sort());
  });

  it('localises every citation but keeps its numbers', () => {
    const ids = Object.keys(SOURCES) as SourceId[];
    expect(Object.keys(bundle.sources ?? {}).sort()).toEqual([...ids].sort());
    const digits = (s: string) => (s.match(/\d+/g) ?? []).join(' ');
    for (const id of ids) {
      const s = bundle.sources?.[id];
      expect(s?.short.trim(), id).toBeTruthy();
      expect(s?.full.trim(), id).toBeTruthy();
      expect(s?.short, id).toMatch(/[؀-ۿ]/);
      // Same hadith numbers as the English chip, in Arabic-Indic digits.
      const latin = SOURCES[id].short.match(/\d+/g) ?? [];
      expect((s?.short.match(/[٠-٩]+/g) ?? []).map(fromArabicDigits).join(' '), id).toBe(latin.map(Number).join(' '));
      expect(digits(s?.short ?? ''), id).toBe('');
    }
  });

  it('writes numbers in narration and panels with Arabic-Indic digits', () => {
    for (const ch of CHAPTERS) {
      for (const line of bundle.chapters[ch.id].narration) expect(line.text, `${bundle.code} ${ch.id}`).not.toMatch(/[0-9]/);
    }
    for (const h of HOTSPOTS) {
      const b = bundle.hotspots[h.id];
      for (const s of [b.title, b.summary, b.role, ...b.statements.map((x) => x.text)]) expect(s, `${bundle.code} ${h.id}`).not.toMatch(/[0-9]/);
    }
  });

  it('says that the Prophet ﷺ is not depicted and that the light is only a symbol', () => {
    const p = bundle.hotspots.prophet;
    const caption = p.statements.find((s) => s.kind === 'artistic')?.text ?? '';
    const phrases =
      bundle.code === 'ckb'
        ? { notDepicted: 'وێنا نەکراوە', symbol: 'تەنیا هێمایەکە', noLight: 'مانای ئەوە نییە کە ڕووناکیی لێ دەردەچوو' }
        : { notDepicted: 'لا يُصوَّر', symbol: 'مجرد رمز', noLight: 'لا يعني أنه ﷺ كان يشعّ نورًا' };
    expect(p.title).toContain(phrases.notDepicted);
    expect(caption).toContain(phrases.notDepicted);
    expect(caption).toContain(phrases.symbol);
    expect(caption).toContain(phrases.noLight);
  });
});

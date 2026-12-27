import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import arabicSimple from '../src/content/quran/data/ar.simple.json';
import hevi from '../src/content/quran/data/ckb.hevi.json';
import muyassar from '../src/content/quran/data/ar.muyassar.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import type { LocaleBundle } from '../src/content/i18n';
import { refKeys, SURAHS } from '../src/content/quran/quran';
import { SOURCES } from '../src/content/sources';
import { CHAPTERS } from '../src/narrative/chapters';
import { FREE_SCENE_IDS, HOTSPOTS } from '../src/narrative/hotspots';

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
    .replace(/[.،؛:!؟?«»“”"]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const NUMBER_BY_ARABIC_NAME = new Map(Object.values(SURAHS).map((s) => [s.arabic, s.number]));
const fromArabicDigits = (s: string) => Number(s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)));

/** References written as in Hevi: "(آل عمران: ١٥٢)", "(آل عمران: ١٥٢–١٥٣)". */
function localizedRefs(text: string): { refs: string[]; unknown: string[] } {
  const refs: string[] = [];
  const unknown: string[] = [];
  for (const m of text.matchAll(/([\u0621-\u064A\u0671-\u06D3]+(?: [\u0621-\u064A\u0671-\u06D3]+)?): ([\u0660-\u0669]+)(?:–([\u0660-\u0669]+))?/g)) {
    const name = m[1].replace(/^(?:و|سورة |سورەتی |انظر |بڕوانە )/, '');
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

/** Latin words allowed in translated interface strings: keys, brands, licences. */
const LATIN_OK =
  /\{\w+\}|WebGL 2|WebGL|Safari|Chrome|Edge|Firefox|three\.js|MIT|SIL Open Font License 1\.1|SIL Open Font License|Amiri Quran|Vazirmatn|CC BY 3\.0|Creative Commons Attribution 3\.0|hardware acceleration|Quran\.com|Sunnah\.com|AlQuran\.cloud|Esc|Shift|Enter|Space|\b[A-Z]\b/g;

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
    // Different spellings, same words: compare the number of words in each verse.
    for (const [k, v] of Object.entries(arabicSimple.verses as Verses)) {
      const u = norm((arabic.verses as Verses)[k]).replace(/[^\u0621-\u064A ]/g, '');
      const s = norm(v).replace(/[^\u0621-\u064A ]/g, '');
      expect(s.split(' ').length, k).toBeGreaterThan(u.split(' ').length * 0.6);
    }
  });
});

describe.each(LOCALES)('locale %#', (bundle, verses, quoteRe) => {
  /**
   * Every quotation must appear verbatim in the verse(s) of the first reference
   * that follows it (the same rule as the English test, with «…» for Hevi and
   * ﴿…﴾ for the Quran text).
   */
  const checkQuotes = (where: string, text: string) => {
    const { refs, unknown } = localizedRefs(text);
    expect(unknown, `${bundle.code} ${where}: unknown surah name in ${unknown.join(', ')}`).toEqual([]);
    for (const r of refs) expect(refKeys(r).every((k) => k in verses), `${bundle.code} ${where}: ${r} not bundled`).toBe(true);
    for (const m of text.matchAll(quoteRe)) {
      const quote = m[1].replace(/^…\s*/, '').replace(/\s*…$/, '');
      const after = localizedRefs(text.slice((m.index ?? 0) + m[0].length)).refs;
      expect(after.length, `${bundle.code} ${where}: quotation without a following reference: ${quote}`).toBeGreaterThan(0);
      expect(sourceOf(verses, [after[0]]), `${bundle.code} ${where}: not verbatim in ${after[0]}: ${quote}`).toContain(norm(quote));
    }
  };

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
      const arabicLetters = (v.match(/[\u0600-\u06FF]/g) ?? []).length;
      const latinLetters = (v.replace(LATIN_OK, '').match(/[A-Za-z]/g) ?? []).length;
      expect(arabicLetters, `${bundle.code} ${k}: ${v}`).toBeGreaterThan(latinLetters);
      // Numbers in Arabic-Indic digits (the version "v1.1"-style numbers included).
      expect(v.replace(LATIN_OK, ''), `${bundle.code} ${k}`).not.toMatch(/[0-9]/);
    }
  });

  it('has narration for every chapter with the same lines, kinds and sources as English', () => {
    for (const ch of CHAPTERS) {
      const t = bundle.chapters[ch.id];
      const e = en.chapters[ch.id];
      expect(t, ch.id).toBeTruthy();
      expect(t.title.trim()).not.toBe('');
      expect(t.subtitle.trim()).not.toBe('');
      expect(t.narration.map((l) => [l.kind, l.sources ?? []]), ch.id).toEqual(e.narration.map((l) => [l.kind, l.sources ?? []]));
      for (const line of t.narration) {
        expect(line.text.trim(), ch.id).not.toBe('');
        if (line.kind === 'quran') expect(localizedRefs(line.text).refs.length, `${bundle.code} ${ch.id}: ${line.text}`).toBeGreaterThan(0);
      }
    }
  });

  it('cites resolvable verses, and quotes them verbatim from the verse cited after the quotation', () => {
    for (const ch of CHAPTERS) bundle.chapters[ch.id].narration.forEach((line, i) => checkQuotes(`${ch.id}[${i}]`, line.text));
    for (const h of HOTSPOTS) {
      const info = bundle.hotspots[h.id];
      for (const s of [info.summary, info.role]) checkQuotes(`${h.id}`, s);
      for (const st of info.statements) checkQuotes(`${h.id}`, st.text);
    }
    for (const [k, v] of Object.entries(bundle.ui)) checkQuotes(`ui ${k}`, v);
    for (const [id, s] of Object.entries(bundle.sources ?? {})) checkQuotes(`source ${id}`, s.citation);
  });

  it('keeps the classifications, references and sources of every information panel', () => {
    for (const h of HOTSPOTS) {
      const a = en.hotspots[h.id];
      const b = bundle.hotspots[h.id];
      expect(b, h.id).toBeTruthy();
      expect(b.refs, h.id).toEqual(a.refs);
      expect(b.statements.map((s) => [s.kind, s.refs ?? [], s.sources ?? []]), h.id).toEqual(a.statements.map((s) => [s.kind, s.refs ?? [], s.sources ?? []]));
      for (const s of [b.title, b.summary, b.role, ...b.statements.map((x) => x.text)]) expect(s.trim(), h.id).not.toBe('');
    }
    expect(Object.keys(bundle.viewpoints).sort()).toEqual(Object.keys(en.viewpoints).sort());
    expect(Object.keys(bundle.classifications).sort()).toEqual(Object.keys(en.classifications).sort());
    expect(Object.keys(bundle.scenes).sort()).toEqual([...FREE_SCENE_IDS].sort());
  });

  it('localises every bibliography entry, keeping the hadith numbers', () => {
    const local = bundle.sources ?? {};
    expect(Object.keys(local).sort()).toEqual(SOURCES.map((s) => s.id).sort());
    for (const s of SOURCES) {
      const t = local[s.id];
      expect(t.short.trim(), s.id).not.toBe('');
      expect(t.citation.length, s.id).toBeGreaterThan(30);
      const n = s.kind === 'hadith' ? s.short.match(/(\d{3,4})$/)?.[1] : undefined;
      if (n) expect(fromArabicDigits(t.short.match(/([\u0660-\u0669]{3,4})$/)?.[1] ?? ''), s.id).toBe(Number(n));
    }
    expect(bundle.aboutQuran?.arabic.trim()).toBeTruthy();
    expect(bundle.aboutQuran?.translation.trim()).toBeTruthy();
  });

  it('writes numbers with Arabic-Indic digits and avoids the middle dot', () => {
    const texts: string[] = [];
    for (const ch of CHAPTERS) {
      const c = bundle.chapters[ch.id];
      texts.push(c.title, c.subtitle, ...c.narration.map((l) => l.text));
    }
    for (const h of HOTSPOTS) {
      const i = bundle.hotspots[h.id];
      texts.push(i.title, i.summary, i.role, ...i.statements.map((s) => s.text));
    }
    for (const s of Object.values(bundle.scenes)) texts.push(s.title, s.description);
    texts.push(...Object.values(bundle.viewpoints));
    for (const s of Object.values(bundle.sources ?? {})) texts.push(s.short, s.citation.replace(/Quran\.com|The Life of Muhammad/g, ''));
    for (const t of texts) {
      expect(t, `${bundle.code}: ${t}`).not.toMatch(/[0-9]/);
      expect(t, `${bundle.code}: ${t}`).not.toContain('·');
    }
  });
});

describe('Arabic-specific conventions', () => {
  it('labels al-Muyassar as tafsir, never as a translation', () => {
    expect(ar.ui['verses.tafsirLabel']).toContain('التفسير الميسر');
    expect(ar.ui['keyverse.translation']).not.toMatch(/ترجمة/);
    expect(ar.ui['verses.translationSource']).toContain('التفسير الميسر');
  });

  it('credits Hevi in Kurdish', () => {
    expect(ckb.ui['verses.translationSource']).toContain('هێڤی');
    expect(ckb.ui['keyverse.translation']).toContain('هێڤی');
  });
});

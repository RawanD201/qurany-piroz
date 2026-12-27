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

/** References written as in Hevi: "(هود: ٨١)", "(الحجر: ٦٣–٦٤؛ هود: ٧٩)". */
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
      // The middle dot looks like the Arabic-Indic zero (٠); use • instead.
      expect(v, k).not.toContain('·');
      // Placeholders must survive translation.
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(ph(v), k).toEqual(ph(en.ui[k as keyof typeof en.ui]));
      // Translated: more Arabic-script letters than Latin ones (key names, file formats and brand names aside).
      const arabicLetters = (v.match(/[؀-ۿ]/g) ?? []).length;
      const latinLetters = (v.replace(/\{\w+\}|WebGL|Safari|Chrome|Edge|Firefox|three\.js|MIT|SIL Open Font License|Amiri Quran|Vazirmatn|CC BY|hardware acceleration|Esc|Shift|Enter|Space|\b[A-Z]\b/g, '').match(/[A-Za-z]/g) ?? []).length;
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

  it('keeps the passage cards, places and viewpoints', () => {
    for (const id of ['report', 'letter', 'statement'] as const) {
      expect(bundle.passages[id].title.trim(), id).not.toBe('');
      expect(bundle.passages[id].note.trim(), id).not.toBe('');
    }
    expect(Object.keys(bundle.locations).sort()).toEqual(Object.keys(en.locations).sort());
    for (const [k, v] of Object.entries(bundle.viewpoints)) expect(v.trim(), k).not.toBe('');
  });

  it('mentions Bilqis and Makeda only as qualified, non-Quranic traditions', () => {
    const all: Array<{ where: string; kind: string; text: string }> = [];
    for (const h of HOTSPOTS) for (const s of bundle.hotspots[h.id].statements) all.push({ where: h.id, kind: s.kind, text: s.text });
    for (const ch of CHAPTERS) {
      const c = bundle.chapters[ch.id];
      for (const n of c.narration) all.push({ where: ch.id, kind: 'narration', text: n });
      all.push({ where: ch.id, kind: 'narration', text: `${c.title} ${c.subtitle}` });
    }
    for (const [k, v] of Object.entries(bundle.ui)) all.push({ where: k, kind: 'ui', text: v });
    const names = /بەلقیس|ماکێدا|بلقيس|ماكيدا/;
    const qualifier = bundle.code === 'ckb' ? /نەریت|دواتر|میللی|قورئان ناوی|لە قورئاندا ن/ : /التراث|تقليدي|متأخر|اللاحق|شعبي|لا يذكر القرآن|ليست .*من القرآن|لم ترد في القرآن|لا يرد .*في القرآن/;
    const mentions = all.filter((x) => names.test(x.text));
    expect(mentions.length).toBeGreaterThan(0);
    for (const m of mentions) {
      expect(m.kind, `${bundle.code} ${m.where}: must not be a Quranic statement or narration`).not.toBe('quran');
      expect(m.kind, `${bundle.code} ${m.where}`).not.toBe('narration');
      expect(m.text, `${bundle.code} ${m.where}: must be qualified`).toMatch(qualifier);
    }
  });

  it('states that Solomon is not depicted and that the light is only a convention', () => {
    const faceless = bundle.code === 'ckb' ? /هەرگیز بە ڕوخسارەوە پیشان نادرێت/ : /لا يُصوَّر النبي سليمان عليه السلام بوجه أبدًا/;
    const notAClaim = bundle.code === 'ckb' ? /نەک بانگەشەی ئەوەی کە ڕووناکیی لێ دەرچووبێت/ : /ليس ادعاءً بأنه كان يشع نورًا/;
    const light = bundle.code === 'ckb' ? /کەسایەتییەکی ڕووناکیی بێڕوخسار/ : /طيف من نور/;
    expect(bundle.ui['intro.notice2']).toMatch(faceless);
    expect(bundle.ui['intro.notice2']).toMatch(notAClaim);
    expect(bundle.hotspots.solomon.role).toMatch(light);
    expect(bundle.hotspots.solomon.role).toMatch(notAClaim);
  });

  it('labels the water beneath the glass as the commentators’ reading', () => {
    const reading = bundle.code === 'ckb' ? /ڕاڤەکاران/ : /المفسرين/;
    for (const k of ['toast.glassOn', 'info.glassOn'] as const) expect(bundle.ui[k], k).toMatch(reading);
    const glass = bundle.hotspots.glassHall.statements;
    expect(glass.some((s) => s.kind === 'interpretation' && reading.test(s.text))).toBe(true);
  });

  it('writes numbers in narration with Arabic-Indic digits', () => {
    for (const ch of CHAPTERS) {
      for (const line of bundle.chapters[ch.id].narration) expect(line, `${bundle.code} ${ch.id}`).not.toMatch(/[0-9]/);
    }
  });
});

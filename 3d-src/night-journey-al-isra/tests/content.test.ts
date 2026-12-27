/**
 * Content integrity: Quranic accuracy, the separation of the verse from other
 * sources, labelling, and narrative consistency.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, PHRASE_CHAPTER } from '../src/content/chapters';
import { OBJECTS } from '../src/content/objects';
import { SOURCES } from '../src/content/sources';
import { ENV_KEYS, EnvTimeline, createEnv } from '../src/core/env';
import type { ObjectId, SourceId, SourceKind, VerseKey } from '../src/core/types';
import { BASMALA_17, QURAN_ARABIC, TANZIL_NOTICE } from '../src/content/quran/arabic';
import { ISRA_VERSE, PHRASES, RELATED, arabicText, arabicWords, hasVerse, keysInRange, translationSource } from '../src/content/quran';
import { content } from '../src/i18n/en/content';
import { ui } from '../src/i18n/en/ui';

const en = translationSource('en');

interface Block {
  where: string;
  kind: SourceKind;
  text: string;
  refs: VerseKey[];
  sources: SourceId[];
  ar?: string;
}

function allBlocks(): Block[] {
  const out: Block[] = [];
  for (const ch of CHAPTERS) {
    for (const cue of ch.cues) {
      out.push({ where: `${ch.id}.${cue.key}`, kind: cue.kind, text: content.chapters[ch.id].cues[cue.key], refs: cue.refs, sources: cue.sources ?? [], ar: cue.ar });
    }
  }
  for (const [id, def] of Object.entries(OBJECTS) as Array<[ObjectId, (typeof OBJECTS)[ObjectId]]>) {
    for (const s of def.sections) {
      out.push({ where: `${id}.${s.key}`, kind: s.kind, text: content.objects[id].sections[s.key], refs: s.refs, sources: s.sources ?? [], ar: s.ar });
    }
  }
  return out;
}

describe('Quran data', () => {
  it('bundles 17:1 and the related verses only', () => {
    expect(Object.keys(QURAN_ARABIC).sort()).toEqual(['17:1', '17:60', '53:13', '53:14', '53:15', '53:16', '53:17', '53:18'].sort());
    expect(Object.keys(en.verses).length).toBe(8);
    for (const r of RELATED) for (const k of keysInRange(r)) expect(hasVerse(k), k).toBe(true);
  });

  it('has the exact Arabic and English text of 17:1, as in the saved Tanzil source', () => {
    // Compare with the saved source files rather than retyped Arabic (combining marks
    // can be ordered differently when typed, while looking identical).
    const xml = readFileSync(resolve(__dirname, '../scripts/quran-source/tanzil-uthmani-extract.xml'), 'utf8');
    const sura17 = xml.slice(xml.indexOf('<sura index="17"'), xml.indexOf('</sura>', xml.indexOf('<sura index="17"')));
    const m = /<aya index="1" text="([^"]+)"/.exec(sura17);
    expect(m).toBeTruthy();
    expect(arabicText('17:1')).toBe(m![1]);
    const txt = readFileSync(resolve(__dirname, '../scripts/quran-source/tanzil-en.pickthall-extract.txt'), 'utf8');
    const line = txt.split('\n').find((l) => l.startsWith('17|1|'))!;
    expect(en.verses['17:1']).toBe(line.slice('17|1|'.length).trim());
    expect(en.verses['17:1']).toBe(
      'Glorified be He Who carried His servant by night from the Inviolable Place of Worship to the Far distant place of worship the neighbourhood whereof We have blessed, that We might show him of Our tokens! Lo! He, only He, is the Hearer, the Seer.',
    );
    // The words of the verse (by skeleton, independent of mark order).
    expect(arabicText('17:1').split(' ').length).toBe(22);
  });

  it('keeps the Basmala out of verse 1 and shows it separately', () => {
    for (const [k, v] of Object.entries(QURAN_ARABIC)) expect(v.startsWith('بِسْمِ'), k).toBe(false);
    expect(BASMALA_17.startsWith('بِسْمِ')).toBe(true);
  });

  it('identifies its sources and keeps the Tanzil notice', () => {
    expect(en.translator).toContain('Pickthall');
    expect(en.license.toLowerCase()).toContain('public domain');
    expect(TANZIL_NOTICE).toContain('Tanzil');
    expect(TANZIL_NOTICE).toContain('CHANGING IT IS NOT ALLOWED');
  });

  it('splits 17:1 into seven phrases that rebuild the whole verse', () => {
    expect(PHRASES.length).toBe(7);
    // Arabic: the phrases plus the single pause mark between phrases 6 and 7.
    const words = arabicText('17:1').split(' ');
    const covered = new Set<number>();
    for (const p of PHRASES) for (let i = p.from; i < p.to; i++) covered.add(i);
    const missing = words.map((_, i) => i).filter((i) => !covered.has(i));
    expect(missing.map((i) => words[i])).toEqual(['ۚ']);
    // English: in order, each phrase a verbatim excerpt.
    let pos = 0;
    for (const p of PHRASES) {
      const at = en.verses['17:1'].indexOf(p.en, pos);
      expect(at, p.en).toBeGreaterThanOrEqual(pos);
      pos = at + p.en.length;
    }
  });

  it('maps every phrase to exactly one chapter', () => {
    expect([...PHRASE_CHAPTER].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    PHRASES.forEach((p, i) => expect(CHAPTERS[PHRASE_CHAPTER[i]].phraseAr).toBe(arabicWords('17:1', p.from, p.to)));
  });
});

describe('Labelled text', () => {
  const blocks = allBlocks();

  it('has text for every cue and section', () => {
    for (const b of blocks) expect(b.text?.length ?? 0, b.where).toBeGreaterThan(5);
  });

  it('quotes the Quran verbatim in English and Arabic', () => {
    for (const b of blocks.filter((x) => x.kind === 'quran')) {
      expect(b.refs.length, b.where).toBe(1);
      const verse = b.refs[0];
      expect(en.verses[verse], b.where).toContain(b.text);
      expect(b.ar, `${b.where} needs its Arabic`).toBeTruthy();
      expect(arabicText(verse), b.where).toContain(b.ar!);
    }
  });

  it('gives each guided chapter exactly one phrase of 17:1, quoted in Arabic and English', () => {
    CHAPTERS.forEach((ch, i) => {
      const quotes = ch.cues.filter((c) => c.kind === 'quran' && c.refs[0] === ISRA_VERSE);
      expect(quotes.length, ch.id).toBe(1);
      const phrase = PHRASES[PHRASE_CHAPTER.indexOf(i)];
      expect(content.chapters[ch.id].cues[quotes[0].key], ch.id).toBe(phrase.en);
      expect(quotes[0].ar, ch.id).toBe(ch.phraseAr);
    });
  });

  it('cites a collection and number for every hadith text', () => {
    for (const b of blocks.filter((x) => x.kind === 'hadith')) {
      expect(b.sources.length, b.where).toBeGreaterThan(0);
      expect(b.sources.every((s) => SOURCES[s].type === 'hadith' || SOURCES[s].type === 'history'), b.where).toBe(true);
      // The number is named in the text itself, so a reader always sees where it comes from.
      const named = b.sources.filter((s) => SOURCES[s].type === 'hadith').some((s) => b.text.includes(SOURCES[s].cite.replace(/^Sahih (al-Bukhari|Muslim) /, '')));
      expect(named, b.where).toBe(true);
    }
  });

  it('attributes every commentary and history text', () => {
    for (const b of blocks.filter((x) => x.kind === 'commentary')) {
      expect(b.sources.length, b.where).toBeGreaterThan(0);
      const names = /(al-Tabari|Ibn Kathir|al-Zamakhshari|Ibn Ishaq|commentators|Sahih|scholars)/i;
      expect(names.test(b.text), b.where).toBe(true);
    }
  });

  it('never presents hadith details as if they were in the verse', () => {
    const verseKinds = blocks.filter((b) => b.kind === 'quran' || b.kind === 'summary');
    for (const b of verseKinds) {
      expect(/Buraq|Gabriel|heaven|prophets|prayer|milk|Miʿraj|ascension/i.test(b.text), b.where).toBe(false);
    }
  });

  it('never claims that the verse describes the Prophet as light', () => {
    const lightTexts = [content.chapters.makkah.cues.m5, content.objects.light.sections.symbol, content.objects.light.sections.verse, ui.intro.depiction, ui.about.depiction];
    for (const t of lightTexts) expect(/not a claim|does not say|not a portrait|never depicted|no face/i.test(t), t).toBe(true);
  });

  it('labels the verses of An-Najm as not part of 17:1', () => {
    expect(content.chapters.signs.cues.s5).toMatch(/not from 17:1/);
    expect(content.objects.ascension.sections.connection).toMatch(/not from 17:1/);
  });

  it('only cites known sources', () => {
    for (const b of blocks) for (const s of b.sources) expect(SOURCES[s], `${b.where} → ${s}`).toBeTruthy();
  });

  it('links hadith to sunnah.com with the cited number', () => {
    for (const [id, s] of Object.entries(SOURCES)) {
      if (s.type !== 'hadith') continue;
      const num = id.split('-')[1];
      expect(s.url, id).toBe(`https://sunnah.com/${id.split('-')[0]}:${num}`);
      expect(s.cite.endsWith(num), id).toBe(true);
    }
  });
});

describe('Chapters', () => {
  it('has seven chapters in the order of the journey', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['makkah', 'departure', 'journey', 'aqsa', 'blessed', 'signs', 'return']);
  });

  it('references only bundled verses', () => {
    for (const ch of CHAPTERS) {
      for (const k of [...ch.refs, ...ch.cues.flatMap((c) => c.refs), ...ch.reading.flatMap(keysInRange)]) expect(hasVerse(k), `${ch.id} ${k}`).toBe(true);
    }
  });

  it('has a complete first keyframe at t = 0', () => {
    for (const ch of CHAPTERS) {
      expect(ch.env[0].t, ch.id).toBe(0);
      for (const key of ENV_KEYS) expect(typeof ch.env[0][key], `${ch.id}.${key}`).toBe('number');
    }
  });

  it('is continuous: each chapter starts where the previous ended', () => {
    for (let i = 1; i < CHAPTERS.length; i++) {
      const end = new EnvTimeline(CHAPTERS[i - 1].env).evaluate(1, createEnv());
      const start = new EnvTimeline(CHAPTERS[i].env).evaluate(0, createEnv());
      for (const key of ENV_KEYS) expect(start[key], `${CHAPTERS[i].id}.${key}`).toBeCloseTo(end[key], 6);
    }
  });

  it('gives captions time to be read and never overlaps them', () => {
    for (const ch of CHAPTERS) {
      let lastEnd = 0;
      for (const cue of [...ch.cues].sort((a, b) => a.at - b.at)) {
        const text = content.chapters[ch.id].cues[cue.key];
        const words = text.split(/\s+/).length;
        expect(cue.at, `${ch.id}.${cue.key}`).toBeGreaterThanOrEqual(lastEnd);
        expect(cue.at + cue.dur, `${ch.id}.${cue.key}`).toBeLessThanOrEqual(ch.duration);
        // At least ~3.4 words per second at normal pace, and never under 7 s.
        expect(cue.dur, `${ch.id}.${cue.key} (${words} words)`).toBeGreaterThanOrEqual(Math.max(7, words / 3.4));
        lastEnd = cue.at + cue.dur;
      }
    }
  });

  it('has camera keys spanning 0..1 in order', () => {
    for (const ch of CHAPTERS) {
      expect(ch.camera[0].t, ch.id).toBe(0);
      expect(ch.camera[ch.camera.length - 1].t, ch.id).toBe(1);
      for (let i = 1; i < ch.camera.length; i++) expect(ch.camera[i].t).toBeGreaterThan(ch.camera[i - 1].t);
    }
  });

  it('tells the journey in order: Makkah, the path, al-Aqsa, the rising, the return before dawn', () => {
    const at = (i: number, u: number) => new EnvTimeline(CHAPTERS[i].env).evaluate(u, createEnv());
    expect(at(0, 0).light).toBe(0);
    expect(at(0, 1).light).toBe(1);
    expect(at(1, 0).lightPath).toBe(0);
    expect(at(1, 1).lightPath).toBeGreaterThan(0.03);
    expect(at(2, 1).lightPath).toBeGreaterThan(0.9);
    expect(at(3, 1).lightPath).toBe(1);
    expect(at(5, 0).ascend).toBe(0);
    expect(at(5, 1).ascend).toBe(1);
    expect(at(6, 0.6).lightPath).toBeCloseTo(0, 3);
    // The whole account happens at night; dawn only begins in the last chapter.
    for (let i = 0; i < 6; i++) expect(at(i, 1).hour, CHAPTERS[i].id).toBeLessThan(26);
    expect(at(6, 1).hour).toBeGreaterThan(29);
    // The light moves forward only on the way there.
    for (let i = 1; i <= 3; i++) {
      let prev = -1;
      for (let u = 0; u <= 1.0001; u += 0.01) {
        const p = at(i, u).lightPath;
        expect(p, `${CHAPTERS[i].id} @${u.toFixed(2)}`).toBeGreaterThanOrEqual(prev - 1e-9);
        prev = p;
      }
    }
  });
});

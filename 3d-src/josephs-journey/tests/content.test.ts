import { describe, expect, it } from 'vitest';
import { CHAPTERS, chapterDuration } from '../src/content/chapters';
import { DREAM_SYMBOLS, OBJECTS, REFLECTION } from '../src/content/objects';
import { content } from '../src/i18n/en/content';
import { ui } from '../src/i18n/en/ui';
import { QURAN_ARABIC } from '../src/content/quran/arabic';
import { PICKTHALL, TRANSLATION_CORRECTIONS } from '../src/content/quran/translation-en-pickthall';
import { PASSAGE, SECTIONS, hasVerse, keysInRange, translationText } from '../src/content/quran';
import type { ObjectId, SourceKind, VerseKey } from '../src/core/types';
import { ENV_KEYS } from '../src/core/env';
import { SYMBOLS, SYMBOL_ORDER } from '../src/world/stages/dream/layout';

const ALL_KEYS = keysInRange(PASSAGE);

/** Interpretations must say whose view they are (or that they are a translation note). */
const ATTRIBUTION = /(al-Tabari|Ibn Kathir|[Cc]ommentators|Translation note|Pickthall|translators)/;

function shotText(chapterId: string, shot: number, key: string): string {
  const ch = content.chapters[chapterId as keyof typeof content.chapters];
  return ch.shots[shot]?.[key] ?? '';
}

describe('Quran data', () => {
  it('bundles Surah Yusuf 12:4–101 exactly, Arabic and translation', () => {
    expect(ALL_KEYS.length).toBe(98);
    expect(Object.keys(QURAN_ARABIC).sort()).toEqual([...ALL_KEYS].sort());
    expect(Object.keys(PICKTHALL.verses).sort()).toEqual([...ALL_KEYS].sort());
    for (const k of ALL_KEYS) {
      expect(QURAN_ARABIC[k].length).toBeGreaterThan(10);
      expect(/[؀-ۿ]/.test(QURAN_ARABIC[k])).toBe(true);
      expect(translationText(k).length).toBeGreaterThan(10);
    }
  });

  it('contains no Basmala (the passage starts at 12:4)', () => {
    expect(hasVerse('12:1')).toBe(false);
    expect(QURAN_ARABIC['12:4'].startsWith('بِسْمِ')).toBe(false);
  });

  it('applies the documented digitisation corrections and nothing else', () => {
    expect(TRANSLATION_CORRECTIONS.map((c) => c.key)).toEqual(['12:13', '12:22', '12:31']);
    for (const c of TRANSLATION_CORRECTIONS) {
      const v = PICKTHALL.verses[c.key];
      expect(v).toContain(c.corrected);
      expect(v).not.toContain(c.digital);
    }
    expect(PICKTHALL.verses['12:22'].startsWith('And when he reached his prime')).toBe(true);
  });

  it('covers the passage in sections without gaps', () => {
    let next = 4;
    for (const s of SECTIONS) {
      expect(s.range.from).toBe(next);
      next = s.range.to + 1;
    }
    expect(next).toBe(102);
  });
});

describe('Chapters', () => {
  it('has the ten chapters of the brief in order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['dream', 'well', 'caravan', 'household', 'prison', 'kings-dream', 'release', 'storehouses', 'brothers', 'reunion']);
  });

  it('reading ranges cover 12:4–101 once each, in order', () => {
    const seen: VerseKey[] = [];
    for (const ch of CHAPTERS) for (const r of ch.reading) seen.push(...keysInRange(r));
    expect(seen).toEqual(ALL_KEYS);
  });

  it('references only bundled verses', () => {
    for (const ch of CHAPTERS) {
      for (const r of ch.refs) expect(hasVerse(r), `${ch.id} ref ${r}`).toBe(true);
      for (const sh of ch.shots) for (const c of sh.cues) for (const r of c.refs) expect(hasVerse(r), `${ch.id} ${c.key} ${r}`).toBe(true);
    }
  });

  it('every shot has a stage, a camera path and keyframes inside 0..1', () => {
    for (const ch of CHAPTERS) {
      expect(ch.shots.length).toBeGreaterThan(0);
      expect(ch.explore.shot).toBeGreaterThanOrEqual(0);
      expect(ch.explore.shot).toBeLessThan(ch.shots.length);
      for (const sh of ch.shots) {
        expect(sh.duration).toBeGreaterThan(8);
        expect(sh.camera.length).toBeGreaterThan(0);
        for (const k of sh.camera) expect(k.t >= 0 && k.t <= 1).toBe(true);
        for (const kf of sh.env) {
          expect(kf.t >= 0 && kf.t <= 1).toBe(true);
          for (const key of Object.keys(kf)) if (key !== 't') expect(ENV_KEYS).toContain(key);
        }
        for (const keys of Object.values(sh.actors)) {
          for (let i = 1; i < keys.length; i++) expect(keys[i].t).toBeGreaterThanOrEqual(keys[i - 1].t);
        }
      }
    }
    const total = CHAPTERS.reduce((s, c) => s + chapterDuration(c), 0);
    expect(total).toBeGreaterThan(20 * 60);
  });

  it('captions fit their shots, do not overlap and can be read in time', () => {
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        let end = 0;
        for (const c of sh.cues) {
          expect(c.at).toBeGreaterThanOrEqual(end);
          end = c.at + c.dur;
          expect(end).toBeLessThanOrEqual(sh.duration);
          const text = shotText(ch.id, si, c.key);
          expect(text, `${ch.id} shot ${si} ${c.key}`).not.toBe('');
          // ~15 characters per second at least, plus a moment to look.
          expect(c.dur, `${ch.id} shot ${si} ${c.key} too short for its text`).toBeGreaterThanOrEqual(text.length / 17 + 1);
        }
        // Every text in the locale is used by a cue.
        const keys = Object.keys(content.chapters[ch.id].shots[si] ?? {});
        expect(keys.sort()).toEqual(sh.cues.map((c) => c.key).sort());
      });
      expect(content.chapters[ch.id].shots.length).toBe(ch.shots.length);
    }
  });

  it('Quran captions are verbatim excerpts of the cited verse', () => {
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        for (const c of sh.cues) {
          if (c.kind !== 'quran') continue;
          expect(c.refs.length).toBeGreaterThan(0);
          const text = shotText(ch.id, si, c.key);
          expect(translationText(c.refs[0]), `${ch.id} shot ${si} ${c.key}`).toContain(text);
        }
      });
    }
  });

  it('summaries cite verses and interpretations are attributed', () => {
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        for (const c of sh.cues) {
          const text = shotText(ch.id, si, c.key);
          if (c.kind === 'summary') expect(c.refs.length, `${ch.id} ${si} ${c.key}`).toBeGreaterThan(0);
          if (c.kind === 'interpretation') expect(text, `${ch.id} ${si} ${c.key}`).toMatch(ATTRIBUTION);
        }
      });
    }
  });
});

describe('Objects, dream symbols, reflection', () => {
  it('every object has text for each section; Quran sections are verbatim', () => {
    for (const [id, def] of Object.entries(OBJECTS) as Array<[ObjectId, (typeof OBJECTS)[ObjectId]]>) {
      const tx = content.objects[id];
      expect(tx, id).toBeTruthy();
      expect(Object.keys(tx.sections).sort(), id).toEqual(def.sections.map((s) => s.key).sort());
      for (const s of def.sections) {
        const text = tx.sections[s.key];
        expect(text.length, `${id}.${s.key}`).toBeGreaterThan(10);
        for (const r of s.refs) expect(hasVerse(r)).toBe(true);
        if (s.kind === 'quran') expect(translationText(s.refs[0]), `${id}.${s.key}`).toContain(text);
        if (s.kind === 'interpretation') expect(text, `${id}.${s.key}`).toMatch(ATTRIBUTION);
        if (s.kind === 'summary') expect(s.refs.length).toBeGreaterThan(0);
      }
    }
  });

  it('the king’s dream has exactly four symbols of seven, and no others', () => {
    expect(DREAM_SYMBOLS.map((d) => d.id)).toEqual([...SYMBOL_ORDER]);
    expect(Object.keys(SYMBOLS).sort()).toEqual([...SYMBOL_ORDER].sort());
    for (const id of SYMBOL_ORDER) expect(SYMBOLS[id].items.length).toBe(7);
    expect(Object.keys(content.dream.symbols).sort()).toEqual([...SYMBOL_ORDER].sort());
  });

  it('dream explorer texts quote 12:43 and Joseph’s answer verbatim; meanings are attributed', () => {
    for (const d of DREAM_SYMBOLS) {
      const t = content.dream.symbols[d.id];
      expect(translationText(d.seenRef)).toContain(t.seen);
      expect(translationText(d.answerRef)).toContain(t.answer);
      expect(t.meaning).toMatch(ATTRIBUTION);
    }
    expect(translationText('12:49')).toContain(content.dream.reliefQuote);
    expect(content.dream.reliefNote).toMatch(ATTRIBUTION);
  });

  it('reflection items cite verses', () => {
    for (const r of REFLECTION) {
      expect(content.reflection[r.key]).toBeTruthy();
      expect(r.refs.length).toBeGreaterThan(0);
      if (r.kind === ('quran' as SourceKind)) expect(translationText(r.refs[0])).toContain(content.reflection[r.key]);
    }
  });
});

describe('Restraint', () => {
  const allText = JSON.stringify(content) + JSON.stringify(ui);

  it('does not use names the Quran does not give', () => {
    for (const name of ['Zulaykha', 'Zuleikha', 'Zuleika', 'Potiphar', 'Qitfir', 'Itfir', 'Benjamin', 'Binyamin', 'Rachel', 'Rahil', 'Judah', 'Yahudha', 'Reuben', 'Rubil', 'Simeon', 'Shamun', 'Rayyan', 'Apophis']) {
      expect(allText.includes(name), name).toBe(false);
    }
  });

  it('gives no historical dates', () => {
    expect(/\b\d{3,4}\s?(BC|BCE|B\.C\.|AD|CE)\b/.test(JSON.stringify(content))).toBe(false);
    expect(/\b(dynasty|Hyksos|pharaoh)\b/i.test(JSON.stringify(content))).toBe(false);
  });

  it('does not place the well', () => {
    const t = JSON.stringify(content);
    expect(/Dothan|Nablus|Shechem|Jordan|Tiberias|Hebron/.test(t)).toBe(false);
  });
});

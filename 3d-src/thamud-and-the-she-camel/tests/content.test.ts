/**
 * Content integrity: Quranic accuracy, labelling and narrative consistency.
 */
import { describe, expect, it } from 'vitest';
import { ATTACK_CHAPTER, CHAPTERS } from '../src/content/chapters';
import { OBJECTS, REFLECTION } from '../src/content/objects';
import { ENV_KEYS, EnvTimeline, createEnv } from '../src/core/env';
import type { EnvState, ObjectId, VerseKey } from '../src/core/types';
import { QURAN_ARABIC, TANZIL_NOTICE } from '../src/content/quran/arabic';
import { PASSAGES, SUPPORTING, arabicText, hasVerse, keysInRange, translationSource } from '../src/content/quran';
import { content } from '../src/i18n/en/content';
import { CAMEL_STOPS } from '../src/world/layout';

const en = translationSource('en');

function allChapterRefs(): VerseKey[] {
  const out: VerseKey[] = [];
  for (const ch of CHAPTERS) {
    out.push(...ch.refs);
    for (const cue of ch.cues) out.push(...cue.refs);
    for (const r of ch.reading) out.push(...keysInRange(r));
  }
  return out;
}

/** Samples a chapter's environment every `step` seconds. */
function sample(index: number, step = 0.25): Array<{ t: number; env: EnvState }> {
  const ch = CHAPTERS[index];
  const tl = new EnvTimeline(ch.env);
  const out: Array<{ t: number; env: EnvState }> = [];
  for (let t = 0; t <= ch.duration + 1e-6; t += step) out.push({ t, env: tl.evaluate(t / ch.duration, createEnv()) });
  return out;
}

describe('Quran data', () => {
  it('bundles the 57 verses of the six main passages and 13 supporting verses', () => {
    const main = PASSAGES.flatMap(keysInRange);
    const supporting = SUPPORTING.flatMap(keysInRange);
    expect(main.length).toBe(57);
    expect(supporting.length).toBe(13);
    for (const k of [...main, ...supporting]) {
      expect(hasVerse(k), k).toBe(true);
      expect(arabicText(k).length, k).toBeGreaterThan(5);
      expect(/[ء-ي]/.test(arabicText(k)), k).toBe(true);
      expect(en.verses[k]?.length ?? 0, k).toBeGreaterThan(5);
    }
    expect(Object.keys(QURAN_ARABIC).length).toBe(70);
    expect(Object.keys(en.verses).length).toBe(70);
  });

  it('covers exactly the passages named in the brief', () => {
    expect(PASSAGES).toEqual([
      { surah: 7, from: 73, to: 79 },
      { surah: 11, from: 61, to: 68 },
      { surah: 26, from: 141, to: 159 },
      { surah: 27, from: 45, to: 53 },
      { surah: 54, from: 23, to: 31 },
      { surah: 91, from: 11, to: 15 },
    ]);
  });

  it('does not include the Basmala in any verse', () => {
    for (const [k, v] of Object.entries(QURAN_ARABIC)) expect(v.startsWith('بِسْمِ'), k).toBe(false);
  });

  it('identifies the translation source and keeps the Tanzil notice', () => {
    expect(en.translator).toContain('Pickthall');
    expect(en.license.toLowerCase()).toContain('public domain');
    expect(TANZIL_NOTICE).toContain('Tanzil');
    expect(TANZIL_NOTICE).toContain('CHANGING IT IS NOT ALLOWED');
  });

  it('spot-checks key verses against the translation', () => {
    expect(en.verses['11:65']).toContain('three days');
    expect(en.verses['26:155']).toContain('appointed day');
    expect(en.verses['54:28']).toContain('shared');
    expect(en.verses['7:78']).toContain('earthquake');
    expect(en.verses['11:67']).toContain('Cry');
  });
});

describe('Chapters', () => {
  it('has ten chapters in narrative order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      'settlement', 'message', 'response', 'sign', 'water', 'attack', 'warning', 'punishment', 'aftermath', 'review',
    ]);
  });

  it('references only bundled verses', () => {
    for (const k of allChapterRefs()) expect(hasVerse(k), k).toBe(true);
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

  it('times cues inside the chapter without overlaps', () => {
    for (const ch of CHAPTERS) {
      let lastEnd = 0;
      for (const cue of [...ch.cues].sort((a, b) => a.at - b.at)) {
        expect(cue.at, `${ch.id}.${cue.key}`).toBeGreaterThanOrEqual(lastEnd);
        expect(cue.at + cue.dur, `${ch.id}.${cue.key}`).toBeLessThanOrEqual(ch.duration);
        expect(cue.dur, `${ch.id}.${cue.key}`).toBeGreaterThanOrEqual(5);
        lastEnd = cue.at + cue.dur;
      }
    }
  });

  it('quotes the Quran in every chapter', () => {
    for (const ch of CHAPTERS) expect(ch.cues.some((c) => c.kind === 'quran'), ch.id).toBe(true);
  });

  it('has camera keys spanning 0..1 in order (including the gentle path)', () => {
    for (const ch of CHAPTERS) {
      for (const keys of [ch.camera, ch.cameraGentle].filter(Boolean)) {
        expect(keys![0].t, ch.id).toBe(0);
        expect(keys![keys!.length - 1].t, ch.id).toBe(1);
        for (let i = 1; i < keys!.length; i++) expect(keys![i].t).toBeGreaterThan(keys![i - 1].t);
      }
    }
  });

  it('marks only the attack chapter as sensitive and gives it a gentle camera', () => {
    expect(ATTACK_CHAPTER).toBe(5);
    CHAPTERS.forEach((ch, i) => {
      expect(!!ch.sensitive, ch.id).toBe(i === ATTACK_CHAPTER);
      expect(!!ch.cameraGentle, ch.id).toBe(i === ATTACK_CHAPTER);
    });
  });
});

describe('Narrative events (staged as the verses describe)', () => {
  it('moves the she-camel forward only, at a walking pace while visible', () => {
    CHAPTERS.forEach((ch, i) => {
      const s = sample(i, 0.2);
      for (let k = 1; k < s.length; k++) {
        const a = s[k - 1].env;
        const b = s[k].env;
        expect(b.camelPath, ch.id).toBeGreaterThanOrEqual(a.camelPath - 1e-6);
        const speed = (b.camelPath - a.camelPath) / 0.2;
        if (Math.min(a.camel, b.camel) > 0.5) expect(speed, `${ch.id} at ${s[k].t.toFixed(1)}s`).toBeLessThan(2.2);
      }
    });
  });

  it('shows her drinking at the trough on her day, and grazing on the people’s day', () => {
    const w = sample(CHAPTERS.findIndex((c) => c.id === 'water'));
    const drinking = w.filter((x) => x.env.camelDrink > 0.9);
    expect(drinking.length).toBeGreaterThan(10);
    for (const x of drinking) {
      expect(x.env.camelPath).toBeCloseTo(CAMEL_STOPS.trough, 3);
      expect(x.env.waterDay).toBeGreaterThan(0.9);
    }
    const theirs = w.filter((x) => x.env.waterDay < -0.9);
    expect(theirs.length).toBeGreaterThan(10);
    expect(w[w.length - 1].env.camelGraze).toBeGreaterThan(0.9);
  });

  it('ends the attack chapter with the she-camel gone and the plotters gone', () => {
    const a = sample(ATTACK_CHAPTER);
    const end = a[a.length - 1].env;
    expect(end.camelFall).toBe(1);
    expect(end.camel).toBe(0);
    expect(end.plot).toBe(1);
    // She has fallen before she fades.
    const fading = a.find((x) => x.env.camel < 0.99)!;
    expect(fading.env.camelFall).toBeGreaterThan(0.95);
  });

  it('counts three days of respite before the punishment', () => {
    const w = sample(CHAPTERS.findIndex((c) => c.id === 'warning'));
    const days = new Set(w.map((x) => Math.round(x.env.warningDay)).filter((d) => d > 0));
    expect([...days].sort()).toEqual([1, 2, 3]);
    // Three nights: the sun sets three times.
    let sunsets = 0;
    for (let k = 1; k < w.length; k++) if (w[k - 1].env.sunElevation >= 0 && w[k].env.sunElevation < 0) sunsets++;
    expect(sunsets).toBe(3);
  });

  it('sees the believers leave before the Cry, which comes toward morning', () => {
    const p = sample(CHAPTERS.findIndex((c) => c.id === 'punishment'));
    const firstBlast = p.find((x) => x.env.blast > 0.05)!;
    expect(firstBlast.env.exodus).toBeGreaterThan(0.95);
    expect(firstBlast.env.sunElevation).toBeLessThan(0);
    // "morning found them" (7:78): the chapter ends after sunrise, with no life left.
    const end = p[p.length - 1].env;
    expect(end.sunElevation).toBeGreaterThan(0);
    expect(end.life).toBe(0);
    expect(end.ruin).toBe(1);
    for (const x of p) if (x.env.blast > 0.15) expect(x.env.life, `t=${x.t}`).toBeLessThan(0.01);
  });

  it('keeps the aftermath empty and settles the dust', () => {
    const a = sample(CHAPTERS.findIndex((c) => c.id === 'aftermath'));
    for (const x of a) {
      expect(x.env.life).toBe(0);
      expect(x.env.camel).toBe(0);
      expect(x.env.crowd).toBe(0);
    }
    expect(a[a.length - 1].env.dust).toBeLessThan(a[0].env.dust);
  });
});

describe('English text', () => {
  it('has a title, subtitle and text for every cue', () => {
    for (const ch of CHAPTERS) {
      const t = content.chapters[ch.id];
      expect(t.title.length, ch.id).toBeGreaterThan(2);
      expect(t.subtitle.length, ch.id).toBeGreaterThan(2);
      for (const cue of ch.cues) expect(t.cues[cue.key]?.length ?? 0, `${ch.id}.${cue.key}`).toBeGreaterThan(5);
    }
  });

  it('quotes the translation verbatim in every Quran cue', () => {
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        if (cue.kind !== 'quran') continue;
        expect(cue.refs.length, `${ch.id}.${cue.key}`).toBeGreaterThan(0);
        const text = content.chapters[ch.id].cues[cue.key];
        expect(en.verses[cue.refs[0]].includes(text), `${ch.id}.${cue.key} not verbatim in ${cue.refs[0]}`).toBe(true);
      }
    }
  });

  it('cites verses for every summary', () => {
    for (const ch of CHAPTERS) for (const cue of ch.cues) if (cue.kind === 'summary') expect(cue.refs.length, `${ch.id}.${cue.key}`).toBeGreaterThan(0);
  });

  it('attributes every interpretation', () => {
    const attributed = /(commentators|scholars|Sahih al-Bukhari|Pickthall renders|The verses name)/i;
    const texts: string[] = [];
    for (const ch of CHAPTERS) for (const cue of ch.cues) if (cue.kind === 'interpretation') texts.push(content.chapters[ch.id].cues[cue.key]);
    for (const o of Object.values(OBJECTS)) for (const s of o.sections) if (s.kind === 'interpretation') texts.push(content.objects[o.id].sections[s.key]);
    for (const s of REFLECTION) if (s.kind === 'interpretation') texts.push(content.reflection[s.key]);
    expect(texts.length).toBeGreaterThan(5);
    for (const t of texts) expect(attributed.test(t), t.slice(0, 60)).toBe(true);
  });

  it('never presents a miraculous origin of the she-camel as Quranic', () => {
    const all = [
      ...Object.values(content.chapters).flatMap((c) => Object.values(c.cues)),
      ...Object.values(content.objects).flatMap((o) => Object.values(o.sections)),
    ];
    for (const t of all) {
      if (/out of a rock|from a rock/i.test(t)) expect(/not in the Quran|not from the Quran/.test(t), t).toBe(true);
    }
  });

  it('states that Prophet Salih is not depicted', () => {
    const all = Object.values(content.chapters).flatMap((c) => Object.values(c.cues)).join(' ');
    expect(all).toContain('Prophet Salih is not depicted');
  });
});

describe('Inspectable objects', () => {
  const ids = Object.keys(OBJECTS) as ObjectId[];

  it('has a name and text for every section', () => {
    for (const id of ids) {
      expect(content.objects[id].name.length, id).toBeGreaterThan(2);
      for (const s of OBJECTS[id].sections) expect(content.objects[id].sections[s.key]?.length ?? 0, `${id}.${s.key}`).toBeGreaterThan(5);
    }
  });

  it('labels each object with at least one Quranic section and one reconstruction note', () => {
    for (const id of ids) {
      const kinds = OBJECTS[id].sections.map((s) => s.kind);
      expect(kinds.includes('quran') || kinds.includes('summary'), id).toBe(true);
      expect(kinds.includes('reconstruction'), id).toBe(true);
    }
  });

  it('quotes verbatim and references only bundled verses', () => {
    for (const id of ids) {
      for (const k of OBJECTS[id].refs) expect(hasVerse(k), `${id} ${k}`).toBe(true);
      for (const s of OBJECTS[id].sections) {
        for (const k of s.refs) expect(hasVerse(k), `${id}.${s.key} ${k}`).toBe(true);
        if (s.kind === 'quran') expect(en.verses[s.refs[0]].includes(content.objects[id].sections[s.key]), `${id}.${s.key}`).toBe(true);
      }
    }
  });

  it('has reflection text for every reflection section', () => {
    for (const s of REFLECTION) {
      expect(content.reflection[s.key]?.length ?? 0, s.key).toBeGreaterThan(10);
      for (const k of s.refs) expect(hasVerse(k), `${s.key} ${k}`).toBe(true);
    }
  });
});

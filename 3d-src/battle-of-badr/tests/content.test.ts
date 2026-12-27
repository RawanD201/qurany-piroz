/**
 * Content integrity: Quranic accuracy, labelling, sources and narrative consistency.
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS, ENCOUNTER_CHAPTER, STAGES } from '../src/content/chapters';
import { OBJECTS, REFLECTION } from '../src/content/objects';
import { SOURCES, SOURCE_ORDER } from '../src/content/sources';
import { ENV_KEYS, EnvTimeline, createEnv } from '../src/core/env';
import type { EnvState, ObjectId, SourceId, SourceKind, VerseKey } from '../src/core/types';
import { QURAN_ARABIC, TANZIL_NOTICE } from '../src/content/quran/arabic';
import { PASSAGES, SUPPORTING, arabicText, hasVerse, keysInRange, translationSource } from '../src/content/quran';
import { content } from '../src/i18n/en/content';
import { COLUMNS, MECCA_ROAD, MEDINA_ROAD, columnHead } from '../src/world/layout';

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

const idx = (id: string) => CHAPTERS.findIndex((c) => c.id === id);

interface Labelled {
  where: string;
  kind: SourceKind;
  text: string;
  refs: VerseKey[];
  sources?: SourceId[];
}

/** Every labelled text in the experience: captions, object sections and the reflection. */
function allLabelled(): Labelled[] {
  const out: Labelled[] = [];
  for (const ch of CHAPTERS) for (const cue of ch.cues) out.push({ where: `${ch.id}.${cue.key}`, kind: cue.kind, text: content.chapters[ch.id].cues[cue.key], refs: cue.refs, sources: cue.sources });
  for (const o of Object.values(OBJECTS)) for (const s of o.sections) out.push({ where: `${o.id}.${s.key}`, kind: s.kind, text: content.objects[o.id].sections[s.key], refs: s.refs, sources: s.sources });
  for (const s of REFLECTION) out.push({ where: `reflection.${s.key}`, kind: s.kind, text: content.reflection[s.key], refs: s.refs, sources: s.sources });
  return out;
}

describe('Quran data', () => {
  it('bundles the 20 verses of the two main passages and 14 supporting verses', () => {
    const main = PASSAGES.flatMap(keysInRange);
    const supporting = SUPPORTING.flatMap(keysInRange);
    expect(main.length).toBe(20);
    expect(supporting.length).toBe(14);
    for (const k of [...main, ...supporting]) {
      expect(hasVerse(k), k).toBe(true);
      expect(arabicText(k).length, k).toBeGreaterThan(5);
      expect(/[ء-ي]/.test(arabicText(k)), k).toBe(true);
      expect(en.verses[k]?.length ?? 0, k).toBeGreaterThan(5);
    }
    expect(Object.keys(QURAN_ARABIC).length).toBe(34);
    expect(Object.keys(en.verses).length).toBe(34);
  });

  it('covers exactly the passages named in the brief (3:123–127 and 8:5–19)', () => {
    expect(PASSAGES).toEqual([
      { surah: 3, from: 123, to: 127 },
      { surah: 8, from: 5, to: 19 },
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

  it('spot-checks key verses in Arabic and English', () => {
    expect(arabicText('3:123')).toContain('بِبَدْرٍ');
    expect(arabicText('8:9')).toContain('بِأَلْفٍ');
    expect(en.verses['3:123']).toContain('victory at Badr');
    expect(en.verses['8:9']).toContain('a thousand of the angels, rank on rank');
    expect(en.verses['3:124']).toContain('three thousand angels');
    expect(en.verses['3:125']).toContain('five thousand angels');
    expect(en.verses['8:11']).toContain('water from the sky');
    expect(en.verses['8:42']).toContain('near bank');
    expect(en.verses['8:41']).toContain('Day of Discrimination');
  });
});

describe('Chapters', () => {
  it('has eight chapters in narrative order, covering the five stages in order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['circumstances', 'departure', 'approach', 'night', 'supplication', 'encounter', 'outcome', 'reflection']);
    const stages = CHAPTERS.map((c) => c.stage);
    expect([...new Set(stages)]).toEqual([...STAGES]);
    for (let i = 1; i < stages.length; i++) expect(STAGES.indexOf(stages[i])).toBeGreaterThanOrEqual(STAGES.indexOf(stages[i - 1]));
  });

  it('references only bundled verses and reads from both main passages', () => {
    const refs = allChapterRefs();
    for (const k of refs) expect(hasVerse(k), k).toBe(true);
    for (const k of PASSAGES.flatMap(keysInRange)) expect(refs.includes(k), `${k} is never offered`).toBe(true);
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
        // Long enough to read: at least one second per 22 characters.
        expect(cue.dur, `${ch.id}.${cue.key} is too short to read`).toBeGreaterThanOrEqual(content.chapters[ch.id].cues[cue.key].length / 22);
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

  it('marks only the encounter as sensitive and gives it a gentle camera ending where the normal one ends', () => {
    expect(CHAPTERS[ENCOUNTER_CHAPTER].id).toBe('encounter');
    CHAPTERS.forEach((ch, i) => {
      expect(!!ch.sensitive, ch.id).toBe(i === ENCOUNTER_CHAPTER);
      expect(!!ch.cameraGentle, ch.id).toBe(i === ENCOUNTER_CHAPTER);
    });
    const ch = CHAPTERS[ENCOUNTER_CHAPTER];
    expect(ch.cameraGentle![ch.cameraGentle!.length - 1]).toEqual(ch.camera[ch.camera.length - 1]);
    expect(ch.cameraGentle![0]).toEqual(ch.camera[0]);
  });
});

describe('Narrative events (staged as the verses and reports describe)', () => {
  it('moves the columns forward only, at a walking or marching pace', () => {
    const colLen = { b: 60 * COLUMNS.believers.gap, q: 120 * COLUMNS.quraysh.gap };
    CHAPTERS.forEach((ch, i) => {
      const s = sample(i, 0.5);
      for (let k = 1; k < s.length; k++) {
        const a = s[k - 1].env;
        const b = s[k].env;
        expect(b.march, ch.id).toBeGreaterThanOrEqual(a.march - 1e-6);
        expect(b.qMarch, ch.id).toBeGreaterThanOrEqual(a.qMarch - 1e-6);
        const C = COLUMNS.believers;
        const vb = (columnHead(MEDINA_ROAD, C.approach, colLen.b, C.tail, b.march) - columnHead(MEDINA_ROAD, C.approach, colLen.b, C.tail, a.march)) / 0.5;
        const Q = COLUMNS.quraysh;
        const vq = (columnHead(MECCA_ROAD, Q.approach, colLen.q, Q.tail, b.qMarch) - columnHead(MECCA_ROAD, Q.approach, colLen.q, Q.tail, a.qMarch)) / 0.5;
        expect(vb, `believers in ${ch.id} at ${s[k].t}s`).toBeLessThan(6.5);
        expect(vq, `Quraysh in ${ch.id} at ${s[k].t}s`).toBeLessThan(7);
      }
    });
  });

  it('shows the caravan only before the forces meet, and passing at a camel’s pace', () => {
    for (let i = 0; i < CHAPTERS.length; i++) {
      const s = sample(i, 0.5);
      for (let k = 1; k < s.length; k++) {
        const a = s[k - 1].env;
        const b = s[k].env;
        if (Math.min(a.caravan, b.caravan) > 0.5) expect((b.caravanPath - a.caravanPath) / 0.5, CHAPTERS[i].id).toBeLessThan(2.5);
      }
      if (i >= idx('night')) for (const x of s) expect(x.env.caravan, CHAPTERS[i].id).toBe(0);
    }
  });

  it('has both forces at their camps by nightfall, and the rain falls at night while the believers rest (8:11)', () => {
    const appr = sample(idx('approach'));
    const end = appr[appr.length - 1].env;
    expect(end.march).toBe(1);
    expect(end.qMarch).toBe(1);
    expect(end.camp).toBe(1);
    expect(end.qCamp).toBe(1);
    expect(end.sunElevation).toBeLessThan(0);
    const raining: number[] = [];
    CHAPTERS.forEach((ch, i) => {
      for (const x of sample(i)) {
        if (x.env.rain > 0.05) {
          raining.push(i);
          expect(x.env.sunElevation, `${ch.id} t=${x.t}`).toBeLessThan(0);
          expect(x.env.cloud, `${ch.id} t=${x.t}`).toBeGreaterThan(0.5);
          expect(x.env.ranks, `${ch.id} t=${x.t}`).toBe(0);
        }
        if (x.env.rain > 0.5) expect(x.env.rest, `${ch.id} t=${x.t}`).toBeGreaterThan(0.9);
      }
    });
    expect(new Set(raining)).toEqual(new Set([idx('night')]));
  });

  it('forms the ranks before the lines advance, and the encounter follows the advance', () => {
    CHAPTERS.forEach((ch, i) => {
      for (const x of sample(i)) {
        if (x.env.advance > 0.01) expect(x.env.ranks, `${ch.id} t=${x.t}`).toBe(1);
        if (x.env.clash > 0.01) expect(x.env.advance, `${ch.id} t=${x.t}`).toBeGreaterThan(0.9);
        if (x.env.rout > 0.01) expect(x.env.advance, `${ch.id} t=${x.t}`).toBe(1);
      }
    });
  });

  it('shows the symbol of the promised help only after 8:9 is given, and the encounter only in its chapter', () => {
    const sup = CHAPTERS[idx('supplication')];
    const cue89 = sup.cues.find((c) => c.refs[0] === '8:9' && c.kind === 'quran')!;
    for (const x of sample(idx('supplication'))) if (x.env.support > 0.01) expect(x.t).toBeGreaterThanOrEqual(cue89.at);
    CHAPTERS.forEach((ch, i) => {
      for (const x of sample(i)) {
        if (x.env.clash > 0.01) expect(i, ch.id).toBe(ENCOUNTER_CHAPTER);
        if (x.env.support > 0.01) expect([idx('supplication'), ENCOUNTER_CHAPTER, idx('outcome')]).toContain(i);
      }
    });
  });

  it('ends with the Meccan force withdrawn (3:127), the believers gathered, the field quiet', () => {
    const o = sample(idx('outcome'));
    const end = o[o.length - 1].env;
    expect(end.rout).toBe(1);
    expect(end.gather).toBe(1);
    expect(end.clash).toBe(0);
    expect(end.support).toBe(0);
    expect(end.dust).toBeLessThan(0.1);
    const r = sample(idx('reflection'));
    expect(r[r.length - 1].env.sunElevation).toBeLessThan(0);
    for (const x of r) {
      expect(x.env.clash).toBe(0);
      expect(x.env.rout).toBe(1);
    }
  });
});

describe('English text and labels', () => {
  it('has a title, subtitle, short label and text for every cue', () => {
    for (const ch of CHAPTERS) {
      const t = content.chapters[ch.id];
      expect(t.title.length, ch.id).toBeGreaterThan(2);
      expect(t.subtitle.length, ch.id).toBeGreaterThan(2);
      expect(t.short.length, ch.id).toBeGreaterThan(2);
      expect(t.short.length, ch.id).toBeLessThan(16);
      for (const cue of ch.cues) expect(t.cues[cue.key]?.length ?? 0, `${ch.id}.${cue.key}`).toBeGreaterThan(5);
    }
  });

  it('quotes the translation verbatim in every Quran text', () => {
    for (const l of allLabelled()) {
      if (l.kind !== 'quran') continue;
      expect(l.refs.length, l.where).toBeGreaterThan(0);
      expect(en.verses[l.refs[0]].includes(l.text), `${l.where} is not verbatim in ${l.refs[0]}`).toBe(true);
    }
  });

  it('cites verses for every summary', () => {
    for (const l of allLabelled()) if (l.kind === 'summary') expect(l.refs.length, l.where).toBeGreaterThan(0);
  });

  it('names its sources for every historical report and interpretation', () => {
    const named = /(Sahih al-Bukhari|Sahih Muslim|Ibn Ishaq|[Aa]l-Ṭabarī|Ibn Kathīr|[Cc]ommentators)/;
    const all = allLabelled().filter((l) => l.kind === 'history' || l.kind === 'interpretation');
    expect(all.length).toBeGreaterThan(20);
    for (const l of all) {
      expect(l.sources?.length ?? 0, l.where).toBeGreaterThan(0);
      for (const s of l.sources!) expect(SOURCES[s], `${l.where}: ${s}`).toBeTruthy();
      expect(named.test(l.text), `${l.where}: ${l.text.slice(0, 60)}`).toBe(true);
    }
  });

  it('keeps troop numbers, dates and casualty figures out of Quranic, summary, symbolic and reconstruction labels', () => {
    const figures = /(three hundred|thousand|seventy|nineteen|fourteen|\b\d{3,4}\b|seventeenth)/i;
    for (const l of allLabelled()) {
      if (l.kind === 'reconstruction' || l.kind === 'symbolic' || l.kind === 'summary') {
        // Distances in the location notes are geography, not history of the battle.
        const text = l.text.replace(/about \d+ km|roughly \d+ km/g, '').replace(/\d+:\d+(–\d+)?/g, '');
        expect(figures.test(text), `${l.where}: ${l.text.slice(0, 70)}`).toBe(false);
      }
    }
  });

  it('labels every symbol as such and says that the Prophet and the angels are not depicted', () => {
    const symbols = allLabelled().filter((l) => l.kind === 'symbolic');
    expect(symbols.length).toBeGreaterThanOrEqual(4);
    for (const l of symbols) expect(/not depicted/.test(l.text), l.where).toBe(true);
    const all = allLabelled().map((l) => l.text).join(' ');
    expect(all).toContain('The Prophet Muhammad is not depicted');
    expect(all).toContain('The angels are not depicted');
    expect(all).toContain('not a claim that he gave off light');
  });

  it('never describes the battle with injuries, bodies or killing on screen', () => {
    for (const l of allLabelled()) {
      if (l.kind === 'quran') continue;
      if (/(blood|wound|corpse|bodies|slain|kill)/i.test(l.text)) {
        expect(/(No |no |not |killed and seventy|were killed|who were killed)/.test(l.text), `${l.where}: ${l.text.slice(0, 80)}`).toBe(true);
      }
    }
  });
});

describe('Inspectable objects, reflection and sources', () => {
  const ids = Object.keys(OBJECTS) as ObjectId[];

  it('has a name and text for every section', () => {
    for (const id of ids) {
      expect(content.objects[id].name.length, id).toBeGreaterThan(2);
      for (const s of OBJECTS[id].sections) expect(content.objects[id].sections[s.key]?.length ?? 0, `${id}.${s.key}`).toBeGreaterThan(5);
    }
  });

  it('labels each object with a sourced section and an artistic-choice note', () => {
    for (const id of ids) {
      const kinds = OBJECTS[id].sections.map((s) => s.kind);
      expect(kinds.some((k) => k === 'quran' || k === 'summary' || k === 'history'), id).toBe(true);
      expect(kinds.includes('reconstruction'), id).toBe(true);
    }
  });

  it('references only bundled verses', () => {
    for (const id of ids) {
      for (const k of OBJECTS[id].refs) expect(hasVerse(k), `${id} ${k}`).toBe(true);
      for (const s of OBJECTS[id].sections) for (const k of s.refs) expect(hasVerse(k), `${id}.${s.key} ${k}`).toBe(true);
    }
  });

  it('has reflection text for every reflection section', () => {
    for (const s of REFLECTION) {
      expect(content.reflection[s.key]?.length ?? 0, s.key).toBeGreaterThan(10);
      for (const k of s.refs) expect(hasVerse(k), `${s.key} ${k}`).toBe(true);
    }
  });

  it('describes every source and links the hadith to sunnah.com', () => {
    expect(new Set(SOURCE_ORDER)).toEqual(new Set(Object.keys(SOURCES)));
    for (const id of SOURCE_ORDER) {
      const t = content.sources[id];
      expect(t.title.length, id).toBeGreaterThan(10);
      expect(t.short.length, id).toBeGreaterThan(3);
      expect(t.note.length, id).toBeGreaterThan(10);
      if (SOURCES[id].kind === 'hadith') expect(SOURCES[id].url, id).toMatch(/^https:\/\/sunnah\.com\//);
    }
  });
});

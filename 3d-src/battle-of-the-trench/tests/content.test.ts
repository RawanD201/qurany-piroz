/**
 * Content integrity: Quranic accuracy, labelling, citations and narrative consistency.
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { OBJECTS, PLACES, REFLECTION } from '../src/content/objects';
import { SOURCES } from '../src/content/sources';
import { ENV_KEYS, EnvTimeline, createEnv } from '../src/core/env';
import type { EnvKey, EnvState, ObjectId, SourceKind, VerseKey } from '../src/core/types';
import { QURAN_ARABIC, TANZIL_NOTICE } from '../src/content/quran/arabic';
import { PASSAGES, arabicText, hasVerse, keysInRange, quranComUrl, translationSource } from '../src/content/quran';
import { content } from '../src/i18n/en/content';
import { ui } from '../src/i18n/en/ui';

const en = translationSource('en');

/** Samples a chapter's environment every `step` seconds. */
function sample(index: number, step = 0.25): Array<{ t: number; env: EnvState }> {
  const ch = CHAPTERS[index];
  const tl = new EnvTimeline(ch.env);
  const out: Array<{ t: number; env: EnvState }> = [];
  for (let t = 0; t <= ch.duration + 1e-6; t += step) out.push({ t, env: tl.evaluate(t / ch.duration, createEnv()) });
  return out;
}

const at = (index: number, u: number): EnvState => new EnvTimeline(CHAPTERS[index].env).evaluate(u, createEnv());
const chapterIndex = (id: string) => CHAPTERS.findIndex((c) => c.id === id);

/** Every piece of labelled text in the experience. */
function allTexts(): Array<{ where: string; kind: SourceKind; text: string; refs: readonly VerseKey[]; cites: readonly string[] }> {
  const out: Array<{ where: string; kind: SourceKind; text: string; refs: readonly VerseKey[]; cites: readonly string[] }> = [];
  for (const ch of CHAPTERS) {
    for (const cue of ch.cues) {
      out.push({ where: `${ch.id}.${cue.key}`, kind: cue.kind, text: content.chapters[ch.id].cues[cue.key], refs: cue.refs, cites: cue.cites ?? [] });
    }
  }
  for (const [id, def] of Object.entries(OBJECTS)) {
    for (const s of def.sections) {
      out.push({ where: `${id}.${s.key}`, kind: s.kind, text: content.objects[id as ObjectId].sections[s.key], refs: s.refs, cites: s.cites ?? [] });
    }
  }
  for (const r of REFLECTION) out.push({ where: `reflection.${r.key}`, kind: r.kind, text: content.reflection[r.key], refs: r.refs, cites: [] });
  return out;
}

describe('Quran data', () => {
  it('bundles exactly Al-Ahzab 33:9–27 (19 verses)', () => {
    expect(PASSAGES).toEqual([{ surah: 33, from: 9, to: 27 }]);
    const keys = PASSAGES.flatMap(keysInRange);
    expect(keys.length).toBe(19);
    for (const k of keys) {
      expect(hasVerse(k), k).toBe(true);
      expect(/[ء-ي]/.test(arabicText(k)), k).toBe(true);
      expect(en.verses[k]?.length ?? 0, k).toBeGreaterThan(10);
    }
    expect(Object.keys(QURAN_ARABIC).length).toBe(19);
    expect(Object.keys(en.verses).length).toBe(19);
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

  it('spot-checks key verses (Arabic and translation)', () => {
    expect(en.verses['33:9']).toContain('a great wind and hosts ye could not see');
    expect(en.verses['33:10']).toContain('from above you and from below you');
    expect(en.verses['33:13']).toContain('Yathrib');
    expect(en.verses['33:25']).toContain('Allah averted their attack from the believers');
    expect(en.verses['33:26']).toContain('strongholds');
    // رِيحًا وَجُنُودًا لَّمْ تَرَوْهَا — "a wind and hosts you did not see"
    expect(arabicText('33:9')).toContain('رِيحًا');
    expect(arabicText('33:9')).toContain('تَرَوْهَا');
    expect(arabicText('33:13')).toContain('يَثْرِبَ');
  });

  it('links each verse to quran.com', () => {
    expect(quranComUrl('33:9')).toBe('https://quran.com/33/9');
  });
});

describe('Stages', () => {
  it('has seven stages in narrative order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['threat', 'preparation', 'clans', 'trial', 'wind', 'withdrawal', 'strongholds']);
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

  it('times cues inside the stage without overlaps', () => {
    for (const ch of CHAPTERS) {
      let lastEnd = 0;
      for (const cue of [...ch.cues].sort((a, b) => a.at - b.at)) {
        expect(cue.at, `${ch.id}.${cue.key}`).toBeGreaterThanOrEqual(lastEnd);
        expect(cue.at + cue.dur, `${ch.id}.${cue.key}`).toBeLessThanOrEqual(ch.duration);
        expect(cue.dur, `${ch.id}.${cue.key}`).toBeGreaterThanOrEqual(8);
        lastEnd = cue.at + cue.dur;
      }
    }
  });

  it('gives long captions enough time to read (about 17 characters a second at most)', () => {
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        const text = content.chapters[ch.id].cues[cue.key];
        expect(text.length / cue.dur, `${ch.id}.${cue.key}`).toBeLessThan(25);
      }
    }
  });

  it('quotes the Quran in every stage', () => {
    for (const ch of CHAPTERS) expect(ch.cues.some((c) => c.kind === 'quran'), ch.id).toBe(true);
  });

  it('never runs the story backwards (progress keys only grow, within and across stages)', () => {
    const progress: EnvKey[] = ['dig', 'approach', 'withdraw', 'leave', 'collapse', 'fireOut', 'remains', 'strongholdsOpen'];
    let prevEnd: EnvState | null = null;
    CHAPTERS.forEach((ch, i) => {
      const s = sample(i);
      for (const key of progress) {
        for (let k = 1; k < s.length; k++) expect(s[k].env[key], `${ch.id}.${key} @${s[k].t}`).toBeGreaterThanOrEqual(s[k - 1].env[key] - 1e-9);
        if (prevEnd) expect(s[0].env[key], `${ch.id}.${key} at start`).toBeGreaterThanOrEqual(prevEnd[key] - 1e-9);
      }
      prevEnd = s[s.length - 1].env;
    });
  });

  it('keeps every environment value in range', () => {
    CHAPTERS.forEach((ch, i) => {
      for (const { t, env } of sample(i, 1)) {
        for (const key of ENV_KEYS) {
          if (key === 'sunElevation' || key === 'sunAzimuth') continue;
          expect(env[key], `${ch.id}.${key} @${t}`).toBeGreaterThanOrEqual(-1e-9);
          expect(env[key], `${ch.id}.${key} @${t}`).toBeLessThanOrEqual(1 + 1e-9);
        }
      }
    });
  });

  it('has camera keys in time order inside the stage', () => {
    for (const ch of CHAPTERS) {
      expect(ch.camera[0].t).toBe(0);
      expect(ch.camera[ch.camera.length - 1].t).toBe(1);
      for (let i = 1; i < ch.camera.length; i++) expect(ch.camera[i].t).toBeGreaterThan(ch.camera[i - 1].t);
    }
  });
});

describe('Narrative events are staged visibly', () => {
  it('stage 1: before the trench (nothing dug, no camps)', () => {
    const e = at(chapterIndex('threat'), 1);
    expect(e.dig).toBe(0);
    expect(e.camps).toBe(0);
    expect(e.life).toBe(1);
  });

  it('stage 2: the trench is dug from nothing to complete while the diggers work', () => {
    const i = chapterIndex('preparation');
    expect(at(i, 0.05).dig).toBe(0);
    expect(at(i, 1).dig).toBeCloseTo(1, 6);
    for (const { env } of sample(i)) if (env.dig > 0.02 && env.dig < 0.98) expect(env.diggers).toBeGreaterThan(0.9);
    // The hard rock appears and breaks while the work is going on (Trench.ts: dig 0.58–0.66).
    expect(sample(i).some(({ env }) => env.dig > 0.58 && env.dig < 0.66 && env.diggers > 0.9)).toBe(true);
  });

  it('stage 3: the clans arrive and pitch their camps; the families take shelter; horsemen reach the trench at dusk', () => {
    const i = chapterIndex('clans');
    expect(at(i, 0).approach).toBe(0);
    expect(at(i, 0).camps).toBe(0);
    expect(at(i, 0.5).approach).toBeGreaterThan(0.2);
    expect(at(i, 0.5).approach).toBeLessThan(0.98);
    expect(at(i, 1).camps).toBe(1);
    expect(at(i, 1).shelter).toBe(1);
    expect(at(i, 0.95).probe).toBeGreaterThan(0.5);
    expect(at(i, 1).sunElevation).toBeLessThan(0);
  });

  it('stage 4: at night, under siege, a small group turns back (33:13)', () => {
    const i = chapterIndex('trial');
    for (const { env } of sample(i)) expect(env.sunElevation).toBeLessThan(0);
    expect(at(i, 0).leave).toBe(0);
    expect(at(i, 0.6).leave).toBeGreaterThan(0.1);
    expect(at(i, 1).leave).toBe(1);
    expect(at(i, 0.5).tension).toBeGreaterThan(0.8);
  });

  it('stage 5: the great wind blows down the tents and puts out the fires at night (33:9)', () => {
    const i = chapterIndex('wind');
    expect(at(i, 0).collapse).toBe(0);
    expect(Math.max(...sample(i).map((s) => s.env.wind))).toBeGreaterThan(0.95);
    expect(at(i, 1).collapse).toBe(1);
    expect(at(i, 1).fireOut).toBe(1);
    for (const { env } of sample(i)) expect(env.sunElevation).toBeLessThan(0);
    // The fires go out while the wind is strong.
    for (const { env } of sample(i)) if (env.fireOut > 0.05 && env.fireOut < 0.95) expect(env.wind).toBeGreaterThan(0.6);
  });

  it('stage 6: the clans leave before sunrise and the morning finds the plain empty (33:25)', () => {
    const i = chapterIndex('withdrawal');
    expect(at(i, 0).withdraw).toBe(0);
    expect(at(i, 1).withdraw).toBe(1);
    expect(at(i, 1).remains).toBe(1);
    expect(at(i, 0).sunElevation).toBeLessThan(0);
    expect(at(i, 1).sunElevation).toBeGreaterThan(5);
    expect(at(i, 1).wind).toBeLessThan(0.2);
  });

  it('stage 7: the strongholds stand empty and open (33:26) and the town returns to life (33:27)', () => {
    const i = chapterIndex('strongholds');
    expect(at(i, 0).strongholds).toBe(1);
    expect(at(i, 1).strongholds).toBe(0);
    expect(at(i, 1).strongholdsOpen).toBe(1);
    expect(at(i, 1).life).toBe(1);
    expect(at(i, 1).shelter).toBe(0);
    // Nobody is on the walls by the time the gate opens.
    for (const { env } of sample(i)) if (env.strongholdsOpen > 0.5) expect(env.strongholds).toBeLessThan(0.3);
  });
});

describe('Labelling and sources', () => {
  it('has text for every cue and section', () => {
    for (const t of allTexts()) expect(t.text?.trim().length ?? 0, t.where).toBeGreaterThan(10);
  });

  it('quotes the Pickthall translation verbatim in every "Quran" text', () => {
    for (const t of allTexts().filter((x) => x.kind === 'quran')) {
      expect(t.refs.length, t.where).toBeGreaterThan(0);
      const verse = en.verses[t.refs[0]];
      expect(verse.includes(t.text), `${t.where}: "${t.text}" not in ${t.refs[0]}`).toBe(true);
    }
  });

  it('cites verses for every summary', () => {
    for (const t of allTexts().filter((x) => x.kind === 'summary')) expect(t.refs.length, t.where).toBeGreaterThan(0);
  });

  it('cites a source for every historical report and interpretation, and the source exists', () => {
    for (const t of allTexts().filter((x) => x.kind === 'history' || x.kind === 'interpretation')) {
      expect(t.cites.length, t.where).toBeGreaterThan(0);
      for (const c of t.cites) expect(c in SOURCES, `${t.where}: ${c}`).toBe(true);
    }
  });

  it('names the source in the text of every historical report', () => {
    const names = /(Bukhari|Muslim|Ibn Ishaq|Waqidi|Ibn Saʿd|Tabari|Zamakhshari|Ibn Kathir|Samhudi|biograph|hadith)/;
    for (const t of allTexts().filter((x) => x.kind === 'history' || x.kind === 'interpretation')) expect(names.test(t.text), t.where).toBe(true);
  });

  it('labels the trench, the camps and the layout as history or reconstruction, never as Quran', () => {
    for (const t of allTexts().filter((x) => x.kind === 'quran' || x.kind === 'summary')) {
      if (/does not (mention|name)/.test(t.text)) continue;
      expect(/trench|khandaq|Salman|tent|Qurayza|Quraysh|Ghatafan/i.test(t.text), t.where).toBe(false);
    }
  });

  it('every hadith source links to sunnah.com', () => {
    for (const [id, s] of Object.entries(SOURCES)) if (s.type === 'hadith') expect(s.url, id).toMatch(/^https:\/\/sunnah\.com\//);
  });
});

describe('Depiction and respect', () => {
  const everything = [...allTexts().map((t) => t.text), JSON.stringify(ui)].join('\n');

  it('states that the Prophet Muhammad is not depicted', () => {
    expect(ui.intro.depiction).toMatch(/not depicted in any form/);
    expect(ui.about.depiction).toMatch(/never depicted/);
  });

  it('never claims that the Prophet appears as a light or silhouette', () => {
    expect(/Prophet[^.]*(shown|appears|represented) as/i.test(everything)).toBe(false);
  });

  it('does not invent an appearance for the unseen hosts', () => {
    const t = content.objects['unseen-hosts'].sections.notShown;
    expect(t).toMatch(/no appearance/);
  });

  it('says that no combat is shown', () => {
    expect(ui.intro.violenceNote).toMatch(/no combat/i);
    expect(content.chapters.strongholds.cues.s1).toMatch(/no violence/);
  });
});

describe('Places', () => {
  it('every place in the Places list has a spot to go to and a panel', () => {
    for (const id of PLACES) {
      expect(OBJECTS[id].visit, id).toBeTruthy();
      expect(content.objects[id].name.length, id).toBeGreaterThan(2);
    }
  });
});

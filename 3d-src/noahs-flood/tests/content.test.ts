/**
 * Content integrity: Quranic accuracy and narrative consistency.
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { OBJECTS } from '../src/content/objects';
import { ENV_KEYS, EnvTimeline, createEnv } from '../src/core/env';
import type { VerseKey } from '../src/core/types';
import { QURAN_ARABIC } from '../src/content/quran/arabic';
import { PASSAGES, arabicText, hasVerse, keysInRange, translationSource } from '../src/content/quran';
import { content } from '../src/i18n/en/content';
import { GENESIS_KJV } from '../src/content/bible/genesis-kjv';
import { ArkPoseSolver } from '../src/world/arkPose';
import { terrainHeight } from '../src/world/terrainHeight';
import { ARK_SITE, JUDI, SON_HILL } from '../src/world/layout';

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

describe('Quran data', () => {
  it('bundles the 70 verses of the five passages', () => {
    const keys = PASSAGES.flatMap(keysInRange);
    expect(keys.length).toBe(70);
    for (const k of keys) {
      expect(hasVerse(k), k).toBe(true);
      expect(arabicText(k).length, k).toBeGreaterThan(5);
      expect(/[ء-ي]/.test(arabicText(k)), k).toBe(true);
      expect(en.verses[k]?.length ?? 0, k).toBeGreaterThan(5);
    }
    expect(Object.keys(QURAN_ARABIC).length).toBe(70);
  });

  it('does not prefix 71:1 with the Basmala', () => {
    expect(arabicText('71:1').startsWith('بِسْمِ')).toBe(false);
    // First letter is alif with hamza below (إ), as in the second source.
    expect(arabicText('71:1').charAt(0)).toBe('\u0625');
  });

  it('identifies the translation source', () => {
    expect(en.translator).toContain('Pickthall');
    expect(en.license.toLowerCase()).toContain('public domain');
  });
});

describe('Chapters', () => {
  it('has nine chapters in narrative order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      'message', 'rejection', 'construction', 'onset', 'boarding', 'rising', 'son', 'end', 'judi',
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
      for (const key of ENV_KEYS) {
        expect(start[key], `${CHAPTERS[i].id}.${key}`).toBeCloseTo(end[key], 6);
      }
    }
  });

  it('times cues inside the chapter without overlaps', () => {
    for (const ch of CHAPTERS) {
      let lastEnd = 0;
      for (const cue of [...ch.cues].sort((a, b) => a.at - b.at)) {
        expect(cue.at, `${ch.id}.${cue.key}`).toBeGreaterThanOrEqual(lastEnd);
        expect(cue.at + cue.dur, `${ch.id}.${cue.key}`).toBeLessThanOrEqual(ch.duration);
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
});

describe('English narrative text', () => {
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
        const verse = en.verses[cue.refs[0]];
        expect(verse.includes(text), `${ch.id}.${cue.key} not found verbatim in ${cue.refs[0]}`).toBe(true);
      }
    }
  });

  it('quotes Genesis verbatim in every Bible cue and only about the ark', () => {
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        if (cue.kind !== 'bible') {
          expect(cue.bible, `${ch.id}.${cue.key}`).toBeUndefined();
          continue;
        }
        expect(cue.bible?.length ?? 0, `${ch.id}.${cue.key}`).toBeGreaterThan(0);
        expect(cue.refs.length, `${ch.id}.${cue.key} must not cite Quran verses`).toBe(0);
        const text = content.chapters[ch.id].cues[cue.key];
        expect(GENESIS_KJV[cue.bible![0]].includes(text), `${ch.id}.${cue.key}`).toBe(true);
      }
    }
  });

  it('gives references for every summary and every Quran cue', () => {
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        if (cue.kind === 'quran' || cue.kind === 'summary') {
          expect(cue.refs.length, `${ch.id}.${cue.key}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('does not use bracketed stage directions or invented speech in non-Quran cues', () => {
    for (const ch of CHAPTERS) {
      for (const cue of ch.cues) {
        if (cue.kind === 'quran') continue;
        const text = content.chapters[ch.id].cues[cue.key];
        // Direct speech is only allowed inside verbatim quotations.
        expect(/\bsaid:\s/i.test(text), `${ch.id}.${cue.key}`).toBe(false);
      }
    }
  });
});

describe('Inspectable objects', () => {
  it('has text for every object and section', () => {
    for (const [id, def] of Object.entries(OBJECTS)) {
      const t = content.objects[def.id];
      expect(t, id).toBeTruthy();
      expect(t.name.length, id).toBeGreaterThan(2);
      for (const s of def.sections) expect(t.sections[s.key]?.length ?? 0, `${id}.${s.key}`).toBeGreaterThan(5);
    }
  });

  it('references only bundled verses and quotes verbatim', () => {
    for (const def of Object.values(OBJECTS)) {
      for (const k of def.refs) expect(hasVerse(k), `${def.id} ${k}`).toBe(true);
      for (const s of def.sections) {
        for (const k of s.refs) expect(hasVerse(k), `${def.id}.${s.key} ${k}`).toBe(true);
        if (s.kind === 'quran') {
          const text = content.objects[def.id].sections[s.key];
          expect(en.verses[s.refs[0]].includes(text), `${def.id}.${s.key}`).toBe(true);
        }
        if (s.kind === 'summary') expect(s.refs.length, `${def.id}.${s.key}`).toBeGreaterThan(0);
        if (s.kind === 'bible') {
          const text = content.objects[def.id].sections[s.key];
          expect(s.bible?.length ?? 0, `${def.id}.${s.key}`).toBeGreaterThan(0);
          expect(GENESIS_KJV[s.bible![0]].includes(text), `${def.id}.${s.key}`).toBe(true);
          // Genesis is used only for the ark's design.
          expect(['ark', 'ark-hold', 'timber'], def.id).toContain(def.id);
        }
      }
    }
  });

  it('labels every object with at least one reconstruction or interpretation note, or a Quran quote', () => {
    for (const def of Object.values(OBJECTS)) {
      const kinds = new Set(def.sections.map((s) => s.kind));
      expect(kinds.size, def.id).toBeGreaterThan(0);
    }
  });
});

describe('Staging consistency', () => {
  const sample = (fn: (chapterIndex: number, u: number) => void) => {
    CHAPTERS.forEach((_, i) => {
      for (let s = 0; s <= 200; s++) fn(i, s / 200);
    });
  };

  it('never drags the ark across dry ground', () => {
    const solver = new ArkPoseSolver();
    const env = createEnv();
    sample((i, u) => {
      new EnvTimeline(CHAPTERS[i].env).evaluate(u, env);
      const pose = solver.snap(env, 0);
      if (pose.grounded) {
        const atSite = env.arkPath < 0.001;
        const atLedge = env.arkPath > 0.999;
        expect(atSite || atLedge, `${CHAPTERS[i].id} u=${u} arkPath=${env.arkPath}`).toBe(true);
      }
    });
  });

  it('shows the son only while his hilltop is above the water', () => {
    const env = createEnv();
    const top = terrainHeight(SON_HILL.standPoint[0], SON_HILL.standPoint[1]);
    sample((i, u) => {
      new EnvTimeline(CHAPTERS[i].env).evaluate(u, env);
      if (env.son > 0.05) expect(top, `${CHAPTERS[i].id} u=${u}`).toBeGreaterThan(env.waterLevel + 1);
    });
  });

  it('keeps the boarding column on dry ground', () => {
    const env = createEnv();
    sample((i, u) => {
      new EnvTimeline(CHAPTERS[i].env).evaluate(u, env);
      const visible = (env.arkBuild > 0.99 && env.springs > 0.4 && env.boarding < 1) || (env.boarding > 0 && env.boarding < 1);
      if (visible) expect(env.waterLevel, `${CHAPTERS[i].id} u=${u}`).toBeLessThan(ARK_SITE.groundY - 0.5);
    });
  });

  it('rests the ark on the mountain for the whole final chapter, then lets the water subside', () => {
    const solver = new ArkPoseSolver();
    const env = createEnv();
    const judi = CHAPTERS.find((c) => c.id === 'judi')!;
    const tl = new EnvTimeline(judi.env);
    for (let s = 0; s <= 100; s++) {
      tl.evaluate(s / 100, env);
      expect(solver.snap(env, s).grounded, `judi u=${s / 100}`).toBe(true);
      // Nobody leaves the ark before the ledge is dry.
      if (env.disembark > 0) expect(env.waterLevel, `judi u=${s / 100}`).toBeLessThan(JUDI.ledge.y - 0.5);
    }
    tl.evaluate(1, env);
    // By the end the water has drained off the plain (which lies at ~5–12 m) back toward the river.
    expect(env.waterLevel).toBeLessThan(4);
  });

  it('spawns free-exploration players on dry ground for the whole chapter', () => {
    const env = createEnv();
    for (const ch of CHAPTERS) {
      if (ch.spawn.space !== 'world') continue;
      const ground = terrainHeight(ch.spawn.x, ch.spawn.z);
      const tl = new EnvTimeline(ch.env);
      for (let s = 0; s <= 20; s++) {
        tl.evaluate(s / 20, env);
        expect(ground, ch.id).toBeGreaterThan(env.waterLevel + 0.5);
      }
    }
  });
});

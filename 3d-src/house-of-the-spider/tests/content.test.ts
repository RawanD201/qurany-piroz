import { describe, expect, it } from 'vitest';
import arabic from '../src/content/quran/data/quran-uthmani.json';
import pickthall from '../src/content/quran/data/en.pickthall.json';
import heviNotes from '../src/content/quran/data/ckb.hevi-notes.json';
import { ar } from '../src/content/locales/ar';
import { ckb } from '../src/content/locales/ckb';
import { en } from '../src/content/locales/en';
import type { LocaleBundle } from '../src/content/i18n';
import { allVerseKeys, externalUrl, getVerse, getVerses, heviNote, isRefAvailable, parseRef, refKeys } from '../src/content/quran/quran';
import { SEGMENTS, getSegment, isSegmentId } from '../src/content/quran/segments';
import type { Classification, TimelineEvent } from '../src/core/types';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS } from '../src/narrative/hotspots';

/** References written in prose, e.g. "29:41", "29:41–43" or "29:42-43". */
function refsInText(text: string): string[] {
  return [...text.matchAll(/(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g)].map((m) => (m[3] ? `${m[1]}:${m[2]}-${m[3]}` : `${m[1]}:${m[2]}`));
}

/** Text between typographic double quotes (verbatim Quran quotations by convention). */
function quotesInText(text: string): string[] {
  return [...text.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
}

const verses = pickthall.verses as Record<string, string>;
const translationOf = (refs: string[]) =>
  refs
    .flatMap((r) => refKeys(r))
    .map((k) => verses[k] ?? '')
    .join(' ');

/** Letters only: removes harakat, Quranic annotation signs, tatweel and pause marks (for robust comparisons). */
function lettersOnly(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
    .replace(/ٱ/g, 'ا')
    .replace(/\s+/g, ' ')
    .trim();
}

type Kind = Classification | 'narration' | 'ui' | 'summary';

/** All user-facing text with where it comes from. */
function allTexts(bundle: LocaleBundle = en): Array<{ where: string; kind: Kind; text: string }> {
  const out: Array<{ where: string; kind: Kind; text: string }> = [];
  for (const h of HOTSPOTS) {
    const info = bundle.hotspots[h.id];
    out.push({ where: `${h.id}.summary`, kind: 'summary', text: `${info.title} ${info.summary} ${info.role}` });
    for (const s of info.statements) out.push({ where: h.id, kind: s.kind, text: s.text });
  }
  for (const ch of CHAPTERS) {
    const c = bundle.chapters[ch.id];
    out.push({ where: `${ch.id}.title`, kind: 'narration', text: `${c.title} ${c.subtitle}` });
    for (const n of c.narration) out.push({ where: ch.id, kind: 'narration', text: n });
  }
  for (const [k, v] of Object.entries(bundle.ui)) out.push({ where: k, kind: 'ui', text: v });
  return out;
}

const events = (id: string): TimelineEvent[] => CHAPTERS.find((c) => c.id === id)?.events ?? [];
const firstAt = (id: string, pred: (e: TimelineEvent) => boolean): number => events(id).find(pred)?.at ?? NaN;

describe('Quran data', () => {
  it('bundles 29:41 with the verses after it (29:42–43) and 22:73', () => {
    expect(allVerseKeys()).toEqual(['22:73', '29:41', '29:42', '29:43']);
    for (const key of allVerseKeys()) {
      const v = getVerse(key);
      expect(v?.arabic).toMatch(/[ء-ي]/);
      expect(v?.translation.length).toBeGreaterThan(20);
    }
  });

  it('keeps the Tanzil copyright notice and source information', () => {
    expect(arabic.meta.notice).toContain('Tanzil Quran Text');
    expect(arabic.meta.notice).toContain('CHANGING IT IS NOT ALLOWED');
    expect(arabic.meta.sourceUrl).toBe('https://tanzil.net');
    expect(pickthall.meta.translator).toContain('Pickthall');
  });

  it('29:41 is verbatim (Tanzil Uthmani and Pickthall)', () => {
    const v = getVerse('29:41');
    expect(v?.arabic).toBe((arabic.verses as Record<string, string>)['29:41']);
    const letters = lettersOnly(v?.arabic ?? '');
    expect(letters.startsWith('مثل الذين اتخذوا من دون الله أوليآء')).toBe(true);
    expect(letters).toContain('كمثل العنكبوت اتخذت بيتا');
    expect(letters).toContain('وإن أوهن البيوت لبيت العنكبوت');
    expect(letters.endsWith('لو كانوا يعلمون')).toBe(true);
    expect(v?.translation).toBe(
      "The likeness of those who choose other patrons than Allah is as the likeness of the spider when she taketh unto herself a house, and lo! the frailest of all houses is the spider's house, if they but knew.",
    );
    expect(v?.arabic).not.toContain('بِسْمِ');
  });

  it('builds clickable references to Quran.com', () => {
    expect(externalUrl('29:41')).toBe('https://quran.com/29/41');
    expect(externalUrl('29:42-43')).toBe('https://quran.com/29/42-43');
  });

  it('parses references strictly', () => {
    expect(parseRef('29:41-43')).toEqual({ surah: 29, from: 41, to: 43 });
    expect(() => parseRef('29:43-41')).toThrow();
    expect(() => parseRef('<b>')).toThrow();
  });
});

describe('verse phrases (segments of 29:41)', () => {
  it('cover the whole verse in order, without gaps or overlaps', () => {
    const words = (getVerse('29:41')?.arabic ?? '').split(' ');
    let next = 0;
    for (const s of SEGMENTS) {
      expect(s.words[0], s.id).toBe(next);
      expect(s.words[1]).toBeGreaterThan(s.words[0]);
      next = s.words[1];
    }
    expect(next).toBe(words.length);
  });

  it('the Arabic of every phrase is a verbatim excerpt of the verse', () => {
    const ar = getVerse('29:41')?.arabic ?? '';
    for (const s of SEGMENTS) {
      const seg = getSegment(s.id);
      expect(ar, s.id).toContain(seg.arabic);
      expect(seg.arabic.length).toBeGreaterThan(3);
    }
    expect(lettersOnly(getSegment('likeness').arabic)).toBe('مثل الذين اتخذوا من دون الله أوليآء');
    expect(lettersOnly(getSegment('spider').arabic)).toBe('كمثل العنكبوت');
    expect(lettersOnly(getSegment('house').arabic)).toBe('اتخذت بيتا');
    expect(lettersOnly(getSegment('frailest').arabic)).toBe('وإن أوهن البيوت لبيت العنكبوت');
    expect(lettersOnly(getSegment('ifTheyKnew').arabic)).toBe('لو كانوا يعلمون');
  });

  it('the English of every phrase is a verbatim excerpt of Pickthall, and the phrases join up to the whole verse', () => {
    const tr = verses['29:41'];
    for (const s of SEGMENTS) expect(tr, s.id).toContain(s.english);
    expect(SEGMENTS.map((s) => s.english).join(' ')).toBe(tr);
  });
});

describe('narrative content', () => {
  it('eight chapters, and the phrases of the verse appear in its order', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      'the-parable',
      'she-takes-a-house',
      'thread-and-trap',
      'the-frailest-house',
      'the-suitor',
      'after-the-mating',
      'the-mother-and-her-young',
      'if-they-but-knew',
    ]);
    const order = SEGMENTS.map((s) => s.id as string);
    const shown: number[] = [];
    for (const ch of CHAPTERS) for (const e of ch.events) if (e.type === 'keyVerse' && e.id && isSegmentId(e.id)) shown.push(order.indexOf(e.id));
    expect(shown).toEqual([0, 1, 2, 3, 4]);
  });

  it('every chapter has text, matching narration timings and resolvable references', () => {
    for (const ch of CHAPTERS) {
      const text = en.chapters[ch.id];
      expect(text.title.length).toBeGreaterThan(2);
      expect(text.narration.length).toBe(ch.narrationTimes.length);
      for (const ref of ch.refs) expect(isRefAvailable(ref), `${ch.id} ${ref}`).toBe(true);
      for (const e of ch.events) {
        if (e.type === 'keyVerse' && e.id && !isSegmentId(e.id)) expect(isRefAvailable(e.id), `${ch.id} key ${e.id}`).toBe(true);
        expect(e.at).toBeLessThanOrEqual(ch.duration);
      }
      const shotTime = ch.shots.reduce((t, s) => t + s.duration, 0);
      expect(shotTime).toBeGreaterThanOrEqual(ch.duration);
      for (let i = 1; i < ch.narrationTimes.length; i++) expect(ch.narrationTimes[i]).toBeGreaterThan(ch.narrationTimes[i - 1]);
      expect(ch.narrationTimes[ch.narrationTimes.length - 1]).toBeLessThan(ch.duration);
    }
  });

  it('every reference written in any text points at a bundled verse', () => {
    for (const x of allTexts()) for (const ref of refsInText(x.text)) expect(isRefAvailable(ref), `${x.where}: ${ref}`).toBe(true);
  });

  it('quotations in the narration and the Quranic statements are verbatim from the cited verses', () => {
    for (const ch of CHAPTERS) {
      const c = en.chapters[ch.id];
      for (const line of [...c.narration, c.subtitle]) {
        const quotes = quotesInText(line);
        if (!quotes.length) continue;
        // Subtitles quote 29:41; narration lines cite their verses.
        const refs = refsInText(line).length ? refsInText(line) : ['29:41'];
        const source = translationOf(refs);
        for (const q of quotes) expect(source, `${ch.id}: “${q}”`).toContain(q);
      }
    }
    for (const h of HOTSPOTS) {
      for (const st of en.hotspots[h.id].statements) {
        if (st.kind !== 'quran') continue;
        const source = translationOf(st.refs ?? []);
        for (const q of quotesInText(st.text)) expect(source, `${h.id}: “${q}”`).toContain(q);
      }
    }
  });

  it('follows the order of the account', () => {
    // She spins the web from nothing.
    const build = CHAPTERS.find((c) => c.id === 'she-takes-a-house');
    expect(build?.initial.build).toBe(0);
    expect(build?.initial.female).toBe('building');
    expect(build?.events.some((e) => e.type === 'build' && e.to === 1)).toBe(true);
    // The fly comes before she hunts it.
    expect(firstAt('thread-and-trap', (e) => e.type === 'prey' && e.state === 'flying')).toBeLessThan(
      firstAt('thread-and-trap', (e) => e.type === 'female' && e.state === 'hunting'),
    );
    // In the storm she leaves the web before the leaf tears it, and the phrase comes after the tear.
    const shelter = firstAt('the-frailest-house', (e) => e.type === 'female' && e.state === 'sheltering');
    const leaf = firstAt('the-frailest-house', (e) => e.type === 'leaf');
    expect(shelter).toBeLessThan(leaf);
    expect(leaf).toBeLessThan(firstAt('the-frailest-house', (e) => e.type === 'keyVerse' && e.id === 'frailest'));
    // The male signals, then mates; she seizes him in the next chapter.
    expect(firstAt('the-suitor', (e) => e.type === 'male' && e.state === 'plucking')).toBeLessThan(firstAt('the-suitor', (e) => e.type === 'male' && e.state === 'mating'));
    expect(events('after-the-mating').some((e) => e.type === 'female' && e.state === 'seizing')).toBe(true);
    // The young hatch, gather, then cover their mother.
    const nest = 'the-mother-and-her-young';
    expect(firstAt(nest, (e) => e.type === 'young' && e.state === 'hatching')).toBeLessThan(firstAt(nest, (e) => e.type === 'young' && e.state === 'onMother'));
    expect(firstAt(nest, (e) => e.type === 'young' && e.state === 'onMother')).toBe(firstAt(nest, (e) => e.type === 'female' && e.state === 'consumed'));
    // The last chapter lights the home and ends with the verse and 29:43.
    const last = CHAPTERS[CHAPTERS.length - 1];
    expect(last.events.some((e) => e.type === 'home' && e.to === 1)).toBe(true);
    expect(last.events.some((e) => e.type === 'keyVerse' && e.id === 'ifTheyKnew')).toBe(true);
    expect(last.events.some((e) => e.type === 'keyVerse' && e.id === '29:43')).toBe(true);
  });
});

describe('information panels', () => {
  const KINDS: Classification[] = ['quran', 'interpretation', 'science', 'artistic'];

  it('every hotspot has classified content with resolvable references, including what is reconstruction', () => {
    for (const h of HOTSPOTS) {
      const info = en.hotspots[h.id];
      expect(info, h.id).toBeTruthy();
      expect(info.statements.some((s) => s.kind === 'artistic'), `${h.id}: needs a visual-reconstruction statement`).toBe(true);
      expect(info.statements.some((s) => s.kind === 'quran'), `${h.id}: needs a statement from the Quran`).toBe(true);
      for (const st of info.statements) {
        expect(KINDS).toContain(st.kind);
        if (st.kind === 'quran') expect(st.refs?.length, `${h.id}: quran statement needs refs`).toBeGreaterThan(0);
        for (const r of st.refs ?? []) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
      }
      for (const r of info.refs) expect(isRefAvailable(r), `${h.id} ${r}`).toBe(true);
    }
  });

  it('the parts of the web, the spiders and the scene can all be inspected', () => {
    const ids = HOTSPOTS.map((h) => h.id);
    for (const id of ['web', 'hub', 'radii', 'spiral', 'frame', 'silk', 'female', 'male', 'prey', 'retreat', 'tear', 'eggSac', 'young', 'home'] as const) {
      expect(ids).toContain(id);
    }
    expect(new Set(ids).size).toBe(ids.length);
    expect(HOTSPOTS.filter((h) => h.narrative && h.marker).length).toBeGreaterThanOrEqual(3);
  });

  it.each([en, ckb, ar])('biology is never presented as the words of the verse (%#)', (bundle) => {
    for (const h of HOTSPOTS) {
      for (const st of bundle.hotspots[h.id].statements) {
        if (st.kind !== 'science') continue;
        expect(st.refs ?? [], `${bundle.code} ${h.id}`).toEqual([]);
        expect(st.text, `${bundle.code} ${h.id}`).not.toMatch(/[“﴿«]/);
      }
    }
  });

  /** Per language: how the Hevi commentary is named. */
  const HEVI: Array<[LocaleBundle, RegExp]> = [
    [en, /Hevi commentary/],
    [ckb, /تێبینیی هێڤی/],
    [ar, /حاشية ترجمة هيفي/],
  ];

  it.each(HEVI)('what the Hevi commentary says is attributed to it, as interpretation (%#)', (bundle, name) => {
    const mentions = allTexts(bundle).filter((x) => name.test(x.text));
    expect(mentions.length).toBeGreaterThan(5);
    for (const m of mentions) expect(['interpretation', 'narration', 'ui', 'summary'], `${bundle.code} ${m.where}`).toContain(m.kind);
  });

  it('every classification has a label and description', () => {
    for (const k of KINDS) {
      expect(en.classifications[k].label.length).toBeGreaterThan(3);
      expect(en.classifications[k].description.length).toBeGreaterThan(10);
    }
  });

  it('getVerses returns the full context range', () => {
    expect(getVerses('29:41-43').map((v) => v.key)).toEqual(['29:41', '29:42', '29:43']);
  });
});

describe('the Hevi commentary on 29:41', () => {
  it('is bundled verbatim from the Hevi database and shown unchanged in Kurdish', () => {
    const note = (heviNotes.notes as Record<string, string>)['29:41'];
    expect(note.startsWith('ئەوانەی لەبری خودا پارێزگار بۆ خۆیان دادەنێن')).toBe(true);
    expect(note).toContain('Spider Cannibalism');
    expect(note).toContain('Matriphagy');
    expect(ckb.commentary.paragraphs).toEqual(heviNote('29:41'));
    expect(ckb.commentary.paragraphs.join('\n\n')).toBe(note);
  });

  it('is translated in full into English and Arabic, paragraph for paragraph', () => {
    for (const bundle of [en, ar]) {
      expect(bundle.commentary.paragraphs.length).toBe(ckb.commentary.paragraphs.length);
      for (const p of bundle.commentary.paragraphs) expect(p.length).toBeGreaterThan(200);
    }
  });
});

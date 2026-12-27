/**
 * Inspectable objects and places: the source kind and references of each
 * section (texts in src/i18n/<lang>/content.ts → objects[id].sections[key]),
 * where they can be found, and when they are available. Also the reflection
 * panel and the four symbols of the king's dream.
 */
import type { DreamSymbolId, EnvState, ObjectId, SourceKind, StageId, VerseKey } from '../core/types';

export interface ObjectSection {
  key: string;
  kind: SourceKind;
  refs: VerseKey[];
}

export interface ObjectDef {
  stages: readonly StageId[];
  sections: readonly ObjectSection[];
  /** All references (for "Read the verses"). */
  refs: readonly VerseKey[];
}

const s = (key: string, kind: SourceKind, ...refs: VerseKey[]): ObjectSection => ({ key, kind, refs });

function def(stages: readonly StageId[], sections: ObjectSection[]): ObjectDef {
  const refs = [...new Set(sections.flatMap((x) => x.refs))];
  return { stages, sections, refs };
}

export const OBJECTS: Readonly<Record<ObjectId, ObjectDef>> = {
  'night-sky': def(['homeland'], [s('quran', 'quran', '12:4'), s('note', 'interpretation', '12:4'), s('recon', 'reconstruction', '12:4'), s('meaning', 'summary', '12:100')]),
  tent: def(['homeland'], [s('quran', 'quran', '12:6'), s('recon', 'reconstruction', '12:100'), s('depiction', 'reconstruction')]),
  camp: def(['homeland'], [s('summary', 'summary', '12:8', '12:14', '12:100'), s('recon', 'reconstruction')]),
  'false-shirt': def(['homeland'], [s('quran', 'quran', '12:18'), s('interp', 'interpretation', '12:18'), s('recon', 'reconstruction')]),
  'glad-shirt': def(['homeland'], [s('quran', 'quran', '12:93'), s('quran2', 'quran', '12:96'), s('summary', 'summary', '12:18', '12:25', '12:93', '12:96')]),
  'the-well': def(['well'], [s('quran', 'quran', '12:10'), s('quran2', 'quran', '12:19'), s('recon', 'reconstruction', '12:10', '12:15')]),
  wilderness: def(['well'], [s('summary', 'summary', '12:15'), s('recon', 'reconstruction')]),
  caravan: def(['well', 'road'], [s('quran', 'quran', '12:19'), s('recon', 'reconstruction', '12:21')]),
  coins: def(['road'], [s('quran', 'quran', '12:20'), s('interp', 'interpretation', '12:20')]),
  nile: def(['road', 'storehouses', 'reunion'], [s('summary', 'summary', '12:21', '12:99'), s('recon', 'reconstruction')]),
  house: def(['household'], [s('quran', 'quran', '12:21'), s('interp', 'interpretation', '12:30', '12:51'), s('recon', 'reconstruction')]),
  garden: def(['household'], [s('quran', 'quran', '12:22'), s('recon', 'reconstruction', '12:22')]),
  doors: def(['household'], [s('quran', 'quran', '12:23'), s('quran2', 'quran', '12:25'), s('recon', 'reconstruction')]),
  'torn-shirt': def(['household'], [s('quran', 'quran', '12:27'), s('quran2', 'quran', '12:28'), s('recon', 'reconstruction', '12:26')]),
  banquet: def(['household'], [s('quran', 'quran', '12:31'), s('quran2', 'quran', '12:31'), s('interp', 'interpretation', '12:31'), s('recon', 'reconstruction')]),
  prison: def(['prison'], [s('quran', 'quran', '12:33'), s('quran2', 'quran', '12:42'), s('recon', 'reconstruction', '12:35')]),
  'companions-dreams': def(['prison'], [s('quran', 'quran', '12:36'), s('quran2', 'quran', '12:41'), s('summary', 'summary', '12:37', '12:38', '12:39', '12:40'), s('recon', 'reconstruction')]),
  window: def(['prison'], [s('quran', 'quran', '12:42'), s('interp', 'interpretation', '12:42'), s('recon', 'reconstruction')]),
  throne: def(['court'], [s('quran', 'quran', '12:54'), s('interp', 'interpretation', '12:43'), s('recon', 'reconstruction')]),
  notables: def(['court'], [s('quran', 'quran', '12:44'), s('recon', 'reconstruction')]),
  'fat-cows': def(['dream'], [s('quran', 'quran', '12:43'), s('quran2', 'quran', '12:47'), s('interp', 'interpretation', '12:47')]),
  'lean-cows': def(['dream'], [s('quran', 'quran', '12:43'), s('quran2', 'quran', '12:48'), s('interp', 'interpretation', '12:48')]),
  'green-ears': def(['dream'], [s('quran', 'quran', '12:43'), s('interp', 'interpretation', '12:47')]),
  'dry-ears': def(['dream'], [s('quran', 'quran', '12:43'), s('interp', 'interpretation', '12:48')]),
  fields: def(['storehouses'], [s('quran', 'quran', '12:47'), s('recon', 'reconstruction')]),
  granaries: def(['storehouses'], [s('quran', 'quran', '12:55'), s('summary', 'summary', '12:47', '12:48'), s('recon', 'reconstruction')]),
  measure: def(['storehouses', 'market'], [s('quran', 'quran', '12:59'), s('quran2', 'quran', '12:65'), s('recon', 'reconstruction')]),
  gates: def(['market'], [s('quran', 'quran', '12:67'), s('interp', 'interpretation', '12:67'), s('recon', 'reconstruction')]),
  saddlebags: def(['market', 'homeland'], [s('quran', 'quran', '12:62'), s('quran2', 'quran', '12:65')]),
  cup: def(['market'], [s('quran', 'quran', '12:70'), s('quran2', 'quran', '12:76'), s('summary', 'summary', '12:76'), s('recon', 'reconstruction')]),
  dais: def(['reunion'], [s('quran', 'quran', '12:100'), s('interp', 'interpretation', '12:100'), s('recon', 'reconstruction')]),
  'reunion-sky': def(['reunion'], [s('quran', 'quran', '12:100'), s('interp', 'interpretation', '12:4', '12:100'), s('recon', 'reconstruction', '12:4')]),
  joseph: def(['homeland', 'well', 'road', 'household', 'prison', 'court', 'storehouses', 'market', 'reunion'], [s('quran', 'quran', '12:22'), s('summary', 'summary', '12:4', '12:101'), s('depiction', 'reconstruction')]),
  jacob: def(['homeland', 'reunion'], [s('quran', 'quran', '12:86'), s('summary', 'summary', '12:18', '12:83', '12:87'), s('depiction', 'reconstruction')]),
};

/** When an object can be inspected (by environment state). */
export const OBJECT_AVAILABILITY: Readonly<Partial<Record<ObjectId, (env: Readonly<EnvState>) => boolean>>> = {
  'night-sky': (e) => e.bodies > 0.3,
  'false-shirt': (e) => e.falseShirt > 0.5,
  'glad-shirt': (e) => e.gladShirt > 0.5,
  coins: (e) => e.coins > 0.5,
  doors: (e) => e.doors > 0.3 || e.exitDoor > 0.3,
  'torn-shirt': (e) => e.tornShirt > 0.5,
  banquet: (e) => e.banquet > 0.5,
  'companions-dreams': (e) => e.wineDream > 0.3 || e.breadDream > 0.3,
  'fat-cows': (e) => e.fatCows * (1 - e.devour) > 0.3,
  'lean-cows': (e) => e.leanCows > 0.3,
  'green-ears': (e) => e.greenEars > 0.3,
  'dry-ears': (e) => e.dryEars > 0.3,
  cup: (e) => e.cup > 0.75,
  saddlebags: (e) => e.marketCamels > 0.5 || e.homeCamels > 0.5,
  'reunion-sky': (e) => e.bodies > 0.3,
};

export function isAvailable(id: ObjectId, env: Readonly<EnvState>): boolean {
  const f = OBJECT_AVAILABILITY[id];
  return f ? f(env) : true;
}

/** Reflection panel: what the account emphasises (labelled summaries). */
export const REFLECTION: ReadonlyArray<{ key: string; kind: SourceKind; refs: VerseKey[] }> = [
  { key: 'patience', kind: 'summary', refs: ['12:18', '12:83', '12:87'] },
  { key: 'integrity', kind: 'summary', refs: ['12:23', '12:33', '12:50', '12:51', '12:52'] },
  { key: 'knowledge', kind: 'summary', refs: ['12:37', '12:101'] },
  { key: 'stewardship', kind: 'summary', refs: ['12:47', '12:48', '12:49', '12:55'] },
  { key: 'forgiveness', kind: 'summary', refs: ['12:92'] },
  { key: 'fulfilment', kind: 'summary', refs: ['12:4', '12:100'] },
];

/** The four symbols of the king's dream, with the verses for each part of the explorer panel. */
export interface DreamSymbolDef {
  id: DreamSymbolId;
  seenRef: VerseKey;
  answerRef: VerseKey;
  meaningRefs: VerseKey[];
  /** Years of Joseph's answer this symbol corresponds to (as commentators read it). */
  years: 'plenty' | 'hardship';
}

export const DREAM_SYMBOLS: readonly DreamSymbolDef[] = [
  { id: 'fat-cows', seenRef: '12:43', answerRef: '12:47', meaningRefs: ['12:47'], years: 'plenty' },
  { id: 'lean-cows', seenRef: '12:43', answerRef: '12:48', meaningRefs: ['12:48'], years: 'hardship' },
  { id: 'green-ears', seenRef: '12:43', answerRef: '12:47', meaningRefs: ['12:47'], years: 'plenty' },
  { id: 'dry-ears', seenRef: '12:43', answerRef: '12:48', meaningRefs: ['12:48'], years: 'hardship' },
];

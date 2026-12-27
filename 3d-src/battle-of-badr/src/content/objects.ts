/**
 * Information shown when a place, group or thing is inspected — language-
 * independent structure. Text lives in src/i18n/<lang>/content.ts →
 * objects[id].sections[key].
 *
 * Each section is labelled with how it relates to the Quran:
 *   quran          verbatim excerpt of the sourced translation of refs[0]
 *   summary        plain summary of what the cited verses state
 *   history        report from the hadith collections or early biographies (sources named)
 *   interpretation views of Quran commentators (sources named)
 *   reconstruction an artistic choice made for this simulation
 *   symbolic       a symbol for what is not depicted (the Prophet; the unseen)
 */
import type { EnvState, ObjectId, SourceId, SourceKind, VerseKey } from '../core/types';

export interface ObjectSection {
  kind: SourceKind;
  key: string;
  refs: VerseKey[];
  sources?: SourceId[];
}

export interface ObjectInfoDef {
  id: ObjectId;
  sections: ObjectSection[];
  /** All references, for the "Read the verses" button. */
  refs: VerseKey[];
}

function s(kind: SourceKind, key: string, refs: VerseKey[] = [], sources?: SourceId[]): ObjectSection {
  return sources ? { kind, key, refs, sources } : { kind, key, refs };
}

export const OBJECTS: Readonly<Record<ObjectId, ObjectInfoDef>> = {
  valley: {
    id: 'valley',
    sections: [s('quran', 'a', ['8:42']), s('history', 'b', [], ['ibn-ishaq']), s('reconstruction', 'c'), s('reconstruction', 'd')],
    refs: ['8:42', '8:41'],
  },
  caravan: {
    id: 'caravan',
    sections: [
      s('quran', 'a', ['8:7']),
      s('quran', 'b', ['8:42']),
      s('history', 'c', [], ['bukhari-3951', 'ibn-ishaq']),
      s('interpretation', 'd', ['8:7'], ['tabari', 'ibn-kathir']),
      s('reconstruction', 'e'),
    ],
    refs: ['8:7', '8:42'],
  },
  believers: {
    id: 'believers',
    sections: [
      s('quran', 'a', ['3:123']),
      s('quran', 'b', ['8:26']),
      s('history', 'c', [], ['bukhari-3957', 'muslim-1763', 'ibn-ishaq']),
      s('reconstruction', 'd'),
    ],
    refs: ['3:123', '8:5', '8:26'],
  },
  quraysh: {
    id: 'quraysh',
    sections: [
      s('quran', 'a', ['8:47']),
      s('quran', 'b', ['8:48']),
      s('quran', 'c', ['8:19']),
      s('history', 'd', [], ['muslim-1763', 'ibn-ishaq']),
      s('reconstruction', 'e'),
    ],
    refs: ['8:47', '8:48', '8:19'],
  },
  wells: {
    id: 'wells',
    sections: [s('history', 'a', [], ['ibn-ishaq']), s('quran', 'b', ['8:11']), s('reconstruction', 'c')],
    refs: ['8:11'],
  },
  shelter: {
    id: 'shelter',
    sections: [
      s('history', 'a', [], ['bukhari-2915']),
      s('history', 'b', [], ['ibn-ishaq']),
      s('history', 'c', ['8:9'], ['muslim-1763']),
      s('quran', 'd', ['8:9']),
      s('symbolic', 'e'),
      s('reconstruction', 'f'),
    ],
    refs: ['8:9', '8:10'],
  },
  'near-camp': {
    id: 'near-camp',
    sections: [s('quran', 'a', ['8:11']), s('history', 'b', [], ['ibn-ishaq']), s('reconstruction', 'c')],
    refs: ['8:11', '8:42'],
  },
  'far-camp': {
    id: 'far-camp',
    sections: [s('quran', 'a', ['8:42']), s('history', 'b', [], ['ibn-ishaq']), s('reconstruction', 'c')],
    refs: ['8:42', '8:47'],
  },
  dune: {
    id: 'dune',
    sections: [s('history', 'a', [], ['ibn-ishaq']), s('reconstruction', 'b')],
    refs: ['8:42'],
  },
  rain: {
    id: 'rain',
    sections: [s('quran', 'a', ['8:11']), s('interpretation', 'b', ['8:11'], ['tabari', 'ibn-ishaq']), s('reconstruction', 'c')],
    refs: ['8:11'],
  },
  support: {
    id: 'support',
    sections: [
      s('quran', 'a', ['8:9']),
      s('quran', 'b', ['8:12']),
      s('quran', 'c', ['3:124']),
      s('quran', 'd', ['8:10']),
      s('interpretation', 'e', ['8:9', '3:124', '3:125'], ['tabari']),
      s('symbolic', 'f'),
      s('reconstruction', 'g'),
    ],
    refs: ['8:9', '8:10', '8:12', '3:124', '3:125', '3:126'],
  },
  field: {
    id: 'field',
    sections: [
      s('quran', 'a', ['8:41']),
      s('quran', 'b', ['8:17']),
      s('quran', 'c', ['8:15']),
      s('history', 'd', [], ['ibn-ishaq']),
      s('reconstruction', 'e'),
    ],
    refs: ['8:15', '8:16', '8:17', '8:41', '54:45'],
  },
  equipment: {
    id: 'equipment',
    sections: [s('reconstruction', 'a'), s('history', 'b', [], ['ibn-ishaq']), s('reconstruction', 'c')],
    refs: [],
  },
  'road-medina': {
    id: 'road-medina',
    sections: [s('quran', 'a', ['8:5']), s('reconstruction', 'b')],
    refs: ['8:5', '8:6'],
  },
  'road-mecca': {
    id: 'road-mecca',
    sections: [s('quran', 'a', ['8:47']), s('reconstruction', 'b')],
    refs: ['8:47'],
  },
};

/** Availability of the sky as an inspectable target (used by the picker). */
export const OBJECT_AVAILABILITY = {
  rain: (env: Readonly<EnvState>) => env.rain > 0.15 || env.cloud > 0.6,
  support: (env: Readonly<EnvState>) => env.support > 0.2,
} as const;

/**
 * The reflection panel: what the verses on Badr emphasise, as summaries of
 * cited verses (and one attributed interpretation). Text: content.reflection[key].
 */
export const REFLECTION: readonly ObjectSection[] = [
  s('summary', 'help', ['8:10', '3:126', '8:17']),
  s('summary', 'few', ['3:123', '8:26']),
  s('summary', 'reassure', ['8:11', '8:10', '3:126']),
  s('summary', 'steadfast', ['8:45', '8:46', '3:125']),
  s('summary', 'pride', ['8:47', '8:48']),
  s('summary', 'gratitude', ['3:123', '8:26']),
  s('interpretation', 'furqan', ['8:41'], ['tabari', 'ibn-kathir']),
];

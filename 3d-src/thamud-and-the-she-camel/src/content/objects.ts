/**
 * Information shown when an object or place is inspected — language-independent
 * structure. Text lives in src/i18n/<lang>/content.ts → objects[id].sections[key].
 *
 * Each section is labelled with how it relates to the Quran:
 *   quran          verbatim excerpt of the sourced translation of refs[0]
 *   summary        plain summary of what the cited verses state
 *   interpretation views of commentators / reports in hadith collections (attributed)
 *   reconstruction an artistic choice made for this simulation
 */
import type { EnvState, ObjectId, SourceKind, VerseKey } from '../core/types';

export interface ObjectSection {
  kind: SourceKind;
  key: string;
  refs: VerseKey[];
}

export interface ObjectInfoDef {
  id: ObjectId;
  sections: ObjectSection[];
  /** All references, for the "Read the verses" button. */
  refs: VerseKey[];
}

function s(kind: SourceKind, key: string, refs: VerseKey[] = []): ObjectSection {
  return { kind, key, refs };
}

export const OBJECTS: Readonly<Record<ObjectId, ObjectInfoDef>> = {
  dwellings: {
    id: 'dwellings',
    sections: [
      s('quran', 'a', ['7:74']),
      s('quran', 'b', ['26:149']),
      s('quran', 'c', ['15:82']),
      s('interpretation', 'd', ['15:80']),
      s('reconstruction', 'e'),
    ],
    refs: ['7:74', '15:80', '15:82', '26:149', '89:9'],
  },
  room: {
    id: 'room',
    sections: [s('summary', 'a', ['7:74', '15:82']), s('reconstruction', 'b'), s('quran', 'c', ['11:68'])],
    refs: ['7:74', '15:82', '11:68'],
  },
  castles: {
    id: 'castles',
    sections: [s('quran', 'a', ['7:74']), s('summary', 'b', ['7:74']), s('reconstruction', 'c')],
    refs: ['7:74'],
  },
  rocks: {
    id: 'rocks',
    sections: [s('quran', 'a', ['89:9']), s('reconstruction', 'b')],
    refs: ['89:9', '7:74', '15:82'],
  },
  gardens: {
    id: 'gardens',
    sections: [s('quran', 'a', ['26:146']), s('quran', 'b', ['26:147']), s('quran', 'c', ['26:148']), s('reconstruction', 'd')],
    refs: ['26:146', '26:147', '26:148'],
  },
  fold: {
    id: 'fold',
    sections: [s('quran', 'a', ['54:31']), s('interpretation', 'b', ['54:31']), s('reconstruction', 'c')],
    refs: ['54:31'],
  },
  square: {
    id: 'square',
    sections: [s('summary', 'a', ['7:73', '11:61', '26:142', '27:45']), s('quran', 'b', ['11:61']), s('reconstruction', 'c')],
    refs: ['7:73', '11:61', '26:142', '26:143', '26:144', '27:45'],
  },
  people: {
    id: 'people',
    sections: [s('summary', 'a', ['27:45']), s('quran', 'b', ['7:76']), s('quran', 'c', ['54:24']), s('reconstruction', 'd')],
    refs: ['7:75', '7:76', '27:45', '54:24'],
  },
  'she-camel': {
    id: 'she-camel',
    sections: [
      s('quran', 'a', ['7:73']),
      s('quran', 'b', ['54:27']),
      s('interpretation', 'c', ['7:73']),
      s('reconstruction', 'd'),
    ],
    refs: ['7:73', '11:64', '26:155', '54:27', '91:13'],
  },
  well: {
    id: 'well',
    sections: [
      s('quran', 'a', ['26:155']),
      s('quran', 'b', ['54:28']),
      s('interpretation', 'c', ['26:155']),
      s('interpretation', 'd', ['26:155']),
      s('reconstruction', 'e'),
    ],
    refs: ['26:155', '26:156', '54:28', '91:13'],
  },
  pasture: {
    id: 'pasture',
    sections: [s('quran', 'a', ['11:64']), s('quran', 'b', ['54:29']), s('summary', 'c', ['7:77', '91:14']), s('reconstruction', 'd')],
    refs: ['7:77', '11:64', '11:65', '54:29', '91:12', '91:14'],
  },
  'the-cry': {
    id: 'the-cry',
    sections: [
      s('quran', 'a', ['11:67']),
      s('quran', 'b', ['7:78']),
      s('quran', 'c', ['41:17']),
      s('quran', 'd', ['69:5']),
      s('interpretation', 'e', ['11:67', '7:78', '41:17', '69:5']),
      s('reconstruction', 'f'),
    ],
    refs: ['7:78', '11:67', '15:83', '41:17', '51:44', '54:31', '69:5'],
  },
  ruins: {
    id: 'ruins',
    sections: [s('quran', 'a', ['27:52']), s('quran', 'b', ['11:68']), s('quran', 'c', ['91:14']), s('interpretation', 'd'), s('reconstruction', 'e')],
    refs: ['11:68', '27:52', '91:14'],
  },
  deliverance: {
    id: 'deliverance',
    sections: [s('quran', 'a', ['11:66']), s('quran', 'b', ['41:18']), s('reconstruction', 'c')],
    refs: ['11:66', '27:53', '41:18'],
  },
};

/** Availability of environment-defined targets (used by the picker). */
export const OBJECT_AVAILABILITY = {
  /** The sky becomes inspectable as the punishment nears and afterwards. */
  'the-cry': (env: Readonly<EnvState>) => env.dread > 0.15 || env.blast > 0.05,
} as const;

/**
 * The optional reflection panel: what the account teaches, as summaries of
 * cited verses (and one attributed report). Text: content.reflection[key].
 */
export const REFLECTION: readonly ObjectSection[] = [
  s('summary', 'one', ['7:73', '11:61', '26:142', '27:45']),
  s('summary', 'bounty', ['7:74', '26:146', '26:147', '26:148', '26:149']),
  s('summary', 'sign', ['54:27', '26:155', '91:13']),
  s('summary', 'pride', ['7:75', '7:76', '54:24', '91:11']),
  s('summary', 'respite', ['11:65', '51:43', '7:77']),
  s('summary', 'saved', ['11:66', '27:53', '41:18']),
  s('summary', 'lesson', ['26:158', '27:52', '11:68']),
  s('interpretation', 'weeping'),
];

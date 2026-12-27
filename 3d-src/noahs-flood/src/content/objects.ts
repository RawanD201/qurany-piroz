/**
 * Information shown when an object or place is inspected — language-independent
 * structure. Text lives in src/i18n/<lang>/content.ts → objects[id].sections[key].
 *
 * Each section is labelled with how it relates to the Quran:
 *   quran          verbatim excerpt of the sourced translation of refs[0]
 *   summary        plain summary of what the cited verses state
 *   interpretation scholarly interpretation / inference (not stated in the Quran)
 *   bible          verbatim excerpt of Genesis 6:14–16 (KJV); used only for the
 *                  ark's design, which the Quran does not describe
 *   reconstruction an artistic choice made for this simulation
 */
import type { BibleRef, EnvState, ObjectId, SourceKind, VerseKey } from '../core/types';

export interface ObjectSection {
  kind: SourceKind;
  key: string;
  refs: VerseKey[];
  /** For kind 'bible': the Genesis verse quoted. */
  bible?: BibleRef[];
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

function gen(key: string, ref: BibleRef): ObjectSection {
  return { kind: 'bible', key, refs: [], bible: [ref] };
}

export const OBJECTS: Readonly<Record<ObjectId, ObjectInfoDef>> = {
  settlement: {
    id: 'settlement',
    sections: [
      s('summary', 'a', ['11:25', '23:23', '71:1']),
      s('reconstruction', 'b'),
    ],
    refs: ['11:25', '23:23', '71:1'],
  },
  plaza: {
    id: 'plaza',
    sections: [
      s('summary', 'a', ['71:5', '71:8', '71:9', '71:10']),
      s('quran', 'b', ['71:9']),
      s('reconstruction', 'c'),
    ],
    refs: ['71:5', '71:6', '71:7', '71:8', '71:9', '71:10'],
  },
  idols: {
    id: 'idols',
    sections: [
      s('quran', 'a', ['71:23']),
      s('interpretation', 'b', ['71:23']),
      s('reconstruction', 'c'),
    ],
    refs: ['71:21', '71:22', '71:23', '71:24'],
  },
  people: {
    id: 'people',
    sections: [
      s('quran', 'a', ['11:27']),
      s('quran', 'b', ['71:7']),
      s('reconstruction', 'c'),
    ],
    refs: ['11:27', '23:24', '23:25', '71:7'],
  },
  ark: {
    id: 'ark',
    sections: [
      s('quran', 'a', ['11:37']),
      s('quran', 'b', ['54:13']),
      s('quran', 'c', ['29:15']),
      gen('d', 'Genesis 6:15'),
      gen('e', 'Genesis 6:14'),
      gen('f', 'Genesis 6:16'),
      s('interpretation', 'g'),
      s('reconstruction', 'h'),
    ],
    refs: ['11:37', '11:38', '23:27', '54:13', '29:15'],
  },
  timber: {
    id: 'timber',
    sections: [
      s('quran', 'a', ['23:27']),
      gen('b', 'Genesis 6:14'),
      s('interpretation', 'c'),
      s('reconstruction', 'd'),
    ],
    refs: ['23:27', '11:37'],
  },
  'planks-nails': {
    id: 'planks-nails',
    sections: [
      s('quran', 'a', ['54:13']),
      s('interpretation', 'b', ['54:13']),
      s('reconstruction', 'c'),
    ],
    refs: ['54:13'],
  },
  'ark-hold': {
    id: 'ark-hold',
    sections: [
      s('quran', 'a', ['11:40']),
      s('quran', 'b', ['11:41']),
      gen('c', 'Genesis 6:14'),
      gen('d', 'Genesis 6:16'),
      s('reconstruction', 'e'),
    ],
    refs: ['11:40', '11:41', '23:27', '23:28'],
  },
  springs: {
    id: 'springs',
    sections: [
      s('quran', 'a', ['54:12']),
      s('quran', 'b', ['11:40']),
      s('interpretation', 'c', ['11:40', '23:27']),
    ],
    refs: ['54:12', '11:40', '23:27'],
  },
  rain: {
    id: 'rain',
    sections: [
      s('quran', 'a', ['54:11']),
      s('interpretation', 'b', ['71:10', '71:11']),
      s('reconstruction', 'c'),
    ],
    refs: ['54:11', '71:10', '71:11'],
  },
  floodwaters: {
    id: 'floodwaters',
    sections: [
      s('quran', 'a', ['54:12']),
      s('quran', 'b', ['11:42']),
      s('interpretation', 'c'),
      s('reconstruction', 'd'),
    ],
    refs: ['54:11', '54:12', '11:42', '29:14'],
  },
  boarding: {
    id: 'boarding',
    sections: [
      s('quran', 'a', ['11:40']),
      s('interpretation', 'b', ['11:40']),
      s('reconstruction', 'c'),
    ],
    refs: ['11:40', '23:27', '23:28'],
  },
  'son-hill': {
    id: 'son-hill',
    sections: [
      s('quran', 'a', ['11:43']),
      s('quran', 'b', ['11:43']),
      s('reconstruction', 'c'),
    ],
    refs: ['11:42', '11:43'],
  },
  'mount-judi': {
    id: 'mount-judi',
    sections: [
      s('quran', 'a', ['11:44']),
      s('interpretation', 'b', ['11:44']),
      s('reconstruction', 'c'),
    ],
    refs: ['11:44', '11:48', '23:29'],
  },
};

/** When an object can be inspected, based purely on the environment state. */
export const OBJECT_AVAILABILITY: Readonly<Record<ObjectId, (env: Readonly<EnvState>) => boolean>> = {
  settlement: (e) => e.waterLevel < 14,
  plaza: (e) => e.waterLevel < 6.5 && e.arkPath < 0.95,
  idols: (e) => e.waterLevel < 6.5 && e.arkPath < 0.95,
  people: (e) => e.crowd > 0.25,
  ark: (e) => e.arkBuild > 0.04,
  timber: (e) => e.arkBuild > 0.02 && e.waterLevel < 11,
  'planks-nails': (e) => e.arkBuild > 0.02 && e.waterLevel < 11,
  'ark-hold': (e) => e.arkBuild > 0.95,
  springs: (e) => e.springs > 0.2,
  rain: (e) => e.rain > 0.25,
  floodwaters: (e) => e.waterLevel > 2.2,
  // The procession: gathering on the terrace, walking in, and coming out on the mountain.
  boarding: (e) =>
    (e.arkBuild > 0.99 && e.springs > 0.4 && e.boarding < 0.98) || (e.disembark > 0.02 && e.arkPath > 0.95),
  'son-hill': (e) => e.son > 0.2 || (e.waterLevel > 20 && e.waterLevel < 44),
  // Under water, with every other summit, at the height of the flood.
  'mount-judi': (e) => e.covered < 0.6,
};

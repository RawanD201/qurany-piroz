/**
 * Inspectable places and objects: which sections each information panel has,
 * what kind of text each section is, and the verses and sources it cites.
 * Text lives in i18n/<lang>/content.ts (objects.<id>.sections.<key>).
 */
import type { ObjectId, SourceId, SourceKind, VerseKey } from '../core/types';

export interface ObjectSection {
  key: string;
  kind: SourceKind;
  refs: VerseKey[];
  cites?: SourceId[];
}

export interface ObjectDef {
  sections: ObjectSection[];
  /** Verses offered by the panel's "Read the verses" button. */
  refs: VerseKey[];
  /** Free-exploration "Go there" spot (also used by the Places list). */
  visit?: { x: number; z: number; yaw: number };
}

const R = (kind: SourceKind, key: string, refs: VerseKey[] = [], cites?: SourceId[]): ObjectSection => ({ key, kind, refs, cites });

export const OBJECTS: Readonly<Record<ObjectId, ObjectDef>> = {
  madinah: {
    sections: [R('summary', 'yathrib', ['33:13']), R('reconstruction', 'town'), R('reconstruction', 'depiction')],
    refs: ['33:13', '33:27'],
    visit: { x: 760, z: 1215, yaw: -2.45 },
  },
  mosque: {
    sections: [R('reconstruction', 'shape'), R('reconstruction', 'depiction')],
    refs: ['33:21'],
    visit: { x: 1000, z: 1476, yaw: Math.PI },
  },
  'fortified-houses': {
    sections: [R('history', 'shelter', [], ['ibn-ishaq']), R('reconstruction', 'towers')],
    refs: ['33:13'],
    visit: { x: 890, z: 1466, yaw: -Math.PI / 2 },
  },
  'palm-groves': {
    sections: [R('interpretation', 'defence', [], ['samhudi']), R('reconstruction', 'extent')],
    refs: ['33:27'],
    visit: { x: 1000, z: 1290, yaw: 0 },
  },
  'lava-fields': {
    sections: [R('interpretation', 'harra', [], ['samhudi']), R('reconstruction', 'shape')],
    refs: ['33:9'],
    visit: { x: 1255, z: -130, yaw: -Math.PI / 2 },
  },
  'mount-sal': {
    sections: [R('history', 'camp', [], ['ibn-ishaq']), R('reconstruction', 'hill')],
    refs: ['33:22'],
    visit: { x: -40, z: 55, yaw: Math.PI },
  },
  'believers-camp': {
    sections: [
      R('history', 'numbers', [], ['ibn-ishaq']),
      R('history', 'hardship', [], ['bukhari-4100', 'bukhari-4101', 'bukhari-596']),
      R('quran', 'saw', ['33:22']),
      R('reconstruction', 'tents'),
    ],
    refs: ['33:11', '33:22'],
    visit: { x: 20, z: 30, yaw: 0 },
  },
  trench: {
    sections: [
      R('summary', 'notInQuran', ['33:9']),
      R('history', 'digging', [], ['bukhari-4099', 'bukhari-4100']),
      R('history', 'idea', [], ['waqidi', 'ibn-sad']),
      R('reconstruction', 'size', [], ['waqidi']),
    ],
    refs: ['33:9', '33:21'],
    visit: { x: -120, z: -20, yaw: Math.PI / 2 },
  },
  'trench-rock': {
    sections: [R('history', 'rock', [], ['bukhari-4101']), R('reconstruction', 'place')],
    refs: ['33:21'],
    visit: { x: -282, z: -4, yaw: 0 },
  },
  'trench-earth': {
    sections: [R('history', 'carrying', [], ['bukhari-4106', 'bukhari-2837']), R('history', 'hunger', [], ['bukhari-4100']), R('quran', 'example', ['33:21'])],
    refs: ['33:21'],
    visit: { x: 40, z: -12, yaw: 0 },
  },
  'trench-guard': {
    sections: [
      R('history', 'watch', [], ['ibn-ishaq']),
      R('history', 'prayer', [], ['bukhari-4112']),
      R('history', 'arrow', [], ['bukhari-4122']),
      R('quran', 'tried', ['33:11']),
    ],
    refs: ['33:10', '33:11'],
    visit: { x: 390, z: -26, yaw: 0 },
  },
  'quraysh-camp': {
    sections: [R('history', 'who', [], ['ibn-ishaq', 'ibn-kathir']), R('interpretation', 'below', ['33:10'], ['zamakhshari']), R('reconstruction', 'layout')],
    refs: ['33:10', '33:25'],
    visit: { x: -380, z: -470, yaw: 0.94 },
  },
  'ghatafan-camp': {
    sections: [R('history', 'who', [], ['ibn-ishaq', 'ibn-kathir']), R('interpretation', 'above', ['33:10'], ['zamakhshari']), R('reconstruction', 'layout')],
    refs: ['33:10', '33:25'],
    visit: { x: 340, z: -610, yaw: -0.78 },
  },
  'the-clans': {
    sections: [R('quran', 'saw', ['33:22']), R('summary', 'name', ['33:20', '33:22']), R('history', 'numbers', [], ['ibn-ishaq']), R('reconstruction', 'columns')],
    refs: ['33:9', '33:20', '33:22'],
  },
  'turning-back': {
    sections: [R('quran', 'yathrib', ['33:13']), R('quran', 'permission', ['33:13']), R('summary', 'others', ['33:14', '33:15', '33:16', '33:17', '33:18', '33:19', '33:20']), R('reconstruction', 'group')],
    refs: ['33:12', '33:13', '33:14', '33:15', '33:16', '33:17', '33:18', '33:19', '33:20'],
  },
  'the-wind': {
    sections: [
      R('quran', 'wind', ['33:9']),
      R('history', 'effects', [], ['ibn-ishaq']),
      R('history', 'cold', [], ['muslim-1788']),
      R('history', 'saba', [], ['bukhari-1035', 'bukhari-4105']),
      R('reconstruction', 'shown'),
    ],
    refs: ['33:9'],
  },
  'unseen-hosts': {
    sections: [R('quran', 'hosts', ['33:9']), R('interpretation', 'angels', ['33:9'], ['tabari-tafsir', 'ibn-kathir']), R('reconstruction', 'notShown')],
    refs: ['33:9'],
  },
  strongholds: {
    sections: [R('quran', 'brought', ['33:26']), R('history', 'who', ['33:26'], ['ibn-ishaq', 'ibn-kathir', 'bukhari-4122']), R('reconstruction', 'shown')],
    refs: ['33:26', '33:27'],
    visit: { x: 3855, z: 3423, yaw: -Math.PI / 2 },
  },
  uhud: {
    sections: [R('history', 'mountain', [], ['ibn-ishaq']), R('reconstruction', 'distance')],
    refs: ['33:10'],
  },
};

/** What the account emphasises (the Reflection panel): summaries of the cited verses. */
export const REFLECTION: ReadonlyArray<{ key: string; kind: SourceKind; refs: VerseKey[] }> = [
  { key: 'remember', kind: 'summary', refs: ['33:9'] },
  { key: 'trial', kind: 'summary', refs: ['33:10', '33:11'] },
  { key: 'responses', kind: 'summary', refs: ['33:12', '33:13', '33:22'] },
  { key: 'example', kind: 'summary', refs: ['33:21'] },
  { key: 'covenant', kind: 'summary', refs: ['33:23', '33:24'] },
  { key: 'outcome', kind: 'summary', refs: ['33:25', '33:26', '33:27'] },
];

/** Places listed in the "Places" panel (free exploration), in order. */
export const PLACES: readonly ObjectId[] = [
  'trench',
  'trench-earth',
  'trench-rock',
  'trench-guard',
  'believers-camp',
  'mount-sal',
  'quraysh-camp',
  'ghatafan-camp',
  'lava-fields',
  'madinah',
  'mosque',
  'fortified-houses',
  'palm-groves',
  'strongholds',
];

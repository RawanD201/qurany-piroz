/**
 * Inspectable places: the labelled sections of each information panel.
 * Text lives in src/i18n/<lang>/content.ts (objects.<id>.sections.<key>).
 */
import type { ObjectId, SourceId, SourceKind, VerseKey } from '../core/types';
import { PHRASES, arabicWords } from './quran';

export interface ObjectSection {
  key: string;
  kind: SourceKind;
  refs: VerseKey[];
  sources?: SourceId[];
  /** For 'quran' sections: the matching Arabic words (verbatim excerpt of refs[0]). */
  ar?: string;
}

export interface ObjectDef {
  sections: ObjectSection[];
  /** Verses offered by the "Read the verse" button. */
  refs: VerseKey[];
}

const phrase = (i: number) => arabicWords('17:1', PHRASES[i].from, PHRASES[i].to);

export const OBJECTS: Readonly<Record<ObjectId, ObjectDef>> = {
  kaaba: {
    refs: ['17:1'],
    sections: [
      { key: 'history', kind: 'history', refs: [], sources: ['history-haram'] },
      { key: 'start', kind: 'hadith', refs: [], sources: ['bukhari-3887'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  hijr: {
    refs: ['17:1'],
    sections: [
      { key: 'report', kind: 'hadith', refs: [], sources: ['bukhari-3887', 'bukhari-349'] },
      { key: 'history', kind: 'history', refs: [], sources: ['history-haram'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  zamzam: {
    refs: ['17:1'],
    sections: [
      { key: 'report', kind: 'hadith', refs: [], sources: ['bukhari-349'] },
      { key: 'history', kind: 'history', refs: [], sources: ['history-haram'] },
    ],
  },
  sanctuary: {
    refs: ['17:1'],
    sections: [
      { key: 'verse', kind: 'quran', refs: ['17:1'], ar: phrase(2) },
      { key: 'history', kind: 'history', refs: [], sources: ['history-haram'] },
      { key: 'commentary', kind: 'commentary', refs: ['17:1'], sources: ['tabari'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  makkah: {
    refs: ['17:1'],
    sections: [
      { key: 'history', kind: 'history', refs: [], sources: ['history-haram'] },
      { key: 'date', kind: 'commentary', refs: [], sources: ['ibn-ishaq'] },
      { key: 'shown', kind: 'reconstruction', refs: [], sources: ['makkah-map'] },
    ],
  },
  'night-sky': {
    refs: ['17:1'],
    sections: [
      { key: 'verse', kind: 'quran', refs: ['17:1'], ar: phrase(1) },
      { key: 'summary', kind: 'summary', refs: ['17:1'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  light: {
    refs: ['17:1'],
    sections: [
      { key: 'symbol', kind: 'reconstruction', refs: [] },
      { key: 'verse', kind: 'summary', refs: ['17:1'] },
      { key: 'choice', kind: 'reconstruction', refs: [] },
    ],
  },
  journey: {
    refs: ['17:1', '17:60'],
    sections: [
      { key: 'verse', kind: 'quran', refs: ['17:1'], ar: arabicWords('17:1', 0, 5) },
      { key: 'awake', kind: 'hadith', refs: ['17:60'], sources: ['bukhari-3888'] },
      { key: 'views', kind: 'commentary', refs: [], sources: ['ibn-ishaq'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  desert: {
    refs: ['17:1'],
    sections: [
      { key: 'history', kind: 'history', refs: [] },
      { key: 'caravan', kind: 'commentary', refs: [], sources: ['ibn-ishaq'] },
      { key: 'shown', kind: 'reconstruction', refs: [], sources: ['elevation'] },
    ],
  },
  aqsa: {
    refs: ['17:1'],
    sections: [
      { key: 'verse', kind: 'quran', refs: ['17:1'], ar: phrase(3) },
      { key: 'identity', kind: 'commentary', refs: ['17:1'], sources: ['tabari', 'ibn-kathir'] },
      { key: 'history', kind: 'history', refs: [], sources: ['history-jerusalem'] },
      { key: 'prayer', kind: 'hadith', refs: [], sources: ['muslim-162a', 'muslim-172'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  rock: {
    refs: ['17:1'],
    sections: [
      { key: 'history', kind: 'history', refs: [], sources: ['history-jerusalem'] },
      { key: 'tradition', kind: 'history', refs: [], sources: ['history-jerusalem', 'bukhari-3887', 'muslim-162a'] },
    ],
  },
  jerusalem: {
    refs: ['17:1'],
    sections: [
      { key: 'history', kind: 'history', refs: [], sources: ['history-jerusalem'] },
      { key: 'described', kind: 'hadith', refs: [], sources: ['bukhari-3886'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  olives: {
    refs: ['17:1'],
    sections: [
      { key: 'verse', kind: 'quran', refs: ['17:1'], ar: phrase(4) },
      { key: 'tabari', kind: 'commentary', refs: ['17:1'], sources: ['tabari'] },
      { key: 'ibnKathir', kind: 'commentary', refs: ['17:1'], sources: ['ibn-kathir'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  'later-buildings': {
    refs: ['17:1'],
    sections: [
      { key: 'history', kind: 'history', refs: [], sources: ['history-jerusalem'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
  ascension: {
    refs: ['17:1', '53:13', '53:14', '53:15', '53:16', '53:17', '53:18'],
    sections: [
      { key: 'verse', kind: 'quran', refs: ['17:1'], ar: phrase(5) },
      { key: 'miraj', kind: 'hadith', refs: [], sources: ['bukhari-3887', 'muslim-162a', 'bukhari-349'] },
      { key: 'najm', kind: 'quran', refs: ['53:18'], ar: arabicWords('53:18', 0, 6) },
      { key: 'connection', kind: 'commentary', refs: ['53:13', '53:14', '53:15', '53:16', '53:17', '53:18'], sources: ['muslim-173', 'muslim-177a'] },
      { key: 'shown', kind: 'reconstruction', refs: [] },
    ],
  },
};

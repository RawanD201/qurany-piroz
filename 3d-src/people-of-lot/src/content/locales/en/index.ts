import type { LocaleBundle } from '../../i18n';
import { chaptersEn } from './chapters';
import { hotspotsEn } from './hotspots';
import { uiEn } from './ui';

export const en: LocaleBundle = {
  code: 'en',
  name: 'English',
  dir: 'ltr',
  digits: 'latn',
  translationId: 'en.pickthall',
  ui: uiEn,
  chapters: chaptersEn,
  hotspots: hotspotsEn,
  viewpoints: {
    gate: 'The western gateway',
    square: 'The gathering place',
    lotsHouse: 'Before Lot’s dwelling',
    fields: 'Among the fields',
    route: 'On the departure route',
    overlook: 'The ridge overlook',
    westPlain: 'The western plain',
    ruins: 'Among the ruins (aftermath)',
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An interpretation of the verses or a view of commentators; not stated explicitly.' },
    tradition: {
      label: 'Later sources',
      description: 'A traditional identification or a claim of later historical, religious or archaeological sources — not stated in the Quran.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this simulation; not established fact.' },
  },
};

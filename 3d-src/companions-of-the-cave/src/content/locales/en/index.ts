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
    terrace: 'The terrace before the cave',
    threshold: 'The threshold, by the dog',
    chamber: 'Inside the chamber (at a respectful distance)',
    mouthView: 'Inside, looking out',
    path: 'On the mountain path',
    ridge: 'Above the cave',
    valley: 'The valley floor',
    city: 'At the city gate',
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An interpretation of the verses or a view of commentators; not stated explicitly.' },
    tradition: {
      label: 'Later sources',
      description: 'A claim of later traditions or a modern proposal (names, numbers, places, dates) — not stated in the Quran.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this simulation; not established fact.' },
  },
};

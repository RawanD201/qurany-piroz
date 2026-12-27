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
    approach: 'On the road from the south-west',
    gate: 'At the broken gate',
    square: 'The square and the dry well',
    streets: 'Along an empty street',
    hall: 'Beside the large ruined building',
    restingPlace: 'The resting place',
    overlook: 'The rise overlooking the town',
    fields: 'Among the abandoned fields',
  },
  classifications: {
    quran: { label: 'From the Quran', description: 'Stated in the Quran — see the verse references (2:259 unless another verse is cited).' },
    interpretation: {
      label: 'Interpretation',
      description: 'An explanation of the verse’s words, or a view held by commentators; not stated explicitly in the verse.',
    },
    tradition: {
      label: 'Attributed tradition',
      description: 'A later report attributed to commentators or early authorities (names, places, details) — not stated in the Quran.',
    },
    artistic: { label: 'Visual reconstruction', description: 'Created for this simulation; not a Quranic detail or an established fact.' },
  },
};

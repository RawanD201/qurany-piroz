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
    crossing: 'The central crossing (bridge)',
    entrance: 'Before the west garden’s gateway',
    arbor: 'Under the arbor',
    eastRows: 'Among the vines of the east garden',
    tillage: 'In the tillage',
    spring: 'At the spring',
    overlook: 'The hill overlook',
    southPlain: 'From the dry plain',
  },
  classifications: {
    quran: { label: 'Quranic account', description: 'Stated in the passage (Al-Kahf 18:28–46) — see the verse references.' },
    interpretation: {
      label: 'Interpretation',
      description: 'Explains meaning, the sense of Arabic words or the views of commentators; not stated explicitly in the verses.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this experience; not historical fact.' },
  },
};

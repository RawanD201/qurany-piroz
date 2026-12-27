import type { LocaleBundle } from '../../i18n';
import { chaptersEn, partsEn } from './chapters';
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
  parts: partsEn,
  hotspots: hotspotsEn,
  viewpoints: {
    overCity: 'Rise above the town',
    street: 'In the street',
    templeCourt: 'In the court of the images',
    hillTop: 'Among the hills',
    byTheTent: 'By the tents',
    valleyMouth: 'Along the valley',
    byTheHouse: 'By the House',
  },
  classifications: {
    quran: { label: 'In the Quran', description: 'Stated in the Quran; see the verse references.' },
    artistic: { label: 'Artist’s picture', description: 'Made for this simulation; the Quran does not say this.' },
  },
};

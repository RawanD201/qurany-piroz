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
    camp: 'The encampment',
    shoreline: 'Shore of departure',
    overlook: 'Hill overlooking the sea',
    passage: 'Inside the passage',
    farShore: 'The far shore',
    farOverlook: 'Hill on the far shore',
  },
  classifications: {
    quran: { label: 'In the Quran', description: 'Stated in the Quran; see the verse references.' },
    artistic: { label: 'Artist’s picture', description: 'Made for this simulation; the Quran does not say this.' },
  },
};

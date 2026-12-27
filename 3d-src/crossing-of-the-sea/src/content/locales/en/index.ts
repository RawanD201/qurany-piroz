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
    camp: 'The encampment',
    shoreline: 'Shore of departure',
    overlook: 'Hill overlooking the sea',
    passage: 'Inside the passage',
    farShore: 'The far shore',
    farOverlook: 'Hill on the far shore',
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An inference or a view of commentators; not stated explicitly.' },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this simulation; not established fact.' },
  },
};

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
    townGate: 'The town gate',
    square: 'The square',
    estateGate: 'Before the dwelling’s gateway',
    forecourt: 'The forecourt',
    storerooms: 'The storerooms',
    garden: 'The garden',
    hill: 'The hill with the old ruins',
    hollowRim: 'At the edge of the hollow (aftermath)',
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An interpretation of the verses or a view of commentators; not stated explicitly.' },
    tradition: {
      label: 'Later sources',
      description: 'A claim of later sources — the Bible, or reports transmitted in commentaries — not stated in the Quran.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this simulation; not established fact.' },
  },
};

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
    sanctuary: 'Before the Sacred House',
    makkah: 'Among the dwellings',
    mountain: 'On the mountainside (where the Makkans watch)',
    route: 'In the gorge on the army’s road',
    halt: 'Before the elephant, where the army halted',
    camp: 'At the encampment',
    field: 'On the plain afterwards (aftermath)',
  },
  classifications: {
    quran: { label: 'Quran', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'How commentators explain the words of the verses; not stated explicitly in the Quran.' },
    tradition: {
      label: 'Traditional account',
      description: 'Reported by later historical sources (such as the early biographies of the Prophet) — not stated in the Quran; details are uncertain or disputed.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this simulation; not established fact.' },
  },
};

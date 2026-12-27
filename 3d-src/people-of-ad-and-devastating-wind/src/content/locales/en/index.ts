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
    westGate: 'Outside the west gate',
    avenue: 'On the main avenue',
    plaza: 'The plaza',
    hall: 'Among the columns of the hall',
    oasis: 'In the oasis',
    dunes: 'Among the dunes',
    stronghold: 'By the stronghold',
    highPlace: 'On a high place',
  },
  classifications: {
    quran: { label: 'Quranic account', description: 'Stated in the cited verses — open the references to read them.' },
    interpretation: {
      label: 'Interpretation',
      description: 'An explanation of a passage, a view of commentators, a reflection, or a later (traditional, historical or geographical) claim that the Quran itself does not make.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this experience to make the scene explorable; not established fact.' },
  },
};

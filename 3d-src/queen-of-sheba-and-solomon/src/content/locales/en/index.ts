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
    shebaGardens: 'The gardens of Sheba',
    shebaStair: 'The palace stair',
    shebaHall: 'Inside the Queen’s hall',
    shebaThrone: 'Before the Queen’s throne',
    sunTerrace: 'The sun terrace',
    courtGate: 'The gate of Solomon’s court',
    courtyard: 'The courtyard',
    courtHall: 'Inside the hall of audience',
    courtThrone: 'Where the throne was set',
    glassHall: 'The threshold of the hall of glass',
  },
  locations: {
    sheba: 'The Queen’s palace in Sheba',
    court: 'Solomon’s court',
  },
  passages: {
    report: { title: 'The hoopoe’s report', note: 'As the Quran gives it (27:22–26). Nothing is added to it here.' },
    letter: { title: 'The letter', note: 'The Queen’s words to her chieftains, and the letter’s opening and message (27:29–31).' },
    statement: { title: 'Her statement', note: 'Her words come at the end of the verse (27:44).' },
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An interpretation of the verses or a view of commentators; not stated explicitly.' },
    tradition: {
      label: 'Tradition & history',
      description: 'A traditional identification, a claim of history or archaeology, or a detail from other scriptures — not stated in the Quran.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this experience; not established fact.' },
  },
};

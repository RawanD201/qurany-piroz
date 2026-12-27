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
    harbor: 'Off the harbour and the town (night)',
    ship: 'Beside the laden ship',
    surface: 'Above the night sea',
    deep: 'In the deep, near the great fish',
    inside: 'Within the darkness (symbolic)',
    shore: 'The bare shore (dawn)',
    gourd: 'Under the gourd plant (dawn)',
    coast: 'Above the coast (dawn)',
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An interpretation of the verses or a view of commentators; not stated explicitly.' },
    tradition: {
      label: 'Tradition & later sources',
      description: 'A hadith report, the Bible’s Book of Jonah or another later source — not stated in the Quran.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this experience; not established fact.' },
  },
  captions: {
    'darkness-belly': { text: 'The darkness of the belly of the fish', note: 'First of the three darknesses, as commentators explain 21:87' },
    'darkness-sea': { text: 'The darkness of the sea', note: 'Second of the three darknesses (interpretation)' },
    'darkness-night': { text: 'The darkness of the night', note: 'Third of the three darknesses (interpretation)' },
    'symbolic-light': { text: 'The light represents Yunus', note: 'A symbol chosen for this experience — not a depiction' },
    hope: { text: 'Hope, shown as warmth', note: 'An artistic image — not a miracle described in the Quran' },
  },
};

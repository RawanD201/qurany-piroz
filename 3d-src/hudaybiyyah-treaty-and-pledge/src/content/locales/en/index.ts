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
    camp: 'In the camp',
    well: 'By the pit with little water',
    tree: 'Near the tree of the pledge',
    meeting: 'At the meeting place',
    hady: 'By the sacrificial animals',
    northPass: 'The pass on the route from the north',
    roadEast: 'On the road towards Makkah',
    overlook: 'Overlooking the valley',
  },
  scenes: {
    camp: 'The camp by day',
    pledge: 'The pledge under the tree',
    treaty: 'The envoys at the meeting place',
    evening: 'Evening in the camp',
    empty: 'The valley without the camp',
  },
  classifications: {
    quran: { label: 'Quran', description: 'The Quranic text (Pickthall’s translation) — see the verse references.' },
    report: {
      label: 'Hadith / historical report',
      description: 'A detail reported in hadith collections or in the sirah (historical biography), with its citation. Not stated in the Quran.',
    },
    interpretation: { label: 'Scholarly interpretation', description: 'How commentators and historians have understood the verses or events; views can differ.' },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this experience; not established fact and not an archaeological replica.' },
  },
};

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
    settlementGate: 'The settlement’s western gateway',
    gathering: 'The gathering place',
    camp: 'Talut’s camp',
    riverbank: 'The river bank',
    ford: 'The ford (east bank)',
    company: 'Behind Talut’s company',
    midfield: 'The middle of the field',
    jalutCamp: 'Before Jalut’s camp',
    ridge: 'The northern ridge',
  },
  classifications: {
    quran: { label: 'Quranic statement', description: 'Stated in the Quran — see the verse references.' },
    interpretation: { label: 'Interpretation', description: 'An interpretation of the verses or a view of commentators; not stated explicitly.' },
    tradition: {
      label: 'Later sources',
      description: 'The Bible, hadith reports, traditional identifications or popular depictions — not stated in the Quran.',
    },
    artistic: { label: 'Artistic reconstruction', description: 'Created for this simulation; not established fact.' },
  },
  parts: {
    1: 'The request for a king',
    2: 'Talut and the sign of the ark',
    3: 'The test at the river',
    4: 'The encounter',
    5: 'Dawud and Jalut',
    6: 'Reflection',
  },
  moments: {
    settlement: { name: 'The settlement and the camp', description: 'Before the march: the people at home, the ark at rest, the army in its camp.' },
    river: { name: 'At the river', description: 'The test: most drink their fill, a few take a handful or do not drink.' },
    battlefield: { name: 'The armies face each other', description: 'Talut’s small company in the field before Jalut’s hosts.' },
    aftermath: { name: 'After the victory', description: 'The field after the rout; the company stands where the hosts had been.' },
  },
  captions: {
    prophetLight: 'The soft light stands for the prophet of 2:246. It is a symbol: prophets are not depicted, and it does not mean that he shone.',
    arkLight: 'The column of light stands for “the angels bearing it” (2:248). Angels are not depicted.',
    dawudLight: 'The light stands for Dawud (David). It is a symbol so that no prophet is depicted — not a claim that he shone.',
    traditional: 'Traditional depiction (1 Samuel 17): the sling, the stone and Jalut’s great height. Not stated in the Quran (2:251).',
    numbers: 'Numbers, clothing and equipment are reconstruction. The Quran gives no numbers for either army.',
  },
};

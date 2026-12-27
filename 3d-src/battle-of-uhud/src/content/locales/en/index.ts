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
    plain: 'On the plain, looking at Uhud',
    believers: 'In the believers’ position',
    archersHill: 'On the archers’ hill',
    gorge: 'In the gorge of Uhud',
    uhudSlope: 'On the slope of Uhud',
    qurayshCamp: 'Near the Quraysh camp',
    wadi: 'In the dry watercourse',
    shawt: 'On the road at al-Shawt',
    medina: 'Outside Medina',
  },
  scenes: {
    before: { title: 'Before the battle', description: 'The Quraysh camped on the plain; the field still empty.' },
    positions: { title: 'The positions', description: 'The believers at the foot of Uhud, the archers on the hill, the Quraysh opposite.' },
    encounter: { title: 'The first encounter', description: 'The believers pressed forward; the Quraysh fell back towards their camp.' },
    hill: { title: 'The hill left open', description: 'Most of the archers have gone down; a few remain.' },
    reversal: { title: 'The reversal', description: 'Horsemen behind the believers; the Quraysh returned; confusion.' },
    after: { title: 'After the battle', description: 'The Quraysh gone; the believers at the resting place of the fallen.' },
  },
  classifications: {
    quran: { label: 'Quran', description: 'What the Quran says — with the verse reference. Quotations are verbatim from Pickthall’s translation.' },
    history: { label: 'Historical report', description: 'A report from a named source: a hadith collection, the biography of the Prophet, or a commentary citing the reports.' },
    interpretation: { label: 'Interpretation', description: 'A commentator’s reading or a link made between a verse and an event; not stated in the verse itself.' },
    artistic: { label: 'Reconstruction', description: 'Made for this experience; not established fact.' },
  },
};

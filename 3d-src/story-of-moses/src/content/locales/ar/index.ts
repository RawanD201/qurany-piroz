import type { LocaleBundle } from '../../i18n';
import { chaptersAr, partsAr } from './chapters';
import { hotspotsAr } from './hotspots';
import { uiAr } from './ui';

export const ar: LocaleBundle = {
  code: 'ar',
  name: 'العربية',
  dir: 'rtl',
  digits: 'arab',
  translationId: null,
  ui: uiAr,
  chapters: chaptersAr,
  parts: partsAr,
  hotspots: hotspotsAr,
  viewpoints: {
    camp: 'المخيم',
    shoreline: 'شاطئ الخروج',
    overlook: 'التلّ المطلّ على البحر',
    passage: 'داخل الممر',
    farShore: 'الشاطئ الآخر',
    farOverlook: 'التلّ على الشاطئ الآخر',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن؛ انظر الإحالة إلى الآيات.' },
    artistic: { label: 'تصوّر فني', description: 'صُنع لهذه المحاكاة؛ ولم يذكره القرآن.' },
  },
};

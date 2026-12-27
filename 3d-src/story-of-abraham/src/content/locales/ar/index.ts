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
    overCity: 'ربوة فوق المدينة',
    street: 'في الشارع',
    templeCourt: 'في ساحة الأصنام',
    hillTop: 'بين التلال',
    byTheTent: 'عند الخيام',
    valleyMouth: 'على امتداد الوادي',
    byTheHouse: 'عند البيت',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن؛ انظر الإحالة إلى الآيات.' },
    artistic: { label: 'تصوّر فني', description: 'صُنع لهذه المحاكاة؛ ولم يذكره القرآن.' },
  },
};

import type { LocaleBundle } from '../../i18n';
import { chaptersAr } from './chapters';
import { hotspotsAr } from './hotspots';
import { uiAr } from './ui';

export const ar: LocaleBundle = {
  code: 'ar',
  name: 'العربية',
  dir: 'rtl',
  digits: 'arab',
  translationId: 'ar.muyassar',
  ui: uiAr,
  chapters: chaptersAr,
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
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'استنتاج أو رأي للمفسرين؛ لم يرد صريحًا.' },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
};

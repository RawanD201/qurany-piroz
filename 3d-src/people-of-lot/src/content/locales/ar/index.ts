import type { LocaleBundle } from '../../i18n';
import { chaptersAr } from './chapters';
import { hotspotsAr } from './hotspots';
import { uiAr } from './ui';

export const ar: LocaleBundle = {
  code: 'ar',
  name: 'العربية',
  dir: 'rtl',
  digits: 'arab',
  /** Arabic readers get the verse itself; al-Muyassar is shown as a labelled tafsir. */
  translationId: 'ar.muyassar',
  ui: uiAr,
  chapters: chaptersAr,
  hotspots: hotspotsAr,
  viewpoints: {
    gate: 'البوابة الغربية',
    square: 'مكان الاجتماع',
    lotsHouse: 'أمام بيت لوط',
    fields: 'بين الحقول',
    route: 'على طريق الخروج',
    overlook: 'المطلّ على السلسلة',
    westPlain: 'السهل الغربي',
    ruins: 'بين الأطلال (ما بعد الهلاك)',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'تفسير للآيات أو قول للمفسرين؛ لم يرد صريحًا في النص.' },
    tradition: {
      label: 'مصادر لاحقة',
      description: 'تسمية تقليدية أو قول لمصادر تاريخية أو دينية أو أثرية لاحقة — لم يرد في القرآن.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
};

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
    crossing: 'المعبر الأوسط (الجسر)',
    entrance: 'أمام بوابة الجنة الغربية',
    arbor: 'تحت العريش',
    eastRows: 'بين كروم الجنة الشرقية',
    tillage: 'في الزرع',
    spring: 'عند العين',
    overlook: 'مطلّ التل',
    southPlain: 'من السهل الجاف',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في المقطع (الكهف: ٢٨–٤٦) — انظر الإحالة إلى الآيات.' },
    interpretation: {
      label: 'تفسير',
      description: 'يشرح المعنى أو دلالة الألفاظ العربية أو أقوال المفسرين؛ ولم يرد صريحًا في الآيات.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة تاريخية.' },
  },
};

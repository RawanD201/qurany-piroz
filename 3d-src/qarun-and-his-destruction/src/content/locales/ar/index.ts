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
    townGate: 'بوابة البلدة',
    square: 'الساحة',
    estateGate: 'أمام بوابة الدار',
    forecourt: 'الفناء الأمامي',
    storerooms: 'المخازن',
    garden: 'الحديقة',
    hill: 'التل ذو الأطلال القديمة',
    hollowRim: 'عند حافة الحفرة (ما بعد الخسف)',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'تفسير للآيات أو قول للمفسرين؛ لم يرد صريحًا في النص.' },
    tradition: {
      label: 'مصادر لاحقة',
      description: 'قول لمصادر لاحقة — الكتاب المقدس، أو روايات منقولة في كتب التفسير — لم يرد في القرآن.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
};

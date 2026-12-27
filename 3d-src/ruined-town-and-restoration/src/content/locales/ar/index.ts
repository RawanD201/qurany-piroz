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
    approach: 'على الطريق من الجنوب الغربي',
    gate: 'عند البوابة المتهدّمة',
    square: 'الساحة والبئر الجافة',
    streets: 'على امتداد طريق خالٍ',
    hall: 'بجانب المبنى الكبير الخرب',
    restingPlace: 'موضع الاستراحة',
    overlook: 'المرتفع المطلّ على القرية',
    fields: 'بين الحقول المهجورة',
  },
  classifications: {
    quran: { label: 'من القرآن', description: 'ورد في القرآن — انظر الإحالة إلى الآيات (البقرة: ٢٥٩، ما لم تُذكر آية أخرى).' },
    interpretation: {
      label: 'تفسير',
      description: 'بيان لألفاظ الآية، أو قول للمفسرين؛ لم يرد صريحًا في الآية.',
    },
    tradition: {
      label: 'رواية منسوبة',
      description: 'رواية لاحقة منسوبة إلى المفسرين أو إلى المتقدمين (أسماء وأماكن وتفاصيل) — لم ترد في القرآن.',
    },
    artistic: { label: 'إعادة بناء بصرية', description: 'صُنع لهذه المحاكاة؛ وليس تفصيلًا قرآنيًا ولا حقيقة ثابتة.' },
  },
};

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
    terrace: 'المصطبة أمام الكهف',
    threshold: 'عند الوصيد، قرب الكلب',
    chamber: 'داخل الحجرة (من مسافة تليق بالاحترام)',
    mouthView: 'من الداخل نحو الخارج',
    path: 'على الطريق الجبلي',
    ridge: 'فوق الكهف',
    valley: 'قاع الوادي',
    city: 'عند باب المدينة',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'تفسير للآيات أو قول للمفسرين؛ ولم يرد صريحًا.' },
    tradition: {
      label: 'مصادر لاحقة',
      description: 'قول في روايات لاحقة أو اقتراح حديث (أسماء، أعداد، أماكن، تواريخ) — ولم يرد في القرآن.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
};

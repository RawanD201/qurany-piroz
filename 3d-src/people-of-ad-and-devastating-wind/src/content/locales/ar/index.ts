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
    westGate: 'خارج البوابة الغربية',
    avenue: 'على الطريق الرئيس',
    plaza: 'الساحة',
    hall: 'بين أعمدة القاعة',
    oasis: 'في الواحة',
    dunes: 'بين الكثبان',
    stronghold: 'عند الحصن',
    highPlace: 'على مرتفع',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في الآيات المحال إليها — افتح الإحالات لقراءتها.' },
    interpretation: {
      label: 'تفسير',
      description: 'بيان لمقطع، أو قول للمفسرين، أو تأمّل، أو قول متأخر (تقليدي أو تاريخي أو جغرافي) لا يذكره القرآن نفسه.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة ليمكن التجوّل في المشهد؛ وليس حقيقة ثابتة.' },
  },
};

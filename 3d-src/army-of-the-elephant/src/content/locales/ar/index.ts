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
    sanctuary: 'أمام البيت الحرام',
    makkah: 'بين المساكن',
    mountain: 'على سفح الجبل (حيث يراقب أهل مكة)',
    route: 'في المضيق على طريق الجيش',
    halt: 'أمام الفيل، حيث توقف الجيش',
    camp: 'في المعسكر',
    field: 'على السهل بعد ذلك (ما بعد الحدث)',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'كيف يشرح المفسرون ألفاظ الآيات؛ لم يرد صريحًا في القرآن.' },
    tradition: {
      label: 'رواية تقليدية',
      description: 'نقلته مصادر تاريخية لاحقة (مثل كتب السيرة النبوية الأولى) — ولم يرد في القرآن؛ وتفاصيله غير مؤكدة أو مختلف فيها.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
};

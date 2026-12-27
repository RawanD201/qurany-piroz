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
    shebaGardens: 'حدائق سبأ',
    shebaStair: 'درج القصر',
    shebaHall: 'داخل قاعة الملكة',
    shebaThrone: 'أمام عرش الملكة',
    sunTerrace: 'مصطبة الشمس',
    courtGate: 'بوابة بلاط سليمان',
    courtyard: 'الفناء',
    courtHall: 'داخل قاعة الاستقبال',
    courtThrone: 'حيث استقر العرش',
    glassHall: 'عتبة الصرح',
  },
  locations: {
    sheba: 'قصر الملكة في سبأ',
    court: 'بلاط سليمان',
  },
  passages: {
    report: { title: 'نبأ الهدهد', note: 'كما ورد في القرآن (النمل: ٢٢–٢٦). ولم يُضف إليه شيء هنا.' },
    letter: { title: 'الكتاب', note: 'قول الملكة لملئها، ومطلع الكتاب ورسالته (النمل: ٢٩–٣١).' },
    statement: { title: 'قولها', note: 'يأتي قولها في آخر الآية (النمل: ٤٤).' },
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'تفسير للآيات أو قول للمفسرين؛ لم يرد صريحًا.' },
    tradition: {
      label: 'التراث والتاريخ',
      description: 'تحديد تقليدي، أو قول في التاريخ أو الآثار، أو تفصيل من كتب سماوية أخرى — لم يرد في القرآن.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
};

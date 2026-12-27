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
    settlementGate: 'البوابة الغربية للقرية',
    gathering: 'مكان الاجتماع',
    camp: 'معسكر طالوت',
    riverbank: 'ضفة النهر',
    ford: 'المخاضة (الضفة الشرقية)',
    company: 'خلف فئة طالوت',
    midfield: 'وسط الميدان',
    jalutCamp: 'أمام معسكر جالوت',
    ridge: 'السلسلة الشمالية',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'تفسير للآيات أو قول للمفسرين؛ لم يرد صريحًا في النص.' },
    tradition: {
      label: 'مصادر لاحقة',
      description: 'الكتاب المقدس، أو روايات الحديث، أو التسميات التقليدية، أو التصويرات الشائعة — لم يرد في القرآن.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
  parts: {
    1: 'طلب الملك',
    2: 'طالوت وآية التابوت',
    3: 'الابتلاء بالنهر',
    4: 'المواجهة',
    5: 'داود وجالوت',
    6: 'التأمل',
  },
  moments: {
    settlement: { name: 'القرية والمعسكر', description: 'قبل المسير: الناس في ديارهم، والتابوت في مستقرّه، والجيش في معسكره.' },
    river: { name: 'عند النهر', description: 'الابتلاء: أكثرهم يشربون حتى يرتووا، وقليل يغترفون غرفة أو لا يشربون.' },
    battlefield: { name: 'الجيشان متقابلان', description: 'فئة طالوت الصغيرة في الميدان أمام جنود جالوت.' },
    aftermath: { name: 'بعد النصر', description: 'الميدان بعد الهزيمة؛ تقف الفئة حيث كان الجنود.' },
  },
  captions: {
    prophetLight: 'الضوء الهادئ يرمز إلى النبي المذكور في (البقرة: ٢٤٦). وهو رمز: فالأنبياء لا يُصوَّرون، ولا يعني أنه كان يضيء.',
    arkLight: 'عمود الضوء يرمز إلى قوله ﴿تحمله الملائكة﴾ (البقرة: ٢٤٨). ولا تُصوَّر الملائكة.',
    dawudLight: 'الضوء يرمز إلى داود عليه السلام. وهو رمز حتى لا يُصوَّر أي نبي — لا ادعاء بأنه كان يضيء.',
    traditional: 'تصوير تقليدي (صموئيل الأول ١٧): المقلاع والحجر وطول جالوت المفرط. لم يرد في القرآن (البقرة: ٢٥١).',
    numbers: 'الأعداد والملابس والعتاد إعادة بناء. ولا يذكر القرآن عددًا لأيٍّ من الجيشين.',
  },
};

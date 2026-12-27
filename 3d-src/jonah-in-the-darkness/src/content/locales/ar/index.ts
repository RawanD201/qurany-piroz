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
    harbor: 'قبالة الميناء والبلدة (ليلًا)',
    ship: 'بجوار الفلك المشحون',
    surface: 'فوق بحر الليل',
    deep: 'في الأعماق، قرب الحوت',
    inside: 'داخل الظلمة (رمزي)',
    shore: 'العراء على الشاطئ (عند الفجر)',
    gourd: 'تحت شجرة اليقطين (عند الفجر)',
    coast: 'فوق الساحل (عند الفجر)',
  },
  classifications: {
    quran: { label: 'نص قرآني', description: 'ورد في القرآن — انظر الإحالة إلى الآيات.' },
    interpretation: { label: 'تفسير', description: 'تفسير للآيات أو قول للمفسرين؛ لم يرد صريحًا في النص.' },
    tradition: {
      label: 'الروايات والمصادر اللاحقة',
      description: 'حديث مروي، أو سفر يونان في الكتاب المقدس، أو مصدر لاحق آخر — لم يرد في القرآن.',
    },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنع لهذه التجربة؛ وليس حقيقة ثابتة.' },
  },
  captions: {
    'darkness-belly': { text: 'ظلمة بطن الحوت', note: 'الأولى من الظلمات الثلاث، كما يفسّر المفسرون (الأنبياء: ٨٧)' },
    'darkness-sea': { text: 'ظلمة البحر', note: 'الثانية من الظلمات الثلاث (تفسير)' },
    'darkness-night': { text: 'ظلمة الليل', note: 'الثالثة من الظلمات الثلاث (تفسير)' },
    'symbolic-light': { text: 'النور يرمز إلى يونس عليه السلام', note: 'رمز اختير لهذه التجربة — لا تصوير له' },
    hope: { text: 'الرجاء، معبَّرًا عنه بالدفء', note: 'صورة فنية — وليست معجزة وصفها القرآن' },
  },
  // Brief Arabic explanations of the words of the supplication: a study aid, not an authoritative tafsir.
  supplicationMeanings: ['لا معبود بحقٍّ', 'سواك يا الله', 'تنزيهًا لك عن كل نقص وعيب', 'إني قد كنتُ', 'من الذين ظلموا أنفسهم'],
  // Arabic readers read the supplication itself; the Latin transliteration is not shown.
  showTransliteration: false,
};

import type { LocaleBundle } from '../../i18n';
import { chaptersAr } from './chapters';
import { hotspotsAr } from './hotspots';
import { sourcesAr } from './sources';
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
  sources: sourcesAr,
  viewpoints: {
    plain: 'في السهل، مستقبلًا أُحدًا',
    believers: 'في موقع المؤمنين',
    archersHill: 'على جبل الرماة',
    gorge: 'في شِعب أُحد',
    uhudSlope: 'على سفح أُحد',
    qurayshCamp: 'قرب معسكر قريش',
    wadi: 'في الوادي الجاف',
    shawt: 'على الطريق عند الشَّوط',
    medina: 'خارج المدينة',
  },
  scenes: {
    before: { title: 'قبل المعركة', description: 'قريش نازلة في السهل؛ والساحة ما زالت خالية.' },
    positions: { title: 'المواقع', description: 'المؤمنون عند سفح أُحد، والرماة على الجبل الصغير، وقريش قبالتهم.' },
    encounter: { title: 'اللقاء الأول', description: 'تقدّم المؤمنون؛ وتراجعت قريش نحو معسكرها.' },
    hill: { title: 'الجبل الصغير وقد خلا', description: 'نزل أكثر الرماة؛ وبقي نفر قليل.' },
    reversal: { title: 'انقلاب الحال', description: 'الخيل خلف المؤمنين؛ وعادت قريش؛ واضطراب.' },
    after: { title: 'بعد المعركة', description: 'انصرفت قريش؛ والمؤمنون عند مدفن الشهداء.' },
  },
  classifications: {
    quran: { label: 'القرآن', description: 'ما يقوله القرآن — مع الإحالة إلى الآية. وما بين الأقواس القرآنية منقول من نص الآية.' },
    history: { label: 'رواية تاريخية', description: 'رواية من مصدر مسمّى: كتاب من كتب الحديث، أو السيرة النبوية، أو تفسير ينقل الروايات.' },
    interpretation: { label: 'تفسير', description: 'قراءة أحد المفسرين أو ربط بين آية وحدث؛ وليس منصوصًا عليه في الآية نفسها.' },
    artistic: { label: 'إعادة بناء فنية', description: 'صُنعت لهذه التجربة؛ وليست حقيقة ثابتة.' },
  },
  aboutQuran: {
    arabic: 'نص القرآن من مشروع تنزيل (الرسم العثماني، الإصدار ١٫١) — رخصة المشاع الإبداعي CC BY 3.0 (النسخ الحرفي فقط؛ ولا يُسمح بتغيير النص).',
    translation: 'التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف (٢٠٠٩) — نشره مجمع الملك فهد لطباعة المصحف الشريف، ويوزّعه مشروع تنزيل للاستخدام غير التجاري مع ذكر المصدر.',
  },
};

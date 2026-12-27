import type { LocaleBundle } from '../../i18n';
import { chaptersCkb } from './chapters';
import { hotspotsCkb } from './hotspots';
import { uiCkb } from './ui';

export const ckb: LocaleBundle = {
  code: 'ckb',
  name: 'کوردی',
  dir: 'rtl',
  digits: 'arab',
  translationId: 'ckb.hevi',
  ui: uiCkb,
  chapters: chaptersCkb,
  hotspots: hotspotsCkb,
  viewpoints: {
    sanctuary: 'بەردەم شەوگە حەرامەکە',
    makkah: 'لەنێو خانووەکاندا',
    mountain: 'لەسەر بناری چیا (ئەو شوێنەی خەڵکی مەککە لێیەوە سەیر دەکەن)',
    route: 'لە گەڕووەکەدا لەسەر ڕێگەی سوپاکە',
    halt: 'بەردەم فیلەکە، ئەو شوێنەی سوپاکە لێی وەستا',
    camp: 'لە ئۆردوگاکەدا',
    field: 'لەسەر دەشتەکە دواتر (دوای ڕووداوەکە)',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ڕاڤەکاران وشەکانی ئایەتەکان بەم شێوەیە ڕوون دەکەنەوە؛ بە ڕاشکاوی لە قورئاندا نەهاتووە.' },
    tradition: {
      label: 'گێڕانەوەی نەریتی',
      description: 'سەرچاوە مێژووییە دواترەکان گێڕاویانەتەوە (وەک ژیاننامە سەرەتاییەکانی پەیامبەر (د.خ)) — لە قورئاندا نەهاتووە؛ وردەکارییەکان نادڵنیان یان جێی مشتومڕن.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

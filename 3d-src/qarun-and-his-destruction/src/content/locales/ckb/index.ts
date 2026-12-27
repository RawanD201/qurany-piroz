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
    townGate: 'دەروازەی باژێڕەکە',
    square: 'گۆڕەپانەکە',
    estateGate: 'بەردەم دەروازەی خانووەکە',
    forecourt: 'حەوشەی پێشەوە',
    storerooms: 'کۆگاکان',
    garden: 'باخچەکە',
    hill: 'ئەو گردەی کاولە کۆنەکانی لەسەرە',
    hollowRim: 'لە لێواری چاڵەکە (دوای ڕۆچوون)',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ڕاڤەیەکی ئایەتەکان یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی لە دەقەکەدا نەهاتووە.' },
    tradition: {
      label: 'سەرچاوەی دواتر',
      description: 'بانگەشەی سەرچاوە دواترەکان — کتێبی پیرۆز، یان ئەو گێڕانەوانەی لە تەفسیرەکاندا گوازراونەتەوە — کە لە قورئاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

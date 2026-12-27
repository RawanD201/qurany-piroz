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
    harbor: 'بەرامبەر بەندەر و باژێڕەکە (شەو)',
    ship: 'لە تەنیشت پاپۆڕە پڕکراوەکە',
    surface: 'سەرووی دەریای شەو',
    deep: 'لە قووڵاییدا، نزیک گەورەماسییەکە',
    inside: 'لەنێو تاریکییەکەدا (هێمایی)',
    shore: 'کەنارە ڕووتەنەکە (بەرەبەیان)',
    gourd: 'لەژێر ڕووەکی کوولەکەدا (بەرەبەیان)',
    coast: 'سەرووی کەنارەکە (بەرەبەیان)',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ڕاڤەیەکی ئایەتەکان یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی لە دەقەکەدا نەهاتووە.' },
    tradition: {
      label: 'گێڕانەوە و سەرچاوەی دواتر',
      description: 'گێڕانەوەیەکی فەرموودە، پەڕتووکی یونس لە کتێبی پیرۆزدا یان سەرچاوەیەکی دواتری دیکە — لە قورئاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
  captions: {
    'darkness-belly': { text: 'تاریکیی سکی ماسییەکە', note: 'یەکەمین لە سێ تاریکییەکە، بەو شێوەیەی ڕاڤەکاران (الأنبياء: ٨٧) ڕوون دەکەنەوە' },
    'darkness-sea': { text: 'تاریکیی دەریا', note: 'دووەمین لە سێ تاریکییەکە (ڕاڤە)' },
    'darkness-night': { text: 'تاریکیی شەو', note: 'سێیەمین لە سێ تاریکییەکە (ڕاڤە)' },
    'symbolic-light': { text: 'ڕووناکییەکە یونس دەنوێنێت', note: 'هێمایەکە بۆ ئەم ئەزموونە هەڵبژێردراوە — وێناکردن نییە' },
    hope: { text: 'هیوا، وەک گەرمی پیشان دراوە', note: 'وێنەیەکی هونەرییە — نەک موعجیزەیەک کە لە قورئاندا وەسف کرابێت' },
  },
  // Study aid only, one gloss per Arabic word group, following Hevi's wording of 21:87 where it maps.
  supplicationMeanings: [
    'هیچ پەرستراوێک نییە',
    'بەدەر لە تۆ',
    'بێگەردیی تەواوەتی بۆ تۆ (تۆ لە هەموو کەموکورتییەک بەدووری)',
    'بەڕاستی من … بووم',
    'لە زاڵمان (ستەمکاران)',
  ],
};

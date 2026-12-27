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
    approach: 'لەسەر ڕێگاکە لە باشووری ڕۆژئاواوە',
    gate: 'لە بەردەم دەروازە شکاوەکە',
    square: 'گۆڕەپانەکە و بیرە وشکەکە',
    streets: 'بە درێژایی شەقامێکی چۆڵ',
    hall: 'لە تەنیشت باڵەخانە گەورە وێرانەکە',
    restingPlace: 'شوێنی پشوودان',
    overlook: 'ئەو بەرزاییەی بەسەر باژێڕەکەدا دەڕوانێت',
    fields: 'لە نێو کێڵگە بەجێهێڵراوەکاندا',
  },
  classifications: {
    quran: { label: 'لە قورئانەوە', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان (البقرة: ٢٥٩، مەگەر ئایەتێکی دیکە ئاماژەی پێ درابێت).' },
    interpretation: {
      label: 'ڕاڤە',
      description: 'ڕوونکردنەوەی وشەکانی ئایەتەکە، یان بۆچوونێکی ڕاڤەکاران؛ بە ڕاشکاوی لە ئایەتەکەدا نەهاتووە.',
    },
    tradition: {
      label: 'گێڕانەوەی پاڵدراو',
      description: 'گێڕانەوەیەکی دواتر کە دەدرێتە پاڵ ڕاڤەکاران یان کەسایەتییە سەرەتاییەکان (ناو، شوێن، وردەکاری) — لە قورئاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی بینراو', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ وردەکارییەکی قورئانی یان ڕاستییەکی سەلمێنراو نییە.' },
  },
};

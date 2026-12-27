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
    gate: 'دەروازەی ڕۆژئاوا',
    square: 'شوێنی کۆبوونەوە',
    lotsHouse: 'بەردەم ماڵی ڵوت',
    fields: 'لەنێو کێڵگەکاندا',
    route: 'لەسەر ڕێگای ڕۆیشتن',
    overlook: 'دیمەنگای سەر زنجیرەکێوەکە',
    westPlain: 'دەشتی ڕۆژئاوا',
    ruins: 'لەنێو کاولەکاندا (دوای وێرانبوون)',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ڕاڤەیەکی ئایەتەکان یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی لە دەقەکەدا نەهاتووە.' },
    tradition: {
      label: 'سەرچاوەی دواتر',
      description: 'دەستنیشانکردنێکی نەریتی یان بانگەشەی سەرچاوە مێژوویی، ئایینی یان شوێنەوارناسییە دواترەکان — لە قورئاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

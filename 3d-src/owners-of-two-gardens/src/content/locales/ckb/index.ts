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
    crossing: 'پەڕینەوەی ناوەڕاست (پردەکە)',
    entrance: 'بەردەم دەروازەی باخی ڕۆژئاوا',
    arbor: 'لەژێر کەپری مێوەکەدا',
    eastRows: 'لەنێو مێوەکانی باخی ڕۆژهەڵاتدا',
    tillage: 'لەنێو کشتوکاڵەکەدا',
    spring: 'لای کانییەکە',
    overlook: 'دیمەنگای سەر گردەکە',
    southPlain: 'لە دەشتە وشکەکەوە',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە دەقەکەدا هاتووە (الكهف: ٢٨–٤٦) — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: {
      label: 'ڕاڤە',
      description: 'واتا، مانای وشە عەرەبییەکان یان بۆچوونی ڕاڤەکاران ڕوون دەکاتەوە؛ بە ڕاشکاوی لە ئایەتەکاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی مێژوویی نییە.' },
  },
};

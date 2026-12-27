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
    camp: 'ئۆردووگاکە',
    shoreline: 'کەناری دەرچوون',
    overlook: 'گردی سەر دەریاکە',
    passage: 'نێو ڕێڕەوەکە',
    farShore: 'کەناری ئەوبەر',
    farOverlook: 'گردی کەناری ئەوبەر',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ئەنجامگیرییەک یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی نەهاتووە.' },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

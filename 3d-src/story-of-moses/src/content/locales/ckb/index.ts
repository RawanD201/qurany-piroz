import type { LocaleBundle } from '../../i18n';
import { chaptersCkb, partsCkb } from './chapters';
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
  parts: partsCkb,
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
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە؛ بڕوانە ئاماژەی ئایەتەکان.' },
    artistic: { label: 'وێنەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ قورئان ئەمەی نەگوتووە.' },
  },
};

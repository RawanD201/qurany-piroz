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
    terrace: 'سەکۆکەی بەردەم ئەشکەوتەکە',
    threshold: 'لای دەرکەکە، لای سەگەکە',
    chamber: 'لەناو ژوورەکەدا (لە دوورییەکی ڕێزدارانەوە)',
    mouthView: 'لە ناوەوە، بەرەو دەرەوە',
    path: 'لەسەر ڕێگای چیاکە',
    ridge: 'سەرووی ئەشکەوتەکە',
    valley: 'بنی دۆڵەکە',
    city: 'لای دەروازەی شارەکە',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ڕاڤەیەکی ئایەتەکان یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی نەهاتووە.' },
    tradition: {
      label: 'سەرچاوەی دواتر',
      description: 'بانگەشەی نەریتە دواترەکان یان پێشنیارێکی نوێ (ناو، ژمارە، شوێن، مێژوو) — لە قورئاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

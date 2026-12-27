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
    westGate: 'دەرەوەی دەروازەی ڕۆژئاوا',
    avenue: 'لەسەر شەقامە سەرەکییەکە',
    plaza: 'گۆڕەپانەکە',
    hall: 'لەنێو ستوونەکانی هۆڵەکەدا',
    oasis: 'لەنێو باخەکاندا',
    dunes: 'لەنێو لمەکۆڵەکاندا',
    stronghold: 'لای قەڵاکە',
    highPlace: 'لەسەر بەرزاییەک',
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە ئایەتە ئاماژەپێکراوەکاندا هاتووە — ئاماژەکان بکەرەوە بۆ خوێندنەوەیان.' },
    interpretation: {
      label: 'ڕاڤە',
      description: 'ڕوونکردنەوەی دەقێک، بۆچوونی ڕاڤەکاران، تێڕامانێک، یان بانگەشەیەکی دواتر (نەریتی، مێژوویی یان جوگرافی) کە خودی قورئان نایڵێت.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە تا بتوانرێت بە نێو دیمەنەکەدا بگەڕێیت؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

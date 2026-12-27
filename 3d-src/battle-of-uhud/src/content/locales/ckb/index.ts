import type { LocaleBundle } from '../../i18n';
import { chaptersCkb } from './chapters';
import { hotspotsCkb } from './hotspots';
import { sourcesCkb } from './sources';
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
  sources: sourcesCkb,
  viewpoints: {
    plain: 'لەسەر دەشتەکە، بەرەو ئوحود',
    believers: 'لە سەنگەری ئاساییشبەخشاندا',
    archersHill: 'لەسەر گردی تیرهاوێژان',
    gorge: 'لە دەربەندی ئوحوددا',
    uhudSlope: 'لەسەر لێژایی ئوحود',
    qurayshCamp: 'لە نزیک ئۆردوگای قوڕەیش',
    wadi: 'لە دۆڵە وشکەکەدا',
    shawt: 'لەسەر ڕێگاکە لە شەوت',
    medina: 'لە دەرەوەی مەدینە',
  },
  scenes: {
    before: { title: 'پێش جەنگەکە', description: 'قوڕەیش لەسەر دەشتەکە ئۆردوویان داوە؛ گۆڕەپانەکە هێشتا چۆڵە.' },
    positions: { title: 'سەنگەرەکان', description: 'ئاساییشبەخشان لە بناری ئوحود، تیرهاوێژان لەسەر گردەکە، قوڕەیش لە بەرانبەریان.' },
    encounter: { title: 'یەکەم ڕووبەڕووبوونەوە', description: 'ئاساییشبەخشان بەرەو پێش چوون؛ قوڕەیش بەرەو ئۆردوگاکەیان پاشەکشەیان کرد.' },
    hill: { title: 'گردە چۆڵکراوەکە', description: 'زۆربەی تیرهاوێژان دابەزیون؛ چەند کەسێک ماونەتەوە.' },
    reversal: { title: 'وەرچەرخان', description: 'سوارەکان لە پشتی ئاساییشبەخشانن؛ قوڕەیش گەڕانەوە؛ سەرلێشێوان.' },
    after: { title: 'دوای جەنگەکە', description: 'قوڕەیش ڕۆیشتوون؛ ئاساییشبەخشان لە شوێنی ئارامگرتنی شەهیدانن.' },
  },
  classifications: {
    quran: { label: 'قورئان', description: 'ئەوەی قورئان دەیڵێت — لەگەڵ ئاماژەی ئایەتەکە. دەقە هێنراوەکان وەک خۆیان لە وەرگێڕانی هێڤییەوە وەرگیراون.' },
    history: { label: 'گێڕانەوەی مێژوویی', description: 'گێڕانەوەیەک لە سەرچاوەیەکی ناودارەوە: کۆکراوەیەکی فەرموودە، ژیاننامەی پەیامبەر (د.خ)، یان تەفسیرێک کە گێڕانەوەکان دەهێنێتەوە.' },
    interpretation: { label: 'ڕاڤە', description: 'بۆچوونی ڕاڤەکارێک یان پەیوەندییەک کە لە نێوان ئایەتێک و ڕووداوێکدا کراوە؛ لە خودی ئایەتەکەدا نەهاتووە.' },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
  aboutQuran: {
    arabic: 'دەقی قورئانی تەنزیل (عوسمانی، وەشانی ١٫١) — مۆڵەتی Creative Commons Attribution 3.0 (تەنیا کۆپیی وەک خۆی؛ گۆڕینی دەقەکە ڕێگەپێدراو نییە).',
    translation: 'ئەلەند کاوە عەلی ئەحمەد، وەرگێڕانی هێڤی — © ئەلەند کاوە عەلی ئەحمەد؛ هەموو مافەکان پارێزراون؛ بە ڕەزامەندیی وەرگێڕ لەم ئەزموونەدا بەکارهاتووە.',
  },
};

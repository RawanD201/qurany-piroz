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
    shebaGardens: 'باخەکانی شەبا',
    shebaStair: 'پەیژەی کۆشکەکە',
    shebaHall: 'نێو هۆڵی شاژن',
    shebaThrone: 'بەردەم بەرزەتەختی شاژن',
    sunTerrace: 'تەڕاسی خۆر',
    courtGate: 'دەروازەی دەرباری سولەیمان',
    courtyard: 'حەوشەکە',
    courtHall: 'نێو هۆڵی پێشوازی',
    courtThrone: 'ئەو شوێنەی بەرزەتەختەکە تێیدا دانرا',
    glassHall: 'بەردەرگای کۆشکی شووشە',
  },
  locations: {
    sheba: 'کۆشکی شاژن لە شەبا',
    court: 'دەرباری سولەیمان',
  },
  passages: {
    report: { title: 'هەواڵەکەی هودهود', note: 'وەک قورئان دەیگێڕێتەوە (النمل: ٢٢–٢٦). لێرەدا هیچی بۆ زیاد نەکراوە.' },
    letter: { title: 'نامەکە', note: 'قسەکانی شاژن بۆ پیاوماقوڵانی، و سەرەتا و پەیامی نامەکە (النمل: ٢٩–٣١).' },
    statement: { title: 'گوتەکەی شاژن', note: 'قسەکانی لە کۆتایی ئایەتەکەدا دێن (النمل: ٤٤).' },
  },
  classifications: {
    quran: { label: 'دەقی قورئان', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.' },
    interpretation: { label: 'ڕاڤە', description: 'ڕاڤەیەکی ئایەتەکان یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی نەهاتووە.' },
    tradition: {
      label: 'نەریت و مێژوو',
      description: 'ناساندنێکی نەریتی، بانگەشەیەکی مێژوو یان شوێنەوارناسی، یان وردەکارییەک لە کتێبە پیرۆزەکانی ترەوە — لە قورئاندا نەهاتووە.',
    },
    artistic: { label: 'بونیادنانەوەی هونەری', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.' },
  },
};

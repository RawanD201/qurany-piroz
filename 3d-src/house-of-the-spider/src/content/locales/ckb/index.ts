import type { LocaleBundle } from '../../i18n';
import { heviNote } from '../../quran/quran';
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
    front: 'لە بەردەم تۆڕەکەدا',
    hub: 'نزیک لە ناوەڕاستی تۆڕەکە',
    edge: 'لە سەرەوە، بە درێژایی تۆڕەکە',
    anchor: 'ئەو شوێنەی بە ستوونەکەوە بەستراوە',
    below: 'لە خوارەوە، بەرەو ئاسمان',
    retreat: 'پەناگەکەی، گەڵا لوولخواردووەکە',
    garden: 'گۆشەی باخچەکە',
    home: 'خانووەکەی ئەوبەری باخچەکە',
  },
  classifications: {
    quran: { label: 'لە قورئانەوە', description: 'لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان (العنكبوت: ٤١، مەگەر ئایەتێکی دیکە ئاماژەی پێ درابێت).' },
    interpretation: {
      label: 'ڕاڤە',
      description: 'ڕوونکردنەوەی ئایەتەکە، یان خوێندنەوەی ڕاڤەکارێک بۆی — تێبینیی هێڤیش لەسەر (العنكبوت: ٤١)؛ لە خودی ئایەتەکەدا نەهاتووە.',
    },
    science: {
      label: 'زیندەوەرزانی',
      description: 'تێبینییەکی زیندەوەرزانی دەربارەی جاڵجاڵۆکە و ئاوریشم، کە بۆ ئەو جۆرانە ڕاستە کە ناویان هاتووە. نادرێتە پاڵ ئایەتەکە.',
    },
    artistic: { label: 'بونیادنانەوەی بینراو', description: 'بۆ ئەم ئەزموونە دروست کراوە؛ وردەکارییەکی قورئانی یان ڕاستییەکی سەلمێنراو نییە.' },
  },
  // The footnote itself, verbatim from the Hevi database.
  commentary: { paragraphs: heviNote('29:41') },
};

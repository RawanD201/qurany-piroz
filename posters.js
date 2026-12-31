// The posters that can be downloaded: the app's own on the front page, and the donation ones on
// /donations. The PDFs and their pictures are in /posters/. scripts/posters/build.py makes the
// app's and writes their list here. The posters are in Kurdish, so their titles are the same in
// every language.
(function () {
  'use strict';

  // Title, width and height in mm; the file's number is the place in the list.
  var SETS = {
    app: [
      ['هەمووی لە یەک ئەپدا', 210, 297],
      ['هەمووی لە یەک ئەپدا', 297, 210],
      ['جیهانی قورئان لە مۆبایلەکەتدا', 297, 210],
      ['جیهانی قورئان لە مۆبایلەکەتدا', 210, 297],
      ['لە قورئان تێبگە، لە یەک ئەپدا', 210, 297],
      ['لە قورئان تێبگە، لە یەک ئەپدا', 297, 210],
      ['تەفسیر، تەجوید، قیبلە، نوێژ و زۆری دیکە', 297, 210],
      ['تەفسیر، تەجوید، قیبلە، نوێژ و زۆری دیکە', 210, 297],
      ['لە قورئان تێبگە', 99, 210],
      ['لە قورئان تێبگە', 210, 99],
      ['کاتی نوێژ', 210, 99],
      ['قیبلە لە کوێیە؟', 99, 210],
      ['هەنگێکت بینی؟ ئایەتەکەی ببینە', 99, 210],
      ['بخوێنە، با ئەپەکە گوێت لێ بگرێت', 210, 99],
      ['لە قورئان بپرسە', 210, 99],
      ['٤٧ تەفسیر لە یەک ئەپدا', 99, 210],
      ['وشە بە وشە تێبگە', 99, 210],
      ['تەجوید بە ڕەنگ', 99, 210],
      ['چیرۆکەکانی قورئان بە سێ ڕەهەندی', 210, 99],
      ['باران دەبارێت؟ ئایەتێکت بۆ دێت', 210, 99],
      ['نزاکانی قورئان', 99, 210],
      ['مانگ ئەمشەو چۆنە؟', 99, 210],
      ['شوێنەکانی قورئان لەسەر نەخشە', 99, 210],
      ['١٦ زمان', 210, 99],
      ['ئایەتەکان بکە بە ڤیدیۆ', 210, 99],
      ['قورئانی پیرۆز بە شێوەزاری خۆت', 99, 210],
      ['گوێ لە قورئان بگرە', 99, 210],
      ['درێژترین سوورەتی قورئان کامەیە؟', 99, 210],
      ['نەخشەی قورئان', 99, 210],
      ['موسحەف لە گیرفانتدا', 99, 210]
    ],
    donate: [
      ['پۆستەری بەخشین', 297, 420],
      ['پۆستەری بەخشین', 297, 420],
      ['پۆستەری بەخشین', 297, 420]
    ]
  };

  // Change this, and the ?v= of this script in index.html and donations.html, whenever the files change:
  // they are cached for hours under the same address.
  var VERSION = '?v=20261231b';

  // One link per poster: its picture, its number, and the download. --ratio is width over height.
  function html(set) {
    return SETS[set].map(function (poster, i) {
      var n = i + 1, w = poster[1], h = poster[2];
      var file = set === 'app' ? 'app-' + (n < 10 ? '0' : '') + n : 'donate-' + n;
      return '<a class="poster' + (w > h ? ' poster--wide' : '') + '" style="--ratio:' + (w / h).toFixed(4) + '" href="/posters/' + file + '.pdf' + VERSION + '"' +
        ' download="qurany-piroz-' + file + '.pdf">' +
        '<img src="/posters/' + file + '.webp' + VERSION + '" alt="' + poster[0] + '" lang="ckb" width="' + w * 2 + '" height="' + h * 2 + '" loading="lazy" decoding="async">' +
        '<span class="poster__name">' + QPI18n.t('posters.name', { n: QPI18n.digits(n) }) + '</span> ' +
        '<span class="poster__get"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-4.5 5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span class="poster__verb">' + QPI18n.t('posters.download') + '</span></span></a>';
    }).join('');
  }

  window.QPPosters = { html: html };
})();

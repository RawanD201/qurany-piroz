// The posters and stickers that can be downloaded: the app's own on the front page, and the donation
// posters on /donations. scripts/posters/build.py makes them, in nineteen languages, and writes the lists
// here. The PDFs and their pictures are in /posters/ for Central Kurdish and in /posters/<language>/ for
// each of the others, with the same names. They are shown in the page's language, and a menu (picker)
// offers the others, for who prints for other people than themselves.
(function () {
  'use strict';

  // Title in Central Kurdish, width and height in mm; the file's number is the place in the list. A
  // sticker's file is an A4 sheet of it. The other languages' titles are in their own titles.json.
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
      ['چیڕۆکەکانی قورئان بە سێ ڕەهەندی', 210, 99],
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
    sticker: [
      ['مانگ', 90, 90],
      ['تەزبیح', 90, 90],
      ['قیبلە', 90, 90],
      ['هەمووی لە یەک ئەپدا', 90, 90],
      ['هەنگێکت بینی؟', 94, 58],
      ['چیڕۆکەکانی قورئان', 94, 58],
      ['قورئانی پیرۆز بە شێوەزاری خۆت', 94, 58],
      ['هەمووی لە یەک ئەپدا', 94, 58],
      ['لە قورئان تێبگە', 62, 88],
      ['گوێ لە قورئان بگرە', 62, 88],
      ['لە قورئان بپرسە', 62, 88],
      ['موسحەف لە گیرفانتدا', 62, 88],
      ['کاتی نوێژ', 90, 90],
      ['نەخشەی قورئان', 90, 90],
      ['باران دەبارێت؟', 90, 90],
      ['ڤیدیۆساز', 90, 90],
      ['تەجوید بە ڕەنگ', 94, 58],
      ['پشکنینی خوێندنەوە', 94, 58],
      ['تاقیکردنەوە', 94, 58],
      ['وشە بە وشە', 94, 58],
      ['٤٧ تەفسیر لە یەک ئەپدا', 62, 88],
      ['شوێنەکانی قورئان', 62, 88],
      ['١٦ زمان', 62, 88],
      ['جیهانی قورئان لە مۆبایلەکەتدا', 62, 88]
    ],
    donate: [
      ['پۆستەری بەخشین', 297, 420],
      ['پۆستەری بەخشین', 297, 420],
      ['پۆستەری بەخشین', 297, 420]
    ]
  };

  // Change this, and the ?v= of this script in index.html and donations.html, whenever the files change:
  // they are cached for hours under the same address.
  var VERSION = '?v=20270101a';

  function name(set, n) { return QPI18n.t(set === 'sticker' ? 'stickers.name' : 'posters.name', { n: QPI18n.digits(n) }); }
  function file(set, n) { return set + '-' + (set !== 'donate' && n < 10 ? '0' : '') + n; }

  // ---- The language of the posters ----

  // There are none in Hawrami or the two Syriacs; their readers get what the site's newest texts fall
  // back to for them (i18n.js).
  var INSTEAD = { sdh: 'ckb', syr: 'en', syc: 'en' };
  var chosen = null, titles = {};

  // What was chosen from the menu, until the page itself changes its language.
  function language() {
    var page = QPI18n.lang;
    return chosen && chosen.page === page ? chosen.lang : INSTEAD[page] || page;
  }

  function path(folder, set, n, type) {
    var lang = language();
    return '/posters/' + (lang === 'ckb' ? '' : lang + '/') + folder + file(set, n) + '.' + type + VERSION;
  }

  // What a poster says, for who cannot see it: its number, until the titles have arrived.
  function words(set, n) {
    var lang = language(), list = titles[lang];
    return lang === 'ckb' ? SETS[set][n - 1][0] : list && list[set] ? list[set][n - 1] : name(set, n);
  }

  function getTitles() {
    var lang = language();
    if (lang === 'ckb' || titles[lang]) return;
    titles[lang] = {};
    fetch('/posters/' + lang + '/titles.json' + VERSION).then(function (answer) { return answer.json(); }).then(function (list) {
      titles[lang] = list;
      if (lang !== language()) return;
      document.querySelectorAll('.poster').forEach(function (link) {
        link.querySelector('img').alt = words(link.dataset.set, Number(link.dataset.n));
      });
      if (view && view.open) picture.alt = words(set, at);
    }).catch(function () { delete titles[lang]; });
  }

  // The menu, as markup for the head of a list; `of` is what it belongs to, which its name ends with.
  function picker(of) {
    return '<span class="posters-lang"><select aria-label="' + QPI18n.t('common.langGroup') + ': ' + of + '">' +
      QPI18n.languages.filter(function (lang) { return !INSTEAD[lang]; }).map(function (lang) {
        return '<option value="' + lang + '" lang="' + QPI18n.tag(lang) + '"' + (lang === language() ? ' selected' : '') + '>' + QPI18n.label(lang) + '</option>';
      }).join('') + '</select></span>';
  }

  // The page redraws its lists on qp:posterlang; every menu on it follows the one that was used.
  document.addEventListener('change', function (event) {
    if (!event.target.matches || !event.target.matches('.posters-lang select')) return;
    chosen = { page: QPI18n.lang, lang: event.target.value };
    document.querySelectorAll('.posters-lang select').forEach(function (select) { select.value = chosen.lang; });
    document.dispatchEvent(new CustomEvent('qp:posterlang'));
  });
  function icon(path) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'; }

  // One link per poster: its picture and its number. A click shows the poster large, with the
  // download there; the address is the PDF's, for a new tab. --ratio is width over height.
  function html(set) {
    getTitles();
    return SETS[set].map(function (poster, i) {
      var n = i + 1, w = poster[1], h = poster[2];
      return '<a class="poster' + (set === 'sticker' ? ' poster--sticker' : w > h ? ' poster--wide' : '') + '" style="--ratio:' + (w / h).toFixed(4) + '" href="' + path('', set, n, 'pdf') + '"' +
        ' data-set="' + set + '" data-n="' + n + '" aria-haspopup="dialog">' +
        '<img src="' + path('', set, n, 'webp') + '" alt="' + words(set, n) + '" lang="' + QPI18n.tag(language()) + '" width="' + w * 2 + '" height="' + h * 2 + '" loading="lazy" decoding="async">' +
        '<span class="poster__name">' + name(set, n) + '</span> ' +
        '<span class="poster__open">' + icon('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300 20 20M10.500 7.800v5.400M7.800 10.500h5.400') + '</span></a>';
    }).join('');
  }

  // ---- The poster, large (posters.css) ----

  var view, title, picture, get, set, at;

  function build() {
    view = document.createElement('dialog');
    view.className = 'poster-view';
    view.setAttribute('aria-labelledby', 'poster-view-name');
    // The name takes the focus, so that no button is ringed before it is used.
    view.innerHTML = '<h2 class="poster-view__name" id="poster-view-name" tabindex="-1" autofocus aria-live="polite"></h2>' +
      '<button class="poster-view__close" type="button">' + icon('M6 6l12 12M18 6L6 18') + '</button>' +
      '<button class="poster-view__step" type="button" data-by="-1">' + icon('M15 5l-7 7 7 7') + '</button>' +
      '<img class="poster-view__picture">' +
      '<button class="poster-view__step" type="button" data-by="1">' + icon('M9 5l7 7-7 7') + '</button>' +
      '<a class="poster-view__get">' + icon('M12 4v11m-5-4.500 5 5 5-5M5 20h14') + '<span></span></a>';
    title = view.querySelector('h2');
    picture = view.querySelector('img');
    get = view.querySelector('a');
    document.body.appendChild(view);

    view.addEventListener('click', function (event) {
      var step = event.target.closest('.poster-view__step');
      if (step) show(at + Number(step.dataset.by));
      else if (!event.target.closest('img, a, h2')) view.close();
    });

    // The posters run from right to left in half of the languages, for the arrow keys and a finger too.
    function turn(way) { show(at + (document.documentElement.dir === 'rtl' ? -way : way)); }
    view.addEventListener('keydown', function (event) {
      var way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (way) { event.preventDefault(); turn(way); }
    });
    var from = null;
    view.addEventListener('touchstart', function (event) { from = event.touches.length === 1 ? event.touches[0] : null; }, { passive: true });
    view.addEventListener('touchend', function (event) {
      if (!from) return;
      var x = event.changedTouches[0].clientX - from.clientX, y = event.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(x) > 40 && Math.abs(x) > 2 * Math.abs(y)) turn(x < 0 ? 1 : -1);
    });

    // Back to the poster that was last looked at, which may not be the one that was clicked.
    view.addEventListener('close', function () {
      var link = document.querySelector('.poster[data-set="' + set + '"][data-n="' + at + '"]');
      if (link) link.focus();
    });
  }

  function show(n) {
    var poster = SETS[set][n - 1];
    if (!poster) return;
    at = n;
    title.textContent = name(set, n);
    view.querySelector('.poster-view__close').setAttribute('aria-label', QPI18n.t('donations.close'));
    view.querySelectorAll('.poster-view__step').forEach(function (button) {
      var to = n + Number(button.dataset.by);
      button.disabled = !SETS[set][to - 1];
      button.setAttribute('aria-label', name(set, to));
    });
    if (!view.contains(document.activeElement) || document.activeElement.disabled) title.focus();

    // A new element each time: the old poster would otherwise stay until the new one has arrived.
    var next = document.createElement('img');
    next.className = 'poster-view__picture' + (set === 'sticker' ? ' poster-view__picture--sticker' : '');
    next.alt = words(set, n);
    next.lang = QPI18n.tag(language());
    next.style.setProperty('--ratio', (poster[1] / poster[2]).toFixed(4));
    next.style.backgroundImage = 'url("' + path('', set, n, 'webp') + '")';
    next.src = path('large/', set, n, 'webp');
    picture.replaceWith(next);
    picture = next;

    get.href = path('', set, n, 'pdf');
    get.download = 'qurany-piroz-' + (language() === 'ckb' ? '' : language() + '-') + file(set, n) + '.pdf';
    get.querySelector('span').textContent = QPI18n.t('posters.download');
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('.poster');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.HTMLDialogElement) return;
    event.preventDefault();
    if (!view) build();
    set = link.dataset.set;
    view.showModal();
    show(Number(link.dataset.n));
  });

  window.QPPosters = { html: html, picker: picker };
})();

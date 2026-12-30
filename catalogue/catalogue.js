/* /catalogue/: the reader's language, finding a feature, and the pictures large. */
(function () {
  'use strict';

  var root = document.documentElement;
  var version = document.body.dataset.version;
  var i18n = window.QPI18n;
  var tables = {};
  var table = null;             // the texts on the page now; null for the Kurdish it was written in

  function each(selector, fn, from) { Array.prototype.forEach.call((from || document).querySelectorAll(selector), fn); }
  function digits(n) { return i18n ? i18n.digits(n) : String(n); }

  // ---- language: the app's own words, one file a language ----

  function write(words) {
    table = words;
    each('[data-k]', function (el) {
      var text = words[el.dataset.k];
      if (text === undefined) return;
      el.textContent = text.replace('{n}', digits(el.dataset.count || ''));
    });
    each('[data-label]', function (el) {
      var text = words[el.dataset.label];
      if (text === undefined) return;
      el.setAttribute('aria-label', text);
      if (el.title) el.title = text;
      if (el.placeholder) el.placeholder = text;
    });
    each('img[data-alt]', function (el) { el.alt = words[el.dataset.alt] || el.alt; });
    each('.num[data-n]', function (el) { el.textContent = digits(el.dataset.n); });
    document.title = words['@title'] + ' — ' + (i18n ? i18n.t('common.appShort') : 'قورئانی پیرۆز');
    index = null;
    root.classList.remove('is-waiting');
    find();
  }

  function speak(lang) {
    if (tables[lang]) return write(tables[lang]);
    fetch('/catalogue/i18n/' + lang + '.json?v=' + version)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (words) { tables[lang] = words; if (!i18n || i18n.lang === lang) write(words); })
      .catch(function () { root.classList.remove('is-waiting'); });   // the page stays in the language it has
  }

  // ---- finding ----

  var input = document.getElementById('find');
  var none = document.querySelector('.find__none');
  var index = null;

  // One spelling for the letters that are typed in more than one way, and no vowel marks.
  function plain(text) {
    return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640\u200c]/g, '')
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[هة]/g, 'ە').replace(/ڕ/g, 'ر').replace(/ڵ/g, 'ل').replace(/ۆ/g, 'و').replace(/ێ/g, 'ی');
  }

  function find() {
    var words = plain(input.value.trim()).split(/\s+/).filter(Boolean);
    if (!index) {
      index = Array.prototype.map.call(document.querySelectorAll('.f'), function (el) {
        return { el: el, text: plain(el.textContent), options: plain((el.querySelector('.opts') || {}).textContent || ''), opts: el.querySelector('.opts') };
      });
    }
    var found = 0;
    index.forEach(function (f) {
      var hit = words.every(function (w) { return f.text.indexOf(w) >= 0; });
      f.el.hidden = !hit;
      if (hit) found += 1;
      if (f.opts) f.opts.open = words.length > 0 && hit && words.some(function (w) { return f.options.indexOf(w) >= 0; });
    });
    each('.chapter', function (chapter) { chapter.hidden = !chapter.querySelector('.f:not([hidden])'); });
    document.querySelector('.contents').hidden = words.length > 0;
    none.hidden = found > 0;
    // Searched from far down the page, what is found is above: go to where it begins.
    var first = words.length > 0 && document.querySelector('.chapter:not([hidden])');
    if (first && first.getBoundingClientRect().top < input.form.getBoundingClientRect().bottom) first.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  input.addEventListener('input', find);
  input.form.addEventListener('submit', function (event) { event.preventDefault(); input.blur(); });

  // ---- a picture, large ----

  var view = document.querySelector('.view');
  var img = view.querySelector('img');
  var caption = view.querySelector('figcaption');
  var shots = [];
  var at = 0;

  function show(i) {
    var a = shots[i];
    if (!a) return;
    at = i;
    var small = a.querySelector('img');
    img.src = a.href;
    img.width = small.width * 2;
    img.alt = caption.textContent = small.alt;
    each('.view__step', function (b) { b.disabled = !shots[at + Number(b.dataset.by)]; });
  }

  document.addEventListener('click', function (event) {
    var a = event.target.closest('.shot');
    if (!a || event.metaKey || event.ctrlKey || event.shiftKey || !view.showModal) return;
    event.preventDefault();
    shots = Array.prototype.filter.call(document.querySelectorAll('.shot'), function (s) { return !s.closest('[hidden]'); });
    show(shots.indexOf(a));
    view.showModal();
  });
  view.addEventListener('click', function (event) {
    var step = event.target.closest('.view__step');
    if (step) show(at + Number(step.dataset.by));
    else if (!event.target.closest('img')) view.close();
  });
  view.addEventListener('keydown', function (event) {
    var way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (way) { event.preventDefault(); show(at + (root.dir === 'rtl' ? -way : way)); }
  });
  view.addEventListener('close', function () { img.removeAttribute('src'); if (shots[at]) shots[at].focus(); });

  // ---- start ----

  if (i18n) {
    if (i18n.lang !== 'ckb') { root.classList.add('is-waiting'); speak(i18n.lang); }
    document.addEventListener('qp:langchange', function (event) { speak(event.detail.lang); });
  }
  if (input.value) find();
})();

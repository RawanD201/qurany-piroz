/* The folding sections of the «میرات» and «تەڵاق» pages (/inheritance/, /divorce/), as on the
   «پرسیارە باوەکان لەبارەی ئایەتەکانەوە» articles; pages.css has their look.
   Each heading of the page's text (an h2 with an id, directly in .body) becomes a button that opens and
   closes the text under it, up to the next heading or the «how to read this section» box. The sources fold
   under their own heading. All start closed but a heading marked data-open, so a page opens on its title,
   the short answer and the list of headings, which serve as the table of contents. Where there are six or
   more, a button above them opens or closes them all.
   A link to a section, or to anything inside one, opens it first. So does an address that points into one:
   a section or a place in it (#s3, #awl), a step of a chart (#idda-r1) or a chart's answers (#idda=0.1.2),
   which flow.js then follows and scrolls to; this script is loaded before flow.js for that. Chrome's find
   in page opens a folded section too (hidden="until-found"). Printing opens everything, every <details>
   included, and puts it back afterwards. Without JavaScript nothing folds. */
(function () {
  'use strict';

  var CHEVRON = '<svg class="sec__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" ' +
    'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OPEN_ALL = 'کردنەوەی هەموو بەشەکان';
  var CLOSE_ALL = 'داخستنی هەموو بەشەکان';
  var untilFound = 'onbeforematch' in document.body;

  var folds = [];   // all of them: the sections, then the sources
  var secs = [];    // the sections of the text, which the open-all button works on
  var secToggle = null;

  function setOpen(f, open) {
    f.open = open;
    f.h.classList.toggle('is-open', open);
    f.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) f.panel.removeAttribute('hidden');
    else f.panel.setAttribute('hidden', untilFound ? 'until-found' : '');
  }

  function syncToggle() {
    if (secToggle) secToggle.textContent = secs.some(function (s) { return !s.open; }) ? OPEN_ALL : CLOSE_ALL;
  }

  /* h becomes a button over panel */
  function makeFold(h, panel) {
    panel.id = h.id + '-text';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sec__btn';
    btn.setAttribute('aria-controls', panel.id);
    while (h.firstChild) btn.appendChild(h.firstChild);
    btn.insertAdjacentHTML('beforeend', CHEVRON);
    h.appendChild(btn);
    h.classList.add('sec__h');
    var f = { h: h, btn: btn, panel: panel, open: true };
    folds.push(f);
    setOpen(f, h.hasAttribute('data-open'));
    btn.addEventListener('click', function () { setOpen(f, !f.open); syncToggle(); });
    panel.addEventListener('beforematch', function () { setOpen(f, true); syncToggle(); });
    return f;
  }

  /* opens the fold that holds el, or whose heading el is */
  function reveal(el) {
    folds.forEach(function (f) {
      if (!f.open && (f.h.contains(el) || f.panel.contains(el))) setOpen(f, true);
    });
    syncToggle();
  }

  /* the element an address points at: an id, or a chart's id before «=» */
  function targetOf(hash) {
    if (!hash || hash.length < 2) return null;
    var h;
    try { h = decodeURIComponent(hash.slice(1)); } catch (e) { return null; }
    return document.getElementById(h) || document.getElementById(h.split('=')[0]);
  }

  // ---------- the sections ----------
  function stops(el) {
    return el.nodeType === 1 && (el.tagName === 'H2' || (el.tagName === 'SECTION' && el.classList.contains('method')));
  }
  var body = document.querySelector('article.body');
  var heads = body ? Array.prototype.filter.call(body.children, function (el) { return el.tagName === 'H2' && el.id; }) : [];
  if (heads.length > 1) {
    heads.forEach(function (h) {
      var panel = document.createElement('div');
      panel.className = 'sec__body';
      while (h.nextSibling && !stops(h.nextSibling)) panel.appendChild(h.nextSibling);
      h.after(panel);
      secs.push(makeFold(h, panel));
    });

    if (heads.length >= 6) {
      var tools = document.createElement('div');
      tools.className = 'secs__tools';
      tools.innerHTML = '<button class="act" type="button"></button>';
      heads[0].before(tools);
      secToggle = tools.firstChild;
      secToggle.addEventListener('click', function () {
        var open = secs.some(function (s) { return !s.open; });
        secs.forEach(function (s) { setOpen(s, open); });
        syncToggle();
      });
      syncToggle();
    }

    // ---------- the sources ----------
    var srcTitle = document.querySelector('section.sources > h2');
    if (srcTitle) {
      if (!srcTitle.id) srcTitle.id = 'sources';
      var srcPanel = document.createElement('div');
      srcPanel.className = 'sec__body';
      while (srcTitle.nextSibling) srcPanel.appendChild(srcTitle.nextSibling);
      srcTitle.after(srcPanel);
      makeFold(srcTitle, srcPanel);
    }
  }
  if (!folds.length) return;

  // ---------- links and addresses ----------
  /* a link to a place in this page opens what holds it before the page goes there */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.origin + a.pathname !== location.origin + location.pathname) return;
    var t = targetOf(a.hash);
    if (t) reveal(t);
  }, true);

  /* a chart scrolls to itself (flow.js); anything else, the page goes to here */
  function inChart(t) { return !!(t.closest && t.closest('.flow')); }

  window.addEventListener('hashchange', function () {
    var t = targetOf(location.hash);
    if (!t) return;
    reveal(t);
    if (!inChart(t)) t.scrollIntoView();
  });

  /* A page opened at a place: the place was folded when the browser looked for it, so the page goes there
     itself, at once (a smooth scroll during loading is dropped), and again when loading ends, as the fonts,
     the pictures and the charts flow.js builds may have moved it, unless the reader has scrolled since. For
     a chart's step or answers, the place is the chart. */
  function jump(el) {
    var root = document.documentElement;
    var sb = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    el.scrollIntoView();
    root.style.scrollBehavior = sb;
    return window.scrollY;
  }
  var start = targetOf(location.hash);
  if (start) {
    reveal(start);
    var place = inChart(start) ? start.closest('.flow') : start;
    var y = jump(place);
    window.addEventListener('load', function () { if (window.scrollY === y) jump(place); });
  }

  // ---------- printing ----------
  var wasOpen = null, wasShut = [];
  window.addEventListener('beforeprint', function () {
    wasOpen = folds.map(function (f) { return f.open; });
    folds.forEach(function (f) { setOpen(f, true); });
    wasShut = Array.prototype.slice.call(document.querySelectorAll('details:not([open])'));
    wasShut.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    if (!wasOpen) return;
    folds.forEach(function (f, i) { setOpen(f, wasOpen[i]); });
    wasOpen = null;
    wasShut.forEach(function (d) { d.open = false; });
    syncToggle();
  });
})();

/* The Hevi articles as the two apps show them, offline (see article.css beside this file). This is the folding
   of hevi/assets/article.js: each heading of the article opens and closes the text under it, all start
   closed, a button above them opens or closes them all, and the notes fold the same way under their own
   heading. The app has no address bar, so a link to a place in the article (a note, the way back from it,
   a section) is followed here, by the script, after opening what holds it; and a root's sheet can open at
   a place: the app puts its id in <html data-start="…">. A link to another root (hevi-root:…) is left to
   the app, which opens that root's article. A picture is online only: one that cannot load is taken away.
   The app keeps the reader's text size in --reader-size; during a pinch it calls disableSelection(). */
(function () {
  'use strict';

  var CHEVRON = '<svg class="sec__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" ' +
    'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OPEN_ALL = 'کردنەوەی هەموو بەشەکان';
  var CLOSE_ALL = 'داخستنی هەموو بەشەکان';
  var folds = [];
  var secs = [];
  var secToggle = null;

  function setOpen(f, open) {
    f.open = open;
    f.h.classList.toggle('is-open', open);
    f.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) f.panel.removeAttribute('hidden');
    else f.panel.setAttribute('hidden', '');
  }

  function syncToggle() {
    if (secToggle) secToggle.textContent = secs.some(function (s) { return !s.open; }) ? OPEN_ALL : CLOSE_ALL;
  }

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
    setOpen(f, false);
    btn.addEventListener('click', function () { setOpen(f, !f.open); syncToggle(); });
    return f;
  }

  function reveal(el) {
    folds.forEach(function (f) {
      if (!f.open && (f.h.contains(el) || f.panel.contains(el))) setOpen(f, true);
    });
    syncToggle();
  }

  function byId(id) {
    if (!id) return null;
    try { return document.getElementById(decodeURIComponent(id)); } catch (e) { return document.getElementById(id); }
  }

  var lit = null;
  function go(id, smooth) {
    var t = byId(id);
    if (!t) return false;
    reveal(t);
    var root = document.documentElement, sb = root.style.scrollBehavior;
    if (!smooth) root.style.scrollBehavior = 'auto';
    t.scrollIntoView({ block: t.tagName === 'LI' || t.tagName === 'A' ? 'center' : 'start' });
    root.style.scrollBehavior = sb;
    if (lit) lit.classList.remove('is-target');
    if (t.tagName === 'LI') { lit = t; t.classList.add('is-target'); }
    return true;
  }

  var styled = getComputedStyle(document.documentElement).getPropertyValue('--hevi-fold').trim() === '1';
  var body = styled && document.querySelector('article.body');
  var heads = body ? Array.prototype.filter.call(body.children, function (el) { return el.tagName === 'H2' && el.id; }) : [];
  if (heads.length > 1) {
    heads.forEach(function (h) {
      var panel = document.createElement('div');
      panel.className = 'sec__body';
      while (h.nextSibling && !(h.nextSibling.nodeType === 1 && h.nextSibling.tagName === 'H2')) {
        panel.appendChild(h.nextSibling);
      }
      h.after(panel);
      secs.push(makeFold(h, panel));
    });

    var tools = document.createElement('div');
    tools.className = 'secs__tools';
    tools.innerHTML = '<button class="tgl" type="button"></button>';
    heads[0].before(tools);
    secToggle = tools.firstChild;
    secToggle.addEventListener('click', function () {
      var open = secs.some(function (s) { return !s.open; });
      secs.forEach(function (s) { setOpen(s, open); });
      syncToggle();
    });
    syncToggle();
    document.documentElement.classList.add('secs-on');

    var notesTitle = document.querySelector('section.notes > h2[id]');
    if (notesTitle) {
      var notesPanel = document.createElement('div');
      notesPanel.className = 'sec__body';
      while (notesTitle.nextSibling) notesPanel.appendChild(notesTitle.nextSibling);
      notesTitle.after(notesPanel);
      makeFold(notesTitle, notesPanel);
    }
  }

  /* A link to a place in this article: followed here, not by the web view. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute('href').slice(1), true);
  }, true);

  /* Pictures come from Wikimedia: offline, the figure goes rather than an empty frame. */
  Array.prototype.forEach.call(document.querySelectorAll('figure.pic img'), function (img) {
    function drop() { var fig = img.closest('figure'); if (fig) fig.remove(); }
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) drop();
    else img.addEventListener('error', drop);
  });

  var start = document.documentElement.getAttribute('data-start');
  if (start) {
    go(start, false);
    window.addEventListener('load', function () { go(start, false); });
  }

  /* The app's selection rules, the same as its other web views: no selection while two fingers resize. */
  var selTimer;
  window.enableSelection = function () {
    clearTimeout(selTimer);
    selTimer = setTimeout(function () { document.body.classList.add('enable-selection'); }, 200);
  };
  window.disableSelection = function () {
    clearTimeout(selTimer);
    document.body.classList.remove('enable-selection');
  };
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.heviGo = function (id) { return go(id, true); };
})();

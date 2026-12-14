/* The articles of «پرسیارە باوەکان لەبارەی ئایەتەکانەوە» (/disputes/<slug>/).
   The page folds. Each heading of the article opens and closes the text under it, and all start closed, so
   the page opens on the question, the short answer and the list of sections; the folded headings take the
   place of the table of contents, which hides. A button above them opens or closes them all. The notes fold
   the same way under their own heading, and each note is folded too.
   A link to a section, or to anything inside one, opens it first; so does Chrome's find in page
   (hidden="until-found"). A number in the text opens its note, shows it, and lights it for a moment;
   «گەڕانەوە» goes back to the place in the text. Printing opens everything and puts it back afterwards.
   Without JavaScript nothing is folded but the notes, and the numbers are plain links to them. */
(function () {
  'use strict';

  var CHEVRON = '<svg class="sec__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" ' +
    'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OPEN_ALL = 'کردنەوەی هەموو بەشەکان';
  var CLOSE_ALL = 'داخستنی هەموو بەشەکان';
  var untilFound = 'onbeforematch' in document.body;

  /* ---------- folds: a heading that opens and closes a panel ---------- */
  var folds = [];   // all of them: the sections, then the notes
  var secs = [];    // the article's sections, which the open-all button works on
  var secToggle = null;

  function setOpen(f, open) {
    f.open = open;
    f.h.classList.toggle('is-open', open);
    f.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) f.panel.removeAttribute('hidden');
    else f.panel.setAttribute('hidden', untilFound ? 'until-found' : '');
    if (f.onChange) f.onChange(open);
  }

  function syncToggle() {
    if (secToggle) secToggle.textContent = secs.some(function (s) { return !s.open; }) ? OPEN_ALL : CLOSE_ALL;
  }

  /* h becomes a button over panel */
  function makeFold(h, panel, onChange) {
    if (!panel.id) panel.id = h.id + '-text';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sec__btn';
    btn.setAttribute('aria-controls', panel.id);
    while (h.firstChild) btn.appendChild(h.firstChild);
    btn.insertAdjacentHTML('beforeend', CHEVRON);
    h.appendChild(btn);
    h.classList.add('sec__h');
    var f = { h: h, btn: btn, panel: panel, open: true, onChange: onChange };
    folds.push(f);
    setOpen(f, false);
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

  /* the article's sections: each h2 and what follows it, up to the next h2 */
  var body = document.querySelector('article.body');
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
    tools.innerHTML = '<button class="tgl" id="sec-toggle" type="button"></button>';
    heads[0].before(tools);
    secToggle = tools.firstChild;
    secToggle.addEventListener('click', function () {
      var open = secs.some(function (s) { return !s.open; });
      secs.forEach(function (s) { setOpen(s, open); });
      syncToggle();
    });
    syncToggle();
    document.documentElement.classList.add('secs-on');
  }

  /* the notes: everything under their heading; the open-all-notes button shows only while they are open */
  var fnToggle = document.getElementById('fn-toggle');
  var notesHead = document.querySelector('.notes__head');
  var notesTitle = notesHead && notesHead.querySelector('h2[id]');
  if (notesTitle) {
    var notesPanel = document.createElement('div');
    notesPanel.className = 'sec__body';
    while (notesHead.nextSibling) notesPanel.appendChild(notesHead.nextSibling);
    notesHead.after(notesPanel);
    makeFold(notesTitle, notesPanel, function (open) { if (fnToggle) fnToggle.hidden = !open; });
  } else if (fnToggle) {
    fnToggle.hidden = false;
  }

  /* a link to a place inside a folded part opens it before the page goes there */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (t) reveal(t);
  }, true);
  window.addEventListener('hashchange', function () {
    var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) { reveal(t); if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView(); }
  });

  /* ---------- the notes ---------- */
  var last = null;

  function note(id) {
    var d = document.getElementById(id);
    if (!d || d.tagName !== 'DETAILS') return null;
    reveal(d);
    d.open = true;
    return d;
  }

  document.querySelectorAll('a.fnref').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var d = note(id);
      if (!d) return;
      e.preventDefault();
      last = a;
      d.scrollIntoView({ behavior: 'smooth', block: 'center' });
      d.classList.add('flash');
      setTimeout(function () { d.classList.remove('flash'); }, 1500);
      try { history.replaceState(null, '', '#' + id); } catch (err) { /* file:// */ }
    });
  });

  document.querySelectorAll('button.back').forEach(function (b) {
    b.addEventListener('click', function () {
      if (last) {
        reveal(last);
        last.scrollIntoView({ behavior: 'smooth', block: 'center' });
        last.focus({ preventScroll: true });
      } else {
        document.querySelector('.body').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  if (fnToggle) {
    fnToggle.addEventListener('click', function () {
      var all = Array.prototype.slice.call(document.querySelectorAll('details.fn'));
      var anyClosed = all.some(function (d) { return !d.open; });
      all.forEach(function (d) { d.open = anyClosed; });
      fnToggle.textContent = anyClosed ? 'داخستنی هەموو پەراوێزەکان' : 'کردنەوەی هەموو پەراوێزەکان';
    });
  }

  /* a page opened at a place: a note, a section, or something inside one. The place was folded when the
     browser looked for it, so the page goes there itself: at once (a smooth scroll during loading is
     dropped), and again when loading ends, as the fonts and pictures may have moved it, unless the reader
     has scrolled since. */
  function jump(el) {
    var root = document.documentElement;
    var sb = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    el.scrollIntoView();
    root.style.scrollBehavior = sb;
    return window.scrollY;
  }
  if (location.hash) {
    var id = decodeURIComponent(location.hash.slice(1));
    var t = note(id) || document.getElementById(id);
    if (t) {
      reveal(t);
      var y = jump(t);
      window.addEventListener('load', function () { if (window.scrollY === y) jump(t); });
    }
  }

  var wasOpen = null;
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details.fn').forEach(function (d) { d.open = true; });
    wasOpen = folds.map(function (f) { return f.open; });
    folds.forEach(function (f) { setOpen(f, true); });
  });
  window.addEventListener('afterprint', function () {
    if (!wasOpen) return;
    folds.forEach(function (f, i) { setOpen(f, wasOpen[i]); });
    wasOpen = null;
    syncToggle();
  });
})();

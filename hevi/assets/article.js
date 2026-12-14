/* The articles of «فەرهەنگی ڕیشەناسیی هێڤی».
   The sections fold, as on the «پرسیارە باوەکان لەبارەی ئایەتەکانەوە» articles: each heading of the article opens and
   closes the text under it, and all start closed, so a page opens on the root, its meaning and the list
   of headings, which take the place of the table of contents. A button above them opens or closes them
   all. The notes fold the same way under their own heading. A link to a section, a note or a place in the
   text opens what holds it first, and so does an address that points there (#s3, #n-2). Chrome's find in
   page opens a folded section too (hidden="until-found"). Printing opens everything. The folding waits
   for its styles: it runs only when article.css says it has them (--hevi-fold), so an old copy of the
   style in a browser's cache never meets the new script. Without JavaScript nothing folds.
   Opened from the search (?q=…), the words searched for are marked in the article, the first one is shown
   (its section opened), and a small bar steps through the rest. The folding of letters is the same as the
   search page's (hevi/index.html): vowel marks, kashida, hamza seats, Hebrew and Syriac pointing, and the
   Kurdish/Arabic letter pairs do not matter. */
(function () {
  'use strict';

  /* ---------- the folding ---------- */
  var CHEVRON = '<svg class="sec__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" ' +
    'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OPEN_ALL = 'کردنەوەی هەموو بەشەکان';
  var CLOSE_ALL = 'داخستنی هەموو بەشەکان';
  var untilFound = 'onbeforematch' in document.body;
  var folds = [];   // all of them: the sections, then the notes
  var secs = [];    // the article's sections, which the open-all button works on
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

  function targetOf(hash) {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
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

    /* a link to a place in this page opens what holds it before the page goes there */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      var t = a && targetOf(a.getAttribute('href'));
      if (t) reveal(t);
    }, true);
    window.addEventListener('hashchange', function () {
      var t = targetOf(location.hash);
      if (t) { reveal(t); t.scrollIntoView(); }
    });

    /* A page opened at a place: the place was folded when the browser looked for it, so the page goes
       there itself, at once (a smooth scroll during loading is dropped), and again when loading ends, as
       the fonts may have moved it, unless the reader has scrolled since. */
    var start = targetOf(location.hash);
    if (start) {
      reveal(start);
      var jump = function () {
        var root = document.documentElement, sb = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        start.scrollIntoView();
        root.style.scrollBehavior = sb;
        return window.scrollY;
      };
      var y = jump();
      window.addEventListener('load', function () { if (window.scrollY === y) jump(); });
    }

    var wasOpen = null;
    window.addEventListener('beforeprint', function () {
      wasOpen = folds.map(function (f) { return f.open; });
      folds.forEach(function (f) { setOpen(f, true); });
    });
    window.addEventListener('afterprint', function () {
      if (!wasOpen) return;
      folds.forEach(function (f, i) { setOpen(f, wasOpen[i]); });
      wasOpen = null;
      syncToggle();
    });
  }

  /* ---------- the words searched for ---------- */

  var KD = '٠١٢٣٤٥٦٧٨٩';
  function kd(n) { return String(n).replace(/\d/g, function (d) { return KD[d]; }); }

  var MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ֑-ׇܰ-݊‌-‏̀-ͯ]/g;
  var FOLD = {
    'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ؤ': 'و', 'ۆ': 'و', 'ئ': 'ي', 'ى': 'ي', 'ی': 'ي', 'ێ': 'ي', 'ې': 'ي',
    'ة': 'ه', 'ە': 'ه', 'ھ': 'ه', 'ک': 'ك', 'ڕ': 'ر', 'ڵ': 'ل', 'ڤ': 'ف', 'ء': ''
  };
  KD.split('').forEach(function (d, i) { FOLD[d] = String(i); });
  '۰۱۲۳۴۵۶۷۸۹'.split('').forEach(function (d, i) { FOLD[d] = String(i); });
  var FOLD_RE = new RegExp('[' + Object.keys(FOLD).join('') + ']', 'g');
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFKD').replace(MARKS, '')
      .replace(FOLD_RE, function (c) { return FOLD[c]; }).replace(/[«»"“”„()\[\]،؛:.!؟?,;]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  var LOOSE = { 'ا': '[اأإآٱ]', 'و': '[وؤۆ]', 'ي': '[يئىیێې]', 'ه': '[هةەھ]', 'ك': '[كک]', 'ر': '[رڕ]', 'ل': '[لڵ]', 'ف': '[فڤ]' };
  for (var i = 0; i < 10; i++) LOOSE[String(i)] = '[' + i + KD[i] + '۰۱۲۳۴۵۶۷۸۹'[i] + ']';
  var GAP = '[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640\\u0591-\\u05C7\\u0730-\\u074A\\u0654\\u0655\\u200C-\\u200F\\u0621]*';
  function looseTerm(t) {
    var out = [];
    for (var c of t) {
      if (c === ' ') { out.push('[\\s«»"“”()،؛:.!؟?,;]+'); continue; }
      out.push(LOOSE[c] || c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }
    return out.join(GAP);
  }

  var params = new URLSearchParams(location.search);
  var q = params.get('q');
  var form = document.querySelector('.bar form input');
  if (q && form) form.value = q;
  if (!q) return;

  var terms = [], m, re = /"([^"]+)"|«([^»]+)»|(\S+)/g;
  while ((m = re.exec(q))) { var t = norm(m[1] || m[2] || m[3]); if (t && t.length > 1) terms.push(t); }
  if (!terms.length) return;
  var pat = new RegExp(terms.map(looseTerm).join('|'), 'gi');

  // Mark the matches in the gloss, the Qur'an box and the article text (not in the notes or the bar).
  var marks = [];
  document.querySelectorAll('.gloss, .qbox, .body').forEach(function (root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (n.parentNode.closest('sup')) continue;
      pat.lastIndex = 0;
      if (pat.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach(function (n) {
      var text = n.nodeValue, frag = document.createDocumentFragment(), last = 0, mm;
      pat.lastIndex = 0;
      while ((mm = pat.exec(text))) {
        if (!mm[0]) { pat.lastIndex++; continue; }
        if (mm.index > last) frag.appendChild(document.createTextNode(text.slice(last, mm.index)));
        var mk = document.createElement('mark');
        mk.textContent = mm[0];
        frag.appendChild(mk);
        marks.push(mk);
        last = mm.index + mm[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  });
  if (!marks.length) return;

  var cur = -1;
  var bar = document.createElement('div');
  bar.className = 'finds';
  bar.setAttribute('role', 'status');
  var label = document.createElement('span');
  function btn(txt, aria, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.setAttribute('aria-label', aria);
    b.addEventListener('click', fn); return b;
  }
  function show(k) {
    if (cur >= 0) marks[cur].classList.remove('now');
    cur = (k + marks.length) % marks.length;
    marks[cur].classList.add('now');
    reveal(marks[cur]);
    marks[cur].scrollIntoView({ block: 'center', behavior: k === 0 && cur === 0 ? 'auto' : 'smooth' });
    label.textContent = kd(cur + 1) + ' لە ' + kd(marks.length);
  }
  bar.append(label,
    btn('↑', 'پێشوو', function () { show(cur - 1); }),
    btn('↓', 'دواتر', function () { show(cur + 1); }),
    btn('✕', 'داخستن', function () {
      bar.remove();
      marks.forEach(function (mk) { mk.replaceWith(document.createTextNode(mk.textContent)); });
      history.replaceState(null, '', location.pathname + location.hash);
    }));
  document.body.appendChild(bar);
  if (!location.hash) show(0); else label.textContent = kd(marks.length) + ' دۆزرایەوە';
})();

/* The behaviour of «مەزهەب و فیرقەکان» (/sects/) and «خاڵە هاوبەشەکان» (/common/); see FAITHS.md.
   - the tabs of the three religions, the search field, the filter by what still exists and the filter by book;
   - a click on a name opens its card over the list. The card is not in the list's page: it is read from the
     static page the link points at, so without JavaScript the same link simply opens that page.
   - a click on a dotted word opens a small window beside it, read from /sects/words/ or, for the name of
     another group, from that group's card. Without JavaScript the word is a link to the same text.
   An address such as /sects/#ibadi opens that card, and Back closes it. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var KU = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); };

  // Letters people type in more than one way are read as one: Arabic and Kurdish forms, marks, ە and ه.
  function plain(s) {
    return (s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640\u200c-\u200f]/g, '')
      .replace(/[كک]/g, 'ک').replace(/[يىیێ]/g, 'ی').replace(/[هةەھ]/g, 'ە').replace(/[ڕر]/g, 'ر').replace(/[ڵل]/g, 'ل')
      .replace(/[ۆو]+/g, 'و').replace(/[أإآٱ]/g, 'ا').replace(/ئ/g, '').replace(/['’ʿʾ‘`-]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  var find = document.querySelector('.find input');
  var none = document.querySelector('.none');
  var rows = $('.names li, .pts li');
  var cards = $('.cata .ent');
  rows.forEach(function (li) { li._t = plain(li.getAttribute('data-s') + ' ' + li.textContent); });
  cards.forEach(function (c) { c._t = plain(c.querySelector('.ent__h').textContent + ' ' + c.querySelector('.ent__alt').textContent); });

  // ---------------------------------------------------------------- tabs
  var tabs = $('.tab'), panes = $('.pane'), tab = null;
  function pick(id) {
    tab = id;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-tab') === id ? 'true' : 'false'); });
    draw();
  }

  // ---------------------------------------------------------------- what is shown
  var status = 'all', books = [], count = document.querySelector('.tools__n');
  function draw() {
    var q = find ? plain(find.value) : '', shown = 0;
    root.classList.toggle('finding', !!q);
    rows.forEach(function (li) {
      var ok = !q || li._t.indexOf(q) >= 0;
      if (ok && status !== 'all') ok = li.getAttribute('data-st') === status;
      if (ok && books.length) {
        var has = ' ' + li.getAttribute('data-bk') + ' ';
        ok = books.every(function (b) { return has.indexOf(' ' + b + ' ') >= 0; });
      }
      li.hidden = !ok;
    });
    $('.grp').forEach(function (g) { g.hidden = !g.querySelector('li:not([hidden])'); });
    panes.forEach(function (p) {                      // a search looks through all three religions at once
      p.hidden = q ? !p.querySelector('.grp:not([hidden])') : p.id !== tab;
    });
    cards.forEach(function (c) { c.hidden = !!q && c._t.indexOf(q) < 0; });
    $('.cat').forEach(function (c) { c.hidden = !c.querySelector('.ent:not([hidden])'); });
    shown = rows.filter(function (li) { return !li.hidden && !li.closest('[hidden]'); }).length + cards.filter(function (c) { return !c.hidden; }).length;
    if (none) none.hidden = shown > 0;
    if (count) count.textContent = q || books.length ? KU(shown) + ' خاڵ دۆزرایەوە' : '';
  }

  if (tabs.length) {
    root.classList.add('js');
    tabs[0].parentNode.setAttribute('role', 'tablist');
    tabs.forEach(function (t) {
      t.setAttribute('role', 'tab');
      t.addEventListener('click', function (e) {
        e.preventDefault();
        if (find) find.value = '';
        pick(t.getAttribute('data-tab'));
        history.replaceState(null, '', t.getAttribute('href'));
      });
    });
  }
  if (find) find.addEventListener('input', draw);
  $('.chip[data-st]').forEach(function (c, i, all) {
    c.addEventListener('click', function () {
      status = c.getAttribute('data-st');
      all.forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
      draw();
    });
  });
  $('.chip[data-bk]').forEach(function (c) {
    c.addEventListener('click', function () {
      var b = c.getAttribute('data-bk'), at = books.indexOf(b);
      if (at < 0) books.push(b); else books.splice(at, 1);
      c.setAttribute('aria-pressed', at < 0 ? 'true' : 'false');
      draw();
    });
  });

  // ---------------------------------------------------------------- the card over the list
  var sheet = document.querySelector('.sheet'), inside = sheet && sheet.querySelector('.sheet__in');
  var pages = {}, ticket = 0;
  function read(path) {
    if (!pages[path]) {
      pages[path] = fetch(path).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
      pages[path].catch(function () { delete pages[path]; });
    }
    return pages[path];
  }
  function show(href, push) {
    var u = new URL(href, location.href), id = decodeURIComponent(u.hash.slice(1)), mine = ++ticket;
    read(u.pathname).then(function (doc) {
      if (mine !== ticket) return;
      if (word) pop.hidePopover();
      var el = doc.getElementById(id);
      if (!el) { location.href = href; return; }
      el = document.importNode(el, true);
      el.removeAttribute('id');
      inside.replaceChildren(el);
      if (!sheet.open) sheet.showModal();
      sheet.scrollTop = 0;
      if (push) history.pushState({ card: true }, '', '#' + id);
    }).catch(function () { location.href = href; });
  }

  // ---------------------------------------------------------------- the small window of a word
  var pop = null, word = null, wordAt = 0, wasOpen = false;
  function make(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; }
  function place() {                                  // under the word when there is room, else above it
    if (!word || !pop) return;
    var rs = word.getClientRects(), r = rs[Math.min(wordAt, rs.length - 1)], W = root.clientWidth, H = window.innerHeight;
    if (!r || r.bottom < 0 || r.top > H) { pop.hidePopover(); return; }
    var w = pop.offsetWidth, h = pop.offsetHeight, x = (r.left + r.right) / 2 - w / 2, y = r.bottom + 6;
    if (y + h > H - 10 && r.top - 6 - h >= 10) y = r.top - 6 - h;
    pop.style.left = Math.max(12, Math.min(x, W - w - 12)) + 'px';
    pop.style.top = Math.max(10, Math.min(y, H - h - 10)) + 'px';
  }
  function fill(el, a) {
    var out = document.createDocumentFragment(), x = make('button', 'pop__x', '×');
    x.type = 'button'; x.setAttribute('aria-label', 'داخستن'); x.addEventListener('click', function () { pop.hidePopover(); });
    out.appendChild(x);
    if (!el) out.appendChild(make('h3', 'ent__h', a.textContent));
    else {
      ['.ent__h', '.ent__alt', '.tags'].forEach(function (s) { var p = el.querySelector(s); if (p) out.appendChild(document.importNode(p, true)); });
      var said = $('.wd__t p', el);
      if (!said.length) said = [el.querySelector('h4 + ul li'), el.querySelector('.facts dd')];
      said.forEach(function (p) {
        if (!p) return;
        var q = make('p', 'pop__t');
        Array.prototype.forEach.call(p.childNodes, function (c) { q.appendChild(document.importNode(c, true)); });
        $('.term', q).forEach(function (t) { t.replaceWith(t.textContent); });     // no window from a window
        out.appendChild(q);
      });
      // The sources by name, for those the text above cites.
      var cited = {}, list = make('p', 'pop__s', 'سەرچاوە: ');
      $('.ref', out).forEach(function (f) {
        if (cited[f.title]) return;
        if (Object.keys(cited).length) list.appendChild(document.createTextNode('، '));
        cited[f.title] = 1;
        var l = make('a', '', f.title); l.href = f.href; l.target = '_blank'; l.rel = 'noopener'; l.dir = 'auto'; list.appendChild(l);
      });
      if (a.hasAttribute('data-g')) {
        var m = make('a', 'pop__m', 'کارتی تەواوی ئەم گرووپە');
        m.href = a.href;
        if (sheet && location.pathname === '/sects/') m.setAttribute('data-e', '');
        m.addEventListener('click', function () { pop.hidePopover(); });
        out.appendChild(m);
      }
      if (Object.keys(cited).length) out.appendChild(list);
    }
    pop.replaceChildren(out);
  }
  function explain(a, e) {
    if (!pop) {
      pop = make('div', 'pop'); pop.setAttribute('popover', 'auto'); pop.setAttribute('role', 'dialog'); pop.tabIndex = -1;
      pop.addEventListener('toggle', function (t) {
        if (t.newState === 'closed' && word) { word.classList.remove('is-open'); word = null; }
      });
      window.addEventListener('scroll', place, true);
      window.addEventListener('resize', place);
    }
    if (word) word.classList.remove('is-open');
    var home = a.closest('dialog') || document.body;  // whatever is outside an open dialog cannot be clicked
    if (pop.parentNode !== home) home.appendChild(pop);
    word = a; a.classList.add('is-open');
    wordAt = 0;                                       // a phrase broken over two lines: the part that was clicked
    Array.prototype.forEach.call(a.getClientRects(), function (r, i) { if (e.clientY >= r.top && e.clientY <= r.bottom) wordAt = i; });
    pop.setAttribute('aria-label', a.textContent);
    fill(null, a);
    pop.showPopover(); pop.scrollTop = 0; place(); pop.focus({ preventScroll: true });
    var u = new URL(a.href);
    read(u.pathname).then(function (doc) {
      if (word !== a) return;
      var el = doc.getElementById(decodeURIComponent(u.hash.slice(1)));
      if (!el) { location.href = a.href; return; }
      fill(el, a); place();
    }).catch(function () { if (word === a) location.href = a.href; });
  }
  if ('showPopover' in HTMLElement.prototype) {
    var term = function (e) { return e.target.closest && e.target.closest('a.term'); };
    document.addEventListener('click', function (e) {
      var a = term(e);
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      explain(a, e);
    });
    document.addEventListener('pointerover', function (e) { var a = term(e); if (a) read(new URL(a.href).pathname).catch(function () {}); });
    // A click beside the small window closes it and nothing else, even when it lands beside the card.
    document.addEventListener('pointerdown', function () { wasOpen = !!word; }, true);
  }

  var hub = document.querySelector('.hub');
  function shut() { ticket++; if (sheet.open) sheet.close(); }

  if (sheet && sheet.showModal) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-e]');
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (sheet.open) { history.replaceState(history.state, '', new URL(a.href).hash); show(a.href, false); }
      else show(a.href, true);
    });
    sheet.querySelector('.sheet__x').addEventListener('click', function () { sheet.close(); });
    sheet.addEventListener('click', function (e) {
      if (e.target !== sheet || wasOpen) return;
      var r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheet.close();
    });
    // Closing by the button, by Escape or by the backdrop takes the card out of the address too.
    sheet.addEventListener('close', function () {
      if (history.state && history.state.card) history.back();
      else if (location.hash) history.replaceState(null, '', tab ? '#' + tab : location.pathname);
    });
    // Back and forward, or a new #name typed on the open page: the card of that name, else none.
    window.addEventListener('popstate', function () {
      if (!((hub || (history.state && history.state.card)) && open())) shut();
    });
  }

  function open() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return false;
    // «#judaism» and «#christianity» name a tab as well as a card: from a link they mean the tab.
    if (panes.some(function (p) { return p.id === id; }) && !(history.state && history.state.card)) { pick(id); return false; }
    var link = $('a[data-e]').filter(function (a) { return new URL(a.href).hash === '#' + id; })[0];
    if (!link || !sheet || !sheet.showModal) return false;
    var pane = link.closest('.pane');
    if (pane) pick(pane.id);
    show(link.href, false);
    return true;
  }

  if (tabs.length) {
    var at = location.hash.slice(1);
    pick(panes.some(function (p) { return p.id === at; }) ? at : panes[0].id);
  }
  if (hub) open();
})();

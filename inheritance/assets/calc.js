/* The inheritance calculator's page (/inheritance/calculator/): the questions one step at a time, and the
   result. The family is asked about in the order the rules need it, and a question whose answer cannot
   change the result is not asked: the step shows why instead (a son is alive, so his children are
   excluded, …). Every answer can be changed later; the result follows at once. The engine is
   faraid.js (window.QPFaraid); this file only asks, explains and draws.

   One step is asked at a time. The answers so far are one line above it, whose «گۆڕین» lists every step to be
   changed; with the result showing, the estate has a line of its own.

   The address keeps the family (?f=wife:1,daughter:2,fU:1&s=hanafi&e=…), so a case can be shared, and
   the other chapters link to their worked examples this way. With only the deceased (?d=f), as the
   section's first page links to it, the calculator goes on from the next question. */
(function () {
  'use strict';

  var E = window.QPFaraid;
  var root = document.getElementById('calc');
  if (!E || !root) return;

  // ---------- small helpers ----------
  var DIG = '٠١٢٣٤٥٦٧٨٩';
  function kd(x) { return String(x).replace(/\d/g, function (d) { return DIG.charAt(+d); }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function frac(f) {
    if (f.n === 0) return '٠';
    if (f.d === 1) return 'هەموو'; // the whole estate: a bare «١» could be read as a count
    return '<span class="fr"><span>' + kd(f.n) + '</span><span>' + kd(f.d) + '</span></span>';
  }
  function parseNum(s) {
    if (s === null || s === undefined) return 0;
    var t = String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); })
      .replace(/[,٬\s]/g, '').replace('٫', '.');
    var v = parseFloat(t);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function money(v) {
    var neg = v < 0;
    v = Math.abs(v);
    var whole = Math.floor(v + 1e-9);
    var cents = Math.round((v - whole) * 100);
    if (cents === 100) { whole += 1; cents = 0; }
    var s = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    if (cents) s += '٫' + (cents < 10 ? '0' : '') + cents;
    return (neg ? '−' : '') + kd(s);
  }

  // ---------- the heirs' names ----------
  var NAME = {
    husband: 'مێرد', wife: 'ژن', son: 'کوڕ', daughter: 'کچ', sonSon: 'کوڕی کوڕ', sonDaughter: 'کچی کوڕ',
    father: 'باوک', mother: 'دایک', grandfather: 'باپیر (باوکی باوک)', gmM: 'داپیرە (دایکی دایک)',
    gmF: 'داپیرە (دایکی باوک)', fB: 'برای دایک و باوکی', fS: 'خوشکی دایک و باوکی', pB: 'برای باوکی',
    pS: 'خوشکی باوکی', uB: 'برای دایکی', uS: 'خوشکی دایکی', fN: 'کوڕی برای دایک و باوکی',
    pN: 'کوڕی برای باوکی', fU: 'مامی دایک و باوکی', pU: 'مامی باوکی', fC: 'کوڕی مامی دایک و باوکی',
    pC: 'کوڕی مامی باوکی'
  };
  var SCHOOLS = [['hanafi', 'حەنەفی'], ['maliki', 'مالیکی'], ['shafii', 'شافیعی'], ['hanbali', 'حەنبەلی']];
  function schoolName(s) { return SCHOOLS.filter(function (x) { return x[0] === s; })[0][1]; }

  // ---------- the state ----------
  var state = { deceased: null, school: 'shafii', estate: '', funeral: '', debts: '', bequest: '', consent: false };
  E.KEYS.forEach(function (k) { state[k] = 0; });
  var revealed = 0;
  var showResult = false;
  var open = 0;       // the step being asked, or -1
  var listed = false; // every step listed, to be changed, in place of the one line that sums them up

  function anyDesc() { return state.son + state.daughter + (state.son ? 0 : state.sonSon + state.sonDaughter) > 0; }
  function femDesc() { return state.daughter > 0 || (!state.son && state.sonDaughter > 0); }
  function maleDesc() { return state.son > 0 || state.sonSon > 0; }
  function hasGf() { return !state.father && state.grandfather > 0; }

  // The nearest residuary before the more distant agnates, or null.
  function nearestResiduary() {
    if (state.son) return 'son';
    if (state.sonSon) return 'sonSon';
    if (state.father) return 'father';
    if (hasGf()) return 'grandfather';
    if (state.fB) return 'fB';
    if (state.fS && femDesc()) return 'fS';
    if (state.pB) return 'pB';
    if (state.pS && femDesc() && !state.fS) return 'pS';
    return null;
  }

  // ---------- the steps ----------
  var STEPS = [
    {
      id: 'deceased',
      title: 'کێ کۆچی دوایی کردووە؟',
      help: 'ئەمە تەنیا بۆ ئەوە گرنگە کە هاوسەرەکەی مێردە یان ژن. هەموو پرسیارەکانی دواتر لەبارەی خزمانی ئەو کەسەن.',
      seg: { key: 'deceased', opts: [['m', 'پیاوێک'], ['f', 'ئافرەتێک']] }
    },
    {
      id: 'spouse',
      title: 'هاوسەری لە ژیاندایە؟',
      help: function () {
        return (state.deceased === 'f'
          ? 'مێرد هەمیشە میرات دەبات و کەس بێبەشی ناکات.'
          : 'ژن (یان ژنەکان، تا چوار) هەمیشە میرات دەبەن و کەس بێبەشیان ناکات. ئەگەر چەند ژن بن، بەشی ژن لە نێوانیاندا یەکسان دابەش دەکرێت.') +
          ' هاوسەرێک کە بە تەڵاقی ڕەجعی جیا کراوەتەوە و هێشتا لە <a href="/divorce/idda/">عیددە</a>دایە، هاوسەرە و میرات دەبات؛ دوای تەڵاقی بائین میرات نابات (جگە لە تەڵاق لە نەخۆشیی مردندا لای زۆرینە).';
      },
      rows: function () {
        return state.deceased === 'f'
          ? [{ key: 'husband', bool: true, label: 'مێرد' }]
          : [{ key: 'wife', max: 4, label: 'ژن', sub: 'ژمارەی ئەو ژنانەی لە ژیاندان' }];
      }
    },
    {
      id: 'children',
      title: 'منداڵی هەیە؟',
      help: 'تەنیا منداڵی خۆی. منداڵی بەخێوکراو (خوانراو) و منداڵی هاوسەر لە پیاوێکی تر یان ژنێکی تر میرات نابەن [الأحزاب: ٤–٥]. منداڵێک کە هێشتا لە سکی دایکیدایە ئەگەر بە زیندوویی لەدایک بێت میرات دەبات (ئەبوو داود ٢٩٢٠)، بەڵام ئەم ژمێرەرە ئەو حاڵەتە ناژمێرێت.',
      rows: function () {
        return [{ key: 'son', max: 20, label: 'کوڕ' }, { key: 'daughter', max: 20, label: 'کچ' }];
      }
    },
    {
      id: 'grandchildren',
      title: 'منداڵی کوڕەکانی (کە مردوون) لە ژیاندان؟',
      help: 'تەنیا منداڵی کوڕ میراتگرن؛ منداڵی کچ (کچەزا و کوڕەزای کچ) لە خزمانی دوورن (ذوو الأرحام) و تەنیا کاتێک میرات دەبەن کە هیچ میراتگرێکی تر نەبێت.',
      relevant: function () { return !state.son; },
      skip: 'کوڕ لە ژیاندایە و هەموو منداڵانی کوڕ (کوڕ و کچ) بێبەش دەکات، بۆیە ناپرسرێن.',
      rows: function () {
        var out2 = state.daughter >= 2;
        return [
          { key: 'sonSon', max: 20, label: 'کوڕی کوڕ' },
          { key: 'sonDaughter', max: 20, label: 'کچی کوڕ', sub: out2 ? 'دوو کچ یان زیاتر هەن: کچی کوڕ تەنیا ئەوکاتە میرات دەبات کە کوڕی کوڕ لەگەڵی بێت.' : (state.daughter === 1 ? 'یەک کچ هەیە: کچی کوڕ شەش یەک دەبات بۆ تەواوکردنی دوو لەسەر سێ.' : '') }
        ];
      }
    },
    {
      id: 'parents',
      title: 'دایک و باوکی لە ژیاندان؟',
      help: 'دایک و باوک هەمیشە میرات دەبەن و کەس بێبەشیان ناکات [النساء: ١١].',
      rows: function () {
        return [{ key: 'father', bool: true, label: 'باوک' }, { key: 'mother', bool: true, label: 'دایک' }];
      }
    },
    {
      id: 'grandfather',
      title: 'باپیری (باوکی باوکی) لە ژیاندایە؟',
      help: 'باپیر لە نەبوونی باوکدا جێگەی باوک دەگرێتەوە، بەڵام لەگەڵ خوشک و برادا مەزهەبەکان جیاوازن (لە هەنگاوی خوشک و برادا ڕوون دەکرێتەوە). باوکی دایک لە خزمانی دوورە و لێرەدا ناژمێردرێت.',
      relevant: function () { return !state.father; },
      skip: 'باوک لە ژیاندایە و باپیر بێبەش دەکات.',
      rows: function () { return [{ key: 'grandfather', bool: true, label: 'باپیر (باوکی باوک)' }]; }
    },
    {
      id: 'grandmothers',
      title: 'داپیرەکانی لە ژیاندان؟',
      help: 'داپیرە شەش یەک دەبات و ئەگەر دوو بن شەش یەکەکە دابەش دەکەن.',
      relevant: function () { return !state.mother; },
      skip: 'دایک لە ژیاندایە و هەموو داپیرەکان بێبەش دەکات.',
      rows: function () {
        return [
          { key: 'gmM', bool: true, label: 'دایکی دایک' },
          { key: 'gmF', bool: true, label: 'دایکی باوک', sub: state.father ? 'باوک لە ژیاندایە: لای حەنەفی، مالیکی و شافیعی دایکی خۆی بێبەش دەکات؛ لای حەنبەلی لەگەڵی میرات دەبات.' : '' }
        ];
      }
    },
    {
      id: 'siblings',
      title: 'خوشک و برای هەیە؟',
      help: function () {
        var parts = [];
        if (state.father || maleDesc()) {
          parts.push((state.father ? 'باوک' : 'کوڕ') + ' لە ژیاندایە و هەموو خوشک و براکان بێبەش دەکات؛ بەڵام دوو یان زیاتر لە خوشک و براکان (هەر جۆرێک بن) بەشی دایک لە سێ یەکەوە دەکەنە شەش یەک [النساء: ١١]. بۆیە ژمارەیان هێشتا گرنگە.');
        } else {
          if (hasGf()) parts.push('باپیر لە ژیاندایە: لێرەدا مەزهەبەکان جیاوازن. لای ئەبوو حەنیفە باپیر وەک باوک خوشک و براکان بێبەش دەکات؛ لای مالیکی، شافیعی و حەنبەلی (بەپێی ڕێبازی زەید کوڕی سابت) لەگەڵیان بەشدار دەبێت.');
          if (anyDesc()) parts.push('منداڵ هەیە: خوشک و برای دایکی بێبەشن.');
          if (femDesc() && !maleDesc()) parts.push('کچ هەیە: خوشکی دایک و باوکی (یان باوکی) لەگەڵ کچ دەبێتە عەسەبە و پاشماوە دەبات (بوخاری ٦٧٣٦).');
          parts.push('«دایک و باوکی» واتە هەمان دایک و باوک؛ «باوکی» واتە تەنیا باوکیان یەکە؛ «دایکی» واتە تەنیا دایکیان یەکە.');
        }
        return parts.join(' ');
      },
      relevant: function () { return (!maleDesc() && !state.father) || (state.mother && !anyDesc()); },
      skip: function () {
        var who = state.son ? 'کوڕ' : state.sonSon ? 'کوڕی کوڕ' : 'باوک';
        return who + ' لە ژیاندایە و هەموو خوشک و براکان بێبەش دەکات' + (state.mother ? '؛ منداڵیش هەیە، بۆیە ژمارەیان کار ناکاتە سەر بەشی دایک.' : '؛ دایکیش نییە تا ژمارەیان کاری تێبکات.');
      },
      rows: function () {
        var uOut = anyDesc() || state.father || hasGf();
        return [
          { key: 'fB', max: 20, label: 'برای دایک و باوکی' },
          { key: 'fS', max: 20, label: 'خوشکی دایک و باوکی' },
          { key: 'pB', max: 20, label: 'برای باوکی', sub: 'لە باوکەوە، دایکیان جیایە' },
          { key: 'pS', max: 20, label: 'خوشکی باوکی', sub: 'لە باوکەوە، دایکیان جیایە' },
          { key: 'uB', max: 20, label: 'برای دایکی', sub: uOut ? 'لێرەدا بێبەشە، تەنیا بۆ بەشی دایک دەژمێردرێت' : 'لە دایکەوە، باوکیان جیایە' },
          { key: 'uS', max: 20, label: 'خوشکی دایکی', sub: uOut ? 'لێرەدا بێبەشە، تەنیا بۆ بەشی دایک دەژمێردرێت' : 'لە دایکەوە، باوکیان جیایە' }
        ];
      }
    },
    {
      id: 'agnates',
      title: 'خزمی نێری دوورتری لایەنی باوکی هەیە؟',
      help: 'ئەگەر کەس پاشماوەی میراتەکە نەبات، بۆ نزیکترین پیاوی خزمی باوک دەچێت: «أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا، فَمَا بَقِيَ فَهُوَ لِأَوْلَى رَجُلٍ ذَكَرٍ» (بوخاری ٦٧٣٢، موسلیم ١٦١٥). بە ڕیز: کوڕی برا، پاشان مام، پاشان کوڕی مام. یەکەمیان کە هەبێت ئەوانی دوای خۆی بێبەش دەکات.',
      relevant: function () { return !nearestResiduary(); },
      skip: function () { return 'پاشماوەکە بۆ ' + NAME[nearestResiduary()] + ' دەچێت، کە لە کوڕی برا و مام نزیکترە؛ بۆیە ناپرسرێن.'; },
      rows: function () {
        var keys = ['fN', 'pN', 'fU', 'pU', 'fC', 'pC'];
        var before = false;
        return keys.map(function (k) {
          var r = { key: k, max: 20, label: NAME[k], out: before };
          if (before) r.sub = 'خزمێکی نزیکتر هەیە، بۆیە ئەمە بێبەشە.';
          if (state[k]) before = true;
          return r;
        });
      }
    },
    {
      id: 'estate',
      title: 'میراتەکە چەندە؟ (ئارەزوومەندانە)',
      help: 'بێ بڕی پارە، ئەنجامەکە بە کەرت دەردەکەوێت. خەرجیی ناشتن، قەرز و وەسیەت پێش میرات دەردەکرێن (<a href="/inheritance/#estate">بۆچی؟</a>).',
      money: true
    }
  ];

  function rel(s) { return !s.relevant || s.relevant(); }
  function txt(v) { return typeof v === 'function' ? v() : v; }

  // ---------- drawing the steps ----------
  var wiz = root.querySelector('.wiz');
  var resBox = root.querySelector('.result');

  function render() {
    var active = document.activeElement;
    var focusKey = active && root.contains(active) ? active.getAttribute('data-fkey') : null;
    wiz.textContent = '';
    var last = STEPS.length - 1;
    if (listed) {
      for (var i = 0; i <= revealed && i <= last; i++) wiz.appendChild(item(STEPS[i], i));
    } else {
      if (state.deceased) wiz.appendChild(summary());
      if (showResult) {
        wiz.appendChild(open === last ? item(STEPS[last], last)
          : past('بڕی میراتەکە', estateText(), parseNum(state.estate) ? 'گۆڕین' : 'زیادکردن', 'edit:estate', function () { edit(last); }));
      } else {
        var why = passedOver();
        if (why) wiz.appendChild(why);
        wiz.appendChild(item(STEPS[open], open));
      }
    }
    if (focusKey) focusOn(focusKey);
    renderResult();
    saveUrl();
  }

  function focusOn(key) {
    var f = root.querySelector('[data-fkey="' + key + '"]');
    if (f && !f.disabled) f.focus({ preventScroll: true });
  }

  // The family so far, on one line; «گۆڕین» lists the steps.
  function summary() {
    var who = state.deceased === 'f' ? 'ئافرەتێک' : 'پیاوێک';
    var alive = family();
    return past(alive ? who + ' کۆچی دوایی کردووە؛ ئەمانە لە ژیاندان' : STEPS[0].title, alive || who, 'گۆڕین', 'edit:family', function () {
      listed = true;
      render();
      focusOn('edit:' + STEPS[0].id);
    });
  }

  // Why the questions just before this one were not asked: said at once if it was one, folded if more.
  function passedOver() {
    var notes = [];
    for (var i = open - 1; i > 0 && !rel(STEPS[i]); i--) notes.unshift('<p>' + txt(STEPS[i].skip) + '</p>');
    if (!notes.length) return null;
    var li = document.createElement('li');
    li.className = 'past past--why';
    li.innerHTML = notes.length < 2 ? notes.join('')
      : '<details><summary>بۆچی ' + kd(notes.length) + ' پرسیار نەکران؟</summary>' + notes.join('') + '</details>';
    return li;
  }

  // A step: asked, answered, or not needed because of an earlier answer.
  function item(s, i) {
    if (!rel(s)) {
      var li = document.createElement('li');
      li.className = 'past';
      li.innerHTML = '<span class="past__q">' + esc(s.title) + '</span><p class="past__note">' + txt(s.skip) + '</p>';
      return li;
    }
    if (i === open) {
      var now = document.createElement('li');
      now.className = 'now';
      now.appendChild(card(s, i));
      return now;
    }
    return past(s.title, answer(s), 'گۆڕین', 'edit:' + s.id, function () { edit(i); });
  }

  // An answered step, folded to a line that opens it again.
  function past(question, given, action, key, fn) {
    var li = document.createElement('li');
    li.className = 'past';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'past__btn';
    b.setAttribute('data-fkey', key);
    b.innerHTML = '<span><span class="past__q">' + esc(question) + '</span>' + esc(given) + '</span><span class="past__edit">' + action + '</span>';
    b.addEventListener('click', fn);
    li.appendChild(b);
    return li;
  }

  function people(list) {
    return list.map(function (r) { return r.label + (r.n > 1 ? ' (' + kd(r.n) + ')' : ''); }).join('، ');
  }
  function estateText() {
    var est = parseNum(state.estate);
    return est ? money(est) : 'دیاری نەکراوە';
  }
  function answer(s) {
    if (s.seg) return s.seg.opts.filter(function (o) { return o[0] === state[s.seg.key]; }).map(function (o) { return o[1]; }).join('');
    if (s.money) return estateText();
    return people(s.rows().filter(function (r) { return state[r.key] > 0; }).map(function (r) { return { label: r.label, n: state[r.key] }; })) || 'نییە';
  }
  // The relatives given, without those of the step being asked, which would move as they are counted.
  function family() {
    var given = inputs();
    var now = !showResult && STEPS[open] && STEPS[open].rows ? STEPS[open].rows().map(function (r) { return r.key; }) : [];
    return people(E.KEYS.filter(function (k) { return given[k] > 0 && now.indexOf(k) < 0; }).map(function (k) { return { label: NAME[k], n: given[k] }; }));
  }

  // Opens an answered step, and folds it again.
  function edit(i) {
    open = i;
    render();
    showStep();
  }
  function closeEdit() {
    var was = open;
    open = showResult ? -1 : revealed;
    listed = false;
    render();
    focusOn(was < STEPS.length - 1 ? 'edit:family' : 'edit:estate');
  }

  function card(s, i) {
    var box = document.createElement('div');
    box.innerHTML = '<p class="ask">' + esc(s.title) + '</p><div class="help">' + txt(s.help) + '</div>';
    var asking = i === revealed && !showResult;

    if (s.seg) {
      var list = document.createElement('ul');
      list.className = 'opts';
      s.seg.opts.forEach(function (o) {
        var li = document.createElement('li');
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'flow__opt';
        b.innerHTML = '<span>' + esc(o[1]) + '</span>';
        b.setAttribute('data-fkey', s.id + ':' + o[0]);
        b.addEventListener('click', function () {
          var changed = state.deceased !== o[0];
          state.deceased = o[0];
          if (changed) { state.husband = 0; state.wife = 0; }
          if (asking) advance(i);
          else if (changed) edit(1); // the husband or the wife is asked for again
          else closeEdit();
        });
        li.appendChild(b);
        list.appendChild(li);
      });
      box.appendChild(list);
      return box;
    }

    if (s.rows) {
      var rows = document.createElement('div');
      s.rows().forEach(function (r) { rows.appendChild(row(r)); });
      box.appendChild(rows);
    }
    if (s.money) box.appendChild(moneyBox());

    var next = document.createElement('div');
    next.className = 'step__next';
    var last = nextIndex(i) >= STEPS.length;
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn';
    go.textContent = !asking ? 'تەواو' : last ? 'ئەنجامەکە پیشان بدە' : 'دواتر';
    go.setAttribute('data-fkey', 'next:' + s.id);
    go.addEventListener('click', function () { if (asking) advance(i); else closeEdit(); });
    next.appendChild(go);
    if (asking && !last && i >= 2) {
      var skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'act';
      skip.textContent = 'کەسی تر نییە: ئەنجام';
      skip.addEventListener('click', finish);
      next.appendChild(skip);
    }
    box.appendChild(next);
    return box;
  }

  // A relative: a box to tick for one person, a count for those who can be more.
  function row(r) {
    var d = document.createElement(r.bool ? 'label' : 'div');
    d.className = 'row' + (r.out ? ' is-out' : '');
    var l = document.createElement('span');
    l.innerHTML = esc(r.label) + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '');
    d.appendChild(l);
    if (r.bool) {
      var c = document.createElement('input');
      c.type = 'checkbox';
      c.checked = state[r.key] > 0;
      c.setAttribute('data-fkey', r.key);
      c.addEventListener('change', function () { state[r.key] = c.checked ? 1 : 0; render(); });
      d.appendChild(c);
      return d;
    }
    var st = document.createElement('div');
    st.className = 'stepper' + (state[r.key] ? ' is-on' : '');
    function button(sign, word, by, off) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = sign;
      b.setAttribute('aria-label', r.label + ': ' + word);
      b.setAttribute('data-fkey', r.key + ':' + by);
      b.disabled = off;
      b.addEventListener('click', function () { state[r.key] = Math.max(0, Math.min(r.max, state[r.key] + by)); render(); });
      return b;
    }
    var out = document.createElement('output');
    out.textContent = kd(state[r.key]);
    st.append(button('+', 'زیاتر', 1, state[r.key] >= r.max), out, button('−', 'کەمتر', -1, state[r.key] <= 0));
    d.appendChild(st);
    return d;
  }

  function field(label, key, placeholder) {
    var l = document.createElement('label');
    l.textContent = label;
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.inputMode = 'decimal';
    inp.autocomplete = 'off';
    inp.placeholder = placeholder || '٠';
    inp.value = state[key];
    inp.setAttribute('data-fkey', 'money:' + key);
    inp.addEventListener('input', function () { state[key] = inp.value; if (key === 'bequest') askConsent(); renderResult(); saveUrl(); });
    l.appendChild(inp);
    return l;
  }

  var askConsent = function () {};
  function moneyBox() {
    var wrap = document.createElement('div');
    var g = document.createElement('div');
    g.className = 'money';
    g.append(
      field('هەموو ماڵ و سامانەکە', 'estate', 'بۆ نموونە ١٢٠٠٠٠٠٠٠'),
      field('خەرجیی کفن و ناشتن', 'funeral'),
      field('قەرزەکان', 'debts'),
      field('وەسیەت (بۆ کەسێک کە میراتگر نییە)', 'bequest')
    );
    wrap.appendChild(g);
    var c = document.createElement('label');
    c.className = 'check';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state.consent;
    cb.addEventListener('change', function () { state.consent = cb.checked; renderResult(); saveUrl(); });
    c.append(cb, document.createTextNode('میراتگرەکان ڕازین وەسیەت لە سێ یەک زیاتر بێت'));
    askConsent = function () { c.hidden = !parseNum(state.bequest); }; // asked only where there is a bequest
    askConsent();
    wrap.appendChild(c);
    return wrap;
  }

  function nextIndex(i) {
    var j = i + 1;
    while (j < STEPS.length && !rel(STEPS[j])) j++;
    return j;
  }

  function advance(i) {
    var j = nextIndex(i);
    if (j >= STEPS.length) { finish(); return; }
    revealed = open = j;
    listed = false;
    render();
    showStep();
  }

  function finish() {
    revealed = STEPS.length - 1;
    showResult = true;
    open = -1;
    listed = false;
    render();
    scrollToResult();
  }

  // Brings the step being asked into view and puts the focus on its first control.
  function showStep() {
    var li = wiz.querySelector('.now');
    if (!li) return;
    var r = li.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 70) li.scrollIntoView({ behavior: 'smooth', block: r.height > window.innerHeight - 90 ? 'start' : 'nearest' });
    var first = li.querySelector('button, input');
    if (first) first.focus({ preventScroll: true });
  }

  function scrollToResult() {
    if (!resBox.hidden) resBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- explanations ----------
  var Q = {
    n12h: ['وَلَكُمْ نِصْفُ مَا تَرَكَ أَزْوَاجُكُمْ إِن لَّمْ يَكُن لَّهُنَّ وَلَدٌ', 'النساء: ١٢'],
    n12q: ['فَإِن كَانَ لَهُنَّ وَلَدٌ فَلَكُمُ الرُّبُعُ مِمَّا تَرَكْنَ', 'النساء: ١٢'],
    n12wq: ['وَلَهُنَّ الرُّبُعُ مِمَّا تَرَكْتُمْ إِن لَّمْ يَكُن لَّكُمْ وَلَدٌ', 'النساء: ١٢'],
    n12we: ['فَإِن كَانَ لَكُمْ وَلَدٌ فَلَهُنَّ الثُّمُنُ مِمَّا تَرَكْتُم', 'النساء: ١٢'],
    n11p: ['وَلِأَبَوَيْهِ لِكُلِّ وَاحِدٍ مِّنْهُمَا السُّدُسُ مِمَّا تَرَكَ إِن كَانَ لَهُ وَلَدٌ', 'النساء: ١١'],
    n11m3: ['فَإِن لَّمْ يَكُن لَّهُ وَلَدٌ وَوَرِثَهُ أَبَوَاهُ فَلِأُمِّهِ الثُّلُثُ', 'النساء: ١١'],
    n11sib: ['فَإِن كَانَ لَهُ إِخْوَةٌ فَلِأُمِّهِ السُّدُسُ', 'النساء: ١١'],
    n11c: ['لِلذَّكَرِ مِثْلُ حَظِّ الْأُنثَيَيْنِ', 'النساء: ١١'],
    n11d2: ['فَإِن كُنَّ نِسَاءً فَوْقَ اثْنَتَيْنِ فَلَهُنَّ ثُلُثَا مَا تَرَكَ', 'النساء: ١١'],
    n11d1: ['وَإِن كَانَتْ وَاحِدَةً فَلَهَا النِّصْفُ', 'النساء: ١١'],
    n12u: ['وَلَهُ أَخٌ أَوْ أُخْتٌ فَلِكُلِّ وَاحِدٍ مِّنْهُمَا السُّدُسُ ۚ فَإِن كَانُوا أَكْثَرَ مِن ذَٰلِكَ فَهُمْ شُرَكَاءُ فِي الثُّلُثِ', 'النساء: ١٢'],
    n176s1: ['إِنِ امْرُؤٌ هَلَكَ لَيْسَ لَهُ وَلَدٌ وَلَهُ أُخْتٌ فَلَهَا نِصْفُ مَا تَرَكَ', 'النساء: ١٧٦'],
    n176s2: ['فَإِن كَانَتَا اثْنَتَيْنِ فَلَهُمَا الثُّلُثَانِ مِمَّا تَرَكَ', 'النساء: ١٧٦'],
    n176m: ['وَإِن كَانُوا إِخْوَةً رِّجَالًا وَنِسَاءً فَلِلذَّكَرِ مِثْلُ حَظِّ الْأُنثَيَيْنِ', 'النساء: ١٧٦'],
    n176b: ['وَهُوَ يَرِثُهَا إِن لَّمْ يَكُن لَّهَا وَلَدٌ', 'النساء: ١٧٦'],
    asaba: ['أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا، فَمَا بَقِيَ فَهُوَ لِأَوْلَى رَجُلٍ ذَكَرٍ', 'بوخاری ٦٧٣٢، موسلیم ١٦١٥'],
    ibnMasud: ['لِلِابْنَةِ النِّصْفُ، وَلِابْنَةِ ابْنٍ السُّدُسُ تَكْمِلَةَ الثُّلُثَيْنِ، وَمَا بَقِيَ فَلِلْأُخْتِ', 'بوخاری ٦٧٣٦، حوکمی ئیبن مەسعود بە بڕیاری پێغەمبەر (د.خ)']
  };
  function quote(k) { return '<span lang="ar" class="ar-inline">«' + Q[k][0] + '»</span> [' + Q[k][1] + ']'; }

  // Each rule: the reason in words, and its evidence.
  var RULE = {
    husbandHalf: function () { return ['مێرد نیوە دەبات، چونکە مردووەکە منداڵی (یان نەوەی کوڕی) نییە.', quote('n12h')]; },
    husbandQuarter: function () { return ['مێرد چارەک دەبات، چونکە مردووەکە منداڵی (یان نەوەی کوڕی) هەیە.', quote('n12q')]; },
    wifeQuarter: function (h) { return [(h.count > 1 ? 'ژنەکان چارەک دەبەن و یەکسان دابەشی دەکەن' : 'ژن چارەک دەبات') + '، چونکە مردووەکە منداڵی نییە.', quote('n12wq')]; },
    wifeEighth: function (h) { return [(h.count > 1 ? 'ژنەکان یەک لەسەر هەشت دەبەن و یەکسان دابەشی دەکەن' : 'ژن یەک لەسەر هەشت دەبات') + '، چونکە مردووەکە منداڵی هەیە.', quote('n12we')]; },
    motherSixthDesc: function () { return ['دایک شەش یەک دەبات، چونکە مردووەکە منداڵی (یان نەوەی کوڕی) هەیە.', quote('n11p')]; },
    motherSixthSiblings: function () { return ['دایک شەش یەک دەبات، چونکە مردووەکە دوو خوشک و برا یان زیاتری هەیە، ئەگەر خۆشیان بێبەش بن. زۆرینە دوو بە بەس دەزانن؛ ئیبن عەبباس سێی دەویست.', quote('n11sib')]; },
    motherThird: function () { return ['دایک سێ یەک دەبات: منداڵ نییە و دوو خوشک و برا نییە.', quote('n11m3')]; },
    umariyya: function () { return ['دایک سێ یەکی ئەو پاشماوەیە دەبات کە دوای بەشی هاوسەر دەمێنێتەوە، نەک سێ یەکی هەمووی (یەکێک لە «عومەرییەتان»)، بۆ ئەوەی بەشی باوک وەک ئایەتەکە دوو هێندەی بەشی دایک بێت. بڕیاری عومەر بوو و زەید و ئیبن مەسعود و چوار مەزهەبەکە پەسەندیان کرد؛ ئیبن عەبباس سێ یەکی هەمووی پێ دەدا. <a href="/inheritance/special/#umariyya">زیاتر</a>', quote('n11m3') + '؛ البيهقي، «السنن الكبرى»، کتێبی الفرائض']; },
    grandmotherSixth: function () { return ['داپیرە شەش یەک دەبات.', 'پێغەمبەر (د.خ) شەش یەکی دایە داپیرە، بە شایەتیی موغیرە و محەمەد کوڕی مەسلەمە لای ئەبووبەکر (ئەبوو داود ٢٨٩٤، تیرمیزی ٢١٠٠، ئیبن ماجە ٢٧٢٤)']; },
    grandmothersShare: function () { return ['دوو داپیرە شەش یەک بە یەکسانی دابەش دەکەن.', 'ئەبوو داود ٢٨٩٤، تیرمیزی ٢١٠٠ (عومەر شەش یەکەکەی لە نێوان دوو داپیرەدا دابەش کرد)']; },
    fatherSixthSon: function () { return ['باوک شەش یەک دەبات، چونکە مردووەکە کوڕ (یان کوڕی کوڕ)ی هەیە و پاشماوە بۆ ئەوە.', quote('n11p')]; },
    fatherSixthAndRest: function () { return ['باوک شەش یەک بە فەرز دەبات و پاشماوەش بە عەسەبە، چونکە مردووەکە تەنیا کچی هەیە و کوڕی نییە.', quote('n11p') + '؛ ' + quote('asaba')]; },
    fatherRest: function () { return ['باوک هەموو پاشماوە دەبات (عەسەبە)، چونکە مردووەکە منداڵی نییە.', quote('n11m3') + ' (واتە پاشماوە بۆ باوکە)؛ ' + quote('asaba')]; },
    grandfatherSixthSon: function () { return ['باپیر لە جێگەی باوکدا شەش یەک دەبات، چونکە کوڕ (یان کوڕی کوڕ) هەیە.', 'ئەبووبەکر باپیری لە جێگەی باوک دانا (بوخاری ٦٧٣٨)؛ ' + quote('n11p')]; },
    grandfatherSixthAndRest: function () { return ['باپیر لە جێگەی باوکدا شەش یەک دەبات و پاشماوەش، چونکە تەنیا کچ هەیە.', 'بوخاری ٦٧٣٨؛ ' + quote('asaba')]; },
    grandfatherRest: function () { return ['باپیر لە جێگەی باوکدا هەموو پاشماوە دەبات.', 'بوخاری ٦٧٣٨؛ ' + quote('asaba')]; },
    daughterHalf: function () { return ['کچ نیوە دەبات، چونکە تەنیا یەک کچە و کوڕ نییە.', quote('n11d1')]; },
    daughtersTwoThirds: function () { return ['کچەکان دوو لەسەر سێ دەبەن و یەکسان دابەشی دەکەن، چونکە دوو کچ یان زیاترن و کوڕ نییە.', quote('n11d2') + '؛ پێغەمبەر (د.خ) دوو لەسەر سێی دایە دوو کچەکەی سەعد کوڕی ڕەبیع (ئەبوو داود ٢٨٩١، تیرمیزی ٢٠٩٢)']; },
    daughterWithSon: function () { return ['کچ لەگەڵ کوڕ عەسەبەیە: پاشماوە لە نێوانیاندا دابەش دەکرێت و بەشی کوڕ دوو هێندەی کچە. <a href="/disputes/inheritance/">بۆچی؟</a>', quote('n11c')]; },
    sonRest: function () { return ['کوڕ عەسەبەیە: هەرچی دوای بەشە دیاریکراوەکان بمێنێتەوە دەیبات (لەگەڵ کچ، دوو بە یەک).', quote('n11c') + '؛ ' + quote('asaba')]; },
    sonSonRest: function () { return ['کوڕی کوڕ کە کوڕ نەبێت جێگەی کوڕ دەگرێتەوە و پاشماوە دەبات.', 'زەید کوڕی سابت: منداڵی کوڕ لە نەبوونی کوڕدا وەک منداڵی خۆیەتی (بوخاری، کتێبی الفرائض، بابی میراتی کوڕی کوڕ)']; },
    sonDaughterHalf: function () { return ['کچی کوڕ کە کچ و کوڕ نەبێت جێگەی کچ دەگرێتەوە و نیوە دەبات.', quote('n11d1') + '؛ وتەی زەید کوڕی سابت (بوخاری، کتێبی الفرائض)']; },
    sonDaughtersTwoThirds: function () { return ['کچانی کوڕ کە کچ و کوڕ نەبێت جێگەی کچان دەگرنەوە و دوو لەسەر سێ دەبەن.', quote('n11d2') + '؛ وتەی زەید کوڕی سابت (بوخاری، کتێبی الفرائض)']; },
    sonDaughterSixth: function () { return ['کچی کوڕ شەش یەک دەبات بۆ تەواوکردنی دوو لەسەر سێ، چونکە یەک کچی مردووەکە نیوەی بردووە.', quote('ibnMasud')]; },
    sonDaughterWithSonSon: function () { return ['کچی کوڕ لەگەڵ کوڕی کوڕ عەسەبەیە (دوو بە یەک).', quote('n11c')]; },
    fullSisterHalf: function () { return ['خوشکی دایک و باوکی نیوە دەبات: مردووەکە «کەلالە»یە (منداڵ و باوکی نییە) و ئەو تەنیا یەک خوشکە.', quote('n176s1')]; },
    fullSistersTwoThirds: function () { return ['خوشکانی دایک و باوکی دوو لەسەر سێ دەبەن و یەکسان دابەشی دەکەن.', quote('n176s2')]; },
    fullSisterWithBrother: function () { return ['خوشکی دایک و باوکی لەگەڵ برای دایک و باوکی عەسەبەیە (دوو بە یەک).', quote('n176m')]; },
    fullSisterWithDaughters: function () { return ['خوشکی دایک و باوکی لەگەڵ کچ (یان کچی کوڕ) دەبێتە عەسەبە و پاشماوە دەبات. ئیبن عەبباس ڕازی نەبوو؛ لە فیقهی جەعفەریدا خوشک لەگەڵ کچ میرات نابات.', quote('ibnMasud')]; },
    fullBrotherRest: function () { return ['برای دایک و باوکی عەسەبەیە و پاشماوە دەبات.', quote('n176b') + '؛ ' + quote('asaba')]; },
    paternalSisterHalf: function () { return ['خوشکی باوکی کە خوشک و برای دایک و باوکی نەبێت نیوە دەبات.', quote('n176s1')]; },
    paternalSistersTwoThirds: function () { return ['خوشکانی باوکی کە خوشک و برای دایک و باوکی نەبێت دوو لەسەر سێ دەبەن.', quote('n176s2')]; },
    paternalSisterSixth: function () { return ['خوشکی باوکی شەش یەک دەبات بۆ تەواوکردنی دوو لەسەر سێ لەگەڵ یەک خوشکی دایک و باوکی.', 'ئیجماع، وەک کچی کوڕ لەگەڵ کچ: ' + quote('ibnMasud')]; },
    paternalSisterWithBrother: function () { return ['خوشکی باوکی لەگەڵ برای باوکی عەسەبەیە (دوو بە یەک).', quote('n176m')]; },
    paternalSisterWithDaughters: function () { return ['خوشکی باوکی لەگەڵ کچ دەبێتە عەسەبە و پاشماوە دەبات.', quote('ibnMasud')]; },
    paternalBrotherRest: function () { return ['برای باوکی کە برای دایک و باوکی نەبێت عەسەبەیە و پاشماوە دەبات.', quote('asaba')]; },
    uterineSixth: function () { return ['خوشک یان برای دایکی کە تەنیا یەک بێت شەش یەک دەبات.', quote('n12u') + '؛ سەعد کوڕی ئەبی وەققاس ئایەتەکەی بەم شێوەیە خوێندووەتەوە: «وَلَهُ أَخٌ أَوْ أُخْتٌ مِنْ أُمٍّ»']; },
    uterineThird: function () { return ['خوشک و برا دایکییەکان کە دوو یان زیاتر بن سێ یەک دەبەن و یەکسان دابەشی دەکەن، نێر و مێ وەک یەک.', quote('n12u')]; },
    agnateRest: function (h) { return [NAME[h.key] + ' نزیکترین خزمی نێری لایەنی باوکە کە ماوە، بۆیە پاشماوە دەبات.', quote('asaba')]; },
    mushtaraka: function () { return ['«موشتەرەکە»: بەشە دیاریکراوەکان هەموو میراتەکەیان برد و برای دایک و باوکی بێبەش دەبوو، بەڵام لای مالیکی و شافیعی لەگەڵ خوشک و برا دایکییەکان لە سێ یەکەکەدا بەشدار دەبێت، یەکسان سەر بە سەر، چونکە ئەویش کوڕی هەمان دایکە. <a href="/inheritance/special/#mushtaraka">زیاتر</a>', 'بڕیاری دووەمی عومەر، کە عوسمان و زەیدیش پێی ڕازی بوون (البيهقي، «السنن الكبرى»)']; },
    grandfather_muqasama: function () { return ['باپیر لەگەڵ خوشک و براکان وەک برایەک بەشدار دەبێت (موقاسەمە)، چونکە ئەمە لە سێ یەک و شەش یەک باشترە بۆی.', 'ڕێبازی زەید کوڕی سابت: مالیکی، شافیعی، حەنبەلی و ئەبوو یووسف و محەمەدی شەیبانی']; },
    grandfather_thirdOfAll: function () { return ['باپیر سێ یەکی هەمووی دەبات، چونکە لە بەشداریکردن لەگەڵ خوشک و براکان باشترە بۆی.', 'ڕێبازی زەید کوڕی سابت']; },
    grandfather_thirdOfRest: function () { return ['باپیر سێ یەکی پاشماوە دەبات، چونکە لەو سێ ڕێگایە باشترینە بۆی: بەشداریکردن، سێ یەکی پاشماوە یان شەش یەکی هەمووی.', 'ڕێبازی زەید کوڕی سابت']; },
    grandfather_sixth: function () { return ['باپیر شەش یەکی هەمووی دەبات، چونکە لەو سێ ڕێگایە باشترینە بۆی.', 'ڕێبازی زەید کوڕی سابت']; },
    grandfatherSixthOnly: function () { return ['دوای بەشەکان شەش یەک یان کەمتر مایەوە: باپیر شەش یەکی خۆی دەبات (ئەگەر پێویست بێت بە عەول) و هیچ بۆ خوشک و براکان نامێنێتەوە.', 'ڕێبازی زەید کوڕی سابت']; },
    grandfatherAkdariyya: function () { return ['«ئەکدەرییە»: باپیر شەش یەک و خوشک نیوە بەشیان بۆ دانرا و مەسەلەکە بە عەول گەیشتە ٩؛ پاشان بەشی هەردووکیان (٤) کۆ کرایەوە و بە دوو بە یەک دابەش کرا، لە ٢٧. <a href="/inheritance/special/#akdariyya">زیاتر</a>', 'زەید کوڕی سابت؛ مالیکی، شافیعی و حەنبەلی']; },
    sisterAkdariyya: function () { return ['«ئەکدەرییە»: نیوەی خوشک لەگەڵ شەش یەکی باپیر کۆ کرایەوە و بە دوو بە یەک دابەش کرا.', 'زەید کوڕی سابت؛ مالیکی، شافیعی و حەنبەلی']; },
    fullBrotherWithGrandfather: function () { return ['برای دایک و باوکی لەگەڵ باپیر بەشدار دەبێت و دوای بەشی باپیر پاشماوە دەبات.', 'ڕێبازی زەید کوڕی سابت']; },
    fullSisterWithGrandfather: function () { return ['خوشکی دایک و باوکی لەگەڵ براکەی پاشماوە دەبات (دوو بە یەک).', quote('n176m')]; },
    fullSisterMuadda: function () { return ['خوشکی دایک و باوکی خوشک و برا باوکییەکانی لەگەڵ باپیر ژمارد (موعادە) و پاشان تا بەشی تەواوی خۆی (نیوە یان دوو لەسەر سێ) وەرگرتەوە.', 'ڕێبازی زەید کوڕی سابت']; },
    paternalAfterMuadda: function () { return ['ئەوەی دوای تەواوبوونی بەشی خوشکی دایک و باوکی مایەوە بۆ خوشک و برا باوکییەکانە.', 'ڕێبازی زەید کوڕی سابت («العشرية» و «العشرينية»)']; },
    siblingWithGrandfather: function () { return ['لەگەڵ باپیر پاشماوە دابەش دەکەن، نێر دوو هێندەی مێ.', 'ڕێبازی زەید کوڕی سابت']; },
    // excluded or left nothing
    nearer: function (h) { return [NAME[h.key] + ' بێبەشە، چونکە ' + NAME[h.by[0]] + ' لە هەمان ڕێگادا نزیکترە.', 'نزیکتر دوورتر بێبەش دەکات؛ ' + quote('asaba')]; },
    twoThirdsTaken: function () { return ['کچی کوڕ بێبەشە: کچەکان دوو لەسەر سێیان تەواو بردووە و کوڕی کوڕ نییە تا لەگەڵیدا عەسەبە بێت.', 'ئیجماع؛ بڕوانە ' + quote('ibnMasud')]; },
    mother: function (h) { return [NAME[h.key] + ' بێبەشە، چونکە دایک لە ژیاندایە.', 'ئیجماع (ئیبن موندیر، «الإجماع»)']; },
    fatherBlocksHisMother: function () { return ['دایکی باوک بێبەشە چونکە باوک لە ژیاندایە (حەنەفی، مالیکی، شافیعی). لای حەنبەلی لەگەڵ کوڕەکەی میرات دەبات.', 'بەڵگەی حەنبەلی: «أَوَّلُ جَدَّةٍ أَطْعَمَهَا رَسُولُ اللَّهِ ﷺ السُّدُسَ أُمُّ أَبٍ مَعَ ابْنِهَا» (تیرمیزی ٢١٠٢، سەنەدەکەی لاوازە)']; },
    agnateBlock: function (h) { return [NAME[h.key] + ' بێبەشە، چونکە ' + NAME[h.by[0]] + ' لە ژیاندایە: کوڕ، کوڕی کوڕ و باوک هەموو خوشک و براکان بێبەش دەکەن.', 'خوشک و برا تەنیا لە «کەلالە»دا میرات دەبەن: ' + quote('n176s1') + '؛ باوکیش بە ئیجماع']; },
    grandfatherHanafi: function (h) { return [NAME[h.key] + ' بێبەشە: لای ئەبوو حەنیفە باپیر وەک باوک خوشک و براکان بێبەش دەکات. سێ مەزهەبەکەی تر وا نین؛ بڕوانە بەراوردەکە لە خوارەوە.', 'ڕای ئەبووبەکر و ئیبن عەبباس (بوخاری ٦٧٣٨)']; },
    fullBrother: function (h) { return [NAME[h.key] + ' بێبەشە، چونکە برای دایک و باوکی بە دوو لایەن خزمە و بەهێزترە.', '«أَعْيَانُ بَنِي الْأُمِّ يَتَوَارَثُونَ دُونَ بَنِي الْعَلَّاتِ» (تیرمیزی ٢٠٩٤، ئیبن ماجە ٢٧١٥؛ سەنەدەکەی لاوازە بەڵام زانایان لەسەری کۆکن)']; },
    sisterWithDaughters: function (h) { return [NAME[h.key] + ' بێبەشە: خوشکی دایک و باوکی لەگەڵ کچ بووە بە عەسەبە و جێگەی برای دایک و باوکی گرتووەتەوە.', quote('ibnMasud')]; },
    twoThirdsTakenSisters: function () { return ['خوشکی باوکی بێبەشە: خوشکانی دایک و باوکی دوو لەسەر سێیان بردووە و برای باوکی نییە تا لەگەڵیدا عەسەبە بێت.', 'ئیجماع']; },
    uterineBlock: function (h) { return [NAME[h.key] + ' بێبەشە، چونکە ' + NAME[h.by[0]] + ' لە ژیاندایە: خوشک و برای دایکی تەنیا لە «کەلالە»دا میرات دەبەن.', quote('n12u') + ' (ئایەتەکە لەبارەی کەلالەوەیە)؛ ئیجماع']; },
    agnateOrder: function (h) { return [NAME[h.key] + ' بێبەشە، چونکە ' + NAME[h.by[0]] + ' لە ڕیزی عەسەبەدا نزیکترە (لایەن، پاشان پلە، پاشان بەهێزیی خزمایەتی).', quote('asaba')]; },
    muadda: function (h) { return [NAME[h.key] + ' لەگەڵ باپیر ژمێردرا (موعادە) بەڵام برای دایک و باوکی بەشەکەی وەرگرتەوە.', 'ڕێبازی زەید کوڕی سابت']; },
    nothingLeft: function (h) { return [NAME[h.key] + ' هیچی بۆ نەماوە: بەشە دیاریکراوەکان هەموو میراتەکەیان برد.', 'عەسەبە تەنیا ئەوە دەبات کە دەمێنێتەوە: ' + quote('asaba')]; },
    siblingsNothingWithGrandfather: function (h) { return [NAME[h.key] + ' هیچی بۆ نەماوە: دوای بەشەکان تەنیا شەش یەک یان کەمتر مایەوە و ئەوە بەشی باپیرە.', 'ڕێبازی زەید کوڕی سابت']; },
    muaddaNothingLeft: function (h) { return [NAME[h.key] + ' هیچی بۆ نەماوە: خوشکی دایک و باوکی تا بەشی خۆی بردی و هیچ نەما.', 'ڕێبازی زەید کوڕی سابت']; }
  };


  function inputs() {
    var o = {};
    E.KEYS.forEach(function (k) { o[k] = state[k]; });
    if (state.deceased === 'f') o.wife = 0; else o.husband = 0;
    return o;
  }

  function noteHtml(n, r) {
    var d = n.data || {};
    switch (n.code) {
      case 'awl': return ['عەول', 'کۆی بەشە دیاریکراوەکان لە هەموو میراتەکە زیاتر بوو، بۆیە بنەمای مەسەلەکە لە ' + kd(d.asl) + ' بۆ ' + kd(d.to) + ' بەرز کرایەوە و هەموو بەشەکان بە هەمان ڕێژە کەم بوونەوە. یەکەم کەس کە عەولی کرد عومەر بوو بە ڕاوێژی هاوەڵان؛ ئیبن عەبباس دژی بوو. لە فیقهی جەعفەریدا عەول نییە و کەمییەکە لە بەشی کچ یان خوشک دەبڕدرێت. <a href="/inheritance/special/#awl">زیاتر</a>'];
      case 'radd': return ['ڕەد', 'دوای بەشە دیاریکراوەکان شتێک مایەوە و عەسەبە نییە، بۆیە پاشماوە بە ڕێژەی بەشەکانیان گەڕێندرایەوە بۆ خاوەن بەشەکان' + (d.spouse ? '، جگە لە ' + (d.spouse === 'husband' ? 'مێرد' : 'ژن') + ' کە ڕەدی بۆ نییە' : '') + '. ئەمە ڕای حەنەفی و حەنبەلییە و زانایانی دواتری مالیکی و شافیعیش کاتێک بەیتولمالێکی ڕێکوپێک نەبێت فەتوایان پێ داوە؛ ڕای کۆنی مالیک و شافیعی ئەوە بوو کە پاشماوە بۆ بەیتولمالە. <a href="/inheritance/special/#radd">زیاتر</a>'];
      case 'restSpouseOnly': return ['پاشماوەی بێ خاوەن', 'تەنیا هاوسەر ماوە. پاشماوە بۆ خزمانی دوورە (ذوو الأرحام: منداڵی کچ، منداڵی خوشک، خاڵ، پوور…) ئەگەر هەبن، ئەگەرنا بۆ بەیتولمال. زانایانی دواتری حەنەفی و شافیعی و زۆربەی یاسا نوێیەکان کاتێک کەس نەبێت دەیگەڕێننەوە بۆ هاوسەر. لای جەعفەری مێرد هەمووی دەبات، ژن نا. <a href="/inheritance/special/#arham">زیاتر</a>'];
      case 'restNoHeirs': return ['هیچ میراتگرێک نییە', 'هیچ خاوەن بەش یان عەسەبەیەک نییە: میراتەکە بۆ خزمانی دوورە (ذوو الأرحام) ئەگەر هەبن، ئەگەرنا بۆ بەیتولمال. <a href="/inheritance/special/#arham">زیاتر</a>'];
      case 'umariyya': return ['عومەرییە', 'هاوسەر و دایک و باوک بە تەنیا: دایک سێ یەکی پاشماوە دەبات نەک سێ یەکی هەمووی. <a href="/inheritance/special/#umariyya">زیاتر</a>'];
      case 'umariyyaGrandfather': return ['باپیر لە جێگەی باوک', 'لێرەدا باپیر لە جێگەی باوکە، بۆیە ئەمە «عومەرییە» نییە و دایک سێ یەکی هەمووی دەبات (چوار مەزهەبەکە؛ ئەبوو یووسف جیاوازە).'];
      case 'mushtaraka': return ['موشتەرەکە', d.shared ? 'براکانی دایک و باوکی لەگەڵ خوشک و برا دایکییەکان لە سێ یەکەکەدا بەشدار کران (مالیکی و شافیعی). <a href="/inheritance/special/#mushtaraka">زیاتر</a>' : 'ئەمە «موشتەرەکە»یە: لای حەنەفی و حەنبەلی برای دایک و باوکی هیچی بۆ نامێنێتەوە؛ لای مالیکی و شافیعی لەگەڵ خوشک و برا دایکییەکان بەشدار دەبێت. <a href="/inheritance/special/#mushtaraka">زیاتر</a>'];
      case 'akdariyya': return ['ئەکدەرییە', 'حاڵەتێکی ناسراو: مێرد، دایک، باپیر و خوشکێک. <a href="/inheritance/special/#akdariyya">زیاتر</a>'];
      case 'grandfatherSiblings': {
        var m = { muqasama: 'بەشداریکردن وەک برایەک', thirdOfAll: 'سێ یەکی هەمووی', thirdOfRest: 'سێ یەکی پاشماوە', sixth: 'شەش یەکی هەمووی' }[d.method];
        var opts = (d.options || []).map(function (o) {
          return ({ muqasama: 'بەشداریکردن', thirdOfAll: 'سێ یەکی هەمووی', thirdOfRest: 'سێ یەکی پاشماوە', sixth: 'شەش یەک' })[o.m] + ' = ' + frac(o.v);
        }).join('، ');
        return ['باپیر و خوشک و برا', 'بەپێی ڕێبازی زەید کوڕی سابت باپیر باشترینی ئەم ڕێگایانە دەبات' + (opts ? ' (' + opts + ')' : '') + ': ' + m + '. لای ئەبوو حەنیفە باپیر خوشک و براکان بێبەش دەکات. <a href="/inheritance/special/#grandfather">زیاتر</a>'];
      }
      case 'muadda': return ['موعادە', 'خوشک و برای دایک و باوکی خوشک و برا باوکییەکانیان لەگەڵ باپیر ژمارد تا بەشی باپیر کەم بێتەوە، پاشان بەشەکەیان وەرگرتەوە.'];
      case 'grandfatherHanafi': return ['حەنەفی: باپیر وەک باوک', 'لەم مەزهەبەدا باپیر هەموو خوشک و براکان بێبەش دەکات؛ لە سێ مەزهەبەکەی تردا لەگەڵیان بەشدار دەبێت.'];
      case 'takmila': return ['تەواوکردنی دوو لەسەر سێ', 'کچی کوڕ شەش یەک دەبات بۆ ئەوەی بەشی کچان بگاتە دوو لەسەر سێ (بوخاری ٦٧٣٦).'];
      case 'takmilaSisters': return ['تەواوکردنی دوو لەسەر سێ', 'خوشکی باوکی شەش یەک دەبات بۆ ئەوەی بەشی خوشکان بگاتە دوو لەسەر سێ.'];
      case 'sisterWithDaughters': return ['خوشک لەگەڵ کچ', 'خوشک لەگەڵ کچ عەسەبەیە (بوخاری ٦٧٣٦). لە فیقهی جەعفەریدا خوشک لەگەڵ کچ میرات نابات.'];
      case 'gmFWithFather': return ['حەنبەلی: دایکی باوک لەگەڵ باوک', 'لەم مەزهەبەدا دایکی باوک لەگەڵ کوڕەکەی (باوکی مردووەکە) میرات دەبات.'];
    }
    return null;
  }

  // What Jaʿfarī law would do differently here, in words (it is a different system; not computed).
  function jafariNotes(r) {
    var I = r.input;
    var by = {};
    r.heirs.forEach(function (h) { by[h.key] = h; });
    function gets(k) { return by[k] && by[k].kind !== 'out' && by[k].share.n > 0; }
    var class1 = I.son + I.daughter + I.sonSon + I.sonDaughter + I.father + I.mother > 0;
    var out = [];
    if (class1 && ['grandfather', 'gmM', 'gmF', 'fB', 'fS', 'pB', 'pS', 'uB', 'uS', 'fN', 'pN', 'fU', 'pU', 'fC', 'pC'].some(gets)) {
      out.push('میراتگران سێ پلەن: (١) دایک و باوک و منداڵ و نەوەکان؛ (٢) باپیر و داپیرەکان و خوشک و براکان و منداڵیان؛ (٣) مام و پوور و خاڵ و منداڵیان. تا کەسێک لە پلەی یەکەم هەبێت، کەس لە پلەی دووەم و سێیەم میرات نابات؛ بۆیە لێرەدا ئەوانەی پلەی دووەم و سێیەم هیچ نابەن.');
    }
    if ((I.daughter || I.sonDaughter || I.fS || I.pS) && ['fB', 'fS', 'pB', 'pS', 'fN', 'pN', 'fU', 'pU', 'fC', 'pC'].some(function (k) { return gets(k) && by[k].kind !== 'fard'; })) {
      out.push('تەعسیب نییە: پاشماوە بۆ خزمی نێری دوور ناچێت، بەڵکو دەگەڕێتەوە بۆ خاوەن بەشە نزیکەکان (ڕەد).');
    }
    if (r.notes.some(function (n) { return n.code === 'awl'; })) out.push('عەول نییە: کەمییەکە لە بەشی کچ یان خوشک دەبڕدرێت و بەشی هاوسەر و دایک و باوک کەم ناکرێتەوە.');
    if (r.notes.some(function (n) { return n.code === 'restSpouseOnly'; }) && I.husband) out.push('مێرد کاتێک تەنیا میراتگرە هەموو میراتەکە دەبات.');
    return out;
  }

  // ---------- the result ----------
  function renderResult() {
    if (!showResult) { resBox.hidden = true; return; }
    // the parts the reader has opened stay open when an answer changes the result
    var opened = {};
    resBox.querySelectorAll('details[open][data-k]').forEach(function (d) { opened[d.getAttribute('data-k')] = true; });
    function details(k) { return '<details data-k="' + k + '"' + (opened[k] ? ' open' : '') + '>'; }

    resBox.hidden = false;
    var r;
    var others = {};
    try {
      r = E.compute(inputs(), state.school);
      SCHOOLS.forEach(function (s) { others[s[0]] = E.compute(inputs(), s[0]); });
    } catch (e) { resBox.innerHTML = '<p class="warn">' + esc(e.message) + '</p>'; return; }
    var differs = differences(others);
    var live = r.heirs.filter(function (h) { return h.kind !== 'out' && h.share.n > 0; });
    var ordered = live.concat(r.heirs.filter(function (h) { return live.indexOf(h) < 0; }));
    var html = '<h2 id="result-title" tabindex="-1">بەشی هەر میراتگرێک</h2>';

    if (!r.heirs.length) {
      resBox.innerHTML = html + '<p>هیچ میراتگرێک دیاری نەکراوە. میراتەکە بۆ خزمانی دوورە (ذوو الأرحام) ئەگەر هەبن، ئەگەرنا بۆ بەیتولمال. <a href="/inheritance/special/#arham">زیاتر</a></p>';
      return;
    }

    // the school is a choice only where it changes the answer
    if (differs.length) {
      html += '<p class="help">لەم حاڵەتەدا مەزهەبەکان یەک ئەنجامیان نییە.</p><div class="tabs" role="group" aria-label="مەزهەب">' + SCHOOLS.map(function (s) {
        return '<button type="button" data-school="' + s[0] + '" aria-pressed="' + (state.school === s[0]) + '">' + s[1] + '</button>';
      }).join('') + '</div>';
    } else {
      html += '<p class="help">چوار مەزهەبەکە لەم حاڵەتەدا هەمان ئەنجامیان هەیە.</p>';
    }

    // the money: what is left for the heirs, and how it came to that where something is taken out first
    var est = parseNum(state.estate);
    var net = 0;
    var warn = '';
    if (est > 0) {
      var fun = parseNum(state.funeral), debt = parseNum(state.debts), beq = parseNum(state.bequest);
      var after = est - fun - debt;
      if (after <= 0) {
        warn = '<p class="warn">خەرجی و قەرزەکان هەموو تەرکەکە دەبەن: هیچ بۆ وەسیەت و میرات نامێنێتەوە. قەرز پێش میرات دەدرێتەوە.</p>';
        after = 0;
      }
      var cap = after / 3;
      var beqUsed = beq;
      if (beq > cap && !state.consent) {
        beqUsed = cap;
        warn += '<p class="warn">وەسیەت لە سێ یەکی ئەوەی دوای قەرز دەمێنێتەوە (' + money(cap) + ') زیاترە: تەنیا ئەو سێ یەکە جێبەجێ دەکرێت، مەگەر میراتگرەکان ڕازی بن.</p>';
      }
      if (beqUsed > after) beqUsed = after;
      net = after - beqUsed;
      if (fun || debt || beqUsed) {
        html += '<table class="sum"><tbody>' + [['هەموو ماڵ و سامانەکە', est], ['خەرجیی کفن و ناشتن', -fun], ['قەرزەکان', -debt], ['وەسیەت', -beqUsed], ['بۆ میراتگران', net]]
          .filter(function (x, i) { return x[1] || i === 4; })
          .map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + money(x[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
      }
      html += warn;
    }
    var withMoney = est > 0 && net > 0;
    var rounded = false;
    function amount(f) {
      var v = net * f.n / f.d;
      if (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) rounded = true;
      return money(v);
    }

    function share(h) { return h.kind === 'out' ? 'بێبەش' : h.share.n === 0 ? 'هیچی نەما' : frac(h.share); }

    // the heirs: the share, what each person takes, and the reason with its evidence under the name
    if (withMoney) html += '<div class="heirs__cols" aria-hidden="true"><span>میراتگر</span><span>بەش</span><span>بۆ هەر کەسێک</span></div>';
    html += '<ul class="heirs' + (withMoney ? ' has-money' : '') + '">' + ordered.map(function (h) {
      var out = h.kind === 'out' || h.share.n === 0;
      var line = '<span class="heir__n">' + esc(NAME[h.key]) + (h.count > 1 ? '<small>' + kd(h.count) + ' کەس</small>' : '') + '</span>' +
        '<span class="heir__s">' + share(h) + (h.count > 1 && !out && !withMoney ? '<small>هەر یەکە ' + frac(h.each) + '</small>' : '') + '</span>' +
        (withMoney ? '<span class="heir__m">' + (out ? '' : amount(h.each)) + '</span>' : '');
      var why = RULE[h.rule] ? RULE[h.rule](h) : null;
      return '<li' + (out ? ' class="out"' : ' style="--p:' + (h.share.n / h.share.d * 100).toFixed(2) + '%"') + '>' +
        (why ? details('h:' + h.key) + '<summary>' + line + '</summary><div class="heir__why">' + why[0] + ' <span class="src">' + why[1] + '</span></div></details>'
          : '<div class="heir">' + line + '</div>') + '</li>';
    }).join('') + (r.rest.n ? '<li style="--p:' + (r.rest.n / r.rest.d * 100).toFixed(2) + '%"><div class="heir"><span class="heir__n">پاشماوە<small>خزمانی دوور یان بەیتولمال</small></span><span class="heir__s">' + frac(r.rest) + '</span>' +
      (withMoney ? '<span class="heir__m">' + amount(r.rest) + '</span>' : '') + '</div></li>' : '') + '</ul>';
    if (rounded) html += '<p class="help">بڕەکان نزیک کراونەتەوە.</p>';

    // what is special about this case
    html += r.notes.map(function (n) { return noteHtml(n, r); }).filter(Boolean)
      .map(function (f) { return '<p><strong>' + f[0] + ':</strong> ' + f[1] + '</p>'; }).join('');

    // for those who want more
    html += '<div class="result__more">';
    if (differs.length) {
      html += details('schools') + '<summary>بەراوردی چوار مەزهەبەکە</summary><div class="tbl"><table><thead><tr><th>میراتگر</th>' +
        SCHOOLS.map(function (s) { return '<th class="c">' + s[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
        r.heirs.map(function (h) {
          return '<tr><td>' + (differs.indexOf(h.key) >= 0 ? '<b>' + esc(NAME[h.key]) + '</b>' : esc(NAME[h.key])) + '</td>' + SCHOOLS.map(function (s) {
            var x = others[s[0]].heirs.filter(function (y) { return y.key === h.key; })[0];
            return '<td class="c">' + (x ? share(x) : 'بێبەش') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div></details>';
    }
    var jn = jafariNotes(r);
    if (jn.length) {
      html += details('jafari') + '<summary>لە فیقهی جەعفەریدا جیاوازە</summary><div><ul>' + jn.map(function (t) { return '<li>' + t + '</li>'; }).join('') +
        '</ul><a href="/inheritance/special/#jafari">زیاتر لەبارەی فیقهی جەعفەری</a></div></details>';
    }
    // the masʾala, the classical way; nothing to work out if one heir takes it all
    if (r.base > 1) html += details('masala') + '<summary>مەسەلەکە بە ڕێگای زانایانی فەرائیز</summary><div>' +
      (r.asl && r.asl > 1 ? 'بنەمای مەسەلە (ئەسڵ) ' + kd(r.asl) + (r.awlTo ? '، بە عەول بەرز بووەوە بۆ ' + kd(r.awlTo) : '') +
        (r.base > 1 && r.base !== r.asl && r.base !== r.awlTo ? '، بنەمای کۆتایی (تەصحیح) ' + kd(r.base) : '') + '. ' : '') +
      'میراتەکە دەکرێتە ' + kd(r.base) + ' بەش: ' + live.map(function (h) {
        var n = h.share.n * (r.base / h.share.d);
        return esc(NAME[h.key]) + ' ' + kd(n) + (h.count > 1 ? ' (هەر یەکە ' + kd(n / h.count) + ')' : '');
      }).join('، ') + (r.rest.n ? '، پاشماوە ' + kd(r.rest.n * (r.base / r.rest.d)) : '') + '.</div></details>';
    html += '</div>';

    html += '<div class="acts"><button type="button" class="act" data-act="link">لەبەرگرتنەوەی بەستەر</button><button type="button" class="act" data-act="print">چاپکردن</button><button type="button" class="act" data-act="reset">حاڵەتێکی نوێ</button></div>';
    html += '<p class="caveat"><b>ئاگاداری:</b> ئەمە ڕێنماییە، نەک فەتوا یان بڕیاری دادگا. بۆ دابەشکردنی ڕاستەقینە پرسیار بە زانایەکی شارەزا و دادگای باری کەسێتیی وڵاتەکەت بکە، بە تایبەتی ئەگەر یەکێک لە <a href="#limits">ئەو حاڵەتانەی ژمێرەرەکە نایانژمێرێت</a> لە ئارادا بێت.</p>';

    resBox.innerHTML = html;
    wireResult();
  }

  function differences(all) {
    var keys = {};
    SCHOOLS.forEach(function (s) { all[s[0]].heirs.forEach(function (h) { keys[h.key] = true; }); });
    return Object.keys(keys).filter(function (k) {
      var vals = SCHOOLS.map(function (s) {
        var h = all[s[0]].heirs.filter(function (x) { return x.key === k; })[0];
        return h ? (h.kind === 'out' ? 'out' : h.share.n + '/' + h.share.d) : '-';
      });
      return vals.some(function (v) { return v !== vals[0]; });
    });
  }

  function wireResult() {
    resBox.querySelectorAll('[data-school]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.school = b.getAttribute('data-school');
        renderResult();
        saveUrl();
        var on = resBox.querySelector('[data-school][aria-pressed="true"]');
        if (on) on.focus({ preventScroll: true });
      });
    });
    var link = resBox.querySelector('[data-act="link"]');
    if (link) link.addEventListener('click', function () {
      saveUrl();
      var done = function () { link.textContent = 'بەستەرەکە لەبەرگیرایەوە'; setTimeout(function () { link.textContent = 'لەبەرگرتنەوەی بەستەر'; }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function () { prompt('بەستەر:', location.href); });
      else prompt('بەستەر:', location.href);
    });
    var pr = resBox.querySelector('[data-act="print"]');
    if (pr) pr.addEventListener('click', function () { window.print(); });
    var again = resBox.querySelector('[data-act="reset"]');
    if (again) again.addEventListener('click', reset);
  }

  // ---------- the address ----------
  function saveUrl() {
    if (!history.replaceState) return;
    var f = E.KEYS.filter(function (k) { return state[k] > 0 && !(state.deceased === 'f' && k === 'wife') && !(state.deceased === 'm' && k === 'husband'); })
      .map(function (k) { return k + ':' + state[k]; }).join(',');
    var p = [];
    if (state.deceased) p.push('d=' + state.deceased);
    if (f) p.push('f=' + f);
    if (state.school !== 'shafii') p.push('s=' + state.school);
    var e = parseNum(state.estate);
    if (e) p.push('e=' + e);
    if (showResult) p.push('r=1');
    try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '') + location.hash); } catch (err) { /* file:// */ }
  }

  function load(search) {
    var q = {};
    (search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      q[decodeURIComponent(i < 0 ? kv : kv.slice(0, i))] = i < 0 ? '' : decodeURIComponent(kv.slice(i + 1));
    });
    if (!q.f && !q.d) return false;
    E.KEYS.forEach(function (k) { state[k] = 0; });
    (q.f || '').split(',').forEach(function (p) {
      var kv = p.split(':');
      if (E.KEYS.indexOf(kv[0]) >= 0) state[kv[0]] = Math.max(0, Math.min(20, parseInt(kv[1], 10) || 0));
    });
    ['husband', 'father', 'mother', 'grandfather', 'gmM', 'gmF'].forEach(function (k) { state[k] = state[k] ? 1 : 0; });
    state.wife = Math.min(4, state.wife);
    state.deceased = q.d === 'f' || q.d === 'm' ? q.d : (state.husband ? 'f' : 'm');
    if (state.deceased === 'f') state.wife = 0; else state.husband = 0;
    if (['hanafi', 'maliki', 'shafii', 'hanbali'].indexOf(q.s) >= 0) state.school = q.s;
    if (q.e) state.estate = kd(q.e);
    listed = false;
    if (!q.f && !q.r) { // only who died, as the section's first page asks: go on from the next question
      revealed = open = 1;
      showResult = false;
      return true;
    }
    revealed = STEPS.length - 1;
    open = -1;
    showResult = true;
    return true;
  }

  // ---------- the famous cases, listed under the calculator ----------
  document.querySelectorAll('[data-case]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab: the link itself
      e.preventDefault();
      load('?' + a.getAttribute('data-case'));
      render();
      scrollToResult();
    });
  });

  function reset() {
    var keep = state.school;
    Object.keys(state).forEach(function (k) { state[k] = typeof state[k] === 'number' ? 0 : state[k]; });
    state.deceased = null; state.estate = state.funeral = state.debts = state.bequest = ''; state.consent = false; state.school = keep;
    revealed = open = 0; showResult = listed = false;
    render();
    showStep();
  }

  // A link from another chapter (?f=… without r=1) opens on the result; a reload of a shared or
  // saved address (r=1) stays where the reader was.
  var arriving = location.search.indexOf('f=') >= 0 && location.search.indexOf('r=1') < 0;
  var loaded = load(location.search);
  root.classList.add('is-live');
  var nojs = root.querySelector('.calc__nojs');
  if (nojs) nojs.hidden = true;
  render();
  if (loaded && arriving) setTimeout(scrollToResult, 80);
})();

/* The articles of «فەرهەنگی ڕیشەناسیی هێڤی»: opened from the search (?q=…), the words searched for are
   marked in the article, the first one is shown, and a small bar steps through the rest. The folding of
   letters is the same as the search page's (hevi/index.html): vowel marks, kashida, hamza seats, Hebrew
   and Syriac pointing, and the Kurdish/Arabic letter pairs do not matter. */
(function () {
  'use strict';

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

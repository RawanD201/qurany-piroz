/* The reader's text size on the «میرات» and «تەڵاق» pages (/inheritance/, /divorce/). It is the same
   control as on the «پرسیارە باوەکان لەبارەی ئایەتەکانەوە» pages, with the same storage key, so one choice holds on all
   three sections. Loaded in <head>, before the style, so a saved size applies before the first paint: it
   sets --fs on <html>, which every font size in fiqh.css is multiplied by. Once the page is read, it shows
   the control in the top bar (smaller · the size in per cent, which resets · larger). Open tabs follow a
   change made in another. Without JavaScript the control stays hidden and the design's own sizes apply. */
(function () {
  'use strict';

  var KEY = 'qp.fontScale';
  var STEPS = [0.85, 0.92, 1, 1.1, 1.2, 1.32, 1.45, 1.6];
  var root = document.documentElement;
  var current = 1;

  function valid(v) { return STEPS.indexOf(v) >= 0 ? v : 1; }

  function load() {
    try { return valid(parseFloat(localStorage.getItem(KEY))); } catch (e) { return 1; }
  }

  function save(v) {
    try {
      if (v === 1) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(v));
    } catch (e) { /* private mode: the size holds for this page only */ }
  }

  function apply(v) {
    current = v;
    if (v === 1) root.style.removeProperty('--fs'); else root.style.setProperty('--fs', String(v));
  }

  function kurdishDigits(n) {
    return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); });
  }

  apply(load());

  function wire() {
    var box = document.querySelector('.fs');
    if (!box) return;
    var smaller = box.querySelector('[data-step="-1"]');
    var reset = box.querySelector('[data-step="0"]');
    var larger = box.querySelector('[data-step="1"]');

    function show() {
      reset.textContent = kurdishDigits(Math.round(current * 100)) + '٪';
      smaller.disabled = current === STEPS[0];
      larger.disabled = current === STEPS[STEPS.length - 1];
    }

    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-step]');
      if (!b || b.disabled) return;
      var step = +b.getAttribute('data-step');
      var i = STEPS.indexOf(current);
      var next = step === 0 ? 1 : STEPS[Math.min(STEPS.length - 1, Math.max(0, i + step))];
      apply(next);
      save(next);
      show();
    });

    window.addEventListener('storage', function (e) {
      if (e.key === KEY || e.key === null) { apply(load()); show(); }
    });

    box.hidden = false;
    show();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();

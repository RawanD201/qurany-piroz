/* The articles of «ناکۆکییە قورئانییەکان» (/disputes/<slug>/): the notes are folded, and a number in the
   text opens its note, shows it, and lights it for a moment; «گەڕانەوە» goes back to the place in the text.
   Without JavaScript the numbers are plain links to the notes, which then open by hand. */
(function () {
  'use strict';

  var last = null;

  function note(id) {
    var d = document.getElementById(id);
    if (!d || d.tagName !== 'DETAILS') return null;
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
        last.scrollIntoView({ behavior: 'smooth', block: 'center' });
        last.focus({ preventScroll: true });
      } else {
        document.querySelector('.body').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  var toggle = document.getElementById('fn-toggle');
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var all = Array.prototype.slice.call(document.querySelectorAll('details.fn'));
      var anyClosed = all.some(function (d) { return !d.open; });
      all.forEach(function (d) { d.open = anyClosed; });
      toggle.textContent = anyClosed ? 'داخستنی هەموو پەراوێزەکان' : 'کردنەوەی هەموو پەراوێزەکان';
    });
  }

  if (location.hash) note(decodeURIComponent(location.hash.slice(1)));
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details.fn').forEach(function (d) { d.open = true; });
  });
})();

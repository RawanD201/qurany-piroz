// «ئایکۆنی ئەپ» — the site's icon changes by itself, as the apps' do: the browser tab's favicon,
// the home-screen icon on iPhone, and the logo on the page.
//
// Which one is season-rules.js's answer: an occasion by its date, then the weather where the
// visitor is now, then Friday, then the season. The weather comes from season-weather.js, for a
// visitor who lets the browser give their place, and the icon is slow to follow it: only weather that stays for
// hours, and six hours between one change and the next.
//
// The last key is kept in localStorage so the next page opens with the right icon at once. Each
// themed icon lives in /app-icons/<key>/; the files at the site's root are the original. The
// folders flood, newroz and dark are never chosen any more.
//
// It also loads those two files and seasons.js, the effects that go with the season (see
// SEASONS.md): this file is on every page already. Change SEASONS_V whenever one of the three
// changes.
(function () {
  'use strict';
  var THEMES = ['spring', 'summer', 'autumn', 'winter', 'rain', 'snow', 'thunder', 'ramadan', 'qadr', 'eid-fitr',
    'eid-adha', 'hajj', 'friday', 'isra', 'hijri-new-year', 'kurdistan', 'kurdistan-sun'];
  var STORE = 'qp-app-icon', SKY = 'qp-icon-sky';
  var SEASONS_V = '20270101b';

  function read(name) { try { return localStorage.getItem(name); } catch (e) { return null; } }
  function write(name, value) { try { localStorage.setItem(name, value); } catch (e) {} }

  function themed(key) { return THEMES.indexOf(key) !== -1; }

  function swap(el, attr, url) {
    if (!el.hasAttribute('data-original-' + attr)) el.setAttribute('data-original-' + attr, el.getAttribute(attr) || '');
    var next = url || el.getAttribute('data-original-' + attr);
    if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
  }

  function applyHead(key) {
    var dir = themed(key) ? '/app-icons/' + key + '/' : null;
    document.querySelectorAll('link[rel="icon"]').forEach(function (link) {
      var small = link.getAttribute('sizes') === '16x16';
      swap(link, 'href', dir && dir + (small ? 'favicon-16x16.png' : 'favicon-32x32.png'));
      swap(link, 'type', dir && 'image/png');
    });
    document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(function (link) {
      swap(link, 'href', dir && dir + 'apple-touch-icon.png');
    });
  }

  function applyLogos(key) {
    var dir = themed(key) ? '/app-icons/' + key + '/' : null;
    document.querySelectorAll('img.logo').forEach(function (img) {
      swap(img, 'src', dir && dir + 'logo.png');
    });
  }

  var worn = null;

  function apply(key) {
    worn = key;
    applyHead(key);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { applyLogos(worn); }, { once: true });
    } else {
      applyLogos(key);
    }
  }

  var cached = read(STORE);
  if (cached) apply(cached);

  // The weather the icon wears and since when, slowed down by the rules.
  function iconSky(rules, now) {
    var held = { sky: null, since: 0 };
    try { held = JSON.parse(read(SKY)) || held; } catch (e) {}
    var sky = window.QPSeasonSky, next = rules.icon(held, sky && sky.ahead(), now);
    if (next !== held) write(SKY, JSON.stringify(next));
    return next.sky;
  }

  function decide() {
    var rules = window.QPSeasonRules;
    if (!rules) return;
    var key = rules.key(new Date(), iconSky(rules, Math.floor(Date.now() / 1000)));
    write(STORE, key);
    if (key !== worn) apply(key);
  }

  // season-weather.js says so once it is there, when the weather turns, and every five minutes while
  // the page is looked at, which also carries a tab left open into the next day.
  document.addEventListener('qp:sky', decide);

  function load(file) {
    var script = document.createElement('script');
    script.src = '/' + file + '?v=' + SEASONS_V;
    script.async = false; // in this order
    document.head.appendChild(script);
  }

  load('season-rules.js');
  load('season-weather.js');
  // A page whose <html> says data-effects="off" goes without them.
  if (document.documentElement.getAttribute('data-effects') !== 'off') load('seasons.js');
})();

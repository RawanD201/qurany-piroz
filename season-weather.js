// «کەشوهەوای شوێنەکەم» — the weather where the visitor is, for the effects (seasons.js) and the icon
// (app-icon.js). What the answer means is season-rules.js's.
//
// WHOSE WEATHER: that of the place the visitor is at now, and of no other. On the first visit the
// browser asks them for it (seasons.js says why beside it), and where it lets a page look without
// asking, it is looked at again on every page and every five minutes. Some browsers, Safari first,
// ask at every look: there the day's first answer does for the day. Without a place there is no
// weather, and the day and the season decide. A visitor who says no is asked no more, but for the
// cloud in the corner, which also turns it off: then the place is forgotten.
//
// WHAT LEAVES THE BROWSER: the place to two decimals, about a kilometre, to MET Norway, from the
// visitor's own browser. No name, no account, and nothing to us. At most every three hours, and only
// while a page is looked at. The airports the apps also ask answer no web page, so here there is the
// forecast alone. MET Norway's data is CC BY 4.0; the button names it.
//
// WHERE IT WORKS: most folders of the site may not ask for the place (Permissions-Policy in
// vercel.json). They use the one a page that may ask has kept, as long as it is still good there.
//
// Kept in step with SkyWatch.swift and sky_watch.dart in the apps.
(function () {
  'use strict';

  // CHOICE is 'on', 'off', or nothing yet.
  var CHOICE = 'qp-weather', PLACE = 'qp-place', ASKED = 'qp-place-asked', READING = 'qp-sky';
  var LIVE = 300, HOUR = 3600, DAY = 24 * HOUR;
  var URL = 'https://api.met.no/weatherapi/locationforecast/2.0/compact';
  var rules = window.QPSeasonRules, asking = false;
  if (!rules) return;

  function read(name) { try { return JSON.parse(localStorage.getItem(name)); } catch (e) { return null; } }
  function write(name, value) { try { localStorage.setItem(name, JSON.stringify(value)); } catch (e) {} }
  function drop(name) { try { localStorage.removeItem(name); } catch (e) {} }
  function seconds() { return Math.floor(Date.now() / 1000); }

  function isOn() { return read(CHOICE) === 'on'; }

  function tell() { document.dispatchEvent(new CustomEvent('qp:sky')); }

  // Whether this page may ask for the place at all. Browsers that cannot say do not hold to the
  // header either.
  function mayAsk() {
    var policy = document.permissionsPolicy || document.featurePolicy;
    return !!navigator.geolocation && !(policy && policy.allowsFeature && !policy.allowsFeature('geolocation'));
  }

  // Whether the browser would give the place: 'granted' is without a question.
  function permission() {
    if (!mayAsk()) return Promise.resolve('denied');
    if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve('prompt');
    return navigator.permissions.query({ name: 'geolocation' })
      .then(function (answer) { return answer.state; }, function () { return 'prompt'; });
  }

  // The place last found, while it is still the visitor's: an hour where it can be looked at again
  // without a question, and a day where it cannot.
  function place(within) {
    var kept = read(PLACE), age = kept && seconds() - kept.at;
    return kept && age >= 0 && age < (within || (kept.silent ? HOUR : DAY)) ? kept : null;
  }

  // Resolves to the place, or to why there is none: 1 is a refusal.
  function locate() {
    return new Promise(function (resolve) {
      navigator.geolocation.getCurrentPosition(resolve, function (error) { resolve(error.code); },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
    }).then(function (found) {
      if (!found.coords) return found;
      return permission().then(function (state) {
        var here = {
          latitude: rules.rounded(found.coords.latitude), longitude: rules.rounded(found.coords.longitude),
          at: seconds(), silent: state === 'granted'
        };
        write(PLACE, here);
        return here;
      });
    });
  }

  // Where the visitor is now, as far as that can be known without asking them.
  function here() {
    if (place(LIVE)) return Promise.resolve(place());
    return permission()
      .then(function (state) { return state === 'granted' ? locate() : null; })
      .then(function () { return place(); });
  }

  function ask(here) {
    var now = seconds(), kept = read(READING);
    if (!kept || !Array.isArray(kept.hours) || !rules.isNear(kept, here.latitude, here.longitude)) kept = null;
    if (!rules.asks(kept, here.latitude, here.longitude, now).forecast) return Promise.resolve();
    var next = kept || {
      latitude: here.latitude, longitude: here.longitude, forecastAt: 0, forecastUntil: 0, hours: [], airportAt: 0, airport: null
    };
    next.triedAt = now;
    return fetch(URL + '?lat=' + next.latitude.toFixed(2) + '&lon=' + next.longitude.toFixed(2))
      .then(function (answer) {
        if (answer.status === 403 || answer.status === 429) next.forecastUntil = now + 3 * 3600;
        if (!answer.ok) return null;
        next.expires = Date.parse(answer.headers.get('Expires')) / 1000 || 0;
        return answer.json();
      })
      .then(function (answer) {
        var hours = rules.forecast(answer, now);
        if (!hours || !hours.length) return;
        next.hours = hours;
        next.forecastAt = now;
        next.forecastUntil = Math.floor(next.expires);
      })
      .catch(function () {}) // offline: what is kept goes on until it is too old
      .then(function () {
        delete next.expires;
        if (isOn()) write(READING, next);
      });
  }

  function refresh() {
    if (!isOn() || asking || document.hidden) return Promise.resolve();
    asking = true;
    return here()
      .then(function (found) { if (found) return ask(found); drop(READING); })
      .then(function () { asking = false; tell(); });
  }

  window.QPSeasonSky = {
    isOn: isOn,
    mayAsk: mayAsk,

    // The weather at this moment, or null: dry, unknown, or switched off.
    now: function () { return isOn() && place() ? rules.now(read(READING), [], seconds()) : null; },

    // This hour and the next two, for the icon.
    ahead: function () { return isOn() && place() ? rules.ahead(read(READING), [], seconds()) : null; },

    // Whether it is time for the page to turn it on by itself, with the browser's question: on the
    // first visit, and once a day where the browser forgets the answer. Not inside an app's own
    // window, where the question would seem to be the app's.
    isTime: function () {
      var choice = read(CHOICE), agent = navigator.userAgent, asked = seconds() - (read(ASKED) || 0);
      var inApp = /; wv\)/.test(agent) || (/AppleWebKit/.test(agent) && !/Safari\//.test(agent));
      if (choice === 'off' || inApp || place() || (asked >= 0 && asked < DAY)) return Promise.resolve(false);
      return permission().then(function (state) { return state === 'prompt' || (state === 'granted' && !choice); });
    },

    // Resolves to whether the place is known.
    turnOn: function () {
      write(ASKED, seconds());
      return locate().then(function (found) {
        if (!found.at) {
          if (found === 1) write(CHOICE, 'off');
          return false;
        }
        write(CHOICE, 'on');
        return refresh().then(function () { return true; });
      });
    },
    turnOff: function () {
      write(CHOICE, 'off');
      [PLACE, READING].forEach(drop);
      tell();
    }
  };

  tell();
  refresh();
  setInterval(function () {
    if (document.hidden) return;
    tell();
    refresh();
  }, 300000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tell(); refresh(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { tell(); refresh(); } });
})();

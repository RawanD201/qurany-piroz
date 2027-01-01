// «کەشوهەوای شوێنەکەم» — the weather where the visitor is, for the effects (seasons.js) and the icon
// (app-icon.js). What the answer means is season-rules.js's.
//
// WHOSE WEATHER: only that of a visitor who pressed the cloud in the corner (seasons.js
// draws it) and let the browser give their place. For everyone else there is no weather, and the
// day and the season decide. Turned off again, the place is forgotten.
//
// WHAT LEAVES THE BROWSER: the place to two decimals, about a kilometre, to MET Norway, from the
// visitor's own browser. No name, no account, and nothing to us. At most every three hours, and only
// while a page is looked at. The airports the apps also ask answer no web page, so here there is the
// forecast alone. MET Norway's data is CC BY 4.0; the button names it.
//
// WHERE IT WORKS: most folders of the site may not ask for the place (Permissions-Policy in
// vercel.json). They use the one a page that may ask has kept, for a week.
//
// Kept in step with SkyWatch.swift and sky_watch.dart in the apps.
(function () {
  'use strict';

  var CHOICE = 'qp-weather', PLACE = 'qp-place', READING = 'qp-sky';
  var DAY = 24 * 3600, KEPT_FOR = 7 * DAY;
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

  function place() {
    var kept = read(PLACE), age = kept && seconds() - kept.at;
    return kept && age >= 0 && age < KEPT_FOR ? kept : null;
  }

  function locate() {
    return new Promise(function (resolve) {
      navigator.geolocation.getCurrentPosition(function (found) {
        var here = {
          latitude: rules.rounded(found.coords.latitude), longitude: rules.rounded(found.coords.longitude), at: seconds()
        };
        write(PLACE, here);
        resolve(here);
      }, function () { resolve(null); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 3600000 });
    });
  }

  // Once a day the place is looked at again, where that takes no question.
  function freshPlace() {
    var kept = place();
    if ((kept && seconds() - kept.at < DAY) || !mayAsk() || !navigator.permissions) return Promise.resolve(kept);
    return navigator.permissions.query({ name: 'geolocation' })
      .then(function (answer) { return answer.state === 'granted' ? locate() : null; })
      .catch(function () { return null; })
      .then(function (found) { return found || kept; });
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
    return freshPlace()
      .then(function (here) { if (here) return ask(here); drop(READING); })
      .then(function () { asking = false; tell(); });
  }

  window.QPSeasonSky = {
    isOn: isOn,
    mayAsk: mayAsk,

    // The weather at this moment, or null: dry, unknown, or switched off.
    now: function () { return isOn() ? rules.now(read(READING), [], seconds()) : null; },

    // This hour and the next two, for the icon.
    ahead: function () { return isOn() ? rules.ahead(read(READING), [], seconds()) : null; },

    // The visitor's own press of the button. Resolves to whether the place is known.
    turnOn: function () {
      return locate().then(function (here) {
        here = here || place();
        if (!here) return false;
        write(CHOICE, 'on');
        return refresh().then(function () { return true; });
      });
    },
    turnOff: function () {
      [CHOICE, PLACE, READING].forEach(drop);
      tell();
    }
  };

  tell();
  refresh();
  setInterval(function () {
    if (document.hidden) return;
    tell();
    refresh();
  }, 600000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tell(); refresh(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { tell(); refresh(); } });
})();

// Which occasion, weather or season the site wears: one answer for its icon (app-icon.js) and for
// the effects on the page (seasons.js). Nobody sets it by hand.
//
// THE ORDER. The first of these that holds is the one:
//   1. An occasion, by its date: the first day of an Eid (1 Shawwal, 10 Dhul Hijja); Newroz,
//      21 March, which wears the sun of Kurdistan's flag (kurdistan-sun), never a fire; Kurdistan's
//      flag day, 17 December; the Hijri new year, 1 Muharram; Isra and Mi'raj, 27 Rajab; the last
//      ten nights of Ramadan; Ramadan; the rest of Eid al-Fitr, 2 and 3 Shawwal; Hajj, 8 and 9 Dhul
//      Hijja; the rest of Eid al-Adha, 11 to 13 Dhul Hijja.
//   2. The weather where the visitor is: thunder, snow, rain (season-weather.js asks for it).
//   3. Friday.
//   4. The season by the Kurdish year: spring from 21 March, summer from 22 June, autumn from
//      23 September, winter from 22 December.
//
// Kept in step with the two apps: SeasonRules.swift and SeasonWeather.swift, season_rules.dart,
// season_hijri.dart and season_weather.dart. The reasons are written out there.
// scripts/test-seasons.js runs this file in Node against the same cases as the apps.
(function () {
  'use strict';

  // ---- The day --------------------------------------------------------------------------------

  // Umm al-Qura's months from 1445 to 1500, as published: a year each, bit 0 for Muharram to bit 11
  // for Dhul Hijja, set where the month has 30 days. 1 Muharram 1445 was day 19557 since 1970.
  var FIRST_YEAR = 1445, FIRST_DAY = 19557;
  var MONTHS = [
    0x92E, 0x26E, 0x55D, 0xADA, 0x6D4, 0x6A5, 0xB27, 0xA4D, 0x4AD, 0x56D, 0xB5A, 0x754,
    0xF49, 0xE92, 0xD26, 0xA56, 0x356, 0x6B5, 0xBAA, 0xB92, 0xB25, 0x68B, 0xA9B, 0x55A,
    0xADA, 0x5B4, 0xDA9, 0xB52, 0xA9A, 0x536, 0x276, 0x575, 0xAF2, 0x6D4, 0x6A9, 0x555,
    0x2AD, 0x4BD, 0x9BA, 0x574, 0xB69, 0xB52, 0xA95, 0x52D, 0xA5D, 0x4DA, 0xAD9, 0x6B2,
    0xE95, 0xE2A, 0xC96, 0x92E, 0xAAD, 0x56A, 0xD65, 0xD4A
  ];

  // The Hijri date of a day, or null outside the table.
  function hijri(date) {
    var left = Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) - FIRST_DAY;
    if (left < 0) return null;
    for (var y = 0; y < MONTHS.length; y++) {
      for (var m = 0; m < 12; m++) {
        var length = 29 + ((MONTHS[y] >> m) & 1);
        if (left < length) return { year: FIRST_YEAR + y, month: m + 1, day: left + 1 };
        left -= length;
      }
    }
    return null;
  }

  function season(month, day) {
    var at = month * 100 + day;
    if (at >= 321 && at < 622) return 'spring';
    if (at >= 622 && at < 923) return 'summer';
    if (at >= 923 && at < 1222) return 'autumn';
    return 'winter';
  }

  function occasion(month, day, hijriMonth, hijriDay) {
    if (hijriMonth === 10 && hijriDay === 1) return 'eid-fitr';
    if (hijriMonth === 12 && hijriDay === 10) return 'eid-adha';
    if (month === 3 && day === 21) return 'kurdistan-sun';
    if (month === 12 && day === 17) return 'kurdistan';
    if (hijriMonth === 1 && hijriDay === 1) return 'hijri-new-year';
    if (hijriMonth === 7 && hijriDay === 27) return 'isra';
    if (hijriMonth === 9) return hijriDay >= 21 ? 'qadr' : 'ramadan';
    if (hijriMonth === 10 && hijriDay <= 3) return 'eid-fitr';
    if (hijriMonth === 12 && (hijriDay === 8 || hijriDay === 9)) return 'hajj';
    if (hijriMonth === 12 && hijriDay >= 11 && hijriDay <= 13) return 'eid-adha';
    return null;
  }

  // The key for a day and the weather in it, or null.
  function key(date, sky) {
    var h = hijri(date) || { month: 0, day: 0 };
    return occasion(date.getMonth() + 1, date.getDate(), h.month, h.day) || sky ||
      (date.getDay() === 5 ? 'friday' : season(date.getMonth() + 1, date.getDate()));
  }

  // ---- The weather ----------------------------------------------------------------------------
  //
  // A witness is { weight, spans: [{ from, until, wet, snow, thunder }] }, times in seconds since
  // 1970. A reading is what was last heard about a place: { latitude, longitude, triedAt,
  // forecastAt, forecastUntil, modified, hours, airportAt, airport }.

  var HOUR = 3600, RETRY_AFTER = 15 * 60, FORECAST_EVERY = 3 * HOUR, AIRPORT_EVERY = HOUR;
  var USABLE_FOR = 6 * HOUR, ICON_REST = 6 * HOUR, WET_FROM = 0.1, SAME_PLACE = 0.1;
  var NEAR_KM = 25, FAR_KM = 60, REPORT_LASTS = 90 * 60;

  function covers(span, moment) { return moment >= span.from && moment < span.until; }

  function sky(moment, witnesses) {
    var all = 0, wet = 0, snow = 0, thunder = 0;
    witnesses.forEach(function (witness) {
      var span = witness.spans.filter(function (s) { return covers(s, moment); })[0];
      if (!span) return;
      all += witness.weight;
      if (!span.wet) return;
      wet += witness.weight;
      if (span.snow) snow += witness.weight;
      if (span.thunder) thunder += witness.weight;
    });
    if (!(all > 0) || wet / all <= 0.5) return null;
    if (thunder / all >= 0.4) return 'thunder';
    return snow / wet > 0.5 ? 'snow' : 'rain';
  }

  function witnesses(reading, others, now) {
    var forecasts = (others || []).slice();
    if (reading && reading.forecastAt <= now && now - reading.forecastAt <= USABLE_FOR && reading.hours.length) {
      forecasts.unshift({ weight: 1, spans: reading.hours });
    }
    return { forecasts: forecasts, airport: reading && reading.airport ? [reading.airport] : [] };
  }

  // The weather at this moment, for the effects.
  function skyNow(reading, others, now) {
    var said = witnesses(reading, others, now);
    return sky(now, said.forecasts.concat(said.airport));
  }

  // This hour and the next two, or null when no forecast reaches that far.
  function ahead(reading, others, now) {
    var said = witnesses(reading, others, now), skies = [];
    for (var step = 0; step < 3; step++) {
      var moment = now + step * HOUR;
      var known = said.forecasts.some(function (w) { return w.spans.some(function (s) { return covers(s, moment); }); });
      if (!known) return null;
      skies.push(sky(moment, step ? said.forecasts : said.forecasts.concat(said.airport)));
    }
    return skies;
  }

  function lasting(skies) {
    function many(kind) { return skies.filter(function (s) { return s === kind; }).length; }
    if (skies.indexOf(null) !== -1) return null;
    if (skies[0] === 'thunder' || many('thunder') >= 2) return 'thunder';
    return many('snow') >= 2 ? 'snow' : 'rain';
  }

  // What the icon wears next: held is { sky, since }, skies what ahead() gave.
  function icon(held, skies, now) {
    if (!skies) return held.sky ? { sky: null, since: now } : held;
    var next = lasting(skies);
    if (next === held.sky) return held;
    if (!next && skies.indexOf(held.sky) !== -1) return held;
    if (now >= held.since && now - held.since < ICON_REST) return held;
    return { sky: next, since: now };
  }

  function isNear(reading, latitude, longitude) {
    return Math.abs(reading.latitude - latitude) < SAME_PLACE && Math.abs(reading.longitude - longitude) < SAME_PLACE;
  }

  function asks(reading, latitude, longitude, now) {
    if (!reading || !isNear(reading, latitude, longitude) || reading.triedAt > now) return { forecast: true, airport: true };
    if (now - reading.triedAt < RETRY_AFTER) return { forecast: false, airport: false };
    if (now >= Math.max(reading.forecastAt + FORECAST_EVERY, reading.forecastUntil)) return { forecast: true, airport: true };
    if (!reading.airport || now < reading.airportAt + AIRPORT_EVERY) return { forecast: false, airport: false };
    return {
      forecast: false,
      airport: reading.hours.concat(reading.airport.spans).some(function (s) {
        return s.wet && (covers(s, now) || covers(s, now + HOUR));
      })
    };
  }

  // Two decimals, about a kilometre: all that leaves the browser. Halves go away from zero, as in
  // the apps.
  function rounded(degrees) { return (degrees < 0 ? -1 : 1) * Math.round(Math.abs(degrees) * 100) / 100; }

  // The next day of MET Norway's locationforecast/2.0/compact, or null for anything else. An hour
  // with no amount is left out, never counted as dry.
  function forecast(answer, now) {
    var series = answer && answer.properties && answer.properties.timeseries, spans = [];
    if (!Array.isArray(series)) return null;
    for (var i = 0; i < series.length; i++) {
      var from = Math.floor(Date.parse(series[i].time) / 1000);
      if (!(from + HOUR > now)) continue;
      if (from > now + 24 * HOUR) break;
      var next = series[i].data && series[i].data.next_1_hours;
      var amount = next && next.details && next.details.precipitation_amount;
      if (typeof amount !== 'number') continue;
      var symbol = String((next.summary && next.summary.symbol_code) || ''), wet = amount >= WET_FROM;
      spans.push({
        from: from, until: from + HOUR, wet: wet,
        snow: wet && symbol.indexOf('snow') !== -1, thunder: wet && symbol.indexOf('thunder') !== -1
      });
    }
    return spans;
  }

  // The nearest airport that says what the weather is. No browser may ask aviationweather.gov, so
  // the site itself never does; it is here so that the three can be tested as one.
  function airport(reports, latitude, longitude, now) {
    var best = null;
    if (!Array.isArray(reports)) return null;
    reports.forEach(function (r) {
      if (typeof r.lat !== 'number' || typeof r.lon !== 'number' || typeof r.obsTime !== 'number') return;
      if (r.obsTime > now + 600 || now - r.obsTime >= REPORT_LASTS) return;
      var raw = String(r.rawOb || '').split(' ');
      if (raw.indexOf('//') !== -1 || raw.indexOf('PWINO') !== -1) return;
      var km = distance(latitude, longitude, r.lat, r.lon);
      if (km > FAR_KM || (best && (best.km < km || (best.km === km && best.at >= r.obsTime)))) return;
      best = { km: km, at: r.obsTime, wx: typeof r.wxString === 'string' ? r.wxString : '' };
    });
    if (!best) return null;
    var said = weather(best.wx);
    said.from = best.at - 600;
    said.until = best.at + REPORT_LASTS;
    return { weight: best.km <= NEAR_KM ? 4 : 0.5, spans: [said] };
  }

  function weather(text) {
    var liquid = false, solid = false, thunder = false;
    text.split(' ').forEach(function (word) {
      var group = word.replace(/^[-+]+/, '');
      if (!group || group.length % 2) return;
      var pairs = group.match(/../g);
      function has(list) { return pairs.some(function (p) { return list.indexOf(p) !== -1; }); }
      if (pairs[0] === 'VC' || pairs[0] === 'RE' || has(['BL', 'DR'])) return;
      if (has(['TS'])) thunder = true;
      if (has(['SN', 'SG', 'IC'])) solid = true;
      if (has(['RA', 'DZ', 'PL', 'GR', 'GS', 'UP'])) liquid = true;
    });
    return { wet: liquid || solid || thunder, snow: solid && !liquid, thunder: thunder };
  }

  function distance(lat1, lon1, lat2, lon2) {
    var r = Math.PI / 180, up = Math.sin((lat2 - lat1) * r / 2), along = Math.sin((lon2 - lon1) * r / 2);
    var a = up * up + Math.cos(lat1 * r) * Math.cos(lat2 * r) * along * along;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  var rules = {
    hijri: hijri, season: season, occasion: occasion, key: key,
    sky: sky, now: skyNow, ahead: ahead, lasting: lasting, icon: icon, asks: asks, isNear: isNear, rounded: rounded,
    forecast: forecast, airport: airport, weather: weather
  };
  if (typeof document === 'undefined') module.exports = rules;
  else window.QPSeasonRules = rules;
})();

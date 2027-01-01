#!/usr/bin/env node
// Tests for season-rules.js, against season_cases.json, the file the two apps are held to as well
// (test/season_rules_test.dart in the Flutter repo, SeasonRulesTestExamples in the Swift one), so
// the website and the phones change together; and that each answer has a picture and an effect.
// Run: node scripts/test-seasons.js
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const site = path.join(__dirname, '..');
const S = require(path.join(site, 'season-rules.js'));
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'season_cases.json'), 'utf8'));

let passed = 0;
let failed = 0;
function check(name, got, expected) {
  try { assert.deepStrictEqual(got, expected); passed++; } catch (e) {
    failed++;
    console.log('✗ ' + name + ': ' + JSON.stringify(got) + ' ≠ ' + JSON.stringify(expected));
  }
}
const day = (y, m, d) => new Date(y, m - 1, d);

// Every day of fourteen years, a letter each.
const keys = new Set();
Object.keys(cases.days).forEach((year) => {
  const y = Number(year);
  let got = '';
  for (let d = day(y, 1, 1); d.getFullYear() === y; d = new Date(y, d.getMonth(), d.getDate() + 1)) {
    const key = S.key(d, null);
    keys.add(key);
    got += cases.letters[key];
  }
  check(year, got, cases.days[year]);
});

// The days by name, as the brief gives them.
[[2026, 2, 18, 'ramadan'], [2027, 2, 8, 'ramadan'], [2027, 2, 28, 'qadr'], [2027, 3, 9, 'eid-fitr'], [2027, 3, 21, 'kurdistan-sun'],
  [2027, 6, 6, 'hijri-new-year'], [2026, 12, 17, 'kurdistan'], [2026, 5, 27, 'eid-adha'], [2027, 7, 2, 'friday'], [2027, 7, 1, 'summer'],
  [2027, 3, 20, 'winter'], [2027, 3, 22, 'spring'], [2027, 9, 22, 'summer'], [2027, 9, 23, 'autumn'], [2027, 12, 22, 'winter']
].forEach(([y, m, d, key]) => check(`${y}-${m}-${d}`, S.key(day(y, m, d), null), key));

// Weather shows on an ordinary day and on a Friday, and never on an occasion.
['rain', 'snow', 'thunder'].forEach((sky) => {
  keys.add(sky);
  check(`${sky} on a Thursday`, S.key(day(2027, 7, 1), sky), sky);
  check(`${sky} on a Friday`, S.key(day(2027, 7, 2), sky), sky);
  check(`${sky} in Ramadan`, S.key(day(2027, 2, 8), sky), 'ramadan');
  check(`${sky} on Newroz`, S.key(day(2027, 3, 21), sky), 'kurdistan-sun');
});

cases.weather.forEach((c, i) => {
  const ahead = S.ahead(c.reading, c.others, c.now), asks = S.asks(c.reading, c.at[0], c.at[1], c.now);
  check(`weather ${i}`, {
    now: S.now(c.reading, c.others, c.now), ahead: ahead, icon: S.icon(c.held, ahead, c.now), asks: [asks.forecast, asks.airport]
  }, c.want);
});
cases.metar.forEach((c) => {
  const w = S.weather(c.wx);
  check(`METAR «${c.wx}»`, [w.wet, w.snow, w.thunder], c.want);
});
check('MET Norway', S.forecast(cases.met.answer, cases.met.now), cases.met.want);
cases.airports.forEach((c, i) => check(`airport ${i}`, S.airport(c.reports, 36.19, 44.01, cases.met.now), c.want));
check('not an answer', [S.forecast(null, 0), S.forecast({}, 0), S.airport({}, 0, 0, 0)], [null, null, null]);

// What each answer is drawn with.
const icons = fs.readFileSync(path.join(site, 'app-icon.js'), 'utf8').match(/var THEMES = \[([^\]]*)\]/)[1].match(/[a-z-]+/g);
const effects = fs.readFileSync(path.join(site, 'seasons.js'), 'utf8').match(/^ {4}'?[a-z-]+'?: \{$/gm).map((line) => line.match(/[a-z-]+/)[0]);
keys.forEach((key) => {
  check(`${key} has an icon`, icons.includes(key), true);
  if (key !== 'friday') check(`${key} has an effect`, effects.includes(key), true);
  ['apple-touch-icon', 'favicon-16x16', 'favicon-32x32', 'logo'].forEach((file) => {
    check(`${key}/${file}`, fs.existsSync(path.join(site, 'app-icons', key, file + '.png')), true);
  });
});
check('no answer is left out', icons.filter((key) => !keys.has(key)), []);
['newroz', 'flood', 'dark'].forEach((key) => check(`${key} is not chosen`, keys.has(key), false));

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

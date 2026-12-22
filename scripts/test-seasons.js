#!/usr/bin/env node
// Tests for the calendar in seasons.js, against the days the Flutter app expects
// (test/app_icon_service_test.dart there), so the website and the phones change together.
// Run: node scripts/test-seasons.js
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', 'seasons.js'));

let passed = 0;
let failed = 0;
function check(name, got, expected) {
  if (got === expected) { passed++; return; }
  failed++;
  console.log('✗ ' + name + ': ' + got + ' ≠ ' + expected);
}
const day = (y, m, d) => new Date(y, m - 1, d);

[[2027, 3, 20, 'winter'], [2027, 3, 21, 'spring'], [2027, 6, 21, 'spring'], [2027, 6, 22, 'summer'],
  [2027, 9, 22, 'summer'], [2027, 9, 23, 'autumn'], [2027, 12, 21, 'autumn'], [2027, 12, 22, 'winter'],
  [2028, 1, 1, 'winter']].forEach(([y, m, d, key]) => check(`season ${y}-${m}-${d}`, S.season(day(y, m, d)), key));

// The Gregorian day of a Hijri one, found by walking the days.
function find(year, month, date) {
  for (let d = day(2026, 1, 1), i = 0; i < 1500; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const h = S.hijri(d);
    if (h.year === year && h.month === month && h.day === date) return d;
  }
  throw new Error(`no ${year}/${month}/${date}`);
}
check('1 Ramadan', S.dayKey(find(1448, 9, 1)), 'ramadan');
check('20 Ramadan', S.dayKey(find(1448, 9, 20)), 'ramadan');
check('21 Ramadan', S.dayKey(find(1448, 9, 21)), 'qadr');
check('29 Ramadan', S.dayKey(find(1448, 9, 29)), 'qadr');
check('1 Shawwal', S.dayKey(find(1448, 10, 1)), 'eid-fitr');
check('3 Shawwal', S.dayKey(find(1448, 10, 3)), 'eid-fitr');
check('4 Shawwal is an ordinary day', /^(winter|spring|friday)$/.test(S.dayKey(find(1448, 10, 4))), true);
check('a Friday in summer', S.dayKey(day(2027, 7, 2)), 'friday');
check('a Thursday in summer', S.dayKey(day(2027, 7, 1)), 'summer');

console.log(`${passed} passed, ${failed} failed`);
if (!failed) {
  const show = (d) => d.toDateString();
  console.log(`Ramadan 1448: ${show(find(1448, 9, 1))}; its last ten nights: ${show(find(1448, 9, 21))}; Eid al-Fitr: ${show(find(1448, 10, 1))}`);
}
process.exit(failed ? 1 : 0);

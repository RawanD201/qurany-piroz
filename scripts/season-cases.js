#!/usr/bin/env node
// Makes season_cases.json: the same inputs for the Swift, the Dart and the JavaScript rules, with
// what season-rules.js answers. After a change to the rules, and only once the answers have been
// read: TZ=Asia/Baghdad node scripts/season-cases.js season-rules.js scripts/season_cases.json
// and copy the file to test/ in the Flutter repo and SeasonRulesTestExamples/ in the Swift one.
const fs = require('fs'), path = require('path');
const S = require(path.resolve(process.argv[2]));
let seed = 20270101;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (l) => l[Math.floor(rnd() * l.length)];
const letters = { spring: 'p', summer: 's', autumn: 'a', winter: 'w', friday: 'f', ramadan: 'r', qadr: 'q', 'eid-fitr': 'e',
  'eid-adha': 'd', hajj: 'h', isra: 'i', 'hijri-new-year': 'n', kurdistan: 'k', 'kurdistan-sun': 'z' };
const days = {};
for (let y = 2026; y <= 2039; y++) {
  let s = '';
  for (let d = new Date(y, 0, 1); d.getFullYear() === y; d = new Date(y, d.getMonth(), d.getDate() + 1)) s += letters[S.key(d, null)];
  days[y] = s;
}
const T = 1798800000; // 2027-01-01 12:00 UTC... any hour will do
const HOUR = 3600;
const span = (from, until, kind) => ({ from, until, wet: kind !== 'dry', snow: kind === 'snow', thunder: kind === 'thunder' });
const KINDS = ['dry', 'dry', 'rain', 'rain', 'snow', 'thunder'];
const run = (now, n) => { const k = pick(KINDS); return Array.from({ length: n }, (_, i) => span(now - (now % HOUR) + i * HOUR, now - (now % HOUR) + (i + 1) * HOUR, rnd() < 0.75 ? k : pick(KINDS))); };
const weather = [];
for (let i = 0; i < 160; i++) {
  const now = T + Math.floor(rnd() * 86400 * 30);
  const reading = rnd() < 0.08 ? null : {
    latitude: 36.19, longitude: 44.01, triedAt: now - Math.floor(rnd() * 4 * HOUR), forecastAt: now - Math.floor(rnd() * 8 * HOUR),
    forecastUntil: now + Math.floor((rnd() - 0.8) * 2 * HOUR), hours: run(now, pick([0, 1, 2, 3, 6, 12])), airportAt: now - Math.floor(rnd() * 3 * HOUR),
    airport: rnd() < 0.5 ? null : { weight: pick([4, 4, 0.5]), spans: [(() => { const at = now - Math.floor(rnd() * 2 * HOUR); return span(at - 600, at + 5400, pick(KINDS)); })()] }
  };
  const others = rnd() < 0.3 ? [{ weight: 1, spans: run(now, 6) }] : [];
  const held = { sky: pick([null, 'rain', 'snow', 'thunder']), since: now - Math.floor(rnd() * 12 * HOUR) };
  const at = pick([[36.19, 44.01], [36.25, 44.05], [35.56, 45.43]]);
  const ahead = S.ahead(reading, others, now);
  const a = S.asks(reading, at[0], at[1], now);
  weather.push({ now, reading, others, held, at, want: { now: S.now(reading, others, now), ahead, icon: S.icon(held, ahead, now), asks: [a.forecast, a.airport] } });
}
const metar = ['', 'BR', '-RA', 'RA BR', '+SHRA', 'TSRA', '-TSRA BR', 'TS', 'VCTS', 'VCSH', 'RETS', 'RERA', 'SN', '-SN BR', '+SHSN', 'RASN', '-SNRA',
  'BLSN', 'DRSN', 'SN BLSN', 'FZRA', 'FZDZ', 'FZFG', 'SG', 'IC', 'PL', 'GR', 'TSGR', 'SHGS', 'UP', 'HZ', 'DU', 'BLDU', 'SS', 'SQ', '+FC', 'VCTS -RA', 'TSSN', 'MIFG', 'NSW']
  .map((wx) => { const w = S.weather(wx); return { wx, want: [w.wet, w.snow, w.thunder] }; });
// MET Norway's shape, cut down, with every kind of hour.
const now = T + 1700, iso = (t) => new Date(t * 1000).toISOString().replace('.000', '');
const hour = (i, symbol, mm) => ({ time: iso(T + i * HOUR), data: { instant: { details: { air_temperature: 3 } },
  ...(symbol ? { next_1_hours: { summary: { symbol_code: symbol }, details: mm === null ? {} : { precipitation_amount: mm } } } : {}) } });
const answer = { type: 'Feature', properties: { meta: { updated_at: iso(T) }, timeseries: [hour(-2, 'rain', 1), hour(-1, 'rain', 1), hour(0, 'lightrain', 0.1),
  hour(1, 'cloudy', 0), hour(2, 'rain', 0.09), hour(3, 'heavysnow', 2), hour(4, 'lightsleet', 0.4), hour(5, 'rainshowersandthunder_day', 3.2),
  hour(6, 'snowshowersandthunder_night', 1), hour(7, 'rain', null), hour(8, null), hour(9, 'rainandthunder', 0), hour(24, 'rain', 1), hour(25, 'rain', 1)] } };
const met = { now, answer, want: S.forecast(answer, now) };
const station = (km, ago, wx, raw) => ({ icaoId: 'XXXX', lat: 36.19 + km / 111.195, lon: 44.01, obsTime: now - ago * 60, ...(wx ? { wxString: wx } : {}), rawOb: 'METAR XXXX 011200Z ' + (raw || 'CAVOK') });
const airports = [
  [], [station(8, 20, '-RA')], [station(8, 20)], [station(8, 91, '-RA')], [station(8, 20, 'SN', '0500 // ///'), station(40, 20)],
  [station(40, 30, 'TSRA'), station(70, 5)], [station(8, 80, 'RA'), station(8, 20)], [station(61, 5, 'RA')], [station(8, 20, '', 'AUTO 9999 RMK PWINO')],
  [station(24, 5, 'SN'), station(23, 5, '-SN')], [station(8, -9, 'RA')], [station(8, -11, 'RA')]
].map((reports) => ({ reports, want: S.airport(reports, 36.19, 44.01, now) }));
fs.writeFileSync(process.argv[3], JSON.stringify({
  about: 'The same cases for SeasonRules.swift, season_rules.dart and season-rules.js. days: a letter for every day of a year, with no weather. Made by season-rules.js; the three must all agree with it.',
  letters, days, weather, metar, met, airports }, null, 0).replace(/("(?:days|weather|metar|met|airports|letters)":)/g, '\n$1').replace(/(\{"now":\d+,"reading")/g, '\n$1') + '\n');

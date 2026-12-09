#!/usr/bin/env node
// Tests for the inheritance engine (inheritance/assets/faraid.js) against the textbook cases.
// Run: node scripts/test-faraid.js
'use strict';
const path = require('path');
const E = require(path.join(__dirname, '..', 'inheritance', 'assets', 'faraid.js'));

let failed = 0;
let passed = 0;
function frac(f) { return f.n + '/' + f.d; }

// expect: { key: 'n/d' (the group's share) | 'out' | 'zero' }, plus optional awl: 'asl>to'
function check(name, input, school, expect) {
  let r;
  try { r = E.compute(input, school); } catch (e) { console.log('✗ ' + name + ' [' + school + ']: ' + e.message); failed++; return; }
  const got = {};
  r.heirs.forEach(h => { got[h.key] = h.kind === 'out' ? 'out' : (h.share.n === 0 ? 'zero' : frac(h.share)); });
  const errs = [];
  Object.keys(expect).forEach(k => {
    if (k === 'awl') {
      const a = r.notes.find(n => n.code === 'awl');
      const s = a ? a.data.asl + '>' + a.data.to : 'none';
      if (s !== expect.awl) errs.push('awl ' + s + ' ≠ ' + expect.awl);
      return;
    }
    if (k === 'rest') { if (frac(r.rest) !== expect.rest) errs.push('rest ' + frac(r.rest) + ' ≠ ' + expect.rest); return; }
    if (got[k] !== expect[k]) errs.push(k + ' ' + got[k] + ' ≠ ' + expect[k]);
  });
  if (errs.length) { console.log('✗ ' + name + ' [' + school + ']: ' + errs.join('; ')); failed++; }
  else passed++;
}
const ALL = ['hanafi', 'maliki', 'shafii', 'hanbali'];
function all(name, input, expect) { ALL.forEach(s => check(name, input, s, expect)); }

// The daughters of Saʿd ibn al-Rabiʿ (Abu Dawud 2891): 1/8, 2/3, the rest to the uncle.
all('Saʿd ibn al-Rabiʿ', { wife: 1, daughter: 2, fU: 1 }, { wife: '1/8', daughter: '2/3', fU: '5/24' });
// Ibn Masʿud (Bukhari 6736): daughter 1/2, son's daughter 1/6, the rest to the sister.
all('Ibn Masʿud', { daughter: 1, sonDaughter: 1, fS: 1 }, { daughter: '1/2', sonDaughter: '1/6', fS: '1/3' });
// Sons and daughters, two to one.
all('children', { son: 2, daughter: 1 }, { son: '4/5', daughter: '1/5' });
all('children + spouse + parents', { husband: 1, son: 1, daughter: 1, father: 1, mother: 1 },
  { husband: '1/4', father: '1/6', mother: '1/6', son: '5/18', daughter: '5/36' });
// al-ʿUmariyyatan.
all('ʿUmariyya, husband', { husband: 1, father: 1, mother: 1 }, { husband: '1/2', mother: '1/6', father: '1/3' });
all('ʿUmariyya, wife', { wife: 1, father: 1, mother: 1 }, { wife: '1/4', mother: '1/4', father: '1/2' });
// With the grandfather instead of the father the mother takes a third of the whole.
all('grandfather not ʿUmariyya', { husband: 1, grandfather: 1, mother: 1 }, { husband: '1/2', mother: '1/3', grandfather: '1/6' });
// al-Minbariyya: 24 rises to 27.
all('Minbariyya', { wife: 1, daughter: 2, father: 1, mother: 1 },
  { wife: '1/9', daughter: '16/27', father: '4/27', mother: '4/27', awl: '24>27' });
// al-Mubahala: husband, full sister, mother: 6 rises to 8.
all('Mubahala', { husband: 1, fS: 1, mother: 1 }, { husband: '3/8', fS: '3/8', mother: '1/4', awl: '6>8' });
// Umm al-Furukh: 6 rises to 10.
all('Umm al-Furukh', { husband: 1, mother: 1, fS: 2, uB: 2 },
  { husband: '3/10', mother: '1/10', fS: '2/5', uB: '1/5', awl: '6>10' });
// al-Mushtaraka.
['maliki', 'shafii'].forEach(s => check('Mushtaraka shared', { husband: 1, mother: 1, uB: 2, fB: 1 }, s,
  { husband: '1/2', mother: '1/6', uB: '2/9', fB: '1/9' }));
['hanafi', 'hanbali'].forEach(s => check('Mushtaraka not shared', { husband: 1, mother: 1, uB: 2, fB: 1 }, s,
  { husband: '1/2', mother: '1/6', uB: '1/3', fB: 'zero' }));
// Radd.
all('radd mother + daughter', { mother: 1, daughter: 1 }, { mother: '1/4', daughter: '3/4' });
all('radd with wife', { wife: 1, daughter: 1, mother: 1 }, { wife: '1/8', daughter: '21/32', mother: '7/32' });
all('husband alone', { husband: 1 }, { husband: '1/2', rest: '1/2' });
all('uterine radd', { uB: 1, uS: 1 }, { uB: '1/2', uS: '1/2' });
// Mother with two siblings excluded by the father: still 1/6.
all('mother reduced by excluded siblings', { father: 1, mother: 1, fB: 2 }, { mother: '1/6', father: '5/6', fB: 'out' });
all('mother one sibling', { father: 1, mother: 1, fB: 1 }, { mother: '1/3', father: '2/3' });
// Grandmothers share a sixth.
all('two grandmothers', { gmM: 1, gmF: 1, son: 1 }, { gmM: '1/12', gmF: '1/12', son: '5/6' });
['hanafi', 'maliki', 'shafii'].forEach(s => check('father blocks his mother', { father: 1, gmF: 1, gmM: 1, son: 1 }, s,
  { gmF: 'out', gmM: '1/6', father: '1/6', son: '2/3' }));
check('Hanbali: father with his mother', { father: 1, gmF: 1, gmM: 1, son: 1 }, 'hanbali',
  { gmF: '1/12', gmM: '1/12', father: '1/6', son: '2/3' });
// Son's daughters.
all('two daughters exclude son\'s daughter', { daughter: 2, sonDaughter: 1, fU: 1 }, { daughter: '2/3', sonDaughter: 'out', fU: '1/3' });
all('the blessed kinsman', { daughter: 2, sonDaughter: 1, sonSon: 1 }, { daughter: '2/3', sonSon: '2/9', sonDaughter: '1/9' });
// Sisters.
all('paternal sister completes 2/3', { fS: 1, pS: 1, fU: 1 }, { fS: '1/2', pS: '1/6', fU: '1/3' });
all('two full sisters exclude paternal', { fS: 2, pS: 1, fU: 1 }, { fS: '2/3', pS: 'out', fU: '1/3' });
all('sister with daughters excludes paternal brother', { daughter: 1, fS: 1, pB: 1 }, { daughter: '1/2', fS: '1/2', pB: 'out' });
all('uterine', { mother: 1, uB: 1, uS: 1, fB: 1 }, { mother: '1/6', uB: '1/6', uS: '1/6', fB: '1/2' });
all('Kalala, one sister', { fS: 1 }, { fS: '1/1' });
// The grandfather with siblings.
['maliki', 'shafii', 'hanbali'].forEach(s => {
  check('gf + full brother', { grandfather: 1, fB: 1 }, s, { grandfather: '1/2', fB: '1/2' });
  check('gf + 3 full brothers', { grandfather: 1, fB: 3 }, s, { grandfather: '1/3', fB: '2/3' });
  check('muʿādda', { grandfather: 1, fB: 1, pB: 1 }, s, { grandfather: '1/3', fB: '2/3', pB: 'out' });
  check('al-ʿAshriyya', { grandfather: 1, fS: 1, pB: 1 }, s, { grandfather: '2/5', fS: '1/2', pB: '1/10' });
  check('al-ʿIshriniyya', { grandfather: 1, fS: 1, pS: 2 }, s, { grandfather: '2/5', fS: '1/2', pS: '1/10' });
  check('daughter, gf, sister', { daughter: 1, grandfather: 1, fS: 1 }, s, { daughter: '1/2', grandfather: '1/3', fS: '1/6' });
  check('mother, gf, brother', { mother: 1, grandfather: 1, fB: 1 }, s, { mother: '1/3', grandfather: '1/3', fB: '1/3' });
  check('gf sixth only', { husband: 1, daughter: 2, mother: 1, grandfather: 1, fB: 1 }, s,
    { husband: '1/5', daughter: '8/15', mother: '2/15', grandfather: '2/15', fB: 'zero', awl: '12>15' });
  check('al-Akdariyya', { husband: 1, mother: 1, grandfather: 1, fS: 1 }, s,
    { husband: '1/3', mother: '2/9', grandfather: '8/27', fS: '4/27' });
  check('gf third of the rest', { husband: 1, grandfather: 1, fB: 2, fS: 1 }, s,
    { husband: '1/2', grandfather: '1/6', fB: '4/15', fS: '1/15' });
});
check('Hanafi: gf excludes siblings', { grandfather: 1, fB: 1, pB: 1 }, 'hanafi', { grandfather: '1/1', fB: 'out', pB: 'out' });
check('Hanafi Akdariyya', { husband: 1, mother: 1, grandfather: 1, fS: 1 }, 'hanafi',
  { husband: '1/2', mother: '1/3', grandfather: '1/6', fS: 'out' });
// Agnates further out.
all('nephew over uncle', { fN: 1, fU: 2, daughter: 1 }, { daughter: '1/2', fN: '1/2', fU: 'out' });
all('gf excludes nephew', { grandfather: 1, fN: 1, mother: 1 }, { mother: '1/3', grandfather: '2/3', fN: 'out' });
// Father with a daughter: a sixth and the rest.
all('father with daughter', { father: 1, daughter: 1 }, { daughter: '1/2', father: '1/2' });

console.log(passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);

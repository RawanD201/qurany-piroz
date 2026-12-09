/* The engine of the inheritance calculator (/inheritance/calculator/, see INHERITANCE.md): who of the
   given family inherits, who is excluded and by whom, and each heir's share as an exact fraction,
   following the four Sunni schools. It is pure, so it runs in the browser (window.QPFaraid) and in
   Node for the tests (scripts/test-faraid.js).

   Where the schools differ, `school` decides ('hanafi' | 'maliki' | 'shafii' | 'hanbali'):
   - the paternal grandfather with full or paternal siblings: Abu Hanifa has him exclude them, as the
     father does; the other three (and Abu Yusuf and Muhammad al-Shaybani) follow Zayd ibn Thabit, who
     let them share with him, with muʿādda and al-Akdariyya;
   - al-Mushtaraka: Malik and al-Shafiʿi let the full brothers share the uterine siblings' third; Abu
     Hanifa and Ahmad do not;
   - the father's mother with the father: she inherits with him only for the Hanbalis.
   The surplus with no residuary goes back to the heirs by fixed share other than a spouse (radd), as
   the Hanafis and Hanbalis hold and as the later Malikis and Shafiʿis ruled; the result notes it.

   Input (counts; missing ones are 0):
     husband (0|1), wife (0–4), son, daughter, sonSon, sonDaughter, father, mother, grandfather (the
     father's father), gmM (the mother's mother), gmF (the father's mother), fB, fS (full brothers and
     sisters), pB, pS (paternal half-siblings), uB, uS (uterine), fN, pN (sons of full and of paternal
     brothers), fU, pU (full and paternal uncles), fC, pC (sons of full and of paternal uncles).
   Output: { heirs: [{ key, count, kind, fard, share, each, by, rule, unit }], notes: [...], asl, awlTo,
     base, rest } with fractions as { n, d }. kind is 'fard', 'asaba', 'fard+asaba', 'zero' (an heir
     who is left nothing) or 'out' (excluded, by the heirs in `by`, for `rule`). */
(function (root) {
  'use strict';

  // ---------- exact fractions ----------
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function F(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  var ZERO = F(0);
  var ONE = F(1);
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function div(a, b) { return F(a.n * b.d, a.d * b.n); }
  function cmp(a, b) { return a.n * b.d - b.n * a.d; }
  function isZero(a) { return a.n === 0; }
  function sum(list) { return list.reduce(add, ZERO); }

  var KEYS = ['husband', 'wife', 'son', 'daughter', 'sonSon', 'sonDaughter', 'father', 'mother',
    'grandfather', 'gmM', 'gmF', 'fB', 'fS', 'pB', 'pS', 'uB', 'uS', 'fN', 'pN', 'fU', 'pU', 'fC', 'pC'];
  var AGNATES = ['fN', 'pN', 'fU', 'pU', 'fC', 'pC'];

  function norm(input) {
    var I = {};
    KEYS.forEach(function (k) {
      var v = Math.floor(Number(input && input[k]) || 0);
      I[k] = v > 0 ? v : 0;
    });
    ['husband', 'father', 'mother', 'grandfather', 'gmM', 'gmF'].forEach(function (k) { if (I[k] > 1) I[k] = 1; });
    if (I.wife > 4) I.wife = 4;
    if (I.husband && I.wife) I.wife = 0; // one deceased has a husband or wives, never both
    return I;
  }

  function compute(input, school) {
    school = school || 'shafii';
    var I = norm(input);
    var hanafi = school === 'hanafi';
    var hanbali = school === 'hanbali';
    var notes = [];
    var H = {};
    KEYS.forEach(function (k) {
      if (I[k]) H[k] = { key: k, count: I[k], kind: null, fard: null, share: ZERO, by: [], rule: null, unit: 1 };
    });
    function has(k) { return !!H[k] && H[k].kind !== 'out'; }
    function out(k, by, rule) {
      if (H[k] && H[k].kind !== 'out') { H[k].kind = 'out'; H[k].by = by; H[k].rule = rule; }
    }
    function note(code, data) { notes.push({ code: code, data: data || null }); }

    var sons = I.son, dau = I.daughter, ss = I.sonSon, sd = I.sonDaughter;
    var maleDesc = sons > 0 || ss > 0;
    var femDesc = dau > 0 || sd > 0;
    var anyDesc = maleDesc || femDesc;
    var sibs = I.fB + I.fS + I.pB + I.pS + I.uB + I.uS;
    var gf = I.grandfather > 0 && !I.father;

    // ---------- exclusion (ḥajb) ----------
    if (sons) { out('sonSon', ['son'], 'nearer'); out('sonDaughter', ['son'], 'nearer'); }
    else if (dau >= 2 && !ss) out('sonDaughter', ['daughter'], 'twoThirdsTaken');
    if (I.father) out('grandfather', ['father'], 'nearer');
    if (I.mother) { out('gmM', ['mother'], 'mother'); out('gmF', ['mother'], 'mother'); }
    else if (I.father && !hanbali) out('gmF', ['father'], 'fatherBlocksHisMother');
    if (I.father && I.gmF && !I.mother && hanbali) note('gmFWithFather');

    var sibBlock = sons ? 'son' : ss ? 'sonSon' : I.father ? 'father' : (gf && hanafi) ? 'grandfather' : null;
    ['fB', 'fS', 'pB', 'pS'].forEach(function (k) {
      if (sibBlock) out(k, [sibBlock], sibBlock === 'grandfather' ? 'grandfatherHanafi' : 'agnateBlock');
    });
    var gfShare = gf && !hanafi && !sibBlock && (I.fB + I.fS + I.pB + I.pS) > 0;
    if (gf && hanafi && !sons && !ss && (I.fB + I.fS + I.pB + I.pS) > 0) note('grandfatherHanafi');

    var fSmaa = false, pSmaa = false;
    if (!sibBlock && !gfShare) {
      fSmaa = I.fS > 0 && !I.fB && femDesc;
      if (I.fB) { out('pB', ['fB'], 'fullBrother'); out('pS', ['fB'], 'fullBrother'); }
      else if (fSmaa) { out('pB', ['fS'], 'sisterWithDaughters'); out('pS', ['fS'], 'sisterWithDaughters'); }
      else if (I.fS >= 2 && !I.pB) out('pS', ['fS'], 'twoThirdsTakenSisters');
      pSmaa = has('pS') && !I.fS && !I.pB && femDesc;
    }

    var uBlock = sons ? 'son' : dau ? 'daughter' : ss ? 'sonSon' : sd ? 'sonDaughter' : I.father ? 'father' : gf ? 'grandfather' : null;
    if (uBlock) { out('uB', [uBlock], 'uterineBlock'); out('uS', [uBlock], 'uterineBlock'); }

    // The more distant agnates: any nearer agnate who is present excludes them.
    var nearer = [];
    if (sons) nearer.push('son');
    if (ss && has('sonSon')) nearer.push('sonSon');
    if (I.father) nearer.push('father');
    if (gf) nearer.push('grandfather');
    if (has('fB')) nearer.push('fB');
    if (fSmaa) nearer.push('fS');
    if (has('pB')) nearer.push('pB');
    if (pSmaa) nearer.push('pS');
    AGNATES.forEach(function (k) {
      if (!I[k]) return;
      if (nearer.length) out(k, [nearer[0]], 'agnateOrder');
      nearer.push(k);
    });

    // ---------- the fixed shares (furūḍ) ----------
    var spouse = null;
    if (H.husband) { H.husband.kind = 'fard'; H.husband.fard = anyDesc ? F(1, 4) : F(1, 2); H.husband.rule = anyDesc ? 'husbandQuarter' : 'husbandHalf'; spouse = 'husband'; }
    if (H.wife) { H.wife.kind = 'fard'; H.wife.fard = anyDesc ? F(1, 8) : F(1, 4); H.wife.rule = anyDesc ? 'wifeEighth' : 'wifeQuarter'; spouse = 'wife'; }

    if (H.mother) {
      H.mother.kind = 'fard';
      if (anyDesc) { H.mother.fard = F(1, 6); H.mother.rule = 'motherSixthDesc'; }
      else if (sibs >= 2) { H.mother.fard = F(1, 6); H.mother.rule = 'motherSixthSiblings'; }
      else if (I.father && spouse) {
        H.mother.fard = mul(F(1, 3), sub(ONE, H[spouse].fard));
        H.mother.rule = 'umariyya';
        note('umariyya', { spouse: spouse });
      } else {
        H.mother.fard = F(1, 3);
        H.mother.rule = 'motherThird';
        if (gf && spouse) note('umariyyaGrandfather');
      }
    }

    var gms = ['gmM', 'gmF'].filter(has);
    gms.forEach(function (k) { H[k].kind = 'fard'; H[k].fard = F(1, 6 * gms.length); H[k].rule = gms.length > 1 ? 'grandmothersShare' : 'grandmotherSixth'; });

    function fatherLike(k, prefix) {
      if (maleDesc) { H[k].kind = 'fard'; H[k].fard = F(1, 6); H[k].rule = prefix + 'SixthSon'; }
      else if (femDesc) { H[k].kind = 'fard+asaba'; H[k].fard = F(1, 6); H[k].rule = prefix + 'SixthAndRest'; }
      else { H[k].kind = 'asaba'; H[k].rule = prefix + 'Rest'; }
    }
    if (I.father) fatherLike('father', 'father');
    if (gf && !gfShare) fatherLike('grandfather', 'grandfather');

    if (H.daughter) {
      if (sons) { H.daughter.kind = 'asaba'; H.daughter.rule = 'daughterWithSon'; }
      else { H.daughter.kind = 'fard'; H.daughter.fard = dau === 1 ? F(1, 2) : F(2, 3); H.daughter.rule = dau === 1 ? 'daughterHalf' : 'daughtersTwoThirds'; }
    }
    if (has('sonDaughter')) {
      if (ss) { H.sonDaughter.kind = 'asaba'; H.sonDaughter.rule = 'sonDaughterWithSonSon'; }
      else if (!dau) { H.sonDaughter.kind = 'fard'; H.sonDaughter.fard = sd === 1 ? F(1, 2) : F(2, 3); H.sonDaughter.rule = sd === 1 ? 'sonDaughterHalf' : 'sonDaughtersTwoThirds'; }
      else { H.sonDaughter.kind = 'fard'; H.sonDaughter.fard = F(1, 6); H.sonDaughter.rule = 'sonDaughterSixth'; note('takmila'); }
    }
    if (has('sonSon')) { H.sonSon.kind = 'asaba'; H.sonSon.rule = 'sonSonRest'; }
    if (H.son) { H.son.kind = 'asaba'; H.son.rule = 'sonRest'; }

    if (!gfShare) {
      if (has('fB')) { H.fB.kind = 'asaba'; H.fB.rule = 'fullBrotherRest'; }
      if (has('fS')) {
        if (I.fB) { H.fS.kind = 'asaba'; H.fS.rule = 'fullSisterWithBrother'; }
        else if (fSmaa) { H.fS.kind = 'asaba'; H.fS.rule = 'fullSisterWithDaughters'; note('sisterWithDaughters'); }
        else { H.fS.kind = 'fard'; H.fS.fard = I.fS === 1 ? F(1, 2) : F(2, 3); H.fS.rule = I.fS === 1 ? 'fullSisterHalf' : 'fullSistersTwoThirds'; }
      }
      if (has('pB')) { H.pB.kind = 'asaba'; H.pB.rule = 'paternalBrotherRest'; }
      if (has('pS')) {
        if (I.pB) { H.pS.kind = 'asaba'; H.pS.rule = 'paternalSisterWithBrother'; }
        else if (pSmaa) { H.pS.kind = 'asaba'; H.pS.rule = 'paternalSisterWithDaughters'; note('sisterWithDaughters'); }
        else if (!I.fS) { H.pS.kind = 'fard'; H.pS.fard = I.pS === 1 ? F(1, 2) : F(2, 3); H.pS.rule = I.pS === 1 ? 'paternalSisterHalf' : 'paternalSistersTwoThirds'; }
        else { H.pS.kind = 'fard'; H.pS.fard = F(1, 6); H.pS.rule = 'paternalSisterSixth'; note('takmilaSisters'); }
      }
    }

    var uN = (has('uB') ? I.uB : 0) + (has('uS') ? I.uS : 0);
    var uPool = uN === 0 ? ZERO : uN === 1 ? F(1, 6) : F(1, 3);
    ['uB', 'uS'].forEach(function (k) {
      if (!has(k)) return;
      H[k].kind = 'fard';
      H[k].fard = mul(uPool, F(I[k], uN));
      H[k].rule = uN === 1 ? 'uterineSixth' : 'uterineThird';
    });

    AGNATES.forEach(function (k) { if (has(k)) { H[k].kind = 'asaba'; H[k].rule = 'agnateRest'; } });

    // The fixed shares as they stand, before ʿawl or radd.
    function fardHolders() { return KEYS.filter(function (k) { return has(k) && H[k].fard; }); }
    function totalFard() { return sum(fardHolders().map(function (k) { return H[k].fard; })); }
    var asl = fardHolders().reduce(function (m, k) { return lcm(m, H[k].fard.d); }, 1);

    // ---------- the residuary group (ʿaṣaba), nearest first ----------
    var group = null; // [[key, weight]]
    if (sons) group = [['son', 2], ['daughter', 1]];
    else if (has('sonSon')) group = [['sonSon', 2], ['sonDaughter', 1]];
    else if (I.father) group = [['father', 1]];
    else if (gf && !gfShare) group = [['grandfather', 1]];
    else if (!gfShare) {
      if (has('fB')) group = [['fB', 2], ['fS', 1]];
      else if (fSmaa) group = [['fS', 1]];
      else if (has('pB')) group = [['pB', 2], ['pS', 1]];
      else if (pSmaa) group = [['pS', 1]];
      else {
        var ag = AGNATES.filter(has)[0];
        if (ag) group = [[ag, 1]];
      }
    }
    if (group) group = group.filter(function (g) { return has(g[0]); });

    function shareOut(amount, grp) {
      var units = grp.reduce(function (s, g) { return s + H[g[0]].count * g[1]; }, 0);
      grp.forEach(function (g) {
        H[g[0]].unit = g[1];
        H[g[0]].share = add(H[g[0]].share, mul(amount, F(H[g[0]].count * g[1], units)));
      });
    }

    var awlTo = null;
    var rest = ZERO;

    if (gfShare) {
      // ---------- the grandfather with the siblings (Zayd ibn Thabit) ----------
      var gfH = H.grandfather;
      var sisters1 = I.fS + I.pS === 1 && !I.fB && !I.pB && !I.uB && !I.uS;
      if (spouse === 'husband' && H.mother && !anyDesc && sisters1 && gms.length === 0) {
        // al-Akdariyya: 1/2, 1/3, 1/6 and 1/2 rise to 9; the grandfather and the sister then join
        // their 1 + 3 and split it two to one, out of 27.
        var sis = I.fS ? 'fS' : 'pS';
        H.husband.share = F(9, 27);
        H.mother.share = F(6, 27);
        gfH.kind = 'fard'; gfH.fard = F(1, 6); gfH.share = F(8, 27); gfH.rule = 'grandfatherAkdariyya';
        H[sis].kind = 'fard'; H[sis].fard = F(1, 2); H[sis].share = F(4, 27); H[sis].rule = 'sisterAkdariyya';
        note('akdariyya');
        note('awl', { asl: 6, to: 9 });
        return finish(6, 9);
      }
      var T = totalFard();
      var R = sub(ONE, T);
      fardHolders().forEach(function (k) { H[k].share = H[k].fard; });
      var sibKeys = ['fB', 'fS', 'pB', 'pS'].filter(has);
      if (cmp(R, F(1, 6)) <= 0) {
        gfH.kind = 'fard'; gfH.fard = F(1, 6); gfH.rule = 'grandfatherSixthOnly';
        sibKeys.forEach(function (k) { H[k].kind = 'zero'; H[k].rule = 'siblingsNothingWithGrandfather'; });
        note('grandfatherSiblings', { method: 'sixth' });
        asl = lcm(asl, 6);
        var T2 = add(T, F(1, 6));
        if (cmp(T2, ONE) > 0) {
          awlTo = T2.n * (asl / T2.d);
          fardHolders().forEach(function (k) { H[k].share = div(H[k].fard, T2); });
          note('awl', { asl: asl, to: awlTo });
        } else {
          gfH.share = F(1, 6);
        }
        return finish(asl, awlTo);
      }
      var U = 2 + 2 * I.fB + I.fS + 2 * I.pB + I.pS;
      var options = [{ m: 'muqasama', v: mul(R, F(2, U)) }];
      if (isZero(T)) options.push({ m: 'thirdOfAll', v: F(1, 3) });
      else { options.push({ m: 'thirdOfRest', v: mul(R, F(1, 3)) }); options.push({ m: 'sixth', v: F(1, 6) }); }
      var best = options.reduce(function (a, b) { return cmp(b.v, a.v) > 0 ? b : a; });
      gfH.share = best.v;
      gfH.kind = best.m === 'muqasama' ? 'asaba' : 'fard';
      gfH.rule = 'grandfather_' + best.m;
      note('grandfatherSiblings', { method: best.m, options: options });
      var R2 = sub(R, best.v);
      var muadda = (I.fB + I.fS) > 0 && (I.pB + I.pS) > 0;
      if (muadda) note('muadda');
      if (I.fB) {
        H.fB.kind = 'asaba'; H.fB.rule = 'fullBrotherWithGrandfather';
        if (has('fS')) { H.fS.kind = 'asaba'; H.fS.rule = 'fullSisterWithGrandfather'; }
        shareOut(R2, [['fB', 2], ['fS', 1]].filter(function (g) { return has(g[0]); }));
        ['pB', 'pS'].forEach(function (k) { if (has(k)) { out(k, ['fB'], 'muadda'); } });
      } else if (I.fS && muadda) {
        var cap = I.fS === 1 ? F(1, 2) : F(2, 3);
        var take = cmp(R2, cap) < 0 ? R2 : cap;
        H.fS.kind = 'asaba'; H.fS.rule = 'fullSisterMuadda'; H.fS.share = take;
        var left = sub(R2, take);
        var pg = [['pB', 2], ['pS', 1]].filter(function (g) { return has(g[0]); });
        if (isZero(left)) pg.forEach(function (g) { H[g[0]].kind = 'zero'; H[g[0]].rule = 'muaddaNothingLeft'; });
        else { pg.forEach(function (g) { H[g[0]].kind = 'asaba'; H[g[0]].rule = 'paternalAfterMuadda'; }); shareOut(left, pg); }
      } else {
        var sg = [['fS', 1], ['pB', 2], ['pS', 1]].filter(function (g) { return has(g[0]); });
        sg.forEach(function (g) { H[g[0]].kind = 'asaba'; H[g[0]].rule = 'siblingWithGrandfather'; });
        shareOut(R2, sg);
      }
      return finish(null, null);
    }

    // ---------- the general case ----------
    var total = totalFard();
    fardHolders().forEach(function (k) { H[k].share = H[k].fard; });

    if (cmp(total, ONE) > 0) {
      // ʿawl: the shares are more than the whole, so each shrinks in proportion.
      awlTo = total.n * (asl / total.d);
      fardHolders().forEach(function (k) { H[k].share = div(H[k].fard, total); });
      if (group) group.forEach(function (g) { if (H[g[0]].kind === 'asaba') { H[g[0]].kind = 'zero'; H[g[0]].rule = 'nothingLeft'; } });
      note('awl', { asl: asl, to: awlTo });
    } else if (cmp(total, ONE) === 0) {
      if (group && group.some(function (g) { return H[g[0]].kind === 'asaba'; })) {
        var full = group.some(function (g) { return g[0] === 'fB'; });
        if (full && uN >= 2 && (school === 'maliki' || school === 'shafii')) {
          // al-Mushtaraka: the full siblings join the uterine ones in their third, by head.
          var heads = uN + I.fB + (has('fS') ? I.fS : 0);
          ['uB', 'uS', 'fB', 'fS'].forEach(function (k) {
            if (!has(k)) return;
            H[k].share = mul(F(1, 3), F(H[k].count, heads));
            if (k === 'fB' || k === 'fS') { H[k].kind = 'fard'; H[k].rule = 'mushtaraka'; }
          });
          note('mushtaraka', { shared: true });
        } else {
          group.forEach(function (g) { if (H[g[0]].kind === 'asaba') { H[g[0]].kind = 'zero'; H[g[0]].rule = 'nothingLeft'; } });
          if (full && uN >= 2) note('mushtaraka', { shared: false });
        }
      }
    } else {
      var R0 = sub(ONE, total);
      if (group && group.length) {
        shareOut(R0, group);
      } else {
        // radd: the surplus goes back to the heirs by fixed share, other than a spouse.
        var back = fardHolders().filter(function (k) { return k !== 'husband' && k !== 'wife'; });
        var G = sum(back.map(function (k) { return H[k].fard; }));
        if (back.length) {
          back.forEach(function (k) { H[k].share = add(H[k].fard, mul(R0, div(H[k].fard, G))); });
          note('radd', { spouse: spouse });
        } else {
          rest = R0;
          note(spouse ? 'restSpouseOnly' : 'restNoHeirs');
        }
      }
    }
    return finish(asl, awlTo);

    function finish(aslOut, awlOut) {
      var heirs = KEYS.filter(function (k) { return H[k]; }).map(function (k) {
        var h = H[k];
        if (h.kind === null) h.kind = 'zero';
        if (h.kind === 'out') h.share = ZERO;
        h.each = F(h.share.n, h.share.d * h.count);
        return h;
      });
      var base = heirs.reduce(function (m, h) { return isZero(h.each) ? m : lcm(m, h.each.d); }, rest.n ? rest.d : 1);
      var check = add(sum(heirs.map(function (h) { return h.share; })), rest);
      if (cmp(check, ONE) !== 0 && heirs.some(function (h) { return !isZero(h.share); })) {
        throw new Error('faraid: shares do not add up to the estate: ' + check.n + '/' + check.d);
      }
      return { heirs: heirs, notes: notes, asl: aslOut, awlTo: awlOut, base: base, rest: rest, school: school, input: I };
    }
  }

  var api = { compute: compute, F: F, add: add, sub: sub, mul: mul, div: div, cmp: cmp, lcm: lcm, KEYS: KEYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QPFaraid = api;
})(typeof window !== 'undefined' ? window : this);

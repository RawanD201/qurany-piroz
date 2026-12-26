// The line itself, for /lineage/ (see LINEAGE.md): draws the lineage at any moment t (seconds) on a
// canvas, so the page can play it, pause it and jump anywhere in it.
//
// Everything is worked out once, when the engine is made: the timeline, who is born and dies
// when, and where every line runs, so drawing a moment is only drawing. The picture is laid out
// in a fixed space 1080 wide; its height H follows the shape of the screen (1500–2340), and the
// canvas is scaled to fit. The random "other sons and daughters" lines come from a fixed seed,
// so the picture is the same on every visit.
//
// QPLineageEngine.create(canvas, data, lang, opts) -> engine; data is QPLineageData.build(...),
// lang is 'ckb', 'ar' or 'en'.
//
// With data.J (Jesus's line) the picture has two columns from Abraham on, Muhammad's on the side
// where reading starts and Jesus's on the other. People then belong to a group: 0 the trunk, 1
// Muhammad's column, 2 Jesus's. A version with one line has group 0 only. Heights are counted in
// "generations" (s): exactly that with one line; with two, a height shared by both columns that
// grows evenly with time after the split, since the two lines are born at different paces.
(function () {
  'use strict';

  // Arabic script in Vazirmatn (the site's font); ﷺ, which Vazirmatn does not have, from Amiri
  // Quran (the page declares it as QPSalawat for that one character).
  var FONTS = {
    en: { ui: '"Helvetica Neue", Helvetica, Arial, QPSalawat, Vazirmatn, sans-serif',
      cap: 'italic {S}px Georgia, "Times New Roman", QPSalawat, Vazirmatn, serif', capSize: 46,
      num: '"Helvetica Neue", Helvetica, Arial, sans-serif', sec: 'Vazirmatn, QPSalawat, sans-serif', rtl: false },
    ar: { ui: 'Vazirmatn, QPSalawat, sans-serif', cap: '{S}px Vazirmatn, QPSalawat, sans-serif', capSize: 46,
      num: 'Vazirmatn, sans-serif', preScale: 0.62, rtl: true },
    ckb: { ui: 'Vazirmatn, QPSalawat, sans-serif', cap: '{S}px Vazirmatn, QPSalawat, sans-serif', capSize: 46,
      num: 'Vazirmatn, sans-serif', preScale: 0.62, rtl: true }
  };

  function create(canvas, D, LANG, opts) {
    opts = opts || {};
    var GEN = D.GEN, EXTRA = D.EXTRA, ERAS = D.ERAS, CAPTIONS = D.CAPTIONS, S_FLOOD = D.S_FLOOD;
    var W = 1080, CX = 540, ROW = 708;
    var TWO = !!D.J;
    var H = 1920, scale = 1;
    var F = FONTS[LANG], S = D.STR[LANG], RTL = F.rtl;
    var ctx = canvas.getContext('2d');
    var STRIDE = opts.lite ? 2 : 1;
    var COLX = [CX, RTL ? 810 : 270, RTL ? 270 : 810]; // the middle of each group's column

    // ---------- helpers ----------
    var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
    var sstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    var easeIn = function (t) { return t * t * t; };
    var rgba = function (c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + clamp(a, 0, 1).toFixed(4) + ')'; };
    var mix = function (a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
    var AD = '٠١٢٣٤٥٦٧٨٩';
    var digits = function (s) { return RTL ? String(s).replace(/[0-9]/g, function (d) { return AD[+d]; }) : String(s); };
    function rng(seed) {
      return function () {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    var R = rng(20261205);
    // A prophet's name carries its honorific, drawn smaller than the name (see QPLineageData.PROPHETS).
    var HON = { en: '(PBUH)', ar: '(عليه السلام)', ckb: '(د.خ)' }[LANG], PROPHETS = D.PROPHETS || [];
    var nameOf = function (o) { return o[LANG] + (PROPHETS.indexOf(o.en) >= 0 ? ' \u0001' + HON + '\u0002' : ''); };

    var starred = function (o) { return TWO && (PROPHETS.indexOf(o.en) >= 0 || o.en === 'MUHAMMAD ﷺ'); };

    // ---------- timeline ----------
    var INTRO = 2.1, OUTRO = 9.6;
    var N = GEN.length;
    var T = [INTRO], i, DURATION, KX, KY = [];
    if (TWO) {
      T = D.T;                 // births on the trunk and Muhammad's line; T[N] starts the view of the whole tree
      DURATION = D.DURATION;
      KX = T.slice(0, 21).concat([T[N - 1], T[N], DURATION]);
      for (i = 0; i <= 20; i++) KY.push(i);
      KY.push(20 + 0.47 * (T[N - 1] - T[20]));
      KY.push(KY[21] + 1.2, KY[21] + 1.7);
    } else {
      for (i = 0; i < N; i++) T.push(T[i] + GEN[i][3]);
      DURATION = T[N] + OUTRO;
      KX = T.slice(0, N).concat([T[N], DURATION]);
      for (i = 0; i < N; i++) KY.push(i);
      KY.push(N - 1 + 0.72, N - 1 + 1.85);
    }
    // s(t): generations as a function of time, monotone cubic (Fritsch–Carlson) through the births.
    var m = (function () {
      var n = KX.length, d = [], mm = new Array(n);
      for (var i = 0; i < n - 1; i++) d.push((KY[i + 1] - KY[i]) / (KX[i + 1] - KX[i]));
      mm[0] = d[0]; mm[n - 1] = d[n - 2];
      for (i = 1; i < n - 1; i++) {
        if (d[i - 1] * d[i] <= 0) mm[i] = 0;
        else {
          var w1 = 2 * (KX[i + 1] - KX[i]) + (KX[i] - KX[i - 1]), w2 = (KX[i + 1] - KX[i]) + 2 * (KX[i] - KX[i - 1]);
          mm[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
        }
      }
      return mm;
    })();
    function sOf(t) {
      if (t <= KX[0]) return 0;
      if (t >= KX[KX.length - 1]) return KY[KY.length - 1];
      var i = 0; while (KX[i + 1] < t) i++;
      var h = KX[i + 1] - KX[i], u = (t - KX[i]) / h;
      var h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
      return h00 * KY[i] + h10 * h * m[i] + h01 * KY[i + 1] + h11 * h * m[i + 1];
    }
    function tOf(s) { var a = KX[0], b = DURATION; for (var k = 0; k < 50; k++) { var c = (a + b) / 2; if (sOf(c) < s) a = c; else b = c; } return (a + b) / 2; }

    // ---------- people ----------
    var DS = 0.004, SMAX = KY[KY.length - 1] + 0.01, NSTEP = Math.ceil(SMAX / DS) + 2;
    var P = [], byId = {};
    var eraKeys = GEN.map(function (g) { return g[4]; });
    var eraColor = function (s) { return ERAS[eraKeys[clamp(Math.floor(s), 0, N - 1)]].c; };
    var PINK = [240, 168, 188];
    // Jesus's line by its own index: the trunk's generations, then his. JT = when each is born.
    var J0 = D.J_FROM, JKEYS = [], JT = [];
    if (TWO) {
      JKEYS = eraKeys.slice(0, J0).concat(D.J.map(function (g) { return g[4]; }));
      JT = T.slice(0, J0).concat(D.J.map(function (g) { return g[3]; }));
    }
    // Where a point of a line, counted in its own generations, falls in the picture's height s.
    var posOf = function (times) { return times.map(function (t) { return sOf(t); }); };
    var POS = TWO ? { M: posOf(T.slice(0, N)), J: posOf(JT) } : null;
    function at(ch, x) {
      if (!TWO) return x;
      var q = POS[ch], n = q.length - 1, i = clamp(Math.floor(x), 0, n);
      return i >= n ? q[n] + (x - n) : q[i] + (x - i) * (q[i + 1] - q[i]);
    }
    // MAIN: Muhammad's line from its first generation, then Jesus's own part of his line. n = the
    // generation's number, t = its birth, tNext = the next birth on its line, next = who that is.
    var MAIN = [];
    for (i = 0; i < N; i++) {
      var g0 = GEN[i], ex = g0[5] || {};
      MAIN.push({ kind: 'main', idx: i, b: at('M', i), end: at('M', i + (ex.life || 2.3)), parent: i ? MAIN[i - 1] : null,
        name: { en: g0[0], ar: g0[1], ckb: g0[2] }, label: true, color: ERAS[g0[4]].c, disputed: !!ex.disputed,
        survivor: !!ex.survivor, ghosts: i === N - 1 ? 0 : 3, side: (i + (D.SIDE_OFF || 0)) % 2 ? 1 : -1, depth: 0,
        src: { main: i }, ch: 'M', grp: TWO && i >= 20 ? 1 : 0, era: g0[4], n: i + 1, approx: i >= D.APPROX_FROM, last: i === N - 1,
        t: T[i], tNext: T[i + 1], glow: [255, 214, 140], mi: i });
    }
    if (TWO) D.J.forEach(function (g, j) {
      var i = J0 + j, ex = g[5], last = j === D.J.length - 1;
      MAIN.push({ kind: 'main', idx: i, b: at('J', i), end: at('J', i + (ex.life || 2.3)), parent: j ? MAIN[N + j - 1] : MAIN[J0 - 1],
        name: { en: g[0], ar: g[1], ckb: g[2] }, label: true, color: ex.c || ERAS[g[4]].c, disputed: !!ex.disputed,
        survivor: false, ghosts: ex.ghosts !== undefined ? ex.ghosts : 3, side: i % 2 ? 1 : -1, depth: 0,
        src: { j: i, f: ex.f }, ch: 'J', grp: 2, era: g[4], n: i + 1, approx: i >= D.J_APPROX, last: last,
        t: g[3], tNext: last ? T[N] : D.J[j + 1][3], glow: ex.c, mi: N + j });
    });
    // The bright path passes from each person to the next one born on it (from Abraham, to the later
    // of his two sons: until then the trunk goes on).
    MAIN.forEach(function (p) { if (p.parent) p.parent.next = p; });
    var LASTS = MAIN.filter(function (p) { return p.last; });
    var extras = EXTRA.map(function (e, j) {
      var ch = e.c || 'M', jl = ch === 'J';
      var parent = e.p !== undefined ? null : MAIN[jl ? N + e.g - 1 - J0 : e.g - 1];
      var gb = e.b !== undefined ? e.b : e.g + e.dt; // in generations of its line
      var b = at(ch, gb), grp = !TWO ? 0 : (jl ? 2 : (gb >= 20 ? 1 : 0));
      var cv = e.converge && TWO ? [at(ch, e.converge[0]), at(ch, e.converge[1]), e.converge[2] * 0.6] : e.converge;
      return { kind: e.kind, b: b, end: e.end !== undefined ? at(ch, e.end) : (TWO ? at(ch, gb + (e.life || 1.8)) : b + (e.life || 1.8)), pid: e.p, parent: parent, id: e.id,
        name: e.en ? { en: e.en, ar: e.ar, ckb: e.ckb } : null, label: !!e.en && !e.unl && !e.hide, survivor: !!e.survivor,
        ghosts: e.ghosts || 0, converge: cv, hl: e.hl, side: e.side || (j % 2 ? 1 : -1) * (e.dt < 0 ? -1 : 1), depth: 0,
        src: e, grp: grp,
        base: !TWO ? null : (e.kind === 'maternal' ? PINK : ERAS[(jl ? JKEYS : eraKeys)[clamp(Math.floor(gb), 0, (jl ? JKEYS : eraKeys).length - 1)]].c) };
    });
    extras.forEach(function (e) { if (e.id) byId[e.id] = e; });
    extras.forEach(function (e) { if (e.pid) e.parent = byId[e.pid]; });
    // With two lines the colour goes with the person's own line (base), not with the height.
    MAIN.forEach(function (p) { p.base = p.color; });
    P.concat(MAIN, extras).forEach(function (p) { p.star = !!p.name && starred(p.name); });
    var colorFor = function (p) { return TWO ? p.base : (p.kind === 'maternal' ? PINK : eraColor(p.b)); };

    // Births in order, with the unnamed "other sons and daughters" (ghost lines) they spawn.
    var queue = [];
    MAIN.forEach(function (p) { queue.push({ s: p.b, p: p }); });
    extras.forEach(function (p) { queue.push({ s: p.b, p: p }); });
    var MAXG = 105;
    var ghostsAlive = [];
    function aliveGhostCount(s, grp) { var n = 0; for (var q = 0; q < ghostsAlive.length; q++) { var g = ghostsAlive[q]; if (g.grp === grp && g.b <= s && s < g.end) n++; } return n; }
    function floodCut(p) { if (!p.survivor && p.b < S_FLOOD && p.end > S_FLOOD && !(p.kind === 'main' && p.idx >= 9)) p.end = S_FLOOD; }
    while (queue.length) {
      queue.sort(function (a, b) { return a.s - b.s; });
      var ev = queue.shift();
      var p = ev.p;
      if (ev.ghostOf) {
        var par = ev.ghostOf;
        if (!(par.b <= ev.s && ev.s < par.end - 0.05) || ev.s > SMAX - 0.3) continue;
        if (aliveGhostCount(ev.s, par.grp) >= (par.grp ? 52 : MAXG)) continue;
        var life = 0.8 + R() * 1.5;
        p = { kind: 'ghost', b: ev.s, end: ev.s + life, parent: par, depth: par.depth + 1, grp: par.grp, base: par.base,
          color: mix(colorFor(par), [150, 150, 175], 0.35), side: R() < 0.5 ? -1 : 1, ghosts: 0 };
        p.ghosts = p.depth === 1 ? (R() < 0.8 ? 1 + (R() < 0.55 ? 1 : 0) : 0) : (p.depth === 2 ? (R() < 0.55 ? 1 : 0) : (p.depth === 3 && R() < 0.25 ? 1 : 0));
        ghostsAlive.push(p);
      }
      floodCut(p);
      if (!p.color) p.color = colorFor(p);
      p.id2 = P.length; P.push(p);
      for (var gk = 0; gk < p.ghosts; gk++) {
        var span = Math.max(0.2, p.end - p.b - 0.3);
        queue.push({ s: p.b + 0.25 + R() * span, ghostOf: p });
      }
    }
    // Noah's line survives the Flood; the generations before him end at it.
    MAIN.forEach(function (p) { if (p.idx < 9 && p.end > S_FLOOD) p.end = S_FLOOD; });

    // ---------- where every line runs ----------
    var k0 = function (p) { return Math.max(0, Math.round(p.b / DS)); };
    var k1 = function (p) { return Math.min(NSTEP - 1, Math.round(p.end / DS)); };
    P.forEach(function (p) {
      p.k0 = k0(p); p.k1 = k1(p); p.xs = new Float32Array(p.k1 - p.k0 + 1); p.v = 0; p.x = CX;
      if (p.label) { p.ly = new Float32Array(p.k1 - p.k0 + 1); p.la = new Float32Array(p.k1 - p.k0 + 1); p.curL = -1; p.lyCur = 0; p.laCur = 0; }
    });
    var births = new Map(), deaths = new Map();
    P.forEach(function (p) {
      if (!births.has(p.k0)) births.set(p.k0, []); births.get(p.k0).push(p);
      if (!deaths.has(p.k1)) deaths.set(p.k1, []); deaths.get(p.k1).push(p);
    });
    // Each group has its own row of people (left to right), the person in focus, and its spacing.
    var NG = TWO ? 3 : 1, orders = [[], [], []], foc = [null, null, null], spC = [95, 64, 64], gList = [];
    var bSplit = TWO ? [0, MAIN[20].b, MAIN[N].b] : null;
    // Where the middle of a group is at height s: the columns part from the trunk as their lines are born.
    var center = function (g, s) { return g ? lerp(CX, COLX[g], 1 - Math.pow(1 - clamp((s - bSplit[g]) / 1.5, 0, 1), 2.2)) : CX; };
    var OMEGA = 5.6;
    var LBL_FONT = RTL ? '600 23px ' + F.ui : '500 21px ' + F.ui;
    var FOC_FONT = RTL ? '700 31px ' + F.ui : '700 29px ' + F.ui;
    var SEC_FONT = '700 26px ' + (F.sec || F.ui);
    // Text between \u0001 and \u0002 (an honorific) is drawn at 70% of the size: [text, small] runs.
    function honRuns(txt) {
      if (txt.indexOf('\u0001') < 0) return null;
      return txt.split(/\u0001|\u0002/).map(function (r, i) { return [r, i % 2 === 1]; }).filter(function (r) { return r[0]; });
    }
    function smallFont(font) { return font.replace(/(\d+(?:\.\d+)?)px/, function (m, n) { return Math.round(n * 0.7) + 'px'; }); }
    function measure(font, txt, ls) {
      var R = honRuns(txt);
      if (R) return R.reduce(function (w, r) { return w + measure(r[1] ? smallFont(font) : font, r[0], ls); }, 0);
      ctx.font = font; ctx.letterSpacing = ls || '0px'; var w = ctx.measureText(txt).width; ctx.letterSpacing = '0px'; return w;
    }
    var STARW = 20; // a star and the space after it, before a prophet's name
    P.forEach(function (p) { if (p.label) p.lw = measure(LBL_FONT, nameOf(p.name), RTL ? '0px' : '1px') + (p.star ? STARW : 0); });
    MAIN.forEach(function (p) {
      p.sec = p.name.ar.replace(' ﷺ', '');
      p.fw = measure(FOC_FONT, nameOf(p.name), RTL ? '0px' : '1px') + (LANG === 'en' ? 14 + measure(SEC_FONT, p.sec) : 0) + (p.star ? STARW + 4 : 0);
    });
    var LVL0 = ROW - 36, LVLH = 38, MAXL = TWO ? 5 : 4;
    var focusAt = orders.map(function () { return new Int16Array(NSTEP).fill(-1); });
    var placed = [[], [], [], [], [], []];
    // The middle of the name in focus: over its line, but on its own half of the picture, so that
    // Ishmael's and Isaac's names do not meet while the columns part.
    var focusX = function (p, x, s) {
      if (!p.grp) return x;
      var half = p.fw / 2 + 16, own = COLX[p.grp] < CX ? Math.min(x, CX - half) : Math.max(x, CX + half);
      return p.grp === 1 ? lerp(x, own, sstep(bSplit[1], bSplit[1] + 0.35, s)) : own;
    };
    // A name's middle: over its line, but with two columns never past the picture's edge.
    var labelX = function (p, x) { return TWO ? clamp(x, p.lw / 2 + 14, W - p.lw / 2 - 14) : x; };
    var fits = function (lv, a, b) { var r = placed[lv]; for (var q = 0; q < r.length; q++) if (!(b < r[q][0] || a > r[q][1])) return false; return true; };
    for (var k = 0; k < NSTEP; k++) {
      var s = k * DS;
      var bs = births.get(k);
      if (bs) for (var bi = 0; bi < bs.length; bi++) {
        var c = bs[bi], cpar = c.parent;
        if (c.kind === 'ghost') {
          var rr = rng(c.id2 * 7919 + 17); rr();
          var dir = rr() < 0.5 ? -1 : 1, off = dir * (c.grp ? 20 + rr() * 118 : 26 + rr() * 150), gC = c.grp ? COLX[c.grp] : CX;
          c.x = cpar.x; c.v = cpar.v * 0.3; c.tx0 = cpar.x + off;
          if (c.grp) c.tx0 = clamp(c.tx0, gC - 236, gC + 236);
          if (Math.abs(c.tx0 - gC) < 16) c.tx0 = gC + dir * 16;
          gList.push(c); continue;
        }
        var row = orders[c.grp];
        var ix = cpar ? row.indexOf(cpar) : -1;
        if (ix < 0) { row.push(c); c.x = TWO && cpar ? cpar.x : CX; }
        else { row.splice(c.side < 0 ? ix : ix + 1, 0, c); c.x = cpar.x; c.v = cpar.v * 0.5; }
        if (c.kind === 'main') foc[c.grp] = c;
      }
      for (var gi0 = 0; gi0 < NG; gi0++) {
      var order = orders[gi0], focus = foc[gi0];
      if (!focus) continue;
      focusAt[gi0][k] = focus.mi;
      if (!order.length) continue;
      // targets: everyone alive spaced out around the person in focus
      var n = order.length, u = new Float32Array(n), C = center(gi0, s);
      var fI = Math.max(0, order.indexOf(focus));
      for (i = 1; i < n; i++) u[i] = u[i - 1] + 1;
      var uf = u[fI];
      var nMin = 0, nMax = 0;
      for (i = 0; i < n; i++) { var dd = u[i] - uf; if (order[i].kind !== 'ghost') { nMin = Math.min(nMin, dd); nMax = Math.max(nMax, dd); } }
      var sp = Math.min(gi0 ? 72 : 95, (gi0 ? 222 : 455) / Math.max(-nMin, nMax, 0.5));
      spC[gi0] += (sp - spC[gi0]) * 0.03;
      for (i = 0; i < n; i++) {
        p = order[i];
        var tx = C + (u[i] - uf) * spC[gi0];
        var cw = 0, cxT = C;
        if (p.converge) { cw = sstep(p.converge[0], p.converge[1], s); cxT = C + (p.converge[2] || 0); tx = lerp(tx, cxT, cw); }
        if (p.tx === undefined) p.tx = tx; else p.tx += (tx - p.tx) * (p.kind === 'ghost' ? 0.022 : 0.035);
        var om = p.kind === 'ghost' ? 4.2 : OMEGA;
        p.v += (om * om * (p.tx - p.x) - 2 * om * p.v) * DS;
        p.x += p.v * DS;
        if (cw > 0) { p.x = lerp(p.x, cxT, cw * cw); p.v *= 1 - cw; }
        p.xs[k - p.k0] = p.x;
      }
      }
      for (i = 0; i < gList.length; i++) {
        var q = gList[i];
        q.v += (16 * (q.tx0 - q.x) - 8 * q.v) * DS;
        q.x += q.v * DS;
        q.xs[k - q.k0] = q.x;
      }
      // name labels: up to five rows above the line, each keeping its row while it fits
      for (i = 0; i <= MAXL; i++) placed[i].length = 0;
      // once the columns are there, Abraham gives up the focus to his two sons
      var inFocus = foc.filter(function (f, g) { return f && (g || !foc[1]); });
      inFocus.forEach(function (f) { var fhw = f.fw / 2 + 18, fx = focusX(f, f.x, s); placed[0].push([fx - fhw, fx + fhw]); });
      var everyone = TWO ? orders[0].concat(orders[1], orders[2]) : orders[0];
      var cands = everyone.filter(function (p) { return p.label && inFocus.indexOf(p) < 0; });
      cands.sort(function (a, b) { return (b.kind === 'main') - (a.kind === 'main') || b.b - a.b; });
      for (i = 0; i < cands.length; i++) {
        p = cands[i];
        var lx0 = labelX(p, p.x), a = lx0 - p.lw / 2 - 12, b = lx0 + p.lw / 2 + 12;
        var lv = -1;
        if (p.curL >= 0 && fits(p.curL, a, b)) lv = p.curL;
        else for (var L = 0; L <= MAXL; L++) if (fits(L, a, b)) { lv = L; break; }
        if (lv >= 0) placed[lv].push([a, b]);
        p.curL = lv;
      }
      for (i = 0; i < everyone.length; i++) {
        p = everyone[i];
        if (!p.label) continue;
        var isF = inFocus.indexOf(p) >= 0;
        var targetY = isF ? LVL0 : (p.curL >= 0 ? LVL0 - p.curL * LVLH : p.lyCur || LVL0);
        var targetA = isF ? 1 : (p.curL >= 0 ? 1 : 0);
        if (p.laCur === 0 && targetA > 0) p.lyCur = targetY;
        p.lyCur += (targetY - p.lyCur) * 0.12;
        p.laCur += (targetA - p.laCur) * 0.08;
        p.ly[k - p.k0] = p.lyCur; p.la[k - p.k0] = p.laCur;
      }
      var ds = deaths.get(k);
      if (ds) for (i = 0; i < ds.length; i++) {
        p = ds[i];
        if (p.kind === 'ghost') { var gi = gList.indexOf(p); if (gi >= 0) gList.splice(gi, 1); continue; }
        var oi = orders[p.grp].indexOf(p); if (oi >= 0 && !p.last) orders[p.grp].splice(oi, 1);
      }
    }

    // ---------- captions ----------
    var CAPS = [];
    var prevEnd = 0;
    CAPTIONS.forEach(function (c) {
      var st = c.t;
      if (st === undefined) {
        st = c.at === 'flood' ? tOf(S_FLOOD) - 0.15 : (c.seg <= N ? T[c.seg] : T[N]) + c.at;
        st = Math.max(st, prevEnd + 0.5);
      }
      CAPS.push({ st: st, en: st + c.dur, txt: c[LANG][0], cite: c[LANG][1], pos: c.pos || 'low', grp: c.col === 'M' ? 1 : (c.col === 'J' ? 2 : 0) });
      prevEnd = st + c.dur;
    });

    // ---------- drawing ----------
    var G = function (s) { return 140 + 150 * Math.exp(-s / 3); };
    function trail(p, kFrom, kTo, s, g, stride) {
      var yMaxS = s - (H + 30 - ROW) / g;
      kFrom = Math.max(kFrom, p.k0, Math.ceil(yMaxS / DS));
      kTo = Math.min(kTo, p.k1);
      if (kTo <= kFrom) return false;
      ctx.beginPath();
      var first = true;
      for (var k = kTo; ; k -= stride) {
        if (k < kFrom) k = kFrom;
        var x = p.xs[k - p.k0], y = ROW + (s - k * DS) * g;
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
        if (k === kFrom) break;
      }
      return kTo;
    }
    var anchorDash = function (kTop, g) { ctx.lineDashOffset = -(kTop * DS * g) % 1000; };
    function textC(txt, x, y, font, color, ls, align) {
      var R = honRuns(txt);
      if (R) { // the runs one after another, in reading order
        var ws = R.map(function (r) { return measure(r[1] ? smallFont(font) : font, r[0], ls); });
        var tot = ws.reduce(function (a, b) { return a + b; }, 0), al = align || 'center';
        var pos = (al === 'left' ? x : al === 'right' ? x - tot : x - tot / 2) + (RTL ? tot : 0);
        R.forEach(function (r, i) {
          textC(r[0], pos, y, r[1] ? smallFont(font) : font, color, ls, RTL ? 'right' : 'left');
          pos += RTL ? -ws[i] : ws[i];
        });
        return;
      }
      ctx.font = font; ctx.fillStyle = color; ctx.letterSpacing = ls || '0px';
      ctx.textAlign = align || 'center'; ctx.direction = RTL ? 'rtl' : 'ltr';
      ctx.fillText(txt, x, y); ctx.letterSpacing = '0px';
    }
    function wrap(txt, font, maxW) {
      ctx.font = font; var lines = [], cur = '';
      // an honorific never starts a line: join it to the name before it
      txt = txt.replace(/ \((pbuh|د\.خ|عليه السلام|عليهما السلام)\)/g, function (m) { return '\u00A0' + m.slice(1).replace(' ', '\u00A0'); });
      // keep ﷺ with the name before it
      var words = txt.split(' ').reduce(function (acc, w) { if (acc.length && w.indexOf('ﷺ') === 0) acc[acc.length - 1] += ' ' + w; else acc.push(w); return acc; }, []);
      if (ctx.measureText(txt).width > maxW && words.length > 2) {
        var best = null;
        for (var i = 1; i < words.length; i++) {
          var a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
          var m2 = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
          if (m2 <= maxW && (!best || m2 < best[0])) best = [m2, a, b];
        }
        if (best) return [best[1], best[2]];
      }
      words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur);
      return lines;
    }
    var wrapCache = {};
    // The same for a caption under one column: the fewest lines that fit, as even as they can be.
    function wrapEven(txt, font, maxW) {
      ctx.font = font;
      var words = txt.replace(/ \((pbuh|د\.خ|عليه السلام|عليهما السلام)\)/g, function (m) { return '\u00A0' + m.slice(1).replace(' ', '\u00A0'); }).replace(/ ﷺ/g, '\u00A0ﷺ').split(' ');
      for (var n = 1; n <= Math.min(5, words.length); n++) {
        var best = null;
        (function split(from, left, lines, worst) {
          if (best && worst >= best[0]) return;
          if (left === 1) {
            var tail = words.slice(from).join(' '), w1 = Math.max(worst, ctx.measureText(tail).width);
            if (w1 <= maxW && (!best || w1 < best[0])) best = [w1, lines.concat([tail])];
            return;
          }
          for (var i = from + 1; i <= words.length - left + 1; i++) {
            var line = words.slice(from, i).join(' '), w = ctx.measureText(line).width;
            if (w > maxW) break;
            split(i, left - 1, lines.concat([line]), Math.max(worst, w));
          }
        })(0, n, [], 0);
        if (best) return best[1];
      }
      return wrap(txt, font, maxW);
    }

    // The four-pointed star of a prophet named in the Quran, and a name with it.
    function star(x, y, r, color) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - r);
      for (var i = 1; i <= 4; i++) { var a = -Math.PI / 2 + i * Math.PI / 2; ctx.quadraticCurveTo(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.fill();
    }
    // Text centred on x with a star before it (on the side where reading starts); r = the star's size.
    function starText(txt, x, y, font, color, ls, r) {
      var w = measure(font, txt, ls) + STARW, start = RTL ? x + w / 2 : x - w / 2;
      star(start + (RTL ? -6 : 6), y - r * 0.9, r, color);
      textC(txt, start + (RTL ? -STARW : STARW), y, font, color, ls, RTL ? 'right' : 'left');
    }

    // What can be tapped in the picture last drawn: [x0, y0, x1, y1, person], later ones on top.
    var HITS = [];
    var hitRect = function (x0, y0, x1, y1, p) { HITS.push([x0, y0, x1, y1, p]); };
    var hitDot = function (x, y, r, p) { HITS.push([x - r, y - r, x + r, y + r, p]); };

    function render(t, sel) {
      HITS = [];
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#060609'; ctx.fillRect(0, 0, W, H);
      var s = sOf(t), g = G(s), k = Math.min(NSTEP - 1, Math.floor(s / DS));
      var foci = fociAt(t, k);
      var sceneA = sstep(INTRO - 0.1, INTRO + 0.35, t);
      var outro = sstep(T[N], T[N] + 1.6, t);
      // the two lines end with the whole tree in view: zoom goes from 0 to 1
      var zoom = TWO ? sstep(T[N], T[N] + 3.5, t) : 0;
      if (zoom > 0) g = g * Math.pow((H - 98 - ROW) / s / g, zoom);
      var p, x, y, i, a, j;

      // ----- the golden line of the opening -----
      if (t < INTRO + 0.2) {
        var gold0 = [244, 214, 150];
        var up = easeOut(clamp(t / 1.3, 0, 1));
        var down = easeIn(clamp((t - 1.35) / 0.65, 0, 1));
        var yTop = H - (H - ROW) * up, yBot = H - (H - ROW) * down;
        if (yBot - yTop > 1) {
          ctx.globalCompositeOperation = 'lighter';
          [[14, 0.06], [6, 0.18], [2.6, 0.95]].forEach(function (wa) { ctx.strokeStyle = rgba(gold0, wa[1]); ctx.lineWidth = wa[0]; ctx.beginPath(); ctx.moveTo(CX, yBot); ctx.lineTo(CX, yTop); ctx.stroke(); });
          var gr = ctx.createRadialGradient(CX, yTop, 0, CX, yTop, 26); gr.addColorStop(0, rgba(gold0, 0.9)); gr.addColorStop(1, rgba(gold0, 0));
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(CX, yTop, 26, 0, 7); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(CX, yTop, 4.2, 0, 7); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      var titleA = sstep(0.2, 0.9, t) * (1 - sstep(2.4, 3.1, t));
      if (titleA > 0) {
        var tFont = RTL ? '600 58px ' + F.ui : '300 54px ' + F.ui;
        if (TWO) { textC(S.title[0], CX, 325, tFont, rgba([240, 214, 158], titleA)); textC(S.title[1], CX, 400, tFont, rgba([240, 214, 158], titleA)); }
        else textC(S.title, CX, 405, tFont, rgba([240, 214, 158], titleA));
        textC(S.sub, CX, 458, RTL ? '400 25px ' + F.ui : '400 20px ' + F.ui, rgba([150, 150, 156], titleA), RTL ? '0px' : '3px');
      }

      if (sceneA > 0) {
        ctx.globalAlpha = sceneA;
        // a faint column under the person in focus, and a guide above the row
        foci.forEach(function (f) {
          var ec = mix(ERAS[f.era].c, [255, 255, 255], 0.1), C = center(f.grp, s);
          var cg = ctx.createLinearGradient(C - 70, 0, C + 70, 0);
          cg.addColorStop(0, rgba(ec, 0)); cg.addColorStop(0.5, rgba(ec, 0.07)); cg.addColorStop(1, rgba(ec, 0));
          ctx.fillStyle = cg; ctx.fillRect(C - 70, ROW, 140, H - ROW);
          var cf = ctx.createLinearGradient(0, ROW, 0, H);
          cf.addColorStop(0, 'rgba(6,6,9,0)'); cf.addColorStop(1, 'rgba(6,6,9,1)');
          ctx.fillStyle = cf; ctx.fillRect(C - 70, ROW, 140, H - ROW);
          var ag = ctx.createLinearGradient(0, ROW - 400, 0, ROW);
          ag.addColorStop(0, rgba(ec, 0)); ag.addColorStop(1, rgba(ec, 0.22));
          ctx.strokeStyle = ag; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(C, ROW - 400); ctx.lineTo(C, ROW); ctx.stroke();
        });

        // the Flood
        if (s >= S_FLOOD) {
          var yF = ROW + (s - S_FLOOD) * g;
          if (yF < H + 40) {
            var fl = ctx.createLinearGradient(0, yF, 0, Math.min(H, yF + 520));
            fl.addColorStop(0, 'rgba(90,110,180,0.055)'); fl.addColorStop(1, 'rgba(90,110,180,0)');
            ctx.fillStyle = fl; ctx.fillRect(0, yF, W, Math.min(H, yF + 520) - yF);
            ctx.strokeStyle = 'rgba(160,174,230,0.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, yF); ctx.lineTo(W, yF); ctx.stroke();
            textC(S.flood, RTL ? W - 26 : 26, yF - 12, RTL ? '600 22px ' + F.ui : '500 18px ' + F.ui, 'rgba(170,182,236,0.75)', RTL ? '0px' : '4px', RTL ? 'right' : 'left');
          }
        }

        var fadeOther = 1 - outro * (TWO ? 0.45 : 1);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // the unnamed lines
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineWidth = 1.25;
        for (i = 0; i < P.length; i++) {
          p = P[i];
          if (p.kind !== 'ghost' || p.k0 > k) continue;
          if (trail(p, 0, k, s, g, 3 * STRIDE) === false) continue;
          ctx.strokeStyle = rgba(p.color, 0.25 * fadeOther); ctx.stroke();
        }
        // named lines, and the main line's own lives beyond the path
        var pathEnd = function (p) { return p.next && p.next.k0 <= k ? p.next.k0 : k; };
        for (i = 0; i < P.length; i++) {
          p = P[i];
          if (p.kind === 'ghost' || p.k0 > k) continue;
          if (p.last) continue;
          var kFrom = 0;
          if (p.kind === 'main') kFrom = pathEnd(p);
          if (kFrom >= Math.min(k, p.k1)) continue;
          var kTop = trail(p, kFrom, k, s, g, 2 * STRIDE);
          if (kTop === false) continue;
          a = 0.5; var w = 2.0;
          if (p.kind === 'main') { a = 0.6; w = 2.3; }
          if (p.kind === 'unl') { a = 0.36; w = 1.7; }
          if (p.kind === 'drown') { a = 0.38; w = 1.7; }
          if (p.kind === 'maternal') { a = 0.78; w = 2.4; }
          if (p.hl) { a = 0.72; w = 2.3; }
          if (p.kind === 'alt') { a = 0.85; w = 2.6; ctx.setLineDash([1, 9]); anchorDash(kTop, g); }
          else if (p.kind === 'main' && p.disputed) { ctx.setLineDash([12, 9]); anchorDash(kTop, g); }
          ctx.strokeStyle = rgba(p.color, a * fadeOther); ctx.lineWidth = w; ctx.stroke();
          ctx.setLineDash([]);
        }
        // the lineage itself, bright
        var pathA = TWO ? 1 : lerp(1, 0.34, outro);
        for (i = 0; i < MAIN.length; i++) {
          p = MAIN[i];
          if (p.last || p.k0 > k) continue;
          var kTo = pathEnd(p);
          var kTop2 = trail(p, p.k0, kTo, s, g, 2 * STRIDE);
          if (kTop2 === false) continue;
          var c2 = mix(p.color, [255, 255, 255], 0.28);
          if (p.disputed) { ctx.setLineDash([12, 9]); anchorDash(kTop2, g); }
          ctx.strokeStyle = rgba(p.color, 0.10 * pathA); ctx.lineWidth = 11; ctx.stroke();
          ctx.strokeStyle = rgba(p.color, 0.22 * pathA); ctx.lineWidth = 5.5; ctx.stroke();
          ctx.strokeStyle = rgba(c2, 0.95 * pathA); ctx.lineWidth = 2.9; ctx.stroke();
          ctx.setLineDash([]);
        }
        // the Prophet's own line, in gold (and Jesus's, in silver)
        LASTS.forEach(function (L) {
          if (k < L.k0 || trail(L, L.k0, k, s, g, 2 * STRIDE) === false) return;
          ctx.strokeStyle = rgba(L.glow, 0.12); ctx.lineWidth = 14; ctx.stroke();
          ctx.strokeStyle = rgba(L.glow, 0.3); ctx.lineWidth = 6; ctx.stroke();
          ctx.strokeStyle = rgba(L.ch === 'M' ? [255, 236, 196] : [236, 243, 255], 1); ctx.lineWidth = 3.2; ctx.stroke();
        });
        // Aminah's line meets his birth
        var MP = MAIN[N - 1];
        var AM = byId.aminah;
        if (AM && k >= MP.k0) {
          var kb = MP.k0, xa = AM.xs[Math.min(kb, AM.k1) - AM.k0], xm = MP.xs[0], yb = ROW + (s - kb * DS) * g;
          var appear = sstep(MP.k0 * DS, MP.k0 * DS + 0.12, s);
          ctx.strokeStyle = rgba([240, 168, 188], 0.85 * appear * fadeOther);
          ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(xa, yb); ctx.quadraticCurveTo((xa + xm) / 2, yb - 46, xm, yb); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';

        // where lives ended, with their names, moving down with the past
        var endRects = [];
        for (i = 0; i < P.length; i++) {
          p = P[i];
          if (!p.label || p.k1 >= k || p.kind === 'ghost' || p.kind === 'alt') continue;
          y = ROW + (s - p.end) * g;
          if (y > H + 20 || y < ROW + 2) continue;
          x = p.xs[p.k1 - p.k0];
          a = (0.6 - 0.45 * clamp((y - ROW) / (H - ROW), 0, 1)) * (1 - outro) * sstep(ROW, ROW + 26, y);
          if (a <= 0.01) continue;
          if (p.star) star(x, y, 8, rgba(mix(p.color, [255, 255, 255], 0.35), Math.min(1, a * 1.3)));
          else { ctx.strokeStyle = rgba(p.color, a); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 7); ctx.stroke(); }
          hitDot(x, y, 14, p);
          var lwE = (p.lw || 80) * 0.85 + 6;
          var rR = [x + 11, x + 11 + lwE], rL = [x - 11 - lwE, x - 11];
          var free = function (r) { return (!TWO || (r[0] > 4 && r[1] < W - 4)) && endRects.every(function (q) { return Math.abs(q[2] - y) > 20 || r[1] < q[0] || r[0] > q[1]; }); };
          var pref = RTL ? [rL, rR] : [rR, rL];
          var r = free(pref[0]) ? pref[0] : (free(pref[1]) ? pref[1] : null);
          if (!r) continue;
          endRects.push([r[0], r[1], y]);
          var right = r === rR;
          textC(nameOf(p.name), right ? x + 11 : x - 11, y + 6, RTL ? '500 19px ' + F.ui : '500 17px ' + F.ui, rgba(mix(p.color, [200, 200, 210], 0.4), a), RTL ? '0px' : '1px', right ? 'left' : 'right');
          hitRect(r[0] - 4, y - 14, r[1] + 4, y + 12, p);
        }

        // the people alive now, on the row
        for (i = 0; i < P.length; i++) {
          p = P[i];
          if (p.k0 > k || p.k1 < k) continue;
          if (p.last) continue;
          x = p.xs[k - p.k0];
          var born = sstep(p.k0 * DS, p.k0 * DS + 0.06, s);
          if (p.kind === 'ghost') { ctx.fillStyle = rgba(p.color, 0.55 * born * fadeOther); ctx.beginPath(); ctx.arc(x, ROW, 2.2, 0, 7); ctx.fill(); continue; }
          if (outro < 0.7) hitDot(x, ROW, p.kind === 'unl' || p.kind === 'drown' ? 12 : 16, p);
          if (foci.indexOf(p) >= 0) continue;
          ctx.fillStyle = rgba(p.color, 0.16 * born * fadeOther); ctx.beginPath(); ctx.arc(x, ROW, 11, 0, 7); ctx.fill();
          ctx.fillStyle = rgba(mix(p.color, [255, 255, 255], 0.55), 0.92 * born * fadeOther); ctx.beginPath(); ctx.arc(x, ROW, p.kind === 'unl' || p.kind === 'drown' ? 3.4 : 4.6, 0, 7); ctx.fill();
          var age = s - p.b;
          if (age >= 0 && age < 0.35 && p.kind !== 'unl') { var rr2 = 6 + age * 90, aa = (1 - age / 0.35) * 0.35; ctx.strokeStyle = rgba(p.color, aa); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, ROW, rr2, 0, 7); ctx.stroke(); }
        }
        // the person in focus
        foci.forEach(function (FP) {
          if (k < FP.k0) return;
          var isP = FP.last;
          var fx = FP.xs[Math.min(k, FP.k1) - FP.k0];
          var fc = isP ? FP.glow : FP.color;
          var pulse = sstep(FP.b, FP.b + 0.1, s);
          var R0 = (isP ? 46 : 34) * (0.6 + 0.4 * pulse);
          var hg = ctx.createRadialGradient(fx, ROW, 0, fx, ROW, R0 * 1.9);
          hg.addColorStop(0, rgba(fc, isP ? 0.45 : 0.32)); hg.addColorStop(1, rgba(fc, 0));
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(fx, ROW, R0 * 1.9, 0, 7); ctx.fill();
          ctx.fillStyle = rgba(fc, 0.2); ctx.beginPath(); ctx.arc(fx, ROW, isP ? 19 : 15, 0, 7); ctx.fill();
          ctx.strokeStyle = rgba(mix(fc, [255, 255, 255], 0.4), 0.55); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(fx, ROW, isP ? 19 : 15, 0, 7); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx, ROW, isP ? 8.5 : 7.5, 0, 7); ctx.fill();
          hitDot(fx, ROW, 30, FP);
        });

        // names on the row
        for (i = 0; i < P.length; i++) {
          p = P[i];
          if (!p.label || p.k0 > k || p.k1 < k) continue;
          j = k - p.k0;
          var isF = foci.indexOf(p) >= 0;
          x = p.xs[j];
          if (isF) {
            x = focusX(p, x, s);
            var fa = sstep(p.b, p.b + 0.08, s);
            var fcl = p.last ? (p.ch === 'M' ? [255, 222, 160] : [222, 233, 255]) : mix(p.color, [255, 255, 255], 0.55);
            if (LANG === 'en') {
              var nm = nameOf(p.name), wN = measure(FOC_FONT, nm, '1px'), wA = measure(SEC_FONT, p.sec), wS = p.star ? STARW + 4 : 0;
              var x0 = x - (wN + 14 + wA + wS) / 2 + wS;
              if (p.star) star(x0 - 15, LVL0 - 10, 9, rgba(fcl, fa));
              textC(nm, x0, LVL0, FOC_FONT, rgba(fcl, fa), '1px', 'left');
              ctx.direction = 'rtl'; textC(p.sec, x0 + wN + 14 + wA, LVL0 + 1, SEC_FONT, rgba([170, 170, 182], 0.85 * fa), '0px', 'right');
              ctx.direction = 'ltr';
            } else if (p.star) starText(nameOf(p.name), x, LVL0, FOC_FONT, rgba(fcl, fa), '0px', 9);
            else textC(nameOf(p.name), x, LVL0, FOC_FONT, rgba(fcl, fa));
            hitRect(x - p.fw / 2 - 8, LVL0 - 36, x + p.fw / 2 + 8, LVL0 + 12, p);
            continue;
          }
          var la = p.la[j] * (1 - outro) * sstep(p.b, p.b + 0.05, s);
          if (la < 0.02) continue;
          var ly = p.ly[j], lx = labelX(p, x);
          var col = mix(p.color, [210, 210, 222], 0.45);
          if (p.star) starText(nameOf(p.name), lx, ly, LBL_FONT, rgba(col, 0.78 * la), RTL ? '0px' : '1px', 7);
          else textC(nameOf(p.name), lx, ly, LBL_FONT, rgba(col, 0.78 * la), RTL ? '0px' : '1px');
          if (ly < LVL0 - 4) { ctx.strokeStyle = rgba(col, 0.22 * la); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, ly + 8); ctx.lineTo(x, ROW - 9); ctx.stroke(); }
          if (la > 0.3) hitRect(lx - p.lw / 2 - 8, ly - 28, lx + p.lw / 2 + 8, ly + 10, p);
        }

        if (TWO) landmarks(sstep(T[N] + 2.2, T[N] + 3.4, t), s, g);

        // the person picked by the reader
        if (sel && sel.k0 <= k) {
          var sx = null, sy = null;
          if (sel.k1 >= k) { sx = sel.xs[k - sel.k0]; sy = ROW; }
          else if (sel.kind !== 'alt') { sy = ROW + (s - sel.end) * g; sx = sel.xs[sel.k1 - sel.k0]; if (sy > H) sx = null; }
          if (sx !== null) {
            ctx.strokeStyle = 'rgba(255,236,190,0.95)'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(sx, sy, 22, 0, 7); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,236,190,0.3)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 7); ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }

      // ----- header: the generation count and the era -----
      var hA = sstep(INTRO + 0.5, INTRO + 1.2, t);
      if (hA > 0) {
        textC(S.header, CX, 58, TWO ? (RTL ? '700 28px ' + F.ui : '700 21px ' + F.ui) : (RTL ? '700 30px ' + F.ui : '700 24px ' + F.ui),
          rgba([236, 210, 150], 0.88 * hA), RTL ? '0px' : (TWO ? '4.5px' : '6px'));
        if (!TWO) counter(foci[0], CX, t, hA * (1 - outro));
        else {
          // the trunk's count gives way to one for each column
          var split = sstep(MAIN[20].t, MAIN[20].t + 0.6, t);
          if (split < 1) {
            counter(split > 0 ? MAIN[19] : foci[0], CX, t, hA * (1 - split));
            var lgA = hA * sstep(3.4, 4.2, t) * (1 - sstep(11.4, 12.2, t));
            if (lgA > 0.01) starText(S.star, CX, 356, RTL ? '500 22px ' + F.ui : '500 16px ' + F.ui, rgba([200, 200, 208], 0.8 * lgA), RTL ? '0px' : '2.5px', 7);
          }
          if (split > 0) {
            var dv = ctx.createLinearGradient(0, 90, 0, 310);
            dv.addColorStop(0, 'rgba(255,255,255,0)'); dv.addColorStop(0.5, 'rgba(255,255,255,' + (0.14 * split) + ')'); dv.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = dv; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(CX, 90); ctx.lineTo(CX, 310); ctx.stroke();
          }
          foci.forEach(function (f) { if (f.grp) counter(f, COLX[f.grp], t, sstep(MAIN[f.grp === 1 ? 20 : N].t, MAIN[f.grp === 1 ? 20 : N].t + 0.6, t)); });
        }
      }

      // The count of generations above a line: "generation", the number (it rolls at each birth) and the
      // era. C = the middle of its column.
      function counter(fp, C, t, numA) {
        if (numA > 0.01) {
          var isPr = fp.last, cl = fp.grp > 0, old = fp.parent && fp.parent.grp === fp.grp ? fp.parent : null;
          if (cl) textC(S.col[fp.grp - 1], C, 112, RTL ? '700 27px ' + F.ui : '700 22px ' + F.ui, rgba(fp.grp === 1 ? [232, 192, 116] : [190, 208, 246], numA), RTL ? '0px' : '4px');
          textC(isPr ? (fp.ch === 'J' ? S.genAtJ : S.genAt) : S.gen, C, cl ? 152 : 118, cl ? (RTL ? '500 21px ' + F.ui : '400 17px ' + F.ui) : (RTL ? '500 25px ' + F.ui : '400 21px ' + F.ui), rgba([148, 148, 156], numA), RTL ? '0px' : (cl ? '3.5px' : '5px'));
          // the number rolls; a shared prefix ("~", "نحو", "نزیکەی") stays put
          var tSwitch = fp.t, uu = clamp((t - tSwitch) / 0.42, 0, 1);
          var PX = cl ? (RTL ? [42, 74] : [50, 76]) : (RTL ? [78, 96] : [84, 100]); // [the closing words, a number]
          var numFont = function (o, sc) { var px = Math.round(PX[o.last ? 0 : 1] * (sc || 1)); return (RTL ? 400 : 300) + ' ' + px + 'px ' + F.num; };
          var parts = function (o) { return o.last ? { whole: o.ch === 'J' ? S.agoJ : S.ago } : { pre: o.approx ? S.pre : '', num: digits(o.n) }; };
          var layout = function (o) {
            var q = parts(o); if (q.whole) return q;
            var fN = numFont(o), fP = numFont(o, F.preScale || 1);
            var wN = measure(fN, q.num), wP = q.pre ? measure(fP, q.pre) : 0, gap = q.pre ? (RTL ? 22 : 2) : 0;
            var tot = wN + gap + wP, L = C - tot / 2, Rr = C + tot / 2;
            q.fN = fN; q.fP = fP;
            if (RTL) { q.xN = L; q.aN = 'left'; q.xP = Rr; q.aP = 'right'; } else { q.xN = Rr; q.aN = 'right'; q.xP = L; q.aP = 'left'; }
            return q;
          };
          var Y0 = 228, DY = 52;
          var draw = function (q, part, dy, alpha, col) {
            if (q.whole) { if (part !== 'pre') textC(q.whole, C, Y0 + dy, numFont(fp), rgba(col, alpha)); return; }
            if (part === 'num') textC(q.num, q.xN, Y0 + dy, q.fN, rgba(col, alpha), '0px', q.aN);
            else if (q.pre) textC(q.pre, q.xP, Y0 + dy, q.fP, rgba(col, alpha * (RTL ? 0.9 : 1)), '0px', q.aP);
          };
          var cNew = isPr ? (fp.ch === 'J' ? [226, 236, 255] : [255, 232, 186]) : [255, 255, 255], cOld = [255, 255, 255];
          var qN = layout(fp), qO = old ? layout(old) : null;
          var vOut = clamp(uu / 0.5, 0, 1), vIn = easeOut(clamp((uu - 0.42) / 0.58, 0, 1));
          var sharedPre = qO && !qO.whole && !qN.whole && qO.pre && qO.pre === qN.pre;
          ctx.save(); ctx.beginPath(); ctx.rect(cl ? C - 268 : 0, cl ? 164 : 130, cl ? 536 : W, cl ? 88 : 120); ctx.clip();
          if (!qO || uu >= 1) { draw(qN, 'pre', 0, numA, cNew); draw(qN, 'num', 0, numA, cNew); }
          else {
            if (sharedPre) {
              var kk = easeOut(uu), xP = qO.xP + (qN.xP - qO.xP) * kk;
              var qm = {}; for (var key in qN) qm[key] = qN[key]; qm.xP = xP;
              draw(qm, 'pre', 0, numA, cNew);
            } else if (vOut < 1) draw(qO, 'pre', -DY * easeIn(vOut), numA * (1 - vOut), cOld);
            if (vOut < 1) draw(qO, 'num', -DY * easeIn(vOut), numA * (1 - vOut), cOld);
            if (!sharedPre && vIn > 0) draw(qN, 'pre', DY * (1 - vIn), numA * vIn, cNew);
            if (vIn > 0) draw(qN, 'num', DY * (1 - vIn), numA * vIn, cNew);
          }
          ctx.restore();
          var ek = fp.era, ekPrev = old ? old.era : ek;
          var eu = ek === ekPrev ? 1 : sstep(tSwitch, tSwitch + 0.5, t);
          var eFont = cl ? (RTL ? '700 25px ' + F.ui : '700 18px ' + F.ui) : (RTL ? '700 30px ' + F.ui : '700 24px ' + F.ui);
          var eY = cl ? 292 : 306, eLs = RTL ? '0px' : (cl ? '3.5px' : '6px');
          if (eu < 1) textC(ERAS[ekPrev][LANG], C, eY, eFont, rgba(ERAS[ekPrev].c, numA * (1 - eu)), eLs);
          textC(ERAS[ek][LANG], C, eY, eFont, rgba(ERAS[ek].c, numA * eu), eLs);
        }
      }

      // ----- captions -----
      for (i = 0; i < CAPS.length; i++) {
        var cp = CAPS[i];
        if (t < cp.st - 0.01 || t > cp.en + 0.5) continue;
        a = sstep(cp.st, cp.st + 0.35, t) * (1 - sstep(cp.en, cp.en + 0.45, t));
        if (a <= 0.005) continue;
        var cC = COLX[cp.grp], cR = cp.grp ? 340 : 560, cSize = cp.grp ? F.capSize - 5 : F.capSize;
        var capFont = F.cap.replace('{S}', cSize);
        var lines = wrapCache[i] || (wrapCache[i] = cp.grp ? wrapEven(cp.txt, capFont, 505) : wrap(cp.txt, capFont, 930));
        var lh = cSize * 1.32;
        var baseY = cp.pos === 'high' ? 560 : H - 288;
        var top = baseY - (lines.length - 1) * lh;
        var bh = lines.length * lh + 70, by = top - lh * 0.8;
        var bg = ctx.createRadialGradient(cC, by + bh / 2, 10, cC, by + bh / 2, cR);
        bg.addColorStop(0, 'rgba(6,6,9,' + (0.72 * a) + ')'); bg.addColorStop(1, 'rgba(6,6,9,0)');
        ctx.fillStyle = bg; ctx.fillRect(0, by - 40, W, bh + 80);
        for (j = 0; j < lines.length; j++) textC(lines[j], cC, top + j * lh, capFont, rgba([248, 246, 240], a));
        textC(cp.cite, cC, baseY + (RTL ? 58 : 52), cp.grp ? (RTL ? '500 22px ' + F.ui : '400 18px ' + F.ui) : (RTL ? '500 23px ' + F.ui : '400 21px ' + F.ui),
          rgba(cp.grp === 1 ? [206, 178, 126] : (cp.grp === 2 ? [160, 178, 216] : [150, 150, 158]), a), RTL ? '0px' : (cp.grp ? '1px' : '1.5px'));
      }

      var vg = ctx.createRadialGradient(CX, H * 0.48, H * 0.35, CX, H * 0.48, H * 0.78);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }

    // The view of the whole tree at the end: the prophets it passes through, and what the star means.
    // Names are written on Jesus's side of the line, and Ishmael's on Muhammad's; Moses's on the side
    // away from Jesus's line in English, and between the two lines in Arabic script.
    var MARKS = !TWO ? [] : [[MAIN[0], 2], [MAIN[9], 2], [MAIN[19], 2], [MAIN[20], 1], [MAIN[N], 2], [byId.moses, 1], [MAIN[N + 12], 2]];
    function landmarks(a, s, g) {
      if (a <= 0.01) return;
      var font = RTL ? '600 22px ' + F.ui : '600 19px ' + F.ui, ls = RTL ? '0px' : '1px';
      MARKS.forEach(function (mk) {
        var p = mk[0], main = p.kind === 'main';
        var x = main ? p.xs[0] : p.xs[p.k1 - p.k0], y = ROW + (s - (main ? p.b : p.end)) * g;
        var right = COLX[mk[1]] > CX, nm = nameOf(p.name), w = measure(font, nm, ls) + STARW;
        var c = rgba(mix(p.color, [255, 255, 255], 0.5), 0.95 * a), from = right ? x + 18 : x - 18 - w;
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill();
        starText(nm, from + w / 2, y + 7, font, c, ls, 7);
        if (a > 0.5) { hitDot(x, y, 14, p); hitRect(from - 6, y - 16, from + w + 6, y + 14, p); }
      });
      starText(S.star, CX, H - 46, RTL ? '500 22px ' + F.ui : '500 16px ' + F.ui, rgba([200, 200, 208], 0.8 * a), RTL ? '0px' : '2.5px', 7);
    }

    // The people in focus at t: one on a single line or on the trunk, then one in each column.
    function fociAt(t, k) {
      if (t < INTRO) return [MAIN[0]];
      if (TWO && focusAt[1][k] >= 0) return [1, 2].filter(function (g) { return focusAt[g][k] >= 0; }).map(function (g) { return MAIN[focusAt[g][k]]; });
      return [MAIN[focusAt[0][k]]];
    }

    // Fits the picture into a box of w × h CSS pixels: the height of the drawing follows the box's
    // shape within 1500–2340, and the canvas takes the largest size of that shape that fits.
    function setSize(w, h, dpr) {
      H = Math.round(clamp(W * h / w, 1500, 2340));
      var cssH = h, cssW = h * W / H;
      if (cssW > w) { cssW = w; cssH = w * H / W; }
      canvas.style.width = Math.round(cssW) + 'px';
      canvas.style.height = Math.round(cssH) + 'px';
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      scale = canvas.width / W;
      return { w: cssW, h: cssH, H: H };
    }

    // The person drawn at (x, y) in the picture's own units, or null.
    function hitTest(x, y) {
      for (var i = HITS.length - 1; i >= 0; i--) {
        var r = HITS[i];
        if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return r[4];
      }
      return null;
    }

    // The births in order: the steps the page moves by. With one line, one step a generation.
    var STEPS = MAIN.slice().sort(function (a, b) { return a.t - b.t; });
    STEPS.forEach(function (p, i) { p.step = i; });

    function focusPeople(t) { return fociAt(t, Math.min(NSTEP - 1, Math.floor(sOf(t) / DS))); }
    // The step t is in: the last birth before it.
    function stepAt(t) { return Math.max.apply(null, focusPeople(t).map(function (p) { return p.step; })); }

    function captionAt(t) {
      for (var i = 0; i < CAPS.length; i++) if (t >= CAPS[i].st && t <= CAPS[i].en) return CAPS[i];
      return null;
    }

    return {
      N: N, T: T, INTRO: INTRO, DURATION: DURATION, MAIN: MAIN, STEPS: STEPS,
      render: render, setSize: setSize, hitTest: hitTest, stepAt: stepAt, focusPeople: focusPeople, captionAt: captionAt,
      get H() { return H; }
    };
  }

  window.QPLineageEngine = { create: create };
})();

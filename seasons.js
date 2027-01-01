// The season's effects (see SEASONS.md): snow, blossom, leaves, Ramadan's lanterns, and the rest,
// on every page that loads app-icon.js, which is what loads this file.
//
// WHICH THEME: season-rules.js's answer, the same as the apps': an occasion by its date, then the
// weather where the visitor is now (season-weather.js, for those who let it know), then Friday, which
// keeps its season and adds eight-pointed stars, then the season by the Kurdish year.
// ?theme=ramadan on any page previews a theme.
//
// WHERE IT IS DRAWN: on a canvas behind the page (z-index -1), so nothing ever falls over a verse
// or a line of text, and what passes behind text fades until it is past it. Only the short burst
// of a tap is drawn in front, and when it snows the snow lying on the blocks and the letters; never on
// a verse. No canvas takes clicks: links and buttons work as they did.
//
// WHEN IT STAYS STILL: the button in the corner turns it all off, and that is remembered. A reader
// whose device asks for less motion, or saves data, starts with it off. It stops in a hidden tab,
// and pages made for reading get fewer, fainter particles.
(function () {
  'use strict';

  var RULES = window.QPSeasonRules;
  if (!RULES) return;

  // ---- The themes -----------------------------------------------------------------------------
  //
  // mix:    what drifts, as [shape, colours on a light page, colours on a dark page, weight]
  // size:   radius in px, smallest and largest     speed: px a second, downwards (minus: upwards)
  // sway:   px a second from side to side          twinkle: fades in and out as it goes
  // many:   how crowded, 1 being the usual         tint: the wash at the top, light and dark
  // hang:   what hangs from the top of the page    ground: snow settles along the bottom and on things
  // rings:  a tap leaves ripples, as on water      lightning: one soft flash now and then
  // motif:  the shape on the cursor and the button, with its colour

  var GOLD = ['#C2901C', '#D9A92E'], GOLD_D = ['#E9CF6E', '#F6E7A8'];

  var ICE = [['puff', ['#A3C3E8'], ['#CFE2FA'], 3], ['fern', ['#7FA9DC', '#93B8E4'], ['#8FB8EC', '#A9CBF5'], 2],
    ['plate', ['#7FA9DC'], ['#8FB8EC'], 1], ['needle', ['#93B8E4'], ['#A9CBF5'], 1]];

  var THEMES = {
    // The season: a few flakes, slow and far between. Snow that falls and lies is `snow`, and means
    // that it is snowing where the visitor is.
    winter: {
      mix: ICE, size: [1.6, 10], speed: [10, 36], sway: 14, many: 0.7,
      tint: ['rgba(160,198,236,.20)', 'rgba(90,130,200,.16)'], motif: ['flake', '#5B95D6']
    },
    snow: {
      mix: ICE, size: [1.6, 12], speed: [16, 66], sway: 15, many: 1.9, ground: true,
      tint: ['rgba(150,190,235,.30)', 'rgba(90,130,200,.22)'], motif: ['flake', '#5B95D6']
    },
    spring: {
      mix: [['blossom', ['#EE9DB4', '#F3B4C6'], ['#F3B4C6', '#FBD9E2'], 2], ['petal', ['#F0A8BC', '#A9CF8B'], ['#F6C3D1', '#B9DC9C'], 3]],
      size: [4, 9], speed: [16, 38], sway: 24, many: 0.85,
      tint: ['rgba(190,225,160,.28)', 'rgba(110,160,90,.16)'], motif: ['blossom', '#E5789A']
    },
    summer: {
      mix: [['seed', ['#C79A3A', '#B9A06A'], ['#F1DFA8', '#E9CF6E'], 2], ['dot', ['#F2C14A'], ['#F6D776'], 3]],
      size: [3, 9], speed: [-26, -8], sway: 20, many: 0.8, twinkle: true,
      tint: ['rgba(255,205,90,.24)', 'rgba(230,170,50,.13)'], motif: ['sun', '#F0A81C']
    },
    autumn: {
      mix: [['leaf', ['#E08A2B', '#C9502E', '#D9A92E', '#A8653A'], ['#E89A44', '#D9694A', '#E9BF4E'], 1]],
      size: [6, 12], speed: [22, 52], sway: 30, many: 0.75,
      tint: ['rgba(240,170,95,.24)', 'rgba(190,105,50,.17)'], motif: ['leaf', '#D9722B']
    },
    rain: {
      mix: [['streak', ['#7F9FC4'], ['#A9C4E6'], 1]],
      size: [8, 15], speed: [420, 660], sway: 0, many: 1.3, rings: true,
      tint: ['rgba(120,145,175,.28)', 'rgba(85,110,145,.24)'], motif: ['drop', '#3F86C9']
    },
    thunder: {
      mix: [['streak', ['#5F83AD'], ['#8FB0D8'], 1]],
      size: [10, 18], speed: [560, 820], sway: -60, many: 1.6, rings: true, lightning: true,
      tint: ['rgba(80,105,140,.32)', 'rgba(55,85,130,.30)'], motif: ['bolt', '#E0A81C']
    },
    ramadan: {
      mix: [['spark', GOLD, GOLD_D, 3], ['dot', ['#D9B65A'], ['#F6E7A8'], 2]],
      size: [2.5, 7], speed: [2, 9], sway: 5, many: 1, twinkle: true, hang: 'lanterns',
      tint: ['rgba(40,65,135,.20)', 'rgba(45,75,165,.34)'], motif: ['crescent', '#E0A91F']
    },
    qadr: {
      mix: [['spark', ['#B58A2A', '#8E77C9'], ['#FFF6D6', '#D9CBFF'], 3], ['dot', ['#A995DB'], ['#FFFFFF'], 2]],
      size: [2.5, 8], speed: [7, 24], sway: 6, many: 1.5, twinkle: true, hang: 'lanterns',
      tint: ['rgba(100,75,175,.22)', 'rgba(115,85,205,.36)'], motif: ['spark', '#9A7BE0']
    },
    'eid-fitr': {
      mix: [['star', GOLD, GOLD_D, 2], ['khatam', ['#1F9A78', '#D9A92E'], ['#4CC7A2', '#E9CF6E'], 2], ['spark', GOLD, GOLD_D, 2]],
      size: [3, 8], speed: [12, 34], sway: 16, many: 1, hang: 'bunting',
      tint: ['rgba(30,155,120,.20)', 'rgba(30,145,115,.26)'], motif: ['star', '#E0A91F']
    },
    'eid-adha': {
      mix: [['star', GOLD, GOLD_D, 2], ['khatam', ['#E0734A', '#8A4A6B'], ['#F29A6E', '#C98AA8'], 2], ['spark', GOLD, GOLD_D, 2]],
      size: [3, 8], speed: [12, 34], sway: 16, many: 1, hang: 'bunting',
      tint: ['rgba(255,150,95,.24)', 'rgba(170,85,90,.24)'], motif: ['crescent', '#E07A3A']
    },
    hajj: {
      mix: [['khatam', GOLD, GOLD_D, 2], ['dot', ['#CDB98A'], ['#EFE3C0'], 2]],
      size: [2.5, 7], speed: [6, 20], sway: 10, many: 0.8, twinkle: true,
      tint: ['rgba(215,195,145,.28)', 'rgba(165,135,65,.17)'], motif: ['khatam', '#C2901C']
    },
    isra: {
      mix: [['spark', GOLD, GOLD_D, 3], ['dot', ['#7F93D6'], ['#C9D5FF'], 2]],
      size: [2.5, 7], speed: [-64, -20], sway: 4, many: 1.1, twinkle: true,
      tint: ['rgba(40,60,145,.22)', 'rgba(45,70,175,.34)'], motif: ['spark', '#E0A91F']
    },
    // The flag day wears the flag: its sun, and its red, green and white.
    kurdistan: {
      mix: [['sun', ['#F0B01C'], ['#FFCB3D'], 2], ['dot', ['#D8353B', '#2F9A47'], ['#F0575C', '#4CC267', '#FFFFFF'], 3]],
      size: [3, 9], speed: [14, 34], sway: 16, many: 0.9,
      tint: ['rgba(255,200,60,.22)', 'rgba(215,160,40,.17)'], motif: ['sun', '#F0A81C']
    },
    // Newroz: the flag's sun alone, rising, and its light.
    'kurdistan-sun': {
      mix: [['sun', ['#F0B01C', '#E9A010'], ['#FFCB3D', '#FFDA6B'], 3], ['dot', ['#F6CF62'], ['#FFE9A8'], 2]],
      size: [4, 13], speed: [-30, -10], sway: 14, many: 0.8,
      tint: ['rgba(255,205,80,.26)', 'rgba(225,165,40,.18)'], motif: ['sun', '#F0A81C']
    },
    'hijri-new-year': {
      mix: [['crescent', GOLD, GOLD_D, 2], ['spark', ['#C2901C', '#7D6AA8'], ['#F6E7A8', '#C9B8F2'], 3], ['dot', ['#F0B98A'], ['#FFE3B0'], 2]],
      size: [2.5, 8], speed: [5, 20], sway: 9, many: 1, twinkle: true,
      tint: ['rgba(240,185,138,.24)', 'rgba(105,85,150,.28)'], motif: ['crescent', '#C2901C']
    }
  };

  // Friday keeps the season it falls in, with green and gold eight-pointed stars among it.
  function themeFor(key) {
    if (key !== 'friday') return THEMES[key] || null;
    var today = new Date(), base = THEMES[RULES.season(today.getMonth() + 1, today.getDate())], friday = {};
    for (var k in base) friday[k] = base[k];
    friday.mix = base.mix.concat([['khatam', ['#2E9A5B', '#C2901C'], ['#5CCB8A', '#E9CF6E'], 2]]);
    friday.motif = ['khatam', '#2E9A5B'];
    return friday;
  }

  // ---- The shapes, each drawn in a circle of radius 1 -------------------------------------------

  var TAU = Math.PI * 2;

  function points(g, n, inner, turn) {
    g.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? inner : 1, a = (i * Math.PI) / n - Math.PI / 2 + (turn || 0);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  }

  function twig(g, y, reach) {
    g.moveTo(-reach * 0.87, y - reach * 0.5);
    g.lineTo(0, y);
    g.lineTo(reach * 0.87, y - reach * 0.5);
  }

  function ice(arm) {
    return function (g, c) {
      [[c, 0.21], ['#FFFFFF', 0.095]].forEach(function (coat) {
        g.strokeStyle = coat[0];
        g.lineWidth = coat[1];
        for (var i = 0; i < 6; i++) {
          g.beginPath();
          arm(g);
          g.stroke();
          g.rotate(TAU / 6);
        }
      });
    };
  }

  var BOLT = [[0.05, -1], [-0.37, -0.05], [-0.03, -0.05], [-0.44, 1], [0.56, -0.29], [0.17, -0.29], [0.51, -1]];

  var SHAPES = {
    dot: function (g, c) {
      var glow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      glow.addColorStop(0, c);
      glow.addColorStop(0.35, c);
      glow.addColorStop(1, c + '00'); // its own colour, faded: 'transparent' is a black one
      g.globalAlpha = 0.85;
      g.fillStyle = glow;
      g.fillRect(-1, -1, 2, 2);
    },
    flake: function (g) {
      g.lineWidth = 0.13;
      for (var i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -0.93);
        g.moveTo(-0.27, -0.82); g.lineTo(0, -0.56); g.lineTo(0.27, -0.82);
        g.moveTo(-0.19, -0.48); g.lineTo(0, -0.3); g.lineTo(0.19, -0.48);
        g.stroke();
        g.rotate(TAU / 6);
      }
    },
    // Snow in the air. Near flakes are ice: a wide stroke in the colour and a fine white one over
    // it, in three habits of real crystals. Far ones are only a soft point of white.
    fern: ice(function (g) {
      g.moveTo(0, 0); g.lineTo(0, -0.88);
      twig(g, -0.28, 0.17); twig(g, -0.47, 0.28); twig(g, -0.68, 0.2);
    }),
    plate: ice(function (g) {
      g.moveTo(0, -0.4); g.lineTo(0.346, -0.2);
      g.moveTo(0, 0); g.lineTo(0, -0.88);
      twig(g, -0.62, 0.22);
    }),
    needle: ice(function (g) {
      g.moveTo(0, 0); g.lineTo(0, -0.9);
      twig(g, -0.6, 0.25);
      g.moveTo(0, 0); g.lineTo(0.24, -0.416);
    }),
    puff: function (g, c) {
      var soft = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      soft.addColorStop(0, '#FFFFFF');
      soft.addColorStop(0.38, '#FFFFFF');
      soft.addColorStop(0.62, c + 'B0');
      soft.addColorStop(1, c + '00');
      g.fillStyle = soft;
      g.fillRect(-1, -1, 2, 2);
    },
    blossom: function (g) {
      for (var i = 0; i < 5; i++) {
        g.beginPath();
        g.ellipse(0, -0.56, 0.34, 0.42, 0, 0, TAU);
        g.fill();
        g.rotate(TAU / 5);
      }
      g.fillStyle = '#F2A93B';
      g.beginPath(); g.arc(0, 0, 0.22, 0, TAU); g.fill();
    },
    petal: function (g) {
      g.beginPath();
      g.moveTo(0, -0.9);
      g.bezierCurveTo(0.8, -0.4, 0.55, 0.7, 0, 0.9);
      g.bezierCurveTo(-0.55, 0.7, -0.8, -0.4, 0, -0.9);
      g.fill();
    },
    // An oak leaf, like the ones on the autumn icon.
    leaf: function (g) {
      g.beginPath();
      g.moveTo(0, -0.95);
      [[0.42, -0.72, 0.24, -0.5], [0.72, -0.42, 0.34, -0.1], [0.78, 0.08, 0.28, 0.3], [0.4, 0.52, 0, 0.62]].forEach(function (q) {
        g.quadraticCurveTo(q[0], q[1], q[2], q[3]);
      });
      [[-0.4, 0.52, -0.28, 0.3], [-0.78, 0.08, -0.34, -0.1], [-0.72, -0.42, -0.24, -0.5], [-0.42, -0.72, 0, -0.95]].forEach(function (q) {
        g.quadraticCurveTo(q[0], q[1], q[2], q[3]);
      });
      g.fill();
      g.lineWidth = 0.08;
      g.beginPath(); g.moveTo(0, 0.5); g.lineTo(0, 0.98); g.stroke();
      g.strokeStyle = 'rgba(70,35,10,.45)';
      g.lineWidth = 0.06;
      g.beginPath();
      g.moveTo(0, -0.7); g.lineTo(0, 0.6);
      g.moveTo(0, -0.1); g.lineTo(0.3, -0.32); g.moveTo(0, -0.1); g.lineTo(-0.3, -0.32);
      g.moveTo(0, 0.25); g.lineTo(0.32, 0.06); g.moveTo(0, 0.25); g.lineTo(-0.32, 0.06);
      g.stroke();
    },
    seed: function (g) {
      g.lineWidth = 0.07;
      g.beginPath();
      g.moveTo(0, 0.9); g.lineTo(0, -0.05);
      for (var i = -3; i <= 3; i++) {
        g.moveTo(0, -0.05);
        g.lineTo(Math.sin(i * 0.4) * 0.9, -0.05 - Math.cos(i * 0.4) * 0.85);
      }
      g.stroke();
      g.beginPath(); g.ellipse(0, 0.82, 0.08, 0.16, 0, 0, TAU); g.fill();
    },
    streak: function (g) {
      g.lineWidth = 0.09;
      g.beginPath(); g.moveTo(0, -0.95); g.lineTo(0, 0.95); g.stroke();
    },
    drop: function (g) {
      g.beginPath();
      g.moveTo(0, -0.95);
      g.bezierCurveTo(0.25, -0.4, 0.62, 0, 0.62, 0.35);
      g.arc(0, 0.35, 0.62, 0, Math.PI);
      g.bezierCurveTo(-0.62, 0, -0.25, -0.4, 0, -0.95);
      g.fill();
    },
    // For the weather's button: a cloud and its rain.
    cloud: function (g) {
      g.beginPath();
      g.arc(-0.45, 0.05, 0.38, 0, TAU);
      g.arc(0.02, -0.27, 0.5, 0, TAU);
      g.arc(0.52, 0.06, 0.37, 0, TAU);
      g.rect(-0.45, 0, 0.97, 0.43);
      g.fill();
      g.lineWidth = 0.13;
      [-0.42, 0.04, 0.5].forEach(function (x) { g.beginPath(); g.moveTo(x, 0.62); g.lineTo(x - 0.1, 0.9); g.stroke(); });
    },
    // The flash on the thunder icon.
    bolt: function (g) {
      g.beginPath();
      BOLT.forEach(function (q) { g.lineTo(q[0], q[1]); });
      g.closePath();
      g.fill();
    },
    spark: function (g) {
      g.beginPath();
      g.moveTo(0, -1);
      g.quadraticCurveTo(0.1, -0.1, 1, 0);
      g.quadraticCurveTo(0.1, 0.1, 0, 1);
      g.quadraticCurveTo(-0.1, 0.1, -1, 0);
      g.quadraticCurveTo(-0.1, -0.1, 0, -1);
      g.fill();
    },
    star: function (g) { points(g, 5, 0.45); },
    khatam: function (g) { points(g, 8, 0.76); },
    // Twenty-one rays, as on the flag of Kurdistan.
    sun: function (g) {
      points(g, 21, 0.58);
    },
    crescent: function (g) {
      g.beginPath(); g.arc(0, 0, 0.92, 0, TAU); g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.arc(0.36, -0.2, 0.76, 0, TAU); g.fill();
    }
  };

  // Each shape is drawn once in each colour and stamped from then on.
  var stamps = {};
  function stamp(shape, colour) {
    var id = shape + colour;
    if (stamps[id]) return stamps[id];
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    g.translate(64, 64);
    g.scale(62, 62);
    g.fillStyle = g.strokeStyle = colour;
    g.lineCap = g.lineJoin = 'round';
    SHAPES[shape](g, colour);
    return (stamps[id] = c);
  }

  // ---- State ----------------------------------------------------------------------------------

  var root = document.documentElement;
  var STORE = 'qp-effects';
  var SKY = window.QPSeasonSky;
  var stillQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mouseQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  // Pages that are read rather than looked at: the dictionary, the articles, a verse.
  var reading = /^\/(hevi|disputes|divorce|inheritance|ayat|privacy)(\/|\.|$)/.test(location.pathname);

  var key = null, theme = null, on = false, dark = false;
  var back = null, bg = null, front = null, fg = null, button = null, weather = null, note = null, css = null;
  var bolt = null, boltIn = 3;
  var W = 0, H = 0, ratio = 1;
  var drift = [], trail = [], burst = [], rings = [], hanging = [], snow = [];
  var raf = 0, last = 0, clock = 0;
  var mouse = { x: -999, y: -999, vx: 0, vy: 0, near: false, free: false, walked: 0 };

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[(Math.random() * list.length) | 0]; }

  function read(name) { try { return localStorage.getItem(name); } catch (e) { return null; } }
  function write(name, value) { try { localStorage.setItem(name, value); } catch (e) {} }

  function wantedKey() {
    var preview = /[?&]theme=([a-z-]+)/.exec(location.search);
    if (preview && (THEMES[preview[1]] || preview[1] === 'friday')) return preview[1];
    return RULES.key(new Date(), SKY ? SKY.now() : null);
  }

  // Off until asked for, where the device asks for less motion or less data. The reader's own
  // choice with the button comes first.
  function wantedOn() {
    var choice = read(STORE);
    if (choice) return choice === 'on';
    return !stillQuery.matches && !(navigator.connection && navigator.connection.saveData);
  }

  // Judged from the page itself: some pages are dark whatever the device is set to.
  function pageIsDark() {
    var c = /rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?/.exec(getComputedStyle(document.body).backgroundColor);
    if (!c || c[4] === '0') return window.matchMedia('(prefers-color-scheme: dark)').matches;
    return c[1] * 0.299 + c[2] * 0.587 + c[3] * 0.114 < 110;
  }

  // ---- What drifts ----------------------------------------------------------------------------

  // In snow the distance decides: soft points far away, crystals close by.
  function pickStamp(depth) {
    var total = 0, i;
    if (theme.ground && depth !== undefined) {
      var kind = depth < 0.52 ? theme.mix[0] : theme.mix[1 + ((Math.random() * (theme.mix.length - 1)) | 0)];
      return { image: stamp(kind[0], pick(dark ? kind[2] : kind[1])), flips: kind !== theme.mix[0] };
    }
    for (i = 0; i < theme.mix.length; i++) total += theme.mix[i][3];
    var at = Math.random() * total;
    for (i = 0; i < theme.mix.length - 1 && at > theme.mix[i][3]; i++) at -= theme.mix[i][3];
    var m = theme.mix[i];
    return { image: stamp(m[0], pick(dark ? m[2] : m[1])), upright: m[0] === 'streak' || m[0] === 'spark' };
  }

  // A new particle anywhere on the screen, or (`edge`) just outside the side it comes in from.
  function drifter(p, edge) {
    var depth = Math.random(), s = pickStamp(depth);
    p.image = s.image;
    p.upright = s.upright;
    p.flips = s.flips;
    p.depth = depth;
    p.size = theme.size[0] + (theme.ground ? Math.pow(depth, 1.4) : depth) * (theme.size[1] - theme.size[0]);
    p.speed = theme.speed[0] + (theme.speed[0] < 0 ? 1 - depth : depth) * (theme.speed[1] - theme.speed[0]);
    p.alpha = (0.45 + depth * 0.5) * (reading ? 0.6 : 1);
    p.x = rand(-20, W + 20);
    p.y = edge ? (p.speed < 0 ? H + p.size * 2 : -p.size * 2) : rand(0, H);
    p.px = p.py = 0;
    p.turn = p.upright ? 0 : rand(0, TAU);
    p.spin = p.upright ? 0 : rand(-0.8, 0.8);
    p.phase = rand(0, TAU);
    p.beat = rand(0.5, 1.4);
    p.veil = p.hush = edge ? 1 : 0;
    return p;
  }

  function fill() {
    var n = Math.round(Math.min(90, Math.max(16, (W * H) / 17000)) * theme.many * (reading ? 0.5 : 1));
    drift = [];
    while (drift.length < n) drift.push(drifter({}, false));
    trail = []; burst = []; rings = [];
    bolt = null;
    boltIn = 3;
    hang();
    clearCaps();
    snow = [];
    if (theme.ground) {
      for (var i = 0; i <= Math.ceil(W / 12) + 1; i++) snow.push(5 + Math.sin(i * 0.21) * 2.5 + Math.sin(i * 0.067) * 3);
    }
  }

  // Whether there are words at this point of the page. The canvases take no pointer, so the page
  // answers as if they were not there.
  function overText(x, y) {
    var el = document.elementFromPoint(x, y);
    for (var n = el && el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    }
    return false;
  }

  var turnOf = 0;

  function moveDrift(dt) {
    // Three are asked about in each frame, in turn, which is every one of them a few times a second.
    for (var k = 0; k < 3 && drift.length; k++) {
      var asked = drift[turnOf++ % drift.length];
      asked.hush = overText(asked.x, asked.y) ? 0.2 : 1;
    }
    // Snow rides on a wind that rises, drops and turns; the near flakes feel it most.
    var wind = theme.ground ? Math.sin(clock * 0.17) * 20 + Math.sin(clock * 0.43 + 1) * 11 : 0;
    for (var i = 0; i < drift.length; i++) {
      var p = drift[i];
      p.veil += (p.hush - p.veil) * Math.min(1, dt * 6);
      // The pointer is a breeze: it carries what it passes, and pushes it aside.
      var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400) {
        var pull = 1 - Math.sqrt(d2) / 120;
        p.px += (mouse.vx * 0.10 + dx * 0.5) * pull * dt * 14;
        p.py += (mouse.vy * 0.10 + dy * 0.5) * pull * dt * 14;
      }
      var fade = Math.exp(-2.2 * dt);
      p.px *= fade;
      p.py *= fade;
      var sway = theme.sway < 0 ? theme.sway : Math.sin(clock * p.beat + p.phase) * theme.sway;
      var before = p.y;
      p.x += (sway + wind * (0.35 + p.depth) + p.px) * dt;
      p.y += (p.speed + p.py) * dt;
      p.turn += p.spin * dt;

      if (theme.ground && landed(p, before)) {
        drifter(p, true);
      } else if (theme.ground && p.py < 40 && p.y > H - snowAt(p.x)) {
        settle(p.x, p.size * 0.22);
        drifter(p, true);
      } else if (p.y > H + 40 || p.y < -40) {
        drifter(p, true);
      }
      if (p.x < -40) p.x = W + 30;
      else if (p.x > W + 40) p.x = -30;
    }
  }

  function put(g, p, alpha, size) {
    g.globalAlpha = alpha;
    if (p.turn || theme.sway < 0) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.turn || 0.14);
      if (p.flips) g.scale(0.38 + 0.62 * Math.abs(Math.cos(clock * p.beat + p.phase)), 1); // turning over as it falls
      g.drawImage(p.image, -size, -size, size * 2, size * 2);
      g.restore();
    } else {
      g.drawImage(p.image, p.x - size, p.y - size, size * 2, size * 2);
    }
  }

  // ---- Lightning ---------------------------------------------------------------------------------
  //
  // One bolt at a time, up in a tenth of a second and gone within one, and then none for nine
  // seconds at least: it never flickers. Only where the page itself shows, clear of words and of
  // cards it would be hidden behind, never on a page made for reading, and not at all where the
  // device asks for less motion.

  function isOpen(x, y) {
    if (overText(x, y)) return false;
    for (var el = document.elementFromPoint(x, y); el && el !== document.body && el !== root; el = el.parentElement) {
      if (isSolid(el)) return false;
    }
    return true;
  }

  function moveLightning(dt) {
    var life = 0.95, up = 0.1;
    if (!bolt) {
      boltIn -= dt;
      if (boltIn > 0 || reading || stillQuery.matches) return;
      boltIn = 1.5; // and another look, if there is no room for it now
      var reach = rand(60, 110);
      for (var tries = 0; tries < 8 && !bolt; tries++) {
        var x = rand(reach, Math.max(reach, W - reach)), y = rand(0.14, 0.5) * H;
        var free = [[0.4, -0.8], [-0.2, -0.1], [0.3, -0.1], [-0.3, 0.8]].every(function (q) {
          return isOpen(x + q[0] * reach, y + q[1] * reach);
        });
        if (free) bolt = { x: x, y: y, reach: reach, age: 0 };
      }
      return;
    }
    bolt.age += dt;
    if (bolt.age >= life) { bolt = null; boltIn = rand(9, 16); return; }
    var left = 1 - (bolt.age - up) / (life - up), alpha = bolt.age < up ? bolt.age / up : left * left, glow = bolt.reach * 1.7;
    bg.globalAlpha = alpha * (dark ? 0.3 : 0.45);
    bg.drawImage(stamp('dot', dark ? '#FFF0B8' : '#FFE08A'), bolt.x - glow, bolt.y - glow, glow * 2, glow * 2);
    bg.globalAlpha = alpha;
    bg.beginPath();
    BOLT.forEach(function (q) { bg.lineTo(bolt.x + q[0] * bolt.reach, bolt.y + q[1] * bolt.reach); });
    bg.closePath();
    bg.fillStyle = dark ? '#FFE38A' : '#F2B92E';
    bg.fill();
    bg.lineWidth = 1;
    bg.lineJoin = 'round';
    bg.strokeStyle = dark ? '#FFF7DC' : '#C98A12';
    bg.stroke();
    bg.globalAlpha = 1;
  }

  // ---- Snow along the bottom ---------------------------------------------------------------------

  function snowAt(x) { return snow[Math.max(0, Math.min(snow.length - 1, Math.round(x / 12)))] || 0; }

  function settle(x, much) {
    var at = Math.round(x / 12);
    for (var i = -2; i <= 2; i++) {
      if (snow[at + i] < 32) snow[at + i] += much * (1 - Math.abs(i) * 0.3);
    }
  }

  function drawSnow() {
    var up = [], low = [], i, high = 0;
    for (i = 0; i < snow.length; i++) {
      var y = H - (snow[Math.max(0, i - 1)] + snow[i] * 2 + snow[Math.min(snow.length - 1, i + 1)]) / 4;
      up.push(y);
      low.push(H + 12);
      high = Math.max(high, H - y);
    }
    // A farther bank, then the near one.
    bg.globalAlpha = dark ? 0.16 : 0.5;
    bg.fillStyle = dark ? '#BCD5F5' : '#C3D9F2';
    bg.beginPath();
    bg.moveTo(0, H);
    for (i = 0; i <= W + 24; i += 24) bg.lineTo(i, H - high * 0.8 - 5 - Math.sin(i * 0.011 + 2) * 6 - Math.sin(i * 0.027) * 3);
    bg.lineTo(W + 24, H);
    bg.fill();
    bg.globalAlpha = dark ? 0.55 : 0.95;
    paintBank(bg, bankPath(up, low, 0, up.length - 1, 12), H - high, H + 10, W, H, false, dark);
    bg.globalAlpha = 1;
  }

  // ---- A bank of snow -------------------------------------------------------------------------
  //
  // Used for the ground and for every block: a rounded shape, white above and blue towards its
  // foot, shaded inside along the lower edge, with a soft shadow on whatever it lies on. The blue
  // is what makes it read as snow on a white card and on white letters.

  function bankPath(up, low, from, to, s) {
    var path = new Path2D(), k, a = (from - 0.8) * s, z = (to + 0.8) * s;
    path.moveTo(a, (up[from] + low[from]) / 2);
    path.quadraticCurveTo(a, up[from], (from + 0.5) * s, (up[from] + up[from + 1]) / 2);
    for (k = from + 1; k < to; k++) path.quadraticCurveTo(k * s, up[k], (k + 0.5) * s, (up[k] + up[k + 1]) / 2);
    path.quadraticCurveTo(z, up[to], z, (up[to] + low[to]) / 2);
    path.quadraticCurveTo(z, low[to], (to - 0.5) * s, (low[to] + low[to - 1]) / 2);
    for (k = to - 1; k > from; k--) path.quadraticCurveTo(k * s, low[k], (k - 0.5) * s, (low[k] + low[k - 1]) / 2);
    path.quadraticCurveTo(a, low[from], a, (up[from] + low[from]) / 2);
    path.closePath();
    return path;
  }

  function paintBank(g, path, top, foot, w, h, fine, night) {
    var body = g.createLinearGradient(0, top, 0, foot);
    body.addColorStop(0, night ? '#C4DAF7' : '#FFFFFF');
    body.addColorStop(0.5, night ? '#6F97D0' : '#F5F9FF');
    body.addColorStop(1, night ? '#2C456F' : fine ? (dark ? '#93BBEC' : '#C6DCF5') : '#C2D8F2');
    g.save();
    g.shadowColor = dark ? 'rgba(0,8,26,.6)' : fine ? 'rgba(72,120,190,.4)' : 'rgba(52,98,166,.5)';
    g.shadowBlur = (fine ? 2 : 6) * ratio;
    g.shadowOffsetY = (fine ? 0.4 : 1.6) * ratio;
    g.fillStyle = body;
    g.fill(path);
    g.restore();
    // The shade inside: everything but the bank casts a shadow into it, from below.
    g.save();
    g.clip(path);
    var around = new Path2D();
    around.rect(-40, -40, w + 80, h + 80);
    around.addPath(path);
    g.shadowColor = fine ? (dark ? 'rgba(52,112,200,.85)' : 'rgba(104,154,218,.6)') : 'rgba(84,136,208,.7)';
    g.shadowBlur = (fine ? 1.6 : 6) * ratio;
    g.shadowOffsetY = (fine ? -0.8 : -3) * ratio;
    g.fillStyle = '#5488D0';
    g.fill(around, 'evenodd');
    g.restore();
  }

  // ---- Snow on the page's blocks ------------------------------------------------------------------
  //
  // When it snows, it also settles on the page itself: along the top of the logo, the buttons and the
  // cards, and on the letters of the headings and the text (the first line of a paragraph, and
  // only headings on a page made for reading). Clicking a block shakes its snow off, the pointer
  // brushes it away, and it gathers again. Each block's snow is a small canvas of its own laid
  // over its top edge, so it scrolls with the page rather than after it.
  //
  // tops: how far down each column's surface is   depth: the snow lying there   goal: what it grows to

  var ABOVE = 26;
  var BLOCKS = 'a, button, summary, img, article, section, header, aside, form, div, ol, ul, li, details, figure, table, input, select';
  var WORDS = reading ? 'h1, h2' : 'h1, h2, h3, main p';
  var VERSE = 'blockquote, [lang="ar"], .ar, .ayah, .verse, .hadith, .bible';
  var shelf = null, caps = [], solid = new WeakMap(), scanAt = 0, scanFrom = 0;

  // Whether an element has a top edge that shows: a picture, or a box with a fill or a border.
  // Nothing that is pinned to the window, or in a dialog.
  function isSolid(el) {
    if (solid.has(el)) return solid.get(el);
    var s = getComputedStyle(el), yes;
    if (el.tagName === 'IMG') yes = true;
    else {
      var fill = /rgba?\([^)]*?(?:, ?([\d.]+))?\)$/.exec(s.backgroundColor.replace(/^rgb\(.*\)$/, 'rgba(0, 0, 0, 1)'));
      yes = s.display !== 'inline' && ((fill && Number(fill[1]) > 0.5) || s.backgroundImage !== 'none' ||
        (parseFloat(s.borderTopWidth) > 0 && !/, 0\)$|transparent/.test(s.borderTopColor)));
    }
    for (var up = el; yes && up && up !== document.body; up = up.parentElement) {
      if (up.tagName === 'DIALOG' || /fixed|sticky/.test(getComputedStyle(up).position)) yes = false;
    }
    solid.set(el, yes);
    return yes;
  }

  // Where a block really is. Google's Play badge has a transparent margin inside its picture.
  function frameOf(el) {
    var r = el.getBoundingClientRect();
    if (!el.classList.contains('play-badge')) return r;
    var x = (r.width * 41) / 646, y = (r.height * 41) / 250;
    return { left: r.left + x, right: r.right - x, top: r.top + y, width: r.width - x * 2, height: r.height - y * 2 };
  }

  function addCap(el, words, r) {
    if (words) lines(el, r).forEach(function (line) { layCap(el, r, line); });
    else layCap(el, r, edge(el, r));
  }

  // `lay` says where the snow can lie: tops, hold, step, most, tall, and for words down, how far
  // under the top of the block the line starts, and reach, how tall it is.
  function layCap(el, r, lay) {
    var cap = { el: el, w: r.width, h: r.height, x: r.left, y: r.top, left: null, top: null, wait: 0, dirty: true, down: 0, reach: r.height };
    for (var k in lay) cap[k] = lay[k];
    cap.text = cap.words ? el.textContent : '';
    var words = cap.words;
    var n = cap.tops.length, i;
    // Mounds of uneven width along the top, and a looser edge hanging over the front.
    var mounds = waves(n, 30 / cap.step, 78 / cap.step), folds = waves(n, 12 / cap.step, 38 / cap.step);
    cap.depth = []; cap.goal = []; cap.under = []; cap.grain = [];
    for (i = 0; i < n; i++) {
      var lump = 0.5 + mounds[i] * 0.5;
      cap.goal.push(cap.tops[i] < 0 ? 0 : cap.most * lump * cap.hold[i]);
      cap.depth.push(cap.goal[i] * 0.55);
      cap.under.push(words ? (cap.small ? 0 : 0.6) : (1 + folds[i] * folds[i] * cap.most * 0.62) * cap.hold[i]);
      if (!words && Math.random() < cap.step / 9) cap.grain.push({ k: i, at: rand(0.25, 0.95), r: rand(0.35, 0.85), pale: Math.random() < 0.4 });
    }
    var c = cap.canvas = document.createElement('canvas');
    c.width = Math.ceil(cap.w * ratio);
    c.height = Math.ceil(cap.tall * ratio);
    c.style.width = cap.w + 'px';
    c.style.height = cap.tall + 'px';
    cap.g = c.getContext('2d');
    cap.g.scale(ratio, ratio);
    shelf.appendChild(c);
    caps.push(cap);
  }

  // Smooth heights from 0 to 1, rising and falling every `least` to `most` steps.
  function waves(n, least, most) {
    var out = [], a = Math.random(), b = Math.random(), at = 0, span = rand(least, most);
    for (var i = 0; i < n; i++) {
      if (i - at >= span) { at += span; span = rand(least, most); a = b; b = a > 0.5 ? rand(0, 0.55) : rand(0.45, 1); }
      var t = Math.min(1, (i - at) / span);
      out.push(a + (b - a) * t * t * (3 - 2 * t));
    }
    return out;
  }

  // The top edge of a box. The snow ends in a round shoulder where the corner starts to drop.
  function edge(el, r) {
    var cap = { step: 3 };
    var round = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.height / 2, r.width / 2), tops = [];
    cap.hold = [];
    cap.most = Math.max(6, Math.min(16, r.height * 0.15));
    cap.tall = ABOVE + Math.min(round, 40) + 18;
    var from = round * 0.3, end = Math.min(16, r.width * 0.12);
    for (var x = 0; x <= r.width; x += cap.step) {
      var in_ = Math.max(0, round - Math.min(x, r.width - x)), drop = round - Math.sqrt(Math.max(0, round * round - in_ * in_));
      tops.push(ABOVE + drop);
      var into = Math.max(0, Math.min(1, (Math.min(x, r.width - x) - from) / end));
      cap.hold.push(Math.sqrt(1 - (1 - into) * (1 - into)));
    }
    cap.tops = tops;
    return cap;
  }

  // The tops of the letters themselves: each word is drawn where the page has it, in the same font,
  // and the first inked pixel of every column is where snow can lie. All the lines of a heading,
  // only the first of a paragraph.
  //
  // The snow must not change what is written. A strip of it over ک reads as گ, so none lies on
  // those two letters; and none on the marks above a letter (dots, the hamza, the ˇ of ێ ۆ ڵ).
  function lines(el, r) {
    var s = getComputedStyle(el), px = parseFloat(s.fontSize), wide = Math.ceil(r.width), rows = [], count = 0;
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange(), node, word;

    function boxOf(from, to) {
      range.setStart(node, from);
      range.setEnd(node, to);
      return range.getClientRects()[0];
    }

    while ((node = walk.nextNode()) && count < 90) {
      var words = /\S+/g;
      while ((word = words.exec(node.nodeValue)) && count++ < 90) {
        var b = boxOf(word.index, word.index + word[0].length);
        if (!b || !b.width) continue;
        var row = rows[rows.length - 1];
        if (!row || b.top - row.top > b.height * 0.6) {
          if (rows.length === (el.tagName === 'P' ? 1 : 5)) { count = 90; break; }
          rows.push(row = { top: b.top, height: b.height, words: [], barred: [] });
        }
        row.words.push({ text: word[0], box: b });
        for (var c = 0; c < word[0].length; c++) {
          if (/[کگكݢ]/.test(word[0][c])) row.barred.push(boxOf(word.index + c, word.index + c + 1));
        }
      }
    }
    return rows.map(function (row) { return skyline(row, r, s, px, wide); }).filter(Boolean);
  }

  function skyline(row, r, s, px, wide) {
    var cap = { words: true, step: 2, small: px < 24, down: row.top - r.top, reach: row.height, tops: [], hold: [] };
    // On small text a dusting: enough to see, not enough to get in the way of reading.
    cap.most = cap.small ? Math.max(1.1, px * 0.075) : Math.min(7, px * 0.125);
    cap.tall = Math.ceil(ABOVE + row.height);
    var c = document.createElement('canvas');
    c.width = wide;
    c.height = cap.tall;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.font = s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
    g.direction = s.direction;
    g.textAlign = 'left';
    var base = 0;
    for (var w = 0; w < row.words.length; w++) {
      var b = row.words[w].box, m = g.measureText(row.words[w].text), up = m.fontBoundingBoxAscent;
      if (!m.width || up === undefined) return null;
      base = b.top - row.top + ABOVE + (b.height - up - m.fontBoundingBoxDescent) / 2 + up;
      g.save();
      g.translate(b.left - r.left, base);
      g.scale(b.width / m.width, 1);
      g.fillText(row.words[w].text, 0, 0);
      g.restore();
    }
    var data = g.getImageData(0, 0, wide, cap.tall).data;
    function ink(x, y) { return y < cap.tall && data[(y * wide + x) * 4 + 3] > 110; }
    var tops = cap.tops, x, y;
    for (x = 0; x < wide; x += cap.step) {
      for (y = 0; y < cap.tall && !ink(x, y);) y++;
      if (y >= cap.tall) { tops.push(-1); continue; }
      // A mark: a thin bit of ink, high up, with a gap and then more of the letter below it.
      var foot = y, gap;
      while (ink(x, foot)) foot++;
      for (gap = foot; gap < foot + px * 0.7 && !ink(x, gap);) gap++;
      var mark = y < base - px * 0.36 && foot - y < px * 0.26 && ink(x, gap);
      tops.push(mark ? -1 : y);
    }
    row.barred.forEach(function (b) {
      if (!b) return;
      var from = Math.floor((b.left - r.left - px * 0.1) / cap.step), to = Math.ceil((b.right - r.left + px * 0.1) / cap.step);
      for (var i = Math.max(0, from); i <= to && i < tops.length; i++) tops[i] = -1;
    });
    // Snow holds on what is flat, and thins out where a letter drops away.
    for (var i = 0; i < tops.length; i++) {
      var a = tops[i - 1], z = tops[i + 1];
      cap.hold.push((a === undefined || a < 0 || a - tops[i] > 5 ? 0.45 : 1) * (z === undefined || z < 0 || z - tops[i] > 5 ? 0.45 : 1));
    }
    return cap;
  }

  function drawCap(cap) {
    var g = cap.g, s = cap.step, i = 0, k, n = cap.tops.length, up = [], low = [];
    cap.dirty = false;
    cap.drawn = clock;
    g.clearRect(0, 0, cap.w, cap.tall);
    for (k = 0; k < n; k++) {
      // Rounded off a little against its neighbours: snow has no sharp edges.
      var near = ((cap.depth[k - 1] || 0) + cap.depth[k] * 2 + (cap.depth[k + 1] || 0)) / 4;
      up.push(cap.tops[k] - near);
      low.push(cap.tops[k] + cap.under[k] * Math.min(1, cap.depth[k] / (cap.most * 0.45)));
    }
    function lies(at) { return at < n && cap.tops[at] >= 0 && cap.depth[at] > 0.35; }
    while (i < n) {
      if (!lies(i)) { i++; continue; }
      var from = i;
      while (lies(i + 1) && Math.abs(cap.tops[i + 1] - cap.tops[i]) < 6) i++;
      if (i > from) {
        var path = bankPath(up, low, from, i, s);
        if (cap.small) {
          g.globalAlpha = 0.75;
          g.fillStyle = dark ? '#8DBBF2' : '#8FB6E2';
          g.fill(path);
        } else {
          var top = cap.tops[(from + i) >> 1];
          paintBank(g, path, top - cap.most, top + cap.most * (cap.words ? 0.1 : 0.6), cap.w, cap.tall, cap.words);
        }
      }
      i++;
    }
    // Grains: the roughness of a crust of snow, seen close.
    for (k = 0; k < cap.grain.length; k++) {
      var speck = cap.grain[k], a = up[speck.k], z = low[speck.k];
      if (cap.depth[speck.k] < 3) continue;
      g.globalAlpha = speck.pale ? 0.9 : 0.34;
      g.fillStyle = speck.pale ? '#FFFFFF' : '#5F93D6';
      g.beginPath();
      g.arc(speck.k * s, a + (z - a) * speck.at, speck.r, 0, TAU);
      g.fill();
    }
    // Now and then a crystal catches the light.
    if (cap.glint) {
      var t = cap.glint.age / 0.8, reach = Math.sin(Math.PI * t) * (cap.words ? 5 : 8);
      g.globalAlpha = Math.sin(Math.PI * t);
      g.drawImage(stamp('spark', dark ? '#FFFFFF' : '#4F8FE0'), cap.glint.k * s - reach, up[cap.glint.k] + 1.5 - reach, reach * 2, reach * 2);
    }
    g.globalAlpha = 1;
  }

  function clearCaps() {
    caps = [];
    scanAt = 0;
    solid = new WeakMap();
    if (shelf) shelf.textContent = '';
  }

  // Looks for blocks near the screen that have no snow yet, and lets go of the ones far from it.
  function scan() {
    if (!shelf) {
      shelf = document.createElement('div');
      shelf.className = 'qp-fx-shelf';
      shelf.setAttribute('aria-hidden', 'true');
      document.body.appendChild(shelf);
    }
    var most = W < 720 ? 26 : 44, i, r, have = new Map();
    caps = caps.filter(function (cap) {
      r = frameOf(cap.el);
      var keep = cap.el.isConnected && r.width && r.top > -H && r.top < H * 2 && (!cap.words || cap.text === cap.el.textContent) && !covered(cap.el, r);
      if (keep) have.set(cap.el, r.top); else cap.canvas.remove();
      return keep;
    });
    function look(list, words) {
      for (i = 0; i < list.length && i < 4000 && caps.length < most; i++) {
        var el = list[i];
        if (have.has(el)) continue;
        r = frameOf(el);
        if (r.width < (words ? 24 : 40) || r.height < (words ? 14 : 24) || r.top < -20 || r.top > H * 1.3 || r.left < -4 || r.right > W + 4) continue;
        if (el.closest(VERSE) || el.closest('.qp-fx-shelf')) continue;
        if (words ? el.closest('dialog, a, button') : !isSolid(el)) continue;
        // One layer of snow for a box inside a box that starts at the same height.
        var twice = false;
        for (var up = el.parentElement; up && !words; up = up.parentElement) {
          if (have.has(up) && Math.abs(have.get(up) - r.top) < 26) twice = true;
        }
        if (twice || covered(el, r)) continue;
        have.set(el, r.top);
        addCap(el, words, r);
      }
    }
    look(document.body.querySelectorAll(BLOCKS), false);
    look(document.body.querySelectorAll(WORDS), true);
  }

  // Folded away (a closed <details> still has its size), scrolled out of its own frame, or behind
  // something else.
  function covered(el, r) {
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return true;
    var x = r.left + r.width / 2, y = r.top + Math.min(8, r.height / 2);
    if (y < 0 || y >= H) return false;
    var hit = document.elementFromPoint(x, y);
    return !hit || !el.contains(hit);
  }

  // A clump of snow on its way down, and the powder that hangs in the air after it.
  function clump(x, y, kick) {
    if (burst.length > 240) return;
    burst.push({
      image: stamp('puff', dark ? '#BFD8F8' : '#8FB4E0'), x: x, y: y, vx: rand(-55, 55) * kick, vy: rand(-80, 20) * kick,
      turn: 0, spin: 0, age: 0, life: rand(0.7, 1.4), size: rand(1.6, 5.5)
    });
  }

  function powder(x, y) {
    if (burst.length > 240) return;
    burst.push({
      image: stamp('puff', dark ? '#BFD8F8' : '#A9C6E8'), x: x, y: y, vx: rand(-26, 26), vy: rand(-50, -10),
      turn: 0, spin: 0, age: 0, life: rand(0.8, 1.5), size: rand(9, 17), mist: true
    });
  }

  function shake(cap) {
    for (var i = 0; i < cap.depth.length; i++) {
      var x = cap.x + i * cap.step, y = cap.y + cap.tops[i] - ABOVE;
      if (cap.depth[i] > 1) {
        if (Math.random() < 44 / cap.depth.length) clump(x, y - rand(0, cap.depth[i]), 1);
        if (!cap.small && Math.random() < 9 / cap.depth.length) powder(x, y);
      }
      cap.depth[i] *= 0.06;
    }
    cap.wait = 1.6;
    cap.dirty = true;
  }

  function capsAt(x, y) {
    return caps.filter(function (cap) {
      return x > cap.x - 4 && x < cap.x + cap.w + 4 && y > cap.y - 16 && y < cap.y + cap.reach + 4;
    });
  }

  // A flake that reaches a block stays on it.
  function landed(p, before) {
    for (var i = 0; i < caps.length; i++) {
      var cap = caps[i], k = Math.round((p.x - cap.x) / cap.step);
      if (!(cap.tops[k] >= 0) || cap.hold[k] < 0.4) continue;
      var y = cap.y + cap.tops[k] - ABOVE - cap.depth[k];
      if (before > y || p.y < y) continue;
      for (var n = -3; n <= 3; n++) {
        if (cap.depth[k + n] < cap.goal[k + n] * 1.25) cap.depth[k + n] += p.size * 0.12 * (1 - Math.abs(n) / 4);
      }
      cap.dirty = true;
      return true;
    }
    return false;
  }

  function moveCaps(now, dt) {
    if (now - scanAt > 1200 || (Math.abs(window.scrollY - scanFrom) > 60 && now - scanAt > 200)) {
      scanAt = now;
      scanFrom = window.scrollY;
      scan();
    }
    if (!caps.length) return;
    var i, k, cap, r, home = shelf.getBoundingClientRect(), stale = [];
    for (i = 0; i < caps.length; i++) {
      cap = caps[i];
      r = frameOf(cap.el);
      cap.x = r.left;
      cap.y = r.top + cap.down;
      if (Math.abs(r.width - cap.w) > 1 || Math.abs(r.height - cap.h) > 1) stale.push(cap);
    }
    // A block that changed size (opened, translated) gets its snow measured again.
    stale.forEach(function (old) {
      old.canvas.remove();
      caps.splice(caps.indexOf(old), 1);
      scanAt = Math.min(scanAt, now - 1050);
    });
    if (Math.random() < dt * 1.6 && caps.length) {
      cap = pick(caps);
      k = (Math.random() * cap.depth.length) | 0;
      if (!cap.glint && !cap.small && cap.depth[k] > cap.most * 0.4) cap.glint = { k: k, age: 0 };
    }
    var speed = Math.abs(mouse.vx) + Math.abs(mouse.vy);
    for (i = 0; i < caps.length; i++) {
      cap = caps[i];
      var left = cap.x - home.left, top = cap.y - home.top - ABOVE;
      if (left !== cap.left || top !== cap.top) {
        cap.left = left;
        cap.top = top;
        cap.canvas.style.transform = 'translate(' + left + 'px,' + top + 'px)';
      }
      if (cap.y < -60 || cap.y > H + 20) continue;

      if (speed > 40 && mouse.x > cap.x - 12 && mouse.x < cap.x + cap.w + 12) {
        var at = Math.round((mouse.x - cap.x) / cap.step), wide = Math.ceil(13 / cap.step);
        for (k = at - wide; k <= at + wide; k++) {
          if (!(cap.depth[k] > 0.5) || Math.abs(cap.y + cap.tops[k] - ABOVE - cap.depth[k] / 2 - mouse.y) > 13) continue;
          if (Math.random() < 0.12) clump(cap.x + k * cap.step, cap.y + cap.tops[k] - ABOVE, 0.8);
          if (Math.random() < 0.03) powder(cap.x + k * cap.step, cap.y + cap.tops[k] - ABOVE);
          cap.depth[k] *= 0.35;
          cap.dirty = true;
          cap.wait = 1.2;
        }
      }
      // It gathers again after a moment, a little at a time.
      cap.wait -= dt;
      if (cap.wait <= 0) {
        cap.wait = 0.4;
        for (k = 0; k < cap.depth.length; k++) {
          if (cap.goal[k] - cap.depth[k] > 0.15) {
            cap.depth[k] += (cap.goal[k] - cap.depth[k]) * rand(0.02, 0.09);
            cap.dirty = true;
          }
        }
      }
      if (cap.glint && (cap.glint.age += dt) > 0.8) { cap.glint = null; cap.dirty = true; }
      if (cap.glint || (cap.dirty && clock - (cap.drawn || 0) > 0.07)) drawCap(cap);
    }
  }

  // ---- What hangs from the top of the page ------------------------------------------------------
  //
  // Lanterns and a crescent in Ramadan, a string of stars and crescents for the Eids. They hang
  // from the page, not the window, so they scroll away with its top. Each is a pendulum: passing
  // it with the pointer or tapping it sets it swinging, and a tap lights a lantern.

  function hang() {
    hanging = [];
    var small = W < 720, i;
    function add(kind, x, top, length, size, extra) {
      var h = { kind: kind, x: x, top: top, length: length, size: size, angle: rand(-0.05, 0.05), spin: 0, lit: 0, glow: 0 };
      for (var k in extra || {}) h[k] = extra[k];
      hanging.push(h);
    }
    if (theme.hang === 'lanterns') {
      var s = small ? 0.72 : 1;
      add('lantern', W * (small ? 0.09 : 0.055), 0, 58 * s, 74 * s, { lit: 1 });
      if (!small) add('lantern', W * 0.245, 0, 22, 54);
      add('lantern', W * (small ? 0.91 : 0.945), 0, 96 * s, 74 * s);
      if (!small) add('lantern', W * 0.755, 0, 18, 48);
      add('moon', W * (small ? 0.77 : 0.872), 0, 84 * s, 26 * s, { image: stamp('crescent', dark ? '#F2CE5A' : '#D9A52A') });
    } else if (theme.hang === 'bunting') {
      var n = Math.max(4, Math.min(11, Math.round(W / 130)));
      for (i = 0; i < n; i++) {
        var x = ((i + 0.5) * W) / n, moon = i % 2;
        add('charm', x, buntingY(x), 20, small ? 9 : 12, {
          image: stamp(moon ? 'crescent' : 'star', dark ? '#F2CE5A' : '#D9A52A')
        });
      }
    }
  }

  function buntingY(x) { return 10 + Math.sin((Math.PI * x) / W) * (W < 720 ? 14 : 30); }

  // Where its middle is on the screen.
  function bob(h) {
    var r = h.length + (h.kind === 'lantern' ? h.size * 0.5 : h.size);
    return { x: h.x - Math.sin(h.angle) * r, y: h.top - window.scrollY + Math.cos(h.angle) * r };
  }

  function hangingAt(x, y) {
    for (var i = 0; i < hanging.length; i++) {
      var b = bob(hanging[i]), reach = Math.max(22, hanging[i].size * 0.55);
      if (Math.abs(b.x - x) < reach && Math.abs(b.y - y) < reach) return hanging[i];
    }
    return null;
  }

  function drawLantern(h) {
    var g = bg, s = h.size;
    if (h.glow > 0.01) {
      var r = s * 1.25, light = g.createRadialGradient(0, s * 0.58, 0, 0, s * 0.58, r);
      var flicker = h.glow * (0.9 + Math.sin(clock * 5 + h.x) * 0.05);
      light.addColorStop(0, 'rgba(255,200,80,' + 0.55 * flicker + ')');
      light.addColorStop(1, 'rgba(255,190,70,0)');
      g.fillStyle = light;
      g.fillRect(-r, s * 0.58 - r, r * 2, r * 2);
    }
    g.save();
    g.scale(s, s);
    g.lineJoin = 'round';
    g.lineWidth = 0.035;
    g.strokeStyle = dark ? '#8A5F16' : '#7A4F12';
    g.fillStyle = dark ? '#D9A02B' : '#C58A1E';
    g.beginPath(); g.arc(0, 0.05, 0.045, 0, TAU); g.stroke();
    // Its dome, its rim, its foot.
    g.beginPath();
    g.moveTo(0, 0.09);
    g.bezierCurveTo(0.03, 0.2, 0.2, 0.17, 0.21, 0.31);
    g.lineTo(-0.21, 0.31);
    g.bezierCurveTo(-0.2, 0.17, -0.03, 0.2, 0, 0.09);
    g.fill(); g.stroke();
    // The glass, pale until it is lit.
    g.beginPath();
    g.moveTo(-0.19, 0.35); g.lineTo(-0.27, 0.58); g.lineTo(-0.17, 0.85);
    g.lineTo(0.17, 0.85); g.lineTo(0.27, 0.58); g.lineTo(0.19, 0.35);
    g.closePath();
    g.save();
    g.fillStyle = dark ? '#5A4A2A' : '#F1E2BC';
    g.fill();
    g.globalAlpha = h.glow;
    g.fillStyle = '#FFD45C';
    g.fill();
    g.restore();
    g.stroke();
    g.beginPath();
    g.moveTo(-0.07, 0.35); g.lineTo(-0.1, 0.58); g.lineTo(-0.06, 0.85);
    g.moveTo(0.07, 0.35); g.lineTo(0.1, 0.58); g.lineTo(0.06, 0.85);
    g.moveTo(-0.27, 0.58); g.lineTo(0.27, 0.58);
    g.stroke();
    [[0.23, 0.3, 0.05], [0.2, 0.85, 0.05], [0.12, 0.9, 0.06]].forEach(function (b) {
      g.beginPath(); g.rect(-b[0], b[1], b[0] * 2, b[2]); g.fill(); g.stroke();
    });
    g.restore();
  }

  function moveHanging(dt) {
    if (!hanging.length || window.scrollY > 320) return;
    var i, line = dark ? 'rgba(233,207,110,.45)' : 'rgba(140,102,20,.45)';
    bg.globalAlpha = 1;
    bg.lineWidth = 1.2;
    bg.strokeStyle = line;
    if (theme.hang === 'bunting') {
      bg.beginPath();
      for (i = 0; i <= 24; i++) bg.lineTo((W * i) / 24, buntingY((W * i) / 24) - window.scrollY);
      bg.stroke();
    }
    for (i = 0; i < hanging.length; i++) {
      var h = hanging[i], b = bob(h);
      if (Math.abs(b.x - mouse.x) < h.size && Math.abs(b.y - mouse.y) < h.size) h.spin -= mouse.vx * dt * 0.03;
      h.spin += (-9 * h.angle - 0.7 * h.spin + Math.sin(clock * 0.8 + h.x) * 0.05) * dt;
      h.spin = Math.max(-4, Math.min(4, h.spin));
      h.angle += h.spin * dt;
      h.glow += (h.lit - h.glow) * Math.min(1, dt * 5);
      bg.save();
      bg.globalAlpha = reading ? 0.8 : 1;
      bg.translate(h.x, h.top - window.scrollY);
      bg.rotate(h.angle);
      bg.strokeStyle = line;
      if (h.kind !== 'moon') {
        bg.beginPath(); bg.moveTo(0, 0); bg.lineTo(0, h.length); bg.stroke();
      }
      bg.translate(0, h.length);
      if (h.kind === 'lantern') drawLantern(h);
      else bg.drawImage(h.image, -h.size, 0, h.size * 2, h.size * 2);
      bg.restore();
    }
  }

  // ---- Taps, clicks and the pointer's trail ------------------------------------------------------

  function spark(x, y, angle, speed, life, size) {
    var s = pickStamp();
    return {
      image: s.image, x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      turn: s.upright ? 0 : rand(0, TAU), spin: s.upright ? 0 : rand(-4, 4), age: 0, life: life, size: size
    };
  }

  function explode(x, y, n, reach) {
    for (var i = 0; i < n && burst.length < 160; i++) {
      burst.push(spark(x, y, rand(0, TAU), rand(0.25, 1) * reach, rand(0.7, 1.35), rand(0.8, 1.35) * (theme.size[0] + theme.size[1]) * 0.55));
    }
  }

  function tap(x, y, onControl) {
    var i, caught = 0;
    explode(x, y, 14, 210);
    for (i = 0; i < (theme.rings ? 3 : 1); i++) rings.push({ x: x, y: y, age: -i * 0.16, life: 0.7 });

    // The ones it lands on burst as well, and the ones around are blown away.
    for (i = 0; i < drift.length; i++) {
      var p = drift[i], dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d < 26 && caught < 3) {
        caught++;
        explode(p.x, p.y, 6, 130);
        drifter(p, true);
      } else if (d < 200) {
        p.px += (dx / d) * (200 - d) * 2.4;
        p.py += (dy / d) * (200 - d) * 2.4;
      }
    }

    if (theme.ground) capsAt(x, y).forEach(shake);

    // A tap on the snow scoops it up.
    if (theme.ground && y > H - 56) {
      for (i = -5; i <= 5; i++) {
        var at = Math.round(x / 12) + i;
        if (snow[at] > 1) snow[at] *= Math.abs(i) / 6;
      }
      for (i = 0; i < 16; i++) burst.push(spark(x + rand(-40, 40), H - 6, rand(-2.4, -0.74), rand(120, 330), rand(0.9, 1.5), rand(3, 8)));
    }

    var h = onControl ? null : hangingAt(x, y);
    if (!h) return;
    h.spin += (x < bob(h).x ? -1 : 1) * 2.2;
    explode(x, y, 10, 150);
    if (h.kind === 'lantern') {
      h.lit = h.lit ? 0 : 1;
      // Every lantern lit: stars come down over the whole page.
      if (h.lit && hanging.every(function (o) { return o.kind !== 'lantern' || o.lit; })) shower();
    } else if (h.kind === 'moon') {
      shower();
    }
  }

  function shower() {
    for (var i = 0; i < 46; i++) burst.push(spark(rand(0, W), rand(-H * 0.35, H * 0.2), Math.PI / 2, rand(90, 240), rand(1.6, 2.8), rand(4, 9)));
  }

  function moveSparks(list, g, dt, pull) {
    for (var i = list.length - 1; i >= 0; i--) {
      var p = list[i];
      p.age += dt;
      if (p.age >= p.life) { list.splice(i, 1); continue; }
      var slow = Math.exp(-1.6 * dt);
      p.vx *= slow;
      p.vy = p.vy * slow + pull * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
      var left = 1 - p.age / p.life;
      if (p.mist) {
        p.vy -= pull * dt * 0.8;
        put(g, p, left * left * 0.34, p.size * (1.9 - left));
        continue;
      }
      put(g, p, Math.min(1, left * 1.7) * 0.95, p.size * (0.55 + left * 0.45));
    }
  }

  function drawFront(dt) {
    if (!burst.length && !rings.length) {
      if (front && !front.hidden) front.hidden = true;
      return;
    }
    if (!front) {
      front = layer('qp-fx-front');
      fg = front.getContext('2d');
      size(front, fg);
    }
    front.hidden = false;
    fg.clearRect(0, 0, W, H);
    for (var i = rings.length - 1; i >= 0; i--) {
      var r = rings[i];
      r.age += dt;
      if (r.age >= r.life) { rings.splice(i, 1); continue; }
      if (r.age < 0) continue;
      var t = r.age / r.life;
      fg.globalAlpha = (1 - t) * 0.55;
      fg.strokeStyle = theme.motif[1];
      fg.lineWidth = 2.2 * (1 - t) + 0.4;
      fg.beginPath();
      fg.ellipse(r.x, r.y, 6 + t * 44, (6 + t * 44) * (theme.rings ? 0.42 : 1), 0, 0, TAU);
      fg.stroke();
    }
    moveSparks(burst, fg, dt, theme.speed[1] <= 0 ? -130 : 190);
  }

  // ---- The frame ------------------------------------------------------------------------------

  function frame(now) {
    raf = requestAnimationFrame(frame);
    // Half the frames are enough behind a page being read, unless something is being played with.
    if (reading && !burst.length && !mouse.vx && now - last < 30) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;

    bg.clearRect(0, 0, W, H);
    moveDrift(dt);
    if (theme.ground) { drawSnow(); moveCaps(now, dt); }
    if (theme.lightning) moveLightning(dt);
    for (var i = 0; i < drift.length; i++) {
      var p = drift[i];
      put(bg, p, p.alpha * p.veil * (theme.twinkle ? 0.45 + 0.55 * Math.abs(Math.sin(clock * p.beat + p.phase)) : 1), p.size);
    }
    moveHanging(dt);
    moveSparks(trail, bg, dt, theme.speed[1] <= 0 ? -30 : 40);
    drawFront(dt);

    // Lanterns can be tapped, so the cursor says so.
    var near = mouse.free && !!hangingAt(mouse.x, mouse.y);
    if (near !== mouse.near) {
      mouse.near = near;
      root.classList.toggle('qp-fx-over', near);
    }
    var rest = Math.exp(-9 * dt);
    mouse.vx = Math.abs(mouse.vx) < 2 ? 0 : mouse.vx * rest;
    mouse.vy = Math.abs(mouse.vy) < 2 ? 0 : mouse.vy * rest;
  }

  function play() {
    if (raf || !on || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function layer(name) {
    var c = document.createElement('canvas');
    c.className = 'qp-fx ' + name;
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    return c;
  }

  function size(canvas, g) {
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.imageSmoothingQuality = 'high'; // the shapes are drawn large and stamped small
  }

  function resize() {
    var w = root.clientWidth, h = window.innerHeight;
    // A phone's address bar sliding away changes the height a little: not worth starting again.
    if (w === W && Math.abs(h - H) < 120 && back) return;
    W = w;
    H = h;
    ratio = Math.min(2, window.devicePixelRatio || 1);
    size(back, bg);
    if (front) size(front, fg);
    fill();
  }

  // ---- The cursor -----------------------------------------------------------------------------
  //
  // Drawn rather than fetched: an arrow, and a hand over what can be clicked, each carrying the
  // theme's shape, which grows while the button is held. As PNG, since Safari takes no SVG cursors.

  function drawCursor(hand, held, scale) {
    var c = document.createElement('canvas');
    c.width = c.height = 32 * scale;
    var g = c.getContext('2d');
    g.scale(scale, scale);
    g.lineJoin = g.lineCap = 'round';
    var path = new Path2D();
    if (hand) {
      [[9, 3, 4.6, 16], [13, 9.6, 4.3, 10], [16.8, 10.8, 4.2, 10], [20.4, 12.4, 3.9, 9], [9, 15, 15.3, 12.4]].forEach(function (b, i) {
        roundRect(path, b[0], b[1], b[2], b[3], i === 4 ? 5 : 2);
      });
      path.moveTo(10, 23.5); path.lineTo(4.4, 17.4); path.lineTo(6.6, 15.2); path.lineTo(11, 18.4); path.closePath();
    } else {
      [[4, 3], [4, 22.5], [8.7, 18.3], [11.9, 25.2], [15.2, 23.7], [12.1, 17], [18.4, 16.8]].forEach(function (q, i) {
        path[i ? 'lineTo' : 'moveTo'](q[0], q[1]);
      });
      path.closePath();
    }
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 3.4;
    g.stroke(path);
    g.strokeStyle = g.fillStyle = '#1D2231';
    g.lineWidth = 1.2;
    g.stroke(path);
    g.fillStyle = hand ? '#FFFFFF' : '#1D2231';
    g.fill(path);

    var r = held ? 8.5 : 6.5, x = held ? 22.4 : hand ? 24 : 23, y = hand ? (held ? 9.6 : 8) : held ? 22.4 : 23;
    var image = stamp(theme.motif[0], theme.motif[1]), rim = stamp(theme.motif[0], '#FFFFFF');
    for (var a = 0; a < 8; a++) g.drawImage(rim, x - r + Math.cos((a * TAU) / 8), y - r + Math.sin((a * TAU) / 8), r * 2, r * 2);
    g.drawImage(image, x - r, y - r, r * 2, r * 2);
    return c.toDataURL('image/png');
  }

  // Path2D.roundRect is missing from older phones and Safari.
  function roundRect(path, x, y, w, h, r) {
    path.moveTo(x + r, y);
    path.arcTo(x + w, y, x + w, y + h, r);
    path.arcTo(x + w, y + h, x, y + h, r);
    path.arcTo(x, y + h, x, y, r);
    path.arcTo(x, y, x + w, y, r);
    path.closePath();
  }

  function cursorRule(selector, hand, held) {
    var one = drawCursor(hand, held, 1), two = drawCursor(hand, held, 2);
    var spot = (hand ? ' 11 3, pointer' : ' 4 3, auto') + ';';
    var set = '(url(' + one + ') 1x, url(' + two + ') 2x)';
    return selector + ' { cursor: url(' + one + ')' + spot + ' cursor: -webkit-image-set' + set + spot + ' cursor: image-set' + set + spot + ' }';
  }

  var CONTROLS = ':is(a[href], button, summary, select, label[for], [role="button"], [role="tab"]):not(:disabled, .tile)';

  function dress() {
    if (!css) {
      css = document.createElement('style');
      document.head.appendChild(css);
    }
    var rules = [
      '.qp-fx { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; }',
      '.qp-fx[hidden] { display: none !important; }',
      '.qp-fx-back { z-index: -1; }',
      '.qp-fx-front { z-index: 2147483000; }',
      '.qp-fx-shelf { position: absolute; top: 0; left: 0; width: 0; height: 0; z-index: 4; pointer-events: none; }',
      '.qp-fx-shelf canvas { position: absolute; top: 0; left: 0; max-width: none; animation: qp-fx-in .6s ease-out; }',
      '@keyframes qp-fx-in { from { opacity: 0; } }',
      '.qp-fx-button {',
      '  position: fixed; z-index: 15; inset-inline-end: 14px;',
      '  bottom: calc(14px + env(safe-area-inset-bottom, 0px));',
      '  width: 38px; height: 38px; padding: 8px; box-sizing: border-box;',
      '  border: 1px solid var(--border, rgba(128, 128, 128, .3)); border-radius: 50%;',
      '  background: var(--surface, #FFFFFF); box-shadow: 0 4px 14px rgba(0, 0, 0, .14);',
      '  cursor: pointer; opacity: .85; transition: opacity .15s ease, transform .15s ease;',
      '}',
      '.qp-fx-button:hover { opacity: 1; transform: scale(1.08); }',
      '.qp-fx-button:focus-visible { outline: 2px solid var(--brand, #A97D19); outline-offset: 2px; }',
      '.qp-fx-button img { display: block; width: 100%; height: 100%; }',
      '.qp-fx-button[aria-pressed="false"] img { filter: grayscale(1); opacity: .5; }',
      '.qp-fx-button[hidden] { display: none; }',
      '.qp-fx-weather { bottom: calc(60px + env(safe-area-inset-bottom, 0px)); }',
      '.qp-fx-note {',
      '  position: fixed; z-index: 15; inset-inline-end: 14px; margin: 0;',
      '  bottom: calc(108px + env(safe-area-inset-bottom, 0px)); max-width: min(300px, calc(100vw - 28px));',
      '  padding: 10px 14px; box-sizing: border-box; border: 1px solid var(--border, rgba(128, 128, 128, .3)); border-radius: 12px;',
      '  background: var(--surface, #FFFFFF); color: var(--text, CanvasText); box-shadow: 0 4px 14px rgba(0, 0, 0, .14);',
      '  font-size: 13px; line-height: 1.6;',
      '}',
      '.qp-fx-note[hidden] { display: none; }',
      '@media print { .qp-fx, .qp-fx-shelf, .qp-fx-button, .qp-fx-note { display: none !important; } }'
    ];
    if (mouseQuery.matches) {
      rules.push(
        cursorRule('html.qp-fx-on', false, false),
        cursorRule('html.qp-fx-on.qp-fx-down', false, true),
        cursorRule('html.qp-fx-on.qp-fx-over, html.qp-fx-on ' + CONTROLS, true, false),
        cursorRule('html.qp-fx-on.qp-fx-over.qp-fx-down, html.qp-fx-on.qp-fx-down ' + CONTROLS, true, true)
      );
    }
    css.textContent = rules.join('\n');
  }

  // ---- The button -----------------------------------------------------------------------------

  var LABELS = {
    ckb: 'کاریگەریی وەرزەکان', kmr: 'کاریگەریێن وەرزان', 'kmr-Arab': 'کاریگەریێن وەرزان', sdh: 'کاریگەریی وەرزەکان',
    ku: 'Bandorên demsalê', 'kmr-Latn': 'Bandorên demsalê', en: 'Seasonal effects', ar: 'المؤثرات الموسمية',
    fa: 'جلوه‌های فصلی', ur: 'موسمی اثرات', tr: 'Mevsim efektleri', he: 'אפקטים עונתיים', de: 'Saisonale Effekte',
    fr: 'Effets de saison', es: 'Efectos de temporada', sv: 'Säsongseffekter', ru: 'Сезонные эффекты',
    hi: 'मौसमी प्रभाव', bn: 'মৌসুমি ইফেক্ট', ms: 'Kesan bermusim', 'zh-Hans': '季节特效', ja: '季節のエフェクト'
  };

  // For the weather's button: what it is, what pressing it sends, and what to say without a place.
  var WEATHER = {
    ckb: ['کەشوهەوای شوێنەکەم',
      'بۆ زانینی کەشوهەواکە، وێبگەڕەکەت تەنیا شوێنی نزیکەییت (بە وردیی نزیکەی کیلۆمەترێک) بۆ MET Norway دەنێرێت. پێشبینییەکە هی MET Norwayـە (CC BY 4.0).',
      'وێبگەڕەکەت شوێنەکەتی نەدا، بۆیە تەنیا ڕۆژ و وەرز دیاری دەکەن چی دەردەکەوێت.'],
    ku: ['Hewaya cihê min',
      'Ji bo zanîna hewayê, geroka te tenê cihê te yê nêzîkî (bi qasî kîlometreyekê) ji MET Norway re dişîne. Pêşbînî: MET Norway (CC BY 4.0).',
      'Geroka te cihê te neda, lewma tenê roj û demsal diyar dikin ka çi xuya dibe.'],
    en: ['Weather where I am',
      'To know the weather, your browser sends only your approximate location (to about a kilometre) to MET Norway. Forecast: MET Norway (CC BY 4.0).',
      'Your browser did not give your location, so the day and the season decide what is shown.'],
    ar: ['طقس مكاني',
      'لمعرفة الطقس يرسل متصفحك موقعك التقريبي وحده (بدقة كيلومتر تقريبًا) إلى MET Norway. التوقعات من MET Norway ‏(CC BY 4.0).',
      'لم يُعطِ متصفحك موقعك، لذلك يحدد اليوم والفصل ما يظهر.'],
    fa: ['آب‌وهوای جایی که هستم',
      'برای دانستن آب‌وهوا، مرورگر شما فقط مکان تقریبی‌تان (با دقت حدود یک کیلومتر) را به MET Norway می‌فرستد. پیش‌بینی: MET Norway ‏(CC BY 4.0).',
      'مرورگر شما مکانتان را نداد، پس روز و فصل تعیین می‌کنند چه چیزی دیده شود.'],
    ur: ['میری جگہ کا موسم',
      'موسم جاننے کے لیے آپ کا براؤزر صرف آپ کا اندازاً مقام (تقریباً ایک کلومیٹر تک) MET Norway کو بھیجتا ہے۔ پیش گوئی: MET Norway ‏(CC BY 4.0)۔',
      'آپ کے براؤزر نے آپ کا مقام نہیں دیا، اس لیے دن اور موسم طے کرتے ہیں کہ کیا نظر آئے۔'],
    tr: ['Bulunduğum yerin havası',
      'Havayı öğrenmek için tarayıcınız yalnızca yaklaşık konumunuzu (bir kilometre kadar hassasiyetle) MET Norway\'e gönderir. Tahmin: MET Norway (CC BY 4.0).',
      'Tarayıcınız konumunuzu vermedi; bu yüzden ne görüneceğini gün ve mevsim belirler.'],
    he: ['מזג האוויר במקום שלי',
      'כדי לדעת מה מזג האוויר, הדפדפן שלכם שולח רק את מיקומכם המשוער (בדיוק של כקילומטר) אל MET Norway. תחזית: MET Norway ‏(CC BY 4.0).',
      'הדפדפן לא מסר את מיקומכם, ולכן היום והעונה קובעים מה יוצג.'],
    de: ['Wetter an meinem Ort',
      'Für das Wetter sendet Ihr Browser nur Ihren ungefähren Standort (auf etwa einen Kilometer) an MET Norway. Vorhersage: MET Norway (CC BY 4.0).',
      'Ihr Browser hat Ihren Standort nicht mitgeteilt, daher entscheiden Tag und Jahreszeit, was zu sehen ist.'],
    fr: ['Météo de l\'endroit où je suis',
      'Pour connaître la météo, votre navigateur envoie seulement votre position approximative (à un kilomètre près environ) à MET Norway. Prévisions : MET Norway (CC BY 4.0).',
      'Votre navigateur n\'a pas donné votre position : le jour et la saison décident donc de ce qui s\'affiche.'],
    es: ['El tiempo donde estoy',
      'Para saber el tiempo, su navegador solo envía su ubicación aproximada (a un kilómetro más o menos) a MET Norway. Pronóstico: MET Norway (CC BY 4.0).',
      'Su navegador no dio su ubicación, así que el día y la estación deciden lo que se muestra.'],
    sv: ['Vädret där jag är',
      'För att veta vädret skickar din webbläsare bara din ungefärliga plats (på ungefär en kilometer när) till MET Norway. Prognos: MET Norway (CC BY 4.0).',
      'Din webbläsare gav inte din plats, så dagen och årstiden avgör vad som visas.'],
    ru: ['Погода там, где я',
      'Чтобы узнать погоду, браузер отправляет в MET Norway только ваше примерное местоположение (с точностью около километра). Прогноз: MET Norway (CC BY 4.0).',
      'Браузер не сообщил ваше местоположение, поэтому вид страницы зависит от дня и времени года.'],
    hi: ['मेरी जगह का मौसम',
      'मौसम जानने के लिए आपका ब्राउज़र केवल आपका अनुमानित स्थान (लगभग एक किलोमीटर तक) MET Norway को भेजता है। पूर्वानुमान: MET Norway (CC BY 4.0)।',
      'आपके ब्राउज़र ने आपका स्थान नहीं दिया, इसलिए दिन और ऋतु तय करते हैं कि क्या दिखे।'],
    bn: ['আমার এলাকার আবহাওয়া',
      'আবহাওয়া জানতে আপনার ব্রাউজার শুধু আপনার আনুমানিক অবস্থান (প্রায় এক কিলোমিটার পর্যন্ত) MET Norway-কে পাঠায়। পূর্বাভাস: MET Norway (CC BY 4.0)।',
      'আপনার ব্রাউজার আপনার অবস্থান দেয়নি, তাই দিন ও ঋতু অনুযায়ীই সব দেখানো হবে।'],
    ms: ['Cuaca di tempat saya',
      'Untuk mengetahui cuaca, pelayar anda hanya menghantar lokasi anggaran anda (lebih kurang satu kilometer) kepada MET Norway. Ramalan: MET Norway (CC BY 4.0).',
      'Pelayar anda tidak memberikan lokasi anda, jadi hari dan musim menentukan apa yang dipaparkan.'],
    'zh-Hans': ['我所在地的天气',
      '为了获知天气，您的浏览器只会把您的大致位置（精确到约一公里）发送给 MET Norway。天气预报：MET Norway（CC BY 4.0）。',
      '浏览器没有提供您的位置，因此由日期和季节决定显示的内容。'],
    ja: ['今いる場所の天気',
      '天気を知るために、ブラウザがおおよその位置（約1キロメートルの精度）だけをMET Norwayに送信します。予報：MET Norway（CC BY 4.0）。',
      'ブラウザから位置情報を得られなかったため、日付と季節に合わせて表示します。']
  };
  WEATHER.sdh = WEATHER.ckb;
  WEATHER['kmr-Latn'] = WEATHER.ku;
  WEATHER.kmr = WEATHER['kmr-Arab'] = ['کەشوهەوایێ جهێ من', WEATHER.ckb[1], WEATHER.ckb[2]];

  function weatherText(i) { return (WEATHER[root.lang] || WEATHER.en)[i]; }

  function label() {
    var text = LABELS[root.lang] || LABELS.en;
    button.setAttribute('aria-label', text);
    button.title = text;
    if (!weather) return;
    weather.setAttribute('aria-label', weatherText(0));
    weather.title = weatherText(0) + ' (MET Norway)';
  }

  // «کەشوهەوای شوێنەکەم», above the other: on and off. Not on a page that may not ask for the
  // place, unless it is on, so that it can be turned off there.
  function showWeather() {
    if (!weather) return;
    weather.hidden = !(SKY.isOn() || (on && SKY.mayAsk()));
    weather.setAttribute('aria-pressed', String(SKY.isOn()));
  }

  function say(text) {
    if (!note) {
      note = document.createElement('p');
      note.className = 'qp-fx-note';
      note.setAttribute('role', 'status');
      document.body.appendChild(note);
    }
    clearTimeout(say.timer);
    note.textContent = text;
    note.hidden = !text;
    if (text) say.timer = setTimeout(function () { note.hidden = true; }, 12000);
  }

  function addWeather() {
    if (!SKY) return;
    weather = document.createElement('button');
    weather.type = 'button';
    weather.className = 'qp-fx-button qp-fx-weather';
    weather.appendChild(document.createElement('img')).alt = '';
    weather.firstChild.src = stamp('cloud', '#3F86C9').toDataURL('image/png');
    weather.addEventListener('click', function () {
      if (SKY.isOn()) { SKY.turnOff(); say(''); showWeather(); return; }
      findSky(true);
    });
    document.body.appendChild(weather);
  }

  // What the place is for, and with it the browser's own question. Only a visitor who pressed the
  // button is told that it came to nothing.
  function findSky(pressed) {
    say(weatherText(1));
    SKY.turnOn().then(function (known) {
      if (!known) say(pressed ? weatherText(2) : '');
      showWeather();
    });
  }

  // On the first visit the page asks by itself, once it has been looked at for a moment.
  function askForSky() {
    if (!SKY || !on || document.hidden || /[?&]theme=/.test(location.search)) return;
    SKY.isTime().then(function (yes) { if (yes && on && !document.hidden) findSky(false); });
  }

  function addButton() {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'qp-fx-button';
    button.appendChild(document.createElement('img')).alt = '';
    button.addEventListener('click', function () {
      write(STORE, on ? 'off' : 'on');
      turn(!on);
    });
    document.body.appendChild(button);
    addWeather();
    label();
    document.addEventListener('qp:langchange', label);
  }

  // ---- Start ------------------------------------------------------------------------------------

  // Puts the theme for this moment on the page; does nothing when it is there already.
  function refresh() {
    var nextKey = wantedKey(), nextDark = pageIsDark();
    if (nextKey === key && nextDark === dark && theme) return;
    key = nextKey;
    dark = nextDark;
    theme = themeFor(key);
    root.setAttribute('data-season', key);
    dress();
    button.firstChild.src = stamp(theme.motif[0], theme.motif[1]).toDataURL('image/png');
    back.style.background = 'linear-gradient(to bottom, ' + theme.tint[dark ? 1 : 0] + ', transparent 55%)';
    if (W) fill();
  }

  function turn(next) {
    on = next;
    root.classList.toggle('qp-fx-on', on);
    root.classList.remove('qp-fx-down', 'qp-fx-over');
    button.setAttribute('aria-pressed', String(on));
    back.hidden = !on;
    if (front) front.hidden = true;
    showWeather();
    if (on) { resize(); play(); } else { pause(); clearCaps(); burst = []; rings = []; }
  }

  var CONTROL = 'a, button, input, select, textarea, summary, label, dialog, [role="button"], [contenteditable]';
  var TYPING = 'input, select, textarea, [contenteditable]';
  var down = null;

  function listen() {
    var quiet = { passive: true };

    // pointerup, not click: an iPhone sends no click for a tap on plain page. A scroll ends in
    // pointercancel, so it never sets anything off.
    document.addEventListener('pointerdown', function (e) {
      if (!on || e.button || !e.isPrimary) return;
      down = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      root.classList.add('qp-fx-down');
    }, quiet);
    document.addEventListener('pointercancel', function () {
      down = null;
      root.classList.remove('qp-fx-down');
    }, quiet);
    document.addEventListener('pointerup', function (e) {
      root.classList.remove('qp-fx-down');
      var from = down;
      down = null;
      if (!on || !from || e.timeStamp - from.at > 600) return;
      if (Math.abs(e.clientX - from.x) + Math.abs(e.clientY - from.y) > 14) return;
      var target = e.target && e.target.closest ? e.target : null;
      if (target && (target.closest(TYPING) || target.closest('.qp-fx-button'))) return;
      if (String(window.getSelection())) return; // text is being picked out, not tapped
      tap(e.clientX, e.clientY, !!(target && target.closest(CONTROL)));
    }, quiet);

    document.addEventListener('pointermove', function (e) {
      if (!on || !e.isPrimary) return;
      var dx = e.clientX - mouse.x, dy = e.clientY - mouse.y;
      if (mouse.x > -900) {
        mouse.vx = Math.max(-900, Math.min(900, dx * 30));
        mouse.vy = Math.max(-900, Math.min(900, dy * 30));
        mouse.walked += Math.abs(dx) + Math.abs(dy);
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.free = e.pointerType === 'mouse' && !(e.target && e.target.closest && e.target.closest(CONTROL));
      if (mouse.walked > 30 && trail.length < 40) {
        mouse.walked = 0;
        trail.push(spark(mouse.x + 8, mouse.y + 12, rand(0, TAU), rand(4, 26), rand(0.6, 1.1), rand(0.6, 1) * theme.size[1] * 0.6));
      }
    }, quiet);
    function gone() { mouse.x = mouse.y = -999; mouse.free = false; }
    root.addEventListener('pointerleave', gone, quiet);
    document.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') gone(); }, quiet);
    document.addEventListener('pointercancel', gone, quiet);

    window.addEventListener('resize', function () { if (on) resize(); }, quiet);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { pause(); return; }
      refresh(); // a tab left open overnight may have come back to another season
      play();
      setTimeout(askForSky, 3000);
    });
    // New words, or the font they are drawn in: the letters have new tops.
    document.addEventListener('qp:langchange', clearCaps);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', clearCaps);
    // The weather has turned, or the day has (season-weather.js).
    document.addEventListener('qp:sky', refresh);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      requestAnimationFrame(refresh);
    });
    stillQuery.addEventListener('change', function () { turn(wantedOn()); });
  }

  function start() {
    back = layer('qp-fx-back');
    bg = back.getContext('2d');
    addButton();
    refresh();
    turn(wantedOn());
    listen();
    setTimeout(askForSky, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();

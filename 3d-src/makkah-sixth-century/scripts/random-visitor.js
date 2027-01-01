/**
 * A visitor who presses anything, and the rules that must hold whatever they do.
 *
 * In the development page, on the opening screen, in the browser's console:
 *   await import('/makkah-sixth-century/scripts/random-visitor.js');
 *   randomVisitor.start(7, 30);   // a number to begin from, and seconds
 *   randomVisitor.report();       // `faults` has to be empty
 *   await randomVisitor.known();  // the faults that were found once, step by step: every answer has to be true
 * The same number does the same things again. When a rule is broken, mend the simulation, not the rule.
 * The page has to be in view: browsers draw hidden pages only now and then.
 */
const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'Space', 'KeyC', 'KeyF', 'KeyF', 'KeyM', 'KeyL', 'KeyH', 'KeyN', 'KeyT', 'Digit1', 'Digit2', 'Digit3', 'KeyE', 'KeyE', 'Escape', 'Escape', 'Tab', 'Enter'];
const VISIT = 'makkah-sixth-century.visit.v1';
const NAMES = { Escape: 'Escape', Tab: 'Tab', Space: ' ', Enter: 'Enter' };

const root = document.getElementById('app');
const all = (selector) => [...document.querySelectorAll(selector)];
const has = (selector) => !!document.querySelector(selector);

let log = [];
let faults = {};
let errors = [];
let steps = 0;
let done = true;
let seed = 0;
let streaks = {};
let hidden = false;
let frames = 0;
let seenFrames = 0;
let seenTime = -1;
/** The canvas was given a new size and nothing has been drawn since. */
let wiped = false;

/** Numbers from 0 to 1, the same ones for the same seed. */
function numbers(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fault(rule, what) {
  const f = (faults[rule] ??= { times: 0, first: null });
  f.times++;
  f.first ??= { step: steps, what, before: log.slice(-12) };
}

/** A rule that may be broken for a moment, but not for `n` looks in a row. */
function lasting(rule, broken, n, what) {
  streaks[rule] = broken ? (streaks[rule] ?? 0) + 1 : 0;
  if (streaks[rule] === n) fault(rule, what?.());
}

function look() {
  const k = window.__makkah;
  const { player } = k;
  const { walk } = player;
  const eye = k.camera.position;
  const { mode, travel } = root.dataset;
  const menu = has('.mk-dialog-menu');
  const fading = document.querySelector('.mk-fade').classList.contains('is-on');
  const exploring = mode === 'explore' && !fading;
  const at = () => eye.toArray().map((v) => +v.toFixed(2));

  if (![...eye.toArray(), player.yaw, player.pitch].every(Number.isFinite)) fault('the eye is somewhere', at());
  if (exploring && player.travel === 'walk' && !player.flying) {
    lasting('on foot in no wall', walk.blocked(eye.x, eye.z, 0.2), 3, at);
    lasting('on foot on the map', !walk.inBounds(eye.x, eye.z), 3, at);
    lasting('on foot on the ground', Math.abs(eye.y - walk.groundHeight(eye.x, eye.z) - 1.7) > 0.9, 8, at);
  }
  if (exploring && player.travel === 'fly') lasting('in the air above the land', eye.y < walk.groundHeight(eye.x, eye.z) + 0.9, 3, at);
  if (exploring && player.travel === 'fly' && !player.flying) lasting('in the air in nothing solid', walk.blockedAt(eye.x, eye.y, eye.z, 0.3), 12, at);
  lasting('the buttons say how one goes', exploring && !player.flying && travel !== player.travel, 25, () => [travel, player.travel]);
  lasting('a fade ends', fading, 60, () => mode);

  const time = k.uniforms.uTime.value;
  const still = time === seenTime;
  const drew = frames !== seenFrames;
  seenTime = time;
  seenFrames = frames;
  lasting('the picture moves unless the menu is open', mode !== 'loading' && still && drew && !menu && !hidden, 12, () => [mode, all('.mk-dialog').map((d) => d.className)]);
  lasting('the menu holds the picture still', !still && menu, 25);
  lasting('a wiped picture is drawn again', wiped && !hidden, 3, () => [mode, menu]);
  lasting('no menu over the opening screen', mode === 'intro' && menu, 5);

  const front = all('.mk-backdrop:not(.is-behind)');
  if (front.length > 1 || all('.mk-dialog-menu').length > 1) fault('one panel in front', front.length);
  lasting('the keys belong to the open panel', front.length === 1 && !front[0].contains(document.activeElement), 4, () => document.activeElement?.className || document.activeElement?.tagName);

  const guide = document.querySelector('.mk-guide');
  lasting('no way is shown on the opening screen', mode === 'intro' && !guide.hidden, 5);
  lasting('the way says how far it is', exploring && !guide.hidden && !menu && !hidden && drew && !/[0-9٠-٩]/.test(guide.querySelector('.mk-guide-left').textContent), 12);
  if (!guide.hidden && /NaN|Infinity|undefined/.test(guide.outerHTML)) fault('the arrow points somewhere', guide.outerHTML.slice(0, 200));

  const saved = localStorage.getItem(VISIT);
  if (saved && Object.values(JSON.parse(saved)).some((v) => v === null || v === undefined)) fault('the saved place is whole', saved);
  const s = k.settings;
  if (!(s.volume >= 0 && s.volume <= 1 && s.walkSpeed > 0)) fault('the settings are in range', { ...s });
  if (k.renderer.getContext().isContextLost()) fault('the picture is not lost');
}

const key = (type, code) => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent(type, { code, key: NAMES[code] ?? code.replace(/^Key/, '').toLowerCase(), bubbles: true, cancelable: true }));

/** Whether one could really press it: it is on the screen, with nothing over it. */
function reachable(el) {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !!top && (el === top || el.contains(top));
}

function setHidden(on) {
  hidden = on;
  document.dispatchEvent(new Event('visibilitychange'));
}

function resize(random) {
  root.style.width = random() < 0.4 ? '' : `${Math.round(320 + random() * 900)}px`;
  log.push(`window ${root.style.width || 'whole'}`);
}

function tap(code) {
  log.push(code);
  key('keydown', code);
  key('keyup', code);
}

function act(random, down) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  if (hidden) {
    if (random() < 0.3) {
      setHidden(false);
      log.push('comes back to the page');
    }
    return;
  }
  // Mostly at the moments when things go wrong: in a fade, in the menu, with one panel over another.
  if (random() < 0.4) {
    const main = all('.mk-menu button').at(-1);
    if (has('.mk-fade.is-on')) return tap(pick(['Escape', 'Escape', 'KeyM', 'KeyF']));
    if (main && random() < 0.35) {
      log.push('goes to the opening screen');
      return main.click();
    }
    if (main) return resize(random);
    if (has('.mk-dialog')) return tap(pick(['KeyM', 'KeyL', 'KeyH']));
    if (root.dataset.mode === 'intro') return all('.mk-intro-actions button')[0].click();
  }
  const a = random();
  if (a < 0.5) {
    const code = pick(KEYS);
    log.push(code);
    key('keydown', code);
    down.add(code);
  } else if (a < 0.66) {
    for (const code of down) key('keyup', code);
    down.clear();
    log.push('lets the keys go');
  } else if (a < 0.88) {
    // Not the language, which loads the page anew, nor the way out.
    const el = pick(all('.mk-app button, .mk-app summary').filter((b) => !b.disabled && !b.closest('.mk-lang') && reachable(b)));
    if (!el) return;
    const mouse = random() < 0.7;
    log.push(`${mouse ? 'clicks' : 'presses'} ${(el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 34)}`);
    el.focus({ preventScroll: true });
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: mouse ? 1 : 0 }));
  } else if (a < 0.92) {
    const slider = document.querySelector('.mk-slider');
    slider.value = String(random() * 23.9);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    log.push('moves the hour');
  } else if (a < 0.945) {
    resize(random);
  } else if (a < 0.965) {
    setHidden(true);
    log.push('leaves the page');
  } else {
    const view = document.querySelector('canvas.mk-canvas');
    const [clientX, clientY] = [random() * innerWidth, innerHeight * (0.4 + 0.5 * random())];
    for (let i = 0; i < 2; i++) for (const type of ['pointerdown', 'pointerup']) view.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 1, pointerType: 'mouse', button: 0, buttons: type === 'pointerdown' ? 1 : 0, bubbles: true, isPrimary: true }));
    view.dispatchEvent(new MouseEvent('dblclick', { clientX, clientY, bubbles: true }));
    log.push('clicks twice in the view');
  }
}

function listen() {
  const count = () => {
    frames++;
    requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  addEventListener('error', (e) => errors.push(e.message));
  addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));
  const say = console.error;
  console.error = (...what) => {
    errors.push(what.map(String).join(' ').slice(0, 200));
    say(...what);
  };
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  const { renderer } = window.__makkah;
  for (const name of ['setSize', 'setPixelRatio']) {
    const own = renderer[name].bind(renderer);
    renderer[name] = (...what) => {
      wiped = true;
      own(...what);
    };
  }
  const render = renderer.render.bind(renderer);
  renderer.render = (...what) => {
    render(...what);
    if (!renderer.getRenderTarget()) wiped = false;
  };
}
let listening = false;

function start(from, seconds) {
  if (!listening) listen();
  listening = true;
  [log, faults, errors, steps, streaks, seed, done] = [[], {}, [], 0, {}, from, false];
  const random = numbers(from);
  const down = new Set();
  const until = performance.now() + seconds * 1000;
  const timer = setInterval(() => {
    steps++;
    try {
      look();
      if (steps % 2 === 0) act(random, down);
    } catch (e) {
      fault('nothing breaks', String(e.stack ?? e).slice(0, 300));
    }
    if (performance.now() < until) return;
    clearInterval(timer);
    for (const code of down) key('keyup', code);
    if (hidden) setHidden(false);
    root.style.width = '';
    done = true;
  }, 40);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const click = (el) => {
  el.focus({ preventScroll: true });
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
};

/** The faults that were found once, step by step. */
async function known() {
  if (!listening) listen();
  listening = true;
  const k = window.__makkah;
  const out = {};
  const clear = async () => {
    while (has('.mk-dialog')) {
      tap('Escape');
      await wait(80);
    }
  };
  const walk = async () => {
    await clear();
    if (root.dataset.mode === 'intro') all('.mk-intro-actions button').at(-2).click();
    await wait(1400);
  };
  const held = async (code, measure) => {
    const target = document.activeElement ?? document.body;
    const before = measure();
    key('keydown', code);
    await wait(900);
    target.dispatchEvent(new KeyboardEvent('keyup', { code, key: NAMES[code] ?? code, bubbles: true }));
    const after = measure();
    await wait(700);
    return Math.hypot(...before.map((v, i) => v - after[i]));
  };
  const eye = () => k.camera.position.toArray();

  await walk();
  // One who goes about with the keyboard, and stands on a button.
  document.querySelector('.mk-actions button').focus();
  for (const code of ['KeyM', 'KeyH', 'KeyM']) {
    tap(code);
    await wait(150);
  }
  out['closing the lower panel leaves the keys to the upper one'] = document.querySelector('.mk-dialog-help')?.contains(document.activeElement) ?? false;
  tap('KeyH');
  await wait(150);
  out['and in the end they are back where one stood'] = document.activeElement === document.querySelector('.mk-actions button');
  document.activeElement.blur();
  await clear();

  tap('Escape');
  await wait(300);
  root.style.width = '700px';
  await wait(300);
  out['a new window size does not wipe the picture behind the menu'] = has('.mk-dialog-menu') && !wiped;
  root.style.width = '';
  await wait(200);
  click(all('.mk-menu button')[5]);
  await wait(200);
  const quality = all('.mk-dialog-settings select').at(-1);
  const own = quality.value;
  quality.value = k.settings.quality === 'low' ? 'medium' : 'low';
  quality.dispatchEvent(new Event('change'));
  await wait(400);
  out['nor does another quality'] = !wiped;
  const notice = document.querySelector('.mk-toast').getBoundingClientRect();
  const head = document.querySelector('.mk-dialog-settings .mk-dialog-head').getBoundingClientRect();
  out['a notice leaves the head of a panel free'] = notice.top > head.bottom || notice.bottom < head.top;
  quality.value = own;
  quality.dispatchEvent(new Event('change'));
  await wait(200);
  await clear();

  for (const after of [30, 250, 420]) {
    tap('Escape');
    await wait(200);
    all('.mk-menu button').at(-1).click();
    await wait(after);
    tap('Escape');
    await wait(1200);
    const time = k.uniforms.uTime.value;
    await wait(200);
    out[`no menu follows onto the opening screen (${after} ms)`] = root.dataset.mode === 'intro' && !has('.mk-dialog-menu') && k.uniforms.uTime.value > time;
    await walk();
  }

  const [onFoot, inAir] = all('.mk-segment-travel button');
  click(inAir);
  for (let i = 0; i < 60 && (k.player.flying || i < 3); i++) await wait(100);
  await wait(300);
  out['Space rises after a click on a button'] = (await held('Space', () => [k.camera.position.y])) > 2;
  const slider = document.querySelector('.mk-slider');
  slider.focus();
  slider.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  slider.value = '10';
  slider.dispatchEvent(new Event('input'));
  slider.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  out['W goes ahead after the hour was moved'] = (await held('KeyW', eye)) > 8;
  click(onFoot);
  for (let i = 0; i < 80 && (k.player.flying || i < 3); i++) await wait(100);

  // A slow device: the simulation lowers its sharpness by itself, and no frame may stay empty for it.
  let changes = 0;
  let empty = 0;
  const before = k.renderer.getPixelRatio();
  let ratio = before;
  for (let i = 0; i < 90 && changes < 2; i++) {
    await new Promise(requestAnimationFrame);
    const now = k.renderer.getPixelRatio();
    if (now !== ratio) changes++;
    ratio = now;
    if (wiped) empty++;
    const until = performance.now() + 70;
    while (performance.now() < until);
  }
  out[`a slow device sees no empty frame (${changes} changes, ${before} to ${ratio})`] = changes > 0 && empty === 0;

  tap('KeyL');
  await wait(200);
  const search = document.querySelector('.mk-search');
  for (const name of ['كعبة', 'زمزم', '٤٢', '42']) {
    search.value = name;
    search.dispatchEvent(new Event('input'));
    out[`the search knows ${name}`] = all('.mk-place-list li:not([hidden])').length > 0;
  }
  await clear();
  return out;
}

window.randomVisitor = {
  known,
  start,
  report: () => ({ seed, done, steps, acts: log.length, errors: [...new Set(errors)].slice(0, 8), faults }),
  log: () => log,
};

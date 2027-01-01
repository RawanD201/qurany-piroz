// The page of /mushaf/: reads what is chosen, has the worker show it, and saves the book it makes.

import { Look, usual, usualAlign, inDigits } from './book/book.js';
import { drawFrame, drawBand } from './book/draw.js';
import { FRAMES, BAND, PRINTED } from './book/art.js';

const $ = (id) => document.getElementById(id);
const form = $('choices'), root = new URL('./', import.meta.url);

// ── What the page's own lists hold ──

const ALIGN = { right: ['ڕاست', 'M3 5h18M9 10h12M3 15h18M12 20h9'], center: ['ناوەڕاست', 'M3 5h18M6 10h12M3 15h18M8 20h8'], left: ['چەپ', 'M3 5h18M3 10h12M3 15h18M3 20h9'], justify: ['جەستیفای', 'M3 5h18M3 10h18M3 15h18M3 20h18'] };
const BANDS = {
  jamanas: { ink: 'ڕەش و سپی', ecru: 'کرێمی', crimson: 'سوور' },
  prints: { madinah: 'شین، ناوەڕاستی سپی', madinahCream: 'شین، ناوەڕاستی کرێمی', night: 'سورمەیی', green: 'سەوز', sepia: 'قاوەیی', teal: 'فیرۆزەیی' },
};
const NAMES = {
  none: 'بێ چوارچێوە', jamanaInk: 'جامانەیی ڕەش', jamanaInkSlim: 'جامانەیی ڕەش، باریک', jamanaEcru: 'جامانەیی کرێمی', jamanaEcruSlim: 'جامانەیی کرێمی، باریک',
  jamanaCrimson: 'جامانەیی سوور', jamanaCrimsonSlim: 'جامانەیی سوور، باریک', gold: 'زێڕین', navy: 'سورمەیی', cyanGround: 'شینی گوڵدار', arabesque: 'ئەرەبێسک',
  ottoman: 'عوسمانی', beads: 'مووروودار', slimArabesque: 'ئەرەبێسک، باریک', navyCyan: 'سورمەیی و شین',
};
const VOLUME = ['بەرگی یەکەم', 'بەرگی دووەم', 'بەرگی سێیەم'];
const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
for (const bar of document.querySelectorAll('[data-align]'))
  for (const [value, [name, d]] of Object.entries(ALIGN)) bar.append(make(`<label><input type="radio" name="${bar.dataset.align}" value="${value}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${name}</span></label>`));
const dots = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
function drawn(width, height, draw) {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  canvas.width = width * dots; canvas.height = height * dots;
  c.scale(dots, dots); draw(c);
  return canvas;
}
for (const [list, bands] of Object.entries(BANDS)) for (const [value, name] of Object.entries(bands)) {
  const label = make(`<label class="band"><input type="radio" name="band" value="${value}"${value === 'ink' ? ' checked' : ''}><span>${name}</span></label>`);
  label.append(PRINTED[value] ? make(`<img src="${new URL(`data/${PRINTED[value]}.png`, root)}" width="250" height="30" alt="" loading="lazy">`) : drawn(250, 250 / BAND.ratio, (c) => drawBand(c, value, 250)));
  $(list).append(label);
}
const arabesque = new Image();
for (const value of ['none', ...FRAMES]) {
  const label = make(`<label class="frame"><input type="radio" name="frame" value="${value}"${value === 'jamanaInk' ? ' checked' : ''}><span>${NAMES[value]}</span></label>`);
  const paint = () => drawn(60, 84, (c) => drawFrame(c, value, 60, 84, 2.5, 0.27, { arabesque }));
  if (/arabesque/i.test(value)) arabesque.addEventListener('load', () => label.prepend(paint()));
  else label.prepend(paint());
  $('frames').append(label);
}
arabesque.src = new URL('data/arabesque.png', root);

// ── What is chosen ──

const KEEP = 'mushaf-choices';
const half = (x) => Math.round(x * 2) / 2;
const aligned = new Set(); // the texts whose lines the reader has set by hand
const field = (name) => form.elements[name];
function chosen() {
  const f = new FormData(form), get = (n) => f.get(n) ?? field(n).value;
  const kind = get('kind'), paper = get('paper'), u = usual(kind, paper), part = (name) => half((u[name] * field(name).value) / 100);
  return {
    kind, paper, notes: field('notes').checked, sections: field('sections').checked, readings: get('readings'), letters: get('letters'), readColor: field('readColor').value, band: get('band'), frame: get('frame'), spine: get('spine'), titleRule: get('titleRule'),
    alignQuran: get('alignQuran'), alignHevi: get('alignHevi'), as: get('as'), volumes: +get('volumes'),
    sizes: { quran: part('quran'), reading: +field('reading').value, hevi: part('hevi'), note: part('note') },
    spaces: { quran: +field('gapQuran').value, hevi: +field('gapHevi').value, pair: +field('gapPair').value, ayat: +field('gapAyat').value, title: +field('gapTitle').value },
  };
}
const said = (x) => inDigits(String(x).replace('.', ','));
/** What follows from a choice on the page itself: what is of no use is dimmed, and the sizes are told in points. */
function follow() {
  const kind = form.elements.kind.value;
  for (const [name, value] of Object.entries({ alignQuran: usualAlign(kind).quran, alignHevi: usualAlign(kind).hevi })) if (!aligned.has(name)) field(name).value = value;
  const c = chosen();
  const off = { 'needs-sections': !c.sections, 'needs-opposite': kind !== 'opposite', 'needs-hevi': kind === 'text', 'needs-notes': kind === 'text' || !c.notes, 'needs-readings': c.readings === 'none', 'needs-volumes': c.volumes === 1 };
  for (const [name, is] of Object.entries(off)) for (const e of document.querySelectorAll(`.${name}`)) { e.classList.toggle('is-off', is); for (const i of e.querySelectorAll('input')) i.disabled = is; }
  $('of-quran').value = `${said(c.sizes.quran)} پۆینت`;
  $('of-reading').value = `${said(half((c.sizes.quran * c.sizes.reading) / 100))} پۆینت`;
  $('of-hevi').value = `${said(c.sizes.hevi)} پۆینت`;
  $('of-note').value = `${said(c.sizes.note)} پۆینت`;
  const look = new Look(c);
  for (const [name, points] of Object.entries({ gapQuran: look.between, gapHevi: look.pitch - look.hevi, gapPair: look.pair, gapAyat: look.after, gapTitle: look.titled })) $(`of-${name}`).value = `${said(half(points))} پۆینت`;
  return c;
}
function keep() {
  const all = {};
  for (const e of form.elements) if (e.name && (e.type === 'range' || e.type === 'color' || e.type === 'checkbox' || e.checked)) all[e.name] = e.type === 'checkbox' ? e.checked : e.value;
  try { localStorage.setItem(KEEP, JSON.stringify({ all, aligned: [...aligned] })); } catch { /* a browser that keeps nothing */ }
}
function remember() {
  try {
    const { all, aligned: a } = JSON.parse(localStorage.getItem(KEEP)) || {};
    for (const n of a || []) aligned.add(n);
    for (const [n, v] of Object.entries(all || {})) {
      const e = field(n);
      if (!e) continue;
      if (typeof v === 'boolean') e.checked = v;
      else if (e.type === 'range' || e.type === 'color' || [...e].some((x) => x.value === v)) e.value = v;
    }
  } catch { /* nothing kept, or nothing of use */ }
}

// ── The preview ──

const able = typeof OffscreenCanvas !== 'undefined' && typeof CompressionStream !== 'undefined';
let worker, asked = 0;
const waiting = new Map(); // what the worker was asked → who hears the answer
const ask = (what, hear) => { waiting.set(++asked, hear); worker.postMessage({ ...what, id: asked }); };
const wrong = (text) => { $('told').textContent = text; $('count').textContent = ''; $('go').disabled = true; };

let at = { ayah: [1, 1] }, shown = null, busy = false, again = false;
function onto(canvas, bitmap) { canvas.width = bitmap.width; canvas.height = bitmap.height; canvas.getContext('bitmaprenderer').transferFromImageBitmap(bitmap); }
/** Shows the page as it now is. While one is being laid the next waits, and only the last that was asked for is laid. */
function show() {
  if (busy) { again = true; return; }
  busy = true; again = false;
  document.body.classList.add('is-busy');
  const high = $('page').getBoundingClientRect().height || 400;
  ask({ do: 'show', chosen: chosen(), at, wide: Math.round((high / Math.SQRT2) * dots) }, (m) => {
    busy = false;
    if (m.error) { document.body.classList.remove('is-busy'); wrong('پێشبینینەکە دروست نەبوو. پەڕەکە نوێ بکەرەوە و دیسان هەوڵ بدەرەوە.'); console.error(m.error); return; }
    onto($('page'), m.bitmap);
    shown = m;
    // Where the reader is: by the ayah, so that another size or another paper still shows the same place.
    if (!again) at = m.first ? { ayah: m.first } : { page: m.page };
    $('count').textContent = `${m.volume ? `${VOLUME[m.volume - 1]}: ` : ''}لاپەڕەی ${inDigits(m.n + 1)} لە ${inDigits(m.of)}`;
    $('back').disabled = m.page === 0; $('next').disabled = m.page === m.last;
    $('surah').value = m.surah;
    $('go').disabled = making;
    if (again) show(); else document.body.classList.remove('is-busy');
  });
}
/** One page on or back, from the page that is on its way if there is one: two quick clicks are two pages. */
const turn = (by) => { if (shown) { at = { page: Math.min(Math.max((at.page ?? shown.page) + by, 0), shown.last) }; show(); } };
$('back').onclick = () => turn(-1);
$('next').onclick = () => turn(1);
$('surah').onchange = (e) => { at = +e.target.value ? { surah: +e.target.value } : { page: 0 }; show(); };
document.querySelector('.stage').addEventListener('keydown', (e) => {
  const by = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
  if (by) { e.preventDefault(); turn(by); }
});
$('sheet').onclick = () => {
  if (!shown) return;
  $('big').showModal();
  ask({ do: 'show', chosen: chosen(), at: { page: shown.page }, wide: Math.round(Math.min(window.innerWidth - 32, 900) * dots) }, (m) => { if (m.bitmap) onto($('large'), m.bitmap); });
};
$('shut').onclick = $('large').onclick = () => $('big').close();

// Two of the choices stand beside the button, outside the form's own element.
document.addEventListener('input', (e) => {
  if (e.target.form !== form) return;
  if (/^align/.test(e.target.name)) aligned.add(e.target.name);
  follow(); keep();
  // The kind of file changes nothing of the page.
  if (e.target.name === 'as') { file(); return; }
  if (!making) $('told').textContent = '';
  file(); show();
});
for (const button of document.querySelectorAll('[data-usual]')) button.onclick = () => {
  for (const n of button.dataset.usual.split(' ')) field(n).value = field(n).defaultValue;
  follow(); keep(); show();
};

// ── The file ──

let making = false, addresses = [];
const WORD = 'لە وۆرددا لەوانەیە ژمارەی لاپەڕەکان کەمێک جیاواز بێت.';
const FIELDS = ' ئەگەر وۆرد لە کاتی کردنەوەدا پرسیاری نوێکردنەوەی خانەکانی کرد، بەڵێ هەڵبژێرە تا ژمارەکانی پێڕستەکە ڕاست بن.';
function file() { if (!making) $('told').textContent = form.elements.as.value === 'docx' ? WORD : ''; }
/** One file; `told` hears how far it is, from 0 to 1. */
const made = (c, told) => new Promise((good, bad) => ask({ do: 'make', chosen: c }, (m) => {
  if (m.step !== undefined) { told(m.step); return true; }
  if (m.error) bad(new Error(m.error)); else good(m);
  return false;
}));
$('go').onclick = async () => {
  if (making) return;
  making = true;
  const c = chosen(), go = $('go'), volumes = c.volumes === 3 ? [1, 2, 3] : [0], links = [];
  const far = (x) => { go.style.setProperty('--done', x.toFixed(3)); $('go-text').textContent = `دروست دەکرێت … ${inDigits(Math.round(x * 100))}٪`; };
  go.disabled = true; $('told').textContent = ''; far(0);
  for (const a of addresses) URL.revokeObjectURL(a);
  addresses = [];
  try {
    for (const [i, volume] of volumes.entries()) {
      const m = await made({ ...c, volume }, (x) => far((i + x) / volumes.length));
      const href = URL.createObjectURL(m.blob), size = `${m.pages ? `${inDigits(m.pages)} لاپەڕە، ` : ''}${said((m.blob.size / 1e6).toFixed(1))} مێگابایت`;
      addresses.push(href);
      const a = Object.assign(document.createElement('a'), { href, download: m.name, textContent: volume ? VOLUME[volume - 1] : 'پاشەکەوتی بکە' });
      a.click();
      links.push([a, ` (${size})`]);
    }
    // A browser may hold back the second and the third file, so each has a link of its own too.
    const told = volumes.length > 1 ? 'هەر سێ بەرگەکە ئامادەن. ئەگەر یەکێکیان دانەبەزی، لێرەوە پاشەکەوتی بکە: ' : 'کتێبەکە ئامادەیە. ئەگەر دانەبەزی: ';
    $('told').replaceChildren(told, ...links.flatMap(([a, size], i) => [i ? ' · ' : '', a, size]), '.', c.as === 'docx' ? FIELDS : '');
  } catch (e) {
    console.error(e);
    $('told').textContent = 'کتێبەکە دروست نەبوو. دیسان هەوڵ بدەرەوە؛ ئەگەر هەر نەبوو، سێ بەرگ یان فۆنتێکی بچووکتر هەڵبژێرە.';
  }
  making = false; go.disabled = false; go.style.removeProperty('--done'); $('go-text').textContent = 'دابەزاندنی کتێبەکە';
};

// ── Now ──

remember();
follow(); file();
if (!able) wrong('ئەم پەڕەیە وێبگەڕێکی نوێتری دەوێت. وێبگەڕەکەت نوێ بکەرەوە، یان لە ئامێرێکی دیکەوە سەردانی بکە.');
else {
  worker = new Worker(new URL('book/worker.js', root), { type: 'module' });
  worker.onerror = (e) => { console.error(e.message); wrong('پەڕەکە بار نەبوو. نوێی بکەرەوە و دیسان هەوڵ بدەرەوە.'); };
  worker.onmessage = ({ data: m }) => {
    if (m.surahs) { m.surahs.forEach((name, i) => $('surah').append(new Option(`${inDigits(i + 1)}. ${name}`, i + 1))); $('surah').disabled = false; return; }
    if (!m.id) { console.error(m.error); wrong('داتاکانی کتێبەکە بار نەبوون. هێڵی ئینتەرنێتەکەت بپشکنە و پەڕەکە نوێ بکەرەوە.'); return; }
    const hear = waiting.get(m.id);
    if (hear && hear(m) !== true) waiting.delete(m.id);
  };
  show();
}

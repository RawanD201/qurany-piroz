// The book is made here, away from the page, so that the page never stands still:
//   {do: 'show', id, chosen, at, wide}  → {id, page, last, volume, n, of, bitmap, first, surah}   a page, drawn `wide` dots wide
//   {do: 'make', id, chosen}            → {id, step} …, {id, blob, name, pages}     the file
// `at` is the page to show: {page}, {surah}, or {ayah: [surah, ayah]} for the page that ayah begins on.

import { Source, Look } from './book.js';
import { lay } from './layout.js';
import { make, nameOf } from './make.js';
import { drawPage, picture } from './draw.js';
import { picturesOf } from './art.js';

const root = new URL('../', import.meta.url);
async function get(name) {
  const r = await fetch(new URL(name, root));
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}
const coming = Source.load(get);
const cut = {}; // the pictures some frames and bands are made of, once each
async function pictures(look) {
  const all = {};
  for (const name of picturesOf(look)) all[name] = await (cut[name] ??= get(`data/${name}.png`).then((b) => createImageBitmap(new Blob([b], { type: 'image/png' }))).catch((e) => { delete cut[name]; throw e; }));
  return all;
}

// The books last laid, one or three, and their pages one after another: [book, its page].
let pages = [], laid = '';
async function laidBy(source, chosen) {
  const key = JSON.stringify({ ...chosen, as: '' });
  if (key === laid) return;
  const all = [];
  for (const volume of chosen.volumes === 3 ? [1, 2, 3] : [0]) { const book = await lay(source, { ...chosen, volume }); book.pages.forEach((page, n) => all.push({ book, volume, page, n })); }
  pages = all; laid = key;
}
const before = (a, b) => a[0] - b[0] || a[1] - b[1];
function pageOf(at) {
  if (at.surah) return pages.findIndex((p) => p.page.starts.includes(at.surah));
  if (!at.ayah) return Math.min(Math.max(at.page, 0), pages.length - 1);
  let last = 0;
  pages.forEach(({ page }, i) => { if (page.first && before(page.first, at.ayah) <= 0) last = i; });
  return last;
}

const breath = () => new Promise((go) => { const c = new MessageChannel(); c.port1.onmessage = go; c.port2.postMessage(0); });
const does = {
  async show({ id, chosen, at, wide }) {
    await laidBy(await coming, chosen);
    const found = pageOf(at), { book, volume, page, n } = pages[found], { look } = book;
    const k = wide / look.width, canvas = new OffscreenCanvas(Math.round(wide), Math.round(look.height * k));
    drawPage(canvas.getContext('2d'), book, page, k, await pictures(look));
    const bitmap = canvas.transferToImageBitmap();
    postMessage({ id, page: found, last: pages.length - 1, volume, n, of: book.pages.length, bitmap, first: page.first, surah: page.surah || 0 }, [bitmap]);
  },
  async make({ id, chosen }) {
    const source = await coming, look = new Look(chosen), cutting = await pictures(look);
    let last = 0;
    const step = async (x) => { if (performance.now() - last < 60) return; postMessage({ id, step: x }); await breath(); last = performance.now(); };
    const { parts, pages, type } = await make(source, chosen, { step, picture: (shapes, w, h, dots) => picture(shapes, w, h, dots, cutting) });
    postMessage({ id, blob: new Blob(parts, { type }), name: nameOf(chosen), pages });
  },
};
onmessage = ({ data }) => does[data.do](data).catch((e) => postMessage({ id: data.id, error: String((e && e.message) || e) }));
coming.then((s) => postMessage({ surahs: s.surats.map((x) => x[0]) }), (e) => postMessage({ error: String(e.message || e) }));

// The same book as /mushaf/ makes, made here:  node make.mjs OUT.pdf|OUT.docx '{"kind":"beneath","paper":"a5"}' [1,2:1-22]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../mushaf/');
const { Source } = await import(`${site}book/book.js`);
const { make } = await import(`${site}book/make.js`);
export const load = () => Source.load(async (name) => new Uint8Array(fs.readFileSync(site + name)));
/** «1,2:1-22» → the surahs and ayat of a sample. */
export const picked = (source, text) => (text ? text.split(',').map((p) => { const [s, r] = p.split(':'); const [a, z] = (r || `1-${source.surats[s - 1][3]}`).split('-'); return [+s, +a, +(z || a)]; }) : null);
/** A drawing as a PNG, `dots` to a point. */
const { svg, PRINTED } = await import(`${site}book/art.js`);
const pictures = Object.fromEntries(Object.values(PRINTED).map((name) => [name, `data:image/png;base64,${fs.readFileSync(`${site}data/${name}.png`).toString('base64')}`]));
export const picture = async (shapes, width, height, dots) => new Uint8Array(execFileSync('rsvg-convert', ['--unlimited', '-w', String(Math.round(width * dots)), '-h', String(Math.round(height * dots))], { input: svg(shapes, width, height, pictures), maxBuffer: 1 << 28 }));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [out, chosen = '{}', pick] = process.argv.slice(2);
  const source = await load(), t = performance.now();
  const { parts, tally, pages } = await make(source, { ...JSON.parse(chosen), as: path.extname(out).slice(1) }, { picture, pick: picked(source, pick) });
  fs.writeFileSync(out, Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength))));
  console.log(path.basename(out), `${(fs.statSync(out).size / 1e6).toFixed(1)} MB`, pages ? `${pages} pages` : '', JSON.stringify(tally), `${((performance.now() - t) / 1000).toFixed(1)} s`);
}

// Builds the night sky's data: src/sky/starData.ts (every star the naked eye can see, and a little beyond) and
// src/sky/milky-way.jpg (the light of all the stars too faint to be seen one by one).
//
//   node scripts/stars/build.mjs <data dir>
//
// <data dir> is assets/data of the author's own star app (zriwe), whose tools packed there:
//
//   stars.binary, extra_stars.json, star_designations.json
//       the stars down to magnitude 6.5: Yale Bright Star Catalogue, 5th revised edition
//       (Hoffleit & Warren 1991, ADC V/50); brighter positions after stardroid
//   deep_stars.bin
//       the next magnitude, seen as a powder of light: Gaia DR3 (ESA/Gaia/DPAC)
//   star_facts.json
//       colours (B-V): SIMBAD (Wenger et al. 2000, CDS, Strasbourg)
//   milky_way_light.bin
//       the summed light of Gaia DR3's stars fainter than G 8.5 (ESA/Gaia/DPAC;
//       flux maps by T. Boch, CDS, under ODbL)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';

const dir = process.argv[2];
const out = (name) => new URL(`../../src/sky/${name}`, import.meta.url).pathname.replaceAll('%20', ' ');
const json = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8')).stars;
const DEG = Math.PI / 180;
/** Beyond the 6.5 of a good eye: what a very dark sky shows as powder, more guessed than seen. */
const FAINTEST = 7.4;

/* ---------- the stars ---------- */

/** The fields of a protobuf message: [number, value]. */
function fields(b) {
  const list = [];
  let i = 0;
  const varint = () => {
    let r = 0, s = 1, c;
    do { c = b[i++]; r += (c & 127) * s; s *= 128; } while (c > 127);
    return r;
  };
  while (i < b.length) {
    const tag = varint();
    const kind = tag & 7;
    let v;
    if (kind === 0) v = varint();
    else if (kind === 5) { v = b.readFloatLE(i); i += 4; }
    else if (kind === 1) { v = null; i += 8; }
    else { const n = varint(); v = b.subarray(i, i + n); i += n; }
    list.push([tag >> 3, v]);
  }
  return list;
}
const apart = (a, b) => Math.acos(Math.min(1, Math.sin(a.dec * DEG) * Math.sin(b.dec * DEG) + Math.cos(a.dec * DEG) * Math.cos(b.dec * DEG) * Math.cos((a.ra - b.ra) * DEG))) / DEG;

const facts = json('star_facts.json');
const known = json('star_designations.json').map(([hr, ra, dec, mag]) => ({ hr, ra, dec, mag })).sort((a, b) => a.dec - b.dec);
const near = (s, within) => {
  let best = null, least = within;
  for (const k of known) {
    if (Math.abs(k.dec - s.dec) > within) continue;
    const d = apart(k, s);
    if (d < least || (best && d < 0.02 && k.mag < best.mag)) [best, least] = [k, d];
  }
  return best;
};

const stars = [];
const taken = new Set();
for (const [, source] of fields(readFileSync(join(dir, 'stars.binary')))) {
  const parts = fields(source);
  const id = parts.find(([n]) => n === 8)?.[1].toString();
  for (const [n, p] of parts) {
    if (n !== 5) continue;
    const point = Object.fromEntries(fields(p));
    const at = Object.fromEntries(fields(point[1]));
    const s = { ra: (at[1] + 360) % 360, dec: at[2] };
    const k = near(s, 0.12);
    // Two stars too close to be told apart are one point of light.
    if (k && taken.has(k)) continue;
    if (k) taken.add(k);
    // The app codes brightness as a grey; the catalogue's own number is better where it is given.
    s.mag = k ? k.mag : (251 - (point[2] & 255)) / 29.25;
    s.bv = (facts[id] ?? (k && facts[`hr${k.hr}`]))?.[4] ?? null;
    stars.push(s);
  }
}
for (const [hr, ra, dec, mag] of json('extra_stars.json')) stars.push({ ra, dec, mag, bv: facts[`hr${hr}`]?.[4] ?? null });
const seen = stars.length;
const deep = readFileSync(join(dir, 'deep_stars.bin'));
if (deep.toString('latin1', 0, 4) !== 'ZDS2') throw new Error('not a file of faint stars');
const total = deep.readUInt32LE(4), base = deep.readFloatLE(8), step = deep.readFloatLE(12);
for (let i = 0, at = deep.length - total * 8; i < total; i++, at += 8) {
  const mag = base + deep[at + 6] * step;
  // What never rises over Makkah is left out (Madinah, farther north, sees no star that Makkah does not).
  const dec = (deep.readUIntLE(at + 3, 3) * 180) / 2 ** 24 - 90;
  if (mag <= FAINTEST && dec > -69) stars.push({ ra: (deep.readUIntLE(at, 3) * 360) / 2 ** 24, dec, mag, bv: null });
}
console.log(`${stars.length - seen} fainter stars, to magnitude ${FAINTEST}`);
stars.sort((a, b) => a.mag - b.mag);

const packed = Buffer.alloc(stars.length * 6);
stars.forEach((s, i) => {
  packed.writeUInt16LE(Math.round((s.ra / 360) * 65536) % 65536, i * 6);
  packed.writeInt16LE(Math.round((s.dec / 90) * 32767), i * 6 + 2);
  packed.writeUInt8(Math.max(0, Math.min(255, Math.round((s.mag + 1.5) * 30))), i * 6 + 4);
  packed.writeUInt8(s.bv === null ? 255 : Math.max(0, Math.min(254, Math.round((s.bv + 0.4) * 100))), i * 6 + 5);
});
writeFileSync(out('starData.ts'), `/**
 * The stars, brightest first: every one the naked eye can see, down to magnitude 6.5, from the Yale
 * Bright Star Catalogue, 5th revised edition (Hoffleit & Warren 1991, ADC V/50), with colours from
 * SIMBAD (CDS, Strasbourg); then those to magnitude ${FAINTEST} from Gaia DR3 (ESA/Gaia/DPAC).
 * Built by scripts/stars/build.mjs; do not edit by hand. Six bytes each, little-endian, base64:
 * right ascension (65536 = 360°), declination (32767 = 90°, signed), magnitude
 * (thirtieths from -1.5) and colour index B-V (hundredths from -0.4; 255 where it is not known).
 */
export const STAR_COUNT = ${stars.length};
export const STAR_ROWS = '${packed.toString('base64')}';
`);
const count = (m) => stars.filter((s) => s.mag <= m).length;
console.log(`${stars.length} stars; to magnitude 1: ${count(1)}, 2: ${count(2)}, 3: ${count(3)}, 4: ${count(4)}, 5: ${count(5)}, 6: ${count(6)}; with a colour: ${stars.filter((s) => s.bv !== null).length}`);

/* ---------- the Milky Way ---------- */

const file = readFileSync(join(dir, 'milky_way_light.bin'));
if (file.toString('latin1', 0, 4) !== 'ZML1') throw new Error('not a Milky Way light file');
const body = inflateSync(file.subarray(8 + 36 * file[4]));
let from = 0;
const layers = Array.from({ length: file[4] }, (_, k) => {
  const at = 8 + 36 * k;
  const w = file.readUInt16LE(at), h = file.readUInt16LE(at + 2);
  const lo = file.readFloatLE(at + 20), hi = file.readFloatLE(at + 24), log = file[at + 32] === 1;
  const values = Float64Array.from({ length: 256 }, (_v, c) => (c === 0 ? (log ? 0 : lo) : log ? 10 ** (lo + ((c - 1) / 254) * (hi - lo)) : lo + ((c - 1) / 254) * (hi - lo)));
  const codes = body.subarray(from, from + w * h);
  from += w * h;
  return { w, h, step: file.readFloatLE(at + 4), top: file.readFloatLE(at + 16), values, codes };
});
const [faint, mid, tone] = layers;

/** An eighth of a degree to the pixel, galactic latitudes +50° to -50°, longitude 0° to 360°. */
const W = 2880, H = 800, HALF = 50;
const light = [0, 1, 2].map(() => new Float64Array(W * H));
/** Mean of a layer around a direction, its own columns running rightward from longitude 180°. */
function mean(layer, l, b, reach) {
  const x = Math.round((((180 - l) % 360) + 360) % 360 / layer.step), y = Math.round((layer.top - b) / layer.step), r = Math.round(reach / layer.step);
  let sum = 0, n = 0;
  for (let j = -r; j <= r; j++) {
    const row = y + j;
    if (row < 0 || row >= layer.h) continue;
    for (let i = -r; i <= r; i++) {
      sum += layer.values[layer.codes[row * layer.w + ((x + i + layer.w) % layer.w)]];
      n++;
    }
  }
  return n ? sum / n : 0;
}
for (let y = 0; y < H; y++) {
  const b = HALF - (y + 0.5) * ((2 * HALF) / H);
  for (let x = 0; x < W; x++) {
    const l = (x + 0.5) * (360 / W);
    // The stars of the middle layer stand singly; spread wider they are grain, not dots.
    const I = mean(faint, l, b, 0.05) + mean(mid, l, b, 0.1);
    const warm = Math.max(0, Math.min(1, (mean(tone, l, b, 0.4) - 0.7) / 1.3));
    [1 + 0.05 * warm, 0.97, 1.05 - 0.13 * warm].forEach((c, k) => { light[k][y * W + x] = I * c; });
  }
}
/** Softened a little, as faint light looks to the eye. */
function soften(a, sigma) {
  const r = Math.ceil(sigma * 3), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = k.reduce((p, q) => p + q);
  const t = new Float64Array(a.length);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -r; i <= r; i++) v += a[y * W + ((x + i + W) % W)] * k[i + r]; t[y * W + x] = v / sum; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -r; i <= r; i++) v += t[Math.max(0, Math.min(H - 1, y + i)) * W + x] * k[i + r]; a[y * W + x] = v / sum; }
}
light.forEach((a) => soften(a, 0.8));
const sorted = Float64Array.from(light[1]).sort();
const full = sorted[Math.floor(sorted.length * 0.99995)];
// PNG, then JPEG: the square root of the light, so that eight bits are enough for its dark parts.
const raw = Buffer.alloc(H * (W * 3 + 1));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) raw[y * (W * 3 + 1) + 1 + x * 3 + k] = Math.round(255 * Math.sqrt(Math.min(1, light[k][y * W + x] / full)));
const crcs = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const chunk = (type, data) => {
  const b = Buffer.alloc(12 + data.length);
  b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8);
  let c = 0xffffffff;
  for (let i = 4; i < 8 + data.length; i++) c = crcs[(c ^ b[i]) & 255] ^ (c >>> 8);
  b.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + data.length);
  return b;
};
const head = Buffer.alloc(13);
head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
const tmp = mkdtempSync(join(tmpdir(), 'milky-way-'));
writeFileSync(join(tmp, 'a.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', join(tmp, 'a.png'), '--out', out('milky-way.jpg')], { stdio: 'ignore' });
rmSync(tmp, { recursive: true });
const at = (l, b) => (light[1][Math.floor((HALF - b) * (H / (2 * HALF))) * W + Math.floor(l * (W / 360))] / full).toFixed(3);
console.log(`Milky Way: centre ${at(1, -3)}, rift ${at(5, 5)}, Cygnus ${at(75, 1)}, Orion's side ${at(200, 0)}, far from it ${at(100, 45)}, Andromeda ${at(121.2, -21.6)} beside ${at(124, -21.6)}`);

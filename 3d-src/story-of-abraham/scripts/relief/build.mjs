#!/usr/bin/env node
/**
 * Packs real heights of the land into src/world/land/data/<site>.ts.
 *
 * Source: "Terrain Tiles" (Mapzen/Tilezen, hosted by AWS Open Data), Terrarium PNG
 * encoding. In these regions they hold NASA's SRTM heights (public domain).
 * Two grids for each place: a near one (about 25 m between points) and a far one for
 * the skyline.
 *
 * Usage: node scripts/relief/build.mjs [--cache <folder for the tiles>]
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const at = process.argv.indexOf('--cache');
const CACHE = at > 0 ? process.argv[at + 1] : join(ROOT, '.relief-cache');
const OUT = join(ROOT, 'src', 'world', 'land', 'data');

/** Middle of each place, and the side of its two grids (metres). */
const SITES = {
  // A plain south of a long ridge in Upper Mesopotamia. The Quran does not name his people's city.
  town: { lat: 36.262, lon: 41.92, near: 7000, far: 46000 },
  // Stony hills and valleys in the south of the Levant. The Quran names no place in the blessed land (21:71).
  hills: { lat: 31.47, lon: 35.03, near: 7000, far: 46000 },
  // The valley of Makkah (3:96, 14:37); the middle is the place of the House.
  valley: { lat: 21.42251, lon: 39.82618, near: 7000, far: 46000 },
};
const NEAR_N = 257;
const FAR_N = 193;

const mercX = (lon, z) => ((lon + 180) / 360) * 2 ** z * 256;
const mercY = (lat, z) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 2 ** z * 256;

function decodePng(buf) {
  let p = 8;
  let w = 0;
  let h = 0;
  let channels = 3;
  const data = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('latin1', p + 4, p + 8);
    const body = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') {
      w = body.readUInt32BE(0);
      h = body.readUInt32BE(4);
      if (body[8] !== 8 || ![2, 6].includes(body[9])) throw new Error('unexpected PNG format');
      channels = body[9] === 6 ? 4 : 3;
    } else if (type === 'IDAT') data.push(body);
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = w * channels;
  const out = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const v = raw[y * (stride + 1) + 1 + i];
      const a = i >= channels ? out[y * stride + i - channels] : 0;
      const b = y ? out[(y - 1) * stride + i] : 0;
      const c = y && i >= channels ? out[(y - 1) * stride + i - channels] : 0;
      let add = 0;
      if (f === 1) add = a;
      else if (f === 2) add = b;
      else if (f === 3) add = (a + b) >> 1;
      else if (f === 4) {
        const q = a + b - c;
        const [pa, pb, pc] = [Math.abs(q - a), Math.abs(q - b), Math.abs(q - c)];
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[y * stride + i] = (v + add) & 255;
    }
  }
  const heights = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) heights[i] = out[i * channels] * 256 + out[i * channels + 1] + out[i * channels + 2] / 256 - 32768;
  return heights;
}

const tiles = new Map();
async function tile(z, x, y) {
  const file = join(CACHE, `${z}-${x}-${y}.png`);
  if (!existsSync(file)) {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
    let body;
    for (let k = 0; !body && k < 6; k++) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
        if (res.ok) body = Buffer.from(await res.arrayBuffer());
      } catch {
        /* asked again below */
      }
    }
    if (!body) throw new Error(`no tile ${z}/${x}/${y}`);
    await writeFile(file, body);
  }
  tiles.set(`${z}/${x}/${y}`, decodePng(await readFile(file)));
}

async function grid(site, size, n, z) {
  const perLat = 111132;
  const perLon = 111320 * Math.cos((site.lat * Math.PI) / 180);
  const pts = [];
  const need = new Set();
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      // Rows run from north to south, as z does in the scene.
      const lon = site.lon + ((i / (n - 1) - 0.5) * size) / perLon;
      const lat = site.lat - ((j / (n - 1) - 0.5) * size) / perLat;
      const px = mercX(lon, z) - 0.5;
      const py = mercY(lat, z) - 0.5;
      pts.push([px, py]);
      for (const [a, b] of [[0, 0], [1, 1]]) need.add(`${z}/${Math.floor((px + a) / 256)}/${Math.floor((py + b) / 256)}`);
    }
  }
  const list = [...need].filter((k) => !tiles.has(k));
  // A few at a time.
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let k = list.pop(); k; k = list.pop()) await tile(...k.split('/').map(Number));
  }));
  const read = (x, y) => tiles.get(`${z}/${Math.floor(x / 256)}/${Math.floor(y / 256)}`)?.[(y & 255) * 256 + (x & 255)];
  return pts.map(([px, py]) => {
    const [x, y] = [Math.floor(px), Math.floor(py)];
    const [u, v] = [px - x, py - y];
    const a = read(x, y);
    const b = read(x + 1, y) ?? a;
    const c = read(x, y + 1) ?? a;
    const d = read(x + 1, y + 1) ?? a;
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  });
}

const pack = (h, zero) => {
  const b = Buffer.alloc(h.length * 2);
  // Quarter metres above the middle of the place, and the change from the point before: this compresses well.
  let last = 0;
  h.forEach((v, i) => {
    const q = Math.round((v - zero) * 4);
    b.writeInt16LE(Math.max(-32768, Math.min(32767, q - last)), i * 2);
    last = q;
  });
  return b.toString('base64');
};

await mkdir(CACHE, { recursive: true });
await mkdir(OUT, { recursive: true });
for (const [name, site] of Object.entries(SITES)) {
  const [near, far] = [await grid(site, site.near, NEAR_N, 13), await grid(site, site.far, FAR_N, 10)];
  const zero = near[(NEAR_N * NEAR_N - 1) / 2];
  await writeFile(
    join(OUT, `${name}.ts`),
    `/** Real heights (NASA SRTM through AWS Terrain Tiles). Generated by scripts/relief/build.mjs; do not edit. */\nimport type { ReliefData } from '../relief';\n\nexport const ${name.toUpperCase()}_RELIEF: ReliefData = {\n  zero: ${zero.toFixed(1)},\n  near: { size: ${site.near}, n: ${NEAR_N}, h: '${pack(near, zero)}' },\n  far: { size: ${site.far}, n: ${FAR_N}, h: '${pack(far, zero)}' },\n};\n`,
  );
  console.log(name, 'zero', zero.toFixed(0), 'near', Math.min(...near).toFixed(0), Math.max(...near).toFixed(0), 'far', Math.min(...far).toFixed(0), Math.max(...far).toFixed(0));
  if (process.argv.includes('--pgm')) {
    const lo = Math.min(...near), hi = Math.max(...near);
    await writeFile(join(CACHE, `${name}.json`), JSON.stringify({ lo, hi, near: near.map((v) => Math.round(v - zero)) }));
  }
}

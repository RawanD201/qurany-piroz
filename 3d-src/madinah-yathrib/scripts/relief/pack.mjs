// Packs the fetched heights into src/world/reliefData.ts: quarter metres above -100 m, two bytes each, base64.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = process.argv[2];

/**
 * The satellite measured today's city together with the land. On level ground every point
 * therefore takes the mean of the lower half of its neighbourhood, twice, which leaves out
 * roofs and embankments; mountains keep what was measured.
 */
function withoutCity(n, h) {
  let from = h.map((v) => v ?? 600);
  for (let pass = 0; pass < 3; pass++) {
    from = from.map((v, k) => {
      const [i, j] = [k % n, Math.floor(k / n)];
      const near = [];
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near.push(from[Math.min(n - 1, Math.max(0, j + b)) * n + Math.min(n - 1, Math.max(0, i + a))]);
      near.sort((p, q) => p - q);
      const range = near[8] - near[0];
      const keep = Math.min(1, Math.max(0, (range - 16) / 22));
      const level = pass < 2 ? near.slice(0, 6).reduce((s, q) => s + q, 0) / 6 : near.reduce((s, q) => s + q, 0) / 9;
      return level + (v - level) * keep;
    });
  }
  return from;
}

const pack = (name) => {
  const { half, n, h } = JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf8'));
  const buf = Buffer.alloc(n * n * 2);
  (name === 'near' ? withoutCity(n, h) : h).forEach((v, i) => buf.writeUInt16LE(Math.max(0, Math.round(((v ?? 600) + 100) * 4)), i * 2));
  return `{ half: ${half * 1000}, n: ${n}, rows: '${buf.toString('base64')}' }`;
};
writeFileSync(new URL('../../src/world/reliefData.ts', import.meta.url), `/**
 * Heights of the land around Madinah: Shuttle Radar Topography Mission (NASA/USGS, public
 * domain), read through opentopodata.org (scripts/relief/), without the houses of today's
 * city. Square grids centred on the site of the Prophet's Mosque, rows from north to south,
 * quarter metres above -100 m, little-endian, base64.
 */
export interface ReliefGrid {
  half: number;
  n: number;
  rows: string;
}
export const NEAR: ReliefGrid = ${pack('near')};
export const FAR: ReliefGrid = ${pack('far')};
`);

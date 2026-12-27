// Packs the fetched heights into src/world/reliefData.ts: metres above 200 m, two bytes each, base64.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = process.argv[2];
const pack = (name) => {
  const { half, n, h } = JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf8'));
  const buf = Buffer.alloc(n * n * 2);
  h.forEach((v, i) => buf.writeUInt16LE(Math.max(0, Math.round(((v ?? 0) + 100) * 4)), i * 2));
  return `{ half: ${half * 1000}, n: ${n}, rows: '${buf.toString('base64')}' }`;
};
writeFileSync(new URL('../../src/world/reliefData.ts', import.meta.url), `/**
 * Heights of the land around Makkah: Shuttle Radar Topography Mission (NASA/USGS, public
 * domain), read through opentopodata.org (scripts/relief/). Square grids centred on the Kaaba,
 * rows from north to south, quarter metres above -100 m, little-endian, base64.
 */
export interface ReliefGrid {
  half: number;
  n: number;
  rows: string;
}
export const NEAR: ReliefGrid = ${pack('near')};
export const FAR: ReliefGrid = ${pack('far')};
`);

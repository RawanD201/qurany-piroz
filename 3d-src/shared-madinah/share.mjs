#!/usr/bin/env node
/**
 * Gives the simulations that are set around Madinah the map of "Madinah (Yathrib)", so that
 * mountains, valleys, lava, quarters, houses, gardens and the trench stand in the same places
 * in all of them. Run it after changing that map: node shared-madinah/share.mjs
 */
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const FROM = join(HERE, '..', 'madinah-yathrib');
const TO = ['battle-of-the-trench', 'battle-of-uhud'].map((n) => join(HERE, '..', n, 'src/world/yathrib'));
const OUT = join(HERE, 'yathrib');
const read = (p) => readFileSync(p, 'utf8');
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));
const must = (ok, what) => { if (!ok) throw new Error(`The map of Yathrib has changed: ${what}`); };
mkdirSync(OUT, { recursive: true });

// The places, without what depends on the two times of that simulation.
let g = read(join(FROM, 'src/world/map/geography.ts'));
g = g.replace("import { era } from '../../core/era';\n\n", '');
g = g.replace(between(g, '/** The markets of the time that is shown. */', '/**\n * The trench of 627 CE'), '');
g = g.replace(between(g, '/**\n * The oasis of Yathrib', 'export type XZ'), `/**
 * The oasis of Yathrib in metres from the site of the Prophet's Mosque (+x east, -z north),
 * at true scale: the map of the simulation "Madinah (Yathrib)". Made from its
 * src/world/map/geography.ts by shared-madinah/share.mjs: change it there, not here.
 *
 * Mountains, the beds of al-Aqiq and Qanat and the places that are still known stand where
 * they are today (OpenStreetMap). The older courses of the valleys inside the oasis, the
 * edge of the lava and the quarters were compared between several scholars' maps: they are
 * right to about 150 m at best. Sources and how sure each place is: that project's README.
 */
`);
must(!/\bera\(/.test(g) && !g.includes('core/era'), 'geography.ts still asks for the time');
writeFileSync(join(OUT, 'geography.ts'), g);

// The noise its ground is made with, in one class.
const simplex = read(join(FROM, 'src/core/simplex.ts'));
const ridged = between(read(join(FROM, 'src/core/noise.ts')), '  /** Ridged fractal noise', '/** Shared world noise').trimEnd().replace(/\n}$/, '');
let n = simplex.slice(0, simplex.indexOf('/** Shared world noise')).trimEnd().replace(/\n}$/, '');
n = n.replace("import { createRng } from './noise';\n", '').replace('export class SimplexNoise2D', `${between(read(join(FROM, 'src/core/math.ts')), '/** Deterministic PRNG', '/** Cheap deterministic hash').replace('export function', 'function')}export class Noise`).replace('createRng(seed)', 'mulberry32(seed)');
must(n.includes('erosion(') && ridged.includes('ridged('), 'its noise');
writeFileSync(join(OUT, 'noise.ts'), `${n}\n\n${ridged}\n}\n`);

copyFileSync(join(FROM, 'src/world/reliefData.ts'), join(OUT, 'reliefData.ts'));
copyFileSync(join(HERE, 'land.ts'), join(OUT, 'land.ts'));

// Houses, gardens, fields and ways as that simulation lays them out after the Hijrah.
const vite = await import(pathToFileURL(createRequire(join(FROM, 'x.js')).resolve('vite')).href);
const tmp = mkdtempSync(join(tmpdir(), 'yathrib-'));
await vite.build({
  root: FROM, configFile: false, logLevel: 'error', resolve: { alias: { '@': join(FROM, 'src'), three: join(FROM, 'node_modules/three') } }, ssr: { noExternal: true },
  build: { ssr: join(HERE, 'plan-entry.ts'), outDir: tmp, minify: false, rollupOptions: { output: { entryFileNames: 'plan.mjs' } } },
});
const run = spawnSync(process.execPath, [join(tmp, 'plan.mjs')], { encoding: 'utf8', maxBuffer: 1 << 26 });
rmSync(tmp, { recursive: true });
if (run.status !== 0) throw new Error(run.stderr);
const p = JSON.parse(run.stdout);
const rows = (list) => `[\n${list.map((r) => `  ${JSON.stringify(r)},`).join('\n')}\n]`;
writeFileSync(join(OUT, 'plan.ts'), `/**
 * The houses, tower-houses, gardens, fields and ways of "Madinah (Yathrib)" after the Hijrah,
 * in the metres of geography.ts. Made by shared-madinah/share.mjs: do not change it by hand.
 * How the lanes ran and where each house and garden lay is invented there.
 */
import type { XZ } from './geography';

export const QUARTERS = ${JSON.stringify(p.quarters).replaceAll('"', "'").replaceAll(',', ', ')} as const;
export type Side = 0 | 1 | 2 | 3;

/** x, z, width, depth, turn (radians), height, 1 with a walled yard, its quarter, the side of its door (0 = -z, 1 = +x, 2 = +z, 3 = -x of its own axes). */
export type House = readonly [number, number, number, number, number, number, number, number, number];
export const HOUSES: readonly House[] = ${rows(p.houses)};

/** Houses of Banu al-Nadir that were torn down when they left, in the summer of 625 CE. */
export const RUINS: readonly House[] = ${rows(p.ruins)};

/** x, z, width, depth, turn, height, its quarter, the side of its door. */
export type Tower = readonly [number, number, number, number, number, number, string, number];
export const TOWERS: readonly Tower[] = ${rows(p.towers)};

/** x, z, width, depth, turn, the side of its gate: walled gardens of date palms. */
export const GARDENS: ReadonlyArray<readonly [number, number, number, number, number, number]> = ${rows(p.gardens)};

/** x, z, width, depth, turn: open fields of barley and clover. */
export const FIELDS: ReadonlyArray<readonly [number, number, number, number, number]> = ${rows(p.fields)};

/** Half its width, 1 for a road between quarters, then x, z, x, z… */
const LINES: ReadonlyArray<readonly number[]> = ${rows(p.ways)};

export interface Way {
  half: number;
  road: boolean;
  line: XZ[];
}
export const WAYS: readonly Way[] = LINES.map(([half, road, ...at]) => ({ half, road: road === 1, line: Array.from({ length: at.length / 2 }, (_, i): XZ => [at[i * 2], at[i * 2 + 1]]) }));
`);

for (const to of TO) {
  if (process.argv.includes('--no-copy')) break;
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(OUT)) copyFileSync(join(OUT, f), join(to, f));
  console.log('Copied to', to);
}
console.log(`${p.houses.length} houses, ${p.towers.length} towers, ${p.gardens.length} gardens, ${p.fields.length} fields, ${p.ways.length} ways`);

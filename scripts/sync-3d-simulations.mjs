#!/usr/bin/env node
/**
 * Builds the Quranic 3D simulations into this site, one folder each under /3d/<name>/.
 *
 * The simulations are separate Vite projects, worked on in ~/Documents/3D Simulations. Their build
 * output goes to 3d/, and a copy of their source to 3d-src/, which is not deployed (.vercelignore)
 * and leaves out what can be made or downloaded again (KEEP_OUT below). Each one is built with its
 * base path set to /3d/<name>/ (vite --base, which overrides each project's own
 * base-path setting) so its scripts, fonts and favicon load from there, and its "Return to the
 * website" link goes to /.
 *
 * Usage:
 *   node scripts/sync-3d-simulations.mjs                     # every simulation in simulations.js
 *   node scripts/sync-3d-simulations.mjs people-of-lot ...   # only these
 *   node scripts/sync-3d-simulations.mjs --src "/path/to/3D Simulations"
 *   node scripts/sync-3d-simulations.mjs --src 3d-src        # build from the copy in this repository
 *   node scripts/sync-3d-simulations.mjs --sources-only      # copy the sources, build nothing
 *
 * Run `npm install` in a simulation's folder once before building it.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { cp, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const srcIndex = args.indexOf('--src');
const SRC = resolve(srcIndex >= 0 ? args.splice(srcIndex, 2)[1] : join(homedir(), 'Documents', '3D Simulations'));
const onlyIndex = args.indexOf('--sources-only');
const SOURCES_ONLY = onlyIndex >= 0 && args.splice(onlyIndex, 1).length === 1;

// The copy of the sources. Left out: packages, builds, downloaded Quran texts, old backups and
// personal editor settings, and the offline copies that standalone/build-standalone.mjs makes.
const COPY = join(SITE, '3d-src');
const KEEP_OUT = /^(node_modules|dist|coverage|\.vite|\.quran-cache|\.claude|\.git|\.DS_Store|\.env.*|.*\.(log|tar\.gz))$/;
async function saveSource(name) {
  if (SRC === COPY || !existsSync(join(SRC, name))) return;
  await rm(join(COPY, name), { recursive: true, force: true });
  await cp(join(SRC, name), join(COPY, name), {
    recursive: true,
    filter: (from) => !KEEP_OUT.test(basename(from)) && !/^standalone\/[^/.]+$/.test(relative(SRC, from)),
  });
}

// The list shown on the home page is the source of truth for which simulations are published.
const listed = [...readFileSync(join(SITE, 'simulations.js'), 'utf8').matchAll(/\bid: '([a-z0-9-]+)'/g)].map((m) => m[1]);
const names = args.length ? args : listed;

let failed = 0;
for (const name of names) {
  if (!listed.includes(name)) {
    console.error(`✗ ${name}: not listed in simulations.js`);
    failed++;
    continue;
  }
  const project = join(SRC, name);
  if (!existsSync(join(project, 'vite.config.ts'))) {
    console.error(`✗ ${name}: no Vite project at ${project}`);
    failed++;
    continue;
  }
  if (SOURCES_ONLY) {
    await saveSource(name);
    console.log(`Copied the source of ${name}`);
    continue;
  }
  const out = join(SITE, '3d', name);
  await rm(out, { recursive: true, force: true });
  process.stdout.write(`Building ${name}… `);
  const r = spawnSync('npx', ['vite', 'build', '--base', `/3d/${name}/`, '--outDir', out, '--emptyOutDir'], {
    cwd: project,
    env: { ...process.env, BASE_PATH: `/3d/${name}/`, VITE_WEBSITE_URL: '/', VITE_MAIN_SITE_URL: '/' },
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    console.log('failed');
    console.error(r.stdout, r.stderr);
    failed++;
    continue;
  }
  await saveSource(name);
  console.log('done');
}
for (const shared of ['README.md', 'shared-controls', 'shared-madinah', 'standalone']) await saveSource(shared);
process.exit(failed ? 1 : 0);

#!/usr/bin/env node
/**
 * Builds self-contained, double-clickable versions of the simulations.
 *
 * A normal Vite build cannot be opened from disk (file://): browsers refuse to
 * load ES module files and fonts from local files. This script builds each
 * project with its own Vite config, then inlines every script, stylesheet and
 * font into a single index.html, which works when opened directly.
 *
 * Output:
 *   standalone/index.html                      launcher with links to each simulation
 *   standalone/<project>/index.html             the simulation (single file + favicon)
 *
 * Usage (from the "3D Simulations" folder; run "npm install" in each project first):
 *   node standalone/build-standalone.mjs                     # all projects
 *   node standalone/build-standalone.mjs crossing-of-the-sea # one project
 *
 * The projects' own files are not modified. The production Content-Security-
 * Policy is removed from these local copies only (it forbids inline scripts).
 */
import { existsSync } from 'node:fs';
import { readFile, readdir, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

const PROJECTS = {
  'crossing-of-the-sea': {
    title: 'The Crossing of the Sea',
    subtitle: 'Moses and the parting of the sea',
  },
  'noahs-flood': {
    title: 'The Flood of Noah',
    subtitle: 'Noah, the ark and the flood',
  },
  'people-of-lot': {
    title: 'The People of Lot',
    subtitle: 'A Quranic account of Lot and his people',
  },
  'thamud-and-the-she-camel': {
    title: 'Thamud and the She-Camel',
    subtitle: 'Salih, the she-camel and the people of Thamud',
  },
  'people-of-ad-and-devastating-wind': {
    title: 'The People of ʿĀd and the Devastating Wind',
    subtitle: 'The warning, the cloud and the wind of seven nights and eight days (Quran 41:15–16, 46:21–25, 69:6–8)',
  },
  'hudaybiyyah-treaty-and-pledge': {
    title: 'Hudaybiyyah',
    subtitle: 'The treaty and the pledge under the tree',
  },
  'army-of-the-elephant': {
    title: 'The Army of the Elephant',
    subtitle: 'Surah Al-Fil: the elephant, the birds and the stones',
  },
  'jonah-in-the-darkness': {
    title: 'Jonah in the Darkness',
    subtitle: 'Yunus, the great fish and the supplication',
  },
  'night-journey-al-isra': {
    title: 'The Night Journey',
    subtitle: 'Al-Isra: from al-Masjid al-Haram to al-Masjid al-Aqsa (Quran 17:1)',
  },
  'battle-of-badr': {
    title: 'The Battle of Badr',
    subtitle: 'The believers, the two hosts and the promised help (Quran 3:123–127, 8:5–19)',
  },
  'battle-of-uhud': {
    title: 'The Battle of Uhud',
    subtitle: 'Perseverance, sincerity and accountability (Quran 3:121–180)',
  },
  'owners-of-two-gardens': {
    title: 'The Owners of the Two Gardens',
    subtitle: 'The parable of the two gardens (Quran 18:32–44)',
  },
  'battle-of-the-trench': {
    title: 'The Battle of the Trench',
    subtitle: 'The trench, the siege and the wind (Quran 33:9–27)',
  },
  'qarun-and-his-destruction': {
    title: 'Qarun and the Sinking of His Dwelling',
    subtitle: 'Wealth, arrogance and the earth swallowing a dwelling (Quran 28:76–82)',
  },
  'ruined-town-and-restoration': {
    title: 'The Man Who Passed by a Ruined Town',
    subtitle: 'A ruined town, a hundred years and life given back (Quran 2:259)',
  },
  'david-and-goliath': {
    title: 'Talut, Jalut and Dawud',
    subtitle: 'The river, the little company and the victory (Quran 2:246–251)',
  },
  'queen-of-sheba-and-solomon': {
    title: 'The Queen of Sheba and Prophet Solomon',
    subtitle: 'The hoopoe, the letter, the throne and the hall of glass (Quran 27:20–44)',
  },
  'companions-of-the-cave': {
    title: 'The Companions of the Cave',
    subtitle: 'The People of the Cave in Surah Al-Kahf (18:9–26)',
  },
  'josephs-journey': {
    title: 'Joseph’s Journey',
    subtitle: 'From the well to the reunion — Surah Yusuf (Quran 12:4–101)',
  },
  'house-of-the-spider': {
    title: 'The Spider’s House',
    subtitle: 'The likeness of the spider and the frailest of houses (Quran 29:41)',
  },
  'makkah-sixth-century': {
    title: 'Makkah (6th century)',
    subtitle: 'A free walk through the town of about 600 CE, by day and by night',
  },
  'madinah-yathrib': {
    title: 'Madinah (Yathrib)',
    subtitle: 'A free walk through the oasis of about 622 CE, by day and by night',
  },
};

const MIME = {
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
};

async function loadVite(projectDir) {
  const pkg = JSON.parse(await readFile(join(projectDir, 'node_modules', 'vite', 'package.json'), 'utf8'));
  const exp = pkg.exports['.'];
  const entry = typeof exp === 'string' ? exp : (exp.import ?? exp.default);
  return import(pathToFileURL(join(projectDir, 'node_modules', 'vite', entry)).href);
}

async function replaceAsync(str, re, fn) {
  const jobs = [];
  str.replace(re, (...args) => {
    jobs.push(fn(...args));
    return '';
  });
  const results = await Promise.all(jobs);
  let i = 0;
  return str.replace(re, () => results[i++]);
}

const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag);
  return m ? m[1] : null;
};

/** Replaces url(...) references to local files with data: URIs. */
async function inlineCssUrls(css, cssDir, used) {
  return replaceAsync(css, /url\(\s*(["']?)([^)"']+)\1\s*\)/g, async (m, _q, ref) => {
    if (/^(data:|https?:|#)/i.test(ref)) return m;
    const file = join(cssDir, ref.split(/[?#]/)[0]);
    if (!existsSync(file)) return m;
    const mime = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
    const data = await readFile(file);
    used.add(file);
    return `url(data:${mime};base64,${data.toString('base64')})`;
  });
}

async function inlineIntoHtml(outDir) {
  const htmlPath = join(outDir, 'index.html');
  let html = await readFile(htmlPath, 'utf8');
  const used = new Set();

  // The production CSP forbids inline scripts/styles; drop it for this local copy only.
  html = html.replace(/<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>\s*/gi, '');
  html = html.replace(/<link[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '');

  html = await replaceAsync(html, /<link\b[^>]*>/gi, async (tag) => {
    if ((attr(tag, 'rel') ?? '').toLowerCase() !== 'stylesheet') return tag;
    const href = attr(tag, 'href');
    if (!href || /^https?:/i.test(href)) return tag;
    const file = join(outDir, href);
    let css = await readFile(file, 'utf8');
    css = await inlineCssUrls(css, dirname(file), used);
    used.add(file);
    return `<style>\n${css.replace(/<\/style/gi, '<\\/style')}\n</style>`;
  });

  html = await replaceAsync(html, /<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)><\/script>/gi, async (_m, a, src, b) => {
    if (/^https?:/i.test(src)) return _m;
    const file = join(outDir, src);
    const js = await readFile(file, 'utf8');
    used.add(file);
    const isModule = /type=["']module["']/i.test(a + b);
    return `<script${isModule ? ' type="module"' : ''}>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`;
  });

  await writeFile(htmlPath, html, 'utf8');

  // Remove what was inlined, and any now-empty asset folder.
  for (const f of used) await rm(f, { force: true });
  const assets = join(outDir, 'assets');
  if (existsSync(assets)) {
    const left = await readdir(assets);
    for (const f of left) {
      if (/\.(js|css|woff2?|ttf)$/i.test(f)) await rm(join(assets, f), { force: true });
    }
    if ((await readdir(assets)).length === 0) await rmdir(assets);
  }
  return Buffer.byteLength(html);
}

async function buildProject(name) {
  const projectDir = join(ROOT, name);
  if (!existsSync(join(projectDir, 'package.json'))) throw new Error(`Project folder not found: ${projectDir}`);
  if (!existsSync(join(projectDir, 'node_modules', 'vite'))) {
    throw new Error(`${name}: dependencies are missing — run "npm install" inside ${name} first.`);
  }
  const outDir = join(HERE, name);
  const vite = await loadVite(projectDir);
  const prevCwd = process.cwd();
  process.chdir(projectDir);
  // "Return to website" links point at the local launcher instead of the site root.
  process.env.VITE_WEBSITE_URL = '../index.html';
  process.env.VITE_MAIN_SITE_URL = '../index.html';
  try {
    const loaded = await vite.loadConfigFromFile(
      { command: 'build', mode: 'production', isSsrBuild: false, isPreview: false },
      undefined,
      projectDir,
      'warn',
    );
    const config = loaded?.config ?? {};
    // One bundle only: inline scripts cannot import other files.
    const output = config.build?.rollupOptions?.output;
    if (output && !Array.isArray(output)) delete output.manualChunks;
    await vite.build({
      ...config,
      configFile: false,
      root: projectDir,
      base: './',
      mode: 'production',
      logLevel: 'warn',
      build: {
        ...(config.build ?? {}),
        outDir,
        emptyOutDir: true,
        assetsInlineLimit: 100 * 1024 * 1024,
        cssCodeSplit: false,
        modulePreload: false,
        sourcemap: false,
        copyPublicDir: true,
        reportCompressedSize: false,
      },
    });
  } finally {
    process.chdir(prevCwd);
  }
  return inlineIntoHtml(outDir);
}

function launcherHtml(built) {
  const cards = built
    .map(
      ({ name, title, subtitle }) => `
      <a class="card" href="./${name}/index.html">
        <span class="title">${title}</span>
        <span class="sub">${subtitle}</span>
        <span class="go">Open →</span>
      </a>`,
    )
    .join('');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <title>3D Simulations — Quranic accounts</title>
    <style>
      :root { color-scheme: dark; }
      body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px;
        padding: 32px 16px; box-sizing: border-box; background: radial-gradient(ellipse at 50% 40%, #1c2a44, #0b1424 70%);
        color: #f4ecdc; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
      h1 { margin: 0; font-family: 'Iowan Old Style', Palatino, Georgia, serif; font-weight: 500; font-size: clamp(26px, 5vw, 40px); text-align: center; }
      p { margin: 0; color: #c8bfae; text-align: center; max-width: 560px; }
      .grid { display: flex; flex-wrap: wrap; gap: 18px; justify-content: center; }
      .card { display: flex; flex-direction: column; gap: 6px; width: min(300px, 90vw); padding: 22px 24px; border-radius: 18px;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(232,194,122,0.3); color: inherit; text-decoration: none; }
      .card:hover, .card:focus-visible { background: rgba(255,255,255,0.11); outline: 3px solid #ffd98a; outline-offset: 2px; }
      .title { font-family: 'Iowan Old Style', Palatino, Georgia, serif; font-size: 1.35em; }
      .sub { color: #c8bfae; }
      .go { margin-top: 8px; color: #e8c27a; font-weight: 600; }
      small { color: #8f887c; text-align: center; }
    </style>
  </head>
  <body>
    <h1>3D Simulations</h1>
    <p>Interactive reflections on Quranic accounts. Each opens in this window; use its “return” link to come back here.</p>
    <div class="grid">${cards}
    </div>
    <small>Local copies for offline viewing. Requires a browser with WebGL 2 (recent Safari, Chrome, Edge or Firefox).</small>
  </body>
</html>
`;
}

async function main() {
  const requested = process.argv.slice(2);
  const names = requested.length ? requested : Object.keys(PROJECTS).filter((n) => existsSync(join(ROOT, n)));
  const built = [];
  for (const name of names) {
    if (!PROJECTS[name]) {
      console.error(`Unknown project "${name}". Known: ${Object.keys(PROJECTS).join(', ')}`);
      process.exitCode = 1;
      continue;
    }
    process.stdout.write(`Building ${name}… `);
    try {
      const bytes = await buildProject(name);
      console.log(`done (${(bytes / 1024 / 1024).toFixed(1)} MB) -> standalone/${name}/index.html`);
      built.push({ name, ...PROJECTS[name] });
    } catch (err) {
      console.log('failed');
      console.error(err instanceof Error ? err.message : err);
      process.exitCode = 1;
    }
  }
  // The launcher lists every simulation that has a standalone build on disk.
  const available = Object.keys(PROJECTS)
    .filter((n) => existsSync(join(HERE, n, 'index.html')))
    .map((n) => ({ name: n, ...PROJECTS[n] }));
  await writeFile(join(HERE, 'index.html'), launcherHtml(available), 'utf8');
  console.log(`Launcher -> standalone/index.html (${available.map((a) => a.name).join(', ') || 'no builds'})`);
}

main();

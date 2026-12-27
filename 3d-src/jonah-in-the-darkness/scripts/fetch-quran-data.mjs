#!/usr/bin/env node
/**
 * Downloads the Quranic Arabic text (Uthmani and Simple) and the Pickthall
 * translation from the Tanzil Project (https://tanzil.net) and extracts ONLY
 * the verse ranges cited by this experience into src/content/quran/data/.
 *
 * The Arabic text is copied verbatim (Tanzil terms forbid changing it) and the
 * Tanzil copyright block is stored alongside it and shown in the app.
 *
 * The Simple-script copy is used only for the verse of the supplication
 * (21:87), so that the supplication can be displayed in the familiar
 * standard spelling and checked against a verbatim source.
 *
 * Usage:  npm run quran:fetch            (uses .quran-cache/ when present)
 *         npm run quran:fetch -- --refresh
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.quran-cache');
const OUT = join(ROOT, 'src', 'content', 'quran', 'data');

/** Verse ranges cited by the experience: [surah, firstAyah, lastAyah]. */
export const RANGES = [
  [4, 163, 163],
  [6, 86, 86],
  [10, 98, 98],
  [21, 87, 88],
  [37, 139, 148],
  [68, 48, 50],
];

/** Verses also bundled in the Simple script. */
const SIMPLE_KEYS = ['21:87'];

const SOURCES = {
  arabic: {
    url: 'https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&rub=true&alif=true&quranType=uthmani&outType=txt-2&agree=true',
    cache: 'tanzil-quran-uthmani-marks.txt',
  },
  simple: {
    url: 'https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&rub=true&alif=true&quranType=simple&outType=txt-2&agree=true',
    cache: 'tanzil-quran-simple-marks.txt',
  },
  pickthall: {
    url: 'https://tanzil.net/trans/?transID=en.pickthall&type=txt-2',
    cache: 'tanzil-en.pickthall.txt',
  },
};

async function download(key) {
  const { url, cache } = SOURCES[key];
  const path = join(CACHE, cache);
  if (existsSync(path) && !process.argv.includes('--refresh')) {
    return readFile(path, 'utf8');
  }
  const res = await fetch(url, { headers: { 'User-Agent': 'jonah-in-the-darkness data build' } });
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${url}`);
  const text = await res.text();
  await mkdir(CACHE, { recursive: true });
  await writeFile(path, text, 'utf8');
  return text;
}

/** Parses Tanzil "txt-2" format (sura|aya|text) and returns { verses: Map, notice: string }. */
function parseTanzil(text) {
  const verses = new Map();
  const noticeLines = [];
  for (const raw of text.split(/\r?\n/)) {
    if (raw.startsWith('#')) {
      noticeLines.push(raw);
      continue;
    }
    const line = raw.replace(/^\uFEFF/, '');
    if (!line.trim()) continue;
    const first = line.indexOf('|');
    const second = line.indexOf('|', first + 1);
    if (first < 0 || second < 0) continue;
    const sura = Number(line.slice(0, first));
    const aya = Number(line.slice(first + 1, second));
    if (!Number.isInteger(sura) || !Number.isInteger(aya)) continue;
    verses.set(`${sura}:${aya}`, line.slice(second + 1));
  }
  return { verses, notice: noticeLines.join('\n').trim() };
}

function pick(verses, keys) {
  const out = {};
  for (const key of keys) {
    const text = verses.get(key);
    if (typeof text !== 'string' || !text.trim()) throw new Error(`Missing verse ${key}`);
    out[key] = text;
  }
  return out;
}

function rangeKeys() {
  const keys = [];
  for (const [sura, from, to] of RANGES) for (let aya = from; aya <= to; aya++) keys.push(`${sura}:${aya}`);
  return keys;
}

const tanzilMeta = (id, title, notice, options, retrieved) => ({
  id,
  title,
  version: (notice.match(/Version ([\d.]+)/) || [])[1] ?? 'unknown',
  source: 'Tanzil Project',
  sourceUrl: 'https://tanzil.net',
  updatesUrl: 'https://tanzil.net/updates/',
  license: 'Creative Commons Attribution 3.0 (verbatim copies only; changing the text is not allowed)',
  options,
  retrieved,
  notice,
});

async function main() {
  const retrieved = new Date().toISOString().slice(0, 10);

  const ar = parseTanzil(await download('arabic'));
  const simple = parseTanzil(await download('simple'));
  const en = parseTanzil(await download('pickthall'));
  for (const [name, data] of [['Uthmani', ar], ['Simple', simple], ['translation', en]]) {
    if (data.verses.size !== 6236) throw new Error(`Unexpected ${name} verse count ${data.verses.size}`);
  }
  if (!/Tanzil Quran Text \(Uthmani, Version [\d.]+\)/.test(ar.notice)) throw new Error('Tanzil copyright notice not found in the Uthmani download.');
  if (!/Tanzil Quran Text \(Simple, Version [\d.]+\)/.test(simple.notice)) throw new Error('Tanzil copyright notice not found in the Simple download.');

  const keys = rangeKeys();
  const arabic = {
    meta: tanzilMeta('tanzil-uthmani', 'Tanzil Quran Text (Uthmani)', ar.notice, 'Uthmani script with pause marks, sajdah signs, rub-el-hizb signs and superscript alif', retrieved),
    verses: pick(ar.verses, keys),
  };
  const simpleOut = {
    meta: tanzilMeta('tanzil-simple', 'Tanzil Quran Text (Simple)', simple.notice, 'Simple script with pause marks, sajdah signs, rub-el-hizb signs and superscript alif', retrieved),
    verses: pick(simple.verses, SIMPLE_KEYS),
  };
  const pickthall = {
    meta: {
      id: 'en.pickthall',
      language: 'en',
      title: 'The Meaning of the Glorious Koran',
      translator: 'Mohammed Marmaduke William Pickthall',
      firstPublished: 1930,
      source: 'Tanzil Project translation file en.pickthall',
      sourceUrl: 'https://tanzil.net/trans/',
      license:
        "The 1930 translation is in the public domain in the United States (published 1930) and in countries whose copyright term is the author's life plus 70 years or less (the translator died in 1936). The digitised text is distributed by the Tanzil Project for non-commercial use.",
      retrieved,
      notice: en.notice,
    },
    verses: pick(en.verses, keys),
  };

  await mkdir(OUT, { recursive: true });
  await writeFile(join(OUT, 'quran-uthmani.json'), JSON.stringify(arabic, null, 2) + '\n', 'utf8');
  await writeFile(join(OUT, 'quran-simple.json'), JSON.stringify(simpleOut, null, 2) + '\n', 'utf8');
  await writeFile(join(OUT, 'en.pickthall.json'), JSON.stringify(pickthall, null, 2) + '\n', 'utf8');
  console.log(
    `Wrote ${Object.keys(arabic.verses).length} Uthmani verses, ${Object.keys(simpleOut.verses).length} Simple verse(s) and ${Object.keys(pickthall.verses).length} translated verses to ${OUT}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

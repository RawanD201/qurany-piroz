#!/usr/bin/env node
/**
 * Downloads the Quranic Arabic text and the Pickthall translation from the
 * Tanzil Project (https://tanzil.net) and extracts ONLY the verse ranges cited
 * by this experience into src/content/quran/data/.
 *
 * The Arabic text is copied verbatim (Tanzil terms forbid changing it) and the
 * Tanzil copyright block is stored alongside it and shown in the app.
 *
 * Usage:  npm run quran:fetch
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
  [2, 124, 132],
  [2, 135, 136],
  [2, 258, 258],
  [2, 260, 260],
  [3, 65, 68],
  [3, 95, 97],
  [4, 125, 125],
  [6, 74, 84],
  [6, 161, 163],
  [9, 114, 114],
  [11, 69, 76],
  [14, 35, 41],
  [15, 51, 60],
  [16, 120, 123],
  [19, 41, 50],
  [21, 51, 73],
  [22, 26, 29],
  [26, 69, 104],
  [29, 16, 18],
  [29, 24, 27],
  [29, 31, 32],
  [37, 83, 113],
  [43, 26, 28],
  [51, 24, 37],
  [53, 36, 41],
  [60, 4, 6],
  [87, 14, 19],
];

const SOURCES = {
  arabic: {
    url: 'https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&rub=true&alif=true&quranType=uthmani&outType=txt-2&agree=true',
    cache: 'tanzil-quran-uthmani-marks.txt',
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
  const res = await fetch(url, { headers: { 'User-Agent': 'quran-3d-simulation data build' } });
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

function pick(verses) {
  const out = {};
  for (const [sura, from, to] of RANGES) {
    for (let aya = from; aya <= to; aya++) {
      const key = `${sura}:${aya}`;
      const text = verses.get(key);
      if (typeof text !== 'string' || !text.trim()) throw new Error(`Missing verse ${key}`);
      out[key] = text;
    }
  }
  return out;
}

async function main() {
  const retrieved = new Date().toISOString().slice(0, 10);

  const ar = parseTanzil(await download('arabic'));
  const en = parseTanzil(await download('pickthall'));
  if (ar.verses.size !== 6236) throw new Error(`Unexpected Arabic verse count ${ar.verses.size}`);
  if (en.verses.size !== 6236) throw new Error(`Unexpected translation verse count ${en.verses.size}`);
  if (!/Tanzil Quran Text \(Uthmani, Version [\d.]+\)/.test(ar.notice)) {
    throw new Error('Tanzil copyright notice not found in the Arabic text download.');
  }

  const arabic = {
    meta: {
      id: 'tanzil-uthmani',
      title: 'Tanzil Quran Text (Uthmani)',
      version: (ar.notice.match(/Version ([\d.]+)/) || [])[1] ?? 'unknown',
      source: 'Tanzil Project',
      sourceUrl: 'https://tanzil.net',
      updatesUrl: 'https://tanzil.net/updates/',
      license: 'Creative Commons Attribution 3.0 (verbatim copies only; changing the text is not allowed)',
      options: 'Uthmani script with pause marks, sajdah signs, rub-el-hizb signs and superscript alif',
      retrieved,
      notice: ar.notice,
    },
    verses: pick(ar.verses),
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
        'The 1930 translation is in the public domain in the United States (published 1930) and in countries whose copyright term is the author\'s life plus 70 years or less (the translator died in 1936). The digitised text is distributed by the Tanzil Project for non-commercial use.',
      retrieved,
      notice: en.notice,
    },
    verses: pick(en.verses),
  };

  await mkdir(OUT, { recursive: true });
  await writeFile(join(OUT, 'quran-uthmani.json'), JSON.stringify(arabic, null, 2) + '\n', 'utf8');
  await writeFile(join(OUT, 'en.pickthall.json'), JSON.stringify(pickthall, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${Object.keys(arabic.verses).length} Arabic verses and ${Object.keys(pickthall.verses).length} translated verses to ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

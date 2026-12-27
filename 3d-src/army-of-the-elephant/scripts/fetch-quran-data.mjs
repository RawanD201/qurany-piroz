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
  [2, 125, 127],
  [3, 96, 97],
  [5, 97, 97],
  [14, 37, 37],
  [105, 1, 5],
  [106, 1, 4],
];

/**
 * Tanzil's text files prefix verse 1 of every surah except 1 and 9 with the
 * basmala, which is not part of that verse (it is numbered as a verse only in
 * Al-Fatiha). It is removed from verse 1 and stored once in the metadata, so
 * the app can show it as the surah's opening line.
 */
// Exactly as encoded in the Tanzil file (code points escaped: editors may reorder shadda and fatha).
const BASMALA = '\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650';

function stripBasmala(key, text) {
  const [sura, aya] = key.split(':').map(Number);
  if (aya !== 1 || sura === 1 || sura === 9) return text;
  if (!text.startsWith(BASMALA + ' ')) throw new Error(`Expected the basmala prefix in ${key}`);
  return text.slice(BASMALA.length + 1);
}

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
  const res = await fetch(url, { headers: { 'User-Agent': 'army-of-the-elephant data build' } });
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

function pick(verses, arabic = false) {
  const out = {};
  for (const [sura, from, to] of RANGES) {
    for (let aya = from; aya <= to; aya++) {
      const key = `${sura}:${aya}`;
      const text = verses.get(key);
      if (typeof text !== 'string' || !text.trim()) throw new Error(`Missing verse ${key}`);
      out[key] = arabic ? stripBasmala(key, text) : text;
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
      basmala: BASMALA,
      basmalaNote: 'The basmala that Tanzil prefixes to verse 1 of each surah (except 1 and 9) is stored here once and removed from verse 1; the verse text is otherwise verbatim.',
      retrieved,
      notice: ar.notice,
    },
    verses: pick(ar.verses, true),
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

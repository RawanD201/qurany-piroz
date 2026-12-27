#!/usr/bin/env node
/**
 * Builds the Kurdish (Sorani) and Arabic companion texts for the verses this
 * experience already bundles:
 *
 *   ckb.hevi.json     — Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali,
 *                       read from the translator's own database (table Ayats,
 *                       column hevi). Used with the translator's permission.
 *   ar.simple.json    — the same verses in Tanzil's Simple (imlaʾi) Arabic
 *                       spelling, from the same database (column arQuran). Used
 *                       only by tests: Arabic narration quotes verses in this
 *                       spelling inside ﴿ ﴾ and the tests check them against it.
 *
 * The verse keys are taken from the bundled Arabic text, so the companion files
 * always cover exactly the same verses. Texts are copied verbatim (trimmed only).
 *
 * Usage:  node scripts/fetch-locale-quran.mjs [--db <path to E_Hevi.db>] [--keys-from <file>]
 *         (default database: $HEVI_DB, else E_Hevi.db in ~/Downloads or among the translator's books)
 */
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const QURAN_DIR = join(ROOT, 'src', 'content', 'quran');
const OUT = existsSync(join(QURAN_DIR, 'data')) ? join(QURAN_DIR, 'data') : QURAN_DIR;

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const PLACES = [join(homedir(), 'Downloads', 'E_Hevi.db'), join(homedir(), 'Documents', 'AI and Books', 'My Books', 'Religious Ones', 'Redesigned', 'E_Hevi.db')];
const DB_PATH = arg('--db') ?? process.env.HEVI_DB ?? PLACES.find((p) => existsSync(p)) ?? PLACES[0];

/** Finds the file holding the bundled Arabic verses and returns its verse keys. */
async function bundledKeys() {
  let file = arg('--keys-from');
  if (!file) {
    const candidates = [];
    async function walk(dir) {
      for (const e of await readdir(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) await walk(p);
        else if (/(uthmani|arabic)/i.test(e.name) && /\.(json|ts)$/.test(e.name)) candidates.push(p);
      }
    }
    await walk(QURAN_DIR);
    if (candidates.length !== 1) {
      throw new Error(`Cannot pick the Arabic data file automatically (found: ${candidates.join(', ') || 'none'}). Pass --keys-from <file>.`);
    }
    file = candidates[0];
  }
  const text = await readFile(file, 'utf8');
  const keys = new Set();
  // Matches keys such as "11:82": or '11:82': in JSON or TS object literals.
  for (const m of text.matchAll(/["'](\d{1,3}):(\d{1,3})["']\s*:/g)) keys.add(`${Number(m[1])}:${Number(m[2])}`);
  if (!keys.size) throw new Error(`No verse keys found in ${file}`);
  return [...keys].sort((a, b) => {
    const [sa, aa] = a.split(':').map(Number);
    const [sb, ab] = b.split(':').map(Number);
    return sa - sb || aa - ab;
  });
}

/** Reads one column of the Ayats table for every key. */
function dbVerses(keys, column) {
  if (!existsSync(DB_PATH)) throw new Error(`Hevi database not found at ${DB_PATH} (use --db or HEVI_DB).`);
  const db = new DatabaseSync(DB_PATH, { readOnly: true });
  const stmt = db.prepare(`SELECT ${column} AS text FROM Ayats WHERE suratNum = ? AND verseNum = ?`);
  const verses = {};
  for (const key of keys) {
    const [s, a] = key.split(':').map(Number);
    const row = stmt.get(s, a);
    if (!row || typeof row.text !== 'string' || !row.text.trim()) throw new Error(`Column ${column} has no text for ${key}`);
    verses[key] = row.text.trim();
  }
  db.close();
  return verses;
}

const today = new Date().toISOString().slice(0, 10);
const keys = await bundledKeys();

const hevi = {
  meta: {
    id: 'ckb.hevi',
    language: 'ckb',
    kind: 'translation',
    title: 'وەرگێڕانی هێڤی',
    translator: 'ئەلەند کاوە عەلی ئەحمەد',
    translatorLatin: 'Aland Kawa Ali Ahmad',
    firstPublished: 2024,
    source: 'Hevi database (E_Hevi.db), table Ayats, column hevi',
    sourceUrl: '',
    license: '© Aland Kawa Ali Ahmad. All rights reserved; used in this experience with the translator’s permission.',
    retrieved: today,
    notice: 'Hevi translation of the meanings of the Quran into Central Kurdish (Sorani). Do not copy without the translator’s permission.',
  },
  verses: dbVerses(keys, 'hevi'),
};

const simple = {
  meta: {
    id: 'ar.simple',
    language: 'ar',
    kind: 'quran',
    title: 'Tanzil Quran Text (Simple)',
    source: 'Hevi database (E_Hevi.db), table Ayats, column arQuran (Tanzil Simple text with diacritics)',
    sourceUrl: 'https://tanzil.net',
    license: 'Tanzil Quran Text, Creative Commons Attribution 3.0; reproduced verbatim.',
    retrieved: today,
    notice: 'Used only by the content tests to check Arabic quotations. Not displayed.',
  },
  verses: dbVerses(keys, 'arQuran'),
};

await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'ar.simple.json'), JSON.stringify(simple, null, 2) + '\n', 'utf8');
await writeFile(join(OUT, 'ckb.hevi.json'), JSON.stringify(hevi, null, 2) + '\n', 'utf8');
console.log(`Wrote ${keys.length} verses to ckb.hevi.json and ar.simple.json in ${OUT}`);

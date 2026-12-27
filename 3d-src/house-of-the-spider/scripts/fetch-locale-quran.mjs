#!/usr/bin/env node
/**
 * Builds the Kurdish (Sorani) and Arabic companion texts for the verses this
 * experience already bundles:
 *
 *   ckb.hevi.json     — Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali,
 *                       read from the translator's own database (table Ayats,
 *                       column hevi). Used with the translator's permission.
 *   ar.muyassar.json  — al-Tafsir al-Muyassar (King Fahd Glorious Quran
 *                       Printing Complex), from the Tanzil Project (ar.muyassar).
 *   ar.simple.json    — the same verses in Tanzil's Simple (imlaʾi) Arabic
 *                       spelling, from the same database (column arQuran). Used
 *                       only by tests: Arabic narration quotes verses in this
 *                       spelling inside ﴿ ﴾ and the tests check them against it.
 *   ckb.hevi-notes.json — the Hevi commentary (footnote) on each verse listed in
 *                       NOTE_KEYS, from the same database (table Footnotes,
 *                       column footnoteText), verbatim. The experience follows it.
 *
 * The verse keys are taken from the bundled Arabic text, so the companion files
 * always cover exactly the same verses. Texts are copied verbatim (trimmed only).
 *
 * Usage:  node scripts/fetch-locale-quran.mjs [--db <path to Hevi.db>] [--keys-from <file>] [--refresh]
 *         (default database: $HEVI_DB or ~/Downloads/E_Hevi.db; the iOS repository's
 *         "Main DB/Hevi.db" is the current one)
 */
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.quran-cache');
const QURAN_DIR = join(ROOT, 'src', 'content', 'quran');
const OUT = existsSync(join(QURAN_DIR, 'data')) ? join(QURAN_DIR, 'data') : QURAN_DIR;

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const DB_PATH = arg('--db') ?? process.env.HEVI_DB ?? join(homedir(), 'Downloads', 'E_Hevi.db');
const MUYASSAR_URL = 'https://tanzil.net/trans/?transID=ar.muyassar&type=txt-2';
/** Verses whose Hevi footnote is bundled (the commentary the experience follows). */
const NOTE_KEYS = ['29:41'];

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

async function muyassarVerses(keys) {
  const path = join(CACHE, 'tanzil-ar.muyassar.txt');
  let text;
  if (existsSync(path) && !process.argv.includes('--refresh')) {
    text = await readFile(path, 'utf8');
  } else {
    const res = await fetch(MUYASSAR_URL, { headers: { 'User-Agent': 'quran-3d-simulation data build' } });
    if (!res.ok) throw new Error(`Download failed (${res.status}) for ${MUYASSAR_URL}`);
    text = await res.text();
    await mkdir(CACHE, { recursive: true });
    await writeFile(path, text, 'utf8');
  }
  const all = {};
  const notice = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('#')) {
      notice.push(line);
      continue;
    }
    const m = /^(\d+)\|(\d+)\|(.*)$/.exec(line);
    if (m) all[`${Number(m[1])}:${Number(m[2])}`] = m[3].trim();
  }
  const verses = {};
  for (const key of keys) {
    if (!all[key]) throw new Error(`al-Muyassar has no text for ${key}`);
    verses[key] = all[key];
  }
  return { verses, notice: notice.join('\n').trim() };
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
    source: 'Hevi database (Hevi.db), table Ayats, column hevi',
    sourceUrl: '',
    license: '© Aland Kawa Ali Ahmad. All rights reserved; used in this experience with the translator’s permission.',
    retrieved: today,
    notice: 'Hevi translation of the meanings of the Quran into Central Kurdish (Sorani). Do not copy without the translator’s permission.',
  },
  verses: dbVerses(keys, 'hevi'),
};

const muyassarData = await muyassarVerses(keys);
const muyassar = {
  meta: {
    id: 'ar.muyassar',
    language: 'ar',
    kind: 'tafsir',
    title: 'التفسير الميسر',
    translator: 'مجمع الملك فهد لطباعة المصحف الشريف',
    translatorLatin: 'King Fahd Glorious Quran Printing Complex',
    firstPublished: 2009,
    source: 'Tanzil Project translation file ar.muyassar',
    sourceUrl: 'https://tanzil.net/trans/',
    license: 'Published by the King Fahd Glorious Quran Printing Complex; distributed by the Tanzil Project for non-commercial use with attribution.',
    retrieved: today,
    notice: muyassarData.notice,
  },
  verses: muyassarData.verses,
};

const simple = {
  meta: {
    id: 'ar.simple',
    language: 'ar',
    kind: 'quran',
    title: 'Tanzil Quran Text (Simple)',
    source: 'Hevi database (Hevi.db), table Ayats, column arQuran (Tanzil Simple text with diacritics)',
    sourceUrl: 'https://tanzil.net',
    license: 'Tanzil Quran Text, Creative Commons Attribution 3.0; reproduced verbatim.',
    retrieved: today,
    notice: 'Used only by the content tests to check Arabic quotations. Not displayed.',
  },
  verses: dbVerses(keys, 'arQuran'),
};

/** The Hevi footnotes of NOTE_KEYS (several notes on one verse are joined with blank lines). */
function heviNotes() {
  const db = new DatabaseSync(DB_PATH, { readOnly: true });
  const stmt = db.prepare('SELECT footnoteText AS text FROM Footnotes WHERE suratNum = ? AND verseNum = ? ORDER BY id');
  const notes = {};
  for (const key of NOTE_KEYS) {
    const [s, a] = key.split(':').map(Number);
    const rows = stmt.all(s, a).map((r) => (typeof r.text === 'string' ? r.text.trim() : '')).filter(Boolean);
    if (!rows.length) throw new Error(`No Hevi footnote for ${key}`);
    notes[key] = rows.join('\n\n');
  }
  db.close();
  return notes;
}

const notes = {
  meta: { ...hevi.meta, id: 'ckb.hevi-notes', title: 'تێبینییەکانی هێڤی', source: 'Hevi database (Hevi.db), table Footnotes, column footnoteText', kind: 'commentary' },
  notes: heviNotes(),
};

await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'ckb.hevi-notes.json'), JSON.stringify(notes, null, 2) + '\n', 'utf8');
await writeFile(join(OUT, 'ar.simple.json'), JSON.stringify(simple, null, 2) + '\n', 'utf8');
await writeFile(join(OUT, 'ckb.hevi.json'), JSON.stringify(hevi, null, 2) + '\n', 'utf8');
await writeFile(join(OUT, 'ar.muyassar.json'), JSON.stringify(muyassar, null, 2) + '\n', 'utf8');
console.log(`Wrote ${keys.length} verses to ckb.hevi.json, ar.muyassar.json and ar.simple.json, and ${NOTE_KEYS.length} Hevi note(s) to ckb.hevi-notes.json, in ${OUT}`);

#!/usr/bin/env node
/**
 * Independently cross-checks the bundled Quran data against two other public
 * sources:
 *   - Quran.com API v4 (text_uthmani)               -> Arabic
 *   - AlQuran.cloud API (quran-uthmani, en.pickthall) -> Arabic + Pickthall
 *
 * Arabic is compared twice: (1) letters only (all harakat, Quranic annotation
 * marks and pause marks removed) which must match exactly, and (2) full text,
 * where differences are reported as informational because sources encode some
 * optional marks (e.g. small high meem, pause marks) differently.
 *
 * Usage:  npm run quran:verify
 */
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'src', 'content', 'quran', 'data');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'jonah-in-the-darkness verify' } });
      if (res.ok) return await res.json();
      if (res.status === 404) throw new Error(`404 ${url}`);
    } catch (err) {
      if (i === tries - 1) throw err;
    }
    await sleep(600 * (i + 1));
  }
  throw new Error(`Failed ${url}`);
}

/** Removes harakat, Quranic annotation signs, tatweel, pause marks and normalises letter variants. */
export function lettersOnly(s) {
  return s
    .normalize('NFC')
    // Standalone hamza is encoded either as U+0621 or as tatweel + hamza above (Tanzil 1.1).
    // NFC may reorder harakat, superscript alef or optional recitation marks (e.g. the small
    // low meem U+06ED that some editions add for iqlab) between the tatweel and the hamza above.
    .replace(/\u0640([\u064B-\u065F\u0670\u06D6-\u06ED]*)\u0654/g, '\u0621$1')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g, '')
    .replace(/\u0671/g, '\u0627') // alef wasla -> alef
    .replace(/[\u06DE\u06E9]/g, '') // rub-el-hizb and sajdah signs
    .replace(/\s+/g, ' ')
    .trim();
}

const normEn = (s) => s.replace(/\s+/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim();

async function main() {
  const ar = JSON.parse(await readFile(join(DATA, 'quran-uthmani.json'), 'utf8'));
  const en = JSON.parse(await readFile(join(DATA, 'en.pickthall.json'), 'utf8'));
  const keys = Object.keys(ar.verses);

  let lettersFail = 0;
  let fullDiff = 0;
  let enFail = 0;
  const report = [];

  for (const key of keys) {
    const ours = ar.verses[key];
    const [qc, aq] = await Promise.all([
      getJson(`https://api.quran.com/api/v4/verses/by_key/${key}?fields=text_uthmani`),
      getJson(`https://api.alquran.cloud/v1/ayah/${key}/editions/quran-uthmani,en.pickthall`),
    ]);
    const quranCom = qc.verse.text_uthmani;
    const aqAr = aq.data.find((e) => e.edition.identifier === 'quran-uthmani').text;
    const aqEn = aq.data.find((e) => e.edition.identifier === 'en.pickthall').text;

    const oursL = lettersOnly(ours);
    // AlQuran.cloud prefixes the first verse of a surah with the basmala; none of our ranges start at verse 1.
    for (const [name, other] of [['quran.com', quranCom], ['alquran.cloud', aqAr]]) {
      if (lettersOnly(other) !== oursL) {
        lettersFail++;
        report.push(`LETTER MISMATCH ${key} vs ${name}\n  ours:  ${oursL}\n  other: ${lettersOnly(other)}`);
      } else if (other.normalize('NFC') !== ours.normalize('NFC')) {
        fullDiff++;
      }
    }
    if (normEn(aqEn) !== normEn(en.verses[key])) {
      enFail++;
      report.push(`TRANSLATION MISMATCH ${key}\n  ours:  ${en.verses[key]}\n  other: ${aqEn}`);
    }
    await sleep(120);
  }

  // The Simple-script copy of 21:87 (the supplication) against AlQuran.cloud's Tanzil Simple edition.
  const simple = JSON.parse(await readFile(join(DATA, 'quran-simple.json'), 'utf8'));
  let simpleFail = 0;
  for (const key of Object.keys(simple.verses)) {
    const aq = await getJson(`https://api.alquran.cloud/v1/ayah/${key}/quran-simple`);
    if (lettersOnly(aq.data.text) !== lettersOnly(simple.verses[key])) {
      simpleFail++;
      report.push(`SIMPLE LETTER MISMATCH ${key}\n  ours:  ${lettersOnly(simple.verses[key])}\n  other: ${lettersOnly(aq.data.text)}`);
    }
  }
  lettersFail += simpleFail;
  console.log(`Simple-script verses checked: ${Object.keys(simple.verses).length}, letter-level mismatches: ${simpleFail}`);

  console.log(report.join('\n'));
  console.log(`\nChecked ${keys.length} verses.`);
  console.log(`Arabic letter-level mismatches: ${lettersFail}`);
  console.log(`Arabic verses differing only in optional marks/encoding (informational): ${fullDiff}`);
  console.log(`Pickthall translation mismatches vs AlQuran.cloud: ${enFail}`);
  if (lettersFail || enFail) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

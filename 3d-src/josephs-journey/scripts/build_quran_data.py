#!/usr/bin/env python3
"""
Builds src/content/quran/*.ts from the saved sources in scripts/quran-source/,
after cross-verifying three copies of the Arabic text and three digital copies
of the translation, and checking the translation against two scans of the
printed 1930 edition.

Sources (fetched 2026-10-09):
  tanzil-uthmani.txt         : extract (12:4-101) of the Tanzil Quran Text (Uthmani, v1.1)
                               downloaded from https://tanzil.net/download (the bundled
                               text), with its copyright block reproduced verbatim
  tanzil-en.pickthall.txt    : extract of https://tanzil.net/trans/en.pickthall
                               (the bundled translation)
  aq_12.json                 : https://api.alquran.cloud/v1/surah/12/editions/quran-uthmani,en.pickthall,quran-simple
                               (a second copy of the Tanzil text and of Pickthall)
  qc_12.json                 : https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=12
                               (King Fahd Complex Uthmani text, an independent digitisation)
  qct_12.json                : https://api.quran.com/api/v4/quran/translations/19?chapter_number=12
                               (Pickthall, a third digital copy)
  pickthall-1930-scan-a.txt  : OCR of Surah XII from https://archive.org/details/dli.ministry.16944
  pickthall-1930-scan-b.txt  : OCR of Surah XII from https://archive.org/details/MN40248ucmf_9
                               (two scans of M. M. Pickthall, "The Meaning of the Glorious
                               Koran", 1930)

Verification:
  1. Arabic: the three texts are reduced to their consonantal skeleton (diacritics,
     Quranic annotation marks and letter-form variants removed) and compared verse
     by verse. Any mismatch aborts the build.
  2. Translation: the three digital Pickthall copies must match (whitespace/quotes
     normalised).
  3. The three digital copies share three typographical errors (listed in
     CORRECTIONS). Each correction is applied only if the faulty text is present in
     the digital copy AND the corrected wording is found in BOTH scans of the 1930
     printed edition. Other differences between the digital text and the 1930
     printing are later revisions of the translation (e.g. "Lo!" added, "faulty"
     for "sinful"); they are kept as published digitally and are not mixed.
  4. The Basmala is never part of a bundled verse (the range starts at ayah 4).

Usage:  python3 -I scripts/build_quran_data.py
"""
import json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'quran-source')
OUT = os.path.join(HERE, '..', 'src', 'content', 'quran')

# Surah Yusuf, the passage named in the brief.
RANGES = [(12, 4, 101)]

# Typographical errors shared by the digital copies, corrected to the wording of the
# printed 1930 edition. key -> (faulty text, corrected text, explanation)
CORRECTIONS = {
    '12:13': ('I fear less the wolf', 'I fear lest the wolf',
              'digital copies read "less"; the 1930 printing reads "lest"'),
    '12:22': ('And And when he reached', 'And when he reached',
              'digital copies repeat "And"; the 1930 printing has it once'),
    '12:31': ('This is no a human being. This is not other than',
              'This is not a human being. This is no other than',
              'digital copies swap "no" and "not"; the 1930 printing reads "This is not a human being. This is no other than"'),
}


def load(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return json.load(f)


def load_tanzil(name):
    verses, notice = {}, []
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        for raw in f.read().split('\n'):
            line = raw.replace('﻿', '')
            if line.startswith('#'):
                notice.append(line)
                continue
            parts = line.split('|', 2)
            if len(parts) == 3 and parts[0].isdigit() and parts[1].isdigit():
                verses[f'{int(parts[0])}:{int(parts[1])}'] = parts[2].strip()
    return verses, notice


def skeleton(t):
    # Orthographic variant: a long ā written as alif maqṣūra carrying a dagger alif
    # inside a word (e.g. يَٰصَىٰحِبَىِ in the alquran.cloud copy) versus the dagger
    # alif alone (يَٰصَٰحِبَىِ in Tanzil and quran.com). Same word; only the seat differs.
    t = re.sub('ىٰ(?=[ء-ي])', 'ٰ', t)
    out = []
    for ch in t:
        if unicodedata.category(ch) in ('Mn', 'Me', 'Cf'):
            continue
        o = ord(ch)
        if 0x06D6 <= o <= 0x06ED or o == 0x0640 or 0x08D3 <= o <= 0x08FF:
            continue
        out.append(ch)
    s = ''.join(out)
    for a, b in {'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ۦ': '', 'ۥ': '',
                 'ؤ': 'و', 'ئ': 'ي', 'ء': '', 'ة': 'ه', 'ک': 'ك'}.items():
        s = s.replace(a, b)
    s = re.sub(r'[^ء-ي]', '', s)
    return s


def norm_en(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    return re.sub(r'\s+', ' ', s).strip()


def scan_words(name):
    """Lower-case word stream of an OCR scan (hyphenated line breaks joined)."""
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        txt = '\n'.join(l for l in f.read().split('\n') if not l.startswith('#'))
    txt = re.sub(r'-\s*\n\s*', '', txt)
    txt = txt.replace('’', "'").replace('‘', "'").lower()
    return ' '.join(re.findall(r"[a-z']+", txt))


def words(s):
    return ' '.join(re.findall(r"[a-z']+", s.replace('’', "'").lower()))


def ts_str(s):
    return json.dumps(s, ensure_ascii=False)


tz_ar, tz_notice = load_tanzil('tanzil-uthmani.txt')
tz_en, _ = load_tanzil('tanzil-en.pickthall.txt')
scans = [scan_words('pickthall-1930-scan-a.txt'), scan_words('pickthall-1930-scan-b.txt')]

arabic, english = {}, {}
applied = {}
for surah, a, b in RANGES:
    if a == 1:
        sys.exit('A range starting at ayah 1 needs Basmala handling')
    aq = load(f'aq_{surah}.json')['data']
    assert aq[0]['edition']['identifier'] == 'quran-uthmani'
    assert aq[1]['edition']['identifier'] == 'en.pickthall'
    uth = {x['numberInSurah']: x['text'] for x in aq[0]['ayahs']}
    pk = {x['numberInSurah']: x['text'] for x in aq[1]['ayahs']}
    qc = {int(v['verse_key'].split(':')[1]): v['text_uthmani'] for v in load(f'qc_{surah}.json')['verses']}
    qct_list = load(f'qct_{surah}.json')['translations']
    if len(qct_list) != len(qc):
        sys.exit(f'quran.com translation count mismatch in surah {surah}')
    qct = {i + 1: t['text'] for i, t in enumerate(qct_list)}
    for n in range(a, b + 1):
        key = f'{surah}:{n}'
        t = tz_ar.get(key)
        if not t:
            sys.exit(f'Missing Tanzil Arabic for {key}')
        sk = skeleton(t)
        if sk != skeleton(uth[n]):
            sys.exit(f'Arabic mismatch (tanzil.net vs alquran.cloud) at {key}')
        if sk != skeleton(qc[n]):
            sys.exit(f'Arabic mismatch (tanzil.net vs quran.com) at {key}')
        e = tz_en.get(key)
        if not e:
            sys.exit(f'Missing Tanzil translation for {key}')
        if norm_en(e) != norm_en(pk[n]) or norm_en(e) != norm_en(qct[n]):
            sys.exit(f'Translation mismatch at {key}')
        if key in CORRECTIONS:
            bad, good, why = CORRECTIONS[key]
            if bad not in e:
                sys.exit(f'Correction for {key}: faulty text not found in the digital copy')
            for i, sc in enumerate(scans):
                if words(good) not in sc:
                    sys.exit(f'Correction for {key}: corrected wording not found in 1930 scan {"ab"[i]}')
            e = e.replace(bad, good)
            applied[key] = (bad, good, why)
        arabic[key] = t
        english[key] = e

if set(applied) != set(CORRECTIONS):
    sys.exit('Not every listed correction was applied')

notice = '\n'.join(l[1:].rstrip()[1:] if l.startswith('# ') else l[1:].rstrip() for l in tz_notice
                   if not l.startswith('#===') and l.strip('# ') != '')
start = notice.find('Tanzil Quran Text')
end = notice.find('Please check updates at:')
if start < 0 or end < 0:
    sys.exit('Tanzil copyright block not found')
end = notice.find('\n', end)
TANZIL_NOTICE = notice[start:end if end > 0 else None].strip()

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'arabic.ts'), 'w', encoding='utf-8') as f:
    f.write('/*\n * AUTO-GENERATED by scripts/build_quran_data.py — DO NOT EDIT BY HAND.\n *\n')
    f.write(' * Arabic text: Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net, copied\n')
    f.write(' * verbatim and cross-verified against a second copy (api.alquran.cloud) and the\n')
    f.write(' * King Fahd Complex Uthmani text (api.quran.com).\n *\n')
    for line in TANZIL_NOTICE.split('\n'):
        f.write((' * ' + line).rstrip() + '\n')
    f.write(' */\n\n')
    f.write('export const TANZIL_NOTICE = ' + ts_str(TANZIL_NOTICE) + ';\n\n')
    f.write('/** Verse key "surah:ayah" → Arabic (Uthmani script, verbatim). */\n')
    f.write('export const QURAN_ARABIC: Readonly<Record<string, string>> = {\n')
    for k, v in arabic.items():
        f.write(f'  {ts_str(k)}: {ts_str(v)},\n')
    f.write('};\n')
with open(os.path.join(OUT, 'translation-en-pickthall.ts'), 'w', encoding='utf-8') as f:
    f.write('/*\n * AUTO-GENERATED by scripts/build_quran_data.py — DO NOT EDIT BY HAND.\n *\n')
    f.write(' * Translation: Mohammed Marmaduke Pickthall, "The Meaning of the Glorious Koran" (1930).\n')
    f.write(' * Public domain (author died 1936; first published 1930). Digital text from the\n')
    f.write(' * Tanzil translation collection (tanzil.net), cross-checked verbatim against the\n')
    f.write(' * copies published by api.alquran.cloud and quran.com (translation id 19).\n')
    f.write(' * Three typographical errors shared by those copies are corrected to the wording\n')
    f.write(' * of the printed 1930 edition (see TRANSLATION_CORRECTIONS).\n */\n\n')
    f.write("import type { TranslationCorrection, TranslationSource } from './types';\n\n")
    f.write('export const PICKTHALL: TranslationSource = {\n')
    f.write("  id: 'en-pickthall',\n  lang: 'en',\n")
    f.write("  name: 'The Meaning of the Glorious Koran',\n  translator: 'Mohammed Marmaduke Pickthall',\n  year: 1930,\n")
    f.write("  license: 'Public domain',\n  sourceUrl: 'https://tanzil.net/trans/en.pickthall',\n")
    f.write('  verses: {\n')
    for k, v in english.items():
        f.write(f'    {ts_str(k)}: {ts_str(v)},\n')
    f.write('  },\n};\n\n')
    f.write('/** Digitisation errors corrected against two scans of the printed 1930 edition. */\n')
    f.write('export const TRANSLATION_CORRECTIONS: readonly TranslationCorrection[] = [\n')
    for k, (bad, good, why) in applied.items():
        f.write(f'  {{ key: {ts_str(k)}, digital: {ts_str(bad)}, corrected: {ts_str(good)}, note: {ts_str(why)} }},\n')
    f.write('];\n')
print(f'OK: {len(arabic)} verses verified (Arabic: 3 copies; translation: 3 digital copies + 2 scans of the 1930 printing), '
      f'{len(applied)} corrections applied, written to {os.path.relpath(OUT)}')

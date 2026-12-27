#!/usr/bin/env python3
"""
Builds src/content/quran/*.ts from the saved sources in scripts/quran-source/,
after cross-verifying three copies of the Arabic text and three copies of the
translation.

Sources (fetched 2026-10-09):
  tanzil-uthmani-extract.xml      : verbatim extract (suras 17 and 53, with the copyright
                                    block) of the Tanzil Quran Text (Uthmani, v1.1) XML
                                    download from https://tanzil.net/download — the bundled
                                    text. In the XML the Basmala that opens a sura is a
                                    separate "bismillah" attribute, so verse 17:1 is taken
                                    exactly as published, without it.
  tanzil-en.pickthall-extract.txt : verbatim extract of https://tanzil.net/trans/en.pickthall
                                    (the bundled translation) with its source footer
  aq_<s>.json   : https://api.alquran.cloud/v1/surah/<s>/editions/quran-uthmani,en.pickthall,quran-simple
                  (a second copy of the Tanzil text and of Pickthall; this API prefixes the
                  Basmala to ayah 1, which is removed before comparing)
  qc_<s>.json   : https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=<s>
                  (King Fahd Complex Uthmani text, an independent digitisation)
  qct_<s>.json  : https://api.quran.com/api/v4/quran/translations/19?chapter_number=<s>
                  (Pickthall, an independent copy)

Verification:
  1. Arabic: the three texts are reduced to their consonantal skeleton (diacritics,
     Quranic annotation marks and letter-form variants removed) and compared verse
     by verse. Any mismatch aborts the build.
  2. Translation: all three Pickthall copies must match (whitespace/quotes normalised).
  3. The Basmala is never part of a bundled verse; the Basmala that opens Surat
     al-Isra is exported separately (verbatim from the Tanzil XML) for display as
     the sura's heading.

Usage:  python3 -I scripts/build_quran_data.py
"""
import json, os, re, sys, unicodedata
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'quran-source')
OUT = os.path.join(HERE, '..', 'src', 'content', 'quran')

# The verse of the Night Journey, then verses that commentators and hadith connect with it.
RANGES = [(17, 1, 1), (17, 60, 60), (53, 13, 18)]

def load(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return json.load(f)

def skeleton(t):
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

def ts_str(s):
    return json.dumps(s, ensure_ascii=False)

# --- Tanzil Arabic (XML) -------------------------------------------------------
xml_path = os.path.join(SRC, 'tanzil-uthmani-extract.xml')
raw_xml = open(xml_path, encoding='utf-8').read()
m = re.search(r'<!--(.*?)-->', raw_xml, re.S)
if not m:
    sys.exit('Tanzil copyright block not found')
notice_lines = []
for l in m.group(1).split('\n'):
    l = l.rstrip()
    if l.startswith('#===') or l.strip('# ') == '':
        continue
    notice_lines.append(l[3:] if l.startswith('#  ') else l.lstrip('#').lstrip())
notice = '\n'.join(notice_lines)
start = notice.find('Tanzil Quran Text')
end = notice.find('Please check updates at:')
if start < 0 or end < 0:
    sys.exit('Tanzil copyright block incomplete')
end = notice.find('\n', end)
TANZIL_NOTICE = notice[start:end if end > 0 else None].strip()

root = ET.fromstring(raw_xml)
tz_ar, bismillah = {}, {}
for sura in root.findall('sura'):
    s = int(sura.get('index'))
    for aya in sura.findall('aya'):
        tz_ar[f'{s}:{int(aya.get("index"))}'] = aya.get('text')
        if aya.get('bismillah'):
            bismillah[s] = aya.get('bismillah')

# --- Tanzil translation ----------------------------------------------------------
tz_en = {}
with open(os.path.join(SRC, 'tanzil-en.pickthall-extract.txt'), encoding='utf-8') as f:
    for line in f.read().split('\n'):
        parts = line.replace('﻿', '').split('|', 2)
        if len(parts) == 3 and parts[0].isdigit() and parts[1].isdigit():
            tz_en[f'{int(parts[0])}:{int(parts[1])}'] = parts[2].strip()

BASMALA_SKELETON = skeleton('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ')

arabic, english = {}, {}
for surah, a, b in RANGES:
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
        if sk.startswith(BASMALA_SKELETON):
            sys.exit(f'Bundled verse {key} must not contain the Basmala')
        other = skeleton(uth[n])
        if n == 1 and other.startswith(BASMALA_SKELETON):
            other = other[len(BASMALA_SKELETON):]  # alquran.cloud prefixes the Basmala to ayah 1
        if sk != other:
            sys.exit(f'Arabic mismatch (tanzil.net vs alquran.cloud) at {key}')
        if sk != skeleton(qc[n]):
            sys.exit(f'Arabic mismatch (tanzil.net vs quran.com) at {key}')
        e = tz_en.get(key)
        if not e:
            sys.exit(f'Missing Tanzil translation for {key}')
        if norm_en(e) != norm_en(pk[n]) or norm_en(e) != norm_en(qct[n]):
            sys.exit(f'Translation mismatch at {key}')
        arabic[key] = t
        english[key] = e

if skeleton(bismillah.get(17, '')) != BASMALA_SKELETON:
    sys.exit('Basmala of Surat al-Isra not found in the Tanzil XML')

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
    f.write('/**\n * The Basmala that opens Surat al-Isra (sura 17), verbatim from the Tanzil XML\n')
    f.write(' * "bismillah" attribute. It is shown as the sura heading; it is not part of verse 17:1.\n */\n')
    f.write('export const BASMALA_17 = ' + ts_str(bismillah[17]) + ';\n\n')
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
    f.write(' * copies published by api.alquran.cloud and quran.com (translation id 19).\n */\n\n')
    f.write("import type { TranslationSource } from './types';\n\n")
    f.write('export const PICKTHALL: TranslationSource = {\n')
    f.write("  id: 'en-pickthall',\n  lang: 'en',\n")
    f.write("  name: 'The Meaning of the Glorious Koran',\n  translator: 'Mohammed Marmaduke Pickthall',\n  year: 1930,\n")
    f.write("  license: 'Public domain',\n  sourceUrl: 'https://tanzil.net/trans/en.pickthall',\n")
    f.write('  verses: {\n')
    for k, v in english.items():
        f.write(f'    {ts_str(k)}: {ts_str(v)},\n')
    f.write('  },\n};\n')
print(f'OK: {len(arabic)} verses verified against three sources and written to {os.path.relpath(OUT)}')

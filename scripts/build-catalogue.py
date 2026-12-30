#!/usr/bin/env python3
"""Builds /catalogue/: every feature of the app, one by one, with pictures. See CATALOGUE.md.

    python3 scripts/build-catalogue.py                    the page, from what is already here
    python3 scripts/build-catalogue.py --app <folder>     first takes the wording again from the app's project
    python3 scripts/build-catalogue.py --shots <folder>   first makes the pictures again from PNG screenshots

What the page lists is in scripts/catalogue/content.py; the few texts that are not the app's own are in
scripts/catalogue/own.json. Nothing is written if a feature lacks its wording, or if a step of the app's guide is
neither listed nor left out on purpose.
"""
import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts' / 'catalogue'))
import content  # noqa: E402

OUT = ROOT / 'catalogue'
SRC = ROOT / 'scripts' / 'catalogue'
VERSION = '20261231b'
LANGS = 'ckb kmr sdh ku en ar tr fa ur syr syc he de fr es sv ru hi bn ms zh-Hans ja'.split()
FULL, THUMB = 828, 414          # widths in pixels; a picture is shown 200 points wide


# The page's own labels that the app already has a word for.
SHARED = {
    'search': 'search', 'close': 'close', 'previous': 'previous', 'next': 'next',
    'contents': 'tutorialAstronomyContentsTitle', 'options': 'tutorialAyatsMenuTitle',
    'picture': 'tutorialPtrMapLayerPicturesTitle', 'textSize': 'tutorialSetFontSizeTitle',
    'textBigger': 'macTextBigger', 'textSmaller': 'macTextSmaller', 'textNormal': 'macSizeNormal',
}


# ---------- wording ----------

def app_strings(app, lang):
    path = next(Path(app).rglob(f'{lang}.lproj/Localizable.strings'))
    pairs = re.findall(r'^\s*"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;', path.read_text('utf8'), re.M | re.S)
    esc = {'n': '\n', 't': '\t', '"': '"', '\\': '\\'}
    return {k: re.sub(r'\\(.)', lambda m: esc.get(m[1], m[1]), v) for k, v in pairs}


def keys_of(spec):
    """The key of a feature's title and the key of its text (None for none)."""
    if ':' in spec:
        title, body = spec.split(':', 1)
        return title, None if body == '-' else (body + 'Text' if body.startswith('@') else body)
    if spec.startswith('@'):
        return spec, spec + 'Text'
    if spec == 'ayahFootnote':
        return 'tutorialFootnoteNoteTitle', 'tutorialFootnoteNoteBody'
    return f'tutorial{spec}Title', f'tutorial{spec}Body'


def tidy(text):
    """A label of the app, as a heading: without its value or its last colon."""
    text = re.sub(r'\s*[:：]?\s*%(\d\$)?@\s*[%٪]?\s*$', '', text.strip())
    return re.sub(r'\s*[:：]\s*$', '', text)


def used_keys():
    keys = set()
    for _, name, features in content.CHAPTERS:
        keys.add(keys_of(name)[0])
        for f in features:
            for spec in [f['text'], *f['options']]:
                keys.update(k for k in keys_of(spec) if k)
    return keys


def take_wording(app):
    """The app's own strings that the page uses, one file a language."""
    wanted = {k for k in used_keys() if not k.startswith('@')} | set(SHARED.values())
    (SRC / 'app').mkdir(exist_ok=True)
    for lang in LANGS:
        table = app_strings(app, lang)
        picked = {k: tidy(table[k]) for k in sorted(wanted) if k in table}
        (SRC / 'app' / f'{lang}.json').write_text(json.dumps(picked, ensure_ascii=False, indent=0) + '\n', 'utf8')
    steps = re.findall(r'"tutorial(\w+?)Title"', next(Path(app).rglob('TutorialCatalog.swift')).read_text('utf8'))
    (SRC / 'app' / 'steps.json').write_text(json.dumps(sorted(set(steps)), indent=0) + '\n', 'utf8')


def wording(lang):
    app = json.loads((SRC / 'app' / f'{lang}.json').read_text('utf8'))
    app.update({'@' + name: app[key] for name, key in SHARED.items() if key in app})
    own = {'@' + k: v[lang] for k, v in json.loads((SRC / 'own.json').read_text('utf8')).items() if lang in v}
    back = {'kmr': 'ckb', 'sdh': 'ckb', 'ckb': None}.get(lang, None if lang == 'en' else 'en')   # as /i18n.js does
    return {**(wording(back) if back else {}), **app, **own}


# ---------- pictures ----------

def make_pictures(shots):
    names = {p for _, _, fs in content.CHAPTERS for f in fs for p in f['pics']}
    for folder, width, quality in (('images', FULL, 80), ('thumbs', THUMB, 74)):
        (OUT / folder).mkdir(parents=True, exist_ok=True)
        for name in sorted(names):
            png, webp = Path(shots) / f'{name}.png', OUT / folder / f'{name}.webp'
            if png.exists() and (not webp.exists() or webp.stat().st_mtime < png.stat().st_mtime):
                w, h = (int.from_bytes(png.read_bytes()[i:i + 4], 'big') for i in (16, 20))
                subprocess.run(['cwebp', '-quiet', '-q', str(quality), '-resize', str(width * 2 if w > h else width), '0', str(png), '-o', str(webp)], check=True)


def size(name):
    from struct import unpack
    data = (OUT / 'thumbs' / f'{name}.webp').read_bytes()[:40]
    if data[12:16] == b'VP8 ':
        w, h = unpack('<HH', data[26:30])
        return w & 0x3FFF, h & 0x3FFF
    if data[12:16] == b'VP8L':
        b = unpack('<I', data[21:25])[0]
        return (b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1
    return 1 + int.from_bytes(data[24:27], 'little'), 1 + int.from_bytes(data[27:30], 'little')


# ---------- the page ----------

ARABIC = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def build():
    say = wording('ckb')
    missing = sorted(k for k in used_keys() if k not in say)
    listed = {keys_of(s)[0] for _, _, fs in content.CHAPTERS for f in fs for s in [f['text'], *f['options']]}
    bodies = {keys_of(s)[1] for _, _, fs in content.CHAPTERS for f in fs for s in [f['text'], *f['options']]}
    left = set(content.LEFT_OUT.split())
    steps = json.loads((SRC / 'app' / 'steps.json').read_text('utf8'))
    unlisted = [s for s in steps if f'tutorial{s}Title' not in listed and f'tutorial{s}Body' not in bodies and s not in left]
    no_pic = sorted({p for _, _, fs in content.CHAPTERS for f in fs for p in f['pics'] if not (OUT / 'thumbs' / f'{p}.webp').exists()})
    problems = [f'no wording: {k}' for k in missing] + [f'not on the page: {s}' for s in unlisted] + [f'no picture: {p}' for p in no_pic]
    return problems, say


def tag(name, key, say, cls='', inner=None):
    c = f' class="{cls}"' if cls else ''
    return f'<{name}{c} data-k="{html.escape(key)}">{html.escape(say[key])}</{name}>'


def page(say):
    n, chapters, contents = 0, [], []
    for cid, name, features in content.CHAPTERS:
        title = keys_of(name)[0]
        items = []
        first = n + 1
        for f in features:
            n += 1
            t, b = keys_of(f['text'])
            pics = ''.join(
                f'<a class="shot{" shot--wide" if size(p)[0] > size(p)[1] else ""}" href="/catalogue/images/{p}.webp">'
                f'<img src="/catalogue/thumbs/{p}.webp" width="{size(p)[0]}" height="{size(p)[1]}" loading="lazy" decoding="async" alt="{html.escape(say[t])}" data-alt="{html.escape(t)}"></a>'
                for p in f['pics'])
            body = tag('p', b, say) if b else ''
            opts = ''
            if f['options']:
                rows = []
                for o in f['options']:
                    ot, ob = keys_of(o)
                    rows.append('<li>' + tag('b', ot, say) + (' ' + tag('span', ob, say) if ob else '') + '</li>')
                count = str(len(rows)).translate(ARABIC)
                opts = (f'<details class="opts"><summary><span data-k="@options">{html.escape(say["@options"])}</span> '
                        f'<span class="num" data-n="{len(rows)}">{count}</span></summary><ul>{"".join(rows)}</ul></details>')
            items.append(
                f'<li class="f{"" if pics else " f--bare"}" id="f{n}"><div class="f__text"><h3><span class="num" data-n="{n}">{str(n).translate(ARABIC)}</span> '
                f'{tag("span", t, say)}</h3>{body}{opts}</div>'
                + (f'<div class="f__pics">{pics}</div>' if pics else '') + '</li>')
        chapters.append(f'<section class="chapter" id="{cid}"><h2 class="group" data-k="{title}">{html.escape(say[title])}</h2>\n<ol class="fs-list" start="{first}">\n' + '\n'.join(items) + '\n</ol></section>')
        contents.append(f'<li><a href="#{cid}">{tag("span", title, say)} <span class="num" data-n="{len(features)}">{str(len(features)).translate(ARABIC)}</span></a></li>')
    template = (SRC / 'page.html').read_text('utf8')
    values = {'version': VERSION, 'chapters': '\n'.join(chapters), 'contents': ''.join(contents),
              'count': str(n).translate(ARABIC), 'n': str(n), 'i18n': re.search(r"VERSION = '(\w+)'", (ROOT / 'i18n.js').read_text('utf8'))[1]}
    out = re.sub(r'\{\{(\w+)\}\}', lambda m: values[m[1]], template)
    return re.sub(r'\{\{@(\w+)\}\}', lambda m: html.escape(say['@' + m[1]].replace('{n}', values['count'])), out), n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--app')
    ap.add_argument('--shots')
    ap.add_argument('--draft', action='store_true', help='build even with problems, leaving them out')
    a = ap.parse_args()
    OUT.mkdir(exist_ok=True)
    if a.app:
        take_wording(a.app)
    if a.shots:
        make_pictures(a.shots)
    problems, say = build()
    for lang in LANGS:
        table = wording(lang)
        problems += [f'no wording in {lang}: {k}' for k in used_keys() | {'@' + k for k in json.loads((SRC / 'own.json').read_text('utf8'))} if k not in table]
    if problems:
        print('\n'.join(problems))
        if not a.draft:
            sys.exit(f'{len(problems)} problems; nothing written')
        for _, _, fs in content.CHAPTERS:
            for f in fs:
                f['pics'] = [p for p in f['pics'] if (OUT / 'thumbs' / f'{p}.webp').exists()]
        for k in used_keys():
            say.setdefault(k, k)
    text, n = page(say)
    (OUT / 'index.html').write_text(text, 'utf8')
    (OUT / 'i18n').mkdir(exist_ok=True)
    for lang in LANGS:
        table = {k: v for k, v in wording(lang).items()}
        (OUT / 'i18n' / f'{lang}.json').write_text(json.dumps(table, ensure_ascii=False, separators=(',', ':')) + '\n', 'utf8')
    print(f'{n} features in {len(content.CHAPTERS)} chapters')


if __name__ == '__main__':
    main()

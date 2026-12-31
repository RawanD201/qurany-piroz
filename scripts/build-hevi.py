#!/usr/bin/env python3
"""Export «فەرهەنگی هێڤی» (the Hevi etymological dictionary) to the site's /hevi/ section.

    python3 scripts/build-hevi.py                 # from the book folder in ~/Documents (iCloud)
    python3 scripts/build-hevi.py --sources DIR   # DIR = a copy of the book's hidden «.سەرچاوەکان» folder
    python3 scripts/build-hevi.py --delivered     # read each volume from hevi/delivered_v<n>.html instead of the book files

Run it again whenever new roots are delivered (see HEVI.md). The books are not published as books: every
root becomes its own web article, built from the finished text the dictionary's builder put in the
volumes (so the article says exactly what the book says, including edits made in the book's page editor).
It writes, under hevi/:

    <root>/index.html    one article per root: its meanings, the Qur'an box, the sections, the quotations
                         with their Kurdish meanings, the pictures, and the sources as numbered notes; the
                         «وتاری «…»» pointers become links to the other articles
    data/roots.json      one row per root for the search page: number, root, letter, volume, gloss,
                         section headings, Qur'anic word forms, Qur'an count; plus the volumes and letters
    data/text-<n>.json   the plain text of every root of volume n, for the full-text search

hevi/index.html (the search page) and hevi/assets/ are written by hand and are not touched. Pages this
script wrote before for roots that are gone, and the old per-volume copies (v<n>/), are removed.
"""
import argparse, glob, html, json, os, re, shutil, sys, time, unicodedata, urllib.parse

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, 'hevi')
BOOK = '/Users/alandkawaali/Documents/AI and Books/My Books/Religious Ones/Redesigned/فەرهەنگی هێڤی'
KU = '٠١٢٣٤٥٦٧٨٩'
GENERATOR = 'scripts/build-hevi.py'


def ku(n):
    return ''.join(KU[int(c)] for c in str(n))


def read(path):
    """The book folder is in iCloud: a file evicted to the cloud can fail to read for a moment."""
    for k in range(12):
        try:
            with open(path, encoding='utf-8') as f:
                return f.read()
        except OSError:
            time.sleep(2 + k)
    sys.exit(f'cannot read {path}')


def write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(data)
    os.replace(tmp, path)


def strip_tags(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def href(root):
    return '/hevi/' + urllib.parse.quote(unicodedata.normalize('NFC', root)) + '/'


# ---------------------------------------------------------------- no mark before «و»

# The site's Kurdish has no mark before the conjunction «و»: a comma there goes, and after a mark that must stay
# (؛ … ؟ !) the sentence goes on with «هەروەها». The books may still have some, so the pages and the search
# data are put right here. Arabic quotations keep theirs. These read better in words of their own:
WAW = [
    ('بە دەستبردنە بۆی … و جاری وایە بە زاڵبوونە', 'بە دەستبردنە بۆی … جاری وایشە بە زاڵبوونە'),
    ('بە واتای توانا بەکار دێت … و جارێکیش', 'بە واتای توانا بەکار دێت … جارێکیش'),
    ('بکەن: دەججال و ... و ', 'بکەن: دەججال … هەروەها '),
    ('گوتی: تۆ گەمژەیت! و جێی هێشتم', 'گوتی: تۆ گەمژەیت! پاشان جێی هێشتم'),
    ('بۆ یووسف! و چاوەکانی لە خەفەتدا', 'بۆ یووسف! چاوەکانیشی لە خەفەتدا'),
    ('تا زۆر بە پاکت ڕابگرین ۝ و زۆر', 'تا زۆر بە پاکت ڕابگرین و زۆر'),
    ('بێزاری؛ و بە واتای کەمیش دێت', 'بێزاری؛ بە واتای کەمیش دێت'),
    ('«فصاعدًا»: و زیاتر', '«فصاعدًا»: بەرەو زیاتر'),
    ('واتە «کە دەیخۆنەوە»؟ و دواتر باسی', 'واتە «کە دەیخۆنەوە»؟ دواتریش باسی'),
]
WAW_MARK = re.compile(r'([،؛…؟!])((?:\s*<sup\b(?:(?!</sup>).)*</sup>)*)(\s+)و(?=\s)')
KURDISH = re.compile('[ڕڵۆێەڤ]')


def waw(s):
    s = s.replace('چیر' 'ۆک', 'چیڕۆک')   # with ڕ, as on the whole site; the books may not have it
    for old, new in WAW:
        s = s.replace(old, new)

    def one(m):
        before = re.sub(r'<[^>]*>', '', s[max(0, m.start() - 300):m.start()])[-22:]
        after = re.sub(r'<[^>]*>', '', s[m.end():m.end() + 300])[:18]
        after = re.sub(r'^([^«»]*)».*', r'\1', after, flags=re.S)  # up to the end of the quotation it is in
        if not KURDISH.search(before + after):  # an Arabic quotation
            return m.group(0)
        mark, note, space = m.group(1), m.group(2), m.group(3)
        return f'{note}{space}و' if mark == '،' else f'{mark}{note}{space}هەروەها'
    return WAW_MARK.sub(one, s)


# ---------------------------------------------------------------- the search data, from the entries

def plain(s):
    """Entry markup -> reading text: drop footnote codes ({R}, {V:2:34}, {N:…}, {K:…}…) and bold marks."""
    s = re.sub(r'\{[^{}]*\}', '', s)
    s = s.replace('**', '')
    return re.sub(r'[ \t]+', ' ', s).strip()


def entry(path):
    gloss, quran, heads, parts = '', None, [], []
    for line in read(path).split('\n'):
        line = line.rstrip()
        if not line:
            continue
        if line.startswith('@gloss:'):
            gloss = plain(line[7:])
        elif line.startswith('@quran:'):
            m = re.match(r'@quran:\s*([٠-٩0-9]+)', line)
            quran = m.group(1) if m else None
        elif line.startswith('@'):
            continue
        elif line.startswith('## '):
            h = plain(line[3:])
            heads.append(h)
            parts.append(h)
        elif line.startswith('!img:'):
            bits = line[5:].split('|')
            if len(bits) > 1:
                parts.append(plain(bits[1]))
        else:
            m = re.match(r'^:([A-Za-z]+)(?:@[^:]+)?:\s?(.*)$', line)
            if m:
                body = m.group(2)
                if m.group(1) == 'N':
                    body = body.split('|')[0]          # :N: quote|citation|footnote -> the quote
                parts.append(plain(body))
            else:
                parts.append(plain(line[2:] if line.startswith('- ') else line))
    return gloss, quran, heads, '\n'.join(p for p in parts if p)


def quran_count(src):
    """«ورد «x» في القرآن ١٥٦ مرة» in the quran-roots source -> Kurdish digits."""
    q = (src.get('quran-roots') or {}).get('text', '')
    m = re.search(r'في القرآن\s+(مرة|مرتين|[٠-٩]+)', q)
    if not m:
        return None
    return {'مرة': '١', 'مرتين': '٢'}.get(m.group(1), m.group(1))


# ---------------------------------------------------------------- the articles, from the volumes

# The rest of the tag may hold «>» inside a quoted value (a heading with <bdi> in it), so the tag ends at the
# first «>» outside quotes; [^>]* stopped inside the value and leaked its tail into every article's text.
TPL = re.compile(r'<template class="flow" data-root="([^"]+)"(?:"[^"]*"|[^">])*>(.*?)</template>', re.S)
NOTE = re.compile(r'<li data-n="(r\d+-\d+)">(.*?)</li>', re.S)
RH = re.compile(r'<div class="rh keep" id="r-(\d+)"><div class="rtl"><h3 class="rt" lang="ar">(.*?)</h3>'
                r'<span class="roots">(.*?)</span></div>(?:<p class="rg">(.*?)</p>)?</div>', re.S)
QBOX = re.compile(r'<div class="qbox[^"]*">.*?</div>', re.S)
FN = re.compile(r'<sup class="fn" data-n="(r\d+-(\d+))">(.*?)</sup>', re.S)
POINTER = re.compile(r'(وتار(?:ەکان)?ی\s*)((?:«[^»<]+»(?:\s*(?:،|و)\s*)?)+)')


def volume_parts(page):
    """{root: (number, letters, gloss html, body html)} and {note id: note html} of one volume."""
    notes = {k: v.strip() for k, v in NOTE.findall(page)}
    roots = {}
    for root, body in TPL.findall(page):
        m = RH.search(body)
        if not m:
            sys.exit(f'no heading block for root {root}')
        letters = re.findall(r'<i>(.*?)</i>', m.group(3))
        roots[html.unescape(root)] = (int(m.group(1)), letters, m.group(4) or '', body[:m.start()] + body[m.end():])
    return roots, notes


PAGE = '''<!DOCTYPE html>
<html lang="ckb" dir="rtl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="generator" content="{generator}">
    <title>{root} — فەرهەنگی ڕیشەناسیی هێڤی</title>
    <meta name="description" content="{desc}">
    <link rel="canonical" href="https://qurany-piroz.com{href}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="«{root}» — فەرهەنگی ڕیشەناسیی هێڤی">
    <meta property="og:description" content="{desc}">
    <meta property="og:url" content="https://qurany-piroz.com{href}">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <script src="/app-icon.js?v=20261126a"></script>
    <link rel="stylesheet" href="/hevi/assets/article.css?v={ver}">
  </head>
  <body>
    <header class="bar">
      <a class="bar__home" href="/"><img class="app-logo" src="/logo.png" alt="" width="32" height="32"><span>قورئانی پیرۆز</span></a>
      <a class="bar__dict" href="/hevi/">فەرهەنگی ڕیشەناسیی هێڤی</a>
      <form action="/hevi/" method="get" role="search"><input name="q" type="search" placeholder="گەڕان لە فەرهەنگدا…" aria-label="گەڕان لە فەرهەنگدا"></form>
    </header>
    <main>
      <nav class="crumbs" aria-label="شوێن"><a href="/hevi/">فەرهەنگی ڕیشەناسیی هێڤی</a><span aria-hidden="true">‹</span><a href="/hevi/?l={letter_q}">پیتی «{letter}»</a><span aria-hidden="true">‹</span><span lang="ar">{root}</span></nav>
      <header class="head">
        <div class="head__top"><h1 lang="ar">{root}</h1><div class="letters" lang="ar" aria-label="پیتەکانی ڕیشە">{letters}</div></div>
        <ul class="meta"><li>ڕیشەی ژمارە {num}</li><li>پیتی «{letter}»</li>{qmeta}</ul>
        <p class="gloss">{gloss}</p>
        {qbox}
      </header>
      {toc}
      <article class="body">
{body}
      </article>
      <section class="notes" aria-labelledby="notes-h">
        <h2 id="notes-h">سەرچاوە و پەراوێزەکان</h2>
        <ol>
{notes}
        </ol>
      </section>
      <p class="source">لە «فەرهەنگی هێڤی»ی ئەلەند کاوە عەلی، بەرگی {vol}.</p>
      <nav class="pn" aria-label="ڕیشەکانی تر">{prev}{next}</nav>
    </main>
    <footer>© قورئانی پیرۆز — پەڕتووکی خودا</footer>
    <script src="/hevi/assets/article.js?v={ver}"></script>
  </body>
</html>
'''


def article(row, part, notes, roots_all, prev, nxt, ver):
    num, letters, gloss, body = part
    if num != row['n']:
        sys.exit(f'root {row["r"]}: number {num} in the book, {row["n"]} in the order')
    m = QBOX.search(body)
    qbox = m.group(0) if m else ''
    if m:
        body = body[:m.start()] + body[m.end():]

    heads = []

    def head(mm):
        heads.append(strip_tags(mm.group(1)))
        return f'<h2 id="s{len(heads)}">{mm.group(1)}</h2>'
    body = re.sub(r'<h4>(.*?)</h4>', head, body, flags=re.S)

    def link_pointers(mm):
        names = re.sub(r'«([^»<]+)»', lambda k: f'«<a href="{href(k.group(1))}" lang="ar">{k.group(1)}</a>»'
                       if k.group(1) in roots_all else k.group(0), mm.group(2))
        return mm.group(1) + names
    body = POINTER.sub(link_pointers, body)

    used, seen = {}, set()

    def note(mm):
        key, n, label = mm.group(1), mm.group(2), mm.group(3)
        used[int(n)] = key
        anchor = '' if n in seen else f' id="fr-{n}"'
        seen.add(n)
        title = html.escape(strip_tags(notes.get(key, '')), quote=True)
        return f'<sup class="fn"><a href="#n-{n}"{anchor} title="{title}">{label}</a></sup>'
    qbox = FN.sub(note, qbox)
    gloss = FN.sub(note, gloss)
    body = FN.sub(note, body)

    def tidy(s):
        """the book's page-breaking hints (keep, keep-whole) mean nothing on the web"""
        return re.sub(r'class="([^"]*)"', lambda k: 'class="%s"' % ' '.join(
            c for c in k.group(1).split() if c not in ('keep', 'keep-whole')), s)
    body, qbox = tidy(body), tidy(qbox)
    body = body.replace('<img ', '<img loading="lazy" decoding="async" ')

    note_rows = []
    for n in sorted(used):
        txt = notes.get(used[n])
        if txt is None:
            continue
        note_rows.append(f'          <li id="n-{n}"><span class="n">{ku(n)}</span><span>{txt} '
                         f'<a class="back" href="#fr-{n}" aria-label="گەڕانەوە بۆ دەقەکە">↩</a></span></li>')
    toc = ''
    if len(heads) > 2:
        toc = '<nav class="toc" aria-label="بەشەکان">' + ''.join(
            f'<a href="#s{i + 1}">{html.escape(h)}</a>' for i, h in enumerate(heads)) + '</nav>'

    def pn(x, cls, label):
        if not x:
            return ''
        return f'<a class="{cls}" href="{href(x["r"])}"><small>{label}</small><b lang="ar">{html.escape(x["r"])}</b></a>'
    desc = strip_tags(gloss)
    if len(desc) > 155:
        desc = desc[:155].rsplit(' ', 1)[0] + '…'
    return PAGE.format(
        generator=GENERATOR, root=html.escape(row['r']), desc=html.escape(desc, quote=True), href=href(row['r']),
        letter=row['l'], letter_q=urllib.parse.quote(row['l']), num=ku(row['n']), vol=ku(row['v']), ver=ver,
        letters=''.join(f'<i>{x}</i>' for x in letters),
        qmeta=f'<li>لە قورئاندا {row["q"]} جار</li>' if row.get('q') else '',
        gloss=gloss, qbox=qbox, toc=toc, body=body.strip(), notes='\n'.join(note_rows),
        prev=pn(prev, 'prev', '→ ڕیشەی پێشوو'), next=pn(nxt, 'next', 'ڕیشەی دواتر ←'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sources', default=os.path.join(BOOK, '.سەرچاوەکان'))
    ap.add_argument('--books', default=BOOK)
    ap.add_argument('--delivered', action='store_true')
    a = ap.parse_args()
    H = os.path.join(a.sources, 'hevi')

    letters = json.loads(read(os.path.join(H, 'letters.json')))
    volumes = json.loads(read(os.path.join(H, 'volumes.json')))
    forms = {}
    for p in sorted(glob.glob(os.path.join(H, 'letter_*.json'))):
        forms.update(json.loads(read(p)).get('forms', {}))

    # Root numbers and volumes exactly as build_hevi.py counts them: written roots only, in letter order.
    rows, texts, vol_i = [], {}, 0
    for L in letters:
        for r in L['roots']:
            ep = os.path.join(H, 'entries', r + '.txt')
            if not os.path.exists(ep):
                continue
            vol = volumes[vol_i]['vol']
            gloss, quran, heads, text = entry(ep)
            gloss, heads, text = waw(gloss), [waw(h) for h in heads], waw(text)
            sp = os.path.join(H, 'src', r + '.json')
            src = json.loads(read(sp)) if os.path.exists(sp) else {}
            n = len(rows) + 1
            rows.append({'n': n, 'r': r, 'l': L['letter'], 'v': vol, 'g': gloss, 'h': heads,
                         'f': forms.get(r) or src.get('forms') or [], 'q': quran or quran_count(src)})
            texts.setdefault(vol, {})[str(n)] = text
            if volumes[vol_i]['last'] == r and vol_i < len(volumes) - 1:
                vol_i += 1

    vols = []
    for v in volumes:
        rs = [x for x in rows if x['v'] == v['vol']]
        if rs:
            vols.append({'n': v['vol'], 'first': rs[0]['r'], 'last': rs[-1]['r'], 'from': rs[0]['n'],
                         'to': rs[-1]['n'], 'roots': len(rs), 'open': v['last'] is None})

    # The finished text of every root, from the volumes.
    parts, notes = {}, {}
    for v in vols:
        n = v['n']
        p = os.path.join(H, f'delivered_v{n}.html') if a.delivered else \
            os.path.join(a.books, f'فەرهەنگی هێڤی - بەرگی {ku(n)}.html')
        r, nt = volume_parts(read(p))
        parts.update(r)
        notes.update(nt)
    missing = [x['r'] for x in rows if x['r'] not in parts]
    if missing:
        sys.exit(f'roots missing from the volumes: {missing[:8]} — rebuild the books first')

    ver = time.strftime('%Y%m%d')
    names = {x['r'] for x in rows}
    slugs = set()
    for i, x in enumerate(rows):
        slug = unicodedata.normalize('NFC', x['r'])
        slugs.add(slug)
        page = article(x, parts[x['r']], notes, names, rows[i - 1] if i else None,
                       rows[i + 1] if i + 1 < len(rows) else None, ver)
        write(os.path.join(OUT, slug, 'index.html'), waw(page))

    # Remove what this script wrote before and no longer writes: articles of roots that are gone,
    # and the per-volume copies of the books (v<n>/) that earlier versions published.
    removed = []
    for d in os.listdir(OUT):
        path = os.path.join(OUT, d)
        if d in ('data', 'assets') or not os.path.isdir(path) or unicodedata.normalize('NFC', d) in slugs:
            continue
        idx = os.path.join(path, 'index.html')
        head = open(idx, encoding='utf-8').read(4000) if os.path.exists(idx) else ''
        if f'content="{GENERATOR}"' in head or (re.fullmatch(r'v\d+', d) and 'id="pages"' in open(idx, encoding='utf-8').read()):
            shutil.rmtree(path)
            removed.append(d)

    used = [L['letter'] for L in letters if any(x['l'] == L['letter'] for x in rows)]
    meta = {'generated': time.strftime('%Y-%m-%d'), 'roots': len(rows), 'letters': used, 'volumes': vols}
    write(os.path.join(OUT, 'data', 'roots.json'),
          json.dumps({'meta': meta, 'roots': rows}, ensure_ascii=False, separators=(',', ':')))
    for vol, t in texts.items():
        write(os.path.join(OUT, 'data', f'text-{vol}.json'), json.dumps(t, ensure_ascii=False, separators=(',', ':')))
    keep = {f'text-{v["n"]}.json' for v in vols}
    for p in glob.glob(os.path.join(OUT, 'data', 'text-*.json')):
        if os.path.basename(p) not in keep:
            os.remove(p)

    print(f'{len(rows)} articles ({", ".join(used)}) in hevi/<root>/; '
          f'removed {len(removed)} old folders{": " + " ".join(sorted(removed)) if removed else ""}')


if __name__ == '__main__':
    main()

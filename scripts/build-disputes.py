#!/usr/bin/env python3
"""Publish «ناکۆکییە قورئانییەکان» (the Quranic Disputes explainers) to the site's /disputes/ section.

    python3 scripts/build-disputes.py                 # from ~/Documents/Quranic Disputes/_source
    python3 scripts/build-disputes.py --sources DIR   # DIR = a folder with the NN-*.src.html files and build.py

The explainers are written outside this repository, one source file per article (NN-*.src.html: front
matter, the body with {{fn:key}} note references, then the notes), and that folder's own build.py makes
standalone pages of them. This script reads the same sources with build.py's own parser and house-style
check, and writes them in the site's design instead (see DISPUTES.md):

    disputes/<slug>/index.html   one article per source, e.g. 01-ahmad-paraclete -> /disputes/ahmad-paraclete/:
                                 the head, the sections (with a table of contents), and the notes folded
                                 under the text, each number in the text opening its note
    disputes/index.html          the list of the articles
    disputes/img/                the photos of the articles (from the sources' img/ folder)
    disputes/assets/figures.css  the figures' stylesheet, copied from the sources (it is shared with build.py)

The rest of disputes/assets/ (the style and the scripts) is written by hand and is not touched. Pages this script
wrote before for articles that are gone are removed (it only removes pages that carry its generator mark).
"""
import argparse, hashlib, html, importlib.util, os, pathlib, re, shutil, sys

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, 'disputes')
SOURCES = os.path.expanduser('~/Documents/Quranic Disputes/_source')
GENERATOR = 'scripts/build-disputes.py'
ORIGIN = 'https://qurany-piroz.com'
SECTION = 'ناکۆکییە قورئانییەکان'
ASSETS_V = '20261206d'     # bump with every change to disputes/assets/
APP_ICON_V = '20261126a'   # as on the rest of the site
WORDS_PER_MINUTE = 200
IMG_SRC = ''               # set by main(): the sources' img/ folder
FIG_V = ''                 # set by main(): a hash of figures.css, so a changed file is fetched again

ARROW = ('<svg class="item__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" '
         'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def load_builder(sources):
    path = os.path.join(sources, 'build.py')
    if not os.path.isfile(path):
        sys.exit(f'no build.py in {sources}')
    spec = importlib.util.spec_from_file_location('disputes_source_build', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(data)
    os.replace(tmp, path)


def slug_of(file_name):
    m = re.fullmatch(r'\d\d-([a-z0-9-]+)\.html', file_name)
    if not m:
        sys.exit(f'unexpected page name {file_name!r} (want NN-name.html)')
    return m.group(1)


def href(slug):
    return f'/disputes/{slug}/'


def plain(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def attr(s):
    return html.escape(plain(s), quote=True)


def head(title, description, canonical, og_type):
    return f'''<!DOCTYPE html>
<html lang="ckb" dir="rtl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="generator" content="{GENERATOR}">
    <title>{html.escape(title)}</title>
    <meta name="description" content="{attr(description)}">
    <link rel="canonical" href="{canonical}">
    <meta property="og:type" content="{og_type}">
    <meta property="og:title" content="{html.escape(title)}">
    <meta property="og:description" content="{attr(description)}">
    <meta property="og:url" content="{canonical}">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <script src="/app-icon.js?v={APP_ICON_V}"></script>
    <script src="/disputes/assets/font-size.js?v={ASSETS_V}"></script>
    <link rel="stylesheet" href="/disputes/assets/article.css?v={ASSETS_V}">
    <link rel="stylesheet" href="/disputes/assets/figures.css?v={FIG_V}">
  </head>
  <body>
    <header class="bar">
      <a class="bar__home" href="/"><img class="app-logo" src="/logo.png" alt="" width="32" height="32"><span>قورئانی پیرۆز</span></a>
      <a class="bar__sec" href="/disputes/">{SECTION}</a>
      <div class="fs" role="group" aria-label="قەبارەی نووسین" hidden>
        <button type="button" data-step="-1" aria-label="نووسینی بچووکتر" title="نووسینی بچووکتر"><span class="fs__a fs__a--s" aria-hidden="true">ئا</span><span aria-hidden="true">−</span></button>
        <button type="button" class="fs__val" data-step="0" aria-label="قەبارەی بنەڕەتیی نووسین" title="گەڕانەوە بۆ قەبارەی بنەڕەتی">١٠٠٪</button>
        <button type="button" data-step="1" aria-label="نووسینی گەورەتر" title="نووسینی گەورەتر"><span class="fs__a fs__a--l" aria-hidden="true">ئا</span><span aria-hidden="true">+</span></button>
      </div>
    </header>
'''


FOOT = f'''    <footer>© قورئانی پیرۆز — پەڕتووکی خوا</footer>
    <script src="/disputes/assets/article.js?v={ASSETS_V}"></script>
  </body>
</html>
'''


class Article:
    pass


def read_series(b, sources):
    srcs = sorted(f for f in os.listdir(sources) if re.fullmatch(r'\d\d-.+\.src\.html', f))
    if not srcs:
        sys.exit(f'no NN-*.src.html sources in {sources}')
    series = []
    for name in srcs:
        a = Article()
        a.src = name
        a.meta, a.body, a.notes, a.order = b.parse(pathlib.Path(sources, name))
        for k in ('file', 'short', 'title', 'eyebrow', 'h1', 'lede'):
            if not a.meta.get(k):
                sys.exit(f'{name}: no «{k}» in the front matter')
        b.lint(name, a.meta['h1'], a.meta['lede'], a.meta['short'], a.meta['eyebrow'], a.body,
               *[t + ' ' + c for t, c in a.notes.values()])
        a.slug = slug_of(a.meta['file'])
        series.append(a)
    return series


def site_links(s, files, where):
    """Links between the articles (05-shirk-jesus.html#s3) -> their site paths (/disputes/shirk-jesus/#s3)."""
    def fix(m):
        target, frag = m.group(1), m.group(2) or ''
        if target not in files:
            sys.exit(f'{where}: link to {target}, which is not one of the articles')
        return f'href="{href(files[target])}{frag}"'
    s = re.sub(r'href="([^"/:#?]+\.html)(#[^"]*)?"', fix, s)
    bad = re.findall(r'href="(?!https?://|/|#|mailto:)[^"]*"', s)
    if bad:
        sys.exit(f'{where}: links the site cannot serve: {bad}')
    return s


def images(s, where):
    """Photos are written src="img/NAME" in the sources and served from /disputes/img/NAME."""
    def fix(m):
        name = m.group(1)
        if not os.path.isfile(os.path.join(IMG_SRC, name)):
            sys.exit(f'{where}: image img/{name} is not in the sources\' img/ folder')
        return f'src="/disputes/img/{name}"'
    s = re.sub(r'src="img/([^"/]+)"', fix, s)
    bad = re.findall(r'<img\b[^>]*\bsrc="(?!/disputes/img/)[^"]*"', s)
    if bad:
        sys.exit(f'{where}: images must come from the img/ folder: {bad}')
    return s


def copy_assets(sources):
    """figures.css next to article.css, and the photos to disputes/img/ (stale ones removed)."""
    global FIG_V
    css = pathlib.Path(sources, 'figures.css').read_text(encoding='utf-8')
    FIG_V = hashlib.sha256(css.encode()).hexdigest()[:10]
    dst = os.path.join(OUT, 'assets', 'figures.css')
    if not os.path.isfile(dst) or open(dst, encoding='utf-8').read() != css:
        write(dst, css)
    out = os.path.join(OUT, 'img')
    names = sorted(n for n in os.listdir(IMG_SRC) if not n.startswith('.')) if os.path.isdir(IMG_SRC) else []
    if names:
        os.makedirs(out, exist_ok=True)
    for n in names:
        shutil.copy2(os.path.join(IMG_SRC, n), os.path.join(out, n))
    if os.path.isdir(out):
        for n in os.listdir(out):
            if n not in names:
                os.remove(os.path.join(out, n))
    return len(names)


def render(b, a, series, idx, files):
    numbering, missing = {}, []

    def ref(m):
        out = []
        for k in (x.strip() for x in m.group(1).split(',')):
            if k not in a.notes:
                missing.append(k)
                continue
            numbering.setdefault(k, len(numbering) + 1)
            out.append(f'<a class="fnref" href="#fn-{k}" title="{attr(a.notes[k][0])}">{b.ku(numbering[k])}</a>')
        return '<sup class="ref">' + '،'.join(out) + '</sup>'

    body = re.sub(r'\{\{fn:([^}]+)\}\}', ref, a.body)
    if missing:
        sys.exit(f'{a.src}: notes referred to but not written: {sorted(set(missing))}')
    for k in a.order:                       # notes never referred to still get a number, after the rest
        numbering.setdefault(k, len(numbering) + 1)

    toc = []

    def h2(m):
        toc.append((f's{len(toc) + 1}', plain(m.group(2))))
        return f'<h2 id="{toc[-1][0]}"{m.group(1)}>{m.group(2)}</h2>'

    body = re.sub(r'<h2([^>]*)>(.*?)</h2>', h2, body, flags=re.S)
    body = re.sub(r'(<table\b[^>]*>.*?</table>)', r'<div class="tbl">\1</div>', body, flags=re.S)
    body = body.replace('<p class="ar">', '<p class="ar" lang="ar">')
    body = images(body, a.src)
    body = b.externalize(site_links(body.strip(), files, a.src))
    words = len(plain(body).split())

    notes = []
    for k, n in sorted(numbering.items(), key=lambda kv: kv[1]):
        title, content = a.notes[k]
        content = b.externalize(site_links(content, files, f'{a.src} note {k}'))
        notes.append(
            f'        <details class="fn" id="fn-{k}"><summary><span class="n">{b.ku(n)}</span>'
            f'<span class="t">{title}</span><span class="chev" aria-hidden="true">‹</span></summary>'
            f'<div class="note">{content}<button class="back" type="button">↩ گەڕانەوە بۆ شوێنی خوێندنەوە</button></div></details>')

    total = len(series)
    minutes = max(1, round(words / WORDS_PER_MINUTE))
    a.words, a.minutes, a.note_count, a.section_count = words, minutes, len(numbering), len(toc)
    canonical = ORIGIN + href(a.slug)

    pn = []
    if idx > 0:
        p = series[idx - 1]
        pn.append(f'<a class="prev" href="{href(p.slug)}"><small>→ بابەتی پێشوو</small><b>{html.escape(p.meta["short"])}</b></a>')
    if idx < total - 1:
        n = series[idx + 1]
        pn.append(f'<a class="next" href="{href(n.slug)}"><small>بابەتی دواتر ←</small><b>{html.escape(n.meta["short"])}</b></a>')

    toc_html = ''.join(f'<a href="#{h}">{html.escape(t)}</a>' for h, t in toc)
    page = head(f'{a.meta["title"]} — {SECTION}', a.meta.get('description', a.meta['lede']), canonical, 'article')
    page += f'''    <main>
      <nav class="crumbs" aria-label="شوێن"><a href="/disputes/">{SECTION}</a><span aria-hidden="true">‹</span><span>{html.escape(a.meta["short"])}</span></nav>
      <header class="head">
        <p class="eyebrow">{a.meta["eyebrow"]}</p>
        <h1>{a.meta["h1"]}</h1>
        <p class="lede">{a.meta["lede"]}</p>
        <ul class="meta"><li>بابەتی {b.ku(idx + 1)} لە {b.ku(total)}</li><li>ڕێبازی دژبەرانە و بێلایەن</li><li>{b.ku(len(numbering))} پەراوێزی بەڵگەدار</li><li>نزیکەی {b.ku(minutes)} خولەک خوێندنەوە</li></ul>
      </header>
      <nav class="toc" aria-label="ناوەڕۆک">{toc_html}</nav>
      <article class="body">
{body}
      </article>
      <section class="notes" aria-labelledby="notes-title">
        <div class="notes__head"><h2 id="notes-title">پەراوێز و سەرچاوەکان</h2><button class="tgl" id="fn-toggle" type="button" hidden>کردنەوەی هەموو پەراوێزەکان</button></div>
        <p class="notes__hint">هەر ژمارەیەکی بچووک لە ناو دەقەکەدا بە یەکێک لەم پەراوێزانەوە بەستراوە. کلیکی لێ بکە تا پەراوێزەکە بکرێتەوە، پاشان بە «گەڕانەوە» بگەڕێوە بۆ هەمان شوێنی خوێندنەوە.</p>
{chr(10).join(notes)}
      </section>
      <nav class="pn" aria-label="بابەتەکانی تر">{''.join(pn)}</nav>
    </main>
''' + FOOT
    return page


def render_index(b, series):
    items = []
    for i, a in enumerate(series, 1):
        sub = a.meta['eyebrow'].split('·', 1)[-1].strip()
        items.append(
            f'        <li><a class="item" href="{href(a.slug)}"><span class="item__num">{b.ku(i)}</span>'
            f'<span class="item__text"><span class="item__eyebrow">{sub}</span><span class="item__title">{a.meta["h1"]}</span>'
            f'<span class="item__lede">{a.meta["lede"]}</span>'
            f'<span class="item__meta">{b.ku(a.note_count)} پەراوێز · نزیکەی {b.ku(a.minutes)} خولەک خوێندنەوە</span></span>{ARROW}</a></li>')
    notes = sum(a.note_count for a in series)
    lede = ('لە هەر بابەتێکدا بەهێزترین بەڵگەی هەموو لایەنەکان لە تەنیشت یەک دادەنرێن و تەنیا لۆژیک و واقیع دەبنە دادوەر. '
            'هیچ لایەنێک نەگیراوە: نە موسڵمان، نە مەسیحی، نە قورئان و نە ئینجیل. بەڵگە لاوازەکانی هەموو لایەک ڕاشکاوانە ناو دەبرێن '
            'و هەر بانگەشەیەک پەراوێزێکی داخراوی هەیە کە بەستەری سەرچاوەکەی تێدایە.')
    title = f'{SECTION} — قورئانی پیرۆز'
    page = head(title, f'{b.ku(len(series))} پرسیاری قورس لەبارەی قورئانەوە، بە ڕێبازی دژبەرانە و بێلایەن و بە کوردیی ناوەندی، لەگەڵ سەرچاوەی هەر بانگەشەیەک.',
                ORIGIN + '/disputes/', 'website')
    page += f'''    <main>
      <nav class="crumbs" aria-label="شوێن"><a href="/">قورئانی پیرۆز</a><span aria-hidden="true">‹</span><span>{SECTION}</span></nav>
      <header class="head">
        <p class="eyebrow">{SECTION}</p>
        <h1>{b.ku(len(series))} پرسیاری قورس، بە ڕێبازی دژبەرانە و بێلایەن</h1>
        <p class="lede">{lede}</p>
        <ul class="meta"><li>{b.ku(len(series))} بابەت</li><li>{b.ku(notes)} پەراوێزی بەڵگەدار</li><li>بە کوردیی ناوەندی</li></ul>
      </header>
      <ol class="list">
{chr(10).join(items)}
      </ol>
      <section class="method" aria-labelledby="method-title">
        <h2 id="method-title">چۆن بیخوێنینەوە؟</h2>
        <p>هەر بابەتێک بە «کورتەی وەڵام» دەست پێ دەکات. پاشان بەڵگەکانی هەر لایەنێک جیا دادەنرێن و لە کۆتاییدا «تەرازووی بەڵگەکان» و چەند وانەیەک بۆ ژیان دێن. هەر بانگەشەیەک یەکێک لەم نیشانانەی پێوەیە:</p>
        <ul>
          <li><span class="badge ok">سەلمێنراوە</span> بە بەڵگەی سەربەخۆ پشتڕاست کراوەتەوە.</li>
          <li><span class="badge maybe">ئەگەری هەیە</span> بەڵگەی هەیە بەڵام بڕیاری کۆتایی نادات.</li>
          <li><span class="badge open">ناسەلمێنرێت</span> بە ڕێگەی مێژوویی نە دەسەلمێنرێت و نە ڕەت دەکرێتەوە.</li>
          <li><span class="badge no">ڕەتکراوەتەوە</span> بەڵگەکان پێچەوانەکەی نیشان دەدەن.</li>
        </ul>
        <p>ئەم پەڕانە بۆ خوێندنەوە و گفتوگۆن، نەک فەتوا. لە هەر شوێنێکدا کە بەڵگە کەم بێت، بە ڕاشکاوی وتراوە.</p>
      </section>
    </main>
''' + FOOT
    return page


def check_style(b, name, page, titles=()):
    """The house style applies to what this script adds around the text, too. An article's title is the
    reader's question word for word (page 22's names the old spellings), so, as in build.py, it is not checked;
    nor is the h1 where an attribute repeats it as plain text, without its mention marks."""
    chrome = re.sub(r'<article class="body">.*?</article>|<section class="notes".*?</section>', '', page, flags=re.S)
    chrome = re.sub(r'<(script|style)\b.*?</\1>', '', chrome, flags=re.S)
    chrome = re.sub(r'<span class="mention">.*?</span>', 'X', chrome, flags=re.S)  # a word quoted as a word, as in build.py
    for t in titles:
        chrome = chrome.replace(html.escape(t), '').replace(html.escape(t, quote=False), '').replace(t, '')
    b.lint(name, plain(chrome))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--sources', default=SOURCES, help='the folder of NN-*.src.html files and build.py')
    args = ap.parse_args()
    b = load_builder(args.sources)
    global IMG_SRC
    IMG_SRC = os.path.join(args.sources, 'img')
    pictures = copy_assets(args.sources)
    series = read_series(b, args.sources)
    files = {a.meta['file']: a.slug for a in series}
    if len(set(files.values())) != len(series):
        sys.exit('two articles have the same slug')

    for i, a in enumerate(series):
        page = render(b, a, series, i, files)
        check_style(b, a.src, page, [a.meta['title'], plain(a.meta['h1'])])
        write(os.path.join(OUT, a.slug, 'index.html'), page)
        print(f'  /disputes/{a.slug}/: {a.note_count} notes, {a.section_count} sections, {a.words} words')
    page = render_index(b, series)
    check_style(b, 'index', page, [t for a in series for t in (a.meta['title'], plain(a.meta['h1']))])
    write(os.path.join(OUT, 'index.html'), page)
    print(f'  /disputes/: {len(series)} articles, {pictures} images')

    keep = {a.slug for a in series} | {'assets', 'img'}
    for d in sorted(os.listdir(OUT)):
        p = os.path.join(OUT, d, 'index.html')
        if d in keep or not os.path.isfile(p):
            continue
        with open(p, encoding='utf-8') as f:
            mine = f'<meta name="generator" content="{GENERATOR}">' in f.read(2000)
        if mine and os.listdir(os.path.join(OUT, d)) == ['index.html']:
            shutil.rmtree(os.path.join(OUT, d))
            print(f'  removed /disputes/{d}/ (no longer in the sources)')


if __name__ == '__main__':
    main()

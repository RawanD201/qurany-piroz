#!/usr/bin/env python3
"""Builds /preservation/ («پاراستنی قورئان») from scripts/preservation/content.py. See PRESERVATION.md.

    python3 -B scripts/build-preservation.py            writes preservation/index.html
    python3 -B scripts/build-preservation.py --check    looks for every quoted phrase on its source's page
                                                        (pages are kept in .cache/faiths, so a second run is quick)
"""
import html, json, math, os, re, struct, sys, unicodedata, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'preservation')
sys.path.insert(0, os.path.join(HERE, 'preservation'))
import content as c

V = '20261229a'          # of preservation.css and preservation.js: change it when they change
SITE = 'https://qurany-piroz.com/preservation/'
TITLE = 'پاراستنی قورئان'
LEDE = 'پاراستن واتە چی، قورئان چۆن پارێزراوە و ئایا بەڕاستی پارێزراوە؟ بە وێنەی دەستنووسەکان، نەخشە و بەڵگەوە.'
DESC = 'پاراستنی قورئان واتە چی، چۆن بە لەبەرکردن و نووسین پارێزراوە و دەستنووسە کۆنەکان چی دەڵێن؟ بە وێنە، دایەگرام، نەخشە و سەرچاوەوە.'

esc = lambda s: html.escape(s, quote=True)
ar_num = lambda s: str(s).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
EVID = re.compile(r'\[\[(\w+)\|(.*?)\]\]', re.S)

# ---------------------------------------------------------------- evidence
order, quoted = [], {}      # the sources in the order they are met, and the words taken from each


def fragment(url, phrase):
    """The address of the source, pointing at the very words (a text fragment), as in build-faiths.py."""
    host = urllib.parse.urlsplit(url).netloc
    if '#' in url or url.lower().endswith('.pdf') or host.endswith(('quran.com', 'sunnah.com')): return url
    words = re.sub(r'\s+', ' ', phrase).strip().split(' ')
    enc = lambda w: urllib.parse.quote(' '.join(w), safe='').replace('-', '%2D')
    return url + '#:~:text=' + (enc(words) if len(words) < 9 else enc(words[:4]) + ',' + enc(words[-4:]))


def note(m):
    key, phrase = m[1], m[2].strip()
    if key not in c.SOURCES: raise SystemExit(f'no such source: {key}')
    if key not in quoted: order.append(key); quoted[key] = []
    if phrase not in quoted[key]: quoted[key].append(phrase)
    n = order.index(key) + 1
    return f'<sup><a class="fnref" href="#src-{key}" title="{esc(c.SOURCES[key][0])}">{ar_num(n)}</a></sup>'


def t(s):
    """A text with its evidence, its Arabic ⟦…⟧ and its links {/path|words} made into HTML."""
    parts, at = [], 0
    for m in EVID.finditer(s):
        parts += [plain(s[at:m.start()]), note(m)]; at = m.end()
    return ''.join(parts + [plain(s[at:])]).replace('</sup><sup>', '،</sup><sup>')


def plain(s):
    s = esc(s)
    s = re.sub('[٠-٩]+–[٠-٩]+', r'<span class="nb">\g<0></span>', s)
    s = re.sub(r'⟦(.*?)⟧', r'<span class="ar-inline" lang="ar">\1</span>', s)
    return re.sub(r'\{(/[^|}]*)\|([^}]*)\}', r'<a href="\1">\2</a>', s)


ps = lambda xs: ''.join(f'<p>{t(x)}</p>' for x in xs)


# ---------------------------------------------------------------- pictures
def size(name):
    b = open(os.path.join(OUT, 'img', name + '.webp'), 'rb').read(30)
    if b[12:16] != b'VP8 ': raise SystemExit(f'{name}.webp: only simple lossy WebP is read here')
    w, h = struct.unpack('<HH', b[26:30]); return w & 0x3fff, h & 0x3fff


def picture(name, alt, cap='', cls=''):
    w, h = size(name); src = f'/preservation/img/{name}.webp'
    fc = f'<figcaption>{t(cap)}</figcaption>' if cap else ''
    return (f'<figure class="pic {cls}"><a href="{src}" aria-label="گەورەکردنی وێنەکە: {esc(alt)}">'
            f'<img src="{src}" alt="{esc(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async"></a>{fc}</figure>')


# ---------------------------------------------------------------- the maps
LAND = json.load(open(os.path.join(HERE, 'preservation', 'land.json')))
merc = lambda lat: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))


def place(m, lon, lat):
    w, s, e, n = m['box']; k = m['width'] / (e - w)
    return (lon - w) * k, (merc(n) - merc(lat)) * k


def land(m, inner, over, label):
    pct = lambda x, y: f'left:{x / m["width"] * 100:.2f}%;top:{y / m["height"] * 100:.2f}%'
    marks = ''.join(f'<{tag} class="{cls}" style="{pct(x, y)}">{txt}</{tag}>' for tag, cls, x, y, txt in over)
    return (f'<div class="map" role="img" aria-label="{esc(label)}" style="aspect-ratio:{m["width"]}/{m["height"]}">'
            f'<svg viewBox="0 0 {m["width"]} {m["height"]}" aria-hidden="true"><path class="land" d="{m["path"]}"/>{inner}</svg>{marks}</div>')


def map_copies():
    m = LAND['copies']; home = place(m, 39.61, 24.47)
    # name, lon, lat, side of the label, agreed on by most (or only in some reports)
    towns = [('شام', 36.3, 33.51, 'n', 1), ('کوفە', 44.4, 32.03, 'n', 1), ('بەسرە', 47.8, 30.45, 'e', 1),
             ('مەککە', 39.83, 21.42, 'w', 0), ('یەمەن', 44.2, 15.35, 'e', 0), ('بەحرەین', 50.55, 26.05, 'e', 0)]
    lines, over = '', [('i', 'dot dot--home', *home, ''), ('b', 'lab lab--w', *home, 'مەدینە')]
    for x, y, name in ((31.3, 32.7, 'دەریای ناوەڕاست'), (38.9, 18.6, 'دەریای سوور')): over.append(('span', 'sea', *place(m, x, y), name))
    for name, lon, lat, side, sure in towns:
        x, y = place(m, lon, lat); mx, my = (x + home[0]) / 2, (y + home[1]) / 2
        bend = .12 if x > home[0] else -.12
        cx, cy = mx + (y - home[1]) * bend, my - (x - home[0]) * bend
        lines += f'<path class="way{"" if sure else " way--maybe"}" d="M{home[0]:.0f} {home[1]:.0f}Q{cx:.0f} {cy:.0f} {x:.0f} {y:.0f}"/>'
        over += [('i', 'dot' if sure else 'dot dot--maybe', x, y, ''), ('span', f'lab lab--{side}', x, y, name)]
    fig = land(m, lines, over, 'نەخشەی ئەو شارانەی نوسخەکانی عوسمانیان بۆ نێردرا: لە مەدینەوە بۆ شام، کوفە و بەسرە؛ هەندێک گێڕانەوە مەککە، یەمەن و بەحرەینیشیان تێدایە')
    return (f'<figure class="fig"><figcaption class="fig__t">{esc(c.MAP_COPIES["title"])}</figcaption>{fig}'
            '<p class="key"><span><i class="ln"></i>زۆربەی زانایان لەسەری کۆکن</span><span><i class="ln ln--maybe"></i>تەنیا لە هەندێک گێڕانەوەدا هاتووە</span></p>'
            f'<p class="fig__n">{t(c.MAP_COPIES["intro"])}</p></figure>')


def map_mss():
    m = LAND['manuscripts']; over, items = [], ''
    for i, (lon, lat, town, what) in enumerate(c.MAP_MSS['places'], 1):
        over.append(('b', 'num', *place(m, lon, lat), ar_num(i)))
        items += f'<li><b>{esc(town)}</b> <span>{t(what)}</span></li>'
    fig = land(m, '', over, 'نەخشەی ئەو شارانەی دەستنووسە کۆنەکانی قورئانیان تێدا پارێزراوە؛ ناوەکان لە لیستی خوارەوەدان')
    return (f'<figure class="fig"><figcaption class="fig__t">{esc(c.MAP_MSS["title"])}</figcaption>{fig}<ol class="towns">{items}</ol></figure>')


# ---------------------------------------------------------------- the diagrams
def ways():
    rows = ''.join(f'<tr><th scope="row">{esc(w)}</th><td>{t(a)}</td><td>{t(b)}</td></tr>' for w, a, b in c.WAYS)
    return ('<figure class="fig fig--ways"><figcaption class="fig__t">دوو ڕێگای پاراستن، لە تەنیشت یەکتر</figcaption>'
            f'<table class="ways"><thead><tr><th scope="col">کات</th><th scope="col">لەبەرکردن</th><th scope="col">نووسین</th></tr></thead><tbody>{rows}</tbody></table></figure>')


def layers():
    L = c.LAYERS
    rows = ''.join(f'<li><p class="writ{" writ--bare" if not i else ""}" lang="ar">{esc(a)}</p><p><b>{esc(n)}</b> <span>{esc(d)}</span></p></li>' for i, (n, a, d) in enumerate(L['steps']))
    return f'<figure class="fig"><figcaption class="fig__t">{esc(L["title"])}</figcaption><ol class="layers">{rows}</ol><p class="fig__n">{t(L["note"])}</p></figure>'


def carbon():
    C = c.CARBON; lo, hi = 540, 1000; pc = lambda y: f'{(y - lo) / (hi - lo) * 100:.2f}%'
    band = lambda a, b, k: f'<i class="band band--{k}" style="inset-inline-start:{pc(a)};width:{(b - a) / (hi - lo) * 100:.2f}%"></i>'
    bands = band(610, 632, 'q') + band(644, 656, 'u')
    rows = ''.join(f'<li><b>{t(n)}</b><span class="track" aria-hidden="true">{bands}<i class="bar14" style="inset-inline-start:{pc(a)};width:{(b - a) / (hi - lo) * 100:.2f}%"></i></span>'
                   f'<span class="span">{ar_num(a)}–{ar_num(b)}{t(e)}</span></li>' for n, a, b, e in C['rows'])
    ticks = ''.join(f'<i style="inset-inline-start:{pc(y)}">{ar_num(y)}</i>' for y in (600, 700, 800, 900))
    return (f'<figure class="fig"><figcaption class="fig__t">{esc(C["title"])}</figcaption><p class="fig__n">{t(C["intro"])}</p>'
            '<p class="key"><span><i class="sw sw--q"></i>دابەزینی قورئان</span><span><i class="sw sw--u"></i>خەلیفایەتیی عوسمان</span></p>'
            f'<ul class="c14">{rows}<li class="c14__axis" aria-hidden="true"><span></span><span class="track">{ticks}</span><span></span></li></ul><p class="fig__n">{t(C["note"])}</p></figure>')


def tree():
    T = c.TREE
    return (f'<h3>{esc(T["title"])}</h3>{ps(T["text"])}'
            '<figure class="fig"><div class="tree" role="img" aria-label="یەک نوسخەی بنەڕەت دەبێتە چوار نوسخە: شام، مەدینە، بەسرە و کوفە. شام و مەدینە جیاوازیی هاوبەشیان هەیە.">'
            '<b class="tree__root">نوسخەی بنەڕەت</b><i class="tree__stem"></i>'
            '<span class="tree__c">شام</span><span class="tree__c">مەدینە</span><span class="tree__c">بەسرە</span><span class="tree__c">کوفە</span>'
            '<span class="tree__g">هەندێک جیاوازییان هاوبەشە</span><span class="tree__g">هیچ جیاوازییەکی هاوبەشیان لەگەڵ شامدا نییە</span></div>'
            f'<figcaption class="fig__n">{t(T["note"])}</figcaption></figure>')


def levels():
    out = ''
    for q, n, word, text in c.LEVELS:
        meter = ('<span class="meter" aria-hidden="true">' + ''.join(f'<i{" class=on" if i < n else ""}></i>' for i in range(4)) + '</span>') if n else ''
        out += f'<li><h3>{esc(q)}</h3><p class="lvl">{meter}<b>{esc(word)}</b></p><p>{t(text)}</p></li>'
    return f'<ol class="levels">{out}</ol>'


# ---------------------------------------------------------------- the sections
def meaning():
    v = c.VERSE
    who = ''.join(f'<div class="school"><b>{esc(n)}</b><p>{t(x)}</p></div>' for n, x in c.MEAN_WHO)
    no = ''.join(f'<li><b>{esc(a)}</b> {t(b)}</li>' for a, b in c.NOT_MEAN)
    return (f'<blockquote class="ayah"><p class="ar" lang="ar">{v["ar"]}</p><p class="tr">{esc(v["tr"])}</p><cite><a href="{v["url"]}">[{v["ref"]}]</a></cite></blockquote>'
            f'{ps(c.MEAN_INTRO)}<div class="schools">{who}</div>{ps(c.MEAN_HOW)}<h3>پاراستن واتای چی نییە؟</h3><ul class="points">{no}</ul>')


STEP_PICS = {
    'dots': lambda: layers() + picture('red-dots', 'پەڕەیەکی قورئان بە خەتی کوفی، بە خاڵی سوور لەسەر پیتەکان', 'پەڕەیەکی سەدەی هەشتەم یان نۆیەم. خاڵە سوورەکان سەروبۆرن: ئەم خوێنەرە بەهۆی ئەوانەوە دەیزانی پیتەکە چۆن بخوێنێتەوە.'),
    'uthman': map_copies,
    'print': lambda: '<div class="pair">' + picture('amiri', 'پەڕەی سورەتی الفاتحة لە چاپی قاهیرەدا', 'سورەتی الفاتحة لە چاپی قاهیرەدا.')
             + picture('reading', 'پیاوێک لە پشتەوە، لە بەردەم ڕەفەی قورئانەکاندا لە مزگەوتی ئومەوی', 'خوێنەرێک لە مزگەوتی ئومەوی لە دیمەشق.') + '</div>',
}


def how():
    out = f'<p>{t(c.WAYS_INTRO)}</p>{ways()}'
    for key, title, text in c.STEPS: out += f'<h3 id="{key}">{esc(title)}</h3>{ps(text)}' + (STEP_PICS[key]() if key in STEP_PICS else '')
    return out


def manuscripts():
    out = ps(c.MSS_INTRO) + picture('birmingham-today', 'پەڕەیەکی دەستنووسی بێرمینگهام لە تەنیشت هەمان ئایەتەکان بە نووسینی ئەمڕۆ', c.COMPARE_CAP, 'pic--wide')
    for key, name, where, img, alt, facts in c.MSS:
        body = f'<div><h3>{esc(name)}</h3><p class="where">{esc(where)}</p>{ps(facts)}</div>'
        out += f'<section class="ms{"" if img else " ms--text"}" id="ms-{key}">{picture(img, alt) if img else ""}{body}</section>'
    return out + carbon() + tree() + map_mss()


def really(): return f'<p>{t(c.LEVELS_INTRO)}</p>{levels()}<p class="verdict">{t(c.VERDICT)}</p>'


def hard():
    qs = ''.join(f'<details class="proof" id="q-{k}"><summary>{esc(q)}</summary><div class="proof__body">{ps(a)}</div></details>' for k, q, a in c.HARD)
    return f'<p>{t(c.HARD_INTRO)}</p>{qs}'


def weak():
    return f'<p>{t(c.WEAK_INTRO)}</p><ul class="points">' + ''.join(f'<li><b>{esc(a)}</b> {t(b)}</li>' for a, b in c.WEAK) + '</ul>'


SECTIONS = [('meaning', 'پاراستن واتە چی؟', meaning, 1), ('how', 'قورئان چۆن پارێزراوە؟', how, 1),
            ('manuscripts', 'کۆنترین دەستنووسەکان چی دەڵێن؟', manuscripts, 1), ('really', 'ئایا بەڕاستی پارێزراوە؟', really, 1),
            ('hard', 'پرسیارە قورسەکان', hard, 0), ('weak', 'پشت بە چ بەڵگەیەک نەبەستین؟', weak, 0)]


def sources():
    out = ''
    for k in order:
        title, url = c.SOURCES[k]
        quotes = ''.join(f'<li dir="auto"><a href="{esc(fragment(url, q))}">{esc(q)}</a></li>' for q in quoted[k])
        out += f'<li id="src-{k}"><b><a href="{esc(url)}">{esc(title)}</a></b><ul>{quotes}</ul></li>'
    pics = ''
    for f, what, who, lic, lic_url, page in c.PICTURES:
        lic = f'<a href="{lic_url}">{esc(lic)}</a>' if lic_url else esc(lic)
        pics += f'<li><a href="https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(page.replace(" ", "_"))}">{esc(what)}</a>: {esc(who)}، {lic}</li>'
    return (f'<p>لەژێر هەر سەرچاوەیەکدا ئەو وشانە نووسراون کە قسەکەیان لەسەر بنیات نراوە. دەستیان لێ بدە تا لە پەڕەی سەرچاوەکەدا بیانبینیت.</p><ol class="refs">{out}</ol>'
            f'<h3>وێنە و نەخشەکان</h3><ul>{pics}<li>کەناراوەکانی نەخشەکان: <a href="https://www.naturalearthdata.com/">Natural Earth</a>، موڵکی گشتی</li></ul>'
            '<p>وێنەکان لە Wikimedia Commonsـەوە وەرگیراون، بچووک کراونەتەوە و وێنەی مزگەوتەکە بڕدراوە.</p>')


def page():
    short = ''.join(f'<li><strong>{esc(q)}</strong> {t(a)}</li>' for q, a in c.SHORT)
    body = ''.join(f'\n        <h2 id="{i}"{" data-open" if op else ""}>{esc(h)}</h2>\n        {f()}' for i, h, f, op in SECTIONS)
    more = ''.join(f'<li><a href="{u}"><b>{esc(a)}</b><span>{esc(b)}</span></a></li>' for u, a, b in c.MORE)
    src = sources()
    return f'''<!DOCTYPE html>
<!-- Made by scripts/build-preservation.py. Change scripts/preservation/content.py instead. -->
<html lang="ckb" dir="rtl" data-effects="off">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{TITLE} — قورئانی پیرۆز</title>
    <meta name="description" content="{DESC}">
    <link rel="canonical" href="{SITE}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="{TITLE}">
    <meta property="og:description" content="{DESC}">
    <meta property="og:url" content="{SITE}">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <script src="/app-icon.js?v=20261228a"></script>
    <script src="/fiqh/font-size.js?v=20261209a"></script>
    <link rel="stylesheet" href="/fiqh/pages.css?v=20261228a">
    <link rel="stylesheet" href="/preservation/preservation.css?v={V}">
  </head>
  <body>
    <header class="bar">
      <a class="bar__home" href="/"><img class="app-logo" src="/logo.png" alt="" width="28" height="28"><span>قورئانی پیرۆز</span></a>
      <div class="fs" role="group" aria-label="قەبارەی نووسین" hidden>
        <button type="button" data-step="-1" aria-label="نووسینی بچووکتر" title="نووسینی بچووکتر"><span class="fs__a fs__a--s" aria-hidden="true">ئا</span><span aria-hidden="true">−</span></button>
        <button type="button" class="fs__val" data-step="0" aria-label="قەبارەی بنەڕەتیی نووسین" title="گەڕانەوە بۆ قەبارەی بنەڕەتی">١٠٠٪</button>
        <button type="button" data-step="1" aria-label="نووسینی گەورەتر" title="نووسینی گەورەتر"><span class="fs__a fs__a--l" aria-hidden="true">ئا</span><span aria-hidden="true">+</span></button>
      </div>
    </header>
    <main>
      <header>
        <h1>{TITLE}</h1>
        <p class="lede">{LEDE}</p>
      </header>
      <section class="tldr" aria-label="وەڵامی کورت"><ul>{short}</ul></section>
      <article class="body">{body}
      </article>
      <section class="sources"><h2>سەرچاوەکان</h2>{src}</section>
      <p class="caveat"><b>ئاگاداری:</b> {esc(c.CAVEAT)}</p>
      <h2 class="group">زیاتر بخوێنەرەوە</h2>
      <ol class="list">{more}</ol>
    </main>
    <footer>© قورئانی پیرۆز — پەڕتووکی خوا</footer>
    <script src="/fiqh/fold.js?v=20261228a"></script>
    <script src="/preservation/preservation.js?v={V}" defer></script>
  </body>
</html>
'''


# ---------------------------------------------------------------- --check
def norm(x):
    """Letters only, as scripts/faiths/verify.py compares them: no vowel signs, one shape for each letter."""
    x = ''.join(ch for ch in unicodedata.normalize('NFKD', x) if not unicodedata.combining(ch))
    x = re.sub('[\u200b-\u200f\u202a-\u202e\u2060\ufeff\u0640\u06d6-\u06ed]', '', x)
    for a, b in ('ٱا', 'أا', 'إا', 'آا', 'ىي', 'یي', 'کك', 'ةه'): x = x.replace(a, b)
    return re.sub(r'[^\w]+', ' ', x.lower()).strip()


def check():
    from concurrent.futures import ThreadPoolExecutor
    sys.path.insert(0, os.path.join(HERE, 'faiths'))
    import fetch
    def read(k):
        st, path, _ = fetch.get(c.SOURCES[k][1]); return k, st, norm(open(path, encoding='utf8', errors='replace').read())
    bad = [f'never used: {k}' for k in c.SOURCES if k not in quoted]
    with ThreadPoolExecutor(6) as ex:
        for k, st, text in ex.map(read, order):
            if st != 200: bad.append(f'{k}: the page answered {st}')
            for q in quoted[k]:
                if len(norm(q)) < 8 or len(q.split()) > 25: bad.append(f'{k}: too short or too long: {q}')
                elif norm(q) not in text: bad.append(f'{k}: NOT ON THE PAGE: {q}')
    print(f'{len(order)} sources, {sum(map(len, quoted.values()))} phrases, {len(bad)} problems'); print('\n'.join(bad)); return 1 if bad else 0


if __name__ == '__main__':
    doc = page()
    if '--check' in sys.argv: sys.exit(check())
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(doc)
    print(f'preservation/index.html  {len(doc.encode()) // 1024} KB, {len(order)} sources, {sum(map(len, quoted.values()))} phrases')

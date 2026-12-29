#!/usr/bin/env python3
"""Builds /sects/ («مەزهەب و فیرقەکان») and /common/ («خاڵە هاوبەشەکان»). See FAITHS.md.

    python3 scripts/build-faiths.py [--data FOLDER]

The research is in scripts/faiths/data/*.json: every claim there carries the page it rests on and a phrase
of that page (checked by scripts/faiths/verify.py). The look and behaviour are in faiths/faiths.css and
faiths/faiths.js, on top of fiqh/fiqh.css. The script only writes and removes pages with its own mark."""
import glob, html, json, os, re, shutil, sys, urllib.parse
from collections import Counter, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'scripts', 'faiths', 'data')
if '--data' in sys.argv:
    DATA = sys.argv[sys.argv.index('--data') + 1]
V = '20261229a'                       # bump when faiths.css or faiths.js changes
MARK = 'scripts/build-faiths.py'
SITE = 'https://qurany-piroz.com'
E = lambda s: html.escape(s or '', quote=True)
KU = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
num = lambda n: str(n).translate(KU)

sys.path.insert(0, os.path.join(ROOT, 'scripts', 'faiths'))
from words import *                   # every Kurdish word this script adds around the research


def aslist(v): return [v] if isinstance(v, dict) else list(v or [])
def load():
    out = {'sects': [], 'common': [], 'gospels': [], 'books': [], 'glossary': []}; more = []
    for f in sorted(glob.glob(os.path.join(DATA, '*.json'))):
        d = json.load(open(f, encoding='utf8'))
        if d['kind'] == 'common-add': more += d['entries']
        else: out[d['kind']] += d['entries']
    by = {p['id']: p for p in out['common']}
    for m in more:                    # hadiths found later for a point that was already there
        p = by.get(m['id'])
        if not p: sys.exit(f'common-add: no point has the id {m["id"]}')
        p['sources'] = {**p['sources'], **m['sources']}
        for k in ('texts', 'common', 'different', 'history'): p[k] = aslist(p.get(k)) + aslist(m.get(k))
    return out


# ---------------------------------------------------------------- evidence
def fragment(url, phrase):
    """The address of the source, pointing at the very words the claim rests on (a text fragment). Sites
    that draw their text with scripts, and PDFs, get their plain address."""
    host = urllib.parse.urlsplit(url).netloc
    if '#' in url or url.lower().endswith('.pdf') or host.endswith(('quran.com', 'sefaria.org', 'sunnah.com')):
        return url
    words = re.sub(r'\s+', ' ', phrase).strip().split(' ')
    enc = lambda w: urllib.parse.quote(' '.join(w), safe='').replace('-', '%2D')
    return url + '#:~:text=' + (enc(words) if len(words) < 9 else enc(words[:4]) + ',' + enc(words[-4:]))


# What may follow a word in Kurdish and still be that word: the endings of number, possession, place and «is».
END = '(?:یی|ی)?(?:یەکان|ەکان|یەکە|ەکە|یان|ان|یەک|ێک)?(?:مان|تان|یان|ی)?(?:یش|ش)?(?:دا|یەوە|ەوە|وە)?(?:یە|ە|ن)?'
BARE = '(?:یش|ش)?(?:دا|یەوە|ەوە|وە)?(?:یە)?'        # for names of people: «پۆڵسی سومەیساتی» is another Paul

class Terms:
    """The words in a sentence that open a small window: the entries of the glossary (scripts/faiths/data/
    glossary.json) and the names of the other groups. Each is marked once in a card, where it first comes."""
    def __init__(s, words, groups):
        s.forms = {}; s.local = {}; s.href = {}
        for e in groups:
            if e['id'] in NOT_A_TERM: continue
            ku = e['names']['ku']; own = [re.sub(r'\s*\([^)]*\)', '', ku).strip()] + [f for f in re.findall(r'\(([^)]*)\)', ku) if f in ALSO_A_NAME]
            for f in own:
                if len(f) > 4 and re.search('[\u0620-\u06d5]', f) and f not in NOT_A_TERM: s.forms.setdefault(f, set()).add(e['id'])
            s.href[e['id']] = (f'/sects/{e["group"]}/#{e["id"]}', 'g')
        s.forms = {f: next(iter(i)) for f, i in s.forms.items() if len(i) == 1}   # a name two groups share says nothing
        s.bare = set(BARE_NAMES)
        for w in words:
            s.href[w['id']] = (f'{WORDS_AT}#{w["id"]}', 'w')
            for f in w['forms']:
                if w.get('in') or w.get('out'): s.local.setdefault(f, []).append((tuple(w.get('in') or ['']), tuple(w.get('out') or ['-']), w['id']))
                else: s.forms[f] = w['id']
                if w.get('bare'): s.bare.add(f)
        # One small pattern for each first three letters: trying every form at every word is far too slow.
        heads = {}
        for f in set(s.forms) | set(s.local): heads.setdefault(f[:3], []).append(f)
        s.re = {h: re.compile('|'.join(f'({re.escape(f)}){BARE if f in s.bare else END}(?![\\w\u200c])' for f in sorted(fs, key=len, reverse=True))) for h, fs in heads.items()}
        s.count = Counter()
    def mark(s, text, used, where):
        out, at = [], 0
        for w in re.finditer(r'(?<![\w\u200c])\w', text):
            if w.start() < at or text[w.start():w.start() + 3] not in s.re: continue
            m = s.re[text[w.start():w.start() + 3]].match(text, w.start())
            if not m or m[0] in NOT_THIS: continue
            f = m[m.lastindex]
            i = next((i for g, no, i in s.local.get(f, ()) if where.startswith(g) and not where.startswith(no)), None) or s.forms.get(f)
            if i and i not in used:
                used.add(i); s.count[i] += 1; href, k = s.href[i]
                out += [E(text[at:m.start()]), f'<a class="term" data-{k} href="{href}" aria-haspopup="dialog">{E(m[0])}</a>']
            else: out.append(E(text[at:m.end()]))
            at = m.end()
        return ''.join(out) + E(text[at:])
TERMS = None


class Notes:
    """Numbers the sources of one entry in the order they are first cited, and marks its explained words."""
    def __init__(s, sources, own=(), where='common'): s.src = sources or {}; s.n = OrderedDict(); s.used = set(own); s.where = where
    def refs(s, ev):
        out, seen = [], set()
        for key, phrase in ev or []:
            if key in seen: continue
            seen.add(key)
            i = s.n.setdefault(key, len(s.n) + 1); so = s.src[key]
            out.append(f'<a class="ref" href="{E(fragment(so["url"], phrase))}" target="_blank" rel="noopener" '
                       f'title="{E(so["title"])}">{num(i)}</a>')
        return f'<span class="refs">{"".join(out)}</span>' if out else ''
    def claim(s, c): return TERMS.mark(c['t'], s.used, s.where) + s.refs(c.get('e'))
    def listing(s):
        rows = ''.join(f'<li><a href="{E(s.src[k]["url"])}" target="_blank" rel="noopener">{E(s.src[k]["title"])}</a>'
                       f' <span class="host" dir="ltr">{E(urllib.parse.urlsplit(s.src[k]["url"]).netloc.replace("www.", ""))}</span></li>' for k in s.n)
        return f'<div class="srcs"><h4>{SOURCES}</h4><ol>{rows}</ol></div>' if rows else ''


def lang_of(t):
    if re.search('[\u0590-\u05ff]', t): return 'he'
    if re.search('[\u0700-\u074f]', t): return 'syr'
    if re.search('[\u0370-\u03ff\u1f00-\u1fff]', t): return 'el'
    if re.search('[\u0600-\u06ff]', t): return 'ar'
    return 'en'
def orig(t, tag='span', cls='orig'):
    l = lang_of(t); d = 'rtl' if l in ('he', 'syr', 'ar') else 'ltr'
    return f'<{tag} class="{cls}" lang="{l}" dir="{d}">{E(t)}</{tag}>'


# ---------------------------------------------------------------- page frame
def page(path, title, desc, eyebrow, h1, lede, body, crumbs=(), chips=(), section=None, cls=''):
    sec_url, sec_name = section
    trail = ''.join(f'<span aria-hidden="true">‹</span><a href="{u}">{E(t)}</a>' if u else f'<span aria-hidden="true">‹</span><span>{E(t)}</span>' for u, t in crumbs)
    meta = ''.join(f'<li>{E(c)}</li>' for c in chips)
    doc = f'''<!DOCTYPE html>
<html lang="ckb" dir="rtl" data-effects="off">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="generator" content="{MARK}">
    <title>{E(title)} — قورئانی پیرۆز</title>
    <meta name="description" content="{E(desc)}">
    <link rel="canonical" href="{SITE}{path}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{E(title)} — قورئانی پیرۆز">
    <meta property="og:description" content="{E(desc)}">
    <meta property="og:url" content="{SITE}{path}">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <script src="/app-icon.js?v=20261126a"></script>
    <script src="/fiqh/font-size.js?v=20261209a"></script>
    <link rel="stylesheet" href="/fiqh/fiqh.css?v=20261219">
    <link rel="stylesheet" href="/faiths/faiths.css?v={V}">
  </head>
  <body class="faiths {cls}">
    <header class="bar">
      <a class="bar__home" href="/"><img class="app-logo" src="/logo.png" alt="" width="32" height="32"><span>قورئانی پیرۆز</span></a>
      <a class="bar__sec" href="{sec_url}">{E(sec_name)}</a>
      <div class="fs" role="group" aria-label="قەبارەی نووسین" hidden>
        <button type="button" data-step="-1" aria-label="نووسینی بچووکتر" title="نووسینی بچووکتر"><span class="fs__a fs__a--s" aria-hidden="true">ئا</span><span aria-hidden="true">−</span></button>
        <button type="button" class="fs__val" data-step="0" aria-label="قەبارەی بنەڕەتیی نووسین" title="گەڕانەوە بۆ قەبارەی بنەڕەتی">١٠٠٪</button>
        <button type="button" data-step="1" aria-label="نووسینی گەورەتر" title="نووسینی گەورەتر"><span class="fs__a fs__a--l" aria-hidden="true">ئا</span><span aria-hidden="true">+</span></button>
      </div>
    </header>
    <main>
      <nav class="crumbs" aria-label="شوێن"><a href="/">قورئانی پیرۆز</a>{trail}</nav>
      <header class="head">
        <p class="eyebrow">{E(eyebrow)}</p>
        <h1>{E(h1)}</h1>
        {f'<p class="lede">{lede}</p>' if lede else ''}
        {f'<ul class="meta">{meta}</ul>' if meta else ''}
      </header>
{body}
    </main>
    <script src="/faiths/faiths.js?v={V}" defer></script>
  </body>
</html>
'''
    f = os.path.join(ROOT, path.strip('/'), 'index.html')
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf8').write(doc)
    WRITTEN.add(f)
WRITTEN = set()

SEARCH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>'
def search(ph): return f'<label class="find">{SEARCH_ICON}<input type="search" placeholder="{E(ph)}" aria-label="{E(ph)}" autocomplete="off" spellcheck="false"></label>'
def words_link(): return f'<div class="two"><a class="item" href="{WORDS_AT}"><span class="item__text"><span class="item__title">{WORDS_H1}</span><span class="item__lede">{E(WORDS_LEDE)}</span></span></a></div>' if TERMS.words else ''
def neighbours(items, i, url, name):
    a = f'<a href="{url(items[i-1])}"><small>{PREV}</small><b>{E(name(items[i-1]))}</b></a>' if i else ''
    b = f'<a class="next" href="{url(items[i+1])}"><small>{NEXT}</small><b>{E(name(items[i+1]))}</b></a>' if i + 1 < len(items) else ''
    return f'<nav class="pn">{a}{b}</nav>'
def dialog(): return f'<dialog class="sheet" aria-label="{E(CARD)}"><button type="button" class="sheet__x" aria-label="{E(CLOSE)}">×</button><div class="sheet__in"></div></dialog>'


# ---------------------------------------------------------------- sects
def key_text(*parts): return E(' '.join(p for p in parts if p).lower())

def sects(entries):
    by = {e['id']: e for e in entries}
    order = {g: i for i, (g, *_) in enumerate(x for r in RELIGIONS for x in r['groups'])}
    miss = {e['group'] for e in entries} - set(order)
    if miss: sys.exit(f'groups without a name in words.py: {sorted(miss)}')
    link = lambda i: f'/sects/{by[i]["group"]}/#{i}'
    kids = {}
    for e in entries:
        p = e.get('parent')
        if p in by and p != e['id']: kids.setdefault(p, []).append(e['id'])

    def ordered(g):
        """The entries of a group as a tree: each under its parent when that is in the same group."""
        es = [e for e in entries if e['group'] == g]; ids = {e['id'] for e in es}
        def walk(e, d, seen):
            if e['id'] in seen: return
            seen.add(e['id']); yield e, d
            for k in kids.get(e['id'], []):
                if k in ids: yield from walk(by[k], d + 1, seen)
        seen = set(); out = []
        for e in es:
            if e.get('parent') not in ids: out += walk(e, 0, seen)
        for e in es: out += walk(e, 0, seen)              # a circle of parents, should one ever be written
        return out

    def name(i): e = by[i]; return f'<a href="{link(i)}" data-e>{E(e["names"]["ku"])}</a>'
    def card(e):
        n = Notes(e['sources'], [e['id'], SAME_WORD.get(e['id'])], e['group']); nm = e['names']; st = e['status']
        rows = ''.join(f'<div><dt>{lab}</dt><dd>{n.claim(e[k])}</dd></div>' for k, lab in FACTS if e.get(k))
        fam = ''
        if e.get('parent') in by: fam += f'<p class="fam"><b>{FROM}</b> {name(e["parent"])}</p>'
        if kids.get(e['id']): fam += f'<p class="fam"><b>{BRANCHES}</b> {"، ".join(name(k) for k in kids[e["id"]])}</p>'
        def many(k, lab):
            v = e.get(k) or []
            if isinstance(v, dict): v = [v]
            return f'<h4>{lab}</h4><ul>{"".join(f"<li>{n.claim(c)}</li>" for c in v)}</ul>' if v else ''
        text = ''.join(many(k, lab) for k, lab in TEXTS)
        note = f'<div class="nb"><b>{NOTE}:</b> {n.claim(e["note"])}</div>' if e.get('note') else ''
        aka = f'<p class="aka"><b>{AKA}:</b> {"، ".join(f"<bdi>{E(a)}</bdi>" for a in nm["aka"])}</p>' if nm.get('aka') else ''
        return f'''<article class="ent" id="{e['id']}">
  <h3 class="ent__h">{E(nm['ku'])}</h3>
  <p class="ent__alt">{orig(nm['orig']) if nm.get('orig') else ''}<span lang="en" dir="ltr">{E(nm['en'])}</span></p>
  <p class="tags"><span class="badge st-{st}">{STATUS[st]}</span><span class="badge kind">{E(e['type'])}</span></p>
  {aka}<dl class="facts">{rows}</dl>{fam}{text}{note}{n.listing()}
</article>'''

    pages = [(r, g) for r in RELIGIONS for g in r['groups'] if any(e['group'] == g[0] for e in entries)]
    for i, (r, (g, title, intro)) in enumerate(pages):
        tree = ordered(g)
        names = ''.join(f'<li><a href="#{e["id"]}">{E(e["names"]["ku"])}</a></li>' for e, _ in tree)
        body = (f'<nav class="jump" aria-label="{E(INDEX)}"><ul>{names}</ul></nav>' if len(tree) > 1 else '') + \
            '<div class="ents">' + '\n'.join(card(e) for e, _ in tree) + '</div>' + \
            neighbours(pages, i, lambda p: f'/sects/{p[1][0]}/', lambda p: p[1][1])
        page(f'/sects/{g}/', f'{title} · {r["name"]}', intro, r['name'], title, E(intro), body,
             crumbs=[('/sects/', SECTS), (f'/sects/#{r["id"]}', r['name']), (None, title)],
             chips=[ENTRIES(len(tree)), SRC(len({s['url'] for e, _ in tree for s in e['sources'].values()}))],
             section=('/sects/', SECTS), cls=r['id'])

    tabs, panes = [], []
    for r in RELIGIONS:
        es = [e for e in entries if e['religion'] == r['id']]
        if not es: continue
        blocks = []
        for g, title, intro in r['groups']:
            tree = ordered(g)
            if not tree: continue
            lis = ''.join(
                f'<li class="d{min(d, 3)}" data-st="{e["status"]}" data-s="{key_text(e["names"]["ku"], e["names"].get("orig"), e["names"]["en"], " ".join(e["names"].get("aka") or []))}">'
                f'<a href="{link(e["id"])}" data-e><i class="dot {e["status"]}"></i>{E(e["names"]["ku"])}</a></li>' for e, d in tree)
            blocks.append(f'<section class="grp"><h3><a href="/sects/{g}/">{E(title)}</a><span class="cnt">{num(len(tree))}</span></h3><p>{E(intro)}</p><ul class="names">{lis}</ul></section>')
        fate = Counter(e['status'] for e in es)
        tally = ''.join(f'<span class="tab__st"><i class="dot {k}"></i>{t(fate[k])}</span>' for k, t in TALLY if fate[k])
        tabs.append(f'<a class="tab {r["id"]}" href="#{r["id"]}" data-tab="{r["id"]}"><b>{r["name"]}</b><span>{ENTRIES(len(es))}</span>{tally}</a>')
        panes.append(f'<section class="pane {r["id"]}" id="{r["id"]}"><h2>{r["name"]}</h2><p class="pane__n">{ALIVE(*(fate[k] for k, _ in TALLY))}</p><div class="grps">{"".join(blocks)}</div></section>')
    legend = ''.join(f'<button type="button" class="chip" data-st="{k}" aria-pressed="{"true" if k == "all" else "false"}">{t}</button>' for k, t in FILTERS)
    body = f'''      <nav class="tabs" aria-label="{E(RELS)}">{"".join(tabs)}</nav>
      <div class="tools">{search(FIND_SECT)}<div class="chips" role="group" aria-label="{E(SHOW)}">{legend}</div></div>
      <p class="none" hidden>{NONE}</p>
      {"".join(panes)}
      {words_link()}
      <section class="method">{SECTS_METHOD}</section>
      {dialog()}'''
    urls = {s['url'] for e in entries for s in e['sources'].values()}
    page('/sects/', SECTS_TITLE, SECTS_DESC, SECTS, SECTS_H1, SECTS_LEDE, body, crumbs=[(None, SECTS)],
         chips=[ENTRIES(len(entries)), SRC(len(urls)), EACH], section=('/sects/', SECTS), cls='hub')
    return len(entries), len(urls)


# ---------------------------------------------------------------- shared points
def common(points, gospels, books):
    cats = [c for c in CATS if any(p['cat'] == c[0] for p in points)]
    miss = {p['cat'] for p in points} - {c[0] for c in CATS}
    bad = {t['book'] for p in points for t in p['texts']} - {b[0] for b in BOOKS}
    if miss or bad: sys.exit(f'no name in words.py for: {sorted(miss | bad)}')
    rank = {b[0]: i for i, b in enumerate(BOOKS)}; bname = {b[0]: b[1] for b in BOOKS}
    srt = {'strong': 0, 'medium': 1, 'theme': 2}

    def card(p):
        n = Notes(p['sources'])
        tx = ''
        for t in sorted(p['texts'], key=lambda t: rank[t['book']]):
            work = f'<span lang="en" dir="ltr">{E(t["work"])}</span>' if t.get('work') else ''
            tx += (f'<div class="txt bk-{t["book"]}"><p class="txt__h"><b>{bname[t["book"]]}</b><span>{E(t["ref"])}</span></p>'
                   f'{orig(t["orig"], "p", "txt__o")}<p class="txt__k">{E(t["ku"])}</p>'
                   + (f'<p class="txt__g"><b>{GRADE}:</b> {E(t["grade"])}</p>' if t.get('grade') else '') +
                   f'<p class="txt__l"><a href="{E(fragment(t["url"], t["orig"].split("…")[0].split("...")[0]))}" target="_blank" rel="noopener">{READ}</a>'
                   f'{work}</p></div>')
        def many(k, lab, cls):
            v = p.get(k) or []
            if isinstance(v, dict): v = [v]
            return f'<div class="cmpb {cls}"><h4>{lab}</h4><ul>{"".join(f"<li>{n.claim(c)}</li>" for c in v)}</ul></div>' if v else ''
        return f'''<article class="ent pt" id="{p['id']}">
  <h3 class="ent__h">{E(p['title'])}</h3>
  <p class="tags"><span class="badge s-{p['strength']}">{STRENGTH[p['strength']]}</span></p>
  <div class="txts">{tx}</div>
  {many('common', SAME, 'same')}{many('different', DIFF, 'diff')}{many('history', HIST, 'hist')}{n.listing()}
</article>'''

    for i, (c, title, intro) in enumerate(cats):
        ps = sorted((p for p in points if p['cat'] == c), key=lambda p: srt[p['strength']])
        names = ''.join(f'<li><a href="#{p["id"]}">{E(p["title"])}</a></li>' for p in ps)
        body = f'<nav class="jump" aria-label="{E(INDEX)}"><ul>{names}</ul></nav><div class="ents">' + '\n'.join(card(p) for p in ps) + '</div>' + \
            neighbours(cats, i, lambda c: f'/common/{c[0]}/', lambda c: c[1])
        page(f'/common/{c}/', f'{title} · {COMMON}', intro, COMMON, title, E(intro), body, crumbs=[('/common/', COMMON), (None, title)],
             chips=[POINTS(len(ps)), TXTS(sum(len(p['texts']) for p in ps))], section=('/common/', COMMON))

    def catalogue(kind, items, path, title, h1, lede, groups, field):
        def one(e):
            n = Notes(e['sources']); nm = e['names']
            rows = ''.join(f'<div><dt>{lab}</dt><dd>{n.claim(e[k])}</dd></div>' for k, lab in (('date', DATE), ('language', LANG)) if e.get(k))
            ab = e.get('about') or []; ab = [ab] if isinstance(ab, dict) else ab
            q = f'<div class="nb"><b>{WITH_QURAN}:</b> {n.claim(e["quran"])}</div>' if e.get('quran') else ''
            rd = f'<p class="txt__l"><a href="{E(e["read"]["url"])}" target="_blank" rel="noopener">{READ_TEXT}</a><span lang="en" dir="ltr">{E(e["read"].get("title"))}</span></p>' if e.get('read') and e['read'].get('url') else ''
            sv = f'<p class="tags"><span class="badge kind">{SURVIVES[e["survives"]]}</span></p>' if e.get('survives') else ''
            return f'<article class="ent" id="{e["id"]}"><h3 class="ent__h">{E(nm["ku"])}</h3><p class="ent__alt">{orig(nm["orig"]) if nm.get("orig") else ""}<span lang="en" dir="ltr">{E(nm["en"])}</span></p>{sv}<dl class="facts">{rows}</dl><ul>{"".join(f"<li>{n.claim(c)}</li>" for c in ab)}</ul>{q}{rd}{n.listing()}</article>'
        body = f'<div class="tools">{search(FIND_BOOK)}</div><p class="none" hidden>{NONE}</p>'
        left = {e[field] for e in items} - {g[0] for g in groups}
        if left: sys.exit(f'{kind}: no name in words.py for {sorted(left)}')
        for g, t in groups:
            es = [e for e in items if e[field] == g]
            if es: body += f'<section class="cat"><h2 id="{g}">{t} <span class="cnt">{num(len(es))}</span></h2><div class="ents">{"".join(one(e) for e in es)}</div></section>'
        page(path, title, lede, COMMON, h1, E(lede), body, crumbs=[('/common/', COMMON), (None, title)], chips=[ENTRIES(len(items))], section=('/common/', COMMON), cls='cata')
    if gospels: catalogue('gospels', gospels, '/common/gospels/', GOSPELS, GOSPELS_H1, GOSPELS_LEDE, GOSPEL_CLASSES, 'class')
    if books: catalogue('books', books, '/common/books/', BOOKS_T, BOOKS_H1, BOOKS_LEDE, FAITHS, 'faith')

    cnt = Counter(b for p in points for b in {t['book'] for t in p['texts']})
    chips = ''.join(f'<button type="button" class="chip bk-{b}" data-bk="{b}" aria-pressed="false">{t}<span class="cnt">{num(cnt[b])}</span></button>' for b, t in BOOKS if cnt[b])
    blocks = ''
    for c, title, intro in cats:
        lis = ''
        for p in sorted((p for p in points if p['cat'] == c), key=lambda p: srt[p['strength']]):
            bs = sorted({t['book'] for t in p['texts']}, key=rank.get)
            lis += (f'<li data-bk="{" ".join(bs)}" data-s="{key_text(p["title"], *(t["ref"] + " " + (t.get("work") or "") for t in p["texts"]))}">'
                    f'<a href="/common/{c}/#{p["id"]}" data-e><b>{E(p["title"])}</b><span class="bks">{"".join(f"<i class=bk-{b}>{bname[b]}</i>" for b in bs)}</span></a></li>')
        n = sum(p['cat'] == c for p in points)
        blocks += f'<section class="grp" id="{c}"><h3><a href="/common/{c}/">{title}</a><span class="cnt">{num(n)}</span></h3><p>{E(intro)}</p><ul class="pts">{lis}</ul></section>'
    cards = ''
    if gospels: cards += f'<a class="item" href="/common/gospels/"><span class="item__text"><span class="item__title">{GOSPELS_H1}</span><span class="item__lede">{ENTRIES(len(gospels))} · {E(GOSPELS_LEDE)}</span></span></a>'
    if books: cards += f'<a class="item" href="/common/books/"><span class="item__text"><span class="item__title">{BOOKS_H1}</span><span class="item__lede">{ENTRIES(len(books))} · {E(BOOKS_LEDE)}</span></span></a>'
    urls = {s['url'] for p in points + gospels + books for s in (p.get('sources') or {}).values()} | {t['url'] for p in points for t in p['texts']}
    body = f'''      <div class="two">{cards}</div>
      <div class="tools">{search(FIND_POINT)}<p class="tools__t">{PICK}</p><div class="chips" role="group" aria-label="{E(PICK)}">{chips}</div><p class="tools__n" aria-live="polite"></p></div>
      <p class="none" hidden>{NONE}</p>
      <div class="grps">{blocks}</div>
      {words_link()}
      <section class="method">{COMMON_METHOD}</section>
      {dialog()}'''
    page('/common/', COMMON_TITLE, COMMON_DESC, COMMON, COMMON_H1, COMMON_LEDE, body, crumbs=[(None, COMMON)],
         chips=[POINTS(len(points)), TXTS(sum(len(p['texts']) for p in points)), SRC(len(urls))], section=('/common/', COMMON), cls='hub')
    return len(points), len(urls)


# ---------------------------------------------------------------- the explained words
def words(items):
    """One page with every explained word. The small window reads the word's explanation from here, and
    without JavaScript the word is a link to it."""
    left = {w['cls'] for w in items} - {c for c, _ in WORD_CLASSES}
    if left: sys.exit(f'glossary: no name in words.py for {sorted(left)}')
    def one(w):
        n = Notes(w['sources'], TERMS.href); nm = w['names']
        return (f'<article class="ent wd" id="{w["id"]}"><h3 class="ent__h">{E(nm["ku"])}</h3><p class="ent__alt">{orig(nm["orig"]) if nm.get("orig") else ""}<span lang="en" dir="ltr">{E(nm["en"])}</span></p>'
                f'<div class="wd__t">{"".join(f"<p>{n.claim(c)}</p>" for c in w["about"])}</div>{n.listing()}</article>')
    body = f'<div class="tools">{search(FIND_WORD)}</div><p class="none" hidden>{NONE}</p>'
    for c, t in WORD_CLASSES:
        ws = sorted((w for w in items if w['cls'] == c), key=lambda w: [ORDER.find(x) for x in w['names']['ku']])
        if ws: body += f'<section class="cat"><h2 id="{c}">{t} <span class="cnt">{num(len(ws))}</span></h2><div class="ents wds">{"".join(one(w) for w in ws)}</div></section>'
    page(WORDS_AT, WORDS_H1, WORDS_LEDE, SECTS, WORDS_H1, E(WORDS_LEDE), body, crumbs=[('/sects/', SECTS), (None, WORDS_H1)],
         chips=[WORDS_N(len(items))], section=('/sects/', SECTS), cls='cata')


def main():
    global TERMS
    d = load()
    TERMS = Terms(d['glossary'], d['sects']); TERMS.words = len(d['glossary'])
    if d['sects']: print('sects: %d entries, %d sources' % sects(d['sects']))
    if d['common']: print('common: %d points, %d sources' % common(d['common'], d['gospels'], d['books']))
    if d['glossary']:
        words(d['glossary'])
        idle = [w['id'] for w in d['glossary'] if not TERMS.count[w['id']]]
        print(f"words: {len(d['glossary'])} explained, {sum(TERMS.count.values())} places marked" + (f'; never met: {" ".join(idle)}' if idle else ''))
        if '--terms' in sys.argv: print(' '.join(f'{i}:{n}' for i, n in TERMS.count.most_common()))
    for f in glob.glob(os.path.join(ROOT, 'sects', '**', 'index.html'), recursive=True) + glob.glob(os.path.join(ROOT, 'common', '**', 'index.html'), recursive=True):
        if f not in WRITTEN and MARK in open(f, encoding='utf8').read(1500):
            os.remove(f); print('removed', os.path.relpath(f, ROOT))
    print(len(WRITTEN), 'pages')
main()

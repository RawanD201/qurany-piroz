#!/usr/bin/env python3
"""Builds /preservation/ («پاراستنی قورئان») from scripts/preservation/content.py. See PRESERVATION.md.

    python3 -B scripts/build-preservation.py            writes preservation/index.html
    python3 -B scripts/build-preservation.py --check    looks for every quoted phrase on its source's page
                                                        (pages are kept in .cache/faiths, so a second run is quick)
"""
from sourced_page import Page, ar_num, esc

p = Page('preservation')
c, t, ps, picture, place, land = p.c, p.t, p.ps, p.picture, p.place, p.land

V = '20261229a'          # of preservation.css and preservation.js: change it when they change
TITLE = 'پاراستنی قورئان'
LEDE = 'پاراستن واتە چی، قورئان چۆن پارێزراوە و ئایا بەڕاستی پارێزراوە؟ بە وێنەی دەستنووسەکان، نەخشە و بەڵگەوە.'
DESC = 'پاراستنی قورئان واتە چی، چۆن بە لەبەرکردن و نووسین پارێزراوە و دەستنووسە کۆنەکان چی دەڵێن؟ بە وێنە، دایەگرام، نەخشە و سەرچاوەوە.'


# ---------------------------------------------------------------- the maps
LAND = p.lands()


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
    return p.sources('کەناراوەکانی نەخشەکان', 'وێنەکان لە Wikimedia Commonsـەوە وەرگیراون، بچووک کراونەتەوە و وێنەی مزگەوتەکە بڕدراوە.')


if __name__ == '__main__':
    p.run(p.html(TITLE, LEDE, DESC, [f'/preservation/preservation.css?v={V}'], V, SECTIONS, sources))

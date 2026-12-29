#!/usr/bin/env python3
"""Builds /scriptures/ («تەورات و ئینجیل چەندە گۆڕاون؟») from scripts/scriptures/content.py. See SCRIPTURES.md.

    python3 -B scripts/build-scriptures.py            writes scriptures/index.html
    python3 -B scripts/build-scriptures.py --check    looks for every quoted phrase on its source's page
                                                      (pages are kept in .cache/faiths, so a second run is quick)
"""
from sourced_page import Page, ar_num, esc

p = Page('scriptures')
c, t, ps, picture, place, land = p.c, p.t, p.ps, p.picture, p.place, p.land

V = '20261229a'          # of scriptures.css: change it when it changes
PV = '20261229a'         # of preservation.css and preservation.js, which this page uses too
TITLE = 'تەورات و ئینجیل چەندە گۆڕاون؟'
LEDE = 'کتێبەکانی جوولەکە و مەسیحییەکان چەند گۆڕانیان بەسەردا هاتووە و تا چەند جێی متمانەن؟ بە دەستنووس، نموونە، دایەگرام و نەخشەوە، لە ڕوانگەیەکی بێلایەنەوە.'
DESC = 'تەورات، ئینجیل، میشنا و تەلموود چەند گۆڕانیان بەسەردا هاتووە، چی بووە بە چی، دەستنووسە کۆنەکان چی دەڵێن و تا چەند جێی متمانەن؟ هەر قسەیەک بە سەرچاوەوە.'
thousands = lambda n: ar_num(f'{n:,}'.replace(',', '٬'))


# ---------------------------------------------------------------- the diagrams
def bars(rows, top, show):
    """One bar for each row, from 0: solid up to the low figure, lighter up to the high one."""
    out = ''
    for name, lo, hi, ev in rows:
        w = lambda v: f'{v / top * 100:.2f}%'
        more = f'<i class="bars__hi" style="inset-inline-start:{w(lo)};width:{w(hi - lo)}"></i>' if hi > lo else ''
        low = f'<i class="bars__lo" style="width:{w(lo)}"></i>' if lo else ''
        val = f'تا {show(hi)}' if not lo else show(lo) + (f' – {show(hi)}' if hi > lo else '')
        out += f'<li><b>{esc(name)}</b><span class="bars__v">{val}{t(ev)}</span><span class="bars__t" aria-hidden="true">{low}{more}</span></li>'
    return f'<ul class="bars">{out}</ul>'


def meter(n, of): return '<span class="meter" aria-hidden="true">' + ''.join(f'<i{" class=on" if i < n else ""}></i>' for i in range(of)) + '</span>'


def books():
    rate = lambda label, n: f'<span class="rate"><small>{label}</small>{meter(n, 3)}<b>{c.WORDS[n]}</b></span>'
    out = ''
    for key, name, text, author, why in c.BOOKS:
        body = ''.join(f'<h4>{h}</h4><p>{t(x)}</p>' for h, x in zip(('دەق', 'سەرچاوە' if key == 'quran' else 'نووسەر'), why))
        out += (f'<details class="proof book" id="b-{key}"><summary><span class="book__h"><b>{esc(name)}</b>{rate("دەق", text)}{rate("سەرەتا", author)}</span></summary>'
                f'<div class="proof__body">{body}</div></details>')
    return ('<p class="key"><span><b>دەق:</b> لە کۆنترین دەستنووسەوە تا ئەمڕۆ</span><span><b>سەرەتا:</b> نووسەر و نزیکی لە ڕووداوەکان</span></p>'
            f'<div class="books">{out}</div><p class="fig__n">{t(c.BOOKS_NOTE)}</p>')


def canon():
    C = c.CANON
    rows = ''.join(f'<tr><th scope="row">{esc(a)}</th><td>{esc(b)}{t(e)}</td></tr>' for a, b, e in C['rows'])
    return f'<h3>{esc(C["title"])}</h3><table class="canon"><tbody>{rows}</tbody></table><p class="fig__n">{t(C["note"])}</p>'


def gap():
    G = c.GAP; lo, hi = -600, 1400
    pc = lambda y: f'{(y - lo) / (hi - lo) * 100:.2f}%'
    span = lambda ab, k: f'<i class="g g--{k}" style="inset-inline-start:{pc((ab[0] + ab[1]) / 2)};width:max({"10px" if k != "p" else "16px"},{(ab[1] - ab[0]) / (hi - lo) * 100:.2f}%)"></i>'
    rows = ''
    for name, w, first, full, words in G['rows']:
        a, b = sorted((sum(w) / 2, sum(full) / 2))
        line = f'<i class="g-line" style="inset-inline-start:{pc(a)};width:{(b - a) / (hi - lo) * 100:.2f}%"></i>'
        rows += (f'<li><b>{esc(name)}</b><span class="gap__t" aria-hidden="true"><i class="gap__q" style="inset-inline-start:{pc(610)}"></i>{line}{span(first, "p")}{span(w, "w")}{span(full, "c")}</span>'
                 f'<span class="gap__n">{t(words)}</span></li>')
    ticks = ''.join(f'<i style="inset-inline-start:{pc(y)}">{x}</i>' for y, x in ((-400, '٤٠٠ پ.ز'), (1, '١ ز'), (400, '٤٠٠'), (800, '٨٠٠'), (1200, '١٢٠٠')))
    return (f'<figure class="fig"><figcaption class="fig__t">{esc(G["title"])}</figcaption>'
            '<p class="key"><span><i class="k k--w"></i>نووسین</span><span><i class="k k--p"></i>کۆنترین پارچە</span><span><i class="k k--c"></i>کۆنترین نوسخەی تەواو</span><span><i class="k k--q"></i>سەرەتای دابەزینی قورئان</span></p>'
            f'<ul class="gap">{rows}<li class="gap__axis" aria-hidden="true"><span class="gap__t">{ticks}</span></li></ul><p class="fig__n">{t(G["note"])}</p></figure>')


def numbered(name, m):
    """A map with numbers on it, and what each number is under it."""
    L = LAND[name]; items = ''
    over = [('span', 'sea', *place(L, lon, lat), sea) for lon, lat, sea in m['seas']]
    for i, (lon, lat, town, what) in enumerate(m['places'], 1):
        over.append(('b', 'num', *place(L, lon, lat), ar_num(i)))
        items += f'<li><b>{esc(town)}</b> <span>{t(what)}</span></li>'
    return f'<figure class="fig"><figcaption class="fig__t">{esc(m["title"])}</figcaption>{land(L, "", over, m["alt"])}<ol class="towns">{items}</ol></figure>'


LAND = p.lands()


# ---------------------------------------------------------------- the sections
def much():
    E, out = c.ESTIMATES, ''
    for name, what, ex, words in c.KINDS:
        link = f' <a href="#{ex if ex.endswith("-q") else "ex-" + ex}">{esc(words)}</a>' if ex else ''
        out += f'<li><b>{esc(name)}</b> {t(what)}{link}</li>'
    fig = (f'<figure class="fig"><figcaption class="fig__t">{esc(E["title"])}</figcaption>{bars(E["rows"], 750000, thousands)}'
           f'<p class="key"><span><i class="sw sw--lo"></i>کەمترین مەزەندە</span><span><i class="sw sw--hi"></i>زۆرترین</span></p><p class="fig__n">{t(E["note"])}</p></figure>')
    return f'<p>{t(c.KINDS_INTRO)}</p><ul class="points kinds">{out}</ul>{fig}{ps(c.KINDS_END)}'


def each(): return ps(c.BOOKS_INTRO) + books() + canon()


def examples():
    out = f'<p>{t(c.EX_INTRO)}</p>'
    for _, group, items in c.EXAMPLES:
        out += f'<h3 class="exs">{esc(group)}</h3>'
        for key, title, kind, sure, a, b, why, pic in items:
            side = lambda x: f'<div><small>{esc(x[0])}</small><p>{esc(x[1])}</p></div>'
            fig = picture(pic[0], pic[1], pic[2], pic[3]) if pic else ''
            out += (f'<section class="chg" id="ex-{key}"><h4>{esc(title)}</h4><p class="where">{esc(kind)} · {esc(sure)}</p>'
                    f'<div class="ba">{side(a)}{side(b)}</div>{fig}'
                    f'<details class="proof"><summary>چۆن دەزانین؟</summary><div class="proof__body">{ps(why)}</div></details></section>')
    return out


def manuscripts():
    out = ps(c.MSS_INTRO) + gap()
    out += picture('qumran', 'ئەشکەوتەکانی قومران لە گردێکی وشکی نزیک دەریای مردوو', 'ئەشکەوتەکانی قومران، کە تۆمارەکانیان لێ دۆزرایەوە.')
    Q = c.QUMRAN; rows = [(n, a, b, '') for n, a, b in Q['rows']]
    out += (f'<figure class="fig"><figcaption class="fig__t">{esc(Q["title"])}</figcaption><p class="fig__n">{t(Q["intro"])}</p>{bars(rows, 60, lambda v: ar_num(v) + "٪")}'
            f'<p class="key"><span><i class="sw sw--lo"></i>کەمترین ژمارە</span><span><i class="sw sw--hi"></i>زۆرترین</span></p><p class="fig__n">{t(Q["note"])}</p></figure>')
    for key, name, where, img, alt, facts in c.MSS:
        body = f'<div><h3>{esc(name)}</h3><p class="where">{esc(where)}</p>{ps(facts)}</div>'
        out += f'<section class="ms{"" if img else " ms--text"}" id="ms-{key}">{picture(img, alt) if img else ""}{body}</section>'
    return out + numbered('found', c.MAP_FOUND) + numbered('now', c.MAP_NOW)


def views():
    who = ''.join(f'<div class="school"><b>{esc(n)}</b>{ps(x)}</div>' for n, x in c.VIEWS)
    return f'<p>{t(c.VIEWS_INTRO)}</p><div class="schools">{who}</div><p>{t(c.VIEWS_END)}</p>'


def trust():
    out = ''.join(f'<li><h3>{esc(q)}</h3><p class="lvl">{meter(n, 4) if n else ""}<b>{esc(word)}</b></p><p>{t(text)}</p></li>' for q, n, word, text in c.LEVELS)
    return f'<p>{t(c.LEVELS_INTRO)}</p><ol class="levels">{out}</ol><p class="verdict">{t(c.VERDICT)}</p>'


def hard():
    qs = ''.join(f'<details class="proof" id="{k if k.endswith("-q") else "q-" + k}"><summary>{esc(q)}</summary><div class="proof__body">{ps(a)}</div></details>' for k, q, a in c.HARD)
    return f'<p>{t(c.HARD_INTRO)}</p>{qs}'


def weak(): return f'<p>{t(c.WEAK_INTRO)}</p><ul class="points">' + ''.join(f'<li><b>{esc(a)}</b> {t(b)}</li>' for a, b in c.WEAK) + '</ul>'


SECTIONS = [('much', 'چەند و چ جۆرە گۆڕانێک؟', much, 1), ('each', 'هەر کتێبێک تا چەند جێی متمانەیە؟', each, 1),
            ('examples', 'چی بووە بە چی؟', examples, 0), ('manuscripts', 'کۆنترین دەستنووسەکان چی دەڵێن؟', manuscripts, 0),
            ('views', 'جوولەکە، مەسیحی و موسڵمان چی دەڵێن؟', views, 0), ('trust', 'کەواتە، جێی متمانەن؟', trust, 0),
            ('hard', 'پرسیارە قورسەکان', hard, 0), ('weak', 'پشت بە چ بەڵگەیەک نەبەستین؟', weak, 0)]


def sources():
    return p.sources('کەناراوەکانی نەخشەکان', 'وێنەکان لە Wikimedia Commonsـەوە وەرگیراون و بچووک کراونەتەوە. وێنەی سانت گالن ٦٣، تۆماری ئیشایا و P52 بڕدراون.')


if __name__ == '__main__':
    p.run(p.html(TITLE, LEDE, DESC, [f'/preservation/preservation.css?v={PV}', f'/scriptures/scriptures.css?v={V}'], PV, SECTIONS, sources))

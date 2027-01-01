"""The posters that bring all twenty of the app's pictures together: four ideas, each upright and wide, A4 (and, being
drawn in lines, just as sharp on A3). Each has one large QR code. Every one takes the words of its language (kit.Words)."""
import html, json
from kit import Poster, V, R, logo
from art import tile, badge, pt, moon, bee, ark, wave, compass, pin, bubble, mushaf

P, L = (210, 297), (297, 210)
TOGETHER = []


def poster(title):
    """title: what the poster is called, from the words."""
    def add(f):
        TOGETHER.append((title, f)); return f
    return add


# 1. A wall of tiles around the code.

@poster(lambda T: T.one('all'))
def tiles_upright(T):
    p = Poster(T, *P, '#ffcf3f', '#1b1b20'); w, h = 42, 297 / 7
    p.text(12, 6.5, 186, T.one('all'), 25, 900, lh=1.3, fit=True)
    cells = [(c, 1) for c in range(5)] + [(c, r) for r in (2, 3, 4) for c in (0, 4)] + [(c, r) for r in (5, 6) for c in range(5)]
    cells.remove((2, 6))
    for i, (c, r) in enumerate(cells): tile(p, c * w, r * h, w + .1, h + .1, i, 3.5 * (r == 6))
    p.draw(f'<rect x="{w}" y="{2 * h}" width="{3 * w}" height="{3 * h}" fill="#fff"/>')
    p.qr(105 - 41 * 1.22, 2 * h + .5, 2.44, card=None)
    p.cta(w + 6, 2 * h + (99 if T.lang == 'ckb' else 99.6), 3 * w - 12, 11, small=6.2)
    mark(p, 2 * w + 11, 6 * h + 4, 20); p.text(2 * w + (0 if T.lang == 'ckb' else 2), 6 * h + 26.5, w - (0 if T.lang == 'ckb' else 4), T.app, 5.6, 900, fit=True)
    return p


@poster(lambda T: T.one('all'))
def tiles_wide(T):
    p = Poster(T, *L, '#ffcf3f', '#1b1b20'); w, h = 297 / 7, 42
    for i, (c, r) in enumerate((c, r) for r in range(5) for c in ((6, 5, 1, 0) if T.rtl else (0, 1, 5, 6))): tile(p, c * w, r * h, w + .1, h + .1, i, 3.5 * (r == 4))
    x = 2 * w; p.text(x + 5, 12, 3 * w - 10, T.one('all'), 20, 900, lh=1.3, fit=True)
    p.draw(f'<rect x="{x}" y="{h}" width="{3 * w}" height="{3 * h}" fill="#fff"/>')
    p.qr(148.5 - 41 * 1.22, h + .5, 2.44, card=None); p.cta(x + 6, h + (99 if T.lang == 'ckb' else 99.6), 3 * w - 12, 11, small=6.2)
    mark(p, p.mx(148.5 + 22, 22), 4 * h + 10, 22); p.text(p.mx(x + 4, 76), 4 * h + 12, 76, T.app, 11, 900, lh=1.6, fit=True)
    return p


def mark(p, x, y, s):
    """The app's picture."""
    p.html.append(f'<img src="{logo()}" style="left:{x}mm;top:{y}mm;width:{s}mm;height:{s}mm;border-radius:{s * .23}mm" alt="">')


# 2. One scene: the code is the screen of a phone, and the pictures live around it.

def scene(p, cx, top, ground, radii):
    """The phone stands at cx with its top at `top`; the sea begins at `ground`."""
    w = 98; x = cx - w / 2; cy = top + 62
    for r, c in zip(radii, ('#3a3f8f', '#8a3f8a', '#e2553f', '#f0a92e', '#ffd98a')): p.draw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{c}"/>')
    r = (radii[0] + radii[1]) / 2
    for i in range(11): p.draw(moon(*pt(cx, cy, r, (75 - i * 15) * (1 if p.T.rtl else -1)), 6.2, [.06, .13, .2, .3, .4, .5, .6, .7, .8, .87, .94][i], '#262b6b'))
    p.draw(wave(ground, 4, 44, '#2b8c93', -30))
    p.draw(f'<path d="M{x + 2} {top + 62}V{top + 34}a{w / 2 - 2} {w / 2 - 2} 0 0 1 {w - 4} 0V{top + 62}" fill="none" stroke="#33100a" stroke-width="8"/>')
    p.draw(f'<rect x="{x}" y="{top}" width="{w}" height="190" rx="12" fill="#1a1c26"/><rect x="{x + 4}" y="{top + 4}" width="{w - 8}" height="182" rx="8.500" fill="#fff"/><rect x="{cx - 12}" y="{top + 7}" width="24" height="6" rx="3" fill="#1a1c26"/>')
    p.draw(f'<rect x="{x - 13}" y="{top + 48}" width="15.500" height="42" rx="7" fill="#ff7d5c" stroke="#33100a" stroke-width="2.200"/><rect x="{x + w - 2.500}" y="{top + 48}" width="15.500" height="42" rx="7" fill="#ff7d5c" stroke="#33100a" stroke-width="2.200"/>')
    m = 2.08; p.qr(cx - 20.5 * m, top + 14.5, m, card=None); p.cta(x + 8, top + 100.5, w - 16, 9.4, '#1b1b20', small=5.2)


@poster(lambda T: T.one('world'))
def scene_upright(T):
    p = Poster(T, *P, '#1b2250', '#fff'); a, b = T.lines('world')
    scene(p, 105, 104, 216, (106, 89, 79, 70, 62))
    p.text(12, 11.5, 186, a, 23.5, 900, lh=1.25, fit=True); p.text(12, 42, 186, b, 11, 800, '#ffd98a', lh=1.4)
    p.draw('<path d="M150 236Q168 208 196 206T240 214V300H150Z" fill="#f3c776"/>' + ''.join(f'<path d="M{154 + i * 6} {240 + i * 1.5}Q{172 + i * 5} {214 + i * 6} {196 + i * 3} {212 + i * 6}T240 {220 + i * 6}" fill="none" stroke="#c98a35" stroke-width=".700"/>' for i in range(6)))
    p.draw(pin(178, 217, 1.1) + pin(198, 209, 1.5)); p.draw(ark(30, 220, .82)); p.draw(bee(187, 160, .74, 8)); p.draw(bubble(T, 23, 172, .95))
    p.draw(wave(233, 4, 36, '#17707a', -12) + wave(251, 4, 30, '#0d525c', -24))
    p.draw(compass(30, 262, 19)); p.draw(mushaf(172, 260, 1.45))
    x, w, b = (56, 88, 56) if T.lang == 'ckb' else (54.5, 84, 47.5)
    p.text(x, 255.5, w, T.facts, 8, 900, fit=True); p.text(x, 266.5, w, T.facts2, 5.2, 700, '#bfe6e4', fit=True); p.brand(b, 280, 98, 6)
    return p


@poster(lambda T: T.one('world'))
def scene_wide(T):
    # The sun's rings fill the left, so the words keep to the right edge in every language.
    p = Poster(T, *L, '#1b2250', '#fff'); a, b = T.lines('world'); side = 'start' if T.rtl else 'end'
    scene(p, 92, 40, 154, (99, 82, 74, 67, 60))
    p.draw('<path d="M196 170Q222 136 262 134T330 144V230H196Z" fill="#f3c776"/>' + ''.join(f'<path d="M{202 + i * 7} {172 + i * 1.5}Q{226 + i * 6} {142 + i * 6} {262 + i * 3} {140 + i * 6}T330 {150 + i * 6}" fill="none" stroke="#c98a35" stroke-width=".800"/>' for i in range(6)))
    p.draw(pin(236, 146, 1.2) + pin(262, 135, 1.6) + ark(176, 158, .8) + bee(214, 112, .85, 8) + bubble(T, 16, 124, .84))
    p.draw(wave(172, 4, 40, '#17707a', -12) + wave(189, 4, 34, '#0d525c', -24)); p.draw(compass(24, 182, 20)); p.draw(mushaf(268, 182, 1.35))
    p.text(160, 11, 126, a, 20.5, 900, lh=1.3, fit=True, align=side); p.text(160, 40.5, 126, b, 13, 800, '#ffd98a', lh=1.4, align=side)
    p.text(192, 64, 94, f'{T.facts}<br>{T.facts2}', 5.9, 700, align=side, lh=1.6); p.brand(150, 194, 90, 6.4)
    return p


# 3. A ring of twenty pictures around the code, like the beads of a rosary.

def ring(p, cx, cy, r, b, m):
    p.draw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#2a1433" stroke-width="1.200"/><circle cx="{cx}" cy="{cy}" r="{r - b - 3}" fill="#fff"/>')
    for i in range(20):
        x, y = pt(cx, cy, r, (i + .5) * 18); p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{b + .9}" fill="#2a1433"/>'); badge(p, x, y, b, [0, 3, 6, 9, 12, 15, 18, 1, 4, 7, 10, 13, 16, 19, 2, 5, 8, 11, 14, 17][i])
    p.qr(cx - 20.5 * m, cy - 20.5 * m, m, card=None)


def one_app(T):
    if T.lang == 'ckb': return 'لە قورئان تێبگە، لە یەک ئەپدا'
    return f'{T.one("understand")}{"، " if T.rabar else "，" if T.lang == "zh-Hans" else "、" if T.lang == "ja" else ", "}{T.one("all") if T.rtl or T.lang in ("zh-Hans", "ja", "hi", "bn") else T.one("all")[0].lower() + T.one("all")[1:]}'


@poster(one_app)
def ring_upright(T):
    p = Poster(T, *P, '#ffe3c2', '#2a1433')
    p.text(12, 10, 186, T.one('understand'), 24.5, 900, lh=1.3, fit=True)
    ring(p, 105, 147, 88.5, 12.6, 2.44)
    p.cta(20, 249, 170, 13.5, small=7.4); p.brand(0, 280, 210, 6)
    return p


@poster(one_app)
def ring_wide(T):
    p = Poster(T, *L, '#ffe3c2', '#2a1433')
    ring(p, 105, 105, 88.5, 12.6, 2.44)
    if T.lang == 'ckb':
        a, b = T.lines('understand'); p.text(208, 18, 82, a, 24, 900, lh=1.3, fit=True); p.text(208, 47, 82, b, 30, 900, lh=1.3, fit=True)
    else: p.text(208, 18, 80, T.understand, 27, 900, lh=1.25)
    p.text(208, 98, 82, T.each, 8, 700, '#a3315a', lh=1.5); p.cta(208, 136, 82, 12, small=5.8); p.brand(208, 178, 82, 7)
    return p


# 4. Nothing but words, each line as wide as the page.

COLOURS = ('#ffc94d', '#ff6b6b', '#8fc1ff', '#f2ad3c', '#5fd0ff', '#ff9a6b', '#8fe0a8', '#d3a4ff', '#ff7aa8', '#ffe3a1', '#a99bff', '#d3ee45', '#ff5c86', '#6fd8cd', '#fdf3d0')
LINES = (2, 1, 2, 3, 2, 2, 3)   # how many of the Kurdish words share each line; kit.SCRIPT cuts those of other languages


def words(p, x, y, w, h):
    T = p.T; both = list(zip(T.wall, COLOURS)); box = f'left:{x}mm;top:{y}mm;width:{w}mm;height:{h}mm'
    if T.lang != 'ckb':
        p.html.append(f'<div class="stack" data-words="{html.escape(json.dumps(both, ensure_ascii=False))}" data-font="{T.v}" style="{box}"></div>'); return
    it = iter(both); rows = ''.join('<div class="line" style="font:900 30mm/1.16 Vazirmatn;white-space:nowrap;width:max-content;transform-origin:100% 0">'
                                    + ' '.join('<span style="color:{1}">{0}</span>'.format(*next(it)) for _ in range(n)) + '</div>' for n in LINES)
    p.html.append(f'<div class="stack" style="{box}">{rows}</div>')


@poster(lambda T: T.wall_title)
def words_upright(T):
    p = Poster(T, *P, '#15151a', '#fff')
    words(p, 12, 11, 186, 184); m = 2.06; p.qr(12, 201, m, rx=1.6)
    x, w, a = (100, 98, 'start') if T.lang == 'ckb' else (105, 92, 'center'); p.text(x, 200, w, T.all, 16.5, 900, lh=1.3, align=a); p.cta(x, 247, w, 10.6, small=6.2); p.brand(x, 272, w, 7, align=a)
    return p


@poster(lambda T: T.wall_title)
def words_wide(T):
    p = Poster(T, *L, '#15151a', '#fff')
    words(p, 112, 10, 174, 190); m = 2.24; p.qr(11, 12, m, rx=1.6)
    p.cta(11, 107, 91.8, 10.6, small=6); p.text(11, 135, 91.8, T.all, 17, 900, '#ffc94d', lh=1.3); p.brand(11, 185, 91.8, 7)
    return p


# Wide ones in twos, as the page stacks them.
TOGETHER[:] = [next(t for t in TOGETHER if t[1] is f) for f in (tiles_upright, tiles_wide, scene_wide, scene_upright, ring_upright, ring_wide, words_wide, words_upright)]

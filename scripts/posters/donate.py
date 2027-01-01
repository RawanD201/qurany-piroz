"""The three donation posters of /donations, A3, in every language but Central Kurdish, whose own are the originals: they
were made apart from these, and /posters/donate-1.pdf to donate-3.pdf are those files. Each has one large QR code that
opens the donations page, and the same words in two more languages beside it."""
import math
import kit
from kit import Poster, ROOT, V, R

URL = 'https://www.qurany-piroz.com/donations'
MATRIX = kit.matrix(URL)
W, H = 297, 420
DONATE = []


class Donation(Poster):
    EDGE, SIDE, SMALL = 10, 16, 4

    def __init__(self, T, bg, ink):
        super().__init__(T, W, H, bg, ink)

    def code(self, x, y, m, card=None):
        """The QR code; card is the white ground around it, where there is one: x, y, side, corner."""
        if card: a, b, s, r = card; self.draw(f'<rect x="{a}" y="{b}" width="{s}" height="{s}" rx="{r}" fill="#fff"/>')
        self.draw(f'<g transform="translate({x} {y}) scale({m})" fill="#000" shape-rendering="crispEdges">{kit.code(MATRIX)}</g>')
        n = len(MATRIX); self.qrs.append((x, y, m)); self.cards.append((x - 2 * m, y - 2 * m, (n + 4) * m) if not card else card[:3])

    def pay(self, x, y, w, per_row, h, border=''):
        """The ways to pay, each with its own sign."""
        each = (w - 2.4 * (per_row - 1)) / per_row
        for i, (f, name) in enumerate((('fib-logo.svg', 'FIB'), ('qi-logo.svg', 'Qi'), ('fastpay-logo.png', 'FastPay'), ('asiapay-logo.png', 'AsiaPay'))):
            c = i % per_row; a = x + (per_row - 1 - c if self.T.rtl else c) * (each + 2.4); b = y + i // per_row * (h + 2.4); red = name == 'AsiaPay'
            self.html.append(f'<div style="left:{a:.3f}mm;top:{b:.3f}mm;width:{each:.3f}mm;height:{h}mm;border-radius:2.5mm;display:flex;align-items:center;justify-content:center;background:{"#ff2100" if red else "#fff"};{"border:.45mm solid " + ("#ff2100" if red else border) if border else ""}">'
                             f'<img src="{(ROOT / f).as_uri()}" alt="{name}" style="display:block;max-width:{min(22, each - 3.6):.1f}mm;max-height:{h * .62:.2f}mm"></div>')


def others(T):
    """«Scan to donate» in two more languages."""
    return [kit.words(l).give_scan for l in {'en': ('ar', 'ckb'), 'ar': ('en', 'ckb')}.get(T.lang, ('en', 'ar'))]


def add(f):
    DONATE.append((lambda T: T.one(f.__name__), f)); return f


@add
def give1(T):
    """The book stand of the app's picture holds the code."""
    p = Donation(T, '#ffd557', '#1b1c22'); site = 'www.qurany-piroz.com/donations'
    p.brand(20, 12.5, 257, 8.4, name=T.app_full, side=2.024, gap=4.5, round_=.476, weight=700)
    p.text(16, 35, 265, T.give1, 32, 700, font=R, lh=1.172); p.text(20, 114, 257, T.give1_sub, 11.4, 800)
    board = 'M58 224 C88 262 126 279 158 283 C202 289 232 303 243 328 L197 328 C187 313 170 307 148.5 304 C108 298 62 276 39 243Z'
    p.draw(f'<g transform="translate(0 4.5)" stroke="#3f3e43" stroke-width="5" stroke-linejoin="round"><path fill="#d2aa2e" transform="translate(297 0) scale(-1 1)" d="{board}"/><path fill="#ffe9a6" d="{board}"/><rect x="73.5" y="131" width="150" height="150" rx="7" fill="#fff"/></g>')
    p.code(89.3, 151.3, 3.2); p.cards[-1] = (71, 133, 155)
    p.text(20, 339, 257, T.give_cta, 12.6, 800)
    a, b = others(T); p.text(85, 356.5, 127, site, 8, 800, extra='direction:ltr;'); p.text(p.mx(220, 57), 357.5, 57, a, 6.4, 500, align='end'); p.text(p.mx(20, 57), 357.5, 57, b, 6.4, 500, align='start')
    p.draw('<rect x="20" y="373.5" width="257" height=".9" fill="#3f3e43"/>')
    p.text(p.mx(131, 146), 379, 146, f'<b style="font-weight:800">{T.give_q}</b><br>{T.give_for} {T.give_open}', 5.5, 500, align='start', lh=1.6, h=29)
    p.text(p.mx(20, 98), 380, 98, T.give_pay, 5.5, 800, align='start', lh=1.62); p.pay(p.mx(20, 98), 391, 98, 4, 12)
    return p


@add
def give2(T):
    """Seven ears of a hundred grains each, as in the verse."""
    p = Donation(T, '#0f4a7a', '#fff'); a, b = T.lines('give2')
    p.draw(f'<rect y="298" width="{W}" height="{H}" fill="#0a3357"/>'); p.draw(wheat()); p.code(101.325, 249.825, 2.55, (90.5, 239, 116, 3.6))
    p.text(20, 10, 257, a, 33, 700, font=R, lh=1.15); p.text(20, 51.5, 257, b, 38.5, 700, '#ffc83d', font=R, lh=1.04)
    p.text(p.mx(214, 66), 303.5, 66, T.give2_verse, 5.5, 500, align='start', lh=1.45, h=41); p.text(p.mx(214, 66), 345.5, 66, T.give2_ref, 4.8, 700, '#ffc83d', align='start', lh=1.25, h=12)
    p.text(p.mx(17, 66), 303.5, 66, T.give_pay, 5.5, 800, align='start', lh=1.5, h=17); p.pay(p.mx(17, 66), 323.2, 66, 2, 12.4)
    p.text(17, 360, 263, T.give2_cta, 11.4, 800, lh=1.35)
    x = p.mx(260, 20); p.html.append(f'<img src="{kit.logo()}" style="left:{x}mm;top:386mm;width:20mm;height:20mm;border-radius:4.6mm" alt="">')
    p.text(p.mx(126, 126), 383, 126, f'{T.give_spent} {T.give_open}', 5.5, 500, align='start', lh=1.5, h=26)
    side = 'left' if T.rtl else 'right'; p.text(p.mx(17, 101), 387.5, 101, 'www.qurany-piroz.com/donations', 6.6, 800, align=side, extra='direction:ltr;')
    p.text(p.mx(17, 101), 396.5, 101, ' · '.join(f'<bdi>{t}</bdi>' for t in others(T)), 5.5, 500, align=side)
    return p


def wheat():
    """25 rows of four grains on each of the seven ears."""
    x0, y0, rows, pitch, stem = 148.5, 242, 25, 3.75, 40; tone = ('#ffd769', '#ffc83d', '#f0a926'); out, n = '', 0

    def grain(x, y, a, s, c):
        return f'<path transform="translate({x:.2f} {y:.2f}) rotate({a}) scale({s:.3f})" fill="{c}" d="M0 1.2C-2.5 0-2.7-4.2 0-8.4C2.7-4.2 2.5 0 0 1.2Z"/>'
    for deg in (-66, -44, -22, 0, 22, 44, 66):
        r = math.radians(deg); bx, by = x0 + math.sin(r) * stem, y0 - math.cos(r) * stem; awn = body = ''
        # The stem leaves the seed almost upright, then bends out to the ear's own angle.
        out += f'<path d="M{x0 + deg * .12:.2f} {y0 + 2}Q{x0 + math.sin(r) * stem * .45:.2f} {y0 - stem * .42:.2f} {bx:.2f} {by:.2f}" fill="none" stroke="#ffc83d" stroke-width="1.7" stroke-linecap="round"/>'
        for i in range(rows - 1, -1, -1):
            t = i / (rows - 1); y = -i * pitch - 1; w = (.62 + .38 * math.sin(math.pi * min(1, t * 1.15 + .12))) * (1 - .35 * t * t); c = .98 * w + .08
            if i > 6 and i % 2 == 0:
                for s in (-1, 1): l = 18 - 5 * t; awn += f'<path d="M{s * (5.1 * w + 4 * c):.2f} {y - 6.9 * c:.2f}q{s * 1.7} {-l * .45:.2f} {s * (1.6 + .6 * t):.2f} {-l:.2f}" fill="none" stroke="#ffd769" stroke-width=".4" stroke-linecap="round"/>'
            body += grain(-5.1 * w, y, -30, c, tone[2]) + grain(5.1 * w, y, 30, c, tone[1]) + grain(-1.9 * w, y + 1.7, -9, c, tone[1]) + grain(1.9 * w, y + 1.7, 9, c, tone[0]); n += 4
        out += f'<g transform="translate({bx:.2f} {by:.2f}) rotate({deg})"><path d="M0 0V{-(rows - 3) * pitch}" stroke="#f0a926" stroke-width="1.4"/>{awn}<g stroke="#0f4a7a" stroke-width=".45">{body}</g></g>'
    assert n == 700
    return out


@add
def give3(T):
    """A wall of tiles that waits for one more."""
    p = Donation(T, '#fff', '#0c2f29'); p.draw(wall()); p.code(17, 234, 3.297)
    x, w = 155, 124
    p.text(18, 163, 261, T.give3, 36, 900, lh=1.39)
    p.text(x, 229, w, T.give3_sub, 7.8, 700, align='start', lh=1.45, h=24); p.text(x, 260, w, T.give_cta, 10, 900, '#d42a2f', align='start', lh=1.35, h=28)
    p.text(x, 289.6, w, '<span style="display:inline-block;width:7mm"></span>'.join(f'<bdi>{t}</bdi>' for t in others(T)), 5.8, 500, align='start')
    p.text(x, 307.5, w, T.give_pay, 5.5, 800, align='start', lh=1.6); p.pay(x, 318, w, 4, 12.4, '#c9d6d2')
    p.text(x, 338.5, w, f'{T.give_spent} {T.give_open}', 5.5, 500, align='start', lh=1.55, h=27)
    p.draw('<rect x="18" y="377" width="261" height=".9" fill="#0c2f29"/>')
    a = p.mx(262, 17); p.html.append(f'<img src="{kit.logo()}" style="left:{a}mm;top:383.9mm;width:17mm;height:17mm;border-radius:4mm;border:.45mm solid #c9d6d2" alt="">')
    p.text(p.mx(150, 108), 387.4, 108, T.app_full, 7.4, 700, align='start'); p.text(p.mx(18, 126), 387, 126, 'www.qurany-piroz.com/donations', 8, 800, align='left' if T.rtl else 'right', extra='direction:ltr;')
    return p


def wall():
    """Stars on a square grid touch point to point, and crosses fill the gaps. One star is missing: the red one below it."""
    size = 49.5; big = size / 2; small = big * math.cos(math.pi / 4) / math.cos(math.pi / 8)
    at = lambda q, a: (q * math.cos(math.radians(a)), q * math.sin(math.radians(a)))
    path = lambda pts: 'M' + 'L'.join(f'{x:.3f} {y:.3f}' for x, y in pts) + 'Z'
    star = lambda k: path([at((small if i % 2 else big) * k, i * 22.5) for i in range(16)])
    corner = [(x - big, y - big) for x, y in ((big, 0), at(small, 22.5), at(big, 45), at(small, 67.5))]
    turn = lambda p, d: (p[0] * math.cos(math.radians(d)) + p[1] * math.sin(math.radians(d)), -p[0] * math.sin(math.radians(d)) + p[1] * math.cos(math.radians(d)))
    cross = path([turn(p, d) for d in (0, 90, 180, 270) for p in corner])
    petals = lambda n, l, w, o=0: ''.join(f'<path transform="rotate({o + i * 360 / n})" d="M0 {-l * .18:.3f}Q{w} {-l * .6:.3f} 0 {-l}Q{-w} {-l * .6:.3f} 0 {-l * .18:.3f}Z"/>' for i in range(n))

    def tile(x, y, c, m, d, rot=0):
        return (f'<g transform="translate({x} {y}) rotate({rot})"><path d="{star(1)}" fill="{c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="{star(.8)}" fill="none" stroke="{m}" stroke-width=".7"/>'
                f'<g fill="{m}">{petals(8, 14.6, 4.6)}</g><g fill="{d}">{petals(8, 8.4, 2.6, 22.5)}</g><circle r="2" fill="{m}"/></g>')
    top, rows, hole, out = 24.75, 3, (4, 1), ''
    for j in range(-1, rows - 1):
        for i in range(-1, 8):
            out += f'<g transform="translate({i * size + big} {top + j * size + big})"><path d="{cross}" fill="#0b3f37" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><g fill="#5cc7ad">{petals(4, 13.5, 3.6, 45)}</g><circle r="1.6" fill="#d6efe6"/></g>'
    for j in range(-1, rows):
        for i in range(-1, 8):
            x, y = i * size, top + j * size
            out += f'<path transform="translate({x} {y})" d="{star(1)}" fill="#fff" stroke="#fff" stroke-width="1.6"/>' if (i, j) == hole else tile(x, y, *(('#0f7f6b', '#d6efe6', '#0b5a4d') if (i + j) % 2 else ('#19a58a', '#eefaf5', '#0f7f6b')))
    return out + tile(hole[0] * size - 31, top + hole[1] * size + 63, '#d42a2f', '#fff', '#a51d22', -14)

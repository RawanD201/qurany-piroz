"""The app's stickers: twenty-four small designs, each cut out along its white edge.

A sticker is a small poster (kit.py) with a white border, which hides a cut that is a millimetre off. Its PDF is an A4
sheet filled with copies of it, a thin grey line around each to cut along. Every one takes the words of its language.
"""
import math, random
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DecodedStreamObject, DictionaryObject, FloatObject, NameObject
from kit import Poster, V, R, MM, URL
from art import TILES, DIALECTS, badge, pt, moon, bee, flower, ark, wave, rosary, umbrella, books, pin

EDGE = 2.5   # the white border, mm
STICKERS = []


def sticker(title):
    """title: what the sticker is called, one of the words."""
    def add(f):
        STICKERS.append((title if callable(title) else lambda T: T.one(title), f)); return f
    return add


class Sticker(Poster):
    MIN, EDGE, SIDE, SMALL = 1, 4, 6, 2.25

    def __init__(self, T, w, h, bg, ink, round_=5.5):
        super().__init__(T, w, h, bg, ink)
        self.rx = w / 2 if round_ is None else round_   # the corner of the cut; None for a circle

    def page(self):
        line = f'<svg style="position:absolute;left:0;top:0;width:{self.w}mm;height:{self.h}mm" viewBox="0 0 {self.w} {self.h}"><rect x=".1" y=".1" width="{self.w - .2}" height="{self.h - .2}" rx="{self.rx - .1}" fill="none" stroke="#b4b4b4" stroke-width=".2"/></svg>'
        return (super().page().replace(f'html{{background:{self.bg}', 'html{background:#fff')
                .replace('overflow:hidden}', f'overflow:hidden;background:{self.bg};clip-path:inset({EDGE}mm round {self.rx - EDGE}mm)}}', 1).replace('</main>', '</main>' + line))

    def foot(self, x, y, w, size=4.3, color=None):
        """What to do, then the app's name and that it is free."""
        self.text(x, y, w, self.T.scan, size, 900, color, lh=1.25, fit=True); s = size * .68
        self.brand(x, y + size * 1.36, w, s, color, name=self.T.name_free, side=1.5, gap=1, round_=.35)

    def check(self, found):
        """Besides what is asked of a poster: on a round sticker no word comes near the cut."""
        bad = super().check(found)
        if self.rx == self.w / 2:
            c = self.rx
            for a in found:
                far = max(((u - c) ** 2 + (v - c) ** 2) ** .5 for u in (a['x'], a['x'] + a['w']) for v in (a['y'], a['y'] + a['h']))
                if far > 31.2: bad.append(f'{c - far:.1f} mm from the cut: {a["t"]}')
        return bad

    def sheet(self, one, out, title):
        """Fills an A4 page with copies of the PDF `one`; returns where every QR code is on it."""
        gap = 4; nx, ny = int((200 + gap) // (self.w + gap)), int((287 + gap) // (self.h + gap))
        x0, y0 = (210 - nx * self.w - (nx - 1) * gap) / 2, (297 - ny * self.h - (ny - 1) * gap) / 2
        page = PdfReader(one).pages[0]; box = page.mediabox
        w = PdfWriter(); a4 = w.add_blank_page(210 * MM, 297 * MM); at, draw = [], ''
        # The sticker is in the file once, as a form that the page draws again and again.
        form = DecodedStreamObject(); form.set_data(page.get_contents().get_data()); form = form.flate_encode()
        form.update({NameObject('/Type'): NameObject('/XObject'), NameObject('/Subtype'): NameObject('/Form'), NameObject('/BBox'): ArrayObject(FloatObject(float(v)) for v in (box.left, box.bottom, box.right, box.top)),
                     NameObject('/Resources'): page['/Resources'].get_object().clone(w)})
        for j in range(ny):
            for i in range(nx):
                x, y = x0 + i * (self.w + gap), y0 + j * (self.h + gap)
                draw += f'q 1 0 0 1 {x * MM:.4f} {(297 - y - self.h) * MM - float(box.bottom):.4f} cm /S Do Q\n'; at += [(x + a, y + b, m) for a, b, m in self.qrs]
        body = DecodedStreamObject(); body.set_data(draw.encode())
        a4[NameObject('/Resources')] = DictionaryObject({NameObject('/XObject'): DictionaryObject({NameObject('/S'): w._add_object(form)})})
        a4[NameObject('/Contents')] = w._add_object(body)
        w.add_metadata({'/Title': f'{self.T.app} — {title}', '/Subject': URL}); w.compress_identical_objects(); w.write(out)
        return at


# 1. Round ones: the code in the middle, the picture around it. The words keep 3 mm or more off the ring.

C, RING = 45, 37.9   # the centre, and the circle the picture stands on


def disc(T, bg, ink):
    return Sticker(T, 2 * C, 2 * C, bg, ink, None)


def middle(p, r=33, ink='#1b1b20'):
    p.draw(f'<circle cx="{C}" cy="{C}" r="{r}" fill="#fff"/>'); p.qr(C - 20.5, C - 20.5, 1, card=None)
    p.brand(C - 20, C - 25.6, 40, 3.5, ink, side=1.3714, gap=.9, round_=.3143)
    w = 30 if p.T.lang == 'ckb' else 37; p.text(C - w / 2, C + 20.4, w, p.T.scan, 3.5, 900, ink, lh=1.3, fit=True)


@sticker(lambda T: T.tiles[7])
def moons(T):
    p = disc(T, '#0b1130', '#fdf3d0')
    # Full at the top, and the thin crescents on both sides of the new moon at the bottom.
    for i in range(16): p.draw(moon(*pt(C, C, RING, -i * 22.5), 4, (i / 16 + .5) % 1))
    for i in range(16):   # stars between them
        for d, r, s in ((9, 2.9, .3), (13.2, -2.6, .22)): x, y = pt(C, C, RING + r, i * 22.5 + d); p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{s}" fill="#fdf3d0"/>')
    middle(p); return p


@sticker('rosary')
def beads(T):
    p = disc(T, '#3c1a5e', '#fbeeff'); p.draw(rosary(C, C, RING, 33, 3.2, tassel=False)); middle(p); return p


@sticker(lambda T: T.tiles[1])
def dial(T):
    p = disc(T, '#7a1730', '#fbebd3'); p.draw(f'<circle cx="{C}" cy="{C}" r="41" fill="#fbebd3"/>')
    for i in range(72):
        a, b = pt(C, C, 40, i * 5), pt(C, C, 35.4 if i % 6 == 0 else 37.7, i * 5)
        p.draw(f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#7a1730" stroke-width="{.9 if i % 6 == 0 else .45}"/>')
    p.draw(f'<circle cx="{C}" cy="{C}" r="34" fill="#7a1730"/>'); middle(p); k = pt(C, C, RING, 45)
    p.draw(f'<g transform="translate({k[0]:.2f} {k[1]:.2f}) scale(.62)"><rect x="-8.4" y="-8.4" width="16.8" height="16.8" rx="2" fill="#7a1730"/><rect x="-7" y="-7" width="14" height="14" rx="1" fill="#17110f"/><path d="M-7 -3.4H7V-.9H-7Z" fill="#f2ad3c"/><rect x="1.4" y="1.4" width="3.4" height="5.6" fill="#f2ad3c"/></g>')
    return p


@sticker('all')
def pictures(T):
    p = disc(T, '#ffe3c2', '#2a1433'); p.draw(f'<circle cx="{C}" cy="{C}" r="{RING}" fill="none" stroke="#2a1433" stroke-width=".600"/>'); middle(p, 32.6)
    for i in range(20):
        x, y = pt(C, C, RING, (i + .5) * 18); p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4.450" fill="#2a1433"/>'); badge(p, x, y, 4.1, [0, 3, 6, 12, 7, 15, 18, 9, 16, 2, 13, 10, 1, 11, 14, 4, 19, 5, 8, 17][i])
    return p


# 2. Wide ones: the code on the left, the picture and the words on the right, in a column of 32.8 mm.

def wide(T, bg, ink):
    return Sticker(T, 94, 58, bg, ink)


def left(p, y=6.45, m=1.1): p.qr(6.45, y, m)


@sticker(lambda T: T.lines('hana')[0])
def hana(T):
    p = wide(T, '#a9dcf5', '#0c2a10')
    p.draw('<path d="M0 41Q34 33 58 38T94 34V58H0Z" fill="#6fbf5b"/><path d="M0 48Q30 42 60 46T94 43V58H0Z" fill="#4da446"/>' + flower(56.5, 34.5, .55, '#ff6b9a', 10) + flower(88, 33, .55, '#ffd23f', 12))
    p.draw(bee(72.5, 32.2, .54)); left(p)
    a, b = T.lines('hana'); p.text(54.6, 6.4, 32.8, a, 6, 900, lh=1.25, fit=True); p.text(54.6, 13.4, 32.8, b, 5, 900, lh=1.3, fit=True)
    p.foot(54.6, 42.4, 32.8, 4, '#fff'); return p


@sticker(lambda T: T.lines('noah')[0] if T.rabar else T.one('noah'))
def noah(T):
    p = wide(T, '#ffd08a', '#0b3038')
    p.draw('<circle cx="58" cy="25" r="5.500" fill="#ff8f5a"/>' + wave(33, 2, 20, '#2b8c93', -8, 100, 60) + ark(73, 31, .43) + wave(37, 2, 17, '#17707a', -4, 100, 60) + wave(41.5, 1.8, 15, '#0d525c', -9, 100, 60)); left(p)
    a, b = T.lines('noah'); p.text(54.6, 6.4, 32.8, a, 5.6, 900, lh=1.3, fit=True); p.text(54.6, 11.8 if T.lang == 'ckb' else 13, 32.8, b, 4.6, 900, lh=1.3, fit=True)
    p.foot(54.6, 42.8, 32.8, 4, '#fff'); return p


@sticker('dialects')
def dialects(T):
    p = wide(T, '#1d2231', '#fff')
    for i, (t, (bg, fg)) in enumerate(zip(T.dialect_names, DIALECTS)):
        y = i * 9.7 + 2.5; p.draw(f'<rect x="0" y="{y if i else 0}" width="94" height="{9.8 if i else 12.3}" fill="{bg}"/>'); p.text(54.6, y + (.9 if T.lang == 'ckb' else 1.35), 32.8, t, 6.3 if T.lang == 'ckb' else 5.7, 700, fg, font=R, lh=1.25, g='d')
    left(p); p.foot(54.6, 42.8, 32.8, 4); return p


@sticker('all')
def together(T):
    p = wide(T, '#ffcf3f', '#1b1b20'); left(p); p.text(54.6, 6, 32.8, T.one('all'), 6, 900, lh=1.35, fit=True)
    for i, t in enumerate([0, 1, 6, 12, 7, 15, 9, 16, 13, 10, 18, 17]):
        x, y = 54.3 + (3 - i % 4 if T.rtl else i % 4) * 8.5, 15 + (i // 4) * 8.5
        p.draw(f'<clipPath id="t{i}"><rect x="{x}" y="{y}" width="7.800" height="7.800" rx="1.600"/></clipPath><g clip-path="url(#t{i})"><svg x="{x}" y="{y}" width="7.800" height="7.800" viewBox="1 1 38 38">{TILES[t][0](T)}</svg></g>')
    p.foot(54.6, 42.4, 32.8, 4); return p


# 3. Upright ones: the words above the code.

def upright(T, bg, ink):
    return Sticker(T, 62, 88, bg, ink)


@sticker('understand')
def understand(T):
    p = upright(T, '#2cc4b8', '#14262b')
    p.qr(10.5, 28.4, 1, outline='#2c3539', rx=.6)
    if T.lang == 'ckb':   # the short second line leaves room for a label beside it
        a, b = T.lines('understand'); p.text(4, 6, 54, f'{a}<br><span style="position:relative;left:3.6mm">{b}</span>', 9, 900, lh=1.1)
        p.text(5.6, 17.6, 15, T.free, 3, 900, '#14262b', lh=1, rot=-9, extra='background:#ffd557;border:.7mm solid #2c3539;border-radius:1.8mm;padding:1.2mm 0 1.5mm;')
    else: p.text(7.5, 7, 47, T.understand, 9, 900, lh=1.1, h=18.8 if T.lang in ('hi', 'bn') else None)
    p.foot(6, 72.3, 50, 4.2); return p


@sticker('listen')
def listen(T):
    p = upright(T, '#ff7d5c', '#33100a'); cx, cy = 31, 50
    for i, r in enumerate((58, 48, 38, 28)): p.draw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{"#ff7d5c" if i % 2 else "#ff9075"}"/>')
    p.draw(f'<path d="M8 {cy}V43a23 23 0 0 1 46 0V{cy}" fill="none" stroke="#33100a" stroke-width="3"/><rect x="4.800" y="{cy - 9}" width="7.500" height="19" rx="3.400" fill="#33100a"/><rect x="49.700" y="{cy - 9}" width="7.500" height="19" rx="3.400" fill="#33100a"/>')
    p.text(7.5, 7.4, 47, T.one('listen'), 7, 900, lh=1.35, fit=True); p.qr(10.5, 28.9, 1, rx=1.1 if T.lang == 'ckb' else .6); p.foot(6, 72, 50, 4.2); return p


@sticker('ask')
def ask(T):
    p = upright(T, '#4a2fd0', '#fff')
    p.text(8, 7, 46, T.ask, 8, 900, lh=1.35, fit=True)
    p.draw('<path d="M11 19.500H51a4 4 0 0 1 4 4V63.500a4 4 0 0 1 -4 4H22L13.500 74V67.500H11a4 4 0 0 1 -4 -4V23.500a4 4 0 0 1 4 -4Z" fill="#fff"/>')
    p.qr(9.475, 21.975, 1.05, card=None); p.foot(*(15, 72.6, 41) if T.lang == 'ckb' else (17.5, 72.6, 38.5), 4.2, '#ffd84a'); return p


@sticker('mushaf')
def mushaf(T):
    p = upright(T, '#12306e', '#12306e'); g = '#e0ac3f'
    star = lambda x, y, r, c: '<path d="M' + 'L'.join('%.2f %.2f' % pt(x, y, r if i % 2 == 0 else r * .765, i * 22.5) for i in range(16)) + f'Z" fill="{c}"/>'
    xs, ys = [6.4 + i * 4.92 for i in range(11)], [6.4 + i * 5.0133 for i in range(16)]
    for x, y in [(x, y) for x in xs for y in (ys[0], ys[-1])] + [(x, y) for y in ys[1:-1] for x in (xs[0], xs[-1])]: p.draw(star(x, y, 2.35, g) + star(x, y, 1.35, '#b93636'))
    p.draw(f'<rect x="9.800" y="9.800" width="42.400" height="68.400" fill="#fffaf0" stroke="{g}" stroke-width=".600"/>')
    if T.lang == 'ckb': p.text(14.5, 13.8, 33, T.one('mushaf'), 5.4, 700, '#b93636', font=R, lh=1.4, fit=True)
    else: p.text(13, 12.9, 36, T.mushaf, 3.9, 700, '#b93636', font=R, lh=1.06)   # two lines
    p.qr(10.5, 21.9, 1, card=None); p.foot(14, 65, 34, 3.7); return p


# 4. Twelve more, of the features that had none; they come last, so that the numbers of the first twelve stay as they are.

LATIN = ('ku', 'en', 'tr', 'de', 'fr', 'es', 'sv', 'ms')   # letters that stand .35 mm high in a pill or a frame


def arc(r0, r1, a0, a1, extra=''):
    """A piece of a ring around the centre of a round one, from r0 to r1 and from a0 to a1 degrees."""
    (a, b), (c, d), (e, f), (g, h) = pt(C, C, r1, a0), pt(C, C, r1, a1), pt(C, C, r0, a1), pt(C, C, r0, a0)
    return f'<path d="M{a:.3f} {b:.3f}A{r1} {r1} 0 0 1 {c:.3f} {d:.3f}L{e:.3f} {f:.3f}A{r0} {r0} 0 0 0 {g:.3f} {h:.3f}Z" {extra}/>'


@sticker(lambda T: T.tiles[3])
def prayer(T):
    """The sky at the five prayers, from dawn at the top and on in the direction the language runs."""
    p = disc(T, '#232a5c', '#fff'); way = -1 if T.rtl else 1
    for i, c in enumerate(('#3a3f8f', '#3fa7e0', '#f0a92e', '#e2553f', '#232a5c')):
        m = i * 72 * way; p.draw(arc(30, 45, m - 36.2, m + 36.2, f'fill="{c}"')); x, y = pt(C, C, RING, m)
        half = '<path d="M-4.200 1.800a4.200 4.200 0 0 1 8.400 0Z" fill="#ffd18a"/><path d="M-6 1.800H6" stroke="#fff" stroke-width=".600" stroke-linecap="round"/>'
        sun = '<circle r="2.500" fill="#fff3b0"/>' + ''.join('<path d="M%.2f %.2fL%.2f %.2f" stroke="#fff3b0" stroke-width=".700" stroke-linecap="round"/>' % (*pt(0, 0, 3.2, k * 45), *pt(0, 0, 4, k * 45)) for k in range(8))
        p.draw(f'<g transform="translate({x:.2f} {y - (.3 if i in (0, 3) else 0):.2f})">' + (half if i in (0, 3) else sun if i < 3 else '<path d="M.700 -3.400a3.500 3.500 0 1 0 2.100 5.300a2.900 2.900 0 0 1 -2.100 -5.300Z" fill="#fff3b0"/>') + '</g>')
        for k, (d, r, q) in enumerate(((-24, 2.2, .35), (-17, -2.4, .25), (15, 2.6, .3), (20, -1.8, .25), (28, 1, .35))):
            if i in (0, 4): a = pt(C, C, RING + r, m + d); p.draw(f'<circle cx="{a[0]:.2f}" cy="{a[1]:.2f}" r="{q}" fill="#fff"/>')
    for i in range(5): a, b = pt(C, C, 33, 36 + i * 72), pt(C, C, 43, 36 + i * 72); p.draw(f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#fff" stroke-width=".500"/>')
    middle(p); return p


@sticker('network')
def network(T):
    p = disc(T, '#123c36', '#e4f3ee'); rnd = random.Random(21); cols = ('#e0562f', '#2f8fe0', '#f2b233', '#3fc39a', '#b06fe0')
    at = [(*pt(C, C, RING + (0 if i == 0 else rnd.uniform(-1.5, 1.5)), i * 20), 3.9 if i == 0 else (2.9, 2, 2.4)[i % 3], cols[0] if i == 0 else cols[i % 5]) for i in range(18)]
    p.draw(''.join(f'<path d="M{at[i][0]:.2f} {at[i][1]:.2f}L{at[(i + k) % 18][0]:.2f} {at[(i + k) % 18][1]:.2f}" stroke="#8fd0bd" stroke-width=".500"{" stroke-dasharray=\'.9 .9\'" if k == 2 else ""}/>' for i in range(18) for k in (1, 2) if k == 1 or i % 3 == 0))
    p.draw(''.join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{c}" stroke="#123c36" stroke-width=".600"/>' for x, y, r, c in at)); middle(p); return p


@sticker(lambda T: T.lines('rain')[0])
def rain(T):
    p = disc(T, '#7f97bd', '#0e1d38'); rnd = random.Random(3)
    p.draw('<path d="M0 76Q22 69 45 72T90 76V90H0Z" fill="#6fbf5b"/><path d="M0 82Q24 77 45 80T90 81V90H0Z" fill="#4da446"/>')
    for a in range(24, 130, 7):   # the rain, on both sides of the umbrella
        for s in (1, -1): x, y = pt(C, C, RING + rnd.uniform(-3.2, 3), s * (a + rnd.uniform(-2, 2))); p.draw(f'<path d="M{x:.2f} {y:.2f}l-.700 2.900" stroke="#eaf1fb" stroke-width=".600" stroke-linecap="round"/>')
    for x, y, c in ((17.5, 71, '#ff6b9a'), (72.5, 71, '#ffd23f'), (30, 77.8, '#ffd23f'), (60, 77.8, '#ff6b9a'), (45, 80.5, '#fff')): p.draw(flower(x, y, .42, c, 10))
    middle(p, 32.5); p.draw(umbrella(C, 5.4, .44, stem=False)); return p


@sticker(lambda T: T.tiles[14])
def video(T):
    p = disc(T, '#15151a', '#fff'); scenes = (('#ffb25e', '#8a3b4a', '#fff1c2'), ('#1d3a7a', '#2f7fb8', '#fdf0c0'), ('#9ed8f0', '#e7b15a', '#fff'), ('#bfe8c4', '#1f7a4c', '#ffd84a'))
    for i in range(12):
        m = i * 30 + 15; sky, land, sun = scenes[i % 4]
        p.draw(f'<clipPath id="v{i}">{arc(35.7, 40.1, m - 13.6, m + 13.6)}</clipPath><g clip-path="url(#v{i})"><g transform="rotate({m} {C} {C}) translate({C} {C - RING})"><rect x="-11" y="-4" width="22" height="8" fill="{sky}"/><circle cx="{4 if i % 2 else -4}" cy="-.300" r="1.250" fill="{sun}"/>'
               f'<path d="M-11 4V.800Q-7 -.800 -4 1T2 .600 11 .400V4Z" fill="{land}"/></g></g>')
    for i in range(60):   # the holes along both edges
        for r, w in ((41.25, 1.5), (34.45, 1.3)): p.draw(f'<rect x="{C - w / 2}" y="{C - r - .5:.2f}" width="{w}" height="1" rx=".250" fill="#fff" opacity=".85" transform="rotate({i * 6 + 3} {C} {C})"/>')
    middle(p, 32.8); x, y = pt(C, C, RING, 0); p.draw(f'<circle cx="{x}" cy="{y + .2}" r="4" fill="#ff3d6e" stroke="#15151a" stroke-width=".700"/><path d="M{x - 1.25} {y - 1.95}L{x + 2.3} {y + .2}L{x - 1.25} {y + 2.35}Z" fill="#fff"/>'); return p


@sticker('tajweed')
def tajweed(T):
    p = wide(T, '#f6f1e4', '#1b1b20'); left(p); a, b = T.lines('tajweed'); k = T.lang in ('ckb', 'ar')   # their letters go far down
    p.text(54.6, 5.8 if k else 6, 32.8, a, 6.6 if k else 7.4, 700, font=R, lh=1.2, fit=True); p.text(54.6, 14.9 if k else 15.4 if T.lang in ('hi', 'bn') else 14.6, 32.8, b, 4.6, 700, font=R, lh=1.25, fit=True)
    for i, (t, c) in enumerate(zip(T.rules, ('#e23b3b', '#1f9d55', '#2f6fed', '#9b3fd1'))):
        x, y = 54.6 + (16.9 if (i % 2 == 0) == T.rtl else 0), 22.4 + (i // 2) * 9.4
        p.draw(f'<rect x="{x}" y="{y}" width="15.900" height="8.200" rx="4.100" fill="{c}"/>'); p.text(x + 1.7, y + .35 * (T.lang in LATIN), 12.5, t, 4.6, 700, '#fff', font=R, lh=(7.6 if T.rabar else 8.2) / 4.6, fit=True, g='r')
    p.foot(54.6, 42.6, 32.8, 4); return p


@sticker(lambda T: T.tiles[15])
def recite(T):
    p = wide(T, '#cdf3de', '#0c3a29'); rnd = random.Random(9); left(p)
    for i in range(13):
        h = 4 + 13 * abs(math.sin(i * .55 + .35)) * (.6 + .4 * rnd.random()); x = 54.9 + i * 2.55
        p.draw(f'<rect x="{x:.2f}" y="{31 - h / 2:.2f}" width="1.600" height="{h:.2f}" rx=".800" fill="{"#e2473b" if i == (4 if T.rtl else 8) else "#17a065"}"/>')
    p.text(54.6, 6.4, 32.8, T.recite, 5, 900, lh=1.3, fit=True); p.foot(54.6, 42.6, 32.8, 4); return p


@sticker(lambda T: T.tiles[8])
def quiz(T):
    p = wide(T, '#ff7aa8', '#34093f'); left(p)
    if T.lang in ('en', 'de', 'fr', 'es', 'ms', 'ru'): p.text(54.6, 5.8, 32.8, T.one('quiz'), 5, 700, font=R, h=13.6)   # three lines, as two would be small
    else: p.text(54.6, 6, 32.8, T.quiz, 5, 700, font=R, lh=1.3, fit=True)
    for i, t in enumerate(T.options):
        x, y, w, h = (54.6 + (16.8 if (i % 2 == 0) == T.rtl else 0), 21 + (i // 2) * 10, 16, 8.4) if T.lang not in ('ja', 'ru') else (54.6, 20.5 + i * 5.3, 32.8, 4.6)   # long names
        p.draw(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h * .26:.2f}" fill="#fff" stroke="#34093f" stroke-width=".600"/>'); p.text(x + 1.7, y + .35 * (T.lang in LATIN), w - 3.4, t, min(3.8, h * .6), 800, lh=h / min(3.8, h * .6), fit=True, g='o')
    p.foot(54.6, 42.6, 32.8, 4); return p


@sticker(lambda T: T.tiles[2])
def words(T):
    p = wide(T, '#c4dcff', '#0d2350'); left(p); p.text(54.6, 6, 32.8, T.tiles[2], 6, 900, lh=1.3, fit=True)
    for i, ((a, k), c) in enumerate(zip([T.pairs[j] for j in (0, 3, 1)], ('#f4a81d', '#ef5b5b', '#5a5fe0'))):
        y = 15.2 + i * 8.8; x = 54.6
        p.draw(f'<g transform="translate({x} {y})"><g{"" if T.rtl else ' transform="translate(32.800 0) scale(-1 1)"'}><rect width="17.500" height="7.600" rx="1.700" fill="#fff"/><path d="M16.800 0H31.100a1.700 1.700 0 0 1 1.700 1.700V5.900a1.700 1.700 0 0 1 -1.700 1.700H16.800V5.600a1.950 1.950 0 1 1 0 -3.600Z" fill="{c}"/></g></g>')
        p.text(x + (17.6 if T.rtl else 1), y, 14.2, a, 5, 800, '#fff', lh=1.48); p.text(x + (1 if T.rtl else 19.4), y + .35 * (T.lang in LATIN), 12.4, k, 4, 800, lh=1.9, fit=True, g='w')
    p.foot(54.6, 42.6, 32.8, 4); return p


@sticker(lambda T: f'{T.n(47)}{"" if T.lang in ("zh-Hans", "ja") else " "}{T.one("tafsirs")}')
def tafsirs(T):
    p = upright(T, '#143d2e', '#f8f1dc')
    p.draw(books(6.5, 20.6, 12, 12.5, 3, 5) + books(43.5, 20.6, 12, 12.5, 3, 11) + '<rect x="5.700" y="20.600" width="13.600" height=".900" rx=".200" fill="#f8f1dc"/><rect x="42.700" y="20.600" width="13.600" height=".900" rx=".200" fill="#f8f1dc"/>')
    p.text(20.7, 5, 20.6, T.n(47), 15.5, 900, '#ffc94d', lh=1.1, fit=True); p.text(7.5, 22.6, 47, T.tafsirs, 4.5, 700, font=R, lh=1.25, fit=True)
    p.qr(10.5, 30, 1, rx=.6); p.foot(6, 72.6, 50, 4.2); return p


PLACES = lambda T: T.lines('places')[0] if T.lang in ('en', 'ms') else T.tiles[13]   # a fuller name, where the tile's is short


@sticker(PLACES)
def places(T):
    p = upright(T, '#f3c776', '#3b1d0a')
    for x, y, n, s in ((15, 24, 8, 1.1), (48, 33, 9, 1.2), (30, 80, 8, 1.3)):
        p.draw(''.join(f'<ellipse cx="{x}" cy="{y}" rx="{(2.5 + i * 3.4) * s:.1f}" ry="{(1.8 + i * 2.5) * s:.1f}" transform="rotate(-18 {x} {y})" fill="none" stroke="#dba654" stroke-width=".400"/>' for i in range(n)))
    p.text(7.5, 5.8, 47, PLACES(T), 7, 900, lh=1.3, fit=True); p.draw(pin(17, 28, .42) + pin(31, 28.2, .56) + pin(45, 28, .46)); p.qr(10.5, 30, 1); p.foot(6, 72.6, 50, 4.2); return p


@sticker(lambda T: f'{T.n(16)}{"" if T.lang in ("zh-Hans", "ja") else " "}{T.one("languages")}')
def languages(T):
    p = upright(T, '#d3ee45', '#1a240a')
    for i, t in enumerate(('کوردی', 'العربية', 'English', 'Türkçe', 'Русский', 'हिन्दी', '中文', '日本語')):
        side = (i < 4) == T.rtl; p.text(42.5 if side else 6, 6 + (i % 4) * 3.9, 13.5, t, 2.8, 800, lh=1.3, extra='font-family:Vazirmatn,\'Helvetica Neue\',\'Kohinoor Devanagari\',\'PingFang SC\',\'Hiragino Sans\';')
    p.text(20.7, 4.6, 20.6, T.n(16), 16, 900, lh=1.1, fit=True); p.text(7.5, 21.6, 47, T.languages, 5.6, 900, lh=1.25, fit=True)
    p.qr(10.5, 30, 1); p.foot(6, 72.6, 50, 4.2); return p


@sticker('world')
def world(T):
    """The code on a phone's screen, standing in the sea under an evening sky."""
    p = upright(T, '#1b1f4f', '#fff'); a, b = T.lines('world')
    p.draw(''.join(f'<circle cx="31" cy="58" r="{r}" fill="{c}"/>' for r, c in ((41, '#3d2c7c'), (36.5, '#7d3580'), (32.5, '#d9503f'), (28.8, '#f2a93b'))))
    p.text(7.5, 5.4, 47, a, 6.2, 900, lh=1.25, fit=True); p.text(7.5, 13.1, 47, b, 4.3, 900, '#ffd98a', lh=1.25, fit=True)
    p.draw('<rect x="8.400" y="20.100" width="45.200" height="62" rx="5" fill="#15151c"/><rect x="10" y="21.700" width="42" height="60" rx="3.600" fill="#fff"/><rect x="26.500" y="22.900" width="9" height="1.900" rx=".950" fill="#15151c"/>')
    p.qr(10.5, 25.3, 1, card=None); p.draw(wave(68, 1.1, 15, '#17707a', -6, 70, 90) + wave(71.6, 1.2, 12, '#0d525c', -9, 70, 90)); p.foot(6, 72.8, 50, 4); return p

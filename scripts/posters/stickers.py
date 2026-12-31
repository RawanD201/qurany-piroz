"""The app's stickers: twelve small designs, each cut out along its white edge.

A sticker is a small poster (kit.py) with a white border, which hides a cut that is a millimetre off. Its PDF is an A4
sheet filled with copies of it, a thin grey line around each to cut along.
"""
from pypdf import PdfReader, PdfWriter, Transformation
from kit import Poster, ROOT, V, R, MM, URL
from art import TILES, badge, pt, moon, bee, flower, ark, wave, rosary

EDGE = 2.5   # the white border, mm
STICKERS = []


def sticker(title):
    def add(f):
        STICKERS.append((title, f)); return f
    return add


class Sticker(Poster):
    MIN = 1

    def __init__(self, w, h, bg, ink, round_=5.5):
        super().__init__(w, h, bg, ink)
        self.rx = w / 2 if round_ is None else round_   # the corner of the cut; None for a circle

    def page(self):
        line = f'<svg style="position:absolute;left:0;top:0;width:{self.w}mm;height:{self.h}mm" viewBox="0 0 {self.w} {self.h}"><rect x=".1" y=".1" width="{self.w - .2}" height="{self.h - .2}" rx="{self.rx - .1}" fill="none" stroke="#b4b4b4" stroke-width=".2"/></svg>'
        return (super().page().replace(f'html{{background:{self.bg}', 'html{background:#fff')
                .replace('overflow:hidden}', f'overflow:hidden;background:{self.bg};clip-path:inset({EDGE}mm round {self.rx - EDGE}mm)}}', 1).replace('</main>', '</main>' + line))

    def foot(self, x, y, w, size=4.3, color=None):
        """What to do, then the app's name and that it is free."""
        self.text(x, y, w, 'سکانی بکە و دایبەزێنە', size, 900, color, lh=1.25, fit=True); s = size * .68
        self.html.append(f'<div class="brand" style="left:{x}mm;top:{y + size * 1.36}mm;width:{w}mm;justify-content:center;gap:1mm;color:{color or self.ink};font-size:{s}mm">'
                         f'<img src="{(ROOT / "logo.png").as_uri()}" style="width:{s * 1.5}mm;height:{s * 1.5}mm;border-radius:{s * .35}mm" alt="">قورئانی پیرۆز، بەخۆڕایی</div>')

    def sheet(self, one, out, title):
        """Fills an A4 page with copies of the PDF `one`; returns where every QR code is on it."""
        gap = 4; nx, ny = int((200 + gap) // (self.w + gap)), int((287 + gap) // (self.h + gap))
        x0, y0 = (210 - nx * self.w - (nx - 1) * gap) / 2, (297 - ny * self.h - (ny - 1) * gap) / 2
        page = PdfReader(one).pages[0]; low = float(page.mediabox.bottom)
        w = PdfWriter(); a4 = w.add_blank_page(210 * MM, 297 * MM); at = []
        for j in range(ny):
            for i in range(nx):
                x, y = x0 + i * (self.w + gap), y0 + j * (self.h + gap)
                a4.merge_transformed_page(page, Transformation().translate(x * MM, (297 - y - self.h) * MM - low)); at += [(x + a, y + b, m) for a, b, m in self.qrs]
        a4.compress_content_streams(); w.compress_identical_objects()
        w.add_metadata({'/Title': f'قورئانی پیرۆز — {title}', '/Subject': URL}); w.write(out)
        return at


# 1. Round ones: the code in the middle, the picture around it. The words keep 3 mm or more off the ring.

C, RING = 45, 37.9   # the centre, and the circle the picture stands on


def disc(bg, ink):
    return Sticker(2 * C, 2 * C, bg, ink, None)


def middle(p, r=33, ink='#1b1b20'):
    p.draw(f'<circle cx="{C}" cy="{C}" r="{r}" fill="#fff"/>'); p.qr(C - 20.5, C - 20.5, 1, card=None)
    p.html.append(f'<div class="brand" style="left:{C - 20}mm;top:{C - 25.6}mm;width:40mm;justify-content:center;gap:.9mm;color:{ink};font-size:3.5mm"><img src="{(ROOT / "logo.png").as_uri()}" style="width:4.8mm;height:4.8mm;border-radius:1.1mm" alt="">قورئانی پیرۆز</div>')
    p.text(C - 15, C + 20.4, 30, 'سکانی بکە و دایبەزێنە', 3.5, 900, ink, lh=1.3, fit=True)


@sticker('مانگ')
def moons():
    p = disc('#0b1130', '#fdf3d0')
    # Full at the top, and the thin crescents on both sides of the new moon at the bottom.
    for i in range(16): p.draw(moon(*pt(C, C, RING, -i * 22.5), 4, (i / 16 + .5) % 1))
    for i in range(16):   # stars between them
        for d, r, s in ((9, 2.9, .3), (13.2, -2.6, .22)): x, y = pt(C, C, RING + r, i * 22.5 + d); p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{s}" fill="#fdf3d0"/>')
    middle(p); return p


@sticker('تەزبیح')
def beads():
    p = disc('#3c1a5e', '#fbeeff'); p.draw(rosary(C, C, RING, 33, 3.2, tassel=False)); middle(p); return p


@sticker('قیبلە')
def dial():
    p = disc('#7a1730', '#fbebd3'); p.draw(f'<circle cx="{C}" cy="{C}" r="41" fill="#fbebd3"/>')
    for i in range(72):
        a, b = pt(C, C, 40, i * 5), pt(C, C, 35.4 if i % 6 == 0 else 37.7, i * 5)
        p.draw(f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#7a1730" stroke-width="{.9 if i % 6 == 0 else .45}"/>')
    p.draw(f'<circle cx="{C}" cy="{C}" r="34" fill="#7a1730"/>'); middle(p); k = pt(C, C, RING, 45)
    p.draw(f'<g transform="translate({k[0]:.2f} {k[1]:.2f}) scale(.62)"><rect x="-8.4" y="-8.4" width="16.8" height="16.8" rx="2" fill="#7a1730"/><rect x="-7" y="-7" width="14" height="14" rx="1" fill="#17110f"/><path d="M-7 -3.4H7V-.9H-7Z" fill="#f2ad3c"/><rect x="1.4" y="1.4" width="3.4" height="5.6" fill="#f2ad3c"/></g>')
    return p


@sticker('هەمووی لە یەک ئەپدا')
def pictures():
    p = disc('#ffe3c2', '#2a1433'); p.draw(f'<circle cx="{C}" cy="{C}" r="{RING}" fill="none" stroke="#2a1433" stroke-width=".600"/>'); middle(p, 32.6)
    for i in range(20):
        x, y = pt(C, C, RING, (i + .5) * 18); p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4.450" fill="#2a1433"/>'); badge(p, x, y, 4.1, [0, 3, 6, 12, 7, 15, 18, 9, 16, 2, 13, 10, 1, 11, 14, 4, 19, 5, 8, 17][i])
    return p


# 2. Wide ones: the code on the left, the picture and the words on the right.

def wide(bg, ink):
    return Sticker(94, 58, bg, ink)


def left(p, y=6.45, m=1.1): p.qr(6.45, y, m)


@sticker('هەنگێکت بینی؟')
def hana():
    p = wide('#a9dcf5', '#0c2a10')
    p.draw('<path d="M0 41Q34 33 58 38T94 34V58H0Z" fill="#6fbf5b"/><path d="M0 48Q30 42 60 46T94 43V58H0Z" fill="#4da446"/>' + flower(56.5, 34.5, .55, '#ff6b9a', 10) + flower(88, 33, .55, '#ffd23f', 12))
    p.draw(bee(72.5, 32.2, .54)); left(p)
    p.text(54.6, 6.4, 32.8, 'هەنگێکت بینی؟', 6, 900, lh=1.25, fit=True); p.text(54.6, 13.4, 32.8, 'ئایەتەکەی ببینە', 5, 900, lh=1.3, fit=True)
    p.foot(54.6, 42.4, 32.8, 4, '#fff'); return p


@sticker('چیڕۆکەکانی قورئان')
def noah():
    p = wide('#ffd08a', '#0b3038')
    p.draw('<circle cx="58" cy="25" r="5.500" fill="#ff8f5a"/>' + wave(33, 2, 20, '#2b8c93', -8, 100, 60) + ark(73, 31, .43) + wave(37, 2, 17, '#17707a', -4, 100, 60) + wave(41.5, 1.8, 15, '#0d525c', -9, 100, 60)); left(p)
    p.text(54.6, 6.4, 32.8, 'چیڕۆکەکانی قورئان', 5.6, 900, lh=1.3, fit=True); p.text(54.6, 11.8, 32.8, 'بە سێ ڕەهەندی', 4.6, 900, lh=1.3, fit=True)
    p.foot(54.6, 42.8, 32.8, 4, '#fff'); return p


@sticker('قورئانی پیرۆز بە شێوەزاری خۆت')
def dialects():
    p = wide('#1d2231', '#fff')
    for i, (t, bg, fg) in enumerate([('سۆرانی', '#d92b2b', '#fff'), ('کورمانجی', '#f3efe4', '#1a1a1a'), ('بادینانی', '#ffc527', '#1a1a1a'), ('هەورامانی', '#18864a', '#fff')]):
        y = i * 9.7 + 2.5; p.draw(f'<rect x="0" y="{y if i else 0}" width="94" height="{9.8 if i else 12.3}" fill="{bg}"/>'); p.text(54.6, y + .9, 32.8, t, 6.3, 700, fg, font=R, lh=1.25)
    left(p); p.foot(54.6, 42.8, 32.8, 4); return p


@sticker('هەمووی لە یەک ئەپدا')
def together():
    p = wide('#ffcf3f', '#1b1b20'); left(p); p.text(54.6, 6, 32.8, 'هەمووی لە یەک ئەپدا', 6, 900, lh=1.35, fit=True)
    for i, t in enumerate([0, 1, 6, 12, 7, 15, 9, 16, 13, 10, 18, 17]):
        x, y = 54.3 + (3 - i % 4) * 8.5, 15 + (i // 4) * 8.5
        p.draw(f'<clipPath id="t{i}"><rect x="{x}" y="{y}" width="7.800" height="7.800" rx="1.600"/></clipPath><g clip-path="url(#t{i})"><svg x="{x}" y="{y}" width="7.800" height="7.800" viewBox="1 1 38 38">{TILES[t][1]()}</svg></g>')
    p.foot(54.6, 42.4, 32.8, 4); return p


# 3. Upright ones: the words above the code.

def upright(bg, ink):
    return Sticker(62, 88, bg, ink)


@sticker('لە قورئان تێبگە')
def understand():
    p = upright('#2cc4b8', '#14262b')
    p.text(4, 6, 54, 'لە قورئان<br><span style="position:relative;left:3.6mm">تێبگە</span>', 9, 900, lh=1.1); p.qr(10.5, 28.4, 1, outline='#2c3539', rx=.6)
    p.text(5.6, 17.6, 15, 'بەخۆڕایی', 3, 900, '#14262b', lh=1, rot=-9, extra='background:#ffd557;border:.7mm solid #2c3539;border-radius:1.8mm;padding:1.2mm 0 1.5mm;')
    p.foot(6, 72.3, 50, 4.2); return p


@sticker('گوێ لە قورئان بگرە')
def listen():
    p = upright('#ff7d5c', '#33100a'); cx, cy = 31, 50
    for i, r in enumerate((58, 48, 38, 28)): p.draw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{"#ff7d5c" if i % 2 else "#ff9075"}"/>')
    p.draw(f'<path d="M8 {cy}V43a23 23 0 0 1 46 0V{cy}" fill="none" stroke="#33100a" stroke-width="3"/><rect x="4.800" y="{cy - 9}" width="7.500" height="19" rx="3.400" fill="#33100a"/><rect x="49.700" y="{cy - 9}" width="7.500" height="19" rx="3.400" fill="#33100a"/>')
    p.text(7.5, 7.4, 47, 'گوێ لە قورئان بگرە', 7, 900, lh=1.35, fit=True); p.qr(10.5, 28.9, 1); p.foot(6, 72, 50, 4.2); return p


@sticker('لە قورئان بپرسە')
def ask():
    p = upright('#4a2fd0', '#fff')
    p.text(8, 7, 46, 'لە قورئان بپرسە', 8, 900, lh=1.35, fit=True)
    p.draw('<path d="M11 19.500H51a4 4 0 0 1 4 4V63.500a4 4 0 0 1 -4 4H22L13.500 74V67.500H11a4 4 0 0 1 -4 -4V23.500a4 4 0 0 1 4 -4Z" fill="#fff"/>')
    p.qr(9.475, 21.975, 1.05, card=None); p.foot(15, 72.6, 41, 4.2, '#ffd84a'); return p


@sticker('موسحەف لە گیرفانتدا')
def mushaf():
    p = upright('#12306e', '#12306e'); g = '#e0ac3f'
    star = lambda x, y, r, c: '<path d="M' + 'L'.join('%.2f %.2f' % pt(x, y, r if i % 2 == 0 else r * .765, i * 22.5) for i in range(16)) + f'Z" fill="{c}"/>'
    xs, ys = [6.4 + i * 4.92 for i in range(11)], [6.4 + i * 5.0133 for i in range(16)]
    for x, y in [(x, y) for x in xs for y in (ys[0], ys[-1])] + [(x, y) for y in ys[1:-1] for x in (xs[0], xs[-1])]: p.draw(star(x, y, 2.35, g) + star(x, y, 1.35, '#b93636'))
    p.draw(f'<rect x="9.800" y="9.800" width="42.400" height="68.400" fill="#fffaf0" stroke="{g}" stroke-width=".600"/>')
    p.text(14.5, 13.8, 33, 'موسحەف لە گیرفانتدا', 5.4, 700, '#b93636', font=R, lh=1.4, fit=True)
    p.qr(10.5, 21.9, 1, card=None); p.foot(14, 65, 34, 3.7); return p

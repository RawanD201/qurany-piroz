"""The app's posters: one function each, every one about something the app really does (see /catalogue/).

The ones that bring them all together are in all_posters.py. Upright ones are 99 x 210 mm (three to an A4 sheet), wide ones 210 x 99 mm. No verse of the Qur'an is
printed on any of them: they hang on lamp posts, where paper tears and falls.
"""
import math, random
from kit import Poster, HERE, V, R

P, L = (99, 210), (210, 99)
ALL = []


def poster(title):
    def add(f):
        ALL.append((title, f)); return f
    return add


def pt(cx, cy, r, deg):
    """Point on a circle, degrees clockwise from the top."""
    a = math.radians(deg)
    return cx + r * math.sin(a), cy - r * math.cos(a)


@poster('لە قورئان تێبگە')
def understand_upright():
    p = Poster(*P, '#2cc4b8', '#14262b')
    p.text(0, 9.5, 99, 'لە قورئان<br><span style="position:relative;left:6mm">تێبگە</span>', 18.5, 900, lh=1.16)
    sticker(p, 6, 35); p.text(0, 54.5, 99, 'ئەپی «قورئانی پیرۆز» بە کوردی', 5.6, 800)
    phone(p, 14, 67, 33, 62); features(p, 47, 68.5, 44, 3.95, 8.6)
    p.qr(14.24, 115.4, 1.72, outline='#2c3539')
    p.text(0, 188.9, 99, 'سکانی بکە و دایبەزێنە', 6.7, 900)
    p.text(50, 198.5, 41, 'بۆ ئایفۆن و ئەندرۆید', 3.6, 700, align='right'); p.text(8, 198.5, 45, 'www.qurany-piroz.com', 3.6, 700, align='left', extra='direction:ltr;')
    return p


@poster('لە قورئان تێبگە')
def understand_wide():
    p = Poster(*L, '#2cc4b8', '#14262b')
    p.text(126, 7.5, 76, 'لە قورئان<br><span style="position:relative;left:5mm">تێبگە</span>', 16, 900, lh=1.14)
    sticker(p, 126, 28.5); p.text(126, 45.5, 76, 'ئەپی «قورئانی پیرۆز» بە کوردی', 5, 800, fit=True)
    phone(p, 82, 13, 41, 90); features(p, 126, 55, 76, 4, 7.4)
    p.qr(8, 7, 1.72, outline='#2c3539')
    p.cta(8, 79.5, 70.5, 6.4)
    return p


def sticker(p, x, y):
    p.text(x, y, 24, 'بەخۆڕایی', 5, 900, '#14262b', lh=1, rot=-9,
           extra='background:#ffd557;border:1.2mm solid #2c3539;border-radius:3mm;padding:2mm 0 2.4mm;')


def phone(p, x, y, w, h):
    p.html.append(f'<div style="left:{x}mm;top:{y}mm;width:{w}mm;height:{h}mm;border:1.6mm solid #2c3539;border-bottom:0;border-radius:5mm 5mm 0 0;'
                  f'overflow:hidden;background:#fff;z-index:-1"><img src="{(HERE / "app-home.png").as_uri()}" style="width:100%;display:block" alt=""></div>')


def features(p, x, y, w, size, step):
    for i, t in enumerate(['٤٧ تەفسیر و ١٦ زمان', 'واتای وشە بە وشە', 'دەنگی عەرەبی و کوردی', 'پشکنینی تەجوید', 'کاتی نوێژ و قیبلە']):
        p.text(x, y + i * step, w - 5, t, size, 700, align='right', extra='white-space:nowrap;')
        p.draw(f'<rect x="{x + w - 2.6}" y="{y + i * step + 1.4}" width="2.6" height="2.6" fill="#ffd557" stroke="#2c3539" stroke-width=".5" transform="rotate(45 {x + w - 1.3} {y + i * step + 2.7})"/>')


@poster('قیبلە لە کوێیە؟')
def qibla():
    p = Poster(*P, '#7a1730', '#fbebd3'); cx, cy = 49.5, 92
    p.text(7, 9.5, 85, 'قیبلە لە کوێیە؟', 14, 900, lh=1.3, fit=True)
    p.text(0, 30, 99, 'قیبلەنما، گۆی زەوی و نەخشە لە یەک ئەپدا', 4.5, 600, '#f3c9a5')
    p.draw(f'<circle cx="{cx}" cy="{cy}" r="44" fill="#fbebd3"/><circle cx="{cx}" cy="{cy}" r="36" fill="#7a1730"/><circle cx="{cx}" cy="{cy}" r="34.6" fill="#8f2440"/>')
    for i in range(72):
        a, b = pt(cx, cy, 43, i * 5), pt(cx, cy, 37.4 if i % 6 == 0 else 40.6, i * 5)
        p.draw(f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#7a1730" stroke-width="{.9 if i % 6 == 0 else .45}"/>')
    p.draw(f'<g transform="rotate(38 {cx} {cy})"><path d="M{cx} {cy - 25}L{cx + 7} {cy}L{cx} {cy + 26}L{cx - 7} {cy}Z" fill="#fbebd3"/><path d="M{cx} {cy - 25}L{cx + 7} {cy}H{cx - 7}Z" fill="#f2ad3c"/><circle cx="{cx}" cy="{cy}" r="2.6" fill="#7a1730"/></g>')
    k = pt(cx, cy, 40, 38)
    p.draw(f'<g transform="translate({k[0]:.2f} {k[1]:.2f})"><rect x="-8.4" y="-8.4" width="16.8" height="16.8" rx="2" fill="#7a1730"/><rect x="-7" y="-7" width="14" height="14" rx="1" fill="#17110f"/><path d="M-7 -3.4H7V-.9H-7Z" fill="#f2ad3c"/><rect x="1.4" y="1.4" width="3.4" height="5.6" fill="#f2ad3c"/></g>')
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 197, 99, 3.9)
    return p


@poster('کاتی نوێژ')
def prayer():
    p = Poster(*L, '#141a3a', '#fff'); w = 26.6; x0 = 77
    sky = [('بەیانی', '#3a3f8f'), ('نیوەڕۆ', '#3fa7e0'), ('عەسر', '#f0a92e'), ('ئێوارە', '#e2553f'), ('عیشا', '#232a5c')]
    for i, (name, c) in enumerate(sky):
        x = x0 + (4 - i) * w; m = x + w / 2
        p.draw(f'<rect x="{x}" y="0" width="{w + .2}" height="54" fill="{c}"/>')
        if i == 0: p.draw(f'<path d="M{m - 8.5} 38a8.5 8.5 0 0 1 17 0Z" fill="#ffb27a"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/><path d="M{m} 12l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Z" fill="#fff"/>')
        if i == 1: p.draw(f'<circle cx="{m}" cy="15" r="8.5" fill="#fff3b0"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        if i == 2: p.draw(f'<circle cx="{m}" cy="25" r="8.5" fill="#fff3b0"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        if i == 3: p.draw(f'<path d="M{m - 8.5} 38a8.5 8.5 0 0 1 17 0Z" fill="#ffd18a"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        if i == 4: p.draw(f'<path d="M{m + 3} 12a8.5 8.5 0 1 0 4.5 13a7 7 0 0 1 -4.5 -13Z" fill="#fff3b0"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        p.text(x, 40.5, w, name, 5.4, 800)
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4)
    p.text(80, 56, 124, 'کاتی نوێژ، هەمیشە لەبەردەستتە', 12, 900, fit=True, align='right')
    p.text(80, 72.5, 124, 'کاتەکانی ئەمڕۆ و نوێژی داهاتوو، بۆ شارەکەی خۆت', 5, 600, '#c9d0f5', align='right'); p.brand(80, 83.5, 124, 4.4, align='right')
    return p


@poster('تەجوید بە ڕەنگ')
def tajweed():
    p = Poster(*P, '#fff', '#1b1b20')
    p.text(8, 8.5, 83, 'تەجوید', 23, 700, font=R, lh=1.2, fit=True)
    p.text(8, 33.5, 83, 'بە ڕەنگ', 13.5, 700, font=R, lh=1.3)
    for i, (name, c, x) in enumerate([('مەد', '#e23b3b', 50), ('غونە', '#1f9d55', 8), ('قەلقەلە', '#2f6fed', 47), ('ئیدغام', '#9b3fd1', 6)]):
        y = 55 + (i // 2) * 24 + (i % 2) * 3.5; w = 41 if x > 40 else 38
        p.draw(f'<rect x="{x}" y="{y}" width="{w}" height="20.5" rx="10.25" fill="{c}"/>'); p.text(x, y + .6, w, name, 10.5, 700, '#fff', font=R, lh=1.6)
    p.qr(17.7, 115, 1.55, card=None)
    p.text(7, 107.5, 85, 'یاساکانی تەجوید بە ڕەنگ، لەسەر لاپەڕەی موسحەف', 4.1, 700, fit=True)
    p.cta(8, 179.5, 83, 7); p.brand(0, 196, 99, 3.9)
    return p


@poster('بخوێنە، با ئەپەکە گوێت لێ بگرێت')
def recite():
    p = Poster(*L, '#cdf3de', '#0c3a29'); rnd = random.Random(12)
    for i in range(31):
        h = 6 + 22 * abs(math.sin(i * .52)) * (.55 + .45 * rnd.random()); x = 80 + i * 4.03
        p.draw(f'<rect x="{x:.2f}" y="{70 - h / 2:.2f}" width="2.5" height="{h:.2f}" rx="1.25" fill="{"#e2473b" if i in (12, 13) else "#17a065"}"/>')
    p.text(80, 6.5, 123, 'بخوێنە، با ئەپەکە<br>گوێت لێ بگرێت', 13.8, 900, lh=1.28, align='right')
    p.text(80, 43.5, 123, 'وشە بە وشە پێت دەڵێت کامەت ڕاست خوێندووە', 5.2, 700, align='right'); p.brand(80, 85.5, 123, 4.2, align='right')
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4)
    return p


@poster('٤٧ تەفسیر لە یەک ئەپدا')
def tafsirs():
    p = Poster(*P, '#143d2e', '#f8f1dc'); rnd = random.Random(47); n = 0
    cols = ['#e9b44c', '#d9583b', '#f3e3b3', '#5fae8b', '#2f7f9e', '#b9423f', '#f08a4b', '#8fc1b5']
    p.text(0, 6, 99, '٤٧', 38, 900, '#ffc94d', lh=1.1); p.text(8, 42, 83, 'تەفسیر لە یەک ئەپدا', 9.6, 700, font=R, fit=True)
    for row, cnt in enumerate([16, 16, 15]):
        base = 77 + row * 20; x = 7.5
        ws = [rnd.uniform(3.9, 5.7) for _ in range(cnt)]; k = 84 / sum(ws)
        for j, w in enumerate(ws):
            w *= k; h = rnd.uniform(13.5, 18); c = cols[(j * 3 + row * 2 + rnd.randrange(2)) % 8]; n += 1
            p.draw(f'<rect x="{x + .15:.2f}" y="{base - h:.2f}" width="{w - .3:.2f}" height="{h:.2f}" rx=".5" fill="{c}"/><path d="M{x + .15:.2f} {base - h + 2.4:.2f}h{w - .3:.2f}M{x + .15:.2f} {base - 2.6:.2f}h{w - .3:.2f}" stroke="#143d2e" stroke-width=".5" opacity=".55"/>'); x += w
        p.draw(f'<rect x="5" y="{base}" width="89" height="1.6" fill="#f8f1dc"/>')
    assert n == 47
    p.qr(20.8, 123, 1.4); p.cta(8, 182, 83, 6.6); p.brand(0, 197, 99, 3.6)
    return p


@poster('وشە بە وشە تێبگە')
def words():
    p = Poster(*P, '#c4dcff', '#0d2350')
    p.text(0, 8.5, 99, 'وشە بە وشە<br>تێبگە', 14, 900, lh=1.22)
    for i, (a, k, c) in enumerate([('شمس', 'خۆر', '#f4a81d'), ('قمر', 'مانگ', '#5a5fe0'), ('ماء', 'ئاو', '#1593c9'), ('نور', 'ڕووناکی', '#ef5b5b'), ('أرض', 'زەوی', '#2c9a62')]):
        y = 48 + i * 13
        p.draw(f'<rect x="9" y="{y}" width="42" height="11.4" rx="2.4" fill="#fff"/><path d="M50 {y}H87.6a2.4 2.4 0 0 1 2.4 2.4V{y + 9}a2.4 2.4 0 0 1 -2.4 2.4H50V{y + 8.4}a2.9 2.9 0 1 1 0 -5.4Z" fill="{c}"/>')
        p.text(52, y - .3, 37, a, 7.4, 800, '#fff', lh=1.45); p.text(9, y + 1.1, 36, k, 6.4, 800, lh=1.4)
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 198, 99, 3.9)
    return p


@poster('هەنگێکت بینی؟ ئایەتەکەی ببینە')
def hana():
    p = Poster(*P, '#17181c', '#fff')
    p.text(4, 9, 91, 'هەنگێکت بینی؟<br>ئایەتەکەی ببینە', 12, 900, lh=1.28)
    p.draw('<g transform="translate(0 3)"><clipPath id="v"><rect x="8" y="42" width="83" height="66" rx="4"/></clipPath><g clip-path="url(#v)"><rect x="8" y="42" width="83" height="66" fill="#a9dcf5"/><path d="M8 88Q30 78 52 87T91 82V108H8Z" fill="#6fbf5b"/><path d="M8 97Q34 88 60 96T91 93V108H8Z" fill="#4da446"/>')
    for x, y, c in [(18, 88, '#ff6b9a'), (80, 86, '#ffd23f'), (28, 100, '#fff'), (70, 99, '#ff6b9a')]:
        p.draw(f'<path d="M{x} {y}V{y + 14}" stroke="#2f7a34" stroke-width="1"/>' + ''.join(f'<circle cx="{pt(x, y, 2.7, a)[0]:.2f}" cy="{pt(x, y, 2.7, a)[1]:.2f}" r="2" fill="{c}"/>' for a in range(0, 360, 72)) + f'<circle cx="{x}" cy="{y}" r="1.7" fill="#e58b1b"/>')
    p.draw('</g><g transform="translate(49.5 70) rotate(-10)"><ellipse cx="-4" cy="-10" rx="6.5" ry="10" fill="#fff" opacity=".88" transform="rotate(-22 -4 -10)"/><ellipse cx="6" cy="-10" rx="6" ry="9.4" fill="#eaf6ff" opacity=".9" transform="rotate(20 6 -10)"/>'
           '<clipPath id="b"><ellipse rx="15" ry="9.4"/></clipPath><ellipse rx="15" ry="9.4" fill="#ffc42e"/><g clip-path="url(#b)" fill="#2a1c0c"><rect x="-7.6" y="-10" width="4.4" height="20"/><rect x="0" y="-10" width="4.4" height="20"/><rect x="7.6" y="-10" width="8" height="20"/></g>'
           '<circle cx="-15.5" cy="-1" r="6.2" fill="#2a1c0c"/><circle cx="-17.6" cy="-2.2" r="1.3" fill="#fff"/><path d="M-18 -6q-2 -5 -6 -5M-14.6 -7q0 -5 -3 -7" stroke="#2a1c0c" stroke-width=".9" fill="none" stroke-linecap="round"/></g>')
    for x, y, sx, sy in [(24, 49, 1, 1), (75, 49, -1, 1), (24, 90, 1, -1), (75, 90, -1, -1)]:
        p.draw(f'<path d="M{x} {y + 8 * sy}V{y}H{x + 8 * sx}" fill="none" stroke="#ffd23f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    p.draw('</g>')
    p.text(22, 98.5, 55, 'سوورەتی النحل، ئایەتی ٦٨', 4.3, 800, '#17181c', extra='background:#fff;border-radius:2.6mm;padding:1.3mm 0 1.6mm;')
    p.text(7, 112.5, 85, 'بە «هانا»، کامێرای ئەپی قورئانی پیرۆز', 4.5, 700, '#ffd23f', fit=True)
    p.qr(20.8, 122.5, 1.4); p.cta(8, 183.5, 83, 7.2, sub='#ffd23f')
    return p


@poster('لە قورئان بپرسە')
def ask():
    p = Poster(*L, '#4a2fd0', '#fff')
    p.draw('<path d="M12 5H69a6 6 0 0 1 6 6V67a6 6 0 0 1 -6 6H28L17 83V73H12a6 6 0 0 1 -6 -6V11a6 6 0 0 1 6 -6Z" fill="#fff"/>')
    p.qr(8.75, 7.25, 1.55, card=None)
    p.text(82, 6.5, 120, 'لە قورئان بپرسە', 17.5, 900, lh=1.35, fit=True, align='right')
    p.draw('<path transform="translate(0 2.500)" d="M110 36H198a5 5 0 0 1 5 5V63L195 56H110a5 5 0 0 1 -5 -5V41a5 5 0 0 1 5 -5Z" fill="#ffd84a"/>')
    p.text(108, 42, 92, 'قورئان لەبارەی ئارامگرتنەوە چی دەڵێت؟', 5.6, 800, '#24145f', lh=2.2, fit=True)
    p.text(82, 66, 112, 'پرسیارەکەت بکە، وەڵامەکە لە قورئانەوە بۆت دێت.', 5, 600, '#d9d1ff', align='right'); p.brand(82, 82, 122, 4.8, align='right')
    p.cta(24, 78.5, 52, 5.6)
    return p


@poster('درێژترین سوورەتی قورئان کامەیە؟')
def quiz():
    p = Poster(*P, '#ff7aa8', '#34093f')
    p.text(8, 9.5, 83, 'درێژترین سوورەتی', 14, 700, font=R, lh=1.3, fit=True); p.text(8, 30, 83, 'قورئان کامەیە؟', 17, 700, font=R, lh=1.3, fit=True)
    for i, t in enumerate(['يوسف', 'البقرة', 'النساء', 'الأعراف']):
        x, y = (51 if i % 2 == 0 else 8), 62 + (i // 2) * 19
        p.draw(f'<rect x="{x}" y="{y}" width="40" height="15.5" rx="4" fill="#fff" stroke="#34093f" stroke-width="1.1"/><circle cx="{x + 33.4}" cy="{y + 7.75}" r="2.7" fill="none" stroke="#34093f" stroke-width=".9"/>')
        p.text(x + 2, y + 1.2, 28, t, 6.8, 800, lh=1.75)
    p.text(4, 100, 91, 'لە ئەپەکەدا خۆت تاقی بکەرەوە<br>بەتەنیا یان لەگەڵ کەسانی دیکە', 4.7, 800, lh=1.45)
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 198, 99, 3.9)
    return p


@poster('چیرۆکەکانی قورئان بە سێ ڕەهەندی')
def noah():
    p = Poster(*L, '#ffd08a', '#0b3038')
    wave = lambda y, a, w, c, o=0: f'<path d="M-10 {y}' + ''.join(f'q{w / 4} {-a} {w / 2} 0t{w / 2} 0' for _ in range(int(240 / w) + 1)) + f'V110H-10Z" transform="translate({o} 0)" fill="{c}"/>'
    p.draw('<circle cx="98" cy="47" r="15" fill="#ff8f5a"/>' + wave(63, 5, 44, '#2b8c93'))
    p.draw('<g transform="translate(166 62.500) rotate(-4) scale(.92)"><path d="M-33 -6H33Q30 14 18 16H-18Q-30 14 -33 -6Z" fill="#7a3e1d"/><path d="M-32 -1H32M-29.5 5H29.5M-25 11H25" stroke="#5b2b12" stroke-width=".9"/><rect x="-19" y="-17" width="38" height="11" fill="#a65a2c"/><path d="M-23 -16.5L-15 -24H15L23 -16.5Z" fill="#5b2b12"/>'
           + ''.join(f'<rect x="{x}" y="-13.6" width="4.4" height="4.4" rx=".6" fill="#ffd08a"/>' for x in (-14.5, -6, 2, 10)) + '</g>')
    p.draw(wave(72, 5, 36, '#17707a', 6) + wave(84, 4.5, 30, '#0d525c', -8))
    p.text(80, 6.5, 123, 'چیرۆکەکانی قورئان<br>بە سێ ڕەهەندی', 11, 900, lh=1.25, align='right')
    p.text(80, 77.5, 123, 'تۆفانەکەی نوح، هاوەڵانی ئەشکەوت، جەنگی بەدر و زیاتر', 4.8, 700, '#fff', align='right', fit=True); p.brand(80, 86, 123, 4.2, '#fff', 'right')
    p.qr(7, 6, 1.55); p.cta(7, 75, 63.5, 6.4, '#fff')
    return p


@poster('شوێنەکانی قورئان لەسەر نەخشە')
def places():
    import cv2, numpy as np
    p = Poster(*P, '#f3c776', '#3b1d0a'); q = 6
    X, Y = np.meshgrid(np.arange(-10, 110, 1 / q), np.arange(-10, 220, 1 / q))
    hills = [(24, 72, 17, 1.0), (72, 92, 20, 1.15), (46, 118, 15, .7), (86, 34, 16, .6), (12, 150, 22, .8), (88, 160, 20, .9), (45, 200, 20, .7), (10, 16, 18, .6)]
    f = sum(a * np.exp(-((X - x) ** 2 + ((Y - y) * 1.15) ** 2) / (2 * s * s)) for x, y, s, a in hills)
    for lv in np.arange(.12, 1.2, .085):
        for c in cv2.findContours((f > lv).astype('uint8'), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)[0]:
            c = c[::5, 0] / q - 10
            if len(c) > 5: p.draw('<path d="M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in c) + f'Z" fill="none" stroke="#c98a35" stroke-width="{.7 if abs(lv - .46) < .03 else .38}" stroke-linejoin="round"/>')
    for x, y, s in [(24, 72, 1), (72, 92, 1.3), (47, 102, .8)]:
        p.draw(f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy=".4" rx="4" ry="1.3" fill="#3b1d0a" opacity=".35"/><path d="M0 0C-3 -5-7 -8-7 -13A7 7 0 0 1 7 -13C7 -8 3 -5 0 0Z" fill="#d6322f"/><circle cy="-13" r="2.8" fill="#fff"/></g>')
    p.text(4, 9, 91, 'شوێنەکانی قورئان<br>لەسەر نەخشە', 11.3, 900, lh=1.28); p.text(8, 41, 83, 'شوێنەوارەکان و وێنەکانیان لە یەک نەخشەدا', 4.6, 700, fit=True)
    p.qr(18.75, 112, 1.5); p.cta(8, 177, 83, 7.2); p.brand(0, 196, 99, 4)
    return p


@poster('نزاکانی قورئان')
def duas():
    p = Poster(*P, '#3c1a5e', '#fbeeff'); cx, cy = 49.5, 98
    p.text(8, 9, 83, 'نزاکانی قورئان', 15, 700, font=R, lh=1.35, fit=True); p.text(8, 31.5, 83, 'نزا و زیکر بەپێی بابەت، بە عەرەبی و واتاکەیان', 4.7, 600, '#e2c3f5', fit=True)
    p.draw(f'<circle cx="{cx}" cy="{cy}" r="41.4" fill="#fff"/><circle cx="{cx}" cy="{cy}" r="45.2" fill="none" stroke="#f7d9a0" stroke-width=".6"/>')
    for i in range(33):
        x, y = pt(cx, cy, 45.2, 180 + (i + .5) * 360 / 33 - 0)
        p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="3.55" fill="#f0a030"/><circle cx="{x - 1:.2f}" cy="{y - 1.1:.2f}" r="1.05" fill="#ffe0a0"/>')
    p.draw(f'<path d="M{cx} {cy + 45}V{cy + 66}" stroke="#f7d9a0" stroke-width=".6"/><rect x="{cx - 2.6}" y="{cy + 49}" width="5.2" height="10" rx="2.6" fill="#f0a030"/><circle cx="{cx}" cy="{cy + 62}" r="2.6" fill="#f0a030"/>'
           + ''.join(f'<path d="M{cx} {cy + 64.5}Q{cx + d * .5} {cy + 70} {cx + d} {cy + 78}" stroke="#ff7ab0" stroke-width=".9" fill="none" stroke-linecap="round"/>' for d in (-5, -3.3, -1.7, 0, 1.7, 3.3, 5)))
    p.qr(cx - 28.7, cy - 28.7, 1.4, card=None); p.cta(8, 180, 83, 7.2, sub='#f7c873'); p.brand(0, 197, 99, 3.9)
    return p


@poster('مانگ ئەمشەو چۆنە؟')
def moon():
    p = Poster(*P, '#0b1130', '#fdf3d0')
    p.text(8, 9.5, 83, 'مانگ ئەمشەو چۆنە؟', 13, 900, lh=1.3, fit=True); p.text(4, 27.5, 91, 'ڕۆژژمێری مانگ بە زایینی و کۆچی', 4.8, 600, '#aeb8ea')
    r = 5.4
    for d in range(30):
        x, y = 88 - (d % 6) * 15.4, 45.5 + (d // 6) * 14
        ph = (d + .5) / 29.53 * 2 * math.pi; k = math.cos(ph)   # k: 1 new, -1 full; waxing lights the right side
        s = 1 if ph < math.pi else -1
        p.draw(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#222b5a"/><path d="M{x} {y - r}A{r} {r} 0 0 {1 if s > 0 else 0} {x} {y + r}A{abs(k) * r:.3f} {r} 0 0 {(0 if k > 0 else 1) if s > 0 else (1 if k > 0 else 0)} {x} {y - r}Z" fill="#fdf3d0"/>')
    p.qr(18.75, 114, 1.5); p.cta(8, 178.5, 83, 7.2, sub='#aeb8ea'); p.brand(0, 197, 99, 3.9)
    return p


@poster('باران دەبارێت؟ ئایەتێکت بۆ دێت')
def rain():
    p = Poster(*L, '#7f97bd', '#0e1d38'); rnd = random.Random(5)
    for i in range(150):
        x, y = rnd.uniform(-4, 214), rnd.uniform(-6, 99); l = rnd.uniform(4, 8)
        if (x < 81 and y > 6) or (x > 88 and 2 < y < 72): continue
        p.draw(f'<path d="M{x:.1f} {y:.1f}l{-l * .22:.1f} {l:.1f}" stroke="#dbe6f7" stroke-width=".7" stroke-linecap="round" opacity=".75"/>')
    p.draw('<g transform="translate(40 23.200) scale(.92) translate(-40 -25)"><g stroke="#2c3539" stroke-width="1.4" stroke-linejoin="round"><path d="M40 4V30" stroke-width="2"/><path d="M3 24Q6 5 40 5T77 24Q71 19.500 65 24 58.500 19 52.500 24 46 19 40 24 34 19 27.500 24 21.500 19 15 24 9 19.500 3 24Z" fill="#17a69a"/><path d="M27.500 24Q29 9 40 5 51 9 52.500 24 46 19 40 24 34 19 27.500 24Z" fill="#6fd8cd"/></g><circle cx="40" cy="3.600" r="1.600" fill="#2c3539"/></g>')
    p.qr(11.3, 22.7, 1.4); p.cta(8, 82.2, 64, 5.2)
    p.text(84, 7, 119, 'باران دەبارێت؟<br>ئایەتێکت بۆ دێت', 16, 900, lh=1.28, align='right')
    p.text(84, 53, 120, 'کاتێک باران، بەفر یان هەورەتریشقە چاوەڕوان بکرێت، ئەپەکە ئایەتێکی لەبارەوە بۆت دەنێرێت.', 5.2, 700, align='right', lh=1.5); p.brand(84, 82, 120, 4.8, align='right')
    return p


@poster('قورئانی پیرۆز بە شێوەزاری خۆت')
def dialects():
    p = Poster(*P, '#fff', '#1a1a1a')
    p.text(4, 9, 91, 'قورئانی پیرۆز<br>بە شێوەزاری خۆت', 9.4, 900, lh=1.28)
    for i, (t, bg, fg) in enumerate([('سۆرانی', '#d92b2b', '#fff'), ('کورمانجی', '#f3efe4', '#1a1a1a'), ('بادینانی', '#ffc527', '#1a1a1a'), ('هەورامانی', '#18864a', '#fff')]):
        p.draw(f'<rect x="0" y="{37 + i * 22.6}" width="99" height="22.7" fill="{bg}"/>'); p.text(8, 37 + i * 22.6 + .3, 83, t, 16.4, 700, fg, font=R, lh=1.28, align='right' if i % 2 == 0 else 'left')
    p.qr(20.8, 128.5, 1.4, card=None); p.cta(8, 187, 83, 7.2, sub='#d92b2b')
    return p


@poster('١٦ زمان')
def languages():
    p = Poster(*L, '#d3ee45', '#1a240a')
    names = ['کوردی', 'العربية', 'English', 'Türkçe', 'فارسی', 'اردو', 'Deutsch', 'Français', 'Español', 'Svenska', 'Русский', 'हिन्दी', 'বাংলা', 'Melayu', '中文', '日本語']
    assert len(names) == 16
    p.text(136, 0, 70, '١٦', 56, 900, lh=1.15); p.text(136, 57, 70, 'زمان', 20, 900, lh=1.2)
    for i, t in enumerate(names):
        p.text(107 - (i // 8) * 29, 7 + (i % 8) * 8.4, 28, t, 5.2, 800, align='right', lh=1.3, extra='font-family:Vazirmatn,\'Helvetica Neue\',\'Kohinoor Devanagari\',\'Kohinoor Bangla\',\'PingFang SC\',\'Hiragino Sans\';')
    p.text(78, 77, 57, 'قورئان بە زمانی خۆت', 5.6, 900, align='right', fit=True); p.brand(136, 85, 68, 5)
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4)
    return p


@poster('گوێ لە قورئان بگرە')
def listen():
    p = Poster(*P, '#ff7d5c', '#33100a'); cx, cy = 49.5, 113
    for r in range(150, 40, -13): p.draw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{"#ff7d5c" if (r // 13) % 2 else "#ff9075"}"/>')
    p.draw(f'<path d="M14 {cy}V100a35.500 35.500 0 0 1 71 0V{cy}" fill="none" stroke="#33100a" stroke-width="5"/><rect x="6.500" y="{cy - 17}" width="13" height="34" rx="6" fill="#33100a"/><rect x="79.500" y="{cy - 17}" width="13" height="34" rx="6" fill="#33100a"/>')
    p.text(4, 10.5, 91, 'گوێ لە قورئان<br>بگرە', 14, 900, lh=1.28); p.qr(20.8, 84.3, 1.4)
    p.text(4, 147, 91, 'بە عەرەبی و کوردی', 8, 900, lh=1.4); p.text(4, 159.5, 91, 'دایبەزێنە و بێ ئینتەرنێت گوێی لێ بگرە', 4.6, 700, fit=True)
    p.cta(8, 175, 83, 7.2); p.brand(0, 196, 99, 4.2)
    return p


@poster('ئایەتەکان بکە بە ڤیدیۆ')
def video():
    p = Poster(*L, '#15151a', '#fff')
    p.draw('<g transform="rotate(-3 145 28)"><rect x="70" y="7" width="150" height="42" fill="#2a2a32"/>' + ''.join(f'<rect x="{72 + i * 6}" y="{y}" width="3.4" height="3" rx=".7" fill="#15151a"/>' for i in range(25) for y in (8.6, 44.4)))
    art = ['<rect width="33" height="29" fill="#ffb25e"/><circle cx="17" cy="16" r="6" fill="#fff1c2"/><path d="M0 29V20L9 12 17 21 24 14 33 22V29Z" fill="#8a3b4a"/>',
           '<rect width="33" height="29" fill="#152a5c"/><path d="M22 5a6 6 0 1 0 4 9.500a5 5 0 0 1 -4 -9.500Z" fill="#fdf0c0"/><path d="M0 20q4 -2.500 8.250 0t8.250 0 8.250 0 8.250 0V29H0Z" fill="#2f7fb8"/>',
           '<rect width="33" height="29" fill="#9ed8f0"/><path d="M0 29V21Q9 14 17 20T33 17V29Z" fill="#e7b15a"/><circle cx="26" cy="7" r="3.600" fill="#fff"/>',
           '<rect width="33" height="29" fill="#bfe8c4"/><path d="M5 25L10 9 15 25ZM13 27L19 7 25 27ZM22 25L27 12 32 25Z" fill="#1f7a4c"/><rect y="24" width="33" height="5" fill="#155c38"/>']
    for i, a in enumerate(art): p.draw(f'<clipPath id="f{i}"><rect width="33" height="29" rx="1.500"/></clipPath><g transform="translate({74 + i * 35.5} 13.500)" clip-path="url(#f{i})">{a}</g>')
    p.draw('<circle cx="144" cy="28" r="9.500" fill="#ff3d6e"/><path d="M141 23.200L149.500 28 141 32.800Z" fill="#fff"/></g>')
    p.text(80, 52, 123, 'ئایەتەکان بکە بە ڤیدیۆ', 13, 900, fit=True, align='right'); p.text(80, 70.5, 123, 'بە دەنگی قورئانخوێن، نووسین و وێنەی خۆتەوە', 5.2, 600, '#c9c9d6', align='right'); p.brand(80, 83.5, 123, 4.6, align='right')
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4, sub='#ff7a9c')
    return p


@poster('نەخشەی قورئان')
def network():
    p = Poster(*P, '#e4f3ee', '#0f3029')
    p.text(8, 8.5, 83, 'نەخشەی قورئان', 12.8, 900, lh=1.35, fit=True); p.text(8, 27, 83, 'پەیوەندیی نێوان پێغەمبەران، کەسان،<br>شوێنان و چەمکەکان', 4.5, 700, '#2f6d5f', lh=1.4)
    node = {'ئادەم': (50, 45, 6.6, '#0f7a63'), 'نوح': (76, 53, 6, '#0f7a63'), 'ئیبراهیم': (49, 66, 9.2, '#e0562f'), 'ئیسماعیل': (18, 60, 8.8, '#2f6fd0'), 'ئیسحاق': (80, 75, 7.8, '#2f6fd0'), 'یەعقوب': (57, 88, 7.8, '#2f6fd0'),
            'یوسف': (30, 84, 6.4, '#9a4fc4'), 'مووسا': (85, 97, 6.6, '#d99a11'), 'هاروون': (65, 107, 6.6, '#d99a11'), 'داوود': (38, 103, 6.6, '#0f7a63'), 'سولەیمان': (14, 101, 9.4, '#0f7a63')}
    node = {t: (x, 49 + (y - 45) * .93, r, c) for t, (x, y, r, c) in node.items()}
    own = {('ئیبراهیم', 'ئیسماعیل'), ('ئیبراهیم', 'ئیسحاق'), ('ئیسحاق', 'یەعقوب'), ('یەعقوب', 'یوسف'), ('داوود', 'سولەیمان'), ('مووسا', 'هاروون')}   # father and son, or brothers; dashes for longer descent
    for a, b in [('ئادەم', 'نوح'), ('نوح', 'ئیبراهیم'), ('ئیبراهیم', 'ئیسماعیل'), ('ئیبراهیم', 'ئیسحاق'), ('ئیسحاق', 'یەعقوب'), ('یەعقوب', 'یوسف'), ('یەعقوب', 'مووسا'), ('مووسا', 'هاروون'), ('یەعقوب', 'داوود'), ('داوود', 'سولەیمان')]:
        p.draw(f'<path d="M{node[a][0]} {node[a][1]}L{node[b][0]} {node[b][1]}" stroke="#0f3029" stroke-width=".7"{"" if (a, b) in own else ' stroke-dasharray="1.6 1.5"'}/>')
    for t, (x, y, r, c) in node.items():
        p.draw(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="#e4f3ee" stroke-width="1"/>'); p.text(x - r, y - 2.2, 2 * r, t, 3.5, 800, '#fff', lh=1.2, extra='white-space:nowrap;')
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 198, 99, 3.9)
    return p


@poster('موسحەف لە گیرفانتدا')
def mushaf():
    p = Poster(*P, '#12306e', '#12306e'); g = '#e0ac3f'
    star = lambda x, y, r, c: '<path d="M' + 'L'.join('%.2f %.2f' % pt(x, y, r if i % 2 == 0 else r * .765, i * 22.5) for i in range(16)) + f'Z" fill="{c}"/>'
    p.draw(f'<rect x="3" y="3" width="93" height="204" rx="1.500" fill="none" stroke="{g}" stroke-width="1"/>')
    xs = [9.2 + i * 8.06 for i in range(11)]; ys = [9.2 + i * 7.984 for i in range(25)]
    for x in xs:
        for y in (ys[0], ys[-1]): p.draw(star(x, y, 3.9, g) + star(x, y, 2.3, '#b93636') + f'<circle cx="{x}" cy="{y}" r=".9" fill="#fff6dd"/>')
    for y in ys[1:-1]:
        for x in (xs[0], xs[-1]): p.draw(star(x, y, 3.9, g) + star(x, y, 2.3, '#b93636') + f'<circle cx="{x}" cy="{y}" r=".9" fill="#fff6dd"/>')
    p.draw(f'<rect x="14.800" y="14.800" width="69.400" height="180.400" fill="#fffaf0" stroke="{g}" stroke-width="1"/><path d="M23 20H76Q77 27 81 31.500 77 36 76 43H23Q22 36 18 31.500 22 27 23 20Z" fill="#12306e" stroke="{g}" stroke-width="1"/>')
    p.text(26, 23, 47, 'موسحەف', 15, 700, '#ffe3a1', font=R, lh=1.45, fit=True); p.text(16, 47.5, 67, 'لە گیرفانتدا', 11.4, 700, font=R, lh=1.4)
    p.text(17, 69, 65, 'لاپەڕە بە لاپەڕە بیخوێنەرەوە<br>و گوێی لێ بگرە', 4.7, 700, '#b93636', lh=1.45)
    p.qr(18.75, 88, 1.5, card=None); p.cta(18, 154, 63, 6.6, sub='#b93636'); p.brand(15, 178, 69, 4.6)
    return p


# The order on the page, which is also the number in the file name. Wide ones come in twos, as the page stacks them.
ORDER = [understand_upright, understand_wide, prayer, qibla, hana, recite, ask, tafsirs, words, tajweed, noah, rain,
         duas, moon, places, languages, video, dialects, listen, quiz, network, mushaf]
assert len(ORDER) == len(ALL)
ALL.sort(key=lambda a: ORDER.index(a[1]))

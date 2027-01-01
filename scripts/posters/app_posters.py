"""The app's posters: one function each, every one about something the app really does (see /catalogue/).

The ones that bring them all together are in all_posters.py. Upright ones are 99 x 210 mm (three to an A4 sheet), wide ones 210 x 99 mm. No verse of the Qur'an is
printed on any of them: they hang on lamp posts, where paper tears and falls. Every one takes the words of its language
(kit.Words); what has an order, such as the five prayers, runs the way that language is read.
"""
import functools, math, random
import art
from kit import Poster, HERE, V, R, picture

P, L = (99, 210), (210, 99)
ALL = []


def poster(title):
    """title: what the poster is called: one of the words, or a function of them."""
    def add(f):
        ALL.append((title if callable(title) else lambda T: T.one(title), f)); return f
    return add


def pt(cx, cy, r, deg):
    """Point on a circle, degrees clockwise from the top."""
    a = math.radians(deg)
    return cx + r * math.sin(a), cy - r * math.cos(a)


@poster('understand')
def understand_upright(T):
    p = Poster(T, *P, '#2cc4b8', '#14262b'); ckb = T.lang == 'ckb'
    title(p, 0 if ckb else 8, 9.5, 99 if ckb else 83, 18.5, 1.16, 6); p.text(0 if ckb else 8, 54.5, 99 if ckb else 83, T.in_lang, 5.6, 800)
    phone(p, *(14, 67, 33) if ckb else (7.5, 67, 31), 62); features(p, *(47, 68.5, 44) if ckb else (41, 68.5, 50), 3.95, 8.6)
    sticker(p, *(6, 35) if ckb else (5.5, 98))
    p.qr(14.24, 115.4, 1.72, outline='#2c3539')
    p.text(0 if ckb else 8, 188.9, 99 if ckb else 83, T.scan, 6.7, 900)
    p.text(*(50, 198.5, 41) if ckb else (p.mx(51, 40), 198.5, 40), T.for_on, 3.6, 700, align='start'); p.text(*(8, 198.5, 45) if ckb else (p.mx(8, 41), 198.5, 41), 'www.qurany-piroz.com', 3.6, 700, align='left' if T.rtl else 'right', extra='direction:ltr;')
    return p


@poster('understand')
def understand_wide(T):
    p = Poster(T, *L, '#2cc4b8', '#14262b')
    title(p, 126, 7.5, 76, 16, 1.14, 5); p.text(126, 45.5, 76, T.in_lang, 5, 800, fit=True)
    phone(p, 82, 13, 41, 90); features(p, 126, 55, 76, 4, 7.4)
    sticker(p, *(126, 28.5) if T.lang == 'ckb' else (85, 81))
    p.qr(8, 7, 1.72, outline='#2c3539')
    p.cta(8, 79.5, 70.5, 6.4)
    return p


def title(p, x, y, w, size, lh, shift):
    """«Understand the Quran». In Kurdish its short second line is moved over to make room for the yellow label."""
    a, b = p.T.lines('understand') if p.T.lang == 'ckb' else ('', '')
    p.text(x, y, w, f'{a}<br><span style="position:relative;left:{shift}mm">{b}</span>' if a else p.T.understand, size, 900, lh=lh)


def sticker(p, x, y):
    w = 24 if p.T.lang == 'ckb' else 25
    p.text(x, y, w, p.T.free, 5, 900, '#14262b', lh=1, rot=-9,
           extra='background:#ffd557;border:1.2mm solid #2c3539;border-radius:3mm;padding:2mm 0 2.4mm;')


def phone(p, x, y, w, h):
    """The app's list of surahs: a picture of it in Kurdish, and in other languages a drawing, whose only words are the
    surahs' own names."""
    T = p.T; frame = f'left:{x}mm;top:{y}mm;width:{w}mm;height:{h}mm;border:1.6mm solid #2c3539;border-bottom:0;border-radius:5mm 5mm 0 0;overflow:hidden;background:#fff;z-index:-1'
    if T.lang == 'ckb':
        p.html.append(f'<div style="{frame}"><img src="{picture(HERE / "app-home.png", 828)}" style="width:100%;display:block" alt=""></div>'); return
    mid = lambda s: s if T.rtl else f'<g transform="translate(100 0) scale(-1 1)">{s}</g>'; at = lambda v: v if T.rtl else 100 - v
    top = ('<rect width="100" height="43" fill="#3c4663"/><rect x="36" y="4.500" width="28" height="8" rx="4" fill="#000"/><rect x="31" y="17" width="64" height="11" rx="5.500" fill="#b9b8d6"/><circle cx="89.500" cy="22.500" r="5.500" fill="#8c8aa8"/>'
           '<path d="M85.700 19.800q2 -1 3.800 .300 1.800 -1.300 3.800 -.300v5.400q-2 -.800 -3.800 .300 -1.800 -1.100 -3.800 -.300Z" fill="#17173a"/><g fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="78" cy="22" r="2.300"/><path d="M79.700 23.700l1.800 1.800M65.500 19.500l1 2.300 2.500 .200 -1.900 1.700 .600 2.500 -2.200 -1.300 -2.200 1.300 .600 -2.500 -1.900 -1.700 2.500 -.200ZM50.500 20l3 1 3 -1v5l-3 1 -3 -1ZM53.500 21v5"/><circle cx="41" cy="22.500" r="2.700"/></g>'
           '<rect x="5" y="17" width="22" height="11" rx="5.500" fill="#c5cdf2"/><g fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M8.500 21v-1.300h1.600M8.500 24v1.300h1.600M15.500 21v-1.300h-1.600M15.500 24v1.300h-1.600"/><circle cx="12" cy="22.500" r="1.200"/></g><path d="M21.500 19l.900 2.600 2.600 .900 -2.600 .900 -.900 2.600 -.900 -2.600 -2.600 -.900 2.600 -.900Z" fill="#fff"/>')
    rows = ''
    for i, name in enumerate(('الفاتحة', 'البقرة', 'آل عمران', 'النساء', 'المائدة', 'الأنعام', 'الأعراف', 'الأنفال')):
        b = 50 + i * 24
        rows += mid(f'<rect x="72" y="{b + 10.500}" width="18" height="6.500" rx="3.250" fill="#e6e7ea"/><path d="M62 {b + 12}H{30 + i * 7 % 12}M62 {b + 16.500}H{38 - i * 5 % 9}" stroke="#c9ccd4" stroke-width="2" stroke-linecap="round"/><path d="M12 {b + 7}l-2.500 3 2.500 3" fill="none" stroke="#b6bac4" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>' + (f'<path d="M9 {b + 21.500}H91" stroke="#e3e4e8" stroke-width=".600"/>' if i < 7 else ''))
        rows += (f'<text x="{at(81)}" y="{b + 7.500}" text-anchor="middle" font-size="7.500" font-weight="800" fill="#111" style="font-family:{T.v}">{T.n(i + 1)}</text>'
                 f'<text x="{at(63)}" y="{b + 7.500}" text-anchor="start" direction="{T.dir}" font-size="7.800" font-weight="800" fill="#111" style="font-family:{V}">{name}</text>')
    p.html.append(f'<div style="{frame}"><svg viewBox="0 0 100 {100 * h / w:.1f}" style="width:100%;display:block">{mid(top)}<text x="50" y="38.500" text-anchor="middle" direction="{T.dir}" font-size="6.400" font-weight="800" fill="#fff" data-w="84" style="font-family:{T.v}">{T.app}</text>'
                  f'<rect y="43" width="100" height="220" fill="#f2f1f6"/><rect x="5" y="47" width="90" height="220" rx="6" fill="#fff"/>{rows}</svg></div>')


def features(p, x, y, w, size, step):
    for i, t in enumerate(p.T.features):
        p.text(x if p.T.rtl else x + 5, y + i * step, w - 5, t, size, 700, align='start', extra='white-space:nowrap;', g='f'); c = x + w - 1.3 if p.T.rtl else x + 1.3
        p.draw(f'<rect x="{c - 1.3}" y="{y + i * step + 1.4}" width="2.6" height="2.6" fill="#ffd557" stroke="#2c3539" stroke-width=".5" transform="rotate(45 {c} {y + i * step + 2.7})"/>')


@poster('qibla')
def qibla(T):
    p = Poster(T, *P, '#7a1730', '#fbebd3'); cx, cy = 49.5, 92
    p.text(7, 9.5, 85, T.qibla, 14, 900, lh=1.3, fit=True)
    p.text(8, 30, 83, T.qibla_sub, 4.5, 600, '#f3c9a5')
    p.draw(f'<circle cx="{cx}" cy="{cy}" r="44" fill="#fbebd3"/><circle cx="{cx}" cy="{cy}" r="36" fill="#7a1730"/><circle cx="{cx}" cy="{cy}" r="34.6" fill="#8f2440"/>')
    for i in range(72):
        a, b = pt(cx, cy, 43, i * 5), pt(cx, cy, 37.4 if i % 6 == 0 else 40.6, i * 5)
        p.draw(f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#7a1730" stroke-width="{.9 if i % 6 == 0 else .45}"/>')
    p.draw(f'<g transform="rotate(38 {cx} {cy})"><path d="M{cx} {cy - 25}L{cx + 7} {cy}L{cx} {cy + 26}L{cx - 7} {cy}Z" fill="#fbebd3"/><path d="M{cx} {cy - 25}L{cx + 7} {cy}H{cx - 7}Z" fill="#f2ad3c"/><circle cx="{cx}" cy="{cy}" r="2.6" fill="#7a1730"/></g>')
    k = pt(cx, cy, 40, 38)
    p.draw(f'<g transform="translate({k[0]:.2f} {k[1]:.2f})"><rect x="-8.4" y="-8.4" width="16.8" height="16.8" rx="2" fill="#7a1730"/><rect x="-7" y="-7" width="14" height="14" rx="1" fill="#17110f"/><path d="M-7 -3.4H7V-.9H-7Z" fill="#f2ad3c"/><rect x="1.4" y="1.4" width="3.4" height="5.6" fill="#f2ad3c"/></g>')
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 197, 99, 3.9)
    return p


@poster('prayer')
def prayer(T):
    p = Poster(T, *L, '#141a3a', '#fff'); w = 26.6; x0 = 77
    sky = zip(T.prayers, ('#3a3f8f', '#3fa7e0', '#f0a92e', '#e2553f', '#232a5c'))
    for i, (name, c) in enumerate(sky):
        x = x0 + (4 - i if T.rtl else i) * w; m = x + w / 2
        p.draw(f'<rect x="{x}" y="0" width="{w + .2}" height="54" fill="{c}"/>')
        if i == 0: p.draw(f'<path d="M{m - 8.5} 38a8.5 8.5 0 0 1 17 0Z" fill="#ffb27a"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/><path d="M{m} 12l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Z" fill="#fff"/>')
        if i == 1: p.draw(f'<circle cx="{m}" cy="15" r="8.5" fill="#fff3b0"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        if i == 2: p.draw(f'<circle cx="{m}" cy="25" r="8.5" fill="#fff3b0"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        if i == 3: p.draw(f'<path d="M{m - 8.5} 38a8.5 8.5 0 0 1 17 0Z" fill="#ffd18a"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        if i == 4: p.draw(f'<path d="M{m + 3} 12a8.5 8.5 0 1 0 4.5 13a7 7 0 0 1 -4.5 -13Z" fill="#fff3b0"/><path d="M{x} 38H{x + w}" stroke="#fff" stroke-width=".6"/>')
        p.text(x + (0 if T.lang == 'ckb' else 1), 40.5, w - (0 if T.lang == 'ckb' else 2), name, 5.4, 800, g='p', side=5.5)
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4)
    p.text(80, 56, 124, T.prayer_head, 12, 900, fit=True, align='start')
    p.text(80, 72.5, 124, T.prayer_sub, 5, 600, '#c9d0f5', align='start'); p.brand(80, 83.5, 124, 4.4, align='start')
    return p


@poster('tajweed')
def tajweed(T):
    p = Poster(T, *P, '#fff', '#1b1b20')
    k = T.lang == 'ckb'; a, b = T.lines('tajweed'); p.text(8, 8.5 if k else 6.5, 83, a, 23, 700, font=R, lh=1.2, fit=True)
    p.text(8, 33.5 if k else 35.5, 83, b, 13.5 if k else 12.5, 700, font=R, lh=1.3)
    for i, (name, c, x) in enumerate(zip(T.rules, ('#e23b3b', '#1f9d55', '#2f6fed', '#9b3fd1'), (50, 8, 47, 6))):
        y = 55 + (i // 2) * 24 + (i % 2) * 3.5; w = 41 if x > 40 else 38
        p.draw(f'<rect x="{x}" y="{y}" width="{w}" height="20.5" rx="10.25" fill="{c}"/>'); p.text(x + (0 if T.lang == 'ckb' else 4), y + .6, w - (0 if T.lang == 'ckb' else 8), name, 10.5, 700, '#fff', font=R, lh=1.6, g='r')
    p.qr(17.7, 115, 1.55, card=None)
    p.text(7, 107.5, 85, T.tajweed_sub, 4.1, 700, fit=True)
    p.cta(8, 179.5, 83, 7); p.brand(0, 196, 99, 3.9)
    return p


@poster('recite')
def recite(T):
    p = Poster(T, *L, '#cdf3de', '#0c3a29'); rnd = random.Random(12)
    for i in range(31):
        h = 6 + 22 * abs(math.sin(i * .52)) * (.55 + .45 * rnd.random()); x = 80 + i * 4.03
        p.draw(f'<rect x="{x:.2f}" y="{70 - h / 2:.2f}" width="2.5" height="{h:.2f}" rx="1.25" fill="{"#e2473b" if i in (12, 13) else "#17a065"}"/>')
    p.text(80, 6.5, 123, T.recite, 13.8, 900, lh=1.28, align='start')
    p.text(80, 43.5, 123, T.recite_sub, 5.2, 700, align='start'); p.brand(80, 85.5, 123, 4.2, align='start')
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4)
    return p


@poster(lambda T: f'{T.n(47)}{"" if T.lang in ("zh-Hans", "ja") else " "}{T.one("tafsirs")}')
def tafsirs(T):
    p = Poster(T, *P, '#143d2e', '#f8f1dc'); rnd = random.Random(47); n = 0
    cols = ['#e9b44c', '#d9583b', '#f3e3b3', '#5fae8b', '#2f7f9e', '#b9423f', '#f08a4b', '#8fc1b5']
    k = T.lang == 'ckb'; p.text(0, 6, 99, T.n(47), 38, 900, '#ffc94d', lh=1.1); p.text(8, 42 if k else 43.5, 83, T.tafsirs, 9.6, 700, font=R, fit=True)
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


@poster('words')
def words(T):
    p = Poster(T, *P, '#c4dcff', '#0d2350')
    p.text(0 if T.lang == 'ckb' else 8, 8.5, 99 if T.lang == 'ckb' else 83, T.words, 14, 900, lh=1.22)
    for i, ((a, k), c) in enumerate(zip(T.pairs, ('#f4a81d', '#5a5fe0', '#1593c9', '#ef5b5b', '#2c9a62'))):
        y = 48 + i * 13
        p.draw(f'<g{"" if T.rtl else " transform=\'translate(99 0) scale(-1 1)\'"}><rect x="9" y="{y}" width="42" height="11.4" rx="2.4" fill="#fff"/><path d="M50 {y}H87.6a2.4 2.4 0 0 1 2.4 2.4V{y + 9}a2.4 2.4 0 0 1 -2.4 2.4H50V{y + 8.4}a2.9 2.9 0 1 1 0 -5.4Z" fill="{c}"/></g>')
        p.text(p.mx(52, 37), y - .3, 37, a, 7.4, 800, '#fff', lh=1.45); p.text(p.mx(9, 36) + (0 if T.lang == 'ckb' else 1.5), y + 1.1, 36 - (0 if T.lang == 'ckb' else 3), k, 6.4, 800, lh=1.4, g='w')
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 198, 99, 3.9)
    return p


@poster('hana')
def hana(T):
    p = Poster(T, *P, '#17181c', '#fff')
    p.text(4, 9, 91, T.hana, 12, 900, lh=1.28)
    p.draw('<g transform="translate(0 3)"><clipPath id="v"><rect x="8" y="42" width="83" height="66" rx="4"/></clipPath><g clip-path="url(#v)"><rect x="8" y="42" width="83" height="66" fill="#a9dcf5"/><path d="M8 88Q30 78 52 87T91 82V108H8Z" fill="#6fbf5b"/><path d="M8 97Q34 88 60 96T91 93V108H8Z" fill="#4da446"/>')
    for x, y, c in [(18, 88, '#ff6b9a'), (80, 86, '#ffd23f'), (28, 100, '#fff'), (70, 99, '#ff6b9a')]:
        p.draw(f'<path d="M{x} {y}V{y + 14}" stroke="#2f7a34" stroke-width="1"/>' + ''.join(f'<circle cx="{pt(x, y, 2.7, a)[0]:.2f}" cy="{pt(x, y, 2.7, a)[1]:.2f}" r="2" fill="{c}"/>' for a in range(0, 360, 72)) + f'<circle cx="{x}" cy="{y}" r="1.7" fill="#e58b1b"/>')
    p.draw('</g><g transform="translate(49.5 70) rotate(-10)"><ellipse cx="-4" cy="-10" rx="6.5" ry="10" fill="#fff" opacity=".88" transform="rotate(-22 -4 -10)"/><ellipse cx="6" cy="-10" rx="6" ry="9.4" fill="#eaf6ff" opacity=".9" transform="rotate(20 6 -10)"/>'
           '<clipPath id="b"><ellipse rx="15" ry="9.4"/></clipPath><ellipse rx="15" ry="9.4" fill="#ffc42e"/><g clip-path="url(#b)" fill="#2a1c0c"><rect x="-7.6" y="-10" width="4.4" height="20"/><rect x="0" y="-10" width="4.4" height="20"/><rect x="7.6" y="-10" width="8" height="20"/></g>'
           '<circle cx="-15.5" cy="-1" r="6.2" fill="#2a1c0c"/><circle cx="-17.6" cy="-2.2" r="1.3" fill="#fff"/><path d="M-18 -6q-2 -5 -6 -5M-14.6 -7q0 -5 -3 -7" stroke="#2a1c0c" stroke-width=".9" fill="none" stroke-linecap="round"/></g>')
    for x, y, sx, sy in [(24, 49, 1, 1), (75, 49, -1, 1), (24, 90, 1, -1), (75, 90, -1, -1)]:
        p.draw(f'<path d="M{x} {y + 8 * sy}V{y}H{x + 8 * sx}" fill="none" stroke="#ffd23f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    p.draw('</g>')
    p.text(22, 98.5, 55, T.hana_ref, 4.3, 800, '#17181c', extra='background:#fff;border-radius:2.6mm;padding:1.3mm 0 1.6mm;')
    p.text(7, 112.5, 85, T.hana_sub, 4.5, 700, '#ffd23f', fit=True)
    p.qr(20.8, 122.5, 1.4); p.cta(8, 183.5, 83, 7.2, sub='#ffd23f')
    return p


@poster('ask')
def ask(T):
    p = Poster(T, *L, '#4a2fd0', '#fff')
    p.draw('<path d="M12 5H69a6 6 0 0 1 6 6V67a6 6 0 0 1 -6 6H28L17 83V73H12a6 6 0 0 1 -6 -6V11a6 6 0 0 1 6 -6Z" fill="#fff"/>')
    p.qr(8.75, 7.25, 1.55, card=None)
    p.text(*(82, 6.5, 120) if T.rtl else (92, 6.5, 110), T.ask, 17.5, 900, lh=1.35, fit=True, align='start')
    p.draw('<path transform="' + ('translate(0 2.500)' if T.rtl else 'translate(308 2.500) scale(-1 1)') + '" d="M110 36H198a5 5 0 0 1 5 5V63L195 56H110a5 5 0 0 1 -5 -5V41a5 5 0 0 1 5 -5Z" fill="#ffd84a"/>')
    p.text(108, 42, 92, T.ask_q, 5.6, 800, '#24145f', lh=2.2, fit=True)
    p.text(82 if T.rtl else 92, 66, 112, T.ask_sub, 5, 600, '#d9d1ff', align='start'); p.brand(82 if T.rtl else 92, 82, 122 if T.rtl else 112, 4.8, align='start')
    p.cta(24, 78.5, 52, 5.6)
    return p


@poster('quiz')
def quiz(T):
    p = Poster(T, *P, '#ff7aa8', '#34093f')
    if T.lang == 'ckb': a, b = T.lines('quiz'); p.text(8, 9.5, 83, a, 14, 700, font=R, lh=1.3, fit=True); p.text(8, 30, 83, b, 17, 700, font=R, lh=1.3, fit=True)
    else: p.text(8, 10, 83, T.quiz, 16, 700, font=R, lh=1.35)
    for i, t in enumerate(T.options):
        x, y = (51 if (i % 2 == 0) == T.rtl else 8), 62 + (i // 2) * 19
        p.draw(f'<rect x="{x}" y="{y}" width="40" height="15.5" rx="4" fill="#fff" stroke="#34093f" stroke-width="1.1"/><circle cx="{x + 33.4 if T.rtl else x + 6.6}" cy="{y + 7.75}" r="2.7" fill="none" stroke="#34093f" stroke-width=".9"/>')
        p.text(x + 2 if T.rtl else x + 11.5, y + 1.2, 28 if T.rtl else 26, t, 6.8, 800, lh=1.75, g='o')
    p.text(4, 100, 91, T.quiz_sub, 4.7, 800, lh=1.45)
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 198, 99, 3.9)
    return p


@poster('noah')
def noah(T):
    p = Poster(T, *L, '#ffd08a', '#0b3038')
    wave = lambda y, a, w, c, o=0: f'<path d="M-10 {y}' + ''.join(f'q{w / 4} {-a} {w / 2} 0t{w / 2} 0' for _ in range(int(240 / w) + 1)) + f'V110H-10Z" transform="translate({o} 0)" fill="{c}"/>'
    p.draw(f'<circle cx="98" {"cy=\"47\" r=\"15\"" if T.lang == "ckb" else "cy=\"52\" r=\"13\""} fill="#ff8f5a"/>' + wave(63, 5, 44, '#2b8c93'))
    p.draw('<g transform="translate(166 62.500) rotate(-4) scale(.92)"><path d="M-33 -6H33Q30 14 18 16H-18Q-30 14 -33 -6Z" fill="#7a3e1d"/><path d="M-32 -1H32M-29.5 5H29.5M-25 11H25" stroke="#5b2b12" stroke-width=".9"/><rect x="-19" y="-17" width="38" height="11" fill="#a65a2c"/><path d="M-23 -16.5L-15 -24H15L23 -16.5Z" fill="#5b2b12"/>'
           + ''.join(f'<rect x="{x}" y="-13.6" width="4.4" height="4.4" rx=".6" fill="#ffd08a"/>' for x in (-14.5, -6, 2, 10)) + '</g>')
    p.draw(wave(72, 5, 36, '#17707a', 6) + wave(84, 4.5, 30, '#0d525c', -8))
    p.text(80, 6.5, 123, T.noah, 11, 900, lh=1.25, align='start')
    p.text(80, 77.5, 123, T.noah_sub, 4.8, 700, '#fff', align='start', fit=True); p.brand(80, 86, 123, 4.2, '#fff', 'start')
    p.qr(7, 6, 1.55); p.cta(7, 75, 63.5, 6.4, '#fff')
    return p


@functools.cache
def heights():
    """Lines of equal height over a few hills."""
    import cv2, numpy as np
    q, out = 6, ''
    X, Y = np.meshgrid(np.arange(-10, 110, 1 / q), np.arange(-10, 220, 1 / q))
    hills = [(24, 72, 17, 1.0), (72, 92, 20, 1.15), (46, 118, 15, .7), (86, 34, 16, .6), (12, 150, 22, .8), (88, 160, 20, .9), (45, 200, 20, .7), (10, 16, 18, .6)]
    f = sum(a * np.exp(-((X - x) ** 2 + ((Y - y) * 1.15) ** 2) / (2 * s * s)) for x, y, s, a in hills)
    for lv in np.arange(.12, 1.2, .085):
        for c in cv2.findContours((f > lv).astype('uint8'), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)[0]:
            c = c[::5, 0] / q - 10
            if len(c) > 5: out += '<path d="M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in c) + f'Z" fill="none" stroke="#c98a35" stroke-width="{.7 if abs(lv - .46) < .03 else .38}" stroke-linejoin="round"/>'
    return out


@poster('places')
def places(T):
    p = Poster(T, *P, '#f3c776', '#3b1d0a'); p.draw(heights())
    for x, y, s in [(24, 72, 1), (72, 92, 1.3), (47, 102, .8)]:
        p.draw(f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy=".4" rx="4" ry="1.3" fill="#3b1d0a" opacity=".35"/><path d="M0 0C-3 -5-7 -8-7 -13A7 7 0 0 1 7 -13C7 -8 3 -5 0 0Z" fill="#d6322f"/><circle cy="-13" r="2.8" fill="#fff"/></g>')
    p.text(4, 9, 91, T.places, 11.3, 900, lh=1.28); p.text(8, 41, 83, T.places_sub, 4.6, 700, fit=True)
    p.qr(18.75, 112, 1.5); p.cta(8, 177, 83, 7.2); p.brand(0, 196, 99, 4)
    return p


@poster('duas')
def duas(T):
    p = Poster(T, *P, '#3c1a5e', '#fbeeff'); cx, cy = 49.5, 98
    p.text(8, 9, 83, T.duas, 15, 700, font=R, lh=1.35, fit=True); p.text(8, 31.5, 83, T.duas_sub, 4.7, 600, '#e2c3f5', fit=True, h=12.5)
    p.draw(f'<circle cx="{cx}" cy="{cy}" r="41.4" fill="#fff"/><circle cx="{cx}" cy="{cy}" r="45.2" fill="none" stroke="#f7d9a0" stroke-width=".6"/>')
    for i in range(33):
        x, y = pt(cx, cy, 45.2, 180 + (i + .5) * 360 / 33 - 0)
        p.draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="3.55" fill="#f0a030"/><circle cx="{x - 1:.2f}" cy="{y - 1.1:.2f}" r="1.05" fill="#ffe0a0"/>')
    p.draw(f'<path d="M{cx} {cy + 45}V{cy + 66}" stroke="#f7d9a0" stroke-width=".6"/><rect x="{cx - 2.6}" y="{cy + 49}" width="5.2" height="10" rx="2.6" fill="#f0a030"/><circle cx="{cx}" cy="{cy + 62}" r="2.6" fill="#f0a030"/>'
           + ''.join(f'<path d="M{cx} {cy + 64.5}Q{cx + d * .5} {cy + 70} {cx + d} {cy + 78}" stroke="#ff7ab0" stroke-width=".9" fill="none" stroke-linecap="round"/>' for d in (-5, -3.3, -1.7, 0, 1.7, 3.3, 5)))
    p.qr(cx - 28.7, cy - 28.7, 1.4, card=None); p.cta(8, 180, 83, 7.2, sub='#f7c873'); p.brand(0, 197, 99, 3.9)
    return p


@poster('moon')
def moon(T):
    p = Poster(T, *P, '#0b1130', '#fdf3d0')
    p.text(8, 9.5, 83, T.moon, 13, 900, lh=1.3, fit=True); p.text(4, 27.5, 91, T.moon_sub, 4.8, 600, '#aeb8ea')
    r = 5.4
    for d in range(30):
        x, y = 49.5 + (38.5 - (d % 6) * 15.4) * (1 if T.rtl else -1), 45.5 + (d // 6) * 14
        p.draw(art.moon(x, y, r, (d + .5) / 29.53))
    p.qr(18.75, 114, 1.5); p.cta(8, 178.5, 83, 7.2, sub='#aeb8ea'); p.brand(0, 197, 99, 3.9)
    return p


@poster('rain')
def rain(T):
    p = Poster(T, *L, '#7f97bd', '#0e1d38'); rnd = random.Random(5)
    for i in range(150):
        x, y = rnd.uniform(-4, 214), rnd.uniform(-6, 99); l = rnd.uniform(4, 8)
        if (x < 81 and y > 6) or (x > 88 and 2 < y < 72) or (T.lang != 'ckb' and ((x > 78 and 2 < y < 74) or (76 < y < 97 and (x > 145 if T.rtl else x < 145)))): continue
        p.draw(f'<path d="M{x:.1f} {y:.1f}l{-l * .22:.1f} {l:.1f}" stroke="#dbe6f7" stroke-width=".7" stroke-linecap="round" opacity=".75"/>')
    p.draw('<g transform="translate(40 23.200) scale(.92) translate(-40 -25)"><g stroke="#2c3539" stroke-width="1.4" stroke-linejoin="round"><path d="M40 4V30" stroke-width="2"/><path d="M3 24Q6 5 40 5T77 24Q71 19.500 65 24 58.500 19 52.500 24 46 19 40 24 34 19 27.500 24 21.500 19 15 24 9 19.500 3 24Z" fill="#17a69a"/><path d="M27.500 24Q29 9 40 5 51 9 52.500 24 46 19 40 24 34 19 27.500 24Z" fill="#6fd8cd"/></g><circle cx="40" cy="3.600" r="1.600" fill="#2c3539"/></g>')
    p.qr(11.3, 22.7, 1.4); p.cta(8, 82.2, 64, 5.2)
    p.text(84, 7, 119, T.rain, 16, 900, lh=1.28, align='start')
    p.text(84, 53, 120, T.rain_sub, 5.2, 700, align='start', lh=1.5, h=18); p.brand(84, 82, 120, 4.8, align='start')
    return p


@poster('dialects')
def dialects(T):
    p = Poster(T, *P, '#fff', '#1a1a1a')
    p.text(4, 9, 91, T.dialects, 9.4, 900, lh=1.28)
    for i, (t, (bg, fg)) in enumerate(zip(T.dialect_names, art.DIALECTS)):
        p.draw(f'<rect x="0" y="{37 + i * 22.6}" width="99" height="22.7" fill="{bg}"/>'); p.text(8, 37 + i * 22.6 + .3, 83, t, 16.4, 700, fg, font=R, lh=1.28, align='start' if i % 2 == 0 else 'end')
    p.qr(20.8, 128.5, 1.4, card=None); p.cta(8, 187, 83, 7.2, sub='#d92b2b')
    return p


@poster(lambda T: f'{T.n(16)}{"" if T.lang in ("zh-Hans", "ja") else " "}{T.one("languages")}')
def languages(T):
    p = Poster(T, *L, '#d3ee45', '#1a240a')
    names = ['کوردی', 'العربية', 'English', 'Türkçe', 'فارسی', 'اردو', 'Deutsch', 'Français', 'Español', 'Svenska', 'Русский', 'हिन्दी', 'বাংলা', 'Melayu', '中文', '日本語']
    if T.lang == 'he': names[13] = 'עברית'   # the app has it too; sixteen is the number the whole site gives
    assert len(names) == 16
    p.text(136, 0, 70, T.n(16), 56, 900, lh=1.15); p.text(136, 57, 70, T.languages, 20, 900, lh=1.2)
    for i, t in enumerate(names):
        p.text(107 - (i // 8) * 29 if T.rtl else 79 + (i // 8) * 29, 7 + (i % 8) * 8.4, 28, t, 5.2, 800, align='start', lh=1.3, extra='font-family:Vazirmatn,\'Helvetica Neue\',\'Arial Hebrew\',\'Kohinoor Devanagari\',\'Kohinoor Bangla\',\'PingFang SC\',\'Hiragino Sans\';')
    p.text(78 if T.rtl else 79, 77, 57, T.languages_sub, 5.6, 900, align='start', fit=True); p.brand(136, 85, 68, 5)
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4)
    return p


@poster('listen')
def listen(T):
    p = Poster(T, *P, '#ff7d5c', '#33100a'); cx, cy = 49.5, 113
    for r in range(150, 40, -13): p.draw(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{"#ff7d5c" if (r // 13) % 2 else "#ff9075"}"/>')
    p.draw(f'<path d="M14 {cy}V100a35.500 35.500 0 0 1 71 0V{cy}" fill="none" stroke="#33100a" stroke-width="5"/><rect x="6.500" y="{cy - 17}" width="13" height="34" rx="6" fill="#33100a"/><rect x="79.500" y="{cy - 17}" width="13" height="34" rx="6" fill="#33100a"/>')
    p.text(4, 10.5, 91, T.listen, 14, 900, lh=1.28); p.qr(20.8, 84.3, 1.4)
    p.text(4, 147, 91, T.listen_big, 8, 900, lh=1.4); p.text(4, 159.5, 91, T.listen_sub, 4.6, 700, fit=True)
    p.cta(8, 175, 83, 7.2); p.brand(0, 196, 99, 4.2)
    return p


@poster('video')
def video(T):
    p = Poster(T, *L, '#15151a', '#fff')
    p.draw('<g transform="rotate(-3 145 28)"><rect x="70" y="7" width="150" height="42" fill="#2a2a32"/>' + ''.join(f'<rect x="{72 + i * 6}" y="{y}" width="3.4" height="3" rx=".7" fill="#15151a"/>' for i in range(25) for y in (8.6, 44.4)))
    art = ['<rect width="33" height="29" fill="#ffb25e"/><circle cx="17" cy="16" r="6" fill="#fff1c2"/><path d="M0 29V20L9 12 17 21 24 14 33 22V29Z" fill="#8a3b4a"/>',
           '<rect width="33" height="29" fill="#152a5c"/><path d="M22 5a6 6 0 1 0 4 9.500a5 5 0 0 1 -4 -9.500Z" fill="#fdf0c0"/><path d="M0 20q4 -2.500 8.250 0t8.250 0 8.250 0 8.250 0V29H0Z" fill="#2f7fb8"/>',
           '<rect width="33" height="29" fill="#9ed8f0"/><path d="M0 29V21Q9 14 17 20T33 17V29Z" fill="#e7b15a"/><circle cx="26" cy="7" r="3.600" fill="#fff"/>',
           '<rect width="33" height="29" fill="#bfe8c4"/><path d="M5 25L10 9 15 25ZM13 27L19 7 25 27ZM22 25L27 12 32 25Z" fill="#1f7a4c"/><rect y="24" width="33" height="5" fill="#155c38"/>']
    for i, a in enumerate(art): p.draw(f'<clipPath id="f{i}"><rect width="33" height="29" rx="1.500"/></clipPath><g transform="translate({74 + i * 35.5} 13.500)" clip-path="url(#f{i})">{a}</g>')
    p.draw('<circle cx="144" cy="28" r="9.500" fill="#ff3d6e"/><path d="M141 23.200L149.500 28 141 32.800Z" fill="#fff"/></g>')
    p.text(80, 52, 123, T.video, 13, 900, fit=True, align='start'); p.text(80, 70.5, 123, T.video_sub, 5.2, 600, '#c9c9d6', align='start'); p.brand(80, 83.5, 123, 4.6, align='start')
    p.qr(7, 7, 1.55); p.cta(7, 74, 63.5, 6.4, sub='#ff7a9c')
    return p


@poster('network')
def network(T):
    p = Poster(T, *P, '#e4f3ee', '#0f3029')
    p.text(8, 8.5, 83, T.network, 12.8, 900, lh=1.35, fit=True); p.text(8, 27, 83, T.network_sub, 4.5, 700, '#2f6d5f', lh=1.4)
    node = {'adam': (50, 45, 6.6, '#0f7a63'), 'noah': (76, 53, 6, '#0f7a63'), 'abraham': (49, 66, 9.2, '#e0562f'), 'ishmael': (18, 60, 8.8, '#2f6fd0'), 'isaac': (80, 75, 7.8, '#2f6fd0'), 'jacob': (57, 88, 7.8, '#2f6fd0'),
            'joseph': (30, 84, 6.4, '#9a4fc4'), 'moses': (85, 97, 6.6, '#d99a11'), 'aaron': (65, 107, 6.6, '#d99a11'), 'david': (38, 103, 6.6, '#0f7a63'), 'solomon': (14, 101, 9.4, '#0f7a63')}
    node = {t: (x, 49 + (y - 45) * .93, r, c) for t, (x, y, r, c) in node.items()}
    own = {('abraham', 'ishmael'), ('abraham', 'isaac'), ('isaac', 'jacob'), ('jacob', 'joseph'), ('david', 'solomon'), ('moses', 'aaron')}   # father and son, or brothers; dashes for longer descent
    for a, b in [('adam', 'noah'), ('noah', 'abraham'), ('abraham', 'ishmael'), ('abraham', 'isaac'), ('isaac', 'jacob'), ('jacob', 'joseph'), ('jacob', 'moses'), ('moses', 'aaron'), ('jacob', 'david'), ('david', 'solomon')]:
        p.draw(f'<path d="M{node[a][0]} {node[a][1]}L{node[b][0]} {node[b][1]}" stroke="#0f3029" stroke-width=".7"{"" if (a, b) in own else ' stroke-dasharray="1.6 1.5"'}/>')
    for t, (x, y, r, c) in zip(T.names, node.values()):
        if T.lang != 'ckb' and r < 8: r += 1   # longer names, with room around them
        p.draw(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="#e4f3ee" stroke-width="1"/>'); e = 0 if T.lang == 'ckb' else 1.5; p.text(x - r + e, y - (4.3 if '<br>' in t else 2.2), 2 * (r - e), t, 3.5, 800, '#fff', lh=1.2, extra='white-space:nowrap;', side=5)
    p.qr(18.75, 118, 1.5); p.cta(8, 181.5, 83, 7); p.brand(0, 198, 99, 3.9)
    return p


@poster('mushaf')
def mushaf(T):
    p = Poster(T, *P, '#12306e', '#12306e'); g = '#e0ac3f'
    star = lambda x, y, r, c: '<path d="M' + 'L'.join('%.2f %.2f' % pt(x, y, r if i % 2 == 0 else r * .765, i * 22.5) for i in range(16)) + f'Z" fill="{c}"/>'
    p.draw(f'<rect x="3" y="3" width="93" height="204" rx="1.500" fill="none" stroke="{g}" stroke-width="1"/>')
    xs = [9.2 + i * 8.06 for i in range(11)]; ys = [9.2 + i * 7.984 for i in range(25)]
    for x in xs:
        for y in (ys[0], ys[-1]): p.draw(star(x, y, 3.9, g) + star(x, y, 2.3, '#b93636') + f'<circle cx="{x}" cy="{y}" r=".9" fill="#fff6dd"/>')
    for y in ys[1:-1]:
        for x in (xs[0], xs[-1]): p.draw(star(x, y, 3.9, g) + star(x, y, 2.3, '#b93636') + f'<circle cx="{x}" cy="{y}" r=".9" fill="#fff6dd"/>')
    p.draw(f'<rect x="14.800" y="14.800" width="69.400" height="180.400" fill="#fffaf0" stroke="{g}" stroke-width="1"/><path d="M23 20H76Q77 27 81 31.500 77 36 76 43H23Q22 36 18 31.500 22 27 23 20Z" fill="#12306e" stroke="{g}" stroke-width="1"/>')
    a, b = T.lines('mushaf'); k = T.lang == 'ckb'; p.text(26, 23 if k else 22.5, 47, a, 15, 700, '#ffe3a1', font=R, lh=1.45 if k else 1.2, fit=True, h=18); p.text(*(16, 47.5, 67) if k else (20, 47.5, 59), b, 11.4, 700, font=R, lh=1.4)
    p.text(17, 69, 65, T.mushaf_sub, 4.7, 700, '#b93636', lh=1.45)
    p.qr(18.75, 88, 1.5, card=None); p.cta(18, 154, 63, 6.6, sub='#b93636'); p.brand(15, 178, 69, 4.6)
    return p


# The order on the page, which is also the number in the file name. Wide ones come in twos, as the page stacks them.
ORDER = [understand_upright, understand_wide, prayer, qibla, hana, recite, ask, tafsirs, words, tajweed, noah, rain,
         duas, moon, places, languages, video, dialects, listen, quiz, network, mushaf]
assert len(ORDER) == len(ALL)
ALL.sort(key=lambda a: ORDER.index(a[1]))

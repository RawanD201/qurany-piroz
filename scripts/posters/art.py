"""The posters' pictures as small square tiles, for the posters that bring all of them together.

Each is drawn around (20, 20) in a 40 x 40 box, its middle inside a circle of radius 17 or so, and its
background runs past the box on every side, so it can be cropped to a tile or to a round badge. Each takes the words of
the poster's language (kit.Words), for the few that carry some, and the direction of what has an order.
"""
import math, random
from kit import V, R
_ids = iter(range(10 ** 6))


def pt(cx, cy, r, deg):
    """Point on a circle, degrees clockwise from the top."""
    a = math.radians(deg)
    return cx + r * math.sin(a), cy - r * math.cos(a)


def bg(c):
    return f'<rect x="-15" y="-15" width="70" height="70" fill="{c}"/>'


def txt(T, x, y, s, size, fill, font=V, weight=900, w=None):
    """Text on a picture; data-w is the room it has, which other languages than Kurdish shrink to (kit.SCRIPT)."""
    if font == V or not T.rabar: weight = 900 if font == R else weight; font = T.v
    return (f'<text x="{x}" y="{y}" text-anchor="middle" direction="{T.dir}" font-weight="{weight}" font-size="{size}" fill="{fill}" style="font-family:{font}"'
            f'{f' data-w="{w}"' if w and T.lang != 'ckb' else ""}>{s}</text>')


# The near side of the moon as the eye sees it, north up, on a circle of radius 1: its seas (x, y, rx, ry, turn), where
# they are by latitude and longitude, and the bright craters (Tycho, Copernicus, Kepler, Aristarchus).
SEAS = ((-.74, -.24, .15, .47, 6), (-.23, -.55, .33, .28, -8), (.26, -.47, .19, .17, 0), (.50, -.15, .24, .22, 20), (.82, -.29, .08, .13, 6),
        (.76, .14, .12, .22, 8), (.55, .27, .11, .11, 0), (-.50, -.10, .19, .17, 0), (-.38, .17, .17, .13, 0), (-.27, .37, .20, .17, 0),
        (-.58, .41, .11, .12, 0), (.06, -.22, .11, .08, 0), (0, -.84, .40, .05, 0))
CRATERS = ((-.14, .68, .055), (-.335, -.165, .045), (-.61, -.14, .032), (-.68, -.40, .03))


def moon(x, y, r, part, dark='#2a3363', light='#fdf3d0', sea='#cbb98c', glow=True):
    """The real moon's face. part: 0 new, .5 full, 1 new again; the growing moon is lit on the right."""
    ph = part * 2 * math.pi; k = math.cos(ph); up = ph < math.pi; i = next(_ids)
    lit = (f'M0 -1A1 1 0 0 {int(up)} 0 1A{abs(k):.4f} 1 0 0 {int(k <= 0) if up else int(k > 0)} 0 -1Z')
    seas = ''.join(f'<ellipse cx="{a}" cy="{b}" rx="{c}" ry="{d}" transform="rotate({e} {a} {b})"/>' for a, b, c, d, e in SEAS)
    # Tycho's rays are what a full moon is known by; they stop short of the edge.
    rays = ''.join('M{:.3f} {:.3f}L{:.3f} {:.3f}'.format(*pt(-.14, .68, .08, d), *pt(-.14, .68, n, d)) for d, n in ((-62, .42), (-24, .5), (8, .62), (38, .46), (74, .4), (120, .2), (215, .2)))
    spots = ''.join(f'<circle cx="{a}" cy="{b}" r="{c}"/>' for a, b, c in CRATERS)
    halo = ''.join(f'<path d="{lit}" fill="none" stroke="{light}" stroke-width="{w}" stroke-linejoin="round" opacity="{o}"/>' for w, o in ((.34, .10), (.18, .16))) if glow and .04 < part < .96 else ''
    return (f'<g transform="translate({x:.2f} {y:.2f}) scale({r})">{halo}<clipPath id="m{i}"><circle r="1"/></clipPath><clipPath id="l{i}"><path d="{lit}"/></clipPath>'
            f'<circle r="1" fill="{dark}"/><g clip-path="url(#m{i})" fill="#0b1130" opacity=".28">{seas}</g>'
            f'<g clip-path="url(#l{i})"><circle r="1.02" fill="{light}"/><g fill="{sea}">{seas}</g>'
            f'<path d="{rays}" stroke="#fffdf2" stroke-width=".035" stroke-linecap="round" fill="none"/><g fill="#fffdf2">{spots}</g></g></g>')


def bee(x, y, s, rot=-10):
    i = next(_ids)
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><ellipse cx="-4" cy="-10" rx="6.5" ry="10" fill="#fff" opacity=".9" transform="rotate(-22 -4 -10)"/>'
            f'<ellipse cx="6" cy="-10" rx="6" ry="9.4" fill="#eaf6ff" opacity=".92" transform="rotate(20 6 -10)"/><clipPath id="b{i}"><ellipse rx="15" ry="9.4"/></clipPath>'
            f'<ellipse rx="15" ry="9.4" fill="#ffc42e"/><g clip-path="url(#b{i})" fill="#2a1c0c"><rect x="-7.6" y="-10" width="4.4" height="20"/><rect y="-10" width="4.4" height="20"/><rect x="7.6" y="-10" width="8" height="20"/></g>'
            '<circle cx="-15.5" cy="-1" r="6.2" fill="#2a1c0c"/><circle cx="-17.6" cy="-2.2" r="1.3" fill="#fff"/><path d="M-18 -6q-2 -5 -6 -5M-14.6 -7q0 -5 -3 -7" stroke="#2a1c0c" stroke-width=".9" fill="none" stroke-linecap="round"/></g>')


def flower(x, y, s, c, stem=14):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0V{stem}" stroke="#2f7a34" stroke-width="1"/>'
            + ''.join('<circle cx="%.2f" cy="%.2f" r="2" fill="%s"/>' % (*pt(0, 0, 2.7, a), c) for a in range(0, 360, 72)) + '<circle r="1.7" fill="#e58b1b"/></g>')


def ark(x, y, s, rot=-4):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M-33 -6H33Q30 14 18 16H-18Q-30 14 -33 -6Z" fill="#7a3e1d"/><path d="M-32 -1H32M-29.5 5H29.5M-25 11H25" stroke="#5b2b12" stroke-width=".9"/>'
            '<rect x="-19" y="-17" width="38" height="11" fill="#a65a2c"/><path d="M-23 -16.5L-15 -24H15L23 -16.5Z" fill="#5b2b12"/>'
            + ''.join(f'<rect x="{a}" y="-13.6" width="4.4" height="4.4" rx=".6" fill="#ffd08a"/>' for a in (-14.5, -6, 2, 10)) + '</g>')


def wave(y, amp, w, c, x0=-20, x1=320, bottom=320):
    return f'<path d="M{x0} {y}' + ''.join(f'q{w / 4} {-amp} {w / 2} 0t{w / 2} 0' for _ in range(int((x1 - x0) / w) + 1)) + f'V{bottom}H{x0}Z" fill="{c}"/>'


def compass(x, y, r, face='#8f2440', ring='#fbebd3', ink='#7a1730', turn=38):
    s = f'<g transform="translate({x} {y}) scale({r / 44})"><circle r="44" fill="{ring}"/><circle r="36" fill="{face}"/>'
    for i in range(36):
        a, b = pt(0, 0, 43, i * 10), pt(0, 0, 37.5 if i % 3 == 0 else 40.5, i * 10)
        s += f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="{ink}" stroke-width="{1.3 if i % 3 == 0 else .7}"/>'
    k = pt(0, 0, 40, turn)
    return s + (f'<g transform="rotate({turn})"><path d="M0 -25L7 0L0 26L-7 0Z" fill="{ring}"/><path d="M0 -25L7 0H-7Z" fill="#f2ad3c"/><circle r="2.600" fill="{ink}"/></g>'
                f'<g transform="translate({k[0]:.2f} {k[1]:.2f}) scale(1.250)"><rect x="-8.4" y="-8.4" width="16.8" height="16.8" rx="2" fill="{ink}"/><rect x="-7" y="-7" width="14" height="14" rx="1" fill="#17110f"/><path d="M-7 -3.4H7V-.9H-7Z" fill="#f2ad3c"/><rect x="1.4" y="1.4" width="3.4" height="5.6" fill="#f2ad3c"/></g></g>')


def pin(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})"><ellipse cy=".4" rx="4" ry="1.3" fill="#3b1d0a" opacity=".35"/><path d="M0 0C-3 -5-7 -8-7 -13A7 7 0 0 1 7 -13C7 -8 3 -5 0 0Z" fill="#d6322f"/><circle cy="-13" r="2.8" fill="#fff"/></g>')


def books(x, base, w, h, n, seed, line='#143d2e'):
    """A row of n books standing on y = base."""
    rnd = random.Random(seed); cols = ['#e9b44c', '#d9583b', '#f3e3b3', '#5fae8b', '#2f7f9e', '#b9423f', '#f08a4b', '#8fc1b5']
    ws = [rnd.uniform(3.9, 5.7) for _ in range(n)]; k = w / sum(ws); s = ''
    for j, a in enumerate(ws):
        a *= k; b = h * rnd.uniform(.76, 1)
        s += f'<rect x="{x + .15:.2f}" y="{base - b:.2f}" width="{a - .3:.2f}" height="{b:.2f}" rx=".4" fill="{cols[(j * 3 + rnd.randrange(2)) % 8]}"/><path d="M{x + .15:.2f} {base - b * .85:.2f}h{a - .3:.2f}M{x + .15:.2f} {base - b * .14:.2f}h{a - .3:.2f}" stroke="{line}" stroke-width="{h * .028:.2f}" opacity=".55"/>'; x += a
    return s


def rosary(x, y, r, beads=33, bead=None, tassel=True):
    b = bead or r * .0785; s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#f7d9a0" stroke-width="{r * .013:.2f}"/>'
    for i in range(beads):
        a = pt(x, y, r, 180 + (i + .5) * 360 / beads)
        s += '<circle cx="%.2f" cy="%.2f" r="%.2f" fill="#f0a030"/><circle cx="%.2f" cy="%.2f" r="%.2f" fill="#ffe0a0"/>' % (*a, b, a[0] - b * .28, a[1] - b * .3, b * .3)
    if tassel:
        k = r / 45; s += (f'<g transform="translate({x} {y + r}) scale({k:.3f})"><path d="M0 0V20" stroke="#f7d9a0" stroke-width=".8"/><rect x="-2.6" y="4" width="5.2" height="10" rx="2.600" fill="#f0a030"/><circle cy="17" r="2.600" fill="#f0a030"/>'
                          + ''.join(f'<path d="M0 19.500Q{d * .5} 25 {d} 33" stroke="#ff7ab0" stroke-width="1" fill="none" stroke-linecap="round"/>' for d in (-5, -3.3, -1.7, 0, 1.7, 3.3, 5)) + '</g>')
    return s


def umbrella(x, y, s, stem=True):
    return (f'<g transform="translate({x} {y}) scale({s}) translate(-40 -5)">{'<path d="M40 4V58a5 5 0 0 0 10 0" fill="none" stroke="#2c3539" stroke-width="2.600" stroke-linecap="round"/>' if stem else ""}<g stroke="#2c3539" stroke-width="1.600" stroke-linejoin="round"><path d="M3 24Q6 5 40 5T77 24Q71 19.500 65 24 58.500 19 52.500 24 46 19 40 24 34 19 27.500 24 21.500 19 15 24 9 19.500 3 24Z" fill="#17a69a"/><path d="M27.500 24Q29 9 40 5 51 9 52.500 24 46 19 40 24 34 19 27.500 24Z" fill="#6fd8cd"/></g><circle cx="40" cy="3.600" r="1.800" fill="#2c3539"/></g>')


def bubble(T, x, y, s, fill='#ffd84a', ink='#24145f'):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M-12 -11H12a4 4 0 0 1 4 4V6a4 4 0 0 1 -4 4H-1L-10 17V10H-12a4 4 0 0 1 -4 -4V-7a4 4 0 0 1 4 -4Z" fill="{fill}"/>{txt(T, 0, 5.6, "？" if T.lang in ("zh-Hans", "ja") else "؟" if T.rabar else "?", 17, ink)}</g>'


def t_qibla(T): return bg('#7a1730') + compass(20, 20.5, 14.8)


def t_prayer(T):
    s = ''
    for i, (c, y) in enumerate([('#3a3f8f', 27), ('#3fa7e0', 10), ('#f0a92e', 17), ('#e2553f', 27), ('#232a5c', 12)]):
        x = 32 - i * 8 if T.rtl else i * 8; m = x + 4; x0, w = (32, 23) if x == 32 else (-15, 23.1) if x == 0 else (x, 8.1)
        s += f'<rect x="{x0}" y="-15" width="{w}" height="70" fill="{c}"/>'
        s += (f'<path d="M{m + 1.2} {y - 3}a3.200 3.200 0 1 0 1.700 5a2.700 2.700 0 0 1 -1.700 -5Z" fill="#fff3b0"/>' if i == 4 else
              f'<path d="M{m - 3} 27a3 3 0 0 1 6 0Z" fill="#ffd18a"/>' if y == 27 else f'<circle cx="{m}" cy="{y}" r="3" fill="#fff3b0"/>')
    return s + '<path d="M-15 27H55" stroke="#fff" stroke-width=".700"/>'


def t_tajweed(T):
    s = bg('#fff')
    for x, y, w, c, t in [(20.5, 6, 14, '#e23b3b', T.rules[0]), (5, 9, 14.5, '#1f9d55', T.rules[1]), (8, 20.5, 24, '#2f6fed', T.rules[2])]:
        s += f'<rect x="{x}" y="{y}" width="{w}" height="10" rx="5" fill="{c}"/>' + txt(T, x + w / 2, y + 6.7, t, 6, '#fff', R, 700, w=w - 3)
    return s


def t_recite(T):
    rnd = random.Random(4); s = bg('#cdf3de')
    for i in range(13):
        h = 5 + 19 * abs(math.sin(i * .62 + .3)) * (.6 + .4 * rnd.random())
        s += f'<rect x="{3.6 + i * 2.6:.2f}" y="{20 - h / 2:.2f}" width="1.700" height="{h:.2f}" rx=".850" fill="{"#e2473b" if i == 4 else "#17a065"}"/>'
    return s


def t_tafsir(T): return bg('#143d2e') + txt(T, 20, 20, T.n(47), 17.5, '#ffc94d') + books(5, 34, 30, 11.5, 11, 3) + '<rect x="2" y="34" width="36" height="1.200" fill="#f8f1dc"/>'


def t_words(T):
    return bg('#c4dcff') + ('<rect x="5" y="19.6" width="30" height="13" rx="2.400" fill="#fff"/><path d="M7.4 6H32.6A2.400 2.400 0 0 1 35 8.4V19.6H23a3 3 0 1 1 -6 0H5V8.4A2.400 2.400 0 0 1 7.4 6Z" fill="#ef5b5b"/>'
                            + txt(T, 20, 16.4, T.pairs[3][0], 10, '#fff', V, 800) + txt(T, 20, 30.4, T.pairs[3][1], 6.2, '#0d2350', w=26))


def t_hana(T):
    s = bg('#a9dcf5') + '<path d="M-15 32Q8 26 22 31T55 28V60H-15Z" fill="#6fbf5b"/>' + flower(8, 28, .75, '#ff6b9a') + flower(33, 27, .75, '#ffd23f') + bee(20.5, 20, .62)
    for x, y, a, b in [(7, 7, 1, 1), (33, 7, -1, 1), (7, 32, 1, -1), (33, 32, -1, -1)]:
        s += f'<path d="M{x} {y + 4.5 * b}V{y}H{x + 4.5 * a}" fill="none" stroke="#17181c" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>'
    return s


def t_ask(T): return bg('#4a2fd0') + bubble(T, 20, 18.5, .95)


def t_quiz(T):
    s = bg('#ff7aa8')
    for i in range(4):
        x, y = 21 if i % 2 == 0 else 5.5, 8.5 + (i // 2) * 11.5; ok = i == 1
        s += f'<rect x="{x}" y="{y}" width="13.500" height="9.500" rx="2.400" fill="{"#fff" if not ok else "#34093f"}" stroke="#34093f" stroke-width=".900"/>'
        s += f'<path d="M{x + 3.8} {y + 4.9}l2.200 2.200 4 -4.400" fill="none" stroke="#ffd84a" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>' if ok else f'<circle cx="{x + 10.4}" cy="{y + 4.75}" r="1.300" fill="none" stroke="#34093f" stroke-width=".700"/><path d="M{x + 2.6} {y + 4.75}h4.600" stroke="#34093f" stroke-width="1.200" stroke-linecap="round"/>'
    return s


def t_noah(T): return bg('#ffd08a') + '<circle cx="11" cy="14" r="5.500" fill="#ff8f5a"/>' + wave(24, 2, 16, '#2b8c93', -20, 60, 60) + ark(21, 22, .43) + wave(29, 2, 13, '#17707a', -24, 60, 60)


def t_places(T):
    s = bg('#f3c776')
    for x, y, n, k in [(13, 27, 5, 1), (31, 12, 6, .9), (20, 48, 4, 1.2)]:
        s += ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{(2 + i * 2.9) * k:.1f}" ry="{(1.5 + i * 2.2) * k:.1f}" transform="rotate(-18 {x} {y})" fill="none" stroke="#c98a35" stroke-width=".500"/>' for i in range(n))
    return s + pin(13, 28, .75) + pin(25.5, 26, 1.05)


def t_duas(T): return bg('#3c1a5e') + rosary(20, 17.5, 10.8, 21, 1.45)


def t_moon(T):
    return bg('#0b1130') + ''.join(moon(20 + (12 - (i % 3) * 12) * (1 if T.rtl else -1), 9.6 + (i // 3) * 10.6, 4.4, [.09, .17, .25, .34, .5, .66, .75, .83, .91][i]) for i in range(9))


def t_rain(T):
    rnd = random.Random(8); s = bg('#7f97bd')
    for i in range(16):
        x, y = 2 + (i % 8) * 5 + rnd.uniform(-1, 1), rnd.uniform(-2, 8) if i < 8 else rnd.uniform(22, 38)
        s += f'<path d="M{x:.1f} {y:.1f}l-1 4" stroke="#dbe6f7" stroke-width=".700" stroke-linecap="round"/>'
    return s + umbrella(20, 8, .42)


DIALECTS = (('#d92b2b', '#fff'), ('#f3efe4', '#1a1a1a'), ('#ffc527', '#1a1a1a'), ('#18864a', '#fff'))   # red, white, yellow and green: ground and ink


def t_dialects(T):
    s = ''
    for i, (t, (c, f)) in enumerate(zip(T.dialect_names, DIALECTS)):
        y = 3.6 + i * 8.2; s += f'<rect x="-15" y="{y if i else -15}" width="70" height="{8.3 if 0 < i < 3 else 27 if i == 0 else 40}" fill="{c}"/>' + txt(T, 20, y + 6, t, 6.2, f, R, 700, w=33)
    return s


def t_languages(T): return bg('#d3ee45') + txt(T, 20, 23, T.n(16), 22, '#1a240a') + txt(T, 20, 32.5, T.languages, 8.6, '#1a240a', w=31)


def t_listen(T):
    return bg('#ff7d5c') + ''.join(f'<circle cx="20" cy="21" r="{r}" fill="{c}"/>' for r, c in ((27, '#ff9075'), (21, '#ff7d5c'), (15, '#ff9075'))) + \
        '<path d="M8 23V19a12 12 0 0 1 24 0V23" fill="none" stroke="#33100a" stroke-width="2.600"/><rect x="5" y="20" width="6.400" height="12" rx="2.800" fill="#33100a"/><rect x="28.600" y="20" width="6.400" height="12" rx="2.800" fill="#33100a"/>'


def t_video(T):
    s = bg('#15151a') + '<g transform="rotate(-4 20 20)"><rect x="-20" y="7" width="80" height="25" fill="#33333d"/>' + ''.join(f'<rect x="{-19 + i * 4}" y="{y}" width="2.300" height="1.900" rx=".400" fill="#15151a"/>' for i in range(20) for y in (8.2, 28.9))
    i = next(_ids)
    return s + (f'<clipPath id="f{i}"><rect x="7" y="11.500" width="26" height="16" rx="1"/></clipPath><g clip-path="url(#f{i})"><rect x="7" y="11" width="26" height="17" fill="#ffb25e"/><circle cx="20" cy="21" r="5" fill="#fff1c2"/><path d="M7 28V24L14 18 20 24 26 19 33 24V28Z" fill="#8a3b4a"/></g>'
                '<rect x="-20" y="11.500" width="25.500" height="16" fill="#2f7fb8"/><rect x="34.500" y="11.500" width="25" height="16" fill="#1f7a4c"/></g><circle cx="20" cy="19.500" r="6" fill="#ff3d6e"/><path d="M18 16.300L23.700 19.500 18 22.700Z" fill="#fff"/>')


def t_network(T):
    n = [(20, 19, 5.2, '#e0562f'), (8.5, 11, 3.6, '#2f6fd0'), (30, 8.5, 3.4, '#0f7a63'), (33, 21, 3.8, '#2f6fd0'), (25, 31, 3.4, '#d99a11'), (10, 28, 4, '#9a4fc4')]
    return bg('#e4f3ee') + ''.join(f'<path d="M20 19L{x} {y}" stroke="#0f3029" stroke-width=".900"/>' for x, y, *_ in n[1:]) + '<path d="M33 21L25 31" stroke="#0f3029" stroke-width=".900"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x, y, r, c in n)


def mushaf(x, y, s):
    line = ''.join(f'<path d="M{a} {b}q6 -1.600 {12} 0" stroke="#c9b98e" stroke-width=".900" fill="none" stroke-linecap="round"/>' for a in (-14.5, 2.5) for b in (-3.5, 0, 3.5, 7))
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-18 -8Q-8 -12 0 -8 8 -12 18 -8V12Q8 8 0 12 -8 8 -18 12Z" fill="#e0ac3f" stroke="#e0ac3f" stroke-width="2" stroke-linejoin="round"/>'
            f'<path d="M-16.500 -8Q-8 -11 0 -7.500V10.500Q-8 7 -16.500 10Z" fill="#fffaf0"/><path d="M16.500 -8Q8 -11 0 -7.500V10.500Q8 7 16.500 10Z" fill="#fffaf0"/><path d="M0 -7.500V10.500" stroke="#d8c79a" stroke-width=".700"/>{line}</g>')


def t_mushaf(T): return bg('#12306e') + mushaf(20, 18.5, .86)


# picture, the strip under it, its ink; the names are T.tiles
TILES = [
    (t_tafsir, '#143d2e', '#f8f1dc'), (t_qibla, '#7a1730', '#fbebd3'), (t_words, '#c4dcff', '#0d2350'), (t_prayer, '#141a3a', '#fff'),
    (t_tajweed, '#fff', '#1b1b20'), (t_dialects, '#18864a', '#fff'), (t_hana, '#4da446', '#0c2a10'), (t_moon, '#0b1130', '#fdf3d0'),
    (t_quiz, '#ff7aa8', '#34093f'), (t_noah, '#17707a', '#fff'), (t_duas, '#3c1a5e', '#fbeeff'), (t_languages, '#d3ee45', '#1a240a'),
    (t_ask, '#4a2fd0', '#fff'), (t_places, '#f3c776', '#3b1d0a'), (t_video, '#15151a', '#fff'), (t_recite, '#cdf3de', '#0c3a29'),
    (t_listen, '#ff7d5c', '#33100a'), (t_mushaf, '#12306e', '#ffe3a1'), (t_network, '#e4f3ee', '#0f3029'), (t_rain, '#7f97bd', '#0e1d38'),
]


def tile(p, x, y, w, h, i, foot=0, size=4.8):
    """Tile i with its name in a strip at the bottom; foot lifts the name off the edge of the page."""
    f, c, ink = TILES[i]; k = 40 / w; band = 8.8 + foot
    p.draw(f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="0 {4 + foot / 2} 40 {h * k:.3f}">{f(p.T)}</svg>')
    p.draw(f'<rect x="{x}" y="{y + h - band}" width="{w}" height="{band}" fill="{c}"/>')
    p.text(x + 3, y + h - band + .5, w - 6, p.T.tiles[i], size, 800, ink, lh=1.5, fit=True, side=5.5)


def badge(p, x, y, r, i):
    """Tile i cropped to a circle."""
    n = next(_ids)
    p.draw(f'<clipPath id="r{n}"><circle cx="{x:.2f}" cy="{y:.2f}" r="{r}"/></clipPath><g clip-path="url(#r{n})"><svg x="{x - r:.2f}" y="{y - r:.2f}" width="{2 * r}" height="{2 * r}" viewBox="0 0 40 40">{TILES[i][0](p.T)}</svg></g>')

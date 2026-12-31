"""Shared pieces of the app's posters: the QR code, text boxes, the app's name, and the PDF export.

Every poster is one page of absolutely placed text over one SVG drawing, in millimetres. Words stay
well off the edge (about 10 mm at the top of a small poster, 12 on A4): closer looks cramped, and home printers
cannot reach the last few millimetres.
The QR code opens the front page, which shows each phone its own store's button (/platform.js), so
the printed code outlives any change of store links.
"""
import html, pathlib, subprocess, tempfile
import segno
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject

URL = 'https://www.qurany-piroz.com/'
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
MM = 72 / 25.4

MATRIX = [list(r) for r in segno.make(URL, error='h', micro=False, boost_error=False).matrix]
N = len(MATRIX)
# The families' own names, spaces and all: a name that is not installed is silently drawn in Geeza Pro.
V, R = 'Vazirmatn', 'Rabar_008'
# What a finished PDF may contain (never Sakkal Kitab: that font is Ranew's alone); the last four write the other languages' names on one poster.
FONTS = ('Vazirmatn', 'Rabar_008', 'HelveticaNeue', 'KohinoorBangla', 'KohinoorDevanagari', 'PingFangSC')


class Poster:
    MIN = 1.4   # the smallest square of the code, mm

    def __init__(self, w, h, bg, ink):
        self.w, self.h, self.bg, self.ink = w, h, bg, ink
        self.svg, self.html, self.qrs = [], [], []

    def draw(self, s):
        self.svg.append(s)

    def text(self, x, y, w, t, size, weight=700, color=None, align='center', font=V, lh=1.3, fit=False, rot=0, extra=''):
        """x, y, w in mm from the top left; fit=True shrinks the text until each line fits w."""
        self.html.append(
            f'<div class="{"fit" if fit else ""}" style="left:{x}mm;top:{y}mm;width:{w}mm;font:{weight} {size}mm/{lh} {font};'
            f'color:{color or self.ink};text-align:{align};{"white-space:nowrap;" if fit else ""}'
            f'{f"transform:rotate({rot}deg);" if rot else ""}{extra}">{t}</div>')

    def qr(self, x, y, m, dark='#000', card='#fff', rx=1.1, pad=4, outline=None):
        """x, y is the corner of the white card; the code sits inside it with `pad` (4 or more) clear modules.
        Corners rounder than this, or an outline drawn inward, would eat into that clear margin."""
        assert pad >= 4 and m >= self.MIN
        side = (N + 2 * pad) * m
        if outline:
            o = 1.6
            self.svg.append(f'<rect x="{x - o}" y="{y - o}" width="{side + 2 * o}" height="{side + 2 * o}" rx="{rx + o}" fill="{outline}"/>')
        if card:
            self.svg.append(f'<rect x="{x}" y="{y}" width="{side}" height="{side}" rx="{rx}" fill="{card}"/>')
        ox, oy = x + pad * m, y + pad * m
        # One rectangle per run: Chrome's PDF output distorts a single path of touching unit squares.
        cells = []
        for r, row in enumerate(MATRIX):
            c = 0
            while c < N:
                s = c
                while c < N and row[c]:
                    c += 1
                if c > s:
                    cells.append(f'<rect x="{s}" y="{r}" width="{c - s}" height="1"/>')
                c += 1
        self.svg.append(f'<g transform="translate({ox} {oy}) scale({m})" fill="{dark}" shape-rendering="crispEdges">{"".join(cells)}</g>')
        self.qrs.append((ox, oy, m))
        return side

    def brand(self, x, y, w, size=4.6, color=None, align='center'):
        just = {'center': 'center', 'right': 'flex-start', 'left': 'flex-end'}[align]
        self.html.append(
            f'<div class="brand" style="left:{x}mm;top:{y}mm;width:{w}mm;justify-content:{just};color:{color or self.ink};font-size:{size}mm">'
            f'<img src="{(ROOT / "logo.png").as_uri()}" style="width:{size * 1.9}mm;height:{size * 1.9}mm;border-radius:{size * .44}mm" alt="">قورئانی پیرۆز</div>')

    def cta(self, x, y, w, size=6.6, color=None, small=None, sub=None):
        """What to do, what it runs on, and that it is free: the same words on every poster."""
        self.text(x, y, w, 'سکانی بکە و دایبەزێنە', size, 900, color, lh=1.25, fit=True)
        self.text(x, y + size * 1.32, w, 'بەخۆڕایی بۆ ئایفۆن و ئەندرۆید', small or size * .58, 700, sub or color, fit=True)

    def page(self):
        return f'''<!doctype html><html lang="ckb" dir="rtl"><meta charset="utf-8"><title>قورئانی پیرۆز</title><style>
@page{{size:{self.w}mm {self.h + 1}mm;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}
html{{background:{self.bg};-webkit-print-color-adjust:exact;print-color-adjust:exact}}
main{{position:relative;isolation:isolate;width:{self.w}mm;height:{self.h}mm;overflow:hidden}}main>*{{position:absolute}}svg.art{{left:0;top:0;width:{self.w}mm;height:{self.h}mm}}
.brand{{display:flex;align-items:center;gap:2mm;font-family:Vazirmatn;font-weight:800;line-height:1}}.brand img{{display:block}}
</style><body><main><svg class="art" viewBox="0 0 {self.w} {self.h}">{"".join(self.svg)}</svg>{"".join(self.html)}</main>
<script>document.fonts.ready.then(()=>{{for(const e of document.querySelectorAll('.fit')){{let s=parseFloat(getComputedStyle(e).fontSize);
const r=document.createRange();r.selectNodeContents(e);const w=e.clientWidth;const t=e.style.transform;e.style.transform='none';
while(r.getBoundingClientRect().width>w+.5&&s>4){{s*=.98;e.style.fontSize=s+'px'}}e.style.transform=t}}
for(const k of document.querySelectorAll('.stack')){{const L=[...k.children],W=k.clientWidth;for(const e of L)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*W/e.offsetWidth+'px';
const s=k.clientHeight/L.reduce((a,e)=>a+e.offsetHeight,0);k.style.transformOrigin='0 0';k.style.transform=`scaleY(${{Math.min(1.12,s)}})`}}}})</script></body></html>'''

    def pdf(self, out, title):
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d)
            (d / 'p.html').write_text(self.page(), 'utf8')
            for attempt in range(5):   # several Chromes starting at once now and then abort or hang
                try:
                    done = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
                                           '--no-first-run', '--virtual-time-budget=3000', f'--user-data-dir={d}/c{attempt}',
                                           f'--print-to-pdf={d}/o.pdf', (d / 'p.html').as_uri()], capture_output=True, timeout=20)
                except subprocess.TimeoutExpired:
                    continue
                if done.returncode == 0:
                    break
            assert (d / 'o.pdf').exists(), f'{out}: Chrome made no PDF'
            r = PdfReader(d / 'o.pdf')
            used = {l.split()[0].split('+')[-1] for l in subprocess.run(['pdffonts', d / 'o.pdf'], check=True, capture_output=True, text=True).stdout.splitlines()[2:]}
            assert all(u.startswith(FONTS) for u in used), f'{out}: a font is missing, drawn in {used}'
            assert len(r.pages) == 1, f'{out}: {len(r.pages)} pages'
            # The page is printed 1 mm too tall, as rounding to pixels can spill onto a second page; cut it back here.
            w = PdfWriter(); w.append(r); p = w.pages[0]; top = float(p.mediabox.top)
            p.mediabox = p.cropbox = p.trimbox = p.bleedbox = p.artbox = RectangleObject([0, top - self.h * MM, self.w * MM, top])
            w.add_metadata({'/Title': f'قورئانی پیرۆز — {title}', '/Subject': URL})
            w.compress_identical_objects()
            w.write(out)

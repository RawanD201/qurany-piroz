"""Builds the posters and stickers on the front page: python scripts/posters/build.py [number | sticker-number ...]
or only the pictures of every PDF in /posters/, the donation ones too: python scripts/posters/build.py pictures

Writes /posters/app-NN.pdf and sticker-NN.pdf (an A4 sheet of one sticker), each with a small .webp for the page and a
large one for its preview in large/, and posters.json with where each QR code sits, which verify.py reads, and refreshes
the lists in /posters.js. Needs segno, pypdf, pillow, opencv-python-headless and poppler's pdftoppm.
"""
import concurrent.futures as cf, json, pathlib, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw
from pypdf import PdfReader
from kit import ROOT, HERE
from all_posters import TOGETHER
from app_posters import ALL
from stickers import STICKERS

OUT = ROOT / 'posters'
ALL = TOGETHER + ALL


def pictures(pdf, name=None, round_=None):
    """Two pictures of a one-page PDF: a small one for the page and a large one for the preview. round_ is the corner of
    a sticker in mm, which is cut out along its edge."""
    name = name or pdf.stem; (OUT / 'large').mkdir(exist_ok=True)
    box = PdfReader(pdf).pages[0].mediabox; w, h = float(box.width), float(box.height)
    for size, folder in ((520, OUT), (1600 if round_ is None else 1100, OUT / 'large')):
        dpi = max(150, size / max(w, h) * 72)
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(['pdftoppm', '-r', f'{dpi:.4f}', '-png', '-singlefile', str(pdf), f'{d}/i'], check=True)
            im = Image.open(f'{d}/i.png').convert('RGB'); im = im.crop((0, 0, int(w / 72 * dpi + .01), int(h / 72 * dpi + .01)))
        if round_ is not None:   # a hair inside the cut, so that its grey line is left out
            k = 4; mask = Image.new('L', (im.width * k, im.height * k)); mm = dpi / 25.4 * k; e = .3 * mm
            ImageDraw.Draw(mask).rounded_rectangle((e, e, mask.width - e, mask.height - e), round_ * mm - e, 255); im.putalpha(mask.resize(im.size, Image.LANCZOS))
        im.thumbnail((size, size), Image.LANCZOS); im.save(folder / f'{name}.webp', quality=82, method=6)


def make(n):
    title, f = ALL[n - 1]; p = f(); name = f'app-{n:02d}'
    p.pdf(OUT / f'{name}.pdf', title); pictures(OUT / f'{name}.pdf')
    return name, {'title': title, 'w': p.w, 'h': p.h, 'qr': p.qrs}


def make_sticker(n):
    title, f = STICKERS[n - 1]; p = f(); name = f'sticker-{n:02d}'
    with tempfile.TemporaryDirectory() as d:
        one = pathlib.Path(d) / 'one.pdf'; p.pdf(one, title); pictures(one, name, p.rx); at = p.sheet(one, OUT / f'{name}.pdf', title)
    return name, {'title': title, 'w': 210, 'h': 297, 'sticker': [p.w, p.h], 'qr': at}


if __name__ == '__main__':
    if sys.argv[1:] == ['pictures']:
        pdfs = [f for f in sorted(OUT.glob('*.pdf')) if not f.stem.startswith('sticker')]
        with cf.ThreadPoolExecutor(4) as ex: print(len(list(ex.map(pictures, pdfs))), 'pictured')
        sys.exit()
    OUT.mkdir(exist_ok=True)
    want = [(make_sticker, int(a[8:])) if a.startswith('sticker-') else (make, int(a)) for a in sys.argv[1:]] \
        or [(make, n + 1) for n in range(len(ALL))] + [(make_sticker, n + 1) for n in range(len(STICKERS))]
    index = HERE / 'posters.json'; data = json.loads(index.read_text()) if index.exists() else {}
    with cf.ThreadPoolExecutor(4) as ex: data.update(ex.map(lambda a: a[0](a[1]), want))
    data = {k: data[k] for k in sorted(data)}
    index.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', 'utf8')
    page = ROOT / 'posters.js'; js = page.read_text('utf8')
    for key in ('app', 'sticker'):
        rows = ',\n'.join("      ['%s', %s, %s]" % (d['title'], *d.get('sticker', (d['w'], d['h']))) for k, d in data.items() if k.startswith(key))
        js, n = re.subn(rf"(    {key}: \[\n).*?(\n    \],?\n)", lambda m: m[1] + rows + m[2], js, count=1, flags=re.S); assert n == 1
    page.write_text(js, 'utf8'); print(len(want), 'built')

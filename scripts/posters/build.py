"""Builds the posters on the front page: python scripts/posters/build.py [number ...]

Writes /posters/app-NN.pdf and .webp (the picture on the page), and posters.json with where each QR code sits, which
verify.py reads, and refreshes the list in /posters.js. Needs segno, pypdf, pillow, opencv-python-headless and poppler's pdftoppm.
"""
import concurrent.futures as cf, json, re, subprocess, sys, tempfile
from PIL import Image
from kit import ROOT, HERE
from all_posters import TOGETHER
from app_posters import ALL

OUT = ROOT / 'posters'
ALL = TOGETHER + ALL


def make(n):
    title, f = ALL[n - 1]; p = f(); name = f'app-{n:02d}'
    p.pdf(OUT / f'{name}.pdf', title)
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', '150', '-png', '-singlefile', str(OUT / f'{name}.pdf'), f'{d}/i'], check=True)
        im = Image.open(f'{d}/i.png').convert('RGB'); im = im.crop((0, 0, int(p.w / 25.4 * 150), int(p.h / 25.4 * 150)))
        im.thumbnail((520, 520), Image.LANCZOS); im.save(OUT / f'{name}.webp', quality=82, method=6)
    return name, {'title': title, 'w': p.w, 'h': p.h, 'qr': p.qrs}


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); want = [int(a) for a in sys.argv[1:]] or range(1, len(ALL) + 1)
    index = HERE / 'posters.json'; data = json.loads(index.read_text()) if index.exists() else {}
    with cf.ThreadPoolExecutor(4) as ex: data.update(ex.map(make, want))
    data = {k: data[k] for k in sorted(data)}
    index.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', 'utf8')
    rows = ',\n'.join(f"      ['{d['title']}', {d['w']}, {d['h']}]" for d in data.values())
    page = ROOT / 'posters.js'; js = page.read_text('utf8')
    js, n = re.subn(r"(    app: \[\n).*?(\n    \],\n)", lambda m: m[1] + rows + m[2], js, count=1, flags=re.S); assert n == 1
    page.write_text(js, 'utf8'); print(len(want), 'built')

"""Checks the finished PDFs in /posters/: every module of every QR code, its clear margin, and that it reads back.

    python scripts/posters/verify.py           every language (two minutes)
    python scripts/posters/verify.py ckb en sticker-13    only these languages and files; several can run side by side

It prints what fails, then how many of each language are right. Needs opencv-python-headless, segno and poppler's pdftoppm.
"""
import collections, concurrent.futures as cf, json, subprocess, sys, tempfile
import cv2
from kit import LANGS, ROOT, HERE, URL, matrix

DPI = 600   # fewer, and the soft edge of a round corner counts as ink in the margin of a sticker's small code


def grab(pdf):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', str(DPI), '-gray', '-singlefile', str(pdf), f'{d}/i'], check=True)
        return cv2.imread(f'{d}/i.pgm', 0)


def check(item):
    name, info = item; url = info.get('url', URL); M = matrix(url); N = len(M); im = grab(ROOT / 'posters' / f'{name}.pdf'); s = DPI / 25.4; bad = quiet = 0
    size = (im.shape[1] / s, im.shape[0] / s); fits = abs(size[0] - info['w']) < .3 and abs(size[1] - info['h']) < .3
    for x, y, m in info['qr']:
        for r in range(-4, N + 4):
            for c in range(-4, N + 4):
                cx, cy, h = (x + (c + .5) * m) * s, (y + (r + .5) * m) * s, m * s * .3
                v = im[int(cy - h):int(cy + h), int(cx - h):int(cx + h)].mean(); inside = 0 <= r < N and 0 <= c < N
                if inside: bad += (v < 128) != bool(M[r][c])
                else: quiet += v < 235
    reads = []
    for x, y, m in info['qr']:   # one on a poster; as many as there are stickers on a sheet
        a, b, e = int((x - 4 * m) * s), int((y - 4 * m) * s), int((N + 8) * m * s)
        reads.append(cv2.QRCodeDetector().detectAndDecode(cv2.resize(im[b:b + e, a:a + e], (480, 480), interpolation=cv2.INTER_AREA))[0])
    read = f'{reads.count(url)}/{len(reads)} read'; many = 'sticker' in info
    return name, (len(reads) > 1 if many else len(reads) == 1) and reads.count(url) == len(reads) and fits and not bad and not quiet, bad, quiet, read, '%.1fx%.1f' % size


if __name__ == '__main__':
    lang = lambda name: name.split('/')[0] if '/' in name else 'ckb'
    langs = [a for a in sys.argv[1:] if a in LANGS]; files = [a for a in sys.argv[1:] if a not in LANGS]
    data = {k: v for k, v in json.loads((HERE / 'posters.json').read_text('utf8')).items() if (not langs or lang(k) in langs) and (not files or k.split('/')[-1] in files)}
    right, total = collections.Counter(), collections.Counter(map(lang, data))
    with cf.ThreadPoolExecutor(6) as ex:
        for name, ok, *why in ex.map(check, data.items()):
            right[lang(name)] += ok
            if not ok: print('FAIL', name, 'wrong', why[0], 'margin', why[1], *why[2:])
    print(*(f'{l} {right[l]}/{n}' for l, n in total.items())); sys.exit(right != total or not total)

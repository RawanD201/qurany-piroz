"""Checks the finished PDFs in /posters/: every module of every QR code, its clear margin, and that it reads back.

python scripts/posters/verify.py   (needs opencv-python-headless, segno and poppler's pdftoppm)
"""
import concurrent.futures as cf, json, subprocess, sys, tempfile
import cv2, numpy as np, segno
from kit import ROOT, HERE, MATRIX, N, URL

DPI = 600


def grab(pdf):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', str(DPI), '-gray', '-singlefile', str(pdf), f'{d}/i'], check=True)
        return cv2.imread(f'{d}/i.pgm', 0)


def check(item):
    name, info = item; im = grab(ROOT / 'posters' / f'{name}.pdf'); s = DPI / 25.4; bad = quiet = 0
    size = (im.shape[1] / s, im.shape[0] / s); fits = abs(size[0] - info['w']) < .3 and abs(size[1] - info['h']) < .3
    for x, y, m in info['qr']:
        for r in range(-4, N + 4):
            for c in range(-4, N + 4):
                cx, cy, h = (x + (c + .5) * m) * s, (y + (r + .5) * m) * s, m * s * .3
                v = im[int(cy - h):int(cy + h), int(cx - h):int(cx + h)].mean(); inside = 0 <= r < N and 0 <= c < N
                if inside: bad += (v < 128) != bool(MATRIX[r][c])
                else: quiet += v < 235
    reads = []
    for x, y, m in info['qr']:   # one on a poster; as many as there are stickers on a sheet
        a, b, e = int((x - 4 * m) * s), int((y - 4 * m) * s), int((N + 8) * m * s)
        reads.append(cv2.QRCodeDetector().detectAndDecode(cv2.resize(im[b:b + e, a:a + e], (480, 480), interpolation=cv2.INTER_AREA))[0])
    read = f'{reads.count(URL)}/{len(reads)} read'; many = 'sticker' in info
    return name, (len(reads) > 1 if many else len(reads) == 1) and reads.count(URL) == len(reads) and fits and not bad and not quiet, bad, quiet, read, '%.1fx%.1f' % size


if __name__ == '__main__':
    data = json.loads((HERE / 'posters.json').read_text())
    with cf.ThreadPoolExecutor(6) as ex: out = list(ex.map(check, data.items()))
    for o in out: print('ok  ' if o[1] else 'FAIL', *o[0:1], 'wrong', o[2], 'margin', o[3], o[4], o[5])
    sys.exit(not all(o[1] for o in out))

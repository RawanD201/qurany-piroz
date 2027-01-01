"""Builds the posters and stickers of the site, in every language that kit.LANGS lists:

    python scripts/posters/build.py                      everything (many minutes)
    python scripts/posters/build.py en ar                all of these languages
    python scripts/posters/build.py en app-9 sticker-3   only these, of these languages or of all
    python scripts/posters/build.py check [en ...]       builds nothing, only looks for words that do not fit (a minute)
    python scripts/posters/build.py pictures             only the pictures of Kurdish's three donation PDFs

Central Kurdish is in /posters/ itself and every other language in /posters/<language>/: app-NN.pdf, sticker-NN.pdf (an A4
sheet of one sticker) and donate-N.pdf, each with a small .webp for the page and a large one for its preview in large/,
and titles.json with what each is called. The Kurdish titles are in /posters.js, whose lists this refreshes. posters.json
here keeps where each QR code sits, for verify.py. Words that are too small, too near an edge or over each other are
printed as they are found. Needs segno, pypdf, pillow, opencv-python-headless, websocket-client, Google Chrome and
poppler's pdftoppm.
"""
import concurrent.futures as cf, fcntl, json, pathlib, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw
from pypdf import PdfReader
import donate
from kit import ROOT, HERE, LANGS, URL, words
from all_posters import TOGETHER
from app_posters import ALL
from stickers import STICKERS

OUT = ROOT / 'posters'
SETS = {'app': TOGETHER + ALL, 'sticker': STICKERS, 'donate': donate.DONATE}


def folder(lang):
    return OUT if lang == 'ckb' else OUT / lang


def file(kind, n):
    return f'{kind}-{n}' if kind == 'donate' else f'{kind}-{n:02d}'


def pictures(pdf, out, name, round_=None):
    """Two pictures of a one-page PDF: a small one for the page and a large one for the preview. round_ is the corner of
    a sticker in mm, which is cut out along its edge."""
    (out / 'large').mkdir(parents=True, exist_ok=True)
    box = PdfReader(pdf).pages[0].mediabox; w, h = float(box.width), float(box.height); size = 1600 if round_ is None else 1100
    dpi = max(150, size / max(w, h) * 72)
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm', '-r', f'{dpi:.4f}', '-png', '-singlefile', str(pdf), f'{d}/i'], check=True)
        im = Image.open(f'{d}/i.png').convert('RGB'); im = im.crop((0, 0, int(w / 72 * dpi + .01), int(h / 72 * dpi + .01)))
    if round_ is not None:   # a hair inside the cut, so that its grey line is left out
        k = 4; mask = Image.new('L', (im.width * k, im.height * k)); mm = dpi / 25.4 * k; e = .3 * mm
        ImageDraw.Draw(mask).rounded_rectangle((e, e, mask.width - e, mask.height - e), round_ * mm - e, 255); im.putalpha(mask.resize(im.size, Image.LANCZOS))
    for size, to in ((size, out / 'large'), (520, out)):
        im.thumbnail((size, size), Image.LANCZOS); im.save(to / f'{name}.webp', quality=82 if to == out else 75, method=6)


def make(lang, kind, n):
    """Builds one and returns its name, what verify.py has to know, and what is wrong with its words."""
    T = words(lang); title, f = SETS[kind][n - 1]; title = title(T); p = f(T); out = folder(lang); name = file(kind, n); pdf = out / f'{name}.pdf'
    info = {'w': p.w, 'h': p.h, 'qr': p.qrs}
    if kind == 'sticker':
        with tempfile.TemporaryDirectory() as d:
            one = pathlib.Path(d) / 'one.pdf'; bad = p.pdf(one, title); pictures(one, out, name, p.rx); info = {'w': 210, 'h': 297, 'sticker': [p.w, p.h], 'qr': p.sheet(one, pdf, title)}
    elif kind == 'donate': bad = p.pdf(pdf, title, donate.URL); pictures(pdf, out, name); info['url'] = donate.URL
    else: bad = p.pdf(pdf, title); pictures(pdf, out, name)
    return (name if lang == 'ckb' else f'{lang}/{name}'), info, bad


def titles(lang):
    return {k: [t(words(lang)) for t, _ in v] for k, v in SETS.items()}


def refresh(index):
    """The lists in /posters.js: the Kurdish titles, and the sizes, which are the same in every language."""
    page = ROOT / 'posters.js'; js = page.read_text('utf8'); names = titles('ckb')
    for kind in ('app', 'sticker'):
        at = [index[file(kind, n + 1)] for n in range(len(SETS[kind]))]
        rows = ',\n'.join("      ['%s', %s, %s]" % (t, *d.get('sticker', (d['w'], d['h']))) for t, d in zip(names[kind], at))
        js, n = re.subn(rf"(    {kind}: \[\n).*?(\n    \],?\n)", lambda m: m[1] + rows + m[2], js, count=1, flags=re.S); assert n == 1
    page.write_text(js, 'utf8')


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['pictures']:
        for n in (1, 2, 3): pictures(OUT / f'donate-{n}.pdf', OUT, f'donate-{n}')
        sys.exit()
    look = args[:1] == ['check']; args = args[look:]
    langs = [a for a in args if a in LANGS] or list(LANGS); only = [a for a in args if a not in LANGS]
    todo = [(k, int(n)) for k, n in (a.rsplit('-', 1) for a in only)] or [(k, n + 1) for k, v in SETS.items() for n in range(len(v))]
    todo = [(l, k, n) for l in langs for k, n in todo if not (l == 'ckb' and k == 'donate')]   # those are the originals (donate.py)
    if look:
        with cf.ThreadPoolExecutor(6) as ex: found = list(ex.map(lambda a: SETS[a[1]][a[2] - 1][1](words(a[0])).try_out(), todo))
        for (l, k, n), bad in zip(todo, found):
            for b in bad: print(f'{l}/{file(k, n)}: {b}')
        sys.exit(any(found))
    for l in langs: (folder(l) / 'large').mkdir(parents=True, exist_ok=True)
    wrong = 0; done = {}
    with cf.ThreadPoolExecutor(6) as ex:
        for name, info, bad in ex.map(lambda a: make(*a), todo):
            done[name] = info; wrong += len(bad)
            for b in bad: print(f'{name}: {b}')
    with open(HERE / 'posters.json', 'a+', encoding='utf8') as index:   # locked, as several languages may be building side by side
        fcntl.flock(index, fcntl.LOCK_EX); index.seek(0); data = json.loads(index.read() or '{}'); data.update(done); index.truncate(0)
        index.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(data[k], separators=(",", ":"))}' for k in sorted(data)) + '\n}\n')
    for l in langs:
        if l != 'ckb': (folder(l) / 'titles.json').write_text(json.dumps(titles(l), ensure_ascii=False, separators=(',', ':')) + '\n', 'utf8')
    if 'ckb' in langs: refresh(data)
    print(len(todo), 'built', f'{wrong} to look at' if wrong else 'and nothing to look at')

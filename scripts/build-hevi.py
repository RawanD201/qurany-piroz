#!/usr/bin/env python3
"""Export «فەرهەنگی هێڤی» (the Hevi etymological dictionary) to the site's /hevi/ page.

    python3 scripts/build-hevi.py                 # from the book folder in ~/Documents (iCloud)
    python3 scripts/build-hevi.py --sources DIR   # DIR = a copy of the book's hidden «.سەرچاوەکان» folder
    python3 scripts/build-hevi.py --delivered     # take each volume from hevi/delivered_v<n>.html instead of the book files

Run it again whenever new roots or volumes are delivered (see HEVI.md). It writes, under hevi/:

    v<n>/index.html      every volume as the site shows it: the book's own HTML with the in-page editor
                         removed (it only works next to the book on the author's Mac), plus a small script
                         that jumps to a root (#r-<number>) and a link back to the search page
    data/roots.json      one row per root for the search page: number, root, letter, volume, gloss, section
                         headings, Qur'anic word forms, Qur'an count; plus the volumes and letters
    data/text-<n>.json   the plain text of every root in volume n, for full-text search (loaded on demand)

hevi/index.html (the search page itself) is written by hand and is not touched.
"""
import argparse, glob, html, json, os, re, sys, time

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, 'hevi')
BOOK = '/Users/alandkawaali/Documents/AI and Books/My Books/Religious Ones/Redesigned/فەرهەنگی هێڤی'
KU = '٠١٢٣٤٥٦٧٨٩'


def ku(n):
    return ''.join(KU[int(c)] for c in str(n))


def read(path, binary=False):
    """The book folder is in iCloud: a file evicted to the cloud can fail to read for a moment."""
    for k in range(12):
        try:
            with open(path, 'rb' if binary else 'r', **({} if binary else {'encoding': 'utf-8'})) as f:
                return f.read()
        except OSError:
            time.sleep(2 + k)
    sys.exit(f'cannot read {path}')


def write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(data)
    os.replace(tmp, path)


def plain(s):
    """Entry markup -> reading text: drop footnote codes ({R}, {V:2:34}, {N:…}, {K:…}…) and bold marks."""
    s = re.sub(r'\{[^{}]*\}', '', s)
    s = s.replace('**', '')
    return re.sub(r'[ \t]+', ' ', s).strip()


def entry(path):
    gloss, quran, heads, parts = '', None, [], []
    for line in read(path).split('\n'):
        line = line.rstrip()
        if not line:
            continue
        if line.startswith('@gloss:'):
            gloss = plain(line[7:])
        elif line.startswith('@quran:'):
            m = re.match(r'@quran:\s*([٠-٩0-9]+)', line)
            quran = m.group(1) if m else None
        elif line.startswith('@'):
            continue
        elif line.startswith('## '):
            h = plain(line[3:])
            heads.append(h)
            parts.append(h)
        elif line.startswith('!img:'):
            bits = line[5:].split('|')
            if len(bits) > 1:
                parts.append(plain(bits[1]))
        else:
            m = re.match(r'^:([A-Za-z]+)(?:@[^:]+)?:\s?(.*)$', line)
            if m:
                body = m.group(2)
                if m.group(1) == 'N':
                    body = body.split('|')[0]          # :N: quote|citation|footnote -> the quote
                parts.append(plain(body))
            else:
                parts.append(plain(line[2:] if line.startswith('- ') else line))
    return gloss, quran, heads, '\n'.join(p for p in parts if p)


def quran_count(src):
    """«ورد «x» في القرآن ١٥٦ مرة» in the quran-roots source -> Kurdish digits."""
    q = (src.get('quran-roots') or {}).get('text', '')
    m = re.search(r'في القرآن\s+(مرة|مرتين|[٠-٩]+)', q)
    if not m:
        return None
    return {'مرة': '١', 'مرتين': '٢'}.get(m.group(1), m.group(1))


WEB_JS = r'''
<style>
.hv-back{position:fixed;inset-block-start:12px;inset-inline-start:12px;z-index:60;display:inline-flex;align-items:center;gap:6px;
  padding:8px 14px;border-radius:999px;background:#1D2231;color:#F6E7A8;font:600 14px/1.4 Vazirmatn,system-ui,sans-serif;
  text-decoration:none;box-shadow:0 4px 18px rgba(0,0,0,.25)}
.hv-back:hover{background:#2A3045}
.book .hv-hit{outline:3px solid #E2BD37;outline-offset:6px;border-radius:6px;transition:outline-color 1.2s}
@media print{.hv-back{display:none}}
</style>
<script>
/* qurany-piroz.com/hevi: open the book at a root (#r-<number>) and a way back to the search page.
   The book lays itself out after it loads, and again once its fonts arrive, so the jump waits for
   the layout and is repeated after the fonts — unless the reader has started scrolling by then. */
(()=>{
  const back=document.createElement('a');back.className='hv-back';back.href='/hevi/';back.lang='ckb';back.dir='rtl';
  back.textContent='→ گەڕان لە فەرهەنگدا';document.body.appendChild(back);
  let moved=false;['wheel','touchmove','keydown'].forEach(t=>addEventListener(t,()=>{moved=true},{passive:true,once:true}));
  const go=(flash)=>{const id=decodeURIComponent(location.hash.slice(1));if(!/^r-\d+$/.test(id))return;
    const t=document.querySelector('.book #'+CSS.escape(id));if(!t)return;t.scrollIntoView({block:'start'});
    if(flash){t.classList.add('hv-hit');setTimeout(()=>t.classList.remove('hv-hit'),2600)}};
  const ready=()=>document.documentElement.dataset.ready;
  const wait=()=>{if(!ready())return setTimeout(wait,100);go(true);
    (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(()=>{if(!moved)go(false)},400));
    setTimeout(()=>{if(!moved)go(false)},1800)};
  wait();addEventListener('hashchange',()=>go(true));
})();
</script>
'''


def web_volume(src_html):
    """The delivered book, minus the in-page editor, plus the web helper above."""
    out, n = re.subn(r'<script>\s*/\* In-page editor:.*?</script>\s*', '', src_html, flags=re.S)
    if n != 1:
        sys.exit(f'expected one in-page editor block, found {n}')
    if '</body>' not in out:
        sys.exit('no </body> in a volume')
    return out.replace('</body>', WEB_JS + '</body>', 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sources', default=os.path.join(BOOK, '.سەرچاوەکان'))
    ap.add_argument('--books', default=BOOK)
    ap.add_argument('--delivered', action='store_true')
    a = ap.parse_args()
    H = os.path.join(a.sources, 'hevi')

    letters = json.loads(read(os.path.join(H, 'letters.json')))
    volumes = json.loads(read(os.path.join(H, 'volumes.json')))
    forms = {}
    for p in sorted(glob.glob(os.path.join(H, 'letter_*.json'))):
        forms.update(json.loads(read(p)).get('forms', {}))

    # Root numbers and volumes exactly as build_hevi.py counts them: written roots only, in letter order.
    rows, texts, vol_i = [], {}, 0
    for L in letters:
        for r in L['roots']:
            ep = os.path.join(H, 'entries', r + '.txt')
            if not os.path.exists(ep):
                continue
            vol = volumes[vol_i]['vol']
            gloss, quran, heads, text = entry(ep)
            sp = os.path.join(H, 'src', r + '.json')
            src = json.loads(read(sp)) if os.path.exists(sp) else {}
            n = len(rows) + 1
            rows.append({'n': n, 'r': r, 'l': L['letter'], 'v': vol, 'g': gloss, 'h': heads,
                         'f': forms.get(r) or src.get('forms') or [], 'q': quran or quran_count(src)})
            texts.setdefault(vol, {})[str(n)] = text
            if volumes[vol_i]['last'] == r and vol_i < len(volumes) - 1:
                vol_i += 1

    vols = []
    for v in volumes:
        rs = [x for x in rows if x['v'] == v['vol']]
        if not rs:
            continue
        lets = []
        for x in rs:
            if x['l'] not in lets:
                lets.append(x['l'])
        vols.append({'n': v['vol'], 'first': rs[0]['r'], 'last': rs[-1]['r'], 'from': rs[0]['n'], 'to': rs[-1]['n'],
                     'roots': len(rs), 'letters': lets, 'open': v['last'] is None})

    # The volumes themselves.
    for v in vols:
        n = v['n']
        if a.delivered:
            p = os.path.join(H, f'delivered_v{n}.html')
        else:
            p = os.path.join(a.books, f'فەرهەنگی هێڤی - بەرگی {ku(n)}.html')
        page = read(p)
        ids = set(int(i) for i in re.findall(r'id="r-(\d+)"', page))
        missing = [x for x in range(v['from'], v['to'] + 1) if x not in ids]
        if missing:
            sys.exit(f'volume {n}: roots {missing[:5]} are not in {os.path.basename(p)} — rebuild the books first')
        write(os.path.join(OUT, f'v{n}', 'index.html'), web_volume(page))

    used = [L['letter'] for L in letters if any(x['l'] == L['letter'] for x in rows)]
    meta = {'generated': time.strftime('%Y-%m-%d'), 'roots': len(rows), 'letters': used, 'volumes': vols}
    write(os.path.join(OUT, 'data', 'roots.json'),
          json.dumps({'meta': meta, 'roots': rows}, ensure_ascii=False, separators=(',', ':')))
    for vol, t in texts.items():
        write(os.path.join(OUT, 'data', f'text-{vol}.json'), json.dumps(t, ensure_ascii=False, separators=(',', ':')))
    # Data files of volumes that no longer exist (a re-split) would be stale.
    keep = {f'text-{v["n"]}.json' for v in vols}
    for p in glob.glob(os.path.join(OUT, 'data', 'text-*.json')):
        if os.path.basename(p) not in keep:
            os.remove(p)

    size = sum(os.path.getsize(p) for p in glob.glob(os.path.join(OUT, 'data', '*.json')))
    print(f'{len(rows)} roots in {len(vols)} volumes ({", ".join(used)}); data {size // 1024} KB; '
          f'volumes in hevi/v1 … hevi/v{vols[-1]["n"]}')


if __name__ == '__main__':
    main()

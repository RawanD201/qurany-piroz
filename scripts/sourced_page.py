"""What the pages with evidence share (/preservation/, /scriptures/): the notes and their sources, the pictures,
the maps, the frame of the page and the check. Each page has its own text (scripts/NAME/content.py) and its own
builder (scripts/build-NAME.py), which draws the diagrams."""
import html, importlib.util, json, math, os, re, struct, sys, unicodedata, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
EVID = re.compile(r'\[\[(\w+)\|(.*?)\]\]', re.S)

esc = lambda s: html.escape(s, quote=True)
ar_num = lambda s: str(s).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
merc = lambda lat: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))


def fragment(url, phrase):
    """The address of the source, pointing at the very words (a text fragment), as in build-faiths.py."""
    host = urllib.parse.urlsplit(url).netloc
    if '#' in url or url.lower().endswith('.pdf') or host.endswith(('quran.com', 'sunnah.com')): return url
    words = re.sub(r'\s+', ' ', phrase).strip().split(' ')
    enc = lambda w: urllib.parse.quote(' '.join(w), safe='').replace('-', '%2D')
    return url + '#:~:text=' + (enc(words) if len(words) < 9 else enc(words[:4]) + ',' + enc(words[-4:]))


def plain(s):
    s = esc(s)
    s = re.sub('[٠-٩]+–[٠-٩]+', r'<span class="nb">\g<0></span>', s)
    s = re.sub(r'⟦(.*?)⟧', r'<span class="ar-inline" lang="ar">\1</span>', s)
    return re.sub(r'\{([/#][^|}]*)\|([^}]*)\}', r'<a href="\1">\2</a>', s)


def norm(x):
    """Letters only, as scripts/faiths/verify.py compares them: no vowel signs, one shape for each letter."""
    x = ''.join(ch for ch in unicodedata.normalize('NFKD', x) if not unicodedata.combining(ch))
    x = re.sub('[\u200b-\u200f\u202a-\u202e\u2060\ufeff\u0640\u06d6-\u06ed]', '', x)
    for a, b in ('ٱا', 'أا', 'إا', 'آا', 'ىي', 'یي', 'کك', 'ةه'): x = x.replace(a, b)
    return re.sub(r'[^\w]+', ' ', x.lower()).strip()


class Page:
    def __init__(self, name):
        """name: the folder of the page, and of its text under scripts/"""
        spec = importlib.util.spec_from_file_location(name + '_content', os.path.join(HERE, name, 'content.py'))
        self.c = importlib.util.module_from_spec(spec); spec.loader.exec_module(self.c)
        self.name, self.out = name, os.path.join(ROOT, name)
        self.order, self.quoted = [], {}      # the sources in the order they are met, and the words taken from each

    # ------------------------------------------------------------ evidence
    def note(self, m):
        key, phrase = m[1], m[2].strip()
        if key not in self.c.SOURCES: raise SystemExit(f'no such source: {key}')
        if key not in self.quoted: self.order.append(key); self.quoted[key] = []
        if phrase not in self.quoted[key]: self.quoted[key].append(phrase)
        n = self.order.index(key) + 1
        return f'<sup><a class="fnref" href="#src-{key}" title="{esc(self.c.SOURCES[key][0])}">{ar_num(n)}</a></sup>'

    def t(self, s):
        """A text with its evidence, its Arabic ⟦…⟧ and its links {/path|words} made into HTML."""
        parts, at = [], 0
        for m in EVID.finditer(s):
            parts += [plain(s[at:m.start()]), self.note(m)]; at = m.end()
        return ''.join(parts + [plain(s[at:])]).replace('</sup><sup>', '،</sup><sup>')

    def ps(self, xs): return ''.join(f'<p>{self.t(x)}</p>' for x in xs)

    # ------------------------------------------------------------ pictures
    def size(self, name):
        b = open(os.path.join(self.out, 'img', name + '.webp'), 'rb').read(30)
        if b[12:16] != b'VP8 ': raise SystemExit(f'{name}.webp: only simple lossy WebP is read here')
        w, h = struct.unpack('<HH', b[26:30]); return w & 0x3fff, h & 0x3fff

    def picture(self, name, alt, cap='', cls=''):
        w, h = self.size(name); src = f'/{self.name}/img/{name}.webp'
        fc = f'<figcaption>{self.t(cap)}</figcaption>' if cap else ''
        return (f'<figure class="pic {cls}"><a href="{src}" aria-label="گەورەکردنی وێنەکە: {esc(alt)}">'
                f'<img src="{src}" alt="{esc(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async"></a>{fc}</figure>')

    # ------------------------------------------------------------ maps
    def lands(self): return json.load(open(os.path.join(HERE, self.name, 'land.json')))

    @staticmethod
    def place(m, lon, lat):
        w, s, e, n = m['box']; k = m['width'] / (e - w)
        return (lon - w) * k, (merc(n) - merc(lat)) * k

    @staticmethod
    def land(m, inner, over, label):
        pct = lambda x, y: f'left:{x / m["width"] * 100:.2f}%;top:{y / m["height"] * 100:.2f}%'
        marks = ''.join(f'<{tag} class="{cls}" style="{pct(x, y)}">{txt}</{tag}>' for tag, cls, x, y, txt in over)
        return (f'<div class="map" role="img" aria-label="{esc(label)}" style="aspect-ratio:{m["width"]}/{m["height"]}">'
                f'<svg viewBox="0 0 {m["width"]} {m["height"]}" aria-hidden="true"><path class="land" d="{m["path"]}"/>{inner}</svg>{marks}</div>')

    # ------------------------------------------------------------ the sources and the frame
    def sources(self, maps, pictures):
        """maps: the name of the credit line for the coastlines; pictures: how they were changed"""
        out = ''
        for k in self.order:
            title, url = self.c.SOURCES[k]
            quotes = ''.join(f'<li dir="auto"><a href="{esc(fragment(url, q))}">{esc(q)}</a></li>' for q in self.quoted[k])
            out += f'<li id="src-{k}"><b><a href="{esc(url)}">{esc(title)}</a></b><ul>{quotes}</ul></li>'
        pics = ''
        for f, what, who, lic, lic_url, page in self.c.PICTURES:
            lic = f'<a href="{lic_url}">{esc(lic)}</a>' if lic_url else esc(lic)
            pics += f'<li><a href="https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(page.replace(" ", "_"))}">{esc(what)}</a>: {esc(who)}، {lic}</li>'
        return (f'<p>لەژێر هەر سەرچاوەیەکدا ئەو وشانە نووسراون کە قسەکەیان لەسەر بنیات نراوە. دەستیان لێ بدە تا لە پەڕەی سەرچاوەکەدا بیانبینیت.</p><ol class="refs">{out}</ol>'
                f'<h3>وێنە و نەخشەکان</h3><ul>{pics}<li>{maps}: <a href="https://www.naturalearthdata.com/">Natural Earth</a>، موڵکی گشتی</li></ul>'
                f'<p>{pictures}</p>')

    def html(self, title, lede, desc, styles, v, sections, sources):
        c = self.c; site = f'https://qurany-piroz.com/{self.name}/'
        short = ''.join(f'<li><strong>{esc(q)}</strong> {self.t(a)}</li>' for q, a in c.SHORT)
        body = ''.join(f'\n        <h2 id="{i}"{" data-open" if op else ""}>{esc(h)}</h2>\n        {f()}' for i, h, f, op in sections)
        more = ''.join(f'<li><a href="{u}"><b>{esc(a)}</b><span>{esc(b)}</span></a></li>' for u, a, b in c.MORE)
        src = sources()
        links = ''.join(f'\n    <link rel="stylesheet" href="{s}">' for s in styles)
        return f'''<!DOCTYPE html>
<!-- Made by scripts/build-{self.name}.py. Change scripts/{self.name}/content.py instead. -->
<html lang="ckb" dir="rtl" data-effects="off">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title} — قورئانی پیرۆز</title>
    <meta name="description" content="{desc}">
    <link rel="canonical" href="{site}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="{title}">
    <meta property="og:description" content="{desc}">
    <meta property="og:url" content="{site}">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <script src="/app-icon.js?v=20261228a"></script>
    <script src="/fiqh/font-size.js?v=20261209a"></script>
    <link rel="stylesheet" href="/fiqh/pages.css?v=20261228a">{links}
  </head>
  <body>
    <header class="bar">
      <a class="bar__home" href="/"><img class="app-logo" src="/logo.png" alt="" width="28" height="28"><span>قورئانی پیرۆز</span></a>
      <div class="fs" role="group" aria-label="قەبارەی نووسین" hidden>
        <button type="button" data-step="-1" aria-label="نووسینی بچووکتر" title="نووسینی بچووکتر"><span class="fs__a fs__a--s" aria-hidden="true">ئا</span><span aria-hidden="true">−</span></button>
        <button type="button" class="fs__val" data-step="0" aria-label="قەبارەی بنەڕەتیی نووسین" title="گەڕانەوە بۆ قەبارەی بنەڕەتی">١٠٠٪</button>
        <button type="button" data-step="1" aria-label="نووسینی گەورەتر" title="نووسینی گەورەتر"><span class="fs__a fs__a--l" aria-hidden="true">ئا</span><span aria-hidden="true">+</span></button>
      </div>
    </header>
    <main>
      <header>
        <h1>{title}</h1>
        <p class="lede">{lede}</p>
      </header>
      <section class="tldr" aria-label="وەڵامی کورت"><ul>{short}</ul></section>
      <article class="body">{body}
      </article>
      <section class="sources"><h2>سەرچاوەکان</h2>{src}</section>
      <p class="caveat"><b>ئاگاداری:</b> {esc(c.CAVEAT)}</p>
      <h2 class="group">زیاتر بخوێنەرەوە</h2>
      <ol class="list">{more}</ol>
    </main>
    <footer>© قورئانی پیرۆز — پەڕتووکی خوا</footer>
    <script src="/fiqh/fold.js?v=20261228a"></script>
    <script src="/preservation/preservation.js?v={v}" defer></script>
  </body>
</html>
'''

    # ------------------------------------------------------------ --check
    def check(self):
        from concurrent.futures import ThreadPoolExecutor
        sys.path.insert(0, os.path.join(HERE, 'faiths'))
        import fetch
        def read(k):
            st, path, _ = fetch.get(self.c.SOURCES[k][1]); return k, st, norm(open(path, encoding='utf8', errors='replace').read())
        bad = [f'never used: {k}' for k in self.c.SOURCES if k not in self.quoted]
        with ThreadPoolExecutor(6) as ex:
            for k, st, text in ex.map(read, self.order):
                if st != 200: bad.append(f'{k}: the page answered {st}')
                for q in self.quoted[k]:
                    if len(norm(q)) < 8 or len(q.split()) > 25: bad.append(f'{k}: too short or too long: {q}')
                    elif norm(q) not in text: bad.append(f'{k}: NOT ON THE PAGE: {q}')
        print(f'{len(self.order)} sources, {sum(map(len, self.quoted.values()))} phrases, {len(bad)} problems'); print('\n'.join(bad)); return 1 if bad else 0

    def run(self, doc):
        if '--check' in sys.argv: sys.exit(self.check())
        open(os.path.join(self.out, 'index.html'), 'w', encoding='utf8').write(doc)
        print(f'{self.name}/index.html  {len(doc.encode()) // 1024} KB, {len(self.order)} sources, {sum(map(len, self.quoted.values()))} phrases')

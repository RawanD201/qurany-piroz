"""Shared pieces of the app's posters: the words in each language, the QR code, text boxes, the app's name, and the PDF export.

Every poster is one page of absolutely placed text over one SVG drawing, in millimetres. Words stay
well off the edge (about 10 mm at the top of a small poster, 12 on A4): closer looks cramped, and home printers
cannot reach the last few millimetres.
The QR code opens the front page, which shows each phone its own store's button (/platform.js), so
the printed code outlives any change of store links.

The designs were drawn in Central Kurdish. In another language each text keeps the box the Kurdish one fills: it is made
smaller until it fits and stands in the middle of it, and what stood at the right stands at the left where the language
runs that way. check() measures every finished page: words near an edge, over each other or the code, or too small to read.
"""
import atexit, base64, functools, io, json, pathlib, re, subprocess, tempfile, threading, time, urllib.request, zlib
import segno, websocket
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject, StreamObject

URL = 'https://www.qurany-piroz.com/'
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
MM = 72 / 25.4


def matrix(url):
    return [list(r) for r in segno.make(url, error='h', micro=False, boost_error=False).matrix]


MATRIX = matrix(URL)
N = len(MATRIX)
# The families' own names, spaces and all: a name that is not installed is silently drawn in Geeza Pro.
V, R = 'Vazirmatn', 'Rabar_008'
# What a finished PDF may contain (never Sakkal Kitab: that font is Ranew's alone).
FONTS = ('Vazirmatn', 'Rabar_008', 'HelveticaNeue', 'ArialHebrew', 'KohinoorBangla', 'KohinoorDevanagari', 'PingFangSC', 'HiraginoSans', 'HiraKaku')

# ---- The languages ----

# Every language of the site but three: Hawrami readers get the Kurdish posters, and readers of the two Syriacs the English ones, as
# with the site's newer texts (/i18n.js). The font of V, the digits, and the page's lang where it is not the site's own code.
ARABIC, PERSIAN = '٠١٢٣٤٥٦٧٨٩', '۰۱۲۳۴۵۶۷۸۹'
LANGS = {
    'ckb': (V, ARABIC), 'kmr': (V, ARABIC, 'kmr-Arab'), 'ku': (V, None, 'kmr-Latn'), 'en': (V, None), 'ar': (V, ARABIC), 'tr': (V, None),
    'fa': (V, PERSIAN), 'ur': (V, PERSIAN), 'he': ("'Arial Hebrew', Vazirmatn", None), 'de': (V, None), 'fr': (V, None), 'es': (V, None), 'sv': (V, None),
    'ru': ("'Helvetica Neue', Vazirmatn", None), 'hi': ("'Kohinoor Devanagari', Vazirmatn", None), 'bn': ("'Kohinoor Bangla', Vazirmatn", '০১২৩৪৫৬৭৮৯'), 'ms': (V, None),
    'zh-Hans': ("'PingFang SC', Vazirmatn", None), 'ja': ("'Hiragino Sans', Vazirmatn", None),
}
RABAR = ('ckb', 'kmr', 'ar', 'fa', 'ur')   # has their letters; elsewhere its place is taken by the heaviest weight of V
RTL = (*RABAR, 'he')


class Words:
    """The texts of one language, from words/<language>.json: T.all with its line break as <br>, T.one('all') on one line."""

    def __init__(self, lang):
        self.lang, self.rtl, self.rabar = lang, lang in RTL, lang in RABAR
        self.dir = 'rtl' if self.rtl else 'ltr'
        self.v, self.digits, *tag = LANGS[lang]; self.tag = tag[0] if tag else lang
        self.data = json.loads((HERE / 'words' / f'{lang}.json').read_text('utf8'))
        # The app's name, as the site writes it: its table in /i18n.js, or its own file in /i18n/.
        own = ROOT / 'i18n' / f'{lang}.js'; js = (own if own.exists() else ROOT / 'i18n.js').read_text('utf8')
        if not own.exists(): js = js[js.index(f'\n  STRINGS.{lang} = '):]
        self.app = re.search(r'''['"]common.appShort['"]: (['"])(.*?)\1''', js)[2]
        self.app_full = re.search(r'''['"]common.appName['"]: (['"])((?:\\.|(?!\1).)*)\1''', js)[2].replace("\\'", "'")

    def __getattr__(self, key):
        try: v = self.__dict__['data'][key]
        except KeyError: raise AttributeError(f'{self.lang}: {key}')
        return [x if isinstance(x, list) else x.replace('\n', '<br>') for x in v] if isinstance(v, list) else v.replace('\n', '<br>')

    def one(self, key):
        return self.data[key].replace('\n', '' if self.lang in ('zh-Hans', 'ja') else ' ')

    def lines(self, key):
        return self.data[key].split('\n')

    def n(self, number):
        return ''.join(self.digits[int(c)] for c in str(number)) if self.digits else str(number)


@functools.cache
def words(lang):
    return Words(lang)


# ---- Chrome ----

class Chrome:
    """One headless Chrome for the whole build, and a tab in it for each thread."""
    _lock, _port, _tab = threading.Lock(), None, threading.local()

    @classmethod
    def port(cls):
        with cls._lock:
            if cls._port is None:
                d = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
                p = subprocess.Popen([CHROME, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', '--remote-debugging-port=0',
                                      '--remote-allow-origins=*', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', f'--user-data-dir={d.name}', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                atexit.register(lambda: (p.terminate(), p.wait(), d.cleanup()))
                f = pathlib.Path(d.name) / 'DevToolsActivePort'
                for _ in range(150):
                    if f.exists() and f.read_text().strip(): break
                    time.sleep(.1)
                cls._port = int(f.read_text().split()[0])
        return cls._port

    def __init__(self):
        r = urllib.request.Request(f'http://127.0.0.1:{self.port()}/json/new?about:blank', method='PUT')
        self.ws = websocket.create_connection(json.load(urllib.request.urlopen(r))['webSocketDebuggerUrl'], timeout=60); self.id = 0; self.call('Page.enable')

    def call(self, method, until=None, **params):
        """The answer to a command, or with `until` the event that follows it."""
        self.id += 1; self.ws.send(json.dumps({'id': self.id, 'method': method, 'params': params})); answer = None
        while True:
            m = json.loads(self.ws.recv())
            if m.get('id') == self.id:
                if 'error' in m: raise RuntimeError(f'{method}: {m["error"]}')
                answer = m['result']
                if not until: return answer
            elif until and m.get('method') == until: return answer

    @classmethod
    def print(cls, page, pdf=True, tries=3):
        """The PDF of an HTML file (None if not asked for), and what its own script found out when it had laid the page out."""
        for attempt in range(tries):
            try:
                if not hasattr(cls._tab, 'it'): cls._tab.it = cls()
                tab = cls._tab.it; tab.call('Page.navigate', until='Page.loadEventFired', url=page.as_uri())
                r = tab.call('Runtime.evaluate', expression='window.ready', awaitPromise=True, returnByValue=True)
                assert 'exceptionDetails' not in r, r
                return base64.b64decode(tab.call('Page.printToPDF', printBackground=True, preferCSSPageSize=True)['data']) if pdf else None, r['result'].get('value')
            except (websocket.WebSocketException, OSError):
                if hasattr(cls._tab, 'it'): del cls._tab.it
                if attempt == tries - 1: raise


@functools.cache
def picture(path, width):
    """A picture as a small JPEG, as data: every poster carries its own copy of it."""
    im = Image.open(path).convert('RGB'); im.thumbnail((width, width * 4), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=90, subsampling=0)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def logo():
    return picture(ROOT / 'logo.png', 320)


# Kurdish, whose boxes these are: .fit texts shrink to their width, nothing else moves. Elsewhere every text is a .box of a fixed
# height with an inner span, which shrinks until it fits both ways; those of one data-g get the smallest size among them.
SCRIPT = r'''const mm=96/25.4,all=q=>[...document.querySelectorAll(q)];
const ink=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()};
window.ready=document.fonts.ready.then(()=>{
for(const e of all('.fit')){let s=parseFloat(getComputedStyle(e).fontSize);const w=e.clientWidth,t=e.style.transform;e.style.transform='none';
while(ink(e).width>w+.5&&s>4){s*=.98;e.style.fontSize=s+'px'}e.style.transform=t}
for(const e of all('.trim')){let s=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth+.5&&s>4){s*=.98;e.style.fontSize=s+'px'}}
for(const e of all('text[data-w]')){const k=e.dataset.w/e.getComputedTextLength();if(k<1)e.setAttribute('font-size',e.getAttribute('font-size')*k)}
// The letters themselves, which in some scripts reach out of their line: how far above the first baseline and below the last.
const cv=document.createElement('canvas').getContext('2d'),lang=document.documentElement.lang,deep=/^(hi|bn)/.test(lang),REF={he:'ם',hi:'की',bn:'কি'}[lang];
const letters=(e,s)=>{const st=getComputedStyle(e),c=e.firstChild,L=parseFloat(st.lineHeight);cv.font=`${st.fontWeight} ${s}px ${st.fontFamily}`;
let T=c.innerHTML.split(/<br ?\/?>/).map(t=>{const d=document.createElement('p');d.innerHTML=t;return cv.measureText(d.textContent)});
const n=Math.round(c.offsetHeight/L);if(n>T.length){const a=cv.measureText(e.textContent);T=Array(n).fill(a)}
const A=T.map(m=>m.actualBoundingBoxAscent),D=T.map(m=>m.actualBoundingBoxDescent),f=T[0];
return{need:Math.max(0,...A.slice(1).map((a,i)=>a+D[i]))+.05*s,base:L/2+(f.fontBoundingBoxAscent-f.fontBoundingBoxDescent)/2,up:A[0],h:A[0]+L*(T.length-1)+D.at(-1),L}};
const size=(e,s,lh)=>{e.style.fontSize=s+'px';if(deep)e.style.lineHeight=Math.max(lh*s,letters(e,s).need)+'px'};
const group={};
for(const e of all('.box')){const t=e.style.transform;e.style.transform='none';const c=e.firstChild,st=getComputedStyle(e);let s=parseFloat(st.fontSize);
const h=parseFloat(st.height),lh=parseFloat(st.lineHeight)/s,at=()=>c.getBoundingClientRect();size(e,s,lh);
while(s>4&&(ink(c).width>at().width+.3||(deep?letters(e,s).h>h-(st.whiteSpace=='normal'?.1*s:-.06*s):at().height>h+.5))){s*=.98;size(e,s,lh)}
e.style.transform=t;if(e.dataset.g)(group[e.dataset.g]??=[]).push([s,e,lh])}
for(const g of Object.values(group)){const s=Math.min(...g.map(a=>a[0]));for(const [,e,lh] of g)size(e,s,lh)}
const low={};   // what a group is moved by: as much for all, so that they stay in line
if(REF)for(const go of [0,1])for(const e of all('.box')){   // as high on its line as the other scripts stand, but never out of its box
const c=e.firstChild,st=getComputedStyle(e),s=parseFloat(st.fontSize),h=parseFloat(st.height),m=letters(e,s),r=cv.measureText(REF),top=(h-c.offsetHeight)/2+m.base-m.up,
by=/\p{L}/u.test(c.textContent)?m.L/2-m.base+(r.actualBoundingBoxAscent-r.actualBoundingBoxDescent)/2:0;const k=e.dataset.g,to=Math.max(.03*s-top,Math.min(by,h-.07*s-m.h-top));
if(!go){if(k)low[k]=Math.min(low[k]??1e9,to)}else{c.style.position='relative';c.style.top=(k?low[k]:to)+'px'}}
for(const k of all('.stack')){
if(k.dataset.words){const W=k.clientWidth,H=k.clientHeight,c=JSON.parse(k.dataset.words),F=100,lh=deep?1.36:1.16;
const line=(a,b)=>{const d=document.createElement('div');d.className='line';d.style.cssText=`font:900 ${F}px/${lh} ${k.dataset.font};white-space:nowrap;width:max-content`;
d.innerHTML=c.slice(a,b).map(([t,x])=>`<span style="color:${x}">${t}</span>`).join(k.dataset.gap||' ');k.appendChild(d);return d};
const n=c.length,wide=(a,b)=>{const d=line(a,b),w=d.offsetWidth;d.remove();return w},M=[...Array(n)].map((_,a)=>[...Array(n+1)].map((_,b)=>b>a&&b-a<5?wide(a,b):0));
let best=null;   // the lines, cut so that they fill the height with letters as alike in size as can be
const cut=(a,L)=>{if(a===n){const hs=L.map(([x,y])=>W/M[x][y]*F*lh),sum=hs.reduce((p,q)=>p+q,0),v=Math.max(...hs)/Math.min(...hs),off=sum>H?sum/H*3:H/sum,cost=off*(1+v*.35);if(!best||cost<best.cost)best={cost,L,sum};return}
for(let b=a+1;b<=Math.min(n,a+4);b++)cut(b,[...L,[a,b]])};cut(0,[]);
for(const [a,b] of best.L){const d=line(a,b);d.style.fontSize=F*W/d.offsetWidth+'px'}
const s=k.offsetHeight/[...k.children].reduce((a,e)=>a+e.offsetHeight,0);if(s<1){for(const e of k.children)e.style.fontSize=parseFloat(e.style.fontSize)*s+'px'}
else{k.style.display='flex';k.style.flexDirection='column';k.style.justifyContent='space-between'}continue}
const L=[...k.children],W=k.clientWidth;for(const e of L)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*W/e.offsetWidth+'px';
const s=k.clientHeight/L.reduce((a,e)=>a+e.offsetHeight,0);k.style.transformOrigin='0 0';k.style.transform=`scaleY(${Math.min(1.12,s)})`}
const o=document.querySelector('main').getBoundingClientRect();
return all('[data-t]').map(e=>{const box=e.classList.contains('box'),r=ink(box?e.firstChild:e),f=parseFloat(getComputedStyle(e).fontSize),n=Math.max(1,Math.round((box?e.firstChild.offsetHeight:r.height)/(parseFloat(getComputedStyle(e).lineHeight)||f)));
if(box&&!e.style.transform){const m=letters(e,f),y=e.firstChild.getBoundingClientRect().top-o.top+m.base-m.up;return{t:e.textContent,x:(r.left-o.left)/mm,y:y/mm,w:r.width/mm,h:m.h/mm,s:f/mm,turned:false}}
const pad=Math.max(0,(r.height-(n-.2)*f)/2);   // the line's own air above and below its letters
return {t:e.textContent,x:(r.left-o.left)/mm,y:(r.top-o.top+pad)/mm,w:r.width/mm,h:(r.height-2*pad)/mm,s:f/mm,turned:!!e.style.transform}})})'''


class Poster:
    MIN = 1.4    # the smallest square of the code, mm
    EDGE = 5     # the least room between words and the edge
    SIDE = 8     # the room that text() leaves at the sides, where Kurdish was fitted by eye
    SMALL = 3    # the smallest letters

    def __init__(self, T, w, h, bg, ink):
        self.T, self.w, self.h, self.bg, self.ink = T, w, h, bg, ink
        self.svg, self.html, self.qrs, self.cards = [], [], [], []

    def draw(self, s):
        self.svg.append(s)

    def text(self, x, y, w, t, size, weight=700, color=None, align='center', font=V, lh=1.3, fit=False, rot=0, extra='', h=None, g=None, side=None):
        """x, y, w in mm from the top left; fit=True shrinks the Kurdish until each line fits w. align is center, start or end, by
        the language's direction. Every other language shrinks to w and to the height of its lines; with h it may break its lines
        to fill that height instead. Texts with the same g are all as small as the smallest of them. side: see SIDE."""
        T = self.T
        if T.lang != 'ckb' and not rot:   # a full-width box keeps its words off the edge, whatever their length
            e = side or self.SIDE; over = max(0, e - x), max(0, x + w - self.w + e); a, b = (max(over),) * 2 if align == 'center' else over; x += a; w -= a + b
        if font == V or not T.rabar: weight = 900 if font == R else weight; font = T.v
        base = f'left:{x}mm;top:{y}mm;width:{w}mm;color:{color or self.ink};text-align:{align};{f"transform:rotate({rot}deg);" if rot else ""}'
        if T.lang == 'ckb':
            self.html.append(f'<div class="{"fit" if fit else ""}" data-t style="{base}font:{weight} {size}mm/{lh} {font};{"white-space:nowrap;" if fit else ""}{extra}">{t}</div>')
            return
        # A label on a ground of its own (padding in extra) keeps that room around its words, and a little at their sides.
        label = f'box-sizing:content-box;padding-inline:1.4mm;width:{w - 2.8 - (2.4 if "border:" in extra else 0)}mm;' if 'padding:' in extra else ''
        self.html.append(f'<div class="box" data-t {f"data-g={g}" if g else ""} style="{base}height:{h or size * lh * (t.count("<br>") + 1):.3f}mm;font:{weight} {size}mm/{lh if h or T.lang in ("hi", "bn") else min(lh, 1.25)} {font};'
                         f'white-space:{"normal" if h else "nowrap"};{extra}{label}"><span>{t}</span></div>')

    def mx(self, x, w):
        """Where a thing of width w stands that Kurdish has at x: there, or in its mirror place where the language runs to the right."""
        return x if self.T.rtl else self.w - x - w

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
        self.svg.append(f'<g transform="translate({ox} {oy}) scale({m})" fill="{dark}" shape-rendering="crispEdges">{code(MATRIX)}</g>')
        self.qrs.append((ox, oy, m)); self.cards.append((ox - 2 * m, oy - 2 * m, (N + 4) * m) if not card else (x - 1.6, y - 1.6, side + 3.2) if outline else (x, y, side))
        return side

    def brand(self, x, y, w, size=4.6, color=None, align='center', name=None, side=1.9, gap=2, round_=.44, weight=800):
        just = {'center': 'center', 'start': 'flex-start', 'end': 'flex-end'}[align]; name = name or self.T.app
        self.html.append(
            f'<div class="brand{"" if self.T.lang == "ckb" else " trim"}" style="left:{x}mm;top:{y}mm;width:{w}mm;justify-content:{just};gap:{gap}mm;color:{color or self.ink};font-size:{size}mm;font-weight:{weight}">'
            f'<img src="{logo()}" style="width:{side}em;height:{side}em;border-radius:{round_}em" alt=""><span data-t>{name}</span></div>')

    def cta(self, x, y, w, size=6.6, color=None, small=None, sub=None):
        """What to do, what it runs on, and that it is free: the same words on every poster."""
        self.text(x, y, w, self.T.scan, size, 900, color, lh=1.25, fit=True)
        self.text(x, y + size * 1.32, w, self.T.free_on, small or size * .58, 700, sub or color, fit=True)

    def page(self):
        T = self.T
        return f'''<!doctype html><html lang="{T.tag}" dir="{T.dir}"><meta charset="utf-8"><title>{T.app}</title><style>
@page{{size:{self.w}mm {self.h + 1}mm;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}
html{{background:{self.bg};-webkit-print-color-adjust:exact;print-color-adjust:exact}}
main{{position:relative;isolation:isolate;width:{self.w}mm;height:{self.h}mm;overflow:hidden}}main>*{{position:absolute}}svg.art{{left:0;top:0;width:{self.w}mm;height:{self.h}mm}}
.brand{{display:flex;align-items:center;font-family:{T.v};line-height:1;white-space:nowrap}}.brand img{{display:block;flex:none}}
.box{{display:grid;grid-template-columns:minmax(0,1fr);align-content:center;text-wrap:balance}}.box>span{{display:block}}:lang(ja){{word-break:auto-phrase}}
</style><body><main><svg class="art" viewBox="0 0 {self.w} {self.h}">{"".join(self.svg)}</svg>{"".join(self.html)}</main><script>{SCRIPT}</script></body></html>'''

    def check(self, found):
        """What is wrong with the finished page's words, as measured by Chrome."""
        bad, flat = [], [a for a in found if not a['turned']]
        for a in found:
            room = min(a['x'], a['y'], self.w - a['x'] - a['w'], self.h - a['y'] - a['h'])
            if room < self.EDGE - .15: bad.append(f'{room:.1f} mm from the edge: {a["t"]}')
            if a['s'] < self.SMALL - .05: bad.append(f'{a["s"]:.2f} mm letters: {a["t"]}')
        over = lambda a, x, y, w, h, e=.25: a['x'] < x + w - e and x < a['x'] + a['w'] - e and a['y'] < y + h - e and y < a['y'] + a['h'] - e
        for i, a in enumerate(flat):
            bad += [f'over each other: {a["t"]} / {b["t"]}' for b in flat[i + 1:] if over(a, b['x'], b['y'], b['w'], b['h'])]
            bad += [f'over the code: {a["t"]}' for x, y, s in self.cards if over(a, x, y, s, s)]
        return bad

    def try_out(self):
        """What is wrong with its words, without making the PDF."""
        with tempfile.TemporaryDirectory() as d:
            f = pathlib.Path(d) / 'p.html'; f.write_text(self.page(), 'utf8'); return self.check(Chrome.print(f, pdf=False)[1])

    def pdf(self, out, title, url=URL):
        """Writes the PDF and returns what is wrong with its words."""
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d); (d / 'p.html').write_text(self.page(), 'utf8')
            data, found = Chrome.print(d / 'p.html'); (d / 'o.pdf').write_bytes(data)
            used = {l.split()[0].split('+')[-1] for l in subprocess.run(['pdffonts', d / 'o.pdf'], check=True, capture_output=True, text=True).stdout.splitlines()[2:]}
        assert all(u.startswith(FONTS) for u in used), f'{out}: a font is missing, drawn in {used}'
        r = PdfReader(io.BytesIO(data)); assert len(r.pages) == 1, f'{out}: {len(r.pages)} pages'
        # The page is printed 1 mm too tall, as rounding to pixels can spill onto a second page; cut it back here.
        w = PdfWriter(); w.append(r); p = w.pages[0]; top = float(p.mediabox.top)
        p.mediabox = p.cropbox = p.trimbox = p.bleedbox = p.artbox = RectangleObject([0, top - self.h * MM, self.w * MM, top])
        w.add_metadata({'/Title': f'{self.T.app} — {title}', '/Subject': url})
        slim(w); w.compress_identical_objects(); w.write(out)
        return self.check(found)


def slim(writer):
    """Chrome writes every coordinate with eight digits; three decimals of a point are finer than any printer, and take a
    third off the larger files. Matrices, whose errors would grow with what they scale, and text keep all of theirs."""
    def short(m):
        v = f'{float(m[0]):.3f}'.rstrip('0').rstrip('.'); return ('0' if v in ('-0', '') else v).encode()
    for o in writer._objects:
        if o is None or o.get_object() is None or not isinstance(o.get_object(), StreamObject): continue
        o = o.get_object()
        if o.get('/Filter') != '/FlateDecode' or o.get('/Type') not in (None, '/XObject') or o.get('/Subtype') not in (None, '/Form') or '/Length1' in o or '/FunctionType' in o: continue
        data = o.get_data(); new = b'\n'.join(l if l.endswith((b' cm', b' Tm')) or b'<' in l or b'(' in l else re.sub(rb'-?\d*\.\d{4,}', short, l) for l in data.split(b'\n'))
        if new != data: o._data = zlib.compress(new, 9)


@functools.cache
def _runs(key):
    cells = []
    for r, row in enumerate(key):
        c, n = 0, len(row)
        while c < n:
            s = c
            while c < n and row[c]: c += 1
            if c > s: cells.append(f'<rect x="{s}" y="{r}" width="{c - s}" height="1"/>')
            c += 1
    return ''.join(cells)


def code(m):
    """One rectangle per run: Chrome's PDF output distorts a single path of touching unit squares."""
    return _runs(tuple(map(tuple, m)))

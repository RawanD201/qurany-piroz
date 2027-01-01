"""What /mushaf/ makes the book from, written once: mushaf/data/{quran,hevi}.dat and mushaf/fonts/.

  data.py            needs fonttools and uharfbuzz

The browser has no shaper of its own for a PDF, so every word is shaped here: a word is its letters and its
glyphs, and an ayah is a list of words. See MUSHAF.md for the shapes of the two files."""
import gzip,json,os,re,sys,shutil,collections
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools import subset
from book import *
SITE=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../mushaf'))
READINGS=os.environ.get('QURAN_KURDI') or os.path.expanduser('~/Technical Projects Local/Swift Apps/QURANI PIROZ APP/قورئانی پیرۆز/TafsirReadingTools')
VAZIR=os.environ.get('VAZIRMATN') or os.path.expanduser('~/Technical Projects Local/Flutter Projects/kanga/assets/fonts/Vazirmatn-Regular.ttf')
sys.dont_write_bytecode=True; sys.path.append(READINGS)
import quran_kurdi as K
os.makedirs(SITE+'/data',exist_ok=True); os.makedirs(SITE+'/fonts',exist_ok=True)
QURAN_FONT,HEVI_FONT=APP+'Fonts/UthmanicHafs1Ver09.otf',APP+'Fonts/Rabar_009.ttf'

# What runs from left to right in a Kurdish line: a number, a date (٣٠/٩/٢٠٢٤) and Latin letters.
LTR='[٠-٩]+(?:[/:.,،][٠-٩]+)+|[٠-٩]{2,}|[A-Za-z](?:[A-Za-z0-9.-]*[A-Za-z0-9])?'

class Shaper:
    """A font's words: each its letters and, as the browser reads them, its glyphs from left to right:
    a glyph by its number, and after a number under zero (-1-glyph) its x, its y and its own width."""
    def __init__(s,path,lang):
        s.face=hb.Face(hb.Blob.from_file_path(path)); s.font=hb.Font(s.face); s.lang=lang; s.ids={}; s.words=[]; s.runs=[]
        f=TTFont(path); s.adv=[f['hmtx'][g][0] for g in f.getGlyphOrder()]; s.letters={}; s.used=set(); s.missing=collections.Counter()
    def run(s,text):
        b=hb.Buffer(); shown=re.sub(LTR,lambda m:m[0][::-1],text) if s.lang=='ckb' else text; b.add_str(shown)
        b.direction='rtl'; b.script='Arab'; b.language=s.lang; b.cluster_level=hb.BufferClusterLevel.MONOTONE_CHARACTERS; hb.shape(s.font,b,{}); out=[]
        at=sorted({i.cluster for i in b.glyph_infos})+[len(shown)]; many=collections.Counter(i.cluster for i in b.glyph_infos)
        for i in b.glyph_infos:
            if many[i.cluster]==1: s.letters.setdefault(i.codepoint,collections.Counter())[shown[i.cluster:at[at.index(i.cluster)+1]]]+=1
        for i,p in zip(b.glyph_infos,b.glyph_positions):
            g=i.codepoint; s.used.add(g)
            if g==0: s.missing[text]+=1
            if p.x_offset or p.y_offset or p.x_advance!=s.adv[g]: out+=[-1-g,p.x_offset,p.y_offset,p.x_advance]
            else: out.append(g)
        return out
    def id(s,text):
        if text not in s.ids: s.ids[text]=len(s.words); s.words.append(text); s.runs.append(s.run(text))
        return s.ids[text]
    def ids_of(s,text): return [s.id(w) for w in text.split()]

# ── The Quran ──
Q=Shaper(QURAN_FONT,'ar'); V={k:[w.replace('\u06ED','\u06E2') for w in a.split(' ') if w] for k,a in AYAT.items()}
R=Shaper(VAZIR,'ckb'); MARK='\u06DE'
ALIKE={k:K.K[k] for k in K.KEPT}      # ص → س: the two spellings are one, but for these letters and for the names of the openers
for n in range(1,287): assert Q.id(str(n).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')))==n-1
ku={}                                 # a reading with Arabic letters → the same in Kurdish letters alone
def pair(a,k):
    a,k=R.id(a),R.id(k); assert ku.setdefault(a,k)==k; return a
wasl,waqf={}, {}
for k,words in V.items():
    own=[w for w in words if w!=MARK]; it=iter(pair(a,b) for a,b in zip(K.readings(own,True),K.readings(own))); wasl[k]=[-1 if w==MARK else next(it) for w in words]
    for w in own:
        if w not in waqf: waqf[w]=pair(K.kurdish(w,stop=True,letters=True),K.kurdish(w,stop=True))
# The app's own table says the same of every word
for k,words in V.items():
    for (w,r,_),x in zip(dressed(AYAT[k]),wasl[k]): assert (r is None)==(x<0)
ayat=[[[Q.id(w) for w in V[s,v]] for v in range(1,int(SURATS[s][4])+1)] for s in range(1,115)]

# ── The Kurdish that is in every book ──
T=Shaper(HEVI_FONT,'ckb'); from front import FRONT
# What Hevi's writer says of himself and of his work, in his own words
ABOUT_TITLES=('پێشەکی','سپاسنامە','ژیاننامەی نووسەر'); ABOUT=dict(ro(HEVI).execute('select title,detail from AboutHevi'))
surats=[[ar,city,meaning.replace('/',' / '),int(count)] for city,meaning,ar,_,count in (SURATS[s] for s in range(1,115))]
# Over the pages of a surah
over=lambda s:f'سوورەتی "{surats[s][0]}" (سوورەتی ژمارە {str(s+1).translate(str.maketrans("0123456789","٠١٢٣٤٥٦٧٨٩"))})'
info=lambda s:(f'سوورەتی "{surats[s][0]}"',f'واتا: {surats[s][2]}',f'ژمارەی ئایەت:',f'جێدابەزین: {surats[s][1]}')
for d in '٠١٢٣٤٥٦٧٨٩': T.id(d)
quran=dict(surats=[[ar,city,mean,count,[T.ids_of(x) for x in info(n)],T.ids_of(ar),T.ids_of(over(n))] for n,(ar,city,mean,count) in enumerate(surats)],
    sections=[[s,v,T.ids_of(t)] for (s,v),t in sorted(SECTIONS.items())],
    front={k:([T.ids_of(x) for x in t] if isinstance(t,(list,tuple)) else T.ids_of(t)) for k,t in FRONT.items()},
    about=[[T.ids_of(t),[[T.ids_of(l) for l in p.split('\n')] for p in ABOUT[t].strip().split('\n\n')]] for t in ABOUT_TITLES],
    dot=[T.id('.'),T.id(':')],dash=T.id('—'),
    words=Q.words,runs=Q.runs,ayat=ayat,wasl=[[wasl[s,v] for v in range(1,surats[s-1][3]+1)] for s in range(1,115)],waqf=[waqf.get(w,-1) for w in Q.words])

# ── Hevi: his text, and where each hard word ends in it ──
base=len(T.words); text=[]; hard=[]; kinds={}
def cut(t,ends):
    """The words of t as numbers, one under zero (-1-word) where no space comes before it; a new one begins after each of `ends`."""
    out=[]; marks=[]
    for m in re.finditer(r'\S+',t):
        points=[m.start()]+[e for e in ends if m.start()<e<m.end()]+[m.end()]
        for a,b in zip(points,points[1:]): out.append(T.id(t[a:b]) if a==m.start() else -1-T.id(t[a:b])); marks+=[len(out)]*(b in ends)
    assert len(marks)==len(ends); return out,marks
for s in range(1,115):
    a,b=[],[]
    for v in range(1,surats[s-1][3]+1):
        got=[(e,[x for x in es if re.search(f'[{LET}]',x[1])]) for e,es in notes((s,v))[0]]; got=[x for x in got if x[1]]
        out,at=cut(TEXT[s,v],[e for e,_ in got]); a.append(out); here=[]
        for n,(_,es) in zip(at,got):
            for w,m in es:
                key=(w,said(m))
                if key not in kinds: kinds[key]=len(hard); hard.append([T.ids_of(w),T.ids_of(said(m))])
                here.append([n,kinds[key]])
        b.append(here)
    text.append([a,b])
hevi=dict(text=[x[0] for x in text],notes=[x[1] for x in text],hard=hard,words=T.words[base:],runs=T.runs[base:])
quran|=dict(kurdish=T.words[:base],kurdishRuns=T.runs[:base])

# ── The letters of the readings: only those that are used, numbered anew ──
keep=sorted(R.used|{0}); f=TTFont(VAZIR,recalcTimestamp=False); o=subset.Options(); o.layout_features=[]; o.hinting=False; o.notdef_outline=True; o.name_IDs=['*']; o.glyph_names=False; o.drop_tables+=['GSUB','GPOS','GDEF','STAT']
s=subset.Subsetter(o); s.populate(gids=keep,unicodes=[*range(0x660,0x66A)]); s.subset(f); order=s.new_glyph_order if hasattr(s,'new_glyph_order') else f.getGlyphOrder()
old=TTFont(VAZIR).getGlyphOrder(); now={old.index(n):i for i,n in enumerate(order) if n in old} if order[0] in old else None
assert now and all(g in now for g in keep); f['OS/2'].fsType=0; f.save(SITE+'/fonts/readings.ttf')
def renumber(r):
    out=[]; i=0
    while i<len(r):
        if r[i]<0: out+=[-1-now[-1-r[i]],*r[i+1:i+4]]; i+=4
        else: out.append(now[r[i]]); i+=1
    return out
quran|=dict(said=R.words,saidRuns=[renumber(r) for r in R.runs],same=[ku.get(i,i) for i in range(len(R.words))],digits=[now[old.index(TTFont(VAZIR).getBestCmap()[0x660+i])] for i in range(10)])
quran|=dict(letters={k:{g:c.most_common(1)[0][0] for g,c in sorted(x.letters.items())} for k,x in (('quran',Q),('hevi',T))})
shutil.copy(QURAN_FONT,SITE+'/fonts/quran.ttf'); shutil.copy(HEVI_FONT,SITE+'/fonts/hevi.ttf')
def pack(d):
    """Packed and mixed, as `unpack` in book.js reads it: the files are of no use away from the page."""
    b=bytearray(gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0)); x=0x9E3779B9^len(b)
    for i in range(len(b)): x^=x<<13&0xFFFFFFFF; x^=x>>17; x^=x<<5&0xFFFFFFFF; b[i]^=x&255
    return b
for name,d in (('quran',quran),('hevi',hevi)):
    b=pack(d); open(f'{SITE}/data/{name}.dat','wb').write(b); print(name,len(b)//1024,'KB')
print('words',len(Q.words),'readings',len(R.words),'Kurdish words',len(T.words),'notes',sum(len(x) for b in hevi['notes'] for x in b),'meanings',len(hard),'letters of the readings',len(keep),os.path.getsize(SITE+'/fonts/readings.ttf')//1024,'KB')
print('lacking',{k:list(x.missing)[:20] for k,x in (('quran',Q),('readings',R),('kurdish',T))})

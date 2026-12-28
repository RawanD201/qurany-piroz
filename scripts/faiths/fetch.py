#!/usr/bin/env python3
"""fetch.py URL [URL ...] : download pages politely, keep them in a shared cache, print where the text is.
Prints: STATUS  CHARS  TEXTFILE  URL.   Then grep or sed the text file. --show N prints the first N characters."""
import sys, os, re, json, time, hashlib, html, fcntl, subprocess, urllib.request, urllib.parse, urllib.error, unicodedata
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
# The pages (about 200 MB) stay in .cache/faiths/ at the top of the project, which git ignores.
S=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'.cache','faiths')
CACHE=os.path.join(S,'cache'); REF=os.path.join(S,'ref')
os.makedirs(CACHE,exist_ok=True); os.makedirs(REF,exist_ok=True)
UA='Mozilla/5.0 (compatible; source-checker/1.0)'
GAP={'en.wikipedia.org':0.7,'ar.wikipedia.org':0.7,'www.sefaria.org':0.7}
class T(HTMLParser):
    SKIP={'script','style','noscript','svg','template'}
    VOID={'br','hr','img','input','meta','link','source','wbr','area','base','col','embed','track'}
    BLOCK={'p','div','li','tr','h1','h2','h3','h4','h5','h6','br','td','th','dd','dt','section','article','blockquote','ul','ol','table'}
    def __init__(s): super().__init__(convert_charrefs=True); s.o=[]; s.skip=[]; s.title=''; s.intitle=False
    def handle_starttag(s,t,a):
        a=dict(a)
        if s.skip:
            if t not in s.VOID: s.skip.append(t)
            return
        cls=a.get('class') or ''
        if t in s.SKIP or (t=='sup' and 'reference' in cls) or 'mw-editsection' in cls:
            s.skip.append(t); return
        if t=='title': s.intitle=True
        if t in s.BLOCK: s.o.append('\n')
    def handle_endtag(s,t):
        if s.skip:
            if t in s.skip:
                while s.skip and s.skip.pop()!=t: pass
            return
        if t=='title': s.intitle=False
        if t in s.BLOCK: s.o.append('\n')
    def handle_data(s,d):
        if s.skip: return
        if s.intitle: s.title+=d
        s.o.append(d)
def clean(x):
    x=re.sub(r'[ \t\r\f\v\u00a0]+',' ',x); return re.sub(r'\s*\n\s*','\n',x).strip()
def strip_html(x): return clean(html.unescape(re.sub(r'<[^>]+>',' ',re.sub(r'<(sup|i) class="footnote.*?</\1>',' ',x))))
def key(u): return hashlib.sha1(urllib.parse.urldefrag(u)[0].encode()).hexdigest()[:20]
def quote(u):
    p=urllib.parse.urlsplit(u)
    return urllib.parse.urlunsplit((p.scheme,p.netloc,urllib.parse.quote(p.path,safe="/%:@!$&'()*+,;=~-._"),urllib.parse.quote(p.query,safe="/%:@!$&'()*+,;=~-._?"),''))
def raw(u,timeout=30):
    host=urllib.parse.urlsplit(u).netloc
    lk=os.path.join(CACHE,'.lock-'+host)
    with open(lk,'a+') as f:                      # one request at a time per site, with a pause between two
        fcntl.flock(f,fcntl.LOCK_EX); f.seek(0); last=float(f.read() or 0)
        w=GAP.get(host,1.0)-(time.time()-last)
        if w>0: time.sleep(w)
        f.seek(0); f.truncate(); f.write(str(time.time())); f.flush()
    r=urllib.request.Request(quote(u),headers={'User-Agent':UA,'Accept':'*/*','Accept-Language':'en,ar;q=0.8'})
    try:
        with urllib.request.urlopen(r,timeout=timeout) as h: return h.status,h.read(),h.headers.get_content_type(),h.headers.get_content_charset()
    except urllib.error.HTTPError as e: return e.code,b'','',None
    except Exception as e: return 0,str(e).encode(),'',None
def flat(x):
    if isinstance(x,list): return '\n'.join(flat(i) for i in x)
    return x or ''
def load_ref(name,url):
    p=os.path.join(REF,name)
    if not os.path.exists(p):
        st,b,_,_=raw(url,120)
        if st!=200: raise RuntimeError(f'{url} {st}')
        open(p+f'.{os.getpid()}','wb').write(b); os.replace(p+f'.{os.getpid()}',p)
    return json.load(open(p))
def special(u):
    p=urllib.parse.urlsplit(u); path=urllib.parse.unquote(p.path).strip('/')
    if p.netloc in('quran.com','www.quran.com'):
        m=re.fullmatch(r'(\d+)[/:](\d+)(?:-(\d+))?',path)
        if not m: return None
        s,a,b=int(m[1]),int(m[2]),int(m[3] or m[2]); out=[]
        for ed in('quran-simple','quran-uthmani','en.sahih'):
            d=load_ref(ed+'.json',f'https://api.alquran.cloud/v1/quran/{ed}')['data']['surahs'][s-1]['ayahs']
            assert 1<=a<=b<=len(d),'no such verse'
            out.append(' '.join(x['text'] for x in d[a-1:b]))
        return f'Quran {s}:{a}-{b}','\n'.join(out)
    if p.netloc=='www.sefaria.org' and path and not path.startswith(('api','texts','topics','sheets')):
        st,b,_,_=raw(f'https://www.sefaria.org/api/v3/texts/{urllib.parse.quote(path)}?version=primary&version=english')
        if st!=200: return ('ERR',st)
        d=json.loads(b)
        if d.get('error') or not d.get('versions'): return ('ERR',404)
        vs=[f"[{v.get('language')} | {v.get('versionTitle')} | {v.get('license')}]\n"+strip_html(flat(v.get('text'))) for v in d['versions']]
        return d.get('ref','')+' / '+d.get('heRef',''),'\n\n'.join(vs)
    if p.netloc=='sunnah.com':
        m=re.fullmatch(r'(bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah|malik)[:/](\d+)([a-z]*)',path)
        if not m: return None
        c,n=m[1],int(m[2]); out=[]
        for l in('eng','ara'):
            d=load_ref(f'{l}-{c}.json',f'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/{l}-{c}.json')['hadiths']
            k='arabicnumber' if c=='muslim' else 'hadithnumber'
            out+= [h['text'] for h in d if int(float(h.get(k) or 0))==n]
        if not any(out): return ('ERR',404)
        return f'{c} {n} (text from the open hadith-api dataset; sunnah.com itself refuses scripts)','\n'.join(out)
    return None
def get(u):
    k=key(u); tp=os.path.join(CACHE,k+'.txt'); mp=os.path.join(CACHE,k+'.json')
    if os.path.exists(mp):
        m=json.load(open(mp))
        if m['status']==200 or time.time()-m['t']<3600: return m['status'],tp,m.get('title','')
    title='';text='';st=0
    try: sp=special(u)
    except Exception as e: sp=('ERR',0); text=str(e)
    if sp and sp[0]=='ERR': st=sp[1]
    elif sp: st,title,text=200,sp[0],sp[1]
    else:
        st,b,ct,cs=raw(u)
        if st==200 and (ct=='application/pdf' or b[:5]==b'%PDF-'):
            f=os.path.join(CACHE,k+'.pdf'); open(f,'wb').write(b)
            r=subprocess.run(['pdftotext','-enc','UTF-8',f,'-'],capture_output=True); text=clean(r.stdout.decode('utf8','replace')); title='PDF'
        elif st==200:
            if not cs:
                m=re.search(rb'charset=["\']?([\w-]+)',b[:3000]); cs=m[1].decode() if m else 'utf-8'
            try: t=b.decode(cs,'replace')
            except LookupError: t=b.decode('utf-8','replace')
            if 'html' in ct or '<html' in t[:3000].lower():
                q=T(); q.feed(t); q.close(); text=clean(''.join(q.o)); title=clean(q.title)
            else: text=t
        if st==200 and len(text)<200: st=204
    open(tp+f'.{os.getpid()}','w').write(text); os.replace(tp+f'.{os.getpid()}',tp)
    json.dump({'url':u,'status':st,'title':title,'t':time.time()},open(mp,'w'),ensure_ascii=False)
    return st,tp,title
if __name__=='__main__':
    a=sys.argv[1:]; n=0
    if '--show' in a: i=a.index('--show'); n=int(a[i+1]); del a[i:i+2]
    with ThreadPoolExecutor(8) as ex:
        for u,(st,tp,ti) in zip(a,ex.map(get,a)):
            t=open(tp).read(); print(st,len(t),tp,u,'|',ti[:90])
            if n: print(t[:n]); print('----')

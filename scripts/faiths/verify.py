#!/usr/bin/env python3
"""verify.py FILE.json [...] : checks research files. Pages come from fetch.py's cache, so a second run is quick.
Errors must be 0. Warnings must be read. --limit N shows N lines per kind (default 60)."""
import sys, json, re, unicodedata, os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fetch
STATUS={'living','extinct','unknown'}
REL={'islam','judaism','christianity'}
TR=dict.fromkeys(map(ord,'\u200b\u200c\u200d\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2060\ufeff\u0640'),None)
def norm(x):
    x=unicodedata.normalize('NFKD',x or ''); x=''.join(c for c in x if not unicodedata.combining(c)).translate(TR)
    x=re.sub('[\u06d6-\u06ed]','',x)
    x=x.replace('ٱ','ا').replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ی','ي').replace('ک','ك').replace('ة','ه')
    return re.sub(r'[^\w]+',' ',x.lower()).strip()
def claims(o,path=''):
    """every {"t":..., "e":[[src, phrase], ...]} anywhere in the entry"""
    if isinstance(o,dict):
        if 't' in o and ('e' in o or path.split('.')[-1] not in('names',)): yield path,o
        for k,v in o.items():
            if k not in('sources',): yield from claims(v,f'{path}.{k}')
    elif isinstance(o,list):
        for i,v in enumerate(o): yield from claims(v,f'{path}[{i}]')
KU=re.compile('[ڕڵۆێەڤگچپژ]')
BAD=[('دەربارە','لەبارە'),('تەنها','تەنیا'),('خودا','خوا'),('ئەڵڵا','خوا'),('موحەممەد','محەمەد'),('محەممەد','محەمەد'),('سولەیمان','سلێمان'),('نازناو','ناسناو'),('بەروار','ڕێکەوت'),('کوردستانی عێراق','باشووری کوردستان'),('کوردستانی ئێران','ڕۆژهەڵاتی کوردستان'),('کوردستانی تورکیا','باکووری کوردستان'),('کوردستانی سووریا','ڕۆژاوای کوردستان')]
def style(p,t,err,warn):
    s=re.sub(r'«[^»]*»','«»',t)
    for b,g in BAD:
        if b in s and not (b=='دەربارە' and 'دەربارەکە' in s): err.append(f'{p}: write «{g}», not «{b}»')
    m=re.search(r'.{0,25}[،؛:.…!؟]\s*و\s.{0,15}',s)
    if m: err.append(f'{p}: a punctuation mark right before the conjunction «و»: …{m[0]}…')
    if KU.search(s):
        if re.search(r'[0-9]',re.sub(r'[A-Za-z][\w .,:/()–-]*','',s)): err.append(f'{p}: Latin digits in Kurdish text; use ٠١٢٣٤٥٦٧٨٩')
        if re.search(r'[۴۵۶]',s): err.append(f'{p}: Persian digits')
        m=re.search(r'(^|[\s(«])ر[\u0600-\u06ff]+',re.sub(r'\([^)]*\)','',s))
        if m: warn.append(f'{p}: a word starts with ر (should be ڕ?): {m[0]}')
        if re.search(r'[,;?]',re.sub(r'[A-Za-z][^\u0600-\u06ff]*','',s)): err.append(f'{p}: Latin punctuation')
        if re.search(r'\s[،؛؟:!.](\s|$)',s): err.append(f'{p}: space before a punctuation mark')
def main():
    a=sys.argv[1:]; lim=60
    if '--limit' in a: i=a.index('--limit'); lim=int(a[i+1]); del a[i:i+2]
    err=[];warn=[];jobs=set();seen={};n=c=0; todo=[]
    for f in a:
        d=json.load(open(f,encoding='utf8')); kind=d.get('kind')
        for e in d['entries']:
            n+=1; i=e.get('id','?'); p0=f'{os.path.basename(f)}:{i}'
            if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*',i): err.append(f'{p0}: bad id')
            if kind=='common-add': i='+'+i      # it adds to a point of another file, which has the same id
            if i in seen: err.append(f'{p0}: id used twice')
            seen[i]=e
            src=e.get('sources') or {}
            for k,s in src.items():
                if not s.get('url','').startswith('http') or not s.get('title'): err.append(f'{p0}: source {k} needs title and url')
                else: jobs.add(s['url'])
            used=set(); cl=list(claims(e))
            for p,o in cl:
                c+=1; ev=o.get('e') or []
                if not ev: err.append(f'{p0}{p}: a claim with no evidence: {o["t"][:60]}')
                style(p0+p,o['t'],err,warn)
                for x in ev:
                    if len(x)!=2 or x[0] not in src: err.append(f'{p0}{p}: evidence points at a missing source {x[:1]}'); continue
                    used.add(x[0]); w=norm(x[1])
                    if len(w)<8: err.append(f'{p0}{p}: evidence phrase too short: {x[1]!r}')
                    if len(x[1].split())>25: err.append(f'{p0}{p}: evidence phrase longer than 25 words')
                    todo.append((f'{p0}{p}',src[x[0]].get('url',''),x[1]))
            for k in set(src)-used: err.append(f'{p0}: source {k} is not used by any claim')
            for k in('begin','founder','end','place','numbers','split','about','beliefs','books','note','common','different','history'):
                v=e.get(k)
                if isinstance(v,str) or isinstance(v,list) and any(isinstance(x,str) for x in v): err.append(f'{p0}.{k}: plain text without evidence')
            if kind=='glossary':
                nm=e.get('names') or {}
                if not nm.get('ku') or not nm.get('en') or not e.get('forms') or not e.get('about'): err.append(f'{p0}: names.ku, names.en, forms and about are needed')
                if e.get('cls') not in('idea','event','person','book','place'): err.append(f'{p0}: cls?')
            if kind=='sects':
                nm=e.get('names') or {}
                if e.get('religion') not in REL: err.append(f'{p0}: religion?')
                if e.get('status') not in STATUS: err.append(f'{p0}: status?')
                if not nm.get('ku') or not nm.get('en'): err.append(f'{p0}: names.ku and names.en are needed')
                for k in('group','type'): 
                    if not e.get(k): err.append(f'{p0}: {k} missing')
                for k in('begin','about','beliefs'):
                    if not e.get(k): err.append(f'{p0}: {k} missing')
                if len(src)<2: warn.append(f'{p0}: only one source')
                if src and all('wikipedia.org' in s.get('url','') for s in src.values()): warn.append(f'{p0}: Wikipedia is the only site cited')
            if kind in('common','common-add'):
                tx=e.get('texts') or []; add=kind=='common-add'
                if len(tx)<(1 if add else 2): err.append(f'{p0}: a shared point needs two texts or more')
                for k in(() if add else('title','cat','common','different')):
                    if not e.get(k): err.append(f'{p0}: {k} missing')
                for j,t in enumerate(tx):
                    q=f'{p0}.texts[{j}]'
                    for k in('book','ref','ku','url','orig'):
                        if not t.get(k): err.append(f'{q}: {k} missing')
                    if t.get('url'): jobs.add(t['url']); 
                    if t.get('orig') and t.get('url'):
                        for part in re.split(r'\s*(?:\.\.\.|…|\[…\])\s*',t['orig']):
                            if part.strip(): todo.append((q+'.orig',t['url'],part))
                    if t.get('ku'): style(q+'.ku',t['ku'],err,warn)
        for e in d['entries']:
            pr=e.get('parent')
            if pr and pr not in seen: warn.append(f'{os.path.basename(f)}:{e["id"]}: parent {pr} is not in these files')
    jobs.discard('')
    with ThreadPoolExecutor(12) as ex: pages=dict(zip(jobs,ex.map(fetch.get,jobs)))
    txt={u:norm(open(tp,encoding='utf8').read()) for u,(st,tp,_) in pages.items() if st==200}
    for u,(st,_,_) in pages.items():
        if st!=200: err.append(f'page not readable ({st}): {u}')
    miss=0
    for p,u,q in todo:
        if u in txt and norm(q) not in txt[u]: miss+=1; err.append(f'{p}: NOT ON THE PAGE {u} : {q[:110]!r}')
    print(f'{n} entries, {c} claims, {len(jobs)} pages, {len(todo)} phrases checked, {miss} not found'); print(f'ERRORS {len(err)}'); print('\n'.join(err[:lim])); print(f'WARNINGS {len(warn)}'); print('\n'.join(warn[:lim]))
    sys.exit(1 if err else 0)
main()

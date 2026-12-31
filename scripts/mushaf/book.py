"""What the book is made of: the ayahs as the app's Quran.db writes them, the reading over each word, Hevi's
translation, his hard words with their meanings, and the sections of the surahs (see /MUSHAF.md)."""
import os,re,sqlite3
CACHE=os.environ.get('MUSHAF_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../.cache/mushaf')
CACHE=os.path.abspath(CACHE); FONTS_DIR=CACHE+'/fonts/'; FILES=CACHE+'/files/'
os.makedirs(FONTS_DIR,exist_ok=True); os.makedirs(FILES,exist_ok=True)
APP=os.environ.get('QURANY_ASSETS') or os.path.expanduser('~/Technical Projects Local/Flutter Projects/qurani_piroz_partuki_xwda/assets/')
HEVI=os.environ.get('HEVI_DB') or os.path.expanduser('~/Downloads/E_Hevi.db')
ro=lambda p:sqlite3.connect(f'file:{p}?mode=ro',uri=True)
# quran_kurdish_reading.dart, line for line
SIGN=re.compile('[\u06D6\u06D7\u06D8\u06DA\u06DB]'); VOWELS='\u064B\u064C\u064D\u064E\u064F\u0650\u0656\u0657\u065E\u0670\u06EA'; KASRAS='\u0650\u064B\u064C\u064D\u0656\u0657\u065E'
KU,AR={}, {}
for n,line in enumerate(open(APP+'readings/quran_kurdi_readings.txt',encoding='utf-8').read().split('\n')):
    parts=line.split(' '); 
    try: pad=int(parts[0])
    except ValueError: pad=0
    for w in parts[1:]: (AR if line.startswith('+') else KU)[w]=(0x100000+n,pad and 0x10F000+pad)
def names(word,begins,stops,afterI,into):
    bare=word.replace('\u06ED','\u06E2')
    start='' if not word.startswith('\u0671') else '<' if begins else 'i' if afterI else ''
    said=('\u06DD' if stops else '')+bare
    out=[]
    if into: out+=([f'{start}{said}>{into}'] if start else [])+[f'{said}>{into}']
    out+=([start+said] if start else [])+[said]
    if stops: out+=([start+bare] if start else [])+[bare]
    return out
def ends_in_i(w):
    last=max((i for i,c in enumerate(w) if c in VOWELS),default=-1); return last>=0 and w[last] in KASRAS
def dressed(verse,arabic_letters=True):
    """[(word, reading code point or None, blank code point or 0)]"""
    words=[w for w in verse.split(' ') if w]; said=[i for i,w in enumerate(words) if not w.startswith('\u06DE')]
    stops=[bool(SIGN.search(words[i])) for i in said]; open_=False
    for k,i in enumerate(said):
        if '\u06DB' in words[i]:
            open_=not open_
            if open_: stops[k]=False
    if stops: stops[-1]=True
    out=[[w,None,0] for w in words]
    for k,i in enumerate(said):
        begins=k==0 or stops[k-1]
        for n in names(words[i],begins,stops[k],not begins and ends_in_i(words[said[k-1]]),None if stops[k] or k+1==len(said) else words[said[k+1]][0]):
            r=(AR.get(n) if arabic_letters else None) or KU.get(n)
            if r: out[i][1],out[i][2]=r; break
    return out
q,h=ro(APP+'db/Quran.db'),ro(HEVI)
AYAT={(s,v):a for s,v,a in q.execute('SELECT suratNum,verseNum,arQuran FROM Ayats ORDER BY suratNum,verseNum')}
HEVI_AYAT={(s,v):t for s,v,t in h.execute('SELECT suratNum,verseNum,hevi FROM Ayats')}
SURATS={int(r[0]):r[1:] for r in h.execute('SELECT suratNum,kuCity,soraniSuratName,arSuratName,arNoHarakatSuratName,totalVerseNum FROM Surats')}
WORDS={}
for s,v,w in h.execute('SELECT suratNum,verseNum,word FROM hevi_words_ayats ORDER BY id'): WORDS.setdefault((s,v),[]).append(w)
DEFS=dict(h.execute('SELECT word,def FROM hevi_words_definitions'))
SECTIONS={(s,v):t.strip() for s,v,t in h.execute('SELECT surat_num,starting_verse,ck_title FROM SuratSections')}

# Where each hard word stands in its ayah.
LET='\u0621-\u063A\u0641-\u065F\u066E-\u06D3\u06D5\u06EE\u06EF\u06FA-\u06FF\u200c'
def clean(t):
    """The same letters by their Kurdish code points; what cannot be seen, taken out. No word is changed."""
    t=re.sub('ه\u200c+','ە',t)
    t=re.sub(f'ه(?![{LET}])','ە',t)          # كه، به — ە typed as ه at a word's end
    t=t.replace('ك','ک')
    t=re.sub('[يى]','ی',t).replace('ییـە','ییە')
    t=re.sub('[\u202a-\u202e]','',t)
    t=re.sub('(?<=[اەدرڕزژوۆ])\u200c+','',t)   # does nothing after a letter that does not join
    t=re.sub(f'\u200c+(?![{LET}])|(?<![{LET}])\u200c+','',t)
    return re.sub(' {2,}',' ',t).strip()
TEXT={k:clean(t) for k,t in HEVI_AYAT.items()}
B,E=f'(?<![{LET}])',f'[{LET}]*'
hide=rf'{B}(?:نا|نە|مە|دە|ب)?پۆش{E}'; keep=rf'{B}(?:ب|دە)?پار[ێا]{E}'
turn=rf'{B}ڕوو{E}(?: {E}){{0,6}}? وەر(?:گێڕ|دەگێڕ|بگێڕ|نەگێڕ|چەرخ){E}'
# The words an ayah has in another form: a noun of a verb that stands conjugated there, and the like.
OTHER={
 'ڕاستیپۆشی':[rf'ڕاستی{E}(?: {E}){{0,4}}? (?:نا|نە|مە|دە|ب)?پۆش{E}',rf'ڕاستێتی{E}(?: {E}){{0,3}}? دەپۆش{E}',rf'{B}ڕاستیپۆش{E}',hide,rf'پۆشینی ڕاستی{E}'],
 'ڕاستیپۆش':[rf'ڕاستی{E} پۆش{E}'],
 'خۆپارێزی':[rf'{B}خۆ{E}(?: {E}){{0,2}}? (?:ب|دە)?پار[ێا]{E}',rf'{B}خۆپار{E}',keep],
 'ڕاستەڕێکردن':[rf'{B}ڕاستەڕێ{E}(?: (?:ب|دە|نە)?کر{E}| (?:دە|ب|نا)?کات{E})?'],
 'ڕاستەڕێکراو':[rf'{B}ڕاستەڕێ{E} (?:کر|بوو){E}',rf'{B}ڕاستەڕێ{E}'],
 'ژێرەوکردن':[rf'{B}ژێرەو{E} (?:دە|ب)?ک{E}'],
 'ڕوووەرگێڕان':[turn,rf'{B}(?:پشت|ڕوو|ڕو){E}(?: {E}){{0,3}}? (?:تێ|هەڵ){E}',rf'{B}وەر(?:دە|ب|نە)?(?:گێڕ|سووڕ|چەرخ){E}'],
 'فەرماندان':[rf'{B}فەرمان{E}(?: {E}){{0,2}}? (?:دە|نا)?د{E}',rf'{B}فەرمان{E}'],
 'هەژمارکردن':[rf'{B}هەژمار{E}(?: (?:مە|نە|دە|ب)?ک{E})?'],
 'ئاڕاستەکردن':[rf'{B}ئاڕاستە{E}(?: (?:دە|ب|نە)?ک{E})?'],
 'هاوبەشدانان':[rf'{B}هاوبەشیان داناوە',rf'{B}هاوبەشیان بۆ خودا دا{E}',rf'{B}بەهاوبەشم دامەنێ',rf'{B}(?:نەکەینە )?هاوبەشی(?=،)',rf'{B}ب?ە?هاوبەش{E}'],
 'کاربەجێ':[rf'{B}خیرەدمەند{E}'],
 'خۆڕاگری':[rf'{B}خۆڕاگرتن{E}',rf'{B}خۆ{E} ڕاب?گر{E}'],
 'زۆربین':[rf'{B}زۆر بینا?{E}',rf'{B}فرەبین{E}',rf'{B}[^ ]*بینا{E}',rf'{B}بین[ەا]ر{E}'],
 'فەرامۆشکردن':[rf'{B}فەرامۆش{E} (?:دە|ب)?ک{E}'],
 'تاسەکردن':[rf'{B}تاسە{E}(?: مردن{E})? (?:نا|ب|دە)?ک{E}'],
 'هەڵسەنگاندن':[rf'{B}هەڵ{E}سەنگ{E}'],
 'ناسراوانە':[rf'{B}بەناسراوی{E}'],
 'ڕۆژی':[rf'{B}ڕۆژەیی{E}',rf'{B}ڕۆژانە{E}'],
 'هەوری ئەرزپۆش':[rf'{B}هەورە{E}(?: {E})? ئەرزپۆش{E}'],
 'دەستبەرزکردن':[rf'{B}دەستبەرز{E} (?:دە)?ک{E}'],
 'نەخشەدانان':[rf'{B}نەخشە{E} (?:دە)?نەخش{E}'],
 'بەرمیهرخستن':[rf'{B}بەر میهر بخ{E}',rf'{B}(?:میهر|بمانخەرە){E}(?: {E}){{0,2}}? (?:میهر|بخ){E}',rf'{B}[^ ]*میهر{E}'],
 'لێتووڕەبوو':[rf'{B}لێتوڕەبوو{E}'],'گومڕاکردن':[rf'{B}گومڕا دەکات'],
 'خۆبەگەورەزانین':['خۆی زۆر بەگەورە زانی'],'هەڵخزاندن':['هەڵخزاند'],'وەدەرنان':['وەدەرینان'],'جوانی‌بەخش':['جوانکەران'],
 'دەرقوڵان':['دەرقوڵا'],'نهێنکردن':['نهێن دەکەن'],'وەگەڕگە':[rf"'مەثابە'"],'بەزایەدان':['بەزایە بدات'],'چاکەپۆشی':['چاکەم مەپۆشن'],
 'کەفتەکاری':['کەفتەکاران'],'سەرڕاستکردن':['سەرڕاست بکرێن'],'مژدەی ڕوخۆشکەر':['مژدەی ڕووخۆشکەر'],'ئیلاکردن':['ئیلا لە ژنانیان دەکەن'],
 'دەستڕۆیشتوو':[rf'{B}دەستڕۆ{E}',rf'{B}دەسەڵات{E}'],'ڕووپامایی':['ڕوپامایی'],'دەستهەڵگرتن':[rf'دەستی هەڵگرتبێت'],'تەقوا':[rf'خۆتان لە ڕۆژێک بپارێزن'],
 'فرەڕاگر':['بەتەواوەتی ڕاگرە'],'ژێرکەوتن':['ژێر دەکەون'],'نەزرکردن':['نەزر کردووە'],'تیمارکردن':['تیمار دەکەم'],'پاشەکەوتکردن':['پاشەکەوت دەکەن'],
 'سۆندڕاست':[rf'سۆندڕاس{E}'],'سەرخەر':[rf'{B}هاریکار{E}'],'کەمبرەوکردن':['کەمبرەو بکات'],'هەستبڕین':[rf'هەستی ئەوانتان بە ئیزنی ئەو زاتە دەبڕی'],
 'لەزەویدان':['لە زەوییان دابێت'],'غەزاکردن':['غەزایان کردبێت'],'هەڵاوێران':['هەڵاوێرێت'],'ڕۆنیشتن':[rf'بەڕۆنشینەوە{E}'],'یادکردن':['یادی خودا دەکەن'],
 'پتەوکراو':['پتەو کراون'],'دەستبەجێ':[rf'{B}دەستبەج{E}'],
}
def meaning(w):
    for x in (w,w.replace('\u200c',''),re.sub('ان$','',w.replace('\u200c',''))):
        if DEFS.get(x): return DEFS[x]
P=lambda s:s.replace('\u200c','').replace('ـ','')
SUF='(?:ی|یی|ە|یە|یش|یشە|ێک|یەک|ەک|ەکە|کە|کان|ەکان|ان|یان|گەل|م|ت|مان|تان|یان|دا|ەوە|وە|یەوە|تر|ترین|ین|ن|یت|بوو|بوون|یەتی|ێتی|انە|ێ|ۆ|ەی|ەکی|کی|ێکی|یدا|وو|نە|ەم|ش|شم)'
ENDS=re.compile(f'{SUF}{{0,6}}$')
# A word made with the hard one, where the meaning helps with it all the same.
MADE=re.compile('(?:باز|لێکراو|گەر|بەر|بردن|ایەتی|دەر|بار|دراو|کردن|کەر|کراو|ڕاو|دانەوە|کار|چی|دار|خەرەوە|خستنەوە|ئامێز|یار|بەخش|ۆیی|گیر|دۆستی|گە|ەر|دەیی|کاری)')
# What the table links to an ayah by its letters alone, where the ayah has another word that begins so.
NOT={'سوێ':'سوێند|سوێر','چاوە':'چاوەڕ','سۆ':'سۆ(?:ب|ن|ئ|ر)','گوم':'گومان','بەسۆ':'بەسۆز','دین':'دینار','نەمر':'نەمرد','ژێرەو':'ژێرەوژ',
 'میهر':'میهرەبان|میهروان','وێنە':'وێنەبەخش','یاد':'یادگار','ئاسمان':'ئاسمانگ','دەسا':'دەساز','زارۆ':'زارۆڵ','ڕەوان':'ڕەوانە(?!وە)|ڕەوانتان|ڕەوانن','ڕۆژی':'ڕۆژیش'}
MOTHER={(3,7),(6,92),(28,59),(42,7),(43,4),(101,9)}     # «بناغە»; elsewhere it is the mother
LORDLY={(3,79),(3,146),(5,44),(5,63)}                     # ربانیی; elsewhere «پەروەردگاری …» is the Lord of …
# Words of an earlier wording of the translation: the ayah no longer has them, in any form.
GONE={'کاربەجێ','زۆربین','سەرخەر','وەگەڕگە','دەستڕۆیشتوو','تەقوا','جوانی‌بەخش','دەستبەجێ'}
KNOWN=sorted({P(clean(w)):w for w in DEFS}.items(),key=lambda x:-len(x[0]))
def is_it(w,tok,t,i,j,k):
    """Whether the word [i:j] of the text is the hard word w, and not another that begins like it."""
    if not tok.startswith(w): return False
    if w in NOT and re.match(NOT[w],tok): return False
    rest=tok[len(w):]
    if not (ENDS.match(rest) or MADE.match(rest)): return False
    after=t[j:j+14]
    if w=='ڕۆژی' and tok=='ڕۆژی': return bool(re.match(f' (?:و|بۆ|بۆیانی|فراوان|بخوازن|پێتان)(?![{LET}])',after))
    if w=='ڕەوان' and t[:i].rstrip().endswith(('چاوەی','چاوەیەکی')): return False
    if w=='هاوار': return bool(re.match('هاوار(?:تر)?$',tok) and re.match(' ?(?:بە|بۆ|لەو|!)',after))
    if w=='دایک': return k in MOTHER
    if w=='پەروەردگاری': return k in LORDLY
    return True
def notes(k):
    """→ [(end of the word in TEXT[k], [(word, meaning)])] in the text's order; and what was left out, and why."""
    t=TEXT[k]; at={}; out=[]
    toks=[(P(m[0]),m.start(),m.end()) for m in re.finditer(f'[{LET}ـ]+',t)]
    # each word of the ayah belongs to the longest hard word it is
    owner=[next((o for w,o in KNOWN if ' ' not in w and is_it(w,tok,t,i,j,k)),None) for tok,i,j in toks]
    done=set()
    def put(end,w): 
        if P(clean(w)) in done: return
        done.add(P(clean(w))); m=meaning(w); at.setdefault(end,[]).append((P(clean(w)) if '\u200c' not in w or P(w) in DEFS else clean(w),clean(m) if 'الهَديَّة' not in m else m))
    for w in sorted(WORDS.get(k,()),key=lambda w:-len(w)):
        p=P(clean(w))
        if p in done: continue
        if ' ' in p:
            h=re.search(B+''.join(re.escape(x)+'\u200c?' for x in p)+E,t)
            if h: put(h.end(),w); continue
        else:
            hit=next((n for n,o in enumerate(owner) if o and P(clean(o))==p),None)
            if hit is None: hit=next((n for n,(tok,i,j) in enumerate(toks) if owner[n] is None and tok.startswith('بە') and is_it(p,tok[2:],t,i+2,j,k) and p not in ('ڕاستی','سۆ')),None)
            if hit is not None: put(toks[hit][2],w); continue
        h=next((h for h in (re.search(x,t) for x in OTHER.get(w,())) if h),None) if w not in GONE else None
        if h: put(h.end(),w); continue
        # a longer hard word has its place: that one's meaning is the right one
        hit=next((n for n,(tok,i,j) in enumerate(toks) if tok.startswith(p) and owner[n] and not (p in NOT and re.match(NOT[p],tok))),None)
        if hit is not None: put(toks[hit][2],owner[hit]); out.append((w,'longer')); continue
        out.append((w,'gone' if w in GONE or not any(x.startswith(p) for x,_,_ in toks) else 'another word'))
    return sorted(at.items()),out

def said(m):
    """A meaning as a sentence: on one line, and with its full stop."""
    m=re.sub(r'\s+',' ',m).strip(' ،؛')
    return m if m[-1] in '.!؟…' else m+'.'
weight=lambda s,v:len(AYAT[s,v])*.55+len(TEXT[s,v])
EVERY=[(s,range(1,int(SURATS[s][4])+1)) for s in range(1,115)]
def spaced(want,far):
    """The notes of these ayat.  A word just explained is not explained again for about a page: `far`, in letters.
    A meaning that is still empty in the table («...») is left out."""
    out={}
    for s,vs in want:
        told={}; at=0
        for v in vs:
            here=[]
            for end,entries in notes((s,v))[0]:
                e=[x for x in entries if re.search(f'[{LET}]',x[1]) and at-told.get(x[0],-10**9)>=far]
                for x in e: told[x[0]]=at
                if e: here.append((end,e))
            out[s,v]=here; at+=weight(s,v)
    return out

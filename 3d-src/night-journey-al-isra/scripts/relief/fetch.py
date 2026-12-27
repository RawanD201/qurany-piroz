"""Heights of the ETOPO1 global relief model (NOAA, public domain) on a grid laid along the great circle
Makkah-Jerusalem, read through the public Open Topo Data service within its limits (1 call a second)."""
import json, math, os, sys, time, urllib.request, urllib.error
R=6371.0088; D=math.pi/180
A=(21.4225*D,39.8262*D); B=(31.7780*D,35.2354*D)
def dist_bearing(p,q):
    dl=q[1]-p[1]
    c=math.sin(p[0])*math.sin(q[0])+math.cos(p[0])*math.cos(q[0])*math.cos(dl)
    b=math.atan2(math.sin(dl)*math.cos(q[0]),math.cos(p[0])*math.sin(q[0])-math.sin(p[0])*math.cos(q[0])*math.cos(dl))
    return math.acos(max(-1,min(1,c))),b
def go(p,d,b):
    la=math.asin(math.sin(p[0])*math.cos(d)+math.cos(p[0])*math.sin(d)*math.cos(b))
    lo=p[1]+math.atan2(math.sin(b)*math.sin(d)*math.cos(p[0]),math.cos(d)-math.sin(p[0])*math.sin(la))
    return la,lo
L,TH=dist_bearing(A,B)
def place(s,c):
    q=go(A,s/R,TH) if s>=0 else go(A,-s/R,TH+math.pi)
    e=1e-4
    _,h=dist_bearing(q,go(A,(s+1)/R,TH) if s+1>=0 else go(A,-(s+1)/R,TH+math.pi))
    p=go(q,abs(c)/R,h+(math.pi/2 if c>=0 else -math.pi/2)) if c else q
    return p[0]/D,p[1]/D
HERE=os.path.dirname(os.path.abspath(__file__))
grids={'near5':(-120,1380,5,-240,240,5),'far24':(-696,1992,24,-900,900,24),
 'fine25':(240,1400,2.5,-180,60,2.5),'north25':(1130,1400,2.5,62.5,140,2.5)}
for name,(s0,s1,ds,c0,c1,dc) in grids.items():
    pts=[(s0+i*ds,c0+j*dc) for i in range(round((s1-s0)/ds)+1) for j in range(round((c1-c0)/dc)+1)]
    f=f'{HERE}/{name}.jsonl'
    done=sum(1 for _ in open(f)) if os.path.exists(f) else 0
    n=(len(pts)+99)//100
    print(name,len(pts),'points',n,'calls, done',done,flush=True)
    with open(f,'a') as out:
        for k in range(done,n):
            ll=[place(*p) for p in pts[k*100:k*100+100]]
            url='https://api.opentopodata.org/v1/etopo1?interpolation=bilinear&locations='+'|'.join(f'{a:.4f},{b:.4f}' for a,b in ll)
            for t in range(6):
                try:
                    r=json.load(urllib.request.urlopen(urllib.request.Request(url.replace('|','%7C')),timeout=40))
                    e=[x['elevation'] for x in r['results']]; assert len(e)==len(ll); break
                except urllib.error.HTTPError as x:
                    print('http',x.code,x.read()[:200],flush=True); time.sleep(20 if x.code==429 else 5)
                except Exception as x: print('again',x,flush=True); time.sleep(5)
            else: sys.exit('gave up')
            out.write(json.dumps(e)+'\n'); out.flush(); time.sleep(1.15)
    print(name,'complete',flush=True)

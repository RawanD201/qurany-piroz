import fs from 'node:fs'; import {rgb,W,H,N,comps,box,thr,show} from './lib.mjs';
const C=4,nx=Math.floor(W/C),ny=Math.floor(H/C),M=nx*ny; const G=new Uint8Array(fs.readFileSync('rock2.bin')),R=new Uint8Array(fs.readFileSync('road.bin')),D=new Uint8Array(fs.readFileSync('damp.bin'));
const items=JSON.parse(fs.readFileSync('items.json')),trees=JSON.parse(fs.readFileSync('trees.json'));const KX=1523,KY=1335,SC=.6;
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const stroke=(pts,r)=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=i*4+2,y=j*4+2;for(let k=0;k<pts.length-1;k++){const [ax,ay]=pts[k],[bx,by]=pts[k+1];const t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));if(Math.hypot(x-ax-(bx-ax)*t,y-ay-(by-ay)*t)<r&&!G[j*nx+i]){R[j*nx+i]=1;break;}}}};
stroke([[1523,1335],[1523.5,1335]],72);stroke([[2840,1356],[3010,1356]],34);
// roads: drop the grey rims at the feet of mountains, then add what labels hide and the faint tracks
{const near=box(G,3,nx,ny);const town=(x,y)=>x>1000&&x<2420&&y>880&&y<1960;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(R[k]&&near[k]>.02&&!town(i*4,j*4)){R[k]=0;}}
 for(const px of comps(R,nx,ny).out)if(px.length<130)for(const p of px)R[p]=0;
 for(const [x0,y0,x1,y1] of [[0,560,320,1000],[380,440,930,640],[1360,80,1500,520],[1630,40,1830,170]])for(let j=y0>>2;j<y1>>2;j++)for(let i=x0>>2;i<x1>>2;i++)R[j*nx+i]=0;}
stroke([[1885,560],[1800,630],[1745,740],[1690,860],[1640,910]],15);stroke([[2280,1500],[2420,1510],[2650,1548],[2820,1560]],12);
stroke([[2752,560],[2750,700],[2740,900]],18);stroke([[2890,0],[2885,120],[2830,220],[2760,330]],12);stroke([[2760,350],[2900,380],[3080,405],[3309,418]],6);
stroke([[2480,1740],[2485,1900],[2510,2010],[2590,2080],[2640,2110]],5);stroke([[2440,1940],[2360,2020],[2330,2080],[2420,2160],[2520,2160],[2600,2080],[2580,1960]],5);
stroke([[1700,1890],[1690,1990],[1650,2060]],6);stroke([[1210,1960],[1205,2140]],8);stroke([[0,1210],[300,1200],[800,1210]],6);stroke([[600,1108],[870,1140],[1100,1160]],6);
stroke([[723,1955],[528,2080],[418,2200],[318,2374]],6);stroke([[880,1800],[760,1930]],7);
const hit=(x,y,r,list)=>list.some(o=>Math.hypot(o.cx-x,o.cy-y)<(Math.max(o.w,o.h)/2+r));
const cell=(m,x,y)=>m[Math.max(0,Math.min(ny-1,y>>2))*nx+Math.max(0,Math.min(nx-1,x>>2))];
// awnings are the blue edges of roofs; too small to stand alone
let its=items.filter(o=>o.k!=='a'&&!(Math.hypot(o.cx-KX,o.cy-KY)<62));
// overlapping pairs: keep the larger
its.sort((a,b)=>b.w*b.h-a.w*a.h);const kept=[];for(const o of its){const clash=kept.some(k=>{const d=Math.hypot(k.cx-o.cx,k.cy-o.cy);return d<.42*(Math.min(k.w,k.h)+Math.min(o.w,o.h))/1.0*(o.k==='p'?1.02:.9);});if(!clash)kept.push(o);}its=kept;
const NAMED={khadija:[1858,1525],birthplace:[1774,1710],'abu-bakr':[943,1257],umar:[1180,958],zayd:[1474,918],muti:[1666,678],ubayy:[1313,1176],hakim:[1374,1128],zubayr:[1392,1150],khalid:[1494,1160],amr:[1560,1153],bakhtari:[1514,1216],'umm-hani':[1433,1306],judan:[1243,1427],'abu-al-as':[986,1615],'khalid-as':[1030,1748],'hisham-as':[1100,1798],walid:[1091,1908],zuhayr:[1180,1758],'abu-jahl':[1200,1648],arqam:[1408,1555],jubayr:[1573,1445],'abbas-market':[1640,1472],nadwa:[1598,1280],awf:[1655,1423],utba:[1863,1417],'abu-sufyan':[1938,1460],'abu-talib':[1740,1707],abbas:[1826,1747],muqawwim:[1930,1772],'abu-lahab':[1814,1530],hakam:[2003,1527],uqba:[2070,1585],jahsh:[2225,1572],azlam:[678,1045]};
const lost=[];for(const [id,[x,y]] of Object.entries(NAMED)){let b=null,bd=1e9;for(const o of its){if(o.k==='t'||o.k==='u'||o.id)continue;const d=Math.hypot(o.cx-x,o.cy-y);if(d<bd){bd=d;b=o;}}if(b&&bd<17){b.id=id;b.k='h';}else{lost.push([id,bd.toFixed(0)]);const nb=its.filter(o=>o.k==='h').sort((p,q)=>Math.hypot(p.cx-x,p.cy-y)-Math.hypot(q.cx-x,q.cy-y))[0];const o={k:'h',cx:x,cy:y,w:id==='abu-bakr'?28:21,h:id==='abu-bakr'?26:19,ang:id==='abu-bakr'?0:nb.ang,id};its=its.filter(p=>Math.hypot(p.cx-x,p.cy-y)>14);its.push(o);}}
// what the labels hide
const hide=[[868,1152,1144,1198],[1300,1010,1364,1064],[1165,1145,1225,1205],[1671,1212,1895,1266],[2062,1158,2268,1207],[1234,1333,1440,1385],[1640,1325,1710,1390],[1720,1345,1762,1385],[1812,1322,1888,1386],[1430,1415,1510,1484],[1600,1510,1640,1555],[1650,1500,1728,1570],[1697,1602,2142,1655],[2050,1332,2145,1380],[2281,1489,2345,1598]];
let filled=0;for(const [a,b,c,d] of hide)for(let y=b+8;y<=d-2;y+=27)for(let x=a+10;x<=c-6;x+=26){const X=x+(rnd()-.5)*8,Y=y+(rnd()-.5)*8;if(cell(G,X,Y)||cell(R,X,Y)||cell(R,X+9,Y)||cell(R,X-9,Y)||cell(R,X,Y+9)||cell(R,X,Y-9)||hit(X,Y,11,its))continue;const nb=its.slice().sort((p,q)=>Math.hypot(p.cx-X,p.cy-Y)-Math.hypot(q.cx-X,q.cy-Y))[(rnd()*4)|0];its.push({k:nb.k==='u'||nb.k==='t'?'h':nb.k,cx:X,cy:Y,w:Math.min(24,Math.max(15,nb.w*(.85+rnd()*.3))),h:Math.min(22,Math.max(14,nb.h*(.85+rnd()*.3))),ang:nb.ang+(rnd()-.5)*.2,fill2:1});filled++;}
// the row of huts by the gorge in the east
for(let i=0;i<4;i++)its.push({k:'h',cx:2672+i*20,cy:2164+i*8,w:17,h:19,ang:.38});
its=its.filter(o=>o.id||!(cell(G,o.cx,o.cy)));
{const solid=its.filter(o=>o.k!=='p');const dn=box(D,4,nx,ny);its=its.filter(o=>{if(o.id)return true;const {cx:x,cy:y}=o;if(!o.fill2&&(o.k==='p'||o.k==='u')&&[...hide,[1430,1325,1478,1390]].some(([a,b,c,d])=>x>a-4&&x<c+4&&y>b-4&&y<d+4))return false;const tent=o.k==='t'||o.k==='u';
 if(x<700&&y>1950)return false;if(tent&&(x<330||(x>2760&&y>1300)||(x>2900&&y<520)))return false;if(tent&&Math.max(o.w,o.h)>34)return false;if(tent&&x<1000&&y<1050&&y>1015&&x<390)return false;
 if(o.k==='p'){if(Math.max(o.w,o.h)>31)return false;if(cell(dn,x,y)>.55)return false;if(x>2620||y<560)return false;const n=solid.filter(k=>Math.hypot(k.cx-x,k.cy-y)<52).length;if(n<2)return false;}
 return true;});}
console.log('named without a drawn house:',lost.map(l=>l.join(' ')).join(', '),'filled',filled,'items',its.length);
// yard walls
const LN=new Uint8Array(fs.readFileSync('lines.bin'));const walls=[];
{ // thinning
 const I=LN.slice();let ch=true;while(ch){ch=false;for(let st=0;st<2;st++){const del=[];for(let p=W+1;p<N-W-1;p++){if(!I[p])continue;const n=[I[p-W],I[p-W+1],I[p+1],I[p+W+1],I[p+W],I[p+W-1],I[p-1],I[p-W-1]];const b=n.reduce((a,v)=>a+v,0);if(b<2||b>6)continue;let a=0;for(let k=0;k<8;k++)if(!n[k]&&n[(k+1)%8])a++;if(a!==1)continue;if(st===0?(n[0]*n[2]*n[4]||n[2]*n[4]*n[6]):(n[0]*n[2]*n[6]||n[0]*n[4]*n[6]))continue;del.push(p);}for(const p of del){I[p]=0;ch=true;}}}
 const nb=(p)=>[p-W-1,p-W,p-W+1,p-1,p+1,p+W-1,p+W,p+W+1].filter(q=>I[q]);
 // longest path in each piece
 for(const px of comps(I).out){if(px.length<12)continue;const far=(s)=>{const prev=new Map([[s,-1]]);const q=[s];let last=s;for(let h=0;h<q.length;h++){last=q[h];for(const n of nb(q[h]))if(!prev.has(n)){prev.set(n,q[h]);q.push(n);}}const path=[];for(let c=last;c!==-1;c=prev.get(c))path.push(c);return path;};const a=far(px[0]);const path=far(a[0]).map(p=>[p%W,(p/W)|0]);walls.push(path);}
}
const dp=(P,e)=>{if(P.length<3)return P;const [a,b]=[P[0],P[P.length-1]];let m=0,mi=0;for(let i=1;i<P.length-1;i++){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);const d=l<1e-6?Math.hypot(P[i][0]-a[0],P[i][1]-a[1]):Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/l;if(d>m){m=d;mi=i;}}return m<=e?[a,b]:dp(P.slice(0,mi+1),e).slice(0,-1).concat(dp(P.slice(mi),e));};
const dampN=box(D,3,nx,ny);
const W2=[],cem=[];for(const p of walls){const mid=p[p.length>>1];const [x,y]=mid;const len=p.length;let dm=0;for(const q of p)dm+=cell(dampN,q[0],q[1])>.2?1:0;if(dm/len>.3)continue;
 if(x>2700&&x<3200&&y>1000&&y<1540&&len>30){cem.push(dp(p,1.3));continue;}
 if(!(x>1030&&x<2620&&y>880&&y<2010)||len<24)continue;if(x>2300&&y>1880)continue;if(x>2360&&y<1700)continue;W2.push(dp(p,1.4));}
console.log('walls',W2.length,'cemetery',cem.length,JSON.stringify(cem));
// ---- write
{const inv=R.map((v,k)=>v||G[k]?0:1);for(const px of comps(inv,nx,ny,false).out)if(px.length<26)for(const p of px)if(!G[p])R[p]=1;}
const wx=(px,py)=>[(py-KY)*SC,-(px-KX)*SC];const r1=(v)=>Math.round(v*10)/10;
const out=its.map(o=>{const [x,z]=wx(o.cx,o.cy);return {...o,x:r1(x),z:r1(z)};}).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
fs.writeFileSync('final.json',JSON.stringify({items:out,walls:W2,cem,trees}));fs.writeFileSync('road2.bin',R);
const mark=new Uint8Array(N);for(const it of its){const c=Math.cos(it.ang),s=Math.sin(it.ang);const Rr=Math.ceil(Math.hypot(it.w,it.h)/2)+1;for(let j=-Rr;j<=Rr;j++)for(let i=-Rr;i<=Rr;i++){let u=i*c+j*s,v=-i*s+j*c;let ins=(it.k==='r'||it.k==='p')?Math.hypot(u/(it.w/2),v/(it.h/2))<1:Math.abs(u)<it.w/2&&Math.abs(v)<it.h/2;if(ins&&it.notch){const [cn,a,b]=it.notch;const U=cn&1?-u:u,V=cn&2?-v:v;if(U<-it.w/2+a*it.w/10&&V<-it.h/2+b*it.h/10)ins=false;}if(ins){const x=Math.round(it.cx+i),y=Math.round(it.cy+j);if(x>=0&&y>=0&&x<W&&y<H)mark[y*W+x]=it.id?8:({h:1,r:2,t:4,u:5,p:6})[it.k];}}}
for(const w of [...W2,...cem])for(let k=0;k<w.length-1;k++){const [a,b]=[w[k],w[k+1]];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let t=0;t<=n;t++){const x=Math.round(a[0]+(b[0]-a[0])*t/n),y=Math.round(a[1]+(b[1]-a[1])*t/n);for(let j=0;j<2;j++)for(let i=0;i<2;i++)mark[Math.min(H-1,y+j)*W+Math.min(W-1,x+i)]=7;}}
for(const [x,y] of trees)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(x+i>=0&&y+j>=0&&x+i<W&&y+j<H)mark[(y+j)*W+x+i]=9;
import {png} from './img.mjs';const o=new Uint8Array(N*3);const col=[null,[96,72,50],[130,92,55],0,[35,50,90],[60,130,170],[235,235,225],[170,30,20],[230,120,0],[20,120,40]];
for(let i=0;i<N;i++){const k=Math.min(ny-1,(i/W|0)>>2)*nx+Math.min(nx-1,(i%W)>>2);const c=mark[i]?col[mark[i]]:G[k]?[120,120,120]:R[k]?[205,195,165]:D[k]?[215,215,200]:[240,225,190];o[i*3]=c[0];o[i*3+1]=c[1];o[i*3+2]=c[2];}
png('k6.png',W,H,o);

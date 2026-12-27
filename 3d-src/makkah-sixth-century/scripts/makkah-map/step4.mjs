import fs from 'node:fs'; import {rgb,W,H,N,comps,box,thr,show} from './lib.mjs';
const C=4,nx=Math.floor(W/C),ny=Math.floor(H/C); const G=new Uint8Array(fs.readFileSync('rock2.bin'));const KIND=new Uint8Array(fs.readFileSync('kind.bin'));
const rockAt=(x,y)=>G[Math.min(ny-1,y>>2)*nx+Math.min(nx-1,x>>2)];
const badge=[[1300,1010,1364,1064],[1160,1140,1230,1206],[1812,1322,1888,1386],[1640,1325,1712,1390],[1430,1415,1510,1484],[1650,1500,1728,1570],[1885,1492,1965,1556],[1220,1340,1440,1390],[1840,1200,1900,1262],[1490,1700,1620,1860]];
const inB=(x,y)=>badge.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
function dist(mask){const D=new Float32Array(N);const INF=1e6;for(let i=0;i<N;i++)D[i]=mask[i]?INF:0;const s=Math.SQRT2;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!D[i])continue;let v=D[i];if(x)v=Math.min(v,D[i-1]+1);if(y){v=Math.min(v,D[i-W]+1);if(x)v=Math.min(v,D[i-W-1]+s);if(x<W-1)v=Math.min(v,D[i-W+1]+s);}D[i]=v;}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!D[i])continue;let v=D[i];if(x<W-1)v=Math.min(v,D[i+1]+1);if(y<H-1){v=Math.min(v,D[i+W]+1);if(x)v=Math.min(v,D[i+W-1]+s);if(x<W-1)v=Math.min(v,D[i+W+1]+s);}D[i]=v;}return D;}
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}for(const p of P.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}lo.pop();up.pop();return lo.concat(up);}
function rectOf(px){const pts=[];for(const p of px){const x=p%W,y=(p/W)|0;pts.push([x,y],[x+1,y],[x,y+1],[x+1,y+1]);}const h=hull(pts);let best=null;for(let i=0;i<h.length;i++){const [ax,ay]=h[i],[bx,by]=h[(i+1)%h.length];const l=Math.hypot(bx-ax,by-ay);if(l<.5)continue;const ux=(bx-ax)/l,uy=(by-ay)/l;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,y] of h){const u=x*ux+y*uy,v=-x*uy+y*ux;a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v);}const ar=(b-a)*(d-c);if(!best||ar<best.ar)best={ar,cx:(a+b)/2*ux-(c+d)/2*uy,cy:(a+b)/2*uy+(c+d)/2*ux,w:b-a,h:d-c,ang:Math.atan2(uy,ux)};}
 let ha=0;for(let i=0;i<h.length;i++){const [ax,ay]=h[i],[bx,by]=h[(i+1)%h.length];ha+=ax*by-bx*ay;}best.hull=Math.abs(ha)/2;best.n=px.length;return best;}
// split touching houses: grow basins from the deepest points of the distance map
function split(mask,minPeak,merge){const D=dist(mask);const {out}=comps(mask,W,H,false);const res=[];const lab=new Int32Array(N);let id=0;
 for(const px of out){if(px.length<45)continue;const order=px.slice().sort((a,b)=>D[b]-D[a]);const par=[],peak=[];const find=(a)=>{while(par[a]!==a)a=par[a];return a;};const local=new Map();
  for(const p of order){let ns=[];for(const o of [-1,1,-W,W,-W-1,-W+1,W-1,W+1]){const q=p+o;if(q<0||q>=N||!mask[q])continue;const l=local.get(q);if(l!==undefined)ns.push(find(l));}ns=[...new Set(ns)];
   if(!ns.length){par.push(par.length);peak.push(D[p]);local.set(p,par.length-1);continue;}
   ns.sort((a,b)=>peak[b]-peak[a]);const m=ns[0];for(const o of ns.slice(1)){if(peak[o]-D[p]<merge*peak[o]){par[o]=m;}}local.set(p,m);}
  const g=new Map();for(const [p,l] of local){const r=find(l);if(!g.has(r))g.set(r,[]);g.get(r).push(p);}for(const [r,list] of g)if(peak[r]>=minPeak&&list.length>=45){id++;for(const p of list)lab[p]=id;res.push(list);}}
 return res;}
const kinds={};
const er=(m,t=.99,r=1)=>thr(box(m,r),t);
// brown roofs
let br=new Uint8Array(N),tn=new Uint8Array(N),pl=new Uint8Array(N),tr=new Uint8Array(N);
for(let i=0;i<N;i++){const x=i%W,y=(i/W)|0;if(inB(x,y))continue;if(KIND[i]===1)br[i]=1;else if(KIND[i]===2)tn[i]=1;else if(KIND[i]===5)tr[i]=1;}
const wh=new Uint8Array(N);for(let i=0;i<N;i++){const r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2];if(Math.min(r,g,b)>243&&Math.max(r,g,b)-Math.min(r,g,b)<9)wh[i]=1;}
const wg=box(wh,3);const BX=JSON.parse(fs.readFileSync('boxes.json'));const inBox=new Uint8Array(N);for(const [a,b,c2,d,n] of BX){if(n/((c2-a+1)*(d-b+1))<.5)continue;for(let y=Math.max(0,b-9);y<=Math.min(H-1,d+9);y++)for(let x=Math.max(0,a-9);x<=Math.min(W-1,c2+9);x++)inBox[y*W+x]=1;}
for(let i=0;i<N;i++){const x=i%W,y=(i/W)|0;if(inB(x,y)||inBox[i]||rockAt(x,y)||wg[i]>.35||KIND[i]===1||KIND[i]===2)continue;const r=rgb[i*3],b=rgb[i*3+2],l=(r+rgb[i*3+1]+b)/3;if(l>158&&r-b<25)pl[i]=1;}
const blot=box(new Uint8Array(N).map((_,i)=>KIND[i]===3||KIND[i]===2?1:0),26);
br=thr(box(br,1),.45);br=er(br,.99);
const items=[];
for(const px of split(br,2.6,.22)){const r=rectOf(px);if(r.w<6||r.h<5||px.length<55)continue;const fill=px.length/r.ar,sol=px.length/r.hull;
 // near rock edges the dark rim is not a house
 let nr=0,el=Math.max(r.w,r.h)/Math.min(r.w,r.h);for(const p of px){const x=p%W,y=(p/W)|0;if(rockAt(Math.min(W-1,x+5),y)||rockAt(Math.max(0,x-5),y)||rockAt(x,Math.min(H-1,y+5))||rockAt(x,Math.max(0,y-5)))nr++;}
 if(nr/px.length>.6&&(el>2.2||r.n<140))continue;if(el>4.6)continue;
 r.w+=2;r.h+=2;const e4=Math.PI/4;const round=el<1.5&&fill<.805&&sol>.86&&px.length>90;
 let notch=null;if(!round&&fill<.86){const c=Math.cos(r.ang),q=Math.sin(r.ang),nu=10,nv=10;const g=new Float32Array(100),t=new Float32Array(100);const w0=r.w-2,h0=r.h-2;for(const p of px){const dx=p%W+.5-r.cx,dy=((p/W)|0)+.5-r.cy;const u=dx*c+dy*q,v=-dx*q+dy*c;const i=Math.max(0,Math.min(9,Math.floor((u/w0+.5)*10))),j=Math.max(0,Math.min(9,Math.floor((v/h0+.5)*10)));g[j*10+i]++;}const full=w0*h0/100;for(let i=0;i<100;i++)t[i]=Math.min(1,g[i]/full);
  let best=0;for(let cn=0;cn<4;cn++)for(let a=3;a<=7;a++)for(let b=3;b<=7;b++){let gain=0;for(let j=0;j<b;j++)for(let i=0;i<a;i++){const I=cn&1?9-i:i,J=cn&2?9-j:j;gain+=.5-t[J*10+I];}if(gain>best+.3){best=gain;notch=[cn,a,b];}}if(best<4)notch=null;}
 const fr=[];{const c=Math.cos(r.ang),q=Math.sin(r.ang);let wt=0,nn=0;for(let a=0;a<4;a++)for(let b=-4;b<=4;b++){const hu=(r.w/2+3.5),hv=(r.h/2+3.5);const u=a===0?hu:a===1?-hu:b/4*hu*.8,v=a===2?hv:a===3?-hv:b/4*hv*.8;const x=Math.round(r.cx+u*c-v*q),y=Math.round(r.cy+u*q+v*c);if(x<0||y<0||x>=W||y>=H)continue;let mx=0;for(let k=-1;k<=1;k++)for(let l=-1;l<=1;l++){const i=((Math.min(H-1,Math.max(0,y+k)))*W+Math.min(W-1,Math.max(0,x+l)))*3;mx=Math.max(mx,Math.min(rgb[i],rgb[i+1],rgb[i+2]));}nn++;if(mx>222)wt++;}fr.push(wt/nn);}
 items.push({k:round?'r':'h',...r,fill,sol,notch,fr:fr[0]});}
const nb=items.length;
// tents
const occ=new Uint8Array(N);for(let i=0;i<N;i++)if(br[i])occ[i]=1;const nearB=box(occ,4);
let t2=thr(box(tn,1),.5);
for(const px of split(t2,2.2,.3)){const r=rectOf(px);if(px.length<40||px.length>900||r.w<6||r.h<5)continue;let t=0,b=0;for(const p of px){if(nearB[p]>.12)t++;b+=blot[p];}b/=px.length;const el=Math.max(r.w,r.h)/Math.min(r.w,r.h);if(el>3.2||px.length/r.hull<.6)continue;
 let nr=0;for(const p of px){const x=p%W,y=(p/W)|0;if(rockAt(Math.min(W-1,x+6),y)||rockAt(Math.max(0,x-6),y)||rockAt(x,Math.min(H-1,y+6))||rockAt(x,Math.max(0,y-6)))nr++;}if(nr/px.length>.3)continue;
 let dark=0;for(const p of px)dark+=(rgb[p*3]+rgb[p*3+1]+rgb[p*3+2])/3;dark/=px.length;if(b>.42&&dark>125)continue;
 items.push({k:t/px.length>.35?'a':dark<112?'t':'u',...r,b,dark});}
const nt=items.length-nb;
// pale round houses
let p2=thr(box(pl,1),.5);
for(const px of split(p2,2.6,.3)){const r=rectOf(px);const el=Math.max(r.w,r.h)/Math.min(r.w,r.h);if(px.length<70||px.length>1100||el>2.2||px.length/r.hull<.66)continue;let b=0;for(const p of px)b+=blot[p];if(b/px.length>.5)continue;let w=0,lm=0;for(const p of px){const q=p*3;const l=(rgb[q]+rgb[q+1]+rgb[q+2])/3;lm+=l;if(l>246)w++;}lm/=px.length;if(w/px.length>.5)continue;
 r.w+=2;r.h+=2;items.push({k:'p',...r,lm});}
const np=items.length-nb-nt;
// trees
const occ2=new Uint8Array(N);for(let i=0;i<N;i++)if(br[i]||tn[i]||pl[i])occ2[i]=1;const nearO=box(occ2,5);const trees=[];for(const px of comps(tr).out){if(px.length<9)continue;let sx=0,sy=0;for(const p of px){sx+=p%W;sy+=(p/W)|0;}const x=sx/px.length,y=sy/px.length;let nr=0;for(let a=0;a<8;a++)if(rockAt(Math.max(0,Math.min(W-1,(x+Math.cos(a*.785)*7)|0)),Math.max(0,Math.min(H-1,(y+Math.sin(a*.785)*7)|0))))nr++;let ho=0;for(const p of px)ho+=nearO[p];ho/=px.length;let gr=0;for(const p of px)gr+=rgb[p*3+1]-(rgb[p*3]+rgb[p*3+2])/2;gr/=px.length;if((nr===0&&ho<.1&&px.length>=12)||(px.length>50&&gr>9&&nr<5&&ho<.2))trees.push([x|0,y|0,px.length,nr]);}
console.log({brown:nb,tents:nt,pale:np,trees:trees.length},items.reduce((a,b)=>(a[b.k]=(a[b.k]||0)+1,a),{}));
fs.writeFileSync('items.json',JSON.stringify(items));fs.writeFileSync('trees.json',JSON.stringify(trees));
// overlay
const mark=new Uint8Array(N);const col={h:1,r:2,l:3,t:4,u:4,a:5,p:6};for(const it of items){const c=Math.cos(it.ang),s=Math.sin(it.ang);const R=Math.ceil(Math.hypot(it.w,it.h)/2)+1;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const u=i*c+j*s,v=-i*s+j*c;const du=Math.abs(u)-it.w/2,dv=Math.abs(v)-it.h/2;const e=(it.k==='r'||it.k==='p')?(Math.abs(Math.hypot(u/(it.w/2),v/(it.h/2))-1)<.12):(Math.max(du,dv)<=0&&Math.max(du,dv)>-1.6);if(e){const x=Math.round(it.cx+i),y=Math.round(it.cy+j);if(x>=0&&y>=0&&x<W&&y<H)mark[y*W+x]=col[it.k];}}}
for(const [x,y] of trees)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(x+i>=0&&y+j>=0&&x+i<W&&y+j<H)mark[(y+j)*W+x+i]=7;
show('k4.png',(p)=>[null,[255,0,0],[255,140,0],[255,255,0],[0,60,255],[0,220,255],[255,0,255],[0,200,0]][mark[p]]??null,1);


import fs from 'node:fs'; import {rgb,W,H,N,comps,box,thr,show} from './lib.mjs';
const C=4,nx=Math.floor(W/C),ny=Math.floor(H/C),M=nx*ny; const G=new Uint8Array(fs.readFileSync('rock.bin'));
const set=(f,v)=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(f(i*C+2,j*C+2))G[j*nx+i]=v;};
const rect=(a,b,c,d)=>(x,y)=>x>=a&&x<=c&&y>=b&&y<=d;
const ell=(cx,cy,rx,ry)=>(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
const along=(pts,r)=>(x,y)=>{for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1];const t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));if(Math.hypot(x-ax-(bx-ax)*t,y-ay-(by-ay)*t)<r)return true;}return false;};
for(const r of [[1300,1010,1364,1064],[1160,1140,1230,1206],[1640,640,1742,884],[1655,1195,1895,1275],[1636,1325,1775,1398],[1812,1322,1888,1386],[1430,1415,1510,1484],[1650,1500,1728,1570],[1885,1492,1965,1556],[1680,1586,2145,1664],[2674,540,2784,900]])set(rect(...r),0);
set(along([[1742,640],[1720,760],[1700,880]],26),0);
set(ell(1348,1512,52,50),1);set(ell(1960,1362,46,46),1);set(ell(1228,1708,56,38),1);set(ell(2366,1768,26,22),1);
set(along([[723,1955],[528,2080],[418,2200],[318,2374]],12),0);
set(along([[2688,2128],[2848,2190],[3008,2268],[3148,2318],[3310,2322]],10),0);
// drop specks of rock, fill small holes
let c=comps(G,nx,ny);for(const px of c.out)if(px.length<60)for(const p of px)G[p]=0;
const inv=G.map(v=>1-v);c=comps(inv,nx,ny,false);for(const px of c.out)if(px.length<140)for(const p of px)G[p]=1;
fs.writeFileSync('rock2.bin',G);
const rockAt=(x,y)=>G[Math.min(ny-1,y>>2)*nx+Math.min(nx-1,x>>2)];
// distance (px) to rock, coarse
const hid=new Uint8Array(fs.readFileSync('hid.bin'));
const boxes=JSON.parse(fs.readFileSync('boxes.json'));
const inBox=new Uint8Array(N);for(const [a,b,c2,d,n] of boxes){if(n/((c2-a+1)*(d-b+1))<.5)continue;for(let y=Math.max(0,b-9);y<=Math.min(H-1,d+9);y++)for(let x=Math.max(0,a-9);x<=Math.min(W-1,c2+9);x++)inBox[y*W+x]=1;}
// slanted labels: whitish pixels grown
const wh=new Uint8Array(N);for(let i=0;i<N;i++){const r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2];if(Math.min(r,g,b)>243&&Math.max(r,g,b)-Math.min(r,g,b)<9)wh[i]=1;}
const wg=box(wh,3);
const KIND=new Uint8Array(N); // 1 brown roof, 2 tent, 3 pale round house, 4 thin line, 5 tree
for(let i=0;i<N;i++){const x=i%W,y=(i/W)|0;if(inBox[i]||rockAt(x,y))continue;const r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2];const l=(r+g+b)/3,w=r-b;
 if(wg[i]>.55)continue;
 if(g>r+3&&g>b+6&&l<150)KIND[i]=5;
 else if(b>r+6&&l<200)KIND[i]=2;
 else if(l<140&&w>=8)KIND[i]=1;
 else if(l<115)KIND[i]=2;
 else if(l>175&&w<21)KIND[i]=3;
}
fs.writeFileSync('kind.bin',KIND);
show('k3.png',(p)=>[null,[255,0,0],[0,0,255],[255,0,255],null,[0,255,0]][KIND[p]]??(rockAt(p%W,(p/W)|0)?[90,90,90]:null),1);

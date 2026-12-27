import fs from 'node:fs'; import {rgb,W,H,N,comps,box,thr,show} from './lib.mjs';
const C=4,nx=Math.floor(W/C),ny=Math.floor(H/C),M=nx*ny; const G=new Uint8Array(fs.readFileSync('rock2.bin'));const KIND=new Uint8Array(fs.readFileSync('kind.bin'));
const boxes=JSON.parse(fs.readFileSync('boxes.json'));
const cov=new Uint8Array(N);for(const [a,b,c,d,n] of boxes)for(let y=Math.max(0,b-10);y<=Math.min(H-1,d+10);y++)for(let x=Math.max(0,a-10);x<=Math.min(W-1,c+10);x++)cov[y*W+x]=1;
const rk=thr(box(G,1,nx,ny),.01);const rockN=(i)=>rk[Math.min(ny-1,(i/W|0)>>2)*nx+Math.min(nx-1,(i%W)>>2)];
const wh=new Uint8Array(N);const L=new Float32Array(N);for(let i=0;i<N;i++){const r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2];L[i]=(r+g+b)/3;if(Math.min(r,g,b)>241&&Math.max(r,g,b)-Math.min(r,g,b)<9)wh[i]=1;}
const wn=box(wh,4);
const ho=new Uint8Array(N);for(let i=0;i<N;i++)if(KIND[i]&&KIND[i]!==5)ho[i]=1;
// houses only: thick marks; the thin dark lines are kept for the walls
const core=thr(box(ho,2),.75);const hn=box(core,6);
const ok=new Uint8Array(N);for(let i=0;i<N;i++)ok[i]=(!cov[i]&&!rockN(i)&&hn[i]===0&&wn[i]<.05)?1:0;
// mean brightness of open ground nearby
const S=new Float32Array(N);for(let i=0;i<N;i++)S[i]=ok[i]?L[i]:0;
const bs=box(S,9),bo=box(ok,9);
const ln=new Uint8Array(N);for(let i=0;i<N;i++)if(ok[i]&&bo[i]>.2&&L[i]<bs[i]/bo[i]-15)ln[i]=1;
const {out}=comps(ln);const LN=new Uint8Array(N);let n=0;for(const px of out){if(px.length<34)continue;let a=1e9,b=0,c=1e9,d=0;for(const p of px){const x=p%W,y=(p/W)|0;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}const ext=Math.hypot(b-a,d-c);if(ext<18||px.length/ext>5.5)continue;n++;for(const p of px)LN[p]=1;}
fs.writeFileSync('lines.bin',LN);
// roads: ground that is greyer than the sand, but not damp
const sm=(f,r)=>{const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=ok[i]?f(i):0;const a=box(o,r),b=box(ok,r);const q=new Float32Array(M);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=(j*4+2)*W+i*4+2;q[j*nx+i]=b[p]>.12?a[p]/b[p]:-1;}return q;};
const l=sm((i)=>L[i],4),w=sm((i)=>rgb[i*3]-rgb[i*3+2],4);
const T=new Uint8Array(M);for(let k=0;k<M;k++){if(l[k]<0||G[k])continue;T[k]=w[k]<30?2:(l[k]<213&&w[k]<50)?1:0;}
let R=T.map(v=>v===1?1:0);R=thr(box(R,1,nx,ny),.5);const cc=comps(R,nx,ny).out;const R2=new Uint8Array(M);for(const px of cc)if(px.length>90)for(const p of px)R2[p]=1;
fs.writeFileSync('road.bin',R2);fs.writeFileSync('damp.bin',T.map(v=>v===2?1:0));
console.log('lines',n);
show('k5.png',(p)=>{if(LN[p])return [255,0,0];const k=Math.min(ny-1,(p/W|0)>>2)*nx+Math.min(nx-1,(p%W)>>2);return R2[k]?[0,120,255]:T[k]===2?[0,200,0]:null;},1);

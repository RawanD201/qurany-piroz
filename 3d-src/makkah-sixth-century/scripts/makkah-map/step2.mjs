import fs from 'node:fs'; import {rgb,W,H,N,comps,box,thr,show} from './lib.mjs';
import {png} from './img.mjs';
const C=4,nx=Math.floor(W/C),ny=Math.floor(H/C),M=nx*ny;
const boxes=JSON.parse(fs.readFileSync('boxes.json'));
// hidden cells: label boxes and leader lines
const hid=new Uint8Array(M);
for(const [a,b,c,d] of boxes){const rot=(c-a)*(d-b)>0&&boxes.length;for(let y=Math.max(0,b-6);y<=Math.min(H-1,d+6);y+=2)for(let x=Math.max(0,a-6);x<=Math.min(W-1,c+6);x+=2){const i=Math.min(nx-1,x>>2),j=Math.min(ny-1,y>>2);hid[j*nx+i]=1;}}
const lum=new Float32Array(M),warm=new Float32Array(M),sd=new Float32Array(M),white=new Float32Array(M);
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let l=0,l2=0,w=0,v=0;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const p=((j*C+y)*W+i*C+x)*3;const m=(rgb[p]+rgb[p+1]+rgb[p+2])/3;l+=m;l2+=m*m;w+=rgb[p]-rgb[p+2];if(Math.min(rgb[p],rgb[p+1],rgb[p+2])>238&&Math.abs(rgb[p]-rgb[p+2])<12)v++;}const k=j*nx+i;lum[k]=l/16;warm[k]=w/16;sd[k]=Math.sqrt(Math.max(0,l2/16-(l/16)**2));white[k]=v/16;if(white[k]>.3)hid[k]=1;}
// slanted labels: only their own whitish pixels are hidden, not the whole box -> handled by white; keep the box too
let R=new Uint8Array(M);for(let k=0;k<M;k++)R[k]=warm[k]<27?1:0;
// close small gaps, then open away houses
const maj=(m,r,t)=>thr(box(m,r,nx,ny),t);
let A=maj(R,3,.6); // 7x7 majority: removes houses (≈6 cells) unless packed
A=maj(A,4,.5);
const cc=comps(A,nx,ny);
// statistics by component: rock is rough and has dark clefts, damp ground is smooth and pale
const keep=new Uint8Array(M);const rows=[];
for(const px of cc.out){let s=0,l=0,dk=0,n=0,sx=0,sy=0;for(const p of px){if(hid[p])continue;s+=sd[p];l+=lum[p];if(lum[p]<90)dk++;n++;sx+=p%nx;sy+=(p/nx)|0;}const sdm=s/Math.max(1,n),lm=l/Math.max(1,n);const ok=n>60&&(sdm>11||dk/n>.12);rows.push([px.length,n,sdm.toFixed(1),lm.toFixed(0),(dk/n).toFixed(2),(sx/n*C)|0,(sy/n*C)|0,ok?'ROCK':'-']);if(ok)for(const p of px)keep[p]=1;}
rows.sort((a,b)=>b[0]-a[0]);console.log(rows.slice(0,45).map(r=>r.join('\t')).join('\n'));
// under the labels: whatever the nearest open ground is
const src=new Int32Array(M).fill(-1);const q=[];for(let k=0;k<M;k++)if(!hid[k]){src[k]=k;q.push(k);}
for(let h=0;h<q.length;h++){const p=q[h],x=p%nx,y=(p/nx)|0;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j;if(X<0||Y<0||X>=nx||Y>=ny)continue;const t=Y*nx+X;if(src[t]<0){src[t]=src[p];q.push(t);}}}
const F=new Uint8Array(M);for(let k=0;k<M;k++)F[k]=keep[src[k]];
const G=maj(F,2,.5);
fs.writeFileSync('rock.bin',G);fs.writeFileSync('hid.bin',hid);console.log(nx,ny);
show('rock.png',(p)=>{const x=p%W,y=(p/W)|0;const k=Math.min(ny-1,y>>2)*nx+Math.min(nx-1,x>>2);return G[k]?[255,0,0]:hid[k]?[0,0,255]:null;},2);

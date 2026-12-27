import fs from 'node:fs'; import {rgb,W,H,N,comps,box,thr,show} from './lib.mjs';
// labels
const white=new Uint8Array(N),badge=new Uint8Array(N);
for(let i=0;i<N;i++){const r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2];const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mn>232&&mx-mn<16)white[i]=1;
 if((b>200&&r<70&&g<70)||(r>120&&r<190&&g<50&&b>200)||(g>140&&r<110&&b<120&&g-r>50)||(r>225&&g>120&&g<200&&b<110))badge[i]=1;}
const f=box(white,9),g=box(badge,6);
let L=new Uint8Array(N);for(let i=0;i<N;i++)L[i]=(f[i]>.5||g[i]>.5)?1:0;
// label boxes: components big enough, filled to their extent of whitish pixels
const c=comps(L);const boxes=[];
for(const px of c.out){if(px.length<700)continue;let a=1e9,b=0,e=1e9,h=0;for(const p of px){const x=p%W,y=(p/W)|0;a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);h=Math.max(h,y);}boxes.push([a,e,b,h,px.length]);}
fs.writeFileSync('boxes.json',JSON.stringify(boxes));console.log(boxes.length);
for(const b of boxes)console.log(b.join(' '),(b[4]/((b[2]-b[0]+1)*(b[3]-b[1]+1))).toFixed(2));

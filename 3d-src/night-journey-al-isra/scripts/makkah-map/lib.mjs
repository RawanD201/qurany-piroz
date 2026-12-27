import {bmp,png} from './img.mjs';
export const X0=1012,Y0=30,W=3310,H=2374;
const {w,d}=bmp('mecca.bmp');
export const rgb=new Uint8Array(W*H*3);
for(let y=0;y<H;y++)rgb.set(d.subarray(((Y0+y)*w+X0)*3,((Y0+y)*w+X0+W)*3),y*W*3);
export const N=W*H;
export function comps(mask,W1=W,H1=H,eight=true){const lab=new Int32Array(W1*H1);const out=[];const st=new Int32Array(W1*H1);let n=0;
 for(let s=0;s<W1*H1;s++){if(!mask[s]||lab[s])continue;n++;let top=0;st[top++]=s;lab[s]=n;const px=[];while(top){const p=st[--top];px.push(p);const x=p%W1,y=(p/W1)|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;if(!eight&&i&&j)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=W1||Y>=H1)continue;const q=Y*W1+X;if(mask[q]&&!lab[q]){lab[q]=n;st[top++]=q;}}}out.push(px);}return {lab,out};}
export function box(mask,r,W1=W,H1=H){ // share of set pixels in a (2r+1) square
 const I=new Float64Array((W1+1)*(H1+1));for(let y=0;y<H1;y++){let a=0;for(let x=0;x<W1;x++){a+=mask[y*W1+x];I[(y+1)*(W1+1)+x+1]=I[y*(W1+1)+x+1]+a;}}
 const o=new Float32Array(W1*H1);for(let y=0;y<H1;y++)for(let x=0;x<W1;x++){const a=Math.max(0,x-r),b=Math.min(W1,x+r+1),c=Math.max(0,y-r),e=Math.min(H1,y+r+1);o[y*W1+x]=(I[e*(W1+1)+b]-I[c*(W1+1)+b]-I[e*(W1+1)+a]+I[c*(W1+1)+a])/((b-a)*(e-c));}return o;}
export function thr(f,t){const o=new Uint8Array(f.length);for(let i=0;i<f.length;i++)o[i]=f[i]>t?1:0;return o;}
export function show(file,paint,scale=2){const w1=Math.floor(W/scale),h1=Math.floor(H/scale);const o=new Uint8Array(w1*h1*3);for(let y=0;y<h1;y++)for(let x=0;x<w1;x++){const p=(y*scale)*W+x*scale;const t=paint(p);const q=(y*w1+x)*3;for(let c=0;c<3;c++)o[q+c]=t?rgb[p*3+c]*.4+t[c]*.6:rgb[p*3+c];}png(file,w1,h1,o);}

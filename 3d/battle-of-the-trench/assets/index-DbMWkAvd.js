(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e,t,n,r,i,a,o,s,c,l=1e3,u=1001,d=1002,f=1003,p=1004,m=1005,h=1006,g=1007,_=1008,v=1009,y=1010,b=1011,x=1012,S=1013,C=1014,w=1015,T=1016,E=1017,D=1018,ee=1020,O=35902,k=35899,A=1021,te=1022,j=1023,ne=1026,M=1027,re=1028,ie=1029,ae=1030,oe=1031,se=1033,ce=33776,le=33777,ue=33778,N=33779,de=35840,fe=35841,pe=35842,me=35843,he=36196,ge=37492,_e=37496,ve=37488,ye=37489,be=37490,xe=37491,Se=37808,Ce=37809,we=37810,Te=37811,Ee=37812,De=37813,Oe=37814,ke=37815,Ae=37816,je=37817,Me=37818,Ne=37819,Pe=37820,P=37821,Fe=36492,Ie=36494,Le=36495,F=36283,Re=36284,I=36285,ze=36286,Be=2300,Ve=2301,He=2302,Ue=2303,We=2400,Ge=2401,Ke=2402,qe=3200,Je=`srgb`,Ye=`srgb-linear`,Xe=`linear`,Ze=`srgb`,Qe=7680,$e=35044,et=35048,tt=2e3;function nt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function rt(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function it(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function at(){let e=it(`canvas`);return e.style.display=`block`,e}var ot={};function st(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function ct(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function L(...e){e=ct(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function R(...e){e=ct(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function lt(...e){let t=e.join(` `);t in ot||(ot[t]=!0,L(...e))}function ut(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var dt={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},ft=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},pt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),mt=1234567,ht=Math.PI/180,gt=180/Math.PI;function _t(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(pt[e&255]+pt[e>>8&255]+pt[e>>16&255]+pt[e>>24&255]+`-`+pt[t&255]+pt[t>>8&255]+`-`+pt[t>>16&15|64]+pt[t>>24&255]+`-`+pt[n&63|128]+pt[n>>8&255]+`-`+pt[n>>16&255]+pt[n>>24&255]+pt[r&255]+pt[r>>8&255]+pt[r>>16&255]+pt[r>>24&255]).toLowerCase()}function z(e,t,n){return Math.max(t,Math.min(n,e))}function vt(e,t){return(e%t+t)%t}function yt(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function bt(e,t,n){return e===t?0:(n-e)/(t-e)}function xt(e,t,n){return(1-n)*e+n*t}function St(e,t,n,r){return xt(e,t,1-Math.exp(-n*r))}function Ct(e,t=1){return t-Math.abs(vt(e,t*2)-t)}function wt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Tt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function Et(e,t){return e+Math.floor(Math.random()*(t-e+1))}function Dt(e,t){return e+Math.random()*(t-e)}function Ot(e){return e*(.5-Math.random())}function kt(e){e!==void 0&&(mt=e);let t=mt+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function At(e){return e*ht}function jt(e){return e*gt}function Mt(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Nt(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Pt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Ft(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:L(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function It(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function Lt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}var Rt={DEG2RAD:ht,RAD2DEG:gt,generateUUID:_t,clamp:z,euclideanModulo:vt,mapLinear:yt,inverseLerp:bt,lerp:xt,damp:St,pingpong:Ct,smoothstep:wt,smootherstep:Tt,randInt:Et,randFloat:Dt,randFloatSpread:Ot,seededRandom:kt,degToRad:At,radToDeg:jt,isPowerOfTwo:Mt,ceilPowerOfTwo:Nt,floorPowerOfTwo:Pt,setQuaternionFromProperEuler:Ft,normalize:Lt,denormalize:It};o=Symbol.iterator;var B=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(z(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[o](){yield this.x,yield this.y}};e=B,e.prototype.isVector2=!0;var zt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:L(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(z(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};s=Symbol.iterator;var V=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Vt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Vt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this.z=z(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this.z=z(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Bt.copy(this).projectOnVector(e),this.sub(Bt)}reflect(e){return this.sub(Bt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(z(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[s](){yield this.x,yield this.y,yield this.z}};t=V,t.prototype.isVector3=!0;var Bt=new V,Vt=new zt,H=class{constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return lt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Ht.makeScale(e,t)),this}rotate(e){return lt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Ht.makeRotation(-e)),this}translate(e,t){return lt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Ht.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};n=H,n.prototype.isMatrix3=!0;var Ht=new H,Ut=new H().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wt=new H().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gt(){let e={enabled:!0,workingColorSpace:Ye,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=qt(e.r),e.g=qt(e.g),e.b=qt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Jt(e.r),e.g=Jt(e.g),e.b=Jt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Xe:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return lt(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return lt(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Ye]:{primaries:t,whitePoint:r,transfer:Xe,toXYZ:Ut,fromXYZ:Wt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Je},outputColorSpaceConfig:{drawingBufferColorSpace:Je}},[Je]:{primaries:t,whitePoint:r,transfer:Ze,toXYZ:Ut,fromXYZ:Wt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Je}}}),e}var Kt=Gt();function qt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Jt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Yt,Xt=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Yt===void 0&&(Yt=it(`canvas`)),Yt.width=e.width,Yt.height=e.height;let t=Yt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Yt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=it(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=qt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(qt(t[e]/255)*255):t[e]=qt(t[e]);return{data:t,width:e.width,height:e.height}}return L(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Zt=0,Qt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Zt++}),this.uuid=_t(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push($t(r[t].image)):e.push($t(r[t]))}else e=$t(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function $t(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Xt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(L(`Texture: Unable to serialize Texture.`),{})}var en=0,tn=new V,nn=class e extends ft{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=u,i=u,a=h,o=_,s=j,c=v,l=e.DEFAULT_ANISOTROPY,d=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:en++}),this.uuid=_t(),this.name=``,this.source=new Qt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new H,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(tn).x}get height(){return this.source.getSize(tn).y}get depth(){return this.source.getSize(tn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){L(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case l:e.x-=Math.floor(e.x);break;case u:e.x=e.x<0?0:1;break;case d:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case l:e.y-=Math.floor(e.y);break;case u:e.y=e.y<0?0:1;break;case d:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null,nn.DEFAULT_MAPPING=300,nn.DEFAULT_ANISOTROPY=1,c=Symbol.iterator;var rn=class{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this.z=z(this.z,e.z,t.z),this.w=z(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this.z=z(this.z,e,t),this.w=z(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[c](){yield this.x,yield this.y,yield this.z,yield this.w}};r=rn,r.prototype.isVector4=!0;var an=class extends ft{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:h,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new rn(0,0,e,t),this.scissorTest=!1,this.viewport=new rn(0,0,e,t),this.textures=[];let r=new nn({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:h,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Qt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},on=class extends an{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},sn=class extends nn{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=f,this.minFilter=f,this.wrapR=u,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},cn=class extends nn{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=f,this.minFilter=f,this.wrapR=u,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},ln=class e{constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/un.setFromMatrixColumn(e,0).length(),i=1/un.setFromMatrixColumn(e,1).length(),a=1/un.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(fn,e,pn)}lookAt(e,t,n){let r=this.elements;return gn.subVectors(e,t),gn.lengthSq()===0&&(gn.z=1),gn.normalize(),mn.crossVectors(n,gn),mn.lengthSq()===0&&(Math.abs(n.z)===1?gn.x+=1e-4:gn.z+=1e-4,gn.normalize(),mn.crossVectors(n,gn)),mn.normalize(),hn.crossVectors(gn,mn),r[0]=mn.x,r[4]=hn.x,r[8]=gn.x,r[1]=mn.y,r[5]=hn.y,r[9]=gn.y,r[2]=mn.z,r[6]=hn.z,r[10]=gn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],ee=r[13],O=r[2],k=r[6],A=r[10],te=r[14],j=r[3],ne=r[7],M=r[11],re=r[15];return i[0]=a*x+o*T+s*O+c*j,i[4]=a*S+o*E+s*k+c*ne,i[8]=a*C+o*D+s*A+c*M,i[12]=a*w+o*ee+s*te+c*re,i[1]=l*x+u*T+d*O+f*j,i[5]=l*S+u*E+d*k+f*ne,i[9]=l*C+u*D+d*A+f*M,i[13]=l*w+u*ee+d*te+f*re,i[2]=p*x+m*T+h*O+g*j,i[6]=p*S+m*E+h*k+g*ne,i[10]=p*C+m*D+h*A+g*M,i[14]=p*w+m*ee+h*te+g*re,i[3]=_*x+v*T+y*O+b*j,i[7]=_*S+v*E+y*k+b*ne,i[11]=_*C+v*D+y*A+b*M,i[15]=_*w+v*ee+y*te+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,ee=d*g-f*h,O=_*ee-v*D+y*E+b*T-x*w+S*C;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/O;return e[0]=(o*ee-s*D+c*E)*k,e[1]=(r*D-n*ee-i*E)*k,e[2]=(m*S-h*x+g*b)*k,e[3]=(d*x-u*S-f*b)*k,e[4]=(s*T-a*ee-c*w)*k,e[5]=(t*ee-r*T+i*w)*k,e[6]=(h*y-p*S-g*v)*k,e[7]=(l*S-d*y+f*v)*k,e[8]=(a*D-o*T+c*C)*k,e[9]=(n*T-t*D-i*C)*k,e[10]=(p*x-m*y+g*_)*k,e[11]=(u*y-l*x-f*_)*k,e[12]=(o*w-a*E-s*C)*k,e[13]=(t*E-n*w+r*C)*k,e[14]=(m*v-p*b-h*_)*k,e[15]=(l*b-u*v+d*_)*k,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=un.set(r[0],r[1],r[2]).length(),o=un.set(r[4],r[5],r[6]).length(),s=un.set(r[8],r[9],r[10]).length();i<0&&(a=-a),dn.copy(this);let c=1/a,l=1/o,u=1/s;return dn.elements[0]*=c,dn.elements[1]*=c,dn.elements[2]*=c,dn.elements[4]*=l,dn.elements[5]*=l,dn.elements[6]*=l,dn.elements[8]*=u,dn.elements[9]*=u,dn.elements[10]*=u,t.setFromRotationMatrix(dn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=tt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=tt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};i=ln,i.prototype.isMatrix4=!0;var un=new V,dn=new ln,fn=new V(0,0,0),pn=new V(1,1,1),mn=new V,hn=new V,gn=new V,_n=new ln,vn=new zt,yn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(z(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-z(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(z(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-z(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(z(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-z(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:L(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _n.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_n,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return vn.setFromEuler(this),this.setFromQuaternion(vn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yn.DEFAULT_ORDER=`XYZ`;var bn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},xn=0,Sn=new V,Cn=new zt,wn=new ln,Tn=new V,En=new V,Dn=new V,On=new zt,kn=new V(1,0,0),An=new V(0,1,0),jn=new V(0,0,1),Mn={type:`added`},Nn={type:`removed`},Pn={type:`childadded`,child:null},Fn={type:`childremoved`,child:null},In=class e extends ft{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xn++}),this.uuid=_t(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new yn,r=new zt,i=new V(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ln},normalMatrix:{value:new H}}),this.matrix=new ln,this.matrixWorld=new ln,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Cn.setFromAxisAngle(e,t),this.quaternion.multiply(Cn),this}rotateOnWorldAxis(e,t){return Cn.setFromAxisAngle(e,t),this.quaternion.premultiply(Cn),this}rotateX(e){return this.rotateOnAxis(kn,e)}rotateY(e){return this.rotateOnAxis(An,e)}rotateZ(e){return this.rotateOnAxis(jn,e)}translateOnAxis(e,t){return Sn.copy(e).applyQuaternion(this.quaternion),this.position.add(Sn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(kn,e)}translateY(e){return this.translateOnAxis(An,e)}translateZ(e){return this.translateOnAxis(jn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(wn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Tn.copy(e):Tn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),En.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?wn.lookAt(En,Tn,this.up):wn.lookAt(Tn,En,this.up),this.quaternion.setFromRotationMatrix(wn),r&&(wn.extractRotation(r.matrixWorld),Cn.setFromRotationMatrix(wn),this.quaternion.premultiply(Cn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(R(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Mn),Pn.child=e,this.dispatchEvent(Pn),Pn.child=null):R(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Nn),Fn.child=e,this.dispatchEvent(Fn),Fn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),wn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),wn.multiply(e.parent.matrixWorld)),e.applyMatrix4(wn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Mn),Pn.child=e,this.dispatchEvent(Pn),Pn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(En,e,Dn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(En,On,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};In.DEFAULT_UP=new V(0,1,0),In.DEFAULT_MATRIX_AUTO_UPDATE=!0,In.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ln=class extends In{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Rn={type:`move`},zn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ln,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ln,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ln,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Rn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ln;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Bn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Vn={h:0,s:0,l:0},Hn={h:0,s:0,l:0};function Un(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Je){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Kt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Kt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Kt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Kt.workingColorSpace){if(e=vt(e,1),t=z(t,0,1),n=z(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Un(i,r,e+1/3),this.g=Un(i,r,e),this.b=Un(i,r,e-1/3)}return Kt.colorSpaceToWorking(this,r),this}setStyle(e,t=Je){function n(t){t!==void 0&&parseFloat(t)<1&&L(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:L(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);L(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Je){let n=Bn[e.toLowerCase()];return n===void 0?L(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qt(e.r),this.g=qt(e.g),this.b=qt(e.b),this}copyLinearToSRGB(e){return this.r=Jt(e.r),this.g=Jt(e.g),this.b=Jt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Je){return Kt.workingToColorSpace(Wn.copy(this),e),Math.round(z(Wn.r*255,0,255))*65536+Math.round(z(Wn.g*255,0,255))*256+Math.round(z(Wn.b*255,0,255))}getHexString(e=Je){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Kt.workingColorSpace){Kt.workingToColorSpace(Wn.copy(this),t);let n=Wn.r,r=Wn.g,i=Wn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Kt.workingColorSpace){return Kt.workingToColorSpace(Wn.copy(this),t),e.r=Wn.r,e.g=Wn.g,e.b=Wn.b,e}getStyle(e=Je){Kt.workingToColorSpace(Wn.copy(this),e);let t=Wn.r,n=Wn.g,r=Wn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Vn),this.setHSL(Vn.h+e,Vn.s+t,Vn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Vn),e.getHSL(Hn);let n=xt(Vn.h,Hn.h,t),r=xt(Vn.s,Hn.s,t),i=xt(Vn.l,Hn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Wn=new U;U.NAMES=Bn;var Gn=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new U(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Kn=class extends In{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yn,this.environmentIntensity=1,this.environmentRotation=new yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},qn=new V,Jn=new V,Yn=new V,Xn=new V,Zn=new V,Qn=new V,$n=new V,er=new V,tr=new V,nr=new V,rr=new rn,ir=new rn,ar=new rn,or=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),qn.subVectors(e,t),r.cross(qn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){qn.subVectors(r,t),Jn.subVectors(n,t),Yn.subVectors(e,t);let a=qn.dot(qn),o=qn.dot(Jn),s=qn.dot(Yn),c=Jn.dot(Jn),l=Jn.dot(Yn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Xn)!==null&&Xn.x>=0&&Xn.y>=0&&Xn.x+Xn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Xn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Xn.x),s.addScaledVector(a,Xn.y),s.addScaledVector(o,Xn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return rr.setScalar(0),ir.setScalar(0),ar.setScalar(0),rr.fromBufferAttribute(e,t),ir.fromBufferAttribute(e,n),ar.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(rr,i.x),a.addScaledVector(ir,i.y),a.addScaledVector(ar,i.z),a}static isFrontFacing(e,t,n,r){return qn.subVectors(n,t),Jn.subVectors(e,t),qn.cross(Jn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return qn.subVectors(this.c,this.b),Jn.subVectors(this.a,this.b),qn.cross(Jn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Zn.subVectors(r,n),Qn.subVectors(i,n),er.subVectors(e,n);let s=Zn.dot(er),c=Qn.dot(er);if(s<=0&&c<=0)return t.copy(n);tr.subVectors(e,r);let l=Zn.dot(tr),u=Qn.dot(tr);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(Zn,a);nr.subVectors(e,i);let f=Zn.dot(nr),p=Qn.dot(nr);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Qn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return $n.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector($n,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Zn,a).addScaledVector(Qn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},sr=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(lr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(lr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=lr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,lr):lr.fromBufferAttribute(r,t),lr.applyMatrix4(e.matrixWorld),this.expandByPoint(lr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ur.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ur.copy(e.boundingBox)),ur.applyMatrix4(e.matrixWorld),this.union(ur)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,lr),lr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(_r),vr.subVectors(this.max,_r),dr.subVectors(e.a,_r),fr.subVectors(e.b,_r),pr.subVectors(e.c,_r),mr.subVectors(fr,dr),hr.subVectors(pr,fr),gr.subVectors(dr,pr);let t=[0,-mr.z,mr.y,0,-hr.z,hr.y,0,-gr.z,gr.y,mr.z,0,-mr.x,hr.z,0,-hr.x,gr.z,0,-gr.x,-mr.y,mr.x,0,-hr.y,hr.x,0,-gr.y,gr.x,0];return!xr(t,dr,fr,pr,vr)||(t=[1,0,0,0,1,0,0,0,1],!xr(t,dr,fr,pr,vr))?!1:(yr.crossVectors(mr,hr),t=[yr.x,yr.y,yr.z],xr(t,dr,fr,pr,vr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,lr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(lr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(cr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),cr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),cr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),cr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),cr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),cr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),cr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),cr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(cr)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},cr=[new V,new V,new V,new V,new V,new V,new V,new V],lr=new V,ur=new sr,dr=new V,fr=new V,pr=new V,mr=new V,hr=new V,gr=new V,_r=new V,vr=new V,yr=new V,br=new V;function xr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){br.fromArray(e,a);let o=i.x*Math.abs(br.x)+i.y*Math.abs(br.y)+i.z*Math.abs(br.z),s=t.dot(br),c=n.dot(br),l=r.dot(br);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Sr=new V,Cr=new B,wr=0,W=class extends ft{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:wr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=$e,this.updateRanges=[],this.gpuType=w,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Cr.fromBufferAttribute(this,t),Cr.applyMatrix3(e),this.setXY(t,Cr.x,Cr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Sr.fromBufferAttribute(this,t),Sr.applyMatrix3(e),this.setXYZ(t,Sr.x,Sr.y,Sr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Sr.fromBufferAttribute(this,t),Sr.applyMatrix4(e),this.setXYZ(t,Sr.x,Sr.y,Sr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sr.fromBufferAttribute(this,t),Sr.applyNormalMatrix(e),this.setXYZ(t,Sr.x,Sr.y,Sr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sr.fromBufferAttribute(this,t),Sr.transformDirection(e),this.setXYZ(t,Sr.x,Sr.y,Sr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=It(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Lt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=It(t,this.array)),t}setX(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=It(t,this.array)),t}setY(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=It(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=It(t,this.array)),t}setW(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),n=Lt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),n=Lt(n,this.array),r=Lt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),n=Lt(n,this.array),r=Lt(r,this.array),i=Lt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},Tr=class extends W{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Er=class extends W{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Dr=class extends W{constructor(e,t,n){super(new Float32Array(e),t,n)}},Or=new sr,kr=new V,Ar=new V,jr=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Or.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;kr.subVectors(e,this.center);let t=kr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(kr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ar.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(kr.copy(e.center).add(Ar)),this.expandByPoint(kr.copy(e.center).sub(Ar))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Mr=0,Nr=new ln,Pr=new In,Fr=new V,Ir=new sr,Lr=new sr,Rr=new V,zr=class e extends ft{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mr++}),this.uuid=_t(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(nt(e)?Er:Tr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new H().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Nr.makeRotationFromQuaternion(e),this.applyMatrix4(Nr),this}rotateX(e){return Nr.makeRotationX(e),this.applyMatrix4(Nr),this}rotateY(e){return Nr.makeRotationY(e),this.applyMatrix4(Nr),this}rotateZ(e){return Nr.makeRotationZ(e),this.applyMatrix4(Nr),this}translate(e,t,n){return Nr.makeTranslation(e,t,n),this.applyMatrix4(Nr),this}scale(e,t,n){return Nr.makeScale(e,t,n),this.applyMatrix4(Nr),this}lookAt(e){return Pr.lookAt(e),Pr.updateMatrix(),this.applyMatrix4(Pr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fr).negate(),this.translate(Fr.x,Fr.y,Fr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Dr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&L(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)R(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Ir.setFromBufferAttribute(n),this.morphTargetsRelative?(Rr.addVectors(this.boundingBox.min,Ir.min),this.boundingBox.expandByPoint(Rr),Rr.addVectors(this.boundingBox.max,Ir.max),this.boundingBox.expandByPoint(Rr)):(this.boundingBox.expandByPoint(Ir.min),this.boundingBox.expandByPoint(Ir.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&R(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)R(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(Ir.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Lr.setFromBufferAttribute(n),this.morphTargetsRelative?(Rr.addVectors(Ir.min,Lr.min),Ir.expandByPoint(Rr),Rr.addVectors(Ir.max,Lr.max),Ir.expandByPoint(Rr)):(Ir.expandByPoint(Lr.min),Ir.expandByPoint(Lr.max))}Ir.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Rr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Rr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Rr.fromBufferAttribute(a,t),o&&(Fr.fromBufferAttribute(e,t),Rr.add(Fr)),r=Math.max(r,n.distanceToSquared(Rr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&R(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){R(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new W(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let c=new V,l=new V,u=new V,d=new B,f=new B,p=new B,m=new V,h=new V;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new V,y=new V,b=new V,x=new V;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new W(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Rr.fromBufferAttribute(e,t),Rr.normalize(),e.setXYZ(t,Rr.x,Rr.y,Rr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new W(a,r,i)}if(this.index===null)return L(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Br=new V,Vr=new V,Hr=new H,Ur=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Br.subVectors(n,t).cross(Vr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Br),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Hr.getNormalMatrix(e),r=this.coplanarPoint(Br).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Wr=0,Gr=class extends ft{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wr++}),this.uuid=_t(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qe,this.stencilZFail=Qe,this.stencilZPass=Qe,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){L(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Ur().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Kr=new V,qr=new V,Jr=new V,Yr=new V,Xr=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Kr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Kr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Kr.copy(this.origin).addScaledVector(this.direction,t),Kr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){qr.copy(e).add(t).multiplyScalar(.5),Jr.copy(t).sub(e).normalize(),Yr.copy(this.origin).sub(qr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Jr),o=Yr.dot(this.direction),s=-Yr.dot(Jr),c=Yr.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(qr).addScaledVector(Jr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Kr.subVectors(e.center,this.origin);let n=Kr.dot(this.direction),r=Kr.dot(Kr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Kr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,ee,O,k,A,te,j;if(y>=b&&y>=x?(w=s,D=u,k=p,j=g,s>=0?(S=c,C=l,T=d,E=f,ee=m,O=h,A=_,te=v):(S=l,C=c,T=f,E=d,ee=h,O=m,A=v,te=_)):b>=x?(w=c,D=d,k=m,j=_,c>=0?(S=l,C=s,T=f,E=u,ee=h,O=p,A=v,te=g):(S=s,C=l,T=u,E=f,ee=p,O=h,A=g,te=v)):(w=l,D=f,k=h,j=v,l>=0?(S=s,C=c,T=u,E=d,ee=p,O=m,A=g,te=_):(S=c,C=s,T=d,E=u,ee=m,O=p,A=_,te=g)),w===0)return null;let ne=S/w,M=C/w,re=1/w,ie=T-ne*D,ae=E-M*D,oe=ee-ne*k,se=O-M*k,ce=A-ne*j,le=te-M*j,ue=ce*se-le*oe,N=ie*le-ae*ce,de=oe*ae-se*ie;if(r){if(ue<0||N<0||de<0)return null}else if((ue<0||N<0||de<0)&&(ue>0||N>0||de>0))return null;let fe=ue+N+de;if(fe===0)return null;let pe=re*(ue*D+N*k+de*j);return(fe>0?pe<0:pe>0)?null:this.at(pe/fe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Zr=class extends Gr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Qr=new ln,$r=new Xr,ei=new jr,ti=new V,ni=new V,ri=new V,ii=new V,ai=new V,oi=new V,si=new V,ci=new V,li=class extends In{constructor(e=new zr,t=new Zr){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){oi.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(ai.fromBufferAttribute(s,e),a?oi.addScaledVector(ai,r):oi.addScaledVector(ai.sub(t),r))}t.add(oi)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ei.copy(n.boundingSphere),ei.applyMatrix4(i),$r.copy(e.ray).recast(e.near),ei.containsPoint($r.origin)===!1&&($r.intersectSphere(ei,ti)===null||$r.origin.distanceToSquared(ti)>(e.far-e.near)**2)||(Qr.copy(i).invert(),$r.copy(e.ray).applyMatrix4(Qr),(n.boundingBox===null||$r.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,$r)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=di(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=di(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=di(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=di(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ui(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;ci.copy(s),ci.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(ci);return l<n.near||l>n.far?null:{distance:l,point:ci.clone(),object:e}}function di(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ni),e.getVertexPosition(c,ri),e.getVertexPosition(l,ii);let u=ui(e,t,n,r,ni,ri,ii,si);if(u){let e=new V;or.getBarycoord(si,ni,ri,ii,e),i&&(u.uv=or.getInterpolatedAttribute(i,s,c,l,e,new B)),a&&(u.uv1=or.getInterpolatedAttribute(a,s,c,l,e,new B)),o&&(u.normal=or.getInterpolatedAttribute(o,s,c,l,e,new V),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new V,materialIndex:0};or.getNormal(ni,ri,ii,t.normal),u.face=t,u.barycoord=e}return u}var fi=class extends nn{constructor(e=null,t=1,n=1,r,i,a,o,s,c=f,l=f,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pi=class extends W{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},mi=new ln,hi=new ln,gi=[],_i=new sr,vi=new ln,yi=new li,bi=new jr,xi=class extends li{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new pi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,vi)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new sr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,mi),_i.copy(e.boundingBox).applyMatrix4(mi),this.boundingBox.union(_i)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new jr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,mi),bi.copy(e.boundingSphere).applyMatrix4(mi),this.boundingSphere.union(bi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(yi.geometry=this.geometry,yi.material=this.material,yi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bi.copy(this.boundingSphere),bi.applyMatrix4(n),e.ray.intersectsSphere(bi)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,mi),hi.multiplyMatrices(n,mi),yi.matrixWorld=hi,yi.raycast(e,gi);for(let e=0,n=gi.length;e<n;e++){let n=gi[e];n.instanceId=i,n.object=this,t.push(n)}gi.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new pi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new fi(new Float32Array(r*this.count),r,this.count,re,w));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Si=new jr,Ci=new B(.5,.5),wi=new V,Ti=class{constructor(e=new Ur,t=new Ur,n=new Ur,r=new Ur,i=new Ur,a=new Ur){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=tt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Si.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Si.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Si)}intersectsSprite(e){return Si.center.set(0,0,0),Si.radius=.7071067811865476+Ci.distanceTo(e.center),Si.applyMatrix4(e.matrixWorld),this.intersectsSphere(Si)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(wi.x=r.normal.x>0?e.max.x:e.min.x,wi.y=r.normal.y>0?e.max.y:e.min.y,wi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(wi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ei=class extends Gr{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Di=new ln,Oi=new Xr,ki=new jr,Ai=new V,ji=class extends In{constructor(e=new zr,t=new Ei){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ki.copy(n.boundingSphere),ki.applyMatrix4(r),ki.radius+=i,e.ray.intersectsSphere(ki)===!1)return;Di.copy(r).invert(),Oi.copy(e.ray).applyMatrix4(Di);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Ai.fromBufferAttribute(l,n),Mi(Ai,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Ai.fromBufferAttribute(l,a),Mi(Ai,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Mi(e,t,n,r,i,a,o){let s=Oi.distanceSqToPoint(e);if(s<n){let n=new V;Oi.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ni=class extends nn{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Pi=class extends nn{constructor(e,t,n=C,r,i,a,o=f,s=f,c,l=ne,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Qt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Fi=class extends Pi{constructor(e,t=C,n=301,r,i,a=f,o=f,s,c=ne){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ii=class extends nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Li=class e extends zr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Dr(c,3)),this.setAttribute(`normal`,new Dr(l,3)),this.setAttribute(`uv`,new Dr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ri=class e extends zr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new Dr(u,3)),this.setAttribute(`normal`,new Dr(d,3)),this.setAttribute(`uv`,new Dr(f,2));function _(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},zi=class e extends zr{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new Dr(i,3)),this.setAttribute(`normal`,new Dr(i.slice(),3)),this.setAttribute(`uv`,new Dr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new V,t=new V,n=new V,r=new V,o=new B,s=new B,c=new B;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Bi=class e extends zi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Vi=class e extends zr{constructor(e=[new B(0,-.5),new B(.5,0),new B(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=z(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new V,d=new B,f=new V,p=new V,m=new V,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new Dr(a,3)),this.setAttribute(`uv`,new Dr(o,2)),this.setAttribute(`normal`,new Dr(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},Hi=class e extends zr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Dr(p,3)),this.setAttribute(`normal`,new Dr(m,3)),this.setAttribute(`uv`,new Dr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Ui=class e extends zr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new V,p=new B;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new Dr(s,3)),this.setAttribute(`normal`,new Dr(c,3)),this.setAttribute(`uv`,new Dr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Wi=class e extends zr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Dr(p,3)),this.setAttribute(`normal`,new Dr(m,3)),this.setAttribute(`uv`,new Dr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Gi(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(qi(i))i.isRenderTargetTexture?(L(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(qi(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Ki(e){let t={};for(let n=0;n<e.length;n++){let r=Gi(e[n]);for(let e in r)t[e]=r[e]}return t}function qi(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Ji(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Yi(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Kt.workingColorSpace}var Xi={clone:Gi,merge:Ki},Zi=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Qi=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$i=class extends Gr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Zi,this.fragmentShader=Qi,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gi(e.uniforms),this.uniformsGroups=Ji(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new rn().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new ln().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ea=class extends $i{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ta=class extends Gr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},na=class extends Gr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=qe,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ra=class extends Gr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ia(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function aa(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var oa=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},sa=class extends oa{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:We,endingEnd:We}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ge:i=e,o=2*t-n;break;case Ke:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Ge:a=e,s=2*n-t;break;case Ke:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},ca=class extends oa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},la=class extends oa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ua=class extends oa{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=pa(n,t,g,y,r);i[p]=da(x,o,_,b,m)}return i}};function da(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function fa(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function pa(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=da(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=fa(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var ma=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=ia(t,this.TimeBufferType),this.values=ia(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ia(e.times,Array),values:ia(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),aa(e.settings)&&(n.settings={inTangents:ia(e.settings.inTangents,Array),outTangents:ia(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new la(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ca(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ua(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Be:t=this.InterpolantFactoryMethodDiscrete;break;case Ve:t=this.InterpolantFactoryMethodLinear;break;case He:t=this.InterpolantFactoryMethodSmooth;break;case Ue:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return L(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Be;case this.InterpolantFactoryMethodLinear:return Ve;case this.InterpolantFactoryMethodSmooth:return He;case this.InterpolantFactoryMethodBezier:return Ue}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;aa(this.settings)&&(ha(this.settings.inTangents,e),ha(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(R(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(R(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){R(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){R(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&rt(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){R(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===He,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,aa(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ha(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}ma.prototype.ValueTypeName=``,ma.prototype.TimeBufferType=Float32Array,ma.prototype.ValueBufferType=Float32Array,ma.prototype.DefaultInterpolation=Ve;var ga=class extends ma{constructor(e,t,n){super(e,t,n)}};ga.prototype.ValueTypeName=`bool`,ga.prototype.ValueBufferType=Array,ga.prototype.DefaultInterpolation=Be,ga.prototype.InterpolantFactoryMethodLinear=void 0,ga.prototype.InterpolantFactoryMethodSmooth=void 0;var _a=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}};_a.prototype.ValueTypeName=`color`;var va=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}};va.prototype.ValueTypeName=`number`;var ya=class extends oa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)zt.slerpFlat(i,0,a,c-o,a,c,s);return i}},ba=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ya(this.times,this.values,this.getValueSize(),e)}};ba.prototype.ValueTypeName=`quaternion`,ba.prototype.InterpolantFactoryMethodSmooth=void 0;var xa=class extends ma{constructor(e,t,n){super(e,t,n)}};xa.prototype.ValueTypeName=`string`,xa.prototype.ValueBufferType=Array,xa.prototype.DefaultInterpolation=Be,xa.prototype.InterpolantFactoryMethodLinear=void 0,xa.prototype.InterpolantFactoryMethodSmooth=void 0;var Sa=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}};Sa.prototype.ValueTypeName=`vector`;var Ca=class extends In{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},wa=class extends Ca{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(In.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ta=new ln,Ea=new V,Da=new V,Oa=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=v,this.map=null,this.mapPass=null,this.matrix=new ln,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ti,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new rn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ea.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ea),Da.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Da),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Ta.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ta,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ta)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ka=new V,Aa=new zt,ja=new V,Ma=class extends In{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new ln,this.projectionMatrix=new ln,this.projectionMatrixInverse=new ln,this.coordinateSystem=tt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ka,Aa,ja),ja.x===1&&ja.y===1&&ja.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ka,Aa,ja.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ka,Aa,ja),ja.x===1&&ja.y===1&&ja.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ka,Aa,ja.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Na=new V,Pa=new B,Fa=new B,Ia=class extends Ma{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=gt*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ht*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return gt*2*Math.atan(Math.tan(ht*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Na.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Na.x,Na.y).multiplyScalar(-e/Na.z),Na.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Na.x,Na.y).multiplyScalar(-e/Na.z)}getViewSize(e,t){return this.getViewBounds(e,Pa,Fa),t.subVectors(Fa,Pa)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ht*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},La=class extends Ma{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ra=class extends Oa{constructor(){super(new La(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},za=class extends Ca{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(In.DEFAULT_UP),this.updateMatrix(),this.target=new In,this.shadow=new Ra}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Ba=-90,Va=1,Ha=class extends In{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ia(Ba,Va,e,t);r.layers=this.layers,this.add(r);let i=new Ia(Ba,Va,e,t);i.layers=this.layers,this.add(i);let a=new Ia(Ba,Va,e,t);a.layers=this.layers,this.add(a);let o=new Ia(Ba,Va,e,t);o.layers=this.layers,this.add(o);let s=new Ia(Ba,Va,e,t);s.layers=this.layers,this.add(s);let c=new Ia(Ba,Va,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ua=class extends Ia{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Wa=`\\[\\]\\.:\\/`,Ga=RegExp(`[\\[\\]\\.:\\/]`,`g`),Ka=`[^\\[\\]\\.:\\/]`,qa=`[^`+Wa.replace(`\\.`,``)+`]`,Ja=`((?:WC+[\\/:])*)`.replace(`WC`,Ka),Ya=`(WCOD+)?`.replace(`WCOD`,qa),Xa=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Ka),Za=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Ka),Qa=RegExp(`^`+Ja+Ya+Xa+Za+`$`),$a=[`material`,`materials`,`bones`,`map`],eo=class{constructor(e,t,n){let r=n||to.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},to=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Ga,``)}static parseTrackName(e){let t=Qa.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);$a.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){L(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){R(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){R(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){R(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){R(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){R(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){R(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){R(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){R(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){R(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){R(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};to.Composite=eo,to.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},to.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},to.prototype.GetterByBindingType=[to.prototype._getValue_direct,to.prototype._getValue_array,to.prototype._getValue_arrayElement,to.prototype._getValue_toArray],to.prototype.SetterByBindingTypeAndVersioning=[[to.prototype._setValue_direct,to.prototype._setValue_direct_setNeedsUpdate,to.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[to.prototype._setValue_array,to.prototype._setValue_array_setNeedsUpdate,to.prototype._setValue_array_setMatrixWorldNeedsUpdate],[to.prototype._setValue_arrayElement,to.prototype._setValue_arrayElement_setNeedsUpdate,to.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[to.prototype._setValue_fromArray,to.prototype._setValue_fromArray_setNeedsUpdate,to.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var no=new ln,ro=class{constructor(e,t,n=0,r=1/0){this.ray=new Xr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new bn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):R(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return no.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(no),this}intersectObject(e,t=!0,n=[]){return ao(e,this,n,t),n.sort(io),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)ao(e[r],this,n,t);return n.sort(io),n}};function io(e,t){return e.distance-t.distance}function ao(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)ao(r[e],t,n,!0)}}a=class{constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},a.prototype.isMatrix2=!0;function oo(e,t,n,r){let i=so(r);switch(n){case A:return e*t;case re:case ie:return e*t/i.components*i.byteLength;case ae:case oe:return e*t*2/i.components*i.byteLength;case te:return e*t*3/i.components*i.byteLength;case j:case se:return e*t*4/i.components*i.byteLength;case ce:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ue:case N:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case fe:case me:return Math.max(e,16)*Math.max(t,8)/4;case de:case pe:return Math.max(e,8)*Math.max(t,8)/2;case he:case ge:case ve:case ye:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case _e:case be:case xe:case Se:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ce:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case we:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Te:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Ee:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case De:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Oe:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ke:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Ae:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case je:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Me:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ne:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Pe:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case P:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Fe:case Ie:case Le:return Math.ceil(e/4)*Math.ceil(t/4)*16;case F:case Re:return Math.ceil(e/4)*Math.ceil(t/4)*8;case I:case ze:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function so(e){switch(e){case v:case y:return{byteLength:1,components:1};case x:case b:case T:return{byteLength:2,components:1};case E:case D:return{byteLength:2,components:4};case C:case S:case w:return{byteLength:4,components:1};case O:case k:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?L(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function co(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function lo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var G={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},K={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new H}},envmap:{envMap:{value:null},envMapRotation:{value:new H},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new H}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new H}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new H},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new H},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new H},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new H}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new H}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new H}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new V},probesMax:{value:new V},probesResolution:{value:new V}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0},uvTransform:{value:new H}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}}},uo={basic:{uniforms:Ki([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.fog]),vertexShader:G.meshbasic_vert,fragmentShader:G.meshbasic_frag},lambert:{uniforms:Ki([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:G.meshlambert_vert,fragmentShader:G.meshlambert_frag},phong:{uniforms:Ki([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:G.meshphong_vert,fragmentShader:G.meshphong_frag},standard:{uniforms:Ki([K.common,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.roughnessmap,K.metalnessmap,K.fog,K.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:G.meshphysical_vert,fragmentShader:G.meshphysical_frag},toon:{uniforms:Ki([K.common,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.gradientmap,K.fog,K.lights,{emissive:{value:new U(0)}}]),vertexShader:G.meshtoon_vert,fragmentShader:G.meshtoon_frag},matcap:{uniforms:Ki([K.common,K.bumpmap,K.normalmap,K.displacementmap,K.fog,{matcap:{value:null}}]),vertexShader:G.meshmatcap_vert,fragmentShader:G.meshmatcap_frag},points:{uniforms:Ki([K.points,K.fog]),vertexShader:G.points_vert,fragmentShader:G.points_frag},dashed:{uniforms:Ki([K.common,K.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:G.linedashed_vert,fragmentShader:G.linedashed_frag},depth:{uniforms:Ki([K.common,K.displacementmap]),vertexShader:G.depth_vert,fragmentShader:G.depth_frag},normal:{uniforms:Ki([K.common,K.bumpmap,K.normalmap,K.displacementmap,{opacity:{value:1}}]),vertexShader:G.meshnormal_vert,fragmentShader:G.meshnormal_frag},sprite:{uniforms:Ki([K.sprite,K.fog]),vertexShader:G.sprite_vert,fragmentShader:G.sprite_frag},background:{uniforms:{uvTransform:{value:new H},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:G.background_vert,fragmentShader:G.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new H}},vertexShader:G.backgroundCube_vert,fragmentShader:G.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:G.cube_vert,fragmentShader:G.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:G.equirect_vert,fragmentShader:G.equirect_frag},distance:{uniforms:Ki([K.common,K.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:G.distance_vert,fragmentShader:G.distance_frag},shadow:{uniforms:Ki([K.lights,K.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:G.shadow_vert,fragmentShader:G.shadow_frag}};uo.physical={uniforms:Ki([uo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new H},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new H},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new H},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new H},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new H},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new H},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new H},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new H},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new H},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new H},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new H},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new H}}]),vertexShader:G.meshphysical_vert,fragmentShader:G.meshphysical_frag};var fo={r:0,b:0,g:0},po=new ln,mo=new H;mo.set(-1,0,0,0,1,0,0,0,1);function ho(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new li(new Li(1,1,1),new $i({name:`BackgroundCubeMaterial`,uniforms:Gi(uo.backgroundCube.uniforms),vertexShader:uo.backgroundCube.vertexShader,fragmentShader:uo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(po.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(mo),l.material.toneMapped=Kt.getTransfer(i.colorSpace)!==Ze,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new li(new Hi(2,2),new $i({name:`BackgroundMaterial`,uniforms:Gi(uo.background.uniforms),vertexShader:uo.background.vertexShader,fragmentShader:uo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Kt.getTransfer(i.colorSpace)!==Ze,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(fo,Yi(e)),n.buffers.color.setClear(fo.r,fo.g,fo.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function go(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function _o(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function vo(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(L(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&L(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function yo(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ur,s=new H,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var bo=4,xo=6,So=20,Co=256,wo=new La,To=new U,Eo=null,Do=0,Oo=0,ko=!1,Ao=new V,jo=new V,Mo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Ao}=i;Eo=this._renderer.getRenderTarget(),Do=this._renderer.getActiveCubeFace(),Oo=this._renderer.getActiveMipmapLevel(),ko=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ro(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Eo,Do,Oo),this._renderer.xr.enabled=ko,e.scissorTest=!1,Fo(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Eo=this._renderer.getRenderTarget(),Do=this._renderer.getActiveCubeFace(),Oo=this._renderer.getActiveMipmapLevel(),ko=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:h,minFilter:h,generateMipmaps:!1,type:T,format:j,colorSpace:Ye,depthBuffer:!1},r=Po(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Po(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=No(r)),this._blurMaterial=Lo(r,e,t),this._ggxMaterial=Io(r,e,t)}return r}_compileMaterial(e){let t=new li(new zr,e);this._renderer.compile(t,wo)}_sceneToCubeUV(e,t,n,r,i){let a=new Ia(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(To),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new li(new Li,new Zr({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(To),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;Fo(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=zo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ro());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Fo(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,wo)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-bo?n-d+bo:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,Fo(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,wo),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,Fo(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,wo)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];Fo(t,3*l*(r>this._lodMax-bo?r-this._lodMax+bo:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,wo)}};function No(e){let t=[],n=[],r=e,i=e-bo+1+xo;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?jo.set(1,r,n):e===1?jo.set(-n,1,-r):e===2?jo.set(-n,r,1):e===3?jo.set(-1,r,-n):e===4?jo.set(-n,-1,r):jo.set(n,r,-1),jo.toArray(l,(e*6+t)*3)}}let u=new zr;u.setAttribute(`position`,new W(c,3)),u.setAttribute(`outputDirection`,new W(l,3)),n.push(new li(u,null)),r>bo&&r--}return{lodMeshes:n,sizeLods:t}}function Po(e,t,n){let r=new on(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Fo(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Io(e,t,n){return new $i({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:Co,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Bo(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Lo(e,t,n){return new $i({name:`SphericalGaussianBlur`,defines:{SAMPLES:So,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Bo(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ro(){return new $i({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Bo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function zo(){return new $i({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Bo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Bo(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Vo=class extends on{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ni(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Li(5,5,5),i=new $i({name:`CubemapFromEquirect`,uniforms:Gi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new li(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=h),new Ha(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function Ho(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Vo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Mo(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Mo(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Uo(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&lt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Wo(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?Er:Tr)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Go(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Ko(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:R(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function qo(e,t,n){let r=new WeakMap,i=new rn;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new sn(h,p,m,u);g.type=w,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new B(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Jo(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Yo={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Xo(e,t,n,r,i,a){let o=new on(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new zr;l.setAttribute(`position`,new Dr([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new Dr([0,2,0,0,2,0],2));let u=new ea({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new li(l,u),f=new La(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new on(t,n,{type:T,depthBuffer:!1,stencilBuffer:!1}),c=new on(t,n,{type:T,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},Kt.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=Yo[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var Zo=new nn,Qo=new Pi(1,1),$o=new sn,es=new cn,ts=new Ni,ns=[],rs=[],is=new Float32Array(16),as=new Float32Array(9),os=new Float32Array(4);function ss(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ns[i];if(a===void 0&&(a=new Float32Array(i),ns[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function cs(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ls(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function us(e,t){let n=rs[t];n===void 0&&(n=new Int32Array(t),rs[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ds(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function fs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cs(n,t))return;e.uniform2fv(this.addr,t),ls(n,t)}}function ps(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(cs(n,t))return;e.uniform3fv(this.addr,t),ls(n,t)}}function ms(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cs(n,t))return;e.uniform4fv(this.addr,t),ls(n,t)}}function hs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cs(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ls(n,t)}else{if(cs(n,r))return;os.set(r),e.uniformMatrix2fv(this.addr,!1,os),ls(n,r)}}function gs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cs(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ls(n,t)}else{if(cs(n,r))return;as.set(r),e.uniformMatrix3fv(this.addr,!1,as),ls(n,r)}}function _s(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cs(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ls(n,t)}else{if(cs(n,r))return;is.set(r),e.uniformMatrix4fv(this.addr,!1,is),ls(n,r)}}function vs(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function ys(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cs(n,t))return;e.uniform2iv(this.addr,t),ls(n,t)}}function bs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cs(n,t))return;e.uniform3iv(this.addr,t),ls(n,t)}}function xs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cs(n,t))return;e.uniform4iv(this.addr,t),ls(n,t)}}function Ss(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Cs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cs(n,t))return;e.uniform2uiv(this.addr,t),ls(n,t)}}function ws(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cs(n,t))return;e.uniform3uiv(this.addr,t),ls(n,t)}}function Ts(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cs(n,t))return;e.uniform4uiv(this.addr,t),ls(n,t)}}function Es(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Qo.compareFunction=n.isReversedDepthBuffer()?518:515,a=Qo):a=Zo,n.setTexture2D(t||a,i)}function Ds(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||es,i)}function Os(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||ts,i)}function ks(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||$o,i)}function As(e){switch(e){case 5126:return ds;case 35664:return fs;case 35665:return ps;case 35666:return ms;case 35674:return hs;case 35675:return gs;case 35676:return _s;case 5124:case 35670:return vs;case 35667:case 35671:return ys;case 35668:case 35672:return bs;case 35669:case 35673:return xs;case 5125:return Ss;case 36294:return Cs;case 36295:return ws;case 36296:return Ts;case 35678:case 36198:case 36298:case 36306:case 35682:return Es;case 35679:case 36299:case 36307:return Ds;case 35680:case 36300:case 36308:case 36293:return Os;case 36289:case 36303:case 36311:case 36292:return ks}}function js(e,t){e.uniform1fv(this.addr,t)}function Ms(e,t){let n=ss(t,this.size,2);e.uniform2fv(this.addr,n)}function Ns(e,t){let n=ss(t,this.size,3);e.uniform3fv(this.addr,n)}function Ps(e,t){let n=ss(t,this.size,4);e.uniform4fv(this.addr,n)}function Fs(e,t){let n=ss(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Is(e,t){let n=ss(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ls(e,t){let n=ss(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Rs(e,t){e.uniform1iv(this.addr,t)}function zs(e,t){e.uniform2iv(this.addr,t)}function Bs(e,t){e.uniform3iv(this.addr,t)}function Vs(e,t){e.uniform4iv(this.addr,t)}function Hs(e,t){e.uniform1uiv(this.addr,t)}function Us(e,t){e.uniform2uiv(this.addr,t)}function Ws(e,t){e.uniform3uiv(this.addr,t)}function Gs(e,t){e.uniform4uiv(this.addr,t)}function Ks(e,t,n){let r=this.cache,i=t.length,a=us(n,i);cs(r,a)||(e.uniform1iv(this.addr,a),ls(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Qo:Zo;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function qs(e,t,n){let r=this.cache,i=t.length,a=us(n,i);cs(r,a)||(e.uniform1iv(this.addr,a),ls(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||es,a[e])}function Js(e,t,n){let r=this.cache,i=t.length,a=us(n,i);cs(r,a)||(e.uniform1iv(this.addr,a),ls(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||ts,a[e])}function Ys(e,t,n){let r=this.cache,i=t.length,a=us(n,i);cs(r,a)||(e.uniform1iv(this.addr,a),ls(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||$o,a[e])}function Xs(e){switch(e){case 5126:return js;case 35664:return Ms;case 35665:return Ns;case 35666:return Ps;case 35674:return Fs;case 35675:return Is;case 35676:return Ls;case 5124:case 35670:return Rs;case 35667:case 35671:return zs;case 35668:case 35672:return Bs;case 35669:case 35673:return Vs;case 5125:return Hs;case 36294:return Us;case 36295:return Ws;case 36296:return Gs;case 35678:case 36198:case 36298:case 36306:case 35682:return Ks;case 35679:case 36299:case 36307:return qs;case 35680:case 36300:case 36308:case 36293:return Js;case 36289:case 36303:case 36311:case 36292:return Ys}}var Zs=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=As(t.type)}},Qs=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Xs(t.type)}},$s=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ec=/(\w+)(\])?(\[|\.)?/g;function tc(e,t){e.seq.push(t),e.map[t.id]=t}function nc(e,t,n){let r=e.name,i=r.length;for(ec.lastIndex=0;;){let a=ec.exec(r),o=ec.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){tc(n,l===void 0?new Zs(s,e,t):new Qs(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new $s(s),tc(n,e)),n=e}}}var rc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);nc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ic(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ac=37297,oc=0;function sc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var cc=new H;function lc(e){Kt._getMatrix(cc,Kt.workingColorSpace,e);let t=`mat3( ${cc.elements.map(e=>e.toFixed(4))} )`;switch(Kt.getTransfer(e)){case Xe:return[t,`LinearTransferOETF`];case Ze:return[t,`sRGBTransferOETF`];default:return L(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function uc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+sc(e.getShaderSource(t),r)}return i}function dc(e,t){let n=lc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var fc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function pc(e,t){let n=fc[t];return n===void 0?(L(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var mc=new V;function hc(){return Kt.getLuminanceCoefficients(mc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${mc.x.toFixed(4)}, ${mc.y.toFixed(4)}, ${mc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function gc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(yc).join(`
`)}function _c(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function vc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function yc(e){return e!==``}function bc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function xc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cc(e){return e.replace(Sc,Tc)}var wc=new Map;function Tc(e,t){let n=G[t];if(n===void 0){let e=wc.get(t);if(e!==void 0)n=G[e],L(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return Cc(n)}var Ec=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Dc(e){return e.replace(Ec,Oc)}function Oc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function kc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Ac={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function jc(e){return Ac[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Mc={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function Nc(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Mc[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var Pc={302:`ENVMAP_MODE_REFRACTION`};function Fc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Pc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Ic={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Lc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Ic[e.combine]||`ENVMAP_BLENDING_NONE`}function Rc(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function zc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=jc(n),l=Nc(n),u=Fc(n),d=Lc(n),f=Rc(n),p=gc(n),m=_c(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(yc).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(yc).join(`
`),_.length>0&&(_+=`
`)):(g=[kc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(yc).join(`
`),_=[kc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:G.tonemapping_pars_fragment,n.toneMapping===0?``:pc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,G.colorspace_pars_fragment,dc(`linearToOutputTexel`,n.outputColorSpace),hc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(yc).join(`
`)),o=Cc(o),o=bc(o,n),o=xc(o,n),s=Cc(s),s=bc(s,n),s=xc(s,n),o=Dc(o),s=Dc(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=ic(i,i.VERTEX_SHADER,y),S=ic(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=uc(i,x,`vertex`),n=uc(i,S,`fragment`);R(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):L(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new rc(i,h),T=vc(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,ac)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=oc++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Bc=0,Vc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Hc(e),t.set(e,n)),n}},Hc=class{constructor(e){this.id=Bc++,this.code=e,this.usedTimes=0}};function Uc(e){return e===1030||e===37490||e===36285}function Wc(e,t,n,r,i,a){let o=new bn,s=new Vc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&L(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,ee,O,k;if(C){let e=uo[C];D=e.vertexShader,ee=e.fragmentShader}else{D=i.vertexShader,ee=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),te=e.state.buffers.depth.getReversed(),j=h.isInstancedMesh===!0,ne=h.isBatchedMesh===!0,M=!!i.map,re=!!i.matcap,ie=!!x,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,N=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,ve=i.transmission>0,ye=fe&&!!i.anisotropyMap,be=pe&&!!i.clearcoatMap,xe=pe&&!!i.clearcoatNormalMap,Se=pe&&!!i.clearcoatRoughnessMap,Ce=ge&&!!i.iridescenceMap,we=ge&&!!i.iridescenceThicknessMap,Te=_e&&!!i.sheenColorMap,Ee=_e&&!!i.sheenRoughnessMap,De=!!i.specularMap,Oe=!!i.specularColorMap,ke=!!i.specularIntensityMap,Ae=ve&&!!i.transmissionMap,je=ve&&!!i.thicknessMap,Me=!!i.gradientMap,Ne=!!i.alphaMap,Pe=i.alphaTest>0,P=!!i.alphaHash,Fe=!!i.extensions,Ie=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ie=e.toneMapping);let Le={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:ee,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:ne,batchingColor:ne&&h._colorsTexture!==null,instancing:j,instancingColor:j&&h.instanceColor!==null,instancingMorph:j&&h.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Kt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:M,matcap:re,envMap:ie,envMapMode:ie&&x.mapping,envMapCubeUVHeight:S,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&Uc(i.normalMap.format),metalnessMap:N,roughnessMap:de,anisotropy:fe,anisotropyMap:ye,clearcoat:pe,clearcoatMap:be,clearcoatNormalMap:xe,clearcoatRoughnessMap:Se,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:Ce,iridescenceThicknessMap:we,sheen:_e,sheenColorMap:Te,sheenRoughnessMap:Ee,specularMap:De,specularColorMap:Oe,specularIntensityMap:ke,transmission:ve,transmissionMap:Ae,thicknessMap:je,gradientMap:Me,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ne,alphaTest:Pe,alphaHash:P,combine:i.combine,mapUv:M&&m(i.map.channel),aoMapUv:ae&&m(i.aoMap.channel),lightMapUv:oe&&m(i.lightMap.channel),bumpMapUv:se&&m(i.bumpMap.channel),normalMapUv:ce&&m(i.normalMap.channel),displacementMapUv:le&&m(i.displacementMap.channel),emissiveMapUv:ue&&m(i.emissiveMap.channel),metalnessMapUv:N&&m(i.metalnessMap.channel),roughnessMapUv:de&&m(i.roughnessMap.channel),anisotropyMapUv:ye&&m(i.anisotropyMap.channel),clearcoatMapUv:be&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:xe&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:Ce&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:we&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:Ee&&m(i.sheenRoughnessMap.channel),specularMapUv:De&&m(i.specularMap.channel),specularColorMapUv:Oe&&m(i.specularColorMap.channel),specularIntensityMapUv:ke&&m(i.specularIntensityMap.channel),transmissionMapUv:Ae&&m(i.transmissionMap.channel),thicknessMapUv:je&&m(i.thicknessMap.channel),alphaMapUv:Ne&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ce||fe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(M||Ne),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:te,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ie,decodeVideoTexture:M&&i.map.isVideoTexture===!0&&Kt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&Kt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Fe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Fe&&i.extensions.multiDraw===!0||ne)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Le.vertexUv1s=c.has(1),Le.vertexUv2s=c.has(2),Le.vertexUv3s=c.has(3),c.clear(),Le}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=uo[t];n=Xi.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new zc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Gc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Kc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function qc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Jc(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Kc),r.length>1&&r.sort(t||qc),i.length>1&&i.sort(t||qc)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Yc(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Jc,e.set(t,[i])):n>=r.length?(i=new Jc,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Xc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new U};break;case`SpotLight`:n={position:new V,direction:new V,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}function Zc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Qc=0;function $c(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function el(e){let t=new Xc,n=Zc(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new V);let i=new V,a=new ln,o=new ln;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort($c);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=K.LTC_FLOAT_1,r.rectAreaLTC2=K.LTC_FLOAT_2):(r.rectAreaLTC1=K.LTC_HALF_1,r.rectAreaLTC2=K.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Qc++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function tl(e){let t=new el(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function nl(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new tl(e),t.set(n,[a])):r>=i.length?(a=new tl(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var rl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,il=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,al=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],ol=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],sl=new ln,cl=new V,ll=new V;function ul(e,t,n){let r=new Ti,i=new B,a=new B,o=new rn,s=new na,c=new ra,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},p=new $i({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:rl,fragmentShader:il}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let g=new zr;g.setAttribute(`position`,new W(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new li(g,p),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let y=this.type;this.render=function(t,n,s){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||t.length===0)return;this.type===2&&(L(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let m=y!==this.type;m&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){L(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let g=d.getFrameExtents();i.multiply(g),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/g.x),i.x=a.x*g.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/g.y),i.y=a.y*g.y,d.mapSize.y=a.y));let _=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=_,d.map===null||m===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){L(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new on(i.x,i.y,{format:ae,type:T,minFilter:h,magFilter:h,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Pi(i.x,i.y,w),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ne,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=f,d.map.depthTexture.magFilter=f}else l.isPointLight?(d.map=new Vo(i.x),d.map.depthTexture=new Fi(i.x,C)):(d.map=new on(i.x,i.y),d.map.depthTexture=new Pi(i.x,i.y,C)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ne,this.type===1?(d.map.depthTexture.compareFunction=_?518:515,d.map.depthTexture.minFilter=h,d.map.depthTexture.magFilter=h):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=f,d.map.depthTexture.magFilter=f);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let v=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<v;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),cl.setFromMatrixPosition(l.matrixWorld),e.position.copy(cl),ll.copy(e.position),ll.add(al[t]),e.up.copy(ol[t]),e.lookAt(ll),e.updateMatrixWorld(),n.makeTranslation(-cl.x,-cl.y,-cl.z),sl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(sl,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(o)}r=d.getFrustum(t),S(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&b(d,s),d.needsUpdate=!1}y=this.type,v.needsUpdate=!1,e.setRenderTarget(c,l,d)};function b(n,r){let a=t.update(_);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null?n.mapPass=new on(i.x,i.y,{format:ae,type:T}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,_,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,_,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=x(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)S(c[e],i,a,o,s)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function dl(e,t){function n(){let t=!1,n=new rn,r=null,i=new rn(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?N(e.DEPTH_TEST):de(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=dt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?N(e.STENCIL_TEST):de(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new U(0,0,0),T=0,E=!1,D=null,ee=null,O=null,k=null,A=null,te=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,ne=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),j=ne>=2):(ne=parseFloat(/^WebGL (\d)/.exec(M)[1]),j=ne>=1);let re=null,ie={},ae=e.getParameter(e.SCISSOR_BOX),oe=e.getParameter(e.VIEWPORT),se=new rn().fromArray(ae),ce=new rn().fromArray(oe);function le(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ue={};ue[e.TEXTURE_2D]=le(e.TEXTURE_2D,e.TEXTURE_2D,1),ue[e.TEXTURE_CUBE_MAP]=le(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[e.TEXTURE_2D_ARRAY]=le(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ue[e.TEXTURE_3D]=le(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),N(e.DEPTH_TEST),o.setFunc(3),ye(!1),be(1),N(e.CULL_FACE),_e(0);function N(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function de(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function fe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function pe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function me(t){return h!==t&&(e.useProgram(t),h=t,!0)}let he={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};he[103]=e.MIN,he[104]=e.MAX;let ge={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function _e(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(de(e.BLEND),g=!1);else if(g===!1&&(N(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:R(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:R(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:R(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:R(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a=a||n,o=o||r,s=s||i,(n!==v||a!==x)&&(e.blendEquationSeparate(he[n],he[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ge[r],ge[i],ge[o],ge[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ve(t,n){t.side===2?de(e.CULL_FACE):N(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ye(r),t.blending===1&&t.transparent===!1?_e(0):_e(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Se(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?N(e.SAMPLE_ALPHA_TO_COVERAGE):de(e.SAMPLE_ALPHA_TO_COVERAGE)}function ye(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function be(t){t===0?de(e.CULL_FACE):(N(e.CULL_FACE),t!==ee&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),ee=t}function xe(t){t!==O&&(j&&e.lineWidth(t),O=t)}function Se(t,n,r){t?(N(e.POLYGON_OFFSET_FILL),(k!==n||A!==r)&&(k=n,A=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):de(e.POLYGON_OFFSET_FILL)}function Ce(t){t?N(e.SCISSOR_TEST):de(e.SCISSOR_TEST)}function we(t){t===void 0&&(t=e.TEXTURE0+te-1),re!==t&&(e.activeTexture(t),re=t)}function Te(t,n,r){r===void 0&&(r=re===null?e.TEXTURE0+te-1:re);let i=ie[r];i===void 0&&(i={type:void 0,texture:void 0},ie[r]=i),(i.type!==t||i.texture!==n)&&(re!==r&&(e.activeTexture(r),re=r),e.bindTexture(t,n||ue[t]),i.type=t,i.texture=n)}function Ee(){let t=ie[re];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function De(){try{e.compressedTexImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Oe(){try{e.compressedTexImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function ke(){try{e.texSubImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Ae(){try{e.texSubImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function je(){try{e.compressedTexSubImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Me(){try{e.compressedTexSubImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Ne(){try{e.texStorage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Pe(){try{e.texStorage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function P(){try{e.texImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Fe(){try{e.texImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Ie(t){return d[t]===void 0?e.getParameter(t):d[t]}function Le(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function F(t){se.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),se.copy(t))}function Re(t){ce.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ce.copy(t))}function I(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function ze(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},re=null,ie={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new U(0,0,0),T=0,E=!1,D=null,ee=null,O=null,k=null,A=null,se.set(0,0,e.canvas.width,e.canvas.height),ce.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:N,disable:de,bindFramebuffer:fe,drawBuffers:pe,useProgram:me,setBlending:_e,setMaterial:ve,setFlipSided:ye,setCullFace:be,setLineWidth:xe,setPolygonOffset:Se,setScissorTest:Ce,activeTexture:we,bindTexture:Te,unbindTexture:Ee,compressedTexImage2D:De,compressedTexImage3D:Oe,texImage2D:P,texImage3D:Fe,pixelStorei:Le,getParameter:Ie,updateUBOMapping:I,uniformBlockBinding:ze,texStorage2D:Ne,texStorage3D:Pe,texSubImage2D:ke,texSubImage3D:Ae,compressedTexSubImage2D:je,compressedTexSubImage3D:Me,scissor:F,viewport:Re,reset:Be}}function fl(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new B,y=new WeakMap,b=new Set,x,S=new WeakMap,C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):it(`canvas`)}function T(e,t,n){let r=1,i=Ee(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=w(n,a));let o=t?w(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),L(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&L(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(t){e.generateMipmap(t)}function ee(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function O(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];L(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||L(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Xe:Kt.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function k(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,L(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function A(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function te(e){let t=e.target;t.removeEventListener(`dispose`,te),ne(t),t.isVideoTexture&&y.delete(t),t.isHTMLTexture&&b.delete(t)}function j(e){let t=e.target;t.removeEventListener(`dispose`,j),ie(t)}function ne(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=S.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&re(e),Object.keys(i).length===0&&S.delete(n)}r.remove(e)}function re(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=S.get(i);delete a[n.__cacheKey],o.memory.textures--}function ie(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let ae=0;function oe(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function se(t,i){let a=r.get(t);if(t.isVideoTexture&&we(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)L(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)L(`WebGLRenderer: Texture marked for update but image is incomplete`);else{me(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let ce={[l]:e.REPEAT,[u]:e.CLAMP_TO_EDGE,[d]:e.MIRRORED_REPEAT},le={[f]:e.NEAREST,[p]:e.NEAREST_MIPMAP_NEAREST,[m]:e.NEAREST_MIPMAP_LINEAR,[h]:e.LINEAR,[g]:e.LINEAR_MIPMAP_NEAREST,[_]:e.LINEAR_MIPMAP_LINEAR},ue={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function N(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&L(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ce[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ce[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ce[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,le[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,le[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ue[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function de(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,te));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let s=oe(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&re(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function fe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function pe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=fe(n.start,r.width,4),c=fe(t.start,r.width,4);n.start<=i+1&&a===c&&fe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function me(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=de(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Kt.getPrimaries(Kt.workingColorSpace),r=o.colorSpace===``?null:Kt.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=T(o.image,!1,i.maxTextureSize);t=Te(o,t);let r=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=O(o.internalFormat,r,f,o.normalized,o.colorSpace,o.isVideoTexture);N(c,o);let m,h=o.mipmaps,g=o.isVideoTexture!==!0,_=d.__version===void 0||l===!0,v=u.dataReady,y=A(o,t);if(o.isDepthTexture)p=k(o.format===M,o.type),_&&(g?n.texStorage2D(e.TEXTURE_2D,1,p,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,p,t.width,t.height,0,r,f,null));else if(o.isDataTexture){if(h.length>0){g&&_&&n.texStorage2D(e.TEXTURE_2D,y,p,h[0].width,h[0].height);for(let t=0,i=h.length;t<i;t++)m=h[t],g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,f,m.data):n.texImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,r,f,m.data);o.generateMipmaps=!1}else g?(_&&n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height),v&&pe(o,t,r,f)):n.texImage2D(e.TEXTURE_2D,0,p,t.width,t.height,0,r,f,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){g&&_&&n.texStorage3D(e.TEXTURE_2D_ARRAY,y,p,h[0].width,h[0].height,t.depth);for(let i=0,a=h.length;i<a;i++)if(m=h[i],o.format!==1023){if(r!==null){if(g){if(v){if(o.layerUpdates.size>0){let t=oo(m.width,m.height,o.format,o.type);for(let a of o.layerUpdates){let o=m.data.subarray(a*t/m.data.BYTES_PER_ELEMENT,(a+1)*t/m.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,m.width,m.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,m.width,m.height,t.depth,r,m.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,p,m.width,m.height,t.depth,0,m.data,0,0)}else L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,m.width,m.height,t.depth,r,f,m.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,p,m.width,m.height,t.depth,0,r,f,m.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{g&&_&&n.texStorage2D(e.TEXTURE_2D,y,p,h[0].width,h[0].height);for(let t=0,i=h.length;t<i;t++)m=h[t],o.format===1023?g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,f,m.data):n.texImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,r,f,m.data):r===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,m.data):n.compressedTexImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,m.data)}}else if(o.isDataArrayTexture){if(g){if(_&&n.texStorage3D(e.TEXTURE_2D_ARRAY,y,p,t.width,t.height,t.depth),v){if(o.layerUpdates.size>0){let i=oo(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,f,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,f,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,p,t.width,t.height,t.depth,0,r,f,t.data)}else if(o.isData3DTexture)g?(_&&n.texStorage3D(e.TEXTURE_3D,y,p,t.width,t.height,t.depth),v&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,f,t.data)):n.texImage3D(e.TEXTURE_3D,0,p,t.width,t.height,t.depth,0,r,f,t.data);else if(o.isFramebufferTexture){if(_){if(g)n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<y;t++)n.texImage2D(e.TEXTURE_2D,t,p,i,a,0,r,f,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),b.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=Ee(h[0]);n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height)}for(let t=0,i=h.length;t<i;t++)m=h[t],g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,f,m):n.texImage2D(e.TEXTURE_2D,t,p,r,f,m);o.generateMipmaps=!1}else if(g){if(_){let r=Ee(t);n.texStorage2D(e.TEXTURE_2D,y,p,r.width,r.height)}v&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,f,t)}else n.texImage2D(e.TEXTURE_2D,0,p,r,f,t);E(o)&&D(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function he(t,o,s){if(o.image.length!==6)return;let c=de(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Kt.getPrimaries(Kt.workingColorSpace),r=o.colorSpace===``?null:Kt.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Te(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=O(o.internalFormat,g,_,o.normalized,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=A(o,h);N(e.TEXTURE_CUBE_MAP,o);let C;if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=Ee(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}E(o)&&D(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ge(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=O(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Se(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function _e(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=k(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ce(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Se(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Se(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=O(o.internalFormat,c,l,o.normalized,o.colorSpace);Ce(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Se(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Se(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ve(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,l.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,te)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),N(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else se(i.depthTexture,0);let u=l.__webglTexture,d=Se(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ye(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ve(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?ve(i.__webglFramebuffer[0],t,0):ve(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),_e(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),_e(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}let be=[],xe=[];function Se(e){return Math.min(i.maxSamples,e.samples)}function Ce(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function we(e){let t=o.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function Te(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Kt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&L(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):R(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ee(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=ae;return e>=i.maxTextures&&L(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ae+=1,e},this.resetTextureUnits=function(){ae=0},this.getTextureUnits=function(){return ae},this.setTextureUnits=function(e){ae=e},this.setTexture2D=se,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?me(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?me(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?he(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ge(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ye(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,j);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Ce(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=O(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Se(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),_e(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),N(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ge(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ge(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);E(i)&&D(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),N(c,a),ge(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),E(a)&&D(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),N(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ge(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ge(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);E(i)&&D(r),n.unbindTexture()}t.depthBuffer&&ye(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(E(a)){let t=ee(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),D(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(Ce(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(be.length=0,xe.length=0,be.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(be.push(l),xe.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,xe)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,be))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ye,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=Ce,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function pl(e,t){function n(n,r=``){let i,a=Kt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var ml=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,gl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ii(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new $i({vertexShader:ml,fragmentShader:hl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new li(new Hi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_l=class extends ft{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new gl,g={},_=t.getContextAttributes(),y=null,b=null,x=[],S=[],w=new B,T=null,E=null,D=new Ia;D.viewport=new rn;let O=new Ia;O.viewport=new rn;let k=[D,O],A=new Ua,te=null,re=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new zn,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new zn,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new zn,x[e]=t),t.getHandSpace()};function ie(e){let t=S.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ae(){r.removeEventListener(`select`,ie),r.removeEventListener(`selectstart`,ie),r.removeEventListener(`selectend`,ie),r.removeEventListener(`squeeze`,ie),r.removeEventListener(`squeezestart`,ie),r.removeEventListener(`squeezeend`,ie),r.removeEventListener(`end`,ae),r.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<x.length;e++){let t=S[e];t!==null&&(S[e]=null,x[e].disconnect(t))}te=null,re=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(y),f=null,d=null,u=null,r=null,b=null,pe.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(w.width,w.height,!1),E!==null){let e=E.camera;e.fov=E.fov,e.zoom=E.zoom,e.updateProjectionMatrix(),E=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,ie),r.addEventListener(`selectstart`,ie),r.addEventListener(`selectend`,ie),r.addEventListener(`squeeze`,ie),r.addEventListener(`squeezestart`,ie),r.addEventListener(`squeezeend`,ie),r.addEventListener(`end`,ae),r.addEventListener(`inputsourceschange`,oe),_.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(w),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?M:ne,a=_.stencil?ee:C);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new on(d.textureWidth,d.textureHeight,{format:j,type:v,depthTexture:new Pi(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new on(f.framebufferWidth,f.framebufferHeight,{format:j,type:v,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),pe.setContext(r),pe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=S.indexOf(n);r>=0&&(S[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=S.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=S.length){S.push(n),r=e;break}else if(S[e]===null){S[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}let se=new V,ce=new V;function le(e,t,n){se.setFromMatrixPosition(t.matrixWorld),ce.setFromMatrixPosition(n.matrixWorld);let r=se.distanceTo(ce),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ue(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),A.near=O.near=D.near=t,A.far=O.far=D.far=n,(te!==A.near||re!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),te=A.near,re=A.far),A.layers.mask=e.layers.mask|6,D.layers.mask=A.layers.mask&-5,O.layers.mask=A.layers.mask&-3;let i=e.parent,a=A.cameras;ue(A,i);for(let e=0;e<a.length;e++)ue(a[e],i);a.length===2?le(A,D,O):A.projectionMatrix.copy(D.projectionMatrix),E===null&&e.isPerspectiveCamera&&(E={camera:e,fov:e.fov,zoom:e.zoom}),N(e,A,i)};function N(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=gt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(A)},this.getCameraTexture=function(e){return g[e]};let de=null;function fe(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==A.cameras.length&&(A.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=k[n];o===void 0&&(o=new Ia,o.layers.enable(n),o.viewport=new rn,k[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(A.matrix.copy(o.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),i===!0&&A.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Ii,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=S[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}de&&de(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let pe=new co;pe.setAnimationLoop(fe),this.setAnimationLoop=function(e){de=e},this.dispose=function(){}}},vl=new ln,yl=new H;yl.set(-1,0,0,0,1,0,0,0,1);function bl(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Yi(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(vl.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(yl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function xl(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return R(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=_(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?L(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):L(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var Sl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Cl=null;function wl(){return Cl===null&&(Cl=new fi(Sl,16,16,ae,T),Cl.name=`DFG_LUT`,Cl.minFilter=h,Cl.magFilter=h,Cl.wrapS=u,Cl.wrapT=u,Cl.generateMipmaps=!1,Cl.needsUpdate=!0),Cl}var Tl=class{constructor(e={}){let{canvas:t=at(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=v}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([se,oe,ie]),g=new Set([v,C,x,ee,E,D]),y=new Uint32Array(4),b=new Int32Array(4),S=new V,w=null,O=null,k=[],A=[],te=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let j=this,ne=!1,M=null,re=null,ae=null,ce=null;this._outputColorSpace=Je;let le=0,ue=0,N=null,de=-1,fe=null,pe=new rn,me=new rn,he=null,ge=new U(0),_e=0,ve=t.width,ye=t.height,be=1,xe=null,Se=null,Ce=new rn(0,0,ve,ye),we=new rn(0,0,ve,ye),Te=!1,Ee=new Ti,De=!1,Oe=!1,ke=new ln,Ae=new V,je=new rn,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ne=!1;function Pe(){return N===null?be:1}let P=n;function Fe(e,n){return t.getContext(e,n)}let Ie,Le,F,Re,I,ze,Be,Ve,He,Ue,We,Ge,Ke,qe,Ye,Xe,Ze,Qe,$e,et,nt,rt,it;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,lt,!1),t.addEventListener(`webglcontextrestored`,dt,!1),t.addEventListener(`webglcontextcreationerror`,ft,!1),P===null){let t=`webgl2`;if(P=Fe(t,e),P===null)throw Fe(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ot()}catch(e){throw t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,ft,!1),R(`WebGLRenderer: `+e.message),e}function ot(){Ie=new Uo(P),Ie.init(),nt=new pl(P,Ie),Le=new vo(P,Ie,e,nt),F=new dl(P,Ie),Le.reversedDepthBuffer&&d&&F.buffers.depth.setReversed(!0),re=P.createFramebuffer(),ae=P.createFramebuffer(),ce=P.createFramebuffer(),Re=new Ko(P),I=new Gc,ze=new fl(P,Ie,F,I,Le,nt,Re),Be=new Ho(j),Ve=new lo(P),rt=new go(P,Ve),He=new Wo(P,Ve,Re,rt),Ue=new Jo(P,He,Ve,rt,Re),Qe=new qo(P,Le,ze),Ye=new yo(I),We=new Wc(j,Be,Ie,Le,rt,Ye),Ge=new bl(j,I),Ke=new Yc,qe=new nl(Ie),Ze=new ho(j,Be,F,Ue,p,s),Xe=new ul(j,Ue,Le),it=new xl(P,Re,Le,F),$e=new _o(P,Ie,Re),et=new Go(P,Ie,Re),Re.programs=We.programs,j.capabilities=Le,j.extensions=Ie,j.properties=I,j.renderLists=Ke,j.shadowMap=Xe,j.state=F,j.info=Re}m!==1009&&(te=new Xo(m,t.width,t.height,o,r,i));let ct=new _l(j,P);this.xr=ct,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=Ie.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ie.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&(be=e,this.setSize(ve,ye,!1))},this.getSize=function(e){return e.set(ve,ye)},this.setSize=function(e,n,r=!0){ct.isPresenting?L(`WebGLRenderer: Can't change size while VR device is presenting.`):(ve=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),te!==null&&te.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ve*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){ve=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)R(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){L(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}te.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(pe)},this.getViewport=function(e){return e.copy(Ce)},this.setViewport=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),F.viewport(pe.copy(Ce).multiplyScalar(be).round())},this.getScissor=function(e){return e.copy(we)},this.setScissor=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),F.scissor(me.copy(we).multiplyScalar(be).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(e){F.setScissorTest(Te=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(Ze.getClearColor())},this.setClearColor=function(){Ze.setClearColor(...arguments)},this.getClearAlpha=function(){return Ze.getClearAlpha()},this.setClearAlpha=function(){Ze.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Ze.getClearColor(),r=Ze.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(y[0]=i,y[1]=a,y[2]=o,y[3]=r,P.clearBufferuiv(P.COLOR,0,y)):(b[0]=i,b[1]=a,b[2]=o,b[3]=r,P.clearBufferiv(P.COLOR,0,b))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),M=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,ft,!1),Ze.dispose(),Ke.dispose(),qe.dispose(),I.dispose(),Be.dispose(),Ue.dispose(),rt.dispose(),it.dispose(),We.dispose(),ct.dispose(),ct.removeEventListener(`sessionstart`,vt),ct.removeEventListener(`sessionend`,yt),bt.stop()};function lt(e){e.preventDefault(),st(`WebGLRenderer: Context Lost.`),ne=!0}function dt(){st(`WebGLRenderer: Context Restored.`),ne=!1;let e=Re.autoReset,t=Xe.enabled,n=Xe.autoUpdate,r=Xe.needsUpdate,i=Xe.type;ot(),Re.autoReset=e,Xe.enabled=t,Xe.autoUpdate=n,Xe.needsUpdate=r,Xe.type=i}function ft(e){R(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function pt(e){let t=e.target;t.removeEventListener(`dispose`,pt),mt(t)}function mt(e){ht(e),I.remove(e)}function ht(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){We.releaseProgram(e)}),e.isShaderMaterial&&We.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Me);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=At(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=He.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;rt.setup(i,r,s,n,c);let h,g=$e;if(c!==null&&(h=Ve.get(c),g=et,g.setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*Pe()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*Pe()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(Ie.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ve.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function gt(e,t,n,r){M!==null&&e.isNodeMaterial&&M.setObject(r,e),De===!0&&Ye.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Et(e,t,r),e.side=0,e.needsUpdate=!0,Et(e,t,r),e.side=2):Et(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),M!==null&&M.renderStart(e,t,n),O=qe.get(n),O.init(t),A.push(O),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(O.pushLight(e),e.castShadow&&O.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(O.pushLight(e),e.castShadow&&O.pushShadow(e))}),O.setupLights(),M!==null&&M.updateLights(O.state.lightsArray),Oe=this.localClippingEnabled,De=Ye.init(this.clippingPlanes,Oe),De===!0&&Ye.setGlobalState(this.clippingPlanes,t),M!==null&&Xe.render(O.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];gt(o,n,t,e),r.add(o)}else gt(i,n,t,e),r.add(i)}}),O=A.pop(),M!==null&&M.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ie.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _t=null;function z(e){_t&&_t(e)}function vt(){bt.stop()}function yt(){bt.start()}let bt=new co;bt.setAnimationLoop(z),typeof self<`u`&&bt.setContext(self),this.setAnimationLoop=function(e){_t=e,ct.setAnimationLoop(e),e===null?bt.stop():bt.start()},ct.addEventListener(`sessionstart`,vt),ct.addEventListener(`sessionend`,yt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){R(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ne===!0)return;M!==null&&M.renderStart(e,t);let n=ct.enabled===!0&&ct.isPresenting===!0,r=te!==null&&(N===null||n)&&te.begin(j,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(te===null||te.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(t),t=ct.getCamera()),e.isScene===!0&&e.onBeforeRender(j,e,t,N),O=qe.get(e,A.length),O.init(t),O.state.textureUnits=ze.getTextureUnits(),A.push(O),ke.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),Ee.setFromProjectionMatrix(ke,tt,t.reversedDepth),Oe=this.localClippingEnabled,De=Ye.init(this.clippingPlanes,Oe),w=Ke.get(e,k.length),w.init(),k.push(w),ct.enabled===!0&&ct.isPresenting===!0){let e=j.xr.getDepthSensingMesh();e!==null&&xt(e,t,-1/0,j.sortObjects)}xt(e,t,0,j.sortObjects),w.finish(),M!==null&&M.updateLights(O.state.lightsArray),j.sortObjects===!0&&w.sort(xe,Se),Ne=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,Ne&&Ze.addToRenderList(w,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),De===!0&&Ye.beginShadows();let i=O.state.shadowsArray;if(Xe.render(i,e,t),De===!0&&Ye.endShadows(),(r&&te.hasRenderPass())===!1){let n=w.opaque,r=w.transmissive;if(O.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Ct(n,r,e,i[t]);Ne&&Ze.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];St(w,e,n,n.viewport)}}else r.length>0&&Ct(n,r,e,t),Ne&&Ze.render(e),St(w,e,t)}N!==null&&ue===0&&(ze.updateMultisampleRenderTarget(N),ze.updateRenderTargetMipmap(N)),r&&te.end(j),e.isScene===!0&&e.onAfterRender(j,e,t),rt.resetDefaultState(),de=-1,fe=null,A.pop(),A.length>0?(O=A[A.length-1],ze.setTextureUnits(O.state.textureUnits),De===!0&&Ye.setGlobalState(j.clippingPlanes,O.state.camera)):O=null,k.pop(),w=k.length>0?k[k.length-1]:null,M!==null&&M.renderEnd()};function xt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)O.pushLightProbeGrid(e);else if(e.isLight)O.pushLight(e),e.castShadow&&O.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(Ee)){r&&je.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ke);let i=Ue.update(e),a=e.material;a.visible&&w.push(e,i,a,n,je.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(Ee))){let i=Ue.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),je.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),je.copy(e.boundingSphere.center)),je.applyMatrix4(e.matrixWorld).applyMatrix4(ke)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&w.push(e,i,c,n,je.z,s,t)}}else a.visible&&w.push(e,i,a,n,je.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)xt(i[e],t,n,r)}function St(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;O.setupLightsView(n),De===!0&&Ye.setGlobalState(j.clippingPlanes,n),r&&F.viewport(pe.copy(r)),i.length>0&&wt(i,t,n),a.length>0&&wt(a,t,n),o.length>0&&wt(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function Ct(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(O.state.transmissionRenderTarget[r.id]===void 0){let e=Ie.has(`EXT_color_buffer_half_float`)||Ie.has(`EXT_color_buffer_float`);O.state.transmissionRenderTarget[r.id]=new on(1,1,{generateMipmaps:!0,type:e?T:v,minFilter:_,samples:Math.max(4,Le.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Kt.workingColorSpace})}let a=O.state.transmissionRenderTarget[r.id],o=r.viewport||pe;a.setSize(o.z*j.transmissionResolutionScale,o.w*j.transmissionResolutionScale);let s=j.getRenderTarget(),c=j.getActiveCubeFace(),l=j.getActiveMipmapLevel();j.setRenderTarget(a),j.getClearColor(ge),_e=j.getClearAlpha(),_e<1&&j.setClearColor(0xffffff,.5),j.clear(),Ne&&Ze.render(n);let u=j.toneMapping;j.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),O.setupLightsView(r),De===!0&&Ye.setGlobalState(j.clippingPlanes,r),wt(e,n,r),ze.updateMultisampleRenderTarget(a),ze.updateRenderTargetMipmap(a),Ie.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Tt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(ze.updateMultisampleRenderTarget(a),ze.updateRenderTargetMipmap(a))}j.setRenderTarget(s,c,l),j.setClearColor(ge,_e),d!==void 0&&(r.viewport=d),j.toneMapping=u}function wt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Tt(o,t,n,s,l,c)}}function Tt(e,t,n,r,i,a){M!==null&&i.isNodeMaterial&&M.setObject(e,i),e.onBeforeRender(j,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(j,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,j.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,j.renderBufferDirect(n,t,r,i,e,a),i.side=2):j.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(j,t,n,r,i,a)}function Et(e,t,n){t.isScene!==!0&&(t=Me);let r=I.get(e),i=O.state.lights,a=O.state.shadowsArray,o=i.state.version,s=We.getParameters(e,i.state,a,t,n,O.state.lightProbeGridArray),c=We.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Be.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,pt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ot(e,s),d}else s.uniforms=We.getUniforms(e),M!==null&&e.isNodeMaterial&&M.build(e,n,s),e.onBeforeCompile(s,j),d=We.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ye.uniform),Ot(e,s),r.needsLights=Mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=O.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=rc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ot(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function kt(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];S.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(S))return n}return null}function At(e,t,n,r,i){t.isScene!==!0&&(t=Me),ze.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?j.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Kt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Be.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=j.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),y=O.state.lights;if(De===!0&&(Oe===!0||e!==fe)){let t=e===fe&&r.id===de;Ye.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ye.numPlanes||v.numIntersection!==Ye.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=O.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=Et(r,t,i),M&&r.isNodeMaterial&&M.onUpdateProgram(r,x,v));let S=!1,C=!1,w=!1,T=x.getUniforms(),E=v.uniforms;if(F.useProgram(x.program)&&(S=!0,C=!0,w=!0),r.id!==de&&(de=r.id,C=!0),v.needsLights){let e=kt(O.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||fe!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),T.setValue(P,`projectionMatrix`,e.projectionMatrix),T.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=T.map.cameraPosition;t!==void 0&&t.setValue(P,Ae.setFromMatrixPosition(e.matrixWorld)),Le.logarithmicDepthBuffer&&T.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&T.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,C=!0,w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&T.setValue(P,`sunShadowMap`,y.state.sunShadowMap,ze),y.state.directionalShadowMap.length>0&&T.setValue(P,`directionalShadowMap`,y.state.directionalShadowMap,ze),y.state.spotShadowMap.length>0&&T.setValue(P,`spotShadowMap`,y.state.spotShadowMap,ze),y.state.pointShadowMap.length>0&&T.setValue(P,`pointShadowMap`,y.state.pointShadowMap,ze)),i.isSkinnedMesh){T.setOptional(P,i,`bindMatrix`),T.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),T.setValue(P,`boneTexture`,e.boneTexture,ze))}i.isBatchedMesh&&(T.setOptional(P,i,`batchingTexture`),T.setValue(P,`batchingTexture`,i._matricesTexture,ze),T.setOptional(P,i,`batchingIdTexture`),T.setValue(P,`batchingIdTexture`,i._indirectTexture,ze),T.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&T.setValue(P,`batchingColorTexture`,i._colorsTexture,ze));let D=n.morphAttributes;if((D.position!==void 0||D.normal!==void 0||D.color!==void 0)&&Qe.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,T.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(E.envMapIntensity.value=t.environmentIntensity),E.dfgLUT!==void 0&&(E.dfgLUT.value=wl()),C){if(T.setValue(P,`toneMappingExposure`,j.toneMappingExposure),v.needsLights&&jt(E,w),a&&r.fog===!0&&Ge.refreshFogUniforms(E,a),Ge.refreshMaterialUniforms(E,r,be,ye,O.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;E.probesSH.value=e.texture,E.probesMin.value.copy(e.boundingBox.min),E.probesMax.value.copy(e.boundingBox.max),E.probesResolution.value.copy(e.resolution)}rc.upload(P,Dt(v),E,ze)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(rc.upload(P,Dt(v),E,ze),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&T.setValue(P,`center`,i.center),T.setValue(P,`modelViewMatrix`,i.modelViewMatrix),T.setValue(P,`normalMatrix`,i.normalMatrix),T.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];it.update(n,x),it.bind(n,x)}}return x}function jt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return le},this.getActiveMipmapLevel=function(){return ue},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,le=t,ue=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest,F.viewport(pe),F.scissor(me),F.setScissorTest(he),de=-1;return}if(o.__webglFramebuffer===void 0)ze.setupRenderTarget(e);else if(o.__hasExternalTextures)ze.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);ze.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&ze.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest}else pe.copy(Ce).multiplyScalar(be).floor(),me.copy(we).multiplyScalar(be).floor(),he=Te;if(n!==0&&(r=re),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(pe),F.scissor(me),F.setScissorTest(he),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}de=-1};function Nt(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Le.textureFormatReadable(e.format),t.__typeReadable=Le.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){F.bindFramebuffer(P.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=Nt(o);if(u.__formatReadable===!1){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,nt.convert(c),nt.convert(l),a)}finally{let e=N===null?null:I.get(N).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){F.bindFramebuffer(P.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let d=Nt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,nt.convert(l),nt.convert(u),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null);let p=N===null?null:I.get(N).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,p);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await ut(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(f),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;ze.setTexture2D(e,0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=nt.convert(t.format),_=nt.convert(t.type),v;t.isData3DTexture?(ze.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(ze.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(ze.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,o,s,f,p,o,s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,ae),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,ce);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,o,s,f,p,o,s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&ze.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?ze.setTextureCube(e,0):e.isData3DTexture?ze.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?ze.setTexture2DArray(e,0):ze.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){le=0,ue=0,N=null,F.reset(),rt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return tt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Kt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Kt._getUnpackColorSpace()}};function El(){return{uTime:{value:0},uSunDir:{value:new V(.4,.6,.5).normalize()},uSunColor:{value:new U(1,.95,.85)},uSkyZenith:{value:new U(.25,.45,.75)},uSkyHorizon:{value:new U(.75,.8,.85)},uFogColor:{value:new U(.75,.8,.85)},uDaylight:{value:1},uNight:{value:0},uWind:{value:new B(.2,.1)},uStorm:{value:0},uDig:{value:0},uCamps:{value:0},uCollapse:{value:0},uWithdraw:{value:0},uDust:{value:0}}}var Dl=new La(-1,1,1,-1,0,1),Ol=new class extends zr{constructor(){super(),this.setAttribute(`position`,new Dr([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new Dr([0,2,0,0,2,0],2))}},kl=class{constructor(e){this._mesh=new li(Ol,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Dl)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};function Al(e){"@babel/helpers - typeof";return Al=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},Al(e)}function jl(e,t){if(Al(e)!=`object`||!e)return e;var n;if(typeof Symbol<`u`&&(n=e[Symbol.toPrimitive])!==void 0){var r=n.call(e,t||`default`);if(Al(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Ml(e){var t=jl(e,`string`);return Al(t)==`symbol`?t:t+``}function q(e,t,n){return(t=Ml(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var Nl=e=>Math.min(1,Math.max(0,e)),Pl=(e,t,n)=>{let r=Nl((n-e)/(t-e));return r*r*(3-2*r)},Fl=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Il=`
uniform sampler2D tDepth;
uniform vec2 uNearFar;
uniform vec2 uTan;
float viewZ(vec2 uv) {
  float d = texture2D(tDepth, uv).r;
  return uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
}
`,Ll=`
varying vec2 vUv;
uniform vec2 uTexel;
${Il}
vec3 viewPos(vec2 uv) {
  float z = viewZ(uv);
  return vec3((uv * 2.0 - 1.0) * uTan * z, z);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec3 P = viewPos(vUv);
  float fade = 1.0 - smoothstep(90.0, 260.0, P.z);
  if (fade <= 0.0) { gl_FragColor = vec4(1.0); return; }
  vec3 r = viewPos(vUv + vec2(uTexel.x, 0.0)) - P;
  vec3 l = P - viewPos(vUv - vec2(uTexel.x, 0.0));
  vec3 t = viewPos(vUv + vec2(0.0, uTexel.y)) - P;
  vec3 b = P - viewPos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(r.z) < abs(l.z) ? r : l;
  vec3 dy = abs(t.z) < abs(b.z) ? t : b;
  vec3 N = normalize(cross(dy, dx));
  if (N.z > 0.0) N = -N;
  float R = 1.7 + P.z * 0.012;
  float rad = min(R / (P.z * uTan.y) * 0.5, 0.22);
  float ang = ign(gl_FragCoord.xy) * 6.2831853;
  float aspect = uTan.x / uTan.y;
  float sum = 0.0;
  for (int i = 0; i < AO_SAMPLES; i++) {
    float a = (float(i) + 0.5) / float(AO_SAMPLES);
    float th = ang + a * 6.2831853 * 3.0;
    vec2 o = vec2(cos(th) / aspect, sin(th)) * a * rad;
    vec3 v = viewPos(vUv + o) - P;
    float vv = dot(v, v);
    float vn = dot(v, N) - P.z * 0.0016 - 0.01;
    float w = max(R * R - vv, 0.0) / (R * R);
    sum += w * w * max(vn / sqrt(vv + 0.02), 0.0);
  }
  float ao = 1.0 - sum * 2.6 / float(AO_SAMPLES);
  gl_FragColor = vec4(mix(1.0, clamp(ao, 0.0, 1.0), fade));
}
`,Rl=`
varying vec2 vUv;
uniform sampler2D tAo;
uniform vec2 uTexel;
${Il}
void main() {
  float z = viewZ(vUv);
  float sum = 0.0;
  float ws = 0.0;
  for (int y = -2; y <= 1; y++) {
    for (int x = -2; x <= 1; x++) {
      vec2 o = (vec2(float(x), float(y)) + 0.5) * uTexel;
      float w = 1.0 / (0.02 + abs(viewZ(vUv + o) - z) / z * 12.0);
      sum += texture2D(tAo, vUv + o).r * w;
      ws += w;
    }
  }
  gl_FragColor = vec4(sum / ws);
}
`,zl=`
varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
uniform float uThreshold;
vec3 tap(vec2 o) { return min(texture2D(tMap, vUv + o * uTexel).rgb, vec3(9.0)); }
void main() {
  vec3 a = tap(vec2(-1.0, -1.0));
  vec3 b = tap(vec2(1.0, -1.0));
  vec3 c = tap(vec2(-1.0, 1.0));
  vec3 d = tap(vec2(1.0, 1.0));
  // Weighted by brightness so single glints do not flicker.
  vec4 w = 1.0 / (1.0 + vec4(max(a.r, max(a.g, a.b)), max(b.r, max(b.g, b.b)), max(c.r, max(c.g, c.b)), max(d.r, max(d.g, d.b))));
  vec3 s = (a * w.x + b * w.y + c * w.z + d * w.w) / dot(w, vec4(1.0));
  float l = max(s.r, max(s.g, s.b));
  float k = max(l - uThreshold, 0.0);
  gl_FragColor = vec4(s * (k / (k + 0.6)) * step(0.0001, l), 1.0);
}
`,Bl=`
varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
void main() {
  vec3 s = texture2D(tMap, vUv).rgb * 4.0;
  s += texture2D(tMap, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(1.0, -1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(-1.0, 1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(1.0, 1.0) * uTexel).rgb;
  gl_FragColor = vec4(s / 8.0, 1.0);
}
`,Vl=`
varying vec2 vUv;
uniform sampler2D tMap;
uniform sampler2D tFine;
uniform vec2 uTexel;
void main() {
  vec3 s = vec3(0.0);
  s += texture2D(tMap, vUv + vec2(-1.0, 0.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(1.0, 0.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(0.0, -1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(0.0, 1.0) * uTexel).rgb;
  s += (texture2D(tMap, vUv + vec2(-0.5, -0.5) * uTexel).rgb + texture2D(tMap, vUv + vec2(0.5, 0.5) * uTexel).rgb) * 2.0;
  gl_FragColor = vec4(texture2D(tFine, vUv).rgb + s / 8.0 * 0.85, 1.0);
}
`,Hl=`
varying vec2 vUv;
uniform sampler2D tMap;
uniform sampler2D tBloom;
uniform float uExposure;
uniform float uBloom;
uniform float uCool;
uniform float uAspect;
uniform vec2 uSunUv;
uniform vec3 uShaft;
#ifdef USE_AO
uniform sampler2D tAo;
#endif

// ACES filmic (Stephen Hill's fit), identical to three's ACESFilmicToneMapping.
vec3 fit(vec3 v) { return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081); }
vec3 aces(vec3 c) {
  const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  return clamp(O * fit(I * (c / 0.6)), 0.0, 1.0);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

uniform vec2 uPixel;
float lumaAt(vec2 uv) { vec3 v = texture2D(tMap, uv).rgb; return min(dot(v, vec3(0.2126, 0.7152, 0.0722)), 4.0); }

void main() {
  vec3 c = texture2D(tMap, vUv).rgb;
  // Crispness: bring out what differs from its neighbours, gently and without halos.
  {
    float here = min(dot(c, vec3(0.2126, 0.7152, 0.0722)), 4.0);
    float around = 0.25 * (lumaAt(vUv + vec2(uPixel.x, 0.0)) + lumaAt(vUv - vec2(uPixel.x, 0.0)) + lumaAt(vUv + vec2(0.0, uPixel.y)) + lumaAt(vUv - vec2(0.0, uPixel.y)));
    c *= 1.0 + clamp((here - around) / (here + around + 0.02) * 0.9, -0.16, 0.16);
  }
#ifdef USE_AO
  float ao = texture2D(tAo, vUv).r;
  c *= mix(vec3(1.0), mix(vec3(0.16, 0.13, 0.12), vec3(1.0), ao), 0.92);
#endif
  c += texture2D(tBloom, vUv).rgb * uBloom;
#ifdef USE_SHAFTS
  if (uShaft.r > 0.001) {
    vec2 d = (uSunUv - vUv) * 0.75 / 14.0;
    vec2 p = vUv + d * ign(gl_FragCoord.xy);
    float s = 0.0;
    float w = 1.0;
    for (int i = 0; i < 14; i++) {
      vec3 b = texture2D(tBloom, p).rgb;
      s += min(max(b.r, b.g), 2.0) * w;
      p += d;
      w *= 0.9;
    }
    c += uShaft * s * 0.011;
  }
#endif
  c = aces(c * uExposure);

  // A little fill light: what lies in shade under an open sky is never black.
  {
    float dim = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c *= 1.0 + mix(0.75, 0.45, uCool) * exp(-dim * 11.0);
  }

  // Grade: a touch of contrast and warmth in fair weather, cooler and quieter at night.
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, mix(1.1, 0.94, uCool));
  c = mix(c, c * c * (3.0 - 2.0 * c), mix(0.16, 0.1, uCool));
  vec3 shadowTint = mix(vec3(0.985, 0.995, 1.02), vec3(0.955, 1.0, 1.035), uCool);
  vec3 lightTint = mix(vec3(1.02, 1.005, 0.975), vec3(0.99, 1.0, 1.01), uCool);
  c *= mix(shadowTint, lightTint, smoothstep(0.1, 0.75, l));

  vec2 q = (vUv - 0.5) * vec2(mix(1.0, uAspect, 0.35), 1.0);
  c *= 1.0 - smoothstep(0.25, 1.05, length(q)) * 0.24;

  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`,Ul=5,Wl=class{static supported(e){return e.extensions.has(`EXT_color_buffer_float`)||e.extensions.has(`EXT_color_buffer_half_float`)}constructor(e,t){q(this,`renderer`,void 0),q(this,`scene`,void 0),q(this,`ao`,null),q(this,`aoBlur`,null),q(this,`down`,[]),q(this,`up`,[]),q(this,`quad`,new kl),q(this,`aoMat`,void 0),q(this,`aoBlurMat`,void 0),q(this,`brightMat`,void 0),q(this,`downMat`,void 0),q(this,`upMat`,void 0),q(this,`compositeMat`,void 0),q(this,`size`,new B),q(this,`sun`,new V),q(this,`sunDir`,new V),q(this,`origin`,new V),q(this,`lights`,[]),q(this,`lookAgain`,0),q(this,`cool`,.5),q(this,`width`,0),q(this,`height`,0),this.renderer=e,this.scene=new on(4,4,{type:T,format:j,minFilter:h,magFilter:h,samples:4,depthBuffer:!0,stencilBuffer:!1}),this.scene.depthTexture=new Pi(4,4,C),this.scene.depthTexture.minFilter=f,this.scene.depthTexture.magFilter=f;let n={type:T,format:j,minFilter:h,magFilter:h,wrapS:u,wrapT:u,depthBuffer:!1};for(let e=0;e<Ul;e++)this.down.push(new on(4,4,n));for(let e=0;e<4;e++)this.up.push(new on(4,4,n));let r={type:v,format:re,minFilter:h,magFilter:h,depthBuffer:!1};this.ao=new on(4,4,r),this.aoBlur=new on(4,4,r);let i=(e,t,n={})=>new $i({vertexShader:Fl,fragmentShader:e,uniforms:t,defines:n,depthTest:!1,depthWrite:!1,blending:0,toneMapped:!1}),a={value:new B(.3,5e3)},o={value:new B(1,1)},s={value:this.scene.depthTexture},c={value:new B};this.aoMat=i(Ll,{tDepth:s,uNearFar:a,uTan:o,uTexel:c},{AO_SAMPLES:t?11:7}),this.aoBlurMat=i(Rl,{tDepth:s,uNearFar:a,uTan:o,uTexel:c,tAo:{value:this.ao.texture}}),this.brightMat=i(zl,{tMap:{value:this.scene.texture},uTexel:{value:new B},uThreshold:{value:.95}}),this.downMat=i(Bl,{tMap:{value:null},uTexel:{value:new B}}),this.upMat=i(Vl,{tMap:{value:null},tFine:{value:null},uTexel:{value:new B}});let l={USE_AO:``};t&&(l.USE_SHAFTS=``),this.compositeMat=i(Hl,{uPixel:{value:new B(1,1)},tMap:{value:this.scene.texture},tBloom:{value:this.up[0].texture},tAo:{value:this.aoBlur.texture},uExposure:{value:1},uBloom:{value:.3},uCool:{value:0},uAspect:{value:1},uSunUv:{value:new B},uShaft:{value:new U(0,0,0)}},l)}get target(){return this.scene}resize(){this.renderer.getDrawingBufferSize(this.size);let e=Math.max(8,Math.floor(this.size.x)),t=Math.max(8,Math.floor(this.size.y));if(e===this.width&&t===this.height)return;this.width=e,this.height=t,this.scene.setSize(e,t);let n=Math.ceil(e/2),r=Math.ceil(t/2);this.ao?.setSize(n,r),this.aoBlur?.setSize(n,r),this.aoMat.uniforms.uTexel.value.set(1/n,1/r);for(let e=0;e<Ul;e++)this.down[e].setSize(Math.max(2,n>>e),Math.max(2,r>>e));for(let e=0;e<4;e++)this.up[e].setSize(Math.max(2,n>>e),Math.max(2,r>>e))}pass(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.quad.render(this.renderer)}findSun(e){this.lookAgain--<=0&&(this.lookAgain=90,this.lights=[],e.traverse(e=>{e.isDirectionalLight&&this.lights.push(e)}));let t=null;for(let e of this.lights)e.visible&&e.intensity>(t?.intensity??0)&&(t=e);return t}render(e,t){this.resize();let n=this.renderer,r=n.toneMappingExposure;n.setRenderTarget(this.scene),n.render(e,t);let i=n.info.autoReset;n.info.autoReset=!1;let a=Math.tan(t.fov*Math.PI/360)/t.zoom;this.aoMat.uniforms.uTan.value.set(a*t.aspect,a),this.aoMat.uniforms.uNearFar.value.set(t.near,t.far),this.ao&&this.aoBlur&&(this.pass(this.aoMat,this.ao),this.pass(this.aoBlurMat,this.aoBlur)),this.brightMat.uniforms.uTexel.value.set(1/this.width,1/this.height),this.brightMat.uniforms.uThreshold.value=1.05/Math.max(r,.2),this.pass(this.brightMat,this.down[0]);for(let e=1;e<Ul;e++){let t=this.down[e-1];this.downMat.uniforms.tMap.value=t.texture,this.downMat.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.downMat,this.down[e])}for(let e=3;e>=0;e--){let t=e===3?this.down[4]:this.up[e+1];this.upMat.uniforms.tMap.value=t.texture,this.upMat.uniforms.tFine.value=this.down[e].texture,this.upMat.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.upMat,this.up[e])}let o=this.compositeMat.uniforms,s=this.findSun(e),c=s?s.intensity*(s.color.r*.2126+s.color.g*.7152+s.color.b*.0722):0,l=s?1-Pl(.3,1.5,c):.5;this.cool+=(l-this.cool)*.06,o.uPixel.value.set(1/this.width,1/this.height),o.uExposure.value=r,o.uCool.value=this.cool,o.uAspect.value=this.width/this.height,o.uBloom.value=.1+this.cool*.16;let u=o.uShaft.value;if(u.setRGB(0,0,0),s){this.sunDir.setFromMatrixPosition(s.matrixWorld).sub(this.origin.setFromMatrixPosition(s.target.matrixWorld)).normalize(),this.sun.copy(this.sunDir).multiplyScalar(1e3).add(t.position).project(t);let e=+(this.sun.z<1&&this.sunDir.y>0),n=1-Pl(.9,1.7,Math.max(Math.abs(this.sun.x),Math.abs(this.sun.y)));o.uSunUv.value.set(this.sun.x*.5+.5,this.sun.y*.5+.5),u.copy(s.color).multiplyScalar(Math.min(s.intensity,3)*e*n*(1-this.cool))}this.pass(this.compositeMat,null),n.info.autoReset=i}dispose(){this.scene.depthTexture?.dispose(),this.scene.dispose(),this.ao?.dispose(),this.aoBlur?.dispose();for(let e of[...this.down,...this.up])e.dispose();for(let e of[this.aoMat,this.aoBlurMat,this.brightMat,this.downMat,this.upMat,this.compositeMat])e.dispose();this.quad.dispose()}},Gl=class{constructor(e){q(this,`renderer`,void 0),q(this,`post`,null),q(this,`level`,``),this.renderer=e}ready(e){this.use(e),this.renderer.setRenderTarget(this.post?.target??null)}use(e){e!==this.level&&(this.level=e,this.post?.dispose(),this.post=e!==`low`&&Wl.supported(this.renderer)?new Wl(this.renderer,e===`high`):null)}render(e,t,n){this.use(n),this.post?this.post.render(e,t):(this.renderer.setRenderTarget(null),this.renderer.render(e,t))}dispose(){this.post?.dispose(),this.post=null,this.level=``}};function Kl(e){let{left:t,right:n,near:r,far:i}=e.camera,a=(n-t)/e.mapSize.x;e.bias=-(.01+a*.12)/(i-r),e.normalBias=a*.35}var ql=new WeakMap;function Jl(e){let{material:t}=e;if(Array.isArray(t)||t.side!==2||e.customDepthMaterial)return;let n=ql.get(t);if(!n){let e=new na({polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:4});t.addEventListener(`dispose`,()=>e.dispose()),ql.set(t,e),n=e}e.customDepthMaterial=n}var Yl=/\btransformed\b(\.\w+)?\s*[-+*/]?=[^=]|\b(?!vec4\b)\w+\(\s*transformed\b/,Xl=new WeakMap;function Zl(e){let t=Xl.get(e);if(t!==void 0)return t;let n=uo.depth.vertexShader.replace(`#ifdef USE_DISPLACEMENTMAP`,`#if 1`),r=(t,r)=>{let i={vertexShader:n,fragmentShader:``,uniforms:r,defines:{}};return e.onBeforeCompile(i,t),i},i=null,a=n.split(`
`).reduce((e,t)=>e.replace(t,``),r(null,{}).vertexShader);if(Yl.test(a)){let t=e.side===2,n=new na({polygonOffset:t,polygonOffsetFactor:t?3:0,polygonOffsetUnits:t?4:0});n.vertexColors=e.vertexColors;let{STANDARD:a,PHYSICAL:o,...s}=e.defines??{};n.defines=s,n.onBeforeCompile=(e,t)=>{let n=r(t,e.uniforms);e.vertexShader=n.vertexShader,e.defines={...e.defines,...n.defines}},n.customProgramCacheKey=()=>`cast|${e.customProgramCacheKey()}`,e.addEventListener(`dispose`,()=>n.dispose()),i=n}return Xl.set(e,i),i}function Ql(e){e.traverse(e=>{let t=e;if(!t.isMesh||!t.castShadow||t.customDepthMaterial||Array.isArray(t.material))return;let n=Zl(t.material);n?t.customDepthMaterial=n:Jl(t)})}var $l=/swiftshader|llvmpipe|software|basic render|mali-(4|t)|mali-g(31|51|52|57)\b|adreno \(tm\) ([1-5]\d\d|6[01]\d)\b|powervr|apple a([7-9]|10)\b|intel(\(r\))? hd graphics( [2-5]\d{2,3})?\b(?! 6)/i,eu=``;function tu(){return document.createElement(`canvas`).getContext(`webgl2`)}function nu(e){let t=navigator;try{let t=!e&&!eu?tu():null,n=e??t;if(n){let e=n.getExtension(`WEBGL_debug_renderer_info`);eu=String(n.getParameter(e?e.UNMASKED_RENDERER_WEBGL:n.RENDERER)||``)}t?.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}let n;try{n=window.matchMedia(`(pointer: coarse)`).matches||t.maxTouchPoints>1&&/Android|iPhone|iPad|iPod|Mobile|Macintosh/i.test(t.userAgent)}catch{n=t.maxTouchPoints>1}let[r,i]=[window.screen?.width??1024,window.screen?.height??768],a=n&&Math.min(r,i)<600,o=/iPhone OS (\d+)_/.exec(t.userAgent),s=!!o&&Number(o[1])<17&&Math.max(r,i)<=736;return{phone:a,touch:n,weak:s||$l.test(eu),cores:t.hardwareConcurrency||4,memory:typeof t.deviceMemory==`number`?t.deviceMemory:null}}function ru(e){return e.weak||e.cores<=2||e.memory!==null&&e.memory<=2?`low`:e.touch?su()?`low`:`medium`:e.cores>=6&&(e.memory===null||e.memory>=8)?`high`:`medium`}function iu(e,t=nu()){if(!t.phone)return e;let[n,r]=e.level===`low`?[.85,1.5]:e.level===`medium`?[1.1,2]:[1.25,2.5];return{...e,minPixelRatio:n,maxPixelRatio:r}}var au=`simulation-drawing:${typeof location>`u`?``:location.pathname}`,ou=null;function su(){if(ou!==null)return ou;ou=!1;try{let e=sessionStorage.getItem(au);ou=e===`drawing`||e===`fallen`,sessionStorage.setItem(au,ou?`fallen`:`drawing`),ou||(window.addEventListener(`pagehide`,()=>sessionStorage.removeItem(au)),window.addEventListener(`pageshow`,e=>{e.persisted&&sessionStorage.setItem(au,`drawing`)}))}catch{}return ou}var cu=class{constructor(e=.6){q(this,`minScale`,void 0),q(this,`avg`,1/60),q(this,`cooldown`,1.5),q(this,`ceiling`,1),q(this,`held`,0),q(this,`useless`,0),q(this,`before`,null),q(this,`long`,0),q(this,`halting`,0),q(this,`scale`,1),q(this,`exhausted`,!1),this.minScale=e}reset(){this.scale=1,this.exhausted=!1,this.halting=0,this.settle(1.5),this.held=this.useless=0,this.before=null}setMin(e){this.minScale=Math.min(1,e),this.scale=Math.max(this.scale,this.minScale)}settle(e){this.avg=1/60,this.cooldown=e}update(e){if(e<=0||e>.5||(this.long=e>.12?this.long+1:0,this.long>0&&this.long<5)||(this.avg+=(e-this.avg)*.05,this.cooldown-=e,this.held-=e,this.useless-=e,this.cooldown>0))return!1;let t=1/this.avg,n=this.scale<=this.minScale+.001||this.useless>0;this.halting=t<26&&n?this.halting+e:0,this.halting>5&&(this.exhausted=!0);let{before:r}=this;if(r&&(this.before=null,t<52&&t<r.fps*1.03))return this.scale=r.scale,this.useless=25,this.settle(1.5),!0;if(t<52&&this.scale>this.minScale&&this.useless<=0)return this.before={scale:this.scale,fps:t},this.scale=Math.max(this.minScale,Math.min(this.scale-.08,this.scale*Math.sqrt(t/66))),this.ceiling=this.scale,this.held=14,this.settle(1.2),!0;let i=this.held>0?this.ceiling:1;return t>57&&this.scale<i-.01&&(this.scale=Math.min(i,this.scale+.05),this.settle(2),!0)}},lu={low:{level:`low`,minPixelRatio:.6,maxPixelRatio:1.25,antialias:!0,shadows:!1,shadowMapSize:512,terrainSegments:220,trenchStep:3,vegetationDensity:.45,crowdDensity:.55,dustCount:300,detailOctaves:2,drawDistance:5200},medium:{level:`medium`,minPixelRatio:.75,maxPixelRatio:1.5,antialias:!0,shadows:!0,shadowMapSize:1024,terrainSegments:300,trenchStep:2,vegetationDensity:.75,crowdDensity:.8,dustCount:700,detailOctaves:3,drawDistance:6500},high:{level:`high`,minPixelRatio:1,maxPixelRatio:2,antialias:!0,shadows:!0,shadowMapSize:2048,terrainSegments:380,trenchStep:1.5,vegetationDensity:1,crowdDensity:1,dustCount:1400,detailOctaves:4,drawDistance:8e3}};function uu(){try{return window.matchMedia(`(pointer: coarse)`).matches||navigator.maxTouchPoints>1}catch{return!1}}function du(e){return ru(nu(e))}function fu(e){return iu(lu[e])}var pu=class{constructor(e,t){q(this,`renderer`,void 0),q(this,`adaptive`,new cu),q(this,`top`,1),this.renderer=e,this.setProfile(t)}get pixelRatio(){return this.top*this.adaptive.scale}get exhausted(){return this.adaptive.exhausted}setProfile(e){this.top=Math.min(window.devicePixelRatio||1,e.maxPixelRatio),this.adaptive.reset(),this.adaptive.setMin(e.minPixelRatio/this.top),this.renderer.setPixelRatio(this.pixelRatio)}update(e){this.adaptive.update(e/1e3)&&this.renderer.setPixelRatio(this.pixelRatio)}},mu={walkSpeed:3.2,fastSpeed:7,acceleration:9,deceleration:11,maxSubstep:.2,maxFrameTime:.1},hu={fov:68,minHorizontalFov:62,maxFov:92,maxPitch:80*Math.PI/180,mouseDragSensitivity:.0042,pointerLockSensitivity:.0022,touchSensitivity:.0068,maxZoom:4,zoomStep:1.4},gu={tapMaxMove:8,tapMaxMs:450,joystickDeadZone:.12},_u={speed:{min:.5,max:1.6,step:.1},sensitivity:{min:.4,max:2.2,step:.1}};function vu(e){let t=Math.PI/180;return 2*Math.atan(Math.tan(hu.fov*t/2)*e)/t>=hu.minHorizontalFov?hu.fov:Math.min(hu.maxFov,2*Math.atan(Math.tan(hu.minHorizontalFov*t/2)/e)/t)}function yu(e){return Math.max(-hu.maxPitch,Math.min(hu.maxPitch,e))}function bu(e){let t=Math.PI*2,n=(e+Math.PI)%t;return n<0&&(n+=t),n-Math.PI}var xu=[1,1.5,2],Su={quality:`auto`,soundEnabled:!0,volume:.5,reducedMotion:`system`,walkSpeed:1,lookSensitivity:1,reverseDrag:!1,hotspots:!0,textScale:1,timelineStrip:!0,seenHelp:!1,playbackSpeed:1},Cu=`battle-of-the-trench.settings.v1`;function wu(){let e={...Su};try{let t=window.localStorage.getItem(Cu);if(!t)return e;let n=JSON.parse(t);(n.quality===`auto`||n.quality===`low`||n.quality===`medium`||n.quality===`high`)&&(e.quality=n.quality),typeof n.soundEnabled==`boolean`&&(e.soundEnabled=n.soundEnabled),typeof n.volume==`number`&&isFinite(n.volume)&&(e.volume=Math.min(1,Math.max(0,n.volume))),(n.reducedMotion===`system`||n.reducedMotion===`on`||n.reducedMotion===`off`)&&(e.reducedMotion=n.reducedMotion),typeof n.walkSpeed==`number`&&isFinite(n.walkSpeed)&&(e.walkSpeed=Math.min(_u.speed.max,Math.max(_u.speed.min,n.walkSpeed))),typeof n.lookSensitivity==`number`&&isFinite(n.lookSensitivity)&&(e.lookSensitivity=Math.min(_u.sensitivity.max,Math.max(_u.sensitivity.min,n.lookSensitivity))),typeof n.reverseDrag==`boolean`&&(e.reverseDrag=n.reverseDrag),typeof n.hotspots==`boolean`&&(e.hotspots=n.hotspots),typeof n.textScale==`number`&&isFinite(n.textScale)&&(e.textScale=Math.min(1.4,Math.max(1,n.textScale))),typeof n.timelineStrip==`boolean`&&(e.timelineStrip=n.timelineStrip),typeof n.seenHelp==`boolean`&&(e.seenHelp=n.seenHelp),typeof n.playbackSpeed==`number`&&xu.includes(n.playbackSpeed)&&(e.playbackSpeed=n.playbackSpeed)}catch{}return e}function Tu(e){try{window.localStorage.setItem(Cu,JSON.stringify(e))}catch{}}function Eu(){try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function Du(e){return e.reducedMotion===`on`||e.reducedMotion!==`off`&&Eu()}var Ou=class{constructor(){q(this,`removers`,[])}add(e,t,n,r){e.addEventListener(t,n,r),this.removers.push(()=>e.removeEventListener(t,n,r))}removeAll(){for(;this.removers.length;)this.removers.pop()()}},ku=Math.PI/180;function Au(e,t,n){return e<t?t:e>n?n:e}function ju(e){return e<0?0:e>1?1:e}function Mu(e,t,n){return e+(t-e)*n}function J(e,t,n){let r=ju((n-e)/(t-e));return r*r*(3-2*r)}function Nu(e){return-(Math.cos(Math.PI*ju(e))-1)/2}function Pu(e,t,n,r){return Mu(e,t,1-Math.exp(-n*r))}function Fu(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Iu(e,t,n,r,i,a){let o=i-n,s=a-r,c=o*o+s*s,l=c>0?ju(((e-n)*o+(t-r)*s)/c):0,u=e-(n+o*l),d=t-(r+s*l);return Math.sqrt(u*u+d*d)}var Lu=[`sunElevation`,`sunAzimuth`,`haze`,`cloud`,`tension`,`wind`,`dust`,`dig`,`diggers`,`life`,`shelter`,`camp`,`guards`,`leave`,`approach`,`camps`,`fires`,`probe`,`collapse`,`fireOut`,`withdraw`,`remains`,`strongholds`,`strongholdsOpen`];function Ru(){return{sunElevation:35,sunAzimuth:160,haze:.1,cloud:.2,tension:0,wind:0,dust:0,dig:0,diggers:0,life:1,shelter:0,camp:0,guards:0,leave:0,approach:0,camps:0,fires:0,probe:0,collapse:0,fireOut:0,withdraw:0,remains:0,strongholds:1,strongholdsOpen:0}}function zu(e,t){for(let n of Lu)e[n]=t[n];return e}function Bu(e,t,n,r){for(let i of Lu)e[i]=t[i]+(n[i]-t[i])*r;return e}var Vu=class{constructor(e){q(this,`tracks`,[]);let t=[...e].sort((e,t)=>e.t-t.t);for(let e of Lu){let n=[],r=[];for(let i of t){let t=i[e];typeof t==`number`&&(n.push(i.t),r.push(t))}if(n.length===0)throw Error(`EnvTimeline: key "${e}" has no keyframe (t=0 must be complete)`);this.tracks.push({key:e,t:Float64Array.from(n),v:Float64Array.from(r),m:Hu(n,r)})}}evaluate(e,t){let n=ju(e);for(let e of this.tracks)t[e.key]=Uu(e,n);return t}};function Hu(e,t){let n=e.length,r=new Float64Array(n);if(n<2)return r;let i=[];for(let r=0;r<n-1;r++){let n=e[r+1]-e[r];i.push(n>0?(t[r+1]-t[r])/n:0)}r[0]=0,r[n-1]=0;for(let e=1;e<n-1;e++)i[e-1]*i[e]<=0?r[e]=0:r[e]=2*i[e-1]*i[e]/(i[e-1]+i[e]);return r}function Uu(e,t){let{t:n,v:r,m:i}=e,a=n.length;if(a===1||t<=n[0])return r[0];if(t>=n[a-1])return r[a-1];let o=0;for(;o<a-2&&t>n[o+1];)o++;let s=n[o+1]-n[o];if(s<=0)return r[o+1];let c=(t-n[o])/s,l=c*c,u=l*c,d=2*u-3*l+1,f=u-2*l+c,p=-2*u+3*l,m=u-l;return d*r[o]+f*s*i[o]+p*r[o+1]+m*s*i[o+1]}function Wu(e){return{t:0,...Ru(),...e}}var Gu=[{id:`threat`,duration:98,env:[Wu({sunElevation:36,sunAzimuth:165,haze:.12,cloud:.25,life:1,strongholds:1}),{t:.7,haze:.14},{t:1,sunElevation:30,sunAzimuth:195,haze:.2,cloud:.3}],camera:[{t:0,pos:[60,150,950],look:[60,0,320],fov:52},{t:.22,pos:[210,75,760],look:[40,5,470],fov:52},{t:.45,pos:[150,48,330],look:[-40,25,150],fov:54},{t:.72,pos:[30,22,30],look:[60,25,-900],fov:50},{t:1,pos:[-180,34,-140],look:[-760,4,-160],fov:50}],cues:[{at:.5,dur:11,kind:`reconstruction`,key:`c1`,refs:[]},{at:12,dur:10,kind:`quran`,key:`c2`,refs:[`33:9`]},{at:23,dur:12,kind:`history`,key:`c3`,refs:[],cites:[`ibn-ishaq`]},{at:36,dur:12,kind:`history`,key:`c4`,refs:[],cites:[`ibn-ishaq`,`ibn-kathir`]},{at:49,dur:11,kind:`summary`,key:`c5`,refs:[`33:20`,`33:22`]},{at:61,dur:11,kind:`history`,key:`c6`,refs:[],cites:[`ibn-ishaq`]},{at:73,dur:13,kind:`interpretation`,key:`c7`,refs:[],cites:[`samhudi`]},{at:87,dur:10,kind:`quran`,key:`c8`,refs:[`33:9`]}],refs:[`33:9`,`33:20`,`33:22`],reading:[{surah:33,from:9,to:9}],spawn:{x:90,z:470,yaw:0},focus:[`madinah`,`lava-fields`,`mount-sal`,`palm-groves`,`uhud`]},{id:`preparation`,duration:112,env:[Wu({sunElevation:4,sunAzimuth:110,haze:.18,cloud:.35,life:.85,diggers:0,dig:0,strongholds:1}),{t:.03,diggers:1},{t:.06,dig:0},{t:.52,dig:.6},{t:.9,dig:1},{t:.93,diggers:1},{t:1,sunElevation:32,sunAzimuth:160,haze:.14,cloud:.3,diggers:.6,camp:.25}],camera:[{t:0,pos:[62,5.5,-8],look:[-70,0,-40],fov:52},{t:.18,pos:[44,4.2,-17],look:[24,-1.5,-33],fov:48},{t:.36,pos:[-236,6.5,-36],look:[-268,-2,-53],fov:46},{t:.56,pos:[-254,5.4,-42],look:[-268,-2.5,-53],fov:44},{t:.76,pos:[160,32,60],look:[-120,0,-45],fov:52},{t:1,pos:[10,120,170],look:[0,0,-60],fov:54}],cues:[{at:.5,dur:12,kind:`history`,key:`p1`,refs:[],cites:[`waqidi`,`ibn-sad`]},{at:13,dur:13,kind:`history`,key:`p2`,refs:[],cites:[`bukhari-4099`]},{at:27,dur:12,kind:`history`,key:`p3`,refs:[],cites:[`bukhari-4100`,`bukhari-4106`]},{at:40,dur:13,kind:`history`,key:`p4`,refs:[],cites:[`bukhari-4101`]},{at:54,dur:10,kind:`reconstruction`,key:`p5`,refs:[]},{at:65,dur:12,kind:`quran`,key:`p6`,refs:[`33:21`]},{at:78,dur:12,kind:`reconstruction`,key:`p7`,refs:[]},{at:91,dur:12,kind:`history`,key:`p8`,refs:[],cites:[`waqidi`,`ibn-ishaq`]}],refs:[`33:21`],reading:[{surah:33,from:9,to:9},{surah:33,from:21,to:21}],spawn:{x:55,z:-12,yaw:Math.PI/2},focus:[`trench`,`trench-rock`,`trench-earth`,`fortified-houses`]},{id:`clans`,duration:106,env:[Wu({sunElevation:24,sunAzimuth:215,haze:.16,cloud:.3,life:.85,dig:1,camp:.3,guards:0,strongholds:1}),{t:.05,approach:0,camps:0},{t:.2,guards:0,shelter:0},{t:.5,guards:1},{t:.6,camp:1},{t:.7,shelter:1,life:.3},{t:.72,probe:0},{t:.78,approach:1,camps:1},{t:.8,fires:0},{t:.9,probe:.85},{t:1,sunElevation:-4,sunAzimuth:248,haze:.18,cloud:.35,fires:1,tension:.4}],camera:[{t:0,pos:[40,6.8,-25],look:[-300,12,-800],fov:50},{t:.24,pos:[-560,26,-390],look:[-720,5,-720],fov:50},{t:.44,pos:[300,30,-470],look:[540,10,-840],fov:50},{t:.64,pos:[-12,30,80],look:[0,2,-30],fov:52},{t:.86,pos:[110,5.8,-26],look:[30,-1,-37],fov:50},{t:1,pos:[70,13,-12],look:[-220,0,-520],fov:50}],cues:[{at:.5,dur:10,kind:`quran`,key:`k1`,refs:[`33:10`]},{at:11,dur:11,kind:`history`,key:`k2`,refs:[`33:10`],cites:[`bukhari-4103`]},{at:23,dur:14,kind:`interpretation`,key:`k3`,refs:[`33:10`],cites:[`zamakhshari`,`tabari-tafsir`]},{at:38,dur:14,kind:`history`,key:`k4`,refs:[],cites:[`ibn-ishaq`]},{at:53,dur:10,kind:`reconstruction`,key:`k5`,refs:[]},{at:64,dur:12,kind:`quran`,key:`k6`,refs:[`33:22`]},{at:77,dur:13,kind:`history`,key:`k7`,refs:[],cites:[`ibn-ishaq`]},{at:91,dur:13,kind:`quran`,key:`k8`,refs:[`33:22`]}],refs:[`33:10`,`33:22`],reading:[{surah:33,from:9,to:10},{surah:33,from:22,to:22}],spawn:{x:30,z:-14,yaw:0},focus:[`the-clans`,`quraysh-camp`,`ghatafan-camp`,`believers-camp`,`mount-sal`]},{id:`trial`,duration:122,env:[Wu({sunElevation:-12,sunAzimuth:270,haze:.18,cloud:.4,tension:.45,life:.25,shelter:1,dig:1,camp:1,guards:1,approach:1,camps:1,fires:1,probe:.6,strongholds:1}),{t:.3,leave:0,probe:.2},{t:.5,tension:.9},{t:.85,leave:1},{t:1,sunElevation:-14,wind:.06,cloud:.5}],camera:[{t:0,pos:[-60,6,-31],look:[-320,2,-520],fov:48},{t:.18,pos:[-28,5.5,-22],look:[70,1.5,-26],fov:50},{t:.34,pos:[320,28,330],look:[565,10,705],fov:46},{t:.5,pos:[112,6.5,52],look:[62,1.5,6],fov:48},{t:.7,pos:[118,7.5,140],look:[80,1.5,70],fov:48},{t:.86,pos:[14,3.3,-12],look:[-40,1.5,30],fov:50},{t:1,pos:[0,5,-20],look:[-380,0,-600],fov:48}],cues:[{at:.5,dur:13,kind:`quran`,key:`t1`,refs:[`33:10`]},{at:14,dur:10,kind:`quran`,key:`t2`,refs:[`33:11`]},{at:25,dur:14,kind:`history`,key:`t3`,refs:[],cites:[`ibn-ishaq`,`ibn-kathir`]},{at:40,dur:14,kind:`history`,key:`t4`,refs:[],cites:[`ibn-ishaq`,`bukhari-4112`]},{at:55,dur:11,kind:`quran`,key:`t5`,refs:[`33:12`]},{at:67,dur:13,kind:`quran`,key:`t6`,refs:[`33:13`]},{at:81,dur:13,kind:`summary`,key:`t7`,refs:[`33:14`,`33:15`,`33:16`,`33:17`,`33:18`,`33:19`,`33:20`]},{at:95,dur:11,kind:`reconstruction`,key:`t8`,refs:[]},{at:107,dur:13,kind:`quran`,key:`t9`,refs:[`33:17`]}],refs:[`33:10`,`33:11`,`33:12`,`33:13`],reading:[{surah:33,from:10,to:20}],spawn:{x:-40,z:-18,yaw:0},focus:[`trench-guard`,`turning-back`,`strongholds`,`believers-camp`]},{id:`wind`,duration:106,env:[Wu({sunElevation:-13,sunAzimuth:280,haze:.2,cloud:.55,tension:.9,life:.2,shelter:1,dig:1,camp:1,guards:1,leave:1,approach:1,camps:1,fires:1,wind:.06,strongholds:1}),{t:.08,wind:.08,dust:0},{t:.3,fireOut:0,collapse:0},{t:.34,wind:1},{t:.45,dust:.9},{t:.72,fireOut:1},{t:.82,collapse:1},{t:1,sunElevation:-11,wind:.7,dust:.7,cloud:.9,tension:.75}],camera:[{t:0,pos:[-120,6.4,-35],look:[-470,3,-560],fov:46},{t:.2,pos:[-330,9,-415],look:[-470,2,-560],fov:48},{t:.42,pos:[-395,5.5,-495],look:[-470,2,-570],fov:50},{t:.62,pos:[350,9,-600],look:[440,2,-705],fov:50},{t:.8,pos:[-150,40,-300],look:[-420,8,-560],fov:54},{t:1,pos:[-40,6,-4],look:[-320,2,-520],fov:48}],cues:[{at:.5,dur:11,kind:`quran`,key:`w1`,refs:[`33:9`]},{at:12,dur:14,kind:`history`,key:`w2`,refs:[],cites:[`ibn-ishaq`]},{at:27,dur:13,kind:`history`,key:`w3`,refs:[],cites:[`muslim-1788`]},{at:41,dur:11,kind:`history`,key:`w4`,refs:[],cites:[`bukhari-1035`,`bukhari-4105`]},{at:53,dur:13,kind:`interpretation`,key:`w5`,refs:[`33:9`],cites:[`tabari-tafsir`,`ibn-kathir`]},{at:67,dur:12,kind:`reconstruction`,key:`w6`,refs:[]},{at:80,dur:12,kind:`history`,key:`w7`,refs:[],cites:[`ibn-ishaq`]},{at:93,dur:11,kind:`quran`,key:`w8`,refs:[`33:9`]}],refs:[`33:9`],reading:[{surah:33,from:9,to:9}],spawn:{x:-360,z:-480,yaw:.94},focus:[`the-wind`,`unseen-hosts`,`quraysh-camp`,`ghatafan-camp`]},{id:`withdrawal`,duration:102,env:[Wu({sunElevation:-10,sunAzimuth:95,haze:.2,cloud:.7,tension:.7,life:.2,shelter:1,dig:1,camp:1,guards:1,leave:1,approach:1,camps:1,fires:1,wind:.6,dust:.6,collapse:1,fireOut:1,strongholds:1}),{t:.05,withdraw:0},{t:.4,remains:0},{t:.3,cloud:.5,tension:.4},{t:.5,wind:.15,dust:.12},{t:.65,withdraw:1},{t:.75,remains:1},{t:1,sunElevation:14,sunAzimuth:110,haze:.12,cloud:.3,tension:.1,fires:.2,guards:.6,wind:.08,dust:.04}],camera:[{t:0,pos:[-80,6.6,-33],look:[-600,8,-820],fov:48},{t:.28,pos:[-660,30,-660],look:[-920,6,-1020],fov:50},{t:.52,pos:[400,26,-620],look:[720,12,-1020],fov:50},{t:.76,pos:[-60,32,-300],look:[-320,0,-560],fov:52},{t:1,pos:[40,18,70],look:[0,0,-60],fov:54}],cues:[{at:.5,dur:12,kind:`quran`,key:`r1`,refs:[`33:25`]},{at:13,dur:11,kind:`quran`,key:`r2`,refs:[`33:25`]},{at:25,dur:12,kind:`summary`,key:`r3`,refs:[`33:25`]},{at:38,dur:12,kind:`history`,key:`r4`,refs:[],cites:[`bukhari-4110`]},{at:51,dur:14,kind:`quran`,key:`r5`,refs:[`33:23`]},{at:66,dur:12,kind:`quran`,key:`r6`,refs:[`33:24`]},{at:79,dur:10,kind:`quran`,key:`r7`,refs:[`33:20`]},{at:90,dur:11,kind:`reconstruction`,key:`r8`,refs:[]}],refs:[`33:25`,`33:23`,`33:24`],reading:[{surah:33,from:20,to:25}],spawn:{x:-40,z:-20,yaw:.3},focus:[`the-clans`,`quraysh-camp`,`ghatafan-camp`,`trench`]},{id:`strongholds`,duration:102,env:[Wu({sunElevation:20,sunAzimuth:130,haze:.12,cloud:.25,tension:.15,life:.35,shelter:1,dig:1,camp:1,guards:.3,leave:1,approach:1,camps:1,withdraw:1,remains:1,collapse:1,fireOut:1,strongholds:1}),{t:.3,strongholds:1,strongholdsOpen:0},{t:.5,strongholds:0},{t:.58,strongholdsOpen:1},{t:.62,shelter:1,camp:1,guards:.3},{t:.9,shelter:0,life:1,camp:0,guards:0},{t:1,sunElevation:38,sunAzimuth:170,tension:0}],camera:[{t:0,pos:[380,32,500],look:[565,8,705],fov:50},{t:.25,pos:[478,7,730],look:[522,3.5,720],fov:48},{t:.46,pos:[490,5.5,724],look:[540,5,716],fov:48},{t:.7,pos:[320,42,650],look:[100,6,560],fov:52},{t:1,pos:[0,165,980],look:[0,0,-320],fov:54}],cues:[{at:.5,dur:12,kind:`reconstruction`,key:`s1`,refs:[]},{at:13,dur:12,kind:`quran`,key:`s2`,refs:[`33:26`]},{at:26,dur:14,kind:`history`,key:`s3`,refs:[`33:26`],cites:[`bukhari-4122`,`ibn-ishaq`]},{at:41,dur:9,kind:`quran`,key:`s4`,refs:[`33:26`]},{at:51,dur:15,kind:`history`,key:`s5`,refs:[`33:26`],cites:[`bukhari-3043`,`bukhari-4121`,`ibn-ishaq`]},{at:67,dur:12,kind:`quran`,key:`s6`,refs:[`33:27`]},{at:80,dur:12,kind:`interpretation`,key:`s7`,refs:[`33:27`],cites:[`tabari-tafsir`]},{at:93,dur:9,kind:`quran`,key:`s8`,refs:[`33:27`]}],refs:[`33:26`,`33:27`],reading:[{surah:33,from:26,to:27}],spawn:{x:480,z:728,yaw:-Math.PI/2},focus:[`strongholds`,`palm-groves`,`madinah`]}],Y=(e,t,n=[],r)=>({key:t,kind:e,refs:n,cites:r}),Ku={madinah:{sections:[Y(`summary`,`yathrib`,[`33:13`]),Y(`reconstruction`,`town`),Y(`reconstruction`,`depiction`)],refs:[`33:13`,`33:27`],visit:{x:95,z:455,yaw:Math.PI}},mosque:{sections:[Y(`reconstruction`,`shape`),Y(`reconstruction`,`depiction`)],refs:[`33:21`],visit:{x:52,z:515,yaw:Math.PI}},"fortified-houses":{sections:[Y(`history`,`shelter`,[],[`ibn-ishaq`]),Y(`reconstruction`,`towers`)],refs:[`33:13`],visit:{x:-150,z:492,yaw:0}},"palm-groves":{sections:[Y(`interpretation`,`defence`,[],[`samhudi`]),Y(`reconstruction`,`extent`)],refs:[`33:27`],visit:{x:300,z:470,yaw:Math.PI}},"lava-fields":{sections:[Y(`interpretation`,`harra`,[],[`samhudi`]),Y(`reconstruction`,`shape`)],refs:[`33:9`],visit:{x:-640,z:-40,yaw:Math.PI/2}},"mount-sal":{sections:[Y(`history`,`camp`,[],[`ibn-ishaq`]),Y(`reconstruction`,`hill`)],refs:[`33:22`],visit:{x:-40,z:55,yaw:Math.PI}},"believers-camp":{sections:[Y(`history`,`numbers`,[],[`ibn-ishaq`]),Y(`history`,`hardship`,[],[`bukhari-4100`,`bukhari-4101`,`bukhari-596`]),Y(`quran`,`saw`,[`33:22`]),Y(`reconstruction`,`tents`)],refs:[`33:11`,`33:22`],visit:{x:20,z:30,yaw:0}},trench:{sections:[Y(`summary`,`notInQuran`,[`33:9`]),Y(`history`,`digging`,[],[`bukhari-4099`,`bukhari-4100`]),Y(`history`,`idea`,[],[`waqidi`,`ibn-sad`]),Y(`reconstruction`,`size`)],refs:[`33:9`,`33:21`],visit:{x:-120,z:-20,yaw:Math.PI/2}},"trench-rock":{sections:[Y(`history`,`rock`,[],[`bukhari-4101`]),Y(`reconstruction`,`place`)],refs:[`33:21`],visit:{x:-282,z:-30,yaw:0}},"trench-earth":{sections:[Y(`history`,`carrying`,[],[`bukhari-4106`,`bukhari-2837`]),Y(`history`,`hunger`,[],[`bukhari-4100`]),Y(`quran`,`example`,[`33:21`])],refs:[`33:21`],visit:{x:40,z:-12,yaw:0}},"trench-guard":{sections:[Y(`history`,`watch`,[],[`ibn-ishaq`]),Y(`history`,`prayer`,[],[`bukhari-4112`]),Y(`history`,`arrow`,[],[`bukhari-4122`]),Y(`quran`,`tried`,[`33:11`])],refs:[`33:10`,`33:11`],visit:{x:390,z:-26,yaw:0}},"quraysh-camp":{sections:[Y(`history`,`who`,[],[`ibn-ishaq`,`ibn-kathir`]),Y(`interpretation`,`below`,[`33:10`],[`zamakhshari`]),Y(`reconstruction`,`layout`)],refs:[`33:10`,`33:25`],visit:{x:-380,z:-470,yaw:.94}},"ghatafan-camp":{sections:[Y(`history`,`who`,[],[`ibn-ishaq`,`ibn-kathir`]),Y(`interpretation`,`above`,[`33:10`],[`zamakhshari`]),Y(`reconstruction`,`layout`)],refs:[`33:10`,`33:25`],visit:{x:340,z:-610,yaw:-.78}},"the-clans":{sections:[Y(`quran`,`saw`,[`33:22`]),Y(`summary`,`name`,[`33:20`,`33:22`]),Y(`history`,`numbers`,[],[`ibn-ishaq`]),Y(`reconstruction`,`columns`)],refs:[`33:9`,`33:20`,`33:22`]},"turning-back":{sections:[Y(`quran`,`yathrib`,[`33:13`]),Y(`quran`,`permission`,[`33:13`]),Y(`summary`,`others`,[`33:14`,`33:15`,`33:16`,`33:17`,`33:18`,`33:19`,`33:20`]),Y(`reconstruction`,`group`)],refs:[`33:12`,`33:13`,`33:14`,`33:15`,`33:16`,`33:17`,`33:18`,`33:19`,`33:20`]},"the-wind":{sections:[Y(`quran`,`wind`,[`33:9`]),Y(`history`,`effects`,[],[`ibn-ishaq`]),Y(`history`,`cold`,[],[`muslim-1788`]),Y(`history`,`saba`,[],[`bukhari-1035`,`bukhari-4105`]),Y(`reconstruction`,`shown`)],refs:[`33:9`]},"unseen-hosts":{sections:[Y(`quran`,`hosts`,[`33:9`]),Y(`interpretation`,`angels`,[`33:9`],[`tabari-tafsir`,`ibn-kathir`]),Y(`reconstruction`,`notShown`)],refs:[`33:9`]},strongholds:{sections:[Y(`quran`,`brought`,[`33:26`]),Y(`history`,`who`,[`33:26`],[`ibn-ishaq`,`ibn-kathir`,`bukhari-4122`]),Y(`reconstruction`,`shown`)],refs:[`33:26`,`33:27`],visit:{x:480,z:728,yaw:-Math.PI/2}},uhud:{sections:[Y(`history`,`mountain`,[],[`ibn-ishaq`]),Y(`reconstruction`,`distance`)],refs:[`33:10`]}},qu=[{key:`remember`,kind:`summary`,refs:[`33:9`]},{key:`trial`,kind:`summary`,refs:[`33:10`,`33:11`]},{key:`responses`,kind:`summary`,refs:[`33:12`,`33:13`,`33:22`]},{key:`example`,kind:`summary`,refs:[`33:21`]},{key:`covenant`,kind:`summary`,refs:[`33:23`,`33:24`]},{key:`outcome`,kind:`summary`,refs:[`33:25`,`33:26`,`33:27`]}],Ju=[`trench`,`trench-earth`,`trench-rock`,`trench-guard`,`believers-camp`,`mount-sal`,`quraysh-camp`,`ghatafan-camp`,`lava-fields`,`madinah`,`mosque`,`fortified-houses`,`palm-groves`,`strongholds`],Yu=`لا يُصوَّر النبي محمد ﷺ بأي صورة — فلا هيئة ولا ظل ولا ضوء يرمز إليه. وما قاله وفعله يُذكر بالكلام فقط، من روايات منسوبة إلى مصادرها.`,Xu={sourceKinds:{quran:{label:`قرآن`,description:`نصّ من الآية المشار إليها كما هو في المصحف.`},summary:{label:`خلاصة قرآنية`,description:`خلاصة واضحة لما تذكره الآيات المشار إليها.`},history:{label:`رواية تاريخية`,description:`ما يرويه كتاب حديث أو سيرة مبكرة مسمّى، منقولًا بالمعنى مع الإحالة إليه. ولم يرد في القرآن نفسه.`},interpretation:{label:`تفسير`,description:`رأي لمفسرين أو مؤرخين مسمَّين، مع الإحالة إليه. وقد يختلف العلماء أحيانًا.`},reconstruction:{label:`إعادة بناء`,description:`اختيار فني صُنع لهذه المحاكاة: المخططات والمباني واللباس والمعسكرات والمواضع.`}},chapters:{threat:{title:`الخطر`,subtitle:`إذ جاءتكم جنود`,stage:`الخطر`,cues:{c1:`هذا المشهد إعادة بناء فنية للمدينة وما حولها، مختصرة ليمكن المشي فيها. ولا يصف القرآن المدينة ولا الخندق ولا المعسكرات؛ وتخطيطها هنا يتبع الروايات التاريخية ويحمل تصنيف «إعادة بناء».`,c2:`يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا نِعْمَةَ اللَّهِ عَلَيْكُمْ إِذْ جَاءَتْكُمْ جُنُودٌ`,c3:`يؤرخ أصحاب السير الأوائل، كابن إسحاق، هذه الأحداث بشهر شوال من السنة الخامسة للهجرة (نحو ٦٢٧ م). وجعلها موسى بن عقبة، الذي يُنقل تأريخه في صحيح البخاري، قبل ذلك بسنة.`,c4:`بحسب ابن إسحاق، أقنع زعماء بني النضير، وقد أُجلوا عن المدينة، قريشًا في مكة ثم قبائل غطفان بأن يسيروا معًا إلى المدينة، ومعهم حلفاء آخرون.`,c5:`يسمّي القرآن هذه القوى ﴿الْأَحْزَابَ﴾ (الأحزاب: ٢٠؛ الأحزاب: ٢٢)، ومنه أخذت السورة اسمها. ولا يسمّي القبائل ولا يذكر أعدادها.`,c6:`الأعداد المذكورة في المصادر المبكرة نحو عشرة آلاف للأحزاب ونحو ثلاثة آلاف للمدافعين (ابن إسحاق). وهي أعداد تقريبية، والروايات فيها مختلفة.`,c7:`يصف مؤرخو المدينة، كالسمهودي، المدينة بأنها كانت محمية من عدة جهات بالحرّات وبساتين النخل والمباني، ولم يبق مكشوفًا إلا جانبها الشمالي. والمشهد يتبع هذا الوصف.`,c8:`وَكَانَ اللَّهُ بِمَا تَعْمَلُونَ بَصِيرًا`}},preparation:{title:`إعداد الدفاع`,subtitle:`حفر الخندق`,stage:`الإعداد`,cues:{p1:`الخندق معروف من كتب الحديث والسير، لا من القرآن. وتنسب روايات متأخرة، كروايات الواقدي وابن سعد، فكرته إلى سلمان الفارسي، وهو أسلوب دفاع كان معروفًا في فارس.`,p2:`روى أنس بن مالك أن المهاجرين والأنصار كانوا يحفرون في غداة باردة، ولم يكن لهم خدم يعملون ذلك عنهم، وأن النبي ﷺ لما رأى ما بهم من النَّصَب والجوع دعا بأن العيش الحق عيش الآخرة، واستغفر للأنصار والمهاجرين (صحيح البخاري ٤٠٩٩).`,p3:`وكانوا ينقلون التراب على ظهورهم، ويجيبونه بأبيات من بيعتهم (صحيح البخاري ٤١٠٠). وروى البراء بن عازب أنه رأى النبي ﷺ نفسه ينقل التراب حتى وارى الغبار جسده (صحيح البخاري ٤١٠٦).`,p4:`روى جابر بن عبد الله أن الحافرين عرضت لهم صخرة شديدة لم يقدروا على كسرها. وكانوا قد لبثوا ثلاثة أيام لا يذوقون طعامًا؛ فضربها النبي ﷺ، وقد ربط على بطنه حجرًا من الجوع، فصارت كالرمل (صحيح البخاري ٤١٠١).`,p5:`لا يُفرَد أحد في هذا المشهد. ولا يُصوَّر النبي محمد ﷺ بأي صورة؛ وتُذكر الروايات بالكلام فقط.`,p6:`لَقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ لِمَنْ كَانَ يَرْجُو اللَّهَ وَالْيَوْمَ الْآخِرَ وَذَكَرَ اللَّهَ كَثِيرًا`,p7:`مسار الخندق الدقيق وطوله وحجمه غير معروفة. وهو هنا يمتد بين الحرّة الشرقية والحرّة الغربية، بعمق نحو ٤٫٤ م وعرض ٩ م، وتُرابه مكوَّم سدًّا في جهة المدينة.`,p8:`يذكر الواقدي أن الحفر استغرق نحو ستة أيام؛ وتذكر روايات أخرى مدة أطول. ويروي ابن إسحاق أن النساء والذراري جُعلوا في الآطام لما اقترب العدو.`}},clans:{title:`الأحزاب يحيطون بالمدينة`,subtitle:`من فوقكم ومن أسفل منكم`,stage:`الأحزاب`,cues:{k1:`إِذْ جَاءُوكُمْ مِنْ فَوْقِكُمْ وَمِنْ أَسْفَلَ مِنْكُمْ`,k2:`روت عائشة أن هذه الآية نزلت في يوم الخندق (صحيح البخاري ٤١٠٣).`,k3:`فسّر المفسرون «فوق» و«أسفل» بأعلى الوادي من جهة المشرق وأسفله من جهة المغرب؛ فالزمخشري مثلًا يجعل غطفان في أحدهما وقريشًا في الآخر. وفهم آخرون العبارة، كما ينقل الطبري، بمعنى «من كل جانب».`,k4:`يروي ابن إسحاق أن قريشًا ومن معها نزلوا بمجتمع الأسيال قرب رومة، ونزلت غطفان إلى جانب أُحد، بينما عسكر المؤمنون، وهم نحو ثلاثة آلاف، وظهورهم إلى جبل سلع والخندق بينهم وبين القوم.`,k5:`المعسكرات والخيام والرايات والدواب والطرق المعروضة هنا إعادة بناء؛ فالمصادر لا تصف كيف رُتّبت المعسكرات.`,k6:`وَلَمَّا رَأَى الْمُؤْمِنُونَ الْأَحْزَابَ قَالُوا هَٰذَا مَا وَعَدَنَا اللَّهُ وَرَسُولُهُ وَصَدَقَ اللَّهُ وَرَسُولُهُ`,k7:`لم يجد الفرسان الذين بلغوا الخندق سبيلًا إلى عبوره. ويروي ابن إسحاق أنهم قالوا إنها مكيدة لم تكن العرب تكيدها.`,k8:`وَمَا زَادَهُمْ إِلَّا إِيمَانًا وَتَسْلِيمًا`}},trial:{title:`الخوف والشدة`,subtitle:`ابتُلي المؤمنون`,stage:`الابتلاء`,cues:{t1:`وَإِذْ زَاغَتِ الْأَبْصَارُ وَبَلَغَتِ الْقُلُوبُ الْحَنَاجِرَ وَتَظُنُّونَ بِاللَّهِ الظُّنُونَا`,t2:`هُنَالِكَ ابْتُلِيَ الْمُؤْمِنُونَ وَزُلْزِلُوا زِلْزَالًا شَدِيدًا`,t3:`يروي ابن إسحاق أن حيي بن أخطب أقنع كعب بن أسد، سيد بني قريظة — وكانت حصونهم في جنوب شرق المدينة، خلف المدافعين — بأن ينقض عهده مع النبي ﷺ. فاشتد الخوف في المدينة.`,t4:`بحسب رواية ابن إسحاق دام الحصار بضعًا وعشرين ليلة، قريبًا من شهر، بلا معركة عامة، إلا الترامي بالنبل عبر الخندق. ويذكر صحيح البخاري (رقم ٤١١٢) يومًا شغلتهم فيه الحراسة عن صلاة العصر حتى غربت الشمس.`,t5:`وَإِذْ يَقُولُ الْمُنَافِقُونَ وَالَّذِينَ فِي قُلُوبِهِمْ مَرَضٌ مَا وَعَدَنَا اللَّهُ وَرَسُولُهُ إِلَّا غُرُورًا`,t6:`وَيَسْتَأْذِنُ فَرِيقٌ مِنْهُمُ النَّبِيَّ يَقُولُونَ إِنَّ بُيُوتَنَا عَوْرَةٌ وَمَا هِيَ بِعَوْرَةٍ ۖ إِنْ يُرِيدُونَ إِلَّا فِرَارًا`,t7:`تصف الآيات التالية (الأحزاب: ١٤–٢٠) الذين تخلّفوا: عهودًا عاهدوها ثم نقضوها، وخوفًا من الموت لا يدفعه الفرار، وألسنة حدادًا بعد زوال الخطر، وتمنّيًا للبُعد مع السؤال عن الأخبار.`,t8:`الجماعة الصغيرة العائدة نحو البيوت توضيح لما في (الأحزاب: ١٣). ولا يُعيَّن أحد؛ فالآيات لا تسمّيهم.`,t9:`وَلَا يَجِدُونَ لَهُمْ مِنْ دُونِ اللَّهِ وَلِيًّا وَلَا نَصِيرًا`}},wind:{title:`الريح والجنود الذين لم يُرَوا`,subtitle:`ريحًا وجنودًا لم تروها`,stage:`الريح`,cues:{w1:`فَأَرْسَلْنَا عَلَيْهِمْ رِيحًا وَجُنُودًا لَمْ تَرَوْهَا`,w2:`يروي ابن إسحاق أن الريح جاءت في ليالٍ شاتية شديدة البرد، وأن أبا سفيان، قائد قريش، قال لقومه إنها لم تترك لهم قِدرًا تطمئن ولا نارًا تقوم ولا بناءً يستمسك، وإن عليهم أن يرحلوا.`,w3:`روى حذيفة بن اليمان أن النبي ﷺ بعثه في ليلة ذات ريح شديدة وقُرّ ليأتيه بخبر القوم، وأمره ألا يثيرهم؛ فرأى أبا سفيان يُصلي ظهره بالنار (صحيح مسلم ١٧٨٨).`,w4:`روى ابن عباس أن النبي ﷺ قال إنه نُصر بالصَّبا، وهي الريح الشرقية (صحيح البخاري ١٠٣٥ و٤١٠٥).`,w5:`فهم كثير من المفسرين، منهم الطبري وابن كثير، قوله تعالى: ﴿وَجُنُودًا لَمْ تَرَوْهَا﴾ على أنهم ملائكة زلزلوا المعسكر وألقوا فيه الرعب. والآية تقول إنهم لم يُرَوا، فلا يُعرض منهم شيء هنا.`,w6:`لا تُعرض العاصفة إلا بالآثار المذكورة في الروايات — خيام مقتلعة، ونيران مطفأة، وقدور مكفأة، وغبار وبرد. ولا يُصاب أحد على الشاشة.`,w7:`ويروي ابن إسحاق أيضًا كيف أوقع نعيم بن مسعود، وكان قد أسلم حديثًا، الشكّ بين قريش وغطفان وبني قريظة، فتخاذل الحلف.`,w8:`وَكَانَ اللَّهُ بِمَا تَعْمَلُونَ بَصِيرًا`}},withdrawal:{title:`ارتداد الأحزاب`,subtitle:`لم ينالوا خيرًا`,stage:`الانصراف`,cues:{r1:`وَرَدَّ اللَّهُ الَّذِينَ كَفَرُوا بِغَيْظِهِمْ لَمْ يَنَالُوا خَيْرًا`,r2:`وَكَفَى اللَّهُ الْمُؤْمِنِينَ الْقِتَالَ ۚ وَكَانَ اللَّهُ قَوِيًّا عَزِيزًا`,r3:`انصرف الأحزاب دون النصر الذي جاؤوا من أجله. والآية تنسب ردّهم إلى الله، وتذكر أن المؤمنين كُفوا القتال.`,r4:`روى سليمان بن صُرَد أن النبي ﷺ قال لما انصرف الأحزاب إن المؤمنين هم الذين يغزونهم من بعد، ولا يغزوهم الأحزاب (صحيح البخاري ٤١١٠).`,r5:`مِنَ الْمُؤْمِنِينَ رِجَالٌ صَدَقُوا مَا عَاهَدُوا اللَّهَ عَلَيْهِ ۖ فَمِنْهُمْ مَنْ قَضَىٰ نَحْبَهُ وَمِنْهُمْ مَنْ يَنْتَظِرُ ۖ وَمَا بَدَّلُوا تَبْدِيلًا`,r6:`لِيَجْزِيَ اللَّهُ الصَّادِقِينَ بِصِدْقِهِمْ وَيُعَذِّبَ الْمُنَافِقِينَ إِنْ شَاءَ أَوْ يَتُوبَ عَلَيْهِمْ ۚ إِنَّ اللَّهَ كَانَ غَفُورًا رَحِيمًا`,r7:`يَحْسَبُونَ الْأَحْزَابَ لَمْ يَذْهَبُوا`,r8:`الرماد والأرض الموطوءة تدل على مواضع المعسكرات. وترتيب الانصراف وكيفيته المعروضان هنا إعادة بناء.`}},strongholds:{title:`الحصون والأرض`,subtitle:`العواقب التي تصفها الآيات`,stage:`العواقب`,cues:{s1:`تشير هذه المرحلة إلى نهاية حصار الصياصي المذكورة في (الأحزاب: ٢٦). واحترامًا، لا يُعرض عنف ولا أشخاص؛ ولا تُرى الحصون إلا من الخارج.`,s2:`وَأَنْزَلَ الَّذِينَ ظَاهَرُوهُمْ مِنْ أَهْلِ الْكِتَابِ مِنْ صَيَاصِيهِمْ وَقَذَفَ فِي قُلُوبِهِمُ الرُّعْبَ`,s3:`يعيّن أصحاب السير وكتب الحديث هؤلاء بأنهم بنو قريظة. ويروي صحيح البخاري (رقم ٤١٢٢) أن النبي ﷺ لما رجع من الخندق خرج إليهم فحاصرهم؛ ويذكر ابن إسحاق أن الحصار دام خمسًا وعشرين ليلة.`,s4:`فَرِيقًا تَقْتُلُونَ وَتَأْسِرُونَ فَرِيقًا`,s5:`يروي صحيح البخاري (رقم ٣٠٤٣ و٤١٢١) أنهم نزلوا على حكم سعد بن معاذ، فحكم بأن يُقتل مقاتلتهم وتُسبى نساؤهم وذراريهم. والأعداد في كتب السير مختلفة، وقد ناقش المؤرخون هذه الروايات.`,s6:`وَأَوْرَثَكُمْ أَرْضَهُمْ وَدِيَارَهُمْ وَأَمْوَالَهُمْ وَأَرْضًا لَمْ تَطَئُوهَا`,s7:`اختلف المفسرون في قوله: ﴿وَأَرْضًا لَمْ تَطَئُوهَا﴾؛ فينقل الطبري أقوالًا بأنها خيبر، أو مكة، أو أرض فارس والروم، أو كل أرض فُتحت للمسلمين بعد ذلك.`,s8:`وَكَانَ اللَّهُ عَلَىٰ كُلِّ شَيْءٍ قَدِيرًا`}}},objects:{madinah:{name:`المدينة`,sections:{yathrib:`في (الأحزاب: ١٣) تُسمّى المدينة باسمها القديم، يثرب، على لسان الذين كانوا يدعون الناس إلى الرجوع.`,town:`المدينة إعادة بناء فنية: بيوت مسطّحة السقوف من اللَّبِن وجذوع النخل، لبعضها أفنية مسوّرة، متفرقة بين بساتين النخل في حيّ رئيس وقرى أصغر. ولا يوجد مخطط للمدينة في المصادر المستعملة هنا.`,depiction:`لا يظهر أهل المدينة إلا ظلالًا بلا وجوه في ثياب طويلة؛ ولا يُعيَّن أحد منهم.`}},mosque:{name:`المسجد`,sections:{shape:`يُعرض المسجد فناءً مسوّرًا من اللَّبِن، فيه ظُلّة من جذوع النخل وسعفه على جانبه الجنوبي (جهة القبلة)، على الوصف المشهور للمسجد الأول. وحجمه وتفاصيله هنا اختيارات فنية.`,depiction:Yu}},"fortified-houses":{name:`الآطام (البيوت المحصّنة)`,sections:{shelter:`كانت لعائلات المدينة بيوت محصّنة — أبراج تُسمّى الآطام. ويروي ابن إسحاق أن النساء والذراري جُعلوا فيها أثناء الحصار.`,towers:`هيئة الأبراج — حجارة، وباب مرتفع، وحاجز في أعلاها — إعادة بناء؛ وعددها ومواضعها متخيَّلة.`}},"palm-groves":{name:`بساتين النخل`,sections:{defence:`يصف مؤرخو المدينة، كالسمهودي، بساتينها وجدرانها ومبانيها بأنها سدّت عدة مداخل إليها، فلم يبق إلا أن يُحفر الخندق في الجانب المكشوف.`,extent:`امتداد البساتين وكثافتها المعروضان هنا إعادة بناء.`}},"lava-fields":{name:`الحرّتان`,sections:{harra:`تقع شرق المدينة وغربها حرّتان — أرض من البازلت المتكسّر يشقّ السير فيها على الخيل والإبل. ويصف مؤرخون كالسمهودي الخندق بأنه امتد عبر الأرض المكشوفة بينهما.`,shape:`حدودهما، والمسافات بين المواضع في هذا المشهد، مختصرة ومبسّطة.`}},"mount-sal":{name:`جبل سلع`,sections:{camp:`يروي ابن إسحاق أن المؤمنين عسكروا وظهورهم إلى سلع، وهو جبل شمال غرب المسجد، والخندق بينهم وبين العدو.`,hill:`حجم الجبل وشكله وبعده عن المدينة إعادة بناء.`}},"believers-camp":{name:`معسكر المؤمنين`,sections:{numbers:`يذكر ابن إسحاق نحو ثلاثة آلاف رجل في المعسكر عند سلع.`,hardship:`تصف الروايات الجوع والبرد: طعامًا من شعير طُبخ بإهالة سَنِخة للحافرين الجائعين (صحيح البخاري ٤١٠٠)، وثلاثة أيام بلا طعام (رقم ٤١٠١)، ويومًا أُخّرت فيه صلاة العصر حتى غربت الشمس (رقم ٥٩٦).`,saw:`وَلَمَّا رَأَى الْمُؤْمِنُونَ الْأَحْزَابَ قَالُوا هَٰذَا مَا وَعَدَنَا اللَّهُ وَرَسُولُهُ`,tents:`الخيام وترتيبها إعادة بناء. `+Yu}},trench:{name:`الخندق`,sections:{notInQuran:`لا يذكر القرآن الخندق. والآيات تتحدث عن الجنود الذين جاؤوا، والابتلاء، والريح والجنود الذين لم يُرَوا، والعاقبة (الأحزاب: ٩–٢٧).`,digging:`يروي صحيح البخاري أن المهاجرين والأنصار حفروه بأنفسهم في غدوات باردة، ونقلوا التراب على ظهورهم، يشجّع بعضهم بعضًا بأبيات من بيعتهم (رقم ٤٠٩٩ و٤١٠٠).`,idea:`تنسب روايات متأخرة، كروايات الواقدي وابن سعد، اقتراح الخندق إلى سلمان الفارسي.`,size:`مساره وطوله وحجمه غير معروفة. وهو هنا بعمق نحو ٤٫٤ م وعرض ٩ م، شديد الجدران، وترابه مكوَّم سدًّا في جهة المدينة، وفيه ممرات مائلة حيث كان الحافرون يصعدون منه. انزل في أحد الممرات المائلة لتقف في قاعه.`}},"trench-rock":{name:`الصخرة الشديدة`,sections:{rock:`روى جابر بن عبد الله أن الحافرين عرضت لهم صخرة شديدة لم يقدروا على كسرها، فجاؤوا النبي ﷺ، فنزل في الخندق — وقد ربط على بطنه حجرًا، إذ لبثوا ثلاثة أيام لا يذوقون طعامًا — فأخذ المِعْوَل فضربها، فصارت كالرمل (صحيح البخاري ٤١٠١).`,place:`الموضع الذي تُعرض فيه الصخرة متخيَّل. وفي الرحلة الموجَّهة تظهر الصخرة ثم تتفتت؛ ولا يُفرَد أحد. `+Yu}},"trench-earth":{name:`نقل التراب`,sections:{carrying:`روى البراء بن عازب أنه رأى النبي ﷺ ينقل التراب من الخندق حتى وارى الغبار جلد بطنه، وهو يرتجز بأبيات عبد الله بن رواحة يسأل الله أن ينزل السكينة ويثبّت الأقدام (صحيح البخاري ٤١٠٦ و٢٨٣٧).`,hunger:`روى أنس أن الحافرين الجائعين كانوا يُؤتَون بملء الكفّ من الشعير يُصنع بإهالة سَنِخة، بشعة في الحلق (صحيح البخاري ٤١٠٠).`,example:`لَقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ لِمَنْ كَانَ يَرْجُو اللَّهَ وَالْيَوْمَ الْآخِرَ وَذَكَرَ اللَّهَ كَثِيرًا`}},"trench-guard":{name:`حراسة الخندق`,sections:{watch:`يروي ابن إسحاق أنه لم تكن في الحصار معركة عامة، إلا الترامي بالنبل عبر الخندق، وأن نفرًا من الفرسان حاولوا اقتحامه من مكان ضيّق فرُدّوا.`,prayer:`روى جابر أن الحراسة شغلتهم في يوم من أيام الخندق عن صلاة العصر، فصُلّيت بعد غروب الشمس (صحيح البخاري ٤١١٢).`,arrow:`روت عائشة أن سعد بن معاذ أُصيب بسهم يوم الخندق (صحيح البخاري ٤١٢٢).`,tried:`هُنَالِكَ ابْتُلِيَ الْمُؤْمِنُونَ وَزُلْزِلُوا زِلْزَالًا شَدِيدًا`}},"quraysh-camp":{name:`معسكر قريش`,sections:{who:`يروي ابن إسحاق أن قريشًا، ومعها حلفاؤها من كنانة وتهامة، نزلت بمجتمع الأسيال قرب رومة. ويذكر ابن كثير أن قائدهم كان أبا سفيان بن حرب.`,below:`يفسّر الزمخشري قوله: ﴿وَمِنْ أَسْفَلَ مِنْكُمْ﴾ في (الأحزاب: ١٠) بأسفل الوادي من جهة المغرب، ومنه جاءت قريش.`,layout:`المعسكر — خيامه وراياته ونيرانه وخيله وإبله — إعادة بناء. ووُضع في الجانب الغربي من السهل اتّباعًا للروايات.`}},"ghatafan-camp":{name:`معسكر غطفان`,sections:{who:`يروي ابن إسحاق أن غطفان ومن تبعها من أهل نجد نزلوا إلى جانب أُحد. ويذكر ابن كثير أن قائدهم كان عيينة بن حصن.`,above:`يفسّر الزمخشري قوله: ﴿مِنْ فَوْقِكُمْ﴾ في (الأحزاب: ١٠) بأعلى الوادي من جهة المشرق، ومنه جاءت غطفان.`,layout:`الخيام المنخفضة الداكنة من شعر الماعز وترتيب المعسكر إعادة بناء.`}},"the-clans":{name:`الأحزاب`,sections:{saw:`وَلَمَّا رَأَى الْمُؤْمِنُونَ الْأَحْزَابَ قَالُوا هَٰذَا مَا وَعَدَنَا اللَّهُ وَرَسُولُهُ`,name:`يسمّي القرآن القوى المتحالفة ﴿الْأَحْزَابَ﴾ (الأحزاب: ٢٠؛ الأحزاب: ٢٢).`,numbers:`يذكر ابن إسحاق نحو عشرة آلاف رجل للأحزاب. والأعداد في المصادر المبكرة تقريبية ومختلفة.`,columns:`صفوف الفرسان والإبل والمشاة إعادة بناء؛ ولا يُعيَّن أحد.`}},"turning-back":{name:`الذين رجعوا`,sections:{yathrib:`وَإِذْ قَالَتْ طَائِفَةٌ مِنْهُمْ يَا أَهْلَ يَثْرِبَ لَا مُقَامَ لَكُمْ فَارْجِعُوا`,permission:`وَيَسْتَأْذِنُ فَرِيقٌ مِنْهُمُ النَّبِيَّ يَقُولُونَ إِنَّ بُيُوتَنَا عَوْرَةٌ وَمَا هِيَ بِعَوْرَةٍ ۖ إِنْ يُرِيدُونَ إِلَّا فِرَارًا`,others:`تصف الآيات التالية (الأحزاب: ١٤–٢٠) ترددهم: عهودًا أُعطيت ولم يوفَ بها، وفرارًا لا يدفع الموت، ومعونة تُبذل بشُحّ، وتمنّيًا للكون في البادية بين الأعراب مع السؤال عن الأخبار.`,group:`هذه الجماعة الصغيرة توضيح للآية فقط؛ ولا يُعيَّن أحد، والآيات لا تسمّيهم.`}},"the-wind":{name:`الريح العظيمة`,sections:{wind:`فَأَرْسَلْنَا عَلَيْهِمْ رِيحًا`,effects:`يروي ابن إسحاق أن الريح هبّت في ليالٍ شاتية شديدة البرد، وأن أبا سفيان قال إنها لم تترك لهم قِدرًا تطمئن ولا نارًا تقوم ولا بناءً يستمسك.`,cold:`وصف حذيفة بن اليمان ليلة ريح شديدة وبرد قارس بُعث فيها ليأتي بخبر القوم (صحيح مسلم ١٧٨٨).`,saba:`روى ابن عباس أن النبي ﷺ قال إنه نُصر بالصَّبا، وهي الريح الشرقية (صحيح البخاري ١٠٣٥ و٤١٠٥). والريح هنا تهبّ من الشرق.`,shown:`لا تُعرض العاصفة إلا بآثارها. وقوّتها وتوقيتها وامتدادها هنا إعادة بناء.`}},"unseen-hosts":{name:`جنود لم تروها`,sections:{hosts:`وَجُنُودًا لَمْ تَرَوْهَا`,angels:`فهم كثير من المفسرين، منهم الطبري وابن كثير، هؤلاء الجنود على أنهم ملائكة زلزلوا معسكر الأحزاب وألقوا الرعب في قلوبهم.`,notShown:`تقول الآية إن هؤلاء الجنود لم يُرَوا، فلا تعطيهم المحاكاة أي هيئة على الإطلاق. وهذه العلامة لا تفعل إلا فتح هذه اللوحة؛ ولا شيء في المشهد يمثّلهم.`}},strongholds:{name:`الحصون`,sections:{brought:`وَأَنْزَلَ الَّذِينَ ظَاهَرُوهُمْ مِنْ أَهْلِ الْكِتَابِ مِنْ صَيَاصِيهِمْ وَقَذَفَ فِي قُلُوبِهِمُ الرُّعْبَ`,who:`يعيّن أصحاب السير وكتب الحديث هؤلاء بأنهم بنو قريظة، وكانت حصونهم في جنوب شرق المدينة (ابن كثير). ويروي ابن إسحاق أنهم نقضوا عهدهم أثناء الحصار؛ ويروي صحيح البخاري (رقم ٤١٢٢) أنهم حوصروا بعد انصراف الأحزاب.`,shown:`عمارة الحصون إعادة بناء. ولا تُعرض إلا من الخارج: رقباء على الأبراج أثناء الحصار؛ ثم جدران خالية وباب مفتوح. ولا يُعرض في النهاية عنف ولا أشخاص.`}},uhud:{name:`جبل أُحد`,sections:{mountain:`يرتفع جبل أُحد شمال المدينة. ويجعل ابن إسحاق معسكر غطفان إلى جانبه. وقد وقعت غزوة أُحد عند سفحه قبل ذلك بسنتين.`,distance:`يظهر أُحد أقرب بكثير مما هو في الواقع؛ وجميع المسافات في المشهد مختصرة.`}}},reflection:{remember:`تبدأ الآيات بدعوة المؤمنين إلى ذكر نعمة: جاءتهم جنود، فأُرسلت على تلك الجنود ريح وجنود لم يروها (الأحزاب: ٩).`,trial:`وتصف الخوف بصدق — أبصارًا زائغة، وقلوبًا بلغت الحناجر، وظنونًا — وتسمّيه ابتلاءً زلزل المؤمنين (الأحزاب: ١٠–١١).`,responses:`وتضع موقفين جنبًا إلى جنب: قال بعضهم إن الوعد كان غرورًا واستأذنوا في الانصراف (الأحزاب: ١٢–١٣)؛ أما المؤمنون الصادقون فرأوا الأحزاب وقالوا هذا ما وُعدنا، فزادهم ذلك إيمانًا (الأحزاب: ٢٢).`,example:`وتجعل رسول الله ﷺ أسوة حسنة لمن كان يرجو الله واليوم الآخر وذكر الله كثيرًا (الأحزاب: ٢١).`,covenant:`وتثني على الصادقين في عهدهم — منهم من بذل نفسه ومنهم من ينتظر — دون تبديل (الأحزاب: ٢٣–٢٤).`,outcome:`وتنسب العاقبة إلى الله: رُدّ الكافرون لم ينالوا خيرًا، وكُفي المؤمنون القتال، وأُنزل الذين ظاهروا الأحزاب من صياصيهم (الأحزاب: ٢٥–٢٧).`},sources:{"bukhari-596":{short:`صحيح البخاري ٥٩٦`,full:`صحيح البخاري، رقم ٥٩٦ — تأخير صلاة العصر حتى غربت الشمس يوم الخندق (جابر)`},"bukhari-1035":{short:`صحيح البخاري ١٠٣٥`,full:`صحيح البخاري، رقم ١٠٣٥ — النصر بالصَّبا، الريح الشرقية (ابن عباس)`},"bukhari-2837":{short:`صحيح البخاري ٢٨٣٧`,full:`صحيح البخاري، رقم ٢٨٣٧ — النبي ﷺ ينقل التراب يوم الأحزاب (البراء)`},"bukhari-3043":{short:`صحيح البخاري ٣٠٤٣`,full:`صحيح البخاري، رقم ٣٠٤٣ — حكم سعد بن معاذ (أبو سعيد الخدري)`},"bukhari-4099":{short:`صحيح البخاري ٤٠٩٩`,full:`صحيح البخاري، رقم ٤٠٩٩ — الحفر في غداة باردة؛ والدعاء للأنصار والمهاجرين (أنس)`},"bukhari-4100":{short:`صحيح البخاري ٤١٠٠`,full:`صحيح البخاري، رقم ٤١٠٠ — نقل التراب؛ وأبيات البيعة؛ وطعام الشعير للحافرين الجائعين (أنس)`},"bukhari-4101":{short:`صحيح البخاري ٤١٠١`,full:`صحيح البخاري، رقم ٤١٠١ — الصخرة الشديدة في الخندق؛ وثلاثة أيام بلا طعام (جابر)`},"bukhari-4103":{short:`صحيح البخاري ٤١٠٣`,full:`صحيح البخاري، رقم ٤١٠٣ — (الأحزاب: ١٠) في يوم الخندق (عائشة)`},"bukhari-4105":{short:`صحيح البخاري ٤١٠٥`,full:`صحيح البخاري، رقم ٤١٠٥ — النصر بالصَّبا، الريح الشرقية (ابن عباس)`},"bukhari-4106":{short:`صحيح البخاري ٤١٠٦`,full:`صحيح البخاري، رقم ٤١٠٦ — النبي ﷺ ينقل التراب حتى وارى الغبار جسده (البراء)`},"bukhari-4110":{short:`صحيح البخاري ٤١١٠`,full:`صحيح البخاري، رقم ٤١١٠ — من الآن يغزوهم المؤمنون ولا يغزونهم (سليمان بن صُرَد)`},"bukhari-4112":{short:`صحيح البخاري ٤١١٢`,full:`صحيح البخاري، رقم ٤١١٢ — تأخير صلاة العصر حتى غربت الشمس؛ وعمر (جابر)`},"bukhari-4121":{short:`صحيح البخاري ٤١٢١`,full:`صحيح البخاري، رقم ٤١٢١ — نزول بني قريظة على حكم سعد بن معاذ (أبو سعيد الخدري)`},"bukhari-4122":{short:`صحيح البخاري ٤١٢٢`,full:`صحيح البخاري، رقم ٤١٢٢ — إصابة سعد يوم الخندق؛ والخروج إلى بني قريظة (عائشة)`},"muslim-1788":{short:`صحيح مسلم ١٧٨٨`,full:`صحيح مسلم، رقم ١٧٨٨ — بعث حذيفة بن اليمان ليلًا، في ريح شديدة وبرد، ليأتي بخبر الأحزاب`},"ibn-ishaq":{short:`ابن إسحاق، السيرة`,full:`ابن إسحاق (ت. نحو ٧٦٧ م)، «سيرة رسول الله»، برواية ابن هشام؛ وبالإنجليزية: ألفريد غيوم، «حياة محمد» (مطبعة جامعة أكسفورد، ١٩٥٥)، خبر غزوة الخندق وبني قريظة`},waqidi:{short:`الواقدي، المغازي`,full:`محمد بن عمر الواقدي (ت. ٨٢٣ م)، «كتاب المغازي»، خبر الخندق`},"ibn-sad":{short:`ابن سعد، الطبقات`,full:`محمد بن سعد (ت. ٨٤٥ م)، «الطبقات الكبرى»، غزوة الخندق`},"tabari-tafsir":{short:`الطبري، التفسير`,full:`محمد بن جرير الطبري (ت. ٩٢٣ م)، «جامع البيان»، تفسير (الأحزاب: ٩–٢٧)`},zamakhshari:{short:`الزمخشري، الكشاف`,full:`محمود بن عمر الزمخشري (ت. ١١٤٤ م)، «الكشاف»، تفسير (الأحزاب: ١٠)`},"ibn-kathir":{short:`ابن كثير، التفسير`,full:`إسماعيل بن كثير (ت. ١٣٧٣ م)، «تفسير القرآن العظيم»، تفسير (الأحزاب: ٩–٢٧)`},samhudi:{short:`السمهودي، وفاء الوفا`,full:`نور الدين السمهودي (ت. ١٥٠٦ م)، «وفاء الوفا بأخبار دار المصطفى»، في جغرافية المدينة والخندق`}}},Zu={app:{title:`غزوة الخندق`,documentTitle:`غزوة الخندق — تجربة قرآنية ثلاثية الأبعاد`,tagline:`تجربة قرآنية ثلاثية الأبعاد في (الأحزاب: ٩–٢٧)`,loading:{title:`تجهيز المحاكاة`,renderer:`تشغيل محرك العرض`,terrain:`تشكيل الأرض`,trench:`تخطيط الخندق`,settlement:`بناء المدينة`,camps:`نصب المعسكرات`,vegetation:`غرس بساتين النخل`,people:`وضع الأشخاص`,atmosphere:`تلوين السماء`,audio:`تجهيز الصوت`,shaders:`تجهيز المظلِّلات`,ready:`جاهز`},toasts:{edge:`لقد بلغت حافة المنطقة التي تشملها المحاكاة.`,steep:`المنحدر شديد — استخدم أحد الممرات المائلة في جهة المدينة للنزول إلى الخندق.`,qualityReload:`تتغير تفاصيل الأرض والنبات بعد إعادة تحميل الصفحة.`,audioBlocked:`المتصفح يمنع الصوت. انقر في أي مكان لتفعيله.`,travelled:`أنت الآن عند: {name}`}},intro:{kicker:`تجربة قرآنية ثلاثية الأبعاد`,lead:`تجوّل في إعادة بناء فنية للمدينة المنورة في غزوة الخندق، كما تذكرها سورة الأحزاب (الأحزاب: ٩–٢٧): خطر القبائل المتجمعة، وحفر الخندق، والحصار بما فيه من خوف وشدة، والريح العظيمة والجنود الذين لم يُرَوا، وارتداد الأحزاب، وما تذكر الآيات أنه وقع بعد ذلك.`,legendTitle:`كيف تقرأ ما تراه`,depiction:`احترامًا للنبي محمد ﷺ، لا يُصوَّر بأي صورة — لا هيئة ولا ظل ولا ضوء. ولا يظهر غيره من الناس إلا ظلالًا بلا وجوه، ولا يُعيَّن أحد منهم.`,violenceNote:`لا قتال في هذه التجربة. فالقتال والجراح والموت لا تُذكر إلا في الآيات المقتبسة والروايات المنسوبة إلى مصادرها، ولا تُعرض أبدًا.`,sourcesNote:`كل نص يحمل تصنيفًا: قرآن، أو خلاصة قرآنية، أو رواية تاريخية، أو تفسير، أو إعادة بناء. انقر على النص أو على الإحالة لقراءة الآية.`,begin:`ابدأ الرحلة الموجَّهة`,beginHint:`نحو ١٢ دقيقة في سبع مراحل، مع الآيات والنصوص`,explore:`تجوّل بحرية`,exploreHint:`امشِ في الخندق والمعسكرات والمدينة`,chapters:`المراحل`,settings:`الإعدادات`,controls:`التحكم`,about:`عن التجربة والمصادر`,exit:`العودة إلى الموقع الرئيسي`,soundNote:`في هذه التجربة أصوات محيطة هادئة، ويمكنك إيقافها من الإعدادات.`},hud:{chapterOf:`المرحلة {n} من {total}`,references:`الإحالات`,readVerses:`اقرأ الآيات`,verses:`الآيات`,chapters:`المراحل`,places:`الأماكن`,help:`المساعدة`,settings:`الإعدادات`,pause:`قائمة الإيقاف`,reflection:`تأمّل`,inspectKey:`E`,inspect:`تفحّص`,inspectWhat:`تفحّص: {name}`,watchChapter:`شاهد هذه المرحلة`,narration:`السرد`,captionHint:`انقر على النص لقراءة الآيات والمصادر`,timeline:`مراحل الأحداث`,timelineGo:`المرحلة {n}: {title}`,chipSiege:`الحصار: نحو شهر (ابن إسحاق)`,chipWind:`الريح العظيمة (الأحزاب: ٩)`,chipDig:`حفر الخندق`,sources:`المصادر`},transport:{prev:`المرحلة السابقة`,next:`المرحلة التالية`,play:`تشغيل`,pause:`إيقاف مؤقت`,replay:`إعادة المرحلة`,explore:`تجوّل من هنا`,exploreHint:`اترك الرحلة الموجَّهة وامشِ في المكان`,progress:`تقدّم المرحلة`,speed:`سرعة التشغيل`},panels:{close:`إغلاق`,infoReadVerses:`اقرأ الآيات`,versesTitle:`الآيات`,versesThisChapter:`هذه المرحلة`,versesAll:`الأحزاب: ٩–٢٧`,versesArabicSource:`النص العربي: نص القرآن من مشروع تنزيل (الرسم العثماني، الإصدار ١٫١)، tanzil.net — رخصة المشاع الإبداعي، النسبة ٣٫٠ (CC BY 3.0)، منقول كما هو دون تغيير.`,versesTranslationSource:`التفسير: التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف، عن مشروع تنزيل (tanzil.net). وهو شرح لمعاني الآيات، وليس ترجمة.`,tafsirLabel:`التفسير الميسر:`,versesNote:`التفسير الميسر يشرح معاني الآيات، والقرآن هو النص العربي وحده. وإذا شرح عدة آيات معًا عُرض الشرح مرة واحدة بعد آخر آية من المجموعة. وما يذكره التفسير من تفاصيل لا تنص عليها الآيات — كتسمية القبائل أو وصف ما فعلته الريح والملائكة — هو من أقوال المفسرين، لا من نص القرآن.`,tanzilLink:`زيارة tanzil.net`,quranCom:`افتح {ref} في موقع quran.com (ترجمات وتفاسير أخرى)`,quranComShort:`quran.com`,chaptersTitle:`مراحل الأحداث`,chapterCurrent:`المرحلة الحالية`,chapterGo:`انتقل إلى المرحلة {n}`,placesTitle:`الأماكن`,placesIntro:`انتقل مباشرة إلى مكان وانظر حولك. وفي الرحلة الموجَّهة ينقلك هذا إلى التجوّل الحر.`,placeGo:`انتقل إلى {name}`,sourcesTitle:`المصادر المشار إليها`,sourcesIntro:`الروايات التاريخية منقولة بالمعنى من هذه الكتب، ويُشار إليها حيث تُستعمل. وأرقام الأحاديث على ترقيم موقع sunnah.com.`,pauseTitle:`متوقف مؤقتًا`,resume:`متابعة`,restartChapter:`أعد هذه المرحلة`,restartAll:`ابدأ من جديد`,mainMenu:`القائمة الرئيسة`,exitSite:`العودة إلى الموقع الرئيسي`,reflectionTitle:`تأمّل`,reflectionIntro:`ما تؤكد عليه الآيات، ملخَّصًا من الآيات المشار إليها. وهذه الخلاصات ليست ترجمة ولا تفسيرًا.`,citedIn:`المصدر`},settings:{title:`الإعدادات`,language:`اللغة`,languageNote:`تغيير اللغة يعيد تحميل الصفحة.`,graphics:`الرسوميات`,quality:`جودة الرسوميات`,qualityAuto:`تلقائي`,qualityLow:`منخفضة (الأفضل للهواتف القديمة)`,qualityMedium:`متوسطة`,qualityHigh:`عالية`,qualityNote:`تتكيّف الدقة تلقائيًا لتبقى الحركة سلسة.`,sound:`الصوت`,soundOn:`تشغيل الصوت`,volume:`مستوى الصوت`,comfort:`الراحة وإمكانية الوصول`,motion:`تقليل الحركة`,motionSystem:`اتّباع إعداد النظام`,motionOn:`مفعّل`,motionOff:`معطّل`,motionNote:`كاميرا أهدأ، وبلا اهتزاز للرأس، وبلا حركات في الواجهة.`,timelineStrip:`إظهار شريط المراحل`,markers:`إظهار العلامات على الأماكن القابلة للتفحّص`,textSize:`حجم النص`,textNormal:`عادي`,textLarge:`كبير`,textLarger:`أكبر`},help:{title:`التحكم`,desktop:`لوحة المفاتيح والفأرة`,touch:`شاشة اللمس`,guidedTitle:`الرحلة الموجَّهة`,guided:`تتحرك الكاميرا من تلقاء نفسها أثناء عرض النصوص. استخدم الشريط في الأسفل للإيقاف المؤقت أو الإعادة أو التخطي، أو اترك الرحلة الموجَّهة لتمشي. وشريط المراحل في الأعلى يعيدك إلى أي مرحلة. انقر على الحلقات المضيئة أو المسها لتعرف المزيد — وتتوقف الرحلة أثناء القراءة.`,rows:[[`E أو النقر`,`تفحّص ما تشير إليه`],[`G`,`الأماكن (الانتقال مباشرة إلى مكان)`],[`Esc`,`تحرير الفأرة / إغلاق اللوحة / الإيقاف المؤقت`],[`Space`,`تشغيل الرحلة الموجَّهة أو إيقافها`],[`N / B`,`المرحلة التالية / السابقة (في الرحلة الموجَّهة)`],[`١ – ٧`,`الانتقال إلى مرحلة`],[`V`,`قراءة آيات هذه المرحلة`],[`C`,`المراحل`],[`H`,`هذه المساعدة`],[`P`,`قائمة الإيقاف`]],touchRows:[[`لمس مكان أو حلقة`,`تفحّصه`],[`زر التفحّص`,`تفحّص ما في المنتصف`],[`زر الأماكن`,`الانتقال مباشرة إلى مكان`]],tip:`الحلقات المضيئة تحدد الأماكن التي يمكنك تفحّصها. وجدران الخندق أشد انحدارًا من أن تُتسلَّق: استخدم الممرات المائلة في جهة المدينة لتنزل إلى قاعه. ويمكنك إخفاء الحلقات من الإعدادات.`},about:{title:`عن التجربة والمصادر`,purposeTitle:`الغاية`,purpose:`عرض تعليمي يراعي الاحترام للآيات التي تتحدث عن غزوة الخندق في القرآن، سورة الأحزاب (الأحزاب: ٩–٢٧). والقرآن هو المصدر الأول. وتُضاف تفاصيل تاريخية من كتب الحديث والسير المبكرة حيث تعين على الفهم، وتكون دائمًا مصنَّفة ومنسوبة إلى مصادرها. وليست محاكاة قتالية، ولا قتال فيها.`,labelsTitle:`التصنيفات`,depictionTitle:`التصوير`,depiction:`لا يُصوَّر النبي محمد ﷺ أبدًا — لا هيئة ولا ظل ولا ضوء ولا صوت؛ ولا تُذكر أقواله وأفعاله إلا في روايات منسوبة إلى مصادرها. وسائر الناس ظلال بلا وجوه، ولا يُعيَّن أحد منهم. والجنود الذين قال الله فيهم: ﴿وَجُنُودًا لَمْ تَرَوْهَا﴾ (الأحزاب: ٩) لا تُعطى لهم أي هيئة. ولا تُعرض جراح ولا موت ولا أسر.`,locationTitle:`المكان والمخطط`,location:`لا يصف القرآن الخندق ولا المدينة ولا المعسكرات. أما أن الخندق امتد عبر الجهة الشمالية المكشوفة بين حرّتين، وأن معسكر المؤمنين كان ظهره إلى جبل سلع، وأن قريشًا كانت في الغرب وغطفان في الشرق نحو أُحد، وأن الحصون كانت في الجنوب الشرقي، فذلك يتبع كتب السيرة ومؤرخي المدينة؛ وكل ما سوى ذلك — مسار الخندق وحجمه، والمباني، والخيام، واللباس، والمواضع — إعادة بناء، وجميع المسافات مختصرة.`,textsTitle:`نصوص القرآن`,arabic:`النص العربي: نص القرآن من مشروع تنزيل (الرسم العثماني، الإصدار ١٫١)، tanzil.net، رخصة CC BY 3.0، منقول كما هو، ومقابَل آيةً آيةً بنسخة ثانية (api.alquran.cloud) وبنص مجمع الملك فهد (api.quran.com).`,translation:`التفسير: التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف)، من ملفات مشروع تنزيل، يُعرض بعنوان «التفسير الميسر» لأنه شرح لا ترجمة.`,tanzilNotice:`إشعار حقوق مشروع تنزيل (منقول كما هو مطلوب):`,historyTitle:`المصادر التاريخية`,assetsTitle:`المحتوى الفني`,assets:`جميع النماذج ثلاثية الأبعاد والخامات والأصوات تُولَّد بالبرمجة في متصفحك؛ ولا تُستعمل نماذج أو صور أو تسجيلات من جهات أخرى. وخط القرآن هو Amiri Quran (SIL Open Font License 1.1)، وخط الواجهة العربية والكردية هو Vazirmatn (SIL Open Font License 1.1)، وكلاهما مرفق بالموقع. ولا تُجمع أي بيانات؛ وتُحفظ الإعدادات في متصفحك فقط.`,limitsTitle:`الحدود`,limits:`المسافات والأحجام وأعداد الخيام والأشخاص والطقس والتوقيت اختيارات فنية. والعاصفة تُعرض من خلال آثارها المذكورة في الروايات، لا محاكاةً فيزيائية.`},complete:{title:`اكتملت الرحلة`,body:`لقد تتبّعت الآيات التي تتحدث عن غزوة الخندق في سورة الأحزاب، من الجنود الذين جاؤوا إلى ارتداد الأحزاب.`,explore:`تجوّل بحرية`,restart:`شاهد من جديد من البداية`,passages:`اقرأ (الأحزاب: ٩–٢٧)`,reflection:`تأمّل`},fallback:{noWebglTitle:`الرسوميات ثلاثية الأبعاد غير متاحة`,noWebgl:`تحتاج هذه المحاكاة إلى WebGL 2، وهو غير متوفر في هذا المتصفح أو الجهاز (أو معطّل). ويمكنك مع ذلك قراءة الأحداث والآيات أدناه.`,lostTitle:`توقفت الرسوميات`,lost:`أوقف المتصفح الرسوميات ثلاثية الأبعاد، وكثيرًا ما يكون ذلك لنفاد ذاكرة الجهاز. أعد التحميل للمتابعة، أو اقرأ الأحداث أدناه.`,errorTitle:`حدث خطأ`,error:`تعذّر تشغيل المحاكاة. يمكنك إعادة التحميل، أو قراءة الأحداث والآيات أدناه.`,reload:`إعادة التحميل`,storyTitle:`الأحداث مرحلةً مرحلة`,readVerses:`اقرأ الآيات`}},Qu=`پەیامبەر موحەممەد (د.خ) بە هیچ شێوەیەک وێنا ناکرێت — هیچ پەیکەر، سێبەر یان ڕووناکییەک جێگەی ئەو ناگرێتەوە. ئەوەی گوتی و کردی تەنیا بە وشە، لەو گێڕانەوانەوە دەخرێتە ڕوو کە سەرچاوەکەیان ناو دەبرێت.`,$u={sourceKinds:{quran:{label:`قورئان`,description:`بڕگەیەکی وشە بە وشە لە وەرگێڕانی هێڤیی ئەو ئایەتەی ئاماژەی پێ کراوە.`},summary:{label:`پوختەی قورئانی`,description:`پوختەیەکی سادەی ئەوەی ئایەتە ئاماژەپێکراوەکان دەیڵێن.`},history:{label:`گێڕانەوەی مێژوویی`,description:`ئەوەی کۆکراوەیەکی ناودیاری فەرموودە یان سیرەیەکی کۆن دەیگێڕێتەوە، بە واتا گوازراوەتەوە و ئاماژە بە سەرچاوەکەی دراوە. خودی قورئان نایڵێت.`},interpretation:{label:`ڕاڤە`,description:`بۆچوونی ڕاڤەکاران یان مێژوونووسانی ناودیار، لەگەڵ ئاماژە بە سەرچاوەکەی. زانایان هەندێک جار جیاوازن.`},reconstruction:{label:`بونیادنانەوە`,description:`هەڵبژاردنێکی هونەرییە بۆ ئەم سیمولەیشنە: نەخشەکان، خانووەکان، جلوبەرگ، ئۆردوگاکان و شوێنەکان.`}},chapters:{threat:{title:`هەڕەشەکە`,subtitle:`لەشکرگەلێک بۆتان هاتن`,stage:`هەڕەشە`,cues:{c1:`ئەم دیمەنە بونیادنانەوەیەکی هونەریی مەدینە و دەوروبەرییەتی، کە کورت کراوەتەوە تا بتوانرێت پیاسەی تێدا بکرێت. قورئان وەسفی شارەکە، خەندەقەکە یان ئۆردوگاکان ناکات؛ نەخشەکەیان لێرەدا پەیڕەوی گێڕانەوە مێژووییەکان دەکات و ناونیشانی بونیادنانەوەی لەسەرە.`,c2:`ئەی ئەوانەی کە ئیمانتان هێناوە! یادی نیعمەتی خودا بکەن بەسەرتانەوە دەمێک لەشکرگەلێک بۆتان هاتن،`,c3:`سیرەنووسە کۆنەکان، وەک ئیبن ئیسحاق، ئەم ڕووداوانە بۆ مانگی شەووالی ساڵی پێنجەمی دوای کۆچ (نزیکەی ٦٢٧ی زایینی) دەگەڕێننەوە. مووسای کوڕی عوقبە، کە مێژووەکەی لە صەحیحی بوخاریدا هێنراوەتەوە، ساڵێک زووتر دایناون.`,c4:`بەپێی ئیبن ئیسحاق، سەرکردەکانی بەنی نەزیڕ، کە لە مەدینە دەرکرابوون، قوڕەیشی مەککە و دواتر هۆزەکانی غەتەفانیان قایل کرد کە پێکەوە، لەگەڵ هاوپەیمانانی دیکە، بەرەو شارەکە بڕۆن.`,c5:`قورئان ئەم هێزانە بە «لایەنەکان» ناو دەبات (الأحزاب: ٢٠؛ الأحزاب: ٢٢) و سوورەتەکە ناوی خۆی لەمەوە وەرگرتووە (”الأحزاب“، کە هێڤی بە ”حزبەکان“ ناوی دەبات). ناوی هۆزەکان نابات و ژمارەیان نادات.`,c6:`ئەو ژمارانەی لە سەرچاوە کۆنەکاندا هاتوون نزیکەی دە هەزارن بۆ هاوپەیمانەکان و نزیکەی سێ هەزار بۆ بەرگریکاران (ئیبن ئیسحاق). ئەم ژمارانە نزیکەیین و گێڕانەوەکان جیاوازن.`,c7:`مێژوونووسانی شارەکە، وەک سەمهوودی، وەسفی مەدینە دەکەن کە لە چەند لایەکەوە بە بەردەڵانی گڕکانی، باخی دارخورما و خانوو پارێزراو بووە و تەنیا لای باکووری کراوە بووە. دیمەنەکە پەیڕەوی ئەم وەسفە دەکات.`,c8:`خودا هەردەم بە هەرچییەک ئێوە بیکەن زاتێکی فرەبین بووە.`}},preparation:{title:`ئامادەکردنی بەرگری`,subtitle:`خەندەقەکە هەڵدەکەنرێت`,stage:`ئامادەکاری`,cues:{p1:`خەندەقەکە (”الخندق“) لە کۆکراوەکانی فەرموودە و سیرەکانەوە ناسراوە، نەک لە قورئانەوە. گێڕانەوە دواترەکان، وەک هی واقیدی و ئیبن سەعد، پێشنیارکردنی دەدەنە پاڵ سەلمانی فارسی، کە بەرگرییەکی ناسراو بوو لە فارس.`,p2:`ئەنەسی کوڕی مالیک گێڕاویەتەوە کە کۆچەران و سەرخەران لە بەیانییەکی ساردا هەڵیاندەکەند، بێ ئەوەی خزمەتکارێکیان هەبێت کارەکەیان بۆ بکات و پەیامبەر (د.خ) کە ماندوێتی و برسێتییانی بینی، دوعای کرد کە ژیانی ڕاستەقینە ژیانی دواڕۆژە و داوای لێخۆشبوونی بۆ سەرخەران و کۆچەران کرد (صەحیحی بوخاری ٤٠٩٩).`,p3:`خۆڵەکەیان لەسەر پشتیان دەگواستەوە و بە شیعری پەیمانەکەیان وەڵامی ئەویان دەدایەوە (صەحیحی بوخاری ٤١٠٠). بەڕائی کوڕی عازیب گێڕاویەتەوە کە خودی پەیامبەری (د.خ) بینی خۆڵی دەگواستەوە تا تەپوتۆز لەشی داپۆشی (صەحیحی بوخاری ٤١٠٦).`,p4:`جابری کوڕی عەبدوڵڵا گێڕاویەتەوە کە هەڵکەنەران گەیشتنە بەردێکی ڕەق کە نەیانتوانی بیشکێنن. سێ ڕۆژ بوو هیچیان نەخواردبوو؛ پەیامبەر (د.خ)، کە لە برسێتیدا بەردێکی بە سکییەوە بەستبوو، لێیدا و وەک لم هەڵوەشایەوە (صەحیحی بوخاری ٤١٠١).`,p5:`لەم دیمەنەدا هیچ کەسێک جیا ناکرێتەوە. پەیامبەر موحەممەد (د.خ) بە هیچ شێوەیەک وێنا ناکرێت؛ گێڕانەوەکان تەنیا بە وشە دەخرێنە ڕوو.`,p6:`بەڕاستی لە پەیامبەری خودادا بۆ ئێوە هەردەم سەرمەشقێکی جوان هەبووە بۆ هەرکێ کە هەردەم ئاواتەخوازی خودا و ڕۆژی دوایی بووبێت و گەلێک یادی خودای کردبێت.`,p7:`هێڵ، درێژی و قەبارەی ڕاستەقینەی خەندەقەکە نەزانراوە. لێرەدا لە نێوان بەردەڵانە گڕکانییەکانی ڕۆژهەڵات و ڕۆژئاوادا دەڕوات، نزیکەی ٤٫٤ مەتر قووڵ و ٩ مەتر پان و خۆڵەکەی وەک گردۆڵکەیەک لە لای مەدینە کەڵەکە کراوە.`,p8:`واقیدی نزیکەی شەش ڕۆژ بۆ هەڵکەندنەکە دەدات؛ گێڕانەوەکانی دیکە ماوەیەکی درێژتر دەدەن. ئیبن ئیسحاق دەگێڕێتەوە کە کاتێک دوژمن نزیک دەبووەوە، ئافرەتان و منداڵان لە خانووە قەڵابەندکراوەکاندا دانران.`}},clans:{title:`لایەنەکان مەدینە گەمارۆ دەدەن`,subtitle:`لەسەرووتانەوە و لەخوارووتانەوە`,stage:`لایەنەکان`,cues:{k1:`دەمێک لەسەرووتانەوە و لەخوارووتانەوە بۆتان هاتن،`,k2:`عائیشە گێڕاویەتەوە کە ئەم ئایەتە ئاماژەیە بۆ ڕۆژی خەندەق (صەحیحی بوخاری ٤١٠٣).`,k3:`ڕاڤەکاران ”سەروو“ و ”خواروو“یان بە لای سەروو و ڕۆژهەڵاتی دۆڵەکە و لای خواروو و ڕۆژئاوای ڕاڤە کردووە؛ بۆ نموونە زەمەخشەری غەتەفان لە یەکێکیان و قوڕەیش لە ئەویتریان دادەنێت. هەندێکی دیکە، وەک تەبەری تۆماری کردووە، دەستەواژەکەیان بە واتای ”لە هەموو لایەکەوە“ خوێندووەتەوە.`,k4:`ئیبن ئیسحاق دەگێڕێتەوە کە قوڕەیش و هاوپەیمانەکانیان لەو شوێنەی جۆگەلەکان بەیەک دەگەن، نزیک ڕوومە، لایاندا و غەتەفانیش لە تەنیشت ئوحود، لە کاتێکدا ئاساییشبەخشان، نزیکەی سێ هەزار کەس، پشتیان لە کێوی سەلع کرد و خەندەقەکە لەبەردەمیان بوو.`,k5:`ئەو ئۆردوگا، چادر، ئاڵا، ئاژەڵ و ڕێگایانەی لێرەدا پیشان دەدرێن بونیادنانەوەن؛ سەرچاوەکان وەسفی ئەوە ناکەن کە ئۆردوگاکان چۆن ڕێکخرابوون.`,k6:`کە ئاساییشبەخشان لایەنەکانیان بینی، گوتیان: ”ئەمە ئەو بەڵێنەیە کە خودا و پەیامبەرەکەی بە ئێمەیان دابوو؛ خودا و پەیامبەرەکەی ڕاستیان فەرموو.“`,k7:`ئەو سوارانەی گەیشتنە خەندەقەکە هیچ ڕێگەیەکیان بۆ پەڕینەوە نەدۆزییەوە. ئیبن ئیسحاق دەگێڕێتەوە کە گوتیان ئەمە فێڵێکە کە عەرەب هەرگیز بەکاریان نەهێناوە.`,k8:`تەنیا ئیمانێکی تایبەت و ملکەچبوونێکی تایبەتی بۆیان پتر کرد.`}},trial:{title:`ترس و سەختی`,subtitle:`ئاساییشبەخشان بەسەختی هەڵسەنگێنران`,stage:`تاقیکردنەوە`,cues:{t1:`دەمێکیش بیناییی چاوان ئەبڵەق بوون و دڵەکان بە گەرووەکان گەیشتن و بەبەردەوامی گومانی جۆراوجۆرتان بە خودا دەبرد.`,t2:`لەو کات و شوێنەدا ئاساییشبەخشان بەسەختی هەڵسەنگێنران و بەڕاوەشاندنێکی توندوتیژ ڕاوەشێنران.`,t3:`ئیبن ئیسحاق دەگێڕێتەوە کە حوییەی کوڕی ئەختەب کەعبی کوڕی ئەسەدی، سەرۆکی بەنی قوڕەیزە — کە قەڵاکانیان لە باشووری ڕۆژهەڵاتی شارەکە، لە پشت بەرگریکارانەوە بوون — قایل کرد کە ڕێککەوتنەکەیان لەگەڵ پەیامبەر (د.خ) جێبهێڵن. ئەمە ترسی مەدینەی قووڵتر کرد.`,t4:`بەپێی گێڕانەوەکەی ئیبن ئیسحاق گەمارۆکە بیست و ئەوەندە شەوێک، نزیکەی مانگێک، درێژەی کێشا، بێ ئەوەی جەنگێکی گشتی ڕووبدات، تەنیا تیرهاویشتن بەسەر خەندەقەکەدا. صەحیحی بوخاری (ژمارە ٤١١٢) ڕۆژێک تۆمار دەکات کە پاسەوانی ڕێگەی لێ گرتن نوێژی عەسر بکەن تا دوای خۆرئاوابوون.`,t5:`دەمێکیش دووڕووان و ئەوانەی کە نەخۆشییەک لەنێو دڵیانە گوتیان: ”خودا و پەیامبەرەکەی هیچ بەڵێنێکی پێمان نەداوە، بەدەر لە فریودان!“`,t6:`کۆمجیایەکیشیان داوای ئیزنیان لە هەواڵدەر دەکرد، دەیانگوت: ”بەڕاستی شەوگەکانمان بەرمەترسین.“ بەبێ ئەوەی بەرمەترسی بن، لە ڕاستیدا ئەوانە هەر ڕاکردنیان گەرەک بوو.`,t7:`ئەو ئایەتانەی دوای ئەوە دێن (الأحزاب: ١٤–٢٠) وەسفی ئەوانە دەکەن کە دواکەوتن: ئەو سوێندانەی خواردبوویان و شکاندیان، ترسی مردن کە ڕاکردن دووری ناخاتەوە، زمانی تیژ کاتێک مەترسییەکە تێپەڕی و ئارەزووی ئەوەی لە دوورەوە بن و هەواڵ بپرسن.`,t8:`ئەو دەستە بچووکەی بەرەو خانووەکان دەگەڕێنەوە (الأحزاب: ١٣) وێنا دەکات. هیچ کەسێک دیاری ناکرێت؛ ئایەتەکان ناویان نابەن.`,t9:`لەخوارووی خوداوە هیچ لاگرێک و لووتکەبەخشێک بۆ خۆیان دەستناکەوێت.`}},wind:{title:`باکە و لەشکرە نەبینراوەکان`,subtitle:`بایەک و لەشکرگەلێک کە نەبینران`,stage:`باکە`,cues:{w1:`دەستبەجێ بایەک و لەشکرگەلێکمان بۆ سەریان نارد بەبێ ئەوەی ئێوە ئەوە بیبینن.`,w2:`ئیبن ئیسحاق دەگێڕێتەوە کە باکە لە شەوانی زستانی زۆر سارددا هات و ئەبوو سوفیان، سەرکردەی قوڕەیش، بە خەڵکەکەی گوت کە نە مەنجەڵێکی بۆ هێشتوونەتەوە کە ڕاوەستابێت، نە ئاگرێک کە داگیرسابێت و نە چادرێک کە بە پێوە بێت و دەبێت بڕۆن.`,w3:`حوزەیفەی کوڕی یەمان گێڕاویەتەوە کە لە شەوێکی بای توند و سەرمای سەختدا پەیامبەر (د.خ) ناردی بۆ ئەوەی هەواڵی دوژمنی بۆ بهێنێت و پێی گوت کە نەیانورووژێنێت؛ ئەبوو سوفیانی بینی پشتی بە ئاگرێکەوە گەرم دەکردەوە (صەحیحی موسلیم ١٧٨٨).`,w4:`ئیبن عەبباس گێڕاویەتەوە کە پەیامبەر (د.خ) فەرمووی بە ”الصَّبا“، بای ڕۆژهەڵات، سەرخراوە (صەحیحی بوخاری ١٠٣٥ و ٤١٠٥).`,w5:`زۆرێک لە ڕاڤەکاران، لەوانە تەبەری و ئیبن کەسیر، ئەو لەشکرانەیان کە ئایەتەکە دەڵێت: «لەشکرگەلێکمان بۆ سەریان نارد بەبێ ئەوەی ئێوە ئەوە بیبینن»، بە فریشتە لێک داوەتەوە کە ئۆردوگاکەیان شڵەژاند و ترسیان خستە نێوی. ئایەتەکە دەڵێت کە نەبینران، بۆیە لێرەدا هیچ شتێک لەوان پیشان نادرێت.`,w6:`زریانەکە تەنیا لە ڕێگەی ئەو کاریگەرییانەوە پیشان دەدرێت کە لە گێڕانەوەکاندا ناویان هاتووە — چادری ڕووخاو، ئاگری کوژاوە، مەنجەڵی وەرگەڕاو، تەپوتۆز و سەرما. لەسەر شاشە هیچ کەسێک زیانی پێ ناگات.`,w7:`ئیبن ئیسحاق هەروەها دەگێڕێتەوە کە چۆن نوعەیمی کوڕی مەسعوود، کە تازە موسڵمان ببوو، تۆوی بێمتمانەیی لە نێوان قوڕەیش، غەتەفان و بەنی قوڕەیزەدا چاند، بەجۆرێک کە هاوپەیمانییەکە لەرزۆک بوو.`,w8:`خودا هەردەم بە هەرچییەک ئێوە بیکەن زاتێکی فرەبین بووە.`}},withdrawal:{title:`لایەنەکان دەگەڕێنەوە`,subtitle:`هیچ خێرێکیان بەدەست نەهێنا`,stage:`کشانەوە`,cues:{r1:`خودا ئەوانەیشی بەهەڵچوونی خۆیانەوە گەڕاندەوە کە ڕاستییان پۆشیوە، هیچ خێرێکیان بەدەست نەهێنا.`,r2:`خودا ئاساییشبەخشانی لەدەست جەنگ سەلامەت کرد. خودا هەردەم زاتێکی بەهێز و پڕشکۆ بووە.`,r3:`لایەنەکان بێ ئەو سەرکەوتنەی بۆی هاتبوون ڕۆیشتن. ئایەتەکە گەڕاندنەوەیان دەداتە پاڵ خودا و دەڵێت کە ئاساییشبەخشان لە جەنگ سەلامەت کران.`,r4:`سولەیمانی کوڕی صورەد گێڕاویەتەوە کە کاتێک لایەنەکان ڕۆیشتن، پەیامبەر (د.خ) فەرمووی لەمەودوا ئاساییشبەخشان دەچن بۆ لای ئەوان و ئەوان نایەنە سەر ئاساییشبەخشان (صەحیحی بوخاری ٤١١٠).`,r5:`لە ئاساییشبەخشاندا پیاوانێک هەن کە لەو پەیمانەدا ڕاستیان کردووە کە بە خودایان دابوو، جا تێیاندایە کە شانەزری خۆی بەجێهێنا و تێیاندایە کە چاوەڕوانە، هیچ گۆڕانکارییەکیشیان (لە بەڵێنی خۆیاندا) نەکردووە.`,r6:`تا خودا پاداشتی ڕاستان بە ڕاستێتیی خۆیان بداتەوە و دووڕووان ئەشکەنجە بدات ئەگەر ویستی هەبووبێت یان تۆبە بۆ سەریان بکات. بەدڵنیاییەوە خودا هەردەم زاتێکی زۆر گوناهپۆش و زۆر میهربەخش بووە.`,r7:`هێشتا هەژماری دەکەن کە لایەنەکان نەڕۆیشتوون.`,r8:`خۆڵەمێش و زەویی پێشێلکراو شوێنی ئۆردوگاکان دیاری دەکەن. ڕیزبەندی و شێوازی ڕۆیشتنەکە کە لێرەدا پیشان دەدرێت بونیادنانەوەیە.`}},strongholds:{title:`قەڵابەندەکان و زەوییەکە`,subtitle:`ئەو دەرئەنجامانەی بڕگەکە وەسفیان دەکات`,stage:`دەرئەنجامەکان`,cues:{s1:`ئەم بەشە ئاماژە بە کۆتاییی گەمارۆی ئەو قەڵابەندانە دەکات کە لە (الأحزاب: ٢٦)دا ناویان هاتووە. لە ڕووی ڕێزەوە هیچ توندوتیژییەک و هیچ کەسێک پیشان نادرێت؛ قەڵابەندەکان تەنیا لە دەرەوە دەبینرێن.`,s2:`ئەو ئەهلی کیتابیانەیشی لە قەڵابەندەکانیانەوە هێنایە خوار کە پاڵپشتیی ئەوانیان کرد، تۆقینیشی بۆ نێو دڵانیان فڕێ دا؛`,s3:`سیرەنووسان و کۆکراوەکانی فەرموودە ئەوان بە بەنی قوڕەیزە دەناسێنن. صەحیحی بوخاری (ژمارە ٤١٢٢) دەگێڕێتەوە کە دوای گەڕانەوە لە خەندەق، پەیامبەر (د.خ) بەرەو لایان دەرچوو و گەمارۆی دان؛ ئیبن ئیسحاق گەمارۆکە بە بیست و پێنج شەو دادەنێت.`,s4:`کۆمجیایەک ئێوە دەتانکوشتن، کۆمجیایەکیش ئێوە بەدیل دەتانگرتن.`,s5:`صەحیحی بوخاری (ژمارە ٣٠٤٣ و ٤١٢١) دەگێڕێتەوە کە ئەوان ڕازی بوون بە بڕیاری سەعدی کوڕی موعاز، کە بڕیاری دا پیاوە جەنگاوەرەکانیان بکوژرێن و ئافرەت و منداڵەکانیان بە دیل بگیرێن. ئەو ژمارانەی لە سیرەکاندا هاتوون جیاوازن و مێژوونووسان گفتوگۆیان لەسەر ئەم گێڕانەوانە کردووە.`,s6:`ئێوەیشی بە میراتگری زەوییان و خانووەکانیان و پارەکانیان گێڕا، زەوییەکیش کە پێتان پێیدا نەنابوو.`,s7:`ڕاڤەکاران لەبارەی «زەوییەکیش کە پێتان پێیدا نەنابوو» جیاواز بوون: تەبەری ئەو بۆچوونانە تۆمار دەکات کە مەبەست لێی خەیبەر، مەککە، خاکی فارس و ڕۆم، یان هەموو خاکێک بووە کە دواتر بۆ موسڵمانان کرایەوە.`,s8:`خودا هەردەم بەسەر هەموو شتێکەوە زاتێکی فرەتوانە.`}}},objects:{madinah:{name:`مەدینە`,sections:{yathrib:`لە (الأحزاب: ١٣)دا شارەکە بە ناوە کۆنەکەی، یەسریب، ناو براوە، لە قسەی ئەوانەدا کە هانی خەڵکیان دەدا بگەڕێنەوە.`,town:`شارەکە بونیادنانەوەیەکی هونەرییە: خانووی بانتەختی خشتی قوڕ و قەدی دارخورما، هەندێکیان بە حەوشەی دیواردار، کە لەنێو باخی دارخورمادا لە گەڕەکێکی سەرەکی و چەند گوندێکی بچووکتردا پەرش بوونەتەوە. لەو سەرچاوانەی لێرەدا بەکار هاتوون هیچ نەخشەیەکی شارەکە نەماوەتەوە.`,depiction:`خەڵکی شارەکە تەنیا وەک سێبەری بێڕوخساری جلوبەرگپۆش دەردەکەون؛ هیچ کەسێک دیاری ناکرێت.`}},mosque:{name:`مزگەوتەکە`,sections:{shape:`مزگەوتەکە وەک حەوشەیەکی دیوارداری خشتی قوڕ پیشان دەدرێت، لەگەڵ سێبەرێک لە قەدی دارخورما و پەڕی دارخورما بە درێژاییی لای باشووری (لای قیبلە)، بەپێی وەسفە باوەکەی مزگەوتە سەرەتاییەکە. قەبارە و وردەکارییەکانی لێرەدا هەڵبژاردنی هونەرین.`,depiction:Qu}},"fortified-houses":{name:`خانووە قەڵابەندکراوەکان (”آطام“)`,sections:{shelter:`بنەماڵەکانی مەدینە خاوەنی خانووی قەڵابەندکراو بوون — بورجگەلێک کە پێیان دەگوترا ”آطام“. ئیبن ئیسحاق دەگێڕێتەوە کە لە کاتی گەمارۆکەدا ئافرەتان و منداڵان تێیاندا دانران.`,towers:`شێوەی بورجەکان — بەرد، لەگەڵ دەرگایەکی بەرز و دیوارۆچکەیەک — بونیادنانەوەیە؛ ژمارە و شوێنەکانیان داهێنراون.`}},"palm-groves":{name:`باخەکانی دارخورما`,sections:{defence:`مێژوونووسانی مەدینە، وەک سەمهوودی، وەسفی باخ، دیوار و خانووەکانی شارەکە دەکەن کە چەند ڕێگایەکی هاتنەژوورەوەیان داخستبوو، بۆیە تەنیا پێویست بوو خەندەقەکە لە لای کراوەدا هەڵبکەنرێت.`,extent:`فراوانی و چڕیی ئەو باخانەی لێرەدا پیشان دەدرێن بونیادنانەوەیە.`}},"lava-fields":{name:`بەردەڵانە گڕکانییەکان (”الحرة“)`,sections:{harra:`لە ڕۆژهەڵات و ڕۆژئاوای مەدینەدا بەردەڵانی گڕکانی هەن — بازاڵتی شکاو، کە ڕێگاکردن پێیدا بۆ ئەسپ و وشتر سەختە. مێژوونووسانی وەک سەمهوودی وەسفی خەندەقەکە دەکەن کە بە زەوییە کراوەکەی نێوانیاندا ڕۆیشتووە.`,shape:`سنوورەکانیان و دووریی نێوان شوێنەکانی ئەم دیمەنە، کورت و سادە کراونەتەوە.`}},"mount-sal":{name:`کێوی سەلع`,sections:{camp:`ئیبن ئیسحاق دەگێڕێتەوە کە ئاساییشبەخشان پشتیان لە سەلع کرد، گردێک لە باکووری ڕۆژئاوای مزگەوتەکە و خەندەقەکە لە نێوان ئەوان و دوژمندا بوو.`,hill:`قەبارە، شێوە و دووریی گردەکە لە شارەکەوە بونیادنانەوەن.`}},"believers-camp":{name:`ئۆردوگای ئاساییشبەخشان`,sections:{numbers:`ئیبن ئیسحاق نزیکەی سێ هەزار پیاو لە ئۆردوگاکەی سەلعدا دادەنێت.`,hardship:`گێڕانەوەکان وەسفی برسێتی و سەرما دەکەن: ژەمێک جۆ کە لە چەوریی کۆندا لێنرابوو بۆ هەڵکەنەرە برسییەکان (صەحیحی بوخاری ٤١٠٠)، سێ ڕۆژ بێ خواردن (ژمارە ٤١٠١) و ڕۆژێک کە نوێژی عەسر تا دوای خۆرئاوابوون دواخرا (ژمارە ٥٩٦).`,saw:`کە ئاساییشبەخشان لایەنەکانیان بینی، گوتیان: ”ئەمە ئەو بەڵێنەیە کە خودا و پەیامبەرەکەی بە ئێمەیان دابوو“`,tents:`چادرەکان و ڕێکخستنیان بونیادنانەوەن. `+Qu}},trench:{name:`خەندەقەکە (”الخندق“)`,sections:{notInQuran:`قورئان ناوی خەندەقەکە نابات. ئایەتەکان باسی ئەو لەشکرانە دەکەن کە هاتن، تاقیکردنەوەکە، باکە و لەشکرە نەبینراوەکان و ئەنجامەکە (الأحزاب: ٩–٢٧).`,digging:`صەحیحی بوخاری دەگێڕێتەوە کە کۆچەران و سەرخەران خۆیان لە بەیانییە ساردەکاندا هەڵیانکەند و خۆڵەکەیان لەسەر پشتیان دەگواستەوە و بە شیعری پەیمانەکەیان هانی یەکتریان دەدا (ژمارە ٤٠٩٩ و ٤١٠٠).`,idea:`گێڕانەوە دواترەکان، وەک هی واقیدی و ئیبن سەعد، پێشنیارکردنی خەندەقەکە دەدەنە پاڵ سەلمانی فارسی.`,size:`هێڵ، درێژی و قەبارەکەی نەزانراوە. لێرەدا نزیکەی ٤٫٤ مەتر قووڵ و ٩ مەتر پانە، بە دیواری لێژ، خۆڵەکەی وەک گردۆڵکەیەک لە لای مەدینە کەڵەکە کراوە و ڕێگای لێژی هەیە لەو شوێنانەی هەڵکەنەران لێیانەوە دەهاتنە دەرەوە. بە ڕێگایەکی لێژدا دابەزە بۆ ئەوەی لەسەر بنەکەی بوەستیت.`}},"trench-rock":{name:`بەردە ڕەقەکە`,sections:{rock:`جابری کوڕی عەبدوڵڵا گێڕاویەتەوە کە هەڵکەنەران گەیشتنە بەردێکی ڕەق کە نەیانتوانی بیشکێنن و چوونە لای پەیامبەر (د.خ)، ئەویش دابەزییە نێو خەندەقەکە — بەردێکی بە سکییەوە بەستبوو، چونکە سێ ڕۆژ بوو هیچیان نەخواردبوو — ئامرازەکەی وەرگرت و لێیدا و بوو بە لم (صەحیحی بوخاری ٤١٠١).`,place:`ئەو بەشەی خەندەقەکە کە بەردەکەی تێدا پیشان دەدرێت داهێنراوە. لە گەشتی ڕێنموونیکراودا بەردەکە دەردەکەوێت و دواتر وردوخاش دەبێت؛ هیچ کەسێک جیا ناکرێتەوە. `+Qu}},"trench-earth":{name:`گواستنەوەی خۆڵەکە`,sections:{carrying:`بەڕائی کوڕی عازیب گێڕاویەتەوە کە پەیامبەری (د.خ) بینی خۆڵی لە خەندەقەکە دەردەهێنا تا تەپوتۆز پێستی سکیی داپۆشی و شیعرەکانی عەبدوڵڵای کوڕی ڕەواحەی دەخوێندەوە کە داوا لە خودا دەکەن هێمنی دابەزێنێت و پێیەکانیان بچەسپێنێت (صەحیحی بوخاری ٤١٠٦ و ٢٨٣٧).`,hunger:`ئەنەس گێڕاویەتەوە کە بە هەڵکەنەرە برسییەکان مستێک جۆ درا کە لە چەوریی کۆندا لێنرابوو و بە گەرووەوە دەنووسا (صەحیحی بوخاری ٤١٠٠).`,example:`بەڕاستی لە پەیامبەری خودادا بۆ ئێوە هەردەم سەرمەشقێکی جوان هەبووە بۆ هەرکێ کە هەردەم ئاواتەخوازی خودا و ڕۆژی دوایی بووبێت و گەلێک یادی خودای کردبێت.`}},"trench-guard":{name:`پاسەوانیکردنی خەندەقەکە`,sections:{watch:`ئیبن ئیسحاق دەگێڕێتەوە کە لە ماوەی گەمارۆکەدا هیچ جەنگێکی گشتی ڕووی نەدا، تەنیا تیرهاویشتن بەسەر خەندەقەکەدا و چەند سوارێک هەوڵیان دا لە شوێنێکی تەسکەوە بە زۆر بپەڕنەوە و گەڕێنرانەوە.`,prayer:`جابر گێڕاویەتەوە کە لە ڕۆژێکی خەندەقدا پاسەوانی ڕێگەی لێ گرتن نوێژی عەسر بکەن و دوای خۆرئاوابوون کرا (صەحیحی بوخاری ٤١١٢).`,arrow:`عائیشە گێڕاویەتەوە کە سەعدی کوڕی موعاز لە خەندەقدا بە تیرێک بریندار بوو (صەحیحی بوخاری ٤١٢٢).`,tried:`لەو کات و شوێنەدا ئاساییشبەخشان بەسەختی هەڵسەنگێنران و بەڕاوەشاندنێکی توندوتیژ ڕاوەشێنران.`}},"quraysh-camp":{name:`ئۆردوگای قوڕەیش`,sections:{who:`ئیبن ئیسحاق دەگێڕێتەوە کە قوڕەیش، لەگەڵ هاوپەیمانەکانیان لە کینانە و تیهامە، لەو شوێنەی جۆگەلەکان بەیەک دەگەن نزیک ڕوومە لایاندا. ئیبن کەسیر ئەبوو سوفیانی کوڕی حەرب وەک سەرکردەیان ناو دەبات.`,below:`زەمەخشەری «لەخوارووتانەوە» لە (الأحزاب: ١٠)دا بە لای خواروو و ڕۆژئاوای دۆڵەکە ڕاڤە دەکات، کە قوڕەیش لەوێوە هاتن.`,layout:`ئۆردوگاکە — چادر، ئاڵا، ئاگر، ئەسپ و وشترەکانی — بونیادنانەوەیە. شوێنەکەی لە لای ڕۆژئاوای دەشتەکەدا دانراوە بۆ ئەوەی پەیڕەوی گێڕانەوەکان بکات.`}},"ghatafan-camp":{name:`ئۆردوگای غەتەفان`,sections:{who:`ئیبن ئیسحاق دەگێڕێتەوە کە غەتەفان و هاوپەیمانەکانیان لە نەجد لە تەنیشت ئوحود لایاندا. ئیبن کەسیر عویەینەی کوڕی حیصن وەک سەرکردەیان ناو دەبات.`,above:`زەمەخشەری «لەسەرووتانەوە» لە (الأحزاب: ١٠)دا بە لای سەروو و ڕۆژهەڵاتی دۆڵەکە ڕاڤە دەکات، کە غەتەفان لەوێوە هاتن.`,layout:`چادرە نزم و تاریکەکانی مووی بزن و ڕێکخستنی ئۆردوگاکە بونیادنانەوەن.`}},"the-clans":{name:`لایەنەکان (”الأحزاب“)`,sections:{saw:`کە ئاساییشبەخشان لایەنەکانیان بینی، گوتیان: ”ئەمە ئەو بەڵێنەیە کە خودا و پەیامبەرەکەی بە ئێمەیان دابوو“`,name:`قورئان هێزە هاوپەیمانەکان بە «لایەنەکان» ناو دەبات (الأحزاب: ٢٠؛ الأحزاب: ٢٢).`,numbers:`ئیبن ئیسحاق نزیکەی دە هەزار پیاو بۆ هاوپەیمانەکان دادەنێت. ژمارەکانی سەرچاوە کۆنەکان نزیکەیین و جیاوازن.`,columns:`ستوونەکانی سواران، وشتران و پیادەکان بونیادنانەوەن؛ هیچ کەسێک دیاری ناکرێت.`}},"turning-back":{name:`ئەوانەی گەڕانەوە`,sections:{yathrib:`دەمێکیش تایفەیەکیان گوتی: ”ئەی خەڵکی یەسریب! پێگەتان نابێت، دەی بگەڕێنەوە.“`,permission:`کۆمجیایەکیشیان داوای ئیزنیان لە هەواڵدەر دەکرد، دەیانگوت: ”بەڕاستی شەوگەکانمان بەرمەترسین.“ بەبێ ئەوەی بەرمەترسی بن، لە ڕاستیدا ئەوانە هەر ڕاکردنیان گەرەک بوو.`,others:`ئایەتەکانی دواتر (الأحزاب: ١٤–٢٠) وەسفی دوودڵیی ئەوان دەکەن: سوێندی خوراو کە نەبردرایە سەر، ڕاکردنێک کە مردن دوور ناخاتەوە، یارمەتییەک کە بە ڕژدی دەدرا و ئارەزووی ئەوەی لەنێو ئەعرابییەکانی بیاباندا بن و هەواڵ بپرسن.`,group:`ئەم دەستە بچووکە تەنیا ئایەتەکە وێنا دەکات؛ هیچ کەسێک دیاری ناکرێت و ئایەتەکان ناویان نابەن.`}},"the-wind":{name:`بایە گەورەکە`,sections:{wind:`دەستبەجێ بایەک و لەشکرگەلێکمان بۆ سەریان نارد`,effects:`ئیبن ئیسحاق دەگێڕێتەوە کە باکە لە شەوانی زستانی زۆر سارددا هەڵیکرد و ئەبوو سوفیان گوتی نە مەنجەڵێکی بۆ هێشتوونەتەوە کە ڕاوەستابێت، نە ئاگرێک کە داگیرسابێت و نە چادرێک کە بە پێوە بێت.`,cold:`حوزەیفەی کوڕی یەمان وەسفی شەوێکی بای توند و سەرمای سەخت دەکات کە تێیدا نێردرا بۆ ئەوەی هەواڵی دوژمن بهێنێت (صەحیحی موسلیم ١٧٨٨).`,saba:`ئیبن عەبباس گێڕاویەتەوە کە پەیامبەر (د.خ) فەرمووی بە ”الصَّبا“، بای ڕۆژهەڵات، سەرخراوە (صەحیحی بوخاری ١٠٣٥ و ٤١٠٥). باکە لێرەدا لە ڕۆژهەڵاتەوە هەڵدەکات.`,shown:`زریانەکە تەنیا لە ڕێگەی کاریگەرییەکانییەوە پیشان دەدرێت. هێز، کات و فراوانییەکەی لێرەدا بونیادنانەوەن.`}},"unseen-hosts":{name:`ئەو لەشکرانەی نەبینران`,sections:{hosts:`لەشکرگەلێکمان بۆ سەریان نارد بەبێ ئەوەی ئێوە ئەوە بیبینن.`,angels:`زۆرێک لە ڕاڤەکاران، لەوانە تەبەری و ئیبن کەسیر، ئەم لەشکرانەیان بە فریشتە لێک داوەتەوە کە ئۆردوگای هاوپەیمانەکانیان شڵەژاند و ترسیان خستە نێو دڵیانەوە.`,notShown:`ئایەتەکە دەڵێت ئەم لەشکرانە نەبینران، بۆیە سیمولەیشنەکە هیچ شێوەیەکیان پێ نادات. ئەم نیشانەیە تەنیا ئەم پانێڵە دەکاتەوە؛ هیچ شتێک لە دیمەنەکەدا نوێنەرایەتییان ناکات.`}},strongholds:{name:`قەڵابەندەکان`,sections:{brought:`ئەو ئەهلی کیتابیانەیشی لە قەڵابەندەکانیانەوە هێنایە خوار کە پاڵپشتیی ئەوانیان کرد، تۆقینیشی بۆ نێو دڵانیان فڕێ دا؛`,who:`سیرەنووسان و کۆکراوەکانی فەرموودە ئەوان بە بەنی قوڕەیزە دەناسێنن، کە قەڵابەندەکانیان لە باشووری ڕۆژهەڵاتی مەدینە بوون (ئیبن کەسیر). ئیبن ئیسحاق دەگێڕێتەوە کە لە کاتی گەمارۆکەدا ڕێککەوتنەکەیان جێهێشت؛ صەحیحی بوخاری (ژمارە ٤١٢٢) دەگێڕێتەوە کە دوای ڕۆیشتنی هاوپەیمانەکان گەمارۆ دران.`,shown:`تەلارسازیی قەڵابەندەکان بونیادنانەوەیە. تەنیا لە دەرەوە پیشان دەدرێن: لە کاتی گەمارۆکەدا چاودێرانێک لەسەر بورجەکانن؛ دواتر دیواری چۆڵ و دەرگایەکی کراوە. لە کۆتاییدا هیچ توندوتیژییەک و هیچ کەسێک پیشان نادرێت.`}},uhud:{name:`کێوی ئوحود`,sections:{mountain:`کێوی ئوحود لە باکووری مەدینەوە بەرز دەبێتەوە. ئیبن ئیسحاق ئۆردوگای غەتەفان لە تەنیشتییەوە دادەنێت. جەنگی ئوحود دوو ساڵ پێشتر لە داوێنیدا ڕوویدابوو.`,distance:`ئوحود زۆر نزیکتر لەوەی هەیە پیشان دەدرێت؛ هەموو دوورییەکانی دیمەنەکە کورت کراونەتەوە.`}}},reflection:{remember:`بڕگەکە بەوە دەست پێ دەکات کە داوا لە ئاساییشبەخشان دەکات یادی نیعمەتێک بکەنەوە: لەشکرگەلێک بۆیان هاتن و بایەک و لەشکرگەلێکی نەبینراو بۆ سەر ئەو لەشکرانە نێردران (الأحزاب: ٩).`,trial:`بە ڕاستگۆیی وەسفی ترس دەکات — چاوی ئەبڵەقبوو، دڵی گەیشتووە گەروو، گومانی جۆراوجۆر — هەروەها ناوی دەنێت تاقیکردنەوەیەک کە ئاساییشبەخشانی ڕاوەشاند (الأحزاب: ١٠–١١).`,responses:`دوو وەڵام لە تەنیشت یەکتر دادەنێت: هەندێک گوتیان بەڵێنەکە فریودان بوو و داوای ئیزنی ڕۆیشتنیان کرد (الأحزاب: ١٢–١٣)؛ ئاساییشبەخشانی ڕاستەقینە لایەنەکانیان بینی و گوتیان ئەمە ئەوە بوو کە بەڵێنی پێ درابوو و ئیمانیان زیادی کرد (الأحزاب: ٢٢).`,example:`پەیامبەری خودا وەک سەرمەشقێکی جوان ناو دەبات بۆ هەرکەسێک کە ئاواتەخوازی خودا و ڕۆژی دوایی بێت و گەلێک یادی خودا بکات (الأحزاب: ٢١).`,covenant:`ستایشی ئەوانە دەکات کە لە پەیمانەکەیاندا ڕاستگۆ بوون — هەندێکیان گیانیان بەخشی و هەندێکیان هێشتا چاوەڕێن — بێ ئەوەی بگۆڕێن (الأحزاب: ٢٣–٢٤).`,outcome:`ئەنجامەکە دەداتە پاڵ خودا: ڕاستیپۆشان گەڕێنرانەوە بێ ئەوەی هیچ خێرێک بەدەست بهێنن، ئاساییشبەخشان لە جەنگ سەلامەت کران و ئەوانەی پاڵپشتیی لایەنەکانیان کردبوو لە قەڵابەندەکانیانەوە هێنرانە خوار (الأحزاب: ٢٥–٢٧).`},sources:{"bukhari-596":{short:`صەحیحی بوخاری ٥٩٦`,full:`صەحیحی بوخاری، ژمارە ٥٩٦ — دواخستنی نوێژی عەسر تا دوای خۆرئاوابوون لە ڕۆژی خەندەقدا (جابر)`},"bukhari-1035":{short:`صەحیحی بوخاری ١٠٣٥`,full:`صەحیحی بوخاری، ژمارە ١٠٣٥ — سەرخستن بە ”الصَّبا“، بای ڕۆژهەڵات (ئیبن عەبباس)`},"bukhari-2837":{short:`صەحیحی بوخاری ٢٨٣٧`,full:`صەحیحی بوخاری، ژمارە ٢٨٣٧ — پەیامبەر (د.خ) لە ڕۆژی ئەحزابدا خۆڵ دەگوازێتەوە (بەڕاء)`},"bukhari-3043":{short:`صەحیحی بوخاری ٣٠٤٣`,full:`صەحیحی بوخاری، ژمارە ٣٠٤٣ — بڕیاری سەعدی کوڕی موعاز (ئەبوو سەعیدی خودری)`},"bukhari-4099":{short:`صەحیحی بوخاری ٤٠٩٩`,full:`صەحیحی بوخاری، ژمارە ٤٠٩٩ — هەڵکەندن لە بەیانییەکی ساردا؛ دوعا بۆ سەرخەران و کۆچەران (ئەنەس)`},"bukhari-4100":{short:`صەحیحی بوخاری ٤١٠٠`,full:`صەحیحی بوخاری، ژمارە ٤١٠٠ — گواستنەوەی خۆڵەکە؛ شیعری پەیمانەکە؛ ژەمە جۆکەی هەڵکەنەرە برسییەکان (ئەنەس)`},"bukhari-4101":{short:`صەحیحی بوخاری ٤١٠١`,full:`صەحیحی بوخاری، ژمارە ٤١٠١ — بەردە ڕەقەکەی نێو خەندەقەکە؛ سێ ڕۆژ بێ خواردن (جابر)`},"bukhari-4103":{short:`صەحیحی بوخاری ٤١٠٣`,full:`صەحیحی بوخاری، ژمارە ٤١٠٣ — (الأحزاب: ١٠) ئاماژەیە بۆ ڕۆژی خەندەق (عائیشە)`},"bukhari-4105":{short:`صەحیحی بوخاری ٤١٠٥`,full:`صەحیحی بوخاری، ژمارە ٤١٠٥ — سەرخستن بە ”الصَّبا“، بای ڕۆژهەڵات (ئیبن عەبباس)`},"bukhari-4106":{short:`صەحیحی بوخاری ٤١٠٦`,full:`صەحیحی بوخاری، ژمارە ٤١٠٦ — پەیامبەر (د.خ) خۆڵ دەگوازێتەوە تا تەپوتۆز دایپۆشی (بەڕاء)`},"bukhari-4110":{short:`صەحیحی بوخاری ٤١١٠`,full:`صەحیحی بوخاری، ژمارە ٤١١٠ — لەمەودوا ئاساییشبەخشان دەچن بۆ لای ئەوان و ئەوان نایەنە سەریان (سولەیمانی کوڕی صورەد)`},"bukhari-4112":{short:`صەحیحی بوخاری ٤١١٢`,full:`صەحیحی بوخاری، ژمارە ٤١١٢ — دواخستنی نوێژی عەسر تا دوای خۆرئاوابوون؛ عومەر (جابر)`},"bukhari-4121":{short:`صەحیحی بوخاری ٤١٢١`,full:`صەحیحی بوخاری، ژمارە ٤١٢١ — بەنی قوڕەیزە بڕیاری سەعدی کوڕی موعاز قبووڵ دەکەن (ئەبوو سەعیدی خودری)`},"bukhari-4122":{short:`صەحیحی بوخاری ٤١٢٢`,full:`صەحیحی بوخاری، ژمارە ٤١٢٢ — سەعد لە خەندەقدا بریندار دەبێت؛ ڕۆیشتن بۆ لای بەنی قوڕەیزە (عائیشە)`},"muslim-1788":{short:`صەحیحی موسلیم ١٧٨٨`,full:`صەحیحی موسلیم، ژمارە ١٧٨٨ — ناردنی حوزەیفەی کوڕی یەمان بە شەو، لە بای توند و سەرمادا، بۆ هێنانی هەواڵی هاوپەیمانەکان`},"ibn-ishaq":{short:`ئیبن ئیسحاق، سیرە`,full:`ئیبن ئیسحاق (کۆچی دوایی نزیکەی ٧٦٧ی زایینی)، ”سيرة رسول الله“، بە داڕشتنەوەی ئیبن هیشام؛ وەرگێڕانی ئینگلیزی: ئەلفرێد گیۆم، ”ژیانی موحەممەد“ (چاپخانەی زانکۆی ئۆکسفۆرد، ١٩٥٥)، گێڕانەوەی جەنگی خەندەق و بەنی قوڕەیزە`},waqidi:{short:`واقیدی، مەغازی`,full:`موحەممەدی کوڕی عومەری واقیدی (کۆچی دوایی ٨٢٣ی زایینی)، ”كتاب المغازي“، گێڕانەوەی خەندەق`},"ibn-sad":{short:`ئیبن سەعد، طەبەقات`,full:`موحەممەدی کوڕی سەعد (کۆچی دوایی ٨٤٥ی زایینی)، ”الطبقات الكبرى“، غەزای خەندەق`},"tabari-tafsir":{short:`تەبەری، تەفسیر`,full:`موحەممەدی کوڕی جەریری تەبەری (کۆچی دوایی ٩٢٣ی زایینی)، ”جامع البيان“، ڕاڤەی (الأحزاب: ٩–٢٧)`},zamakhshari:{short:`زەمەخشەری، کەششاف`,full:`مەحموودی کوڕی عومەری زەمەخشەری (کۆچی دوایی ١١٤٤ی زایینی)، ”الكشاف“، ڕاڤەی (الأحزاب: ١٠)`},"ibn-kathir":{short:`ئیبن کەسیر، تەفسیر`,full:`ئیسماعیلی کوڕی کەسیر (کۆچی دوایی ١٣٧٣ی زایینی)، ”تفسير القرآن العظيم“، ڕاڤەی (الأحزاب: ٩–٢٧)`},samhudi:{short:`سەمهوودی، وەفائولوەفا`,full:`نوورەدینی سەمهوودی (کۆچی دوایی ١٥٠٦ی زایینی)، ”وفاء الوفا بأخبار دار المصطفى“، لەبارەی جوگرافیای مەدینە و خەندەقەکە`}}},ed={app:{title:`جەنگی خەندەق`,documentTitle:`جەنگی خەندەق — ئەزموونێکی سێڕەهەندیی قورئانی`,tagline:`ئەزموونێکی سێڕەهەندیی قورئانی لەسەر (الأحزاب: ٩–٢٧)`,loading:{title:`ئامادەکردنی سیمولەیشنەکە`,renderer:`دەستپێکردنی وێنەکێش`,terrain:`شێوەدانی زەوییەکە`,trench:`هێڵکێشانی خەندەقەکە`,settlement:`بنیاتنانی شارەکە`,camps:`هەڵدانی ئۆردوگاکان`,vegetation:`چاندنی دارخورماکان`,people:`دانانی کەسەکان`,atmosphere:`ڕەنگکردنی ئاسمان`,audio:`ئامادەکردنی دەنگ`,shaders:`ئامادەکردنی شەیدەرەکان`,ready:`ئامادەیە`},toasts:{edge:`گەیشتوویتە لێواری ئەو ناوچەیەی کە سیمولەیت کراوە.`,steep:`زۆر لێژە — بۆ دابەزین بۆ نێو خەندەقەکە، ڕێگا لێژەکانی لای مەدینە بەکار بهێنە.`,qualityReload:`وردەکاریی زەوی و ڕووەکەکان دوای نوێکردنەوەی پەڕەکە دەگۆڕێن.`,audioBlocked:`دەنگ لەلایەن وێبگەڕەکەوە ڕێگری لێ کراوە. بۆ هەڵکردنی، لە هەر شوێنێک بدە.`,travelled:`تۆ لێرەیت: {name}`}},intro:{kicker:`ئەزموونێکی سێڕەهەندیی قورئانی`,lead:`بە نێو بونیادنانەوەیەکی هونەریی مەدینەدا لە کاتی جەنگی خەندەقدا بگەڕێ، وەک لە سوورەتی (الأحزاب: ٩–٢٧)دا یاد کراوەتەوە: هەڕەشەی ئەو هۆزانەی کۆ دەبوونەوە، هەڵکەندنی خەندەقەکە، گەمارۆکە بە ترس و سەختییەکەیەوە، بایە گەورەکە و ئەو لەشکرانەی نەبینران، گەڕانەوەی لایەنەکان و ئەوەی بڕگەکە دەڵێت دوای ئەوە ڕوویدا.`,legendTitle:`ئەوەی دەیبینیت چۆن بخوێنیتەوە`,depiction:`لە ڕووی ڕێزەوە، پەیامبەر موحەممەد (د.خ) بە هیچ شێوەیەک وێنا ناکرێت — نە پەیکەر، نە سێبەر، نە ڕووناکی. کەسانی دیکە تەنیا وەک سێبەری بێڕوخسار دەردەکەون و هیچ کەسێک دیاری ناکرێت.`,violenceNote:`لەم ئەزموونەدا هیچ شەڕێک نییە. جەنگ، برینداربوون و مردن تەنیا لەو ئایەتانەدا کە دەهێنرێنەوە و لەو گێڕانەوانەدا کە سەرچاوەکەیان ناو دەبرێت باس دەکرێن، هەرگیز پیشان نادرێن.`,sourcesNote:`هەموو ژێرنووسێک ناونیشانی لەسەرە: قورئان، پوختەی قورئانی، گێڕانەوەی مێژوویی، ڕاڤە، یان بونیادنانەوە. بۆ خوێندنەوەی ئایەتەکە لە ژێرنووسێک یان ئاماژەیەک بدە.`,begin:`دەستپێکردنی گەشتی ڕێنموونیکراو`,beginHint:`نزیکەی ١٢ خولەک لە حەوت قۆناغدا، لەگەڵ ئایەت و ژێرنووس`,explore:`گەڕانی ئازاد`,exploreHint:`بە خەندەقەکە، ئۆردوگاکان و شارەکەدا پیاسە بکە`,chapters:`قۆناغەکان`,settings:`ڕێکخستنەکان`,controls:`کۆنترۆڵەکان`,about:`دەربارە و سەرچاوەکان`,exit:`گەڕانەوە بۆ ماڵپەڕە سەرەکییەکە`,soundNote:`ئەم ئەزموونە دەنگی دەوروبەری ئارامی تێدایە. دەتوانیت لە ڕێکخستنەکاندا بیکوژێنیتەوە.`},hud:{chapterOf:`قۆناغی {n} لە {total}`,references:`ئاماژەکان`,readVerses:`خوێندنەوەی ئایەتەکان`,verses:`ئایەتەکان`,chapters:`قۆناغەکان`,places:`شوێنەکان`,help:`یارمەتی`,settings:`ڕێکخستنەکان`,pause:`لیستی وەستان`,reflection:`تێڕامان`,inspectKey:`E`,inspect:`سەیرکردن`,inspectWhat:`سەیرکردن: {name}`,watchChapter:`سەیرکردنی ئەم قۆناغە`,narration:`گێڕانەوە`,captionHint:`بۆ خوێندنەوەی ئایەتەکان و سەرچاوەکان لە ژێرنووسەکە بدە`,timeline:`قۆناغەکانی گێڕانەوەکە`,timelineGo:`قۆناغی {n}: {title}`,chipSiege:`گەمارۆکە: نزیکەی مانگێک (ئیبن ئیسحاق)`,chipWind:`بایە گەورەکە (الأحزاب: ٩)`,chipDig:`هەڵکەندنی خەندەقەکە`,sources:`سەرچاوەکان`},transport:{prev:`قۆناغی پێشوو`,next:`قۆناغی دواتر`,play:`لێدان`,pause:`وەستاندن`,replay:`دووبارەکردنەوەی قۆناغ`,explore:`لێرەوە بگەڕێ`,exploreHint:`گەشتی ڕێنموونیکراو جێبهێڵە و پیاسە بکە`,progress:`پێشکەوتنی قۆناغ`,speed:`خێرایی لێدان`},panels:{close:`داخستن`,infoReadVerses:`خوێندنەوەی ئایەتەکان`,versesTitle:`ئایەتەکان`,versesThisChapter:`ئەم قۆناغە`,versesAll:`الأحزاب: ٩–٢٧`,versesArabicSource:`عەرەبی: دەقی قورئانی تەنزیل (ڕێنووسی عوسمانی، وەشانی ١٫١)، tanzil.net — Creative Commons Attribution 3.0، وەک خۆی بەبێ گۆڕانکاری.`,versesTranslationSource:`کوردی: وەرگێڕانی هێڤی، وەرگێڕ: ئەلەند کاوە عەلی ئەحمەد — هەموو مافەکان پارێزراون؛ بە ڕێپێدانی وەرگێڕ بەکار هاتووە.`,tafsirLabel:`التفسير الميسر:`,versesNote:`وەرگێڕانی هێڤی وەک خۆی پیشان دەدرێت، لەگەڵ ئەو زیادکراوانەی کە وەرگێڕ لەنێو کەوانەدا داینابن. وەرگێڕان واتا دەگەیەنێت؛ تەنیا دەقە عەرەبییەکە قورئانە.`,tanzilLink:`سەردانی tanzil.net بکە`,quranCom:`کردنەوەی {ref} لە quran.com (وەرگێڕانی دیکە و ڕاڤە)`,quranComShort:`quran.com`,chaptersTitle:`قۆناغەکانی گێڕانەوەکە`,chapterCurrent:`قۆناغی ئێستا`,chapterGo:`چوون بۆ قۆناغی {n}`,placesTitle:`شوێنەکان`,placesIntro:`ڕاستەوخۆ بچۆ بۆ شوێنێک و سەیری دەوروبەر بکە. لە گەشتی ڕێنموونیکراودا، ئەمە دەتگوازێتەوە بۆ گەڕانی ئازاد.`,placeGo:`چوون بۆ {name}`,sourcesTitle:`سەرچاوە ئاماژەپێکراوەکان`,sourcesIntro:`گێڕانەوە مێژووییەکان لەم بەرهەمانەوە بە واتا گوازراونەتەوە و لە هەر شوێنێک بەکار هاتبن ئاماژەیان پێ دراوە. ژمارەی فەرموودەکان بەپێی sunnah.com ـن.`,pauseTitle:`وەستێنراوە`,resume:`بەردەوامبوون`,restartChapter:`دەستپێکردنەوەی ئەم قۆناغە`,restartAll:`دەستپێکردنەوە لە سەرەتاوە`,mainMenu:`لیستی سەرەکی`,exitSite:`گەڕانەوە بۆ ماڵپەڕە سەرەکییەکە`,reflectionTitle:`تێڕامان`,reflectionIntro:`ئەوەی بڕگەکە جەختی لەسەر دەکاتەوە، بە پوختی لە ئایەتە ئاماژەپێکراوەکانەوە. ئەم پوختانە وەرگێڕان نین.`,citedIn:`سەرچاوە`},settings:{title:`ڕێکخستنەکان`,language:`زمان`,languageNote:`گۆڕینی زمان پەڕەکە نوێ دەکاتەوە.`,graphics:`گرافیک`,quality:`کوالیتیی گرافیک`,qualityAuto:`خۆکار`,qualityLow:`نزم (باشترین بۆ مۆبایلە کۆنەکان)`,qualityMedium:`مامناوەند`,qualityHigh:`بەرز`,qualityNote:`ڕوونی وێنە خۆکارانە دەگونجێنرێت بۆ ئەوەی جووڵە نەرم بمێنێتەوە.`,sound:`دەنگ`,soundOn:`دەنگ هەڵکراوە`,volume:`بەرزیی دەنگ`,comfort:`ئاسوودەیی و دەستڕاگەیشتن`,motion:`کەمکردنەوەی جووڵە`,motionSystem:`پەیڕەوی ڕێکخستنی سیستەم`,motionOn:`هەڵکراو`,motionOff:`کوژاوە`,motionNote:`کامێرای ئارامتر، بێ لەرینەوەی سەر، بێ جووڵەی ڕووکار.`,timelineStrip:`پیشاندانی هێڵی قۆناغەکان`,markers:`پیشاندانی نیشانە لەسەر ئەو شوێنانەی سەیر دەکرێن`,textSize:`قەبارەی نووسین`,textNormal:`ئاسایی`,textLarge:`گەورە`,textLarger:`گەورەتر`},help:{title:`کۆنترۆڵەکان`,desktop:`تەختەکلیل و ماوس`,touch:`شاشەی دەستلێدان`,guidedTitle:`گەشتی ڕێنموونیکراو`,guided:`کامێراکە خۆی دەجووڵێت لە کاتێکدا ژێرنووسەکان دەڕۆن. بە شریتەکەی خوارەوە دەتوانیت ڕابگریت، دووبارەی بکەیتەوە یان بازبدەیت، یان گەشتی ڕێنموونیکراو جێبهێڵیت و پیاسە بکەیت. هێڵی قۆناغەکان لە سەرەوە دەتباتەوە بۆ هەر قۆناغێک. بۆ زانیاریی زیاتر کرتە لە ئەڵقە درەوشاوەکان بکە یان لێیان بدە — لە کاتی خوێندنەوەدا گەشتەکە ڕادەگیرێت.`,rows:[[`E یان کرتە`,`سەیرکردنی ئەوەی نیشاندەرەکەی لەسەرە`],[`G`,`شوێنەکان (ڕاستەوخۆ چوون بۆ شوێنێک)`],[`Esc`,`ئازادکردنی ماوس / داخستنی پانێڵ / وەستان`],[`Space`,`لێدان یان وەستاندنی گەشتی ڕێنموونیکراو`],[`N / B`,`قۆناغی دواتر / پێشوو (ڕێنموونیکراو)`],[`١ – ٧`,`چوون بۆ قۆناغێک`],[`V`,`خوێندنەوەی ئایەتەکانی ئەم قۆناغە`],[`C`,`قۆناغەکان`],[`H`,`ئەم یارمەتییە`],[`P`,`لیستی وەستان`]],touchRows:[[`لێدان لە شوێنێک یان ئەڵقەیەک`,`سەیرکردنی`],[`دوگمەی سەیرکردن`,`سەیرکردنی ئەوەی لە ناوەڕاستدایە`],[`دوگمەی شوێنەکان`,`ڕاستەوخۆ چوون بۆ شوێنێک`]],tip:`ئەڵقە درەوشاوەکان ئەو شوێنانە دیاری دەکەن کە دەتوانیت سەیریان بکەیت. دیوارەکانی خەندەقەکە بۆ سەرکەوتن زۆر لێژن: بۆ پیاسەکردن تا بنی خەندەقەکە، ڕێگا لێژەکانی لای مەدینە بەکار بهێنە. دەتوانیت لە ڕێکخستنەکاندا ئەڵقەکان بکوژێنیتەوە.`},about:{title:`دەربارە و سەرچاوەکان`,purposeTitle:`مەبەست`,purpose:`وێناکردنێکی فێرکاری و بەڕێزی ئەو بڕگەیەی قورئان کە باسی جەنگی خەندەق دەکات، (الأحزاب: ٩–٢٧). قورئان سەرچاوەی سەرەکییە. وردەکارییە مێژووییەکان لە کۆکراوەکانی فەرموودە و سیرە کۆنەکانەوە لەو شوێنانەدا زیاد کراون کە یارمەتیی تێگەیشتن دەدەن و هەمیشە ناونیشانیان لەسەرە و ئاماژە بە سەرچاوەکەیان دراوە. سیمولەیشنی جەنگ نییە و هیچ شەڕێکی تێدا نییە.`,labelsTitle:`ناونیشانەکان`,depictionTitle:`وێناکردن`,depiction:`پەیامبەر موحەممەد (د.خ) هەرگیز وێنا ناکرێت — نە پەیکەر، نە سێبەر، نە ڕووناکی، نە دەنگ؛ قسە و کردەوەکانی تەنیا لەو گێڕانەوانەدا دەخرێنە ڕوو کە سەرچاوەکەیان ناو دەبرێت. کەسانی دیکە سێبەری بێڕوخسارن و هیچ کەسێک دیاری ناکرێت. ئەو لەشکرانەی لە (الأحزاب: ٩)دا هاتووە: «لەشکرگەلێکمان بۆ سەریان نارد بەبێ ئەوەی ئێوە ئەوە بیبینن» هیچ شێوەیەکیان پێ نادرێت. هیچ برینداربوون، مردن یان بەدیلگرتنێک پیشان نادرێت.`,locationTitle:`شوێن و نەخشە`,location:`قورئان وەسفی خەندەقەکە، شارەکە یان ئۆردوگاکان ناکات. ئەوەی خەندەقەکە بە لای باکووری کراوەدا لە نێوان دوو بەردەڵانی گڕکانیدا ڕۆیشتووە، ئۆردوگای ئاساییشبەخشان پشتی لە کێوی سەلع بووە، قوڕەیش لە ڕۆژئاوا و غەتەفان لە ڕۆژهەڵات بەرەو ئوحود بوون و قەڵاکان لە باشووری ڕۆژهەڵات بوون، پەیڕەوی سیرەنووسان و مێژوونووسانی مەدینە دەکات؛ هەموو شتێکی دیکە — هێڵ و قەبارەی خەندەقەکە، خانووەکان، چادرەکان، جلوبەرگ و شوێنەکان — بونیادنانەوەیە و هەموو دوورییەکان کورت کراونەتەوە.`,textsTitle:`دەقەکانی قورئان`,arabic:`دەقی عەرەبی: دەقی قورئانی تەنزیل (عوسمانی، وەشانی ١٫١)، tanzil.net، CC BY 3.0، وەک خۆی گوازراوەتەوە و ئایەت بە ئایەت لەگەڵ کۆپییەکی دووەم (api.alquran.cloud) و دەقی کۆمەڵگەی پاشا فەهد (api.quran.com) بەراورد کراوە.`,translation:`وەرگێڕانی کوردی: وەرگێڕانی هێڤی (وەرگێڕانی واتاکانی قورئان بۆ کوردیی ناوەندی)، وەرگێڕ: ئەلەند کاوە عەلی ئەحمەد؛ بە ڕێپێدانی وەرگێڕ بەکار هاتووە.`,tanzilNotice:`ئاگاداریی مافی بڵاوکردنەوەی تەنزیل (وەک پێویستە دووبارە کراوەتەوە):`,historyTitle:`سەرچاوە مێژووییەکان`,assetsTitle:`کەرەستەکان`,assets:`هەموو مۆدێلە سێڕەهەندییەکان، ڕووپۆشەکان و دەنگەکان بە کۆد لە وێبگەڕەکەتدا دروست دەکرێن؛ هیچ مۆدێل، وێنە یان تۆمارێکی لایەنی سێیەم بەکار نایەت. فۆنتی عەرەبی Amiri Quran ـە (SIL Open Font License 1.1) و فۆنتی کوردی و عەرەبیی ڕووکار Vazirmatn ـە (SIL Open Font License 1.1)، هەردووکیان لەگەڵ ماڵپەڕەکەدا هاتوون. هیچ زانیارییەک کۆ ناکرێتەوە؛ ڕێکخستنەکان تەنیا لە وێبگەڕەکەتدا هەڵدەگیرێن.`,limitsTitle:`سنوورەکان`,limits:`دوورییەکان، قەبارەکان، ژمارەی چادر و کەسەکان، کەشوهەوا و کاتەکان هەڵبژاردنی هونەرین. زریانەکە لە ڕێگەی ئەو کاریگەرییانەوە پیشان دەدرێت کە گێڕانەوەکان باسیان دەکەن، نەک وەک سیمولەیشنێکی فیزیکی.`},complete:{title:`گەشتەکە تەواو بوو`,body:`شوێن ئەو بڕگەیەی سوورەتی الأحزاب کەوتیت کە باسی جەنگی خەندەق دەکات، لەو لەشکرانەوە کە هاتن تا گەڕانەوەی لایەنەکان.`,explore:`گەڕانی ئازاد`,restart:`دووبارە سەیرکردن لە سەرەتاوە`,passages:`خوێندنەوەی (الأحزاب: ٩–٢٧)`,reflection:`تێڕامان`},fallback:{noWebglTitle:`گرافیکی سێڕەهەندی بەردەست نییە`,noWebgl:`ئەم سیمولەیشنە پێویستی بە WebGL 2 هەیە، کە ئەم وێبگەڕە یان ئامێرە دابینی ناکات (یان کوژاوەتەوە). هێشتا دەتوانیت گێڕانەوەکە و ئایەتەکان لە خوارەوە بخوێنیتەوە.`,lostTitle:`گرافیکەکە وەستا`,lost:`وێبگەڕەکە گرافیکە سێڕەهەندییەکەی وەستاند، زۆرجار لەبەر ئەوەی بیرگەی ئامێرەکە کەم بووەتەوە. بۆ بەردەوامبوون پەڕەکە نوێ بکەرەوە، یان گێڕانەوەکە لە خوارەوە بخوێنەوە.`,errorTitle:`هەڵەیەک ڕوویدا`,error:`سیمولەیشنەکە نەیتوانی دەست پێ بکات. دەتوانیت پەڕەکە نوێ بکەیتەوە، یان گێڕانەوەکە و ئایەتەکان لە خوارەوە بخوێنیتەوە.`,reload:`نوێکردنەوە`,storyTitle:`گێڕانەوەکە، قۆناغ بە قۆناغ`,readVerses:`خوێندنەوەی ئایەتەکان`}},td=(e,t)=>({short:`Sahih al-Bukhari ${e}`,full:`Sahih al-Bukhari, no. ${e} — ${t}`,url:`https://sunnah.com/bukhari:${e}`,type:`hadith`}),nd={"bukhari-596":td(596,`the 'Asr prayer delayed until after sunset on the day of the Trench (Jabir)`),"bukhari-1035":td(1035,`victory given by al-saba, the east wind (Ibn Abbas)`),"bukhari-2837":td(2837,`the Prophet carrying earth on the day of the Clans (al-Bara)`),"bukhari-3043":td(3043,`the judgement of Sa'd ibn Mu'adh (Abu Sa'id al-Khudri)`),"bukhari-4099":td(4099,`digging on a cold morning; the prayer for the Ansar and the Emigrants (Anas)`),"bukhari-4100":td(4100,`carrying the earth; the pledge verses; the barley meal of the hungry diggers (Anas)`),"bukhari-4101":td(4101,`the hard rock in the trench; three days without food (Jabir)`),"bukhari-4103":td(4103,`33:10 refers to the day of the Trench ('A'isha)`),"bukhari-4105":td(4105,`victory given by al-saba, the east wind (Ibn Abbas)`),"bukhari-4106":td(4106,`the Prophet carrying earth until the dust covered him (al-Bara)`),"bukhari-4110":td(4110,`"From now on we will go to them, and they will not come to us" (Sulayman ibn Surad)`),"bukhari-4112":td(4112,`the 'Asr prayer delayed until after sunset; Umar (Jabir)`),"bukhari-4121":td(4121,`Banu Qurayza accept the judgement of Sa'd ibn Mu'adh (Abu Sa'id al-Khudri)`),"bukhari-4122":td(4122,`Sa'd wounded at the Trench; the march to Banu Qurayza ('A'isha)`),"muslim-1788":{short:`Sahih Muslim 1788`,full:`Sahih Muslim, no. 1788 — Hudhayfa ibn al-Yaman sent at night, in violent wind and cold, to bring news of the confederates`,url:`https://sunnah.com/muslim:1788`,type:`hadith`},"ibn-ishaq":{short:`Ibn Ishaq, Sira`,full:`Ibn Ishaq (d. c. 767), Sirat Rasul Allah, in the recension of Ibn Hisham; English: A. Guillaume, The Life of Muhammad (Oxford University Press, 1955), the account of the Battle of the Trench and of Banu Qurayza`,type:`sira`},waqidi:{short:`al-Waqidi, Maghazi`,full:`Muhammad ibn Umar al-Waqidi (d. 823), Kitab al-Maghazi, the account of the Trench`,type:`sira`},"ibn-sad":{short:`Ibn Sa'd, Tabaqat`,full:`Muhammad ibn Sa'd (d. 845), al-Tabaqat al-Kubra, the expedition of the Trench`,type:`sira`},"tabari-tafsir":{short:`al-Tabari, Tafsir`,full:`Muhammad ibn Jarir al-Tabari (d. 923), Jami' al-Bayan, commentary on 33:9–27`,type:`tafsir`},zamakhshari:{short:`al-Zamakhshari, Kashshaf`,full:`Mahmud ibn Umar al-Zamakhshari (d. 1144), al-Kashshaf, commentary on 33:10`,type:`tafsir`},"ibn-kathir":{short:`Ibn Kathir, Tafsir`,full:`Isma'il ibn Kathir (d. 1373), Tafsir al-Qur'an al-'Azim, commentary on 33:9–27`,url:`https://quran.com/33:9/tafsirs/en-tafisr-ibn-kathir`,type:`tafsir`},samhudi:{short:`al-Samhudi, Wafa' al-Wafa`,full:`Nur al-Din al-Samhudi (d. 1506), Wafa' al-Wafa bi-Akhbar Dar al-Mustafa, on the topography of Madinah and the trench`,type:`history`}},rd=`The Prophet Muhammad (peace be upon him) is not depicted in any form — no figure, silhouette or light stands for him. What he said and did is given only in words, from attributed reports.`,id={en:{lang:`en`,dir:`ltr`,digits:`latn`,quote:[`“`,`”`],ui:{app:{title:`The Battle of the Trench`,documentTitle:`The Battle of the Trench — A Quranic 3D Experience`,tagline:`A Quranic 3D experience of Al-Ahzab 33:9–27`,loading:{title:`Preparing the simulation`,renderer:`Starting the renderer`,terrain:`Shaping the land`,trench:`Marking out the trench`,settlement:`Building the town`,camps:`Pitching the camps`,vegetation:`Planting the palm groves`,people:`Placing figures`,atmosphere:`Painting the sky`,audio:`Preparing sound`,shaders:`Compiling shaders`,ready:`Ready`},toasts:{edge:`You have reached the edge of the simulated area.`,steep:`Too steep — use a ramp on the Madinah side to go down into the trench.`,qualityReload:`Terrain and plant detail change after reloading the page.`,audioBlocked:`Sound is blocked by the browser. Tap anywhere to enable it.`,travelled:`You are at: {name}`}},intro:{kicker:`A Quranic 3D experience`,lead:`Explore an artistic reconstruction of Madinah during the Battle of the Trench, as recalled in Surah Al-Ahzab 33:9–27: the threat of the gathering clans, the digging of the trench, the siege with its fear and hardship, the great wind and the hosts that were not seen, the clans turning back, and what the passage says followed.`,legendTitle:`How to read what you see`,depiction:`Out of respect, the Prophet Muhammad (peace be upon him) is not depicted in any form — no figure, silhouette or light. Other people appear only as faceless silhouettes, and no individual is identified.`,violenceNote:`There is no combat in this experience. Fighting, injury and death are mentioned only in quoted verses and attributed reports, never shown.`,sourcesNote:`Every caption is labelled: Quran, Quranic summary, historical report, interpretation, or reconstruction. Tap a caption or a reference to read the verse.`,begin:`Begin guided journey`,beginHint:`About 12 minutes in seven stages, with verses and captions`,explore:`Explore freely`,exploreHint:`Walk the trench, the camps and the town`,chapters:`Stages`,settings:`Settings`,controls:`Controls`,about:`About & sources`,exit:`Return to the main website`,soundNote:`This experience has quiet ambient sound. You can turn it off in Settings.`},hud:{chapterOf:`Stage {n} of {total}`,references:`References`,readVerses:`Read the verses`,verses:`Verses`,chapters:`Stages`,places:`Places`,help:`Help`,settings:`Settings`,pause:`Pause menu`,reflection:`Reflection`,inspectKey:`E`,inspect:`Inspect`,inspectWhat:`Inspect: {name}`,watchChapter:`Watch this stage`,narration:`Narration`,captionHint:`Tap the caption to read the verses and sources`,timeline:`Stages of the account`,timelineGo:`Stage {n}: {title}`,chipSiege:`The siege: about a month (Ibn Ishaq)`,chipWind:`The great wind (33:9)`,chipDig:`Digging the trench`,sources:`Sources`},transport:{prev:`Previous stage`,next:`Next stage`,play:`Play`,pause:`Pause`,replay:`Replay stage`,explore:`Explore here`,exploreHint:`Leave the guided journey and walk around`,progress:`Stage progress`,speed:`Playback speed`},panels:{close:`Close`,infoReadVerses:`Read the verses`,versesTitle:`The verses`,versesThisChapter:`This stage`,versesAll:`Al-Ahzab 33:9–27`,versesArabicSource:`Arabic: Tanzil Quran Text (Uthmani script, v1.1), tanzil.net — Creative Commons Attribution 3.0, reproduced verbatim.`,versesTranslationSource:`English: Mohammed Marmaduke Pickthall, The Meaning of the Glorious Koran (1930) — public domain.`,tafsirLabel:`Explanation:`,versesNote:`Pickthall’s English is archaic and is shown exactly as published, including his bracketed additions. A translation conveys the meaning; only the Arabic is the Quran.`,tanzilLink:`Visit tanzil.net`,quranCom:`Open {ref} on quran.com (other translations and commentary)`,quranComShort:`quran.com`,chaptersTitle:`Stages of the account`,chapterCurrent:`Current stage`,chapterGo:`Go to stage {n}`,placesTitle:`Places`,placesIntro:`Go straight to a place and look around. In the guided journey this switches to free exploration.`,placeGo:`Go to {name}`,sourcesTitle:`Sources cited`,sourcesIntro:`Historical reports are paraphrased from these works and cited where they are used. Hadith numbers follow sunnah.com.`,pauseTitle:`Paused`,resume:`Resume`,restartChapter:`Restart this stage`,restartAll:`Restart from the beginning`,mainMenu:`Main menu`,exitSite:`Return to the main website`,reflectionTitle:`Reflection`,reflectionIntro:`What the passage emphasises, summarised from the cited verses. These summaries are not a translation.`,citedIn:`Source`},settings:{title:`Settings`,language:`Language`,languageNote:`Changing the language reloads the page.`,graphics:`Graphics`,quality:`Graphics quality`,qualityAuto:`Automatic`,qualityLow:`Low (best for older phones)`,qualityMedium:`Medium`,qualityHigh:`High`,qualityNote:`Resolution adapts automatically to keep motion smooth.`,sound:`Sound`,soundOn:`Sound on`,volume:`Volume`,comfort:`Comfort & accessibility`,motion:`Reduce motion`,motionSystem:`Follow system setting`,motionOn:`On`,motionOff:`Off`,motionNote:`Calmer camera, no head bob, no interface animations.`,timelineStrip:`Show the stage timeline`,markers:`Show markers on inspectable places`,textSize:`Text size`,textNormal:`Normal`,textLarge:`Large`,textLarger:`Larger`},help:{title:`Controls`,desktop:`Keyboard and mouse`,touch:`Touch screen`,guidedTitle:`Guided journey`,guided:`The camera moves by itself while the captions play. Use the bar at the bottom to pause, replay or skip, or leave the guided journey to walk. The stage timeline at the top takes you back to any stage. Click or tap glowing rings to learn more — the journey pauses while you read.`,rows:[[`E or click`,`Inspect what you point at`],[`G`,`Places (go straight to a place)`],[`Esc`,`Release the mouse / close a panel / pause`],[`Space`,`Play or pause the guided journey`],[`N / B`,`Next / previous stage (guided)`],[`1 – 7`,`Go to a stage`],[`V`,`Read the verses for this stage`],[`C`,`Stages`],[`H`,`This help`],[`P`,`Pause menu`]],touchRows:[[`Tap a place or ring`,`Inspect it`],[`Inspect button`,`Inspect what is in the centre`],[`Places button`,`Go straight to a place`]],tip:`Glowing rings mark places you can inspect. The trench’s walls are too steep to climb: use the ramps on the Madinah side to walk down to its floor. You can turn the rings off in Settings.`},about:{title:`About & sources`,purposeTitle:`Purpose`,purpose:`An educational, respectful visualisation of the passage on the Battle of the Trench in the Quran, Surah Al-Ahzab 33:9–27. The Quran is the primary source. Historical details from the hadith collections and the early biographies are added where they help understanding, and are always labelled and cited. It is not a battle simulation and contains no combat.`,labelsTitle:`The labels`,depictionTitle:`Depiction`,depiction:`The Prophet Muhammad (peace be upon him) is never depicted — no figure, silhouette, light or voice; his words and deeds are given only in attributed reports. Other people are faceless silhouettes and no individual is identified. The “hosts ye could not see” (33:9) are not given any appearance. No injury, death or captivity is shown.`,locationTitle:`Place and layout`,location:`The Quran does not describe the trench, the town or the camps. The trench across the open northern side between two lava fields, the camp with its back to Mount Salʿ, Quraysh to the west and Ghatafan to the east toward Uhud, and the strongholds to the south-east follow the biographies and historians of Madinah; everything else — the line and size of the trench, the buildings, tents, clothing and positions — is reconstruction, and all distances are compressed.`,textsTitle:`Quran texts`,arabic:`Arabic text: Tanzil Quran Text (Uthmani, v1.1), tanzil.net, CC BY 3.0, copied verbatim and cross-checked verse by verse against a second copy (api.alquran.cloud) and the King Fahd Complex text (api.quran.com).`,translation:`English translation: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; three digital copies compared verse by verse.`,tanzilNotice:`Tanzil copyright notice (reproduced as required):`,historyTitle:`Historical sources`,assetsTitle:`Assets`,assets:`All 3D models, textures and sounds are generated by code in your browser; no third-party models, images or recordings are used. The Arabic font is Amiri Quran (SIL Open Font License 1.1), bundled with the site. No data is collected; settings are stored only in your browser.`,limitsTitle:`Limitations`,limits:`Distances, sizes, numbers of tents and figures, the weather and the timing are artistic choices. The storm is shown through its reported effects, not as a physical simulation.`},complete:{title:`The journey is complete`,body:`You have followed the passage on the Battle of the Trench in Surah Al-Ahzab, from the hosts that came to the clans turning back.`,explore:`Explore freely`,restart:`Watch again from the beginning`,passages:`Read Al-Ahzab 33:9–27`,reflection:`Reflection`},fallback:{noWebglTitle:`3D graphics are not available`,noWebgl:`This simulation needs WebGL 2, which this browser or device does not provide (or it is turned off). You can still read the account and the verses below.`,lostTitle:`The graphics stopped`,lost:`The browser stopped the 3D graphics, often because the device ran low on memory. Reload to continue, or read the account below.`,errorTitle:`Something went wrong`,error:`The simulation could not start. You can reload, or read the account and the verses below.`,reload:`Reload`,storyTitle:`The account, stage by stage`,readVerses:`Read the verses`}},content:{sourceKinds:{quran:{label:`Quran`,description:`A verbatim excerpt from the Pickthall translation of the cited verse.`},summary:{label:`Quranic summary`,description:`A plain summary of what the cited verses state.`},history:{label:`Historical report`,description:`What a named hadith collection or early biography relates, paraphrased and cited. Not stated in the Quran itself.`},interpretation:{label:`Interpretation`,description:`A view of named commentators or historians, cited. Scholars sometimes differ.`},reconstruction:{label:`Reconstruction`,description:`An artistic choice made for this simulation: layouts, buildings, clothing, camps and positions.`}},chapters:{threat:{title:`The Threat`,subtitle:`Hosts came against you`,stage:`Threat`,cues:{c1:`This landscape is an artistic reconstruction of Madinah and its surroundings, compressed so that it can be walked. The Quran does not describe the town, the trench or the camps; their layout here follows historical reports and is labelled as reconstruction.`,c2:`O ye who believe! Remember Allah's favour unto you when there came against you hosts,`,c3:`The early biographers, such as Ibn Ishaq, date these events to the month of Shawwal in the fifth year after the Hijra (about 627 CE). Musa ibn ʿUqba, whose dating is quoted in Sahih al-Bukhari, placed them a year earlier.`,c4:`According to Ibn Ishaq, leaders of the Banu al-Nadir, who had been exiled from Madinah, persuaded Quraysh of Makkah and then the tribes of Ghatafan to march on the city together, with other allies.`,c5:`The Quran calls these forces “the clans” (al-aḥzāb, 33:20 and 33:22), which gives the surah its name. It does not name the tribes or give their numbers.`,c6:`The figures given in the early sources are about ten thousand for the confederates and about three thousand for the defenders (Ibn Ishaq). Such numbers are approximate, and the reports differ.`,c7:`Historians of the city, such as al-Samhudi, describe Madinah as shielded on several sides by lava fields, palm groves and buildings, leaving the northern side open. The scene follows this description.`,c8:`And Allah is ever Seer of what ye do.`}},preparation:{title:`Preparing the Defences`,subtitle:`The trench is dug`,stage:`Preparation`,cues:{p1:`The trench (al-khandaq) is known from the hadith collections and the biographies, not from the Quran. Later reports, such as those of al-Waqidi and Ibn Saʿd, credit Salman al-Farisi with suggesting it, a defence known in Persia.`,p2:`Anas ibn Malik related that the Emigrants and the Ansar dug on a cold morning, with no servants to do the work for them, and that the Prophet, seeing their weariness and hunger, prayed that the true life is the life of the Hereafter and asked forgiveness for the Ansar and the Emigrants (Sahih al-Bukhari 4099).`,p3:`They carried the earth on their backs, answering him with verses of their pledge (Sahih al-Bukhari 4100). Al-Baraʾ ibn ʿAzib related that he saw the Prophet himself carrying earth until the dust covered his body (Sahih al-Bukhari 4106).`,p4:`Jabir ibn ʿAbdullah related that the diggers met a hard rock they could not break. They had eaten nothing for three days; the Prophet, a stone tied over his stomach from hunger, struck it and it crumbled like sand (Sahih al-Bukhari 4101).`,p5:`No one is singled out in this scene. The Prophet Muhammad is not depicted in any form; the reports are given in words only.`,p6:`Verily in the messenger of Allah ye have a good example for him who looketh unto Allah and the Last Day, and remembereth Allah much.`,p7:`The exact line, length and size of the trench are not known. Here it runs between the eastern and western lava fields, about 4.4 m deep and 9 m wide, with its earth piled as a bank on the Madinah side.`,p8:`Al-Waqidi gives about six days for the digging; other reports give longer. Ibn Ishaq relates that the women and children were placed in the fortified houses as the enemy approached.`}},clans:{title:`The Clans Surround Madinah`,subtitle:`From above you and from below you`,stage:`The clans`,cues:{k1:`When they came upon you from above you and from below you,`,k2:`ʿAʾisha related that this verse refers to the day of the Trench (Sahih al-Bukhari 4103).`,k3:`Commentators explained “above” and “below” as the upper, eastern side of the valley and its lower, western side; al-Zamakhshari, for example, places Ghatafan on the one and Quraysh on the other. Others, as al-Tabari records, read the phrase as “from every side”.`,k4:`Ibn Ishaq relates that Quraysh and their allies camped where the watercourses meet, near Ruma, and Ghatafan beside Uhud, while the believers, about three thousand, camped with their backs to Mount Salʿ and the trench before them.`,k5:`The camps, tents, banners, animals and routes shown here are reconstructions; the sources do not describe how the camps were laid out.`,k6:`And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us. Allah and His messenger are true.`,k7:`The horsemen who rode up to the trench found no way across. Ibn Ishaq reports that they called it a stratagem the Arabs had never used.`,k8:`It did but confirm them in their faith and resignation.`}},trial:{title:`Fear and Hardship`,subtitle:`The believers sorely tried`,stage:`The trial`,cues:{t1:`and when eyes grew wild and hearts reached to the throats, and ye were imagining vain thoughts concerning Allah.`,t2:`There were the believers sorely tried, and shaken with a mighty shock.`,t3:`Ibn Ishaq relates that Huyayy ibn Akhtab persuaded Kaʿb ibn Asad, chief of the Banu Qurayza, whose strongholds lay south-east of the city, behind the defenders, to abandon their agreement with the Prophet. This deepened the fear in Madinah.`,t4:`By Ibn Ishaq’s account the siege lasted twenty-odd nights, nearly a month, with no general battle, only arrows shot across the trench. Sahih al-Bukhari (no. 4112) records a day when the guarding kept them from the afternoon prayer until after sunset.`,t5:`And when the hypocrites, and those in whose hearts is a disease, were saying: Allah and His messenger promised us naught but delusion.`,t6:`And certain of them (even) sought permission of the Prophet, saying: Our homes lie open (to the enemy). And they lay not open. They but wished to flee.`,t7:`The verses that follow (33:14–20) describe those who held back: oaths they had sworn and broken, the fear of death that flight cannot avert, sharp tongues once the danger had passed, and the wish to be far away, asking for news.`,t8:`The small group walking back toward the houses illustrates 33:13. No one is identified; the verses do not name them.`,t9:`They will not find that they have any friend or helper other than Allah.`}},wind:{title:`The Wind and the Unseen Hosts`,subtitle:`A great wind and hosts ye could not see`,stage:`The wind`,cues:{w1:`and We sent against them a great wind and hosts ye could not see.`,w2:`Ibn Ishaq relates that the wind came on bitterly cold winter nights, and that Abu Sufyan, the leader of Quraysh, told his people that it had left them no cooking pot steady, no fire burning and no tent standing, and that they should leave.`,w3:`Hudhayfa ibn al-Yaman related that on a night of violent wind and bitter cold the Prophet sent him to bring news of the enemy, telling him not to provoke them; he saw Abu Sufyan warming his back at a fire (Sahih Muslim 1788).`,w4:`Ibn ʿAbbas related that the Prophet said he had been given victory by al-ṣabā, the east wind (Sahih al-Bukhari 1035 and 4105).`,w5:`Many commentators, among them al-Tabari and Ibn Kathir, understood the “hosts ye could not see” as angels who unsettled the camp and cast fear into it. The verse says they were not seen, so nothing of them is shown here.`,w6:`The storm is shown only through effects named in the reports — tents blown down, fires put out, pots overturned, dust and cold. No one is harmed on screen.`,w7:`Ibn Ishaq also relates how Nuʿaym ibn Masʿud, who had recently become Muslim, sowed distrust between Quraysh, Ghatafan and the Banu Qurayza, so that the alliance faltered.`,w8:`And Allah is ever Seer of what ye do.`}},withdrawal:{title:`The Clans Turn Back`,subtitle:`They gained no good`,stage:`Withdrawal`,cues:{r1:`And Allah repulsed the disbelievers in their wrath; they gained no good.`,r2:`Allah averted their attack from the believers. Allah is ever Strong, Mighty.`,r3:`The clans left without the victory they had come for. The verse ascribes their repulse to Allah and says that the believers were spared the fighting.`,r4:`Sulayman ibn Surad related that when the clans had gone, the Prophet said that from then on the believers would go out to them, and they would not come against the believers (Sahih al-Bukhari 4110).`,r5:`Of the believers are men who are true to that which they covenanted with Allah. Some of them have paid their vow by death (in battle), and some of them still are waiting; and they have not altered in the least;`,r6:`That Allah may reward the true men for their truth, and punish the hypocrites if He will, or relent toward them (if He will). Lo! Allah is Forgiving, Merciful.`,r7:`They hold that the clans have not retired (for good);`,r8:`Ash and trampled ground mark where the camps stood. The order and manner of the departure shown here are a reconstruction.`}},strongholds:{title:`The Strongholds and the Land`,subtitle:`The consequences described in the passage`,stage:`Consequences`,cues:{s1:`This chapter refers to the end of the siege of the strongholds named in 33:26. Out of respect, no violence and no people are shown; the strongholds are seen only from outside.`,s2:`And He brought those of the People of the Scripture who supported them down from their strongholds, and cast panic into their hearts.`,s3:`The biographers and the hadith collections identify them as the Banu Qurayza. Sahih al-Bukhari (no. 4122) relates that after returning from the Trench the Prophet went out to them and besieged them; Ibn Ishaq gives the siege as twenty-five nights.`,s4:`Some ye slew, and ye made captive some.`,s5:`Sahih al-Bukhari (nos. 3043 and 4121) relates that they agreed to accept the judgement of Saʿd ibn Muʿadh, who judged that their fighting men be put to death and their women and children be taken captive. The numbers given in the biographies differ, and historians have discussed these reports.`,s6:`And He caused you to inherit their land and their houses and their wealth, and land ye have not trodden.`,s7:`Commentators differed over “land ye have not trodden”: al-Tabari records views that it meant Khaybar, Makkah, the lands of Persia and Byzantium, or every land opened to the Muslims afterwards.`,s8:`Allah is ever Able to do all things.`}}},objects:{madinah:{name:`Madinah`,sections:{yathrib:`In 33:13 the town is called by its older name, Yathrib, in the words of those urging others to turn back.`,town:`The town is an artistic reconstruction: flat-roofed houses of mud brick and palm trunks, some with walled yards, scattered among palm groves in a main quarter and smaller hamlets. No plan of the town survives in the sources used here.`,depiction:`Townspeople appear only as faceless, robed silhouettes; no individual is identified.`}},mosque:{name:`The mosque`,sections:{shape:`The mosque is shown as a walled courtyard of mud brick with a shade of palm trunks and fronds along its southern (qibla) side, after the common description of the early mosque. Its size and details here are artistic choices.`,depiction:rd}},"fortified-houses":{name:`Fortified houses (utum)`,sections:{shelter:`Families of Madinah owned fortified houses — towers called utum. Ibn Ishaq relates that during the siege the women and children were placed in them.`,towers:`The towers’ form — stone, with a raised door and a parapet — is a reconstruction; their number and positions are invented.`}},"palm-groves":{name:`Palm groves`,sections:{defence:`Historians of Madinah, such as al-Samhudi, describe the city’s groves, walls and buildings as closing several of its approaches, which left the trench to be dug only on the open side.`,extent:`The extent and density of the groves shown here are a reconstruction.`}},"lava-fields":{name:`The lava fields (harra)`,sections:{harra:`East and west of Madinah lie lava fields — broken basalt, hard going for horses and camels. Historians such as al-Samhudi describe the trench as running across the open ground between them.`,shape:`Their outlines, and the distances between the places in this scene, are compressed and simplified.`}},"mount-sal":{name:`Mount Salʿ`,sections:{camp:`Ibn Ishaq relates that the believers camped with their backs to Salʿ, a hill north-west of the mosque, with the trench between them and the enemy.`,hill:`The hill’s size, shape and distance from the town are reconstructions.`}},"believers-camp":{name:`The believers’ camp`,sections:{numbers:`Ibn Ishaq gives about three thousand men in the camp at Salʿ.`,hardship:`The reports describe hunger and cold: a meal of barley cooked in old fat for the hungry diggers (Sahih al-Bukhari 4100), three days without food (no. 4101), and a day when the afternoon prayer was delayed until after sunset (no. 596).`,saw:`And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us.`,tents:`The tents and their layout are reconstruction. `+rd}},trench:{name:`The trench (al-Khandaq)`,sections:{notInQuran:`The Quran does not mention the trench. The verses speak of the hosts that came, the trial, the wind and the unseen hosts, and the outcome (33:9–27).`,digging:`Sahih al-Bukhari relates that the Emigrants and the Ansar dug it themselves on cold mornings and carried the earth on their backs, encouraging one another with verses of their pledge (nos. 4099, 4100).`,idea:`Later reports, such as those of al-Waqidi and Ibn Saʿd, credit Salman al-Farisi with proposing the trench.`,size:`Its line, length and size are not known. Here it is about 4.4 m deep and 9 m wide, with steep walls, its earth piled as a bank on the Madinah side, and ramps where the diggers climbed out. Walk down a ramp to stand on its floor.`}},"trench-rock":{name:`The hard rock`,sections:{rock:`Jabir ibn ʿAbdullah related that the diggers came upon a hard rock they could not break and went to the Prophet, who came down into the trench — a stone tied over his stomach, for they had eaten nothing for three days — took the tool and struck it, and it became like sand (Sahih al-Bukhari 4101).`,place:`The section where the rock is shown is invented. In the guided journey the rock appears and then breaks up; no one is singled out. `+rd}},"trench-earth":{name:`Carrying the earth`,sections:{carrying:`Al-Baraʾ ibn ʿAzib related that he saw the Prophet carrying earth out of the trench until the dust hid the skin of his stomach, reciting verses of ʿAbdullah ibn Rawaha asking God to send down tranquillity and make their feet firm (Sahih al-Bukhari 4106, 2837).`,hunger:`Anas related that the hungry diggers were given handfuls of barley cooked in old fat that stuck in the throat (Sahih al-Bukhari 4100).`,example:`Verily in the messenger of Allah ye have a good example for him who looketh unto Allah and the Last Day, and remembereth Allah much.`}},"trench-guard":{name:`Guarding the trench`,sections:{watch:`Ibn Ishaq relates that there was no general battle during the siege, only arrows shot across the trench, and that a few horsemen tried to force a crossing at a narrow place and were turned back.`,prayer:`Jabir related that on one day of the Trench the guarding kept them from the afternoon prayer, which was prayed after sunset (Sahih al-Bukhari 4112).`,arrow:`ʿAʾisha related that Saʿd ibn Muʿadh was wounded by an arrow at the Trench (Sahih al-Bukhari 4122).`,tried:`There were the believers sorely tried, and shaken with a mighty shock.`}},"quraysh-camp":{name:`The camp of Quraysh`,sections:{who:`Ibn Ishaq relates that Quraysh, with their allies from Kinana and Tihama, camped where the watercourses meet near Ruma. Ibn Kathir names Abu Sufyan ibn Harb as their leader.`,below:`Al-Zamakhshari explains “from below you” in 33:10 as the lower, western side of the valley, from which Quraysh came.`,layout:`The camp — its tents, banners, fires, horses and camels — is a reconstruction. Its position is placed on the western side of the plain to follow the reports.`}},"ghatafan-camp":{name:`The camp of Ghatafan`,sections:{who:`Ibn Ishaq relates that Ghatafan and their allies from Najd camped beside Uhud. Ibn Kathir names ʿUyayna ibn Hisn as their leader.`,above:`Al-Zamakhshari explains “from above you” in 33:10 as the upper, eastern side of the valley, from which Ghatafan came.`,layout:`The low, dark goat-hair tents and the layout of the camp are a reconstruction.`}},"the-clans":{name:`The clans (al-Ahzab)`,sections:{saw:`And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us.`,name:`The Quran calls the confederate forces “the clans” (al-aḥzāb, 33:20, 33:22).`,numbers:`Ibn Ishaq gives about ten thousand men for the confederates. The figures in the early sources are approximate and differ.`,columns:`The columns of riders, camels and people on foot are a reconstruction; no one is identified.`}},"turning-back":{name:`Those who turned back`,sections:{yathrib:`And when a party of them said: O folk of Yathrib! There is no stand (possible) for you, therefor turn back.`,permission:`And certain of them (even) sought permission of the Prophet, saying: Our homes lie open (to the enemy). And they lay not open. They but wished to flee.`,others:`The following verses (33:14–20) describe their wavering: oaths sworn and not kept, flight that does not avert death, help given sparingly, and the wish to be out among the desert Arabs, asking for news.`,group:`This small group only illustrates the verse; no one is identified, and the verses do not name them.`}},"the-wind":{name:`The great wind`,sections:{wind:`and We sent against them a great wind`,effects:`Ibn Ishaq relates that the wind blew on bitterly cold winter nights, and that Abu Sufyan said it had left them no cooking pot steady, no fire burning and no tent standing.`,cold:`Hudhayfa ibn al-Yaman described a night of violent wind and severe cold when he was sent to bring news of the enemy (Sahih Muslim 1788).`,saba:`Ibn ʿAbbas related that the Prophet said he had been given victory by al-ṣabā, the east wind (Sahih al-Bukhari 1035, 4105). The wind here blows from the east.`,shown:`The storm is shown through its effects only. Its strength, timing and extent here are reconstruction.`}},"unseen-hosts":{name:`Hosts ye could not see`,sections:{hosts:`and hosts ye could not see.`,angels:`Many commentators, among them al-Tabari and Ibn Kathir, understood these hosts as angels who unsettled the confederate camp and cast fear into their hearts.`,notShown:`The verse says these hosts were not seen, so the simulation gives them no appearance at all. This marker only opens this panel; nothing in the scene represents them.`}},strongholds:{name:`The strongholds`,sections:{brought:`And He brought those of the People of the Scripture who supported them down from their strongholds, and cast panic into their hearts.`,who:`The biographers and hadith collections identify them as the Banu Qurayza, whose strongholds lay south-east of Madinah (Ibn Kathir). Ibn Ishaq relates that they had abandoned their agreement during the siege; Sahih al-Bukhari (no. 4122) relates that they were besieged after the confederates left.`,shown:`The strongholds’ architecture is a reconstruction. They are shown only from outside: watchers on the towers during the siege; afterwards empty walls and an open gate. No violence and no people are shown at the end.`}},uhud:{name:`Mount Uhud`,sections:{mountain:`Mount Uhud rises north of Madinah. Ibn Ishaq places the camp of Ghatafan beside it. The Battle of Uhud had been fought at its foot two years earlier.`,distance:`Uhud is shown much nearer than it is; all distances in the scene are compressed.`}}},reflection:{remember:`The passage opens by asking the believers to remember a favour: hosts came against them, and a wind and unseen hosts were sent against those hosts (33:9).`,trial:`It describes fear honestly — eyes grown wild, hearts in the throat, doubtful thoughts — and calls it a trial that shook the believers (33:10–11).`,responses:`It sets two responses side by side: some said the promise was a delusion and asked to leave (33:12–13); the true believers saw the clans and said this was what had been promised, and their faith grew (33:22).`,example:`It names the messenger of Allah as a good example for whoever hopes in Allah and the Last Day and remembers Allah much (33:21).`,covenant:`It praises those true to their covenant — some who had given their lives and some still waiting — unchanged (33:23–24).`,outcome:`It ascribes the outcome to Allah: the disbelievers repulsed, gaining no good, the believers spared the fighting, and those who had supported the clans brought down from their strongholds (33:25–27).`},sources:Object.fromEntries(Object.entries(nd).map(([e,t])=>[e,{short:t.short,full:t.full}]))}},ckb:{lang:`ckb`,dir:`rtl`,digits:`arab`,quote:[`«`,`»`],ui:ed,content:$u},ar:{lang:`ar`,dir:`rtl`,digits:`arab`,quote:[`﴿`,`﴾`],ui:Zu,content:Xu}},ad=[{code:`en`,name:`English`},{code:`ckb`,name:`کوردی`},{code:`ar`,name:`العربية`}],od=`quran-3d:language`,sd=id.en;function X(){return sd}function cd(e){if(!e)return null;let t=e.trim().toLowerCase();return t===`en`||t.startsWith(`en-`)?`en`:t===`ckb`||t.startsWith(`ckb-`)||t===`ku-arab`||t===`ku-iq`||t===`ku-ir`||t===`sorani`?`ckb`:t===`ar`||t.startsWith(`ar-`)?`ar`:null}function ld(){try{let e=cd(new URLSearchParams(window.location.search).get(`lang`));if(e)return e}catch{}try{let e=cd(window.localStorage.getItem(od));if(e)return e}catch{}try{for(let e of navigator.languages??[navigator.language]){let t=cd(e);if(t)return t}}catch{}return`en`}function ud(e){try{window.localStorage.setItem(od,e)}catch{}let t=new URL(window.location.href);t.searchParams.set(`lang`,e),window.location.replace(t.toString())}function dd(e){sd=id[e]??id.en,typeof document<`u`&&(document.documentElement.lang=sd.lang,document.documentElement.dir=sd.dir,document.title=sd.ui.app.documentTitle)}var fd=`٠١٢٣٤٥٦٧٨٩`;function pd(e){let t=String(e);return sd.digits===`latn`?t:t.replace(/[0-9]/g,e=>fd[Number(e)])}function md(){return sd.dir===`rtl`?` • `:` · `}function hd(e){return`${sd.quote[0]}${e}${sd.quote[1]}`}function gd(e,t){return e.replace(/\{(\w+)\}/g,(e,n)=>n in t?pd(t[n]):e)}var _d=class{constructor(e){q(this,`chapters`,void 0),q(this,`index`,0),q(this,`time`,0),q(this,`playing`,!1),q(this,`mode`,`guided`),q(this,`env`,Ru()),q(this,`evaluators`,void 0),q(this,`target`,Ru()),q(this,`blendFrom`,Ru()),q(this,`blendElapsed`,0),q(this,`blendDuration`,0),q(this,`activeCueIndex`,-1),this.chapters=e,this.evaluators=e.map(e=>new Vu(e.env)),this.evaluate()}get chapter(){return this.chapters[this.index]}get count(){return this.chapters.length}get progress(){return ju(this.time/this.chapter.duration)}get ended(){return this.time>=this.chapter.duration}get isLast(){return this.index===this.chapters.length-1}get activeCue(){return this.activeCueIndex>=0?this.chapter.cues[this.activeCueIndex]:null}goTo(e,t,n=0,r=3.5){this.index=Math.max(0,Math.min(this.chapters.length-1,e)),this.time=Math.max(0,n),t===`smooth`?(zu(this.blendFrom,this.env),this.blendElapsed=0,this.blendDuration=r):this.blendDuration=0,this.evaluate()}update(e){this.playing&&(this.time=Math.min(this.time+e,this.chapter.duration)),this.blendDuration>0&&(this.blendElapsed+=e,this.blendElapsed>=this.blendDuration&&(this.blendDuration=0)),this.evaluate()}evaluate(){if(this.evaluators[this.index].evaluate(this.progress,this.target),this.blendDuration>0){let e=Nu(this.blendElapsed/this.blendDuration);Bu(this.env,this.blendFrom,this.target,e)}else zu(this.env,this.target);if(this.activeCueIndex=-1,this.mode===`guided`){let e=this.chapter.cues;for(let t=0;t<e.length;t++){let n=e[t];if(this.time>=n.at&&this.time<n.at+n.dur){this.activeCueIndex=t;break}}}}},vd=.5*(Math.sqrt(3)-1),yd=(3-Math.sqrt(3))/6,bd=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],xd=new class{constructor(e=1){q(this,`perm`,new Uint8Array(512));let t=Fu(e),n=new Uint8Array(256);for(let e=0;e<256;e++)n[e]=e;for(let e=255;e>0;e--){let r=Math.floor(t()*(e+1)),i=n[e];n[e]=n[r],n[r]=i}for(let e=0;e<512;e++)this.perm[e]=n[e&255]}noise(e,t){let n=this.perm,r=(e+t)*vd,i=Math.floor(e+r),a=Math.floor(t+r),o=(i+a)*yd,s=e-(i-o),c=t-(a-o),l=+(s>c),u=s>c?0:1,d=s-l+yd,f=c-u+yd,p=s-1+2*yd,m=c-1+2*yd,h=i&255,g=a&255,_=0,v=0,y=0,b=.5-s*s-c*c;if(b>0){let e=bd[n[h+n[g]]&7];b*=b,_=b*b*(e[0]*s+e[1]*c)}let x=.5-d*d-f*f;if(x>0){let e=bd[n[h+l+n[g+u]]&7];x*=x,v=x*x*(e[0]*d+e[1]*f)}let S=.5-p*p-m*m;if(S>0){let e=bd[n[h+1+n[g+1]]&7];S*=S,y=S*S*(e[0]*p+e[1]*m)}return 70*(_+v+y)}fbm(e,t,n=4,r=2,i=.5){let a=1,o=1,s=0,c=0;for(let l=0;l<n;l++)s+=a*this.noise(e*o,t*o),c+=a,a*=i,o*=r;return s/c}ridged(e,t,n=4,r=2,i=.5){let a=.5,o=1,s=0,c=0;for(let l=0;l<n;l++){let n=1-Math.abs(this.noise(e*o,t*o));s+=a*n*n,c+=a,a*=i,o*=r}return s/c}}(5711),Sd=55;function Cd(e,t,n,r,i){let a=i*i,o=a*i;return .5*(2*t+(-e+n)*i+(2*e-5*t+4*n-r)*a+(-e+3*t-3*n+r)*o)}var wd=class{constructor(e,t){q(this,`camera`,void 0),q(this,`ground`,void 0),q(this,`keys`,[]),q(this,`pts`,[]),q(this,`looks`,[]),q(this,`tmpPos`,new V),q(this,`tmpLook`,new V),q(this,`blendPos`,new V),q(this,`blendQuat`,new zt),q(this,`targetQuat`,new zt),q(this,`blendFov`,Sd),q(this,`blendElapsed`,0),q(this,`blendDuration`,0),this.camera=e,this.ground=t}setKeys(e){for(this.keys=[...e].sort((e,t)=>e.t-t.t);this.pts.length<this.keys.length;)this.pts.push(new V),this.looks.push(new V)}blendFromCurrent(e){this.blendPos.copy(this.camera.position),this.blendQuat.copy(this.camera.quaternion),this.blendFov=this.camera.fov,this.blendElapsed=0,this.blendDuration=e}update(e,t,n,r){let i=this.keys;if(i.length===0)return;let a=i.length;for(let e=0;e<a;e++){let t=i[e],n=this.pts[e].set(t.pos[0],t.pos[1],t.pos[2]);this.looks[e].set(t.look[0],t.look[1],t.look[2]).sub(n).normalize()}let o=Mu(ju(e),Nu(e),.5),s=0;for(;s<a-2&&o>i[s+1].t;)s++;let c=i[0].fov??Sd;if(a===1||o<=i[0].t)this.tmpPos.copy(this.pts[0]),this.tmpLook.copy(this.looks[0]);else if(o>=i[a-1].t)this.tmpPos.copy(this.pts[a-1]),this.tmpLook.copy(this.looks[a-1]),c=i[a-1].fov??Sd;else{let e=i[s+1].t-i[s].t,t=e>0?(o-i[s].t)/e:1,n=Math.max(0,s-1),r=s,l=s+1,u=Math.min(a-1,s+2),d=this.pts,f=this.looks;this.tmpPos.set(Cd(d[n].x,d[r].x,d[l].x,d[u].x,t),Cd(d[n].y,d[r].y,d[l].y,d[u].y,t),Cd(d[n].z,d[r].z,d[l].z,d[u].z,t)),this.tmpLook.set(Cd(f[n].x,f[r].x,f[l].x,f[u].x,t),Cd(f[n].y,f[r].y,f[l].y,f[u].y,t),Cd(f[n].z,f[r].z,f[l].z,f[u].z,t)),c=Mu(i[r].fov??Sd,i[l].fov??Sd,Nu(t))}if(this.tmpLook.normalize().multiplyScalar(20).add(this.tmpPos),!r){let e=.1;this.tmpPos.x+=xd.noise(t*.13,3.1)*e,this.tmpPos.y+=xd.noise(t*.11,7.7)*e*.6,this.tmpLook.x+=xd.noise(t*.07,1.3)*e*1.2,this.tmpLook.y+=xd.noise(t*.09,5.9)*e*.6}this.keepClear(this.tmpPos);let l=this.camera;if(l.position.copy(this.tmpPos),l.up.set(0,1,0),l.lookAt(this.tmpLook),this.blendDuration>0){this.blendElapsed+=n;let e=Nu(this.blendElapsed/this.blendDuration);this.targetQuat.copy(l.quaternion),l.position.lerpVectors(this.blendPos,this.tmpPos,e),l.quaternion.slerpQuaternions(this.blendQuat,this.targetQuat,e),c=Mu(this.blendFov,c,e),this.blendElapsed>=this.blendDuration&&(this.blendDuration=0)}Math.abs(l.fov-c)>.01&&(l.fov=Rt.clamp(c,25,80),l.updateProjectionMatrix())}keepClear(e){let t=this.ground(e.x,e.z)+1.3;e.y<t&&(e.y=t)}},Td=class{constructor(e,t=24){q(this,`points`,void 0),q(this,`xs`,void 0),q(this,`zs`,void 0),q(this,`cum`,void 0),q(this,`marks`,[]),q(this,`tmp`,[0,0]),this.points=e;let n=e.length;if(n<2)throw Error(`PathXZ needs at least two points`);let r=[],i=[],a=[];for(let o=0;o<n-1;o++){let s=e[Math.max(0,o-1)],c=e[o],l=e[o+1],u=e[Math.min(n-1,o+2)];a.push(r.length);for(let e=0;e<t;e++){let[n,a]=Ed(s,c,l,u,e/t);r.push(n),i.push(a)}}a.push(r.length),r.push(e[n-1][0]),i.push(e[n-1][1]),this.xs=Float64Array.from(r),this.zs=Float64Array.from(i),this.cum=new Float64Array(r.length);for(let e=1;e<r.length;e++)this.cum[e]=this.cum[e-1]+Math.hypot(r[e]-r[e-1],i[e]-i[e-1]);for(let e of a)this.marks.push(this.cum[e])}get length(){return this.cum[this.cum.length-1]}at(e,t){let n=this.cum,r=n.length,i=Au(e,0,n[r-1]),a=0,o=r-1;for(;o-a>1;){let e=a+o>>1;n[e]<=i?a=e:o=e}let s=n[o]-n[a],c=s>1e-9?(i-n[a])/s:0;t[0]=this.xs[a]+(this.xs[o]-this.xs[a])*c,t[1]=this.zs[a]+(this.zs[o]-this.zs[a])*c;let l=Math.max(0,i-1),u=Math.min(n[r-1],i+.05);u-l<.5&&(l=0,u=Math.min(n[r-1],.6)),this.rawAt(l);let d=this.tmp[0],f=this.tmp[1];return this.rawAt(u),Math.atan2(this.tmp[0]-d,this.tmp[1]-f)}rawAt(e){let t=this.cum,n=0,r=t.length-1;for(;r-n>1;){let i=n+r>>1;t[i]<=e?n=i:r=i}let i=t[r]-t[n],a=i>1e-9?(e-t[n])/i:0;this.tmp[0]=this.xs[n]+(this.xs[r]-this.xs[n])*a,this.tmp[1]=this.zs[n]+(this.zs[r]-this.zs[n])*a}};function Ed(e,t,n,r,i){let a=(e,t)=>Math.max(1e-4,Math.hypot(t[0]-e[0],t[1]-e[1])**.5),o=0+a(e,t),s=o+a(t,n),c=s+a(n,r),l=o+(s-o)*i,u=[0,0];for(let i=0;i<2;i++){let a=(o-l)/+o*e[i]+ +l/o*t[i],d=(s-l)/(s-o)*t[i]+(l-o)/(s-o)*n[i],f=(c-l)/(c-s)*n[i]+(l-s)/(c-s)*r[i],p=(s-l)/+s*a+ +l/s*d,m=(c-l)/(c-o)*d+(l-o)/(c-o)*f;u[i]=(s-l)/(s-o)*p+(l-o)/(s-o)*m}return u}var Dd={terrainRadius:1250,farRadius:5600,playRadius:1060},Z={x0:-690,x1:700,rim:4.6,floor:2.6,depth:4.4,bankIn:5.6,bankOut:12.5,bankHeight:1.5,endTaper:26,corridor:40};function Od(e){return-40-6e-5*e*e+10*Math.sin(e/170+.6)}function kd(e){return-12e-5*e+10/170*Math.cos(e/170+.6)}var Ad=[{x:-280,halfLen:7,id:`trench-rock`},{x:40,halfLen:7,id:`trench-earth`},{x:390,halfLen:7,id:`trench-guard`}],jd=[-268,Od(-268)],Md={center:[-40,235],rx:115,rz:160,height:64},Nd={center:[180,-2150],halfLength:1650,halfDepth:380,height:310},Pd={center:[-200,3300],halfLength:900,halfDepth:260,height:190};function Fd(e){return 700+.22*Math.max(0,e-150)}function Id(e){return-690-.18*Math.max(0,e-150)}var Ld=-620,Rd=[[1300,-1150],[800,-980],[420,-930],[80,-820],[-240,-720],[-470,-660],[-760,-640],[-1300,-700]],zd={center:[70,560],radius:175},Bd={center:[52,548],halfX:17,halfZ:18},Vd=[{x:-150,z:470,size:7,height:11,yaw:.2},{x:250,z:470,size:6.5,height:10,yaw:-.3},{x:205,z:705,size:7.5,height:12,yaw:.5},{x:-70,z:720,size:6.5,height:10.5,yaw:-.1},{x:320,z:600,size:6,height:9.5,yaw:.9},{x:-205,z:610,size:6.8,height:11,yaw:.35}],Hd=[[[60,520],[95,410],[100,300],[80,130],[55,40],[40,-14]],[[0,520],[-170,400],[-230,230],[-250,60],[-280,-12]],[[130,540],[300,380],[380,160],[390,5]],[[150,600],[330,640],[470,690],[560,705]],[[60,600],[40,800],[20,1100]],[[20,-90],[40,-500],[120,-1e3],[200,-1500]]],Ud=(()=>{let e=Fu(4151),t=[],n=[{c:zd.center,r:150,n:78},{c:[-130,560],r:60,n:14},{c:[250,560],r:65,n:14},{c:[120,760],r:60,n:12},{c:[-60,680],r:45,n:9}],r=(e,n,r)=>t.some(t=>Math.hypot(t.x-e,t.z-n)<r+Math.max(t.halfX,t.halfZ));for(let i of n){let n=0;for(let a=0;a<i.n*40&&n<i.n;a++){let a=e()*Math.PI*2,o=Math.sqrt(e())*i.r,s=i.c[0]+Math.cos(a)*o,c=i.c[1]+Math.sin(a)*o*.85,l=3+e()*3.5,u=3+e()*3;Math.abs(s-Bd.center[0])<Bd.halfX+l+14&&Math.abs(c-Bd.center[1])<Bd.halfZ+u+14||Vd.some(e=>Math.hypot(e.x-s,e.z-c)<e.size+12)||r(s,c,Math.max(l,u)+6)||Wd(s,c,Math.max(l,u)+3)||(t.push({x:s,z:c,halfX:l,halfZ:u,yaw:(e()-.5)*.5+(e()<.3?Math.PI/2:0),floors:e()<.22?2:1,yard:e()<.45,seed:Math.floor(e()*1e6)}),n++)}}return t})();function Wd(e,t,n){for(let r of Hd)for(let i=0;i<r.length-1;i++){let[a,o]=r[i],[s,c]=r[i+1],l=s-a,u=c-o,d=l*l+u*u,f=Math.max(0,Math.min(1,((e-a)*l+(t-o)*u)/d));if(Math.hypot(e-(a+l*f),t-(o+u*f))<n)return!0}return!1}var Gd=[{c:[70,560],rx:330,rz:260,density:1},{c:[560,700],rx:170,rz:140,density:1.2},{c:[-330,380],rx:150,rz:160,density:.8},{c:[380,330],rx:170,rz:140,density:.8},{c:[100,900],rx:300,rz:160,density:.9}],Kd={center:[565,705],halfX:46,halfZ:34,yaw:.25,towers:[[-30,-18,12],[26,-20,14],[-28,20,11],[30,16,12.5],[0,2,15]],gateLocalZ:4},qd={center:[-15,38],halfX:150,halfZ:26},Jd={center:[-470,-560],radius:120},Yd={center:[430,-700],radius:110},Xd=new Td([[-1350,-1650],[-1100,-1250],[-850,-950],[-640,-720],[-470,-560]]),Zd=new Td([[1300,-1900],[1080,-1500],[820,-1150],[600,-880],[430,-700]]),Qd={x0:-420,x1:380,offset:-16},$d=new Td([[60,-8],[64,20],[74,60],[88,100],[97,128]]),ef={sal:[Md.center[0],Md.center[1]-20],harraEast:[790,-200],harraWest:[-780,-150],uhud:[Nd.center[0],Nd.center[1]+250]},tf=.08;function nf(e,t){let n=J(Ld-90,Ld+70,t);if(n<=0)return 0;let r=xd.noise(e*.006+2.1,t*.006-4.3)*38,i=J(-20,45,e-Fd(t)+r),a=J(-20,45,Id(t)-e-r);return Math.max(i,a)*n}function rf(e,t){let n=(e-Md.center[0])/Md.rx,r=(t-Md.center[1])/Md.rz,i=xd.noise(e*.012+7.7,t*.012-1.2)*.12;return Math.sqrt(n*n+r*r)+i}function af(e,t){let n=rf(e,t);if(n>=1.35)return 0;let r=n<1?(1-n*n)**1.35:0,i=.72+.42*xd.ridged(e*.011+3.3,t*.011+8.1,3),a=2.4*(1-J(.85,1.35,n));return Md.height*r*i+a}function of(e,t,n,r){let i=xd.noise(e*.0012+3.7,t*.0012-8.1)*.22,a=xd.noise(e*.0012-6.3,t*.0012+2.9)*.22,o=(e-n.center[0])/n.halfLength+i,s=(t-n.center[1])/n.halfDepth+a,c=(Math.abs(o)**3+Math.abs(s)**2)**.5;if(c>=1.25)return 0;let l=1-J(0,1.2,c),u=xd.ridged(e*r+11.3,t*r-5.7,4),d=xd.ridged(e*r*3.1-2.2,t*r*3.1+7.4,3),f=.6+.48*u+.12*(d-.5);return n.height*l**1.25*f}function sf(e,t){let n=1/0;for(let r=0;r<Rd.length-1;r++){let[i,a]=Rd[r],[o,s]=Rd[r+1],c=o-i,l=s-a,u=ju(((e-i)*c+(t-a)*l)/(c*c+l*l)),d=Math.hypot(e-(i+c*u),t-(a+l*u));d<n&&(n=d)}return 1.6*(1-J(6,34,n))}function cf(e,t){let n=3.4*J(-1e3,1200,t);n+=1.5*xd.fbm(e*.0018+3.1,t*.0018-7.3,3),n+=.35*xd.noise(e*.011-2.2,t*.011+5.5),n+=af(e,t);let r=nf(e,t);r>0&&(n+=r*(1.8+1.9*xd.ridged(e*.022+1.7,t*.022-3.9,3)+.6*xd.noise(e*.035,t*.035))),t<-500&&(n-=sf(e,t));let i=e*e+t*t;return i>121e4&&(n+=of(e,t,Nd,.0026),n+=of(e,t,Pd,.003),n+=46*J(1900,3800,Math.sqrt(i))*(.45+.55*xd.ridged(e*.0011+4.4,t*.0011-9.1,3))),n}function lf(e,t){let n=kd(e);return(t-Od(e))/Math.sqrt(1+n*n)}function uf(e){return J(Z.x0,Z.x0+Z.endTaper,e)*J(Z.x1,Z.x1-Z.endTaper,e)}function df(e){let t=0;for(let n of Ad){let r=1-J(n.halfLen,n.halfLen+4,Math.abs(e-n.x));r>t&&(t=r)}return t}function ff(e){return .5+.5*Math.sin(e*.031+.4)*Math.cos(e*.017+1.3)}function pf(e,t){return t<=0?0:t>=1?1:ju(t*1.3-.3*ff(e))}function mf(e){return 1+.22*xd.noise(e*.06+3.3,1.7)+.08*xd.noise(e*.23-1.1,4.2)}function hf(e,t,n=0){let r=Z,i=Math.abs(e);if(e<=0){if(i<=r.floor)return-r.depth;if(i>=r.rim)return 0;let e=(i-r.floor)/(r.rim-r.floor);return-r.depth*(1-e**1.8)}let a=r.rim+t*12,o=0;if(e<=r.floor)o=-r.depth;else if(e<a){let n=(e-r.floor)/(a-r.floor),i=n**1.8;o=-r.depth*(1-(i+(n-i)*t))}let s=mf(n),c=(e-r.bankIn)/((r.bankOut-r.bankIn)*(.85+.15*s));return c>0&&c<1&&(o+=r.bankHeight*s*Math.sin(Math.PI*c)**1.4*(1-t)),o}function gf(e,t,n){if(n<=0||e<Z.x0-2||e>Z.x1+2)return 0;let r=lf(e,t);if(r<-Z.rim-.5||r>Z.rim+12.5)return 0;let i=pf(e,n)*uf(e);return i<=0?0:hf(r,df(e),e)*i}function _f(e,t,n){return cf(e,t)+gf(e,t,n)}var Q=cf,vf=`
float bt_hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float bt_vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = bt_hash13(i);
  float b = bt_hash13(i + vec3(1.0, 0.0, 0.0));
  float c = bt_hash13(i + vec3(0.0, 1.0, 0.0));
  float d = bt_hash13(i + vec3(1.0, 1.0, 0.0));
  float e = bt_hash13(i + vec3(0.0, 0.0, 1.0));
  float g = bt_hash13(i + vec3(1.0, 0.0, 1.0));
  float k = bt_hash13(i + vec3(0.0, 1.0, 1.0));
  float l = bt_hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}
float bt_fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < DETAIL_OCTAVES; i++) {
    s += a * bt_vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.3);
    a *= 0.5;
  }
  return s;
}
vec3 bt_srgb(vec3 c) { return pow(c, vec3(2.2)); }
`,yf=`
vec3 bt_perturbNormal(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 vSigmaX = normalize(dFdx(surfPos));
  vec3 vSigmaY = normalize(dFdy(surfPos));
  vec3 R1 = cross(vSigmaY, surfNorm);
  vec3 R2 = cross(surfNorm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDir;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surfNorm - vGrad);
}
`,bf=`
vec3 bt_basalt(vec3 wp, vec3 wn, out float h) {
  float big = bt_vnoise(wp * 0.035 + vec3(3.1, 0.0, 7.7));
  float mid = bt_fbm(wp * 0.31);
  float fine = bt_vnoise(wp * 2.3) * 0.6 + bt_vnoise(wp * 6.1) * 0.4;
  float pits = smoothstep(0.62, 0.8, bt_vnoise(wp * 4.7 + 2.0));
  vec3 black = bt_srgb(vec3(0.17, 0.15, 0.14));
  vec3 brown = bt_srgb(vec3(0.27, 0.22, 0.19));
  vec3 rust = bt_srgb(vec3(0.33, 0.24, 0.18));
  vec3 dust = bt_srgb(vec3(0.62, 0.54, 0.44));
  vec3 c = mix(mix(black, brown, 0.35), brown, smoothstep(0.25, 0.8, big));
  c = mix(c, rust, smoothstep(0.55, 0.9, mid) * 0.45);
  c = mix(c, dust, smoothstep(0.55, 0.95, wn.y) * (0.25 + 0.4 * big));
  c *= 0.85 + 0.25 * mid + 0.08 * fine - pits * 0.18;
  h = mid * 0.9 + fine * 0.35 - pits * 0.4;
  return c;
}
`,xf=`
float bt_groundK(vec3 wp, vec3 wn, out float h) {
  float dist = length(wp - cameraPosition);
  float near = 1.0 - smoothstep(20.0, 60.0, dist);
  float mid = 1.0 - smoothstep(120.0, 500.0, dist);
  float n = bt_vnoise(wp * 0.11);
  float n2 = bt_vnoise(wp * 0.033 + 7.0);
  float grain = bt_vnoise(wp * 4.3);
  float grit = bt_vnoise(wp * 13.0);
  h = (n * 0.35 + n2 * 0.2) * mid + (grain * 0.14 + grit * 0.07) * near;
  return 0.9 + 0.11 * n + 0.08 * n2 + (0.05 * grain + 0.04 * grit) * near;
}
`,Sf=`
vec3 bt_earth(vec3 wp, vec3 wn, float depth, out float h) {
  float n = bt_fbm(wp * 0.45);
  float fine = bt_vnoise(wp * 4.3);
  float layers = 0.5 + 0.5 * sin(wp.y * 3.4 + n * 2.5);
  float vertical = 1.0 - abs(wn.y);
  float scars = smoothstep(0.55, 0.9, bt_vnoise(vec3(wp.x * 2.6 + wp.z * 2.6, wp.y * 0.6, wp.z * 1.3))) * vertical;
  float clods = smoothstep(0.66, 0.84, bt_vnoise(wp * 5.5 + 9.0)) * (1.0 - vertical) * (1.0 - smoothstep(10.0, 40.0, length(wp - cameraPosition)));
  vec3 top = bt_srgb(vec3(0.6, 0.47, 0.34));
  vec3 deep = bt_srgb(vec3(0.42, 0.31, 0.22));
  vec3 band = bt_srgb(vec3(0.66, 0.57, 0.45));
  vec3 c = mix(top, deep, smoothstep(0.3, 3.6, depth));
  c = mix(c, band, smoothstep(0.62, 0.95, layers) * 0.45 * vertical);
  c *= 0.84 + 0.24 * n + 0.08 * fine - scars * 0.1 - clods * 0.05;
  h = n * 0.8 + fine * 0.3 - scars * 0.35 + layers * 0.2 * vertical + clods * 0.5;
  return c;
}
`,Cf=`
vec3 bt_mud(vec3 wp, vec3 wn, out float h) {
  float n = bt_fbm(wp * 0.6);
  float fine = bt_vnoise(wp * 3.4);
  float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
  float row = floor(wp.y * 3.0);
  float course = fract(wp.y * 3.0);
  float joint = fract(along * 1.6 + row * 0.5);
  float plaster = smoothstep(0.35, 0.65, bt_vnoise(wp * 0.35 + 3.0));
  float mortar = max(1.0 - smoothstep(0.0, 0.09, course), 1.0 - smoothstep(0.0, 0.06, min(joint, 1.0 - joint)));
  mortar *= (1.0 - abs(wn.y)) * (1.0 - plaster) * 0.8;
  float streak = smoothstep(0.6, 0.9, bt_vnoise(vec3(along * 0.8, wp.y * 0.12, 1.0))) * (1.0 - abs(wn.y));
  h = n * 0.5 + fine * 0.2 - mortar * 0.4;
  return vec3(0.9 + 0.16 * n + 0.05 * fine - mortar * 0.14 - streak * 0.08);
}
`,wf=`
vec3 bt_stone(vec3 wp, vec3 wn, out float h) {
  float n = bt_fbm(wp * 0.7);
  float fine = bt_vnoise(wp * 5.0);
  float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
  float row = floor(wp.y * 2.0);
  float course = fract(wp.y * 2.0);
  float joint = fract(along * 1.2 + row * 0.37 + bt_hash13(vec3(row, 1.0, 2.0)) * 0.5);
  float mortar = max(1.0 - smoothstep(0.0, 0.08, course), 1.0 - smoothstep(0.0, 0.05, min(joint, 1.0 - joint)));
  mortar *= (1.0 - abs(wn.y));
  float block = bt_hash13(vec3(floor(along * 1.2 + row * 0.37), row, 5.0));
  h = n * 0.5 + fine * 0.25 - mortar * 0.5;
  return vec3(0.82 + 0.2 * n + 0.12 * block + 0.05 * fine - mortar * 0.25);
}
`;function Tf(e,t){let n=t.uniforms;e.customProgramCacheKey=()=>`${t.key}:${t.detailOctaves}`,e.onBeforeCompile=e=>{e.uniforms.uTime=n.uTime,e.uniforms.uDust=n.uDust,e.uniforms.uWind=n.uWind,e.uniforms.uStorm=n.uStorm,e.uniforms.uDig=n.uDig,e.uniforms.uCamps=n.uCamps,e.uniforms.uCollapse=n.uCollapse,e.uniforms.uWithdraw=n.uWithdraw,e.defines={...e.defines??{},DETAIL_OCTAVES:t.detailOctaves},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uTime;
uniform vec2 uWind;
uniform float uStorm;
uniform float uDig;
uniform float uCamps;
uniform float uCollapse;
uniform float uWithdraw;
${t.vertexHeader??``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\n${t.vertexBody??``}`).replace(`#include <project_vertex>`,`#include <project_vertex>
{
  vec4 thW = vec4(transformed, 1.0);
  vec3 thN = objectNormal;
  #ifdef USE_INSTANCING
  thW = instanceMatrix * thW;
  thN = mat3(instanceMatrix) * thN;
  #endif
  thW = modelMatrix * thW;
  vThWorld = thW.xyz;
  vThNormal = normalize(mat3(modelMatrix) * thN);
}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uDust;
uniform float uTime;
${t.fragmentHeader??``}
${vf}
${yf}
${t.functions}`).replace(`#include <color_fragment>`,`#include <color_fragment>
float thBump = 0.0;
vec3 thAlbedo = vec3(1.0);
{
  vec3 thWN = normalize(vThNormal);
  ${t.albedo}
  float thDustUp = smoothstep(0.15, 0.85, thWN.y);
  thAlbedo = mix(thAlbedo, bt_srgb(vec3(0.80, 0.71, 0.58)) / max(diffuseColor.rgb, vec3(0.05)), uDust * ${(t.dustAmount??.5).toFixed(3)} * thDustUp);
}
diffuseColor.rgb *= thAlbedo;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
{
  vec2 thdH = vec2(dFdx(thBump), dFdy(thBump)) * ${t.bumpScale.toFixed(3)};
  normal = bt_perturbNormal(-vViewPosition, normal, thdH, faceDirection);
}`)}}var Ef=`
varying vec3 vReliefAt;
float reliefHash(ivec3 p) {
  uvec3 q = uvec3(p) * uvec3(1597334673u, 3812015801u, 2798796415u);
  uint n = (q.x ^ q.y ^ q.z) * 1597334673u;
  return float(n >> 8) / 16777215.0;
}
/** Smooth noise 0..1 (x) and its gradient (yzw). */
vec4 reliefNoise(vec3 p) {
  vec3 c = floor(p);
  vec3 f = p - c;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 d = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  ivec3 i = ivec3(c);
  float a = reliefHash(i);
  float b = reliefHash(i + ivec3(1, 0, 0));
  float e = reliefHash(i + ivec3(0, 1, 0));
  float g = reliefHash(i + ivec3(1, 1, 0));
  float h = reliefHash(i + ivec3(0, 0, 1));
  float k = reliefHash(i + ivec3(1, 0, 1));
  float l = reliefHash(i + ivec3(0, 1, 1));
  float m = reliefHash(i + ivec3(1, 1, 1));
  float k1 = b - a, k2 = e - a, k3 = h - a;
  float k4 = a - b - e + g, k5 = a - e - h + l, k6 = a - b - h + k, k7 = -a + b + e - g + h - k - l + m;
  return vec4(
    a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z,
    d * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y)
  );
}
/** Width of a pixel on the surface. Seen flat along the ground it is far longer than wide: something in between, so that near ground keeps its grain. */
float reliefPixel(vec3 at) {
  float a = length(dFdx(at));
  float b = length(dFdy(at));
  return max(sqrt(a * b), max(a, b) * 0.4);
}
/** One size of relief: adds its slope to s and its height (-1..1) to t. Creased ones look broken, smooth ones worn. */
void reliefAdd(vec3 at, vec3 stretch, float size, float amount, float crease, float px, inout vec3 s, inout float t) {
  float w = amount * (1.0 - smoothstep(0.22, 0.6, px / size));
  if (w <= 0.0) return;
  vec4 n = reliefNoise(at * stretch / size + size * 7.3);
  float v = n.x * 2.0 - 1.0;
  float side = v < 0.0 ? 1.0 : -1.0;
  float soft = 1.0 - smoothstep(0.0, 0.12, abs(v)) * 1.0;
  float slope = mix(1.0, side * (1.0 - soft * 0.7), crease);
  float height = mix(v, 1.0 - 2.0 * abs(v), crease);
  s += n.yzw * 2.0 * stretch * slope * w;
  t += height * w;
}
`,Df={ground:`
{
  vec3 up = inverseTransformDirection(normal, viewMatrix);
  vec3 at = vReliefAt;
  float px = reliefPixel(at);
  float steep = 1.0 - smoothstep(0.72, 0.93, up.y);
  vec3 s = vec3(0.0);
  float t = 0.0;
  if (steep > 0.01) {
    // Gullies running down, then beds of stone lying level, then broken faces.
    vec3 warp = vec3(0.0, 1.0, 0.0) * (reliefNoise(at / 31.0).x - 0.5) * 16.0;
    vec3 r = vec3(0.0);
    float h = 0.0;
    reliefAdd(at, vec3(1.0, 0.32, 1.0), 22.0, 0.34, 1.0, px, r, h);
    reliefAdd(at + warp, vec3(0.35, 1.5, 0.35), 9.0, 0.2, 0.6, px, r, h);
    reliefAdd(at, vec3(1.0, 0.6, 1.0), 6.0, 0.26, 1.0, px, r, h);
#if RELIEF_DETAIL > 0
    reliefAdd(at, vec3(1.0, 1.3, 1.0), 2.1, 0.22, 1.0, px, r, h);
#endif
#if RELIEF_DETAIL > 1
    reliefAdd(at, vec3(1.0), 0.7, 0.18, 0.7, px, r, h);
    reliefAdd(at, vec3(1.0), 0.21, 0.12, 0.3, px, r, h);
#endif
    s += r * steep * 0.62;
    t += h * steep;
  }
  if (steep < 0.99) {
    vec3 r = vec3(0.0);
    float h = 0.0;
    // Broad paler and darker stretches; the wind's ripples come and go with them.
    reliefAdd(at, vec3(1.0), 46.0, 0.16, 0.0, px, r, h);
    float swept = smoothstep(-0.02, 0.07, h);
    r = vec3(0.0);
    reliefAdd(at, vec3(1.0, 1.0, 1.7), 2.3, 0.05 * swept, 0.0, px, r, h);
#if RELIEF_DETAIL > 0
    reliefAdd(at, vec3(1.0), 0.34, 0.055, 0.0, px, r, h);
#endif
#if RELIEF_DETAIL > 1
    reliefAdd(at, vec3(1.0), 0.085, 0.085, 0.0, px, r, h);
    reliefAdd(at, vec3(1.0), 0.026, 0.09, 0.0, px, r, h);
#endif
    s += r * (1.0 - steep) * RELIEF_FLAT;
    t += h * (1.0 - steep) * 0.75 * RELIEF_FLAT;
  }
  vec3 g = (viewMatrix * vec4(s, 0.0)).xyz;
  normal = normalize(normal - (g - normal * dot(g, normal)) * RELIEF_STRENGTH);
  float tone = clamp(t * RELIEF_STRENGTH, -1.0, 1.0);
  diffuseColor.rgb *= 1.0 + tone * mix(0.3, 0.42, steep);
  // Fresh breaks are a little warmer than the weathered skin.
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.035, 1.0, 0.96), clamp(tone * 1.5, 0.0, 1.0) * steep);
}
`,wall:`
{
  vec3 at = vReliefAt;
  float px = reliefPixel(at);
  vec3 s = vec3(0.0);
  float t = 0.0;
  // Washed by rain from above: long pale and dark runs.
  reliefAdd(at, vec3(1.0, 0.22, 1.0), 2.6, 0.24, 0.0, px, s, t);
  s = vec3(0.0);
  reliefAdd(at, vec3(1.0), 0.9, 0.14, 0.0, px, s, t);
#if RELIEF_DETAIL > 0
  reliefAdd(at, vec3(1.0, 1.4, 1.0), 0.3, 0.13, 0.2, px, s, t);
#endif
#if RELIEF_DETAIL > 1
  reliefAdd(at, vec3(1.0), 0.1, 0.11, 0.0, px, s, t);
  reliefAdd(at, vec3(1.0), 0.032, 0.09, 0.0, px, s, t);
#endif
  vec3 g = (viewMatrix * vec4(s, 0.0)).xyz;
  normal = normalize(normal - (g - normal * dot(g, normal)) * RELIEF_STRENGTH * 0.5);
  diffuseColor.rgb *= 1.0 + clamp(t * RELIEF_STRENGTH, -1.0, 1.0) * 0.32;
}
`,plant:`
{
  vec3 at = vReliefAt;
  float px = reliefPixel(at);
  vec3 s = vec3(0.0);
  float t = 0.0;
  if (diffuseColor.g > diffuseColor.r * 1.02) {
    // Leaves: sprays of them turned every way, thin toward the outline, dark in between.
    vec4 a = reliefNoise(at / 0.3);
    vec4 b = reliefNoise(at / 0.11 + 3.1);
    float near = 1.0 - smoothstep(0.03, 0.09, px);
    float leafy = mix(a.x, b.x, 0.45);
    float outline = 1.0 - abs(dot(normal, normalize(vViewPosition)));
    if (leafy < smoothstep(0.35, 1.0, outline) * 0.62 * near) discard;
    s = (a.yzw * 0.55 + b.yzw * 0.4 * near) * (1.0 - smoothstep(0.1, 0.3, px));
    vec3 up = inverseTransformDirection(normal, viewMatrix);
    diffuseColor.rgb *= mix(0.5, 1.45, smoothstep(0.25, 0.75, leafy)) * mix(0.7, 1.1, up.y * 0.5 + 0.5);
    diffuseColor.r *= mix(0.92, 1.14, a.x);
  } else {
    reliefAdd(at, vec3(1.0, 0.25, 1.0), 0.12, 0.3, 0.8, px, s, t);
    reliefAdd(at, vec3(1.0, 0.5, 1.0), 0.04, 0.2, 0.3, px, s, t);
    diffuseColor.rgb *= 1.0 + clamp(t, -1.0, 1.0) * 0.6;
  }
  vec3 g = (viewMatrix * vec4(s, 0.0)).xyz;
  normal = normalize(normal - (g - normal * dot(g, normal)) * RELIEF_STRENGTH);
}
`};function Of(e,{kind:t,level:n,strength:r=1,flat:i=1}){if(e.userData.relief)return e;e.userData.relief=t;let a=e.onBeforeCompile,o=e.customProgramCacheKey.call(e),s=n===`high`?2:+(n===`medium`),c=`#define RELIEF_DETAIL ${s}\n#define RELIEF_STRENGTH ${r.toFixed(3)}\n#define RELIEF_FLAT ${i.toFixed(3)}\n`;return e.onBeforeCompile=(n,r)=>{a.call(e,n,r);let i=[`#include <project_vertex>`,`#include <worldpos_vertex>`,`#include <fog_vertex>`].find(e=>n.vertexShader.includes(e));if(!i||!n.fragmentShader.includes(`#include <lights_physical_fragment>`))return;let o=t===`plant`?`  vReliefAt = position;
#ifdef USE_INSTANCING
  vReliefAt = position * length(instanceMatrix[1].xyz) + fract(instanceMatrix[3].xyz * 0.37) * 19.0;
#endif`:`  vec4 reliefAt = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  reliefAt = instanceMatrix * reliefAt;
#endif
  vReliefAt = (modelMatrix * reliefAt).xyz;`;n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vReliefAt;`).replace(i,`${i}
{
${o}
}`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>\n${c}${Ef}`).replace(`#include <lights_physical_fragment>`,`${Df[t]}\n#include <lights_physical_fragment>`)},e.customProgramCacheKey=()=>`${o}|relief:${t}:${s}:${r}:${i}`,e}var kf=e=>new U().setHex(e),Af={silt:kf(0xb59c7c),siltDark:kf(0x9e8668),gravel:kf(9272425),path:kf(0xb9a382),soil:kf(8152656),scrub:kf(8354386),wadi:kf(0xaa9a83),trampled:kf(0xa58d6f),basalt:kf(4865847),far:kf(0x9a7f62),granite:kf(8015676),crust:kf(0xc6b292)},jf=new U;function Mf(e,t){let n=1/0;for(let r of Hd)for(let i=0;i<r.length-1;i++){let a=Iu(e,t,r[i][0],r[i][1],r[i+1][0],r[i+1][1]);a<n&&(n=a)}return n}function Nf(e,t){let n=0;for(let r of Gd){let i=(e-r.c[0])/r.rx,a=(t-r.c[1])/r.rz,o=Math.sqrt(i*i+a*a)+xd.noise(e*.01+4,t*.01-2)*.25;n=Math.max(n,1-J(.7,1.05,o))}return n}function Pf(e,t,n,r){let i=xd.fbm(e*.006+11,t*.006-4,3),a=xd.noise(e*.05,t*.05),o=Math.hypot(e,t);r.copy(Af.silt).lerp(Af.siltDark,ju(.5+i*1.2));let s=xd.noise(e*.0025+1.3,t*.0025-6.1);r.lerp(Af.crust,J(.25,.75,s)*.35);let c=J(.1,.45,xd.fbm(e*.0035-3,t*.0035+9,2));r.lerp(Af.gravel,c*.5*J(-100,-400,t)),r.lerp(Af.scrub,J(.35,.75,xd.noise(e*.02+5,t*.02-1))*.25),r.lerp(Af.soil,Nf(e,t)*.75);let l=Math.hypot(e-zd.center[0],t-zd.center[1]);r.lerp(Af.trampled,(1-J(zd.radius*.6,zd.radius*1.1,l))*.45);let u=Math.max(Math.abs(e-qd.center[0])-qd.halfX,Math.abs(t-qd.center[1])-qd.halfZ);r.lerp(Af.trampled,(1-J(-10,12,u))*.35);for(let n of[Jd,Yd]){let i=Math.hypot(e-n.center[0],t-n.center[1]);r.lerp(Af.trampled,(1-J(n.radius*.7,n.radius*1.15,i+a*8))*.22)}let d=Math.hypot(e-Kd.center[0],t-Kd.center[1]);if(r.lerp(Af.trampled,(1-J(40,70,d))*.4),t<-500){let n=1/0;for(let r=0;r<Rd.length-1;r++)n=Math.min(n,Iu(e,t,Rd[r][0],Rd[r][1],Rd[r+1][0],Rd[r+1][1]));r.lerp(Af.wadi,(1-J(4,26,n+a*4))*.7)}let f=Mf(e,t);r.lerp(Af.path,(1-J(1.2,3.2,f+a*.7))*.45);let p=nf(e,t),m=rf(e,t);if(p=Math.max(p,(1-J(.7,1.05,m))*(.55+.45*(1-n))),o>1300){r.lerp(Af.far,J(1300,2600,o)*.6),p=Math.max(p,J(.95,.75,n)*J(1300,2e3,o));let i=1-J(.75,1.05,Math.hypot((e-Nd.center[0])/(Nd.halfLength*1.05),(t-Nd.center[1])/(Nd.halfDepth*1.3)));r.lerp(Af.granite,i*.85),p=Math.max(p,i*.35)}r.lerp(Af.basalt,p*.85);let h=.95+a*.05;return r.r*=h,r.g*=h,r.b*=h,{color:r,rock:p}}function Ff(){return`float hh;
  float k = bt_groundK(vThWorld, thWN, hh);
  thAlbedo = vec3(k);
  if (vRock > 0.01) {
    float hb;
    vec3 b = bt_basalt(vThWorld, thWN, hb) / max(diffuseColor.rgb, vec3(0.03));
    thAlbedo = mix(thAlbedo, b, smoothstep(0.0, 0.8, vRock));
    hh = mix(hh, hb, vRock);
  }
  thBump = hh;`}var If=class{constructor(e){q(this,`object`,new Ln),q(this,`material`,void 0),q(this,`geometries`,[]),this.object.name=`terrain`;let t=e.quality;this.material=new ta({vertexColors:!0,roughness:.97,metalness:0}),Tf(this.material,{uniforms:e.uniforms,key:`bt-ground`,functions:xf+bf,fragmentHeader:`varying float vRock;`,albedo:Ff(),bumpScale:.75,detailOctaves:t.detailOctaves,vertexHeader:`attribute float aRock;
varying float vRock;`,vertexBody:`vRock = aRock;`,dustAmount:.3}),Of(this.material,{kind:`ground`,level:t.level,strength:.85});let n=this.buildDisc(t.terrainSegments),r=this.buildRing(t.level===`low`?200:t.level===`medium`?320:420,t.level===`low`?34:t.level===`medium`?52:64);for(let e of[n,r]){this.geometries.push(e);let n=new li(e,this.material);n.receiveShadow=t.shadows,this.object.add(n)}}buildDisc(e){let t=Dd.terrainRadius,n=e+1,r=n=>{let r=n/e*2-1;return Math.sign(r)*Math.abs(r)**1.35*t},i=new Float64Array(n);for(let e=0;e<n;e++)i[e]=r(e);let a=new Float32Array(n*n*3),o=new Float32Array(n*n*3),s=new Float32Array(n*n*3),c=new Float32Array(n*n),l=new Uint8Array(n*n),u=new Float32Array(n*n),d=new Uint8Array(n*n);for(let e=0;e<n;e++)for(let r=0;r<n;r++){let f=e*n+r,p=i[r],m=i[e],h=Math.max(i[Math.min(n-1,r+1)]-i[r],1);if(Math.hypot(p,m)>t+h*1.5)continue;l[f]=1;let g=cf(p,m),_=Math.max(1.5,h*.5),v=cf(p-_,m)-cf(p+_,m),y=cf(p,m-_)-cf(p,m+_),b=Math.hypot(v,2*_,y);a[f*3]=p,a[f*3+1]=g,a[f*3+2]=m,o[f*3]=v/b,o[f*3+1]=2*_/b,o[f*3+2]=y/b;let{color:x,rock:S}=Pf(p,m,2*_/b,jf);s[f*3]=x.r,s[f*3+1]=x.g,s[f*3+2]=x.b,c[f]=S,u[f]=lf(p,m),d[f]=+(p>Z.x0-3&&p<Z.x1+3)}let f=(e,t,n)=>{if(!d[e]&&!d[t]&&!d[n])return!1;let r=u[e],i=u[t],o=u[n],s=(a[e*3]+a[t*3]+a[n*3])/3,c=Z.rim+1.5+df(s)*13;return Math.min(Math.abs(r),Math.abs(i),Math.abs(o))<c||Math.min(r,i,o)<0&&Math.max(r,i,o)>0&&Math.max(Math.abs(r),Math.abs(i),Math.abs(o))<22},p=[];for(let e=0;e<n-1;e++)for(let t=0;t<n-1;t++){let r=e*n+t,i=r+1,a=r+n,o=a+1;l[r]&&l[i]&&l[a]&&l[o]&&(f(r,a,i)||p.push(r,a,i),f(i,a,o)||p.push(i,a,o))}let m=new zr;return m.setAttribute(`position`,new W(a,3)),m.setAttribute(`normal`,new W(o,3)),m.setAttribute(`color`,new W(s,3)),m.setAttribute(`aRock`,new W(c,1)),m.setIndex(p),m.computeBoundingSphere(),m}buildRing(e,t){let n=Dd.terrainRadius-40,r=Dd.farRadius,i=e,a=[],o=[],s=[],c=[];for(let e=0;e<=t;e++){let l=e/t,u=n+(r-n)*l*l;for(let t=0;t<i;t++){let n=t/i*Math.PI*2,r=Math.cos(n)*u,l=Math.sin(n)*u,d=cf(r,l)-(e===0?.8:0),f=8+u*.01,p=cf(r-f,l)-cf(r+f,l),m=cf(r,l-f)-cf(r,l+f),h=Math.hypot(p,2*f,m);a.push(r,d,l),o.push(p/h,2*f/h,m/h);let{color:g,rock:_}=Pf(r,l,2*f/h,jf);s.push(g.r,g.g,g.b),c.push(_)}}let l=[];for(let e=0;e<t;e++)for(let t=0;t<i;t++){let n=e*i+t,r=e*i+(t+1)%i,a=(e+1)*i+t,o=(e+1)*i+(t+1)%i;l.push(n,r,a,r,o,a)}let u=new zr;return u.setAttribute(`position`,new W(new Float32Array(a),3)),u.setAttribute(`normal`,new W(new Float32Array(o),3)),u.setAttribute(`color`,new W(new Float32Array(s),3)),u.setAttribute(`aRock`,new W(new Float32Array(c),1)),u.setIndex(l),u.computeBoundingSphere(),u}get groundMaterial(){return this.material}update(e){}dispose(){for(let e of this.geometries)e.dispose();this.material.dispose(),this.object.clear()}},Lf=[-40,-31,-24,-18,-13.5,-10,-7.6,-6,-5.1,-4.6,-4.25,-3.9,-3.55,-3.2,-2.9,-2.6,-1.3,0,1.3,2.6,2.9,3.2,3.55,3.9,4.25,4.6,5.1,5.6,6.3,7,7.8,8.6,9.4,10.2,11,11.8,12.5,13.4,14.4,15.5,16.6,18,20,23.5,28,33.5,40],Rf=22,zf=`
attribute float aProf;
attribute float aPace;
attribute float aEnds;
attribute vec3 aNormalDug;
attribute float aRock;
varying float vRock;
varying float vDug;
varying float vDepth;
`,Bf=`
float btK = clamp(uDig * 1.3 - 0.3 * aPace, 0.0, 1.0) * aEnds;
if (uDig <= 0.0) btK = 0.0;
transformed.y += aProf * btK;
vRock = aRock;
vDug = clamp(abs(aProf) * btK * 1.6, 0.0, 1.0);
vDepth = max(-aProf * btK, 0.0);
`,Vf=`
{
  float btKn = clamp(uDig * 1.3 - 0.3 * aPace, 0.0, 1.0) * aEnds;
  if (uDig <= 0.0) btKn = 0.0;
  objectNormal = normalize(mix(objectNormal, aNormalDug, btKn));
}
`,Hf=class{constructor(e){q(this,`object`,new Ln),q(this,`interactables`,[]),q(this,`material`,void 0),q(this,`geometries`,[]),q(this,`pegs`,void 0),q(this,`pegMat`,void 0),q(this,`rock`,void 0),q(this,`rubble`,void 0),q(this,`rockMat`,void 0),q(this,`proxyMat`,new Zr({visible:!1})),q(this,`sectionProxies`,[]),q(this,`lineProxies`,[]),this.object.name=`trench`;let t=e.quality,n=e.uniforms;this.material=new ta({vertexColors:!0,roughness:.97,metalness:0}),this.material.polygonOffset=!0,this.material.polygonOffsetFactor=-1,this.material.polygonOffsetUnits=-2,Tf(this.material,{uniforms:n,key:`bt-trench`,functions:xf+bf+Sf,fragmentHeader:`varying float vRock;
varying float vDug;
varying float vDepth;`,albedo:`${Ff()}
  if (vDug > 0.001) {
    float he;
    vec3 e = bt_earth(vThWorld, thWN, vDepth, he) / max(diffuseColor.rgb, vec3(0.03));
    thAlbedo = mix(thAlbedo, e, smoothstep(0.0, 1.0, vDug));
    thBump = mix(thBump, he, vDug);
  }`,bumpScale:.8,detailOctaves:t.detailOctaves,vertexHeader:zf,vertexBody:Bf,dustAmount:.3});let r=this.material.onBeforeCompile;this.material.onBeforeCompile=(e,t)=>{r.call(this.material,e,t),e.vertexShader=e.vertexShader.replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>\n${Vf}`)};let i=this.buildStrip(t.trenchStep);this.geometries.push(i);let a=new li(i,this.material);a.receiveShadow=t.shadows,a.frustumCulled=!1,this.object.add(a);let o=new Li(.07,.6,.07);o.translate(0,.3,0),this.geometries.push(o),this.pegMat=new ta({color:new U().setHex(7032888),roughness:.9});let s=[];for(let e=Z.x0+6;e<Z.x1-6;e+=9)for(let t of[-1,1]){let n=kd(e),r=1/Math.sqrt(1+n*n);s.push([e-n*r*Z.rim*t,Od(e)+r*Z.rim*t])}this.pegs=new xi(o,this.pegMat,s.length);let c=new ln,l=new zt;s.forEach(([e,t],n)=>{c.compose(new V(e,cf(e,t)-.05,t),l.setFromAxisAngle(new V(.2,0,1).normalize(),n%5*.03),new V(1,1,1)),this.pegs.setMatrixAt(n,c)}),this.pegs.castShadow=t.shadows,this.object.add(this.pegs),this.rockMat=new ta({vertexColors:!0,roughness:.9}),Tf(this.rockMat,{uniforms:n,key:`bt-trench-rock`,functions:bf,albedo:`float hh; vec3 b = bt_basalt(vThWorld, thWN, hh); thAlbedo = mix(vec3(1.0), b * 2.2, 0.5); thBump = hh;`,bumpScale:.9,detailOctaves:t.detailOctaves});let u=new Bi(1,2);Uf(u,.25,11),u.scale(1.9,1.15,1.5),Wf(u,0xcfc6b8);let d=new zr;{let e=[],t=[];for(let n=0;n<26;n++){let r=new Bi(.16+n*37%10/40,0),i=n*2.39,a=.2+n*13%9/7;r.translate(Math.cos(i)*a,.08+n*7%3*.08,Math.sin(i)*a*.7);let o=r.getAttribute(`position`);for(let n=0;n<o.count;n++)e.push(o.getX(n),o.getY(n),o.getZ(n)),t.push(.8,.77,.72);r.dispose()}d.setAttribute(`position`,new W(new Float32Array(e),3)),d.setAttribute(`color`,new W(new Float32Array(t),3)),d.computeVertexNormals()}this.geometries.push(u,d),this.rock=new li(u,this.rockMat),this.rubble=new li(d,this.rockMat);for(let e of[this.rock,this.rubble])e.castShadow=t.shadows,e.receiveShadow=t.shadows,this.object.add(e);let f=new Li(1,1,1);this.geometries.push(f);for(let e of Ad){let t=new li(f,this.proxyMat),n=Od(e.x);t.position.set(e.x,cf(e.x,n)-1,n+4),t.scale.set(e.halfLen*2+8,6,22),t.rotation.y=-Math.atan(kd(e.x)),t.updateMatrixWorld(),this.sectionProxies.push(t),this.object.add(t);let r=e.id;this.interactables.push({id:r,targets:[t],maxDistance:140,isAvailable:e=>e.dig>.15,anchor:(t,r)=>(t.set(e.x,_f(e.x,n+3,r.dig)+4.2,n+3),!0)})}for(let e=Z.x0+30;e<Z.x1-30;e+=60){let t=Od(e+30),n=new li(f,this.proxyMat);n.position.set(e+30,cf(e+30,t)-1.5,t),n.scale.set(62,5,12),n.rotation.y=-Math.atan(kd(e+30)),n.updateMatrixWorld(),this.lineProxies.push(n),this.object.add(n)}this.interactables.push({id:`trench`,targets:this.lineProxies,maxDistance:400,isAvailable:()=>!0,anchor:(e,t)=>{let n=-130,r=Od(n);return e.set(n,_f(n,r,t.dig)+3,r),!0}})}buildStrip(e){let t=[];for(let n=Z.x0-Rf;n<Z.x1+Rf;n+=e)t.push(n);t.push(Z.x1+Rf);let n=Lf.length,r=t.length,i=r*n,a=new Float32Array(i*3),o=new Float32Array(i*3),s=new Float32Array(i*3),c=new Float32Array(i*3),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i),f=new Float32Array(i),p=new U,m=.35;for(let e=0;e<r;e++){let r=t[e],i=kd(r),h=1/Math.sqrt(1+i*i),g=Od(r);for(let t=0;t<n;t++){let _=Lf[t],v=r-i*h*_,y=g+h*_,b=e*n+t,x=cf(v,y);a[b*3]=v,a[b*3+1]=x,a[b*3+2]=y;let S=cf(v-m,y)-cf(v+m,y),C=cf(v,y-m)-cf(v,y+m),w=Math.hypot(S,2*m,C);o[b*3]=S/w,o[b*3+1]=2*m/w,o[b*3+2]=C/w;let T=_f(v-m,y,1)-_f(v+m,y,1),E=_f(v,y-m,1)-_f(v,y+m,1),D=Math.hypot(T,2*m,E);s[b*3]=T/D,s[b*3+1]=2*m/D,s[b*3+2]=E/D;let ee=v>=Z.x0-2&&v<=Z.x1+2;l[b]=ee?hf(lf(v,y),df(v),v):0,u[b]=ff(v),d[b]=ee?uf(v):0;let{color:O,rock:k}=Pf(v,y,2*m/w,p);c[b*3]=O.r,c[b*3+1]=O.g,c[b*3+2]=O.b,f[b]=k}}let h=[];for(let e=0;e<r-1;e++)for(let t=0;t<n-1;t++){let r=e*n+t,i=r+1,a=r+n,o=a+1;h.push(r,i,a,i,o,a)}let g=new zr;return g.setAttribute(`position`,new W(a,3)),g.setAttribute(`normal`,new W(o,3)),g.setAttribute(`aNormalDug`,new W(s,3)),g.setAttribute(`color`,new W(c,3)),g.setAttribute(`aProf`,new W(l,1)),g.setAttribute(`aPace`,new W(u,1)),g.setAttribute(`aEnds`,new W(d,1)),g.setAttribute(`aRock`,new W(f,1)),g.setIndex(h),g.computeBoundingSphere(),g}update(e){let t=e.env;this.pegs.visible=t.dig<.12&&t.diggers>.05;let[n,r]=jd,i=J(.35,.5,pf(n,t.dig)*uf(n)),a=J(.58,.66,t.dig),o=_f(n,r,t.dig);this.rock.visible=i>.01&&a<.99;let s=1-a*.85;this.rock.position.set(n,o+.6*s-(1-i)*1.2,r),this.rock.scale.setScalar(Math.max(.05,s)),this.rock.rotation.set(.1,.6,.05),this.rubble.visible=a>.01,this.rubble.position.set(n,o,r),this.rubble.scale.set(1.2,a*1.4,1.2),this.rubble.rotation.y=.6}dispose(){for(let e of this.geometries)e.dispose();this.material.dispose(),this.pegMat.dispose(),this.rockMat.dispose(),this.proxyMat.dispose(),this.pegs.dispose(),this.object.clear()}};function Uf(e,t,n){let r=e.getAttribute(`position`);for(let e=0;e<r.count;e++){let i=r.getX(e),a=r.getY(e),o=r.getZ(e),s=1+t*xd.noise(i*1.7+n,o*1.7+a*1.3);r.setXYZ(e,i*s,a*s,o*s)}e.computeVertexNormals()}function Wf(e,t){let n=new U().setHex(t),r=e.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i[e*3]=n.r,i[e*3+1]=n.g,i[e*3+2]=n.b;e.setAttribute(`color`,new W(i,3))}function Gf(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new zr,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Kf(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Kf(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Kf(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new W(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function qf(e,t){let n=e.map(e=>e instanceof B?e:new B(e[0],e[1])),r=n.reduce((e,t)=>Math.max(e,t.x),1e-6),i=0;for(let e=1;e<n.length;e++)i+=((n[e].x+n[e-1].x)/(2*r))**10*(n[e].y-n[e-1].y);return new Vi(i<0?n.reverse():n,t)}var Jf=new ln,Yf=new zt,Xf=new yn,Zf=new V,Qf=new V,$f=class{constructor(){q(this,`parts`,[])}get count(){return this.parts.length}box(e,t,n,r,i,a,o,s,c=0,l=0){let u=new Li(r,i,a);return this.place(u,e,t,n,o,c,l,s),this}cylinder(e,t,n,r,i,a,o,s,c=0,l=0,u=0,d=!1){let f=new Ri(r,i,a,o,1,d);return this.place(f,e,t,n,c,l,u,s),this}lathe(e,t,n,r,i,a){let o=qf(r,i);return this.place(o,e,t,n,0,0,0,a),this}quad(e,t,n,r,i,a,o){let s=new Hi(r,i);return this.place(s,e,t,n,a,0,0,o),this}add(e,t){return this.colorize(e,t),this}place(e,t,n,r,i,a,o,s){Xf.set(a,i,o,`YXZ`),Yf.setFromEuler(Xf),Jf.compose(Qf.set(t,n,r),Yf,Zf.set(1,1,1)),e.applyMatrix4(Jf),this.colorize(e,s)}colorize(e,t){e.getAttribute(`uv`)&&e.deleteAttribute(`uv`);let n=typeof t==`number`?new U().setHex(t):t,r=e.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i[e*3]=n.r,i[e*3+1]=n.g,i[e*3+2]=n.b;e.setAttribute(`color`,new W(i,3));let a=e.index?e.toNonIndexed():e;a!==e&&e.dispose(),this.parts.push(a)}build(){if(!this.parts.length)return null;let e=Gf(this.parts);for(let e of this.parts)e.dispose();return this.parts.length=0,e?(e.computeBoundingSphere(),e):null}};function ep(e,t=1){let n=new U().setHex(e);return n.r*=t,n.g*=t,n.b*=t,n}var tp=[0xb39272,0xa98868,0xbd9e7d,0x9f8062,0xc2a583],np=6046512,rp=0x9a8058,ip=2760986,ap=0xffb565;function op(e,t,n,r,i){let a=Math.cos(n),o=Math.sin(n);return[e+r*a+i*o,t-r*o+i*a]}var sp=class{constructor(e){q(this,`object`,new Ln),q(this,`obstacles`,[]),q(this,`interactables`,[]),q(this,`hearths`,[]),q(this,`strongholdRoofs`,[]),q(this,`fortDoors`,[]),q(this,`mudMat`,void 0),q(this,`stoneMat`,void 0),q(this,`woodMat`,void 0),q(this,`glowTown`,void 0),q(this,`glowForts`,void 0),q(this,`glowHold`,void 0),q(this,`proxyMat`,new Zr({visible:!1})),q(this,`geometries`,[]),q(this,`gateLeaves`,[]),q(this,`gateClosedYaw`,[]),this.object.name=`settlement`;let t=e.quality,n=e.uniforms,r=Fu(919);this.mudMat=new ta({vertexColors:!0,roughness:.95,metalness:0}),Tf(this.mudMat,{uniforms:n,key:`bt-mud`,functions:Cf,albedo:`float hh; thAlbedo = bt_mud(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.55,detailOctaves:t.detailOctaves,dustAmount:.35}),this.stoneMat=new ta({vertexColors:!0,roughness:.92,metalness:0}),Tf(this.stoneMat,{uniforms:n,key:`bt-stone`,functions:wf,albedo:`float hh; thAlbedo = bt_stone(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.6,detailOctaves:t.detailOctaves,dustAmount:.35}),this.woodMat=new ta({vertexColors:!0,roughness:.9,metalness:0}),Tf(this.woodMat,{uniforms:n,key:`bt-wood`,functions:``,albedo:`thAlbedo = vec3(0.85 + 0.25 * bt_vnoise(vThWorld * vec3(3.0, 0.4, 3.0)));`,bumpScale:0,detailOctaves:1,dustAmount:.3});let i=()=>new Zr({vertexColors:!0,transparent:!0,opacity:0,depthWrite:!1});this.glowTown=i(),this.glowForts=i(),this.glowHold=i();let a=new $f,o=new $f,s=new $f,c=new $f,l=new $f,u=new $f;for(let e of Ud)this.house(e,a,s,c,r);this.mosque(a,s);for(let e of Vd){let t=Q(e.x,e.z),n=ep(0xb4a38c,.92+r()*.12);o.box(e.x,t+e.height*.3-.5,e.z,e.size*2,e.height*.6+1,e.size*2,e.yaw,n),o.box(e.x,t+e.height*.8-.5,e.z,e.size*1.86,e.height*.4,e.size*1.86,e.yaw,n);for(let r=0;r<4;r++)for(let i=-2;i<=2;i++){let a=i*e.size*.36,[s,c]=r%2==0?[a,(r===0?-1:1)*e.size*.93]:[(r===1?-1:1)*e.size*.93,a],[l,u]=op(e.x,e.z,e.yaw,s,c);o.box(l,t+e.height+0,u,.9,.9,.9,e.yaw,n)}let[i,a]=op(e.x,e.z,e.yaw,0,e.size+.02);s.box(i,t+1.6,a,1.1,1.9,.12,e.yaw,np);for(let r=0;r<3;r++){let[i,a]=op(e.x,e.z,e.yaw,0,e.size+.45+(2-r)*.45);o.box(i,t+.2+r*.22,a,1.6,.4+r*.44,.45,e.yaw,n)}let[c,u]=op(e.x,e.z,e.yaw,0,e.size+2.2);this.fortDoors.push(new V(c,t,u));for(let[n,r,i,a]of[[0,.65,-1,0],[-1,.75,0,Math.PI/2],[1,.55,0,Math.PI/2],[.4,.82,1,0]]){let[o,c]=op(e.x,e.z,e.yaw,n*(e.size+.03),i*(e.size+.03)),u=e.yaw+a;l.box(o,t+e.height*r,c,.32,.7,.08,u,ap),s.box(o,t+e.height*r,c,.4,.8,.05,u,ip)}this.obstacles.push({kind:`box`,x:e.x,z:e.z,halfX:e.size,halfZ:e.size,yaw:e.yaw})}this.strongholds(o,s,u);let d=(e,n,r)=>{let i=e.build();if(!i)return null;this.geometries.push(i);let a=new li(i,n);return a.castShadow=r&&t.shadows,a.receiveShadow=r&&t.shadows,this.object.add(a),a},f=d(a,this.mudMat,!0),p=d(o,this.stoneMat,!0);d(s,this.woodMat,!0);for(let[e,t]of[[c,this.glowTown],[l,this.glowForts],[u,this.glowHold]]){let n=d(e,t,!1);n&&(n.renderOrder=2)}f&&this.interactables.push({id:`madinah`,targets:[f],maxDistance:600,isAvailable:()=>!0,anchor:e=>(e.set(70,Q(70,600)+9,600),!0)});let m=new Li(1,1,1);this.geometries.push(m);let h=(e,t,n,r,i,a,o)=>{let s=new li(m,this.proxyMat);return s.position.set(e,t,n),s.scale.set(r,i,a),s.rotation.y=o,s.updateMatrixWorld(),this.object.add(s),s},[g,_]=Bd.center,v=Q(g,_);this.interactables.push({id:`mosque`,targets:[h(g,v+2,_,Bd.halfX*2+1,4.5,Bd.halfZ*2+1,0)],maxDistance:260,isAvailable:()=>!0,anchor:e=>(e.set(g,v+6.5,_),!0)});let y=Vd.map(e=>h(e.x,Q(e.x,e.z)+e.height/2,e.z,e.size*2,e.height,e.size*2,e.yaw));this.interactables.push({id:`fortified-houses`,targets:y,maxDistance:320,isAvailable:()=>!0,anchor:e=>{let t=Vd[0];return e.set(t.x,Q(t.x,t.z)+t.height+3,t.z),!0}});let b=Kd,x=Q(b.center[0],b.center[1]);this.interactables.push({id:`strongholds`,targets:p?[h(b.center[0],x+6,b.center[1],b.halfX*2,14,b.halfZ*2,b.yaw)]:[],maxDistance:700,isAvailable:()=>!0,anchor:e=>(e.set(b.center[0],x+20,b.center[1]),!0)})}house(e,t,n,r,i){let a=Math.min(Q(e.x-e.halfX,e.z-e.halfZ),Q(e.x+e.halfX,e.z+e.halfZ),Q(e.x-e.halfX,e.z+e.halfZ),Q(e.x+e.halfX,e.z-e.halfZ)),o=2.9*e.floors+.3,s=ep(tp[e.seed%tp.length],.92+i()*.14);t.box(e.x,a+o/2-.4,e.z,e.halfX*2,o+.8,e.halfZ*2,e.yaw,s);let c=ep(tp[(e.seed+1)%tp.length],.95);for(let[n,r,i,s]of[[0,-e.halfZ+.15,e.halfX*2,.3],[0,e.halfZ-.15,e.halfX*2,.3],[-e.halfX+.15,0,.3,e.halfZ*2],[e.halfX-.15,0,.3,e.halfZ*2]]){let[l,u]=op(e.x,e.z,e.yaw,n,r);t.box(l,a+o+.3,u,i,.6,s,e.yaw,c)}if(e.floors===2){let[n,r]=op(e.x,e.z,e.yaw,-e.halfX*.25,-e.halfZ*.2);t.box(n,a+o+1.3,r,e.halfX*1.1,2.6,e.halfZ*1.2,e.yaw,s)}let l=Math.max(2,Math.round(e.halfX*.9));for(let t=0;t<l;t++){let r=-e.halfX+(t+.5)/l*e.halfX*2,[i,s]=op(e.x,e.z,e.yaw,r,e.halfZ+.2);n.box(i,a+o-.35,s,.16,.16,.5,e.yaw,np)}let u=(i()-.5)*e.halfX,[d,f]=op(e.x,e.z,e.yaw,u,e.halfZ+.03);n.box(d,a+1,f,1,2,.08,e.yaw,ep(np,.8+i()*.3));let[p,m]=op(e.x,e.z,e.yaw,u+(u>0?-1.8:1.8),e.halfZ+.03);n.box(p,a+1.9,m,.55,.5,.06,e.yaw,ip);let[h,g]=op(e.x,e.z,e.yaw,u+(u>0?-1.8:1.8),e.halfZ+.07);if(r.box(h,a+1.9,g,.42,.38,.03,e.yaw,ap),this.obstacles.push({kind:`box`,x:e.x,z:e.z,halfX:e.halfX,halfZ:e.halfZ,yaw:e.yaw}),e.seed%3==0){let[t,n]=op(e.x,e.z,e.yaw,e.halfX*.4,-e.halfZ*.3);this.hearths.push(new V(t,a+o+.6,n))}if(e.yard){let r=5+e.seed%4,a=ep(tp[(e.seed+2)%tp.length],.9),o=[[-e.halfX+.15,e.halfZ+r/2,.3,r],[e.halfX-.15,e.halfZ+r/2,.3,r],[-e.halfX*.6,e.halfZ+r,e.halfX*.8,.3],[e.halfX*.6,e.halfZ+r,e.halfX*.8,.3]];for(let[n,r,i,s]of o){let[o,c]=op(e.x,e.z,e.yaw,n,r);t.box(o,Q(o,c)+.85-.3,c,i,2.3,s,e.yaw,a),this.obstacles.push({kind:`box`,x:o,z:c,halfX:i/2,halfZ:s/2,yaw:e.yaw})}if(e.seed%2==0){let[t,r]=op(e.x,e.z,e.yaw,-e.halfX*.4,e.halfZ+2),a=Q(t,r);for(let[i,o]of[[-1.3,-1],[1.3,-1],[-1.3,1],[1.3,1]]){let[s,c]=op(t,r,e.yaw,i,o);n.cylinder(s,a+1.2,c,.07,.09,2.4,5,np)}n.box(t,a+2.45,r,3,.12,2.4,e.yaw,ep(rp,.9+i()*.2))}}}mosque(e,t){let[n,r]=Bd.center,i=Q(n,r),a=Bd.halfX,o=Bd.halfZ,s=ep(0xb79a78,1),c=1.6,l=(t,n,r,a)=>{e.box(t,i+1.2-.3,n,r,3,a,0,s),this.obstacles.push({kind:`box`,x:t,z:n,halfX:r/2,halfZ:a/2,yaw:0})};l(n,r+o,a*2,.6),l(n-(a+c)/2,r-o,a-c,.6),l(n+(a+c)/2,r-o,a-c,.6);for(let e of[-1,1])l(n+e*a,r-(o+c)/2-2,.6,o-c-4),l(n+e*a,r+(o+c)/2+2,.6,o-c+4);for(let e=0;e<3;e++)for(let s=-5;s<=5;s++){let c=n+a/5.6*s,l=r+o-2.2-e*3.4;t.cylinder(c,i+1.5,l,.17,.2,3,7,ep(6968382,.9+(s+e)%3*.06)),this.obstacles.push({kind:`circle`,x:c,z:l,r:.22})}t.box(n,i+3.05,r+o-5.6,a*2-.8,.22,10.6,0,ep(rp,.95));for(let e=-2;e<=2;e++){let a=n+e*3,s=r-o+2.4;t.cylinder(a,i+1.4,s,.16,.19,2.8,7,ep(6968382,.95)),this.obstacles.push({kind:`circle`,x:a,z:s,r:.22})}t.box(n,i+2.85,r-o+2.6,13.5,.18,4.2,0,ep(rp,.85))}strongholds(e,t,n){let r=Kd,[i,a]=r.center,o=r.yaw,s=ep(0xb3a48f,1),c=(t,n,r,c)=>{let[l,u]=op(i,a,o,t,n),d=Q(l,u);e.box(l,d+2.1-.5,u,r,5.2,c,o,s),this.obstacles.push({kind:`box`,x:l,z:u,halfX:r/2,halfZ:c/2,yaw:o})},l=r.gateLocalZ,u=2.2;c(0,-r.halfZ,r.halfX*2,1.2),c(0,r.halfZ,r.halfX*2,1.2),c(r.halfX,0,1.2,r.halfZ*2);let d=l-u,f=l+u;c(-r.halfX,(-r.halfZ+d)/2,1.2,d+r.halfZ),c(-r.halfX,(r.halfZ+f)/2,1.2,r.halfZ-f);for(let t of[-1,1]){let[n,s]=op(i,a,o,-r.halfX,l+t*2.5);e.box(n,Q(n,s)+2.6,s,1.8,5.6,1,o,ep(0xa29380,1));let c=new Li(.18,3.4,u);c.translate(0,1.7,-t*u*.5),this.geometries.push(c);let d=new li(c,this.woodMat),[f,p]=op(i,a,o,-r.halfX-.2,l+t*u);d.position.set(f,Q(f,p)-.05,p),d.rotation.y=o,this.gateClosedYaw.push(o),d.userData.side=t,this.gateLeaves.push(d),this.object.add(d);let m=c.getAttribute(`position`).count,h=new U().setHex(5126697),g=new Float32Array(m*3);for(let e=0;e<m;e++)g[e*3]=h.r,g[e*3+1]=h.g,g[e*3+2]=h.b;c.setAttribute(`color`,new W(g,3))}for(let[c,l,u]of r.towers){let[r,d]=op(i,a,o,c,l),f=Q(r,d),p=5.5+u%3;e.box(r,f+u/2-.5,d,p*2,u+1,p*2,o+.05,s);for(let t=-2;t<=2;t++)for(let n of[-1,1]){let[i,a]=op(r,d,o+.05,t*p*.38,n*p*.92);e.box(i,f+u+.4,a,.9,.8,.9,o,s);let[c,l]=op(r,d,o+.05,n*p*.92,t*p*.38);e.box(c,f+u+.4,l,.9,.8,.9,o,s)}for(let[e,i,a,s]of[[0,.6,-1,0],[-1,.7,.2,Math.PI/2],[1,.45,-.3,Math.PI/2],[.3,.75,1,0]]){let[c,l]=op(r,d,o+.05,e*(p+.03),a*(p+.03));n.box(c,f+u*i,l,.34,.7,.08,o+.05+s,ap),t.box(c,f+u*i,l,.42,.8,.05,o+.05+s,ip)}this.obstacles.push({kind:`box`,x:r,z:d,halfX:p,halfZ:p,yaw:o+.05});for(let[e,t]of[[-.5,-.5],[.5,.4]]){let[n,i]=op(r,d,o,e*p,t*p);this.strongholdRoofs.push(new V(n,f+u,i))}}}gateBlocked(e,t,n,r){if(r.strongholdsOpen>.5)return!1;let i=Kd,[a,o]=op(i.center[0],i.center[1],i.yaw,-i.halfX,i.gateLocalZ);return Math.hypot(e-a,t-o)<2.6+n}update(e){let t=e.env,n=J(4,-6,t.sunElevation);this.glowTown.opacity=n*t.life*(1-t.shelter*.7)*.9,this.glowForts.opacity=n*Math.max(t.life*.6,t.shelter)*.95,this.glowHold.opacity=n*t.strongholds*.9;let r=J(0,1,t.strongholdsOpen);this.gateLeaves.forEach((e,t)=>{let n=e.userData.side;e.rotation.y=this.gateClosedYaw[t]-n*r*1.35})}dispose(){for(let e of this.geometries)e.dispose();for(let e of[this.mudMat,this.stoneMat,this.woodMat,this.glowTown,this.glowForts,this.glowHold,this.proxyMat])e.dispose();this.object.clear()}},cp=[[.015,.315,.262,.1,.66],[.09,.318,.262,.1,.8],[.3,.292,.238,.088,.88],[.55,.266,.214,.07,.93],[.8,.236,.186,.05,.96],[.955,.21,.166,.03,.92],[.97,.212,.17,0,.55],[1.03,.212,.17,0,.58],[1.045,.218,.172,.03,.94],[1.18,.24,.178,.028,1],[1.3,.246,.168,.015,1.02],[1.385,.214,.142,0,1],[1.45,.12,.1,0,.8],[1.52,.06,.062,0,.62]],lp=[0,2,4,6,7,9,10,11,13],up=[.9,-.7,.2,.75,-1,.35,-.35,1,-.6,.5,-.9,.1,.8,-.8,.45,-.2,.95,-1,.25,.6,-.55,.7,-.4,-.75];function dp(e=!1){let t=[],n=[],r=[],i=(e,r,i,a)=>(t.push(e,r,i),n.push(a,a,a),t.length/3-1),a=(e,t)=>{for(let n=0;n+1<e.length;n++){let[i,a]=[e[n],e[n+1]],o=i.length;for(let e=0;e<(t?o:o-1);e++){let t=(e+1)%o;r.push(i[e],i[t],a[t],i[e],a[t],a[e])}}},o=(e,n,a,o)=>{let[s,c]=[0,0];for(let n of e)s+=t[n*3]/e.length,c+=t[n*3+2]/e.length;let l=i(s,n,c,a);e.forEach((t,n)=>{let i=e[(n+1)%e.length];o?r.push(t,i,l):r.push(i,t,l)})},s=e?10:24;if(a((e?lp.map(e=>cp[e]):cp).map(([t,n,r,a,o])=>Array.from({length:s},(c,l)=>{let u=l/s*Math.PI*2+(e?0:t*.12),d=up[Math.floor(l*up.length/s)],f=1+d*a;return i(Math.sin(u)*n*f,t,Math.cos(u)*r*f,o*(1+d*a*1.6))})),!0),!e)for(let e of[-1,1])o([0,1,2,3,4,5].map(t=>{let n=t/6*Math.PI*2;return i(e*.1+Math.sin(n)*.05,.005,-.255+Math.cos(n)*.1,.4)}),.075,.5,!0);let c=[[.262,.8,-.115,.082,.78],[.288,.96,-.052,.076,.92],[.287,1.13,0,.072,.98],[.246,1.28,.006,.076,1.02],[.176,1.37,.004,.05,1]],l=e?5:9;for(let t of[-1,1]){let n=(e?[c[0],c[2],c[4]]:c).map(([e,n,r,a,o],s)=>Array.from({length:l},(c,u)=>{let d=u/l*Math.PI*2,f=s<3?1+.08*up[(u*5+s)%up.length]:1;return i(t*e+Math.sin(d)*a*f,n-Math.sin(d)*t*(s>2?a*.45:0),r+Math.cos(d)*a*f,o)}));a(n,!0),o(n[0],c[0][1]+.03,.42,!1)}let u=e?5:9,d=e?7:14,f=[];for(let e=0;e<=u;e++){let t=Math.PI*(1-e/u),n=Math.max(Math.sin(t),.02);f.push(Array.from({length:d},(e,r)=>{let a=r/d*Math.PI*2;return i(Math.sin(a)*n*.102,1.618+Math.cos(t)*.135,Math.cos(a)*n*.115,.92)}))}a(f,!0);let p=[[1.2,.23,.17,.045,1.35,1.12],[1.3,.262,.186,.026,1,1.2],[1.385,.232,.17,.018,.74,1.22],[1.46,.166,.152,.018,.62,1.16],[1.55,.136,.146,.012,.66,1.2],[1.63,.131,.145,.01,.66,1.24],[1.682,.128,.142,.006,.4,1.24],[1.692,.131,.146,.004,0,.5],[1.716,.127,.141,.004,0,.5],[1.726,.12,.133,.004,0,1.26],[1.766,.076,.085,.004,0,1.28],[1.782,.006,.006,.004,0,1.28]],m=e?9:19;a((e?[0,1,3,5,7,9,11]:p.map((e,t)=>t)).map(t=>{let[n,r,a,o,s,c]=p[t];return Array.from({length:m},(l,u)=>{let d=-Math.PI+s+(Math.PI*2-s*2)*u/(m-1),f=t<4&&!e?.05*up[u*3%up.length]:0;return i(Math.sin(d)*r*(1+f),n,Math.cos(d)*a*(1+f)+o,c*(1+f*1.8))})}),!1);let h=new zr;return h.setAttribute(`position`,new W(new Float32Array(t),3)),h.setAttribute(`color`,new W(new Float32Array(n),3)),h.setAttribute(`aPart`,new W(new Float32Array(t.length/3).map((e,n)=>Math.min(1,t[n*3+1]/1.75)),1)),h.setIndex(r),h.computeVertexNormals(),h.computeBoundingSphere(),h}function fp(e,t,n,r,i,a,o,s,c=1){let l=new Bi(1,c);l.scale(i,a,o),l.translate(t,n,r),e.add(l,s)}function pp(e,t,n,r,i,a,o,s=0){e.cylinder(t,r-i/2,n,a,a*.75,i,5,o,0,s)}function mp(e){let t=new $f,n=ep(e),r=ep(e,.6);fp(t,0,1.25,0,.36,.38,.95,n),fp(t,0,1.3,.62,.3,.36,.36,n),t.cylinder(0,1.62,.92,.13,.22,.78,6,n,0,.75),fp(t,0,1.9,1.28,.12,.13,.32,n),t.box(0,2,1.02,.05,.28,.5,0,r,.7);for(let[e,n]of[[-.17,.62],[.17,.62],[-.17,-.62],[.17,-.62]])pp(t,e,n,1.05,1.05,.075,r);return t.cylinder(0,1.1,-1.02,.05,.11,.7,5,r,0,-.35),t.build()}function hp(e,t){let n=new $f,r=ep(e),i=ep(e,.75),a=t?.62:1.5;if(fp(n,0,a,0,.42,.42,.95,r),fp(n,0,a+.42,-.05,.3,.33,.42,ep(e,1.05)),n.cylinder(0,a+.05,.98,.12,.2,.75,6,r,0,1.25),n.cylinder(0,a+.45,1.33,.1,.12,.62,6,r,0,.2),fp(n,0,a+.78,1.5,.12,.12,.27,r),t)for(let[e,t]of[[-.3,.55],[.3,.55],[-.3,-.5],[.3,-.5]])fp(n,e,.18,t,.14,.15,.42,i,0);else for(let[e,t]of[[-.2,.6],[.2,.6],[-.2,-.62],[.2,-.62]])pp(n,e,t,1.3,1.3,.07,i);return n.cylinder(0,a-.1,-.98,.03,.06,.5,4,i,0,-.3),n.build()}function gp(e,t,n=.1){let r=new $f,i=ep(t),a=ep(t,.7);r.box(0,e-.02,n,.78,.08,.8,0,a),r.lathe(0,e,n,[[0,0],[.24,.02],[.22,.35],[.2,.6],[.12,.7],[0,.72]],10,i),fp(r,0,e+.84,n+.02,.11,.13,.11,ep(t,.9)),r.lathe(0,e+.68,n-.02,[[0,.32],[.13,.28],[.17,.12],[.2,0],[0,0]],10,ep(t,1.1));for(let t of[-1,1])r.cylinder(t*.3,e-.32,n+.12,.07,.08,.68,5,i,0,.25,t*.2);return r.build()}function _p(e=0,t=!1){let n=dp(t).rotateY(Math.PI);if(n.deleteAttribute(`aPart`),e>0){let t=n.getAttribute(`position`),r=.8;for(let n=0;n<t.count;n++){let i=t.getY(n);if(i<=r)continue;let a=e*Math.min(1,(i-r)/.25),o=i-r,s=t.getZ(n);t.setY(n,r+o*Math.cos(a)-s*Math.sin(a)*.3),t.setZ(n,s*Math.cos(a)+o*Math.sin(a))}}return n.computeVertexNormals(),n}function vp(){let e=qf([[.001,0],[.18,.02],[.27,.16],[.29,.2],[.265,.2],[.17,.05],[.001,.04]],12);e.deleteAttribute(`uv`);let t=e.getAttribute(`position`).count,n=new Float32Array(t*3),r=ep(0x9a8350);for(let e=0;e<t;e++)n[e*3]=r.r,n[e*3+1]=r.g,n[e*3+2]=r.b;return e.setAttribute(`color`,new W(n,3)),e}function yp(){let e=new $f;return e.cylinder(0,.5,0,.025,.03,1,5,7032888),e.box(0,1,.1,.06,.06,.32,0,5591372),e.build()}function bp(e,t,n){e.getAttribute(`uv`)&&e.deleteAttribute(`uv`);let r=e.index?e.toNonIndexed():e;r!==e&&e.dispose();let i=typeof t==`number`?new U().setHex(t):t,a=r.getAttribute(`position`).count,o=new Float32Array(a*3),s=new Float32Array(a).fill(n);for(let e=0;e<a;e++)o[e*3]=i.r,o[e*3+1]=i.g,o[e*3+2]=i.b;return r.setAttribute(`color`,new W(o,3)),r.setAttribute(`aCloth`,new W(s,1)),r.getAttribute(`normal`)||r.computeVertexNormals(),r}function xp(e){let t=new zr;return t.setAttribute(`position`,new W(new Float32Array(e.flat()),3)),t.computeVertexNormals(),t}function Sp(e,t,n,r,i,a){let o=new Ri(i,i,n-t,5);return o.translate(e,(t+n)/2,r),bp(o,a,0)}function Cp(e){let t=Gf(e);for(let t of e)t.dispose();return t.computeBoundingSphere(),t}function wp(e,t,n,r){let i=t/2,a=n/2,o=[];for(let t of[-1,1])for(let s=0;s<4;s++){let c=-a+s/4*n,l=-a+(s+1)/4*n,u=[[0,r,c],[t*i,0,c],[0,r,l],[0,r,l],[t*i,0,c],[t*i,0,l]];if(t<0)for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];o.push(bp(xp(u),ep(e,t>0?1:.86),1))}return o.push(bp(xp([[-i,0,-a],[0,r,-a],[i,0,-a]]),ep(e,.78),1)),o.push(bp(xp([[0,r,a],[-i*.55,r*.45,a+.25],[-i,0,a]]),ep(e,.8),1)),o.push(bp(xp([[0,r,a],[i,0,a],[i*.55,r*.45,a+.25]]),ep(e,.8),1)),o.push(Sp(0,0,r+.15,a,.04,5915440)),o.push(Sp(0,0,r+.15,-a,.04,5915440)),Cp(o)}function Tp(e,t,n){let r=[],i=[],a=(e,t)=>n*(.82+.18*Math.abs(Math.cos(e*Math.PI*2)))-t*.25,o=(n,r)=>{let i=n/6,o=r/3;return[(i-.5)*t,a(i,o),(o-.5)*e]};for(let e=0;e<6;e++)for(let t=0;t<3;t++){let n=o(e,t),r=o(e+1,t),a=o(e,t+1),s=o(e+1,t+1);i.push(n,a,r,r,a,s)}r.push(bp(xp(i),2827554,1));let s=[];for(let e=0;e<6;e++){let t=o(e,3),n=o(e+1,3);s.push([t[0],0,t[2]],t,[n[0],0,n[2]],[n[0],0,n[2]],t,n)}r.push(bp(xp(s),2367260,1));for(let e of[0,6]){let t=[];for(let n=0;n<3;n++){let r=o(e,n),i=o(e,n+1);t.push([r[0],0,r[2]],[i[0],0,i[2]],r,r,[i[0],0,i[2]],i)}r.push(bp(xp(t),2498846,1))}for(let e=0;e<=6;e+=2)r.push(Sp((e/6-.5)*t,0,a(e/6,.5)+.05,0,.045,4864040));return Cp(r)}function Ep(e,t,n){return Cp([bp(qf([[.01,n],[t*.25,n*.92],[t*.85,n*.62],[t,n*.55],[t,0]],14),e,1),Sp(0,n,n+.6,0,.035,5915440)])}function Dp(e){let t=new Hi(1.4,.9,6,2);return t.translate(.72,4.1,0),Cp([bp(t,e,1),Sp(0,0,4.7,0,.04,5192490)])}function Op(){let e=[bp(qf([[.01,.12],[.22,.14],[.3,.3],[.26,.5],[.2,.55]],10),3090982,.15)];for(let t=0;t<3;t++){let n=new Ri(.11,.14,.18,5),r=t/3*Math.PI*2;n.translate(Math.cos(r)*.3,.09,Math.sin(r)*.3),e.push(bp(n,6117201,0))}return Cp(e)}var kp=`
attribute vec4 aTent;   // pitch threshold, fall threshold, strike threshold, seed
attribute float aYaw;
attribute float aCloth;
uniform float uPitch;
uniform float uFall;
uniform float uStrike;
uniform float uGust;
`,Ap=`
{
  float btUp = smoothstep(aTent.x, aTent.x + 0.06, uPitch) * (1.0 - smoothstep(aTent.z, aTent.z + 0.05, uStrike));
  float btFall = smoothstep(aTent.y, aTent.y + 0.09, uFall);
  vec2 btW = length(uWind) > 0.001 ? normalize(uWind) : vec2(-1.0, 0.0);
  float cy = cos(aYaw);
  float sy = sin(aYaw);
  vec2 btD = vec2(btW.x * cy - btW.y * sy, btW.x * sy + btW.y * cy);
  float hgt = max(transformed.y, 0.0);
  // Cloth shakes with the storm (and flutters a little in any wind).
  float wob = sin(uTime * 11.0 + aTent.w * 40.0 + transformed.x * 3.1 + transformed.z * 2.3);
  float wob2 = sin(uTime * 17.0 + aTent.w * 23.0 + transformed.z * 4.0);
  float fl = aCloth * (1.0 - btFall * 0.6) * hgt * (uGust * (0.07 + 0.06 * wob) + 0.012 * wob2 * length(uWind));
  transformed.xz += btD * fl * 1.4 + vec2(wob2, wob) * fl * 0.6;
  // Blown down: the tent leans over downwind, sags and crumples.
  float ang = btFall * (0.85 + 0.3 * fract(aTent.w * 7.31));
  transformed.xz += btD * hgt * sin(ang) * 0.85;
  float crumple = 1.0 - btFall * (0.3 + 0.12 * sin(transformed.x * 2.7 + transformed.z * 1.9 + aTent.w * 9.0));
  transformed.y = hgt * cos(ang) * crumple + min(transformed.y, 0.0);
  // Not yet pitched / struck: packed away (grows quickly when pitched).
  transformed *= btUp;
}
`,jp=`
attribute vec4 aFire;   // lit threshold, out threshold, strike threshold, seed
attribute float aSize;
uniform float uTime;
uniform float uLit;
uniform float uOut;
uniform float uStrike;
uniform vec2 uWind;
uniform float uGust;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float lit = smoothstep(aFire.x, aFire.x + 0.1, uLit) * (1.0 - smoothstep(aFire.y, aFire.y + 0.06, uOut)) * (1.0 - smoothstep(aFire.z, aFire.z + 0.05, uStrike));
  float flick = 0.85 + 0.15 * sin(uTime * (9.0 + aFire.w * 5.0) + aFire.w * 30.0) + uGust * 0.2 * sin(uTime * 23.0 + aFire.w * 11.0);
  float size = aSize * lit * flick;
  vec4 mv = viewMatrix * vec4(center, 1.0);
  vec2 q = position.xy;
  // Lean with the wind (in view space, approximately).
  vec3 wv = (viewMatrix * vec4(uWind.x, 0.0, uWind.y, 0.0)).xyz;
  mv.xy += vec2(q.x * size * 0.6, (q.y + 0.5) * size * 1.3);
  mv.xy += wv.xy * (q.y + 0.5) * size * (0.35 + uGust * 0.8);
  gl_Position = projectionMatrix * mv;
  vUv = q;
  vAlpha = lit;
  vSeed = aFire.w;
}
`,Mp=`
uniform float uTime;
uniform float uNight;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
void main() {
  vec2 p = vUv;
  float y = p.y + 0.5;
  float w = 0.5 * (1.0 - y) * (0.8 + 0.2 * sin(y * 9.0 - uTime * 12.0 + vSeed * 20.0));
  float shape = smoothstep(w, w * 0.4, abs(p.x)) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.65, 1.0, y));
  vec3 hot = vec3(1.0, 0.86, 0.45);
  vec3 warm = vec3(1.0, 0.42, 0.1);
  vec3 col = mix(hot, warm, smoothstep(0.1, 0.8, y + abs(p.x)));
  float a = shape * vAlpha * (0.55 + 0.45 * uNight);
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a * 1.6, a);
}
`,Np=`
attribute vec4 aFire;
attribute float aSize;
uniform float uLit;
uniform float uOut;
uniform float uStrike;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float lit = smoothstep(aFire.x, aFire.x + 0.1, uLit) * (1.0 - smoothstep(aFire.y, aFire.y + 0.06, uOut)) * (1.0 - smoothstep(aFire.z, aFire.z + 0.05, uStrike));
  vec3 p = position * aSize * 6.0;
  vec4 w = instanceMatrix * vec4(p.x, 0.06, p.y, 1.0);
  gl_Position = projectionMatrix * viewMatrix * w;
  vUv = position.xy;
  vAlpha = lit * (0.9 + 0.1 * sin(uTime * 7.0 + aFire.w * 13.0));
}
`,Pp=`
uniform float uNight;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = length(vUv) * 2.0;
  float a = exp(-r * r * 4.0) * vAlpha * uNight * 0.55;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(1.0, 0.55, 0.22) * a, a);
}
`,Fp=`
attribute vec4 aFire;
attribute float aSize;
uniform float uLit;
uniform float uOut;
uniform float uStrike;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.9, 0.0, 1.0)).xyz;
  float lit = smoothstep(aFire.x, aFire.x + 0.1, uLit) * (1.0 - smoothstep(aFire.y, aFire.y + 0.06, uOut)) * (1.0 - smoothstep(aFire.z, aFire.z + 0.05, uStrike));
  vec4 mv = viewMatrix * vec4(center, 1.0);
  float dist = max(-mv.z, 1.0);
  float size = max(aSize * 2.4, dist * 0.011);
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vAlpha = lit * (0.85 + 0.15 * sin(uTime * 6.0 + aFire.w * 17.0)) * smoothstep(8.0, 40.0, dist);
}
`,Ip=`
uniform float uNight;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = length(vUv) * 2.0;
  float a = (exp(-r * r * 5.0) * 0.8 + exp(-r * r * 40.0) * 0.6) * vAlpha * uNight;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * a, a);
}
`,Lp=`
attribute float aKind;
varying vec2 vUv;
varying float vKind;
#include <fog_pars_vertex>
void main() {
  vec4 mvPosition = viewMatrix * modelMatrix * instanceMatrix * vec4(position.x, 0.0, position.y, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vUv = position.xy;
  vKind = aKind;
  #include <fog_vertex>
}
`,Rp=`
uniform float uOpacity;
varying vec2 vUv;
varying float vKind;
#include <fog_pars_fragment>
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float r = length(vUv) * 2.0;
  float n = h21(floor(vUv * 18.0)) * 0.25;
  float a = smoothstep(1.0, 0.35, r + n) * uOpacity;
  if (a < 0.004) discard;
  // Ash (dark grey) where fires burned; trampled, scuffed earth where tents stood.
  vec3 col = mix(pow(vec3(0.42, 0.36, 0.3), vec3(2.2)), pow(vec3(0.12, 0.11, 0.1), vec3(2.2)), vKind);
  gl_FragColor = vec4(col, a * mix(0.55, 0.9, vKind));
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;function zp(e,t,n){for(let r of Hd)for(let i=0;i<r.length-1;i++){let[a,o]=r[i],[s,c]=r[i+1],l=s-a,u=c-o,d=Math.max(0,Math.min(1,((e-a)*l+(t-o)*u)/(l*l+u*u)));if(Math.hypot(e-(a+l*d),t-(o+u*d))<n)return!0}return!1}var Bp=class{constructor(e){q(this,`object`,new Ln),q(this,`interactables`,[]),q(this,`enemyFires`,[]),q(this,`ownFires`,[]),q(this,`enemyTents`,[]),q(this,`ownTents`,[]),q(this,`geometries`,[]),q(this,`meshes`,[]),q(this,`tentMats`,[]),q(this,`fireMats`,[]),q(this,`animalMat`,void 0),q(this,`hearthMat`,void 0),q(this,`rotY`,new ln),q(this,`animals`,[]),q(this,`remainsMat`,void 0),q(this,`ash`,null),q(this,`proxyMat`,new Zr({visible:!1})),q(this,`m4`,new ln),q(this,`q4`,new zt),q(this,`v3`,new V),q(this,`s3`,new V),q(this,`up`,new V(0,1,0)),this.object.name=`camps`;let t=e.quality,n=e.uniforms,r=Fu(6271),i=t.crowdDensity,a=e=>{let t={uPitch:{value:0},uFall:{value:0},uStrike:{value:0},uGust:{value:0}},r=new ta({vertexColors:!0,roughness:.95,metalness:0,side:2});Tf(r,{uniforms:n,key:`bt-tent-${e}`,functions:``,albedo:`thAlbedo = vec3(0.86 + 0.22 * bt_vnoise(vThWorld * vec3(2.0, 6.0, 2.0)));`,bumpScale:0,detailOctaves:1,vertexHeader:kp,vertexBody:Ap,dustAmount:.45});let i=r.onBeforeCompile;return r.onBeforeCompile=(e,n)=>{i.call(r,e,n),Object.assign(e.uniforms,t)},this.tentMats.push({mat:r,u:t,side:e}),r},o=a(`own`),s=a(`enemy`);this.animalMat=new ta({vertexColors:!0,roughness:.9,metalness:0}),this.hearthMat=new ta({color:new U().setHex(7235165),roughness:.95,metalness:0,side:2}),this.remainsMat=new $i({vertexShader:Lp,fragmentShader:Rp,uniforms:Xi.merge([K.fog,{uOpacity:{value:0}}]),transparent:!0,depthWrite:!1,fog:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4});let c=[],l=qd,u=Math.round(52*(.5+.5*i));for(let e=0;e<3e3&&c.length<u;e++){let e=l.center[0]+(r()*2-1)*l.halfX,t=l.center[1]+(r()*2-1)*l.halfZ;if(t<Od(e)+Z.bankOut+6||rf(e,t)<1.02||zp(e,t,5)||Ad.some(n=>Math.abs(e-n.x)<14&&t<Od(e)+30)||c.some(n=>Math.hypot(n.x-e,n.z-t)<7))continue;let n=.85+r()*.3;c.push({x:e,z:t,yaw:Math.PI+(r()-.5)*.6,s:n,th:[r()*.8,2,2,r()],r:1.6*n})}this.ownTents.push(...c);let d=[wp(0xcdbfa6,2.4,3,1.7),wp(0xb9a888,2.2,2.8,1.6),wp(0x9c8d74,2.6,3.2,1.8)];d.forEach((e,n)=>this.addTents(e,o,c.filter((e,t)=>t%d.length===n),t.shadows));let f=[];for(let e=0;e<7;e++){let t=c[Math.floor(e/7*c.length)];t&&f.push({x:t.x+4,z:t.z-3,yaw:0,s:.75,th:[r()*.5,2,2,r()],r:.5})}let p=[];for(let e=Z.x0+50;e<Z.x1-40;e+=75+r()*30){let t=Od(e)+Z.bankOut+4;p.push({x:e,z:t,yaw:0,s:.65,th:[r()*.6,2,2,r()],r:.5})}this.addFires(f,n,`own`),this.addFires(p,n,`guard`);for(let e of[...f,...p])this.ownFires.push(new V(e.x,Q(e.x,e.z),e.z));let m=(e,t,n,i)=>{let a=[];for(let o=0;o<t*60&&a.length<t;o++){let t=r()*Math.PI*2,o=Math.sqrt(r())*e.radius,s=e.center[0]+Math.cos(t)*o,c=e.center[1]+Math.sin(t)*o*.8;if(nf(s,c)>.05||a.some(e=>Math.hypot(e.x-s,e.z-c)<n))continue;let l=i[0]+r()*(i[1]-i[0]),u=o/e.radius;a.push({x:s,z:c,yaw:Math.atan2(e.center[0]-s,e.center[1]-c)+(r()-.5)*.9,s:l,th:[Math.min(.85,u*.55+r()*.3),.05+r()*.8,r()*.85,r()],r:1.9*l})}return a},h=m(Jd,Math.round(72*(.55+.45*i)),9,[1.05,1.5]),g=m(Yd,Math.round(58*(.55+.45*i)),10,[.9,1.3]);this.enemyTents.push(...h,...g);let _=[wp(0xd8c8a8,3,3.8,2.1),wp(0xb6977a,3.2,4.2,2.2),wp(9333333,2.8,3.6,2)],v=h.splice(0,4);_.forEach((e,n)=>this.addTents(e,s,h.filter((e,t)=>t%_.length===n),t.shadows)),this.addTents(Ep(0xc9a985,3.2,3.4),s,v,t.shadows),this.addTents(Tp(3.6,6.4,1.8),s,g,t.shadows);let y=[];for(let[e,t]of[[Jd,6],[Yd,3]])for(let n=0;n<t;n++){let i=n/t*Math.PI*2+r(),a=18+r()*35;y.push({x:e.center[0]+Math.cos(i)*a,z:e.center[1]+Math.sin(i)*a,yaw:r()*6.28,s:1,th:[.2+r()*.4,r()*.6,.1+r()*.5,r()],r:.2})}this.addTents(Dp(8006174),s,y.filter((e,t)=>t%2==0),!1),this.addTents(Dp(2959910),s,y.filter((e,t)=>t%2==1),!1);let b=[],x=[];for(let[e,t]of[[Jd,24],[Yd,19]])for(let n=0;n<t*30&&b.filter(t=>Math.hypot(t.x-e.center[0],t.z-e.center[1])<e.radius*1.2).length<t;n++){let t=r()*Math.PI*2,n=Math.sqrt(r())*e.radius*.95,i=e.center[0]+Math.cos(t)*n,a=e.center[1]+Math.sin(t)*n*.8;if(this.enemyTents.some(e=>Math.hypot(e.x-i,e.z-a)<5)||b.some(e=>Math.hypot(e.x-i,e.z-a)<14))continue;let o=[r()*.7,.05+r()*.85,r()*.6,r()];b.push({x:i,z:a,yaw:0,s:1,th:o,r:.6}),x.push({x:i+.1,z:a+.05,yaw:r()*6.28,s:1,th:[o[0],.1+r()*.6,o[2],r()],r:.4})}this.addFires(b,n,`enemy`);for(let e of b)this.enemyFires.push(new V(e.x,Q(e.x,e.z),e.z));this.addTents(Op(),s,x,!1);let S=[5913384,8016438,3877408,9400664,7232074],C=[0xb08d63,0xa2804f,0xc09c72],w=(e,t,n,i)=>{let a=[];for(let o=0;o<t;o++){let t=Math.floor(o/12),s=o%12,c=Math.cos(i),l=Math.sin(i),u=(s-5.5)*2.1,d=t*5.5,f=e.center[0]+n[0]+u*c+d*l,p=e.center[1]+n[1]-u*l+d*c;a.push({x:f,z:p,yaw:i+(r()-.5)*.3,s:.95+r()*.1,th:[Math.min(.9,.3+r()*.5),0,.15+r()*.7,r()],r:1})}return a},T=(e,t,n)=>{let i=[];for(let a=0;a<t*40&&i.length<t;a++){let t=r()*Math.PI*2,a=e.radius*(n+r()*(1.25-n)),o=e.center[0]+Math.cos(t)*a,s=e.center[1]+Math.sin(t)*a*.85;nf(o,s)>.05||this.enemyTents.some(e=>Math.hypot(e.x-o,e.z-s)<5)||i.some(e=>Math.hypot(e.x-o,e.z-s)<3.2)||i.push({x:o,z:s,yaw:r()*6.28,s:.9+r()*.2,th:[Math.min(.9,.2+r()*.6),0,.1+r()*.8,r()],r:1.2})}return i},E=[...w(Jd,Math.round(36*i),[40,-95],.3),...w(Yd,Math.round(24*i),[-60,-80],-.4)],D=[...T(Jd,Math.round(40*i),.85),...T(Yd,Math.round(48*i),.8)],ee=[...T(Jd,Math.round(10*i),1),...T(Yd,Math.round(12*i),1)];S.forEach((e,n)=>this.addAnimals(mp(e),E.filter((e,t)=>t%S.length===n),t.shadows)),C.forEach((e,n)=>{this.addAnimals(hp(e,!0),D.filter((e,t)=>t%C.length===n),t.shadows),this.addAnimals(hp(e,!1),ee.filter((e,t)=>t%C.length===n),t.shadows)});let O=new Hi(1,1),k=new pi(new Float32Array(b.length+this.enemyTents.length),1);O.setAttribute(`aKind`,k),this.geometries.push(O);let A=new xi(O,this.remainsMat,b.length+this.enemyTents.length),te=0;for(let e of b)this.m4.compose(this.v3.set(e.x,Q(e.x,e.z)+.03,e.z),this.q4.identity(),this.s3.set(3.4,1,3.4)),k.setX(te,1),A.setMatrixAt(te++,this.m4);for(let e of this.enemyTents)this.m4.compose(this.v3.set(e.x,Q(e.x,e.z)+.02,e.z),this.q4.setFromAxisAngle(this.up,e.yaw),this.s3.set(e.s*3.6,1,e.s*4.6)),k.setX(te,0),A.setMatrixAt(te++,this.m4);A.count=te,A.renderOrder=1,A.frustumCulled=!1,this.ash=A,this.meshes.push(A),this.object.add(A);let j=new Ri(1,1,1,12);this.geometries.push(j);let ne=(e,t,n,r)=>{let i=new li(j,this.proxyMat);return i.position.set(e,Q(e,t)+r/2,t),i.scale.set(n,r,n*.85),i.updateMatrixWorld(),this.object.add(i),i},M=new li(j,this.proxyMat);M.position.set(l.center[0],Q(l.center[0],l.center[1])+1.5,l.center[1]),M.scale.set(l.halfX,3,l.halfZ),M.updateMatrixWorld(),this.object.add(M),this.interactables.push({id:`believers-camp`,targets:[M],maxDistance:320,isAvailable:e=>e.camp>.4,anchor:e=>(e.set(l.center[0]+20,Q(l.center[0]+20,l.center[1])+5,l.center[1]),!0)},{id:`mount-sal`,targets:[ne(Md.center[0],Md.center[1],Md.rx*.8,Md.height*1.4)],maxDistance:900,isAvailable:()=>!0,anchor:e=>(e.set(Md.center[0],Q(Md.center[0],Md.center[1])+12,Md.center[1]),!0)},{id:`quraysh-camp`,targets:[ne(Jd.center[0],Jd.center[1],Jd.radius,5)],maxDistance:900,isAvailable:e=>e.camps>.3||e.remains>.3,anchor:e=>(e.set(Jd.center[0],Q(Jd.center[0],Jd.center[1])+9,Jd.center[1]),!0)},{id:`ghatafan-camp`,targets:[ne(Yd.center[0],Yd.center[1],Yd.radius,5)],maxDistance:900,isAvailable:e=>e.camps>.3||e.remains>.3,anchor:e=>(e.set(Yd.center[0],Q(Yd.center[0],Yd.center[1])+9,Yd.center[1]),!0)})}addTents(e,t,n,r){if(!n.length){e.dispose();return}let i=new pi(new Float32Array(n.length*4),4),a=new pi(new Float32Array(n.length),1),o=new xi(e,t,n.length);n.forEach((e,t)=>{this.m4.compose(this.v3.set(e.x,Q(e.x,e.z)-.03,e.z),this.q4.setFromAxisAngle(this.up,e.yaw),this.s3.setScalar(e.s)),o.setMatrixAt(t,this.m4),i.setXYZW(t,e.th[0],e.th[1],e.th[2],e.th[3]),a.setX(t,e.yaw)}),e.setAttribute(`aTent`,i),e.setAttribute(`aYaw`,a),o.instanceMatrix.needsUpdate=!0,o.computeBoundingSphere(),o.frustumCulled=!1,o.castShadow=r,o.receiveShadow=r,this.geometries.push(e),this.meshes.push(o),this.object.add(o)}addFires(e,t,n){if(!e.length)return;let r=new Hi(1,1),i=new Hi(1,1),a=new pi(new Float32Array(e.length*4),4),o=new pi(new Float32Array(e.length),1);e.forEach((e,t)=>{a.setXYZW(t,e.th[0],e.th[1],e.th[2],e.th[3]),o.setX(t,e.s)});for(let e of[r,i])e.setAttribute(`aFire`,a),e.setAttribute(`aSize`,o),this.geometries.push(e);let s={uLit:{value:0},uOut:{value:0},uStrike:{value:0},uGust:{value:0}},c=new $i({vertexShader:jp,fragmentShader:Mp,uniforms:{...s,uTime:t.uTime,uWind:t.uWind,uNight:t.uNight},transparent:!0,depthWrite:!1,blending:2}),l=new $i({vertexShader:Np,fragmentShader:Pp,uniforms:{uLit:s.uLit,uOut:s.uOut,uStrike:s.uStrike,uTime:t.uTime,uNight:t.uNight},transparent:!0,depthWrite:!1,blending:2}),u=new $i({vertexShader:Fp,fragmentShader:Ip,uniforms:{uLit:s.uLit,uOut:s.uOut,uStrike:s.uStrike,uTime:t.uTime,uNight:t.uNight},transparent:!0,depthWrite:!1,blending:2});this.fireMats.push({flame:c,glow:l,halo:u,side:n});let d=new xi(r,c,e.length),f=new xi(i,l,e.length),p=new xi(r,u,e.length);e.forEach((e,t)=>{let n=Q(e.x,e.z);this.m4.makeTranslation(e.x,n+.05,e.z),d.setMatrixAt(t,this.m4),f.setMatrixAt(t,this.m4),p.setMatrixAt(t,this.m4)});for(let e of[d,f,p])e.frustumCulled=!1,e.renderOrder=5,this.meshes.push(e),this.object.add(e);let m=new xi(new Ri(.62,.7,.14,9,1,!0),this.hearthMat,e.length);this.geometries.push(m.geometry),e.forEach((e,t)=>{this.m4.makeTranslation(e.x,Q(e.x,e.z)+.04,e.z),m.setMatrixAt(t,this.m4)}),this.meshes.push(m),this.object.add(m)}addAnimals(e,t,n){if(!t.length){e.dispose();return}let r=new xi(e,this.animalMat,t.length),i=[];t.forEach((e,t)=>{let n=new ln().compose(new V(e.x,Q(e.x,e.z),e.z),new zt().setFromAxisAngle(this.up,e.yaw),new V().setScalar(e.s));i.push(n),r.setMatrixAt(t,n)}),r.frustumCulled=!1,r.castShadow=n,r.receiveShadow=n,this.geometries.push(e),this.meshes.push(r),this.animals.push({mesh:r,list:t,base:i}),this.object.add(r)}blocked(e,t,n,r){if(r.camp>.5&&t>-30&&t<110){for(let i of this.ownTents)if(r.camp>i.th[0]+.1&&(e-i.x)**2+(t-i.z)**2<(i.r+n)**2)return!0}if(r.camps>.2&&t<-380){for(let i of this.enemyTents)if(r.camps>i.th[0]+.12&&r.withdraw<i.th[2]&&r.collapse<i.th[1]&&(e-i.x)**2+(t-i.z)**2<(i.r+n)**2)return!0}return!1}update(e){let t=e.env,n=t.wind;for(let{u:e,side:r}of this.tentMats)r===`own`?(e.uPitch.value=t.camp,e.uFall.value=0,e.uStrike.value=0,e.uGust.value=n*.3):(e.uPitch.value=t.camps,e.uFall.value=t.collapse,e.uStrike.value=t.withdraw,e.uGust.value=n);for(let{flame:e,glow:r,halo:i,side:a}of this.fireMats){let o=a===`enemy`?t.fires*J(.1,.4,t.camps):a===`own`?t.fires*t.camp:t.fires*t.guards;for(let n of[e,r,i])n.uniforms.uLit.value=o,n.uniforms.uOut.value=a===`enemy`?t.fireOut:0,n.uniforms.uStrike.value=a===`enemy`?t.withdraw:0;e.uniforms.uGust.value=a===`enemy`?n:n*.3}let r=e.time;for(let e of this.animals)e.list.forEach((i,a)=>{if(!(t.camps>i.th[0]&&t.withdraw<i.th[2]))this.m4.makeScale(0,0,0),e.mesh.setMatrixAt(a,this.m4);else if(n>.05){let t=Math.sin(r*(2.5+i.th[3]*2)+i.th[3]*40)*.25*n;this.m4.copy(e.base[a]).multiply(this.rotY.makeRotationY(t)),e.mesh.setMatrixAt(a,this.m4)}else e.mesh.setMatrixAt(a,e.base[a])}),e.mesh.instanceMatrix.needsUpdate=!0;this.remainsMat.uniforms.uOpacity.value=t.remains,this.ash&&(this.ash.visible=t.remains>.01)}dispose(){for(let e of this.geometries)e.dispose();for(let e of this.meshes)e.dispose();for(let{mat:e}of this.tentMats)e.dispose();for(let{flame:e,glow:t,halo:n}of this.fireMats)e.dispose(),t.dispose(),n.dispose();this.animalMat.dispose(),this.hearthMat.dispose(),this.remainsMat.dispose(),this.proxyMat.dispose(),this.object.clear()}},Vp=(e,t,n)=>`${Math.round(e*1e4)},${Math.round(t*1e4)},${Math.round(n*1e4)}`;function Hp(e,t){let n=e.getAttribute(`position`),r=new Map,i=new Float32Array(n.count);for(let e=0;e<n.count;e++){let a=Vp(n.getX(e),n.getY(e),n.getZ(e)),o=r.get(a);o===void 0&&(o=t(),r.set(a,o)),i[e]=o}return e=>i[e]}function Up(e){e.computeVertexNormals();let t=e.getAttribute(`position`),n=e.getAttribute(`normal`),r=new Map,i=[];for(let e=0;e<t.count;e++){let a=Vp(t.getX(e),t.getY(e),t.getZ(e));i.push(a);let o=r.get(a);o?(o[0]+=n.getX(e),o[1]+=n.getY(e),o[2]+=n.getZ(e)):r.set(a,[n.getX(e),n.getY(e),n.getZ(e)])}for(let e=0;e<t.count;e++){let[t,a,o]=r.get(i[e]),s=Math.hypot(t,a,o);s>.2&&n.setXYZ(e,t/s,a/s,o/s)}return e}var Wp=`
#ifdef USE_INSTANCING
vec2 btBase = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
#else
vec2 btBase = vec2(0.0);
#endif
float btH = max(transformed.y, 0.0);
float btK = btH * btH * SWAY_STIFF;
float btPh = uTime * (1.3 + uStorm * 2.2) + btBase.x * 0.07 + btBase.y * 0.05;
float btG = length(uWind);
transformed.x += btK * (0.6 * uWind.x + (0.25 + uStorm * 0.35) * sin(btPh) * btG);
transformed.z += btK * (0.6 * uWind.y + (0.25 + uStorm * 0.35) * cos(btPh * 0.8) * btG);
`;function Gp(e,t,n,r,i,a,o,s){let c=[],l=new V(Math.sin(r),0,Math.cos(r)),u=new V(Math.cos(r),0,-Math.sin(r)),d=[];for(let e=0;e<=5;e++){let r=e/5,s=i-n*r*r;d.push(new V(o,a,0).addScaledVector(l,Math.cos(s)*t*r).add(new V(0,Math.sin(s)*t*r,0)))}for(let e=0;e<5;e++){let t=e/5,n=(e+1)/5,r=.55*Math.sin(Math.PI*Math.min(1,t*1.1+.08)),i=.55*Math.sin(Math.PI*Math.min(1,n*1.1+.08)),a=d[e],o=d[e+1];for(let e of[-1,1]){let t=a.clone().addScaledVector(u,e*r).add(new V(0,r*.25,0)),n=o.clone().addScaledVector(u,e*i).add(new V(0,i*.25,0));c.push(a.x,a.y,a.z,t.x,t.y,t.z,o.x,o.y,o.z),c.push(o.x,o.y,o.z,t.x,t.y,t.z,n.x,n.y,n.z)}}let f=new zr;f.setAttribute(`position`,new W(new Float32Array(c),3)),f.computeVertexNormals(),e.add(f,s)}function Kp(e){let t=Fu(e),n=new $f,r=7+t()*3,i=0,a=.03+t()*.05;for(let e=0;e<7;e++){let o=(e+.5)*(r/7),s=.22-e/7*.05;i+=r/7*a*(e/7),n.cylinder(i,o,0,s*.96,s,r/7+.02,6,ep(e%2?7232068:6114105,.95+t()*.1),0,0,0,!0)}let o=[5993268,6848318,5269294];for(let e=0;e<12;e++){let a=e/12*Math.PI*2+t()*.3;Gp(n,3.3+t()*.8,1.3+t()*.7,a,.45+t()*.55,r+.1,i,ep(o[e%3],.9+t()*.2))}for(let e=0;e<3;e++)Gp(n,2.6,.6,t()*6.28,-1-t()*.3,r-.2,i,ep(9071941,.9+t()*.2));return n.cylinder(i,r+.05,0,.24,.2,.45,6,7035450),n.build()}function qp(e){let t=Fu(e),n=new $f;n.cylinder(.15,4,0,.17,.22,8,5,ep(6508605),0,0,-.035,!0);let r=[5993268,6848318,5269294];for(let e=0;e<7;e++)Jp(n,3.6,1.5,e/7*Math.PI*2+t()*.4,.55+t()*.4,8,.3,ep(r[e%3],.9+t()*.2));return n.build()}function Jp(e,t,n,r,i,a,o,s){let c=[],l=new V(Math.sin(r),0,Math.cos(r)),u=new V(Math.cos(r),0,-Math.sin(r)),d=[];for(let e=0;e<=3;e++){let r=e/3,s=i-n*r*r;d.push(new V(o,a,0).addScaledVector(l,Math.cos(s)*t*r).add(new V(0,Math.sin(s)*t*r,0)))}for(let e=0;e<3;e++){let t=.6*Math.sin(Math.PI*Math.min(1,e/3*1.1+.1)),n=.6*Math.sin(Math.PI*Math.min(1,(e+1)/3*1.1+.1)),r=d[e],i=d[e+1],a=r.clone().addScaledVector(u,t),o=i.clone().addScaledVector(u,n),s=r.clone().addScaledVector(u,-t),l=i.clone().addScaledVector(u,-n);c.push(s.x,s.y,s.z,a.x,a.y,a.z,l.x,l.y,l.z,l.x,l.y,l.z,a.x,a.y,a.z,o.x,o.y,o.z)}let f=new zr;f.setAttribute(`position`,new W(new Float32Array(c),3)),f.computeVertexNormals(),e.add(f,s)}function Yp(e){let t=Fu(e),n=new $f,r=5193004;n.cylinder(0,.9,0,.13,.19,1.8,6,r);for(let e=0;e<3;e++){let i=e/3*Math.PI*2+t();n.cylinder(Math.cos(i)*.5,2.2,Math.sin(i)*.5,.06,.1,1.4,5,r,i,0,.55)}for(let e=0;e<7;e++){let r=t()*6.28,i=Math.sqrt(t())*1.8,a=new Bi(1,1),o=a.getAttribute(`position`),s=Hp(a,t);for(let e=0;e<o.count;e++){let t=.8+s(e)*.4;o.setXYZ(e,o.getX(e)*t,o.getY(e)*t,o.getZ(e)*t)}Up(a),a.scale(1+t()*.6,.36+t()*.2,.9+t()*.6),a.translate(Math.cos(r)*i,2.75+t()*.5-i*.08,Math.sin(r)*i),n.add(a,ep([6252598,6910268,5660464][e%3],.85+t()*.3))}return n.build()}function Xp(e){let t=Fu(e),n=new $f;for(let e=0;e<6;e++){let r=new Bi(.22+t()*.16,1),i=r.getAttribute(`position`),a=Hp(r,t);for(let e=0;e<i.count;e++){let t=.75+a(e)*.5;i.setXYZ(e,i.getX(e)*t,i.getY(e)*t*.7,i.getZ(e)*t)}Up(r);let o=e/6*Math.PI*2+t(),s=.15+t()*.35;r.translate(Math.cos(o)*s,.18+t()*.28,Math.sin(o)*s),n.add(r,ep([9210462,8027216,0x9a9268,8685391][e%4],.9+t()*.3))}return n.build()}function Zp(e,t,n){let r=Fu(e),i=new $f;for(let e=0;e<6;e++){let e=r()*6.28;i.cylinder(Math.cos(e)*.08,t/2,Math.sin(e)*.08,.004,.03,t*(.7+r()*.5),3,ep(n,.85+r()*.3),e,(r()-.5)*.5,(r()-.5)*.5,!0)}return i.build()}function Qp(e,t=1){let n=new Bi(1,t);n.deleteAttribute(`uv`);let r=n.getAttribute(`position`);for(let t=0;t<r.count;t++){let n=.78+.38*xd.noise(r.getX(t)*1.6+e,r.getZ(t)*1.6+r.getY(t)*1.2);r.setXYZ(t,r.getX(t)*n,r.getY(t)*n*.62,r.getZ(t)*n)}return Up(n),n.setAttribute(`color`,new W(new Float32Array(r.count*3).fill(.95),3)),n}var $p=class{constructor(e){q(this,`object`,new Ln),q(this,`obstacles`,[]),q(this,`plantMat`,void 0),q(this,`stiffMat`,void 0),q(this,`rockMat`,void 0),q(this,`geometries`,[]),q(this,`meshes`,[]),q(this,`palms`,[]),q(this,`palmMatrices`,[]),q(this,`palmNear`,[]),q(this,`palmFar`,void 0),q(this,`nearRadius`,220),q(this,`lodAt`,new V(1e9,0,0)),this.object.name=`vegetation`;let t=e.quality,n=e.uniforms,r=e=>{let t=new ta({vertexColors:!0,roughness:.85,metalness:0,side:2});return Tf(t,{uniforms:n,key:`bt-plant-${e}`,functions:``,albedo:`thAlbedo = vec3(0.9 + 0.18 * bt_vnoise(vThWorld * 1.7));`,bumpScale:0,detailOctaves:1,vertexHeader:`#define SWAY_STIFF ${e.toFixed(4)}`,vertexBody:Wp,dustAmount:.55}),t};this.plantMat=r(.0032),this.stiffMat=r(.011),this.rockMat=new ta({vertexColors:!0,roughness:.93,metalness:0}),Tf(this.rockMat,{uniforms:n,key:`bt-basalt`,functions:bf,albedo:`float hh; thAlbedo = bt_basalt(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.9,detailOctaves:t.detailOctaves,dustAmount:.35});let i=Fu(2027),a=t.vegetationDensity,o=[],s=new Map,c=(e,t,n)=>{let r=Math.floor(e/8),i=Math.floor(t/8);for(let a=-1;a<=1;a++)for(let o=-1;o<=1;o++)for(let c of s.get((r+a)*1e4+i+o)??[])if((c.x-e)**2+(c.z-t)**2<n*n)return!0;return!1},l=(e,t)=>{let n={x:e,z:t,s:.8+i()*.5,yaw:i()*6.28};o.push(n);let r=Math.floor(e/8)*1e4+Math.floor(t/8),a=s.get(r);a?a.push(n):s.set(r,[n])},u=Math.round(1700*a);for(let e=0;e<400&&o.length<u;e++){let e=Gd[Math.floor(i()*Gd.length)],t=i()*Math.PI*2,n=Math.sqrt(i()),r=e.c[0]+Math.cos(t)*n*e.rx,a=e.c[1]+Math.sin(t)*n*e.rz;if(Nf(r,a)<.5)continue;let o=26+i()*30,s=22+i()*26,u=(i()-.5)*.5,d=Math.cos(u),f=Math.sin(u),p=5.6+i()*1.2;for(let e=-o/2;e<=o/2;e+=p)for(let t=-s/2;t<=s/2;t+=p){if(i()<.12)continue;let n=e+(i()-.5)*1.6,o=t+(i()-.5)*1.6,s=r+n*d+o*f,u=a-n*f+o*d;this.clear(s,u,2.5)&&!c(s,u,4.4)&&l(s,u)}}for(let e=0;e<3e3&&o.length<u+60;e++){let e=Ud[Math.floor(i()*Ud.length)],t=i()*Math.PI*2,n=e.x+Math.cos(t)*(Math.max(e.halfX,e.halfZ)+6+i()*6),r=e.z+Math.sin(t)*(Math.max(e.halfX,e.halfZ)+6+i()*6);this.clear(n,r,2)&&!c(n,r,6)&&l(n,r)}this.palms=o;let d=[Kp(1),Kp(2),Kp(3)],f=qp(9);this.geometries.push(...d,f),this.palmNear=d.map(e=>{let n=new xi(e,this.plantMat,Math.max(1,o.length));return n.count=0,n.castShadow=t.level===`high`,n.receiveShadow=!0,n.frustumCulled=!1,this.meshes.push(n),this.object.add(n),n}),this.palmFar=new xi(f,this.plantMat,Math.max(1,o.length)),this.palmFar.count=0,this.palmFar.receiveShadow=!0,this.palmFar.frustumCulled=!1,this.meshes.push(this.palmFar),this.object.add(this.palmFar),this.palmMatrices=o.map(e=>new ln().compose(new V(e.x,Q(e.x,e.z)-.1,e.z),new zt().setFromAxisAngle(new V(0,1,0),e.yaw),new V(e.s,e.s,e.s))),this.nearRadius=t.level===`low`?140:t.level===`medium`?220:320;for(let e of o)this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:.28*e.s+.05});let p=[];for(let e=0;e<2e3&&p.length<Math.round(70*a)+10;e++){let e=(i()*2-1)*1050,t=-1e3+i()*1300;!this.clear(e,t,6)||nf(e,t)>.3||p.some(n=>(n.x-e)**2+(n.z-t)**2<900)||p.push({x:e,z:t,s:.8+i()*.5,yaw:i()*6.28})}let m=[Yp(11),Yp(12)];this.geometries.push(...m),m.forEach((e,n)=>{let r=p.filter((e,t)=>t%2===n);this.addInstances(e,this.stiffMat,r,(e,t)=>t.compose(new V(e.x,Q(e.x,e.z)-.05,e.z),new zt().setFromAxisAngle(new V(0,1,0),e.yaw),new V(e.s,e.s,e.s)),t.shadows)});for(let e of p)this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:.22*e.s});let h=[];for(let e=0;e<9e3&&h.length<Math.round(700*a)+60;e++){let e=(i()*2-1)*1100,t=-1100+i()*1500;Math.hypot(e,t)>Dd.playRadius+80||this.clear(e,t,1.4)&&h.push({x:e,z:t,s:.55+i()*.8,yaw:i()*6.28})}let g=Xp(21);this.geometries.push(g),this.addInstances(g,this.stiffMat,h,(e,t)=>t.compose(new V(e.x,Q(e.x,e.z)-.1,e.z),new zt().setFromAxisAngle(new V(0,1,0),e.yaw),new V(e.s,e.s*.85,e.s)),!1);let _=[];for(let e=0;e<12e3&&_.length<Math.round(800*a);e++){let e=Gd[Math.floor(i()*Gd.length)],t=i()*6.28,n=Math.sqrt(i())*1.1,r=e.c[0]+Math.cos(t)*n*e.rx,a=e.c[1]+Math.sin(t)*n*e.rz;this.clear(r,a,.6)&&_.push({x:r,z:a,s:.7+i()*.7,yaw:i()*6.28})}let v=Zp(32,.55,9079372);this.geometries.push(v),this.addInstances(v,this.plantMat,_,(e,t)=>t.compose(new V(e.x,Q(e.x,e.z)-.02,e.z),new zt().setFromAxisAngle(new V(0,1,0),e.yaw),new V(e.s,e.s,e.s)),!1);let y=[];for(let e=0;e<3e4&&y.length<Math.round(1500*a)+200;e++){let e=(i()*2-1)*1150,t=-700+i()*1900;if(Math.hypot(e,t)>Dd.terrainRadius-40)continue;let n=nf(e,t),r=1-Math.min(1,Math.max(0,(rf(e,t)-.6)/.6)),a=Math.max(n,r*.6);i()>a||this.clear(e,t,1.5,!0)&&y.push({x:e,z:t,s:.3+i()*i()*2.4,yaw:i()*6.28})}let b=[Qp(3),Qp(17),Qp(5,0),Qp(23,0)];this.geometries.push(...b),b.forEach((e,n)=>{let r=y.filter((e,t)=>(n<2?e.s>=.9:e.s<.9)&&t%2==n%2);this.addInstances(e,this.rockMat,r,(e,t)=>t.compose(new V(e.x,Q(e.x,e.z)+e.s*.12,e.z),new zt().setFromAxisAngle(new V(.3,1,.2).normalize(),e.yaw),new V(e.s,e.s,e.s)),t.shadows)});for(let e of y)e.s>.7&&this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:e.s*.8})}clear(e,t,n,r=!1){if(Math.hypot(e,t)>Dd.terrainRadius)return!1;if(e>Z.x0-10&&e<Z.x1+10){let r=lf(e,t);if(r>-28-n&&r<34+n)return!1}if(!r&&nf(e,t)>.4||!r&&rf(e,t)<1.05||Math.abs(e-Bd.center[0])<Bd.halfX+6+n&&Math.abs(t-Bd.center[1])<Bd.halfZ+6+n)return!1;for(let r of Ud)if(Math.hypot(e-r.x,t-r.z)<Math.max(r.halfX,r.halfZ)*1.45+(r.yard?9:2)+n)return!1;for(let r of Vd)if(Math.hypot(e-r.x,t-r.z)<r.size*1.6+4+n)return!1;let i=Kd;if(Math.hypot(e-i.center[0],t-i.center[1])<Math.max(i.halfX,i.halfZ)*1.25+n)return!1;for(let r of Hd)for(let i=0;i<r.length-1;i++)if(Iu(e,t,r[i][0],r[i][1],r[i+1][0],r[i+1][1])<2.4+n)return!1;let a=qd;if(Math.abs(e-a.center[0])<a.halfX+10+n&&Math.abs(t-a.center[1])<a.halfZ+12+n)return!1;for(let r of[Jd,Yd])if(Math.hypot(e-r.center[0],t-r.center[1])<r.radius*1.3+n)return!1;return!(Math.hypot(e-Md.center[0],t-(Md.center[1]-Md.rz))<8+n)}addInstances(e,t,n,r,i){if(!n.length)return;let a=new xi(e,t,n.length),o=new ln;n.forEach((e,t)=>{r(e,o),a.setMatrixAt(t,o)}),a.instanceMatrix.needsUpdate=!0,a.computeBoundingSphere(),a.castShadow=i,a.receiveShadow=!0,this.meshes.push(a),this.object.add(a)}update(e){let t=e.camera.position;if(this.lodAt.distanceToSquared(t)<225)return;this.lodAt.copy(t);let n=this.nearRadius*this.nearRadius,r=[0,0,0],i=0;this.palms.forEach((e,a)=>{if((e.x-t.x)**2+(e.z-t.z)**2<n){let e=a%3;this.palmNear[e].setMatrixAt(r[e]++,this.palmMatrices[a])}else this.palmFar.setMatrixAt(i++,this.palmMatrices[a])}),this.palmNear.forEach((e,t)=>{e.count=r[t],e.instanceMatrix.needsUpdate=!0}),this.palmFar.count=i,this.palmFar.instanceMatrix.needsUpdate=!0}dispose(){for(let e of this.geometries)e.dispose();for(let e of this.meshes)e.dispose();this.plantMat.dispose(),this.stiffMat.dispose(),this.rockMat.dispose(),this.object.clear()}},em=[0xd5c9b2,0xb7a68a,9403234,7167050,0xa89a80,0xc4b496,8350549],tm=[5913136,3879988,7023650,3093312,8021072,4866102,6048316],nm=class{constructor(e,t,n,r){q(this,`capacity`,void 0),q(this,`mesh`,void 0),q(this,`fade`,void 0),q(this,`n`,0),this.capacity=n,this.fade=new pi(new Float32Array(n),1),this.fade.setUsage(et),e.setAttribute(`aFade`,this.fade),this.mesh=new xi(e,t,n),this.mesh.instanceMatrix.setUsage(et),this.mesh.frustumCulled=!1,this.mesh.castShadow=r,this.mesh.receiveShadow=r,this.mesh.count=0}begin(){this.n=0}push(e,t,n){if(this.n>=this.capacity||t<.02)return-1;let r=this.n++;return this.mesh.setMatrixAt(r,e),this.fade.setX(r,t),n&&this.mesh.setColorAt(r,n),r}end(){this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0,this.fade.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0)}},rm=new V(0,1,0),im=new ln,am=new ln,om=new zt,sm=new zt,cm=new V,lm=new V,um=new V(1,0,0),dm=class{constructor(e){q(this,`object`,new Ln),q(this,`interactables`,[]),q(this,`geometries`,[]),q(this,`mat`,void 0),q(this,`plainMat`,void 0),q(this,`proxyMat`,new Zr({visible:!1})),q(this,`stand`,void 0),q(this,`bent`,void 0),q(this,`baskets`,void 0),q(this,`tools`,void 0),q(this,`horses`,void 0),q(this,`camels`,void 0),q(this,`horseRiders`,void 0),q(this,`camelRiders`,void 0),q(this,`proxy`,void 0),q(this,`proxyN`,0),q(this,`opts`,void 0),q(this,`town`,[]),q(this,`diggers`,[]),q(this,`guards`,[]),q(this,`campers`,[]),q(this,`leavers`,[]),q(this,`enemies`,[]),q(this,`marchers`,[]),q(this,`probers`,[]),q(this,`clansAnchor`,new V),q(this,`clansVisible`,!1),q(this,`leaveAnchor`,new V),q(this,`leaveVisible`,!1),q(this,`xz`,[0,0]),this.object.name=`people`,this.opts=e;let t=e.quality,n=t.crowdDensity,r=Fu(31337),i=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aFade;
varying float vFade;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vFade = aFade;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vFade;`).replace(`#include <clipping_planes_fragment>`,`#include <clipping_planes_fragment>
float btD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (btD > vFade) discard;`)};this.mat=new ta({vertexColors:!0,roughness:.92,metalness:0}),this.mat.customProgramCacheKey=()=>`bt-person`,this.mat.onBeforeCompile=i,this.plainMat=new ta({vertexColors:!0,roughness:.9,metalness:0}),this.plainMat.customProgramCacheKey=()=>`bt-person-vc`,this.plainMat.onBeforeCompile=i;let a=t.shadows,o=e=>(this.geometries.push(e),e);this.stand=new nm(o(_p(0,t.level===`low`)),this.mat,420,a),this.bent=new nm(o(_p(.75,t.level===`low`)),this.mat,200,a),this.baskets=new nm(o(vp()),this.plainMat,200,!1),this.tools=new nm(o(yp()),this.plainMat,200,!1),this.horses=new nm(o(mp(0xffffff)),this.plainMat,120,a),this.camels=new nm(o(hp(0xffffff,!1)),this.plainMat,80,a),this.horseRiders=new nm(o(gp(1.55,0xffffff)),this.plainMat,120,a),this.camelRiders=new nm(o(gp(2.25,0xffffff,-.25)),this.plainMat,80,a);for(let e of[this.stand,this.bent,this.baskets,this.tools,this.horses,this.camels,this.horseRiders,this.camelRiders])this.object.add(e.mesh);let s=new U(1,1,1);for(let e of[this.stand,this.bent,this.horses,this.camels,this.horseRiders,this.camelRiders])for(let t=0;t<e.capacity;t++)e.mesh.setColorAt(t,s);let c=e=>({seed:r(),color:new U().setHex(e[Math.floor(r()*e.length)]).multiplyScalar(.88+r()*.2),scale:.93+r()*.12});for(let t=0;t<Math.round(46*n);t++){let t=Ud[Math.floor(r()*Ud.length)],n=r()*Math.PI*2,i=Math.max(t.halfX,t.halfZ)+2.5+r()*6,a=0,o=1/0;e.fortDoors.forEach((e,n)=>{let r=Math.hypot(e.x-t.x,e.z-t.z);r<o&&(o=r,a=n)}),this.town.push({...c(em),home:[t.x+Math.cos(n)*i,t.z+Math.sin(n)*i],fort:a,th:r()})}let l=Math.round(150*n);for(let e=0;e<l;e++){let t=Z.x0+35+(e+r()*.8)/l*(Z.x1-Z.x0-70),n=e%3==2;this.diggers.push({...c(em),x:t,d:n?0:(r()*2-1)*1.6,carrier:n})}let u=Math.round(44*n);for(let e=0;e<u;e++){let t=Z.x0+30+(e+.5+(r()-.5)*.4)/u*(Z.x1-Z.x0-60);this.guards.push({...c(em),x:t,fire:-1})}for(let e=0;e<Math.round(38*n);e++){let e=qd.center[0]+(r()*2-1)*qd.halfX*.95,t=qd.center[1]+(r()*2-1)*qd.halfZ*.8;this.campers.push({...c(em),x:e,z:t})}for(let e=0;e<7;e++)this.leavers.push(c(em));let d=Math.round(110*n);for(let t=0;t<d;t++)this.enemies.push({...c(tm),fire:t%Math.max(1,e.enemyFires.length),ang:r()*Math.PI*2,th:r()*.8});let f=Math.round(120*n);for(let e=0;e<f;e++){let t=r(),n=t<.3?0:t<.55?1:2;this.marchers.push({...c(tm),kind:n,ghatafan:e%2==1,phase:r(),lane:(r()*2-1)*4})}for(let e=0;e<8;e++)this.probers.push(c(tm));let p=new Li(.9,2.2,.9);p.translate(0,1.1,0),this.geometries.push(p),this.proxy=new xi(p,this.proxyMat,160),this.proxy.instanceMatrix.setUsage(et),this.proxy.frustumCulled=!1,this.object.add(this.proxy),this.interactables.push({id:`the-clans`,targets:[this.proxy],maxDistance:700,isAvailable:e=>e.approach>.02&&e.approach<.98||e.withdraw>.02&&e.withdraw<.98||e.probe>.2,anchor:e=>this.clansVisible?(e.copy(this.clansAnchor),!0):!1},{id:`turning-back`,targets:[this.proxy],maxDistance:300,isAvailable:e=>e.leave>.02&&e.leave<.98,anchor:e=>this.leaveVisible?(e.copy(this.leaveAnchor),!0):!1})}snap(){}place(e,t,n,r,i,a,o,s,c=0,l=0){om.setFromAxisAngle(rm,i),c!==0&&om.multiply(sm.setFromAxisAngle(um,c)),im.compose(cm.set(t,n+l,r),om,lm.setScalar(a)),e.push(im,o,s)}proxyAt(e,t,n){this.proxyN>=160||(im.makeTranslation(e,t,n),this.proxy.setMatrixAt(this.proxyN++,im))}update(e){let t=e.env,n=e.time;for(let e of[this.stand,this.bent,this.baskets,this.tools,this.horses,this.camels,this.horseRiders,this.camelRiders])e.begin();this.proxyN=0;let r=J(3,-7,t.sunElevation);this.updateTown(t,n,r),this.updateDiggers(t,n),this.updateGuardsAndCamp(t,n,r),this.updateLeavers(t),this.updateEnemies(t,n,r),this.updateColumns(t,n),this.updateProbe(t,n),this.updateLookouts(t,n);for(let e of[this.stand,this.bent,this.baskets,this.tools,this.horses,this.camels,this.horseRiders,this.camelRiders])e.end();this.proxy.count=this.proxyN,this.proxy.instanceMatrix.needsUpdate=!0,this.proxy.computeBoundingSphere()}updateTown(e,t,n){let r=this.opts.fortDoors;for(let i of this.town){if(e.life<i.th*.9+.05)continue;let a=i.seed*100+t*.05,o=i.home[0]+Math.sin(a)*3,s=i.home[1]+Math.cos(a*.8)*3,c=1-n*(i.seed<.85?1:.2),l=J(i.th*.5,i.th*.5+.35,e.shelter);if(l>0&&r.length){let e=r[i.fort];o+=(e.x-o)*l,s+=(e.z-s)*l,c*=1-J(.85,1,l)}let u=Math.cos(a)*3,d=-Math.sin(a*.8)*3*.8,f=l>.02&&l<.98?Math.atan2(r[i.fort].x-o,r[i.fort].z-s):Math.atan2(u,d),p=Math.abs(Math.sin(t*7+i.seed*20))*.04;this.place(this.stand,o,Q(o,s),s,f,i.scale,c,i.color,0,p)}}updateDiggers(e,t){let n=e.diggers;if(!(n<.02))for(let r of this.diggers){let i=kd(r.x),a=1/Math.sqrt(1+i*i),o=Math.sin(t*.15+r.seed*30)*1.5,s=r.x+o;if(r.carrier){let o=(t*.11+r.seed)%1,c=o<.5?o*2:2-o*2,l=Z.rim+.6+c*4.2,u=s-i*a*l,d=Od(s)+a*l,f=_f(u,d,e.dig),p=Math.atan2(-i*a,a)+(o<.5?0:Math.PI),m=Math.abs(Math.sin(t*7.5+r.seed*9))*.05;this.place(this.stand,u,f,d,p,r.scale,n,r.color,0,m),om.setFromAxisAngle(rm,p),im.compose(cm.set(u+Math.cos(p)*.18,f+m+1.5*r.scale,d-Math.sin(p)*.18),om,lm.set(.9,.9,.9)),this.baskets.push(im,n);continue}let c=s-i*a*r.d,l=Od(s)+a*r.d,u=_f(c,l,e.dig),d=Math.atan2(-i*a,a)+(r.seed<.5?Math.PI:0)+(r.seed-.5)*.6,f=Math.sin(t*(3.2+r.seed)+r.seed*50),p=.08+f*.12;this.place(this.bent,c,u,l,d,r.scale,n,r.color,p),om.setFromAxisAngle(rm,d).multiply(sm.setFromAxisAngle(um,1+f*.55)),am.compose(cm.set(c+Math.sin(d)*.55,u+.85,l+Math.cos(d)*.55),om,lm.setScalar(1)),this.tools.push(am,n),r.seed<.5&&(im.compose(cm.set(c-Math.cos(d)*.7,u,l+Math.sin(d)*.7),om.setFromAxisAngle(rm,r.seed*10),lm.setScalar(1)),this.baskets.push(im,n))}}updateGuardsAndCamp(e,t,n){if(e.guards>.02)for(let r of this.guards){let i=kd(r.x),a=1/Math.sqrt(1+i*i),o=n>.5&&r.seed<.45,s=o?Z.bankOut+3+r.seed*2:Z.bankIn+2.2+r.seed*1.5,c=r.x+Math.sin(t*.05+r.seed*20)*1.2-i*a*s,l=Od(r.x)+a*s,u=_f(c,l,e.dig),d=Math.PI+Math.atan2(-i*a,a)+Math.sin(t*.21+r.seed*11)*.5;this.place(this.stand,c,u-(o?.55:0),l,d,r.scale*(o?.75:1),e.guards,r.color)}if(e.camp>.05){let r=Math.round(this.campers.length*e.camp);for(let e=0;e<r;e++){let r=this.campers[e],i=r.x+Math.sin(t*.04+r.seed*40)*2.5,a=r.z+Math.cos(t*.035+r.seed*25)*1.5;if(a<Od(i)+Z.bankOut+2)continue;let o=Math.atan2(Math.cos(t*.04+r.seed*40),-Math.sin(t*.035+r.seed*25)),s=n>.5&&r.seed<.6;this.place(this.stand,i,Q(i,a)-(s?.55:0),a,o,r.scale*(s?.75:1),1,r.color)}}}updateLeavers(e){this.leaveVisible=!1;let t=e.leave;if(t<=.005||t>=.995)return;let n=$d.length,r=0,i=0,a=0;this.leavers.forEach((e,o)=>{let s=Math.max(0,t*n-Math.floor(o/2)*2.4-o%2*.6),c=$d.at(s,this.xz),l=(o%2==0?1:-1)*.6,u=this.xz[0]+Math.cos(c)*l,d=this.xz[1]-Math.sin(c)*l,f=J(0,.04,t)*(1-J(.9,.99,t)),p=Q(u,d),m=Math.abs(Math.sin(t*900+o))*.05;this.place(this.stand,u,p,d,c,e.scale,f,e.color,0,m),this.proxyAt(u,p,d),r+=u,i+=d,a++}),a&&(this.leaveAnchor.set(r/a,Q(r/a,i/a)+3.4,i/a),this.leaveVisible=!0)}updateEnemies(e,t,n){let r=this.opts.enemyFires;if(!(e.camps<.05||!r.length))for(let i of this.enemies){if(e.camps<i.th+.1)continue;let a=J(i.th*.9,i.th*.9+.1,e.withdraw);if(a>=1)continue;let o=r[i.fire],s=3+i.seed*4*(1-e.wind*.5),c=i.ang+Math.sin(t*.03+i.seed*9)*.3,l=o.x+Math.cos(c)*s,u=o.z+Math.sin(c)*s,d=Math.atan2(o.x-l,o.z-u),f=e.wind>.3?-Math.PI/2+(i.seed-.5)*.6:d,p=n>.5&&e.wind<.4&&i.seed<.6,m=e.wind>.5?.25:0;this.place(this.stand,l,Q(l,u)-(p?.55:m),u,f,i.scale*(p?.75:1),1-a,i.color)}}updateColumns(e,t){this.clansVisible=!1;let n=e.approach>.005&&e.approach<.995,r=e.withdraw>.005&&e.withdraw<.995;if(!n&&!r)return;let i=n?e.approach:e.withdraw,a=Math.sin(Math.PI*i),o=0,s=0,c=0;this.marchers.forEach((e,r)=>{if(e.seed>a*1.1)return;let i=e.ghatafan?Zd:Xd,l=i.length,u=e.kind===2?1.4:e.kind===0?2.6:1.9,d=((e.phase+t*u/520)%1+1)%1,f=n?l-520+d*520:l-d*520,p=i.at(f,this.xz);n||(p+=Math.PI);let m=this.xz[0]+Math.cos(p)*e.lane,h=this.xz[1]-Math.sin(p)*e.lane,g=J(0,.08,d)*(1-J(.9,1,d)),_=Q(m,h),v=t*(e.kind===2?7:5.5)+e.seed*30,y=Math.abs(Math.sin(v))*(e.kind===2?.05:.08);if(e.kind===2)this.place(this.stand,m,_,h,p,e.scale,g,e.color,0,y);else{let t=e.kind===0?this.horses:this.camels,n=e.kind===0?this.horseRiders:this.camelRiders,i=e.kind===0?void 0:pm;this.place(t,m,_,h,p,1,g,i??fm[r%fm.length],0,y*.5),this.place(n,m,_,h,p,1,g,e.color,0,y)}r%3==0&&this.proxyAt(m,_,h),g>.5&&r%4==0&&(o+=m,s+=h,c++)}),c&&(this.clansAnchor.set(o/c,Q(o/c,s/c)+5,s/c),this.clansVisible=!0)}updateProbe(e,t){if(e.probe<.02)return;let n=Qd.x1-Qd.x0;this.probers.forEach((r,i)=>{let a=.5+.5*Math.sin(t*.012*(i<4?1:-1.1)+(i<4?0:2.1)+i%4*.004),o=Qd.x0+a*n+i%4*3.5,s=kd(o),c=1/Math.sqrt(1+s*s),l=Qd.offset-i%2*3,u=o-s*c*l,d=Od(o)+c*l,f=Math.cos(t*.012*(i<4?1:-1.1)+(i<4?0:2.1)),p=Math.atan2(1,s)+(f*(i<4?1:-1)<0?Math.PI:0),m=Q(u,d),h=Math.abs(Math.sin(t*5.5+i))*.07;this.place(this.horses,u,m,d,p,1,e.probe,fm[i%fm.length],0,h*.5),this.place(this.horseRiders,u,m,d,p,1,e.probe,r.color,0,h),this.proxyAt(u,m,d),i===0&&(this.clansAnchor.set(u,m+4.5,d),this.clansVisible=!0)})}updateLookouts(e,t){let n=e.strongholds*(1-J(0,.5,e.strongholdsOpen));n<.02||this.opts.lookouts.forEach((e,r)=>{let i=Math.sin(t*.1+r)*1.2+r;this.place(this.stand,e.x,e.y,e.z,i,.97,n,mm)})}dispose(){for(let e of this.geometries)e.dispose();this.mat.dispose(),this.plainMat.dispose(),this.proxyMat.dispose();for(let e of[this.stand,this.bent,this.baskets,this.tools,this.horses,this.camels,this.horseRiders,this.camelRiders])e.mesh.dispose();this.proxy.dispose(),this.object.clear()}},fm=[5913384,8016438,3877408,9400664].map(e=>new U().setHex(e)),pm=new U().setHex(0xb08d63),mm=new U().setHex(8220252),hm=`
uniform float uTime;
uniform float uBox;
uniform float uSize;
uniform vec2 uWind;
uniform float uStorm;
attribute float aSeed;
varying float vAlpha;
varying float vStreak;
void main() {
  float speed = 2.0 + uStorm * 26.0;
  vec3 drift = vec3(uWind.x * speed + 0.15, 0.05 + 0.08 * sin(aSeed * 31.0 + uTime * 0.3) + uStorm * 0.6 * sin(aSeed * 17.0 + uTime * 2.0), uWind.y * speed + 0.1) * uTime;
  vec3 p = position * uBox + drift;
  vec3 rel = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
  rel.y = rel.y * (1.0 - uStorm * 0.7) - uStorm * uBox * 0.15;
  vec3 wp = cameraPosition + rel;
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = length(rel);
  vAlpha = smoothstep(uBox * 0.5, uBox * 0.25, d) * smoothstep(0.3, 1.2, d);
  vStreak = uStorm;
  gl_PointSize = uSize * (0.6 + fract(aSeed * 7.13)) * (1.0 + uStorm * 1.5) / max(0.5, -mv.z) * 60.0;
}
`,gm=`
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
varying float vStreak;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  c.y *= 1.0 + vStreak * 3.0;
  float a = smoothstep(0.5, 0.0, length(c));
  gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
}
`,_m=`
attribute vec2 aPuff; // x: alpha, y: tint (0 dust, 1 smoke, 2 ember)
varying vec2 vUv;
varying float vAlpha;
varying float vTint;
varying float vSeed;
#include <fog_pars_vertex>
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float size = length(instanceMatrix[0].xyz);
  vec4 mvPosition = viewMatrix * vec4(center, 1.0);
  mvPosition.xy += position.xy * size;
  gl_Position = projectionMatrix * mvPosition;
  vUv = position.xy;
  vAlpha = aPuff.x;
  vTint = aPuff.y;
  vSeed = fract(center.x * 0.137 + center.z * 0.071);
  #include <fog_vertex>
}
`,vm=`
uniform vec3 uSunColor;
uniform float uDaylight;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
varying float vTint;
varying float vSeed;
#include <fog_pars_fragment>
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 p = vUv * 2.0;
  float r = length(p);
  if (vTint > 1.5) {
    // Ember: a small hot spark.
    float a = smoothstep(1.0, 0.0, r) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0, 0.55, 0.18) * 2.0 * a, a);
    return;
  }
  float n = vn(p * 2.2 + vSeed * 17.0 + uTime * 0.05) * 0.6 + vn(p * 5.0 - vSeed * 9.0) * 0.4;
  float a = smoothstep(1.0, 0.2, r + (n - 0.5) * 0.6) * vAlpha;
  if (a < 0.004) discard;
  vec3 dust = pow(vec3(0.66, 0.57, 0.46), vec3(2.2));
  vec3 smoke = pow(vec3(0.58, 0.57, 0.56), vec3(2.2));
  vec3 base = mix(dust, smoke, clamp(vTint, 0.0, 1.0));
  // Dust stays faintly visible at night (moonlight, scattered firelight).
  vec3 col = base * (mix(0.3, 0.16, vTint) + 0.9 * uDaylight) * mix(vec3(1.0), uSunColor, 0.5) * (0.75 + 0.35 * (1.0 - vUv.y));
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`,ym=class{constructor(e){q(this,`object`,new Ln),q(this,`motes`,void 0),q(this,`moteMat`,void 0),q(this,`moteGeo`,void 0),q(this,`puffs`,void 0),q(this,`embers`,void 0),q(this,`puffMat`,void 0),q(this,`emberMat`,void 0),q(this,`puffGeo`,void 0),q(this,`emberGeo`,void 0),q(this,`puffAttr`,void 0),q(this,`emberAttr`,void 0),q(this,`capacity`,void 0),q(this,`emberCap`,void 0),q(this,`hearths`,void 0),q(this,`ownFires`,void 0),q(this,`enemyFires`,void 0),q(this,`sheets`,[]),q(this,`m4`,new ln),q(this,`xz`,[0,0]),q(this,`n`,0),q(this,`ne`,0),this.object.name=`effects`;let t=e.quality,n=e.uniforms;this.hearths=e.hearths,this.ownFires=e.ownFires,this.enemyFires=e.enemyFires;let r=t.dustCount,i=new Float32Array(r*3),a=new Float32Array(r),o=Fu(99);for(let e=0;e<r;e++)i[e*3]=o()-.5,i[e*3+1]=o()-.5,i[e*3+2]=o()-.5,a[e]=o();this.moteGeo=new zr,this.moteGeo.setAttribute(`position`,new W(i,3)),this.moteGeo.setAttribute(`aSeed`,new W(a,1)),this.moteMat=new $i({vertexShader:hm,fragmentShader:gm,uniforms:{uTime:n.uTime,uWind:n.uWind,uStorm:n.uStorm,uBox:{value:28},uSize:{value:.05},uColor:{value:new V(1,.9,.72)},uOpacity:{value:.3}},transparent:!0,depthWrite:!1,blending:2}),this.motes=new ji(this.moteGeo,this.moteMat),this.motes.frustumCulled=!1,this.object.add(this.motes),this.capacity=t.level===`low`?420:900,this.puffGeo=new Hi(1,1),this.puffAttr=new pi(new Float32Array(this.capacity*2),2),this.puffAttr.setUsage(et),this.puffGeo.setAttribute(`aPuff`,this.puffAttr);let s=e=>{let t=new $i({vertexShader:_m,fragmentShader:vm,uniforms:Xi.merge([K.fog,{}]),transparent:!0,depthWrite:!1,blending:e?2:1,fog:!0});return t.uniforms.uSunColor=n.uSunColor,t.uniforms.uDaylight=n.uDaylight,t.uniforms.uTime=n.uTime,t};this.puffMat=s(!1),this.puffs=new xi(this.puffGeo,this.puffMat,this.capacity),this.puffs.instanceMatrix.setUsage(et),this.puffs.frustumCulled=!1,this.puffs.renderOrder=6,this.object.add(this.puffs),this.emberCap=t.level===`low`?120:300,this.emberGeo=new Hi(1,1),this.emberAttr=new pi(new Float32Array(this.emberCap*2),2),this.emberAttr.setUsage(et),this.emberGeo.setAttribute(`aPuff`,this.emberAttr),this.emberMat=s(!0),this.embers=new xi(this.emberGeo,this.emberMat,this.emberCap),this.embers.instanceMatrix.setUsage(et),this.embers.frustumCulled=!1,this.embers.renderOrder=7,this.object.add(this.embers);let c=Fu(4242),l=t.level===`low`?70:150;for(let e=0;e<l;e++)this.sheets.push({x:-900+c()*1800,z:-1e3+c()*950,seed:c()})}emit(e,t,n,r,i,a){this.n>=this.capacity||i<.004||r<=0||(this.m4.makeScale(r,r,r),this.m4.setPosition(e,t,n),this.puffs.setMatrixAt(this.n,this.m4),this.puffAttr.setXY(this.n,Math.min(1,i),a),this.n++)}ember(e,t,n,r,i){this.ne>=this.emberCap||i<.01||(this.m4.makeScale(r,r,r),this.m4.setPosition(e,t,n),this.embers.setMatrixAt(this.ne,this.m4),this.emberAttr.setXY(this.ne,Math.min(1,i),2),this.ne++)}update(e){let t=e.env,n=e.time;this.n=0,this.ne=0;let r=J(-6,8,t.sunElevation);this.moteMat.uniforms.uOpacity.value=(.1+t.haze*.35+t.dust*1.1)*(.3+.7*r);let i=Math.cos(tf)*-1,a=Math.sin(tf)*-1,o=.25+t.wind*3;this.hearthSmoke(t,n,i,a,o),this.fireSmoke(t,n,i,a,o),this.stormDust(t,n,i,a,e),this.columnDust(t,n),this.rockDust(t,n),this.puffs.count=this.n,this.puffs.instanceMatrix.needsUpdate=!0,this.puffAttr.needsUpdate=!0,this.embers.count=this.ne,this.embers.instanceMatrix.needsUpdate=!0,this.emberAttr.needsUpdate=!0}hearthSmoke(e,t,n,r,i){let a=e.life*(1-e.shelter*.6);a<.02||this.hearths.forEach((o,s)=>{if(!(s%2==1&&e.shelter>.5))for(let c=0;c<5;c++){let l=(t+c/5*9+s*1.7)%9/9,u=l*l*4*i,d=(1-l)*J(0,.08,l)*.2*a;this.emit(o.x+n*u+Math.sin(t*.7+c)*.2,o.y+l*7/(1+e.wind*2),o.z+r*u,.5+l*2.6,d,1)}})}fireSmoke(e,t,n,r,i){if(e.fires<.02)return;let a=e.fires*J(.1,.4,e.camps)*(1-e.withdraw),o=e.fireOut;this.enemyFires.forEach((s,c)=>{let l=(c*.6180339%1+1)%1,u=a*(1-J(.05+l*.85,.11+l*.85,o));if(u>.02)for(let a=0;a<3;a++){let o=(t+a/3*6+c*.9)%6/6,l=o*(1.5+o*5)*i;this.emit(s.x+n*l,s.y+1+o*6/(1+e.wind*2.5),s.z+r*l,.6+o*2.4,(1-o)*J(0,.1,o)*.22*u,1)}let d=e.wind*J(0,.5,u)*(o>.02?1:.4)*a;if(d>.05)for(let e=0;e<4;e++){let a=1.6,o=(t*1.3+e/4*a+c*.37)%a/a,l=o*14*i*.5;this.ember(s.x+n*l+Math.sin(e*7+c)*.8*o,s.y+.5+o*2.5+Math.sin(t*9+e)*.3,s.z+r*l+Math.cos(e*5+c)*.8*o,.09,(1-o)*d)}});let s=e.fires*Math.max(e.camp,e.guards);s<.02||this.ownFires.forEach((i,a)=>{for(let o=0;o<3;o++){let c=(t+o/3*7+a*1.3)%7/7,l=c*c*3*(.3+e.wind);this.emit(i.x+n*l,i.y+.8+c*5,i.z+r*l,.5+c*2,(1-c)*J(0,.1,c)*.16*s,1)}})}stormDust(e,t,n,r,i){let a=e.dust;if(a<.02)return;let o=1600,s=9+e.wind*14,c=i.camera.position;for(let e of this.sheets){let i=(e.seed*o+t*s)%o-o/2,l=e.x+n*i,u=e.z+r*i,d=1-J(o*.35,o*.5,Math.abs(i)),f=Math.hypot(l-Jd.center[0],u-Jd.center[1]),p=Math.hypot(l-Yd.center[0],u-Yd.center[1]),m=1-J(150,420,Math.min(f,p)),h=a*d*(.14+.3*m),g=Q(l,u),_=18+e.seed*26;Math.abs(l-c.x)<_*.5&&Math.abs(u-c.z)<_*.5&&Math.abs(g-c.y)<_||(this.emit(l,g+_*.3,u,_,h,.1),e.seed>.5&&this.emit(l-n*_*.6,g+_*.18,u-r*_*.6,_*.7,h*.8,.05))}}columnDust(e,t){let n=e.approach>.01&&e.approach<.99,r=e.withdraw>.01&&e.withdraw<.99;if(!n&&!r)return;let i=n?e.approach:e.withdraw,a=Math.sin(Math.PI*i);for(let e of[Xd,Zd]){let r=e.length;for(let i=0;i<14;i++){let o=(i/14+t*.004)%1*520,s=n?r-520+o:r-o;e.at(s,this.xz);let c=this.xz[0],l=this.xz[1],u=Q(c,l),d=Math.sin(t*.3+i)*3;this.emit(c+d,u+3,l+d*.5,10+i%3*4,.12*a,0)}}}rockDust(e,t){let n=J(.575,.6,e.dig)*(1-J(.62,.7,e.dig))*e.diggers;if(n<.01)return;let[r,i]=jd,a=_f(r,i,e.dig);for(let e=0;e<9;e++){let o=e/9*Math.PI*2+t*.2,s=.8+e%3*.7;this.emit(r+Math.cos(o)*s,a+.8+e%3*.6,i+Math.sin(o)*s,1.6+e%3*.8,ju(.4*n),0)}}dispose(){this.moteGeo.dispose(),this.moteMat.dispose(),this.puffGeo.dispose(),this.emberGeo.dispose(),this.puffMat.dispose(),this.emberMat.dispose(),this.puffs.dispose(),this.embers.dispose(),this.object.clear()}},bm=class{constructor(){q(this,`object`,new Ln),q(this,`interactables`,[]),q(this,`mat`,new Zr({visible:!1})),q(this,`geometries`,[]),this.object.name=`landmarks`;let e=new Li(1,1,1),t=new Wi(1,12,8);this.geometries.push(e,t);let n=(e,t,n,r,i,a,o)=>{let s=new li(e,this.mat);return s.position.set(t,n,r),s.scale.set(i,a,o),s.updateMatrixWorld(),this.object.add(s),s},[r,i]=Nd.center;this.interactables.push({id:`uhud`,targets:[n(e,r,Nd.height*.4,i,Nd.halfLength*1.6,Nd.height*.9,Nd.halfDepth*1.4)],maxDistance:4e3,isAvailable:()=>!0,anchor:e=>(e.set(ef.uhud[0],Q(ef.uhud[0],ef.uhud[1])+60,ef.uhud[1]),!0)});let a=[ef.harraEast,ef.harraWest].map(([t,r])=>n(e,t,Q(t,r)+2,r,160,6,700));this.interactables.push({id:`lava-fields`,targets:a,maxDistance:600,isAvailable:()=>!0,anchor:e=>{let[t,n]=ef.harraWest;return e.set(t,Q(t,n)+6,n),!0}});let o=Gd.slice(0,4).map(t=>n(e,t.c[0],Q(t.c[0],t.c[1])+5,t.c[1],t.rx*1.4,10,t.rz*1.4));this.interactables.push({id:`palm-groves`,targets:o,maxDistance:500,isAvailable:()=>!0,anchor:e=>(e.set(300,Q(300,520)+11,520),!0)});let s=(Jd.center[0]+Yd.center[0])/2,c=(Jd.center[1]+Yd.center[1])/2,l=n(t,s,Q(s,c)+70,c,60,30,60);this.interactables.push({id:`unseen-hosts`,targets:[l],maxDistance:1400,isAvailable:e=>e.wind>.3,anchor:e=>(e.set(s,Q(s,c)+70,c),!0)}),this.interactables.push({id:`the-wind`,targets:[],maxDistance:1400,isAvailable:e=>e.wind>.25,anchor:e=>{let[t,n]=Jd.center;return e.set(t+60,Q(t,n)+45,n+120),!0}})}update(e){}dispose(){for(let e of this.geometries)e.dispose();this.mat.dispose(),this.object.clear()}},xm=20,Sm=class{constructor(e){q(this,`cells`,new Map);for(let t of e){let e=(t.kind===`circle`?t.r:Math.hypot(t.halfX,t.halfZ))+1,n=Math.floor((t.x-e)/xm),r=Math.floor((t.x+e)/xm),i=Math.floor((t.z-e)/xm),a=Math.floor((t.z+e)/xm);for(let e=n;e<=r;e++)for(let n=i;n<=a;n++){let r=this.key(e,n),i=this.cells.get(r);i||this.cells.set(r,i=[]),i.push(t)}}}key(e,t){return(e+1e3)*4e3+(t+1e3)}hits(e,t,n){let r=this.cells.get(this.key(Math.floor(e/xm),Math.floor(t/xm)));if(!r)return!1;for(let i of r)if(i.kind===`circle`){let r=i.r+n;if((e-i.x)**2+(t-i.z)**2<r*r)return!0}else{let r=e-i.x,a=t-i.z,o=Math.cos(i.yaw),s=Math.sin(i.yaw),c=r*o-a*s,l=r*s+a*o;if(Math.abs(c)<i.halfX+n&&Math.abs(l)<i.halfZ+n)return!0}return!1}},Cm=.4,wm=1.05,Tm=.12;function Em(e,t,n,r,i,a){let o=Math.hypot(i-t,a-n);if(o<1e-6)return!0;let s=t+(i-t)/o*Cm,c=n+(a-n)/o*Cm;return Math.abs(e.groundHeight(s,c)-r)>.54?!1:Math.abs(e.groundHeight(i,a)-r)<=Math.max(o,Cm)*wm+Tm}function Dm(e,t,n){let r=e.groundHeight(t,n);for(let i=0;i<8;i++){let a=t+Math.cos(i*Math.PI/4)*Cm,o=n+Math.sin(i*Math.PI/4)*Cm;if(Math.abs(e.groundHeight(a,o)-r)>.54)return!0}return!1}function Om(e,t,n){let r=new Sm(e);return{groundHeight(e,t){return _f(e,t,n().dig)},blocked(e,i,a){if(r.hits(e,i,a))return!0;let o=n();for(let n of t)if(n(e,i,a,o))return!0;return!1},boundsRadius:Dd.playRadius}}var km=e=>new U().setHex(e),Am={clearZenith:km(5669560),clearHorizon:km(0xc9d0d2),greyZenith:km(7304829),greyHorizon:km(0xb3b0a8),duskZenith:km(3951220),duskHorizon:km(0xdfa274),nightZenith:km(330003),nightHorizon:km(1317672),stormZenith:km(2762274),stormHorizon:km(5983293),sunNoon:km(0xfff0dc),sunLow:km(0xffae70),moon:km(9413574),groundBounce:km(9072984)},jm=new V(Math.sin(215*ku)*Math.cos(52*ku),Math.sin(52*ku),-Math.cos(215*ku)*Math.cos(52*ku)).normalize(),Mm=`
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`,Nm=`
uniform vec3 uRealSun;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uMoonDir;
uniform float uNight;
uniform float uCloud;
uniform float uStorm;
uniform float uHaze;
uniform float uTime;
uniform vec2 uWind;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 dir = normalize(vDir);
  float up = clamp(dir.y, -1.0, 1.0);
  float g = pow(clamp(up, 0.0, 1.0), 0.5);
  vec3 col = mix(uSkyHorizon, uSkyZenith, g);
  col = mix(col, uSkyHorizon * 0.7, smoothstep(0.0, -0.3, up));

  float cover = clamp(uCloud + uStorm * 0.6, 0.0, 1.0);
  float sd = max(dot(dir, uRealSun), 0.0);
  float sunVis = (1.0 - uNight) * (1.0 - 0.8 * cover);
  col += uSunColor * (pow(sd, 10.0) * 0.22 + pow(sd, 300.0) * 0.8) * sunVis;
  col += uSunColor * smoothstep(0.99955, 0.99975, sd) * 8.0 * sunVis;

  // Stars and the moon at night, behind any cloud.
  float clouds = 0.0;
  vec2 cp = dir.xz / (max(up, 0.0) + 0.12);
  vec2 drift = uWind * uTime * (0.01 + uStorm * 0.03) + vec2(uTime * 0.002, 0.0);
  if (up > 0.0) {
    float n = fbm(cp * 0.7 + drift);
    clouds = smoothstep(0.75 - cover * 0.45, 0.95 - cover * 0.3, n) * smoothstep(0.0, 0.18, up);
  }
  if (uNight > 0.01 && up > 0.0) {
    vec2 sp = dir.xz / (up + 0.25) * 140.0;
    vec2 cell = floor(sp);
    float star = step(0.9965, h21(cell)) * smoothstep(0.35, 0.0, length(fract(sp) - 0.5));
    float tw = 0.7 + 0.3 * sin(uTime * 2.0 + h21(cell + 3.1) * 30.0);
    col += vec3(0.85, 0.9, 1.0) * star * tw * uNight * (1.0 - clouds) * (1.0 - uStorm) * smoothstep(0.0, 0.25, up) * 1.4;
    float md = dot(dir, uMoonDir);
    col += vec3(0.85, 0.88, 0.95) * smoothstep(0.99935, 0.9996, md) * uNight * (1.0 - clouds * 0.85) * (1.0 - 0.9 * uStorm) * 1.6;
    col += vec3(0.22, 0.27, 0.38) * pow(max(md, 0.0), 40.0) * uNight * 0.3 * (1.0 - uStorm);
  }

  // Cloud: lit from the sun by day, dark grey at night; low and racing in the storm.
  if (up > 0.0) {
    vec3 lit = mix(vec3(0.95), uSunColor, 0.35) * (0.62 + 0.45 * pow(sd, 4.0)) * (1.0 - uNight * 0.92);
    vec3 shade = uSkyHorizon * 0.8;
    float n2 = fbm(cp * 0.33 + drift * 2.0 + 3.0);
    vec3 cloudCol = mix(shade, lit, smoothstep(0.35, 0.8, n2));
    col = mix(col, cloudCol, clouds * (0.55 + 0.35 * cover));
    float scud = smoothstep(0.4, 0.75, fbm(cp * 0.5 + drift * 4.0 + uTime * 0.01)) * uStorm;
    col = mix(col, uSkyHorizon * 0.5, scud * 0.75 * smoothstep(0.0, 0.3, up));
  }

  col = mix(col, uSkyHorizon, uHaze * (1.0 - smoothstep(0.0, 0.3, abs(up))));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Pm=class{constructor(e){if(q(this,`object`,new Ln),q(this,`sun`,new za(0xffffff,3)),q(this,`exposure`,1),q(this,`scene`,void 0),q(this,`u`,void 0),q(this,`hemi`,new wa(0xffffff,9072984,1)),q(this,`fog`,new Gn(0xc9d0d2,4e-4)),q(this,`sky`,void 0),q(this,`skyMat`,void 0),q(this,`realSun`,new V),q(this,`lightDir`,new V),q(this,`tmpColor`,new U),q(this,`tmpColor2`,new U),q(this,`sunCol`,new U),q(this,`moonCol`,new U),q(this,`fogCol`,new U),q(this,`grey`,new U),q(this,`shadowExtent`,110),q(this,`windNow`,0),this.scene=e.scene,this.u=e.uniforms,this.object.name=`atmosphere`,this.sun.castShadow=e.quality.shadows,e.quality.shadows){let t=this.sun.shadow;t.mapSize.set(e.quality.shadowMapSize,e.quality.shadowMapSize),this.shadowExtent=e.quality.shadowMapSize>=2048?130:100,t.camera.left=-this.shadowExtent,t.camera.right=this.shadowExtent,t.camera.top=this.shadowExtent,t.camera.bottom=-this.shadowExtent,t.camera.near=10,t.camera.far=1e3,t.camera.updateProjectionMatrix()}this.object.add(this.sun,this.sun.target,this.hemi),this.skyMat=new $i({vertexShader:Mm,fragmentShader:Nm,uniforms:{uSunColor:this.u.uSunColor,uSkyZenith:this.u.uSkyZenith,uSkyHorizon:this.u.uSkyHorizon,uTime:this.u.uTime,uWind:this.u.uWind,uStorm:this.u.uStorm,uRealSun:{value:this.realSun},uMoonDir:{value:jm},uNight:{value:0},uCloud:{value:0},uHaze:{value:0}},side:1,depthWrite:!1}),this.sky=new li(new Wi(6e3,32,16),this.skyMat),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.object.add(this.sky),this.scene.fog=this.fog}update(e){let t=e.env,n=this.u,r=e.dt>0?e.dt:1,i=t.sunElevation,a=t.sunAzimuth*ku,o=Math.cos(i*ku);this.realSun.set(Math.sin(a)*o,Math.sin(i*ku),-Math.cos(a)*o).normalize();let s=J(-6,12,i),c=1-J(-9,-2,i),l=J(25,2,i)*J(-8,2,i),u=ju(t.wind),d=ju(t.cloud+u*.5),f=ju(t.tension),p=this.tmpColor.copy(Am.clearZenith).lerp(Am.greyZenith,d*.7+f*.2).lerp(Am.duskZenith,l*(1-d*.5)).lerp(Am.nightZenith,c).lerp(Am.stormZenith,u*(1-c*.55)),m=this.tmpColor2.copy(Am.clearHorizon).lerp(Am.greyHorizon,d*.6+f*.2).lerp(Am.duskHorizon,l*(1-d*.6)).lerp(Am.nightHorizon,c).lerp(Am.stormHorizon,u*(1-c*.35));n.uSkyZenith.value.copy(p),n.uSkyHorizon.value.copy(m),this.skyMat.uniforms.uNight.value=c,this.skyMat.uniforms.uCloud.value=ju(t.cloud),this.skyMat.uniforms.uHaze.value=ju(t.haze+t.dust*.8);let h=J(-3,8,i);this.lightDir.copy(jm).lerp(this.realSun,h).normalize(),this.lightDir.y<.05&&(this.lightDir.y=.05),this.lightDir.normalize(),n.uSunDir.value.copy(this.lightDir);let g=this.sunCol.copy(Am.sunNoon).lerp(Am.sunLow,J(30,3,i));g.lerp(this.grey.setRGB(.8,.82,.86),f*.35),g.multiplyScalar(h*(1-.55*d)*(1-.5*t.dust)),g.add(this.moonCol.copy(Am.moon).multiplyScalar((1-h)*.42*(1-.6*d))),n.uSunColor.value.copy(g),this.sun.color.copy(g),this.sun.intensity=3.1,this.hemi.color.copy(m).lerp(p,.4),this.hemi.groundColor.copy(Am.groundBounce).multiplyScalar(.4+.6*s);let _=J(-11,-1,i)*(1-s);this.hemi.intensity=(.1+.95*s+.35*_+.18*u*c)*(1+d*.25)*(1-.25*f),n.uDaylight.value=ju(s*(1-.4*d)),n.uNight.value=c;let v=e.camera.position,y=this.shadowExtent*2/Math.max(256,this.sun.shadow.mapSize.x),b=Math.round(v.x/y)*y,x=Math.round(v.z/y)*y;this.sun.target.position.set(b,v.y-5,x),this.sun.position.set(b,v.y-5,x).addScaledVector(this.lightDir,480),this.sun.target.updateMatrixWorld(),Kl(this.sun.shadow);let S=this.fogCol.copy(m).multiplyScalar(.85+.15*s);n.uFogColor.value.copy(S),this.fog.color.copy(S);let C=22e-5+t.haze*9e-4+t.dust*.0034+d*15e-5;this.fog.density=Pu(this.fog.density,C,3,r),this.windNow=Pu(this.windNow,u,2.5,r);let w=e.time,T=.75+.25*Math.sin(w*.9)*Math.sin(w*.37+1.3),E=(.18+.1*Math.sin(w*.13))*(1-this.windNow)+this.windNow*2.4*T;n.uWind.value.set(-Math.cos(tf)*E,-Math.sin(tf)*E),n.uStorm.value=this.windNow,this.exposure=1+c*.95+d*.12+u*c*.45,this.sky.position.copy(v)}windStrength(){return this.u.uWind.value.length()}dispose(){this.sky.geometry.dispose(),this.skyMat.dispose(),this.sun.dispose(),this.hemi.dispose(),this.scene.fog===this.fog&&(this.scene.fog=null),this.object.clear()}};function Fm(e,t,n){let r=Math.floor(e.sampleRate*t),i=e.createBuffer(2,r,e.sampleRate);for(let e=0;e<2;e++){let t=i.getChannelData(e),a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let e=0;e<r;e++){let r=Math.random()*2-1;n===`white`?t[e]=r*.5:n===`brown`?(f=(f+.02*r)/1.02,t[e]=f*3.2):(a=.99886*a+r*.0555179,o=.99332*o+r*.0750759,s=.969*s+r*.153852,c=.8665*c+r*.3104856,l=.55*l+r*.5329522,u=-.7616*u-r*.016898,t[e]=(a+o+s+c+l+u+d+r*.5362)*.11,d=r*.115926)}let p=Math.min(2048,Math.floor(r/8));for(let e=0;e<p;e++){let n=e/p;t[r-p+e]=t[r-p+e]*(1-n)+t[e]*n}}return i}function Im(e,t,n){let r=Math.floor(e.sampleRate*t),i=e.createBuffer(2,r,e.sampleRate);for(let e=0;e<2;e++){let t=i.getChannelData(e);for(let e=0;e<r;e++)t[e]=(Math.random()*2-1)*(1-e/r)**n}return i}var Lm=class{constructor(){q(this,`state`,`locked`),q(this,`ctx`,null),q(this,`master`,null),q(this,`bus`,null),q(this,`reverbSend`,null),q(this,`noise`,null),q(this,`layers`,{}),q(this,`sources`,[]),q(this,`oscillators`,[]),q(this,`cricketGain`,null),q(this,`drone`,null),q(this,`enabled`,!0),q(this,`volume`,.5),q(this,`suspendedByApp`,!1),q(this,`lastDig`,0),q(this,`gustTimer`,4),q(this,`gustEnd`,0),q(this,`stormLayer`,0),q(this,`stormTimer`,0),q(this,`flapTimer`,0),q(this,`lifeTimer`,1.5),q(this,`birdTimer`,2),q(this,`cricketTimer`,0),q(this,`digTimer`,0),q(this,`hoofTimer`,0),q(this,`animalTimer`,6),q(this,`crackleTimer`,0)}async unlock(){try{if(!this.ctx){let e=window,t=e.AudioContext??e.webkitAudioContext;if(!t)return this.state=`unavailable`,!1;this.ctx=new t({latencyHint:`playback`}),this.build(),this.ctx.onstatechange=()=>this.syncState()}return this.ctx.state!==`running`&&!this.suspendedByApp&&await this.ctx.resume(),this.syncState(),this.ctx.state===`running`}catch{return this.syncState(),!1}}syncState(){let e=this.ctx;e&&(this.state=e.state===`running`?`running`:this.suspendedByApp?`suspended`:`locked`)}setEnabled(e){this.enabled=e,this.applyMaster()}setVolume(e){this.volume=ju(e),this.applyMaster()}applyMaster(){if(this.ctx&&this.master)try{this.master.gain.setTargetAtTime(this.enabled?this.volume:0,this.ctx.currentTime,.15)}catch{}}suspend(){this.suspendedByApp=!0;try{this.ctx?.suspend()}catch{}this.syncState()}resume(){this.suspendedByApp=!1;try{this.ctx&&this.ctx.state!==`running`&&this.ctx.resume()}catch{}this.syncState()}build(){let e=this.ctx;this.master=e.createGain(),this.master.gain.value=0;let t=e.createDynamicsCompressor();t.threshold.value=-16,t.ratio.value=4,this.bus=e.createGain(),this.bus.gain.value=.9,this.bus.connect(t),t.connect(this.master),this.master.connect(e.destination);try{let t=e.createConvolver();t.buffer=Im(e,2.8,2.6),this.reverbSend=e.createGain(),this.reverbSend.gain.value=.35,this.reverbSend.connect(t),t.connect(this.bus)}catch{this.reverbSend=null}this.noise={white:Fm(e,4,`white`),pink:Fm(e,4,`pink`),brown:Fm(e,5,`brown`)},this.layer(`breeze`,`pink`,`bandpass`,900,1.4),this.layer(`stormA`,`pink`,`bandpass`,520,.9),this.layer(`stormB`,`pink`,`bandpass`,640,.9),this.layer(`howl`,`pink`,`bandpass`,480,9),this.layer(`buffet`,`brown`,`lowpass`,140,.7);let n=e.createOscillator();n.type=`sine`,n.frequency.value=4300;let r=e.createGain();r.gain.value=0;let i=e.createOscillator();i.frequency.value=26;let a=e.createGain();a.gain.value=.5,i.connect(a),a.connect(r.gain),this.cricketGain=e.createGain(),this.cricketGain.gain.value=0,n.connect(r),r.connect(this.cricketGain),this.cricketGain.connect(this.bus),n.start(),i.start(),this.oscillators.push(n,i),this.drone=e.createGain(),this.drone.gain.value=0;let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.value=180;for(let t of[43,43.5,64.5]){let n=e.createOscillator();n.type=`sine`,n.frequency.value=t,n.connect(o),n.start(),this.oscillators.push(n)}o.connect(this.drone),this.drone.connect(this.bus),this.applyMaster()}layer(e,t,n,r,i){let a=this.ctx,o=a.createBufferSource();o.buffer=this.noise[t],o.loop=!0;let s=a.createBiquadFilter();s.type=n,s.frequency.value=r,s.Q.value=i;let c=a.createGain();c.gain.value=0,o.connect(s),s.connect(c),c.connect(this.bus),o.start(0,Math.random()*3),this.sources.push(o),this.layers[e]={gain:c,filter:s,level:0}}gust(e,t,n,r,i,a,o,s){let c=e.gain.gain;c.cancelScheduledValues(t),c.setValueAtTime(c.value,t),c.linearRampToValueAtTime(n,t+r),c.setValueAtTime(n,t+r+i),c.linearRampToValueAtTime(0,t+r+i+a);let l=e.filter.frequency;l.cancelScheduledValues(t),l.setValueAtTime(o,t),l.linearRampToValueAtTime(s,t+r+i*.5),l.linearRampToValueAtTime(o*.9,t+r+i+a)}silence(e,t,n){let r=e.gain.gain;r.cancelScheduledValues(t),r.setValueAtTime(r.value,t),r.linearRampToValueAtTime(0,t+n)}update(e){let t=this.ctx,n=e.env,r=n.dig>=.585&&this.lastDig<.585&&n.dig<.64&&n.diggers>.3;if(this.lastDig=n.dig,!t||t.state!==`running`||!this.enabled||!this.bus)return;let i=this.bus,a=t.currentTime,o=e.dt,s=e.camera.position,c=J(-4,10,n.sunElevation),l=1-J(-8,-1,n.sunElevation),u=ju(n.wind),d=u>.25;if(r){let e=Math.hypot(s.x-jd[0],s.z-jd[1]);e<140&&this.rockBreak(1-e/140)}if(d){if(this.silence(this.layers.breeze,a,1.5),this.stormTimer-=o,this.stormTimer<=0){let e=this.stormLayer===0?this.layers.stormA:this.layers.stormB;this.stormLayer=1-this.stormLayer;let t=1.2+Math.random()*1.6,n=.6+Math.random()*2.2,r=1.8+Math.random()*2.2,i=(.05+.06*Math.random())*u;this.gust(e,a,i,t,n,r,380+Math.random()*200,700+Math.random()*500),this.gust(this.layers.howl,a,i*.55,t,n,r,300+Math.random()*120,520+Math.random()*260),this.gust(this.layers.buffet,a,i*1.5,t*.7,n,r*.8,110,170),this.stormTimer=t+n*.6+(Math.random()<.25?2.5+Math.random()*2:Math.random()*1.2)}let e=Math.hypot(s.x-Jd.center[0],s.z-Jd.center[1])-Jd.radius,t=Math.hypot(s.x-Yd.center[0],s.z-Yd.center[1])-Yd.radius,r=(1-J(0,220,Math.min(e,t)))*n.camps*(1-n.withdraw)*(1-n.collapse*.6);r>.05&&(this.flapTimer-=o,this.flapTimer<=0&&(this.flapTimer=.25+Math.random()*.9,this.flap(r*u)))}else{if(this.layers.stormA.gain.gain.value>.001||this.layers.howl.gain.gain.value>.001)for(let e of[`stormA`,`stormB`,`howl`,`buffet`])this.silence(this.layers[e],a,3);if(this.gustTimer-=o,this.gustTimer<=0&&a>this.gustEnd){let e=1.5+Math.random()*2.5,t=.012+.02*u*4;this.gust(this.layers.breeze,a,t,2.5,e,4,700+Math.random()*300,1100+Math.random()*500),this.gustEnd=a+6.5+e,this.gustTimer=6.5+e+12+Math.random()*18}}if(this.drone)try{this.drone.gain.setTargetAtTime(n.tension*.035*(1-u*.5),a,1.5)}catch{}if(n.diggers>.05&&n.dig<.995){let e=(1-J(6,90,s.x>Z.x0&&s.x<Z.x1?Math.abs(lf(s.x,s.z)):200))*n.diggers;if(e>.03)for(this.digTimer-=o;this.digTimer<=0;)this.digTimer+=.12+Math.random()*(.5-e*.35),this.digStroke(e)}let f=n.probe*(1-J(10,120,Math.abs(lf(s.x,s.z)+16)));if(f>.05&&(this.hoofTimer-=o,this.hoofTimer<=0)){this.hoofTimer=.55+Math.random()*.3;for(let e=0;e<4;e++)this.envNoise(`brown`,`lowpass`,260,.8,.05*f,.004,.08,i,e*(.09+Math.random()*.03))}let p=Math.hypot(s.x-Jd.center[0],s.z-Jd.center[1]),m=Math.hypot(s.x-Yd.center[0],s.z-Yd.center[1]),h=(1-J(60,420,Math.min(p,m)))*n.camps*(1-n.withdraw);if(h>.05){this.animalTimer-=o,this.animalTimer<=0&&(this.animalTimer=(d?3:7)+Math.random()*9,Math.random()<.55?this.horse(h):this.grumble(h));let e=(1-J(20,90,Math.min(p,m)-40))*n.fires*(1-n.fireOut);if(e>.05)for(this.crackleTimer-=o;this.crackleTimer<=0;)this.crackleTimer+=.05+Math.random()*.4,this.envNoise(`white`,`highpass`,2e3+Math.random()*2500,.7,.012*e,.001,.02,i)}let g=1-J(80,320,Math.hypot(s.x-zd.center[0],s.z-zd.center[1])),_=n.life*g*ju(c*1.3)*(1-n.shelter*.7);if(_>.05&&!d&&(this.lifeTimer-=o,this.lifeTimer<=0&&(this.lifeTimer=1.8+Math.random()*4.5,this.dailySound(_))),c>.6&&!d&&n.tension<.6&&(this.birdTimer-=o,this.birdTimer<=0&&(this.birdTimer=3+Math.random()*7,this.chirp())),this.cricketTimer-=o,l>.3&&!d&&this.cricketTimer<=0&&this.cricketGain){this.cricketTimer=1.5+Math.random()*4;let e=.0035*l,t=.25+Math.random()*.35,n=this.cricketGain.gain;n.cancelScheduledValues(a),n.setValueAtTime(0,a),n.linearRampToValueAtTime(e,a+.03),n.setValueAtTime(e,a+t),n.linearRampToValueAtTime(0,a+t+.05)}}digStroke(e){let t=this.bus,n=e*(.6+Math.random()*.4);this.envNoise(`brown`,`lowpass`,380+Math.random()*200,.9,.06*n,.003,.09,t),this.envNoise(`pink`,`bandpass`,900+Math.random()*600,1.4,.02*n,.002,.05,t);let r=Math.random();if(r<.15){let e=1800+Math.random()*1500;this.tone(e,e*.97,.008*n,.001,.08,t,`triangle`,.05)}else r<.22&&this.envNoise(`pink`,`bandpass`,500,.8,.03*n,.01,.2,t,.1)}rockBreak(e){let t=this.bus;for(let n=0;n<3;n++)this.envNoise(`white`,`bandpass`,2400+Math.random()*1200,1.5,.08*e,.001,.06,this.reverbSend??t,n*.18),this.tone(220+Math.random()*60,120,.05*e,.002,.15,t,`triangle`,n*.18);this.envNoise(`brown`,`lowpass`,700,.7,.09*e,.05,1.4,t,.55),this.envNoise(`pink`,`bandpass`,1500,.8,.03*e,.08,1.2,t,.6)}flap(e){let t=this.bus,n=2+Math.floor(Math.random()*4),r=600+Math.random()*700,i=0;for(let a=0;a<n;a++)this.envNoise(`pink`,`bandpass`,r*(.9+Math.random()*.2),1.1,.05*e,.004,.05+Math.random()*.04,t,i),i+=.05+Math.random()*.07}horse(e){let t=this.ctx,n=t.currentTime;if(Math.random()<.6){this.envNoise(`pink`,`bandpass`,700,1.2,.04*e,.02,.35,this.bus);return}let r=t.createOscillator();r.type=`sawtooth`;let i=620+Math.random()*120;r.frequency.setValueAtTime(i,n),r.frequency.linearRampToValueAtTime(i*1.35,n+.25),r.frequency.linearRampToValueAtTime(i*.8,n+.9);let a=t.createOscillator();a.frequency.value=18;let o=t.createGain();o.gain.value=25,a.connect(o),o.connect(r.frequency);let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=1300,s.Q.value=2;let c=t.createGain();c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(.012*e,n+.1),c.gain.exponentialRampToValueAtTime(1e-4,n+1),r.connect(s),s.connect(c),c.connect(this.reverbSend??this.bus),r.start(n),a.start(n),r.stop(n+1.1),a.stop(n+1.1)}grumble(e){let t=this.ctx,n=t.currentTime,r=t.createOscillator();r.type=`sawtooth`,r.frequency.setValueAtTime(92,n),r.frequency.linearRampToValueAtTime(76,n+.9);let i=t.createBiquadFilter();i.type=`bandpass`,i.frequency.value=420,i.Q.value=3;let a=t.createGain();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.025*e,n+.15),a.gain.linearRampToValueAtTime(.015*e,n+.7),a.gain.exponentialRampToValueAtTime(1e-4,n+1.1),r.connect(i),i.connect(a),a.connect(this.bus),r.start(n),r.stop(n+1.2)}dailySound(e){let t=this.bus,n=e*(.5+Math.random()*.5);if(Math.random()<.55){let e=2+Math.floor(Math.random()*4),r=700+Math.random()*500,i=.28+Math.random()*.25;for(let a=0;a<e;a++)this.envNoise(`white`,`bandpass`,r,4,.045*n,.002,.06,t,a*i),this.tone(170+Math.random()*40,120,.022*n,.002,.08,t,`sine`,a*i)}else{let e=1+Math.floor(Math.random()*2);for(let r=0;r<e;r++){let e=1800+Math.random()*1400;this.tone(e,e*.98,.011*n,.001,.12,t,`triangle`,r*.18),this.envNoise(`white`,`bandpass`,e*1.6,6,.011*n,.001,.04,t,r*.18)}}}chirp(){let e=2+Math.floor(Math.random()*3),t=2600+Math.random()*1600;for(let n=0;n<e;n++)this.tone(t,t*(1.25+Math.random()*.3),.011,.01,.09,this.bus,`sine`,n*.14)}envNoise(e,t,n,r,i,a,o,s,c=0){let l=this.ctx;if(!l||!this.noise)return;let u=l.currentTime+c,d=l.createBufferSource();d.buffer=this.noise[e];let f=l.createBiquadFilter();f.type=t,f.frequency.value=n,f.Q.value=r;let p=l.createGain();p.gain.setValueAtTime(1e-4,u),p.gain.linearRampToValueAtTime(i,u+a),p.gain.exponentialRampToValueAtTime(1e-4,u+a+o),d.connect(f),f.connect(p),p.connect(s),d.start(u,Math.random()*2),d.stop(u+a+o+.1)}tone(e,t,n,r,i,a,o=`sine`,s=0){let c=this.ctx;if(!c)return;let l=c.currentTime+s,u=c.createOscillator();u.type=o,u.frequency.setValueAtTime(e,l),u.frequency.exponentialRampToValueAtTime(Math.max(1,t),l+r+i);let d=c.createGain();d.gain.setValueAtTime(1e-4,l),d.gain.linearRampToValueAtTime(n,l+r),d.gain.exponentialRampToValueAtTime(1e-4,l+r+i),u.connect(d),d.connect(a),u.start(l),u.stop(l+r+i+.1)}dispose(){try{for(let e of this.sources)e.stop();for(let e of this.oscillators)e.stop();this.ctx?.close()}catch{}this.ctx=null,this.state=`unavailable`}},Rm={walk:[`M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z`,`M9 21l2-6 3 3v3`,`M7 11l3-4 3 1 2 3 3 1`,`M10 7l1 5`],mouse:[`M12 3a6 6 0 0 0-6 6v6a6 6 0 0 0 12 0V9a6 6 0 0 0-6-6z`,`M12 7v4`],plus:[`M12 5v14`,`M5 12h14`],minus:[`M5 12h14`],up:[`M12 19V5`,`M5 12l7-7 7 7`],down:[`M12 5v14`,`M19 12l-7 7-7-7`]},zm=`http://www.w3.org/2000/svg`;function Bm(e){let t=document.createElementNS(zm,`svg`);t.setAttribute(`viewBox`,`0 0 24 24`),t.setAttribute(`aria-hidden`,`true`),t.setAttribute(`focusable`,`false`),t.setAttribute(`class`,`hc-icon`);for(let n of Rm[e]){let e=document.createElementNS(zm,`path`);e.setAttribute(`d`,n),t.appendChild(e)}return t}function Vm(e,...t){let n=document.createElement(`div`);return n.className=e,n.append(...t),n}function Hm(e){let t=document.createElement(`button`);if(t.type=`button`,t.className=`hc-button ${e.className??``}`.trim(),e.icon&&t.append(Bm(e.icon)),e.text!==void 0){let n=document.createElement(`span`);n.className=`hc-button__text`,n.textContent=e.text,t.append(n)}return e.label&&t.setAttribute(`aria-label`,e.label),e.onClick&&t.addEventListener(`click`,e.onClick),t}var Um=class{constructor(e,t,n,r,i,a={}){q(this,`texts`,void 0),q(this,`root`,void 0),q(this,`bottomLeft`,void 0),q(this,`hint`,null),q(this,`crosshair`,void 0),q(this,`mouseLookButton`,null),q(this,`fastButton`,null),q(this,`riseGroup`,null),q(this,`zoomLevel`,void 0),q(this,`zoomIn`,void 0),q(this,`zoomOut`,void 0),q(this,`fast`,!1),this.texts=n,this.bottomLeft=Vm(`hc-bottom-left`);let o=Vm(`hc-bottom-right`);t.isTouch&&(this.fastButton=Hm({text:n.walkFaster,icon:`walk`,onClick:()=>{this.fast=!this.fast,this.fastButton?.setAttribute(`aria-pressed`,String(this.fast)),r.onFastToggle(this.fast)}}),this.fastButton.setAttribute(`aria-pressed`,`false`),this.bottomLeft.append(this.fastButton)),t.hasFinePointer&&(this.hint=Vm(`hc-hint`),this.hint.textContent=a.hint??n.desktopHint,t.pointerLock&&(this.mouseLookButton=Hm({text:n.mouseLook,icon:`mouse`,className:`hc-button--small`,onClick:()=>r.onMouseLook()}),o.append(this.mouseLookButton))),this.zoomIn=Hm({icon:`plus`,className:`hc-button--icon`,label:n.zoomIn,onClick:()=>r.onZoom(hu.zoomStep)}),this.zoomOut=Hm({icon:`minus`,className:`hc-button--icon`,label:n.zoomOut,onClick:()=>r.onZoom(1/hu.zoomStep)}),this.zoomLevel=Hm({text:`1×`,className:`hc-button--icon hc-zoom__level`,onClick:()=>r.onZoom(0)}),this.zoomLevel.hidden=!0;let s=Vm(`hc-zoom`,this.zoomIn,this.zoomLevel,this.zoomOut);s.setAttribute(`role`,`group`),s.setAttribute(`aria-label`,n.zoom);let{rise:c}=a,l=r.onRise?.bind(r);t.isTouch&&c&&l?(this.riseGroup=Vm(`hc-zoom`,this.holdButton(`up`,c.up,1,l),this.holdButton(`down`,c.down,-1,l)),o.prepend(Vm(`hc-row`,this.riseGroup,s))):o.prepend(s),this.crosshair=Vm(`hc-crosshair`),this.crosshair.hidden=!0,this.crosshair.setAttribute(`aria-hidden`,`true`),this.root=Vm(`hc-controls`,this.bottomLeft,o,this.crosshair),this.root.dir=i,this.root.classList.toggle(`hc-controls--touch`,t.isTouch),this.hint&&this.root.append(this.hint),this.setZoom(1),e.appendChild(this.root)}holdButton(e,t,n,r){let i=Hm({icon:e,className:`hc-button--icon hc-button--hold`,label:t}),a=()=>r(0);i.addEventListener(`pointerdown`,e=>{e.preventDefault(),r(n)});for(let e of[`pointerup`,`pointercancel`,`pointerleave`,`blur`])i.addEventListener(e,a);return i.addEventListener(`contextmenu`,e=>e.preventDefault()),i}setVisible(e){this.root.hidden=!e}setRiseVisible(e){this.riseGroup&&(this.riseGroup.hidden=!e)}setZoom(e){let t=e<1.05?1:Math.round(e*10)/10;this.zoomLevel.hidden=t===1;let n=`${t}×`,r=this.zoomLevel.querySelector(`.hc-button__text`);r&&r.textContent!==n&&(r.textContent=n),this.zoomLevel.setAttribute(`aria-label`,this.texts.zoomReset.replace(`{level}`,String(t))),this.zoomIn.disabled=e>=hu.maxZoom-.01,this.zoomOut.disabled=e<=1.01}setPointerLocked(e){this.crosshair.hidden=!e,this.mouseLookButton?.setAttribute(`aria-pressed`,String(e))}setHint(e){this.hint&&(this.hint.textContent=e,this.hint.classList.remove(`is-hidden`))}dismissHint(){this.hint?.classList.add(`is-hidden`)}remove(){this.root.remove()}};function Wm(e){try{return typeof window.matchMedia==`function`&&window.matchMedia(e).matches}catch{return!1}}function Gm(){let e=navigator.maxTouchPoints>0||`ontouchstart`in window;return{isTouch:e,hasFinePointer:Wm(`(any-pointer: fine)`)||!e&&!Wm(`(pointer: coarse)`),pointerLock:`requestPointerLock`in Element.prototype}}var Km=class{constructor(e,t){q(this,`onActivity`,void 0),q(this,`element`,void 0),q(this,`x`,0),q(this,`y`,0),q(this,`knob`,void 0),q(this,`pointerId`,null),q(this,`center`,{x:0,y:0}),q(this,`radius`,1),q(this,`controller`,new AbortController),this.onActivity=t,this.element=document.createElement(`div`),this.element.className=`hc-joystick`,this.element.setAttribute(`aria-hidden`,`true`),this.knob=document.createElement(`div`),this.knob.className=`hc-joystick__knob`,this.element.appendChild(this.knob),e.appendChild(this.element)}get active(){return this.pointerId!==null}attach(){let e=this.element,t=this.controller.signal;e.addEventListener(`pointerdown`,t=>{if(this.pointerId!==null)return;this.pointerId=t.pointerId;let n=e.getBoundingClientRect();this.center={x:n.left+n.width/2,y:n.top+n.height/2},this.radius=n.width/2;try{e.setPointerCapture(t.pointerId)}catch{}e.classList.add(`is-active`),this.update(t.clientX,t.clientY),t.preventDefault()},{signal:t}),e.addEventListener(`pointermove`,e=>{e.pointerId===this.pointerId&&this.update(e.clientX,e.clientY)},{signal:t});let n=e=>{e.pointerId===this.pointerId&&this.release()};e.addEventListener(`pointerup`,n,{signal:t}),e.addEventListener(`pointercancel`,n,{signal:t}),e.addEventListener(`lostpointercapture`,n,{signal:t}),e.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1,signal:t}),e.addEventListener(`contextmenu`,e=>e.preventDefault(),{signal:t})}release(){this.pointerId=null,this.x=0,this.y=0,this.knob.style.transform=``,this.element.classList.remove(`is-active`)}setVisible(e){this.element.hidden=!e,e||this.release()}detach(){this.controller.abort(),this.element.remove()}update(e,t){let n=e-this.center.x,r=t-this.center.y,i=Math.hypot(n,r),a=this.radius*.72;i>a&&(n=n/i*a,r=r/i*a),this.knob.style.transform=`translate(${n.toFixed(1)}px, ${r.toFixed(1)}px)`;let o=n/a,s=-r/a,c=Math.hypot(o,s);if(c<gu.joystickDeadZone)o=0,s=0;else{let e=(c-gu.joystickDeadZone)/(1-gu.joystickDeadZone);o=o/c*e,s=s/c*e}this.x=o,this.y=s,this.onActivity()}},qm={KeyW:`forward`,ArrowUp:`forward`,KeyS:`back`,ArrowDown:`back`,KeyA:`left`,ArrowLeft:`left`,KeyD:`right`,ArrowRight:`right`},Jm=new Set([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`]);function Ym(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}var Xm=class{constructor(e,t){q(this,`isBlocked`,void 0),q(this,`onActivity`,void 0),q(this,`pressed`,new Set),q(this,`shift`,!1),q(this,`controller`,new AbortController),this.isBlocked=e,this.onActivity=t}attach(){let e=this.controller.signal;window.addEventListener(`keydown`,e=>{e.key===`Shift`&&(this.shift=!0),e.ctrlKey||e.metaKey||e.altKey||(qm[e.code]??qm[e.key])&&!this.isBlocked(e)&&(this.pressed.add(qm[e.code]?e.code:e.key),Jm.has(e.key)&&e.preventDefault(),this.onActivity())},{signal:e}),window.addEventListener(`keyup`,e=>{e.key===`Shift`&&(this.shift=!1),this.pressed.delete(e.code),this.pressed.delete(e.key)},{signal:e});let t=()=>{this.pressed.clear(),this.shift=!1};window.addEventListener(`blur`,t,{signal:e}),document.addEventListener(`visibilitychange`,t,{signal:e})}reset(){this.pressed.clear()}get active(){return this.pressed.size>0}intent(){let e=0,t=0;for(let n of this.pressed)switch(qm[n]){case`forward`:t+=1;break;case`back`:--t;break;case`left`:--e;break;case`right`:e+=1}return{x:Math.max(-1,Math.min(1,e)),y:Math.max(-1,Math.min(1,t)),fast:this.shift}}detach(){this.controller.abort()}},Zm=450,Qm=12,$m=class{constructor(e,t){q(this,`element`,void 0),q(this,`callbacks`,void 0),q(this,`sensitivity`,1),q(this,`reverse`,!1),q(this,`drag`,null),q(this,`pinch`,null),q(this,`touches`,new Map),q(this,`gestureScale`,1),q(this,`lastClick`,{time:-1/0,x:0,y:0}),q(this,`pendingYaw`,0),q(this,`pendingPitch`,0),q(this,`locked`,!1),q(this,`controller`,new AbortController),this.element=e,this.callbacks=t}get isPointerLocked(){return this.locked}get isDragging(){return this.drag!==null&&this.drag.moved}attach(){let e=this.element,t=this.controller.signal;e.addEventListener(`pointerdown`,e=>this.onPointerDown(e),{signal:t}),e.addEventListener(`pointermove`,e=>this.onPointerMove(e),{signal:t}),e.addEventListener(`pointerup`,e=>this.onPointerUp(e,!0),{signal:t}),e.addEventListener(`pointercancel`,e=>this.onPointerUp(e,!1),{signal:t}),e.addEventListener(`lostpointercapture`,e=>this.onPointerUp(e,!1),{signal:t}),e.addEventListener(`pointerleave`,()=>this.callbacks.onHover(null,null),{signal:t}),e.addEventListener(`contextmenu`,e=>e.preventDefault(),{signal:t}),e.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1,signal:t}),e.addEventListener(`wheel`,e=>{e.preventDefault();let t=e.deltaMode===1?40:e.deltaMode===2?800:1,n=e.ctrlKey?.01:.0015;this.callbacks.onZoom(Math.exp(-e.deltaY*t*n))},{passive:!1,signal:t}),e.addEventListener(`gesturestart`,e=>{e.preventDefault(),this.gestureScale=1},{signal:t}),e.addEventListener(`gesturechange`,e=>{e.preventDefault();let t=e.scale??1;this.touches.size===0&&t>0&&this.callbacks.onZoom(t/this.gestureScale),this.gestureScale=t},{signal:t}),document.addEventListener(`pointerlockchange`,()=>{this.locked=document.pointerLockElement===e,this.callbacks.onPointerLockChange(this.locked)},{signal:t}),document.addEventListener(`mousemove`,e=>this.onLockedMove(e),{signal:t})}consume(){let e={yaw:this.pendingYaw,pitch:this.pendingPitch};return this.pendingYaw=0,this.pendingPitch=0,e}async requestPointerLock(){let e=this.element;if(typeof e.requestPointerLock!=`function`)return!1;try{let t=e.requestPointerLock();return t&&typeof t.then==`function`&&await t,!0}catch{return!1}}exitPointerLock(){document.pointerLockElement===this.element&&document.exitPointerLock?.()}detach(){this.exitPointerLock(),this.controller.abort()}onPointerDown(e){if(this.locked){if(e.button===0){let e=this.element.getBoundingClientRect(),t=e.left+e.width/2,n=e.top+e.height/2;this.callbacks.onTap(t,n,!0),this.registerClick(t,n)}}else if(e.pointerType===`touch`&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.drag){if(e.pointerType===`touch`&&this.drag.pointerType===`touch`&&!this.pinch){let t=this.touches.get(this.drag.pointerId);if(t){this.pinch={a:this.drag.pointerId,b:e.pointerId,distance:Math.hypot(e.clientX-t.x,e.clientY-t.y)},this.drag.moved=!0;try{this.element.setPointerCapture(e.pointerId)}catch{}}}}else if(e.pointerType!==`mouse`||e.button===0||e.button===2){this.drag={pointerId:e.pointerId,pointerType:e.pointerType,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,startTime:performance.now(),moved:!1};try{this.element.setPointerCapture(e.pointerId)}catch{}e.pointerType===`mouse`&&e.preventDefault()}}onPointerMove(e){if(this.locked)return;e.pointerType===`touch`&&this.touches.has(e.pointerId)&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY});let t=this.pinch;if(t){let e=this.touches.get(t.a),n=this.touches.get(t.b);if(e&&n){let r=Math.hypot(e.x-n.x,e.y-n.y);t.distance>0&&r>0&&this.callbacks.onZoom(r/t.distance),t.distance=r,this.callbacks.onActivity()}return}let n=this.drag;if(!n||e.pointerId!==n.pointerId){!n&&e.pointerType===`mouse`&&this.callbacks.onHover(e.clientX,e.clientY);return}let r=e.clientX-n.lastX,i=e.clientY-n.lastY;if(n.lastX=e.clientX,n.lastY=e.clientY,!n.moved&&Math.hypot(e.clientX-n.startX,e.clientY-n.startY)>gu.tapMaxMove&&(n.moved=!0),!n.moved)return;let a=(n.pointerType===`mouse`?hu.mouseDragSensitivity:hu.touchSensitivity)*this.sensitivity*(this.reverse?-1:1);this.pendingYaw-=r*a,this.pendingPitch-=i*a,this.callbacks.onActivity()}onPointerUp(e,t){if(this.touches.delete(e.pointerId),this.pinch&&(e.pointerId===this.pinch.a||e.pointerId===this.pinch.b)){this.pinch=null,this.drag=null;return}let n=this.drag;if(n&&e.pointerId===n.pointerId){this.drag=null;try{this.element.hasPointerCapture(e.pointerId)&&this.element.releasePointerCapture(e.pointerId)}catch{}t&&e.type===`pointerup`&&!n.moved&&performance.now()-n.startTime<gu.tapMaxMs&&(n.pointerType!==`mouse`||e.button===0)&&(this.callbacks.onTap(e.clientX,e.clientY,n.pointerType!==`touch`),n.pointerType!==`touch`&&this.registerClick(e.clientX,e.clientY))}}registerClick(e,t){let n=performance.now(),r=this.lastClick;n-r.time<Zm&&Math.hypot(e-r.x,t-r.y)<Qm?(this.lastClick={time:-1/0,x:0,y:0},this.callbacks.onDoubleClick(e,t)):this.lastClick={time:n,x:e,y:t}}onLockedMove(e){if(!this.locked)return;let t=hu.pointerLockSensitivity*this.sensitivity;Math.abs(e.movementX)>300||Math.abs(e.movementY)>300||(this.pendingYaw-=e.movementX*t,this.pendingPitch-=e.movementY*t,this.callbacks.onActivity())}},eh=class{constructor(e,t,n){q(this,`renderer`,void 0),q(this,`scene`,void 0),q(this,`camera`,void 0),q(this,`pixel`,void 0),q(this,`bytes`,void 0),q(this,`eye`,new Ia),q(this,`flat`,new La(-1,1,1,-1,0,1)),q(this,`quad`,new Kn),q(this,`material`,void 0),q(this,`geometry`,new Hi(2,2)),q(this,`data`,new Uint8Array(4)),this.renderer=e,this.scene=t,this.camera=n;let r=new Pi(1,1,C);this.pixel=new on(1,1,{depthTexture:r,minFilter:f,magFilter:f}),this.bytes=new on(1,1,{depthBuffer:!1,minFilter:f,magFilter:f}),this.material=new $i({uniforms:{depth:{value:r}},vertexShader:`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
        uniform highp sampler2D depth;
        void main() {
          highp float v = clamp(texture2D(depth, vec2(0.5)).r, 0.0, 1.0) * 255.0;
          highp vec4 p;
          p.x = min(floor(v), 254.0); v = (v - p.x) * 255.0;
          p.y = min(floor(v), 254.0); v = (v - p.y) * 255.0;
          p.z = min(floor(v), 254.0); v = (v - p.z) * 255.0;
          p.w = floor(v);
          gl_FragColor = p / 255.0;
        }`,depthTest:!1,depthWrite:!1,toneMapped:!1});let i=new li(this.geometry,this.material);i.frustumCulled=!1,this.quad.add(i)}pick(e,t,n){let r=n.getBoundingClientRect();if(r.width===0||r.height===0)return null;let i=(e-r.left)/r.width,a=(t-r.top)/r.height;if(i<0||i>1||a<0||a>1)return null;let{camera:o,eye:s,renderer:c}=this;o.updateMatrixWorld(),s.copy(o,!1);let l=o.view?.enabled?o.view:{fullWidth:r.width,fullHeight:r.height,offsetX:0,offsetY:0,width:r.width,height:r.height},u=l.width/r.width,d=l.height/r.height;s.setViewOffset(l.fullWidth,l.fullHeight,l.offsetX+i*l.width-u/2,l.offsetY+a*l.height-d/2,u,d),s.updateMatrixWorld(!0);let f=c.getRenderTarget(),{autoClear:p}=c,m=c.shadowMap.autoUpdate;c.autoClear=!0,c.shadowMap.autoUpdate=!1;try{c.setRenderTarget(this.pixel),c.render(this.scene,s),c.setRenderTarget(this.bytes),c.render(this.quad,this.flat),c.readRenderTargetPixels(this.bytes,0,0,1,1,this.data)}finally{c.setRenderTarget(f),c.autoClear=p,c.shadowMap.autoUpdate=m}let[h,g,_,v]=this.data,y=h/255+g/255**2+_/255**3+v/255**4;return y>=.9999999?null:new V(0,0,y*2-1).unproject(s)}dispose(){this.pixel.depthTexture?.dispose(),this.pixel.dispose(),this.bytes.dispose(),this.material.dispose(),this.geometry.dispose()}},th=3.5,nh=1.35,rh=class{constructor(e){q(this,`camera`,void 0),q(this,`yaw`,0),q(this,`pitch`,0),q(this,`rest`,0),q(this,`turned`,!1),q(this,`story`,new zt),q(this,`euler`,new yn(0,0,0,`YXZ`)),this.camera=e}look(e,t){(e!==0||t!==0)&&(this.yaw+=e,this.pitch+=t,this.rest=th)}before(){this.turned&&this.camera.quaternion.copy(this.story),this.turned=!1}after(e){if(this.yaw!==0||this.pitch!==0){if(this.rest-=e,this.rest<0){this.yaw=Math.atan2(Math.sin(this.yaw),Math.cos(this.yaw));let t=Math.exp(-2.2*e);if(this.yaw*=t,this.pitch*=t,Math.abs(this.yaw)+Math.abs(this.pitch)<1e-4){this.yaw=this.pitch=0;return}}this.story.copy(this.camera.quaternion),this.turned=!0,this.euler.setFromQuaternion(this.story,`YXZ`),this.pitch=Math.max(-1.35-this.euler.x,Math.min(nh-this.euler.x,this.pitch)),this.euler.x+=this.pitch,this.euler.y+=this.yaw,this.camera.quaternion.setFromEuler(this.euler)}}release(){this.yaw=this.pitch=0,this.turned=!1}},ih={en:{desktopHint:`W A S D to move · drag to look · double-click to walk`,mouseLook:`Mouse look`,mouseLookHint:`Mouse look is on — press Esc to release the pointer.`,mouseLookFailed:`Mouse look is not available here. Click and drag to look around instead.`,walkFaster:`Walk faster`,zoom:`Zoom`,zoomIn:`Zoom in`,zoomOut:`Zoom out`,zoomReset:`Zoom {level}× — reset to normal view`,desktopMove:`Move with W A S D or the arrow keys. Hold Shift to walk faster.`,desktopLook:`Click and drag to look around, or turn on mouse look.`,desktopWalk:`Double-click the ground to walk there.`,desktopZoom:`Zoom with the mouse wheel, a trackpad pinch, the + and − keys or the buttons.`,touchMove:`Use the joystick at the bottom left to walk.`,touchLook:`Drag anywhere else on the screen to look around.`,touchZoom:`Pinch with two fingers, or use the + and − buttons, to zoom.`,speed:`Walking speed`,sensitivity:`Look sensitivity`,reverseDrag:`Reverse drag direction`,cantWalk:`There is no way to walk there from here.`},ckb:{desktopHint:`W A S D بۆ جووڵە · ڕاکێشان بۆ سەیرکردن · دوو کرتە بۆ ڕۆیشتن`,mouseLook:`سەیرکردن بە ماوس`,mouseLookHint:`سەیرکردن بە ماوس هەڵکراوە — بۆ ئازادکردنی نیشاندەر Esc دابگرە.`,mouseLookFailed:`سەیرکردن بە ماوس لێرە بەردەست نییە. لە جیاتی ئەوە کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر.`,walkFaster:`خێراتر بڕۆ`,zoom:`زووم`,zoomIn:`نزیککردنەوە`,zoomOut:`دوورخستنەوە`,zoomReset:`زووم {level}× — گەڕانەوە بۆ دیمەنی ئاسایی`,desktopMove:`بە W A S D یان کلیلە تیرەکان بجووڵێ. Shift دابگرە بۆ ئەوەی خێراتر بڕۆیت.`,desktopLook:`کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر، یان سەیرکردن بە ماوس هەڵبکە.`,desktopWalk:`دوو کرتە لەسەر زەوی بکە تا بڕۆیتە ئەوێ.`,desktopZoom:`بە ویلی ماوس، کۆکردنەوەی پەنجە لەسەر تڕاکپاد، کلیلەکانی + و − یان دوگمەکان زووم بکە.`,touchMove:`بۆ ڕۆیشتن جۆیستیکەکەی خوارەوەی لای چەپ بەکاربهێنە.`,touchLook:`لە هەر شوێنێکی تری شاشەکە پەنجە ڕابکێشە بۆ سەیرکردنی دەوروبەر.`,touchZoom:`بۆ زووم، بە دوو پەنجە کۆی بکەرەوە یان بڵاوی بکەرەوە، یان دوگمەکانی + و − بەکاربهێنە.`,speed:`خێراییی ڕۆیشتن`,sensitivity:`هەستیاریی سەیرکردن`,reverseDrag:`پێچەوانەکردنەوەی ئاراستەی ڕاکێشان`,cantWalk:`لێرەوە هیچ ڕێگەیەک نییە بۆ ئەوەی بە پێ بچیتە ئەوێ.`},ar:{desktopHint:`W A S D للحركة · اسحب للنظر · انقر مرتين للمشي`,mouseLook:`النظر بالفأرة`,mouseLookHint:`النظر بالفأرة مفعّل — اضغط Esc لتحرير المؤشر.`,mouseLookFailed:`النظر بالفأرة غير متاح هنا. انقر واسحب للنظر حولك بدلًا من ذلك.`,walkFaster:`المشي السريع`,zoom:`التكبير`,zoomIn:`تكبير`,zoomOut:`تصغير`,zoomReset:`التكبير {level}× — العودة إلى العرض العادي`,desktopMove:`تحرّك بمفاتيح W A S D أو بمفاتيح الأسهم. واضغط مع الاستمرار على Shift لتمشي أسرع.`,desktopLook:`انقر واسحب للنظر حولك، أو شغّل «النظر بالفأرة».`,desktopWalk:`انقر نقرًا مزدوجًا على الأرض لتمشي إليها.`,desktopZoom:`كبّر أو صغّر بعجلة الفأرة، أو بضمّ الإصبعين على لوحة اللمس، أو بمفتاحي + و−، أو بالأزرار.`,touchMove:`استخدم عصا التحكم في أسفل اليسار للمشي.`,touchLook:`اسحب في أي مكان آخر من الشاشة للنظر حولك.`,touchZoom:`باعِد بين إصبعين أو قرّبهما، أو استخدم زرّي + و−، للتكبير والتصغير.`,speed:`سرعة المشي`,sensitivity:`حساسية النظر`,reverseDrag:`عكس اتجاه السحب`,cantWalk:`لا يوجد طريق للمشي إلى هناك من هنا.`}};function ah(e){let t=e.toLowerCase().split(`-`)[0];return t===`ckb`||t===`ku`?ih.ckb:t===`ar`?ih.ar:ih.en}var oh=.5,sh=45,ch=4e5,lh=600,uh=.6,dh=class{constructor(e,t,n){q(this,`ground`,void 0),q(this,`minX`,void 0),q(this,`minZ`,void 0),q(this,`width`,void 0),q(this,`height`,void 0),q(this,`state`,void 0),this.ground=e,this.minX=Math.min(t.x,n.x)-sh,this.minZ=Math.min(t.z,n.z)-sh,this.width=Math.ceil((Math.abs(t.x-n.x)+90)/oh),this.height=Math.ceil((Math.abs(t.z-n.z)+90)/oh),this.state=new Uint8Array(this.width*this.height)}find(e,t,n=3){let r=this.cellIndex(t);if(r<0)return null;let i=t;if(this.blocked(r)){if(r=this.nearestFree(r,Math.ceil(n/oh)),r<0)return null;i=this.centre(r)}let a=this.cellIndex(e);if(a<0||(this.blocked(a)&&(a=this.nearestFree(a,4)),a<0))return null;if(this.lineClear(e,i))return[i];let o=this.search(a,r);if(!o)return null;let s=o.map(e=>this.centre(e));return s.length===0?[i]:(s[s.length-1]=i,this.straighten(e,s))}blocked(e){if(this.state[e]===0){let t=this.centre(e);this.state[e]=this.ground.isFree(t.x,t.z)?1:2}return this.state[e]===2}canStep(e,t){return this.ground.canStep?this.ground.canStep(e,t):Math.abs(this.ground.groundHeight(t.x,t.z)-this.ground.groundHeight(e.x,e.z))<=uh+Math.hypot(t.x-e.x,t.z-e.z)}lineClear(e,t){let n=Math.max(1,Math.ceil(Math.hypot(t.x-e.x,t.z-e.z)/(oh*.4))),r=e;for(let i=1;i<=n;i++){let a=i/n,o={x:e.x+(t.x-e.x)*a,z:e.z+(t.z-e.z)*a},s=this.cellIndex(o);if(s<0||this.blocked(s))return!1;if(i%2==0||i===n){if(!this.canStep(r,o))return!1;r=o}}return!0}cellIndex(e){let t=Math.floor((e.x-this.minX)/oh),n=Math.floor((e.z-this.minZ)/oh);return t<0||n<0||t>=this.width||n>=this.height?-1:n*this.width+t}centre(e){let t=e%this.width;return{x:this.minX+(t+.5)*oh,z:this.minZ+((e-t)/this.width+.5)*oh}}nearestFree(e,t){let{width:n,height:r}=this,i=e%n,a=(e-i)/n,o=-1,s=1/0;for(let e=1;e<=t&&o<0;e++)for(let t=-e;t<=e;t++)for(let c=-e;c<=e;c++){if(Math.max(Math.abs(c),Math.abs(t))!==e)continue;let l=i+c,u=a+t;if(l<0||u<0||l>=n||u>=r)continue;let d=c*c+t*t;d<s&&!this.blocked(u*n+l)&&(o=u*n+l,s=d)}return o}search(e,t){let{width:n,height:r}=this,i=n*r,a=new Float32Array(i).fill(1/0),o=new Int32Array(i),s=new Uint8Array(i),c=t%n,l=(t-c)/n,u=e=>{let t=e%n,r=Math.abs(t-c),i=Math.abs((e-t)/n-l);return Math.max(r,i)+(Math.SQRT2-1)*Math.min(r,i)},d=performance.now()+lh,f=new fh;a[e]=0,o[e]=-1,f.push(e,u(e));let p=0;for(;f.size>0;){let e=f.pop();if(s[e])continue;if(e===t)return this.unwind(o,t);if(s[e]=1,++p>ch||p%512==0&&performance.now()>d)return null;let i=e%n,c=(e-i)/n,l=this.centre(e);for(let t=-1;t<=1;t++)for(let d=-1;d<=1;d++){if(d===0&&t===0)continue;let p=i+d,m=c+t;if(p<0||m<0||p>=n||m>=r)continue;let h=m*n+p;if(s[h]||this.blocked(h))continue;let g=d!==0&&t!==0;if(g&&(this.blocked(c*n+p)||this.blocked(m*n+i)))continue;let _=a[e]+(g?Math.SQRT2:1);_>=a[h]||!this.canStep(l,this.centre(h))||(a[h]=_,o[h]=e,f.push(h,_+u(h)))}}return null}unwind(e,t){let n=[];for(let r=t;r!==-1;r=e[r])n.push(r);return n.reverse(),n.slice(1)}straighten(e,t){let n=[],r=e,i=0;for(;i<t.length;){let e=i;for(;e+1<t.length&&this.lineClear(r,t[e+1]);)e++;n.push(t[e]),r=t[e],i=e+1}return n}},fh=class{constructor(){q(this,`items`,[]),q(this,`priorities`,[])}get size(){return this.items.length}push(e,t){let{items:n,priorities:r}=this,i=n.length;for(n.push(e),r.push(t);i>0;){let e=i-1>>1;if(r[e]<=t)break;n[i]=n[e],r[i]=r[e],i=e}n[i]=e,r[i]=t}pop(){let{items:e,priorities:t}=this,n=e[0],r=e.pop(),i=t.pop(),a=e.length;if(a>0){let n=0;for(;;){let r=2*n+1,o=r+1,s=n,c=i;if(r<a&&t[r]<c&&(s=r,c=t[r]),o<a&&t[o]<c&&(s=o),s===n)break;e[n]=e[s],t[n]=t[s],n=s}e[n]=r,t[n]=i}return n}},ph=220,mh=class{constructor(e){q(this,`options`,void 0),q(this,`picker`,void 0),q(this,`ring`,void 0),q(this,`flatRing`,void 0),q(this,`fade`,void 0),q(this,`timer`,0),this.options=e,this.picker=new eh(e.renderer,e.scene,e.camera),this.ring=new li(new Ui(.32,.48,40,1).rotateX(-Math.PI/2),new Zr({color:`#f0cf55`,transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1,fog:!1})),this.ring.name=`walk-destination`,this.ring.visible=!1,this.ring.renderOrder=1,this.ring.frustumCulled=!1,this.flatRing=Float32Array.from(this.ring.geometry.getAttribute(`position`).array),e.scene.add(this.ring),this.fade=document.createElement(`div`),this.fade.className=`hc-fade`,this.fade.setAttribute(`aria-hidden`,`true`),e.overlay.prepend(this.fade)}go(e,t){let{options:n}=this,{ground:r,walker:i}=n;this.ring.visible=!1;let a=this.picker.pick(e,t,n.view);if(!a)return!1;let o=a.distanceTo(n.camera.position);if(o>ph||!(n.isFloor?n.isFloor(a,o):Math.abs(a.y-r.groundHeight(a.x,a.z))<.45+o*.012))return!1;let s=n.position(),c=n.route?.(s,a);if(c===void 0&&(c=new dh(r,s,a).find(s,a)),!c||c.length===0)return n.onNoWay(),!0;let l=c[c.length-1];return n.reducedMotion()?(this.fade.classList.add(`is-active`),window.clearTimeout(this.timer),this.timer=window.setTimeout(()=>{n.place(l),this.fade.classList.remove(`is-active`)},260),!0):(i.walkPath(c),this.layRing(l,n.route&&l.x===a.x&&l.z===a.z?a.y:null),!0)}update(){if(!this.ring.visible)return;this.options.walker.isWalkingPath||(this.ring.visible=!1);let e=this.options.movingDestination?.();e&&this.ring.position.set(e.x,e.y+.05,e.z)}layRing(e,t){let{ground:n}=this.options,r=t??n.groundHeight(e.x,e.z),i=this.ring.geometry.getAttribute(`position`);for(let a=0;a<i.count;a++){let o=this.flatRing[a*3],s=this.flatRing[a*3+2],c=t===null?n.groundHeight(e.x+o,e.z+s)-r:0;i.setY(a,Math.max(-.4,Math.min(.4,c)))}i.needsUpdate=!0,this.ring.position.set(e.x,r+.05,e.z),this.ring.visible=!0}dispose(){window.clearTimeout(this.timer),this.picker.dispose(),this.ring.removeFromParent(),this.ring.geometry.dispose(),this.ring.material.dispose(),this.fade.remove()}},hh=280,gh=class{constructor(e){q(this,`options`,void 0),q(this,`device`,Gm()),q(this,`texts`,void 0),q(this,`buttons`,void 0),q(this,`look`,void 0),q(this,`keyboard`,void 0),q(this,`joystick`,void 0),q(this,`listeners`,new AbortController),q(this,`_mode`,`off`),q(this,`fastToggle`,!1),q(this,`rise`,0),q(this,`zoomTarget`,1),q(this,`walkTo`,null),q(this,`goingTo`,null),q(this,`storyPaused`,!1),q(this,`clickTimer`,0),q(this,`storyRest`,0),this.options=e;let{view:t,camera:n}=e;this.texts=ah(e.language),this.buttons=new Um(e.overlay,this.device,this.texts,{onMouseLook:()=>{this.look.isPointerLocked?this.look.exitPointerLock():this.look.requestPointerLock().then(t=>{t||e.notify(this.texts.mouseLookFailed)})},onFastToggle:e=>{this.fastToggle=e},onZoom:e=>this.zoomBy(e),onRise:e=>{this.rise=e}},e.direction,e.buttons),this.buttons.setVisible(!1);let r=()=>this.buttons.dismissHint();this.keyboard=new Xm(e=>this._mode!==`explore`||Ym(e.target),r),this.keyboard.attach(),this.joystick=this.device.isTouch?new Km(this.buttons.bottomLeft,r):null,this.joystick?.attach(),t.classList.add(`hc-view`),this.look=new $m(t,{onTap:(t,n,r)=>{window.clearTimeout(this.clickTimer);let i=()=>{this._mode!==`off`&&e.onTap(t,n)};r&&this._mode===`explore`?this.clickTimer=window.setTimeout(i,hh):i()},onDoubleClick:(t,n)=>{window.clearTimeout(this.clickTimer),this._mode===`explore`&&(this.goTo(t,n)?this.buttons.dismissHint():e.onTap(t,n))},onHover:(t,n)=>e.onHover?.(t,n),onPointerLockChange:t=>{this.buttons.setPointerLocked(t),t&&e.notify(this.texts.mouseLookHint),e.onPointerLockChange?.(t)},onActivity:()=>{this.storyRest=th,this._mode===`explore`&&r()},onZoom:e=>this.zoomBy(e)}),this.look.attach();let{signal:i}=this.listeners;document.addEventListener(`pointerlockerror`,()=>e.notify(this.texts.mouseLookFailed),{signal:i}),window.addEventListener(`keydown`,e=>{if(!(this._mode===`off`||e.ctrlKey||e.metaKey||e.altKey||Ym(e.target))){if(e.key===`+`||e.key===`=`)this.zoomBy(hu.zoomStep);else if(e.key===`-`||e.key===`_`)this.zoomBy(1/hu.zoomStep);else return;e.preventDefault()}},{signal:i}),n.zoom=1}enableWalking(e){this.walkTo?.dispose();let{camera:t,view:n,overlay:r,reducedMotion:i,notify:a}=this.options;this.walkTo=new mh({...e,camera:t,view:n,overlay:r,reducedMotion:i,onNoWay:()=>a(this.texts.cantWalk)})}enableGoingTo(e){this.goingTo?.picker.dispose(),this.goingTo={picker:new eh(e.renderer,e.scene,this.options.camera),when:e.when,go:e.go}}goTo(e,t){if(this.walkTo&&!this.goingTo?.when?.())return this.walkTo.go(e,t);let n=this.goingTo?.picker.pick(e,t,this.options.view);return n?this.goingTo?.go(n)??!1:!1}get mode(){return this._mode}get pointerLocked(){return this.look.isPointerLocked}setMode(e){if(e===this._mode)return;let t=this._mode;this._mode=e,this.options.view.classList.toggle(`is-looking`,e!==`off`),e!==`explore`&&(this.keyboard.reset(),this.joystick?.release(),this.rise=0,this.look.exitPointerLock()),e===`story`&&t===`explore`&&(this.zoomTarget=1),this.look.consume()}setButtonsVisible(e){this.buttons.setVisible(e),e||this.joystick?.release()}setSettings(e,t){this.look.sensitivity=e,this.look.reverse=t}consume(e){let t=this.look.consume();if(this.walkTo?.update(),this._mode===`off`)return{x:0,y:0,fast:!1,yaw:0,pitch:0,rise:0};this.updateZoom(e);let{zoom:n}=this.options.camera,r={x:0,y:0,fast:!1,yaw:t.yaw/n,pitch:t.pitch/n,rise:0};if(this._mode===`explore`){let e=this.keyboard.intent();r.x=Math.max(-1,Math.min(1,e.x+(this.joystick?.x??0))),r.y=Math.max(-1,Math.min(1,e.y+(this.joystick?.y??0))),r.fast=e.fast||this.fastToggle,r.rise=this.rise}return r}get fieldOfView(){return vu(this.options.camera.aspect)}zoomBy(e){this._mode!==`off`&&(this.zoomTarget=e===0?1:Math.min(hu.maxZoom,Math.max(1,this.zoomTarget*e)),this.storyRest=th,this.zoomTarget>1&&this._mode===`explore`&&this.buttons.dismissHint())}resetZoom(){let{camera:e}=this.options;this.zoomTarget=1,e.zoom!==1&&(e.zoom=1,e.updateProjectionMatrix(),this.buttons.setZoom(1))}updateZoom(e){let{camera:t,reducedMotion:n}=this.options;this._mode===`story`&&this.zoomTarget>1&&!this.storyPaused&&(this.storyRest-=e,this.storyRest<0&&(this.zoomTarget=1));let r=t.zoom;if(Math.abs(r-this.zoomTarget)<.001)return;let i=this._mode===`story`&&this.zoomTarget===1?2.2:14;t.zoom=n()||Math.abs(r-this.zoomTarget)<.005?this.zoomTarget:r+(this.zoomTarget-r)*(1-Math.exp(-i*e)),t.updateProjectionMatrix(),this.buttons.setZoom(t.zoom)}exitPointerLock(){this.look.exitPointerLock()}setPickable(e){this.options.view.classList.toggle(`is-pickable`,e)}dispose(){window.clearTimeout(this.clickTimer),this.listeners.abort(),this.walkTo?.dispose(),this.goingTo?.picker.dispose(),this.look.detach(),this.keyboard.detach(),this.joystick?.detach(),this.buttons.remove()}};function _h(e,t=!0){let n=ah(e);return{desktop:[n.desktopMove,n.desktopLook,...t?[n.desktopWalk]:[],n.desktopZoom],touch:[n.touchMove,n.touchLook,n.touchZoom]}}var vh=class{constructor(){q(this,`vx`,0),q(this,`vz`,0),q(this,`speedMultiplier`,1),q(this,`path`,null)}get speed(){return Math.hypot(this.vx,this.vz)}get isWalkingPath(){return this.path!==null}walkPath(e){e.length>0&&(this.path={points:e,index:0,autoTurn:!0,best:1/0,stalled:0})}cancelWalk(){this.path=null}looked(){this.path&&(this.path.autoTurn=!1)}stop(){this.vx=this.vz=0,this.path=null}steer(e,t,n,r,i,a=1){let o=Math.min(Math.max(e,0),mu.maxFrameTime),{x:s,y:c}=t,l=Math.hypot(s,c);l>1&&(s/=l,c/=l);let u=(t.fast?mu.fastSpeed:mu.walkSpeed)*this.speedMultiplier*a,d=l>.01;d&&(this.path=null);let f,p,m=d,h=this.path?this.followPath(o,u,n,r,i):null;if(h)f=h.vx,p=h.vz,i=h.yaw,m=!0;else{let e=Math.sin(i),t=Math.cos(i);f=(-e*c+t*s)*u,p=(-t*c-e*s)*u}let g=1-Math.exp(-(m?mu.acceleration:mu.deceleration)*o);return this.vx+=(f-this.vx)*g,this.vz+=(p-this.vz)*g,!m&&this.speed<.02&&(this.vx=this.vz=0),i}settle(e,t,n){if(e<=0)return;let r=t/e,i=n/e;Math.hypot(r,i)<this.speed-.05&&(this.vx=r,this.vz=i)}followPath(e,t,n,r,i){let a=this.path;if(!a)return null;let o=a.points[a.index],s=Math.hypot(o.x-n,o.z-r);for(;a.index<a.points.length-1&&s<.7;)o=a.points[++a.index],a.best=1/0,a.stalled=0,s=Math.hypot(o.x-n,o.z-r);let c=a.index===a.points.length-1;if(c&&s<.25)return this.path=null,null;if(s<a.best-.05)a.best=s,a.stalled=0;else if((a.stalled+=e)>1.2)return this.path=null,null;let l=o.x-n,u=o.z-r;a.autoTurn&&s>.3&&(i=bu(i+bu(Math.atan2(-l,-u)-i)*(1-Math.exp(-4.5*e))));let d=c?Math.min(t,Math.max(.5,s*2.2)):t;return{vx:l/s*d,vz:u/s*d,yaw:i}}},yh=1.7,bh=.35,xh=.2,Sh=class{constructor(e){q(this,`controls`,void 0),q(this,`eye`,new V),q(this,`pointer`,null),q(this,`onTap`,null),q(this,`onInspect`,null),q(this,`onBlocked`,null),q(this,`camera`,void 0),q(this,`canvas`,void 0),q(this,`walk`,void 0),q(this,`getSettings`,void 0),q(this,`walker`,new vh),q(this,`head`,void 0),q(this,`listeners`,new AbortController),q(this,`x`,0),q(this,`z`,0),q(this,`feet`,0),q(this,`feetSmooth`,0),q(this,`yaw`,0),q(this,`pitch`,0),q(this,`blockedTimer`,0),q(this,`euler`,new yn(0,0,0,`YXZ`)),this.camera=e.camera,this.canvas=e.canvas,this.walk=e.walk,this.getSettings=e.getSettings,this.head=new rh(e.camera),this.controls=new gh({view:e.canvas,overlay:e.touchRoot,camera:e.camera,language:e.language,direction:e.direction,reducedMotion:e.reducedMotion,notify:e.notify,onTap:(e,t)=>{let n=this.toNdc(e,t);this.onTap?.(n.x,n.y)},onHover:(e,t)=>{this.pointer=e===null||t===null?null:this.toNdc(e,t)}}),this.controls.enableWalking({renderer:e.renderer,scene:e.scene,walker:this.walker,ground:{groundHeight:(e,t)=>this.walk.groundHeight(e,t),isFree:(e,t)=>this.inBounds(e,t)&&!this.walk.blocked(e,t,.47)&&!Dm(this.walk,e,t),canStep:(e,t)=>Em(this.walk,e.x,e.z,this.walk.groundHeight(e.x,e.z),t.x,t.z)},position:()=>({x:this.x,z:this.z}),place:({x:e,z:t})=>this.stand(e,t)}),window.addEventListener(`keydown`,e=>{e.code!==`KeyE`||e.repeat||e.ctrlKey||e.metaKey||e.altKey||this.controls.mode!==`explore`||e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))||this.onInspect?.()},{signal:this.listeners.signal})}toNdc(e,t){let n=this.canvas.getBoundingClientRect();return{x:(e-n.left)/Math.max(1,n.width)*2-1,y:-((t-n.top)/Math.max(1,n.height)*2-1)}}setMode(e,t){this.controls.setMode(e),this.controls.setButtonsVisible(t),e!==`explore`&&this.controls.setPickable(!1)}spawn(e){let{x:t,z:n}=e;if(!this.isOpen(t,n))e:for(let e=1;e<=30;e+=1)for(let r=0;r<16;r++){let i=r/16*Math.PI*2,a=t+Math.cos(i)*e,o=n+Math.sin(i)*e;if(this.isOpen(a,o)){t=a,n=o;break e}}this.yaw=bu(e.yaw),this.pitch=yu(e.pitch??0),this.stand(t,n)}placeAt(e,t,n){let r=this.walk.groundHeight(e.x,e.z);return!this.inBounds(e.x,e.z)||Math.abs(e.y-yh-r)>5||!this.isOpen(e.x,e.z)?!1:(this.yaw=bu(t),this.pitch=yu(n),this.stand(e.x,e.z),!0)}stand(e,t){this.x=e,this.z=t,this.feet=this.feetSmooth=this.walk.groundHeight(e,t),this.walker.stop(),this.head.release(),this.applyCamera(0)}inBounds(e,t){return Math.hypot(e,t)<this.walk.boundsRadius}isOpen(e,t){return!this.walk.blocked(e,t,bh)&&!Dm(this.walk,e,t)}get position(){return{x:this.x,y:this.feet,z:this.z}}followStory(e,t,n){let r=this.getSettings();this.controls.setSettings(r.lookSensitivity,r.reverseDrag);let i=this.controls.consume(e);this.head.look(i.yaw,i.pitch),this.head.before(),n(),this.head.after(t?0:e),this.controls.storyPaused=t}update(e){let{dt:t}=e,{walker:n}=this,r=this.getSettings();this.controls.setSettings(r.lookSensitivity,r.reverseDrag),n.speedMultiplier=r.walkSpeed;let i=this.controls.consume(t);(i.yaw!==0||i.pitch!==0)&&(this.yaw=bu(this.yaw+i.yaw),this.pitch=yu(this.pitch+i.pitch),n.looked());let{x:a,z:o}=this;this.yaw=n.steer(t,i,a,o,this.yaw);let s=n.vx*t,c=n.vz*t,l=Math.ceil(Math.hypot(s,c)/xh);for(let e=0;e<l;e++)this.move(s/l,c/l);n.settle(t,this.x-a,this.z-o),this.feet=this.walk.groundHeight(this.x,this.z),this.blockedTimer=Math.max(0,this.blockedTimer-t),this.applyCamera(t)}move(e,t){this.tryMove(this.x+e,this.z+t)||Math.abs(e)>1e-6&&this.tryMove(this.x+e,this.z)||Math.abs(t)>1e-6&&this.tryMove(this.x,this.z+t)}tryMove(e,t){let n=this.walk;if(!this.inBounds(e,t))return this.blocked(`edge`),!1;if(n.blocked(e,t,bh))return!1;let r=n.groundHeight(e,t);return Em(n,this.x,this.z,this.feet,e,t)?(this.x=e,this.z=t,this.feet=r,!0):(this.blocked(`steep`),!1)}blocked(e){this.blockedTimer>0||(this.blockedTimer=.5,this.onBlocked?.(e))}applyCamera(e){this.feetSmooth=e>0?Pu(this.feetSmooth,this.feet,14,e):this.feet,Math.abs(this.feetSmooth-this.feet)>2&&(this.feetSmooth=this.feet),this.eye.set(this.x,this.feetSmooth+yh,this.z),this.camera.position.copy(this.eye),this.euler.set(this.pitch,this.yaw,0,`YXZ`),this.camera.quaternion.setFromEuler(this.euler);let{fieldOfView:t}=this.controls;Math.abs(this.camera.fov-t)>.01&&(this.camera.fov=t,this.camera.updateProjectionMatrix())}dispose(){this.listeners.abort(),this.controls.dispose()}},Ch=32,wh=`
attribute float aAlpha;
attribute float aScale;
uniform float uTime;
uniform float uPulse;
varying vec2 vUv;
varying float vAlpha;
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec4 mv = viewMatrix * vec4(center, 1.0);
  float dist = max(-mv.z, 0.1);
  float pulse = 1.0 + uPulse * 0.08 * sin(uTime * 2.4 + center.x * 0.1);
  float size = dist * 0.032 * aScale * pulse;
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vAlpha = aAlpha;
}
`,Th=`
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = length(vUv) * 2.0;
  float ring = smoothstep(0.52, 0.58, r) * (1.0 - smoothstep(0.66, 0.72, r));
  float outline = smoothstep(0.46, 0.52, r) * (1.0 - smoothstep(0.72, 0.8, r));
  float diamond = 1.0 - smoothstep(0.17, 0.21, abs(vUv.x * 2.0) + abs(vUv.y * 2.0));
  float glow = exp(-r * 4.0) * 0.25;
  vec3 warm = vec3(1.0, 0.87, 0.58);
  float a = max(max(ring, diamond), glow);
  vec3 col = mix(vec3(0.05, 0.04, 0.03), warm, clamp((ring + diamond + glow) / max(a, 1e-3), 0.0, 1.0));
  float alpha = max(a, outline * 0.45) * vAlpha;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
}
`,Eh=class{constructor(e){q(this,`object`,new Ln),q(this,`camera`,void 0),q(this,`items`,[]),q(this,`raycaster`,new ro),q(this,`ndc`,new B),q(this,`hits`,[]),q(this,`markers`,void 0),q(this,`markerMat`,void 0),q(this,`markerGeo`,void 0),q(this,`alpha`,void 0),q(this,`scale`,void 0),q(this,`anchor`,new V),q(this,`m4`,new ln),q(this,`fades`,new Float32Array(128)),q(this,`result`,{id:`trench`,distance:0}),this.object.name=`interactions`,this.camera=e.camera,this.markerGeo=new Hi(1,1),this.alpha=new pi(new Float32Array(Ch),1),this.scale=new pi(new Float32Array(Ch).fill(1),1),this.alpha.setUsage(et),this.scale.setUsage(et),this.markerGeo.setAttribute(`aAlpha`,this.alpha),this.markerGeo.setAttribute(`aScale`,this.scale),this.markerMat=new $i({vertexShader:wh,fragmentShader:Th,uniforms:{uTime:{value:0},uPulse:{value:1}},transparent:!0,depthWrite:!1,depthTest:!0,toneMapped:!1,blending:1}),this.markers=new xi(this.markerGeo,this.markerMat,Ch),this.markers.instanceMatrix.setUsage(et),this.markers.frustumCulled=!1,this.markers.renderOrder=20,this.markers.count=0,this.object.add(this.markers)}register(e){this.items.push(...e)}focusCenter(e){return this.cast(0,0,e)}pickAt(e,t,n){return this.cast(e,t,n)?.id??null}cast(e,t,n){this.ndc.set(e,t),this.camera.updateMatrixWorld(),this.raycaster.setFromCamera(this.ndc,this.camera);let r=this.raycaster.ray,i=null,a=1/0;for(let e of this.items){if(!e.isAvailable(n))continue;this.raycaster.far=e.maxDistance,this.hits.length=0,this.raycaster.intersectObjects(e.targets,!1,this.hits);let t=this.hits[0];t&&t.distance<a&&(a=t.distance,i=e.id)}this.raycaster.far=1/0;let o=i?a:1500,s=this.terrainHit(o);return i&&s<a-1&&(i=null,a=1/0),!i&&r.direction.y>.2&&s>=o&&n.wind>.25&&(i=`the-wind`,a=0),i?(this.result.id=i,this.result.distance=a,this.result):null}terrainHit(e){let t=this.raycaster.ray.origin,n=this.raycaster.ray.direction,r=.5;for(;r<e;){let e=t.x+n.x*r;if(t.y+n.y*r<Q(e,t.z+n.z*r))return r;r+=Math.min(8,.6+r*.03)}return e}update(e,t,n){this.markerMat.uniforms.uTime.value=e.time,this.markerMat.uniforms.uPulse.value=+!e.reducedMotion;let r=e.camera.position,i=0;for(let a=0;a<this.items.length&&i<Ch;a++){let o=this.items[a],s=0,c=!1;if(t&&o.anchor&&o.isAvailable(e.env)&&o.anchor(this.anchor,e.env)){let e=this.anchor.distanceTo(r),t=Math.min(1,Math.max(0,(e-3)/4)),a=1-Math.min(1,Math.max(0,(e-o.maxDistance*.75)/(o.maxDistance*.25))),l=n.includes(o.id);s=t*a*(l?.95:.5),c=!0,this.scale.setX(i,l?1.15:.85)}let l=this.fades[a]+(s-this.fades[a])*Math.min(1,e.dt*4);this.fades[a]=e.dt>0?l:s,!c||this.fades[a]<.01||(this.m4.makeTranslation(this.anchor.x,this.anchor.y,this.anchor.z),this.markers.setMatrixAt(i,this.m4),this.alpha.setX(i,this.fades[a]),i++)}this.markers.count=i,this.markers.instanceMatrix.needsUpdate=!0,this.alpha.needsUpdate=!0,this.scale.needsUpdate=!0}dispose(){this.markerGeo.dispose(),this.markerMat.dispose(),this.object.clear()}},Dh=`Tanzil Quran Text (Uthmani, Version 1.1)
 Copyright (C) 2007-2026 Tanzil Project
 License: Creative Commons Attribution 3.0
 This copy of the Quran text is carefully produced, highly
 verified and continuously monitored by a group of specialists
 at Tanzil Project.
 TERMS OF USE:
 - Permission is granted to copy and distribute verbatim copies
   of this text, but CHANGING IT IS NOT ALLOWED.
 - This Quran text can be used in any website or application,
   provided that its source (Tanzil Project) is clearly indicated,
   and a link is made to tanzil.net to enable users to keep
   track of changes.
 - This copyright notice shall be included in all verbatim copies
   of the text, and shall be reproduced appropriately in all files
   derived from or containing substantial portion of this text.
 Please check updates at: http://tanzil.net/updates/`,Oh={"33:9":`يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱذْكُرُوا۟ نِعْمَةَ ٱللَّهِ عَلَيْكُمْ إِذْ جَآءَتْكُمْ جُنُودٌ فَأَرْسَلْنَا عَلَيْهِمْ رِيحًا وَجُنُودًا لَّمْ تَرَوْهَا ۚ وَكَانَ ٱللَّهُ بِمَا تَعْمَلُونَ بَصِيرًا`,"33:10":`إِذْ جَآءُوكُم مِّن فَوْقِكُمْ وَمِنْ أَسْفَلَ مِنكُمْ وَإِذْ زَاغَتِ ٱلْأَبْصَٰرُ وَبَلَغَتِ ٱلْقُلُوبُ ٱلْحَنَاجِرَ وَتَظُنُّونَ بِٱللَّهِ ٱلظُّنُونَا۠`,"33:11":`هُنَالِكَ ٱبْتُلِىَ ٱلْمُؤْمِنُونَ وَزُلْزِلُوا۟ زِلْزَالًا شَدِيدًا`,"33:12":`وَإِذْ يَقُولُ ٱلْمُنَٰفِقُونَ وَٱلَّذِينَ فِى قُلُوبِهِم مَّرَضٌ مَّا وَعَدَنَا ٱللَّهُ وَرَسُولُهُۥٓ إِلَّا غُرُورًا`,"33:13":`وَإِذْ قَالَت طَّآئِفَةٌ مِّنْهُمْ يَٰٓأَهْلَ يَثْرِبَ لَا مُقَامَ لَكُمْ فَٱرْجِعُوا۟ ۚ وَيَسْتَـْٔذِنُ فَرِيقٌ مِّنْهُمُ ٱلنَّبِىَّ يَقُولُونَ إِنَّ بُيُوتَنَا عَوْرَةٌ وَمَا هِىَ بِعَوْرَةٍ ۖ إِن يُرِيدُونَ إِلَّا فِرَارًا`,"33:14":`وَلَوْ دُخِلَتْ عَلَيْهِم مِّنْ أَقْطَارِهَا ثُمَّ سُئِلُوا۟ ٱلْفِتْنَةَ لَـَٔاتَوْهَا وَمَا تَلَبَّثُوا۟ بِهَآ إِلَّا يَسِيرًا`,"33:15":`وَلَقَدْ كَانُوا۟ عَٰهَدُوا۟ ٱللَّهَ مِن قَبْلُ لَا يُوَلُّونَ ٱلْأَدْبَٰرَ ۚ وَكَانَ عَهْدُ ٱللَّهِ مَسْـُٔولًا`,"33:16":`قُل لَّن يَنفَعَكُمُ ٱلْفِرَارُ إِن فَرَرْتُم مِّنَ ٱلْمَوْتِ أَوِ ٱلْقَتْلِ وَإِذًا لَّا تُمَتَّعُونَ إِلَّا قَلِيلًا`,"33:17":`قُلْ مَن ذَا ٱلَّذِى يَعْصِمُكُم مِّنَ ٱللَّهِ إِنْ أَرَادَ بِكُمْ سُوٓءًا أَوْ أَرَادَ بِكُمْ رَحْمَةً ۚ وَلَا يَجِدُونَ لَهُم مِّن دُونِ ٱللَّهِ وَلِيًّا وَلَا نَصِيرًا`,"33:18":`۞ قَدْ يَعْلَمُ ٱللَّهُ ٱلْمُعَوِّقِينَ مِنكُمْ وَٱلْقَآئِلِينَ لِإِخْوَٰنِهِمْ هَلُمَّ إِلَيْنَا ۖ وَلَا يَأْتُونَ ٱلْبَأْسَ إِلَّا قَلِيلًا`,"33:19":`أَشِحَّةً عَلَيْكُمْ ۖ فَإِذَا جَآءَ ٱلْخَوْفُ رَأَيْتَهُمْ يَنظُرُونَ إِلَيْكَ تَدُورُ أَعْيُنُهُمْ كَٱلَّذِى يُغْشَىٰ عَلَيْهِ مِنَ ٱلْمَوْتِ ۖ فَإِذَا ذَهَبَ ٱلْخَوْفُ سَلَقُوكُم بِأَلْسِنَةٍ حِدَادٍ أَشِحَّةً عَلَى ٱلْخَيْرِ ۚ أُو۟لَٰٓئِكَ لَمْ يُؤْمِنُوا۟ فَأَحْبَطَ ٱللَّهُ أَعْمَٰلَهُمْ ۚ وَكَانَ ذَٰلِكَ عَلَى ٱللَّهِ يَسِيرًا`,"33:20":`يَحْسَبُونَ ٱلْأَحْزَابَ لَمْ يَذْهَبُوا۟ ۖ وَإِن يَأْتِ ٱلْأَحْزَابُ يَوَدُّوا۟ لَوْ أَنَّهُم بَادُونَ فِى ٱلْأَعْرَابِ يَسْـَٔلُونَ عَنْ أَنۢبَآئِكُمْ ۖ وَلَوْ كَانُوا۟ فِيكُم مَّا قَٰتَلُوٓا۟ إِلَّا قَلِيلًا`,"33:21":`لَّقَدْ كَانَ لَكُمْ فِى رَسُولِ ٱللَّهِ أُسْوَةٌ حَسَنَةٌ لِّمَن كَانَ يَرْجُوا۟ ٱللَّهَ وَٱلْيَوْمَ ٱلْـَٔاخِرَ وَذَكَرَ ٱللَّهَ كَثِيرًا`,"33:22":`وَلَمَّا رَءَا ٱلْمُؤْمِنُونَ ٱلْأَحْزَابَ قَالُوا۟ هَٰذَا مَا وَعَدَنَا ٱللَّهُ وَرَسُولُهُۥ وَصَدَقَ ٱللَّهُ وَرَسُولُهُۥ ۚ وَمَا زَادَهُمْ إِلَّآ إِيمَٰنًا وَتَسْلِيمًا`,"33:23":`مِّنَ ٱلْمُؤْمِنِينَ رِجَالٌ صَدَقُوا۟ مَا عَٰهَدُوا۟ ٱللَّهَ عَلَيْهِ ۖ فَمِنْهُم مَّن قَضَىٰ نَحْبَهُۥ وَمِنْهُم مَّن يَنتَظِرُ ۖ وَمَا بَدَّلُوا۟ تَبْدِيلًا`,"33:24":`لِّيَجْزِىَ ٱللَّهُ ٱلصَّٰدِقِينَ بِصِدْقِهِمْ وَيُعَذِّبَ ٱلْمُنَٰفِقِينَ إِن شَآءَ أَوْ يَتُوبَ عَلَيْهِمْ ۚ إِنَّ ٱللَّهَ كَانَ غَفُورًا رَّحِيمًا`,"33:25":`وَرَدَّ ٱللَّهُ ٱلَّذِينَ كَفَرُوا۟ بِغَيْظِهِمْ لَمْ يَنَالُوا۟ خَيْرًا ۚ وَكَفَى ٱللَّهُ ٱلْمُؤْمِنِينَ ٱلْقِتَالَ ۚ وَكَانَ ٱللَّهُ قَوِيًّا عَزِيزًا`,"33:26":`وَأَنزَلَ ٱلَّذِينَ ظَٰهَرُوهُم مِّنْ أَهْلِ ٱلْكِتَٰبِ مِن صَيَاصِيهِمْ وَقَذَفَ فِى قُلُوبِهِمُ ٱلرُّعْبَ فَرِيقًا تَقْتُلُونَ وَتَأْسِرُونَ فَرِيقًا`,"33:27":`وَأَوْرَثَكُمْ أَرْضَهُمْ وَدِيَٰرَهُمْ وَأَمْوَٰلَهُمْ وَأَرْضًا لَّمْ تَطَـُٔوهَا ۚ وَكَانَ ٱللَّهُ عَلَىٰ كُلِّ شَىْءٍ قَدِيرًا`},kh={meta:{id:`ckb.hevi`,language:`ckb`,kind:`translation`,title:`وەرگێڕانی هێڤی`,translator:`ئەلەند کاوە عەلی ئەحمەد`,translatorLatin:`Aland Kawa Ali Ahmad`,firstPublished:2024,source:`Hevi database (E_Hevi.db), table Ayats, column hevi`,sourceUrl:``,license:`© Aland Kawa Ali Ahmad. All rights reserved; used in this experience with the translator’s permission.`,retrieved:`2026-10-10`,notice:`Hevi translation of the meanings of the Quran into Central Kurdish (Sorani). Do not copy without the translator’s permission.`},verses:{"33:9":`ئەی ئەوانەی کە ئیمانتان هێناوە! یادی نیعمەتی خودا بکەن بەسەرتانەوە دەمێک لەشکرگەلێک بۆتان هاتن، دەستبەجێ بایەک و لەشکرگەلێکمان بۆ سەریان نارد بەبێ ئەوەی ئێوە ئەوە بیبینن. خودا هەردەم بە هەرچییەک ئێوە بیکەن زاتێکی فرەبین بووە.`,"33:10":`دەمێک لەسەرووتانەوە و لەخوارووتانەوە بۆتان هاتن، دەمێکیش بیناییی چاوان ئەبڵەق بوون و دڵەکان بە گەرووەکان گەیشتن و بەبەردەوامی گومانی جۆراوجۆرتان بە خودا دەبرد.`,"33:11":`لەو کات و شوێنەدا ئاساییشبەخشان بەسەختی هەڵسەنگێنران و بەڕاوەشاندنێکی توندوتیژ ڕاوەشێنران.`,"33:12":`دەمێکیش دووڕووان و ئەوانەی کە نەخۆشییەک لەنێو دڵیانە گوتیان: «خودا و پەیامبەرەکەی هیچ بەڵێنێکی پێمان نەداوە، بەدەر لە فریودان!»`,"33:13":`دەمێکیش تایفەیەکیان گوتی: «ئەی خەڵکی یەسریب! پێگەتان نابێت، دەی بگەڕێنەوە.» کۆمجیایەکیشیان داوای ئیزنیان لە هەواڵدەر دەکرد، دەیانگوت: «بەڕاستی شەوگەکانمان بەرمەترسین.» بەبێ ئەوەی بەرمەترسی بن، لە ڕاستیدا ئەوانە هەر ڕاکردنیان گەرەک بوو.`,"33:14":`ئەگەریش لەلایەکانییەوە بۆ سەریان وەژوور بهاتنایە، دواتر داوای فێڵیان لێ بکرایە، بۆی دەچوون؛ دوایشیاننەدەخست، مەگەر تۆزەماوەیەک نەبێت.`,"33:15":`هەرچەندە پێشتر پەیمانیان بە خودا دابوو کە پشت هەڵناکەن؛ پەیمانی خودا هەردەم بەپەرسیارێتی بووە.`,"33:16":`بڵێ: «هەرگیز ڕاکردن سوودتان پێ ناگەیەنێت ئەگەر لە مردن یان کوشتن ڕاتانکردبێت؛ لەو کاتەدا تۆزێک نەبێت، خۆشی نابینن.»`,"33:17":`بڵێ: «کێیە ئەو کەسەی کە ئێوە لەدەست خودا دەپارێزێت ئەگەر دزێوییەک یان میهرێکی بۆ ئێوە گەرەک بووبێت؟» لەخوارووی خوداوە هیچ لاگرێک و لووتکەبەخشێک بۆ خۆیان دەستناکەوێت.`,"33:18":`بەدڵنیاییەوە خودا ساردکەرەوانتان دەزانێت، ئەوانەیش کە بە برایانیان دەڵێن: «بۆ لای ئێمە وەرن.» بەرەو زەبر نایەن، تۆزێک نەبێت.`,"33:19":`لەبەرانبەرتان ڕژدن. جا دەمێک ترس هاتبێتە ئاراوە، دیوتن کە سەرنجت دەدەن، چاوانیان وەک ئەو کەسە دەسووڕێت کە لە سەرەمەرگدا بێهۆشی بەسەردا دێت. جا دەمێک ترسەکە ڕەویبێتەوە، بەزمانێکی تیژەوە زمانیان لێتان درێژ کردووە؛ بەرانبەر چاکە ڕژدن. کەسانی وەها ئیمانیان نەهێناوە بۆیە خودا کردەوەکانیانی هەڵوەشاندووەتەوە، ئەوەیش لەسەر خودا هەردەم زۆر ئاسان بووە.`,"33:20":`هێشتا هەژماری دەکەن کە لایەنەکان نەڕۆیشتوون. ئەگەریش لایەنەکان بێنەوە، فرەخواز دەبن کە دوورنشین بوونایە، لەنێو ئەعرابییەکاندا بوونایە، (لەوێوە) لەبارەی گەرمەهەواڵتانەوە بپرسن. ئەگەریش لەنێو ئێوە بوونایە، نەدەجەنگان، زۆر بەکەمی نەبێت.`,"33:21":`بەڕاستی لە پەیامبەری خودادا بۆ ئێوە هەردەم سەرمەشقێکی جوان هەبووە بۆ هەرکێ کە هەردەم ئاواتەخوازی خودا و ڕۆژی دوایی بووبێت و گەلێک یادی خودای کردبێت.`,"33:22":`کە ئاساییشبەخشان لایەنەکانیان بینی، گوتیان: «ئەمە ئەو بەڵێنەیە کە خودا و پەیامبەرەکەی بە ئێمەیان دابوو؛ خودا و پەیامبەرەکەی ڕاستیان فەرموو.» تەنیا ئیمانێکی تایبەت و ملکەچبوونێکی تایبەتی بۆیان پتر کرد.`,"33:23":`لە ئاساییشبەخشاندا پیاوانێک هەن کە لەو پەیمانەدا ڕاستیان کردووە کە بە خودایان دابوو، جا تێیاندایە کە شانەزری خۆی بەجێهێنا و تێیاندایە کە چاوەڕوانە، هیچ گۆڕانکارییەکیشیان (لە بەڵێنی خۆیاندا) نەکردووە.`,"33:24":`تا خودا پاداشتی ڕاستان بە ڕاستێتیی خۆیان بداتەوە و دووڕووان ئەشکەنجە بدات ئەگەر ویستی هەبووبێت یان تۆبە بۆ سەریان بکات. بەدڵنیاییەوە خودا هەردەم زاتێکی زۆر گوناهپۆش و زۆر میهربەخش بووە.`,"33:25":`خودا ئەوانەیشی بەهەڵچوونی خۆیانەوە گەڕاندەوە کە ڕاستییان پۆشیوە، هیچ خێرێکیان بەدەست نەهێنا. خودا ئاساییشبەخشانی لەدەست جەنگ سەلامەت کرد. خودا هەردەم زاتێکی بەهێز و پڕشکۆ بووە.`,"33:26":`ئەو ئەهلی کیتابیانەیشی لە قەڵابەندەکانیانەوە هێنایە خوار کە پاڵپشتیی ئەوانیان کرد، تۆقینیشی بۆ نێو دڵانیان فڕێ دا؛ کۆمجیایەک ئێوە دەتانکوشتن، کۆمجیایەکیش ئێوە بەدیل دەتانگرتن.`,"33:27":`ئێوەیشی بە میراتگری زەوییان و خانووەکانیان و پارەکانیان گێڕا، زەوییەکیش کە پێتان پێیدا نەنابوو. خودا هەردەم بەسەر هەموو شتێکەوە زاتێکی فرەتوانە.`}},Ah={meta:{id:`ar.muyassar`,language:`ar`,kind:`tafsir`,title:`التفسير الميسر`,translator:`مجمع الملك فهد لطباعة المصحف الشريف`,translatorLatin:`King Fahd Glorious Quran Printing Complex`,firstPublished:2009,source:`Tanzil Project translation file ar.muyassar`,sourceUrl:`https://tanzil.net/trans/`,license:`Published by the King Fahd Glorious Quran Printing Complex; distributed by the Tanzil Project for non-commercial use with attribution.`,retrieved:`2026-10-10`,notice:`# --------------------------------------------------------------------
#
#  Quran Translation
#  Name: تفسير المیسر
#  Translator: King Fahad Quran Complex
#  Language: Arabic
#  ID: ar.muyassar
#  Last Update: January 7, 2011
#  Source: Tanzil.net
#
# --------------------------------------------------------------------`},verses:{"33:9":`يا معشر المؤمنين اذكروا نعمة الله تعالى التي أنعمها عليكم في "المدينة" أيام غزوة الأحزاب -وهي غزوة الخندق-، حين اجتمع عليكم المشركون من خارج "المدينة"، واليهود والمنافقون من "المدينة" وما حولها، فأحاطوا بكم، فأرسلنا على الأحزاب ريحًا شديدة اقتلعت خيامهم ورمت قدورهم، وأرسلنا ملائكة من السماء لم تروها، فوقع الرعب في قلوبهم. وكان الله بما تعملون بصيرًا، لا يخفى عليه من ذلك شيء.`,"33:10":`اذكروا إذ جاؤوكم مِن فوقكم من أعلى الوادي من جهة المشرق، ومن أسفل منكم من بطن الوادي من جهة المغرب، وإذ شخصت الأبصار من شدة الحَيْرة والدهشة، وبلغت القلوب الحناجر من شدة الرعب، وغلب اليأس المنافقين، وكثرت الأقاويل، وتظنون بالله الظنون السيئة أنه لا ينصر دينه، ولا يعلي كلمته.`,"33:11":`في ذلك الموقف العصيب اختُبر إيمان المؤمنين ومُحِّص القوم، وعُرف المؤمن من المنافق، واضطربوا اضطرابًا شديدًا بالخوف والقلق؛ ليتبين إيمانهم ويزيد يقينهم.`,"33:12":`وإذ يقول المنافقون والذين في قلوبهم شك، وهم ضعفاء الإيمان: ما وعدنا الله ورسوله من النصر والتمكين إلا باطلا من القول وغرورًا، فلا تصدقوه.`,"33:13":`واذكر -أيها النبي- قول طائفة من المنافقين منادين المؤمنين من أهل "المدينة": يا أهل "يثرب"(وهو الاسم القديم "للمدينة") لا إقامة لكم في معركة خاسرة، فارجعوا إلى منازلكم داخل "المدينة"، ويستأذن فريق آخر من المنافقين الرسول صلى الله عليه وسلم بالعودة إلى منازلهم بحجة أنها غير محصنة، فيخشون عليها، والحق أنها ليست كذلك، وما قصدوا بذلك إلا الفرار من القتال.`,"33:14":`ولو دخل جيش الأحزاب "المدينة" من جوانبها، ثم سئل هؤلاء المنافقون الشرك بالله والرجوع عن الإسلام، لأجابوا إلى ذلك مبادرين، وما تأخروا عن الشرك إلا يسيرًا.`,"33:15":`ولقد كان هؤلاء المنافقون عاهدوا الله على يد رسوله من قبل غزوة الخندق، لا يفرُّون إن شهدوا الحرب، ولا يتأخرون إذا دعوا إلى الجهاد، ولكنهم خانوا عهدهم، وسيحاسبهم الله على ذلك، ويسألهم عن ذلك العهد، وكان عهد الله مسؤولا عنه، محاسَبًا عليه.`,"33:16":`قل -أيها النبي- لهؤلاء المنافقين: لن ينفعكم الفرار من المعركة خوفًا من الموت أو القتل؛ فإن ذلك لا يؤخر آجالكم، وإن فررتم فلن تتمتعوا في هذه الدنيا إلا بقدر أعماركم المحدودة، وهو زمن يسير جدًا بالنسبة إلى الآخرة.`,"33:17":`قل -أيها النبي- لهم: مَن ذا الذي يمنعكم من الله، أو يجيركم مِن عذابه، إن أراد بكم سوءًا، أو أراد بكم رحمة، فإنه المعطي المانع الضارُّ النافع؟ ولا يجد هؤلاء المنافقون لهم من دون الله وليًّا يواليهم، ولا نصيرًا ينصرهم.`,"33:18":`إن الله يعلم المثبطين عن الجهاد في سبيل الله، والقائلين لإخوانهم: تعالوا وانضموا إلينا، واتركوا محمدًا، فلا تشهدوا معه قتالا؛ فإنا نخاف عليكم الهلاك بهلاكه، وهم مع تخذيلهم هذا لا يأتون القتال إلا نادرًا؛ رياء وسمعة وخوف الفضيحة.`,"33:19":`بُخَلاء عليكم -أيها المؤمنون- بالمال والنفس والجهد والمودة لما في نفوسهم من العداوة والحقد؛ حبًا في الحياة وكراهة للموت، فإذا حضر القتال خافوا الهلاك ورأيتهم ينظرون إليك، تدور أعينهم لذهاب عقولهم؛ خوفًا من القتل وفرارًا منه كدوران عين مَن حضره الموت، فإذا انتهت الحرب وذهب الرعب رموكم بألسنة حداد مؤذية، وتراهم عند قسمة الغنائم بخلاء وحسدة، أولئك لم يؤمنوا بقلوبهم، فأذهب الله ثواب أعمالهم، وكان ذلك على الله يسيرًا.`,"33:20":`يظن المنافقون أن الأحزاب الذين هزمهم الله تعالى شر هزيمة لم يذهبوا؛ ذلك من شدة الخوف والجبن، ولو عاد الأحزاب إلى "المدينة" لتمنَّى أولئك المنافقون أنهم كانوا غائبين عن "المدينة" بين أعراب البادية، يستخبرون عن أخباركم ويسألون عن أنبائكم، ولو كانوا فيكم ما قاتلوا معكم إلا قليلا لكثرة جبنهم وذلتهم وضعف يقينهم.`,"33:21":`لقد كان لكم -أيها المؤمنون- في أقوال رسول الله صلى الله عليه وسلم وأفعاله وأحواله قدوة حسنة تتأسون بها، فالزموا سنته، فإنما يسلكها ويتأسى بها مَن كان يرجو الله واليوم الآخر، وأكثرَ مِن ذكر الله واستغفاره، وشكره في كل حال.`,"33:22":`ولمَّا شاهد المؤمنون الأحزاب الذين تحزَّبوا حول "المدينة" وأحاطوا بها، تذكروا أن موعد النصر قد قرب، فقالوا: هذا ما وعدنا الله ورسوله، من الابتلاء والمحنة والنصر، فأنجز الله وعده، وصدق رسوله فيما بشَّر به، وما زادهم النظر إلى الأحزاب إلا إيمانًا بالله وتسليمًا لقضائه وانقيادًا لأمره.`,"33:23":`من المؤمنين رجال أوفوا بعهودهم مع الله تعالى، وصبروا على البأساء والضراء وحين البأس: فمنهم من وَفَّى بنذره، فاستشهد في سبيل الله، أو مات على الصدق والوفاء، ومنهم مَن ينتظر إحدى الحسنيين: النصر أو الشهادة، وما غيَّروا عهد الله، ولا نقضوه ولا بدَّلوه، كما غيَّر المنافقون.`,"33:24":`ليثيب الله أهل الصدق بسبب صدقهم وبلائهم وهم المؤمنون، ويعذب المنافقين إن شاء تعذيبهم، بأن لا يوفقهم للتوبة النصوح قبل الموت، فيموتوا على الكفر، فيستوجبوا النار، أو يتوب عليهم بأن يوفقهم للتوبة والإنابة، إن الله كان غفورًا لذنوب المسرفين على أنفسهم إذا تابوا، رحيمًا بهم؛ حيث وفقهم للتوبة النصوح.`,"33:25":`وردَّ الله أحزاب الكفر عن "المدينة" خائبين خاسرين مغتاظين، لم ينالوا خيرًا في الدنيا ولا في الآخرة، وكفى الله المؤمنين القتال بما أيدهم به من الأسباب. وكان الله قويًا لا يُغالَب ولا يُقْهَر، عزيزًا في ملكه وسلطانه.`,"33:26":`وأنزل الله يهود بني قريظة من حصونهم؛ لإعانتهم الأحزاب في قتال المسلمين، وألقى في قلوبهم الخوف فهُزموا، تقتلون منهم فريقًا، وتأسرون فريقًا آخر.`,"33:27":`وملَّككم الله -أيها المؤمنون- أرضهم ومساكنهم وأموالهم المنقولة كالحليِّ والسلاح والمواشي، وغير المنقولة كالمزارع والبيوت والحصون المنيعة، وأورثكم أرضًا لم تتمكنوا مِن وطئها من قبل؛ لمنعتها وعزتها عند أهلها. وكان الله على كل شيء قديرًا، لا يعجزه شيء.`}},jh={id:`en-pickthall`,lang:`en`,name:`The Meaning of the Glorious Koran`,translator:`Mohammed Marmaduke Pickthall`,year:1930,license:`Public domain`,sourceUrl:`https://tanzil.net/trans/en.pickthall`,verses:{"33:9":`O ye who believe! Remember Allah's favour unto you when there came against you hosts, and We sent against them a great wind and hosts ye could not see. And Allah is ever Seer of what ye do.`,"33:10":`When they came upon you from above you and from below you, and when eyes grew wild and hearts reached to the throats, and ye were imagining vain thoughts concerning Allah.`,"33:11":`There were the believers sorely tried, and shaken with a mighty shock.`,"33:12":`And when the hypocrites, and those in whose hearts is a disease, were saying: Allah and His messenger promised us naught but delusion.`,"33:13":`And when a party of them said: O folk of Yathrib! There is no stand (possible) for you, therefor turn back. And certain of them (even) sought permission of the Prophet, saying: Our homes lie open (to the enemy). And they lay not open. They but wished to flee.`,"33:14":`If the enemy had entered from all sides and they had been exhorted to treachery, they would have committed it, and would have hesitated thereupon but little.`,"33:15":`And verily they had already sworn unto Allah that they would not turn their backs (to the foe). An oath to Allah must be answered for.`,"33:16":`Say: Flight will not avail you if ye flee from death or killing, and then ye dwell in comfort but a little while.`,"33:17":`Say: Who is he who can preserve you from Allah if He intendeth harm for you, or intendeth mercy for you. They will not find that they have any friend or helper other than Allah.`,"33:18":`Allah already knoweth those of you who hinder, and those who say unto their brethren: "Come ye hither unto us!" and they come not to the stress of battle save a little,`,"33:19":`Being sparing of their help to you (believers). But when the fear cometh, then thou (Muhammad) seest them regarding thee with rolling eyes like one who fainteth unto death. Then, when the fear departeth, they scald you with sharp tongues in their greed for wealth (from the spoil). Such have not believed. Therefor Allah maketh their deeds fruitless. And that is easy for Allah.`,"33:20":`They hold that the clans have not retired (for good); and if the clans should advance (again), they would fain be in the desert with the wandering Arabs, asking for the news of you; and if they were among you, they would not give battle, save a little.`,"33:21":`Verily in the messenger of Allah ye have a good example for him who looketh unto Allah and the Last Day, and remembereth Allah much.`,"33:22":`And when the true believers saw the clans, they said: This is that which Allah and His messenger promised us. Allah and His messenger are true. It did but confirm them in their faith and resignation.`,"33:23":`Of the believers are men who are true to that which they covenanted with Allah. Some of them have paid their vow by death (in battle), and some of them still are waiting; and they have not altered in the least;`,"33:24":`That Allah may reward the true men for their truth, and punish the hypocrites if He will, or relent toward them (if He will). Lo! Allah is Forgiving, Merciful.`,"33:25":`And Allah repulsed the disbelievers in their wrath; they gained no good. Allah averted their attack from the believers. Allah is ever Strong, Mighty.`,"33:26":`And He brought those of the People of the Scripture who supported them down from their strongholds, and cast panic into their hearts. Some ye slew, and ye made captive some.`,"33:27":`And He caused you to inherit their land and their houses and their wealth, and land ye have not trodden. Allah is ever Able to do all things.`}},Mh={33:{number:33,name:`Al-Ahzab`,nameAr:`الأحزاب`}},Nh=[{surah:33,from:9,to:27}];function Ph(e){let t=e.meta;return{id:t.id,lang:t.language,name:t.title,translator:t.translator,year:t.firstPublished,license:t.license,sourceUrl:t.sourceUrl,kind:t.kind===`tafsir`?`tafsir`:`translation`,verses:e.verses}}var Fh={en:jh,ckb:Ph(kh),ar:Ph(Ah)};function Ih(e=X().lang){return Fh[e]??jh}function Lh(e,t){return`${e}:${t}`}function Rh(e){let[t,n]=e.split(`:`);return{surah:Number(t),ayah:Number(n)}}function zh(e){return Oh[e]??``}function Bh(e,t=X().lang){return Ih(t).verses[e]??``}function Vh(e){let t=[];for(let n=e.from;n<=e.to;n++)t.push(Lh(e.surah,n));return t}function Hh(){return X().digits===`arab`}function Uh(e){return Mh[e]?.nameAr??pd(e)}function Wh(e){let{surah:t,ayah:n}=Rh(e);if(Hh())return`${Uh(t)}: ${pd(n)}`;let r=Mh[t];return`${r?r.name+` `:``}${t}:${n}`}function Gh(e){if(Hh())return`${Uh(e.surah)}: ${pd(e.from)}${e.from===e.to?``:`–${pd(e.to)}`}`;let t=Mh[e.surah],n=e.from===e.to?`${e.from}`:`${e.from}–${e.to}`;return`${t?t.name+` `:``}${e.surah}:${n}`}function Kh(e){return Hh()?pd(Rh(e).ayah):e}function qh(e,t,n=X().lang){let r=e[t+1];if(r===void 0)return!1;let i=Bh(e[t],n),a=Bh(r,n);return a!==``&&i===a}function Jh(e){let t=[],n=0;for(;n<e.length;){let{surah:r,ayah:i}=Rh(e[n]),a=i,o=n+1;for(;o<e.length;){let t=Rh(e[o]);if(t.surah!==r||t.ayah!==a+1)break;a=t.ayah,o++}Hh()?t.push(Gh({surah:r,from:i,to:a})):t.push(a===i?`${r}:${i}`:`${r}:${i}–${a}`),n=o}return t.join(Hh()?`؛ `:`; `)}function Yh(e){let t=[...new Set(e)].sort((e,t)=>{let n=Rh(e),r=Rh(t);return n.surah-r.surah||n.ayah-r.ayah}),n=[];for(let e of t){let{surah:t,ayah:r}=Rh(e),i=n[n.length-1];i&&i.surah===t&&i.to===r-1?i.to=r:n.push({surah:t,from:r,to:r})}return n}function Xh(e){let{surah:t,ayah:n}=Rh(e);return`https://quran.com/${t}/${n}`}function $(e,t={},n=[]){let r=document.createElement(e);if(t.class&&(r.className=t.class),t.id&&(r.id=t.id),t.role&&r.setAttribute(`role`,t.role),t.type&&r.setAttribute(`type`,t.type),t.title&&(r.title=t.title),t.lang&&(r.lang=t.lang),t.dir&&(r.dir=t.dir),t.href&&r.setAttribute(`href`,t.href),t.target&&r.setAttribute(`target`,t.target),t.rel&&r.setAttribute(`rel`,t.rel),t.hidden&&(r.hidden=!0),t.disabled&&r.setAttribute(`disabled`,``),t.tabindex!==void 0&&(r.tabIndex=t.tabindex),t.aria)for(let[e,n]of Object.entries(t.aria))r.setAttribute(`aria-${e}`,n);if(t.data)for(let[e,n]of Object.entries(t.data))r.dataset[e]=n;if(t.on)for(let[e,n]of Object.entries(t.on))r.addEventListener(e,n);return Zh(r,n),r}function Zh(e,t){for(let n of t)n!=null&&n!==!1&&e.appendChild(typeof n==`string`?document.createTextNode(n):n)}function Qh(e){for(;e.firstChild;)e.removeChild(e.firstChild)}function $h(e,t){e.textContent!==t&&(e.textContent=t)}var eg=`http://www.w3.org/2000/svg`,tg={book:[`M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z`,`M20 5.5C20 4.7 19.3 4 18.5 4H13v16h5.5c.8 0 1.5-.7 1.5-1.5z`],list:[`M9 6h11`,`M9 12h11`,`M9 18h11`,`M4.5 6h.01`,`M4.5 12h.01`,`M4.5 18h.01`],help:[`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z`,`M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6`,`M12 17h.01`],gear:[`M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z`,`M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.6-1.5L14.1 2h-4.2l-.4 2.5A7.6 7.6 0 0 0 6.9 6l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4.2l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.3.9 2-3.4z`],pause:[`M8 5v14`,`M16 5v14`],play:[`M7 4.5v15l12-7.5z`],prev:[`M15 6l-6 6 6 6`],next:[`M9 6l6 6-6 6`],replay:[`M4 12a8 8 0 1 0 2.4-5.7`,`M4 4v4h4`],close:[`M6 6l12 12`,`M18 6L6 18`],walk:[`M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z`,`M9.5 21l2-6 2.5 2.5V21`,`M8 10l3-3 3 2 2.5 3`,`M11 7l-1 5 2.5 2`],eye:[`M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z`,`M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z`],home:[`M3 11l9-7 9 7`,`M5 10v10h14V10`],film:[`M4 5h16v14H4z`,`M4 9h16`,`M4 15h16`,`M8 5v4`,`M16 5v4`,`M8 15v4`,`M16 15v4`],pin:[`M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z`,`M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z`]};function ng(e,t=22){let n=document.createElementNS(eg,`svg`);n.setAttribute(`viewBox`,`0 0 24 24`),n.setAttribute(`width`,String(t)),n.setAttribute(`height`,String(t)),n.setAttribute(`fill`,`none`),n.setAttribute(`stroke`,`currentColor`),n.setAttribute(`stroke-width`,`1.8`),n.setAttribute(`stroke-linecap`,`round`),n.setAttribute(`stroke-linejoin`,`round`),n.setAttribute(`aria-hidden`,`true`),n.setAttribute(`focusable`,`false`);for(let t of tg[e]??[]){let r=document.createElementNS(eg,`path`);r.setAttribute(`d`,t),e===`play`&&r.setAttribute(`fill`,`currentColor`),n.appendChild(r)}return n}function rg(e){return String(e).replace(/[0-9]/g,e=>`٠١٢٣٤٥٦٧٨٩`[Number(e)])}function ig(e){return Array.from(e.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>!e.hidden&&e.offsetParent!==null)}var ag=[`quran`,`summary`,`history`,`interpretation`,`reconstruction`],og=class{constructor(e,t,n,r){q(this,`root`,void 0),q(this,`layer`,void 0),q(this,`handlers`,void 0),q(this,`settings`,void 0),q(this,`opts`,void 0),q(this,`mode`,`loading`),q(this,`chapterIndex`,0),q(this,`playing`,!1),q(this,`stack`,[]),q(this,`panelWasOpen`,!1),q(this,`toastTimer`,0),q(this,`lastCaption`,null),q(this,`screen`,void 0),q(this,`loadingBar`,null),q(this,`loadingMsg`,null),q(this,`hud`,void 0),q(this,`chapterNum`,void 0),q(this,`chapterTitle`,void 0),q(this,`chapterSub`,void 0),q(this,`chapterRefs`,void 0),q(this,`caption`,void 0),q(this,`captionBadge`,void 0),q(this,`captionText`,void 0),q(this,`captionRefs`,void 0),q(this,`prompt`,void 0),q(this,`promptText`,void 0),q(this,`inspectBtn`,void 0),q(this,`transport`,void 0),q(this,`playBtn`,void 0),q(this,`speedBtn`,void 0),q(this,`progressFill`,void 0),q(this,`progress`,void 0),q(this,`freeBar`,void 0),q(this,`dayChip`,void 0),q(this,`strip`,void 0),q(this,`stripItems`,[]),q(this,`stripFill`,void 0),q(this,`toastEl`,void 0),q(this,`dialogs`,void 0),q(this,`onKeyDown`,e=>this.handleKey(e)),this.root=e,this.handlers=t,this.settings=n,this.opts=r;let i=X().ui;this.layer=$(`div`,{class:`bt-ui`}),this.root.appendChild(this.layer),this.root.classList.toggle(`bt-touch`,r.touch),this.chapterNum=$(`span`,{class:`bt-chapter-num`}),this.chapterTitle=$(`span`,{class:`bt-chapter-title`}),this.chapterSub=$(`span`,{class:`bt-chapter-sub`}),this.chapterRefs=$(`button`,{class:`bt-chapter-refs`,type:`button`,on:{click:()=>this.openChapterVerses()}});let a=$(`div`,{class:`bt-chapter-card`},[$(`button`,{class:`bt-chapter-head`,type:`button`,aria:{label:i.hud.chapters},on:{click:()=>this.openChapters()}},[this.chapterNum,this.chapterTitle,this.chapterSub]),this.chapterRefs]),o=$(`div`,{class:`bt-hud-actions`},[this.iconButton(`book`,i.hud.verses,()=>this.openChapterVerses()),this.iconButton(`list`,i.hud.chapters,()=>this.openChapters()),this.iconButton(`pin`,i.hud.places,()=>this.openPlaces()),this.iconButton(`help`,i.hud.help,()=>this.openHelp()),this.iconButton(`gear`,i.hud.settings,()=>this.openSettings()),this.iconButton(`pause`,i.hud.pause,()=>this.userPause())]);this.captionBadge=$(`span`,{class:`bt-badge`}),this.captionText=$(`span`,{class:`bt-caption-text`}),this.captionRefs=$(`span`,{class:`bt-caption-refs`}),this.caption=$(`button`,{class:`bt-caption`,type:`button`,aria:{live:`polite`},title:i.hud.captionHint,on:{click:()=>this.openCaptionVerses()}},[this.captionBadge,this.captionText,this.captionRefs]),this.caption.hidden=!0,this.promptText=$(`span`,{class:`bt-prompt-text`}),this.prompt=$(`div`,{class:`bt-prompt`,aria:{live:`polite`}},[$(`kbd`,{},[i.hud.inspectKey]),this.promptText]),this.prompt.hidden=!0,this.inspectBtn=$(`button`,{class:`bt-inspect-btn`,type:`button`,on:{click:()=>this.handlers.inspect()}}),this.inspectBtn.hidden=!0,this.playBtn=this.iconButton(`pause`,i.transport.pause,()=>this.handlers.togglePlay(),`bt-tbtn bt-tbtn-play`),this.speedBtn=$(`button`,{class:`bt-tbtn bt-tbtn-speed`,type:`button`,on:{click:()=>this.cycleSpeed()}}),this.progressFill=$(`div`,{class:`bt-progress-fill`}),this.progress=$(`div`,{class:`bt-progress`,role:`progressbar`,aria:{label:i.transport.progress,valuemin:`0`,valuemax:`100`,valuenow:`0`}},[this.progressFill]),this.transport=$(`div`,{class:`bt-transport`,role:`toolbar`,aria:{label:i.hud.narration}},[this.progress,$(`div`,{class:`bt-transport-row`},[this.iconButton(`prev`,i.transport.prev,()=>this.handlers.prev(),`bt-tbtn bt-tbtn-dir`),this.playBtn,this.iconButton(`replay`,i.transport.replay,()=>this.handlers.replay(),`bt-tbtn`),this.iconButton(`next`,i.transport.next,()=>this.handlers.next(),`bt-tbtn bt-tbtn-dir`),this.speedBtn,$(`span`,{class:`bt-transport-spacer`}),$(`button`,{class:`bt-btn bt-btn-ghost bt-explore-btn`,type:`button`,title:i.transport.exploreHint,on:{click:()=>this.handlers.exploreHere()}},[ng(`walk`,18),$(`span`,{},[i.transport.explore])])])]),this.freeBar=$(`div`,{class:`bt-freebar`},[$(`button`,{class:`bt-btn bt-btn-ghost`,type:`button`,on:{click:()=>this.handlers.watchGuided()}},[ng(`film`,18),$(`span`,{},[i.hud.watchChapter])])]),this.dayChip=$(`div`,{class:`bt-daychip`,role:`status`,aria:{live:`polite`}}),this.dayChip.hidden=!0,this.stripFill=$(`div`,{class:`bt-strip-fill`}),this.strip=$(`nav`,{class:`bt-strip`,aria:{label:i.hud.timeline}});let s=$(`ol`,{class:`bt-strip-list`});Gu.forEach((e,t)=>{let n=X().content.chapters[e.id],r=gd(i.hud.timelineGo,{n:t+1,title:n.title}),a=$(`button`,{class:`bt-strip-item`,type:`button`,title:r,aria:{label:r},on:{click:()=>this.handlers.selectChapter(t)}},[$(`span`,{class:`bt-strip-n`},[pd(t+1)]),$(`span`,{class:`bt-strip-label`},[n.stage])]);this.stripItems.push(a),s.appendChild($(`li`,{},[a]))}),this.strip.appendChild(s),this.hud=$(`div`,{class:`bt-hud`},[$(`div`,{class:`bt-hud-top`},[$(`div`,{class:`bt-hud-left`},[a,this.strip,this.dayChip]),o]),$(`div`,{class:`bt-hud-bottom`},[this.prompt,this.inspectBtn,this.caption,this.transport,this.freeBar])]),this.toastEl=$(`div`,{class:`bt-toast`,role:`status`,aria:{live:`polite`}}),this.dialogs=$(`div`,{class:`bt-dialogs`}),this.screen=$(`div`,{class:`bt-screen`}),Zh(this.layer,[this.hud,this.toastEl,this.screen,this.dialogs]),window.addEventListener(`keydown`,this.onKeyDown),this.applySettingsToRoot(),this.updateSpeedButton(),this.setMode(`loading`)}setLoading(e,t){let n=X().ui;this.loadingBar||(Qh(this.screen),this.loadingBar=$(`div`,{class:`bt-loading-fill`}),this.loadingMsg=$(`p`,{class:`bt-loading-msg`,aria:{live:`polite`}}),this.screen.appendChild($(`div`,{class:`bt-loading`},[$(`h1`,{class:`bt-title`},[n.app.title]),$(`p`,{class:`bt-loading-label`},[n.app.loading.title]),$(`div`,{class:`bt-loading-bar`,role:`progressbar`,aria:{label:n.app.loading.title,valuemin:`0`,valuemax:`100`}},[this.loadingBar]),this.loadingMsg])));let r=Math.round(Math.max(0,Math.min(1,e))*100);this.loadingBar.style.width=`${r}%`,this.loadingBar.parentElement?.setAttribute(`aria-valuenow`,String(r)),this.loadingBar.parentElement?.setAttribute(`aria-valuetext`,`${pd(r)}%`),this.loadingMsg&&$h(this.loadingMsg,t)}showIntro(){let e=X().ui,t=X().content;this.loadingBar=null,Qh(this.screen);let n=$(`ul`,{class:`bt-legend`});for(let e of ag)n.appendChild($(`li`,{},[this.badge(e),$(`span`,{},[t.sourceKinds[e].description])]));let r=$(`button`,{class:`bt-btn bt-btn-primary bt-btn-big`,type:`button`,on:{click:()=>this.handlers.start(`guided`)}},[$(`span`,{class:`bt-btn-label`},[e.intro.begin]),$(`span`,{class:`bt-btn-hint`},[e.intro.beginHint])]),i=$(`div`,{class:`bt-intro`,role:`region`,aria:{label:e.app.title}},[this.languagePicker(),$(`p`,{class:`bt-kicker`},[e.intro.kicker]),$(`h1`,{class:`bt-title`},[e.app.title]),$(`p`,{class:`bt-lead`},[e.intro.lead]),$(`div`,{class:`bt-intro-actions`},[r,$(`button`,{class:`bt-btn bt-btn-secondary bt-btn-big`,type:`button`,on:{click:()=>this.handlers.start(`free`)}},[$(`span`,{class:`bt-btn-label`},[e.intro.explore]),$(`span`,{class:`bt-btn-hint`},[e.intro.exploreHint])])]),$(`div`,{class:`bt-intro-links`},[this.textButton(e.intro.chapters,()=>this.openChapters()),this.textButton(e.intro.settings,()=>this.openSettings()),this.textButton(e.intro.controls,()=>this.openHelp()),this.textButton(e.intro.about,()=>this.openAbout()),this.textButton(e.panels.sourcesTitle,()=>this.openSources())]),$(`details`,{class:`bt-intro-details`},[$(`summary`,{},[e.intro.legendTitle]),n,$(`p`,{class:`bt-note`},[e.intro.sourcesNote])]),$(`p`,{class:`bt-note`},[e.intro.depiction]),$(`p`,{class:`bt-note`},[e.intro.violenceNote]),$(`p`,{class:`bt-note bt-note-dim`},[e.intro.soundNote]),$(`a`,{class:`bt-exit-link`,href:this.opts.mainSiteUrl,on:{click:e=>this.exitClick(e)}},[ng(`home`,16),e.intro.exit])]);this.screen.appendChild(i),this.setMode(`intro`),requestAnimationFrame(()=>r.focus({preventScroll:!0}))}showFallback(e,t){let n=X().ui,r=X().content;this.closePanels(),this.loadingBar=null,Qh(this.screen);let i=e===`no-webgl`?n.fallback.noWebglTitle:e===`context-lost`?n.fallback.lostTitle:n.fallback.errorTitle,a=e===`no-webgl`?n.fallback.noWebgl:e===`context-lost`?n.fallback.lost:n.fallback.error,o=$(`div`,{class:`bt-story`});Gu.forEach((e,t)=>{let i=r.chapters[e.id],a=$(`section`,{class:`bt-story-chapter`},[$(`h3`,{},[`${pd(t+1)}. ${i.title}`]),$(`p`,{class:`bt-chapter-sub`},[i.subtitle])]);for(let t of e.cues)a.appendChild(this.sourceBlock(t.kind,i.cues[t.key]??``,t.refs,t.cites));a.appendChild(this.textButton(n.fallback.readVerses,()=>this.openVerses(e.reading))),o.appendChild(a)});let s=$(`div`,{class:`bt-intro-actions`});e!==`no-webgl`&&s.appendChild($(`button`,{class:`bt-btn bt-btn-primary`,type:`button`,on:{click:()=>window.location.reload()}},[n.fallback.reload])),s.appendChild($(`a`,{class:`bt-btn bt-btn-secondary`,href:this.opts.mainSiteUrl},[n.intro.exit])),this.screen.appendChild($(`div`,{class:`bt-fallback`,role:`region`,aria:{label:i}},[$(`h1`,{class:`bt-title`},[i]),$(`p`,{class:`bt-lead`},[a]),t?$(`p`,{class:`bt-note bt-note-dim`},[t]):null,s,$(`h2`,{},[n.fallback.storyTitle]),o])),this.setMode(`fallback`)}showCompletion(){let e=X().ui;Qh(this.screen);let t=$(`button`,{class:`bt-btn bt-btn-primary`,type:`button`,on:{click:()=>this.handlers.exploreHere()}},[ng(`walk`,18),$(`span`,{},[e.complete.explore])]);this.screen.appendChild($(`div`,{class:`bt-complete`,role:`region`,aria:{label:e.complete.title}},[$(`h1`,{class:`bt-title`},[e.complete.title]),$(`p`,{class:`bt-lead`},[e.complete.body]),this.sourceBlock(`quran`,X().content.chapters.withdrawal.cues.r2,[`33:25`]),$(`div`,{class:`bt-intro-actions`},[t,$(`button`,{class:`bt-btn bt-btn-secondary`,type:`button`,on:{click:()=>this.handlers.restartExperience()}},[e.complete.restart])]),$(`div`,{class:`bt-intro-links`},[this.textButton(e.complete.passages,()=>this.openVerses(Nh)),this.textButton(e.complete.reflection,()=>this.openReflection()),this.textButton(e.intro.about,()=>this.openAbout()),$(`a`,{class:`bt-text-btn`,href:this.opts.mainSiteUrl,on:{click:e=>this.exitClick(e)}},[e.intro.exit])])])),requestAnimationFrame(()=>t.focus({preventScroll:!0}))}setMode(e){this.mode=e,this.root.dataset.mode=e,(e===`guided`||e===`free`)&&Qh(this.screen),e!==`guided`&&this.setCaption(null),e!==`free`&&this.setFocus(null),this.applyStrip()}applyStrip(){let e=this.settings.timelineStrip&&(this.mode===`guided`||this.mode===`free`);this.strip.hidden=!e}setChapter(e){this.chapterIndex=e;let t=Gu[e],n=X().content.chapters[t.id];$h(this.chapterNum,gd(X().ui.hud.chapterOf,{n:e+1,total:Gu.length})),$h(this.chapterTitle,n.title),$h(this.chapterSub,n.subtitle),$h(this.chapterRefs,Jh(t.refs)),this.chapterRefs.setAttribute(`aria-label`,`${X().ui.hud.readVerses}: ${Jh(t.refs)}`),this.stripItems.forEach((t,n)=>{t.classList.toggle(`is-current`,n===e),t.classList.toggle(`is-done`,n<e),n===e?t.setAttribute(`aria-current`,`step`):t.removeAttribute(`aria-current`),n===e&&t.appendChild(this.stripFill)})}setGuidedState(e,t){let n=X().ui.transport;if(e!==this.playing){this.playing=e,Qh(this.playBtn),this.playBtn.appendChild(ng(e?`pause`:`play`));let t=e?n.pause:n.play;this.playBtn.setAttribute(`aria-label`,t),this.playBtn.title=t}let r=Math.round(Math.max(0,Math.min(1,t))*1e3)/10;this.progressFill.style.width=`${r}%`,this.stripFill.style.width=`${r}%`,this.progress.setAttribute(`aria-valuenow`,String(Math.round(r))),this.progress.setAttribute(`aria-valuetext`,`${pd(Math.round(r))}%`)}setCaption(e){if(this.lastCaption=e,!e||!e.text){this.caption.hidden=!0;return}Qh(this.captionBadge),this.captionBadge.className=`bt-badge bt-badge-${e.kind}`,$h(this.captionBadge,X().content.sourceKinds[e.kind].label);let t=e.kind===`quran`;$h(this.captionText,t?hd(e.text):e.text),this.captionText.classList.toggle(`is-quote`,t);let n=(e.cites??[]).map(e=>X().content.sources[e].short);$h(this.captionRefs,[this.refLabel(e.refs),...n].filter(Boolean).join(md())),this.caption.classList.toggle(`has-refs`,e.refs.length>0||n.length>0),this.caption.hidden=!1,this.caption.classList.remove(`is-new`),this.caption.offsetWidth,this.caption.classList.add(`is-new`)}setFocus(e){if(!(e&&this.mode===`free`)){this.prompt.hidden=!0,this.inspectBtn.hidden=!0;return}let t=X().content.objects[e].name;this.opts.touch?($h(this.inspectBtn,gd(X().ui.hud.inspectWhat,{name:t})),this.inspectBtn.hidden=!1,this.prompt.hidden=!0):($h(this.promptText,gd(X().ui.hud.inspectWhat,{name:t})),this.prompt.hidden=!1,this.inspectBtn.hidden=!0)}setDayChip(e){e?($h(this.dayChip,e),this.dayChip.hidden=!1):this.dayChip.hidden=!0}setPaused(e){e&&!this.hasDialog(`pause`)?this.pushDialog(`pause`,this.buildPause(),!1):!e&&this.hasDialog(`pause`)&&this.removeDialog(`pause`,!1)}openInfo(e){let t=Ku[e],n=X().content.objects[e],r=X().ui.panels,i=$(`div`,{class:`bt-info`});for(let e of t.sections)i.appendChild(this.sectionBlock(e,n.sections[e.key]??``));let a=$(`div`,{class:`bt-dialog-actions`},[$(`button`,{class:`bt-btn bt-btn-primary`,type:`button`,on:{click:()=>this.openVerses(Yh(t.refs),t.refs)}},[ng(`book`,18),$(`span`,{},[r.infoReadVerses])])]);this.pushDialog(`info`,this.dialog(n.name,[i,a],`bt-dialog-info`))}openVerses(e,t){let n=X().ui.panels,r=e.length?e:Gu[this.chapterIndex].reading,i=$(`div`,{class:`bt-verses`}),a=$(`button`,{class:`bt-tab`,type:`button`,role:`tab`},[n.versesThisChapter]),o=$(`button`,{class:`bt-tab`,type:`button`,role:`tab`},[n.versesAll]),s=(e,t)=>{Qh(i);let s=null,c=X().dir===`rtl`;for(let r of e){let e=X().digits===`arab`?null:$(`span`,{lang:`ar`,dir:`rtl`,class:`bt-surah-ar`},[Mh[r.surah]?.nameAr??``]);i.appendChild($(`h3`,{class:`bt-verse-range`},[Gh(r),e?` `:null,e]));let a=Vh(r);a.forEach((e,r)=>{let{ayah:o}=Rh(e),l=!!t&&t.includes(e),u=c?Wh(e):e,d=$(`article`,{class:`bt-verse${l?` is-highlight`:``}`,aria:{label:Wh(e)}},[$(`p`,{class:`bt-arabic`,lang:`ar`,dir:`rtl`},[zh(e),` `,$(`span`,{class:`bt-ayah-mark`},[`﴿${rg(o)}﴾`])]),qh(a,r)?null:this.translationBlock(e),$(`p`,{class:`bt-verse-links`},[$(`a`,{href:Xh(e),target:`_blank`,rel:`noopener noreferrer`,dir:c?`ltr`:void 0,title:gd(n.quranCom,{ref:u}),aria:{label:gd(n.quranCom,{ref:u})}},[c?`quran.com/${e.replace(`:`,`/`)} ↗`:`${n.quranComShort} ${e} ↗`])])]);l&&!s&&(s=d),i.appendChild(d)})}a.setAttribute(`aria-selected`,String(e===r)),o.setAttribute(`aria-selected`,String(e===Nh)),i.scrollTop=0,s&&requestAnimationFrame(()=>s.scrollIntoView({block:`center`}))};a.addEventListener(`click`,()=>s(r,t)),o.addEventListener(`click`,()=>s(Nh,t));let c=$(`div`,{class:`bt-tabs`,role:`tablist`},[a,o]),l=$(`div`,{class:`bt-sources`},[$(`p`,{},[n.versesArabicSource,` `,$(`a`,{href:`https://tanzil.net`,target:`_blank`,rel:`noopener noreferrer`},[n.tanzilLink])]),$(`p`,{},[n.versesTranslationSource]),$(`p`,{class:`bt-note-dim`},[n.versesNote])]);this.pushDialog(`verses`,this.dialog(n.versesTitle,[c,i,l],`bt-dialog-verses`)),s(r,t)}openPlaces(){let e=X().ui.panels,t=X().content,n=$(`ul`,{class:`bt-places`});for(let r of Ju){let i=t.objects[r].name;n.appendChild($(`li`,{},[$(`button`,{class:`bt-place`,type:`button`,aria:{label:gd(e.placeGo,{name:i})},on:{click:()=>{this.closePanels(),this.handlers.travel(r)}}},[ng(`pin`,18),$(`span`,{},[i])])]))}this.pushDialog(`places`,this.dialog(e.placesTitle,[$(`p`,{class:`bt-note`},[e.placesIntro]),n],`bt-dialog-places`))}openSources(e=[]){let t=X().ui.panels,n=$(`ul`,{class:`bt-source-list`}),r=null;for(let[t,i]of Object.entries(nd)){let a=X().content.sources[t].full,o=$(`li`,{class:e.includes(t)?`is-highlight`:``},[i.url?$(`a`,{href:i.url,target:`_blank`,rel:`noopener noreferrer`},[a,` ↗`]):$(`span`,{},[a])]);e.includes(t)&&!r&&(r=o),n.appendChild(o)}this.pushDialog(`sources`,this.dialog(t.sourcesTitle,[$(`p`,{class:`bt-note`},[t.sourcesIntro]),n],`bt-dialog-sources`)),r&&requestAnimationFrame(()=>r.scrollIntoView({block:`center`}))}openChapters(){let e=X().ui.panels,t=X().content,n=$(`ol`,{class:`bt-chapters`});Gu.forEach((r,i)=>{let a=t.chapters[r.id],o=i===this.chapterIndex&&(this.mode===`guided`||this.mode===`free`),s=$(`button`,{class:`bt-chapter-item${o?` is-current`:``}`,type:`button`,aria:o?{current:`step`,label:gd(e.chapterGo,{n:i+1})}:{label:gd(e.chapterGo,{n:i+1})},on:{click:()=>{this.closePanels(),this.handlers.selectChapter(i)}}},[$(`span`,{class:`bt-chapter-n`},[pd(i+1)]),$(`span`,{class:`bt-chapter-text`},[$(`span`,{class:`bt-chapter-title`},[a.title]),$(`span`,{class:`bt-chapter-sub`},[a.subtitle]),$(`span`,{class:`bt-chapter-refs-small`},[Jh(r.refs)])]),o?$(`span`,{class:`bt-chapter-current`},[e.chapterCurrent]):null]);n.appendChild($(`li`,{},[s]))}),this.pushDialog(`chapters`,this.dialog(e.chaptersTitle,[n],`bt-dialog-chapters`))}openHelp(){let e=X().ui.help,t=_h(ld()),n=e=>$(`ul`,{class:`bt-moves`},e.map(e=>$(`li`,{},[e]))),r=e=>$(`table`,{class:`bt-keys`},[$(`tbody`,{},e.map(([e,t])=>$(`tr`,{},[$(`th`,{aria:{label:e}},[$(`kbd`,{},[e])]),$(`td`,{},[t])])))]),i=$(`section`,{},[$(`h3`,{},[e.desktop]),n(t.desktop),r(e.rows)]),a=$(`section`,{},[$(`h3`,{},[e.touch]),n(t.touch),r(e.touchRows)]),o=this.opts.touch?[a,i]:[i,a];this.pushDialog(`help`,this.dialog(e.title,[$(`section`,{},[$(`h3`,{},[e.guidedTitle]),$(`p`,{},[e.guided])]),...o,$(`p`,{class:`bt-note`},[e.tip])],`bt-dialog-help`))}openSettings(){let e=X().ui.settings,t=ah(ld()),{speed:n,sensitivity:r}=_u,i=this.settings,a=(e,t)=>{this.settings={...this.settings,[e]:t},this.applySettingsToRoot(),this.handlers.settingsChanged(this.settings,[e])},o=(e,t,n,r,o)=>{let s=`bt-set-${String(e)}`,c=$(`select`,{id:s,on:{change:()=>a(e,r(c.value))}});for(let[t,r]of n){let n=$(`option`,{},[r]);n.value=t,String(i[e])===t&&(n.selected=!0),c.appendChild(n)}let l=$(`label`,{class:`bt-field`},[$(`span`,{class:`bt-field-label`},[t]),c,o?$(`span`,{class:`bt-field-note`},[o]):null]);return l.htmlFor=s,l},s=(e,t)=>{let n=$(`input`,{type:`checkbox`,on:{change:()=>a(e,n.checked)}});return n.checked=i[e],$(`label`,{class:`bt-field bt-field-check`},[n,$(`span`,{},[t])])},c=(e,t,n,r,o)=>{let s=$(`input`,{type:`range`,on:{input:()=>a(e,Number(s.value))}});return s.min=String(n),s.max=String(r),s.step=String(o),s.value=String(i[e]),$(`label`,{class:`bt-field`},[$(`span`,{class:`bt-field-label`},[t]),s])};this.pushDialog(`settings`,this.dialog(e.title,[$(`section`,{},[$(`h3`,{},[e.language]),this.languagePicker(),$(`p`,{class:`bt-field-note`},[e.languageNote])]),$(`section`,{},[$(`h3`,{},[e.graphics]),o(`quality`,e.quality,[[`auto`,e.qualityAuto],[`low`,e.qualityLow],[`medium`,e.qualityMedium],[`high`,e.qualityHigh]],e=>e,e.qualityNote)]),$(`section`,{},[$(`h3`,{},[e.sound]),s(`soundEnabled`,e.soundOn),c(`volume`,e.volume,0,1,.05)]),$(`section`,{},[$(`h3`,{},[e.comfort]),o(`reducedMotion`,e.motion,[[`system`,e.motionSystem],[`on`,e.motionOn],[`off`,e.motionOff]],e=>e,e.motionNote),c(`walkSpeed`,t.speed,n.min,n.max,n.step),c(`lookSensitivity`,t.sensitivity,r.min,r.max,r.step),s(`reverseDrag`,t.reverseDrag),s(`hotspots`,e.markers),s(`timelineStrip`,e.timelineStrip),o(`textScale`,e.textSize,[[`1`,e.textNormal],[`1.15`,e.textLarge],[`1.3`,e.textLarger]],e=>Number(e))])],`bt-dialog-settings`))}openAbout(){let e=X().ui.about,t=X().content,n=$(`ul`,{class:`bt-legend`});for(let e of ag)n.appendChild($(`li`,{},[this.badge(e),$(`span`,{},[t.sourceKinds[e].description])]));this.pushDialog(`about`,this.dialog(e.title,[$(`section`,{},[$(`h3`,{},[e.purposeTitle]),$(`p`,{},[e.purpose])]),$(`section`,{},[$(`h3`,{},[e.labelsTitle]),n]),$(`section`,{},[$(`h3`,{},[e.depictionTitle]),$(`p`,{},[e.depiction])]),$(`section`,{},[$(`h3`,{},[e.locationTitle]),$(`p`,{},[e.location])]),$(`section`,{},[$(`h3`,{},[e.textsTitle]),$(`p`,{},[e.arabic,` `,$(`a`,{href:`https://tanzil.net`,target:`_blank`,rel:`noopener noreferrer`},[`tanzil.net`])]),$(`p`,{},[e.translation]),$(`p`,{class:`bt-note-dim`},[e.tanzilNotice]),$(`pre`,{class:`bt-notice`},[Dh])]),$(`section`,{},[$(`h3`,{},[e.historyTitle]),$(`p`,{class:`bt-note`},[X().ui.panels.sourcesIntro]),$(`ul`,{class:`bt-source-list`},Object.entries(nd).map(([e,t])=>{let n=X().content.sources[e].full;return $(`li`,{},[t.url?$(`a`,{href:t.url,target:`_blank`,rel:`noopener noreferrer`},[n,` ↗`]):n])}))]),$(`section`,{},[$(`h3`,{},[e.assetsTitle]),$(`p`,{},[e.assets])]),$(`section`,{},[$(`h3`,{},[e.limitsTitle]),$(`p`,{},[e.limits])])],`bt-dialog-about`))}openReflection(){let e=X().ui.panels,t=X().content,n=$(`div`,{class:`bt-info`},[$(`p`,{class:`bt-note`},[e.reflectionIntro])]),r=[];for(let e of qu)n.appendChild(this.sourceBlock(e.kind,t.reflection[e.key]??``,e.refs)),r.push(...e.refs);let i=$(`div`,{class:`bt-dialog-actions`},[$(`button`,{class:`bt-btn bt-btn-primary`,type:`button`,on:{click:()=>this.openVerses(Yh(r),r)}},[ng(`book`,18),$(`span`,{},[e.infoReadVerses])])]);this.pushDialog(`reflection`,this.dialog(e.reflectionTitle,[n,i],`bt-dialog-info`))}closePanels(){for(;this.stack.length;){let e=this.stack[this.stack.length-1];this.removeDialog(e.kind,e.kind===`pause`)}}get panelOpen(){return this.stack.some(e=>e.kind!==`pause`)}toast(e){$h(this.toastEl,e),this.toastEl.classList.add(`is-visible`),window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toastEl.classList.remove(`is-visible`),3400)}setSettings(e){this.settings=e,this.applySettingsToRoot()}dispose(){window.removeEventListener(`keydown`,this.onKeyDown),window.clearTimeout(this.toastTimer),this.layer.remove()}userPause(){this.mode!==`guided`&&this.mode!==`free`||this.hasDialog(`pause`)||(this.pushDialog(`pause`,this.buildPause(),!1),this.handlers.pauseChanged(!0))}buildPause(){let e=X().ui.panels,t=$(`button`,{class:`bt-btn bt-btn-primary`,type:`button`,on:{click:()=>this.removeDialog(`pause`,!0)}},[ng(`play`,18),$(`span`,{},[e.resume])]),n=(e,t)=>$(`button`,{class:`bt-btn bt-btn-secondary`,type:`button`,on:{click:t}},[e]);return this.dialog(e.pauseTitle,[$(`div`,{class:`bt-menu`},[t,n(e.restartChapter,()=>{this.closePanels(),this.handlers.restartChapter()}),n(e.restartAll,()=>{this.closePanels(),this.handlers.restartExperience()}),n(X().ui.hud.chapters,()=>this.openChapters()),n(X().ui.hud.places,()=>this.openPlaces()),n(X().ui.panels.sourcesTitle,()=>this.openSources()),n(X().ui.hud.settings,()=>this.openSettings()),n(X().ui.help.title,()=>this.openHelp()),n(X().ui.about.title,()=>this.openAbout()),n(X().ui.panels.reflectionTitle,()=>this.openReflection()),n(e.mainMenu,()=>{this.closePanels(),this.handlers.toIntro()}),$(`a`,{class:`bt-btn bt-btn-ghost`,href:this.opts.mainSiteUrl,on:{click:e=>this.exitClick(e)}},[ng(`home`,18),$(`span`,{},[e.exitSite])])])],`bt-dialog-pause`,!0,()=>this.removeDialog(`pause`,!0))}exitClick(e){e.preventDefault(),this.handlers.exitToSite()}dialog(e,t,n,r=!0,i){let a=X().ui.panels,o=`bt-dlg-${Math.random().toString(36).slice(2,9)}`,s=$(`button`,{class:`bt-icon-btn bt-dialog-close`,type:`button`,aria:{label:a.close},title:a.close},[ng(`close`)]),c=()=>{i?i():this.popDialog()};s.addEventListener(`click`,c);let l=$(`div`,{class:`bt-dialog-body`});Zh(l,t);let u=$(`div`,{class:`bt-dialog ${n}`,role:`dialog`,aria:{modal:`true`,labelledby:o}},[$(`header`,{class:`bt-dialog-head`},[$(`h2`,{id:o},[e]),r?s:null]),l]),d=$(`div`,{class:`bt-backdrop`},[u]);return d.addEventListener(`pointerdown`,e=>{e.target===d&&c()}),u.addEventListener(`keydown`,e=>this.trapFocus(e,u)),d}pushDialog(e,t,n=!0){this.hasDialog(e)&&e!==`pause`&&this.removeDialog(e,!1);let r={kind:e,el:t,returnFocus:document.activeElement};for(let e of this.stack)e.el.classList.add(`is-behind`);this.stack.push(r),this.dialogs.appendChild(t);let i=ig(t).find(e=>!e.classList.contains(`bt-dialog-close`))??ig(t)[0];requestAnimationFrame(()=>(i??t).focus({preventScroll:!0})),n&&this.notifyPanels()}popDialog(){let e=this.stack[this.stack.length-1];e&&this.removeDialog(e.kind,!0)}hasDialog(e){return this.stack.some(t=>t.kind===e)}removeDialog(e,t){let n=this.stack.map(e=>e.kind).lastIndexOf(e);if(n<0)return;let[r]=this.stack.splice(n,1);r.el.remove();let i=this.stack[this.stack.length-1];i&&i.el.classList.remove(`is-behind`);let a=r.returnFocus;a&&document.contains(a)&&typeof a.focus==`function`&&a.focus({preventScroll:!0}),e===`pause`&&t&&this.handlers.pauseChanged(!1),this.notifyPanels()}notifyPanels(){let e=this.panelOpen;e!==this.panelWasOpen&&(this.panelWasOpen=e,this.handlers.panelChanged(e)),this.root.classList.toggle(`bt-has-dialog`,this.stack.length>0)}trapFocus(e,t){if(e.key!==`Tab`)return;let n=ig(t);if(!n.length)return;let r=n[0],i=n[n.length-1];e.shiftKey&&document.activeElement===r?(e.preventDefault(),i.focus()):!e.shiftKey&&document.activeElement===i&&(e.preventDefault(),r.focus())}handleKey(e){if(e.ctrlKey||e.metaKey||e.altKey)return;let t=e.target,n=!!t&&(t.tagName===`INPUT`||t.tagName===`SELECT`||t.tagName===`TEXTAREA`);if(e.key===`Escape`){this.stack.length?(e.preventDefault(),this.popDialog()):(this.mode===`guided`||this.mode===`free`)&&(e.preventDefault(),this.userPause());return}if(n||e.repeat)return;let r=this.mode===`guided`||this.mode===`free`,i=this.stack.length>0;switch(e.code){case`KeyP`:r&&!i&&this.userPause();break;case`KeyH`:this.hasDialog(`help`)||this.openHelp();break;case`KeyV`:!i&&this.mode!==`loading`&&this.openChapterVerses();break;case`KeyC`:!i&&this.mode!==`loading`&&this.mode!==`fallback`&&this.openChapters();break;case`KeyG`:!i&&r&&this.openPlaces();break;case`Digit1`:case`Digit2`:case`Digit3`:case`Digit4`:case`Digit5`:case`Digit6`:case`Digit7`:{let t=Number(e.code.slice(5))-1;!i&&(r||this.mode===`intro`||this.mode===`complete`)&&t<Gu.length&&this.handlers.selectChapter(t);break}case`Space`:this.mode===`guided`&&!i&&t?.tagName!==`BUTTON`&&(e.preventDefault(),this.handlers.togglePlay());break;case`KeyN`:this.mode===`guided`&&!i&&this.handlers.next();break;case`KeyB`:this.mode===`guided`&&!i&&this.handlers.prev()}}openChapterVerses(){let e=Gu[this.chapterIndex];this.openVerses(e.reading,e.refs)}openCaptionVerses(){let e=this.lastCaption;e&&e.refs.length===0&&e.cites&&e.cites.length?this.openSources(e.cites):!e||e.refs.length===0?this.openChapterVerses():this.openVerses(Yh(e.refs),e.refs)}refLabel(e){return e.length?e.length===1?Wh(e[0]):Jh(e):``}badge(e){return $(`span`,{class:`bt-badge bt-badge-${e}`},[X().content.sourceKinds[e].label])}sourceBlock(e,t,n,r){let i=e===`quran`,a=n.length?$(`p`,{class:`bt-source-ref`},[`— `,$(`button`,{class:`bt-ref-link`,type:`button`,on:{click:()=>this.openVerses(Yh(n),n)}},[this.refLabel(n)])]):null,o=r&&r.length?$(`p`,{class:`bt-source-cites`},[$(`span`,{class:`bt-cite-label`},[`${X().ui.panels.citedIn}: `]),...this.citeLinks(r)]):null;return $(`div`,{class:`bt-source bt-source-${e}`},[this.badge(e),$(i?`blockquote`:`p`,{class:`bt-source-text`},[i?hd(t):t]),a,o])}citeLinks(e){let t=[];return e.forEach((e,n)=>{let r=nd[e],i=X().content.sources[e];n>0&&t.push(document.createTextNode(md())),t.push(r.url?$(`a`,{class:`bt-cite`,href:r.url,target:`_blank`,rel:`noopener noreferrer`,title:i.full},[i.short]):$(`button`,{class:`bt-cite bt-cite-btn`,type:`button`,title:i.full,on:{click:()=>this.openSources([e])}},[i.short]))}),t}sectionBlock(e,t){return this.sourceBlock(e.kind,t,e.refs,e.cites)}translationBlock(e){let t=Ih(),n=t.lang===`ar`||t.lang===`ckb`?`rtl`:`ltr`,r=t.kind===`tafsir`?$(`span`,{class:`bt-tafsir-label`},[X().ui.panels.tafsirLabel]):null;return $(`p`,{class:`bt-translation${r?` bt-tafsir`:``}`,lang:t.lang,dir:n},[$(`span`,{class:`bt-verse-num`},[Kh(e)]),` `,r,r?` `:null,Bh(e)])}languagePicker(){let e=X().lang;return $(`div`,{class:`bt-lang`,role:`group`,aria:{label:X().ui.settings.language}},ad.map(t=>$(`button`,{class:`bt-btn bt-btn-ghost bt-lang-btn${t.code===e?` is-active`:``}`,type:`button`,lang:t.code,dir:t.code===`en`?`ltr`:`rtl`,aria:{pressed:t.code===e?`true`:`false`},on:{click:()=>t.code===e?void 0:ud(t.code)}},[t.name])))}iconButton(e,t,n,r=`bt-icon-btn`){return $(`button`,{class:r,type:`button`,title:t,aria:{label:t},on:{click:n}},[ng(e)])}textButton(e,t){return $(`button`,{class:`bt-text-btn`,type:`button`,on:{click:t}},[e])}cycleSpeed(){let e=xu.indexOf(this.settings.playbackSpeed);this.settings={...this.settings,playbackSpeed:xu[(e+1)%xu.length]},this.handlers.settingsChanged(this.settings,[`playbackSpeed`]),this.updateSpeedButton()}updateSpeedButton(){let e=this.settings.playbackSpeed,t=pd(e),n=`${t===String(e)?t:t.replace(`.`,`٫`)}×`,r=`${X().ui.transport.speed}: ${n}`;$h(this.speedBtn,n),this.speedBtn.setAttribute(`aria-label`,r),this.speedBtn.title=r,this.speedBtn.classList.toggle(`is-fast`,e!==1)}applySettingsToRoot(){this.root.style.setProperty(`--bt-text-scale`,String(this.settings.textScale)),this.root.classList.toggle(`bt-reduce-motion`,Du(this.settings)),this.strip&&this.applyStrip()}},sg=()=>new Promise(e=>{let t=!1,n=()=>{t||(t=!0,e())};requestAnimationFrame(n),setTimeout(n,60)}),cg=class{constructor(e,t){q(this,`root`,void 0),q(this,`opts`,void 0),q(this,`listeners`,new Ou),q(this,`listenersCleanup`,[]),q(this,`settings`,wu()),q(this,`touch`,uu()),q(this,`ui`,void 0),q(this,`renderer`,null),q(this,`scene`,new Kn),q(this,`camera`,new Ia(55,1,.3,6e3)),q(this,`uniforms`,El()),q(this,`quality`,lu.medium),q(this,`dynRes`,null),q(this,`picture`,null),q(this,`m`,null),q(this,`timeline`,new _d(Gu)),q(this,`director`,void 0),q(this,`player`,null),q(this,`interactions`,null),q(this,`audio`,new Lm),q(this,`resizeObserver`,null),q(this,`canvasHost`,void 0),q(this,`touchRoot`,void 0),q(this,`fadeEl`,void 0),q(this,`mode`,`loading`),q(this,`paused`,!1),q(this,`running`,!1),q(this,`disposed`,!1),q(this,`reducedMotion`,!1),q(this,`time`,0),q(this,`lastNow`,0),q(this,`holdAfterEnd`,0),q(this,`resumeAfterPanel`,!1),q(this,`panelOpen`,!1),q(this,`transitioning`,!1),q(this,`focusId`,null),q(this,`focusTimer`,0),q(this,`uiTimer`,0),q(this,`lastCueKey`,``),q(this,`lastChip`,``),q(this,`lastToast`,0),q(this,`debugView`,null),q(this,`env`,Ru()),q(this,`ctx`,void 0),q(this,`tmpV`,new V),this.root=e,this.opts=t,dd(ld()),this.reducedMotion=Du(this.settings),this.director=new wd(this.camera,(e,t)=>_f(e,t,this.env.dig)),this.canvasHost=document.createElement(`div`),this.canvasHost.className=`bt-canvas-host`,this.touchRoot=document.createElement(`div`),this.touchRoot.className=`bt-touch-root`,this.fadeEl=document.createElement(`div`),this.fadeEl.className=`bt-fade`,this.fadeEl.setAttribute(`aria-hidden`,`true`),this.root.append(this.canvasHost,this.touchRoot,this.fadeEl),this.ui=new og(this.root,this.createHandlers(),this.settings,{mainSiteUrl:t.mainSiteUrl,touch:this.touch}),this.ctx={dt:0,time:0,env:this.env,camera:this.camera,quality:this.quality,reducedMotion:this.reducedMotion}}async boot(){let e=X().ui.app.loading;this.ui.setMode(`loading`),this.ui.setLoading(0,e.renderer);let t=lg();if(!t.ok)this.ui.showFallback(`no-webgl`);else{try{await this.build(t.gl)}catch(e){console.error(`[trench] Failed to start`,e),this.ui.showFallback(`error`,e instanceof Error?e.message:String(e)),this.dispose();return}this.disposed||(this.attachGlobalListeners(),this.ui.setLoading(1,e.ready),this.enterIntro(),this.startLoop())}}async build(e){let t=X().ui.app.loading,n=async(e,t)=>{this.ui.setLoading(e,t),await sg()},r=this.settings.quality===`auto`?du(e):this.settings.quality;ug(e),this.quality=fu(r),this.ctx.quality=this.quality;let i=new Tl({antialias:this.quality.level===`low`,powerPreference:`high-performance`,alpha:!1,stencil:!1});this.renderer=i,i.outputColorSpace=Je,i.toneMapping=4,i.toneMappingExposure=1,i.shadowMap.enabled=this.quality.shadows,i.shadowMap.type=1,i.domElement.className=`bt-canvas`,i.domElement.setAttribute(`aria-label`,X().ui.app.title),this.canvasHost.appendChild(i.domElement),this.dynRes=new pu(i,this.quality),this.picture=new Gl(i),this.camera.far=this.quality.drawDistance,this.resize();let a=this.quality,o=this.uniforms;await n(.06,t.terrain);let s=new If({quality:a,uniforms:o});this.scene.add(s.object),await n(.2,t.trench);let c=new Hf({quality:a,uniforms:o});this.scene.add(c.object),await n(.32,t.settlement);let l=new sp({quality:a,uniforms:o});this.scene.add(l.object),await n(.44,t.camps);let u=new Bp({quality:a,uniforms:o});this.scene.add(u.object),await n(.56,t.vegetation);let d=new $p({quality:a,uniforms:o});this.scene.add(d.object),await n(.68,t.people);let f=new dm({quality:a,uniforms:o,fortDoors:l.fortDoors,lookouts:l.strongholdRoofs,ownFires:u.ownFires,enemyFires:u.enemyFires}),p=new ym({quality:a,uniforms:o,hearths:l.hearths,ownFires:u.ownFires,enemyFires:u.enemyFires}),m=new bm;this.scene.add(f.object,p.object,m.object),await n(.78,t.atmosphere);let h=new Pm({scene:this.scene,quality:a,uniforms:o});this.scene.add(h.object),this.m={terrain:s,trench:c,settlement:l,camps:u,vegetation:d,people:f,effects:p,landmarks:m,atmosphere:h},await n(.84,t.audio);let g=Om([...l.obstacles,...d.obstacles],[(e,t,n,r)=>u.blocked(e,t,n,r),(e,t,n,r)=>l.gateBlocked(e,t,n,r)],()=>this.env),_=new Sh({camera:this.camera,canvas:i.domElement,touchRoot:this.touchRoot,renderer:i,scene:this.scene,walk:g,getSettings:()=>this.settings,language:ld(),direction:document.documentElement.dir===`rtl`?`rtl`:`ltr`,reducedMotion:()=>this.reducedMotion,notify:e=>this.toast(e,!0)});this.player=_,_.onTap=(e,t)=>this.onTap(e,t),_.onInspect=()=>this.inspectFocused(),_.onBlocked=e=>this.onBlocked(e);let v=new Eh({camera:this.camera});v.register([...c.interactables,...l.interactables,...u.interactables,...f.interactables,...m.interactables]),this.interactions=v,this.scene.add(v.object),await n(.9,t.shaders),this.timeline.goTo(0,`snap`),this.syncEnv(),this.placeAttractCamera(0),this.updateModules(0);try{this.picture.ready(this.quality.level),Ql(this.scene);let e=i.compileAsync(this.scene,this.camera);i.setRenderTarget(null),await e}catch{}}startLoop(){!this.renderer||this.running||this.disposed||(this.running=!0,this.lastNow=performance.now(),this.renderer.setAnimationLoop(e=>this.frame(e)))}stopLoop(){this.running=!1,this.renderer?.setAnimationLoop(null)}frame(e){let t=this.renderer,n=this.m;if(!t||!n)return;let r=e-this.lastNow;this.lastNow=e;let i=this.mode===`guided`&&this.timeline.playing?this.settings.playbackSpeed:1,a=Math.min(Math.max(r/1e3,0)*i,.1);this.time+=a,this.timeline.update(a),this.handleChapterEnd(a),this.syncEnv();let o=this.env;if(this.mode===`free`&&this.player)this.player.update(this.fillCtx(a));else if(this.debugView)this.camera.position.fromArray(this.debugView.pos),this.camera.lookAt(this.debugView.look[0],this.debugView.look[1],this.debugView.look[2]);else if(this.mode===`intro`)this.placeAttractCamera(this.time);else{let e=()=>this.director.update(this.timeline.progress,this.time,a,this.reducedMotion);this.player&&this.mode===`guided`?this.player.followStory(Math.min(r/1e3,.1),!this.timeline.playing,e):e()}let s=this.uniforms;s.uTime.value=this.time,s.uDig.value=o.dig,s.uCamps.value=o.camps,s.uCollapse.value=o.collapse,s.uWithdraw.value=o.withdraw,s.uDust.value=Math.min(1,o.dust*.6+o.remains*.1),this.updateModules(a),this.audio.update(this.ctx),this.updateInteractionUI(a),t.toneMappingExposure=n.atmosphere.exposure,this.picture?.render(this.scene,this.camera,this.dynRes?.exhausted?`low`:this.quality.level),this.dynRes?.update(r)}syncEnv(){zu(this.env,this.timeline.env)}fillCtx(e){let t=this.ctx;return t.dt=e,t.time=this.time,t.reducedMotion=this.reducedMotion,t.quality=this.quality,t}updateModules(e){let t=this.m;if(!t)return;let n=this.fillCtx(e);t.atmosphere.update(n),t.terrain.update(n),t.trench.update(n),t.settlement.update(n),t.camps.update(n),t.vegetation.update(n),t.people.update(n),t.effects.update(n),t.landmarks.update(n)}handleChapterEnd(e){let t=this.timeline;this.mode!==`guided`||!t.playing||!t.ended||this.transitioning?this.holdAfterEnd=0:(this.holdAfterEnd+=e,this.holdAfterEnd<1.5||(this.holdAfterEnd=0,t.isLast?this.complete():this.goToChapter(t.index+1)))}updateInteractionUI(e){let t=this.interactions;if(!t)return;let n=this.env,r=this.settings.hotspots&&(this.mode===`free`||this.mode===`guided`&&!this.timeline.playing);if(t.update(this.ctx,r,this.timeline.chapter.focus),this.focusTimer-=e,this.focusTimer<=0){this.focusTimer=.12;let e=null;this.mode===`free`&&!this.panelOpen&&!this.paused&&(e=this.pointedAt()),this.player?.controls.setPickable(e!==null),e!==this.focusId&&(this.focusId=e,this.ui.setFocus(e))}let i=this.mode===`guided`?this.timeline.activeCue:null,a=i?`${this.timeline.index}:${i.key}`:``;if(a!==this.lastCueKey&&(this.lastCueKey=a,this.ui.setCaption(i?this.captionFor(i):null)),this.uiTimer-=e,this.uiTimer<=0){this.uiTimer=.25,this.mode===`guided`&&this.ui.setGuidedState(this.timeline.playing,this.timeline.progress);let e=this.mode===`guided`||this.mode===`free`?this.statusChip(n):``;e!==this.lastChip&&(this.lastChip=e,this.ui.setDayChip(e||null))}}statusChip(e){let t=X().ui.hud;return e.wind>.4?t.chipWind:e.diggers>.3&&e.dig>.02&&e.dig<.99?t.chipDig:this.timeline.chapter.id===`trial`?t.chipSiege:``}captionFor(e){let t=X().content.chapters[this.timeline.chapter.id];return{kind:e.kind,text:t.cues[e.key]??``,refs:e.refs,cites:e.cites}}enterIntro(){this.mode=`intro`,this.timeline.mode=`guided`,this.timeline.playing=!1,this.timeline.goTo(0,`snap`),this.syncEnv(),this.ui.setCaption(null),this.lastCueKey=``,this.ui.setMode(`intro`),this.ui.setChapter(0),this.ui.showIntro(),this.refreshControls()}start(e){this.unlockAudio(),e===`guided`?this.setGuided(0):this.fadeTransition(()=>{this.timeline.goTo(2,`snap`,Gu[2].duration*.7),this.syncEnv(),this.enterFree(!0)}),this.settings.seenHelp||(this.settings.seenHelp=!0,Tu(this.settings),e===`free`&&this.ui.openHelp())}setGuided(e){this.mode=`guided`,this.timeline.mode=`guided`,this.timeline.goTo(e,`smooth`,0),this.timeline.playing=!0,this.director.setKeys(this.timeline.chapter.camera),this.director.blendFromCurrent(this.reducedMotion?1.2:2.5),this.ui.setMode(`guided`),this.ui.setChapter(this.timeline.index),this.refreshControls()}enterFree(e){let t=this.player;if(!t)return;this.mode=`free`,this.timeline.mode=`free`,this.timeline.playing=!0,this.ui.setCaption(null),this.lastCueKey=``;let n=!1;if(!e){let e=this.camera.getWorldDirection(this.tmpV);n=t.placeAt(this.camera.position,Math.atan2(-e.x,-e.z),0)}n||t.spawn(this.timeline.chapter.spawn),this.ui.setMode(`free`),this.ui.setChapter(this.timeline.index),this.refreshControls()}travel(e){let t=Ku[e].visit;t&&this.player&&(this.resumeExperience(),this.fadeTransition(()=>{this.mode!==`free`&&this.enterFree(!0),this.player?.spawn({x:t.x,z:t.z,yaw:t.yaw}),this.toast(gd(X().ui.app.toasts.travelled,{name:X().content.objects[e].name}),!0)}))}goToChapter(e){let t=this.timeline;if(e<0||e>=t.count)return;let n=e===t.index+1;this.mode===`guided`?n?(t.goTo(e,`smooth`),t.playing=!0,this.director.setKeys(t.chapter.camera),this.director.blendFromCurrent(this.reducedMotion?1:2),this.ui.setChapter(e)):this.fadeTransition(()=>{t.goTo(e,`snap`),t.playing=!0,this.syncEnv(),this.director.setKeys(t.chapter.camera),this.director.blendFromCurrent(0),this.ui.setChapter(e)}):this.mode===`free`?this.fadeTransition(()=>{t.goTo(e,`snap`),t.playing=!0,this.syncEnv(),this.player?.spawn(t.chapter.spawn),this.ui.setChapter(e)}):(this.mode===`complete`||this.mode===`intro`)&&this.fadeTransition(()=>{t.goTo(e,`snap`),this.syncEnv(),this.setGuided(e),this.director.blendFromCurrent(0)})}complete(){this.mode=`complete`,this.timeline.playing=!1,this.ui.setCaption(null),this.lastCueKey=``,this.ui.setMode(`complete`),this.refreshControls(),this.ui.showCompletion()}fadeTransition(e){if(this.transitioning)return;this.transitioning=!0;let t=this.reducedMotion?150:450;this.fadeEl.style.transitionDuration=`${t}ms`,this.fadeEl.classList.add(`is-on`),window.setTimeout(()=>{this.disposed||(e(),requestAnimationFrame(()=>{this.fadeEl.classList.remove(`is-on`),window.setTimeout(()=>{this.transitioning=!1},t)}))},t)}pauseExperience(e){this.paused||(this.paused=!0,this.stopLoop(),this.audio.suspend(),e&&this.ui.setPaused(!0),this.refreshControls())}resumeExperience(){this.paused&&(this.paused=!1,this.audio.resume(),this.startLoop(),this.refreshControls())}onPanelChanged(e){this.panelOpen=e,e?this.mode===`guided`&&this.timeline.playing&&(this.timeline.playing=!1,this.resumeAfterPanel=!0):(this.resumeAfterPanel&&this.mode===`guided`&&(this.timeline.playing=!0),this.resumeAfterPanel=!1),this.refreshControls()}refreshControls(){let{mode:e}=this;this.player?.setMode(this.paused||this.panelOpen?`off`:e===`free`?`explore`:e===`guided`?`story`:`off`,e===`free`),e===`intro`&&this.player?.controls.resetZoom()}onTap(e,t){if(this.panelOpen||this.paused||!this.interactions||this.mode!==`guided`&&this.mode!==`free`)return;let n=this.interactions.pickAt(e,t,this.env);n&&this.ui.openInfo(n)}inspectFocused(){if(this.panelOpen||this.paused)return;let e=this.pointedAt();e&&this.ui.openInfo(e)}pointedAt(){let{player:e,interactions:t}=this;return!e||!t?null:e.controls.device.isTouch||e.controls.pointerLocked?t.focusCenter(this.env)?.id??null:e.pointer?t.pickAt(e.pointer.x,e.pointer.y,this.env):null}onBlocked(e){let t=X().ui.app.toasts;if(e===`edge`){this.toast(t.edge);return}let n=this.player?.position;n&&n.x>Z.x0&&n.x<Z.x1&&Math.abs(lf(n.x,n.z))<9&&this.toast(t.steep)}toast(e,t=!1){let n=performance.now();!t&&n-this.lastToast<3e3||(this.lastToast=n,this.ui.toast(e))}async unlockAudio(){if(this.audio.setVolume(this.settings.volume),this.audio.setEnabled(this.settings.soundEnabled),!await this.audio.unlock()&&this.settings.soundEnabled&&this.audio.state===`locked`){let e=()=>{this.audio.unlock()};this.listeners.add(window,`pointerdown`,e,{once:!0}),this.listeners.add(window,`keydown`,e,{once:!0})}}applySettings(e){if(Tu(this.settings),(e.includes(`soundEnabled`)||e.includes(`volume`))&&(this.audio.setVolume(this.settings.volume),this.audio.setEnabled(this.settings.soundEnabled),this.settings.soundEnabled&&this.audio.unlock()),e.includes(`reducedMotion`)&&(this.reducedMotion=Du(this.settings)),e.includes(`quality`)){let e=this.settings.quality===`auto`?du(null):this.settings.quality;this.applyQuality(fu(e))}}applyQuality(e){let t=this.renderer,n=this.m;if(!t||!n||e===this.quality)return;let r=e.terrainSegments!==this.quality.terrainSegments||e.vegetationDensity!==this.quality.vegetationDensity,i=e.shadows!==this.quality.shadows;this.quality=e,this.ctx.quality=e,this.dynRes?.setProfile(e),this.camera.far=e.drawDistance,this.camera.updateProjectionMatrix(),t.shadowMap.enabled=e.shadows,i&&this.scene.traverse(e=>{if(e instanceof li){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e.needsUpdate=!0}}),r&&this.toast(X().ui.app.toasts.qualityReload,!0)}createHandlers(){return{start:e=>this.start(e),pauseChanged:e=>e?this.pauseExperience(!1):this.resumeExperience(),restartChapter:()=>{this.resumeExperience(),this.mode===`guided`||this.mode===`complete`?this.setGuidedReplay():this.mode===`free`&&this.goToChapterForce(this.timeline.index)},restartExperience:()=>{this.resumeExperience(),this.mode===`free`?this.goToChapterForce(0):this.fadeTransition(()=>{this.timeline.goTo(0,`snap`),this.syncEnv(),this.setGuided(0),this.director.blendFromCurrent(0)})},toIntro:()=>{this.resumeExperience(),this.fadeTransition(()=>this.enterIntro())},selectChapter:e=>{this.resumeExperience(),this.mode===`intro`&&this.unlockAudio(),this.ui.closePanels(),this.goToChapter(e)},togglePlay:()=>{this.mode===`guided`&&(this.timeline.ended&&this.timeline.isLast||(this.timeline.playing=!this.timeline.playing,this.ui.setGuidedState(this.timeline.playing,this.timeline.progress)))},next:()=>{this.timeline.isLast?this.complete():this.goToChapter(this.timeline.index+1)},prev:()=>this.goToChapter(this.timeline.index-1),replay:()=>this.setGuidedReplay(),exploreHere:()=>{this.resumeExperience(),this.enterFree(!1)},watchGuided:()=>{this.resumeExperience(),this.fadeTransition(()=>{let e=this.timeline.index;this.timeline.goTo(e,`snap`),this.syncEnv(),this.setGuided(e),this.director.blendFromCurrent(0)})},exitToSite:()=>this.exitToSite(),settingsChanged:(e,t)=>{Object.assign(this.settings,e),this.applySettings(t)},panelChanged:e=>this.onPanelChanged(e),inspect:()=>{this.focusId&&this.ui.openInfo(this.focusId)},travel:e=>this.travel(e)}}setGuidedReplay(){this.fadeTransition(()=>{let e=this.timeline.index;this.timeline.goTo(e,`snap`),this.syncEnv(),this.setGuided(e),this.director.blendFromCurrent(0)})}goToChapterForce(e){let t=this.timeline;this.fadeTransition(()=>{t.goTo(e,`snap`),t.playing=!0,this.syncEnv(),this.player?.spawn(t.chapter.spawn),this.ui.setChapter(e)})}exitToSite(){let e=this.opts.mainSiteUrl;this.dispose(),window.location.assign(e)}placeAttractCamera(e){let t=1.3+e*(this.reducedMotion?.004:.01),n=0+Math.cos(t)*520,r=120+Math.sin(t)*520,i=Math.max(cf(n,r)+70,95);this.camera.position.set(n,i,r),this.camera.up.set(0,1,0),this.camera.lookAt(0,6,-60),this.camera.fov!==55&&(this.camera.fov=55,this.camera.updateProjectionMatrix())}attachGlobalListeners(){this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(this.root),this.listeners.add(window,`orientationchange`,()=>window.setTimeout(()=>this.resize(),250)),this.listeners.add(document,`visibilitychange`,()=>{document.hidden?this.mode===`guided`||this.mode===`free`?this.pauseExperience(!0):(this.stopLoop(),this.audio.suspend()):this.paused||(this.audio.resume(),this.startLoop())}),this.listeners.add(window,`pagehide`,()=>this.audio.suspend());let e=window.matchMedia?.(`(prefers-reduced-motion: reduce)`);if(e){let t=()=>{this.reducedMotion=Du(this.settings)};e.addEventListener(`change`,t),this.listenersCleanup.push(()=>e.removeEventListener(`change`,t))}let t=this.renderer?.domElement;t&&this.listeners.add(t,`webglcontextlost`,e=>{e.preventDefault(),this.stopLoop(),this.audio.suspend(),this.ui.showFallback(`context-lost`)})}resize(){let e=this.renderer;if(!e)return;let t=Math.max(1,this.root.clientWidth),n=Math.max(1,this.root.clientHeight);e.setSize(t,n,!1),this.camera.aspect=t/n,this.camera.updateProjectionMatrix()}dispose(){if(this.disposed)return;this.disposed=!0,this.stopLoop(),this.listeners.removeAll();for(let e of this.listenersCleanup.splice(0))e();this.resizeObserver?.disconnect(),this.player?.dispose(),this.interactions?.dispose(),this.audio.dispose();let e=this.m;if(e)for(let t of[e.terrain,e.trench,e.settlement,e.camps,e.vegetation,e.people,e.effects,e.landmarks,e.atmosphere])try{t.dispose()}catch(e){console.warn(`[trench] dispose failed`,e)}this.scene.clear(),this.picture?.dispose(),this.renderer?.dispose(),this.renderer?.domElement.remove(),this.renderer=null,this.ui.dispose()}debug(){let e=this;return{timeline:this.timeline,camera:this.camera,scene:this.scene,env:this.env,get renderer(){return e.renderer},get picture(){return e.picture},get modules(){return e.m},get player(){return e.player},get interactions(){return e.interactions},get audio(){return e.audio},mode:()=>this.mode,goTo:e=>this.goToChapter(e),start:e=>this.start(e),travel:e=>this.travel(e),setTime:e=>{this.timeline.time=e},setMode:e=>this.ui.setMode(e),view:(e,t)=>{this.debugView=e&&t?{pos:e,look:t}:null},info:e=>this.ui.openInfo(e),step:(e=1,t=16.7)=>{for(let n=0;n<e;n++)this.frame(this.lastNow+t)},freeze:(e,t,n=90)=>{this.ui.closePanels(),this.paused=!1,this.mode=`guided`,this.timeline.mode=`guided`,this.debugView=null,this.ui.setMode(`guided`),this.refreshControls(),this.ui.setChapter(e),this.timeline.goTo(e,`snap`,Math.max(0,t*Gu[e].duration-n/60)),this.timeline.playing=!0,this.syncEnv(),this.director.setKeys(Gu[e].camera),this.director.blendFromCurrent(0);for(let e=0;e<n;e++)this.frame(this.lastNow+16.7);return this.timeline.playing=!1,{chapter:e,time:this.timeline.time,camera:this.camera.position.toArray().map(e=>+e.toFixed(2))}},stats:()=>{let t=e.renderer;return t?{calls:t.info.render.calls,triangles:t.info.render.triangles,geometries:t.info.memory.geometries,textures:t.info.memory.textures}:null}}}};function lg(){try{let e=document.createElement(`canvas`).getContext(`webgl2`,{failIfMajorPerformanceCaveat:!1});return{ok:!!e,gl:e}}catch{return{ok:!1,gl:null}}}function ug(e){try{e?.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}}var dg=`/`,fg=document.getElementById(`app`);if(fg){let e=new cg(fg,{mainSiteUrl:dg});e.boot(),new URLSearchParams(window.location.search).has(`debug`)&&(window.__trench=e.debug()),window.addEventListener(`pagehide`,t=>{t.persisted||e.dispose()})}
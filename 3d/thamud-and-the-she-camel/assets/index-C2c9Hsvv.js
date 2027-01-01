(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e,t,n,r,i,a,o,s,c,l=`attached`,u=1e3,d=1001,f=1002,p=1003,m=1004,h=1005,g=1006,_=1007,v=1008,y=1009,b=1010,x=1011,S=1012,C=1013,w=1014,T=1015,E=1016,D=1017,ee=1018,te=1020,O=35902,k=35899,ne=1021,A=1022,re=1023,j=1026,ie=1027,ae=1028,oe=1029,se=1030,ce=1031,le=1033,ue=33776,de=33777,M=33778,fe=33779,pe=35840,me=35841,he=35842,ge=35843,_e=36196,ve=37492,ye=37496,be=37488,xe=37489,Se=37490,Ce=37491,we=37808,Te=37809,Ee=37810,De=37811,Oe=37812,ke=37813,Ae=37814,je=37815,Me=37816,Ne=37817,Pe=37818,Fe=37819,N=37820,Ie=37821,Le=36492,Re=36494,P=36495,ze=36283,F=36284,Be=36285,Ve=36286,He=2300,Ue=2301,We=2302,Ge=2303,Ke=2400,qe=2401,Je=2402,Ye=3200,Xe=`srgb`,Ze=`srgb-linear`,Qe=`linear`,$e=`srgb`,et=7680,tt=35044,nt=35048,rt=2e3;function it(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function at(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function ot(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function st(){let e=ot(`canvas`);return e.style.display=`block`,e}var ct={};function lt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function ut(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function I(...e){e=ut(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function L(...e){e=ut(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function dt(...e){let t=e.join(` `);t in ct||(ct[t]=!0,I(...e))}function ft(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var pt={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},mt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ht=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),gt=1234567,_t=Math.PI/180,vt=180/Math.PI;function yt(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(ht[e&255]+ht[e>>8&255]+ht[e>>16&255]+ht[e>>24&255]+`-`+ht[t&255]+ht[t>>8&255]+`-`+ht[t>>16&15|64]+ht[t>>24&255]+`-`+ht[n&63|128]+ht[n>>8&255]+`-`+ht[n>>16&255]+ht[n>>24&255]+ht[r&255]+ht[r>>8&255]+ht[r>>16&255]+ht[r>>24&255]).toLowerCase()}function bt(e,t,n){return Math.max(t,Math.min(n,e))}function xt(e,t){return(e%t+t)%t}function St(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function Ct(e,t,n){return e===t?0:(n-e)/(t-e)}function wt(e,t,n){return(1-n)*e+n*t}function Tt(e,t,n,r){return wt(e,t,1-Math.exp(-n*r))}function Et(e,t=1){return t-Math.abs(xt(e,t*2)-t)}function Dt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Ot(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function kt(e,t){return e+Math.floor(Math.random()*(t-e+1))}function At(e,t){return e+Math.random()*(t-e)}function jt(e){return e*(.5-Math.random())}function Mt(e){e!==void 0&&(gt=e);let t=gt+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Nt(e){return e*_t}function Pt(e){return e*vt}function Ft(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function It(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Lt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Rt(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:I(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function zt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function Bt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}var Vt={DEG2RAD:_t,RAD2DEG:vt,generateUUID:yt,clamp:bt,euclideanModulo:xt,mapLinear:St,inverseLerp:Ct,lerp:wt,damp:Tt,pingpong:Et,smoothstep:Dt,smootherstep:Ot,randInt:kt,randFloat:At,randFloatSpread:jt,seededRandom:Mt,degToRad:Nt,radToDeg:Pt,isPowerOfTwo:Ft,ceilPowerOfTwo:It,floorPowerOfTwo:Lt,setQuaternionFromProperEuler:Rt,normalize:Bt,denormalize:zt};o=Symbol.iterator;var R=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(bt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(bt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[o](){yield this.x,yield this.y}};e=R,e.prototype.isVector2=!0;var Ht=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:I(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(bt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};s=Symbol.iterator;var z=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Wt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Wt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this.z=bt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this.z=bt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(bt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ut.copy(this).projectOnVector(e),this.sub(Ut)}reflect(e){return this.sub(Ut.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(bt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[s](){yield this.x,yield this.y,yield this.z}};t=z,t.prototype.isVector3=!0;var Ut=new z,Wt=new Ht,B=class{constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return dt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Gt.makeScale(e,t)),this}rotate(e){return dt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Gt.makeRotation(-e)),this}translate(e,t){return dt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Gt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};n=B,n.prototype.isMatrix3=!0;var Gt=new B,Kt=new B().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qt=new B().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Jt(){let e={enabled:!0,workingColorSpace:Ze,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Xt(e.r),e.g=Xt(e.g),e.b=Xt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Zt(e.r),e.g=Zt(e.g),e.b=Zt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Qe:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return dt(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return dt(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Ze]:{primaries:t,whitePoint:r,transfer:Qe,toXYZ:Kt,fromXYZ:qt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Xe},outputColorSpaceConfig:{drawingBufferColorSpace:Xe}},[Xe]:{primaries:t,whitePoint:r,transfer:$e,toXYZ:Kt,fromXYZ:qt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Xe}}}),e}var Yt=Jt();function Xt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Zt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Qt,$t=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Qt===void 0&&(Qt=ot(`canvas`)),Qt.width=e.width,Qt.height=e.height;let t=Qt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Qt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ot(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Xt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Xt(t[e]/255)*255):t[e]=Xt(t[e]);return{data:t,width:e.width,height:e.height}}return I(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},en=0,tn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:en++}),this.uuid=yt(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(nn(r[t].image)):e.push(nn(r[t]))}else e=nn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function nn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?$t.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(I(`Texture: Unable to serialize Texture.`),{})}var rn=0,an=new z,on=class e extends mt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=d,i=d,a=g,o=v,s=re,c=y,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rn++}),this.uuid=yt(),this.name=``,this.source=new tn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new R(0,0),this.repeat=new R(1,1),this.center=new R(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new B,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(an).x}get height(){return this.source.getSize(an).y}get depth(){return this.source.getSize(an).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){I(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?I(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case u:e.x-=Math.floor(e.x);break;case d:e.x=e.x<0?0:1;break;case f:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case u:e.y-=Math.floor(e.y);break;case d:e.y=e.y<0?0:1;break;case f:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};on.DEFAULT_IMAGE=null,on.DEFAULT_MAPPING=300,on.DEFAULT_ANISOTROPY=1,c=Symbol.iterator;var sn=class{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this.z=bt(this.z,e.z,t.z),this.w=bt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this.z=bt(this.z,e,t),this.w=bt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(bt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[c](){yield this.x,yield this.y,yield this.z,yield this.w}};r=sn,r.prototype.isVector4=!0;var cn=class extends mt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:g,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new sn(0,0,e,t),this.scissorTest=!1,this.viewport=new sn(0,0,e,t),this.textures=[];let r=new on({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:g,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new tn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ln=class extends cn{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},un=class extends on{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=p,this.minFilter=p,this.wrapR=d,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},dn=class extends on{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=p,this.minFilter=p,this.wrapR=d,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},V=class e{constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/fn.setFromMatrixColumn(e,0).length(),i=1/fn.setFromMatrixColumn(e,1).length(),a=1/fn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(mn,e,hn)}lookAt(e,t,n){let r=this.elements;return vn.subVectors(e,t),vn.lengthSq()===0&&(vn.z=1),vn.normalize(),gn.crossVectors(n,vn),gn.lengthSq()===0&&(Math.abs(n.z)===1?vn.x+=1e-4:vn.z+=1e-4,vn.normalize(),gn.crossVectors(n,vn)),gn.normalize(),_n.crossVectors(vn,gn),r[0]=gn.x,r[4]=_n.x,r[8]=vn.x,r[1]=gn.y,r[5]=_n.y,r[9]=vn.y,r[2]=gn.z,r[6]=_n.z,r[10]=vn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],ee=r[13],te=r[2],O=r[6],k=r[10],ne=r[14],A=r[3],re=r[7],j=r[11],ie=r[15];return i[0]=a*x+o*T+s*te+c*A,i[4]=a*S+o*E+s*O+c*re,i[8]=a*C+o*D+s*k+c*j,i[12]=a*w+o*ee+s*ne+c*ie,i[1]=l*x+u*T+d*te+f*A,i[5]=l*S+u*E+d*O+f*re,i[9]=l*C+u*D+d*k+f*j,i[13]=l*w+u*ee+d*ne+f*ie,i[2]=p*x+m*T+h*te+g*A,i[6]=p*S+m*E+h*O+g*re,i[10]=p*C+m*D+h*k+g*j,i[14]=p*w+m*ee+h*ne+g*ie,i[3]=_*x+v*T+y*te+b*A,i[7]=_*S+v*E+y*O+b*re,i[11]=_*C+v*D+y*k+b*j,i[15]=_*w+v*ee+y*ne+b*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,ee=d*g-f*h,te=_*ee-v*D+y*E+b*T-x*w+S*C;if(te===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/te;return e[0]=(o*ee-s*D+c*E)*O,e[1]=(r*D-n*ee-i*E)*O,e[2]=(m*S-h*x+g*b)*O,e[3]=(d*x-u*S-f*b)*O,e[4]=(s*T-a*ee-c*w)*O,e[5]=(t*ee-r*T+i*w)*O,e[6]=(h*y-p*S-g*v)*O,e[7]=(l*S-d*y+f*v)*O,e[8]=(a*D-o*T+c*C)*O,e[9]=(n*T-t*D-i*C)*O,e[10]=(p*x-m*y+g*_)*O,e[11]=(u*y-l*x-f*_)*O,e[12]=(o*w-a*E-s*C)*O,e[13]=(t*E-n*w+r*C)*O,e[14]=(m*v-p*b-h*_)*O,e[15]=(l*b-u*v+d*_)*O,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=fn.set(r[0],r[1],r[2]).length(),o=fn.set(r[4],r[5],r[6]).length(),s=fn.set(r[8],r[9],r[10]).length();i<0&&(a=-a),pn.copy(this);let c=1/a,l=1/o,u=1/s;return pn.elements[0]*=c,pn.elements[1]*=c,pn.elements[2]*=c,pn.elements[4]*=l,pn.elements[5]*=l,pn.elements[6]*=l,pn.elements[8]*=u,pn.elements[9]*=u,pn.elements[10]*=u,t.setFromRotationMatrix(pn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=rt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=rt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};i=V,i.prototype.isMatrix4=!0;var fn=new z,pn=new V,mn=new z(0,0,0),hn=new z(1,1,1),gn=new z,_n=new z,vn=new z,yn=new V,bn=new Ht,xn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(bt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-bt(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(bt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-bt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(bt(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-bt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:I(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return yn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(yn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return bn.setFromEuler(this),this.setFromQuaternion(bn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};xn.DEFAULT_ORDER=`XYZ`;var Sn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Cn=0,wn=new z,Tn=new Ht,En=new V,Dn=new z,On=new z,kn=new z,An=new Ht,jn=new z(1,0,0),Mn=new z(0,1,0),Nn=new z(0,0,1),Pn={type:`added`},Fn={type:`removed`},In={type:`childadded`,child:null},Ln={type:`childremoved`,child:null},Rn=class e extends mt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Cn++}),this.uuid=yt(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new z,n=new xn,r=new Ht,i=new z(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new V},normalMatrix:{value:new B}}),this.matrix=new V,this.matrixWorld=new V,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Sn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Tn.setFromAxisAngle(e,t),this.quaternion.multiply(Tn),this}rotateOnWorldAxis(e,t){return Tn.setFromAxisAngle(e,t),this.quaternion.premultiply(Tn),this}rotateX(e){return this.rotateOnAxis(jn,e)}rotateY(e){return this.rotateOnAxis(Mn,e)}rotateZ(e){return this.rotateOnAxis(Nn,e)}translateOnAxis(e,t){return wn.copy(e).applyQuaternion(this.quaternion),this.position.add(wn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(jn,e)}translateY(e){return this.translateOnAxis(Mn,e)}translateZ(e){return this.translateOnAxis(Nn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(En.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Dn.copy(e):Dn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),On.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?En.lookAt(On,Dn,this.up):En.lookAt(Dn,On,this.up),this.quaternion.setFromRotationMatrix(En),r&&(En.extractRotation(r.matrixWorld),Tn.setFromRotationMatrix(En),this.quaternion.premultiply(Tn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(L(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Pn),In.child=e,this.dispatchEvent(In),In.child=null):L(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Fn),Ln.child=e,this.dispatchEvent(Ln),Ln.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),En.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),En.multiply(e.parent.matrixWorld)),e.applyMatrix4(En),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Pn),In.child=e,this.dispatchEvent(In),In.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(On,e,kn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(On,An,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Rn.DEFAULT_UP=new z(0,1,0),Rn.DEFAULT_MATRIX_AUTO_UPDATE=!0,Rn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var zn=class extends Rn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Bn={type:`move`},Vn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Bn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new zn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Hn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Un={h:0,s:0,l:0},Wn={h:0,s:0,l:0};function Gn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var H=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Yt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Yt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Yt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Yt.workingColorSpace){if(e=xt(e,1),t=bt(t,0,1),n=bt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Gn(i,r,e+1/3),this.g=Gn(i,r,e),this.b=Gn(i,r,e-1/3)}return Yt.colorSpaceToWorking(this,r),this}setStyle(e,t=Xe){function n(t){t!==void 0&&parseFloat(t)<1&&I(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:I(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);I(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xe){let n=Hn[e.toLowerCase()];return n===void 0?I(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Xt(e.r),this.g=Xt(e.g),this.b=Xt(e.b),this}copyLinearToSRGB(e){return this.r=Zt(e.r),this.g=Zt(e.g),this.b=Zt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xe){return Yt.workingToColorSpace(Kn.copy(this),e),Math.round(bt(Kn.r*255,0,255))*65536+Math.round(bt(Kn.g*255,0,255))*256+Math.round(bt(Kn.b*255,0,255))}getHexString(e=Xe){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Yt.workingColorSpace){Yt.workingToColorSpace(Kn.copy(this),t);let n=Kn.r,r=Kn.g,i=Kn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Yt.workingColorSpace){return Yt.workingToColorSpace(Kn.copy(this),t),e.r=Kn.r,e.g=Kn.g,e.b=Kn.b,e}getStyle(e=Xe){Yt.workingToColorSpace(Kn.copy(this),e);let t=Kn.r,n=Kn.g,r=Kn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Un),this.setHSL(Un.h+e,Un.s+t,Un.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Un),e.getHSL(Wn);let n=wt(Un.h,Wn.h,t),r=wt(Un.s,Wn.s,t),i=wt(Un.l,Wn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Kn=new H;H.NAMES=Hn;var qn=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new H(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Jn=class extends Rn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new xn,this.environmentIntensity=1,this.environmentRotation=new xn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Yn=new z,Xn=new z,Zn=new z,Qn=new z,$n=new z,er=new z,tr=new z,nr=new z,rr=new z,ir=new z,ar=new sn,or=new sn,sr=new sn,cr=class e{constructor(e=new z,t=new z,n=new z){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Yn.subVectors(e,t),r.cross(Yn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Yn.subVectors(r,t),Xn.subVectors(n,t),Zn.subVectors(e,t);let a=Yn.dot(Yn),o=Yn.dot(Xn),s=Yn.dot(Zn),c=Xn.dot(Xn),l=Xn.dot(Zn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Qn)!==null&&Qn.x>=0&&Qn.y>=0&&Qn.x+Qn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Qn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Qn.x),s.addScaledVector(a,Qn.y),s.addScaledVector(o,Qn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ar.setScalar(0),or.setScalar(0),sr.setScalar(0),ar.fromBufferAttribute(e,t),or.fromBufferAttribute(e,n),sr.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ar,i.x),a.addScaledVector(or,i.y),a.addScaledVector(sr,i.z),a}static isFrontFacing(e,t,n,r){return Yn.subVectors(n,t),Xn.subVectors(e,t),Yn.cross(Xn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Yn.subVectors(this.c,this.b),Xn.subVectors(this.a,this.b),Yn.cross(Xn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;$n.subVectors(r,n),er.subVectors(i,n),nr.subVectors(e,n);let s=$n.dot(nr),c=er.dot(nr);if(s<=0&&c<=0)return t.copy(n);rr.subVectors(e,r);let l=$n.dot(rr),u=er.dot(rr);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector($n,a);ir.subVectors(e,i);let f=$n.dot(ir),p=er.dot(ir);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(er,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return tr.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(tr,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector($n,a).addScaledVector(er,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},lr=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(dr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(dr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=dr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,dr):dr.fromBufferAttribute(r,t),dr.applyMatrix4(e.matrixWorld),this.expandByPoint(dr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),fr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),fr.copy(e.boundingBox)),fr.applyMatrix4(e.matrixWorld),this.union(fr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,dr),dr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(yr),br.subVectors(this.max,yr),pr.subVectors(e.a,yr),mr.subVectors(e.b,yr),hr.subVectors(e.c,yr),gr.subVectors(mr,pr),_r.subVectors(hr,mr),vr.subVectors(pr,hr);let t=[0,-gr.z,gr.y,0,-_r.z,_r.y,0,-vr.z,vr.y,gr.z,0,-gr.x,_r.z,0,-_r.x,vr.z,0,-vr.x,-gr.y,gr.x,0,-_r.y,_r.x,0,-vr.y,vr.x,0];return!Cr(t,pr,mr,hr,br)||(t=[1,0,0,0,1,0,0,0,1],!Cr(t,pr,mr,hr,br))?!1:(xr.crossVectors(gr,_r),t=[xr.x,xr.y,xr.z],Cr(t,pr,mr,hr,br))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,dr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(dr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ur[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ur[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ur[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ur[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ur[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ur[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ur[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ur[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ur)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ur=[new z,new z,new z,new z,new z,new z,new z,new z],dr=new z,fr=new lr,pr=new z,mr=new z,hr=new z,gr=new z,_r=new z,vr=new z,yr=new z,br=new z,xr=new z,Sr=new z;function Cr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Sr.fromArray(e,a);let o=i.x*Math.abs(Sr.x)+i.y*Math.abs(Sr.y)+i.z*Math.abs(Sr.z),s=t.dot(Sr),c=n.dot(Sr),l=r.dot(Sr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var wr=new z,Tr=new R,Er=0,U=class extends mt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Er++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=tt,this.updateRanges=[],this.gpuType=T,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Tr.fromBufferAttribute(this,t),Tr.applyMatrix3(e),this.setXY(t,Tr.x,Tr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.applyMatrix3(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.applyMatrix4(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.applyNormalMatrix(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wr.fromBufferAttribute(this,t),wr.transformDirection(e),this.setXYZ(t,wr.x,wr.y,wr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=zt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Bt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=zt(t,this.array)),t}setX(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=zt(t,this.array)),t}setY(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=zt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=zt(t,this.array)),t}setW(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),r=Bt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),r=Bt(r,this.array),i=Bt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},Dr=class extends U{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Or=class extends U{constructor(e,t,n){super(new Uint32Array(e),t,n)}},kr=class extends U{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ar=new lr,jr=new z,Mr=new z,Nr=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Ar.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;jr.subVectors(e,this.center);let t=jr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(jr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Mr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(jr.copy(e.center).add(Mr)),this.expandByPoint(jr.copy(e.center).sub(Mr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Pr=0,Fr=new V,Ir=new Rn,Lr=new z,Rr=new lr,zr=new lr,Br=new z,Vr=class e extends mt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pr++}),this.uuid=yt(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(it(e)?Or:Dr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new B().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Fr.makeRotationFromQuaternion(e),this.applyMatrix4(Fr),this}rotateX(e){return Fr.makeRotationX(e),this.applyMatrix4(Fr),this}rotateY(e){return Fr.makeRotationY(e),this.applyMatrix4(Fr),this}rotateZ(e){return Fr.makeRotationZ(e),this.applyMatrix4(Fr),this}translate(e,t,n){return Fr.makeTranslation(e,t,n),this.applyMatrix4(Fr),this}scale(e,t,n){return Fr.makeScale(e,t,n),this.applyMatrix4(Fr),this}lookAt(e){return Ir.lookAt(e),Ir.updateMatrix(),this.applyMatrix4(Ir.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Lr).negate(),this.translate(Lr.x,Lr.y,Lr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new kr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&I(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new lr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)L(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Rr.setFromBufferAttribute(n),this.morphTargetsRelative?(Br.addVectors(this.boundingBox.min,Rr.min),this.boundingBox.expandByPoint(Br),Br.addVectors(this.boundingBox.max,Rr.max),this.boundingBox.expandByPoint(Br)):(this.boundingBox.expandByPoint(Rr.min),this.boundingBox.expandByPoint(Rr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&L(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Nr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)L(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new z,1/0);else if(e){let n=this.boundingSphere.center;if(Rr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];zr.setFromBufferAttribute(n),this.morphTargetsRelative?(Br.addVectors(Rr.min,zr.min),Rr.expandByPoint(Br),Br.addVectors(Rr.max,zr.max),Rr.expandByPoint(Br)):(Rr.expandByPoint(zr.min),Rr.expandByPoint(zr.max))}Rr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Br.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Br));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Br.fromBufferAttribute(a,t),o&&(Lr.fromBufferAttribute(e,t),Br.add(Lr)),r=Math.max(r,n.distanceToSquared(Br))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&L(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){L(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new U(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new z,s[e]=new z;let c=new z,l=new z,u=new z,d=new R,f=new R,p=new R,m=new z,h=new z;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new z,y=new z,b=new z,x=new z;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new U(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new z,i=new z,a=new z,o=new z,s=new z,c=new z,l=new z,u=new z;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Br.fromBufferAttribute(e,t),Br.normalize(),e.setXYZ(t,Br.x,Br.y,Br.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new U(a,r,i)}if(this.index===null)return I(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Hr=new z,Ur=new z,Wr=new B,Gr=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Hr.subVectors(n,t).cross(Ur.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Hr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Wr.getNormalMatrix(e),r=this.coplanarPoint(Hr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Kr=0,qr=class extends mt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kr++}),this.uuid=yt(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new H(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=et,this.stencilZFail=et,this.stencilZPass=et,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){I(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?I(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new H().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Gr().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new R().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new R().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Jr=new z,Yr=new z,Xr=new z,Zr=new z,Qr=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Jr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Jr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Jr.copy(this.origin).addScaledVector(this.direction,t),Jr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Yr.copy(e).add(t).multiplyScalar(.5),Xr.copy(t).sub(e).normalize(),Zr.copy(this.origin).sub(Yr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Xr),o=Zr.dot(this.direction),s=-Zr.dot(Xr),c=Zr.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Yr).addScaledVector(Xr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Jr.subVectors(e.center,this.origin);let n=Jr.dot(this.direction),r=Jr.dot(Jr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Jr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,ee,te,O,k,ne,A;if(y>=b&&y>=x?(w=s,D=u,O=p,A=g,s>=0?(S=c,C=l,T=d,E=f,ee=m,te=h,k=_,ne=v):(S=l,C=c,T=f,E=d,ee=h,te=m,k=v,ne=_)):b>=x?(w=c,D=d,O=m,A=_,c>=0?(S=l,C=s,T=f,E=u,ee=h,te=p,k=v,ne=g):(S=s,C=l,T=u,E=f,ee=p,te=h,k=g,ne=v)):(w=l,D=f,O=h,A=v,l>=0?(S=s,C=c,T=u,E=d,ee=p,te=m,k=g,ne=_):(S=c,C=s,T=d,E=u,ee=m,te=p,k=_,ne=g)),w===0)return null;let re=S/w,j=C/w,ie=1/w,ae=T-re*D,oe=E-j*D,se=ee-re*O,ce=te-j*O,le=k-re*A,ue=ne-j*A,de=le*ce-ue*se,M=ae*ue-oe*le,fe=se*oe-ce*ae;if(r){if(de<0||M<0||fe<0)return null}else if((de<0||M<0||fe<0)&&(de>0||M>0||fe>0))return null;let pe=de+M+fe;if(pe===0)return null;let me=ie*(de*D+M*O+fe*A);return(pe>0?me<0:me>0)?null:this.at(me/pe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$r=class extends qr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new H(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ei=new V,ti=new Qr,ni=new Nr,ri=new z,ii=new z,ai=new z,oi=new z,si=new z,ci=new z,li=new z,ui=new z,di=class extends Rn{constructor(e=new Vr,t=new $r){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ci.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(si.fromBufferAttribute(s,e),a?ci.addScaledVector(si,r):ci.addScaledVector(si.sub(t),r))}t.add(ci)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ni.copy(n.boundingSphere),ni.applyMatrix4(i),ti.copy(e.ray).recast(e.near),!(ni.containsPoint(ti.origin)===!1&&(ti.intersectSphere(ni,ri)===null||ti.origin.distanceToSquared(ri)>(e.far-e.near)**2))&&(ei.copy(i).invert(),ti.copy(e.ray).applyMatrix4(ei),(n.boundingBox===null||ti.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ti)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=pi(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=pi(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=pi(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=pi(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function fi(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;ui.copy(s),ui.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(ui);return l<n.near||l>n.far?null:{distance:l,point:ui.clone(),object:e}}function pi(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ii),e.getVertexPosition(c,ai),e.getVertexPosition(l,oi);let u=fi(e,t,n,r,ii,ai,oi,li);if(u){let e=new z;cr.getBarycoord(li,ii,ai,oi,e),i&&(u.uv=cr.getInterpolatedAttribute(i,s,c,l,e,new R)),a&&(u.uv1=cr.getInterpolatedAttribute(a,s,c,l,e,new R)),o&&(u.normal=cr.getInterpolatedAttribute(o,s,c,l,e,new z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new z,materialIndex:0};cr.getNormal(ii,ai,oi,t.normal),u.face=t,u.barycoord=e}return u}var mi=new sn,hi=new sn,gi=new sn,_i=new sn,vi=new V,yi=new z,bi=new Nr,xi=new V,Si=new Qr,Ci=class extends di{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=l,this.bindMatrix=new V,this.bindMatrixInverse=new V,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new lr),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,yi),this.boundingBox.expandByPoint(yi)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Nr),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,yi),this.boundingSphere.expandByPoint(yi)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bi.copy(this.boundingSphere),bi.applyMatrix4(r),e.ray.intersectsSphere(bi)!==!1&&(xi.copy(r).invert(),Si.copy(e.ray).applyMatrix4(xi),(this.boundingBox===null||Si.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,Si)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new sn,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():I(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;hi.fromBufferAttribute(r.attributes.skinIndex,e),gi.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(mi.copy(t),t.set(0,0,0,0)):(mi.set(...t,1),t.set(0,0,0)),mi.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=gi.getComponent(e);if(r!==0){let i=hi.getComponent(e);vi.multiplyMatrices(n.bones[i].matrixWorld,n.boneInverses[i]),t.addScaledVector(_i.copy(mi).applyMatrix4(vi),r)}}return t.isVector4&&(t.w=mi.w),t.applyMatrix4(this.bindMatrixInverse)}},wi=class extends Rn{constructor(){super(),this.isBone=!0,this.type=`Bone`}},Ti=class extends on{constructor(e=null,t=1,n=1,r,i,a,o,s,c=p,l=p,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ei=new V,Di=new V,Oi=class e{constructor(e=[],t=[]){this.uuid=yt(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){I(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new V)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new V;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:Di;Ei.multiplyMatrices(i,t[r]),Ei.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Ti(t,e,e,re,T);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(I(`Skeleton: No bone found with UUID:`,r),i=new wi),this.bones.push(i),this.boneInverses.push(new V().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},ki=class extends U{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ai=new V,ji=new V,Mi=[],Ni=new lr,Pi=new V,Fi=new di,Ii=new Nr,Li=class extends di{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ki(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Pi)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new lr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ai),Ni.copy(e.boundingBox).applyMatrix4(Ai),this.boundingBox.union(Ni)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Nr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ai),Ii.copy(e.boundingSphere).applyMatrix4(Ai),this.boundingSphere.union(Ii)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Fi.geometry=this.geometry,Fi.material=this.material,Fi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ii.copy(this.boundingSphere),Ii.applyMatrix4(n),e.ray.intersectsSphere(Ii)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Ai),ji.multiplyMatrices(n,Ai),Fi.matrixWorld=ji,Fi.raycast(e,Mi);for(let e=0,n=Mi.length;e<n;e++){let n=Mi[e];n.instanceId=i,n.object=this,t.push(n)}Mi.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ki(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ti(new Float32Array(r*this.count),r,this.count,ae,T));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ri=new Nr,zi=new R(.5,.5),Bi=new z,Vi=class{constructor(e=new Gr,t=new Gr,n=new Gr,r=new Gr,i=new Gr,a=new Gr){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=rt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ri.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ri.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ri)}intersectsSprite(e){return Ri.center.set(0,0,0),Ri.radius=.7071067811865476+zi.distanceTo(e.center),Ri.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ri)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Bi.x=r.normal.x>0?e.max.x:e.min.x,Bi.y=r.normal.y>0?e.max.y:e.min.y,Bi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Bi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Hi=class extends qr{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new H(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ui=new V,Wi=new Qr,Gi=new Nr,Ki=new z,qi=class extends Rn{constructor(e=new Vr,t=new Hi){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Gi.copy(n.boundingSphere),Gi.applyMatrix4(r),Gi.radius+=i,e.ray.intersectsSphere(Gi)===!1)return;Ui.copy(r).invert(),Wi.copy(e.ray).applyMatrix4(Ui);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Ki.fromBufferAttribute(l,n),Ji(Ki,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Ki.fromBufferAttribute(l,a),Ji(Ki,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ji(e,t,n,r,i,a,o){let s=Wi.distanceSqToPoint(e);if(s<n){let n=new z;Wi.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Yi=class extends on{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Xi=class extends on{constructor(e,t,n=w,r,i,a,o=p,s=p,c,l=j,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new tn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Zi=class extends Xi{constructor(e,t=w,n=301,r,i,a=p,o=p,s,c=j){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Qi=class extends on{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},$i=class e extends Vr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new kr(c,3)),this.setAttribute(`normal`,new kr(l,3)),this.setAttribute(`uv`,new kr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new z;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ea=class e extends Vr{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new z,l=new R;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new kr(a,3)),this.setAttribute(`normal`,new kr(o,3)),this.setAttribute(`uv`,new kr(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ta=class e extends Vr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new kr(u,3)),this.setAttribute(`normal`,new kr(d,3)),this.setAttribute(`uv`,new kr(f,2));function _(){let a=new z,_=new z,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new R,m=new z,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},na=class e extends ta{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ra=class e extends Vr{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new kr(i,3)),this.setAttribute(`normal`,new kr(i.slice(),3)),this.setAttribute(`uv`,new kr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new z,r=new z,i=new z;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new z;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new z;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new z,t=new z,n=new z,r=new z,o=new R,s=new R,c=new R;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},ia=class e extends ra{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},aa=class e extends Vr{constructor(e=[new R(0,-.5),new R(.5,0),new R(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=bt(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new z,d=new R,f=new z,p=new z,m=new z,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new kr(a,3)),this.setAttribute(`uv`,new kr(o,2)),this.setAttribute(`normal`,new kr(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},oa=class e extends Vr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new kr(p,3)),this.setAttribute(`normal`,new kr(m,3)),this.setAttribute(`uv`,new kr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},sa=class e extends Vr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new z,p=new R;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new kr(s,3)),this.setAttribute(`normal`,new kr(c,3)),this.setAttribute(`uv`,new kr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},ca=class e extends Vr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new z,d=new z,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new kr(p,3)),this.setAttribute(`normal`,new kr(m,3)),this.setAttribute(`uv`,new kr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function la(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(da(i))i.isRenderTargetTexture?(I(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(da(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ua(e){let t={};for(let n=0;n<e.length;n++){let r=la(e[n]);for(let e in r)t[e]=r[e]}return t}function da(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function fa(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function pa(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Yt.workingColorSpace}var ma={clone:la,merge:ua},ha=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ga=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_a=class extends qr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ha,this.fragmentShader=ga,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=la(e.uniforms),this.uniformsGroups=fa(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new H().setHex(r.value);break;case`v2`:this.uniforms[n].value=new R().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new z().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new sn().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new B().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new V().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},va=class extends _a{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ya=class extends qr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new H(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new H(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new R(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ba=class extends qr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Ye,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},xa=class extends qr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Sa(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Ca(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var wa=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Ta=class extends wa{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ke,endingEnd:Ke}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case qe:i=e,o=2*t-n;break;case Je:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case qe:a=e,s=2*n-t;break;case Je:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Ea=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Da=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Oa=class extends wa{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ja(n,t,g,y,r);i[p]=ka(x,o,_,b,m)}return i}};function ka(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Aa(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ja(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=ka(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Aa(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ma=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Sa(t,this.TimeBufferType),this.values=Sa(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sa(e.times,Array),values:Sa(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Ca(e.settings)&&(n.settings={inTangents:Sa(e.settings.inTangents,Array),outTangents:Sa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Da(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ea(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Oa(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case He:t=this.InterpolantFactoryMethodDiscrete;break;case Ue:t=this.InterpolantFactoryMethodLinear;break;case We:t=this.InterpolantFactoryMethodSmooth;break;case Ge:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return I(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return He;case this.InterpolantFactoryMethodLinear:return Ue;case this.InterpolantFactoryMethodSmooth:return We;case this.InterpolantFactoryMethodBezier:return Ge}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Ca(this.settings)&&(Na(this.settings.inTangents,e),Na(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(L(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(L(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){L(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){L(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&at(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){L(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===We,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,Ca(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Na(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ma.prototype.ValueTypeName=``,Ma.prototype.TimeBufferType=Float32Array,Ma.prototype.ValueBufferType=Float32Array,Ma.prototype.DefaultInterpolation=Ue;var Pa=class extends Ma{constructor(e,t,n){super(e,t,n)}};Pa.prototype.ValueTypeName=`bool`,Pa.prototype.ValueBufferType=Array,Pa.prototype.DefaultInterpolation=He,Pa.prototype.InterpolantFactoryMethodLinear=void 0,Pa.prototype.InterpolantFactoryMethodSmooth=void 0;var Fa=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}};Fa.prototype.ValueTypeName=`color`;var Ia=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}};Ia.prototype.ValueTypeName=`number`;var La=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ht.slerpFlat(i,0,a,c-o,a,c,s);return i}},Ra=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new La(this.times,this.values,this.getValueSize(),e)}};Ra.prototype.ValueTypeName=`quaternion`,Ra.prototype.InterpolantFactoryMethodSmooth=void 0;var za=class extends Ma{constructor(e,t,n){super(e,t,n)}};za.prototype.ValueTypeName=`string`,za.prototype.ValueBufferType=Array,za.prototype.DefaultInterpolation=He,za.prototype.InterpolantFactoryMethodLinear=void 0,za.prototype.InterpolantFactoryMethodSmooth=void 0;var Ba=class extends Ma{constructor(e,t,n,r){super(e,t,n,r)}};Ba.prototype.ValueTypeName=`vector`;var Va=class extends Rn{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new H(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ha=class extends Va{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Rn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new H(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ua=new V,Wa=new z,Ga=new z,Ka=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new R(512,512),this.mapType=y,this.map=null,this.mapPass=null,this.matrix=new V,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Vi,this._frameExtents=new R(1,1),this._viewportCount=1,this._viewports=[new sn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Wa.setFromMatrixPosition(e.matrixWorld),t.position.copy(Wa),Ga.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ga),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Ua.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ua,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ua)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},qa=new z,Ja=new Ht,Ya=new z,Xa=class extends Rn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new V,this.projectionMatrix=new V,this.projectionMatrixInverse=new V,this.coordinateSystem=rt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(qa,Ja,Ya),Ya.x===1&&Ya.y===1&&Ya.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(qa,Ja,Ya.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(qa,Ja,Ya),Ya.x===1&&Ya.y===1&&Ya.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(qa,Ja,Ya.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Za=new z,Qa=new R,$a=new R,eo=class extends Xa{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=vt*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(_t*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return vt*2*Math.atan(Math.tan(_t*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Za.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Za.x,Za.y).multiplyScalar(-e/Za.z),Za.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Za.x,Za.y).multiplyScalar(-e/Za.z)}getViewSize(e,t){return this.getViewBounds(e,Qa,$a),t.subVectors($a,Qa)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(_t*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},to=class extends Xa{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},no=class extends Ka{constructor(){super(new to(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ro=class extends Va{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Rn.DEFAULT_UP),this.updateMatrix(),this.target=new Rn,this.shadow=new no}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},io=-90,ao=1,oo=class extends Rn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new eo(io,ao,e,t);r.layers=this.layers,this.add(r);let i=new eo(io,ao,e,t);i.layers=this.layers,this.add(i);let a=new eo(io,ao,e,t);a.layers=this.layers,this.add(a);let o=new eo(io,ao,e,t);o.layers=this.layers,this.add(o);let s=new eo(io,ao,e,t);s.layers=this.layers,this.add(s);let c=new eo(io,ao,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},so=class extends eo{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},co=`\\[\\]\\.:\\/`,lo=RegExp(`[\\[\\]\\.:\\/]`,`g`),uo=`[^\\[\\]\\.:\\/]`,fo=`[^`+co.replace(`\\.`,``)+`]`,po=`((?:WC+[\\/:])*)`.replace(`WC`,uo),mo=`(WCOD+)?`.replace(`WCOD`,fo),ho=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,uo),go=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,uo),_o=RegExp(`^`+po+mo+ho+go+`$`),vo=[`material`,`materials`,`bones`,`map`],yo=class{constructor(e,t,n){let r=n||bo.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},bo=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(lo,``)}static parseTrackName(e){let t=_o.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);vo.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){I(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){L(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){L(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){L(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){L(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){L(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;L(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};bo.Composite=yo,bo.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},bo.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},bo.prototype.GetterByBindingType=[bo.prototype._getValue_direct,bo.prototype._getValue_array,bo.prototype._getValue_arrayElement,bo.prototype._getValue_toArray],bo.prototype.SetterByBindingTypeAndVersioning=[[bo.prototype._setValue_direct,bo.prototype._setValue_direct_setNeedsUpdate,bo.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[bo.prototype._setValue_array,bo.prototype._setValue_array_setNeedsUpdate,bo.prototype._setValue_array_setMatrixWorldNeedsUpdate],[bo.prototype._setValue_arrayElement,bo.prototype._setValue_arrayElement_setNeedsUpdate,bo.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[bo.prototype._setValue_fromArray,bo.prototype._setValue_fromArray_setNeedsUpdate,bo.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xo=new V,So=class{constructor(e,t,n=0,r=1/0){this.ray=new Qr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new Sn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):L(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return xo.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(xo),this}intersectObject(e,t=!0,n=[]){return wo(e,this,n,t),n.sort(Co),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)wo(e[r],this,n,t);return n.sort(Co),n}};function Co(e,t){return e.distance-t.distance}function wo(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)wo(r[e],t,n,!0)}}a=class{constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},a.prototype.isMatrix2=!0;function To(e,t,n,r){let i=Eo(r);switch(n){case ne:return e*t;case ae:return e*t/i.components*i.byteLength;case oe:return e*t/i.components*i.byteLength;case se:return e*t*2/i.components*i.byteLength;case ce:return e*t*2/i.components*i.byteLength;case A:return e*t*3/i.components*i.byteLength;case re:return e*t*4/i.components*i.byteLength;case le:return e*t*4/i.components*i.byteLength;case ue:case de:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case M:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case me:case ge:return Math.max(e,16)*Math.max(t,8)/4;case pe:case he:return Math.max(e,8)*Math.max(t,8)/2;case _e:case ve:case be:case xe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ye:case Se:case Ce:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case we:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Te:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Ee:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case De:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Oe:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ke:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Ae:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case je:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Me:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ne:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Pe:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Fe:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case N:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Ie:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Le:case Re:case P:return Math.ceil(e/4)*Math.ceil(t/4)*16;case ze:case F:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Be:case Ve:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Eo(e){switch(e){case y:case b:return{byteLength:1,components:1};case S:case x:case E:return{byteLength:2,components:1};case D:case ee:return{byteLength:2,components:4};case w:case C:case T:return{byteLength:4,components:1};case O:case k:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?I(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function Do(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Oo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var W={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},G={common:{diffuse:{value:new H(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new B}},envmap:{envMap:{value:null},envMapRotation:{value:new B},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new B}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new B}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new B},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new B},normalScale:{value:new R(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new B},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new B}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new B}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new B}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new H(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new z},probesMax:{value:new z},probesResolution:{value:new z}},points:{diffuse:{value:new H(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0},uvTransform:{value:new B}},sprite:{diffuse:{value:new H(16777215)},opacity:{value:1},center:{value:new R(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}}},ko={basic:{uniforms:ua([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:W.meshbasic_vert,fragmentShader:W.meshbasic_frag},lambert:{uniforms:ua([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new H(0)},envMapIntensity:{value:1}}]),vertexShader:W.meshlambert_vert,fragmentShader:W.meshlambert_frag},phong:{uniforms:ua([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new H(0)},specular:{value:new H(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:W.meshphong_vert,fragmentShader:W.meshphong_frag},standard:{uniforms:ua([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new H(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag},toon:{uniforms:ua([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new H(0)}}]),vertexShader:W.meshtoon_vert,fragmentShader:W.meshtoon_frag},matcap:{uniforms:ua([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:W.meshmatcap_vert,fragmentShader:W.meshmatcap_frag},points:{uniforms:ua([G.points,G.fog]),vertexShader:W.points_vert,fragmentShader:W.points_frag},dashed:{uniforms:ua([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:W.linedashed_vert,fragmentShader:W.linedashed_frag},depth:{uniforms:ua([G.common,G.displacementmap]),vertexShader:W.depth_vert,fragmentShader:W.depth_frag},normal:{uniforms:ua([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:W.meshnormal_vert,fragmentShader:W.meshnormal_frag},sprite:{uniforms:ua([G.sprite,G.fog]),vertexShader:W.sprite_vert,fragmentShader:W.sprite_frag},background:{uniforms:{uvTransform:{value:new B},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:W.background_vert,fragmentShader:W.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new B}},vertexShader:W.backgroundCube_vert,fragmentShader:W.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:W.cube_vert,fragmentShader:W.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:W.equirect_vert,fragmentShader:W.equirect_frag},distance:{uniforms:ua([G.common,G.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:W.distance_vert,fragmentShader:W.distance_frag},shadow:{uniforms:ua([G.lights,G.fog,{color:{value:new H(0)},opacity:{value:1}}]),vertexShader:W.shadow_vert,fragmentShader:W.shadow_frag}};ko.physical={uniforms:ua([ko.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new B},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new B},clearcoatNormalScale:{value:new R(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new B},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new B},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new B},sheen:{value:0},sheenColor:{value:new H(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new B},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new B},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new B},transmissionSamplerSize:{value:new R},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new B},attenuationDistance:{value:0},attenuationColor:{value:new H(0)},specularColor:{value:new H(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new B},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new B},anisotropyVector:{value:new R},anisotropyMap:{value:null},anisotropyMapTransform:{value:new B}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag};var Ao={r:0,b:0,g:0},jo=new V,Mo=new B;Mo.set(-1,0,0,0,1,0,0,0,1);function No(e,t,n,r,i,a){let o=new H(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new di(new $i(1,1,1),new _a({name:`BackgroundCubeMaterial`,uniforms:la(ko.backgroundCube.uniforms),vertexShader:ko.backgroundCube.vertexShader,fragmentShader:ko.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(jo.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Mo),l.material.toneMapped=Yt.getTransfer(i.colorSpace)!==$e,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new di(new oa(2,2),new _a({name:`BackgroundMaterial`,uniforms:la(ko.background.uniforms),vertexShader:ko.background.vertexShader,fragmentShader:ko.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Yt.getTransfer(i.colorSpace)!==$e,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Ao,pa(e)),n.buffers.color.setClear(Ao.r,Ao.g,Ao.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Po(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Fo(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Io(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(I(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&I(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Lo(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Gr,s=new B,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ro=4,zo=6,Bo=20,Vo=256,Ho=new to,Uo=new H,Wo=null,Go=0,Ko=0,qo=!1,Jo=new z,Yo=new z,Xo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Jo}=i;Wo=this._renderer.getRenderTarget(),Go=this._renderer.getActiveCubeFace(),Ko=this._renderer.getActiveMipmapLevel(),qo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rs(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ns(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Wo,Go,Ko),this._renderer.xr.enabled=qo,e.scissorTest=!1,$o(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Wo=this._renderer.getRenderTarget(),Go=this._renderer.getActiveCubeFace(),Ko=this._renderer.getActiveMipmapLevel(),qo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:g,minFilter:g,generateMipmaps:!1,type:E,format:re,colorSpace:Ze,depthBuffer:!1},r=Qo(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qo(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Zo(r)),this._blurMaterial=ts(r,e,t),this._ggxMaterial=es(r,e,t)}return r}_compileMaterial(e){let t=new di(new Vr,e);this._renderer.compile(t,Ho)}_sceneToCubeUV(e,t,n,r,i){let a=new eo(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(Uo),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new di(new $i,new $r({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(Uo),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;$o(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=rs()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ns());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;$o(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Ho)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-Ro?n-d+Ro:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,$o(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,Ho),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,$o(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,Ho)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];$o(t,3*l*(r>this._lodMax-Ro?r-this._lodMax+Ro:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,Ho)}};function Zo(e){let t=[],n=[],r=e,i=e-Ro+1+zo;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?Yo.set(1,r,n):e===1?Yo.set(-n,1,-r):e===2?Yo.set(-n,r,1):e===3?Yo.set(-1,r,-n):e===4?Yo.set(-n,-1,r):Yo.set(n,r,-1),Yo.toArray(l,(e*6+t)*3)}}let u=new Vr;u.setAttribute(`position`,new U(c,3)),u.setAttribute(`outputDirection`,new U(l,3)),n.push(new di(u,null)),r>Ro&&r--}return{lodMeshes:n,sizeLods:t}}function Qo(e,t,n){let r=new ln(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function $o(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function es(e,t,n){return new _a({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:Vo,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:is(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ts(e,t,n){return new _a({name:`SphericalGaussianBlur`,defines:{SAMPLES:Bo,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:is(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ns(){return new _a({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:is(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function rs(){return new _a({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:is(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function is(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var as=class extends ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Yi(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new $i(5,5,5),i=new _a({name:`CubemapFromEquirect`,uniforms:la(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new di(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=g),new oo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function os(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new as(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Xo(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Xo(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function ss(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&dt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function cs(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?Or:Dr)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function ls(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function us(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:L(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function ds(e,t,n){let r=new WeakMap,i=new sn;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new un(h,p,m,u);g.type=T,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new R(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function fs(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var ps={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function ms(e,t,n,r,i,a){let o=new ln(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new Vr;l.setAttribute(`position`,new kr([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new kr([0,2,0,0,2,0],2));let u=new va({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new di(l,u),f=new to(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new ln(t,n,{type:E,depthBuffer:!1,stencilBuffer:!1}),c=new ln(t,n,{type:E,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},Yt.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=ps[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var hs=new on,gs=new Xi(1,1),_s=new un,vs=new dn,ys=new Yi,bs=[],xs=[],Ss=new Float32Array(16),Cs=new Float32Array(9),ws=new Float32Array(4);function Ts(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=bs[i];if(a===void 0&&(a=new Float32Array(i),bs[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Es(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Ds(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Os(e,t){let n=xs[t];n===void 0&&(n=new Int32Array(t),xs[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ks(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function As(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Es(n,t))return;e.uniform2fv(this.addr,t),Ds(n,t)}}function js(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Es(n,t))return;e.uniform3fv(this.addr,t),Ds(n,t)}}function Ms(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Es(n,t))return;e.uniform4fv(this.addr,t),Ds(n,t)}}function Ns(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Es(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Ds(n,t)}else{if(Es(n,r))return;ws.set(r),e.uniformMatrix2fv(this.addr,!1,ws),Ds(n,r)}}function Ps(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Es(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Ds(n,t)}else{if(Es(n,r))return;Cs.set(r),e.uniformMatrix3fv(this.addr,!1,Cs),Ds(n,r)}}function Fs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Es(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Ds(n,t)}else{if(Es(n,r))return;Ss.set(r),e.uniformMatrix4fv(this.addr,!1,Ss),Ds(n,r)}}function Is(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ls(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Es(n,t))return;e.uniform2iv(this.addr,t),Ds(n,t)}}function Rs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Es(n,t))return;e.uniform3iv(this.addr,t),Ds(n,t)}}function zs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Es(n,t))return;e.uniform4iv(this.addr,t),Ds(n,t)}}function Bs(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Vs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Es(n,t))return;e.uniform2uiv(this.addr,t),Ds(n,t)}}function Hs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Es(n,t))return;e.uniform3uiv(this.addr,t),Ds(n,t)}}function Us(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Es(n,t))return;e.uniform4uiv(this.addr,t),Ds(n,t)}}function Ws(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(gs.compareFunction=n.isReversedDepthBuffer()?518:515,a=gs):a=hs,n.setTexture2D(t||a,i)}function Gs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||vs,i)}function Ks(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||ys,i)}function qs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||_s,i)}function Js(e){switch(e){case 5126:return ks;case 35664:return As;case 35665:return js;case 35666:return Ms;case 35674:return Ns;case 35675:return Ps;case 35676:return Fs;case 5124:case 35670:return Is;case 35667:case 35671:return Ls;case 35668:case 35672:return Rs;case 35669:case 35673:return zs;case 5125:return Bs;case 36294:return Vs;case 36295:return Hs;case 36296:return Us;case 35678:case 36198:case 36298:case 36306:case 35682:return Ws;case 35679:case 36299:case 36307:return Gs;case 35680:case 36300:case 36308:case 36293:return Ks;case 36289:case 36303:case 36311:case 36292:return qs}}function Ys(e,t){e.uniform1fv(this.addr,t)}function Xs(e,t){let n=Ts(t,this.size,2);e.uniform2fv(this.addr,n)}function Zs(e,t){let n=Ts(t,this.size,3);e.uniform3fv(this.addr,n)}function Qs(e,t){let n=Ts(t,this.size,4);e.uniform4fv(this.addr,n)}function $s(e,t){let n=Ts(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ec(e,t){let n=Ts(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function tc(e,t){let n=Ts(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function nc(e,t){e.uniform1iv(this.addr,t)}function rc(e,t){e.uniform2iv(this.addr,t)}function ic(e,t){e.uniform3iv(this.addr,t)}function ac(e,t){e.uniform4iv(this.addr,t)}function oc(e,t){e.uniform1uiv(this.addr,t)}function sc(e,t){e.uniform2uiv(this.addr,t)}function cc(e,t){e.uniform3uiv(this.addr,t)}function lc(e,t){e.uniform4uiv(this.addr,t)}function uc(e,t,n){let r=this.cache,i=t.length,a=Os(n,i);Es(r,a)||(e.uniform1iv(this.addr,a),Ds(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?gs:hs;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function dc(e,t,n){let r=this.cache,i=t.length,a=Os(n,i);Es(r,a)||(e.uniform1iv(this.addr,a),Ds(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||vs,a[e])}function fc(e,t,n){let r=this.cache,i=t.length,a=Os(n,i);Es(r,a)||(e.uniform1iv(this.addr,a),Ds(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||ys,a[e])}function pc(e,t,n){let r=this.cache,i=t.length,a=Os(n,i);Es(r,a)||(e.uniform1iv(this.addr,a),Ds(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||_s,a[e])}function mc(e){switch(e){case 5126:return Ys;case 35664:return Xs;case 35665:return Zs;case 35666:return Qs;case 35674:return $s;case 35675:return ec;case 35676:return tc;case 5124:case 35670:return nc;case 35667:case 35671:return rc;case 35668:case 35672:return ic;case 35669:case 35673:return ac;case 5125:return oc;case 36294:return sc;case 36295:return cc;case 36296:return lc;case 35678:case 36198:case 36298:case 36306:case 35682:return uc;case 35679:case 36299:case 36307:return dc;case 35680:case 36300:case 36308:case 36293:return fc;case 36289:case 36303:case 36311:case 36292:return pc}}var hc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Js(t.type)}},gc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=mc(t.type)}},_c=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},vc=/(\w+)(\])?(\[|\.)?/g;function yc(e,t){e.seq.push(t),e.map[t.id]=t}function bc(e,t,n){let r=e.name,i=r.length;for(vc.lastIndex=0;;){let a=vc.exec(r),o=vc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){yc(n,l===void 0?new hc(s,e,t):new gc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new _c(s),yc(n,e)),n=e}}}var xc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);bc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Sc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Cc=37297,wc=0;function Tc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Ec=new B;function Dc(e){Yt._getMatrix(Ec,Yt.workingColorSpace,e);let t=`mat3( ${Ec.elements.map(e=>e.toFixed(4))} )`;switch(Yt.getTransfer(e)){case Qe:return[t,`LinearTransferOETF`];case $e:return[t,`sRGBTransferOETF`];default:return I(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Oc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Tc(e.getShaderSource(t),r)}return i}function kc(e,t){let n=Dc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var Ac={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function jc(e,t){let n=Ac[t];return n===void 0?(I(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Mc=new z;function Nc(){return Yt.getLuminanceCoefficients(Mc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Mc.x.toFixed(4)}, ${Mc.y.toFixed(4)}, ${Mc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Pc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Lc).join(`
`)}function Fc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Ic(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Lc(e){return e!==``}function Rc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function zc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Bc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vc(e){return e.replace(Bc,Uc)}var Hc=new Map;function Uc(e,t){let n=W[t];if(n===void 0){let e=Hc.get(t);if(e!==void 0)n=W[e],I(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return Vc(n)}var Wc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gc(e){return e.replace(Wc,Kc)}function Kc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function qc(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Jc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Yc(e){return Jc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Xc={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function Zc(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Xc[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var Qc={302:`ENVMAP_MODE_REFRACTION`};function $c(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Qc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var el={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function tl(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:el[e.combine]||`ENVMAP_BLENDING_NONE`}function nl(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function rl(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Yc(n),l=Zc(n),u=$c(n),d=tl(n),f=nl(n),p=Pc(n),m=Fc(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Lc).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Lc).join(`
`),_.length>0&&(_+=`
`)):(g=[qc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Lc).join(`
`),_=[qc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:W.tonemapping_pars_fragment,n.toneMapping===0?``:jc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,W.colorspace_pars_fragment,kc(`linearToOutputTexel`,n.outputColorSpace),Nc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Lc).join(`
`)),o=Vc(o),o=Rc(o,n),o=zc(o,n),s=Vc(s),s=Rc(s,n),s=zc(s,n),o=Gc(o),s=Gc(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=Sc(i,i.VERTEX_SHADER,y),S=Sc(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=Oc(i,x,`vertex`),n=Oc(i,S,`fragment`);L(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):I(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new xc(i,h),T=Ic(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,Cc)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=wc++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var il=0,al=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ol(e),t.set(e,n)),n}},ol=class{constructor(e){this.id=il++,this.code=e,this.usedTimes=0}};function sl(e){return e===1030||e===37490||e===36285}function cl(e,t,n,r,i,a){let o=new Sn,s=new al,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&I(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,ee,te,O;if(C){let e=ko[C];D=e.vertexShader,ee=e.fragmentShader}else{D=i.vertexShader,ee=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),te=e.id,O=t.id}let k=e.getRenderTarget(),ne=e.state.buffers.depth.getReversed(),A=h.isInstancedMesh===!0,re=h.isBatchedMesh===!0,j=!!i.map,ie=!!i.matcap,ae=!!x,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,le=!!i.normalMap,ue=!!i.displacementMap,de=!!i.emissiveMap,M=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=pe&&!!i.anisotropyMap,xe=me&&!!i.clearcoatMap,Se=me&&!!i.clearcoatNormalMap,Ce=me&&!!i.clearcoatRoughnessMap,we=_e&&!!i.iridescenceMap,Te=_e&&!!i.iridescenceThicknessMap,Ee=ve&&!!i.sheenColorMap,De=ve&&!!i.sheenRoughnessMap,Oe=!!i.specularMap,ke=!!i.specularColorMap,Ae=!!i.specularIntensityMap,je=ye&&!!i.transmissionMap,Me=ye&&!!i.thicknessMap,Ne=!!i.gradientMap,Pe=!!i.alphaMap,Fe=i.alphaTest>0,N=!!i.alphaHash,Ie=!!i.extensions,Le=0;i.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(Le=e.toneMapping);let Re={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:ee,defines:i.defines,customVertexShaderID:te,customFragmentShaderID:O,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:re,batchingColor:re&&h._colorsTexture!==null,instancing:A,instancingColor:A&&h.instanceColor!==null,instancingMorph:A&&h.morphTexture!==null,outputColorSpace:k===null?e.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:Yt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:j,matcap:ie,envMap:ae,envMapMode:ae&&x.mapping,envMapCubeUVHeight:S,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:le,displacementMap:ue,emissiveMap:de,normalMapObjectSpace:le&&i.normalMapType===1,normalMapTangentSpace:le&&i.normalMapType===0,packedNormalMap:le&&i.normalMapType===0&&sl(i.normalMap.format),metalnessMap:M,roughnessMap:fe,anisotropy:pe,anisotropyMap:be,clearcoat:me,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:we,iridescenceThicknessMap:Te,sheen:ve,sheenColorMap:Ee,sheenRoughnessMap:De,specularMap:Oe,specularColorMap:ke,specularIntensityMap:Ae,transmission:ye,transmissionMap:je,thicknessMap:Me,gradientMap:Ne,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Pe,alphaTest:Fe,alphaHash:N,combine:i.combine,mapUv:j&&m(i.map.channel),aoMapUv:oe&&m(i.aoMap.channel),lightMapUv:se&&m(i.lightMap.channel),bumpMapUv:ce&&m(i.bumpMap.channel),normalMapUv:le&&m(i.normalMap.channel),displacementMapUv:ue&&m(i.displacementMap.channel),emissiveMapUv:de&&m(i.emissiveMap.channel),metalnessMapUv:M&&m(i.metalnessMap.channel),roughnessMapUv:fe&&m(i.roughnessMap.channel),anisotropyMapUv:be&&m(i.anisotropyMap.channel),clearcoatMapUv:xe&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:De&&m(i.sheenRoughnessMap.channel),specularMapUv:Oe&&m(i.specularMap.channel),specularColorMapUv:ke&&m(i.specularColorMap.channel),specularIntensityMapUv:Ae&&m(i.specularIntensityMap.channel),transmissionMapUv:je&&m(i.transmissionMap.channel),thicknessMapUv:Me&&m(i.thicknessMap.channel),alphaMapUv:Pe&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(le||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(j||Pe),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&le===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ne,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Le,decodeVideoTexture:j&&i.map.isVideoTexture===!0&&Yt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:de&&i.emissiveMap.isVideoTexture===!0&&Yt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ie&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ie&&i.extensions.multiDraw===!0||re)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Re.vertexUv1s=c.has(1),Re.vertexUv2s=c.has(2),Re.vertexUv3s=c.has(3),c.clear(),Re}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=ko[t];n=ma.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new rl(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function ll(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ul(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function dl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function fl(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ul),r.length>1&&r.sort(t||dl),i.length>1&&i.sort(t||dl)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function pl(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new fl,e.set(t,[i])):n>=r.length?(i=new fl,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function ml(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new z,color:new H};break;case`SpotLight`:n={position:new z,direction:new z,color:new H,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new z,color:new H,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new z,skyColor:new H,groundColor:new H};break;case`RectAreaLight`:n={color:new H,position:new z,halfWidth:new z,halfHeight:new z}}return e[t.id]=n,n}}}function hl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var gl=0;function _l(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function vl(e){let t=new ml,n=hl(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new z);let i=new z,a=new V,o=new V;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(_l);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=gl++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function yl(e){let t=new vl(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function bl(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new yl(e),t.set(n,[a])):r>=i.length?(a=new yl(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var xl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Sl=`uniform sampler2D shadow_pass;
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
}`,Cl=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],wl=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],Tl=new V,El=new z,Dl=new z;function Ol(e,t,n){let r=new Vi,i=new R,a=new R,o=new sn,s=new ba,c=new xa,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new _a({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new R},radius:{value:4}},vertexShader:xl,fragmentShader:Sl}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let h=new Vr;h.setAttribute(`position`,new U(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new di(h,f),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let y=this.type;this.render=function(t,n,s){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||t.length===0)return;this.type===2&&(I(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let m=y!==this.type;m&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){I(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y));let _=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=_,d.map===null||m===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){I(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ln(i.x,i.y,{format:se,type:E,minFilter:g,magFilter:g,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Xi(i.x,i.y,T),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=j,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=p,d.map.depthTexture.magFilter=p}else l.isPointLight?(d.map=new as(i.x),d.map.depthTexture=new Zi(i.x,w)):(d.map=new ln(i.x,i.y),d.map.depthTexture=new Xi(i.x,i.y,w)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=j,this.type===1?(d.map.depthTexture.compareFunction=_?518:515,d.map.depthTexture.minFilter=g,d.map.depthTexture.magFilter=g):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=p,d.map.depthTexture.magFilter=p);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let v=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<v;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),El.setFromMatrixPosition(l.matrixWorld),e.position.copy(El),Dl.copy(e.position),Dl.add(Cl[t]),e.up.copy(wl[t]),e.lookAt(Dl),e.updateMatrixWorld(),n.makeTranslation(-El.x,-El.y,-El.z),Tl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Tl,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),S(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&b(d,s),d.needsUpdate=!1}y=this.type,v.needsUpdate=!1,e.setRenderTarget(c,l,d)};function b(n,r){let a=t.update(_);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null?n.mapPass=new ln(i.x,i.y,{format:se,type:E}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,_,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,_,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=x(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)S(c[e],i,a,o,s)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function kl(e,t){function n(){let t=!1,n=new sn,r=null,i=new sn(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?M(e.DEPTH_TEST):fe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=pt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?M(e.STENCIL_TEST):fe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new H(0,0,0),T=0,E=!1,D=null,ee=null,te=null,O=null,k=null,ne=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,re=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),A=re>=2):(re=parseFloat(/^WebGL (\d)/.exec(j)[1]),A=re>=1);let ie=null,ae={},oe=e.getParameter(e.SCISSOR_BOX),se=e.getParameter(e.VIEWPORT),ce=new sn().fromArray(oe),le=new sn().fromArray(se);function ue(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let de={};de[e.TEXTURE_2D]=ue(e.TEXTURE_2D,e.TEXTURE_2D,1),de[e.TEXTURE_CUBE_MAP]=ue(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),de[e.TEXTURE_2D_ARRAY]=ue(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),de[e.TEXTURE_3D]=ue(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),M(e.DEPTH_TEST),o.setFunc(3),be(!1),xe(1),M(e.CULL_FACE),ve(0);function M(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function fe(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function pe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function me(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function he(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ge={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ge[103]=e.MIN,ge[104]=e.MAX;let _e={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ve(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(fe(e.BLEND),g=!1);else if(g===!1&&(M(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:L(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:L(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:L(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:L(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a=a||n,o=o||r,s=s||i,(n!==v||a!==x)&&(e.blendEquationSeparate(ge[n],ge[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(_e[r],_e[i],_e[o],_e[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ye(t,n){t.side===2?fe(e.CULL_FACE):M(e.CULL_FACE);let r=t.side===1;n&&(r=!r),be(r),t.blending===1&&t.transparent===!1?ve(0):ve(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?M(e.SAMPLE_ALPHA_TO_COVERAGE):fe(e.SAMPLE_ALPHA_TO_COVERAGE)}function be(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function xe(t){t===0?fe(e.CULL_FACE):(M(e.CULL_FACE),t!==ee&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),ee=t}function Se(t){t!==te&&(A&&e.lineWidth(t),te=t)}function Ce(t,n,r){t?(M(e.POLYGON_OFFSET_FILL),(O!==n||k!==r)&&(O=n,k=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):fe(e.POLYGON_OFFSET_FILL)}function we(t){t?M(e.SCISSOR_TEST):fe(e.SCISSOR_TEST)}function Te(t){t===void 0&&(t=e.TEXTURE0+ne-1),ie!==t&&(e.activeTexture(t),ie=t)}function Ee(t,n,r){r===void 0&&(r=ie===null?e.TEXTURE0+ne-1:ie);let i=ae[r];i===void 0&&(i={type:void 0,texture:void 0},ae[r]=i),(i.type!==t||i.texture!==n)&&(ie!==r&&(e.activeTexture(r),ie=r),e.bindTexture(t,n||de[t]),i.type=t,i.texture=n)}function De(){let t=ae[ie];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Oe(){try{e.compressedTexImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function ke(){try{e.compressedTexImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Ae(){try{e.texSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function je(){try{e.texSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Me(){try{e.compressedTexSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Ne(){try{e.compressedTexSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Pe(){try{e.texStorage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Fe(){try{e.texStorage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function N(){try{e.texImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Ie(){try{e.texImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Le(t){return d[t]===void 0?e.getParameter(t):d[t]}function Re(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function P(t){ce.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ce.copy(t))}function ze(t){le.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),le.copy(t))}function F(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Be(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Ve(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ie=null,ae={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new H(0,0,0),T=0,E=!1,D=null,ee=null,te=null,O=null,k=null,ce.set(0,0,e.canvas.width,e.canvas.height),le.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:M,disable:fe,bindFramebuffer:pe,drawBuffers:me,useProgram:he,setBlending:ve,setMaterial:ye,setFlipSided:be,setCullFace:xe,setLineWidth:Se,setPolygonOffset:Ce,setScissorTest:we,activeTexture:Te,bindTexture:Ee,unbindTexture:De,compressedTexImage2D:Oe,compressedTexImage3D:ke,texImage2D:N,texImage3D:Ie,pixelStorei:Re,getParameter:Le,updateUBOMapping:F,uniformBlockBinding:Be,texStorage2D:Pe,texStorage3D:Fe,texSubImage2D:Ae,texSubImage3D:je,compressedTexSubImage2D:Me,compressedTexSubImage3D:Ne,scissor:P,viewport:ze,reset:Ve}}function Al(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new R,y=new WeakMap,b=new Set,x,S=new WeakMap,C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):ot(`canvas`)}function T(e,t,n){let r=1,i=Le(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=w(n,a));let o=t?w(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),I(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&I(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(t){e.generateMipmap(t)}function ee(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function te(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];I(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||I(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Qe:Yt.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function O(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,I(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function k(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ne(e){let t=e.target;t.removeEventListener(`dispose`,ne),re(t),t.isVideoTexture&&y.delete(t),t.isHTMLTexture&&b.delete(t)}function A(e){let t=e.target;t.removeEventListener(`dispose`,A),ae(t)}function re(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=S.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&j(e),Object.keys(i).length===0&&S.delete(n)}r.remove(e)}function j(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=S.get(i);delete a[n.__cacheKey],o.memory.textures--}function ae(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let oe=0;function se(){oe=0}function ce(){return oe}function le(e){oe=e}function ue(){let e=oe;return e>=i.maxTextures&&I(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),oe+=1,e}function de(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function M(t,i){let a=r.get(t);if(t.isVideoTexture&&N(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)I(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)I(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Se(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function fe(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?Se(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function pe(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?Se(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function me(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?Ce(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let he={[u]:e.REPEAT,[d]:e.CLAMP_TO_EDGE,[f]:e.MIRRORED_REPEAT},ge={[p]:e.NEAREST,[m]:e.NEAREST_MIPMAP_NEAREST,[h]:e.NEAREST_MIPMAP_LINEAR,[g]:e.LINEAR,[_]:e.LINEAR_MIPMAP_NEAREST,[v]:e.LINEAR_MIPMAP_LINEAR},_e={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ve(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&I(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,he[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,he[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,he[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ge[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ge[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,_e[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ye(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ne));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let s=de(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&j(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function be(e,t,n){return Math.floor(Math.floor(e/n)/t)}function xe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=be(n.start,r.width,4),c=be(t.start,r.width,4);n.start<=i+1&&a===c&&be(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function Se(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ye(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Yt.getPrimaries(Yt.workingColorSpace),r=o.colorSpace===``?null:Yt.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=T(o.image,!1,i.maxTextureSize);t=Ie(o,t);let r=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=te(o.internalFormat,r,f,o.normalized,o.colorSpace,o.isVideoTexture);ve(c,o);let m,h=o.mipmaps,g=o.isVideoTexture!==!0,_=d.__version===void 0||l===!0,v=u.dataReady,y=k(o,t);if(o.isDepthTexture)p=O(o.format===ie,o.type),_&&(g?n.texStorage2D(e.TEXTURE_2D,1,p,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,p,t.width,t.height,0,r,f,null));else if(o.isDataTexture){if(h.length>0){g&&_&&n.texStorage2D(e.TEXTURE_2D,y,p,h[0].width,h[0].height);for(let t=0,i=h.length;t<i;t++)m=h[t],g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,f,m.data):n.texImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,r,f,m.data);o.generateMipmaps=!1}else g?(_&&n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height),v&&xe(o,t,r,f)):n.texImage2D(e.TEXTURE_2D,0,p,t.width,t.height,0,r,f,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){g&&_&&n.texStorage3D(e.TEXTURE_2D_ARRAY,y,p,h[0].width,h[0].height,t.depth);for(let i=0,a=h.length;i<a;i++)if(m=h[i],o.format!==1023){if(r!==null){if(g){if(v){if(o.layerUpdates.size>0){let t=To(m.width,m.height,o.format,o.type);for(let a of o.layerUpdates){let o=m.data.subarray(a*t/m.data.BYTES_PER_ELEMENT,(a+1)*t/m.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,m.width,m.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,m.width,m.height,t.depth,r,m.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,p,m.width,m.height,t.depth,0,m.data,0,0)}else I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,m.width,m.height,t.depth,r,f,m.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,p,m.width,m.height,t.depth,0,r,f,m.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{g&&_&&n.texStorage2D(e.TEXTURE_2D,y,p,h[0].width,h[0].height);for(let t=0,i=h.length;t<i;t++)m=h[t],o.format===1023?g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,f,m.data):n.texImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,r,f,m.data):r===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,m.width,m.height,r,m.data):n.compressedTexImage2D(e.TEXTURE_2D,t,p,m.width,m.height,0,m.data)}}else if(o.isDataArrayTexture){if(g){if(_&&n.texStorage3D(e.TEXTURE_2D_ARRAY,y,p,t.width,t.height,t.depth),v){if(o.layerUpdates.size>0){let i=To(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,f,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,f,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,p,t.width,t.height,t.depth,0,r,f,t.data)}else if(o.isData3DTexture)g?(_&&n.texStorage3D(e.TEXTURE_3D,y,p,t.width,t.height,t.depth),v&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,f,t.data)):n.texImage3D(e.TEXTURE_3D,0,p,t.width,t.height,t.depth,0,r,f,t.data);else if(o.isFramebufferTexture){if(_){if(g)n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<y;t++)n.texImage2D(e.TEXTURE_2D,t,p,i,a,0,r,f,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),b.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=Le(h[0]);n.texStorage2D(e.TEXTURE_2D,y,p,t.width,t.height)}for(let t=0,i=h.length;t<i;t++)m=h[t],g?v&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,f,m):n.texImage2D(e.TEXTURE_2D,t,p,r,f,m);o.generateMipmaps=!1}else if(g){if(_){let r=Le(t);n.texStorage2D(e.TEXTURE_2D,y,p,r.width,r.height)}v&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,f,t)}else n.texImage2D(e.TEXTURE_2D,0,p,r,f,t);E(o)&&D(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Ce(t,o,s){if(o.image.length!==6)return;let c=ye(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Yt.getPrimaries(Yt.workingColorSpace),r=o.colorSpace===``?null:Yt.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Ie(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=te(o.internalFormat,g,_,o.normalized,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=k(o,h);ve(e.TEXTURE_CUBE_MAP,o);let C;if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=Le(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}E(o)&&D(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function we(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=te(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Pe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Te(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=O(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Pe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Pe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=te(o.internalFormat,c,l,o.normalized,o.colorSpace);Fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Pe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Pe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ee(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,(!l.__webglTexture||i.depthTexture.image.width!==i.width||i.depthTexture.image.height!==i.height)&&(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,ne)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),ve(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else M(i.depthTexture,0);let u=l.__webglTexture,d=Pe(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function De(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Ee(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?Ee(i.__webglFramebuffer[0],t,0):Ee(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),Te(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),Te(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Oe(t,n,i){let a=r.get(t);n!==void 0&&we(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&De(t)}function ke(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,A);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=te(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Pe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),Te(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ve(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)we(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else we(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);E(i)&&D(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ve(c,a),we(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),E(a)&&D(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ve(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)we(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else we(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);E(i)&&D(r),n.unbindTexture()}t.depthBuffer&&De(t)}function Ae(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(E(a)){let t=ee(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),D(t),n.unbindTexture()}}}let je=[],Me=[];function Ne(t){if(t.samples>0){if(Fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(je.length=0,Me.length=0,je.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(je.push(l),Me.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Me)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,je))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Pe(e){return Math.min(i.maxSamples,e.samples)}function Fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function N(e){let t=o.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function Ie(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Yt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&I(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):L(`WebGLTextures: Unsupported texture color space:`,n)),t}function Le(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=ue,this.resetTextureUnits=se,this.getTextureUnits=ce,this.setTextureUnits=le,this.setTexture2D=M,this.setTexture2DArray=fe,this.setTexture3D=pe,this.setTextureCube=me,this.rebindTextures=Oe,this.setupRenderTarget=ke,this.updateRenderTargetMipmap=Ae,this.updateMultisampleRenderTarget=Ne,this.setupDepthRenderbuffer=De,this.setupFrameBufferTexture=we,this.useMultisampledRTT=Fe,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function jl(e,t){function n(n,r=``){let i,a=Yt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Ml=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nl=`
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

}`,Pl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Qi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new _a({vertexShader:Ml,fragmentShader:Nl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new di(new oa(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Fl=class extends mt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Pl,g={},_=t.getContextAttributes(),v=null,b=null,x=[],S=[],C=new R,T=null,E=null,D=new eo;D.viewport=new sn;let ee=new eo;ee.viewport=new sn;let O=[D,ee],k=new so,ne=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new Vn,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new Vn,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new Vn,x[e]=t),t.getHandSpace()};function ae(e){let t=S.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function oe(){r.removeEventListener(`select`,ae),r.removeEventListener(`selectstart`,ae),r.removeEventListener(`selectend`,ae),r.removeEventListener(`squeeze`,ae),r.removeEventListener(`squeezestart`,ae),r.removeEventListener(`squeezeend`,ae),r.removeEventListener(`end`,oe),r.removeEventListener(`inputsourceschange`,se);for(let e=0;e<x.length;e++){let t=S[e];t!==null&&(S[e]=null,x[e].disconnect(t))}ne=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,b=null,me.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(C.width,C.height,!1),E!==null){let e=E.camera;e.fov=E.fov,e.zoom=E.zoom,e.updateProjectionMatrix(),E=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,ae),r.addEventListener(`selectstart`,ae),r.addEventListener(`selectend`,ae),r.addEventListener(`squeeze`,ae),r.addEventListener(`squeezestart`,ae),r.addEventListener(`squeezeend`,ae),r.addEventListener(`end`,oe),r.addEventListener(`inputsourceschange`,se),_.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(C),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ie:j,a=_.stencil?te:w);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new ln(d.textureWidth,d.textureHeight,{format:re,type:y,depthTexture:new Xi(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new ln(f.framebufferWidth,f.framebufferHeight,{format:re,type:y,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),me.setContext(r),me.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function se(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=S.indexOf(n);r>=0&&(S[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=S.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=S.length){S.push(n),r=e;break}else if(S[e]===null){S[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}let ce=new z,le=new z;function ue(e,t,n){ce.setFromMatrixPosition(t.matrixWorld),le.setFromMatrixPosition(n.matrixWorld);let r=ce.distanceTo(le),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function de(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=ee.near=D.near=t,k.far=ee.far=D.far=n,(ne!==k.near||A!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),ne=k.near,A=k.far),k.layers.mask=e.layers.mask|6,D.layers.mask=k.layers.mask&-5,ee.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;de(k,i);for(let e=0;e<a.length;e++)de(a[e],i);a.length===2?ue(k,D,ee):k.projectionMatrix.copy(D.projectionMatrix),E===null&&e.isPerspectiveCamera&&(E={camera:e,fov:e.fov,zoom:e.zoom}),M(e,k,i)};function M(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=vt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let fe=null;function pe(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=O[n];o===void 0&&(o=new eo,o.layers.enable(n),o.viewport=new sn,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Qi,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=S[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}fe&&fe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let me=new Do;me.setAnimationLoop(pe),this.setAnimationLoop=function(e){fe=e},this.dispose=function(){}}},Il=new V,Ll=new B;Ll.set(-1,0,0,0,1,0,0,0,1);function Rl(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,pa(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Il.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Ll),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function zl(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return L(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?I(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):I(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var Bl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Vl=null;function Hl(){return Vl===null&&(Vl=new Ti(Bl,16,16,se,E),Vl.name=`DFG_LUT`,Vl.minFilter=g,Vl.magFilter=g,Vl.wrapS=d,Vl.wrapT=d,Vl.generateMipmaps=!1,Vl.needsUpdate=!0),Vl}var Ul=class{constructor(e={}){let{canvas:t=st(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=y}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([le,ce,oe]),g=new Set([y,w,S,te,D,ee]),_=new Uint32Array(4),b=new Int32Array(4),x=new z,C=null,T=null,O=[],k=[],ne=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,re=!1,j=null,ie=null,ae=null,se=null;this._outputColorSpace=Xe;let ue=0,de=0,M=null,fe=-1,pe=null,me=new sn,he=new sn,ge=null,_e=new H(0),ve=0,ye=t.width,be=t.height,xe=1,Se=null,Ce=null,we=new sn(0,0,ye,be),Te=new sn(0,0,ye,be),Ee=!1,De=new Vi,Oe=!1,ke=!1,Ae=new V,je=new z,Me=new sn,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pe=!1;function Fe(){return M===null?xe:1}let N=n;function Ie(e,n){return t.getContext(e,n)}let Le,Re,P,ze,F,Be,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Ze,Qe,$e,et,tt,nt,it,at;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,ut,!1),t.addEventListener(`webglcontextrestored`,dt,!1),t.addEventListener(`webglcontextcreationerror`,pt,!1),N===null){let t=`webgl2`;if(N=Ie(t,e),N===null)throw Ie(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ot()}catch(e){throw t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,pt,!1),L(`WebGLRenderer: `+e.message),e}function ot(){Le=new ss(N),Le.init(),nt=new jl(N,Le),Re=new Io(N,Le,e,nt),P=new kl(N,Le),Re.reversedDepthBuffer&&d&&P.buffers.depth.setReversed(!0),ie=N.createFramebuffer(),ae=N.createFramebuffer(),se=N.createFramebuffer(),ze=new us(N),F=new ll,Be=new Al(N,Le,P,F,Re,nt,ze),Ve=new os(A),He=new Oo(N),it=new Po(N,He),Ue=new cs(N,He,ze,it),We=new fs(N,Ue,He,it,ze),$e=new ds(N,Re,Be),Ye=new Lo(F),Ge=new cl(A,Ve,Le,Re,it,Ye),Ke=new Rl(A,F),qe=new pl,Je=new bl(Le),Qe=new No(A,Ve,P,We,p,s),Ze=new Ol(A,We,Re),at=new zl(N,ze,Re,P),et=new Fo(N,Le,ze),tt=new ls(N,Le,ze),ze.programs=Ge.programs,A.capabilities=Re,A.extensions=Le,A.properties=F,A.renderLists=qe,A.shadowMap=Ze,A.state=P,A.info=ze}m!==1009&&(ne=new ms(m,t.width,t.height,o,r,i));let ct=new Fl(A,N);this.xr=ct,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(e){e!==void 0&&(xe=e,this.setSize(ye,be,!1))},this.getSize=function(e){return e.set(ye,be)},this.setSize=function(e,n,r=!0){ct.isPresenting?I(`WebGLRenderer: Can't change size while VR device is presenting.`):(ye=e,be=n,t.width=Math.floor(e*xe),t.height=Math.floor(n*xe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ne!==null&&ne.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ye*xe,be*xe).floor()},this.setDrawingBufferSize=function(e,n,r){ye=e,be=n,xe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)L(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){I(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ne.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(me)},this.getViewport=function(e){return e.copy(we)},this.setViewport=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),P.viewport(me.copy(we).multiplyScalar(xe).round())},this.getScissor=function(e){return e.copy(Te)},this.setScissor=function(e,t,n,r){e.isVector4?Te.set(e.x,e.y,e.z,e.w):Te.set(e,t,n,r),P.scissor(he.copy(Te).multiplyScalar(xe).round())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(e){P.setScissorTest(Ee=e)},this.setOpaqueSort=function(e){Se=e},this.setTransparentSort=function(e){Ce=e},this.getClearColor=function(e){return e.copy(Qe.getClearColor())},this.setClearColor=function(){Qe.setClearColor(...arguments)},this.getClearAlpha=function(){return Qe.getClearAlpha()},this.setClearAlpha=function(){Qe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=Qe.getClearColor(),r=Qe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,N.clearBufferuiv(N.COLOR,0,_)):(b[0]=i,b[1]=a,b[2]=o,b[3]=r,N.clearBufferiv(N.COLOR,0,b))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),j=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,pt,!1),Qe.dispose(),qe.dispose(),Je.dispose(),F.dispose(),Ve.dispose(),We.dispose(),it.dispose(),at.dispose(),Ge.dispose(),ct.dispose(),ct.removeEventListener(`sessionstart`,bt),ct.removeEventListener(`sessionend`,xt),St.stop()};function ut(e){e.preventDefault(),lt(`WebGLRenderer: Context Lost.`),re=!0}function dt(){lt(`WebGLRenderer: Context Restored.`),re=!1;let e=ze.autoReset,t=Ze.enabled,n=Ze.autoUpdate,r=Ze.needsUpdate,i=Ze.type;ot(),ze.autoReset=e,Ze.enabled=t,Ze.autoUpdate=n,Ze.needsUpdate=r,Ze.type=i}function pt(e){L(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mt(e){let t=e.target;t.removeEventListener(`dispose`,mt),ht(t)}function ht(e){gt(e),F.remove(e)}function gt(e){let t=F.get(e).programs;t!==void 0&&(t.forEach(function(e){Ge.releaseProgram(e)}),e.isShaderMaterial&&Ge.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ne);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Mt(e,t,n,r,i);P.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ue.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;it.setup(i,r,s,n,c);let h,g=et;if(c!==null&&(h=He.get(c),g=tt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(P.setLineWidth(r.wireframeLinewidth*Fe()),g.setMode(N.LINES)):g.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),P.setLineWidth(e*Fe()),i.isLineSegments?g.setMode(N.LINES):i.isLineLoop?g.setMode(N.LINE_LOOP):g.setMode(N.LINE_STRIP)}else i.isPoints?g.setMode(N.POINTS):i.isSprite&&g.setMode(N.TRIANGLES);if(i.isBatchedMesh){if(Le.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?He.get(c).bytesPerElement:1,o=F.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(N,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function _t(e,t,n,r){j!==null&&e.isNodeMaterial&&j.setObject(r,e),Oe===!0&&Ye.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Ot(e,t,r),e.side=0,e.needsUpdate=!0,Ot(e,t,r),e.side=2):Ot(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),j!==null&&j.renderStart(e,t,n),T=Je.get(n),T.init(t),k.push(T),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(T.pushLight(e),e.castShadow&&T.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(T.pushLight(e),e.castShadow&&T.pushShadow(e))}),T.setupLights(),j!==null&&j.updateLights(T.state.lightsArray),ke=this.localClippingEnabled,Oe=Ye.init(this.clippingPlanes,ke),Oe===!0&&Ye.setGlobalState(this.clippingPlanes,t),j!==null&&Ze.render(T.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];_t(o,n,t,e),r.add(o)}else _t(i,n,t,e),r.add(i)}}),T=k.pop(),j!==null&&j.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=F.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Le.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let vt=null;function yt(e){vt&&vt(e)}function bt(){St.stop()}function xt(){St.start()}let St=new Do;St.setAnimationLoop(yt),typeof self<`u`&&St.setContext(self),this.setAnimationLoop=function(e){vt=e,ct.setAnimationLoop(e),e===null?St.stop():St.start()},ct.addEventListener(`sessionstart`,bt),ct.addEventListener(`sessionend`,xt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){L(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(re===!0)return;j!==null&&j.renderStart(e,t);let n=ct.enabled===!0&&ct.isPresenting===!0,r=ne!==null&&(M===null||n)&&ne.begin(A,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(ne===null||ne.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(t),t=ct.getCamera()),e.isScene===!0&&e.onBeforeRender(A,e,t,M),T=Je.get(e,k.length),T.init(t),T.state.textureUnits=Be.getTextureUnits(),k.push(T),Ae.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),De.setFromProjectionMatrix(Ae,rt,t.reversedDepth),ke=this.localClippingEnabled,Oe=Ye.init(this.clippingPlanes,ke),C=qe.get(e,O.length),C.init(),O.push(C),ct.enabled===!0&&ct.isPresenting===!0){let e=A.xr.getDepthSensingMesh();e!==null&&Ct(e,t,-1/0,A.sortObjects)}Ct(e,t,0,A.sortObjects),C.finish(),j!==null&&j.updateLights(T.state.lightsArray),A.sortObjects===!0&&C.sort(Se,Ce),Pe=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,Pe&&Qe.addToRenderList(C,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Oe===!0&&Ye.beginShadows();let i=T.state.shadowsArray;if(Ze.render(i,e,t),Oe===!0&&Ye.endShadows(),(r&&ne.hasRenderPass())===!1){let n=C.opaque,r=C.transmissive;if(T.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];Tt(n,r,e,a)}Pe&&Qe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];wt(C,e,n,n.viewport)}}else r.length>0&&Tt(n,r,e,t),Pe&&Qe.render(e),wt(C,e,t)}M!==null&&de===0&&(Be.updateMultisampleRenderTarget(M),Be.updateRenderTargetMipmap(M)),r&&ne.end(A),e.isScene===!0&&e.onAfterRender(A,e,t),it.resetDefaultState(),fe=-1,pe=null,k.pop(),k.length>0?(T=k[k.length-1],Be.setTextureUnits(T.state.textureUnits),Oe===!0&&Ye.setGlobalState(A.clippingPlanes,T.state.camera)):T=null,O.pop(),C=O.length>0?O[O.length-1]:null,j!==null&&j.renderEnd()};function Ct(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)T.pushLightProbeGrid(e);else if(e.isLight)T.pushLight(e),e.castShadow&&T.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(De)){r&&Me.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ae);let i=We.update(e),a=e.material;a.visible&&C.push(e,i,a,n,Me.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(De))){let i=We.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Me.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Me.copy(e.boundingSphere.center)),Me.applyMatrix4(e.matrixWorld).applyMatrix4(Ae)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&C.push(e,i,c,n,Me.z,s,t)}}else a.visible&&C.push(e,i,a,n,Me.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Ct(i[e],t,n,r)}function wt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;T.setupLightsView(n),Oe===!0&&Ye.setGlobalState(A.clippingPlanes,n),r&&P.viewport(me.copy(r)),i.length>0&&Et(i,t,n),a.length>0&&Et(a,t,n),o.length>0&&Et(o,t,n),P.buffers.depth.setTest(!0),P.buffers.depth.setMask(!0),P.buffers.color.setMask(!0),P.setPolygonOffset(!1)}function Tt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[r.id]===void 0){let e=Le.has(`EXT_color_buffer_half_float`)||Le.has(`EXT_color_buffer_float`);T.state.transmissionRenderTarget[r.id]=new ln(1,1,{generateMipmaps:!0,type:e?E:y,minFilter:v,samples:Math.max(4,Re.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Yt.workingColorSpace})}let a=T.state.transmissionRenderTarget[r.id],o=r.viewport||me;a.setSize(o.z*A.transmissionResolutionScale,o.w*A.transmissionResolutionScale);let s=A.getRenderTarget(),c=A.getActiveCubeFace(),l=A.getActiveMipmapLevel();A.setRenderTarget(a),A.getClearColor(_e),ve=A.getClearAlpha(),ve<1&&A.setClearColor(16777215,.5),A.clear(),Pe&&Qe.render(n);let u=A.toneMapping;A.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),T.setupLightsView(r),Oe===!0&&Ye.setGlobalState(A.clippingPlanes,r),Et(e,n,r),Be.updateMultisampleRenderTarget(a),Be.updateRenderTargetMipmap(a),Le.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Dt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Be.updateMultisampleRenderTarget(a),Be.updateRenderTargetMipmap(a))}A.setRenderTarget(s,c,l),A.setClearColor(_e,ve),d!==void 0&&(r.viewport=d),A.toneMapping=u}function Et(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Dt(o,t,n,s,l,c)}}function Dt(e,t,n,r,i,a){j!==null&&i.isNodeMaterial&&j.setObject(e,i),e.onBeforeRender(A,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(A,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,A.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,A.renderBufferDirect(n,t,r,i,e,a),i.side=2):A.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(A,t,n,r,i,a)}function Ot(e,t,n){t.isScene!==!0&&(t=Ne);let r=F.get(e),i=T.state.lights,a=T.state.shadowsArray,o=i.state.version,s=Ge.getParameters(e,i.state,a,t,n,T.state.lightProbeGridArray),c=Ge.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ve.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return At(e,s),d}else s.uniforms=Ge.getUniforms(e),j!==null&&e.isNodeMaterial&&j.build(e,n,s),e.onBeforeCompile(s,A),d=Ge.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ye.uniform),At(e,s),r.needsLights=Pt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=T.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function kt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=xc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function At(e,t){let n=F.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function jt(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];x.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(x))return n}return null}function Mt(e,t,n,r,i){t.isScene!==!0&&(t=Ne),Be.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?A.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:Yt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ve.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=A.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=F.get(r),y=T.state.lights;if(Oe===!0&&(ke===!0||e!==pe)){let t=e===pe&&r.id===fe;Ye.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ye.numPlanes||v.numIntersection!==Ye.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=T.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=Ot(r,t,i),j&&r.isNodeMaterial&&j.onUpdateProgram(r,x,v));let S=!1,C=!1,w=!1,E=x.getUniforms(),D=v.uniforms;if(P.useProgram(x.program)&&(S=!0,C=!0,w=!0),r.id!==fe&&(fe=r.id,C=!0),v.needsLights){let e=jt(T.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||pe!==e){P.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(N,`projectionMatrix`,e.projectionMatrix),E.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(N,je.setFromMatrixPosition(e.matrixWorld)),Re.logarithmicDepthBuffer&&E.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),pe!==e&&(pe=e,C=!0,w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(N,`sunShadowMap`,y.state.sunShadowMap,Be),y.state.directionalShadowMap.length>0&&E.setValue(N,`directionalShadowMap`,y.state.directionalShadowMap,Be),y.state.spotShadowMap.length>0&&E.setValue(N,`spotShadowMap`,y.state.spotShadowMap,Be),y.state.pointShadowMap.length>0&&E.setValue(N,`pointShadowMap`,y.state.pointShadowMap,Be)),i.isSkinnedMesh){E.setOptional(N,i,`bindMatrix`),E.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(N,`boneTexture`,e.boneTexture,Be))}i.isBatchedMesh&&(E.setOptional(N,i,`batchingTexture`),E.setValue(N,`batchingTexture`,i._matricesTexture,Be),E.setOptional(N,i,`batchingIdTexture`),E.setValue(N,`batchingIdTexture`,i._indirectTexture,Be),E.setOptional(N,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(N,`batchingColorTexture`,i._colorsTexture,Be));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&$e.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(N,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=Hl()),C){if(E.setValue(N,`toneMappingExposure`,A.toneMappingExposure),v.needsLights&&Nt(D,w),a&&r.fog===!0&&Ke.refreshFogUniforms(D,a),Ke.refreshMaterialUniforms(D,r,xe,be,T.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;D.probesSH.value=e.texture,D.probesMin.value.copy(e.boundingBox.min),D.probesMax.value.copy(e.boundingBox.max),D.probesResolution.value.copy(e.resolution)}xc.upload(N,kt(v),D,Be)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(xc.upload(N,kt(v),D,Be),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(N,`center`,i.center),E.setValue(N,`modelViewMatrix`,i.modelViewMatrix),E.setValue(N,`normalMatrix`,i.normalMatrix),E.setValue(N,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];at.update(n,x),at.bind(n,x)}}return x}function Nt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Pt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ue},this.getActiveMipmapLevel=function(){return de},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=F.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),F.get(e.texture).__webglTexture=t,F.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=F.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,ue=t,de=n;let r=null,i=!1,a=!1;if(e){let o=F.get(e);if(o.__useDefaultFramebuffer!==void 0){P.bindFramebuffer(N.FRAMEBUFFER,o.__webglFramebuffer),me.copy(e.viewport),he.copy(e.scissor),ge=e.scissorTest,P.viewport(me),P.scissor(he),P.setScissorTest(ge),fe=-1;return}if(o.__webglFramebuffer===void 0)Be.setupRenderTarget(e);else if(o.__hasExternalTextures)Be.rebindTextures(e,F.get(e.texture).__webglTexture,F.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&F.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Be.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=F.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Be.useMultisampledRTT(e)===!1?F.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,me.copy(e.viewport),he.copy(e.scissor),ge=e.scissorTest}else me.copy(we).multiplyScalar(xe).floor(),he.copy(Te).multiplyScalar(xe).floor(),ge=Ee;if(n!==0&&(r=ie),P.bindFramebuffer(N.FRAMEBUFFER,r)&&P.drawBuffers(e,r),P.viewport(me),P.scissor(he),P.setScissorTest(ge),i){let r=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=F.get(e.textures[t]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,t.__webglTexture,n)}fe=-1};function Ft(e){let t=F.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Re.textureFormatReadable(e.format),t.__typeReadable=Re.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){P.bindFramebuffer(N.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let u=Ft(o);if(u.__formatReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,nt.convert(c),nt.convert(l),a)}finally{let e=M===null?null:F.get(M).__webglFramebuffer;P.bindFramebuffer(N.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){P.bindFramebuffer(N.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let d=Ft(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,f),N.bufferData(N.PIXEL_PACK_BUFFER,a.byteLength,N.STREAM_READ),N.readPixels(t,n,r,i,nt.convert(l),nt.convert(u),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null);let p=M===null?null:F.get(M).__webglFramebuffer;P.bindFramebuffer(N.FRAMEBUFFER,p);let m=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await ft(N,m,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,f),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,a),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(f),N.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Be.setTexture2D(e,0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,o,s,i,a),P.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=nt.convert(t.format),_=nt.convert(t.type),v;t.isData3DTexture?(Be.setTexture3D(t,0),v=N.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Be.setTexture2DArray(t,0),v=N.TEXTURE_2D_ARRAY):(Be.setTexture2D(t,0),v=N.TEXTURE_2D),P.activeTexture(N.TEXTURE0),P.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,t.flipY),P.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),P.pixelStorei(N.UNPACK_ALIGNMENT,t.unpackAlignment);let y=P.getParameter(N.UNPACK_ROW_LENGTH),b=P.getParameter(N.UNPACK_IMAGE_HEIGHT),x=P.getParameter(N.UNPACK_SKIP_PIXELS),S=P.getParameter(N.UNPACK_SKIP_ROWS),C=P.getParameter(N.UNPACK_SKIP_IMAGES);P.pixelStorei(N.UNPACK_ROW_LENGTH,h.width),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,h.height),P.pixelStorei(N.UNPACK_SKIP_PIXELS,l),P.pixelStorei(N.UNPACK_SKIP_ROWS,u),P.pixelStorei(N.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=F.get(e),r=F.get(t),h=F.get(n.__renderTarget),g=F.get(r.__renderTarget);P.bindFramebuffer(N.READ_FRAMEBUFFER,h.__webglFramebuffer),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(e).__webglTexture,i,d+n),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(t).__webglTexture,a,m+n)),N.blitFramebuffer(l,u,o,s,f,p,o,s,N.DEPTH_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||F.has(e)){let n=F.get(e),r=F.get(t);P.bindFramebuffer(N.READ_FRAMEBUFFER,ae),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,n.__webglTexture,i),T?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,r.__webglTexture,a),i===0?T?N.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):N.copyTexSubImage2D(v,a,f,p,l,u,o,s):N.blitFramebuffer(l,u,o,s,f,p,o,s,N.COLOR_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?N.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h);P.pixelStorei(N.UNPACK_ROW_LENGTH,y),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,b),P.pixelStorei(N.UNPACK_SKIP_PIXELS,x),P.pixelStorei(N.UNPACK_SKIP_ROWS,S),P.pixelStorei(N.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&N.generateMipmap(v),P.unbindTexture()},this.initRenderTarget=function(e){F.get(e).__webglFramebuffer===void 0&&Be.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Be.setTextureCube(e,0):e.isData3DTexture?Be.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Be.setTexture2DArray(e,0):Be.setTexture2D(e,0),P.unbindTexture()},this.resetState=function(){ue=0,de=0,M=null,P.reset(),it.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return rt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Yt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Yt._getUnpackColorSpace()}};function Wl(){return{uTime:{value:0},uSunDir:{value:new z(.4,.6,.5).normalize()},uSunColor:{value:new H(1,.95,.85)},uSkyZenith:{value:new H(.25,.45,.75)},uSkyHorizon:{value:new H(.75,.8,.85)},uFogColor:{value:new H(.75,.8,.85)},uDaylight:{value:1},uNight:{value:0},uWind:{value:new R(.2,.1)},uQuake:{value:0},uRuin:{value:0},uLife:{value:1},uDust:{value:0},uFlash:{value:0}}}var Gl=new to(-1,1,1,-1,0,1),Kl=new class extends Vr{constructor(){super(),this.setAttribute(`position`,new kr([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new kr([0,2,0,0,2,0],2))}},ql=class{constructor(e){this._mesh=new di(Kl,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Gl)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};function Jl(e){"@babel/helpers - typeof";return Jl=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},Jl(e)}function Yl(e,t){if(Jl(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(Jl(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Xl(e){var t=Yl(e,`string`);return Jl(t)==`symbol`?t:t+``}function K(e,t,n){return(t=Xl(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var Zl=e=>Math.min(1,Math.max(0,e)),Ql=(e,t,n)=>{let r=Zl((n-e)/(t-e));return r*r*(3-2*r)},$l=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,eu=`
uniform sampler2D tDepth;
uniform vec2 uNearFar;
uniform vec2 uTan;
float viewZ(vec2 uv) {
  float d = texture2D(tDepth, uv).r;
  return uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
}
`,tu=`
varying vec2 vUv;
uniform vec2 uTexel;
${eu}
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
`,nu=`
varying vec2 vUv;
uniform sampler2D tAo;
uniform vec2 uTexel;
${eu}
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
`,ru=`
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
`,iu=`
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
`,au=`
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
`,ou=`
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
`,su=5,cu=class{static supported(e){return e.extensions.has(`EXT_color_buffer_float`)||e.extensions.has(`EXT_color_buffer_half_float`)}constructor(e,t){K(this,`renderer`,void 0),K(this,`scene`,void 0),K(this,`ao`,null),K(this,`aoBlur`,null),K(this,`down`,[]),K(this,`up`,[]),K(this,`quad`,new ql),K(this,`aoMat`,void 0),K(this,`aoBlurMat`,void 0),K(this,`brightMat`,void 0),K(this,`downMat`,void 0),K(this,`upMat`,void 0),K(this,`compositeMat`,void 0),K(this,`size`,new R),K(this,`sun`,new z),K(this,`sunDir`,new z),K(this,`origin`,new z),K(this,`lights`,[]),K(this,`lookAgain`,0),K(this,`cool`,.5),K(this,`width`,0),K(this,`height`,0),this.renderer=e,this.scene=new ln(4,4,{type:E,format:re,minFilter:g,magFilter:g,samples:4,depthBuffer:!0,stencilBuffer:!1}),this.scene.depthTexture=new Xi(4,4,w),this.scene.depthTexture.minFilter=p,this.scene.depthTexture.magFilter=p;let n={type:E,format:re,minFilter:g,magFilter:g,wrapS:d,wrapT:d,depthBuffer:!1};for(let e=0;e<su;e++)this.down.push(new ln(4,4,n));for(let e=0;e<4;e++)this.up.push(new ln(4,4,n));let r={type:y,format:ae,minFilter:g,magFilter:g,depthBuffer:!1};this.ao=new ln(4,4,r),this.aoBlur=new ln(4,4,r);let i=(e,t,n={})=>new _a({vertexShader:$l,fragmentShader:e,uniforms:t,defines:n,depthTest:!1,depthWrite:!1,blending:0,toneMapped:!1}),a={value:new R(.3,5e3)},o={value:new R(1,1)},s={value:this.scene.depthTexture},c={value:new R};this.aoMat=i(tu,{tDepth:s,uNearFar:a,uTan:o,uTexel:c},{AO_SAMPLES:t?11:7}),this.aoBlurMat=i(nu,{tDepth:s,uNearFar:a,uTan:o,uTexel:c,tAo:{value:this.ao.texture}}),this.brightMat=i(ru,{tMap:{value:this.scene.texture},uTexel:{value:new R},uThreshold:{value:.95}}),this.downMat=i(iu,{tMap:{value:null},uTexel:{value:new R}}),this.upMat=i(au,{tMap:{value:null},tFine:{value:null},uTexel:{value:new R}});let l={USE_AO:``};t&&(l.USE_SHAFTS=``),this.compositeMat=i(ou,{uPixel:{value:new R(1,1)},tMap:{value:this.scene.texture},tBloom:{value:this.up[0].texture},tAo:{value:this.aoBlur.texture},uExposure:{value:1},uBloom:{value:.3},uCool:{value:0},uAspect:{value:1},uSunUv:{value:new R},uShaft:{value:new H(0,0,0)}},l)}get target(){return this.scene}resize(){this.renderer.getDrawingBufferSize(this.size);let e=Math.max(8,Math.floor(this.size.x)),t=Math.max(8,Math.floor(this.size.y));if(e===this.width&&t===this.height)return;this.width=e,this.height=t,this.scene.setSize(e,t);let n=Math.ceil(e/2),r=Math.ceil(t/2);this.ao?.setSize(n,r),this.aoBlur?.setSize(n,r),this.aoMat.uniforms.uTexel.value.set(1/n,1/r);for(let e=0;e<su;e++)this.down[e].setSize(Math.max(2,n>>e),Math.max(2,r>>e));for(let e=0;e<4;e++)this.up[e].setSize(Math.max(2,n>>e),Math.max(2,r>>e))}pass(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.quad.render(this.renderer)}findSun(e){this.lookAgain--<=0&&(this.lookAgain=90,this.lights=[],e.traverse(e=>{e.isDirectionalLight&&this.lights.push(e)}));let t=null;for(let e of this.lights)e.visible&&e.intensity>(t?.intensity??0)&&(t=e);return t}render(e,t){this.resize();let n=this.renderer,r=n.toneMappingExposure;n.setRenderTarget(this.scene),n.render(e,t);let i=n.info.autoReset;n.info.autoReset=!1;let a=Math.tan(t.fov*Math.PI/360)/t.zoom;this.aoMat.uniforms.uTan.value.set(a*t.aspect,a),this.aoMat.uniforms.uNearFar.value.set(t.near,t.far),this.ao&&this.aoBlur&&(this.pass(this.aoMat,this.ao),this.pass(this.aoBlurMat,this.aoBlur)),this.brightMat.uniforms.uTexel.value.set(1/this.width,1/this.height),this.brightMat.uniforms.uThreshold.value=1.05/Math.max(r,.2),this.pass(this.brightMat,this.down[0]);for(let e=1;e<su;e++){let t=this.down[e-1];this.downMat.uniforms.tMap.value=t.texture,this.downMat.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.downMat,this.down[e])}for(let e=3;e>=0;e--){let t=e===3?this.down[4]:this.up[e+1];this.upMat.uniforms.tMap.value=t.texture,this.upMat.uniforms.tFine.value=this.down[e].texture,this.upMat.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.upMat,this.up[e])}let o=this.compositeMat.uniforms,s=this.findSun(e),c=s?s.intensity*(s.color.r*.2126+s.color.g*.7152+s.color.b*.0722):0,l=s?1-Ql(.3,1.5,c):.5;this.cool+=(l-this.cool)*.06,o.uPixel.value.set(1/this.width,1/this.height),o.uExposure.value=r,o.uCool.value=this.cool,o.uAspect.value=this.width/this.height,o.uBloom.value=.1+this.cool*.16;let u=o.uShaft.value;if(u.setRGB(0,0,0),s){this.sunDir.setFromMatrixPosition(s.matrixWorld).sub(this.origin.setFromMatrixPosition(s.target.matrixWorld)).normalize(),this.sun.copy(this.sunDir).multiplyScalar(1e3).add(t.position).project(t);let e=+(this.sun.z<1&&this.sunDir.y>0),n=1-Ql(.9,1.7,Math.max(Math.abs(this.sun.x),Math.abs(this.sun.y)));o.uSunUv.value.set(this.sun.x*.5+.5,this.sun.y*.5+.5),u.copy(s.color).multiplyScalar(Math.min(s.intensity,3)*e*n*(1-this.cool))}this.pass(this.compositeMat,null),n.info.autoReset=i}dispose(){this.scene.depthTexture?.dispose(),this.scene.dispose(),this.ao?.dispose(),this.aoBlur?.dispose();for(let e of[...this.down,...this.up])e.dispose();for(let e of[this.aoMat,this.aoBlurMat,this.brightMat,this.downMat,this.upMat,this.compositeMat])e.dispose();this.quad.dispose()}},lu=class{constructor(e){K(this,`renderer`,void 0),K(this,`post`,null),K(this,`level`,``),this.renderer=e}ready(e){this.use(e),this.renderer.setRenderTarget(this.post?.target??null)}use(e){e!==this.level&&(this.level=e,this.post?.dispose(),this.post=e!==`low`&&cu.supported(this.renderer)?new cu(this.renderer,e===`high`):null)}render(e,t,n){this.use(n),this.post?this.post.render(e,t):(this.renderer.setRenderTarget(null),this.renderer.render(e,t))}dispose(){this.post?.dispose(),this.post=null,this.level=``}};function uu(e){let{left:t,right:n,near:r,far:i}=e.camera,a=(n-t)/e.mapSize.x;e.bias=-(.01+a*.12)/(i-r),e.normalBias=a*.35}var du=new WeakMap;function fu(e){let{material:t}=e;if(Array.isArray(t)||t.side!==2||e.customDepthMaterial)return;let n=du.get(t);if(!n){let e=new ba({polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:4});t.addEventListener(`dispose`,()=>e.dispose()),du.set(t,e),n=e}e.customDepthMaterial=n}var pu=/\btransformed\b(\.\w+)?\s*[-+*/]?=[^=]|\b(?!vec4\b)\w+\(\s*transformed\b/,mu=new WeakMap;function hu(e){let t=mu.get(e);if(t!==void 0)return t;let n=ko.depth.vertexShader.replace(`#ifdef USE_DISPLACEMENTMAP`,`#if 1`),r=(t,r)=>{let i={vertexShader:n,fragmentShader:``,uniforms:r,defines:{}};return e.onBeforeCompile(i,t),i},i=null,a=n.split(`
`).reduce((e,t)=>e.replace(t,``),r(null,{}).vertexShader);if(pu.test(a)){let t=e.side===2,n=new ba({polygonOffset:t,polygonOffsetFactor:t?3:0,polygonOffsetUnits:t?4:0});n.vertexColors=e.vertexColors;let{STANDARD:a,PHYSICAL:o,...s}=e.defines??{};n.defines=s,n.onBeforeCompile=(e,t)=>{let n=r(t,e.uniforms);e.vertexShader=n.vertexShader,e.defines={...e.defines,...n.defines}},n.customProgramCacheKey=()=>`cast|${e.customProgramCacheKey()}`,e.addEventListener(`dispose`,()=>n.dispose()),i=n}return mu.set(e,i),i}function gu(e){e.traverse(e=>{let t=e;if(!t.isMesh||!t.castShadow||t.customDepthMaterial||Array.isArray(t.material))return;let n=hu(t.material);n?t.customDepthMaterial=n:fu(t)})}var _u=/swiftshader|llvmpipe|software|basic render|mali-(4|t)|mali-g(31|51|52|57)\b|adreno \(tm\) ([1-5]\d\d|6[01]\d)\b|powervr|apple a([7-9]|10)\b|intel(\(r\))? hd graphics( [2-5]\d{2,3})?\b(?! 6)/i,vu=``;function yu(){return document.createElement(`canvas`).getContext(`webgl2`)}function bu(e){let t=navigator;try{let t=!e&&!vu?yu():null,n=e??t;if(n){let e=n.getExtension(`WEBGL_debug_renderer_info`);vu=String(n.getParameter(e?e.UNMASKED_RENDERER_WEBGL:n.RENDERER)||``)}t?.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}let n;try{n=window.matchMedia(`(pointer: coarse)`).matches||t.maxTouchPoints>1&&/Android|iPhone|iPad|iPod|Mobile|Macintosh/i.test(t.userAgent)}catch{n=t.maxTouchPoints>1}let[r,i]=[window.screen?.width??1024,window.screen?.height??768],a=n&&Math.min(r,i)<600,o=/iPhone OS (\d+)_/.exec(t.userAgent),s=!!o&&Number(o[1])<17&&Math.max(r,i)<=736;return{phone:a,touch:n,weak:s||_u.test(vu),cores:t.hardwareConcurrency||4,memory:typeof t.deviceMemory==`number`?t.deviceMemory:null}}function xu(e){return e.weak||e.cores<=2||e.memory!==null&&e.memory<=2?`low`:e.touch?Tu()?`low`:`medium`:e.cores>=6&&(e.memory===null||e.memory>=8)?`high`:`medium`}function Su(e,t=bu()){if(!t.phone)return e;let[n,r]=e.level===`low`?[.85,1.5]:e.level===`medium`?[1.1,2]:[1.25,2.5];return{...e,minPixelRatio:n,maxPixelRatio:r}}var Cu=`simulation-drawing:${typeof location>`u`?``:location.pathname}`,wu=null;function Tu(){if(wu!==null)return wu;wu=!1;try{let e=sessionStorage.getItem(Cu);wu=e===`drawing`||e===`fallen`,sessionStorage.setItem(Cu,wu?`fallen`:`drawing`),wu||(window.addEventListener(`pagehide`,()=>sessionStorage.removeItem(Cu)),window.addEventListener(`pageshow`,e=>{e.persisted&&sessionStorage.setItem(Cu,`drawing`)}))}catch{}return wu}var Eu=class{constructor(e=.6){K(this,`minScale`,void 0),K(this,`avg`,1/60),K(this,`cooldown`,1.5),K(this,`ceiling`,1),K(this,`held`,0),K(this,`useless`,0),K(this,`before`,null),K(this,`long`,0),K(this,`halting`,0),K(this,`scale`,1),K(this,`exhausted`,!1),this.minScale=e}reset(){this.scale=1,this.exhausted=!1,this.halting=0,this.settle(1.5),this.held=this.useless=0,this.before=null}setMin(e){this.minScale=Math.min(1,e),this.scale=Math.max(this.scale,this.minScale)}settle(e){this.avg=1/60,this.cooldown=e}update(e){if(e<=0||e>.5||(this.long=e>.12?this.long+1:0,this.long>0&&this.long<5)||(this.avg+=(e-this.avg)*.05,this.cooldown-=e,this.held-=e,this.useless-=e,this.cooldown>0))return!1;let t=1/this.avg,n=this.scale<=this.minScale+.001||this.useless>0;this.halting=t<26&&n?this.halting+e:0,this.halting>5&&(this.exhausted=!0);let{before:r}=this;if(r&&(this.before=null,t<52&&t<r.fps*1.03))return this.scale=r.scale,this.useless=25,this.settle(1.5),!0;if(t<52&&this.scale>this.minScale&&this.useless<=0)return this.before={scale:this.scale,fps:t},this.scale=Math.max(this.minScale,Math.min(this.scale-.08,this.scale*Math.sqrt(t/66))),this.ceiling=this.scale,this.held=14,this.settle(1.2),!0;let i=this.held>0?this.ceiling:1;return t>57&&this.scale<i-.01&&(this.scale=Math.min(i,this.scale+.05),this.settle(2),!0)}},Du={low:{level:`low`,minPixelRatio:.6,maxPixelRatio:1.25,antialias:!0,shadows:!1,shadowMapSize:512,terrainSegments:200,rockCell:2.6,camelCell:.04,vegetationDensity:.45,dustCount:300,detailOctaves:2,drawDistance:3200},medium:{level:`medium`,minPixelRatio:.75,maxPixelRatio:1.5,antialias:!0,shadows:!0,shadowMapSize:1024,terrainSegments:280,rockCell:1.7,camelCell:.03,vegetationDensity:.75,dustCount:700,detailOctaves:3,drawDistance:4800},high:{level:`high`,minPixelRatio:1,maxPixelRatio:2,antialias:!0,shadows:!0,shadowMapSize:2048,terrainSegments:360,rockCell:1.15,camelCell:.024,vegetationDensity:1,dustCount:1400,detailOctaves:4,drawDistance:6500}};function Ou(){try{return window.matchMedia(`(pointer: coarse)`).matches||navigator.maxTouchPoints>1}catch{return!1}}function ku(e){return xu(bu(e))}function Au(e){return Su(Du[e])}var ju=class{constructor(e,t){K(this,`renderer`,void 0),K(this,`adaptive`,new Eu),K(this,`top`,1),this.renderer=e,this.setProfile(t)}get pixelRatio(){return this.top*this.adaptive.scale}get exhausted(){return this.adaptive.exhausted}setProfile(e){this.top=Math.min(window.devicePixelRatio||1,e.maxPixelRatio),this.adaptive.reset(),this.adaptive.setMin(e.minPixelRatio/this.top),this.renderer.setPixelRatio(this.pixelRatio)}update(e){this.adaptive.update(e/1e3)&&this.renderer.setPixelRatio(this.pixelRatio)}},Mu={walkSpeed:3.2,fastSpeed:7,acceleration:9,deceleration:11,maxSubstep:.2,maxFrameTime:.1},Nu={fov:68,minHorizontalFov:62,maxFov:92,maxPitch:80*Math.PI/180,mouseDragSensitivity:.0042,pointerLockSensitivity:.0022,touchSensitivity:.0068,maxZoom:4,zoomStep:1.4},Pu={tapMaxMove:8,tapMaxMs:450,joystickDeadZone:.12},Fu={speed:{min:.5,max:1.6,step:.1},sensitivity:{min:.4,max:2.2,step:.1}};function Iu(e){let t=Math.PI/180;return 2*Math.atan(Math.tan(Nu.fov*t/2)*e)/t>=Nu.minHorizontalFov?Nu.fov:Math.min(Nu.maxFov,2*Math.atan(Math.tan(Nu.minHorizontalFov*t/2)/e)/t)}function Lu(e){return Math.max(-Nu.maxPitch,Math.min(Nu.maxPitch,e))}function Ru(e){let t=Math.PI*2,n=(e+Math.PI)%t;return n<0&&(n+=t),n-Math.PI}var zu=[1,1.5,2],Bu={quality:`auto`,soundEnabled:!0,volume:.5,reducedMotion:`system`,walkSpeed:1,lookSensitivity:1,reverseDrag:!1,hotspots:!0,textScale:1,sensitive:`ask`,seenHelp:!1,playbackSpeed:1},Vu=`thamud-and-the-she-camel.settings.v1`;function Hu(){let e={...Bu};try{let t=window.localStorage.getItem(Vu);if(!t)return e;let n=JSON.parse(t);(n.quality===`auto`||n.quality===`low`||n.quality===`medium`||n.quality===`high`)&&(e.quality=n.quality),typeof n.soundEnabled==`boolean`&&(e.soundEnabled=n.soundEnabled),typeof n.volume==`number`&&isFinite(n.volume)&&(e.volume=Math.min(1,Math.max(0,n.volume))),(n.reducedMotion===`system`||n.reducedMotion===`on`||n.reducedMotion===`off`)&&(e.reducedMotion=n.reducedMotion),typeof n.walkSpeed==`number`&&isFinite(n.walkSpeed)&&(e.walkSpeed=Math.min(Fu.speed.max,Math.max(Fu.speed.min,n.walkSpeed))),typeof n.lookSensitivity==`number`&&isFinite(n.lookSensitivity)&&(e.lookSensitivity=Math.min(Fu.sensitivity.max,Math.max(Fu.sensitivity.min,n.lookSensitivity))),typeof n.reverseDrag==`boolean`&&(e.reverseDrag=n.reverseDrag),typeof n.hotspots==`boolean`&&(e.hotspots=n.hotspots),typeof n.textScale==`number`&&isFinite(n.textScale)&&(e.textScale=Math.min(1.4,Math.max(1,n.textScale))),(n.sensitive===`ask`||n.sensitive===`distant`||n.sensitive===`hidden`)&&(e.sensitive=n.sensitive),typeof n.seenHelp==`boolean`&&(e.seenHelp=n.seenHelp),typeof n.playbackSpeed==`number`&&zu.includes(n.playbackSpeed)&&(e.playbackSpeed=n.playbackSpeed)}catch{}return e}function Uu(e){try{window.localStorage.setItem(Vu,JSON.stringify(e))}catch{}}function Wu(){try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function Gu(e){return e.reducedMotion===`on`||e.reducedMotion!==`off`&&Wu()}var Ku=class{constructor(){K(this,`removers`,[])}add(e,t,n,r){e.addEventListener(t,n,r),this.removers.push(()=>e.removeEventListener(t,n,r))}removeAll(){for(;this.removers.length;)this.removers.pop()()}},qu=Math.PI*2,Ju=Math.PI/180;function Yu(e,t,n){return e<t?t:e>n?n:e}function Xu(e){return e<0?0:e>1?1:e}function Zu(e,t,n){return e+(t-e)*n}function q(e,t,n){let r=Xu((n-e)/(t-e));return r*r*(3-2*r)}function Qu(e){return-(Math.cos(Math.PI*Xu(e))-1)/2}function $u(e,t,n,r){return Zu(e,t,1-Math.exp(-n*r))}function ed(e){return e=(e+Math.PI)%qu,e<0&&(e+=qu),e-Math.PI}function td(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function nd(e,t,n,r,i,a){let o=i-n,s=a-r,c=o*o+s*s,l=c>0?Xu(((e-n)*o+(t-r)*s)/c):0,u=e-(n+o*l),d=t-(r+s*l);return Math.sqrt(u*u+d*d)}var rd=[`sunElevation`,`sunAzimuth`,`haze`,`dread`,`quake`,`blast`,`ruin`,`life`,`crowd`,`parties`,`camel`,`camelPath`,`camelDrink`,`camelGraze`,`camelFall`,`waterDay`,`plot`,`exodus`,`warningDay`,`dust`];function id(){return{sunElevation:35,sunAzimuth:235,haze:.1,dread:0,quake:0,blast:0,ruin:0,life:1,crowd:0,parties:0,camel:0,camelPath:0,camelDrink:0,camelGraze:0,camelFall:0,waterDay:0,plot:0,exodus:0,warningDay:0,dust:0}}function ad(e,t){for(let n of rd)e[n]=t[n];return e}function od(e,t,n,r){for(let i of rd)e[i]=t[i]+(n[i]-t[i])*r;return e}var sd=class{constructor(e){K(this,`tracks`,[]);let t=[...e].sort((e,t)=>e.t-t.t);for(let e of rd){let n=[],r=[];for(let i of t){let t=i[e];typeof t==`number`&&(n.push(i.t),r.push(t))}if(n.length===0)throw Error(`EnvTimeline: key "${e}" has no keyframe (t=0 must be complete)`);this.tracks.push({key:e,t:Float64Array.from(n),v:Float64Array.from(r),m:cd(n,r)})}}evaluate(e,t){let n=Xu(e);for(let e of this.tracks)t[e.key]=ld(e,n);return t}};function cd(e,t){let n=e.length,r=new Float64Array(n);if(n<2)return r;let i=[];for(let r=0;r<n-1;r++){let n=e[r+1]-e[r];i.push(n>0?(t[r+1]-t[r])/n:0)}r[0]=0,r[n-1]=0;for(let e=1;e<n-1;e++)i[e-1]*i[e]<=0?r[e]=0:r[e]=2*i[e-1]*i[e]/(i[e-1]+i[e]);return r}function ld(e,t){let{t:n,v:r,m:i}=e,a=n.length;if(a===1||t<=n[0])return r[0];if(t>=n[a-1])return r[a-1];let o=0;for(;o<a-2&&t>n[o+1];)o++;let s=n[o+1]-n[o];if(s<=0)return r[o+1];let c=(t-n[o])/s,l=c*c,u=l*c,d=2*u-3*l+1,f=u-2*l+c,p=-2*u+3*l,m=u-l;return d*r[o]+f*s*i[o]+p*r[o+1]+m*s*i[o+1]}var ud=.5*(Math.sqrt(3)-1),dd=(3-Math.sqrt(3))/6,fd=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],pd=class{constructor(e=1){K(this,`perm`,new Uint8Array(512));let t=td(e),n=new Uint8Array(256);for(let e=0;e<256;e++)n[e]=e;for(let e=255;e>0;e--){let r=Math.floor(t()*(e+1)),i=n[e];n[e]=n[r],n[r]=i}for(let e=0;e<512;e++)this.perm[e]=n[e&255]}noise(e,t){let n=this.perm,r=(e+t)*ud,i=Math.floor(e+r),a=Math.floor(t+r),o=(i+a)*dd,s=e-(i-o),c=t-(a-o),l=+(s>c),u=s>c?0:1,d=s-l+dd,f=c-u+dd,p=s-1+2*dd,m=c-1+2*dd,h=i&255,g=a&255,_=0,v=0,y=0,b=.5-s*s-c*c;if(b>0){let e=fd[n[h+n[g]]&7];b*=b,_=b*b*(e[0]*s+e[1]*c)}let x=.5-d*d-f*f;if(x>0){let e=fd[n[h+l+n[g+u]]&7];x*=x,v=x*x*(e[0]*d+e[1]*f)}let S=.5-p*p-m*m;if(S>0){let e=fd[n[h+1+n[g+1]]&7];S*=S,y=S*S*(e[0]*p+e[1]*m)}return 70*(_+v+y)}fbm(e,t,n=4,r=2,i=.5){let a=1,o=1,s=0,c=0;for(let l=0;l<n;l++)s+=a*this.noise(e*o,t*o),c+=a,a*=i,o*=r;return s/c}ridged(e,t,n=4,r=2,i=.5){let a=.5,o=1,s=0,c=0;for(let l=0;l<n;l++){let n=1-Math.abs(this.noise(e*o,t*o));s+=a*n*n,c+=a,a*=i,o*=r}return s/c}},md=new pd(5711),hd=class{constructor(e,t=24){K(this,`points`,void 0),K(this,`xs`,void 0),K(this,`zs`,void 0),K(this,`cum`,void 0),K(this,`marks`,[]),K(this,`tmp`,[0,0]),this.points=e;let n=e.length;if(n<2)throw Error(`PathXZ needs at least two points`);let r=[],i=[],a=[];for(let o=0;o<n-1;o++){let s=e[Math.max(0,o-1)],c=e[o],l=e[o+1],u=e[Math.min(n-1,o+2)];a.push(r.length);for(let e=0;e<t;e++){let[n,a]=gd(s,c,l,u,e/t);r.push(n),i.push(a)}}a.push(r.length),r.push(e[n-1][0]),i.push(e[n-1][1]),this.xs=Float64Array.from(r),this.zs=Float64Array.from(i),this.cum=new Float64Array(r.length);for(let e=1;e<r.length;e++)this.cum[e]=this.cum[e-1]+Math.hypot(r[e]-r[e-1],i[e]-i[e-1]);for(let e of a)this.marks.push(this.cum[e])}get length(){return this.cum[this.cum.length-1]}at(e,t){let n=this.cum,r=n.length,i=Yu(e,0,n[r-1]),a=0,o=r-1;for(;o-a>1;){let e=a+o>>1;n[e]<=i?a=e:o=e}let s=n[o]-n[a],c=s>1e-9?(i-n[a])/s:0;t[0]=this.xs[a]+(this.xs[o]-this.xs[a])*c,t[1]=this.zs[a]+(this.zs[o]-this.zs[a])*c;let l=Math.max(0,i-1),u=Math.min(n[r-1],i+.05);u-l<.5&&(l=0,u=Math.min(n[r-1],.6)),this.rawAt(l);let d=this.tmp[0],f=this.tmp[1];return this.rawAt(u),Math.atan2(this.tmp[0]-d,this.tmp[1]-f)}rawAt(e){let t=this.cum,n=0,r=t.length-1;for(;r-n>1;){let i=n+r>>1;t[i]<=e?n=i:r=i}let i=t[r]-t[n],a=i>1e-9?(e-t[n])/i:0;this.tmp[0]=this.xs[n]+(this.xs[r]-this.xs[n])*a,this.tmp[1]=this.zs[n]+(this.zs[r]-this.zs[n])*a}};function gd(e,t,n,r,i){let a=(e,t)=>Math.max(1e-4,Math.hypot(t[0]-e[0],t[1]-e[1])**.5),o=0+a(e,t),s=o+a(t,n),c=s+a(n,r),l=o+(s-o)*i,u=[0,0];for(let i=0;i<2;i++){let a=(o-l)/(o-0)*e[i]+(l-0)/(o-0)*t[i],d=(s-l)/(s-o)*t[i]+(l-o)/(s-o)*n[i],f=(c-l)/(c-s)*n[i]+(l-s)/(c-s)*r[i],p=(s-l)/(s-0)*a+(l-0)/(s-0)*d,m=(c-l)/(c-o)*d+(l-o)/(c-o)*f;u[i]=(s-l)/(s-o)*p+(l-o)/(s-o)*m}return u}var _d={terrainRadius:720,farRadius:4600,playRadius:430},vd={center:[0,0],radius:26},yd={center:[0,-14],halfX:4.2,halfZ:2.2,height:.7},bd={center:[34,22],radius:1.75,height:.85},xd=[{x:34,z:16.6,yaw:0,length:3.2,width:1,height:.62},{x:40.6,z:23.2,yaw:Math.PI/2,length:2.8,width:.9,height:.6},{x:27.4,z:23.6,yaw:Math.PI/2,length:2.8,width:.9,height:.6}],Sd=[{x:76,z:96,halfX:20,halfZ:14,yaw:.08},{x:122,z:92,halfX:18,halfZ:15,yaw:.05},{x:80,z:133,halfX:17,halfZ:13,yaw:.1},{x:125,z:132,halfX:15,halfZ:12,yaw:.04}],Cd={center:[103,162],radius:8.5},wd={center:[100,118],radius:85},Td={center:[-38,108],radius:9,gapAngle:-Math.PI/2},Ed={center:[168,46],radius:55},Dd=[{x:-44,z:-8,halfX:6.5,halfZ:5,height:7.5,yaw:.05,style:1},{x:-60,z:24,halfX:7,halfZ:5.5,height:8,yaw:-.12,style:2},{x:-31,z:40,halfX:5,halfZ:4.5,height:6.5,yaw:.2,style:0},{x:-68,z:-32,halfX:5.5,halfZ:6,height:7,yaw:-.05,style:0},{x:20,z:-44,halfX:6,halfZ:4.5,height:7,yaw:.1,style:1},{x:-14,z:-50,halfX:5,halfZ:5,height:6,yaw:-.08,style:0},{x:62,z:-28,halfX:6.5,halfZ:5,height:8,yaw:.15,style:2},{x:72,z:2,halfX:4.5,halfZ:4.5,height:6,yaw:-.2,style:0},{x:-84,z:62,halfX:6,halfZ:5,height:7,yaw:.3,style:1},{x:-44,z:70,halfX:6,halfZ:5,height:6.5,yaw:-.1,style:2}],Od=[[[0,0],[20,10],[34,22]],[[34,22],[50,50],[70,80],[100,112],[103,152]],[[0,0],[-18,-40],[-28,-80],[-36,-118]],[[0,0],[60,-18],[110,-38],[140,-56]],[[0,0],[-60,22],[-110,46],[-152,60]],[[-4,20],[-6,50],[-4,100],[-10,160],[-20,230],[-32,320],[-44,420]],[[-4,30],[-20,66],[-34,100]],[[34,22],[80,20],[130,32],[165,45]]],kd=Math.PI/180,Ad={w:6,d:7,h:4.4},jd={w:5,d:5.6,h:3.7},Md=[{id:`north`,center:[-40,-178],radius:66,height:62,squash:[1.35,.9],rot:.06,lobes:[[2,.07,.6],[3,.06,2],[5,.035,1.1],[7,.02,.3]],seed:11,tier:`near`,facades:[{angle:60*kd,width:7,height:10,level:0,door:{w:1.6,h:2.9},style:1},{angle:70*kd,width:8,height:11,level:0,door:{w:1.8,h:3.1},style:0},{angle:78*kd,width:5.5,height:8,level:13,door:{w:1.4,h:2.6},style:1},{angle:87*kd,width:10,height:15,level:0,door:{w:2.1,h:3.6},style:2,room:Ad},{angle:97*kd,width:6,height:8,level:12,door:{w:1.5,h:2.6},style:0},{angle:103*kd,width:8,height:11,level:0,door:{w:1.8,h:3.1},style:0,room:jd},{angle:112*kd,width:6,height:8.5,level:12,door:{w:1.4,h:2.5},style:1},{angle:118*kd,width:7.5,height:11,level:0,door:{w:1.7,h:3},style:2},{angle:128*kd,width:6.5,height:9,level:0,door:{w:1.5,h:2.8},style:1}]},{id:`east`,center:[178,-58],radius:44,height:48,squash:[.92,1.3],rot:-.1,lobes:[[2,.06,1.4],[3,.07,.2],[6,.03,2.2]],seed:23,tier:`near`,facades:[{angle:156*kd,width:7,height:10,level:0,door:{w:1.6,h:2.9},style:0},{angle:167*kd,width:6,height:8.5,level:14.5,door:{w:1.4,h:2.6},style:1},{angle:178*kd,width:9,height:14,level:0,door:{w:1.9,h:3.3},style:2,room:jd},{angle:190*kd,width:6.5,height:9,level:14.5,door:{w:1.5,h:2.7},style:0},{angle:200*kd,width:7,height:10,level:0,door:{w:1.6,h:2.9},style:1}]},{id:`west`,center:[-196,64],radius:40,height:40,squash:[1,1.15],rot:.3,lobes:[[2,.05,.4],[3,.08,1.7],[5,.03,.9]],seed:37,tier:`near`,facades:[{angle:-20*kd,width:6.5,height:9,level:0,door:{w:1.5,h:2.8},style:1},{angle:-5*kd,width:8,height:12,level:0,door:{w:1.8,h:3.1},style:0,room:jd},{angle:10*kd,width:7,height:10,level:0,door:{w:1.6,h:2.9},style:2}]},{id:`r1`,center:[96,-170],radius:20,height:34,squash:[1,.85],rot:.4,lobes:[[2,.1,.3],[3,.08,1.2]],seed:41,tier:`near`,facades:[]},{id:`r2`,center:[-138,-58],radius:12,height:21,squash:[1.2,.9],rot:-.3,lobes:[[3,.12,.8]],seed:43,tier:`near`,facades:[]},{id:`r3`,center:[252,118],radius:25,height:38,squash:[.9,1.1],rot:.9,lobes:[[2,.09,2.1],[4,.05,.5]],seed:47,tier:`near`,facades:[]},{id:`r4`,center:[-128,226],radius:21,height:30,squash:[1.25,.9],rot:.2,lobes:[[3,.1,.1],[5,.04,1.3]],seed:53,tier:`near`,facades:[]},{id:`r5`,center:[64,268],radius:15,height:22,squash:[1,1],rot:0,lobes:[[2,.12,1],[3,.06,2.3]],seed:59,tier:`near`,facades:[]},{id:`r6`,center:[302,-208],radius:32,height:52,squash:[1.2,.9],rot:-.5,lobes:[[2,.08,.6],[3,.07,1.9]],seed:61,tier:`near`,facades:[]},{id:`r7`,center:[-308,-128],radius:36,height:56,squash:[1,1.2],rot:.7,lobes:[[3,.09,.4],[4,.05,2]],seed:67,tier:`near`,facades:[]},{id:`r8`,center:[-286,252],radius:28,height:42,squash:[1.15,1],rot:-.2,lobes:[[2,.1,1.5],[5,.04,.2]],seed:71,tier:`near`,facades:[]},{id:`r9`,center:[338,52],radius:21,height:30,squash:[.9,1.2],rot:.1,lobes:[[3,.1,2.6]],seed:73,tier:`near`,facades:[]},{id:`r10`,center:[196,206],radius:11,height:15,squash:[1.3,.8],rot:.5,lobes:[[2,.12,.7]],seed:79,tier:`near`,facades:[]},{id:`f1`,center:[-540,-430],radius:95,height:115,squash:[1.3,.9],rot:.3,lobes:[[2,.08,.2],[3,.07,1.4],[6,.03,.8]],seed:101,tier:`far`,facades:[]},{id:`f2`,center:[70,-660],radius:115,height:125,squash:[1.5,.8],rot:-.1,lobes:[[2,.07,1.1],[4,.06,.4]],seed:103,tier:`far`,facades:[]},{id:`f3`,center:[580,-310],radius:85,height:98,squash:[1,1.2],rot:.6,lobes:[[3,.09,.9],[5,.04,2]],seed:107,tier:`far`,facades:[]},{id:`f4`,center:[640,270],radius:90,height:92,squash:[1.1,1.3],rot:-.4,lobes:[[2,.1,.5],[3,.05,1.6]],seed:109,tier:`far`,facades:[]},{id:`f5`,center:[190,640],radius:100,height:82,squash:[1.4,.85],rot:.15,lobes:[[3,.08,2.4],[4,.05,1]],seed:113,tier:`far`,facades:[]},{id:`f6`,center:[-430,540],radius:105,height:104,squash:[1.2,1],rot:-.6,lobes:[[2,.09,1.8],[5,.04,.6]],seed:127,tier:`far`,facades:[]},{id:`f7`,center:[-670,70],radius:85,height:88,squash:[.9,1.3],rot:.2,lobes:[[3,.1,.3]],seed:131,tier:`far`,facades:[]}],Nd=new hd([[-6,-3],[4,-7],[16,-6],[26,-1],[32,6],[34,10.5],[34,14.1],[35.7,14],[37.7,12.6],[39.6,10.4],[43,8.2],[52,8.5],[70,13],[92,20],[116,28],[140,36],[160,43],[166,46.5],[172,47.5]],24),Pd={square:Nd.marks[0],trough:Nd.marks[6],pasture:Nd.marks[16],attack:Nd.marks[18]},Fd=new hd([[-4,20],[-6,50],[-4,100],[-10,160],[-20,230],[-32,320],[-44,420],[-58,520]],16),Id={start:[214,84],near:[186,58]},Ld={sunElevation:28,sunAzimuth:105,haze:.18,dread:0,quake:0,blast:0,ruin:0,life:1,crowd:0,parties:0,camel:0,camelPath:0,camelDrink:0,camelGraze:0,camelFall:0,waterDay:0,plot:0,exodus:0,warningDay:0,dust:0},Rd=Pd.trough,zd=Pd.pasture,Bd=Pd.attack;function J(e,t,n,r,i=[]){return{at:e,dur:t,kind:n,key:r,refs:i}}var Vd={...Ld,sunElevation:44,sunAzimuth:140},Hd={...Vd,crowd:1,sunElevation:40,sunAzimuth:200},Ud={...Hd,parties:1,sunElevation:27,sunAzimuth:240},Wd={...Ud,camel:1,camelPath:22,crowd:.55,parties:.35,sunElevation:19,sunAzimuth:250},Gd={...Wd,crowd:0,parties:0,camelPath:zd,camelGraze:1,waterDay:-1,sunElevation:24,sunAzimuth:470},Kd={...Gd,camel:0,camelPath:Bd,camelGraze:1,camelFall:1,waterDay:0,plot:1,haze:.3,sunElevation:38,sunAzimuth:520},qd={...Kd,warningDay:3,life:.85,dread:.45,haze:.2,sunElevation:-14,sunAzimuth:1470},Jd={...qd,exodus:1,dread:.3,blast:1,quake:0,ruin:1,life:0,dust:.75,haze:.45,sunElevation:5,sunAzimuth:1515},Yd={...Jd,dread:0,dust:.15,haze:.22,sunElevation:26,sunAzimuth:1560},Xd=[{id:`settlement`,duration:60,env:[{t:0,...Ld},{t:1,sunElevation:44,sunAzimuth:140}],camera:[{t:0,pos:[190,75,270],look:[0,10,-60]},{t:.25,pos:[112,22,150],look:[40,6,40]},{t:.5,pos:[64,12,44],look:[0,4,-10]},{t:.76,pos:[-8,8.5,-40],look:[-38,12,-126]},{t:1,pos:[-33,3.6,-100],look:[-37,6,-127]}],cues:[J(2,8,`reconstruction`,`s1`),J(11,7,`quran`,`s2`,[`7:74`]),J(19,6,`quran`,`s3`,[`26:147`]),J(26,7,`quran`,`s4`,[`26:148`]),J(34,6,`quran`,`s5`,[`89:9`]),J(41,8,`quran`,`s6`,[`15:82`]),J(50,9,`interpretation`,`s7`,[`15:80`])],refs:[`7:74`,`15:82`,`26:146`,`26:147`,`26:148`,`26:149`,`89:9`],reading:[{surah:7,from:74,to:74},{surah:26,from:141,to:149},{surah:15,from:80,to:84},{surah:89,from:9,to:9}],spawn:{x:22,z:40,yaw:.32},focus:[`dwellings`,`castles`,`gardens`,`rocks`,`room`,`well`]},{id:`message`,duration:62,env:[{t:0,...Vd},{t:.12,crowd:0},{t:.45,crowd:1},{t:1,sunElevation:40,sunAzimuth:200}],camera:[{t:0,pos:[-33,3.6,-100],look:[-37,6,-127]},{t:.22,pos:[-12,14,-58],look:[0,2,-10]},{t:.5,pos:[22,6,18],look:[0,1.5,-8]},{t:.78,pos:[-18,4.5,6],look:[0,1.5,-10]},{t:1,pos:[0,3.2,14],look:[0,2,-14]}],cues:[J(2,9,`quran`,`m1`,[`7:73`]),J(12,9,`quran`,`m2`,[`11:61`]),J(22,7,`quran`,`m3`,[`26:146`]),J(30,7,`quran`,`m4`,[`26:149`]),J(38,7,`quran`,`m5`,[`26:145`]),J(46,7,`quran`,`m6`,[`7:74`]),J(54,7,`reconstruction`,`m7`)],refs:[`7:73`,`11:61`,`26:142`,`26:143`,`26:144`,`26:145`,`26:146`,`26:149`,`27:45`],reading:[{surah:7,from:73,to:74},{surah:11,from:61,to:61},{surah:26,from:141,to:152},{surah:27,from:45,to:46}],spawn:{x:8,z:24,yaw:0},focus:[`square`,`people`,`dwellings`]},{id:`response`,duration:60,env:[{t:0,...Hd},{t:.12,parties:0},{t:.38,parties:1},{t:1,sunElevation:27,sunAzimuth:240}],camera:[{t:0,pos:[0,3.2,14],look:[0,2,-14]},{t:.35,pos:[0,10,24],look:[0,1,-3]},{t:.7,pos:[-15,3,-2],look:[8,1.6,-3]},{t:1,pos:[16,3.5,-16],look:[-6,1.6,0]}],cues:[J(2,7,`summary`,`r1`,[`27:45`]),J(10,11,`quran`,`r2`,[`7:75`]),J(22,6,`quran`,`r3`,[`7:76`]),J(29,8,`quran`,`r4`,[`11:62`]),J(38,6,`quran`,`r5`,[`54:24`]),J(45,6,`quran`,`r6`,[`26:154`]),J(52,7,`reconstruction`,`r7`)],refs:[`7:75`,`7:76`,`11:62`,`26:153`,`26:154`,`27:45`,`27:47`,`54:23`,`54:24`,`54:25`],reading:[{surah:7,from:75,to:76},{surah:11,from:62,to:63},{surah:26,from:153,to:154},{surah:27,from:45,to:47},{surah:54,from:23,to:26}],spawn:{x:12,z:12,yaw:.6},focus:[`people`,`square`]},{id:`sign`,duration:60,env:[{t:0,...Ud},{t:.1,camel:0},{t:.2,camel:1},{t:.22,parties:1},{t:.34,parties:.35},{t:.7,camelPath:0},{t:.78,camelPath:3},{t:.85,crowd:1},{t:.92,camelPath:16},{t:1,camelPath:22,crowd:.55,sunElevation:19,sunAzimuth:250}],camera:[{t:0,pos:[16,3.5,-16],look:[-6,1.6,0]},{t:.22,pos:[14,2.6,10],look:[-6,1.8,-3]},{t:.42,pos:[5.5,2.1,6.5],space:`camel`,look:[0,1.7,.6]},{t:.6,pos:[7.5,1.8,.5],space:`camel`,look:[0,1.6,.3]},{t:.78,pos:[5.5,2.4,-6],space:`camel`,look:[0,1.6,1]},{t:1,pos:[-6,4.5,-10],space:`camel`,look:[0,1.5,3]}],cues:[J(2,9,`reconstruction`,`n1`),J(12,10,`quran`,`n2`,[`7:73`]),J(23,8,`quran`,`n3`,[`54:27`]),J(32,8,`interpretation`,`n4`,[`7:73`]),J(41,7,`quran`,`n5`,[`11:64`]),J(50,8,`reconstruction`,`n6`)],refs:[`7:73`,`11:64`,`54:27`,`26:154`,`26:155`],reading:[{surah:7,from:73,to:73},{surah:11,from:64,to:64},{surah:26,from:154,to:156},{surah:54,from:27,to:28},{surah:91,from:13,to:13}],spawn:{x:6,z:10,yaw:.75},focus:[`she-camel`,`square`,`people`]},{id:`water`,duration:80,env:[{t:0,...Wd},{t:.04,camelPath:24},{t:.08,crowd:0,parties:0,waterDay:0},{t:.14,waterDay:1},{t:.22,camelPath:46},{t:.3,camelPath:Rd,camelDrink:0,sunElevation:12,sunAzimuth:262},{t:.34,camelDrink:1},{t:.5,camelDrink:1,sunElevation:-2,sunAzimuth:285},{t:.54,camelDrink:0,camel:1},{t:.55,waterDay:1},{t:.58,camel:0,camelPath:Rd,sunElevation:-12,sunAzimuth:320},{t:.66,camelPath:zd,sunElevation:-10,sunAzimuth:400},{t:.68,camel:0},{t:.7,waterDay:-1},{t:.74,camel:1,camelGraze:0,sunElevation:3,sunAzimuth:430},{t:.8,camelGraze:1},{t:1,sunElevation:24,sunAzimuth:470}],camera:[{t:0,pos:[-6,4.5,-10],space:`camel`,look:[0,1.5,3]},{t:.14,pos:[5,2.6,-6],space:`camel`,look:[0,1.3,4]},{t:.32,pos:[39.5,2.1,21],look:[34,.9,15.6]},{t:.44,pos:[60,6.5,40],look:[34,1,18]},{t:.56,pos:[20,7,42],look:[34,9,0]},{t:.68,pos:[62,14,62],look:[34,1,22]},{t:.77,pos:[113,17.5,59],look:[111,0,1]},{t:.86,pos:[150,3.8,57],look:[161,1.2,44]},{t:1,pos:[148,3.4,52],look:[161.5,1,44]}],cues:[J(2,9,`quran`,`w1`,[`26:155`]),J(12,8,`quran`,`w2`,[`54:28`]),J(21,7,`quran`,`w3`,[`91:13`]),J(29,8,`quran`,`w4`,[`26:156`]),J(38,10,`interpretation`,`w5`,[`26:155`]),J(49,9,`reconstruction`,`w6`),J(59,10,`interpretation`,`w7`,[`26:155`]),J(70,8,`quran`,`w8`,[`7:73`])],refs:[`26:155`,`26:156`,`54:28`,`91:13`,`7:73`],reading:[{surah:26,from:155,to:156},{surah:54,from:27,to:28},{surah:91,from:11,to:13}],spawn:{x:44,z:30,yaw:.62},focus:[`well`,`she-camel`,`people`,`gardens`]},{id:`attack`,duration:62,sensitive:!0,env:[{t:0,...Gd},{t:.05,plot:0},{t:.08,camelGraze:1},{t:.12,camelGraze:0},{t:.1,camelPath:zd},{t:.3,camelPath:Bd},{t:.2,waterDay:-1},{t:.32,camelGraze:0},{t:.38,camelGraze:1},{t:.4,waterDay:0},{t:.5,plot:.55},{t:.56,camelFall:0},{t:.62,plot:.62},{t:.78,camelFall:1},{t:.84,camel:1},{t:.9,plot:.95},{t:.98,camel:0},{t:1,plot:1,haze:.3,sunElevation:38,sunAzimuth:520}],camera:[{t:0,pos:[148,3.4,52],look:[161.5,1,44]},{t:.22,pos:[141,7,22],look:[176,1.5,55],fov:45},{t:.5,pos:[145,8,16],look:[175,1.3,50],fov:40},{t:.8,pos:[143,9.5,13],look:[174,1,48],fov:40},{t:1,pos:[133,16,6],look:[168,2,45]}],cameraGentle:[{t:0,pos:[148,3.4,52],look:[161.5,1,44]},{t:.22,pos:[141,7,22],look:[176,1.5,55],fov:45},{t:.38,pos:[140,8,18],look:[250,60,-110]},{t:.9,pos:[136,11,12],look:[270,75,-130]},{t:1,pos:[133,16,6],look:[168,2,45]}],cues:[J(2,9,`reconstruction`,`a1`),J(12,7,`quran`,`a2`,[`27:48`]),J(20,5,`quran`,`a3`,[`91:12`]),J(26,7,`quran`,`a4`,[`54:29`]),J(34,8,`quran`,`a5`,[`7:77`]),J(43,6,`quran`,`a6`,[`26:157`]),J(50,10,`interpretation`,`a7`,[`27:48`])],refs:[`7:77`,`11:65`,`26:157`,`27:48`,`54:29`,`91:12`,`91:14`],reading:[{surah:7,from:77,to:77},{surah:11,from:65,to:65},{surah:26,from:157,to:157},{surah:27,from:48,to:48},{surah:54,from:29,to:29},{surah:91,from:11,to:14}],spawn:{x:146,z:22,yaw:-2.4},focus:[`pasture`,`she-camel`,`people`]},{id:`warning`,duration:72,env:[{t:0,...Kd},{t:.04,warningDay:1},{t:.12,sunElevation:-2,sunAzimuth:645},{t:.2,sunElevation:-14,sunAzimuth:720},{t:.26,warningDay:1},{t:.28,sunElevation:2,sunAzimuth:795},{t:.3,warningDay:2},{t:.38,sunElevation:55,sunAzimuth:900},{t:.48,sunElevation:-2,sunAzimuth:1005},{t:.56,sunElevation:-14,sunAzimuth:1080},{t:.62,warningDay:2},{t:.64,sunElevation:2,sunAzimuth:1155},{t:.66,warningDay:3},{t:.74,sunElevation:55,sunAzimuth:1260},{t:.8,dread:0,life:1},{t:.84,sunElevation:-2,sunAzimuth:1365,haze:.3},{t:.92,sunElevation:-13,sunAzimuth:1440},{t:1,sunElevation:-14,sunAzimuth:1470,dread:.45,life:.85,haze:.2,warningDay:3}],camera:[{t:0,pos:[133,16,6],look:[168,2,45]},{t:.2,pos:[80,45,130],look:[-20,10,-80]},{t:.5,pos:[120,35,60],look:[-30,10,-60]},{t:.8,pos:[60,30,110],look:[-30,12,-110]},{t:1,pos:[40,26,80],look:[-30,10,-110]}],cues:[J(2,9,`quran`,`h1`,[`7:77`]),J(12,9,`quran`,`h2`,[`11:65`]),J(22,6,`quran`,`h3`,[`51:43`]),J(29,10,`summary`,`h4`,[`11:65`]),J(40,9,`quran`,`h5`,[`27:49`]),J(50,7,`quran`,`h6`,[`27:50`]),J(58,9,`reconstruction`,`h7`)],refs:[`7:77`,`11:65`,`27:49`,`27:50`,`51:43`],reading:[{surah:7,from:77,to:77},{surah:11,from:65,to:65},{surah:27,from:49,to:50},{surah:51,from:43,to:43}],spawn:{x:6,z:16,yaw:.15},focus:[`dwellings`,`square`,`castles`]},{id:`punishment`,duration:76,env:[{t:0,...qd},{t:.02,exodus:0},{t:.15,dread:.45},{t:.4,exodus:1},{t:.42,dread:1,sunElevation:-9},{t:.44,blast:0,quake:0,life:.85},{t:.46,dust:0},{t:.47,quake:1,life:0,ruin:0},{t:.6,quake:.8,haze:.6},{t:.62,blast:1,dust:1},{t:.7,ruin:1,sunElevation:-3},{t:.72,quake:0},{t:.8,dread:.55},{t:1,dread:.3,dust:.75,haze:.45,sunElevation:5,sunAzimuth:1515}],camera:[{t:0,pos:[40,26,80],look:[-30,10,-110]},{t:.12,pos:[-1.5,1.8,6],look:[-6,2.4,60]},{t:.32,pos:[-2.5,2.4,18],look:[-7,2.6,90]},{t:.43,pos:[20,6,12],look:[-30,16,-118]},{t:.56,pos:[16,5.5,8],look:[-25,12,-100]},{t:.74,pos:[36,9,26],look:[-15,5,-40]},{t:1,pos:[60,18,60],look:[0,4,-20]}],cues:[J(2,9,`quran`,`p0`,[`11:66`]),J(12,7,`reconstruction`,`p1`),J(20,8,`quran`,`p2`,[`15:83`]),J(32,7,`quran`,`p3`,[`11:67`]),J(40,5,`quran`,`p4`,[`7:78`]),J(46,5,`quran`,`p5`,[`54:31`]),J(52,8,`quran`,`p6`,[`41:17`]),J(61,9,`interpretation`,`p7`,[`11:67`,`7:78`,`41:17`,`69:5`]),J(70,6,`reconstruction`,`p8`)],refs:[`7:78`,`11:66`,`11:67`,`15:83`,`41:17`,`51:44`,`54:31`,`69:5`],reading:[{surah:7,from:78,to:78},{surah:11,from:66,to:67},{surah:15,from:83,to:84},{surah:41,from:17,to:18},{surah:51,from:44,to:45},{surah:54,from:31,to:31},{surah:69,from:4,to:5}],spawn:{x:10,z:30,yaw:.2},focus:[`the-cry`,`deliverance`,`dwellings`,`castles`]},{id:`aftermath`,duration:62,env:[{t:0,...Jd},{t:1,dread:0,dust:.15,haze:.22,sunElevation:26,sunAzimuth:1560}],camera:[{t:0,pos:[60,18,60],look:[0,4,-20]},{t:.28,pos:[-28,3,10],look:[-44,2,-8]},{t:.56,pos:[40,2.5,22.5],look:[34,.6,16]},{t:.84,pos:[-35,2.6,-104],look:[-37,4,-127]},{t:1,pos:[-36.5,2.2,-112],look:[-37,2.4,-127]}],cues:[J(2,7,`quran`,`f1`,[`7:78`]),J(10,6,`quran`,`f2`,[`11:68`]),J(17,8,`quran`,`f3`,[`27:52`]),J(26,7,`quran`,`f4`,[`15:84`]),J(34,10,`quran`,`f5`,[`7:79`]),J(45,8,`quran`,`f6`,[`54:31`]),J(54,7,`reconstruction`,`f7`)],refs:[`7:78`,`7:79`,`11:67`,`11:68`,`15:84`,`27:52`,`54:31`],reading:[{surah:7,from:78,to:79},{surah:11,from:67,to:68},{surah:15,from:83,to:84},{surah:27,from:51,to:53},{surah:54,from:31,to:31}],spawn:{x:-20,z:8,yaw:1.04},focus:[`ruins`,`well`,`dwellings`,`room`,`fold`]},{id:`review`,duration:56,env:[{t:0,...Yd},{t:1,dust:.08,haze:.18,sunElevation:14,sunAzimuth:1700}],camera:[{t:0,pos:[-36.5,2.2,-112],look:[-37,2.4,-127]},{t:.35,pos:[60,60,120],look:[0,0,-50]},{t:.7,pos:[240,90,40],look:[0,10,-40]},{t:1,pos:[210,120,270],look:[0,0,-40]}],cues:[J(2,8,`quran`,`v1`,[`26:158`]),J(11,8,`quran`,`v2`,[`27:52`]),J(20,6,`quran`,`v3`,[`27:53`]),J(27,8,`quran`,`v4`,[`91:14`]),J(36,5,`quran`,`v5`,[`91:15`]),J(42,6,`quran`,`v6`,[`26:159`]),J(49,6,`interpretation`,`v7`)],refs:[`26:158`,`26:159`,`27:52`,`27:53`,`91:14`,`91:15`],reading:[{surah:26,from:158,to:159},{surah:27,from:52,to:53},{surah:91,from:11,to:15}],spawn:{x:30,z:40,yaw:.4},focus:[`ruins`,`dwellings`,`deliverance`,`the-cry`]}],Zd=Xd.findIndex(e=>e.id===`attack`),Qd=`يرى كثير من علماء المسلمين أن «الحِجر» المذكور في (الحجر: ٨٠) هو منطقة الحِجر (وتُعرف أيضًا بهِجرا) في شمال غرب جزيرة العرب، وفي رواية في صحيح البخاري (رقم ٣٣٧٩) يُسمّى الحِجر «أرض ثمود». ولا يقدّم القرآن خريطة. أما المقابر الضخمة الظاهرة هناك اليوم فقد نحتها الأنباط في نحو القرون الأولى قبل الميلاد وبعده، ويناقش المؤرخون صلتها بثمود المذكورين في القرآن. والوادي المعروض هنا متخيَّل.`,$d=`في رواية في صحيح البخاري (رقم ٣٣٧٩) أن أصحاب النبي محمد ﷺ لما نزلوا الحِجر أمرهم أن يُهريقوا الماء الذي استقوه منها، وألّا يستقوا إلا من البئر التي كانت تشرب منها الناقة.`,ef=`فهم كثير من المفسرين «اليوم المعلوم» على أنه أيام متناوبة: يوم لها، ويوم للقوم ومواشيهم. ولا تذكر الآيات جدولًا أكثر من ذلك.`,tf=`تسمّي الآيات ما أخذ ثمود: الصيحة (هود: ٦٧؛ القمر: ٣١)، والرجفة (الأعراف: ٧٨)، والصاعقة (فصلت: ١٧؛ الذاريات: ٤٤)، والطاغية (الحاقة: ٥، وفسّرها التفسير الميسر بالصيحة العظيمة التي جاوزت الحد في شدتها). ويرى المفسرون عادةً أنها حدث واحد وُصف من جوانب مختلفة.`,nf=`هذا التسلسل — الإظلام، والوميض، والصوت، والاهتزاز، والحجارة المتساقطة، والغبار — إعادة بناء سينمائية. ولا يصف القرآن كيفيته المادية، ولا يُعرض فيه أي إنسان أو جثة.`,rf=`في رواية في صحيح البخاري (رقم ٣٣٨٠) أن النبي محمدًا ﷺ لما مرّ بالحِجر نهى أصحابه أن يدخلوا مساكن الذين ظلموا أنفسهم إلا باكين، خشية أن يصيبهم مثل ما أصابهم.`,af={sourceKinds:{quran:{label:`قرآن`,description:`نصّ من الآية المشار إليها كما هو في المصحف.`},summary:{label:`خلاصة قرآنية`,description:`خلاصة واضحة لما تذكره الآيات المشار إليها.`},interpretation:{label:`تفسير`,description:`رأي للمفسرين أو رواية من كتب الحديث، منسوبان إلى قائلهما أو مصدرهما؛ ولم يرد في القرآن نفسه.`},reconstruction:{label:`إعادة بناء`,description:`اختيار فني صُنع لهذه المحاكاة، وليس سجلًا تاريخيًا.`}},chapters:{settlement:{title:`مساكن ثمود`,subtitle:`بيوت منحوتة في الجبال`,cues:{s1:`هذا الوادي ومساكنه المنحوتة وبيوته وأهله إعادة بناء فنية. ولا يذكر القرآن اسم الموضع ولا مكانه، ولا يصف تخطيط البلدة.`,s2:`تَتَّخِذُونَ مِنْ سُهُولِهَا قُصُورًا وَتَنْحِتُونَ الْجِبَالَ بُيُوتًا`,s3:`فِي جَنَّاتٍ وَعُيُونٍ`,s4:`وَزُرُوعٍ وَنَخْلٍ طَلْعُهَا هَضِيمٌ`,s5:`وَثَمُودَ الَّذِينَ جَابُوا الصَّخْرَ بِالْوَادِ`,s6:`وَكَانُوا يَنْحِتُونَ مِنَ الْجِبَالِ بُيُوتًا آمِنِينَ`,s7:Qd}},message:{title:`دعوة صالح`,subtitle:`دعوة إلى عبادة الله وحده`,cues:{m1:`وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَالِحًا ۗ قَالَ يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُمْ مِنْ إِلَٰهٍ غَيْرُهُ`,m2:`هُوَ أَنْشَأَكُمْ مِنَ الْأَرْضِ وَاسْتَعْمَرَكُمْ فِيهَا فَاسْتَغْفِرُوهُ ثُمَّ تُوبُوا إِلَيْهِ ۚ إِنَّ رَبِّي قَرِيبٌ مُجِيبٌ`,m3:`أَتُتْرَكُونَ فِي مَا هَاهُنَا آمِنِينَ`,m4:`وَتَنْحِتُونَ مِنَ الْجِبَالِ بُيُوتًا فَارِهِينَ`,m5:`وَمَا أَسْأَلُكُمْ عَلَيْهِ مِنْ أَجْرٍ ۖ إِنْ أَجْرِيَ إِلَّا عَلَىٰ رَبِّ الْعَالَمِينَ`,m6:`فَاذْكُرُوا آلَاءَ اللَّهِ وَلَا تَعْثَوْا فِي الْأَرْضِ مُفْسِدِينَ`,m7:`احترامًا للنبي صالح عليه السلام، لا يُصوَّر. ولا تظهر أقواله إلا بنص الآيات مع مواضعها. والاجتماع في الساحة تصوير فني.`}},response:{title:`استجابة القوم`,subtitle:`فريقان يختصمون`,cues:{r1:`بعد أن دعاهم صالح عليه السلام إلى عبادة الله، صار قومه فريقين يختصمون.`,r2:`قَالَ الْمَلَأُ الَّذِينَ اسْتَكْبَرُوا مِنْ قَوْمِهِ لِلَّذِينَ اسْتُضْعِفُوا لِمَنْ آمَنَ مِنْهُمْ أَتَعْلَمُونَ أَنَّ صَالِحًا مُرْسَلٌ مِنْ رَبِّهِ ۚ قَالُوا إِنَّا بِمَا أُرْسِلَ بِهِ مُؤْمِنُونَ`,r3:`قَالَ الَّذِينَ اسْتَكْبَرُوا إِنَّا بِالَّذِي آمَنْتُمْ بِهِ كَافِرُونَ`,r4:`أَتَنْهَانَا أَنْ نَعْبُدَ مَا يَعْبُدُ آبَاؤُنَا وَإِنَّنَا لَفِي شَكٍّ مِمَّا تَدْعُونَا إِلَيْهِ مُرِيبٍ`,r5:`أَبَشَرًا مِنَّا وَاحِدًا نَتَّبِعُهُ`,r6:`مَا أَنْتَ إِلَّا بَشَرٌ مِثْلُنَا فَأْتِ بِآيَةٍ إِنْ كُنْتَ مِنَ الصَّادِقِينَ`,r7:`لا يظهر الفريقان إلا ظلالًا بلا وجوه. ولا يُعيَّن أي فرد، ولا يُنسب إلى أحد كلام غير ما في الآيات.`}},sign:{title:`الناقة آية`,subtitle:`﴿هَٰذِهِ نَاقَةُ اللَّهِ لَكُمْ آيَةً﴾`,cues:{n1:`يسمّيها القرآن «ناقة الله» وآيةً، لكنه لا يذكر من أين جاءت. والقصص التي تقول إنها خرجت من صخرة ليست في القرآن ولا تُعرض هنا: فهي حاضرة بين القوم فحسب.`,n2:`هَٰذِهِ نَاقَةُ اللَّهِ لَكُمْ آيَةً ۖ فَذَرُوهَا تَأْكُلْ فِي أَرْضِ اللَّهِ ۖ وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابٌ أَلِيمٌ`,n3:`إِنَّا مُرْسِلُو النَّاقَةِ فِتْنَةً لَهُمْ فَارْتَقِبْهُمْ وَاصْطَبِرْ`,n4:`كلمة «آية» تعني العلامة — أي شيئًا يدل على ما وراءه، وهي اللفظة نفسها في هذا الموضع وفي غيره. وفي (الشعراء: ١٥٤–١٥٥) طلب القوم آية، فكانت الناقة هي الجواب.`,n5:`وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابٌ قَرِيبٌ`,n6:`حجمها ولونها وسلالتها اختيارات فنية — لا يصفها القرآن. وتُعرض ناقة من الإبل العربية ذات السنام الواحد.`}},water:{title:`قسمة الماء`,subtitle:`يومها عند البئر، ويومهم`,cues:{w1:`هَٰذِهِ نَاقَةٌ لَهَا شِرْبٌ وَلَكُمْ شِرْبُ يَوْمٍ مَعْلُومٍ`,w2:`وَنَبِّئْهُمْ أَنَّ الْمَاءَ قِسْمَةٌ بَيْنَهُمْ ۖ كُلُّ شِرْبٍ مُحْتَضَرٌ`,w3:`فَقَالَ لَهُمْ رَسُولُ اللَّهِ نَاقَةَ اللَّهِ وَسُقْيَاهَا`,w4:`وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابُ يَوْمٍ عَظِيمٍ`,w5:ef,w6:`البئر وأحواضها واليومان المعروضان هنا — يومها ثم يوم القوم — تصوير فني للقسمة التي تذكرها الآيات. والآيات تتحدث عن الشِّرب، أي نصيب من الماء، ولا تذكر البئر.`,w7:$d,w8:`فَذَرُوهَا تَأْكُلْ فِي أَرْضِ اللَّهِ`}},attack:{title:`عقر الناقة`,subtitle:`﴿وَعَتَوْا عَنْ أَمْرِ رَبِّهِمْ﴾`,cues:{a1:`ما يلي يُعرض من بعيد ودون تفاصيل. ويمكنك أن تختار في الإعدادات ألّا تشاهده؛ وتُعرض الآيات في الحالين.`,a2:`وَكَانَ فِي الْمَدِينَةِ تِسْعَةُ رَهْطٍ يُفْسِدُونَ فِي الْأَرْضِ وَلَا يُصْلِحُونَ`,a3:`إِذِ انْبَعَثَ أَشْقَاهَا`,a4:`فَنَادَوْا صَاحِبَهُمْ فَتَعَاطَىٰ فَعَقَرَ`,a5:`فَعَقَرُوا النَّاقَةَ وَعَتَوْا عَنْ أَمْرِ رَبِّهِمْ`,a6:`فَعَقَرُوهَا فَأَصْبَحُوا نَادِمِينَ`,a7:`رأى كثير من المفسرين أن التسعة رهط المذكورين في (النمل: ٤٨) كانوا وراء عقر الناقة. أما الآيات نفسها فتذكر التسعة في سياق وصف مكيدة دبّروها لصالح عليه السلام وأهله (النمل: ٤٨–٥٠).`}},warning:{title:`ثلاثة أيام`,subtitle:`﴿ذَٰلِكَ وَعْدٌ غَيْرُ مَكْذُوبٍ﴾`,cues:{h1:`وَقَالُوا يَا صَالِحُ ائْتِنَا بِمَا تَعِدُنَا إِنْ كُنْتَ مِنَ الْمُرْسَلِينَ`,h2:`تَمَتَّعُوا فِي دَارِكُمْ ثَلَاثَةَ أَيَّامٍ ۖ ذَٰلِكَ وَعْدٌ غَيْرُ مَكْذُوبٍ`,h3:`تَمَتَّعُوا حَتَّىٰ حِينٍ`,h4:`تذكر الآيات أنهم أُمهلوا ثلاثة أيام. ولا يُضاف هنا شيء عمّا جرى في كل يوم منها: وإنما تدل السماء وحدها على تعاقب الأيام والليالي.`,h5:`تَقَاسَمُوا بِاللَّهِ لَنُبَيِّتَنَّهُ وَأَهْلَهُ`,h6:`وَمَكَرُوا مَكْرًا وَمَكَرْنَا مَكْرًا وَهُمْ لَا يَشْعُرُونَ`,h7:`سرعة تعاقب الأيام، والنجوم، والظلمة المتزايدة تصوير فني للمهلة.`}},punishment:{title:`العذاب`,subtitle:`﴿فَأَخَذَتْهُمُ الصَّيْحَةُ مُصْبِحِينَ﴾`,cues:{p0:`فَلَمَّا جَاءَ أَمْرُنَا نَجَّيْنَا صَالِحًا وَالَّذِينَ آمَنُوا مَعَهُ بِرَحْمَةٍ مِنَّا وَمِنْ خِزْيِ يَوْمِئِذٍ`,p1:`لا يذكر القرآن كيف نجا المؤمنون. وهنا تغادر جماعة صغيرة من الأشخاص بلا وجوه الوادي قبل الفجر. ولا يُصوَّر النبي صالح عليه السلام.`,p2:`فَأَخَذَتْهُمُ الصَّيْحَةُ مُصْبِحِينَ`,p3:`وَأَخَذَ الَّذِينَ ظَلَمُوا الصَّيْحَةُ`,p4:`فَأَخَذَتْهُمُ الرَّجْفَةُ`,p5:`إِنَّا أَرْسَلْنَا عَلَيْهِمْ صَيْحَةً وَاحِدَةً`,p6:`فَأَخَذَتْهُمْ صَاعِقَةُ الْعَذَابِ الْهُونِ بِمَا كَانُوا يَكْسِبُونَ`,p7:tf,p8:nf}},aftermath:{title:`مساكن خاوية`,subtitle:`﴿كَأَنْ لَمْ يَغْنَوْا فِيهَا﴾`,cues:{f1:`فَأَصْبَحُوا فِي دَارِهِمْ جَاثِمِينَ`,f2:`كَأَنْ لَمْ يَغْنَوْا فِيهَا`,f3:`فَتِلْكَ بُيُوتُهُمْ خَاوِيَةً بِمَا ظَلَمُوا`,f4:`فَمَا أَغْنَىٰ عَنْهُمْ مَا كَانُوا يَكْسِبُونَ`,f5:`فَتَوَلَّىٰ عَنْهُمْ وَقَالَ يَا قَوْمِ لَقَدْ أَبْلَغْتُكُمْ رِسَالَةَ رَبِّي وَنَصَحْتُ لَكُمْ وَلَٰكِنْ لَا تُحِبُّونَ النَّاصِحِينَ`,f6:`فَكَانُوا كَهَشِيمِ الْمُحْتَظِرِ`,f7:`لا يُعرض أي إنسان بعد العذاب. والبيوت المتهدمة والحجارة والغبار تصوير فني.`}},review:{title:`آية`,subtitle:`مراجعة القصة القرآنية`,cues:{v1:`إِنَّ فِي ذَٰلِكَ لَآيَةً ۖ وَمَا كَانَ أَكْثَرُهُمْ مُؤْمِنِينَ`,v2:`إِنَّ فِي ذَٰلِكَ لَآيَةً لِقَوْمٍ يَعْلَمُونَ`,v3:`وَأَنْجَيْنَا الَّذِينَ آمَنُوا وَكَانُوا يَتَّقُونَ`,v4:`فَكَذَّبُوهُ فَعَقَرُوهَا فَدَمْدَمَ عَلَيْهِمْ رَبُّهُمْ بِذَنْبِهِمْ فَسَوَّاهَا`,v5:`وَلَا يَخَافُ عُقْبَاهَا`,v6:`وَإِنَّ رَبَّكَ لَهُوَ الْعَزِيزُ الرَّحِيمُ`,v7:rf}}},objects:{dwellings:{name:`المساكن المنحوتة في الصخر`,sections:{a:`تَتَّخِذُونَ مِنْ سُهُولِهَا قُصُورًا وَتَنْحِتُونَ الْجِبَالَ بُيُوتًا`,b:`وَتَنْحِتُونَ مِنَ الْجِبَالِ بُيُوتًا فَارِهِينَ`,c:`وَكَانُوا يَنْحِتُونَ مِنَ الْجِبَالِ بُيُوتًا آمِنِينَ`,d:Qd,e:`الواجهات المنحوتة — بأطرها وأعمدتها الملتصقة وأفاريزها ونوافذها ودرجها — مصمَّمة لهذه المحاكاة. ولا تحاكي أي أثر حقيقي، وحجمها وعددها متخيَّلان.`}},room:{name:`داخل مسكن منحوت`,sections:{a:`تذكر الآيات أن ثمود نحتوا من الجبال بيوتًا وسكنوها آمنين.`,b:`حجم الغرفة والمصطبة وكوّة السراج والجرار متخيَّلة. ولا تُوقد السُّرُج هنا إلا ليلًا ما دامت المساكن عامرة.`,c:`كَأَنْ لَمْ يَغْنَوْا فِيهَا`}},castles:{name:`البيوت في السهل`,sections:{a:`وَاذْكُرُوا إِذْ جَعَلَكُمْ خُلَفَاءَ مِنْ بَعْدِ عَادٍ وَبَوَّأَكُمْ فِي الْأَرْضِ تَتَّخِذُونَ مِنْ سُهُولِهَا قُصُورًا`,b:`يُذكَّر ثمود بأنهم خلفوا قوم عاد وبُوِّئوا مكانًا في الأرض، يبنون في سهولها وينحتون جبالها.`,c:`هذه البيوت المبنية بالحجر والجص، بأبراجها وأفنيتها المسوَّرة، اختيار فني؛ ولا يصف القرآن هيئتها. وبعد العذاب تُعرض خرابًا.`}},rocks:{name:`الكتل الصخرية الرملية`,sections:{a:`وَثَمُودَ الَّذِينَ جَابُوا الصَّخْرَ بِالْوَادِ`,b:`الكتل الرملية العالية التي ترتفع من سهل رملي مستوحاة من مناظر الصحراء في شمال غرب جزيرة العرب، لكنها لا تحاكي أي موضع حقيقي.`}},gardens:{name:`الجنات والعيون والزروع`,sections:{a:`أَتُتْرَكُونَ فِي مَا هَاهُنَا آمِنِينَ`,b:`فِي جَنَّاتٍ وَعُيُونٍ`,c:`وَزُرُوعٍ وَنَخْلٍ طَلْعُهَا هَضِيمٌ`,d:`العين والنخيل بثمارها المتدلية وحقول الزرع الناشئ مرتَّبة بحرية؛ ولا تصف الآيات ترتيبها.`}},fold:{name:`حظيرة من الحطب اليابس`,sections:{a:`إِنَّا أَرْسَلْنَا عَلَيْهِمْ صَيْحَةً وَاحِدَةً فَكَانُوا كَهَشِيمِ الْمُحْتَظِرِ`,b:`يشرح المفسرون هذا التشبيه («هشيم المحتظر») بالسيقان والأعواد اليابسة المتكسرة التي يخلّفها من يبني حظيرة للماشية — هشّة مَدوسة.`,c:`تُعرض هذه الحظيرة من الأعواد لتوضيح التشبيه الذي في الآية؛ ولا يصفها القرآن بأنها جزء من المساكن.`}},square:{name:`الساحة`,sections:{a:`دعا صالح عليه السلام قومه إلى عبادة الله وحده، وإلى استغفاره، وإلى تقواه، وإلى طاعته.`,b:`فَاسْتَغْفِرُوهُ ثُمَّ تُوبُوا إِلَيْهِ ۚ إِنَّ رَبِّي قَرِيبٌ مُجِيبٌ`,c:`الساحة والمصطبة الصخرية المنخفضة مكانان متخيَّلان. ولا يُصوَّر النبي صالح أبدًا؛ والاجتماع تصوير فني.`}},people:{name:`قوم ثمود`,sections:{a:`انقسم قوم صالح عليه السلام فريقين: الذين آمنوا، والذين ردّوا الرسالة استكبارًا.`,b:`قَالَ الَّذِينَ اسْتَكْبَرُوا إِنَّا بِالَّذِي آمَنْتُمْ بِهِ كَافِرُونَ`,c:`أَبَشَرًا مِنَّا وَاحِدًا نَتَّبِعُهُ`,d:`لا يظهر الناس إلا ظلالًا بعيدة بلا وجوه. وملابسهم وأعدادهم وحركاتهم اختيارات فنية.`}},"she-camel":{name:`الناقة`,sections:{a:`هَٰذِهِ نَاقَةُ اللَّهِ لَكُمْ آيَةً ۖ فَذَرُوهَا تَأْكُلْ فِي أَرْضِ اللَّهِ ۖ وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابٌ أَلِيمٌ`,b:`إِنَّا مُرْسِلُو النَّاقَةِ فِتْنَةً لَهُمْ فَارْتَقِبْهُمْ وَاصْطَبِرْ`,c:`سُمّيت «ناقة الله»، وهي إضافة يشرحها المفسرون بأنها تشريف لها لأنها آيته. أما الروايات عن أصل معجز لها، كخروجها من صخرة، فمصدرها قصص لاحقة لا القرآن، ولا تُعرض هنا.`,d:`هيئتها — ناقة عربية ذات سنام واحد بلون الرمل — وطريقة حركتها اختيارات فنية؛ ولا يصفها القرآن.`}},well:{name:`البئر والأحواض`,sections:{a:`هَٰذِهِ نَاقَةٌ لَهَا شِرْبٌ وَلَكُمْ شِرْبُ يَوْمٍ مَعْلُومٍ`,b:`وَنَبِّئْهُمْ أَنَّ الْمَاءَ قِسْمَةٌ بَيْنَهُمْ ۖ كُلُّ شِرْبٍ مُحْتَضَرٌ`,c:ef,d:$d,e:`البئر وإطارها الخشبي والأحواض الحجرية متخيَّلة. والآيات تتحدث عن الشِّرب، أي نصيب من الماء، ولا تذكر البئر.`}},pasture:{name:`المرعى`,sections:{a:`فَذَرُوهَا تَأْكُلْ فِي أَرْضِ اللَّهِ وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابٌ قَرِيبٌ`,b:`فَنَادَوْا صَاحِبَهُمْ فَتَعَاطَىٰ فَعَقَرَ`,c:`رغم التحذير عقروها، وعتوا عن أمر ربهم.`,d:`لا يذكر القرآن أين وقع ذلك؛ والمرعى متخيَّل. ولا يُعرض المشهد إلا من بعيد ودون تفاصيل.`}},"the-cry":{name:`الصيحة`,sections:{a:`وَأَخَذَ الَّذِينَ ظَلَمُوا الصَّيْحَةُ فَأَصْبَحُوا فِي دِيَارِهِمْ جَاثِمِينَ`,b:`فَأَخَذَتْهُمُ الرَّجْفَةُ فَأَصْبَحُوا فِي دَارِهِمْ جَاثِمِينَ`,c:`فَأَخَذَتْهُمْ صَاعِقَةُ الْعَذَابِ الْهُونِ بِمَا كَانُوا يَكْسِبُونَ`,d:`فَأَمَّا ثَمُودُ فَأُهْلِكُوا بِالطَّاغِيَةِ`,e:tf,f:nf}},ruins:{name:`المساكن الخاوية`,sections:{a:`فَتِلْكَ بُيُوتُهُمْ خَاوِيَةً بِمَا ظَلَمُوا ۗ إِنَّ فِي ذَٰلِكَ لَآيَةً لِقَوْمٍ يَعْلَمُونَ`,b:`كَأَنْ لَمْ يَغْنَوْا فِيهَا ۗ أَلَا إِنَّ ثَمُودَ كَفَرُوا رَبَّهُمْ ۗ أَلَا بُعْدًا لِثَمُودَ`,c:`فَدَمْدَمَ عَلَيْهِمْ رَبُّهُمْ بِذَنْبِهِمْ فَسَوَّاهَا`,d:rf,e:`أيّ المباني سقط، وكيف، اختيار فني؛ وتُعرض المساكن المنحوتة قائمة لكنها خاوية.`}},deliverance:{name:`طريق الخروج من الوادي`,sections:{a:`فَلَمَّا جَاءَ أَمْرُنَا نَجَّيْنَا صَالِحًا وَالَّذِينَ آمَنُوا مَعَهُ بِرَحْمَةٍ مِنَّا وَمِنْ خِزْيِ يَوْمِئِذٍ ۗ إِنَّ رَبَّكَ هُوَ الْقَوِيُّ الْعَزِيزُ`,b:`وَنَجَّيْنَا الَّذِينَ آمَنُوا وَكَانُوا يَتَّقُونَ`,c:`لا يصف القرآن كيف نجا المؤمنون. وعرضهم يغادرون على هذا الطريق قبل الفجر اختيار فني؛ ولا يُصوَّر النبي صالح عليه السلام.`}}},reflection:{one:`الرسالة: دعا صالح عليه السلام قومه إلى عبادة الله وحده، وإلى الرجوع إليه تائبين.`,bounty:`تذكّر النعم: ذُكِّروا بما كانوا فيه من جنات وعيون وزروع ونخل، وبمهارتهم في نحت الجبال، ونُهوا عن الإفساد في الأرض.`,sign:`الآية ابتلاء: أُرسلت الناقة آيةً وفتنةً، مع أمر واضح بقسمة الماء وألّا يمسّوها بسوء.`,pride:`الكِبر: استهزأ الملأ بالرسالة وبمن آمن بها، وانبعث أشقاهم.`,respite:`المهلة: بعد أن عقروها قيل لهم أن يتمتعوا في دارهم ثلاثة أيام — وعدًا لا يُكذَب.`,saved:`النجاة: نجّى الله صالحًا والذين آمنوا معه.`,lesson:`آية: تبقى مساكنهم الخاوية آية لقوم يعلمون.`,weeping:rf}},of={app:{title:`ثمود والناقة`,documentTitle:`ثمود والناقة — رحلة قرآنية تفاعلية`,tagline:`رحلة تفاعلية ثلاثية الأبعاد في القصة القرآنية`,loading:{title:`تجهيز المحاكاة`,renderer:`تشغيل محرك العرض`,terrain:`تشكيل الوادي`,rocks:`نحت الصخر`,settlement:`بناء المساكن`,vegetation:`غرس الجنات`,camel:`تشكيل الناقة`,people:`وضع الأشخاص`,atmosphere:`تلوين السماء`,audio:`تجهيز الصوت`,shaders:`تجهيز المظلِّلات`,ready:`جاهز`},toasts:{edge:`لقد بلغت حافة المنطقة المعروضة في المحاكاة.`,qualityReload:`تتغير تفاصيل الصخور والأرض والنبات بعد إعادة تحميل الصفحة.`,audioBlocked:`المتصفح يمنع الصوت. انقر في أي مكان لتفعيله.`,sensitiveHidden:`تلتفت الكاميرا بعيدًا، ويستمر السرد.`}},intro:{kicker:`محاكاة قرآنية تفاعلية`,lead:`تجوّل في إعادة بناء فنية لقصة نبي الله صالح عليه السلام وقوم ثمود كما وردت في القرآن: مساكنهم المنحوتة في الجبال، ودعوته لهم، والناقة التي أُرسلت آية، وقسمة الماء، وعقرها، والأيام الثلاثة، والعذاب الذي أخذهم.`,legendTitle:`كيف تقرأ ما تراه`,depiction:`احترامًا لنبي الله صالح عليه السلام، لا يُصوَّر. ولا يظهر غيره من الناس إلا ظلالًا بعيدة بلا وجوه.`,camelNote:`لا يصف القرآن هيئة الناقة ولا يذكر من أين جاءت؛ وهيئتها هنا اختيار فني.`,sensitiveNote:`يتناول الفصل ٦ عقر الناقة. ولا يُعرض إلا من بعيد ودون تفاصيل، ويمكنك أن تختار أن تلتفت الكاميرا بعيدًا.`,begin:`ابدأ الرحلة الموجَّهة`,beginHint:`نحو ١١ دقيقة، مع الآيات والنصوص`,explore:`تجوّل بحرية`,exploreHint:`امشِ في الوادي وتفحّص الأماكن والأشياء`,chapters:`الفصول`,settings:`الإعدادات`,controls:`التحكم`,about:`عن التجربة والمصادر`,exit:`العودة إلى الموقع الرئيسي`,soundNote:`في هذه التجربة أصوات محيطة، ويمكنك إيقافها من الإعدادات.`},hud:{chapterOf:`الفصل {n} من {total}`,references:`المراجع`,readVerses:`اقرأ الآيات`,verses:`الآيات`,chapters:`الفصول`,help:`المساعدة`,settings:`الإعدادات`,pause:`قائمة الإيقاف`,reflection:`تأمّل`,inspectKey:`E`,inspect:`تفحّص`,inspectWhat:`تفحّص: {name}`,watchChapter:`شاهد هذا الفصل`,narration:`السرد`,captionHint:`انقر على النص لقراءة الآيات`,herDay:`يوم شِرب الناقة (الشعراء: ١٥٥)`,theirDay:`يوم شِرب القوم (الشعراء: ١٥٥)`,warningDay:`اليوم {n} من ثلاثة أيام (هود: ٦٥)`},transport:{prev:`الفصل السابق`,next:`الفصل التالي`,play:`تشغيل`,pause:`إيقاف مؤقت`,replay:`إعادة الفصل`,skip:`انتقل إلى الفصل التالي`,explore:`تجوّل من هنا`,exploreHint:`اترك الرحلة الموجَّهة وامشِ في المكان`,progress:`تقدّم الفصل`,speed:`سرعة التشغيل`},sensitive:{title:`قبل هذا الفصل`,body:`يتناول هذا الفصل عقر الناقة (الأعراف: ٧٧؛ القمر: ٢٩؛ الشمس: ١٤). ولا يُعرض إلا من بعيد، ظلالًا، بلا جرح ولا تفاصيل. ويمكنك أيضًا أن تدع الكاميرا تلتفت بعيدًا بينما تُعرض الآيات.`,watch:`شاهد من بعيد`,hidden:`السرد فقط (تلتفت الكاميرا بعيدًا)`,skip:`انتقل إلى الفصل التالي`,remember:`تذكّر اختياري (يمكن تغييره من الإعدادات)`},panels:{close:`إغلاق`,back:`رجوع`,infoReadVerses:`اقرأ الآيات`,versesTitle:`الآيات`,versesThisChapter:`هذا الفصل`,versesAll:`المواضع الرئيسة`,versesSupporting:`آيات مساندة`,versesArabicSource:`النص العربي: نص القرآن من مشروع تنزيل (الرسم العثماني، الإصدار ١٫١)، tanzil.net — رخصة المشاع الإبداعي، النسبة ٣٫٠ (CC BY 3.0)، منقول كما هو دون تغيير.`,versesTranslationSource:`التفسير: التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف، عن مشروع تنزيل (tanzil.net). وهو شرح لمعاني الآيات، وليس ترجمة.`,tafsirLabel:`التفسير الميسر:`,versesNote:`التفسير الميسر يشرح معاني الآيات، والقرآن هو النص العربي وحده. وكثيرًا ما يشرح عدة آيات معًا، فيُعرض الشرح مرة واحدة بعد آخر آية من المجموعة. وما يذكره التفسير من تفاصيل لا تنص عليها الآيات — كخروج الناقة من الصخرة — هو من أقوال المفسرين، لا من نص القرآن.`,tanzilLink:`زيارة tanzil.net`,chaptersTitle:`الفصول`,chapterCurrent:`الفصل الحالي`,chapterGo:`انتقل إلى الفصل {n}`,pauseTitle:`متوقف مؤقتًا`,resume:`متابعة`,restartChapter:`أعد هذا الفصل`,restartAll:`ابدأ من جديد`,mainMenu:`القائمة الرئيسة`,exitSite:`العودة إلى الموقع الرئيسي`,reflectionTitle:`تأمّل`,reflectionIntro:`ما تؤكد عليه القصة، ملخَّصًا من الآيات المشار إليها. وهذه الخلاصات ليست ترجمة ولا تفسيرًا.`},settings:{title:`الإعدادات`,language:`اللغة`,languageNote:`تغيير اللغة يعيد تحميل الصفحة.`,graphics:`الرسوميات`,quality:`جودة الرسوميات`,qualityAuto:`تلقائي`,qualityLow:`منخفضة (الأفضل للهواتف القديمة)`,qualityMedium:`متوسطة`,qualityHigh:`عالية`,qualityNote:`تتكيّف الدقة تلقائيًا لتبقى الحركة سلسة.`,sound:`الصوت`,soundOn:`تشغيل الصوت`,volume:`مستوى الصوت`,comfort:`الراحة وإمكانية الوصول`,motion:`تقليل الحركة`,motionSystem:`اتّباع إعداد النظام`,motionOn:`مفعّل`,motionOff:`معطّل`,motionNote:`كاميرا أهدأ، واهتزاز أخف، ووميض أخفت، وبلا حركات في الواجهة.`,sensitive:`الاعتداء على الناقة (الفصل ٦)`,sensitiveAsk:`اسأل قبل الفصل`,sensitiveDistant:`اعرضه من بعيد`,sensitiveHidden:`السرد فقط (تلتفت الكاميرا بعيدًا)`,markers:`إظهار العلامات على الأماكن القابلة للتفحّص`,textSize:`حجم النص`,textNormal:`عادي`,textLarge:`كبير`,textLarger:`أكبر`},help:{title:`التحكم`,desktop:`لوحة المفاتيح والفأرة`,touch:`شاشة اللمس`,guidedTitle:`الرحلة الموجَّهة`,guided:`تتحرك الكاميرا من تلقاء نفسها أثناء عرض النصوص. استخدم الشريط في الأسفل للإيقاف المؤقت أو الإعادة أو التخطي أو مغادرة الرحلة الموجَّهة. انقر على الأماكن المميَّزة أو المسها لتعرف المزيد — وتتوقف الرحلة أثناء القراءة.`,rows:[[`E أو النقر`,`تفحّص ما تشير إليه`],[`Esc`,`تحرير الفأرة / إغلاق اللوحة / الإيقاف المؤقت`],[`Space`,`تشغيل الرحلة الموجَّهة أو إيقافها`],[`N / B`,`الفصل التالي / السابق (في الرحلة الموجَّهة)`],[`V`,`قراءة آيات هذا الفصل`],[`C`,`الفصول`],[`H`,`هذه المساعدة`],[`P`,`قائمة الإيقاف`]],touchRows:[[`لمس مكان أو علامة`,`تفحّصه`],[`زر التفحّص`,`تفحّص ما في المنتصف`]],tip:`الحلقات المضيئة تحدد الأماكن التي يمكنك تفحّصها. ويمكن دخول بعض المساكن المنحوتة. ويمكنك إخفاء الحلقات من الإعدادات.`},about:{title:`عن التجربة والمصادر`,purposeTitle:`الغاية`,purpose:`عرض تعليمي يراعي الاحترام لقصة نبي الله صالح عليه السلام وثمود في القرآن (الأعراف: ٧٣–٧٩؛ هود: ٦١–٦٨؛ الشعراء: ١٤١–١٥٩؛ النمل: ٤٥–٥٣؛ القمر: ٢٣–٣١؛ الشمس: ١١–١٥)، مع آيات مساندة من (الحجر: ٨٠–٨٤؛ فصلت: ١٧–١٨؛ الذاريات: ٤٣–٤٥؛ الحاقة: ٤–٥؛ الفجر: ٩). وليس إعادة بناء تاريخية أو أثرية.`,labelsTitle:`التصنيفات`,depictionTitle:`التصوير`,depiction:`لا يُصوَّر النبي صالح عليه السلام أبدًا — لا هيئة ولا وجه ولا صوت؛ ولا تظهر أقواله إلا بنص الآيات مع مواضعها. وسائر الناس ظلال بعيدة بلا وجوه. وهيئة الناقة اختيار فني. ولا يُعرض عقرها إلا من بعيد، ويمكن تخطيه؛ فلا جراح ولا جثث ولا معاناة تُعرض.`,locationTitle:`الموقع`,location:`لا يحدد القرآن موضع مساكن ثمود. ويربطها كثير من العلماء بالحِجر في شمال غرب جزيرة العرب (الحجر: ٨٠)؛ أما الوادي في هذه المحاكاة فمتخيَّل ولا يمثل أي موضع حقيقي.`,textsTitle:`النصوص`,arabic:`النص العربي: نص القرآن من مشروع تنزيل (الرسم العثماني، الإصدار ١٫١)، tanzil.net، رخصة CC BY 3.0، منقول كما هو، ومقابَل آيةً آيةً بنسخة ثانية (api.alquran.cloud) وبنص مجمع الملك فهد (api.quran.com).`,translation:`التفسير: التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف)، من ملفات مشروع تنزيل، يُعرض بعنوان «التفسير الميسر» لأنه شرح لا ترجمة. ولم تُدرج الآية ٥٩ من سورة الإسراء في هذه التجربة، لأن النسخة الرقمية الشائعة من ترجمتها الإنجليزية ناقصة.`,hadith:`روايتان من صحيح البخاري (رقم ٣٣٧٩ و٣٣٨٠، بترقيم sunnah.com) مذكورتان بالمعنى، ومصنَّفتان «تفسير».`,tanzilNotice:`إشعار حقوق مشروع تنزيل (منقول كما هو مطلوب):`,assetsTitle:`المحتوى الفني`,assets:`جميع النماذج ثلاثية الأبعاد — ومنها الناقة — وجميع الخامات والأصوات تُولَّد بالبرمجة في متصفحك. وخط القرآن هو Amiri Quran (SIL Open Font License 1.1)، وخط الواجهة العربية والكردية هو Vazirmatn (SIL Open Font License 1.1)، وكلاهما مرفق بالموقع. ولا تُجمع أي بيانات؛ وتُحفظ الإعدادات في متصفحك فقط.`,limitsTitle:`الحدود`,limits:`المسافات والأحجام والمباني والطقس والتوقيت وهيئة الأماكن والناس والناقة اختيارات فنية. وتسلسل الأحداث إعادة بناء سينمائية، لا محاكاة فيزيائية أو جيولوجية.`},complete:{title:`اكتملت الرحلة`,body:`لقد تتبّعت قصة صالح عليه السلام والناقة وثمود كما وردت في القرآن.`,explore:`تجوّل بحرية`,restart:`شاهد من جديد من البداية`,passages:`اقرأ جميع المواضع`,reflection:`تأمّل`},fallback:{noWebglTitle:`الرسوميات ثلاثية الأبعاد غير متاحة`,noWebgl:`تحتاج هذه المحاكاة إلى WebGL 2، وهو غير متوفر في هذا المتصفح أو الجهاز (أو معطّل). ويمكنك مع ذلك قراءة القصة والآيات أدناه.`,lostTitle:`توقفت الرسوميات`,lost:`أوقف المتصفح الرسوميات ثلاثية الأبعاد، وكثيرًا ما يكون ذلك لنفاد ذاكرة الجهاز. أعد التحميل للمتابعة، أو اقرأ القصة أدناه.`,errorTitle:`حدث خطأ`,error:`تعذّر تشغيل المحاكاة. يمكنك إعادة التحميل، أو قراءة القصة والآيات أدناه.`,reload:`إعادة التحميل`,storyTitle:`القصة فصلًا فصلًا`,readVerses:`اقرأ الآيات`}},sf=`زۆرێک لە زانایانی موسوڵمان ”حیجر“ی (الحجر: ٨٠) بە ناوچەی حیجر (هێگرا) دادەنێن لە باکووری ڕۆژئاوای نیمچەدوورگەی عەرەب و گێڕانەوەیەک لە صەحیحی بوخاری (ژمارە ٣٣٧٩) حیجر بە ”خاکی سەموود“ ناو دەبات. قورئان هیچ نەخشەیەک نادات. ئەو گۆڕە گەورە و شکۆدارانەی ئەمڕۆ لەوێ دەبینرێن، نەبەتییەکان لە دەوروبەری یەکەم سەدەکانی پێش زایین و دوای زایین تاشیویانن و مێژوونووسان باس لەوە دەکەن کە چ پەیوەندییەکیان بە سەموودی قورئانەوە هەیە. ئەو دۆڵەی لێرەدا پیشان دەدرێت داهێنراوە.`,cf=`گێڕانەوەیەک لە صەحیحی بوخاری (ژمارە ٣٣٧٩) دەیگێڕێتەوە کە کاتێک هاوەڵانی پەیامبەر موحەممەد (د.خ) لە حیجر لایاندا، پێی گوتن ئەو ئاوەی لەوێ هەڵیانکێشابوو بیڕێژن و تەنیا لەو بیرە ئاو هەڵبکێشن کە وشترمێکە لێی دەخواردەوە.`,lf=`زۆرێک لە ڕاڤەکاران ”ڕۆژی دیاریکراو“یان (يوم معلوم) بە ڕۆژ لە دوای ڕۆژ تێگەیشتووە: ڕۆژێک بۆ وشترمێکە و ڕۆژێک بۆ خەڵکەکە و مەڕوماڵاتیان. ئایەتەکان هیچ خشتەیەکی زیاتر نادەن.`,uf=`ئایەتەکان ئەوەی سەموودی گرت بەم ناوانە ناو دەبەن: ”الصيحة“، شاگرمە یان هاوار (هود: ٦٧؛ القمر: ٣١)، ”الرجفة“، هەژین یان لەرزین (الأعراف: ٧٨)، ”الصاعقة“، تریشقە (فصلت: ١٧؛ الذاريات: ٤٤) و ”الطاغية“، ئەوەی سنوور دەبەزێنێت (الحاقة: ٥، کە هێڤی بە ”ڕۆچووەکە“ وەری دەگێڕێت). ڕاڤەکاران زۆرجار ئەمانە بە یەک ڕووداو دادەنێن کە بە چەند ڕوویەکی جیاوازەوە وەسف کراوە.`,df=`ئەم زنجیرەیە — تاریکبوونەکە، بریسکەکە، دەنگەکە، لەرزینەکە، بەردە کەوتووەکان و تەپوتۆزەکە — بونیادنانەوەیەکی سینەماییە. قورئان میکانیزمی فیزیایی ئەو ڕووداوە وەسف ناکات و هیچ کەس و هیچ تەرمێک پیشان نادرێت.`,ff=`گێڕانەوەیەک لە صەحیحی بوخاری (ژمارە ٣٣٨٠) دەیگێڕێتەوە کە کاتێک پەیامبەر موحەممەد (د.خ) بە حیجردا تێپەڕی، بە هاوەڵانی گوت مەچنە ناو شوێنی نیشتەجێبوونی ئەوانەی زوڵمیان لە خۆیان کرد مەگەر بە گریانەوە، نەوەک ئەوەی تووشی ئەوان بوو تووشی ئێوەیش ببێت.`,pf={sourceKinds:{quran:{label:`قورئان`,description:`بڕگەیەکی وشە بە وشە لە وەرگێڕانی هێڤیی ئەو ئایەتەی ئاماژەی پێ کراوە.`},summary:{label:`پوختەی قورئانی`,description:`پوختەیەکی سادەی ئەوەی ئایەتە ئاماژەپێکراوەکان دەیڵێن.`},interpretation:{label:`ڕاڤە`,description:`بۆچوونی ڕاڤەکاران یان گێڕانەوەیەک لە کۆکراوەکانی فەرموودە، بە ناوی خاوەنەکەی یان سەرچاوەکەیەوە؛ خودی قورئان نایڵێت.`},reconstruction:{label:`بونیادنانەوە`,description:`هەڵبژاردنێکی هونەرییە بۆ ئەم سیمولەیشنە، نەک تۆمارێکی مێژوویی.`}},chapters:{settlement:{title:`نیشتەجێگەی سەموود`,subtitle:`شەوگەی تاشراو لە شاخەکاندا`,cues:{s1:`ئەم دۆڵە، شەوگە تاشراوەکانی، خانووەکانی و خەڵکەکەی بونیادنانەوەیەکی هونەرین. قورئان ناوی شوێنەکە نابات، جێگەکەی دیاری ناکات و وەسفی نەخشەی شارۆچکەکە ناکات.`,s2:`لە دەشتە پانوبەرینەکانیدا کۆشکی هەمەجۆر دەسازێنن و لە شاخەکاندا شەوگەی هەمەجۆر دادەتاشن.`,s3:`لەنێو باخانێکی چڕوپڕ و کانیاوگەلێکی هەمەجۆر،`,s4:`هەروەها چەندان چنراو و دارخورما کە لقەکەی تێکئاڵاوە؟`,s5:`ئەو سەموودیانەیش کە لە دۆڵدا بەردیان دەتاشی،`,s6:`لە شاخەکانیشدا بێباکانە چەندان شەوگەیان دادەتاشی.`,s7:sf}},message:{title:`پەیامی ساڵح`,subtitle:`بانگەوازێک بۆ بەندایەتیی تەنیا خودا`,cues:{m1:`بەرەو سەموودیش، ساڵحی برای خۆیان، گوتی: ”ئەی قەومەکەم! بەندایەتی بۆ خودا بکەن، هیچ پەرستراوێکی دیکەتان نییە، بەدەر لەو.“`,m2:`ئەو ئێوەی لە زەوییەوە پێگەیاندووە و ئێوەی تێدا کردووەتە ئاوەدانکەرەوە، کەوایە داوای چاوپۆشی لێ بکەن، دواتر بەرەو ئەو تۆبە بکەن. بەڕاستی پەروەردگادم زاتێکی زۆر نزیک و زۆر وەڵامگۆیە.`,m3:`ئایا ئا لێرەدا ئاساییشدارانە وازتان لێ دەهێنرێت`,m4:`چەندان شەوگە لە شاخەکان بەلێزانییەوە دادەتاشن.`,m5:`لەسەر ئەوە داوای هیچ ڕێزانەیەکیشتان لێ ناکەم؛ بەڕاستی ڕێزانەم تەنیا لەسەر پەروەردگاری جیهانیانە.`,m6:`دەی یادی نیعمەتە هەمەجۆرە گەورەکانی خودا بکەن و تێکدەرانە لە زەویدا بڵاو مەبنەوە.`,m7:`لە ڕووی ڕێزەوە، هەواڵدەر ساڵح وێنا ناکرێت. قسەکانی تەنیا وەک بڕگە لە وەرگێڕانەکە، لەگەڵ ئاماژەی ئایەتەکانیان، دەردەکەون. کۆبوونەوەکەی گۆڕەپانەکە وێناکردنێکی هونەرییە.`}},response:{title:`خەڵکەکە وەڵام دەدەنەوە`,subtitle:`دوو کۆمەڵی بەگژیەکداچوو`,cues:{r1:`دوای ئەوەی ساڵح بانگی کردن بۆ بەندایەتیی خودا، قەومەکەی بوونە دوو کۆمەڵ کە بەگژ یەکدا دەچوون.`,r2:`ئەو چاوپڕکەرانەی نێو قەومەکەی کە خۆیان زۆر بەگەورە زانی، بەوانەیان گوت کە لاوازکراو بوون، بەوانەیان کە ئیمانیان هێنابوو: ”ئایا دەزانن کە ساڵح پەیامبەرێکە لە پەروەردگاریەوە؟“ گوتیان: ”بەڕاستی ئەوەی کە پێی نێردراوە ئێمە پێ ئاساییشبەخشین.“`,r3:`ئەوانەی کە خۆیان زۆر بەگەورە زانی گوتیان: ”بەدڵنیاییەوە ئەوەی کە ئێوە ئیمانتان پێی هێناوە ئێمەی پێی ڕاستیپۆشین!“`,r4:`ئایا ڕێگرییمان لێ دەکەیت کە بەندایەتی بۆ ئەوە بکەین کە باوانمان بەندایەتییان بۆی دەکرد؟ ئێمە بەڕاستی لەنێو گومانێکداین لەوەی کە تۆ بەرەو پیری بانگمان دەکەیت، سۆبارین [بەتەواوەتی دوودڵین]!`,r5:`شوێن بەشەرێک لە خۆمان بکەوین؟`,r6:`تۆ هەر بەشەرێکی وەک خۆمانیت؛ فەرموو نیشانەیەک بهێنە ئەگەر بەڕاستی لە ڕاستگۆیانیت.`,r7:`هەردوو کۆمەڵەکە تەنیا وەک سێبەری بێڕوخسار پیشان دەدرێن. هیچ تاکێک دەستنیشان ناکرێت و جگە لە ئایەتەکان هیچ قسەیەک نادرێتە پاڵ هیچ کەسێک.`}},sign:{title:`وشترمێکە، نیشانەیەک`,subtitle:`«ئەمە وشترمێی خودایە، بۆ ئێوە نیشانەیەکی تایبەتە»`,cues:{n1:`قورئان بە ”وشترمێی خودا“ و نیشانەیەک ناوی دەبات، بەڵام ناڵێت لە کوێوە هاتووە. ئەو چیڕۆکانەی دەڵێن لە بەردێکەوە دەرچووە لە قورئاندا نین و پیشان نادرێن: لێرەدا تەنیا لەنێو خەڵکەکەدا ئامادەیە.`,n2:`ئەمە وشترمێی خودایە، بۆ ئێوە نیشانەیەکی تایبەتە، دەی لێی گەڕێن لە زەویی خودادا بخوات. بەخراپییش دەستتان پێی مەگەیەنن، ئەگینا ئەشکەنجەیەکی پڕژان دەتانگرێتەوە.`,n3:`بەدڵنیاییەوە ئێمە نێردەری وشترمێیەکی تایبەتین، وەک هەڵسەنگاندنێکی سەخت بۆیان، دەی (ئەی ساڵح) چاوەڕێیان بکە و خۆت زۆر ڕابگرە.`,n4:`وشەی عەرەبیی ”آية“، کە هێڤی لێرەدا و لە شوێنەکانی دیکەیشدا بە ”نیشانە“ وەری دەگێڕێت، واتای نیشانە دەدات — شتێک کە ئاماژە بە شتێکی سەرووی خۆی دەکات. لە (الشعراء: ١٥٤–١٥٥)دا خەڵکەکە داوای نیشانەیەک دەکەن و وشترمێکە وەڵامەکەیە.`,n5:`بەخراپی دەستی پێ مەگەیەنن، ئەگەرنا ئەشکەنجەیەکی زۆر نزیک دەتانگرێتەوە!`,n6:`قەبارە، ڕەنگ و ڕەگەزی وشترمێکە هەڵبژاردنی هونەرین — قورئان وەسفیان ناکات. وشترێکی یەک کۆپان، وشتری عەرەبستان، پیشان دەدرێت.`}},water:{title:`دابەشکردنی ئاوەکە`,subtitle:`ڕۆژی ئەو لەسەر بیرەکە و ڕۆژی ئەوان`,cues:{w1:`ئەمە وشترمێیەکی تایبەتە؛ ڕۆژی ئاوخواردنەوەی خۆی جیاوازە لەو ڕۆژەی کە ئێوە ئاوی تێدا دەخۆنەوە.`,w2:`گەرمەهەواڵیان پێ بدە کە ئاوەکە لەنێوانیاندا دابەشکراوە؛ هەریەکەو لە نۆرەنۆشینی خۆیدا ئامادە بێت.`,w3:`ئیدی پەیامبەری خودا پێیانی گوت: ”(واز لە) وشترمێی خودا و نۆرەی تێراوبوونی (بهێنن).“`,w4:`بە هەر جۆرە خراپییەکەوە بێت، دەستتان لێی نزیک مەکەنەوە، ئەگینا ئەشکەنجەی ڕۆژێکی مەزن دەتانگرێتەوە!`,w5:lf,w6:`بیرەکە، ئاخوڕەکانی و ئەو دوو ڕۆژەی لێرەدا پیشان دەدرێن — ڕۆژی ئەو، پاشان ڕۆژی خەڵکەکە — وێناکردنێکی هونەرین بۆ ئەو دابەشکردنەی ئایەتەکان باسی دەکەن. ئایەتەکان باسی بەشی ئاوخواردنەوە دەکەن و ناوی بیر نابەن.`,w7:cf,w8:`دەی لێی گەڕێن لە زەویی خودادا بخوات`}},attack:{title:`وشترمێکە پەلپەل دەکرێت`,subtitle:`«لە فەرمانی پەروەردگاریان لاسار بوون»`,cues:{a1:`ئەوەی دێت لە دوورەوە و بێ وردەکاری پیشان دەدرێت. دەتوانیت لە ڕێکخستنەکاندا هەڵبژێریت سەیری نەکەیت؛ ئایەتەکان لە هەر حاڵەتێکدا دەخرێنە ڕوو.`,a2:`لە شارەکەدا نۆ چەکدار هەبوون کە پشێوییان لە زەوییەکەدا دەنایەوە و چاکسازییان نەدەکرد.`,a3:`دەمێک بەدبەخترینەکەی خۆی ئاڕاستە کرد،`,a4:`ئیدی بانگی هاودەمەکەیان کرد، دەستبەجێ هەنگاوی نا و پەلپەلی کرد.`,a5:`ئیدی وشترمێیەکەیان پەلپەل کرد و لە فەرمانی پەروەردگاریان لاسار بوون`,a6:`ئیتر پەلپەلیان کرد، دەستبەجێ پەشیمان بوونەوە.`,a7:`زۆرێک لە ڕاڤەکاران لەسەر ئەو بڕوایە بوون کە ئەو نۆ کەسەی (النمل: ٤٨) لە پشت کوشتنی وشترمێکەوە بوون. خودی ئایەتەکان ئەو نۆ کەسە لە کاتی وەسفکردنی پیلانێکدا دژی ساڵح و خانەوادەکەی باس دەکەن (النمل: ٤٨–٥٠).`}},warning:{title:`سێ ڕۆژ`,subtitle:`«ئەوە بەڵێنێکی بەدرۆنەخراوە»`,cues:{h1:`گوتیان: ”ئەی ساڵح! ئەوەمان بۆ بهێنە کە بەڵێنمان دەدەیتێ ئەگەر لە نێردراوانیت!“`,h2:`لە خانووەکەتان سێ ڕۆژ ڕابوێرن. ئەوە بەڵێنێکی بەدرۆنەخراوە.`,h3:`بەشێوەیەکی کاتی خۆشی ببینن.`,h4:`ئایەتەکان دەڵێن سێ ڕۆژ مۆڵەت درا. لێرەدا هیچ شتێک دەربارەی ئەوەی لە هەر یەکێکیاندا ڕوویدا زیاد ناکرێت: تەنیا ئاسمانەکە تێپەڕبوونی ڕۆژ و شەوەکان نیشان دەدات.`,h5:`سوێند بە خودا بۆ یەکتر بخۆن کە لە شەودا هێرش بۆ سەر خۆی و خانەوادەی دەکەین`,h6:`نەخشەیەکیان کێشا، ئێمەیش نەخشەیەکمان کێشا بەبێ ئەوەی ئەوان هەست بکەن.`,h7:`خێرایی تێپەڕبوونی ڕۆژەکان، ئەستێرەکان و تاریکییە کۆبووەکە وێناکردنێکی هونەرین بۆ مۆڵەتەکە.`}},punishment:{title:`ئەشکەنجەکە`,subtitle:`«شاگرمەکە لە سوورکەی بەیانیدا گرتنی»`,cues:{p0:`جا کە فەرمانمان هات، ساڵح و ئەوانەمان لەگەڵیدا ڕزگار کرد کە ئیمانیان هێنابوو بەمیهرێکی تایبەت لە ئێمەوە لەدەست سەرشۆڕیی ئەو ڕۆژە.`,p1:`قورئان ناڵێت ئاساییشبەخشان چۆن ڕزگار کران. لێرەدا کۆمەڵێکی بچووک لە کەسانی بێڕوخسار پێش بەرەبەیان دۆڵەکە جێدەهێڵن. هەواڵدەر ساڵح وێنا ناکرێت.`,p2:`سەرئەنجام شاگرمەکە لە سوورکەی بەیانیدا گرتنی.`,p3:`ئەوانەیش کە زوڵمیان کرد شاگرمە گرتنی`,p4:`سەرئەنجام، هەژینەکە گرتنی`,p5:`بەدڵنیاییەوە شاگرمەیەکمان بۆ سەریان نارد`,p6:`بۆیە تریشقەی ئەشکەنجەی ڕسواکەر گرتنی بەهۆی ئەوەوە کە پەیدایان دەکرد.`,p7:uf,p8:df}},aftermath:{title:`شەوگە چۆڵەکان`,subtitle:`«وەک ئەوە بوو کە لەوێدا هەر نەیانگوزەراندبێت»`,cues:{f1:`لە خانووەکەیاندا تەخت بوون.`,f2:`وەک ئەوە بوو کە لەوێدا هەر نەیانگوزەراندبێت.`,f3:`دەی ئەوە شەوگەکانیانە، بەهۆی ئەوەوە چۆڵوهۆڵە کە زوڵمیان کرد.`,f4:`ئیدی ئەوە بێنیازی نەکردن کە پەیدایان دەکرد.`,f5:`ئەوسا ڕووی لێیان وەر گێڕا و گوتی: ”ئەی قەومەکەم! بەڕاستی پەیامەکانی پەروەردگارمم پێتان گەیاند و دڵسۆزییم بەرانبەرتان نواند، بەڵام دڵسۆزانتان خۆشناوێت.“`,f6:`ئیدی وەک پووشی ژێرپێی ئاژەڵیان لێ هات.`,f7:`دوای ئەشکەنجەکە هیچ کەسێک پیشان نادرێت. خانووە ڕووخاوەکان، بەردەکان و تەپوتۆزەکە وێناکردنێکی هونەرین.`}},review:{title:`نیشانەیەک`,subtitle:`پێداچوونەوەیەک بە گێڕانەوە قورئانییەکەدا`,cues:{v1:`بەڕاستی لەوەدا نیشانەیەکی تایبەت هەیە و زۆربەیان ئاساییشبەخش نەبوون.`,v2:`بەڕاستی لەوەدا نیشانەیەکی تایبەت بۆ هەر قەومێک هەیە کە بزانن.`,v3:`ئەوانەیشمان ڕزگار کرد کە ئیمانیان هێنابوو و بەبەردەوامی خۆیان دەپاراست.`,v4:`کەچی بەدرۆزنیان زانی، دەستبەجێ پەلپەلیان کرد؛ سەرئەنجام پەروەردگاریان ئەوانی بەهۆی کلکەتاوانیانەوە کوتی، ئیدی تەختی کرد.`,v5:`لە ئاکامەکەیشی ناترسێت.`,v6:`بەدڵنیاییشەوە پەروەردگارت هەر خۆی زۆر شکۆمەند و زۆر میهربەخشە.`,v7:ff}}},objects:{dwellings:{name:`شەوگە تاشراوەکان لە بەرددا`,sections:{a:`لە دەشتە پانوبەرینەکانیدا کۆشکی هەمەجۆر دەسازێنن و لە شاخەکاندا شەوگەی هەمەجۆر دادەتاشن.`,b:`چەندان شەوگە لە شاخەکان بەلێزانییەوە دادەتاشن.`,c:`لە شاخەکانیشدا بێباکانە چەندان شەوگەیان دادەتاشی.`,d:sf,e:`ڕووکارە تاشراوەکان — چوارچێوەکانیان، ستوونە نیوەکان، لێوارە سەرەوەکان، پەنجەرەکان و پلیکانەکان — بۆ ئەم سیمولەیشنە دیزاین کراون. لاسایی هیچ شوێنەوارێکی ڕاستەقینە ناکەنەوە و قەبارە و ژمارەیان داهێنراوە.`}},room:{name:`ناو شەوگەیەکی تاشراو`,sections:{a:`ئایەتەکان دەڵێن سەموود شەوگەیان لە شاخەکان دەتاشی و بە ئاساییشەوە تێیاندا دەژیان.`,b:`قەبارەی ژوورەکە، تەختە دانیشتنەکە، کونی چراکە و گۆزەکان داهێنراون. چراکان لێرەدا تەنیا بە شەو و تا نیشتەجێگەکە زیندووە دادەگیرسێن.`,c:`وەک ئەوە بوو کە لەوێدا هەر نەیانگوزەراندبێت.`}},castles:{name:`خانووەکانی دەشت`,sections:{a:`یادی ئەوە بکەن دەمێک لەدوای عاد ئێوەی بە چەندان جێنشین دانا و لە زەویدا شوێنی بۆتان دەستنیشان کرد: لە دەشتە پانوبەرینەکانیدا کۆشکی هەمەجۆر دەسازێنن`,b:`سەموود بیر دەخرێنەوە کە جێنشینی قەومی عاد بوون و شوێنێکیان لە زەویدا پێدرا، لە دەشتەکانیدا بنیادیان دەنا و شاخەکانیان دەتاشی.`,c:`ئەم خانووە بەردین و گەچکارییانە لەگەڵ بورج و حەوشە شووراکراوەکانیان هەڵبژاردنێکی هونەرین؛ قورئان وەسفی شێوەیان ناکات. دوای ئەشکەنجەکە وەک کاولە پیشان دەدرێن.`}},rocks:{name:`بەردە لمییە هەڵچووەکان`,sections:{a:`ئەو سەموودیانەیش کە لە دۆڵدا بەردیان دەتاشی،`,b:`ئەو بەردە لمییە بەرزانەی لە دەشتێکی لمیندا سەر هەڵدەدەن، لە دیمەنە بیابانییەکانی باکووری ڕۆژئاوای عەرەبستانەوە ئیلهامیان لێ وەرگیراوە، بەڵام لاسایی هیچ شوێنێکی ڕاستەقینە ناکەنەوە.`}},gardens:{name:`باخ، کانی و کێڵگەکان`,sections:{a:`ئایا ئا لێرەدا ئاساییشدارانە وازتان لێ دەهێنرێت`,b:`لەنێو باخانێکی چڕوپڕ و کانیاوگەلێکی هەمەجۆر،`,c:`هەروەها چەندان چنراو و دارخورما کە لقەکەی تێکئاڵاوە؟`,d:`کانییەکە، دارخورماکان بە بەرە هەڵواسراوەکانیانەوە و کێڵگەکانی دانەوێڵەی تازەڕواو بە ئازادی ڕێکخراون؛ ئایەتەکان وەسفی ڕێکخستنەکەیان ناکەن.`}},fold:{name:`پەرژینێکی پووش و چیلکەی وشک`,sections:{a:`بەدڵنیاییەوە شاگرمەیەکمان بۆ سەریان نارد، ئیدی وەک پووشی ژێرپێی ئاژەڵیان لێ هات.`,b:`ڕاڤەکاران ئەو وێنەیە (”هشيم المحتظر“) بەو قەد و چیلکە وشک و شکاوانە ڕوون دەکەنەوە کە کەسێک لە کاتی دروستکردنی پەرژینێک بۆ ئاژەڵ بەجێیان دەهێڵێت — هەڵوەریو و پێشێلکراو.`,c:`ئەم پەرژینە چیلکەییە بۆ ڕوونکردنەوەی ئەو بەراوردکردنەی ئایەتەکە پیشان دەدرێت؛ قورئان وەک بەشێک لە نیشتەجێگەکە وەسفی ناکات.`}},square:{name:`گۆڕەپانەکە`,sections:{a:`ساڵح بانگی قەومەکەی کرد بۆ بەندایەتیی تەنیا خودا، بۆ داوای چاوپۆشی لێکردنی، بۆ پاراستنی خۆیان و بۆ گوێڕایەڵیی ئەو.`,b:`کەوایە داوای چاوپۆشی لێ بکەن، دواتر بەرەو ئەو تۆبە بکەن. بەڕاستی پەروەردگادم زاتێکی زۆر نزیک و زۆر وەڵامگۆیە.`,c:`گۆڕەپانەکە و لێوارە نزمە بەردینەکە شوێنی داهێنراون. هەواڵدەر ساڵح هەرگیز وێنا ناکرێت؛ کۆبوونەوەکە وێناکردنێکی هونەرییە.`}},people:{name:`قەومی سەموود`,sections:{a:`قەومەکەی ساڵح بوونە دوو کۆمەڵ: ئەوانەی ئیمانیان هێنا و ئەوانەی لە لووتبەرزییاندا پەیامەکەیان ڕەت کردەوە.`,b:`ئەوانەی کە خۆیان زۆر بەگەورە زانی گوتیان: ”بەدڵنیاییەوە ئەوەی کە ئێوە ئیمانتان پێی هێناوە ئێمەی پێی ڕاستیپۆشین!“`,c:`شوێن بەشەرێک لە خۆمان بکەوین؟`,d:`خەڵک تەنیا وەک سێبەری دوور و بێڕوخسار دەردەکەون. جلوبەرگ، ژمارە و جووڵەیان هەڵبژاردنی هونەرین.`}},"she-camel":{name:`وشترمێکە`,sections:{a:`ئەمە وشترمێی خودایە، بۆ ئێوە نیشانەیەکی تایبەتە، دەی لێی گەڕێن لە زەویی خودادا بخوات. بەخراپییش دەستتان پێی مەگەیەنن، ئەگینا ئەشکەنجەیەکی پڕژان دەتانگرێتەوە.`,b:`بەدڵنیاییەوە ئێمە نێردەری وشترمێیەکی تایبەتین، وەک هەڵسەنگاندنێکی سەخت بۆیان، دەی (ئەی ساڵح) چاوەڕێیان بکە و خۆت زۆر ڕابگرە.`,c:`ناوی ”وشترمێی خودا“ (ناقة الله)ی لێ نراوە، دەستەواژەیەک کە ڕاڤەکاران بە ڕێزلێنانی ئەو وەک نیشانەی خودا ڕوونی دەکەنەوە. ئەو گێڕانەوانەی باسی سەرچاوەیەکی موعجیزەئامێز دەکەن، وەک دەرچوون لە بەردێک، لە چیڕۆکە دواترەکانەوە هاتوون، نەک لە قورئانەوە و پیشان نادرێن.`,d:`شێوەکەی — وشترێکی یەک کۆپانی ڕەنگ لمی — هەروەها جۆری جووڵەکەی هەڵبژاردنی هونەرین؛ قورئان وەسفیان ناکات.`}},well:{name:`بیرەکە و ئاخوڕەکان`,sections:{a:`ئەمە وشترمێیەکی تایبەتە؛ ڕۆژی ئاوخواردنەوەی خۆی جیاوازە لەو ڕۆژەی کە ئێوە ئاوی تێدا دەخۆنەوە.`,b:`گەرمەهەواڵیان پێ بدە کە ئاوەکە لەنێوانیاندا دابەشکراوە؛ هەریەکەو لە نۆرەنۆشینی خۆیدا ئامادە بێت.`,c:lf,d:cf,e:`بیرەکە، چوارچێوە دارینەکەی و ئاخوڕە بەردینەکان داهێنراون. ئایەتەکان باسی بەشی ئاوخواردنەوە دەکەن و ناوی بیر نابەن.`}},pasture:{name:`لەوەڕگاکە`,sections:{a:`دەی لێی بگەڕێن لە زەویی خودادا بخوات و بەخراپی دەستی پێ مەگەیەنن، ئەگەرنا ئەشکەنجەیەکی زۆر نزیک دەتانگرێتەوە!`,b:`ئیدی بانگی هاودەمەکەیان کرد، دەستبەجێ هەنگاوی نا و پەلپەلی کرد.`,c:`سەرەڕای ئاگادارکردنەوەکە، پەلپەلیان کرد و لە فەرمانی پەروەردگاریان لاسار بوون.`,d:`قورئان ناڵێت ئەمە لە کوێ ڕوویدا؛ لەوەڕگاکە داهێنراوە. دیمەنەکە تەنیا لە دوورەوە و بێ وردەکاری پیشان دەدرێت.`}},"the-cry":{name:`شاگرمەکە`,sections:{a:`ئەوانەیش کە زوڵمیان کرد شاگرمە گرتنی، دەستبەجێ لە خانووەکانیان تەخت بوون.`,b:`سەرئەنجام، هەژینەکە گرتنی و لە خانووەکەیاندا تەخت بوون.`,c:`بۆیە تریشقەی ئەشکەنجەی ڕسواکەر گرتنی بەهۆی ئەوەوە کە پەیدایان دەکرد.`,d:`سەبارەت بە سەموود: بە ڕۆچووەکە لەنێو برا.`,e:uf,f:df}},ruins:{name:`شەوگە چۆڵەکان`,sections:{a:`دەی ئەوە شەوگەکانیانە، بەهۆی ئەوەوە چۆڵوهۆڵە کە زوڵمیان کرد. بەڕاستی لەوەدا نیشانەیەکی تایبەت بۆ هەر قەومێک هەیە کە بزانن.`,b:`وەک ئەوە بوو کە لەوێدا هەر نەیانگوزەراندبێت. بەدڵنیاییەوە سەموود پەروەردگاریان ژێرەو کرد. ئاگاداری! سەموود لە میهر دوور خرایەوە.`,c:`سەرئەنجام پەروەردگاریان ئەوانی بەهۆی کلکەتاوانیانەوە کوتی، ئیدی تەختی کرد.`,d:ff,e:`کام بینا کەوتن و چۆن، هەڵبژاردنێکی هونەرییە؛ شەوگە تاشراوەکان بە وەستاوی بەڵام چۆڵ پیشان دەدرێن.`}},deliverance:{name:`ڕێگای دەرچوون لە دۆڵەکە`,sections:{a:`جا کە فەرمانمان هات، ساڵح و ئەوانەمان لەگەڵیدا ڕزگار کرد کە ئیمانیان هێنابوو بەمیهرێکی تایبەت لە ئێمەوە لەدەست سەرشۆڕیی ئەو ڕۆژە. بەڕاستی پەروەردگارت بەهێز و پڕشکۆیە.`,b:`ئەوانەیشمان ڕزگار کرد کە ئیمانیان هێنابوو و خۆیان دەپاراست.`,c:`قورئان وەسفی ناکات ئاساییشبەخشان چۆن ڕزگار کران. پیشاندانیان کە پێش بەرەبەیان بەم ڕێگایەدا دەڕۆن هەڵبژاردنێکی هونەرییە؛ هەواڵدەر ساڵح وێنا ناکرێت.`}}},reflection:{one:`پەیامەکە: ساڵح بانگی قەومەکەی کرد بۆ بەندایەتیی تەنیا خودا و گەڕانەوە بۆ لای ئەو بە تۆبەوە.`,bounty:`یادکردنەوەی نیعمەتەکان: ئەو باخ و کانی و کێڵگە و دارخورمایانەیان بیر خرایەوە کە لێیان بەهرەمەند دەبوون و لێزانییان لە تاشینی شاخەکاندا و پێیان گوترا لە زەویدا تێکدەری بڵاو مەکەنەوە.`,sign:`نیشانە هەڵسەنگاندنە: وشترمێکە وەک نیشانە و هەڵسەنگاندنێک نێردرا، لەگەڵ ڕێنمایییەکی ڕوون بۆ دابەشکردنی ئاوەکە و ئازارنەدانی.`,pride:`لووتبەرزی: گەورەکان گاڵتەیان بە پەیامەکە و بەوانە کرد کە ئیمانیان پێی هێنا و بەدبەخترینیان هەستا.`,respite:`مۆڵەت: دوای ئەوەی پەلپەل کرا، پێیان گوترا سێ ڕۆژ لە خانووەکانیاندا ڕابوێرن — ئاگادارکردنەوەیەک کە بەدرۆ نەدەخرایەوە.`,saved:`ڕزگاربوون: ساڵح و ئەوانەی لەگەڵیدا ئیمانیان هێنابوو ڕزگار کران.`,lesson:`نیشانەیەک: شەوگە چۆڵەکانیان وەک نیشانەیەک دەمێننەوە بۆ ئەو کەسانەی دەزانن.`,weeping:ff}},mf={app:{title:`سەموود و وشترمێکە`,documentTitle:`سەموود و وشترمێکە — گەشتێکی قورئانیی کارلێکەر`,tagline:`گەشتێکی کارلێکەری سێڕەهەندی بە نێو گێڕانەوەی قورئاندا`,loading:{title:`ئامادەکردنی سیمولەیشنەکە`,renderer:`دەستپێکردنی وێنەکێش`,terrain:`شێوەدانی دۆڵەکە`,rocks:`تاشینی بەردەکە`,settlement:`بنیادنانی نیشتەجێگەکە`,vegetation:`چاندنی باخەکان`,camel:`شێوەدانی وشترمێکە`,people:`دانانی کەسەکان`,atmosphere:`ڕەنگکردنی ئاسمان`,audio:`ئامادەکردنی دەنگ`,shaders:`ئامادەکردنی شەیدەرەکان`,ready:`ئامادەیە`},toasts:{edge:`گەیشتوویتە لێواری ناوچە سیمولەیشنکراوەکە.`,qualityReload:`وردەکاریی بەرد و زەوی و ڕووەکەکان دوای نوێکردنەوەی پەڕەکە دەگۆڕێن.`,audioBlocked:`دەنگ لەلایەن وێبگەڕەکەوە ڕێگری لێ کراوە. بۆ هەڵکردنی، لە هەر شوێنێک بدە.`,sensitiveHidden:`کامێراکە ڕوو وەردەگێڕێت؛ گێڕانەوەکە بەردەوام دەبێت.`}},intro:{kicker:`سیمولەیشنێکی قورئانیی کارلێکەر`,lead:`بە نێو بونیادنانەوەیەکی هونەریی گێڕانەوەی هەواڵدەر ساڵح (سڵاوی خودای لێ بێت) و قەومی سەمووددا بگەڕێ، وەک لە قورئاندا هاتووە: شەوگەکانیان کە لە شاخەکاندا تاشراون، بانگەوازەکەی بۆیان، ئەو وشترمێیەی وەک نیشانە نێردرا، دابەشکردنی ئاوەکە، کوشتنی، سێ ڕۆژەکە و ئەو ئەشکەنجەیەی گرتنی.`,legendTitle:`ئەوەی دەیبینیت چۆن بخوێنیتەوە`,depiction:`لە ڕووی ڕێزەوە، هەواڵدەر ساڵح وێنا ناکرێت. کەسانی دیکە تەنیا وەک سێبەری دوور و بێڕوخسار دەردەکەون.`,camelNote:`قورئان وەسفی شێوەی وشترمێکە ناکات و ناڵێت لە کوێوە هاتووە؛ شێوەکەی لێرەدا هەڵبژاردنێکی هونەرییە.`,sensitiveNote:`بەشی ٦ باسی کوشتنی وشترمێکە دەکات. تەنیا لە دوورەوە و بێ وردەکاری پیشان دەدرێت و دەتوانیت هەڵبژێریت کە ڕوو وەرگێڕیت.`,begin:`دەستپێکردنی گەشتی ڕێنموونیکراو`,beginHint:`نزیکەی ١١ خولەک، لەگەڵ ئایەت و ژێرنووس`,explore:`گەڕانی ئازاد`,exploreHint:`بە دۆڵەکەدا بگەڕێ و سەیری شوێن و شتەکان بکە`,chapters:`بەشەکان`,settings:`ڕێکخستنەکان`,controls:`کۆنترۆڵەکان`,about:`دەربارە و سەرچاوەکان`,exit:`گەڕانەوە بۆ ماڵپەڕە سەرەکییەکە`,soundNote:`ئەم ئەزموونە دەنگی دەوروبەری تێدایە. دەتوانیت لە ڕێکخستنەکاندا بیکوژێنیتەوە.`},hud:{chapterOf:`بەشی {n} لە {total}`,references:`سەرچاوەکان`,readVerses:`خوێندنەوەی ئایەتەکان`,verses:`ئایەتەکان`,chapters:`بەشەکان`,help:`یارمەتی`,settings:`ڕێکخستنەکان`,pause:`لیستی وەستان`,reflection:`تێڕامان`,inspectKey:`E`,inspect:`سەیرکردن`,inspectWhat:`سەیرکردن: {name}`,watchChapter:`سەیرکردنی ئەم بەشە`,narration:`گێڕانەوە`,captionHint:`بۆ خوێندنەوەی ئایەتەکان لە ژێرنووسەکە بدە`,herDay:`ڕۆژی ئاوخواردنەوەی وشترمێکە (الشعراء: ١٥٥)`,theirDay:`ڕۆژی ئاوخواردنەوەی خەڵکەکە (الشعراء: ١٥٥)`,warningDay:`ڕۆژی {n} لە سێ ڕۆژ (هود: ٦٥)`},transport:{prev:`بەشی پێشوو`,next:`بەشی دواتر`,play:`لێدان`,pause:`وەستاندن`,replay:`دووبارەکردنەوەی بەش`,skip:`بازدان بۆ بەشی دواتر`,explore:`لێرەوە بگەڕێ`,exploreHint:`گەشتی ڕێنموونیکراو جێبهێڵە و پیاسە بکە`,progress:`پێشکەوتنی بەش`,speed:`خێرایی لێدان`},sensitive:{title:`پێش ئەم بەشە`,body:`ئەم بەشە باسی کوشتنی وشترمێکە دەکات (الأعراف: ٧٧؛ القمر: ٢٩؛ الشمس: ١٤). تەنیا لە دوورەوە پیشان دەدرێت، وەک سێبەر، بێ برین و بێ وردەکاری. هەروەها دەتوانیت ڕێگە بدەیت کامێراکە ڕوو وەرگێڕێت لە کاتێکدا ئایەتەکان دەخرێنە ڕوو.`,watch:`سەیرکردن لە دوورەوە`,hidden:`تەنیا گێڕانەوە (کامێراکە ڕوو وەردەگێڕێت)`,skip:`بازدان بۆ بەشی دواتر`,remember:`هەڵبژاردنەکەم لەبیر بێت (لە ڕێکخستنەکاندا دەگۆڕدرێت)`},panels:{close:`داخستن`,back:`گەڕانەوە`,infoReadVerses:`خوێندنەوەی ئایەتەکان`,versesTitle:`ئایەتەکان`,versesThisChapter:`ئەم بەشە`,versesAll:`بڕگە سەرەکییەکان`,versesSupporting:`ئایەتە پشتگیرەکان`,versesArabicSource:`عەرەبی: دەقی قورئانی تەنزیل (ڕێنووسی عوسمانی، وەشانی ١.١)، tanzil.net — Creative Commons Attribution 3.0، وەک خۆی بەبێ گۆڕانکاری.`,versesTranslationSource:`کوردی: وەرگێڕانی هێڤی، وەرگێڕ: ئەلەند کاوە عەلی ئەحمەد — هەموو مافەکان پارێزراون؛ بە ڕێپێدانی وەرگێڕ بەکار هاتووە.`,tafsirLabel:`التفسير الميسر:`,versesNote:`وەرگێڕانی هێڤی وەک خۆی پیشان دەدرێت، لەگەڵ ئەو زیادکراوانەی کە وەرگێڕ لەنێو کەوانەدا داینابن. وەرگێڕان واتا دەگەیەنێت؛ تەنیا دەقە عەرەبییەکە قورئانە.`,tanzilLink:`سەردانی tanzil.net بکە`,chaptersTitle:`بەشەکان`,chapterCurrent:`بەشی ئێستا`,chapterGo:`چوون بۆ بەشی {n}`,pauseTitle:`وەستێنراوە`,resume:`بەردەوامبوون`,restartChapter:`دەستپێکردنەوەی ئەم بەشە`,restartAll:`دەستپێکردنەوە لە سەرەتاوە`,mainMenu:`لیستی سەرەکی`,exitSite:`گەڕانەوە بۆ ماڵپەڕە سەرەکییەکە`,reflectionTitle:`تێڕامان`,reflectionIntro:`ئەوەی گێڕانەوەکە جەختی لەسەر دەکاتەوە، بە پوختی لە ئایەتە ئاماژەپێکراوەکانەوە. ئەم پوختانە وەرگێڕان نین.`},settings:{title:`ڕێکخستنەکان`,language:`زمان`,languageNote:`گۆڕینی زمان پەڕەکە نوێ دەکاتەوە.`,graphics:`گرافیک`,quality:`کوالیتیی گرافیک`,qualityAuto:`خۆکار`,qualityLow:`نزم (باشترین بۆ مۆبایلە کۆنەکان)`,qualityMedium:`مامناوەند`,qualityHigh:`بەرز`,qualityNote:`ڕوونی وێنە خۆکارانە دەگونجێنرێت بۆ ئەوەی جووڵە نەرم بمێنێتەوە.`,sound:`دەنگ`,soundOn:`دەنگ هەڵکراوە`,volume:`بەرزیی دەنگ`,comfort:`ئاسوودەیی و دەستڕاگەیشتن`,motion:`کەمکردنەوەی جووڵە`,motionSystem:`پەیڕەوی ڕێکخستنی سیستەم`,motionOn:`هەڵکراو`,motionOff:`کوژاوە`,motionNote:`کامێرای ئارامتر، لەرزینی نەرمتر، بریسکەیەکی کاڵتر، بێ جووڵەی ڕووکار.`,sensitive:`هێرشکردنە سەر وشترمێکە (بەشی ٦)`,sensitiveAsk:`پێش بەشەکە بپرسە`,sensitiveDistant:`لە دوورەوە پیشانی بدە`,sensitiveHidden:`تەنیا گێڕانەوە (کامێراکە ڕوو وەردەگێڕێت)`,markers:`پیشاندانی نیشانە لەسەر شوێنە سەیرکراوەکان`,textSize:`قەبارەی نووسین`,textNormal:`ئاسایی`,textLarge:`گەورە`,textLarger:`گەورەتر`},help:{title:`کۆنترۆڵەکان`,desktop:`تەختەکلیل و ماوس`,touch:`شاشەی دەستلێدان`,guidedTitle:`گەشتی ڕێنموونیکراو`,guided:`کامێراکە خۆی دەجووڵێت لە کاتێکدا ژێرنووسەکان دەڕۆن. بە شریتەکەی خوارەوە دەتوانیت ڕابگریت، دووبارەی بکەیتەوە، بازبدەیت یان گەشتی ڕێنموونیکراو جێبهێڵیت. بۆ زانیاریی زیاتر کرتە لە شوێنە دیارکراوەکان بکە یان لێیان بدە — لە کاتی خوێندنەوەدا گەشتەکە ڕادەگیرێت.`,rows:[[`E یان کرتە`,`سەیرکردنی ئەوەی نیشاندەرەکەی لەسەرە`],[`Esc`,`ئازادکردنی ماوس / داخستنی پانێڵ / وەستان`],[`Space`,`لێدان یان وەستاندنی گەشتی ڕێنموونیکراو`],[`N / B`,`بەشی دواتر / پێشوو (ڕێنموونیکراو)`],[`V`,`خوێندنەوەی ئایەتەکانی ئەم بەشە`],[`C`,`بەشەکان`],[`H`,`ئەم یارمەتییە`],[`P`,`لیستی وەستان`]],touchRows:[[`لێدان لە شوێنێک یان نیشانەیەک`,`سەیرکردنی`],[`دوگمەی سەیرکردن`,`سەیرکردنی ئەوەی لە ناوەڕاستدایە`]],tip:`ئەڵقە درەوشاوەکان ئەو شوێنانە دیاری دەکەن کە دەتوانیت سەیریان بکەیت. دەتوانیت بچیتە ناو هەندێک لە شەوگە تاشراوەکانەوە. دەتوانیت لە ڕێکخستنەکاندا ئەڵقەکان بکوژێنیتەوە.`},about:{title:`دەربارە و سەرچاوەکان`,purposeTitle:`مەبەست`,purpose:`وێناکردنێکی فێرکاری و بەڕێزی گێڕانەوەی هەواڵدەر ساڵح و سەموود لە قورئاندا (الأعراف: ٧٣–٧٩؛ هود: ٦١–٦٨؛ الشعراء: ١٤١–١٥٩؛ النمل: ٤٥–٥٣؛ القمر: ٢٣–٣١؛ الشمس: ١١–١٥)، لەگەڵ ئایەتی پشتگیر لە (الحجر: ٨٠–٨٤؛ فصلت: ١٧–١٨؛ الذاريات: ٤٣–٤٥؛ الحاقة: ٤–٥؛ الفجر: ٩). بونیادنانەوەیەکی مێژوویی یان شوێنەوارناسی نییە.`,labelsTitle:`ناونیشانەکان`,depictionTitle:`وێناکردن`,depiction:`هەواڵدەر ساڵح هەرگیز وێنا ناکرێت — نە پەیکەر، نە ڕوخسار، نە دەنگ؛ قسەکانی تەنیا وەک بڕگەی وشە بە وشەی وەرگێڕانی هێڤی، لەگەڵ ئاماژەی ئایەتەکان، دەردەکەون. کەسانی دیکە سێبەری دوور و بێڕوخسارن. شێوەی وشترمێکە هەڵبژاردنێکی هونەرییە. کوشتنی تەنیا لە دوورەوە پیشان دەدرێت و دەتوانرێت بازی بەسەردا بدرێت؛ هیچ برینێک، هیچ تەرمێک و هیچ ئازارێک پیشان نادرێت.`,locationTitle:`شوێن`,location:`قورئان شوێنی نیشتەجێگەی سەموود دیاری ناکات. زۆرێک لە زانایان بە حیجرەوەی دەبەستنەوە لە باکووری ڕۆژئاوای نیمچەدوورگەی عەرەب (الحجر: ٨٠)؛ دۆڵەکەی ئەم سیمولەیشنە داهێنراوە و نوێنەرایەتیی هیچ شوێنێکی ڕاستەقینە ناکات.`,textsTitle:`دەقەکان`,arabic:`دەقی عەرەبی: دەقی قورئانی تەنزیل (عوسمانی، وەشانی ١.١)، tanzil.net، CC BY 3.0، وەک خۆی گوازراوەتەوە و ئایەت بە ئایەت لەگەڵ کۆپییەکی دووەم (api.alquran.cloud) و دەقی کۆمەڵگەی پاشا فەهد (api.quran.com) بەراورد کراوە.`,translation:`وەرگێڕانی کوردی: وەرگێڕانی هێڤی (وەرگێڕانی واتاکانی قورئان بۆ کوردیی ناوەندی)، وەرگێڕ: ئەلەند کاوە عەلی ئەحمەد؛ بە ڕێپێدانی وەرگێڕ بەکار هاتووە. ئایەتی ٥٩ی سورەتی الإسراء لەم ئەزموونەدا نییە، چونکە کۆپییە دیجیتاڵییە باوەکەی وەرگێڕانە ئینگلیزییەکەی ئەو ئایەتە ناتەواوە.`,hadith:`دوو گێڕانەوە لە صەحیحی بوخاری (ژمارە ٣٣٧٩ و ٣٣٨٠، بە ژمارەکردنی sunnah.com) بە واتا گێڕدراونەتەوە و ناونیشانی ”ڕاڤە“یان لەسەرە.`,tanzilNotice:`ئاگاداریی مافی بڵاوکردنەوەی تەنزیل (وەک پێویستە دووبارە کراوەتەوە):`,assetsTitle:`کەرەستەکان`,assets:`هەموو مۆدێلە سێڕەهەندییەکان — وشترمێکەیش — هەروەها هەموو ڕووپۆش و دەنگەکان بە کۆد لە وێبگەڕەکەتدا دروست دەکرێن. فۆنتی عەرەبی Amiri Quran ـە (SIL Open Font License 1.1) و فۆنتی کوردی و عەرەبیی ڕووکار Vazirmatn ـە (SIL Open Font License 1.1)، هەردووکیان لەگەڵ ماڵپەڕەکەدا هاتوون. هیچ زانیارییەک کۆ ناکرێتەوە؛ ڕێکخستنەکان تەنیا لە وێبگەڕەکەتدا هەڵدەگیرێن.`,limitsTitle:`سنوورەکان`,limits:`دووری، قەبارە، بیناکان، کەشوهەوا، کات و شێوەی شوێنەکان و خەڵکەکە و وشترمێکە هەڵبژاردنی هونەرین. زنجیرەی ڕووداوەکان بونیادنانەوەیەکی سینەماییە، نەک سیمولەیشنێکی فیزیایی یان جیۆلۆجی.`},complete:{title:`گەشتەکە تەواو بوو`,body:`شوێن گێڕانەوەی ساڵح و وشترمێکە و سەموود کەوتیت، وەک لە قورئاندا هاتووە.`,explore:`گەڕانی ئازاد`,restart:`دووبارە سەیرکردن لە سەرەتاوە`,passages:`خوێندنەوەی هەموو بڕگەکان`,reflection:`تێڕامان`},fallback:{noWebglTitle:`گرافیکی سێڕەهەندی بەردەست نییە`,noWebgl:`ئەم سیمولەیشنە پێویستی بە WebGL 2 هەیە، کە ئەم وێبگەڕە یان ئامێرە دابینی ناکات (یان کوژاوەتەوە). هێشتا دەتوانیت چیڕۆکەکە و ئایەتەکان لە خوارەوە بخوێنیتەوە.`,lostTitle:`گرافیکەکە وەستا`,lost:`وێبگەڕەکە گرافیکە سێڕەهەندییەکەی وەستاند، زۆرجار لەبەر ئەوەی بیرگەی ئامێرەکە کەم بووەتەوە. بۆ بەردەوامبوون پەڕەکە نوێ بکەرەوە، یان چیڕۆکەکە لە خوارەوە بخوێنەوە.`,errorTitle:`هەڵەیەک ڕوویدا`,error:`سیمولەیشنەکە نەیتوانی دەست پێ بکات. دەتوانیت پەڕەکە نوێ بکەیتەوە، یان چیڕۆکەکە و ئایەتەکان لە خوارەوە بخوێنیتەوە.`,reload:`نوێکردنەوە`,storyTitle:`چیڕۆکەکە، بەش بە بەش`,readVerses:`خوێندنەوەی ئایەتەکان`}},hf=`Many Muslim scholars identify the al-Hijr of 15:80 with the region of al-Hijr (Hegra) in north-west Arabia, and a report in Sahih al-Bukhari (no. 3379) calls al-Hijr “the land of Thamud”. The Quran gives no map. The monumental tombs visible there today were carved by the Nabataeans around the first centuries BCE and CE, and historians discuss how they relate to the Thamud of the Quran. The valley shown here is invented.`,gf=`A report in Sahih al-Bukhari (no. 3379) relates that when the Prophet Muhammad’s companions stopped at al-Hijr, he told them to pour away the water they had drawn there and to take water only from the well from which the she-camel used to drink.`,_f=`Many commentators understood the “appointed day” as alternate days: one day for her and one for the people and their flocks. The verses do not give any further schedule.`,vf=`The verses name what overtook Thamud as al-ṣayḥa, the Cry or Shout (11:67, 54:31), al-rajfa, the earthquake or trembling (7:78), al-ṣāʿiqa, the thunderbolt (41:17, 51:44), and al-ṭāghiya, the overwhelming (69:5, which Pickthall renders “the lightning”). Commentators commonly read these as one event described in different aspects.`,yf=`This sequence — the darkening, the flash, the sound, the shaking, the falling stones and the dust — is a cinematic reconstruction. The Quran does not describe its physical mechanism, and no people or bodies are shown.`,bf=`A report in Sahih al-Bukhari (no. 3380) relates that when the Prophet Muhammad passed al-Hijr, he told his companions not to enter the dwellings of those who had wronged themselves except in tears, lest what befell them befall them too.`,xf={en:{lang:`en`,dir:`ltr`,digits:`latn`,quote:[`“`,`”`],ui:{app:{title:`Thamud and the She-Camel`,documentTitle:`Thamud and the She-Camel — An Interactive Quranic Journey`,tagline:`An interactive 3D journey through the Quranic account`,loading:{title:`Preparing the simulation`,renderer:`Starting the renderer`,terrain:`Shaping the valley`,rocks:`Carving the rock`,settlement:`Building the settlement`,vegetation:`Planting the gardens`,camel:`Shaping the she-camel`,people:`Placing figures`,atmosphere:`Painting the sky`,audio:`Preparing sound`,shaders:`Compiling shaders`,ready:`Ready`},toasts:{edge:`You have reached the edge of the simulated area.`,qualityReload:`Rock, terrain and plant detail change after reloading the page.`,audioBlocked:`Sound is blocked by the browser. Tap anywhere to enable it.`,sensitiveHidden:`The camera looks away; the narration continues.`}},intro:{kicker:`An interactive Quranic simulation`,lead:`Walk through an artistic reconstruction of the account of Prophet Salih, peace be upon him, and the people of Thamud as told in the Quran: their dwellings carved in the mountains, his call to them, the she-camel sent as a sign, the sharing of the water, her killing, the three days, and the punishment that overtook them.`,legendTitle:`How to read what you see`,depiction:`Out of respect, Prophet Salih is not depicted. Other people appear only as distant, faceless silhouettes.`,camelNote:`The Quran does not describe the she-camel’s appearance or say where she came from; her look here is an artistic choice.`,sensitiveNote:`Chapter 6 refers to the killing of the she-camel. It is shown only at a distance, without detail, and you can choose to look away.`,begin:`Begin guided journey`,beginHint:`About 11 minutes, with verses and captions`,explore:`Explore freely`,exploreHint:`Walk the valley and inspect places and objects`,chapters:`Chapters`,settings:`Settings`,controls:`Controls`,about:`About & sources`,exit:`Return to the main website`,soundNote:`This experience has ambient sound. You can turn it off in Settings.`},hud:{chapterOf:`Chapter {n} of {total}`,references:`References`,readVerses:`Read the verses`,verses:`Verses`,chapters:`Chapters`,help:`Help`,settings:`Settings`,pause:`Pause menu`,reflection:`Reflection`,inspectKey:`E`,inspect:`Inspect`,inspectWhat:`Inspect: {name}`,watchChapter:`Watch this chapter`,narration:`Narration`,captionHint:`Tap the caption to read the verses`,herDay:`Her day to drink (26:155)`,theirDay:`The people’s day to drink (26:155)`,warningDay:`Day {n} of three (11:65)`},transport:{prev:`Previous chapter`,next:`Next chapter`,play:`Play`,pause:`Pause`,replay:`Replay chapter`,skip:`Skip to the next chapter`,explore:`Explore here`,exploreHint:`Leave the guided journey and walk around`,progress:`Chapter progress`,speed:`Playback speed`},sensitive:{title:`Before this chapter`,body:`This chapter refers to the killing of the she-camel (7:77, 54:29, 91:14). It is shown only from a distance, as silhouettes, with no wound or detail. You may also let the camera look away while the verses are given.`,watch:`Watch from a distance`,hidden:`Narration only (camera looks away)`,skip:`Skip to the next chapter`,remember:`Remember my choice (can be changed in Settings)`},panels:{close:`Close`,back:`Back`,infoReadVerses:`Read the verses`,versesTitle:`The verses`,versesThisChapter:`This chapter`,versesAll:`Main passages`,versesSupporting:`Supporting verses`,versesArabicSource:`Arabic: Tanzil Quran Text (Uthmani script, v1.1), tanzil.net — Creative Commons Attribution 3.0, reproduced verbatim.`,versesTranslationSource:`English: Mohammed Marmaduke Pickthall, The Meaning of the Glorious Koran (1930) — public domain.`,tafsirLabel:`Al-Tafsir al-Muyassar:`,versesNote:`Pickthall’s English is archaic and is shown exactly as published, including his bracketed additions. A translation conveys the meaning; only the Arabic is the Quran.`,tanzilLink:`Visit tanzil.net`,chaptersTitle:`Chapters`,chapterCurrent:`Current chapter`,chapterGo:`Go to chapter {n}`,pauseTitle:`Paused`,resume:`Resume`,restartChapter:`Restart this chapter`,restartAll:`Restart from the beginning`,mainMenu:`Main menu`,exitSite:`Return to the main website`,reflectionTitle:`Reflection`,reflectionIntro:`What the account emphasises, summarised from the cited verses. These summaries are not a translation.`},settings:{title:`Settings`,language:`Language`,languageNote:`Changing the language reloads the page.`,graphics:`Graphics`,quality:`Graphics quality`,qualityAuto:`Automatic`,qualityLow:`Low (best for older phones)`,qualityMedium:`Medium`,qualityHigh:`High`,qualityNote:`Resolution adapts automatically to keep motion smooth.`,sound:`Sound`,soundOn:`Sound on`,volume:`Volume`,comfort:`Comfort & accessibility`,motion:`Reduce motion`,motionSystem:`Follow system setting`,motionOn:`On`,motionOff:`Off`,motionNote:`Calmer camera, gentler shaking, a dimmer flash, no interface animations.`,sensitive:`The attack on the she-camel (chapter 6)`,sensitiveAsk:`Ask before the chapter`,sensitiveDistant:`Show from a distance`,sensitiveHidden:`Narration only (camera looks away)`,markers:`Show markers on inspectable places`,textSize:`Text size`,textNormal:`Normal`,textLarge:`Large`,textLarger:`Larger`},help:{title:`Controls`,desktop:`Keyboard and mouse`,touch:`Touch screen`,guidedTitle:`Guided journey`,guided:`The camera moves by itself while the captions play. Use the bar at the bottom to pause, replay, skip or leave the guided journey. Click or tap highlighted places to learn more — the journey pauses while you read.`,rows:[[`E or click`,`Inspect what you point at`],[`Esc`,`Release the mouse / close a panel / pause`],[`Space`,`Play or pause the guided journey`],[`N / B`,`Next / previous chapter (guided)`],[`V`,`Read the verses for this chapter`],[`C`,`Chapters`],[`H`,`This help`],[`P`,`Pause menu`]],touchRows:[[`Tap a place or marker`,`Inspect it`],[`Inspect button`,`Inspect what is in the centre`]],tip:`Glowing rings mark places you can inspect. Some carved dwellings can be entered. You can turn the rings off in Settings.`},about:{title:`About & sources`,purposeTitle:`Purpose`,purpose:`An educational, respectful visualisation of the account of Prophet Salih and Thamud in the Quran (Al-A’raf 7:73–79, Hud 11:61–68, Ash-Shu’ara 26:141–159, An-Naml 27:45–53, Al-Qamar 54:23–31, Ash-Shams 91:11–15, with supporting verses from 15:80–84, 41:17–18, 51:43–45, 69:4–5 and 89:9). It is not a historical or archaeological reconstruction.`,labelsTitle:`The labels`,depictionTitle:`Depiction`,depiction:`Prophet Salih is never depicted — no figure, face or voice; his words appear only as verbatim quotations of the translation, with references. Other people are distant, faceless silhouettes. The she-camel’s appearance is an artistic choice. Her killing is shown only at a distance and can be skipped; no injury, no bodies and no suffering are shown.`,locationTitle:`Location`,location:`The Quran does not give the location of Thamud’s settlement. Many scholars associate it with al-Hijr in north-west Arabia (15:80); the valley in this simulation is invented and does not represent any real site.`,textsTitle:`Texts`,arabic:`Arabic text: Tanzil Quran Text (Uthmani, v1.1), tanzil.net, CC BY 3.0, copied verbatim and cross-checked verse by verse against a second copy (api.alquran.cloud) and the King Fahd Complex text (api.quran.com).`,translation:`English translation: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; three digital copies compared. Verse 17:59 is not included because the common digital copy of its translation is incomplete.`,hadith:`Two reports from Sahih al-Bukhari (nos. 3379 and 3380, sunnah.com numbering) are paraphrased and labelled “Interpretation”.`,tanzilNotice:`Tanzil copyright notice (reproduced as required):`,assetsTitle:`Assets`,assets:`All 3D models — including the she-camel — and all textures and sounds are generated by code in your browser. The Arabic font is Amiri Quran (SIL Open Font License 1.1), bundled with the site. No data is collected; settings are stored only in your browser.`,limitsTitle:`Limitations`,limits:`Distances, sizes, buildings, weather, timing and the appearance of places, people and the she-camel are artistic choices. The event sequence is a cinematic reconstruction, not a physical or geological simulation.`},complete:{title:`The journey is complete`,body:`You have followed the account of Salih, the she-camel and Thamud as told in the Quran.`,explore:`Explore freely`,restart:`Watch again from the beginning`,passages:`Read all the passages`,reflection:`Reflection`},fallback:{noWebglTitle:`3D graphics are not available`,noWebgl:`This simulation needs WebGL 2, which this browser or device does not provide (or it is turned off). You can still read the story and the verses below.`,lostTitle:`The graphics stopped`,lost:`The browser stopped the 3D graphics, often because the device ran low on memory. Reload to continue, or read the story below.`,errorTitle:`Something went wrong`,error:`The simulation could not start. You can reload, or read the story and the verses below.`,reload:`Reload`,storyTitle:`The story, chapter by chapter`,readVerses:`Read the verses`}},content:{sourceKinds:{quran:{label:`Quran`,description:`A verbatim excerpt from the Pickthall translation of the cited verse.`},summary:{label:`Quranic summary`,description:`A plain summary of what the cited verses state.`},interpretation:{label:`Interpretation`,description:`A view of commentators or a report from the hadith collections, attributed; not stated in the Quran itself.`},reconstruction:{label:`Reconstruction`,description:`An artistic choice made for this simulation, not a historical record.`}},chapters:{settlement:{title:`The Settlement of Thamud`,subtitle:`Dwellings hewn in the mountains`,cues:{s1:`This valley, its carved dwellings, its houses and its people are an artistic reconstruction. The Quran does not name the site, give its location or describe the layout of the town.`,s2:`Ye choose castles in the plains and hew the mountains into dwellings.`,s3:`In gardens and watersprings.`,s4:`And tilled fields and heavy-sheathed palm-trees,`,s5:`And with (the tribe of) Thamud, who clove the rocks in the valley;`,s6:`And they used to hew out dwellings from the hills, (wherein they dwelt) secure.`,s7:hf}},message:{title:`Salih’s Message`,subtitle:`A call to worship God alone`,cues:{m1:`And to (the tribe of) Thamud (We sent) their brother Salih. He said: O my people! Serve Allah. Ye have no other Allah save Him.`,m2:`He brought you forth from the earth and hath made you husband it. So ask forgiveness of Him and turn unto Him repentant. Lo! my Lord is Nigh, Responsive.`,m3:`Will ye be left secure in that which is here before us,`,m4:`Though ye hew out dwellings in the mountain, being skilful?`,m5:`And I ask of you no wage therefor; my wage is the concern only of the Lord of the Worlds.`,m6:`So remember (all) the bounties of Allah and do not evil, making mischief in the earth.`,m7:`Out of respect, Prophet Salih is not depicted. His words appear only as quotations of the translation, with their references. The gathering in the square is an artistic depiction.`}},response:{title:`The People Respond`,subtitle:`Two parties disputing`,cues:{r1:`After Salih called them to worship God, his people became two parties disputing with one another.`,r2:`The chieftains of his people, who were scornful, said unto those whom they despised, unto such of them as believed: Know ye that Salih is one sent from his Lord? They said: Lo! In that wherewith he hath been sent we are believers.`,r3:`Those who were scornful said: Lo! in that which ye believe we are disbelievers.`,r4:`Dost thou ask us not to worship what our fathers worshipped? Lo! we verily are in grave doubt concerning that to which thou callest us.`,r5:`Is it a mortal man, alone among us, that we are to follow?`,r6:`Thou art but a mortal like us. So bring some token if thou art of the truthful.`,r7:`The two groups are shown only as faceless silhouettes. No individual is identified, and no words are attributed to anyone beyond the verses.`}},sign:{title:`The She-Camel, a Sign`,subtitle:`“The camel of Allah, a token unto you”`,cues:{n1:`The Quran calls her “the camel of Allah” and a sign, but does not say where she came from. Stories that she came out of a rock are not in the Quran and are not shown: here she is simply present among the people.`,n2:`Lo! this is the camel of Allah, a token unto you; so let her feed in Allah's earth, and touch her not with hurt lest painful torment seize you.`,n3:`Lo! We are sending the she-camel as a test for them; so watch them and have patience;`,n4:`The Arabic word āya, which Pickthall renders “token” here and “portent” elsewhere, means a sign — something that points beyond itself. In 26:154–155 the people ask for a token, and the she-camel is the answer.`,n5:`touch her not with harm lest a near torment seize you.`,n6:`Her size, colour and breed are artistic choices — the Quran does not describe them. A dromedary, the one-humped camel of Arabia, is shown.`}},water:{title:`The Water Shared`,subtitle:`Her day at the well, and theirs`,cues:{w1:`(Behold) this she-camel. She hath the right to drink (at the well), and ye have the right to drink, (each) on an appointed day.`,w2:`And inform them that the water is to be shared between (her and) them. Every drinking will be witnessed.`,w3:`And the messenger of Allah said: It is the she-camel of Allah, so let her drink!`,w4:`And touch her not with ill lest there come on you the retribution of an awful day.`,w5:_f,w6:`The well, its troughs and the two days shown here — her day, then the people’s — are an artistic depiction of the sharing the verses describe. Pickthall’s “(at the well)” is his bracketed addition; the verses speak of a share of drink.`,w7:gf,w8:`so let her feed in Allah's earth`}},attack:{title:`The She-Camel Is Hamstrung`,subtitle:`They flouted the commandment of their Lord`,cues:{a1:`What follows is shown at a distance and without detail. You can choose in Settings not to watch it; the verses are given either way.`,a2:`And there were in the city nine persons who made mischief in the land and reformed not.`,a3:`When the basest of them broke forth`,a4:`But they call their comrade and he took and hamstrung (her).`,a5:`So they hamstrung the she-camel, and they flouted the commandment of their Lord`,a6:`But they hamstrung her, and then were penitent.`,a7:`Many commentators held that the nine persons of 27:48 were behind the killing of the she-camel. The verses themselves mention the nine in describing a plot against Salih and his household (27:48–50).`}},warning:{title:`Three Days`,subtitle:`A threat that will not be belied`,cues:{h1:`and they said: O Salih! Bring upon us that thou threatenest if thou art indeed of those sent (from Allah).`,h2:`Enjoy life in your dwelling-place three days! This is a threat that will not be belied.`,h3:`Take your ease awhile.`,h4:`The verses state that three days were given. Nothing is added here about what happened on each of them: only the sky marks the passing days and nights.`,h5:`Swear one to another by Allah that we verily will attack him and his household by night`,h6:`So they plotted a plot: and We plotted a plot, while they perceived not.`,h7:`The speed of the passing days, the stars and the gathering gloom are an artistic depiction of the respite.`}},punishment:{title:`The Punishment`,subtitle:`The Cry at the morning hour`,cues:{p0:`So, when Our commandment came to pass, We saved Salih, and those who believed with him, by a mercy from Us, from the ignominy of that day.`,p1:`The Quran does not say how the believers were saved. Here a small group of faceless figures leaves the valley before dawn. Prophet Salih is not depicted.`,p2:`But the (Awful) Cry overtook them at the morning hour,`,p3:`And the (awful) Cry overtook those who did wrong`,p4:`So the earthquake seized them`,p5:`Lo! We sent upon them one Shout`,p6:`so the bolt of the doom of humiliation overtook them because of what they used to earn.`,p7:vf,p8:yf}},aftermath:{title:`Empty Dwellings`,subtitle:`As though they had not dwelt there`,cues:{f1:`and morning found them prostrate in their dwelling-place.`,f2:`As though they had not dwelt there.`,f3:`See, yonder are their dwellings empty and in ruins because they did wrong.`,f4:`And that which they were wont to count as gain availed them not.`,f5:`And (Salih) turned from them and said: O my people! I delivered my Lord's message unto you and gave you good advice, but ye love not good advisers.`,f6:`and they became as the dry twigs (rejected by) the builder of a cattle-fold.`,f7:`No people are shown after the punishment. The fallen houses, the stones and the dust are an artistic depiction.`}},review:{title:`A Portent`,subtitle:`Reviewing the Quranic account`,cues:{v1:`Lo! herein is indeed a portent, yet most of them are not believers.`,v2:`Lo! herein is indeed a portent for a people who have knowledge.`,v3:`And we saved those who believed and used to ward off (evil).`,v4:`But they denied him, and they hamstrung her, so Allah doomed them for their sin and rased (their dwellings).`,v5:`He dreadeth not the sequel (of events).`,v6:`And lo! thy Lord! He is indeed the Mighty, the Merciful.`,v7:bf}}},objects:{dwellings:{name:`Dwellings carved in the rock`,sections:{a:`Ye choose castles in the plains and hew the mountains into dwellings.`,b:`Though ye hew out dwellings in the mountain, being skilful?`,c:`And they used to hew out dwellings from the hills, (wherein they dwelt) secure.`,d:hf,e:`The carved facades — their frames, pilasters, cornices, windows and steps — are designed for this simulation. They copy no real monument, and their size and number are invented.`}},room:{name:`Inside a carved dwelling`,sections:{a:`The verses say that Thamud hewed dwellings out of the mountains and lived in them in security.`,b:`The room’s size, the bench, the lamp niche and the jars are invented. Lamps burn here only at night while the settlement lives.`,c:`As though they had not dwelt there.`}},castles:{name:`Houses in the plain`,sections:{a:`And remember how He made you viceroys after A'ad and gave you station in the earth. Ye choose castles in the plains`,b:`Thamud are reminded that they succeeded the people of ʿĀd and were given a place in the land, building on its plains and carving its mountains.`,c:`These stone and plaster houses with towers and walled courtyards are an artistic choice; the Quran does not describe their form. After the punishment they are shown in ruins.`}},rocks:{name:`Sandstone outcrops`,sections:{a:`And with (the tribe of) Thamud, who clove the rocks in the valley;`,b:`The tall sandstone outcrops rising from a sandy plain are inspired by the desert landscapes of north-west Arabia, but they reproduce no real place.`}},gardens:{name:`Gardens, springs and fields`,sections:{a:`Will ye be left secure in that which is here before us,`,b:`In gardens and watersprings.`,c:`And tilled fields and heavy-sheathed palm-trees,`,d:`The spring, the date palms with their hanging fruit and the fields of young grain are arranged freely; the verses do not describe the layout.`}},fold:{name:`A fold of dry brushwood`,sections:{a:`Lo! We sent upon them one Shout, and they became as the dry twigs (rejected by) the builder of a cattle-fold.`,b:`Commentators explain the image (hashīm al-muḥtaẓir) as the dry, broken stalks and twigs left by someone building an enclosure for livestock — brittle and trampled.`,c:`This pen of brushwood is shown to illustrate the comparison in the verse; the Quran does not describe it as part of the settlement.`}},square:{name:`The square`,sections:{a:`Salih called his people to worship God alone, to ask His forgiveness, to keep their duty and to obey him.`,b:`So ask forgiveness of Him and turn unto Him repentant. Lo! my Lord is Nigh, Responsive.`,c:`The square and the low ledge of rock are invented settings. Prophet Salih is never depicted; the gathering is an artistic depiction.`}},people:{name:`The people of Thamud`,sections:{a:`Salih’s people divided into two parties: those who believed and those who, in their pride, rejected the message.`,b:`Those who were scornful said: Lo! in that which ye believe we are disbelievers.`,c:`Is it a mortal man, alone among us, that we are to follow?`,d:`People appear only as distant, faceless silhouettes. Their clothing, numbers and movements are artistic choices.`}},"she-camel":{name:`The she-camel`,sections:{a:`Lo! this is the camel of Allah, a token unto you; so let her feed in Allah's earth, and touch her not with hurt lest painful torment seize you.`,b:`Lo! We are sending the she-camel as a test for them; so watch them and have patience;`,c:`She is called “the camel of Allah” (nāqat Allāh), an expression commentators explain as honouring her as His sign. Accounts of a miraculous origin, such as emerging from a rock, come from later stories, not from the Quran, and are not shown.`,d:`Her appearance — a sand-coloured dromedary — and the way she moves are artistic choices; the Quran does not describe them.`}},well:{name:`The well and the troughs`,sections:{a:`(Behold) this she-camel. She hath the right to drink (at the well), and ye have the right to drink, (each) on an appointed day.`,b:`And inform them that the water is to be shared between (her and) them. Every drinking will be witnessed.`,c:_f,d:gf,e:`The well, its timber frame and the stone troughs are invented. Pickthall’s “(at the well)” is his bracketed addition; the verses speak of a share of drink.`}},pasture:{name:`The pasture`,sections:{a:`so suffer her to feed in Allah's earth, and touch her not with harm lest a near torment seize you.`,b:`But they call their comrade and he took and hamstrung (her).`,c:`Despite the warning, they hamstrung her and defied their Lord’s command.`,d:`The Quran does not say where this happened; the pasture is invented. The scene is shown only at a distance and without detail.`}},"the-cry":{name:`The Cry`,sections:{a:`And the (awful) Cry overtook those who did wrong, so that morning found them prostrate in their dwellings,`,b:`So the earthquake seized them, and morning found them prostrate in their dwelling-place.`,c:`so the bolt of the doom of humiliation overtook them because of what they used to earn.`,d:`As for Thamud, they were destroyed by the lightning.`,e:vf,f:yf}},ruins:{name:`The empty dwellings`,sections:{a:`See, yonder are their dwellings empty and in ruins because they did wrong. Lo! herein is indeed a portent for a people who have knowledge.`,b:`As though they had not dwelt there. Lo! Thamud disbelieved in their Lord. A far removal for Thamud!`,c:`so Allah doomed them for their sin and rased (their dwellings).`,d:bf,e:`Which buildings fell, and how, is an artistic choice; the carved dwellings are shown standing but empty.`}},deliverance:{name:`The road out of the valley`,sections:{a:`So, when Our commandment came to pass, We saved Salih, and those who believed with him, by a mercy from Us, from the ignominy of that day. Lo, thy Lord! He is the Strong, the Mighty.`,b:`And We delivered those who believed and used to keep their duty to Allah.`,c:`How the believers were saved is not described in the Quran. Showing them leaving along this road before dawn is an artistic choice; Prophet Salih is not depicted.`}}},reflection:{one:`The message: Salih called his people to worship God alone and to turn to Him in repentance.`,bounty:`Remembering blessings: they were reminded of the gardens, springs, fields and palms they enjoyed and of their skill in carving the mountains, and told not to spread corruption in the land.`,sign:`A sign is a test: the she-camel was sent as a sign and a test, with a clear instruction to share the water and not to harm her.`,pride:`Pride: the chiefs scorned the message and those who believed it, and the basest of them broke forth.`,respite:`Respite: after she was hamstrung they were told to enjoy their homes for three days — a warning that would not prove false.`,saved:`Deliverance: Salih and those who believed with him were saved.`,lesson:`A portent: their empty dwellings remain a sign for people who have knowledge.`,weeping:bf}}},ckb:{lang:`ckb`,dir:`rtl`,digits:`arab`,quote:[`«`,`»`],ui:mf,content:pf},ar:{lang:`ar`,dir:`rtl`,digits:`arab`,quote:[`﴿`,`﴾`],ui:of,content:af}},Sf=[{code:`en`,name:`English`},{code:`ckb`,name:`کوردی`},{code:`ar`,name:`العربية`}],Cf=`quran-3d:language`,wf=xf.en;function Y(){return wf}function Tf(e){if(!e)return null;let t=e.trim().toLowerCase();return t===`en`||t.startsWith(`en-`)?`en`:t===`ckb`||t.startsWith(`ckb-`)||t===`ku-arab`||t===`ku-iq`||t===`ku-ir`||t===`sorani`?`ckb`:t===`ar`||t.startsWith(`ar-`)?`ar`:null}function Ef(){try{let e=Tf(new URLSearchParams(window.location.search).get(`lang`));if(e)return e}catch{}try{let e=Tf(window.localStorage.getItem(Cf));if(e)return e}catch{}try{for(let e of navigator.languages??[navigator.language]){let t=Tf(e);if(t)return t}}catch{}return`en`}function Df(e){try{window.localStorage.setItem(Cf,e)}catch{}let t=new URL(window.location.href);t.searchParams.set(`lang`,e),window.location.replace(t.toString())}function Of(e){wf=xf[e]??xf.en,typeof document<`u`&&(document.documentElement.lang=wf.lang,document.documentElement.dir=wf.dir,document.title=wf.ui.app.documentTitle)}var kf=`٠١٢٣٤٥٦٧٨٩`;function Af(e){let t=String(e);return wf.digits===`latn`?t:t.replace(/[0-9]/g,e=>kf[Number(e)]).replace(/%/g,`٪`)}function jf(e){return`${wf.quote[0]}${e}${wf.quote[1]}`}function Mf(e,t){return e.replace(/\{(\w+)\}/g,(e,n)=>n in t?Af(t[n]):e)}var Nf=class{constructor(e){K(this,`chapters`,void 0),K(this,`index`,0),K(this,`time`,0),K(this,`playing`,!1),K(this,`mode`,`guided`),K(this,`env`,id()),K(this,`evaluators`,void 0),K(this,`target`,id()),K(this,`blendFrom`,id()),K(this,`blendElapsed`,0),K(this,`blendDuration`,0),K(this,`activeCueIndex`,-1),this.chapters=e,this.evaluators=e.map(e=>new sd(e.env)),this.evaluate()}get chapter(){return this.chapters[this.index]}get count(){return this.chapters.length}get progress(){return Xu(this.time/this.chapter.duration)}get ended(){return this.time>=this.chapter.duration}get isLast(){return this.index===this.chapters.length-1}get activeCue(){return this.activeCueIndex>=0?this.chapter.cues[this.activeCueIndex]:null}goTo(e,t,n=0,r=3.5){this.index=Math.max(0,Math.min(this.chapters.length-1,e)),this.time=Math.max(0,n),t===`smooth`?(ad(this.blendFrom,this.env),this.blendElapsed=0,this.blendDuration=r):this.blendDuration=0,this.evaluate()}update(e){this.playing&&(this.time=Math.min(this.time+e,this.chapter.duration)),this.blendDuration>0&&(this.blendElapsed+=e,this.blendElapsed>=this.blendDuration&&(this.blendDuration=0)),this.evaluate()}evaluate(){if(this.evaluators[this.index].evaluate(this.progress,this.target),this.blendDuration>0){let e=Qu(this.blendElapsed/this.blendDuration);od(this.env,this.blendFrom,this.target,e)}else ad(this.env,this.target);if(this.activeCueIndex=-1,this.mode===`guided`){let e=this.chapter.cues;for(let t=0;t<e.length;t++){let n=e[t];if(this.time>=n.at&&this.time<n.at+n.dur){this.activeCueIndex=t;break}}}}},Pf=e=>e*e*(3-2*e),Ff=e=>Math.max(0,Math.min(1,e)),If=[];for(let e of[.25,.5,.8,1.2,1.7,2.4,3.3,4.5,6,8,11]){If.push({x:0,y:e,z:0},{x:0,y:-e,z:0});for(let t=0;t<12;t++){let n=t/12*Math.PI*2;for(let t of[0,.7,-.4])If.push({x:Math.cos(n)*e*Math.cos(t),y:Math.sin(t)*e,z:Math.sin(n)*e*Math.cos(t)})}}var Lf=class{constructor(e,t={}){K(this,`air`,void 0),K(this,`off`,{x:0,y:0,z:0}),K(this,`last`,null),K(this,`wanted`,null),K(this,`room`,void 0),K(this,`low`,void 0),K(this,`cut`,void 0),this.air=e,this.room=t.room??.4,this.low=t.low??.6,this.cut=t.cut??4}reset(){this.last=this.wanted=null,this.off.x=this.off.y=this.off.z=0}open(e,t,n,r=this.room){return t>=this.air.groundHeight(e,n)+Math.min(this.low,r+.2)&&!this.air.blockedAt(e,t,n,r)}clear(e,t,n=this.room){let r=Math.max(1,Math.ceil(Math.hypot(t.x-e.x,t.y-e.y,t.z-e.z)/Math.max(.08,n*.6)));for(let i=1;i<=r;i++)if(!this.open(e.x+(t.x-e.x)*i/r,e.y+(t.y-e.y)*i/r,e.z+(t.z-e.z)*i/r,n))return!1;return!0}keep(e,t){let{off:n}=this;this.wanted&&Math.hypot(e.x-this.wanted.x,e.y-this.wanted.y,e.z-this.wanted.z)>this.cut&&this.reset(),this.wanted={x:e.x,y:e.y,z:e.z};let r=this.air.groundHeight(e.x,e.z)+this.low;e.y<r&&(e.y=r);let i={x:0,y:0,z:0};if(!this.open(e.x,e.y,e.z)){let t=1/0;for(let r of If){let a=Math.hypot(r.x,r.y,r.z)+.6*Math.hypot(r.x-n.x,r.y-n.y,r.z-n.z);a<t&&this.open(e.x+r.x,e.y+r.y,e.z+r.z)&&([t,i]=[a,r])}}let a=this.last?1-Math.exp(-5*t):1,o={x:n.x+(i.x-n.x)*a,y:n.y+(i.y-n.y)*a,z:n.z+(i.z-n.z)*a};for(let t of[o,i]){let r={x:e.x+t.x,y:e.y+t.y,z:e.z+t.z};if(!(!this.open(r.x,r.y,r.z)||this.last&&t===o&&!this.clear(this.last,r))){Object.assign(n,t),Object.assign(e,r);break}}return this.last={x:e.x,y:e.y,z:e.z},Math.hypot(n.x,n.y,n.z)>.001}route(e,t){let n=Math.hypot(t.x-e.x,t.z-e.z),r=[];for(let n of[0,2,5,10,18,32,60])r.push(r=>({x:e.x+(t.x-e.x)*r,y:e.y+(t.y-e.y)*r+n*4*r*(1-r),z:e.z+(t.z-e.z)*r}));for(let n of[3,7,14,26]){let i=Math.max(e.y,t.y)+n;for(let n of[.15,.32])r.push(r=>{let a=Pf(Ff((r-n)/(1-2*n)));return{x:e.x+(t.x-e.x)*a,y:r<.5?e.y+(i-e.y)*Pf(Ff(r/.42)):t.y+(i-t.y)*(1-Pf(Ff((r-.58)/.42))),z:e.z+(t.z-e.z)*a}})}let i=Math.max(24,Math.min(3e3,Math.ceil(n/.25)));return r.find(e=>this.free(e,i))??null}free(e,t){let[n,r]=[e(0),e(1)],i=n;for(let a=1;a<t;a++){let o=e(a/t),s=Math.min(Math.hypot(o.x-n.x,o.y-n.y,o.z-n.z),Math.hypot(o.x-r.x,o.y-r.y,o.z-r.z));if(!this.clear(i,o,s<1.5?this.room*.55:this.room))return!1;i=o}return!0}},Rf=.84;function zf(e){return e-Math.floor(e/(Math.PI*2))*Math.PI*2}var Bf=class{constructor(e){K(this,`def`,void 0),K(this,`cx`,void 0),K(this,`cz`,void 0),K(this,`maxRadius`,void 0),K(this,`facades`,[]),K(this,`noise`,void 0),K(this,`lobeAmp`,void 0),this.def=e,this.cx=e.center[0],this.cz=e.center[1],this.noise=new pd(e.seed);let t=0;for(let n of e.lobes)t+=Math.abs(n[1]);this.lobeAmp=t,this.maxRadius=e.radius*Math.max(e.squash[0],e.squash[1])*(1+t+.12)+8,e.facades.forEach((e,t)=>{let n=Math.cos(e.angle),r=Math.sin(e.angle),i=r,a=-n,o=this.footprint(e.angle),s=Math.atan2(e.width/2+.8,o),c=Math.atan2(3.5,o),l=1/0,u=e.level-1.5,d=e.level+e.height+1;for(let t=0;t<=16;t++){let n=e.angle-s+2*s*t/16;for(let t=0;t<=10;t++){let r=u+(d-u)*t/10,i=this.natural(n,r)*Math.cos(n-e.angle);i<l&&(l=i)}}let f=l-.7,p=this.cx+n*f,m=this.cz+r*f;this.facades.push({def:e,index:t,nx:n,nz:r,tx:i,tz:a,dist:f,footX:p,footZ:m,base:e.level,ground:0,halfAngle:s,fade:c})})}resolveGround(e){for(let t of this.facades)t.ground=e(t.footX+t.nx*1.5,t.footZ+t.nz*1.5),t.base=t.ground+t.def.level}facadeClearance(e){let t=1;for(let n of this.facades){let r=Math.abs(ed(e-n.def.angle)),i=n.halfAngle+n.fade;t=Math.min(t,q(i,i+.1,r))}return t}footprint(e){let t=this.def,n=e-t.rot,r=Math.cos(n)/t.squash[0],i=Math.sin(n)/t.squash[1],a=t.radius/Math.sqrt(r*r+i*i),o=0;for(let[n,r,i]of t.lobes)o+=r*Math.cos(n*e+i);return a*=1+o,a}wallHeight(e){let t=this.def,n=e*t.radius,r=this.noise.noise(n/55+13,2.7)*.7+this.noise.noise(n/21-4,8.1)*.3;return t.height*Rf*(.9+.1*(r+1))}capHeight(e){let t=this.def,n=e*t.radius;return t.height*.16000000000000003*(.45+.3*(this.noise.noise(n/35+70,5.5)+1))}natural(e,t){let n=this.def,r=this.footprint(e),i=Xu(t/this.wallHeight(e)),a=e*n.radius,o=this.noise,s=r*(1-.08*i**1.5);s-=r*.035*Math.exp(-(((i-.06)/.045)**2));let c=q(.7,1,i);s*=1-.2*c*c,s+=r*.065*o.noise(a/24+3.3,t/15),s+=r*.035*(1-2*Math.abs(o.noise(a/6.5,t/30))),s+=r*.014*o.noise(a/2.4,t/8);let l=t*.55+2.2*o.noise(a/45,t/18),u=.5+.5*Math.sin(l);return s-=(.25+.5*(.5+.5*o.noise(a/60+9,t/25)))*u**8,t<2.5&&(s+=(2.5-t)*1.15),s}radiusAt(e,t){let n=this.natural(e,t);for(let r of this.facades){let i=this.facadeWeight(r,e,t);if(i<=0)continue;let a=Math.cos(e-r.def.angle);if(a<.2)continue;let o=r.dist/a;o<n&&(n+=(o-n)*i)}return n}facadeWeight(e,t,n){let r=Math.abs(ed(t-e.def.angle)),i=1-q(e.halfAngle,e.halfAngle+e.fade,r);if(i<=0)return 0;let a=e.base+e.def.height,o=1-q(a,a+3.5,n);return e.def.level>0&&(o*=q(e.base-3,e.base-.6,n)),i*o}heightProfileRadius(e,t){let n=this.wallHeight(e);if(t<=n)return this.radiusAt(e,t);let r=Xu((t-n)/Math.max(.5,this.capHeight(e)));return this.radiusAt(e,n)*Math.max(0,1-r*r)**.55}topHeight(e,t){let n=this.wallHeight(e),r=this.capHeight(e),i=e*this.def.radius,a=this.noise.noise(i/18+40,t*3)*.05*this.def.height;return n+r*(1-t*t*t)+a*(1-t)}radialDistance(e,t,n){let r=e-this.cx,i=t-this.cz,a=Math.hypot(r,i);if(a>this.maxRadius+40)return a-this.maxRadius;let o=Math.atan2(i,r);return a-this.radiusAt(o,n)}groundRadius(e){return this.radiusAt(e,.5)}get lobeAmplitude(){return this.lobeAmp}};function Vf(e,t,n,r,i){let a=t-e.footX,o=r-e.footZ;return i[0]=a*e.tx+o*e.tz,i[1]=n-e.base,i[2]=a*e.nx+o*e.nz,i}var Hf=Md.map(e=>new Bf(e));function Uf(e,t){let n=Math.hypot(e,t),r=.7*md.fbm(e*.0055+3,t*.0055-7,3),i=q(140,380,n);i>0&&(r+=i*(3.2*md.ridged(e*.0075+1.3,t*.014-2.1,3)+1.6*(md.fbm(e*.0028,t*.0028,2)+.5)));let a=q(440,1150,n);a>0&&(r+=a*(35+110*(.5+.5*md.fbm(e*.0011+7,t*.0011-3,4))));let o=1-q(110,175,Math.hypot(e-40,t-45));o>0&&(r=Zu(r,.12*md.noise(e*.03,t*.03),o*.85));let s=Math.hypot(e-Cd.center[0],t-Cd.center[1]);return s<Cd.radius+3&&(r-=1.4*(1-q(Cd.radius-2.5,Cd.radius+3,s))),r}function X(e,t){let n=Uf(e,t);for(let r of Hf){let i=e-r.cx,a=t-r.cz,o=r.maxRadius+18,s=i*i+a*a;if(s>o*o)continue;let c=Math.sqrt(s),l=Math.atan2(a,i),u=1-q(-2,16,c-r.natural(l,.5));u<=0||(r.facades.length&&(u*=r.facadeClearance(l)),n+=u*(r.def.tier===`far`?6:2.2))}return n}for(let e of Hf)e.resolveGround(X);var Wf=55;function Gf(e,t,n,r,i){let a=i*i,o=a*i;return .5*(2*t+(-e+n)*i+(2*e-5*t+4*n-r)*a+(-e+3*t-3*n+r)*o)}var Kf=class{constructor(e,t){K(this,`camera`,void 0),K(this,`rocks`,void 0),K(this,`keys`,[]),K(this,`path`,[]),K(this,`pts`,[]),K(this,`looks`,[]),K(this,`tmpPos`,new z),K(this,`tmpLook`,new z),K(this,`blendPos`,new z),K(this,`blendQuat`,new Ht),K(this,`targetQuat`,new Ht),K(this,`blendFov`,Wf),K(this,`blendElapsed`,0),K(this,`blendDuration`,0),K(this,`goal`,new z),K(this,`way`,null),K(this,`waiting`,!1),K(this,`guard`,null),this.camera=e,this.rocks=t}watch(e){this.guard=new Lf(e,{room:.45})}setKeys(e){for(this.path=e,this.keys=[...e].sort((e,t)=>e.t-t.t);this.pts.length<this.keys.length;)this.pts.push(new z),this.looks.push(new z)}blendFromCurrent(e,t,n=0){return this.blendPos.copy(this.camera.position),this.blendQuat.copy(this.camera.quaternion),this.blendFov=this.camera.fov,this.blendElapsed=0,this.blendDuration=e,this.waiting=!1,this.way=null,!this.guard||e<=0||!this.keys.length||(this.pose(n,t),this.keepClear(this.tmpPos),this.goal.copy(this.tmpPos),this.way=this.guard.route(this.blendPos.clone(),this.goal.clone()),this.waiting=!this.way,!this.waiting)}cut(){this.blendDuration=0,this.waiting=!1,this.way=null,this.guard?.reset()}resolve(e,t,n,r){if(n!==`camel`)return e.set(t[0],t[1],t[2]);let i=Math.cos(r.yaw),a=Math.sin(r.yaw),o=r.position;return e.set(o.x+t[0]*i+t[2]*a,o.y+t[1],o.z-t[0]*a+t[2]*i)}pose(e,t){let n=this.keys,r=n.length;for(let e=0;e<r;e++){let r=n[e],i=this.resolve(this.pts[e],r.pos,r.space,t);this.resolve(this.looks[e],r.look,r.lookSpace??r.space,t).sub(i).normalize()}let i=Zu(Xu(e),Qu(e),.5),a=0;for(;a<r-2&&i>n[a+1].t;)a++;let o=n[0].fov??Wf;if(r===1||i<=n[0].t)this.tmpPos.copy(this.pts[0]),this.tmpLook.copy(this.looks[0]);else if(i>=n[r-1].t)this.tmpPos.copy(this.pts[r-1]),this.tmpLook.copy(this.looks[r-1]),o=n[r-1].fov??Wf;else{let e=n[a+1].t-n[a].t,t=e>0?(i-n[a].t)/e:1,s=Math.max(0,a-1),c=a,l=a+1,u=Math.min(r-1,a+2),d=this.pts,f=this.looks;this.tmpPos.set(Gf(d[s].x,d[c].x,d[l].x,d[u].x,t),Gf(d[s].y,d[c].y,d[l].y,d[u].y,t),Gf(d[s].z,d[c].z,d[l].z,d[u].z,t)),this.tmpLook.set(Gf(f[s].x,f[c].x,f[l].x,f[u].x,t),Gf(f[s].y,f[c].y,f[l].y,f[u].y,t),Gf(f[s].z,f[c].z,f[l].z,f[u].z,t)),o=Zu(n[c].fov??Wf,n[l].fov??Wf,Qu(t))}return this.tmpLook.normalize().multiplyScalar(20).add(this.tmpPos),o}update(e,t,n,r,i){if(this.keys.length===0||this.waiting)return;let a=this.pose(e,t);if(!i){let e=.1;this.tmpPos.x+=md.noise(n*.13,3.1)*e,this.tmpPos.y+=md.noise(n*.11,7.7)*e*.6,this.tmpLook.x+=md.noise(n*.07,1.3)*e*1.2,this.tmpLook.y+=md.noise(n*.09,5.9)*e*.6}this.keepClear(this.tmpPos);let o=this.camera;if(o.position.copy(this.tmpPos),o.up.set(0,1,0),o.lookAt(this.tmpLook),this.blendDuration>0){this.blendElapsed+=r;let e=Qu(this.blendElapsed/this.blendDuration);if(this.targetQuat.copy(o.quaternion),this.way){let t=this.way(e);o.position.set(t.x,t.y,t.z).addScaledVector(this.tmpPos.sub(this.goal),e)}else o.position.lerpVectors(this.blendPos,this.tmpPos,e);o.quaternion.slerpQuaternions(this.blendQuat,this.targetQuat,e),a=Zu(this.blendFov,a,e),this.blendElapsed>=this.blendDuration&&(this.blendDuration=0)}this.guard?.keep(o.position,r),Math.abs(o.fov-a)>.01&&(o.fov=Vt.clamp(a,25,80),o.updateProjectionMatrix())}keepClear(e){let t=X(e.x,e.z)+1.3;e.y<t&&(e.y=t);for(let t of this.rocks){let n=e.x-t.cx,r=e.z-t.cz;if(n*n+r*r>(t.maxRadius+2)**2)continue;let i=Math.hypot(n,r),a=zf(Math.atan2(r,n)),o=t.heightProfileRadius(a,e.y)+1.5;if(e.y<t.topHeight(a,Math.min(1,i/Math.max(1,o)))+2&&i<o){let a=o/Math.max(i,.001);e.x=t.cx+n*a,e.z=t.cz+r*a}}}},qf=[[-.72,.42],[-.1,.46],[.5,.4],[1.1,.3],[1.65,.24],[2.12,.22]],Jf=2,Yf=30,Xf=class{constructor(){K(this,`pose`,{position:new z,yaw:0,speed:0,visible:0,behind:0}),K(this,`jumped`,!0),K(this,`lastPath`,0),K(this,`shown`,1),K(this,`xz`,[0,0])}update(e,t,n=null){let r=this.pose,i=e.camelPath,a=t>0&&e.camel>.02&&Math.abs(i-this.lastPath)>=Yf;if(this.shown=t>0?Xu(this.shown+(a?-2:1)*t):1,a&&this.shown>0)i=this.lastPath;else if(t>0&&!a&&e.camel>.02){let{behind:e}=r;e>.01&&(i=this.lastPath+Math.sign(i-this.lastPath)*Math.min(Math.abs(i-this.lastPath),Jf*t)),n&&i!==this.lastPath&&this.meets(i,n)&&(i=this.lastPath)}r.behind=Math.abs(e.camelPath-i);let o=Nd.at(i,this.xz);r.position.set(this.xz[0],X(this.xz[0],this.xz[1]),this.xz[1]),r.yaw=o,r.visible=e.camel*this.shown;let s=i-this.lastPath;this.jumped=Math.abs(s)>3;let c=t>0&&!this.jumped?s/t:0;return r.speed=this.jumped?0:$u(r.speed,c,8,t),this.lastPath=i,r}meets(e,t){let n=this.gap(this.lastPath,t),r=this.gap(e,t);return r<.3&&r<n-1e-4}gap(e,t){let n=Nd.at(e,this.xz),r=1/0;for(let[e,i]of qf)r=Math.min(r,Math.hypot(this.xz[0]+Math.sin(n)*e-t.x,this.xz[1]+Math.cos(n)*e-t.z)-i-t.r);return r}snap(e){this.lastPath=e.camelPath+1e6;let t=this.update(e,0);return this.lastPath=e.camelPath,t.speed=0,this.jumped=!0,t}},Zf=`
float th_hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float th_vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = th_hash13(i);
  float b = th_hash13(i + vec3(1.0, 0.0, 0.0));
  float c = th_hash13(i + vec3(0.0, 1.0, 0.0));
  float d = th_hash13(i + vec3(1.0, 1.0, 0.0));
  float e = th_hash13(i + vec3(0.0, 0.0, 1.0));
  float g = th_hash13(i + vec3(1.0, 0.0, 1.0));
  float k = th_hash13(i + vec3(0.0, 1.0, 1.0));
  float l = th_hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}
float th_fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < DETAIL_OCTAVES; i++) {
    s += a * th_vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.3);
    a *= 0.5;
  }
  return s;
}
vec3 th_srgb(vec3 c) { return pow(c, vec3(2.2)); }
`,Qf=`
vec3 th_perturbNormal(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 vSigmaX = normalize(dFdx(surfPos));
  vec3 vSigmaY = normalize(dFdy(surfPos));
  vec3 R1 = cross(vSigmaY, surfNorm);
  vec3 R2 = cross(surfNorm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDir;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surfNorm - vGrad);
}
`,$f=`
vec3 th_rock(vec3 wp, vec3 wn, out float h) {
  float big = th_vnoise(wp * 0.028 + vec3(3.1, 0.0, 7.7));
  float mid = th_fbm(wp * 0.23);
  float fine = th_vnoise(wp * 1.9) * 0.6 + th_vnoise(wp * 5.3) * 0.4;
  float strata = 0.5 + 0.5 * sin(wp.y * 0.9 + mid * 4.0 + big * 7.0 + th_vnoise(wp * 0.05) * 6.0);
  vec3 orange = th_srgb(vec3(0.77, 0.52, 0.35));
  vec3 buff = th_srgb(vec3(0.86, 0.72, 0.55));
  vec3 rose = th_srgb(vec3(0.69, 0.42, 0.32));
  vec3 varnish = th_srgb(vec3(0.33, 0.22, 0.16));
  vec3 sandTop = th_srgb(vec3(0.85, 0.74, 0.58));
  vec3 c = mix(orange, buff, smoothstep(0.3, 0.75, big));
  c = mix(c, rose, smoothstep(0.6, 0.97, strata) * 0.3 * smoothstep(0.3, 0.7, th_vnoise(wp * 0.02 + 5.0)));
  float vertical = 1.0 - abs(wn.y);
  float streakN = th_vnoise(vec3(wp.x * 0.42 + wp.z * 0.42, wp.y * 0.03, wp.z * 0.21 - wp.x * 0.21));
  c = mix(c, varnish, smoothstep(0.6, 0.84, streakN) * vertical * 0.5);
  c = mix(c, sandTop, smoothstep(0.6, 0.88, wn.y));
  c *= 0.84 + 0.24 * mid + 0.08 * fine;
  h = mid * 0.9 + fine * 0.3 - pow(strata, 8.0) * 0.35;
  return c;
}
`,ep=`
varying float vField;
float th_sandK(vec3 wp, vec3 wn, out float h) {
  float n = th_vnoise(wp * 0.13);
  float grain = th_vnoise(wp * 3.7);
  vec2 q = wp.xz;
  float ph = dot(q, vec2(0.86, 0.5)) * 3.1 + th_vnoise(vec3(q * 0.3, 1.7)) * 6.0;
  float near = 1.0 - smoothstep(25.0, 70.0, length(wp - cameraPosition));
  float flatness = smoothstep(0.86, 0.97, wn.y) * (1.0 - vField);
  h = sin(ph) * 0.3 * flatness * near + grain * 0.12 * near + n * 0.35;
  return 0.9 + 0.14 * n + 0.07 * grain;
}
float th_furrow(vec3 wp) {
  vec2 dir = vec2(0.0698, 0.9976);
  return 0.5 + 0.5 * sin(dot(wp.xz, dir) * 6.98);
}
`,tp=`
vec3 th_build(vec3 wp, vec3 wn, out float h) {
  float n = th_fbm(wp * 0.55);
  float fine = th_vnoise(wp * 3.1);
  float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
  float row = floor(wp.y * 2.2);
  float course = fract(wp.y * 2.2);
  float joint = fract(along * 1.1 + row * 0.5);
  float mortar = max(1.0 - smoothstep(0.0, 0.07, course), 1.0 - smoothstep(0.0, 0.05, min(joint, 1.0 - joint)));
  mortar *= (1.0 - abs(wn.y)) * 0.8;
  h = n * 0.5 + fine * 0.15 - mortar * 0.35;
  return vec3(0.9 + 0.16 * n + 0.05 * fine - mortar * 0.18);
}
`;function np(e,t){let n=t.uniforms;e.customProgramCacheKey=()=>`${t.key}:${t.detailOctaves}`,e.onBeforeCompile=e=>{e.uniforms.uTime=n.uTime,e.uniforms.uDust=n.uDust,e.uniforms.uFlash=n.uFlash,e.uniforms.uQuake=n.uQuake,e.uniforms.uRuin=n.uRuin,e.defines={...e.defines??{},DETAIL_OCTAVES:t.detailOctaves},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uTime;
uniform float uQuake;
uniform float uRuin;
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
uniform float uFlash;
uniform float uTime;
${Zf}
${Qf}
${t.functions}`).replace(`#include <color_fragment>`,`#include <color_fragment>
float thBump = 0.0;
vec3 thAlbedo = vec3(1.0);
{
  vec3 thWN = normalize(vThNormal);
  ${t.albedo}
  float thDustUp = smoothstep(0.15, 0.85, thWN.y);
  thAlbedo = mix(thAlbedo, th_srgb(vec3(0.80, 0.71, 0.58)) / max(diffuseColor.rgb, vec3(0.05)), uDust * ${(t.dustAmount??.5).toFixed(3)} * thDustUp);
}
diffuseColor.rgb *= thAlbedo;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
{
  vec2 thdH = vec2(dFdx(thBump), dFdy(thBump)) * ${t.bumpScale.toFixed(3)};
  normal = th_perturbNormal(-vViewPosition, normal, thdH, faceDirection);
}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * uFlash * 0.5;`)}}function rp(e,t){let n=e.map(e=>e instanceof R?e:new R(e[0],e[1])),r=n.reduce((e,t)=>Math.max(e,t.x),1e-6),i=0;for(let e=1;e<n.length;e++)i+=((n[e].x+n[e-1].x)/(2*r))**10*(n[e].y-n[e-1].y);return new aa(i<0?n.reverse():n,t)}function ip(e,t,n,r,i=.3){let a=new zn;a.name=`well-shaft`;let o=[],s=[],c=(e,t,n)=>{o.push(e),s.push(t);let r=new di(e,t);r.renderOrder=n,a.add(r)},l=rp(Array.from({length:15},(e,r)=>[t,-n+(n+i)*r/14]),28),u=l.getIndex();for(let e=0;e<u.count;e+=3){let t=u.getX(e+1);u.setX(e+1,u.getX(e+2)),u.setX(e+2,t)}l.computeVertexNormals();let d=l.getAttribute(`position`),f=new Float32Array(d.count*3);for(let e=0;e<d.count;e++){let t=.9+.1*Math.sin(d.getY(e)*9+Math.atan2(d.getZ(e),d.getX(e))*4),n=(.05+.6*Math.exp(Math.min(0,d.getY(e))*.7))*t;f.set([r.r*n,r.g*n,r.b*n],e*3)}return l.setAttribute(`color`,new U(f,3)),c(l,new ya({vertexColors:!0,roughness:.95}),0),c(new ea(t*1.02,28).rotateX(-Math.PI/2).translate(0,-n+.3,0),new ya({color:new H(.006,.013,.016),roughness:.1}),0),c(new ea(t*.99,28).rotateX(-Math.PI/2).translate(0,.12,0),new $r({colorWrite:!1}),1),a.position.set(e.x,e.y,e.z),{object:a,dispose:()=>{for(let e of[...o,...s])e.dispose()}}}var ap=`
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
`,op={ground:`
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
`};function sp(e,{kind:t,level:n,strength:r=1,flat:i=1}){if(e.userData.relief)return e;e.userData.relief=t;let a=e.onBeforeCompile,o=e.customProgramCacheKey.call(e),s=n===`high`?2:+(n===`medium`),c=`#define RELIEF_DETAIL ${s}\n#define RELIEF_STRENGTH ${r.toFixed(3)}\n#define RELIEF_FLAT ${i.toFixed(3)}\n`;return e.onBeforeCompile=(n,r)=>{a.call(e,n,r);let i=[`#include <project_vertex>`,`#include <worldpos_vertex>`,`#include <fog_vertex>`].find(e=>n.vertexShader.includes(e));if(!i||!n.fragmentShader.includes(`#include <lights_physical_fragment>`))return;let o=t===`plant`?`  vReliefAt = position;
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
}`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>\n${c}${ap}`).replace(`#include <lights_physical_fragment>`,`${op[t]}\n#include <lights_physical_fragment>`)},e.customProgramCacheKey=()=>`${o}|relief:${t}:${s}:${r}:${i}`,e}var cp=e=>new H().setHex(e),lp={sandLight:cp(14269583),sandMid:cp(13214581),sandRed:cp(12552027),gravel:cp(10256998),path:cp(13480588),square:cp(13811870),damp:cp(9138517),grass:cp(9407062),soil:cp(8019008),far:cp(12095076)},up=new H;function dp(e,t){let n=1/0;for(let r of Od)for(let i=0;i<r.length-1;i++){let a=nd(e,t,r[i][0],r[i][1],r[i+1][0],r[i+1][1]);a<n&&(n=a)}return n}function fp(e,t){let n=0;for(let r of Sd){let i=e-r.x,a=t-r.z,o=Math.cos(r.yaw),s=Math.sin(r.yaw),c=i*o-a*s,l=i*s+a*o,u=(1-q(r.halfX-1.5,r.halfX+.5,Math.abs(c)))*(1-q(r.halfZ-1.5,r.halfZ+.5,Math.abs(l)));u>n&&(n=u)}return n}function pp(e,t,n,r,i){let a=md.fbm(e*.008+11,t*.008-4,3),o=md.noise(e*.06,t*.06),s=Math.hypot(e,t);i.copy(lp.sandMid).lerp(lp.sandLight,Xu(.5+a*.9));let c=q(.15,.45,md.fbm(e*.004-3,t*.004+9,2))*q(90,200,s);i.lerp(lp.gravel,c*.55);let l=0;for(let n of Hf){let r=e-n.cx,i=t-n.cz;if(r*r+i*i>(n.maxRadius+40)**2)continue;let a=Math.hypot(r,i)-n.natural(Math.atan2(i,r),.5);l=Math.max(l,1-q(0,30,a))}i.lerp(lp.sandRed,l*.55);let u=Math.hypot(e-Ed.center[0],t-Ed.center[1]);i.lerp(lp.grass,(1-q(Ed.radius*.4,Ed.radius,u))*q(.1,.6,o+.3)*.45);let d=dp(e,t);i.lerp(lp.path,(1-q(1.4,3.4,d+o*.8))*.7);let f=Math.hypot(e-vd.center[0],t-vd.center[1]);i.lerp(lp.square,(1-q(vd.radius-4,vd.radius+2,f+o*2))*.85);let p=Math.hypot(e-bd.center[0],t-bd.center[1]);i.lerp(lp.damp,(1-q(3,9,p+o*1.5))*.35);let m=Math.hypot(e-Cd.center[0],t-Cd.center[1]);i.lerp(lp.grass,(1-q(Cd.radius+2,Cd.radius+12,m+o*3))*.55),i.lerp(lp.damp,(1-q(Cd.radius-1,Cd.radius+2.5,m))*.8);let h=fp(e,t);i.lerp(lp.soil,h),s>420&&i.lerp(lp.far,q(420,900,s)*.5+(1-r)*.8*q(400,700,s));let g=.94+o*.06;return i.r*=g,i.g*=g,i.b*=g,{color:i,field:h}}var mp=class{constructor(e){K(this,`object`,new zn),K(this,`material`,void 0),K(this,`geometries`,[]),this.object.name=`terrain`;let t=e.quality;this.material=new ya({vertexColors:!0,roughness:.96,metalness:0}),np(this.material,{uniforms:e.uniforms,key:`th-sand`,functions:ep,albedo:`float hh;
  float k = th_sandK(vThWorld, thWN, hh);
  if (vField > 0.01) {
    float ridge = th_furrow(vThWorld);
    vec3 crop = th_srgb(vec3(0.45, 0.53, 0.25));
    vec3 soil = th_srgb(vec3(0.42, 0.31, 0.21));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(soil, crop, smoothstep(0.55, 0.95, ridge)), vField * 0.85);
    hh += ridge * 0.6 * vField;
  }
  thAlbedo = vec3(k);
  thBump = hh;`,bumpScale:.7,detailOctaves:t.detailOctaves,vertexHeader:`attribute float aField;
varying float vField;`,vertexBody:`vField = aField;`,dustAmount:.25}),sp(this.material,{kind:`ground`,level:t.level,strength:.8});let n=this.buildDisc(t.terrainSegments),r=this.buildRing(t.level===`low`?72:120,t.level===`low`?18:26);for(let e of[n,r]){this.geometries.push(e);let n=new di(e,this.material);n.receiveShadow=t.shadows,n.renderOrder=2,this.object.add(n)}}buildDisc(e){let t=_d.terrainRadius,n=e+1,r=2*t/e,i=new Float32Array(n*n*3),a=new Float32Array(n*n*3),o=new Float32Array(n*n*3),s=new Float32Array(n*n),c=new Uint8Array(n*n),l=new Float32Array(n*n);for(let e=0;e<n;e++)for(let i=0;i<n;i++){let a=-t+i*r,o=-t+e*r;Math.hypot(a,o)>t+r*3||(l[e*n+i]=X(a,o),Math.hypot(a,o)<=t+r*1.5&&(c[e*n+i]=1))}let u=(e,t,r)=>e<0||t<0||e>=n||t>=n?r:l[t*n+e];for(let e=0;e<n;e++)for(let d=0;d<n;d++){let f=e*n+d;if(!c[f])continue;let p=-t+d*r,m=-t+e*r,h=l[f],g=u(d-1,e,h)-u(d+1,e,h),_=u(d,e-1,h)-u(d,e+1,h),v=2*r,y=Math.hypot(g,v,_);i[f*3]=p,i[f*3+1]=h,i[f*3+2]=m,a[f*3]=g/y,a[f*3+1]=v/y,a[f*3+2]=_/y;let{color:b,field:x}=pp(p,m,h,v/y,up);o[f*3]=b.r,o[f*3+1]=b.g,o[f*3+2]=b.b,s[f]=x}let d=[];for(let e=0;e<n-1;e++)for(let t=0;t<n-1;t++){let r=e*n+t,i=r+1,a=r+n,o=a+1;c[r]&&c[i]&&c[a]&&c[o]&&d.push(r,a,i,i,a,o)}let f=new Vr;return f.setAttribute(`position`,new U(i,3)),f.setAttribute(`normal`,new U(a,3)),f.setAttribute(`color`,new U(o,3)),f.setAttribute(`aField`,new U(s,1)),f.setIndex(d),f.computeBoundingSphere(),f}buildRing(e,t){let n=_d.terrainRadius-30,r=_d.farRadius,i=e,a=[],o=[],s=[],c=[];for(let e=0;e<=t;e++){let l=e/t,u=n+(r-n)*l*l;for(let t=0;t<i;t++){let n=t/i*Math.PI*2,r=Math.cos(n)*u,l=Math.sin(n)*u,d=X(r,l)-(e===0?.6:0),f=6+u*.01,p=X(r-f,l)-X(r+f,l),m=X(r,l-f)-X(r,l+f),h=Math.hypot(p,2*f,m);a.push(r,d,l),o.push(p/h,2*f/h,m/h);let{color:g}=pp(r,l,d,2*f/h,up);s.push(g.r,g.g,g.b),c.push(0)}}let l=[];for(let e=0;e<t;e++)for(let t=0;t<i;t++){let n=e*i+t,r=e*i+(t+1)%i,a=(e+1)*i+t,o=(e+1)*i+(t+1)%i;l.push(n,r,a,r,o,a)}let u=new Vr;return u.setAttribute(`position`,new U(new Float32Array(a),3)),u.setAttribute(`normal`,new U(new Float32Array(o),3)),u.setAttribute(`color`,new U(new Float32Array(s),3)),u.setAttribute(`aField`,new U(new Float32Array(c),1)),u.setIndex(l),u.computeBoundingSphere(),u}update(e){}dispose(){for(let e of this.geometries)e.dispose();this.material.dispose(),this.object.clear()}};function hp(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Vr,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=gp(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=gp(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function gp(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new U(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var _p=.9,vp=.35,yp=.45,bp=class{constructor(){K(this,`list`,[])}box(e,t,n,r,i,a,o=1){let s=new $i(t-e,r-n,a-i);s.translate((e+t)/2,(n+r)/2,(i+a)/2),this.push(s,o)}quad(e,t,n,r,i,a,o,s=1){let c=new oa(i-r,o-a),l=(r+i)/2,u=(a+o)/2,d=new V;e===`z`?(n<0&&d.makeRotationY(Math.PI),c.applyMatrix4(d),c.translate(l,u,t)):e===`x`?(d.makeRotationY(n>0?Math.PI/2:-Math.PI/2),c.applyMatrix4(d),c.translate(t,u,l)):(d.makeRotationX(n>0?-Math.PI/2:Math.PI/2),c.applyMatrix4(d),c.translate(l,t,u)),this.push(c,s)}push(e,t){e.deleteAttribute(`uv`);let n=e.getAttribute(`position`).count,r=new Float32Array(n*3).fill(t);e.setAttribute(`color`,new U(r,3)),this.list.push(e.index?e.toNonIndexed():e)}merge(e){if(!this.list.length)return null;let t=hp(this.list);for(let e of this.list)e.dispose();return this.list.length=0,t?(t.applyMatrix4(e),t):null}};function xp(e){return new V().makeBasis(new z(e.tx,0,e.tz),new z(0,1,0),new z(e.nx,0,e.nz)).setPosition(e.footX,e.base,e.footZ)}function Sp(e){return[e.def.level>0?-.6:-2,e.def.height]}function Cp(e,t){let n=e.def,r=0;for(let t=0;t<96;t++){let n=t/96*Math.PI*2,i=(t+1)/96*Math.PI*2,a=e.footprint(n),o=e.footprint(i);r+=Math.hypot(o*Math.cos(i)-a*Math.cos(n),o*Math.sin(i)-a*Math.sin(n))}let i=Math.max(48,Math.min(560,Math.round(r/t))),a=n.height,o=Math.max(8,Math.ceil((a*Rf- -5)/(t*.75))),s=n.radius*Math.max(n.squash[0],n.squash[1]),c=Math.max(4,Math.min(34,Math.ceil(s/(t*2.2)))),l=o+1+c,u=new Float32Array((l*i+1)*3),d=new Float32Array((l*i+1)*3),f=new Float32Array(i);for(let t=0;t<i;t++)f[t]=e.wallHeight(t/i*Math.PI*2);let p=0;for(let t=0;t<l;t++)for(let n=0;n<i;n++){let r=n/i*Math.PI*2,a=f[n],s,l;if(t<=o)l=-5+(a- -5)*t/o,s=e.radiusAt(r,l);else{let n=1-(t-o)/(c+1);s=e.radiusAt(r,a)*n**.85,l=e.topHeight(r,n)}u[p*3]=e.cx+s*Math.cos(r),u[p*3+1]=l,u[p*3+2]=e.cz+s*Math.sin(r);let m=.86+.14*q(-1,5,l);d[p*3]=m,d[p*3+1]=m,d[p*3+2]=m,p++}let m=p;u[m*3]=e.cx;let h=0;for(let t=0;t<i;t++)h+=e.topHeight(t/i*Math.PI*2,0);u[m*3+1]=h/i,u[m*3+2]=e.cz,d[m*3]=d[m*3+1]=d[m*3+2]=1;let g=[],_=[0,0,0],v=e.facades.map(e=>({f:e,range:Sp(e)})),y=(e,t,n,r)=>{if(!v.length)return!1;let i=(u[e*3]+u[t*3]+u[n*3]+u[r*3])/4,a=(u[e*3+1]+u[t*3+1]+u[n*3+1]+u[r*3+1])/4,o=(u[e*3+2]+u[t*3+2]+u[n*3+2]+u[r*3+2])/4;for(let{f:e,range:t}of v)if(Vf(e,i,a,o,_),Math.abs(_[0])<e.def.width/2&&_[1]>t[0]&&_[1]<t[1]&&Math.abs(_[2])<1.2)return!0;return!1};for(let e=0;e<l-1;e++)for(let t=0;t<i;t++){let n=e*i+t,r=e*i+(t+1)%i,a=(e+1)*i+t,o=(e+1)*i+(t+1)%i;y(n,r,a,o)||g.push(n,a,r,r,a,o)}let b=(l-1)*i;for(let e=0;e<i;e++)g.push(b+e,m,b+(e+1)%i);let x=new Vr;return x.setAttribute(`position`,new U(u,3)),x.setAttribute(`color`,new U(d,3)),x.setIndex(g),x.computeVertexNormals(),x.computeBoundingSphere(),x}var wp=e=>Math.min(1.6,e*.8);function Tp(e,t,n,r){let i=e.def,a=i.width,o=i.height,s=i.door.w,c=vp+i.door.h,[l,u]=Sp(e),d=wp(t),f=a/2+d,p=l-d,m=u+d*.8,h=.025,g=.12;n.quad(`z`,h,1,-f,-s/2,p,m),n.quad(`z`,h,1,s/2,f,p,m),n.quad(`z`,h,1,-s/2,s/2,c,m),n.quad(`z`,h,1,-s/2,s/2,p,vp),n.quad(`x`,-s/2,1,-.9,h,vp,c,.8),n.quad(`x`,s/2,-1,-.9,h,vp,c,.8),n.quad(`y`,c,-1,-s/2,s/2,-.9,h,.7),n.quad(`y`,vp,1,-s/2,s/2,-.9,h,.9),i.room||r.quad(`z`,-.9,1,-s/2,s/2,vp,c);let _=.3;if(n.box(-s/2-_,-s/2,vp,c+_,0,.1),n.box(s/2,s/2+_,vp,c+_,0,.1),n.box(-s/2-_,s/2+_,c,c+_,0,.1),i.level>0?(n.box(-a/2+.3,a/2-.3,-.45,0,0,.9),n.box(-s/2-.4,s/2+.4,0,vp,0,.45)):(n.box(-s/2-.6,s/2+.6,-.6,.17,0,.95),n.box(-s/2-.4,s/2+.4,-.6,vp,0,.48)),i.style===0){let e=o*.8;for(let t of[-1,1]){let r=t*(a/2-.55);n.box(r-.3,r+.3,0,e-.3,0,.2),n.box(r-.42,r+.42,e-.3,e,0,.3),n.box(r-.38,r+.38,0,.35,0,.26)}n.box(-a/2+.15,a/2-.15,e,e+.55,0,.25),n.box(-a/2,a/2,e+.55,e+.8,0,.42);let t=a/3,r=Math.min(o-1.2,e+1.2),i=Math.min(o-.15,r+1.1);n.box(-t,t,r,r+.14,0,.08),n.box(-t,t,i-.14,i,0,.08),n.box(-t,-t+.14,r,i,0,.08),n.box(t-.14,t,r,i,0,.08)}else if(i.style===1){n.box(-s/2-.6,s/2+.6,c+_,c+_+.45,0,.3);let e=c+_+1;e+1<o-.6&&(n.box(-.55,.55,e-.15,e,0,.1),n.box(-.55,.55,e+.8,e+.95,0,.1),n.box(-.55,-.4,e,e+.8,0,.1),n.box(.4,.55,e,e+.8,0,.1),n.quad(`z`,.035,1,-.4,.4,e,e+.8,g)),n.box(-a/2+.2,a/2-.2,o*.86,o*.86+.3,0,.2)}else{let e=o*.62,t=[-(a/2-.5),-(s/2+1),s/2+1,a/2-.5];for(let r of t)n.box(r-.28,r+.28,0,e-.28,0,.22),n.box(r-.4,r+.4,e-.28,e,0,.32),n.box(r-.36,r+.36,0,.4,0,.27);n.box(-a/2+.1,a/2-.1,e,e+.5,0,.26);for(let t=-a/2+.4;t<=a/2-.4;t+=.45)n.box(t-.1,t+.1,e+.5,e+.75,0,.18);n.box(-a/2,a/2,e+.75,e+1,0,.45);let r=e+1.4,i=Math.min(o-.9,r+3.4),c=a*.22;n.box(-c-.25,-c,r,i,0,.16),n.box(c,c+.25,r,i,0,.16),n.box(-c-.25,c+.25,i,i+.3,0,.22);let l=(r+i)/2-.5;n.box(-.5,.5,l-.12,l,0,.1),n.quad(`z`,.035,1,-.38,.38,l,l+1,g),n.box(-a/2+.3,a/2-.3,o-.6,o-.35,0,.3)}}function Ep(e){let t=e.def.room,n=e.def.door.w,r=e.def.door.h,i={x0:-t.w/2,x1:t.w/2,y0:vp,y1:vp+t.h,z0:-.9-t.d,z1:-.9},a=new z(0,vp+r*.55,-.9),o=new z(i.x0+.35,1.85,i.z0+t.d*.45),s=[],c=[],l=[],u=[],d=[],f=.45,p=(e,t,s)=>{let c=[e.x-i.x0,i.x1-e.x,e.y-i.y0,i.y1-e.y,e.z-i.z0,i.z1-e.z],f=1;for(let e of c)e>.02&&(f*=.62+.38*q(0,.9,e));let p=a.clone().sub(e),m=Math.max(.3,p.length());p.divideScalar(m);let h=Math.max(0,t.dot(p))*(.3+.7*Math.max(0,-p.z))*n*r/(m*m+1.4)+.09,g=o.clone().sub(e),_=Math.max(.25,g.length()),v=Math.max(0,t.dot(g.divideScalar(_)))*1.6/(1+_*_*.22)+.06;l.push(h*f),u.push(v*f),d.push(s)},m=(e,t,n,r,i,a,o,l=1)=>{let u=Math.max(1,Math.round((i-r)/f)),d=Math.max(1,Math.round((o-a)/f)),m=new z(e===`x`?n:0,e===`y`?n:0,e===`z`?n:0),h=(n,r)=>e===`x`?new z(t,r,n):e===`y`?new z(n,t,r):new z(n,r,t);for(let e=0;e<u;e++)for(let t=0;t<d;t++){let n=r+(i-r)*e/u,f=r+(i-r)*(e+1)/u,g=a+(o-a)*t/d,_=a+(o-a)*(t+1)/d,v=h(n,g),y=h(f,g),b=h(n,_),x=h(f,_),S=(e,t,n)=>{let r=t.clone().sub(e).cross(n.clone().sub(e)).dot(m)>=0?[e,t,n]:[e,n,t];for(let e of r)s.push(e.x,e.y,e.z),c.push(m.x,m.y,m.z),p(e,m,l)};S(v,y,x),S(v,x,b)}};m(`y`,i.y0,1,i.x0,i.x1,i.z0,i.z1,.9),m(`y`,i.y1,-1,i.x0,i.x1,i.z0,i.z1,.85),m(`z`,i.z0,1,i.x0,i.x1,i.y0,i.y1),m(`x`,i.x0,1,i.z0,i.z1,i.y0,i.y1),m(`x`,i.x1,-1,i.z0,i.z1,i.y0,i.y1),m(`z`,i.z1,-1,i.x0,-n/2,i.y0,i.y1),m(`z`,i.z1,-1,n/2,i.x1,i.y0,i.y1),m(`z`,i.z1,-1,-n/2,n/2,vp+r,i.y1);let h=(e,t,n,r,i,a,o)=>{m(`y`,r,1,e,t,i,a,o),m(`z`,a,1,e,t,n,r,o),m(`x`,e,-1,i,a,n,r,o),m(`x`,t,1,i,a,n,r,o)};h(i.x0+.3,i.x1-.3,i.y0,i.y0+.45,i.z0,i.z0+.65,.95),h(i.x1-.5,i.x1,i.y0+1.1,i.y0+1.25,i.z0+1.2,i.z1-1,.9),h(i.x0,i.x0+.35,o.y-.35,o.y-.25,o.z-.3,o.z+.3,.8);let g=(e,t,n,r)=>{for(let a=0;a<8;a++){let o=a/8*Math.PI*2,l=(a+1)/8*Math.PI*2,u=[[r*.6,0],[r,n*.35],[r*.85,n*.8],[r*.45,n]];for(let n=0;n<u.length-1;n++){let[r,a]=u[n],[d,f]=u[n+1],m=[new z(e+Math.cos(o)*r,i.y0+a,t+Math.sin(o)*r),new z(e+Math.cos(l)*r,i.y0+a,t+Math.sin(l)*r),new z(e+Math.cos(l)*d,i.y0+f,t+Math.sin(l)*d),new z(e+Math.cos(o)*d,i.y0+f,t+Math.sin(o)*d)],h=(o+l)/2,g=new z(Math.cos(h),(r-d)/Math.max(.01,f-a)*.6,Math.sin(h)).normalize();for(let e of[m[0],m[2],m[1],m[0],m[3],m[2]])s.push(e.x,e.y,e.z),c.push(g.x,g.y,g.z),p(e,g,.62)}}};g(i.x1-.7,i.z0+1.1,.75,.24),g(i.x1-1.25,i.z0+.95,.6,.2);let _=new Vr;return _.setAttribute(`position`,new U(new Float32Array(s),3)),_.setAttribute(`normal`,new U(new Float32Array(c),3)),_.setAttribute(`aDay`,new U(new Float32Array(l),1)),_.setAttribute(`aLamp`,new U(new Float32Array(u),1)),_.setAttribute(`aShade`,new U(new Float32Array(d),1)),_.applyMatrix4(xp(e)),_.computeBoundingSphere(),_}var Dp=`
attribute float aDay;
attribute float aLamp;
attribute float aShade;
varying float vDay;
varying float vLamp;
varying float vShade;
varying vec3 vWp;
varying vec3 vN;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vDay = aDay;
  vLamp = aLamp;
  vShade = aShade;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,Op=`
uniform float uDaylight;
uniform vec3 uSunColor;
uniform float uLamp;
uniform float uFlash;
uniform float uDust;
varying float vDay;
varying float vLamp;
varying float vShade;
varying vec3 vWp;
varying vec3 vN;
#include <fog_pars_fragment>
${Zf}
${$f}
void main() {
  float h;
  vec3 alb = th_rock(vWp, normalize(vN), h);
  alb *= vShade;
  if (vShade < 0.7) alb = mix(alb, th_srgb(vec3(0.55, 0.3, 0.2)), 0.6);
  vec3 sky = mix(vec3(0.75, 0.8, 0.9), uSunColor, 0.5);
  vec3 dayL = sky * vDay * (0.08 + 2.6 * uDaylight);
  vec3 lampL = vec3(1.0, 0.6, 0.28) * vLamp * uLamp * 2.4;
  vec3 col = alb * (dayL + lampL + 0.01) + alb * uFlash * 0.25;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`,kp=class{constructor(e){K(this,`object`,new zn),K(this,`interactables`,[]),K(this,`rooms`,[]),K(this,`near`,void 0),K(this,`rockMat`,void 0),K(this,`facadeMat`,void 0),K(this,`extraMats`,[]),K(this,`interiorMat`,void 0),K(this,`glowMat`,void 0),K(this,`proxyMat`,void 0),K(this,`geometries`,[]),K(this,`obstacles`,[]),K(this,`cell`,void 0),K(this,`rubble`,void 0),K(this,`falling`,void 0),K(this,`stones`,[]),K(this,`rubbleScale`,[]),K(this,`rubbleMat`,[]),K(this,`lastRuin`,-1),K(this,`dummy`,new Rn),K(this,`tmpQ`,new Ht),K(this,`glowColor`,new H),K(this,`loc`,[0,0,0]),this.object.name=`rocks`,this.cell=e.quality.rockCell;let t=e.quality,n=e.uniforms;this.rockMat=new ya({vertexColors:!0,roughness:.93,metalness:0}),np(this.rockMat,{uniforms:n,key:`th-rock`,functions:$f,albedo:`float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.9,detailOctaves:t.detailOctaves,dustAmount:.35}),this.facadeMat=new ya({vertexColors:!0,roughness:.93,metalness:0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),np(this.facadeMat,{uniforms:n,key:`th-rock`,functions:$f,albedo:`float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.9,detailOctaves:t.detailOctaves,dustAmount:.35}),this.interiorMat=new _a({vertexShader:Dp,fragmentShader:Op,defines:{DETAIL_OCTAVES:t.detailOctaves},uniforms:ma.merge([G.fog,{uLamp:{value:0}}]),fog:!0}),this.interiorMat.uniforms.uDaylight=n.uDaylight,this.interiorMat.uniforms.uSunColor=n.uSunColor,this.interiorMat.uniforms.uFlash=n.uFlash,this.interiorMat.uniforms.uDust=n.uDust,this.glowMat=new $r({color:328450}),this.proxyMat=new $r({visible:!1}),this.near=Hf.filter(e=>e.def.tier===`near`);let r=td(9071),i=new bp,a=new bp,o=[],s=[];for(let e of Hf){let n=e.def.tier===`far`?t.rockCell*3.2:t.rockCell,c=Cp(e,n);this.geometries.push(c);let l=new di(c,this.rockMat);l.name=`massif-${e.def.id}`,l.castShadow=e.def.tier===`near`&&t.shadows,l.receiveShadow=t.shadows,this.object.add(l);let u=[];for(let t of e.facades){Tp(t,n,i,a);let c=xp(t),l=i.merge(c);l&&o.push(l);let d=a.merge(c);d&&s.push(d);let f=new di(new $i(t.def.width,t.def.height,2.2),this.proxyMat);if(f.geometry.translate(0,t.def.height/2,.3),f.applyMatrix4(c),f.updateMatrixWorld(!0),this.geometries.push(f.geometry),this.object.add(f),u.push(f),t.def.room&&this.addRoom(e,t),this.addRubble(t,r),t.def.level>0)this.addSolid(t,0,t.def.width/2-.3,0,.9,t.base-.45,t.base+vp);else{let[e,r,i]=[t.def.width/2,t.def.door.w/2,t.def.style],[a,o]=[(e+wp(n)-r)/2,t.base+t.def.height+wp(n)];for(let e of[-1,1])this.addSolid(t,e*(r+a),a,-.3,.1,t.base-2,o);let s=i===0?[e-.55]:i===2?[r+1,e-.5]:[];for(let e of s)for(let n of[-1,1])this.addSolid(t,n*e,.38,0,.27,t.base-.5,t.base+t.def.height*.62)}}if(e.def.tier===`near`){let t=1/0;for(let n=0;n<48;n++)t=Math.min(t,e.radiusAt(n/48*Math.PI*2,4));let n=new di(new ta(t*.82,t*.82,e.def.height*.9,20),this.proxyMat);if(n.position.set(e.cx,e.def.height*.45,e.cz),n.updateMatrixWorld(!0),this.geometries.push(n.geometry),this.object.add(n),e.facades.length){let t=e.facades.find(e=>e.def.style===2)??e.facades[0];this.interactables.push({id:`dwellings`,targets:u,maxDistance:160,isAvailable:()=>!0,anchor:e=>(e.set(t.footX+t.nx*1.5,t.base+vp+t.def.door.h+1.2,t.footZ+t.nz*1.5),!0)}),this.interactables.push({id:`rocks`,targets:[n],maxDistance:260,isAvailable:()=>!0})}else this.interactables.push({id:`rocks`,targets:[n],maxDistance:260,isAvailable:()=>!0,anchor:e.def.id===`r1`?t=>(t.set(e.cx+4,e.def.height*.55,e.cz+e.footprint(Math.PI/2)+4),!0):void 0})}}let c=hp(o);for(let e of o)e.dispose();if(c){c.computeBoundingSphere(),this.geometries.push(c);let e=new di(c,this.facadeMat);e.name=`facades`,e.castShadow=t.shadows,e.receiveShadow=t.shadows,this.object.add(e)}let l=hp(s);for(let e of s)e.dispose();if(l){this.geometries.push(l);let e=new di(l,this.glowMat);e.name=`recess-glow`,this.object.add(e)}let u=new ia(1,1);u.deleteAttribute(`uv`);{let e=u.getAttribute(`position`),t=td(55);for(let n=0;n<e.count;n++){let r=.75+t()*.45;e.setXYZ(n,e.getX(n)*r,e.getY(n)*r*.8,e.getZ(n)*r)}u.computeVertexNormals();let n=new Float32Array(e.count*3).fill(.92);u.setAttribute(`color`,new U(n,3))}this.geometries.push(u),this.rubble=new Li(u,this.rockMat,Math.max(1,this.rubbleMat.length)),this.rubble.instanceMatrix.setUsage(nt),this.rubble.castShadow=t.shadows,this.rubble.receiveShadow=t.shadows,this.rubble.count=0,this.object.add(this.rubble),this.falling=new Li(u,this.rockMat,Math.max(1,this.stones.length)),this.falling.instanceMatrix.setUsage(nt),this.falling.castShadow=t.shadows,this.falling.count=0,this.falling.frustumCulled=!1,this.object.add(this.falling)}addRoom(e,t){let n=t.def.room,r=Ep(t);this.geometries.push(r);let i=new di(r,this.interiorMat);i.name=`room`,this.object.add(i);let a=t.def.door.w,o={facade:t,massif:e,floorY:t.base+vp,room:{x0:-n.w/2,x1:n.w/2,z0:-.9-n.d+.65,z1:-.9},passage:{x0:-a/2,x1:a/2,z0:-.9-.05,z1:2.5},center:new z(t.footX-t.nx*(_p+n.d/2),t.base+vp+1.6,t.footZ-t.nz*(_p+n.d/2))};this.rooms.push(o);let{floorY:s}=o,c=-.9-n.d;this.addSolid(t,n.w/2-.25,.25,c+1.2,-1.9,s+1.1,s+1.25);let l=c+n.d*.45;this.addSolid(t,-n.w/2+.175,.175,l-.3,l+.3,s+1.15,s+1.25),this.addSolid(t,n.w/2-.7,.24,c+.86,c+1.34,s,s+.75),this.addSolid(t,n.w/2-1.25,.2,c+.75,c+1.15,s,s+.6);let u=new di(new $i(n.w-.2,n.h-.2,n.d-.2),this.proxyMat);u.geometry.translate(0,vp+n.h/2,-.9-n.d/2),u.applyMatrix4(xp(t)),u.updateMatrixWorld(!0);let d=new $r({visible:!1,side:2});this.extraMats.push(d),u.material=d,this.geometries.push(u.geometry),this.object.add(u),this.interactables.push({id:`room`,targets:[u],maxDistance:12,isAvailable:()=>!0,anchor:e=>(e.copy(o.center),!0)})}addSolid(e,t,n,r,i,a,o){let s=(r+i)/2;this.obstacles.push({kind:`box`,x:e.footX+e.tx*t+e.nx*s,z:e.footZ+e.tz*t+e.nz*s,halfX:n,halfZ:(i-r)/2,yaw:Math.atan2(e.nx,e.nz),from:a,top:o})}addRubble(e,t){let n=e.def.width,r=(e,t)=>X(e,t),i=4+Math.floor(t()*4);for(let a=0;a<i;a++){let i=(t()-.5)*n*.9;if(Math.abs(i)<e.def.door.w/2+.9)continue;let a=.6+t()*2.4,o=e.footX+e.tx*i+e.nx*a,s=e.footZ+e.tz*i+e.nz*a,c=.25+t()*.55,l=new V().compose(new z(o,r(o,s)+c*.25,s),new Ht().setFromAxisAngle(new z(t(),t(),t()).normalize(),t()*6),new z(c,c,c));this.rubbleMat.push(l);let u=t();this.rubbleScale.push(u),this.obstacles.push({kind:`circle`,x:o,z:s,r:c*1.1,top:r(o,s)+c*1.2,when:()=>this.lastRuin>.4+u*.4})}for(let i=0;i<2;i++){let i=(t()-.5)*n*.8;if(Math.abs(i)<e.def.door.w/2+.6)continue;let a=1.2+t()*2.2,o=e.footX+e.tx*i+e.nx*a,s=e.footZ+e.tz*i+e.nz*a,c=.22+t()*.3,l={x:o,z:s,y0:e.base+e.def.height*(.6+t()*.35),y1:r(o,s)+c*.3,delay:t()*.5,scale:c,spin:new z(t()-.5,t()-.5,t()-.5).normalize()};this.stones.push(l),this.obstacles.push({kind:`circle`,x:o,z:s,r:c*1.1,top:l.y1+c,when:()=>this.lastRuin>.3+l.delay*.4})}}blocked(e,t,n){for(let r of this.near){let i=e-r.cx,a=t-r.cz,o=r.maxRadius+n;if(i*i+a*a>o*o)continue;let s=Math.hypot(i,a),c=zf(Math.atan2(a,i)),l=this.cell*.6/Math.max(1,s);if(s-n-this.cell*.1<Math.max(r.radiusAt(c,.6),r.radiusAt(zf(c-l),.6),r.radiusAt(zf(c+l),.6))){if(this.inCarved(e,t,n))continue;return!0}}for(let r of this.rooms){Vf(r.facade,e,0,t,this.loc);let i=this.loc[0],a=this.loc[2];if(!(a>.1||a<r.room.z0-3||Math.abs(i)>r.room.x1+3)&&!this.inCarvedLocal(r,i,a,n))return!0}return!1}blockedAt(e,t,n,r){for(let i of this.near){if(t-r>i.def.height*1.2)continue;let a=e-i.cx,o=n-i.cz,s=i.maxRadius+r+yp;if(a*a+o*o>s*s)continue;let c=Math.hypot(a,o),l=zf(Math.atan2(o,a)),u=i.wallHeight(l),d=i.radiusAt(l,u),f=c<d&&t-r-yp<i.topHeight(l,(c/d)**(1/.85)),[p,m]=[Math.max(r,this.cell*.75),this.cell/Math.max(1,c)];for(let e=0;e<9&&!f&&t-r-yp<=u;e++)f=c-r-yp<i.radiusAt(zf(l+(e%3-1)*m),Math.min(t+(Math.floor(e/3)-1)*p,u));if(f&&!this.inRoom(e,t,n,r))return!0}return!1}inRoom(e,t,n,r){for(let i of this.rooms){Vf(i.facade,e,0,n,this.loc);let[a,,o]=this.loc,{door:s,room:c}=i.facade.def;if(t-r<i.floorY-.1||!this.inCarvedLocal(i,a,o,r))continue;let l=o>i.room.z1-.05;if(t+r<i.floorY+(l?s.h:c.h)||o>yp+r&&t+r<i.facade.base+i.facade.def.height)return!0}return!1}inCarved(e,t,n){for(let r of this.rooms)if(Vf(r.facade,e,0,t,this.loc),this.inCarvedLocal(r,this.loc[0],this.loc[2],n))return!0;return!1}inCarvedLocal(e,t,n,r){let i=e.passage;if(t>i.x0+r&&t<i.x1-r&&n>i.z0-r&&n<i.z1)return!0;let a=e.room;return t>a.x0+r&&t<a.x1-r&&n>a.z0+r&&n<a.z1-r}floorAt(e,t){for(let n of this.near)for(let r of n.facades){if(r.def.level>0)continue;let n=e-r.footX,i=t-r.footZ;if(n*n+i*i>120)continue;let a=n*r.tx+i*r.tz,o=n*r.nx+i*r.nz,s=r.def.door.w;if(o<0&&Math.abs(a)<(r.def.room?r.def.room.w/2:s/2)||o>=0&&o<.48&&Math.abs(a)<s/2+.4)return r.base+vp;if(o>=.48&&o<.95&&Math.abs(a)<s/2+.6)return Math.max(r.base+.17,X(e,t))}return null}indoors(e,t){for(let n of this.rooms)if(Vf(n.facade,e,0,t,this.loc),this.loc[2]<-.4&&this.loc[2]>n.room.z0-1&&Math.abs(this.loc[0])<n.room.x1)return!0;return!1}update(e){let t=e.env,n=q(4,-8,t.sunElevation)*t.life*(1-q(.05,.3,t.blast));this.interiorMat.uniforms.uLamp.value=n,this.glowColor.setRGB(.012+.95*n,.009+.5*n,.007+.2*n),this.glowMat.color.copy(this.glowColor),this.updateRuin(t)}updateRuin(e){let t=e.ruin;if(Math.abs(t-this.lastRuin)<1e-4)return;this.lastRuin=t;let n=0;for(let e=0;e<this.rubbleMat.length;e++){let r=q(.35+this.rubbleScale[e]*.4,.55+this.rubbleScale[e]*.4,t);r<=.001||(this.dummy.matrix.copy(this.rubbleMat[e]),this.dummy.matrix.decompose(this.dummy.position,this.dummy.quaternion,this.dummy.scale),this.dummy.scale.multiplyScalar(r),this.dummy.updateMatrix(),this.rubble.setMatrixAt(n++,this.dummy.matrix))}this.rubble.count=n,this.rubble.instanceMatrix.needsUpdate=!0;let r=0;for(let e of this.stones){let n=Xu((t-e.delay*.4)/.3);if(n<=0)continue;let i=n*n;this.dummy.position.set(e.x,e.y0+(e.y1-e.y0)*i,e.z),this.tmpQ.setFromAxisAngle(e.spin,n*5),this.dummy.quaternion.copy(this.tmpQ),this.dummy.scale.setScalar(e.scale),this.dummy.updateMatrix(),this.falling.setMatrixAt(r++,this.dummy.matrix)}this.falling.count=r,this.falling.instanceMatrix.needsUpdate=!0}dispose(){for(let e of this.geometries)e.dispose();this.geometries.length=0,this.rockMat.dispose(),this.facadeMat.dispose(),this.interiorMat.dispose(),this.glowMat.dispose(),this.proxyMat.dispose();for(let e of this.extraMats)e.dispose();this.rubble.dispose(),this.falling.dispose(),this.object.clear()}},Ap=new V,jp=new Ht,Mp=new xn,Np=new z,Pp=new z,Fp=class{constructor(){K(this,`parts`,[])}get count(){return this.parts.length}box(e,t,n,r,i,a,o,s,c=0,l=0){let u=new $i(r,i,a);return this.place(u,e,t,n,o,c,l,s),this}cylinder(e,t,n,r,i,a,o,s,c=0,l=0,u=0){let d=new ta(r,i,a,o,1,!1);return this.place(d,e,t,n,c,l,u,s),this}lathe(e,t,n,r,i,a){let o=rp(r,i);return this.place(o,e,t,n,0,0,0,a),this}quad(e,t,n,r,i,a,o){let s=new oa(r,i);return this.place(s,e,t,n,a,0,0,o),this}add(e,t){return this.colorize(e,t),this}place(e,t,n,r,i,a,o,s){Mp.set(a,i,o,`YXZ`),jp.setFromEuler(Mp),Ap.compose(Pp.set(t,n,r),jp,Np.set(1,1,1)),e.applyMatrix4(Ap),this.colorize(e,s)}colorize(e,t){e.getAttribute(`uv`)&&e.deleteAttribute(`uv`);let n=typeof t==`number`?new H().setHex(t):t,r=e.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i[e*3]=n.r,i[e*3+1]=n.g,i[e*3+2]=n.b;e.setAttribute(`color`,new U(i,3));let a=e.index?e.toNonIndexed():e;a!==e&&e.dispose(),this.parts.push(a)}build(){if(!this.parts.length)return null;let e=hp(this.parts);for(let e of this.parts)e.dispose();return this.parts.length=0,e?(e.computeBoundingSphere(),e):null}};function Ip(e,t=1){let n=new H().setHex(e);return n.r*=t,n.g*=t,n.b*=t,n}var Lp=`
varying vec3 vWp;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,Rp=`
uniform float uTime;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uDaylight;
uniform float uDust;
uniform vec3 uRipple;
varying vec3 vWp;
#include <fog_pars_fragment>
${Zf}
void main() {
  vec2 p = vWp.xz;
  float n1 = th_vnoise(vec3(p * 1.7 + uTime * 0.15, uTime * 0.2));
  float n2 = th_vnoise(vec3(p * 3.1 - uTime * 0.1, 3.0));
  vec2 d = p - uRipple.xy;
  float dr = length(d) + 1e-3;
  float ring = sin(dr * 16.0 - uTime * 6.0) * exp(-dr * 1.4) * uRipple.z;
  vec3 N = normalize(vec3((n1 - 0.5) * 0.12 + ring * 0.35 * d.x / dr, 1.0, (n2 - 0.5) * 0.12 + ring * 0.35 * d.y / dr));
  vec3 V = normalize(cameraPosition - vWp);
  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, clamp(R.y, 0.0, 1.0));
  vec3 deep = th_srgb(vec3(0.13, 0.16, 0.12)) * (0.15 + 0.85 * uDaylight);
  vec3 col = mix(deep, sky, fres);
  col += uSunColor * pow(max(dot(R, uSunDir), 0.0), 220.0) * 2.5;
  col = mix(col, th_srgb(vec3(0.62, 0.53, 0.41)) * (0.2 + 0.8 * uDaylight), uDust * 0.45);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;function zp(e){let t=new _a({vertexShader:Lp,fragmentShader:Rp,defines:{DETAIL_OCTAVES:1},uniforms:ma.merge([G.fog,{uRipple:{value:new z(0,0,0)}}]),fog:!0});return t.uniforms.uTime=e.uTime,t.uniforms.uSkyZenith=e.uSkyZenith,t.uniforms.uSkyHorizon=e.uSkyHorizon,t.uniforms.uSunDir=e.uSunDir,t.uniforms.uSunColor=e.uSunColor,t.uniforms.uDaylight=e.uDaylight,t.uniforms.uDust=e.uDust,t}var Bp={plaster:13612175,plaster2:12887164,stone:11900530,stoneDark:9401431,wood:4862756,woodLight:8018492,door:3022872,cloth:10977106,cloth2:9198138,clay:11035967,clay2:12155727,ash:2827810,brush:9075298,brushDark:7036234},Vp=`
float thAmp = uQuake * clamp(transformed.y * 0.12 + 0.2, 0.0, 1.2);
transformed.x += thAmp * 0.07 * sin(uTime * 33.0 + transformed.z * 0.31);
transformed.z += thAmp * 0.07 * sin(uTime * 29.0 + transformed.x * 0.27 + 1.3);
`,Hp=class{constructor(e){K(this,`object`,new zn),K(this,`interactables`,[]),K(this,`obstacles`,[]),K(this,`buildMat`,void 0),K(this,`rockMat`,void 0),K(this,`waterMat`,void 0),K(this,`glowMat`,new $r({color:328450})),K(this,`proxyMat`,new $r({visible:!1})),K(this,`geometries`,[]),K(this,`shaft`,null),K(this,`intact`,new zn),K(this,`fallen`,!1),K(this,`ruined`,new zn),K(this,`fold`,void 0),K(this,`troughWater`,void 0),K(this,`glowColor`,new H),K(this,`hearths`,[]),this.object.name=`settlement`;let t=e.quality,n=e.uniforms;this.buildMat=new ya({vertexColors:!0,roughness:.9,metalness:0}),np(this.buildMat,{uniforms:n,key:`th-build`,functions:tp,albedo:`float hh; thAlbedo = th_build(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.6,detailOctaves:Math.min(3,t.detailOctaves),vertexBody:Vp,dustAmount:.6}),this.rockMat=new ya({vertexColors:!0,roughness:.93,metalness:0}),np(this.rockMat,{uniforms:n,key:`th-rock`,functions:$f,albedo:`float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.9,detailOctaves:t.detailOctaves,dustAmount:.35}),this.waterMat=zp(n);let r=td(31337),i=new Fp,a=new Fp,o=new Fp,s=new Fp,c=[];for(let e of Dd){this.addHouse(e,i,a,s,r);let t=this.proxyBox(e.x,X(e.x,e.z)+e.height/2,e.z,e.halfX*2,e.height,e.halfZ*2,e.yaw);c.push(t)}this.addWell(o),this.addMarket(o,r),this.addHearths(o,r);let l=(e,n,r,i)=>{if(!e)return;this.geometries.push(e);let a=new di(e,r);a.castShadow=i&&t.shadows,a.receiveShadow=t.shadows,n.add(a)};l(i.build(),this.intact,this.buildMat,!0),l(s.build(),this.intact,this.glowMat,!1),l(a.build(),this.ruined,this.buildMat,!0),l(o.build(),this.object,this.buildMat,!0),this.ruined.visible=!1,this.object.add(this.intact,this.ruined);{let e=new ia(1,3);e.deleteAttribute(`uv`);let n=e.getAttribute(`position`);for(let e=0;e<n.count;e++){let t=n.getX(e),r=n.getY(e),i=n.getZ(e),a=md.noise(t*2.1+5,i*2.1-3)*.12;n.setXYZ(e,t*yd.halfX*(1+a),Math.max(-.4,r)*yd.height*(r>0?1.4:1)+(r>.6?-.15*(r-.6):0),i*yd.halfZ*(1+a))}e.computeVertexNormals(),e.setAttribute(`color`,new U(new Float32Array(n.count*3).fill(.95),3)),e.translate(yd.center[0],X(yd.center[0],yd.center[1])+.05,yd.center[1]),this.geometries.push(e);let r=new di(e,this.rockMat);r.castShadow=t.shadows,r.receiveShadow=t.shadows,this.object.add(r);let i=X(yd.center[0],yd.center[1])+1;for(let[e,t]of[[1.02,.6],[.72,.98]])this.obstacles.push({kind:`box`,x:yd.center[0],z:yd.center[1],halfX:yd.halfX*e,halfZ:yd.halfZ*t,yaw:0,top:i})}{let e=new Fp;for(let t of xd){let n=X(t.x,t.z)+t.height-.12,r=new oa(t.length-.3,t.width-.3);r.rotateX(-Math.PI/2),r.rotateY(t.yaw),r.translate(t.x,n,t.z),e.add(r,16777215)}this.shaft=ip({x:bd.center[0],y:X(bd.center[0],bd.center[1]),z:bd.center[1]},bd.radius-.39,7,Ip(Bp.stone),.2),this.object.add(this.shaft.object);let t=new ea(Cd.radius+.5,40);t.rotateX(-Math.PI/2),t.translate(Cd.center[0],X(Cd.center[0]+Cd.radius,Cd.center[1])-.32,Cd.center[1]),e.add(t,16777215);let n=e.build();this.geometries.push(n),this.troughWater=new di(n,this.waterMat),this.troughWater.receiveShadow=!1,this.object.add(this.troughWater)}{let e=new Fp;for(let t=0;t<5;t++){let n=t/5*Math.PI;e.cylinder(0,.55,0,.025,.04,1.4,4,t%2?Bp.brush:Bp.brushDark,n,.5+t*.12,.3)}e.cylinder(0,.35,0,.18,.28,.7,6,Bp.brushDark);let n=e.build();this.geometries.push(n);let i=2*Math.PI*Td.radius,a=Math.floor(i/.5);this.fold=new Li(n,this.buildMat,a);let o=new V,s=0;for(let e=0;e<a;e++){let t=e/a*Math.PI*2,n=t-Td.gapAngle;if(n=Math.atan2(Math.sin(n),Math.cos(n)),Math.abs(n)<.16)continue;let i=Td.radius+(r()-.5)*.4,c=Td.center[0]+Math.cos(t)*i,l=Td.center[1]+Math.sin(t)*i,u=.8+r()*.5;o.compose(new z(c,X(c,l),l),new Ht().setFromAxisAngle(new z(0,1,0),r()*6.28),new z(u,u*(.8+r()*.5),u)),this.fold.setMatrixAt(s++,o),this.obstacles.push({kind:`circle`,x:c,z:l,r:.5*u,top:X(c,l)+1.5*u})}this.fold.count=s,this.fold.castShadow=t.shadows,this.fold.receiveShadow=t.shadows,this.object.add(this.fold)}let u=Dd[1];this.interactables.push({id:`castles`,targets:c,maxDistance:150,isAvailable:e=>e.ruin<.5,anchor:e=>(e.set(u.x,X(u.x,u.z)+u.height+2,u.z),!0)}),this.interactables.push({id:`ruins`,targets:c,maxDistance:150,isAvailable:e=>e.ruin>=.5,anchor:e=>(e.set(u.x,X(u.x,u.z)+u.height*.6+1,u.z),!0)});let d=X(bd.center[0],bd.center[1]);this.interactables.push({id:`well`,targets:[this.proxyCylinder(bd.center[0],d+1.4,bd.center[1],bd.radius+.4,2.8),...xd.map(e=>this.proxyBox(e.x,X(e.x,e.z)+.4,e.z,e.length,.8,e.width,e.yaw))],maxDistance:90,isAvailable:()=>!0,anchor:e=>(e.set(bd.center[0],d+4.2,bd.center[1]),!0)});let f=X(vd.center[0],vd.center[1]);this.interactables.push({id:`square`,targets:[this.proxyCylinder(vd.center[0],f+.1,vd.center[1],vd.radius-3,.4),this.proxyBox(yd.center[0],f+.5,yd.center[1],yd.halfX*2,1,yd.halfZ*2,0)],maxDistance:120,isAvailable:()=>!0,anchor:e=>(e.set(yd.center[0],f+3,yd.center[1]),!0)});let p=X(Td.center[0],Td.center[1]);this.interactables.push({id:`fold`,targets:[this.proxyCylinder(Td.center[0],p+.7,Td.center[1],Td.radius+.5,1.4)],maxDistance:80,isAvailable:()=>!0,anchor:e=>(e.set(Td.center[0],p+3,Td.center[1]),!0)}),this.interactables.push({id:`gardens`,targets:[...Sd.map(e=>this.proxyBox(e.x,X(e.x,e.z)+.15,e.z,e.halfX*2,.3,e.halfZ*2,e.yaw)),this.proxyCylinder(Cd.center[0],X(Cd.center[0],Cd.center[1])+.3,Cd.center[1],Cd.radius+1,1.2)],maxDistance:160,isAvailable:()=>!0,anchor:e=>(e.set(Cd.center[0],X(Cd.center[0],Cd.center[1])+4,Cd.center[1]),!0)});let m=X(Ed.center[0],Ed.center[1]);this.interactables.push({id:`pasture`,targets:[this.proxyCylinder(Ed.center[0]+4,m+.1,Ed.center[1],26,.3)],maxDistance:140,isAvailable:e=>e.camelGraze>.3||e.camelFall>.2||e.plot>0||e.camel<.5,anchor:(e,t)=>t.camel>.5&&t.camelFall<.2?!1:(e.set(Ed.center[0]+4,m+2.5,Ed.center[1]+1),!0)});let h=[0,0];Fd.at(Fd.length*.5,h),this.interactables.push({id:`deliverance`,targets:[this.proxyCylinder(h[0],X(h[0],h[1])+1,h[1],16,2)],maxDistance:220,isAvailable:e=>e.exodus>.2,anchor:(e,t)=>t.exodus<.2?!1:(e.set(h[0],X(h[0],h[1])+3,h[1]),!0)})}addHouse(e,t,n,r,i){let a=Math.cos(e.yaw),o=Math.sin(e.yaw),s=(t,n)=>[e.x+t*a+n*o,e.z-t*o+n*a],c=Math.min(X(...s(-e.halfX,-e.halfZ)),X(...s(e.halfX,-e.halfZ)),X(...s(-e.halfX,e.halfZ)),X(...s(e.halfX,e.halfZ))),l=c-.4,u=e.height+.4,d=Ip(i()>.5?Bp.plaster:Bp.plaster2,.95+i()*.1),f=Ip(Bp.stone,.95+i()*.1),p=(t,n,r,i,a,o,c,l,u=0)=>{let[d,f]=s(n,i);t.box(d,r,f,a,o,c,e.yaw+u,l)},m=()=>!this.fallen,h=()=>this.fallen,g=(t,n,r,i,a,o,c=0)=>{let[l,u]=s(t,n);this.obstacles.push({kind:`box`,x:l,z:u,halfX:r/2,halfZ:i/2,yaw:e.yaw+c,top:a,when:o})},_=(t,n,r,i,a,o,c,l)=>{let[u,d]=s(n,i);t.quad(u,r,d,a,o,e.yaw+c,l)};p(t,0,l+.45,0,e.halfX*2+.5,.9,e.halfZ*2+.5,f),p(t,0,l+u/2,0,e.halfX*2,u,e.halfZ*2,d);let v=.3,y=l+u+.3;p(t,0,y,e.halfZ-v/2,e.halfX*2,.6,v,d),p(t,0,y,-e.halfZ+v/2,e.halfX*2,.6,v,d),p(t,e.halfX-v/2,y,0,v,.6,e.halfZ*2,d),p(t,-e.halfX+v/2,y,0,v,.6,e.halfZ*2,d);for(let n=-2;n<=2;n++)p(t,n*(e.halfX/2.6),l+u-.35,e.halfZ+.15,.16,.16,.35,Bp.wood);p(t,0,l+.4+2.35,e.halfZ+.06,1.7,.22,.14,Bp.wood),_(t,0,c+1.15,e.halfZ+.015,1.2,2.3,0,Bp.door);for(let t of[-e.halfX*.55,e.halfX*.55])_(r,t,l+u*.7,e.halfZ+.02,.6,.8,0,16777215);_(r,0,l+u*.7,-e.halfZ-.02,.6,.8,Math.PI,16777215),_(r,e.halfX+.02,l+u*.68,0,.6,.8,Math.PI/2,16777215);for(let n=0;n<9;n++){let r=n/9;p(t,-e.halfX-.55,l+.4+r*(u-.4)/2+.2,-e.halfZ+1+r*(e.halfZ*2-2.4),1,.4+r*(u-.4),.6,f),g(-e.halfX-.55,-e.halfZ+1+r*(e.halfZ*2-2.4),1.05,(e.halfZ*2-2.4)/9+.05,l+.8+r*(u-.4),n<4?void 0:m)}if(e.style===1){let n=e.halfX-1.6,i=-e.halfZ+1.6;p(t,n,l+(u+3.5)/2,i,3.2,u+3.5,3.2,d);for(let[e,r]of[[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3],[0,-1.3],[0,1.3],[-1.3,0],[1.3,0]])p(t,n+e,l+u+3.85,i+r,.6,.7,.6,d);_(r,n,l+u+2.2,i+1.62,.5,.7,0,16777215),g(n,i,3.3,3.3,l+u+4.2,m)}if(e.style===2){let r=2.4,a=.45;p(t,-e.halfX+a/2,l+r/2+.2,e.halfZ+9/2,a,2.8,9,f),p(t,e.halfX-a/2,l+r/2+.2,e.halfZ+9/2,a,2.8,9,f);let o=(e.halfX*2-2.4)/2;p(t,-e.halfX+o/2,l+r/2+.2,e.halfZ+9-a/2,o,2.8,a,f),p(t,e.halfX-o/2,l+r/2+.2,e.halfZ+9-a/2,o,2.8,a,f);let s=l+r+.4;g(-e.halfX+a/2,e.halfZ+9/2,a,9,s,m),g(e.halfX-a/2,e.halfZ+9/2,a,9,s,m),g(-e.halfX+o/2,e.halfZ+9-a/2,o,a,s,m),g(e.halfX-o/2,e.halfZ+9-a/2,o,a,s,m);for(let t=0;t<6;t++){let r=e.halfZ+.75+t*1.5,o=.6+i()*1.8;p(n,-e.halfX+a/2,l+o/2+.2,r,a,o+.4,1.5,f),g(-e.halfX+a/2,r,a,1.5,l+o+.4,h);let s=.6+i()*1.8;p(n,e.halfX-a/2,l+s/2+.2,r,a,s+.4,1.5,f),g(e.halfX-a/2,r,a,1.5,l+s+.4,h)}}g(0,0,e.halfX*2+.5,e.halfZ*2+.5,l+u+.65,m),this.obstacles.push({kind:`box`,x:s(0,e.halfZ+.2)[0],z:s(0,e.halfZ+.2)[1],halfX:e.halfX,halfZ:.2,yaw:e.yaw,from:l+u-.5,top:l+u,when:m}),g(0,0,e.halfX*2+.5,e.halfZ*2+.5,l+.9,h),p(n,0,l+.45,0,e.halfX*2+.5,.9,e.halfZ*2+.5,f);let b=.55,x=(e,t,r,a)=>{for(let o=0;o<4;o++){let s=o/4,c=(o+1)/4,f=e+(r-e)*(s+c)/2,m=t+(a-t)*(s+c)/2,_=Math.hypot(r-e,a-t)/4,v=u*(.2+i()*.5),y=Math.abs(r-e)>Math.abs(a-t);p(n,f,l+v/2,m,y?_:b,v,y?b:_,d),g(f,m,y?_:b,y?b:_,l+v,h)}};x(-e.halfX,e.halfZ-b/2,e.halfX,e.halfZ-b/2),x(-e.halfX,-e.halfZ+b/2,e.halfX,-e.halfZ+b/2),x(e.halfX-b/2,-e.halfZ,e.halfX-b/2,e.halfZ),x(-e.halfX+b/2,-e.halfZ,-e.halfX+b/2,e.halfZ);for(let t=0;t<14;t++){let r=t<8,a=(i()-.5)*(r?e.halfX*1.6:e.halfX*2.8),o=(i()-.5)*(r?e.halfZ*1.6:e.halfZ*2.8),s=.5+i()*.9,l=Ip(Bp.stone,.85+i()*.2),u=i()*3;p(n,a,c+s*.3,o,s*1.4,s*.7,s,l,u),g(a,o,s*1.4,s,c+s*.65,h,u)}for(let t=0;t<3;t++){let[t,r]=[(i()-.5)*e.halfX*1.4,(i()-.5)*e.halfZ*1.4],[a,o]=s(t,r),l=c+.5+i()*.6,u=2.6+i()*1.5,d=i()*3,f=.3+i()*.5;n.box(a,l,o,.18,.18,u,e.yaw+d,Bp.wood,f,i()*.4),g(t,r,.4,u*Math.cos(f)+.2,l+u/2*Math.sin(f)+.15,h,d)}if(e.style===1){let t=e.halfX-1.6,r=-e.halfZ+1.6;p(n,t,l+1.6,r,3.2,3.2,3.2,d),g(t,r,3.2,3.2,l+3.2,h)}for(let t=0;t<4;t++){let r=t/9;p(n,-e.halfX-.55,l+.4+r*(u-.4)/2+.2,-e.halfZ+1+r*(e.halfZ*2-2.4),1,.4+r*(u-.4),.6,f)}}addWell(e){let[t,n]=bd.center,r=X(t,n),i=bd.radius;e.lathe(t,r-.3,n,[[i-.38,-1.6],[i-.38,bd.height+.25],[i-.3,bd.height+.34],[i-.05,bd.height+.34],[i,bd.height+.25],[i+.08,0]],28,Bp.stone);for(let a of[-1,1])e.cylinder(t+a*(i-.15),r+1.35,n,.08,.1,2.7,6,Bp.wood);e.cylinder(t,r+2.65,n,.07,.07,i*2+.2,6,Bp.wood,0,0,Math.PI/2),e.cylinder(t,r+2.45,n,.22,.22,.1,12,Bp.woodLight,0,0,Math.PI/2),e.cylinder(t+.22,r+1.7,n,.012,.012,1.5,4,10126432),e.cylinder(t+.22,r+.95,n,.17,.13,.3,10,Bp.woodLight);for(let t of xd){let n=X(t.x,t.z),r=Math.cos(t.yaw),i=Math.sin(t.yaw),a=(e,n)=>[t.x+e*r+n*i,t.z-e*i+n*r],o=.14;e.box(t.x,n+.1,t.z,t.length,.3,t.width,t.yaw,Bp.stoneDark);for(let r of[-1,1]){let[i,s]=a(0,r*(t.width/2-o/2));e.box(i,n+t.height/2,s,t.length,t.height,o,t.yaw,Bp.stone)}for(let r of[-1,1]){let[i,s]=a(r*(t.length/2-o/2),0);e.box(i,n+t.height/2,s,o,t.height,t.width,t.yaw,Bp.stone)}this.obstacles.push({kind:`box`,x:t.x,z:t.z,halfX:t.length/2,halfZ:t.width/2,yaw:t.yaw,top:n+t.height})}this.obstacles.push({kind:`circle`,x:t,z:n,r:i+.1,top:r+bd.height+.1},{kind:`box`,x:t,z:n,halfX:i+.1,halfZ:.25,yaw:0,from:r+.7,top:r+2.75});for(let[r,i]of[[3.2,-1.4],[3.6,-.6],[-2.8,2.6],[-3.4,1.8],[1.6,3.4]])this.jar(e,t+r,n+i,.55,.2,Bp.clay)}jar(e,t,n,r,i,a){e.lathe(t,X(t,n),n,[[.001,0],[i*.6,0],[i,r*.35],[i*.85,r*.78],[i*.4,r*.92],[i*.5,r],[i*.35,r*.98]],9,a),this.obstacles.push({kind:`circle`,x:t,z:n,r:i,top:X(t,n)+r})}addMarket(e,t){for(let[n,r,i]of[[19,-10,.3],[-18,13,-.4],[14,19,.9]]){let a=X(n,r),o=Math.cos(i),s=Math.sin(i);for(let[t,i]of[[-1.8,-1.3],[1.8,-1.3],[-1.8,1.3],[1.8,1.3]]){let c=n+t*o+i*s,l=r-t*s+i*o;e.cylinder(c,a+1.25,l,.06,.07,2.5,6,Bp.wood),this.obstacles.push({kind:`circle`,x:c,z:l,r:.08,top:a+2.5})}e.box(n,a+2.55,r,4.1,.08,3.1,i,t()>.5?Bp.cloth:Bp.cloth2,.06),e.box(n,a+.4,r-.6*o,3.2,.12,.9,i,Bp.woodLight),this.obstacles.push({kind:`box`,x:n,z:r,halfX:2.05,halfZ:1.55,yaw:i,from:a+2.4,top:a+2.7},{kind:`box`,x:n,z:r-.6*o,halfX:1.6,halfZ:.45,yaw:i,top:a+.46});for(let i=0;i<4;i++){let a=-1.3+i*.85;this.jar(e,n+a*o+1*s,r-a*s+1*o,.4+t()*.3,.16+t()*.06,t()>.5?Bp.clay:Bp.clay2)}}}addHearths(e,t){for(let n of Dd){if(t()<.35)continue;let r=Math.cos(n.yaw),i=Math.sin(n.yaw),a=n.halfX*.5,o=n.halfZ+(n.style===2?4.5:2.4),s=n.x+a*r+o*i,c=n.z-a*i+o*r,l=X(s,c);for(let t=0;t<8;t++){let n=t/8*Math.PI*2;e.box(s+Math.cos(n)*.55,l+.1,c+Math.sin(n)*.55,.28,.22,.22,n,Bp.stoneDark)}e.cylinder(s,l+.03,c,.45,.45,.04,10,Bp.ash),this.hearths.push(new z(s,l+.3,c)),this.obstacles.push({kind:`circle`,x:s,z:c,r:.7,top:l+.25})}}proxyBox(e,t,n,r,i,a,o){let s=new $i(r,i,a);this.geometries.push(s);let c=new di(s,this.proxyMat);return c.position.set(e,t,n),c.rotation.y=o,c.updateMatrixWorld(!0),this.object.add(c),c}proxyCylinder(e,t,n,r,i){let a=new ta(r,r,i,16);this.geometries.push(a);let o=new di(a,this.proxyMat);return o.position.set(e,t,n),o.updateMatrixWorld(!0),this.object.add(o),o}update(e){let t=e.env,n=t.ruin>=.5;this.fallen=n,this.intact.visible=!n,this.ruined.visible=n;let r=this.lampLevel(t);this.glowColor.setRGB(.02+.9*r,.016+.48*r,.012+.18*r),this.glowMat.color.copy(this.glowColor);let i=this.waterMat.uniforms.uRipple.value,a=xd[0];i.set(a.x,a.z-.1,q(.75,1,t.camelDrink)*t.camel)}lampLevel(e){return q(4,-8,e.sunElevation)*e.life*(1-q(.05,.3,e.blast))}dispose(){for(let e of this.geometries)e.dispose();this.buildMat.dispose(),this.rockMat.dispose(),this.waterMat.dispose(),this.glowMat.dispose(),this.proxyMat.dispose(),this.shaft?.dispose(),this.fold.dispose(),this.object.clear()}},Up=(e,t,n)=>`${Math.round(e*1e4)},${Math.round(t*1e4)},${Math.round(n*1e4)}`;function Wp(e,t){let n=e.getAttribute(`position`),r=new Map,i=new Float32Array(n.count);for(let e=0;e<n.count;e++){let a=Up(n.getX(e),n.getY(e),n.getZ(e)),o=r.get(a);o===void 0&&(o=t(),r.set(a,o)),i[e]=o}return e=>i[e]}function Gp(e){e.computeVertexNormals();let t=e.getAttribute(`position`),n=e.getAttribute(`normal`),r=new Map,i=[];for(let e=0;e<t.count;e++){let a=Up(t.getX(e),t.getY(e),t.getZ(e));i.push(a);let o=r.get(a);o?(o[0]+=n.getX(e),o[1]+=n.getY(e),o[2]+=n.getZ(e)):r.set(a,[n.getX(e),n.getY(e),n.getZ(e)])}for(let e=0;e<t.count;e++){let[t,a,o]=r.get(i[e]),s=Math.hypot(t,a,o);s>.2&&n.setXYZ(e,t/s,a/s,o/s)}return e}var Kp=`
#ifdef USE_INSTANCING
vec2 thBase = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
#else
vec2 thBase = vec2(0.0);
#endif
float thH = max(transformed.y, 0.0);
float thK = thH * thH * SWAY_STIFF;
float thPh = uTime * 1.3 + thBase.x * 0.07 + thBase.y * 0.05;
transformed.x += thK * (0.6 * uWind.x + 0.25 * sin(thPh) * length(uWind) + uQuake * 0.4 * sin(uTime * 23.0 + thBase.x));
transformed.z += thK * (0.6 * uWind.y + 0.25 * cos(thPh * 0.8) * length(uWind) + uQuake * 0.4 * sin(uTime * 19.0 + thBase.y));
`;function qp(e,t,n,r,i,a,o){let s=[],c=[],l=new z(Math.sin(r),0,Math.cos(r)),u=new z(Math.cos(r),0,-Math.sin(r)),d=[];for(let e=0;e<=7;e++){let r=e/7,o=i-n*r*r;d.push(new z(0,a,0).addScaledVector(l,Math.cos(o)*t*r).add(new z(0,Math.sin(o)*t*r,0)))}for(let e=0;e<7;e++){let t=e/7,n=(e+1)/7,r=.55*Math.sin(Math.PI*Math.min(1,t*1.1+.08)),i=.55*Math.sin(Math.PI*Math.min(1,n*1.1+.08)),a=d[e],l=d[e+1];for(let e of[-1,1]){let t=a.clone().addScaledVector(u,e*r).add(new z(0,r*.25,0)),n=l.clone().addScaledVector(u,e*i).add(new z(0,i*.25,0));s.push(a.x,a.y,a.z,t.x,t.y,t.z,l.x,l.y,l.z),s.push(l.x,l.y,l.z,t.x,t.y,t.z,n.x,n.y,n.z);for(let e=0;e<6;e++)c.push(o.r,o.g,o.b)}}let f=new Vr;f.setAttribute(`position`,new U(new Float32Array(s),3)),f.computeVertexNormals(),e.add(f,o)}function Jp(e){let t=td(e),n=new Fp,r=0,i=.03+t()*.04;for(let e=0;e<10;e++){let a=(e+.5)*(8/10),o=.23-e/10*.06;r+=8/10*i*(e/10),n.cylinder(r,a,0,o*.96,o,.8200000000000001,7,Ip(e%2?7232068:6114105,.95+t()*.1))}let a=[6124854,7045952,5466928];for(let e=0;e<15;e++){let r=e/15*Math.PI*2+t()*.3,i=.45+t()*.55;qp(n,3.4+t()*.8,1.4+t()*.6,r,i,8.1,Ip(a[e%3],.9+t()*.2))}for(let e=0;e<4;e++)qp(n,2.6,.6,t()*6.28,-1-t()*.3,7.8,Ip(9071941,.9+t()*.2));for(let e=0;e<4;e++){let i=t()*6.28,a=new ia(.28,1);a.scale(1,1.5,1),a.translate(r+Math.cos(i)*.45,7.25,0+Math.sin(i)*.45),n.add(a,Ip(e%2?11888428:10243874))}return n.cylinder(r,8.05,0,.25,.2,.5,7,7035450),n.build()}function Yp(e){let t=td(e),n=new Fp,r=5193004;n.cylinder(0,.9,0,.14,.2,1.8,6,r);for(let e=0;e<3;e++){let i=e/3*Math.PI*2+t();n.cylinder(Math.cos(i)*.55,2.3,Math.sin(i)*.55,.06,.11,1.5,5,r,i,0,.55)}for(let e=0;e<9;e++){let r=t()*6.28,i=Math.sqrt(t())*2,a=new ia(1,1),o=a.getAttribute(`position`),s=Wp(a,t);for(let e=0;e<o.count;e++){let t=.8+s(e)*.4;o.setXYZ(e,o.getX(e)*t,o.getY(e)*t,o.getZ(e)*t)}Gp(a),a.scale(1+t()*.6,.38+t()*.2,.9+t()*.6),a.translate(Math.cos(r)*i,2.85+t()*.55-i*.08,Math.sin(r)*i),n.add(a,Ip([6055988,6779707,5463854][e%3],.85+t()*.3))}return n.build()}function Xp(e){let t=td(e),n=new Fp;for(let e=0;e<7;e++){let r=new ia(.22+t()*.16,1),i=r.getAttribute(`position`),a=Wp(r,t);for(let e=0;e<i.count;e++){let t=.75+a(e)*.5;i.setXYZ(e,i.getX(e)*t,i.getY(e)*t*.7,i.getZ(e)*t)}Gp(r);let o=e/7*Math.PI*2+t(),s=.15+t()*.35;r.translate(Math.cos(o)*s,.18+t()*.28,Math.sin(o)*s),n.add(r,Ip([9210974,8027472,10130024,8685391][e%4],.9+t()*.3))}for(let e=0;e<5;e++){let e=t()*6.28;n.cylinder(Math.cos(e)*.25,.3,Math.sin(e)*.25,.006,.014,.6,3,6114876,e,.5+t()*.4,.2)}return n.build()}function Zp(e,t,n){let r=td(e),i=new Fp;for(let e=0;e<7;e++){let e=r()*6.28;i.cylinder(Math.cos(e)*.08,t/2,Math.sin(e)*.08,.004,.03,t*(.7+r()*.5),3,Ip(n,.85+r()*.3),e,(r()-.5)*.5,(r()-.5)*.5)}return i.build()}var Qp=class{constructor(e){K(this,`object`,new zn),K(this,`obstacles`,[]),K(this,`shrubs`,[]),K(this,`plantMat`,void 0),K(this,`stiffMat`,void 0),K(this,`rockMat`,void 0),K(this,`geometries`,[]),K(this,`meshes`,[]),this.object.name=`vegetation`;let t=e.quality,n=e.uniforms,r=e=>{let t=new ya({vertexColors:!0,roughness:.85,metalness:0,side:2});np(t,{uniforms:n,key:`th-plant-${e}`,functions:``,albedo:`thAlbedo = vec3(0.9 + 0.18 * th_vnoise(vThWorld * 1.7));`,bumpScale:0,detailOctaves:1,vertexHeader:`uniform vec2 uWind;\n#define SWAY_STIFF ${e.toFixed(4)}`,vertexBody:Kp,dustAmount:.55});let r=t.onBeforeCompile;return t.onBeforeCompile=(e,i)=>{e.uniforms.uWind=n.uWind,r.call(t,e,i)},t};this.plantMat=r(.0035),this.stiffMat=r(.012),this.rockMat=new ya({vertexColors:!0,roughness:.93,metalness:0}),np(this.rockMat,{uniforms:n,key:`th-rock`,functions:$f,albedo:`float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;`,bumpScale:.9,detailOctaves:t.detailOctaves,dustAmount:.35});let i=td(2024),a=t.vegetationDensity,o=[],s=(e,t,n)=>{if(this.clear(e,t,3)&&!(fp(e,t)>.05)){for(let r of o)if((r.x-e)**2+(r.z-t)**2<n*n)return;o.push({x:e,z:t,s:.8+i()*.55,yaw:i()*6.28})}},c=Math.round(150*a);for(let e=0;e<4e3&&o.length<c;e++){let e=i()*Math.PI*2,t=Math.sqrt(i())*wd.radius,n=wd.center[0]+Math.cos(e)*t,r=wd.center[1]+Math.sin(e)*t*.9,a=Sd.some(e=>Math.abs(n-e.x)<e.halfX+6&&Math.abs(r-e.z)<e.halfZ+6),o=Math.hypot(n-Cd.center[0],r-Cd.center[1])<Cd.radius+16;!a&&!o&&i()>.45||s(n,r,5.5)}for(let[e,t]of[[27,31],[44,29],[41,12],[-22,-18],[24,-20],[-26,22],[52,36]])s(e,t,3);let l=[Jp(1),Jp(2),Jp(3)];this.geometries.push(...l),l.forEach((e,n)=>{let r=o.filter((e,t)=>t%l.length===n);this.addInstances(e,this.plantMat,r,(e,t)=>t.compose(new z(e.x,X(e.x,e.z)-.1,e.z),new Ht().setFromAxisAngle(new z(0,1,0),e.yaw),new z(e.s,e.s,e.s)),t.shadows)});for(let e of o){let t=X(e.x,e.z);this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:.3*e.s+.05,top:t+8*e.s},{kind:`circle`,x:e.x,z:e.z,r:3.8*e.s,from:t+4.9*e.s,top:t+9.7*e.s})}let u=[];for(let e=0;e<600&&u.length<Math.round(34*a)+6;e++){let t=e%3!=0,n=i()*6.28,r=t?18+i()*60:120+i()*260,a=(t?Ed.center[0]:0)+Math.cos(n)*r,o=(t?Ed.center[1]:30)+Math.sin(n)*r;this.clear(a,o,6)&&(u.some(e=>(e.x-a)**2+(e.z-o)**2<140)||u.push({x:a,z:o,s:.8+i()*.5,yaw:i()*6.28}))}let d=[Yp(11),Yp(12)];this.geometries.push(...d),d.forEach((e,n)=>{let r=u.filter((e,t)=>t%2===n);this.addInstances(e,this.stiffMat,r,(e,t)=>t.compose(new z(e.x,X(e.x,e.z)-.05,e.z),new Ht().setFromAxisAngle(new z(0,1,0),e.yaw),new z(e.s,e.s,e.s)),t.shadows)});for(let e of u){let t=X(e.x,e.z)-.05;this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:.22*e.s+.03,top:t+2*e.s},{kind:`circle`,x:e.x,z:e.z,r:1.15*e.s,from:t+1.5*e.s,top:t+3*e.s},{kind:`circle`,x:e.x,z:e.z,r:3.6*e.s,from:t+2.2*e.s,top:t+4*e.s})}for(let e=0;e<4e3&&this.shrubs.length<Math.round(320*a)+30;e++){let t=e%2==0,n=i()*6.28,r=t?Math.sqrt(i())*Ed.radius:60+i()*340,a=(t?Ed.center[0]:20)+Math.cos(n)*r,o=(t?Ed.center[1]:20)+Math.sin(n)*r;this.clear(a,o,1.6,t)&&(fp(a,o)>.05||this.shrubs.push({x:a,z:o,s:.6+i()*.8,yaw:i()*6.28}))}for(let[e,t,n]of[[2.3,-1.3,0],[4.1,-1.45,1.5],[2.9,1.3,-1.6]]){let r=[0,0],i=Nd.at(Pd.pasture+e,r);this.shrubs.push({x:r[0]+Math.cos(i)*t,z:r[1]-Math.sin(i)*t,s:1.1,yaw:n})}let f=Xp(21);this.geometries.push(f),this.addInstances(f,this.stiffMat,this.shrubs,(e,t)=>t.compose(new z(e.x,X(e.x,e.z)-.1,e.z),new Ht().setFromAxisAngle(new z(0,1,0),e.yaw),new z(e.s,e.s*.9,e.s)),t.shadows);for(let e of this.shrubs)e.s>.7&&this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:.6*e.s,top:X(e.x,e.z)+.55*e.s});let p=[];for(let e=0;e<Math.round(220*a);e++){let e=i()*6.28,t=Cd.radius-.5+i()*3.5;p.push({x:Cd.center[0]+Math.cos(e)*t,z:Cd.center[1]+Math.sin(e)*t,s:.7+i()*.6,yaw:i()*6.28})}let m=[];for(let e=0;e<6e3&&m.length<Math.round(900*a);e++){let e=30+(i()-.5)*260,t=90+(i()-.5)*220,n=Sd.some(n=>{let r=Math.abs(e-n.x)-n.halfX,i=Math.abs(t-n.z)-n.halfZ;return Math.max(r,i)>-.5&&Math.max(r,i)<3}),r=Math.hypot(e-Cd.center[0],t-Cd.center[1])<Cd.radius+14,a=Math.hypot(e-Ed.center[0],t-Ed.center[1])<Ed.radius;(n||r||a&&i()>.6)&&this.clear(e,t,.8,!0)&&m.push({x:e,z:t,s:.7+i()*.7,yaw:i()*6.28})}let h=Zp(31,1.9,7305790),g=Zp(32,.55,9079372);this.geometries.push(h,g);let _=e=>(t,n)=>n.compose(new z(t.x,X(t.x,t.z)+e,t.z),new Ht().setFromAxisAngle(new z(0,1,0),t.yaw),new z(t.s,t.s,t.s));this.addInstances(h,this.plantMat,p,_(-.05),!1,`grass`),this.addInstances(g,this.plantMat,m,_(-.02),!1,`grass`);let v=[];for(let e of Hf){if(e.def.tier!==`near`)continue;let t=Math.round(e.def.radius/2.2*a);for(let n=0;n<t;n++){let t=i()*Math.PI*2,n=e.groundRadius(t)+.5+i()*i()*14,r=e.cx+Math.cos(t)*n,a=e.cz+Math.sin(t)*n;e.facadeClearance(t)<1||this.clear(r,a,2)&&v.push({x:r,z:a,s:.3+i()*i()*2.2,yaw:i()*6.28})}}let y=new ia(1,1);y.deleteAttribute(`uv`);{let e=y.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=.8+.35*md.noise(e.getX(t)*1.7+3,e.getZ(t)*1.7+e.getY(t));e.setXYZ(t,e.getX(t)*n,e.getY(t)*n*.7,e.getZ(t)*n)}Gp(y),y.setAttribute(`color`,new U(new Float32Array(e.count*3).fill(.93),3))}this.geometries.push(y),this.addInstances(y,this.rockMat,v,(e,t)=>t.compose(new z(e.x,X(e.x,e.z)+e.s*.15,e.z),new Ht().setFromAxisAngle(new z(.3,1,.2).normalize(),e.yaw),new z(e.s,e.s,e.s)),t.shadows);for(let e of v)e.s>.5&&this.obstacles.push({kind:`circle`,x:e.x,z:e.z,r:e.s*1.08,top:X(e.x,e.z)+e.s*.95})}clear(e,t,n,r=!1){if(Math.hypot(e,t)>430||Math.hypot(e-vd.center[0],t-vd.center[1])<vd.radius+n||Math.hypot(e-bd.center[0],t-bd.center[1])<12+n||Math.hypot(e-Cd.center[0],t-Cd.center[1])<Cd.radius+n||Math.hypot(e-Td.center[0],t-Td.center[1])<Td.radius+2+n)return!1;for(let r of Dd)if(Math.hypot(e-r.x,t-r.z)<Math.max(r.halfX,r.halfZ)*1.5+(r.style===2?9:2)+n)return!1;for(let r of Od)for(let i=0;i<r.length-1;i++)if(nd(e,t,r[i][0],r[i][1],r[i+1][0],r[i+1][1])<2.2+n)return!1;let i=[0,0];for(let a=0;a<=Nd.length;a+=3)if(Nd.at(a,i),Math.hypot(e-i[0],t-i[1])<(r&&a>170?1.2:3.5)+n)return!1;for(let r=0;r<=Fd.length;r+=6)if(Fd.at(r,i),Math.hypot(e-i[0],t-i[1])<3+n)return!1;for(let r of Hf){if(r.def.tier!==`near`)continue;let i=e-r.cx,a=t-r.cz;if(i*i+a*a>(r.maxRadius+n+4)**2)continue;let o=Math.atan2(a,i);if(Math.hypot(i,a)<r.groundRadius(o)+n+.5||r.facades.length&&r.facadeClearance(o)<1&&Math.hypot(i,a)<r.groundRadius(o)+14)return!1}return!0}addInstances(e,t,n,r,i,a=``){if(!n.length)return;let o=new Li(e,t,n.length);o.name=a;let s=new V;n.forEach((e,t)=>{r(e,s),o.setMatrixAt(t,s)}),o.instanceMatrix.needsUpdate=!0,o.computeBoundingSphere(),o.castShadow=i,o.receiveShadow=!0,this.meshes.push(o),this.object.add(o)}update(e){}dispose(){for(let e of this.geometries)e.dispose();for(let e of this.meshes)e.dispose();this.plantMat.dispose(),this.stiffMat.dispose(),this.rockMat.dispose(),this.object.clear()}},$p=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];function em(e,t){let[n,r,i]=e.size,[a,o,s]=e.min,c=e.cell,l=new Float32Array(n*r*i),u=(e,t,i)=>e+n*(t+r*i),d=3*c*Math.sqrt(3)/2;for(let e=0;e<i;e+=4)for(let f=0;f<r;f+=4)for(let p=0;p<n;p+=4){let m=Math.min(n,p+4),h=Math.min(r,f+4),g=Math.min(i,e+4),_=t(a+(p+m-1)/2*c,o+(f+h-1)/2*c,s+(e+g-1)/2*c),v=Math.abs(_)>d*1.6+2*c;for(let n=e;n<g;n++){let e=s+n*c;for(let r=f;r<h;r++){let i=o+r*c;for(let o=p;o<m;o++)l[u(o,r,n)]=v?_:t(a+o*c,i,e)}}}let f=n-1,p=r-1,m=i-1,h=new Int32Array(f*p*m).fill(-1),g=(e,t,n)=>e+f*(t+p*n),_=[],v=new Float32Array(8);for(let e=0;e<m;e++)for(let t=0;t<p;t++)for(let n=0;n<f;n++){let r=0;for(let i=0;i<8;i++){let a=l[u(n+(i&1),t+(i>>1&1),e+(i>>2&1))];v[i]=a,a<0&&(r|=1<<i)}if(r===0||r===255)continue;let i=0,d=0,f=0,p=0;for(let[e,t]of $p){let n=v[e],r=v[t];if(n<0==r<0)continue;let a=n/(n-r),o=e&1,s=e>>1&1,c=e>>2&1,l=t&1,u=t>>1&1,m=t>>2&1;i+=o+(l-o)*a,d+=s+(u-s)*a,f+=c+(m-c)*a,p++}h[g(n,t,e)]=_.length/3,_.push(a+(n+i/p)*c,o+(t+d/p)*c,s+(e+f/p)*c)}let y=[],b=(e,t,n,r,i)=>{e<0||t<0||n<0||r<0||(i?y.push(e,n,t,e,r,n):y.push(e,t,n,e,n,r))};for(let e=1;e<m;e++)for(let t=1;t<p;t++)for(let n=0;n<f;n++){let r=l[u(n,t,e)],i=l[u(n+1,t,e)];r<0!=i<0&&b(h[g(n,t-1,e-1)],h[g(n,t,e-1)],h[g(n,t,e)],h[g(n,t-1,e)],i<0)}for(let e=1;e<m;e++)for(let t=0;t<p;t++)for(let n=1;n<f;n++){let r=l[u(n,t,e)],i=l[u(n,t+1,e)];r<0!=i<0&&b(h[g(n-1,t,e-1)],h[g(n-1,t,e)],h[g(n,t,e)],h[g(n,t,e-1)],i<0)}for(let e=0;e<m;e++)for(let t=1;t<p;t++)for(let n=1;n<f;n++){let r=l[u(n,t,e)],i=l[u(n,t,e+1)];r<0!=i<0&&b(h[g(n-1,t-1,e)],h[g(n,t-1,e)],h[g(n,t,e)],h[g(n-1,t,e)],i<0)}return{positions:Float32Array.from(_),indices:Uint32Array.from(y)}}var Z={root:0,body:1,hips:2,chest:3,neck0:4,neck1:5,neck2:6,neck3:7,head:8,jaw:9,tail0:10,tail1:11,FL:12,FR:16,HL:20,HR:24},tm=[Z.FL,Z.FR,Z.HL,Z.HR],nm=.18,rm=.17,im=[{name:`root`,parent:-1,pos:[0,0,0]},{name:`body`,parent:0,pos:[0,1.42,0]},{name:`hips`,parent:1,pos:[0,1.44,-.62]},{name:`chest`,parent:1,pos:[0,1.4,.5]},{name:`neck0`,parent:3,pos:[0,1.56,.74]},{name:`neck1`,parent:4,pos:[0,1.4,1.06]},{name:`neck2`,parent:5,pos:[0,1.5,1.38]},{name:`neck3`,parent:6,pos:[0,1.86,1.6]},{name:`head`,parent:7,pos:[0,2.1,1.68]},{name:`jaw`,parent:8,pos:[0,2.02,1.86]},{name:`tail0`,parent:2,pos:[0,1.46,-.95]},{name:`tail1`,parent:10,pos:[0,1.18,-1]},{name:`FL0`,parent:3,pos:[nm,1.42,.56]},{name:`FL1`,parent:12,pos:[nm,1.06,.42]},{name:`FL2`,parent:13,pos:[nm,.6,.52]},{name:`FL3`,parent:14,pos:[nm,.15,.53]},{name:`FR0`,parent:3,pos:[-.18,1.42,.56]},{name:`FR1`,parent:16,pos:[-.18,1.06,.42]},{name:`FR2`,parent:17,pos:[-.18,.6,.52]},{name:`FR3`,parent:18,pos:[-.18,.15,.53]},{name:`HL0`,parent:2,pos:[rm,1.38,-.7]},{name:`HL1`,parent:20,pos:[rm,.94,-.5]},{name:`HL2`,parent:21,pos:[rm,.56,-.8]},{name:`HL3`,parent:22,pos:[rm,.15,-.74]},{name:`HR0`,parent:2,pos:[-.17,1.38,-.7]},{name:`HR1`,parent:24,pos:[-.17,.94,-.5]},{name:`HR2`,parent:25,pos:[-.17,.56,-.8]},{name:`HR3`,parent:26,pos:[-.17,.15,-.74]}],am=[[nm,0,.6],[-.18,0,.6],[rm,0,-.67],[-.17,0,-.67]],om=[0,-.15,.08],sm={main:13214324,back:11766366,belly:14270360,leg:13875089,callus:8217673,pad:6246208,eye:1511692,muzzle:12031087,tuft:4995884,ear:11438175};function cm(e,t,n,r,i=sm.main){return{kind:`ellipsoid`,c:e,r:t,bone:n,k:r,color:i}}function lm(e,t,n,r,i,a,o=sm.main){return{kind:`capsule`,a:e,b:t,ra:n,rb:r,bone:i,k:a,color:o}}function um(){let e=[];for(let t of[1,-1]){let n=t>0?Z.FL:Z.FR,r=nm*t;e.push(lm([r,1.42,.56],[r,1.06,.42],.14,.1,n,.1),cm([r*1.08,1.04,.4],[.06,.065,.07],n+1,.03,sm.callus),lm([r,1.06,.42],[r,.6,.52],.075,.058,n+1,.035,sm.leg),cm([r,.6,.535],[.06,.07,.068],n+2,.025,sm.callus),lm([r,.6,.52],[r,.15,.53],.047,.042,n+2,.025,sm.leg),cm([r,.15,.53],[.05,.055,.055],n+3,.02,sm.leg),lm([r,.15,.53],[r,.07,.6],.048,.05,n+3,.02,sm.leg),cm([r,.055,.6],[.1,.055,.14],n+3,.03,sm.pad));let i=t>0?Z.HL:Z.HR,a=rm*t;e.push(lm([a,1.38,-.7],[a,.94,-.5],.17,.1,i,.12),lm([a,.94,-.5],[a,.56,-.8],.085,.06,i+1,.035,sm.leg),cm([a,.56,-.81],[.055,.06,.065],i+2,.025,sm.leg),lm([a,.56,-.8],[a,.15,-.74],.047,.042,i+2,.025,sm.leg),cm([a,.15,-.735],[.05,.055,.055],i+3,.02,sm.leg),lm([a,.15,-.74],[a,.07,-.67],.047,.048,i+3,.02,sm.leg),cm([a,.055,-.67],[.095,.055,.13],i+3,.03,sm.pad))}return e}var dm=[cm([0,1.42,-.05],[.37,.39,.88],Z.body,0),cm([0,1.24,-.06],[.33,.3,.62],Z.body,.12,sm.belly),cm([0,1.47,-.6],[.31,.34,.4],Z.hips,.12),cm([0,1.33,.48],[.29,.42,.4],Z.chest,.12),cm([0,.98,.5],[.12,.08,.14],Z.chest,.08,sm.callus),cm([0,1.83,-.12],[.27,.37,.48],Z.body,.2,sm.back),lm([0,1.56,.74],[0,1.4,1.06],.23,.165,Z.neck0,.09),cm([0,1.32,.95],[.12,.17,.2],Z.neck0,.08),lm([0,1.4,1.06],[0,1.5,1.38],.165,.13,Z.neck1,.06),lm([0,1.5,1.38],[0,1.86,1.6],.13,.112,Z.neck2,.05),lm([0,1.86,1.6],[0,2.1,1.68],.112,.105,Z.neck3,.05),cm([0,2.17,1.75],[.13,.13,.14],Z.head,.04),cm([0,2.11,1.86],[.115,.125,.22],Z.head,.04),lm([0,2.07,1.97],[0,2.01,2.22],.085,.072,Z.head,.03,sm.muzzle),cm([0,1.99,2.24],[.075,.05,.065],Z.head,.02,sm.muzzle),lm([0,1.97,1.94],[0,1.945,2.18],.055,.048,Z.jaw,.02,sm.muzzle),lm([.075,2.24,1.73],[.11,2.31,1.69],.03,.017,Z.head,.015,sm.ear),lm([-.075,2.24,1.73],[-.11,2.31,1.69],.03,.017,Z.head,.015,sm.ear),cm([.105,2.18,1.87],[.022,.02,.024],Z.head,.006,sm.eye),cm([-.105,2.18,1.87],[.022,.02,.024],Z.head,.006,sm.eye),lm([0,1.46,-.95],[0,1.18,-1],.045,.03,Z.tail0,.04),lm([0,1.18,-1],[0,.94,-1],.03,.024,Z.tail1,.02),cm([0,.9,-1],[.04,.09,.04],Z.tail1,.02,sm.tuft),...um()];function fm(e,t,n,r){if(e.kind===`ellipsoid`){let[i,a,o]=e.c,[s,c,l]=e.r,u=(t-i)/s,d=(n-a)/c,f=(r-o)/l,p=Math.sqrt(u*u+d*d+f*f),m=u/s,h=d/c,g=f/l,_=Math.sqrt(m*m+h*h+g*g);return _>1e-9?p*(p-1)/_:-Math.min(s,c,l)}let[i,a,o]=e.a,s=e.b[0]-i,c=e.b[1]-a,l=e.b[2]-o,u=t-i,d=n-a,f=r-o,p=s*s+c*c+l*l,m=p>0?(u*s+d*c+f*l)/p:0;m=m<0?0:m>1?1:m;let h=u-s*m,g=d-c*m,_=f-l*m;return Math.sqrt(h*h+g*g+_*_)-(e.ra+(e.rb-e.ra)*m)}function pm(e,t,n){if(n<=0)return Math.min(e,t);let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25}var mm=dm.map(e=>e.kind===`ellipsoid`?{cx:e.c[0],cy:e.c[1],cz:e.c[2],r:Math.max(...e.r)}:{cx:(e.a[0]+e.b[0])/2,cy:(e.a[1]+e.b[1])/2,cz:(e.a[2]+e.b[2])/2,r:Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1],e.b[2]-e.a[2])/2+Math.max(e.ra,e.rb)}),hm=Math.max(...dm.map(e=>e.k));function gm(e,t,n){let r=1e9;for(let i=0;i<dm.length;i++){let a=mm[i];Math.hypot(e-a.cx,t-a.cy,n-a.cz)-a.r>r+hm||(r=pm(r,fm(dm[i],e,t,n),dm[i].k))}return r}var _m={min:[-.42,-.04,-1.14],max:[.42,2.42,2.38]},vm=new H;function ym(e){let t=_m.min,n=_m.max,r=em({min:t,size:[Math.ceil((n[0]-t[0])/e)+1,Math.ceil((n[1]-t[1])/e)+1,Math.ceil((n[2]-t[2])/e)+1],cell:e},gm),i=r.positions,a=i.length/3,o=new Float32Array(a*3),s=new Float32Array(a*3),c=new Uint16Array(a*4),l=new Float32Array(a*4),u=e*.5,d=new Float32Array(im.length),f=dm.map(e=>new H().setHex(e.color)),p=new H().setHex(11108951);for(let e=0;e<a;e++){let t=i[e*3],n=i[e*3+1],r=i[e*3+2],a=gm(t+u,n,r)-gm(t-u,n,r),m=gm(t,n+u,r)-gm(t,n-u,r),h=gm(t,n,r+u)-gm(t,n,r-u),g=Math.hypot(a,m,h)||1;o[e*3]=a/g,o[e*3+1]=m/g,o[e*3+2]=h/g,d.fill(0);let _=0,v=0,y=0,b=0;for(let e=0;e<dm.length;e++){let i=fm(dm[e],t,n,r),a=i<=0?1:Math.exp(-i/.028);if(a<1e-5)continue;d[dm[e].bone]+=a;let o=i<=0?1:Math.exp(-i/.012),s=f[e];_+=s.r*o,v+=s.g*o,y+=s.b*o,b+=o}let x=[];for(let e=0;e<4;e++){let e=-1,t=0;for(let n=0;n<d.length;n++)d[n]>t&&!x.includes(n)&&(t=d[n],e=n);if(e<0)break;x.push(e)}let S=0;for(let e of x)S+=d[e];for(let t=0;t<4;t++)c[e*4+t]=x[t]??0,l[e*4+t]=x[t]!==void 0&&S>0?d[x[t]]/S:+(t===0);b>0?vm.setRGB(_/b,v/b,y/b):vm.setHex(13214324);let C=o[e*3+1];C>.2&&n>1.5&&vm.lerp(p,Math.min(1,(C-.2)*.9)*.5);let w=.94+.06*Math.sin(t*37+r*23)*Math.sin(n*29);s[e*3]=vm.r*w,s[e*3+1]=vm.g*w,s[e*3+2]=vm.b*w}let m=new Vr;return m.setAttribute(`position`,new U(i,3)),m.setAttribute(`normal`,new U(o,3)),m.setAttribute(`color`,new U(s,3)),m.setAttribute(`skinIndex`,new Dr(c,4)),m.setAttribute(`skinWeight`,new U(l,4)),m.setIndex(new U(r.indices,1)),m.computeBoundingSphere(),m.computeBoundingBox(),{geometry:m,vertexCount:a,triangleCount:r.indices.length/3}}function bm(){let e=im.map(e=>{let t=new wi;return t.name=e.name,t});return im.forEach((t,n)=>{if(t.parent>=0){let r=im[t.parent].pos;e[n].position.set(t.pos[0]-r[0],t.pos[1]-r[1],t.pos[2]-r[2]),e[t.parent].add(e[n])}else e[n].position.set(t.pos[0],t.pos[1],t.pos[2])}),e[0].updateMatrixWorld(!0),{bones:e,skeleton:new Oi(e)}}var xm={stand:[0,0,0,0,0],drink:[.096,.702,.702,.045,-1.039],graze:[.585,.564,.25,-.174,-.391],rest:[.828,-.223,.03,-.237,.088]},Sm=1.05,Cm=.62,wm=[[.2,-.09,.16],[-.2,-.09,.16],[.24,-.08,-.4],[-.24,-.08,-.4]],Tm=[[0,-.12,-1],[0,-.12,-1],[0,-.08,1],[0,-.08,1]],Em=new z,Dm=new z(1,0,0),Om=class{constructor(e,t){K(this,`feet`,[new z,new z,new z,new z]),K(this,`onFootfall`,null),K(this,`bones`,void 0),K(this,`group`,void 0),K(this,`legs`,[]),K(this,`lastPair`,1),K(this,`bodyRoll`,0),K(this,`bob`,0),K(this,`lookYaw`,0),K(this,`groupInv`,new V),K(this,`qBody`,new Ht),K(this,`qTmp`,new Ht),K(this,`qA`,new Ht),K(this,`qB`,new Ht),K(this,`qC`,new Ht),K(this,`qD`,new Ht),K(this,`euler`,new xn),K(this,`pBody`,new z),K(this,`pParent`,new z),K(this,`A`,new z),K(this,`Bp`,new z),K(this,`C`,new z),K(this,`D`,new z),K(this,`F`,new z),K(this,`u`,new z),K(this,`dir`,new z),K(this,`perp`,new z),K(this,`pole`,new z),K(this,`fwd`,new z),K(this,`couch`,new z),K(this,`couchU`,new z),K(this,`identity`,new Ht),K(this,`homesBuf`,[new z,new z,new z,new z]),this.bones=e,this.group=t;let n=e=>new z(...im[e].pos);for(let e of tm){let t=n(e),r=n(e+1),i=n(e+2),a=n(e+3);this.legs.push({start:e,front:e===Z.FL||e===Z.FR,plant:new z,from:new z,t:0,stepping:!1,L1:t.distanceTo(r),L2:r.distanceTo(i),L3:i.distanceTo(a),r0:r.clone().sub(t).normalize(),r1:i.clone().sub(r).normalize(),r2:a.clone().sub(i).normalize()})}}reset(e){this.group.updateMatrixWorld(!0);for(let t=0;t<4;t++){let n=this.legs[t];n.plant.set(am[t][0],0,am[t][2]).applyMatrix4(this.group.matrixWorld),n.plant.y=e(n.plant.x,n.plant.z),n.stepping=!1,n.t=0,this.feet[t].copy(n.plant)}this.bodyRoll=0,this.bob=0}update(e,t){let{dt:n,time:r}=e,i=Xu(e.fall),a=q(0,.45,i),o=q(.35,.8,i),s=q(.75,1,i);this.group.updateMatrixWorld(!0),this.groupInv.copy(this.group.matrixWorld).invert();let c=i>.02?0:Math.max(0,e.speed),l=Yu(.62-.15*c,.36,.62),u=c*l*.8,d=Math.max(.06,c*l*1.4),f=this.group.rotation.y;this.fwd.set(Math.sin(f),0,Math.cos(f));let p=this.homesWorld(t,u),m=e=>this.legs[e].stepping||this.legs[e+2].stepping,h=e=>Math.min(this.legs[e].stepping?this.legs[e].t:1,this.legs[e+2].stepping?this.legs[e+2].t:1)>.6,g=e=>Math.max(this.legs[e].plant.distanceTo(p[e]),this.legs[e+2].plant.distanceTo(p[e+2])),_=e=>!m(e)&&(!m(1-e)||h(1-e)&&g(e)>d*1.3);if(i<=.02&&(_(0)||_(1))){let e=-1,t=d;for(let n of[1-this.lastPair,this.lastPair]){if(!_(n))continue;let r=g(n);r>t+(n===this.lastPair?.04:0)&&(t=r,e=n)}if(e>=0){for(let t of[e,e+2]){let e=this.legs[t];e.stepping=!0,e.t=0,e.from.copy(e.plant)}this.lastPair=e}}let v=0,y=0;for(let e=0;e<4;e++){let t=this.legs[e],r=this.feet[e];if(t.stepping){t.t=Math.min(1,t.t+n/l);let i=t.t*t.t*(3-2*t.t),a=p[e];r.lerpVectors(t.from,a,i);let o=(t.front?.16:.12)+.05*Math.min(1,c);r.y+=Math.sin(Math.PI*t.t)*o,t.t>=1&&(t.stepping=!1,t.plant.copy(a),r.copy(a),this.onFootfall?.(e,r)),v=Math.max(v,Math.sin(Math.PI*t.t)),y=e%2==0?1:-1}else r.copy(t.plant)}let b=q(.05,.6,c),x=e.reducedMotion?.4:1;this.bodyRoll=$u(this.bodyRoll,y*v*.04*b*x,10,n),this.bob=$u(this.bob,-v*.022*b,12,n);let S=Math.sin(r*1.4)*.004,C=a*.32+o*.5800000000000001+b*.035*(1-a),w=-.2*a*(1-o)+.02*o;this.pBody.set(0,im[Z.body].pos[1]+this.bob+S-C,0),this.euler.set(w,0,this.bodyRoll+s*.1,`XYZ`),this.qBody.setFromEuler(this.euler);let T=this.bones[Z.body];T.position.copy(this.pBody),T.quaternion.copy(this.qBody),this.bones[Z.hips].quaternion.identity(),this.bones[Z.chest].quaternion.identity();for(let e=0;e<4;e++){let t=this.legs[e],n=t.start,r=im[n].parent;this.pParent.set(...im[r].pos).sub(Em.set(...im[Z.body].pos)).applyQuaternion(this.qBody).add(this.pBody),this.A.set(...im[n].pos).sub(Em.set(...im[r].pos)).applyQuaternion(this.qBody).add(this.pParent);let i=t.front?o:a;this.F.copy(this.feet[e]).applyMatrix4(this.groupInv),this.couch.set(...wm[e]),this.F.lerp(this.couch,i),this.D.set(this.F.x-om[0],this.F.y-om[1],this.F.z-om[2]);let s=Yu((this.F.z-am[e][2])*.3,-.14,.14)*(1-i);Em.set(0,0,s).applyQuaternion(this.qBody),this.A.add(Em),this.bones[n].position.set(im[n].pos[0]-im[r].pos[0],im[n].pos[1]-im[r].pos[1],im[n].pos[2]-im[r].pos[2]+s);let c=t.stepping?Math.sin(Math.PI*t.t):0,l=c*(t.front?Sm:Cm);this.dir.copy(this.D).sub(this.A).normalize(),this.u.set(0,-1,t.front?.04:0).lerp(this.dir,.6).normalize(),this.qTmp.setFromAxisAngle(Dm,l),this.u.applyQuaternion(this.qTmp),this.couchU.set(...Tm[e]).normalize(),this.u.lerp(this.couchU,i).normalize(),this.C.copy(this.D).addScaledVector(this.u,-t.L3),this.pole.set(0,-.15,t.front?-1:1),this.dir.copy(this.C).sub(this.A);let u=this.dir.length();this.dir.divideScalar(u||1),u=Yu(u,Math.abs(t.L1-t.L2)+.001,t.L1+t.L2-.001);let d=Yu((t.L1*t.L1+u*u-t.L2*t.L2)/(2*t.L1*u),-1,1),f=t.L1*Math.sqrt(1-d*d);this.perp.copy(this.pole).addScaledVector(this.dir,-this.pole.dot(this.dir)),this.perp.lengthSq()<1e-6&&this.perp.set(0,0,t.front?-1:1),this.perp.normalize(),this.Bp.copy(this.A).addScaledVector(this.dir,t.L1*d).addScaledVector(this.perp,f),this.C.copy(this.A).addScaledVector(this.dir,u),this.qA.setFromUnitVectors(t.r0,Em.copy(this.Bp).sub(this.A).normalize()),this.qB.setFromUnitVectors(t.r1,Em.copy(this.C).sub(this.Bp).normalize()),this.qC.setFromUnitVectors(t.r2,this.u),this.qD.copy(this.identity).slerp(this.qC,Math.max(c,i)),this.setLocal(n,this.qBody,this.qA),this.setLocal(n+1,this.qA,this.qB),this.setLocal(n+2,this.qB,this.qC),this.setLocal(n+3,this.qC,this.qD)}let E=Xu(e.drink)*(1-s),D=Xu(e.graze)*(1-E)*(1-s),ee=(e.reducedMotion?.3:1)*v*.05*b,te=E>.9?Math.sin(r*2.6)*.035:0,O=md.noise(r*.08,3.3)*.5*(1-b)*(1-E)*(1-D);this.lookYaw=$u(this.lookYaw,Yu(e.look+O,-1,1)*(1-s)*(1-(e.steady??0)),2.5,n);for(let e=0;e<5;e++){let t=xm.stand[e];t+=(xm.drink[e]-t)*E,t+=(xm.graze[e]-t)*D,t+=(xm.rest[e]-t)*s,e===0&&(t+=ee-w*(1-s)*.8),e===3&&(t+=te),e===4&&(t+=D>.8?Math.sin(r*1.9)*.05:0);let n=this.bones[Z.neck0+e];this.euler.set(t,e<4?this.lookYaw*.22:this.lookYaw*.12,0,`YXZ`),n.quaternion.setFromEuler(this.euler)}let k=(1-b)*(1-E)*(1-s)*(e.reducedMotion?.5:1);this.euler.set(Math.max(0,Math.sin(r*4.2))*.07*k,0,0),this.bones[Z.jaw].quaternion.setFromEuler(this.euler);let ne=Math.sin(r*1.3)*.12+Math.sin(r*3.7)*.05*q(.6,1,Math.sin(r*.31));this.euler.set(.08+b*.1,0,ne*(1-s*.8)),this.bones[Z.tail0].quaternion.setFromEuler(this.euler),this.euler.set(.05,0,ne*.6),this.bones[Z.tail1].quaternion.setFromEuler(this.euler)}homesWorld(e,t){for(let n=0;n<4;n++){let r=this.homesBuf[n].set(am[n][0],0,am[n][2]).applyMatrix4(this.group.matrixWorld);r.addScaledVector(this.fwd,t),r.y=e(r.x,r.z)}return this.homesBuf}setLocal(e,t,n){this.qTmp.copy(t).invert().multiply(n),this.bones[e].quaternion.copy(this.qTmp)}},km=class{constructor(e){K(this,`object`,new zn),K(this,`interactables`,void 0),K(this,`rig`,void 0),K(this,`mesh`,void 0),K(this,`vertexCount`,void 0),K(this,`triangleCount`,void 0),K(this,`onFootfall`,null),K(this,`bones`,void 0),K(this,`material`,void 0),K(this,`proxy`,void 0),K(this,`proxyMat`,new $r({visible:!1})),K(this,`uFade`,{value:1}),K(this,`toCam`,new z),K(this,`placed`,!1),this.object.name=`she-camel`,this.object.rotation.order=`YXZ`;let t=ym(e.quality.camelCell);this.vertexCount=t.vertexCount,this.triangleCount=t.triangleCount;let{bones:n,skeleton:r}=bm();this.bones=n;let i=e.uniforms;this.material=new ya({vertexColors:!0,roughness:.86,metalness:0}),this.material.customProgramCacheKey=()=>`th-camel`,this.material.onBeforeCompile=e=>{e.uniforms.uFade=this.uFade,e.uniforms.uFlash=i.uFlash,e.uniforms.uDust=i.uDust,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vCamelRest;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vCamelRest = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vCamelRest;
uniform float uFade;
uniform float uFlash;
float th_h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float th_n3(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = th_h2(i.xy + i.z * 17.0); float b = th_h2(i.xy + vec2(1.0, 0.0) + i.z * 17.0);
  float c = th_h2(i.xy + vec2(0.0, 1.0) + i.z * 17.0); float d = th_h2(i.xy + vec2(1.0, 1.0) + i.z * 17.0);
  float e = th_h2(i.xy + (i.z + 1.0) * 17.0); float g = th_h2(i.xy + vec2(1.0, 0.0) + (i.z + 1.0) * 17.0);
  float k = th_h2(i.xy + vec2(0.0, 1.0) + (i.z + 1.0) * 17.0); float l = th_h2(i.xy + vec2(1.0, 1.0) + (i.z + 1.0) * 17.0);
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}`).replace(`#include <clipping_planes_fragment>`,`#include <clipping_planes_fragment>
if (uFade < 0.999 && th_h2(floor(gl_FragCoord.xy)) > uFade) discard;`).replace(`#include <color_fragment>`,`#include <color_fragment>
{
  // Coarse hair: fine streaks along the body, a little shaggier on the hump and neck.
  float fur = th_n3(vCamelRest * vec3(55.0, 16.0, 55.0)) * 0.6 + th_n3(vCamelRest * 140.0) * 0.4;
  diffuseColor.rgb *= 0.9 + 0.16 * fur;
}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
{
  // Soft sheen of light catching the hair at grazing angles.
  float rim = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * rim * 0.12 + diffuseColor.rgb * uFlash * 0.9;
}`)},this.mesh=new Ci(t.geometry,this.material),this.mesh.name=`she-camel-mesh`,this.mesh.add(n[0]),this.mesh.updateMatrixWorld(!0),this.mesh.bind(r),this.mesh.castShadow=e.quality.shadows,this.mesh.receiveShadow=e.quality.shadows,this.mesh.frustumCulled=!1,this.object.add(this.mesh),this.proxy=new di(new $i(1.1,2.4,3.4),this.proxyMat),this.proxy.position.set(0,1.2,.45),this.object.add(this.proxy),this.rig=new Om(n,this.object),this.rig.onFootfall=(e,t)=>this.onFootfall?.(e,t),this.interactables=[{id:`she-camel`,targets:[this.proxy],maxDistance:140,isAvailable:e=>e.camel>.5&&e.camelFall<.3,anchor:(e,t)=>t.camel<.5||t.camelFall>.3?!1:(e.set(0,3,.2).applyMatrix4(this.object.matrixWorld),!0)}]}update(e){let t=e.env,n=e.camel,r=Yu(t.camel,0,1);if(this.object.visible=r>.01,this.uFade.value=r,this.mesh.castShadow=e.quality.shadows&&r>.5,!this.object.visible){this.placed=!1;return}let i=n.yaw,a=Math.sin(i),o=Math.cos(i),s=n.position.x,c=n.position.z,l=X(s+a*.6,c+o*.6),u=X(s-a*.67,c-o*.67),d=!this.placed||this.object.position.distanceToSquared(n.position)>9;this.object.position.set(s,(l+u)/2,c),this.object.rotation.set(-Math.atan2(l-u,1.27),i,0),this.object.updateMatrixWorld(!0),d&&this.rig.reset(X),this.placed=!0,this.toCam.copy(e.camera.position).sub(this.object.position);let f=Math.hypot(this.toCam.x,this.toCam.z),p=0;if(f<14&&f>1.5){let e=ed(Math.atan2(this.toCam.x,this.toCam.z)-i);Math.abs(e)<2.1&&(p=Yu(e,-1,1)*(1-Math.max(t.camelDrink,t.camelGraze)))}let m=1-q(.2,1,n.behind??0);this.rig.update({dt:e.dt,time:e.time,speed:Math.abs(n.speed),drink:t.camelDrink*m,graze:t.camelGraze*m,fall:t.camelFall,look:p,steady:1-q(2.9,3.8,f),reducedMotion:e.reducedMotion},X)}boneWorld(e,t){return this.bones[e].getWorldPosition(t)}dispose(){this.mesh.geometry.dispose(),this.mesh.skeleton.dispose(),this.material.dispose(),this.proxy.geometry.dispose(),this.proxyMat.dispose(),this.object.clear()}};function Am(e,t,n,r){let i=Math.hypot(t[0]-e[0],t[1]-e[1]),a=Math.max(1,Math.ceil(i/Math.min(.25,r*.7)));for(let i=1;i<=a;i++)if(n(e[0]+(t[0]-e[0])*i/a,e[1]+(t[1]-e[1])*i/a,r))return!1;return!0}function jm(e,t,n,r,{cell:i,pad:a}){if(n(...t,r))return null;let o=Math.min(e[0],t[0])-a,s=Math.min(e[1],t[1])-a,c=Math.ceil((Math.abs(e[0]-t[0])+2*a)/i)+1,l=Math.ceil((Math.abs(e[1]-t[1])+2*a)/i)+1,u=e=>[o+e%c*i,s+Math.floor(e/c)*i],d=new Uint8Array(c*l),f=e=>(d[e]||(d[e]=n(...u(e),r)?2:1))===1,p=([e,t],a)=>{let[d,p]=[Math.round((e-o)/i),Math.round((t-s)/i)],m=-1,h=1/0;for(let i=Math.max(0,p-2);i<=Math.min(l-1,p+2);i++)for(let o=Math.max(0,d-2);o<=Math.min(c-1,d+2);o++){let s=i*c+o,[l,d]=u(s),p=Math.hypot(l-e,d-t);p<h&&f(s)&&(!a||Am([e,t],[l,d],n,r))&&([h,m]=[p,s])}return m},m=n(...e,r)?p(e,!1):p(e,!0),h=p(t,!0);if(m<0||h<0)return null;let g=new Float32Array(c*l).fill(1/0),_=new Int32Array(c*l).fill(-1),v=new Uint8Array(c*l),[y,b]=[h%c,Math.floor(h/c)],x=e=>{let[t,n]=[Math.abs(e%c-y),Math.abs(Math.floor(e/c)-b)];return Math.max(t,n)+.414*Math.min(t,n)},S=[],C=(e,t)=>{let n=S.push([e,t])-1;for(;n>0;){let e=n-1>>1;if(S[e][0]<=S[n][0])break;[S[e],S[n]]=[S[n],S[e]],n=e}},w=()=>{let e=S[0][1],t=S.pop();if(S.length){S[0]=t;for(let e=0;;){let t=2*e+1;if(t>=S.length||(t+1<S.length&&S[t+1][0]<S[t][0]&&t++,S[e][0]<=S[t][0]))break;[S[t],S[e]]=[S[e],S[t]],e=t}}return e};for(g[m]=0,C(x(m),m);S.length;){let e=w();if(v[e])continue;if(e===h)break;v[e]=1;let[t,n]=[e%c,Math.floor(e/c)];for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){if(!i&&!r||t+i<0||t+i>=c||n+r<0||n+r>=l)continue;let a=e+i+r*c;if(v[a]||!f(a)||i&&r&&(!f(e+i)||!f(e+r*c)))continue;let o=g[e]+(i&&r?1.414:1);o>=g[a]||(g[a]=o,_[a]=e,C(o+x(a),a))}}if(_[h]<0&&h!==m)return null;let T=[t];for(let e=h;e>=0;e=_[e])T.push(u(e));T.push(e),T.reverse();let E=[];for(let e=0;e<T.length-1;){let t=Math.min(T.length-1,e+40);for(;t>e+1&&!Am(T[e],T[t],n,r);)t--;E.push(T[t]),e=t}return E}function Mm(e,t,n,r){return{tx:0,tz:0,face:0,x:0,z:0,yaw:0,shape:e,askew:0,tall:t,pace:n,turn:r,here:!1,fade:0,lost:!1,fixed:!1,led:!1,walk:0,stuck:0,vx:0,vz:0,wx:0,wz:0,open:!1,px:0,pz:0,ux:0,uz:0,ox:0,oz:0,hand:0,aside:0,going:!1,first:0,way:[],best:1/0,idle:0,wait:0}}var Nm=2,Pm=8192,Fm=.026,Im=[.4,.8,1.2,1.6,2.1,2.7],Lm=3,Rm=.3,zm=.6,Bm=.02,Vm=40,Hm=.3,Um=(e,t)=>((Math.imul(e,73856093)^Math.imul(t,19349663))>>>0)%Pm,Wm=class{constructor(e,t=()=>0){K(this,`solids`,void 0),K(this,`ground`,void 0),K(this,`members`,[]),K(this,`visitor`,{x:0,z:0,r:.36,here:!1}),K(this,`cx`,new Float64Array(1)),K(this,`cz`,new Float64Array(1)),K(this,`cr`,new Float64Array(1)),K(this,`own`,new Int32Array(1)),K(this,`next`,new Int32Array(1)),K(this,`head`,new Int32Array(Pm).fill(-1)),K(this,`n`,0),K(this,`widest`,.5),K(this,`settling`,!1),K(this,`tick`,0),K(this,`tight`,new Float64Array(1)),K(this,`around`,[]),K(this,`spot`,{x:0,z:0}),this.solids=e,this.ground=t}add(e,t=6){this.members.push(...e);let n=this.members.length*t+1;this.cx=new Float64Array(n),this.cz=new Float64Array(n),this.cr=new Float64Array(n),this.own=new Int32Array(n),this.tight=new Float64Array(n),this.next=new Int32Array(n),this.head.fill(-1),this.n=0}send(e,t,n,r,i,a,o){let s=Math.hypot(t-e.tx,n-e.tz);if(e.tx=t,e.tz=n,e.face=r,o){e.lost=!1,e.fade=i,e.here=i>.02;return}e.here&&Math.hypot(t-e.x,n-e.z)>Vm&&(e.lost=!0),e.lost&&!e.here&&s<e.pace*a*1.2&&(e.lost=!1);let c=e.lost?0:i;e.fade+=(c-e.fade)*Math.min(1,a*(e.lost?6:2)),e.here=c>.02||e.fade>.03,e.here||(e.fade=0)}arrived(e){return e.walk>.4||Math.hypot(e.ux,e.uz)>.3?!1:Math.hypot(e.tx-e.x,e.tz-e.z)<.45&&Math.cos(e.face-e.yaw)>.98}place(e){e.x=e.px=e.tx,e.z=e.pz=e.tz,e.yaw=e.face,e.walk=e.vx=e.vz=e.wx=e.wz=e.ux=e.uz=e.stuck=0,e.going=e.open=!1,e.idle=e.wait=0,e.best=1/0,e.way.length=0}lay(){this.head.fill(-1),this.n=0;for(let e=0;e<this.members.length;e++){let t=this.members[e];if(!t.here)continue;t.first=this.n;let n=Math.sin(t.yaw+t.askew),r=Math.cos(t.yaw+t.askew),{shape:i}=t;for(let a=0;a<i.length;a++)this.enter(t.x+n*i[a][0],t.z+r*i[a][0],i[a][1],e)}this.visitor.here&&this.enter(this.visitor.x,this.visitor.z,this.visitor.r,-1)}enter(e,t,n,r){let i=this.n++;this.cx[i]=e,this.cz[i]=t,this.cr[i]=n,this.own[i]=r,n>this.widest&&(this.widest=n);let a=Um(Math.floor(e/Nm),Math.floor(t/Nm));this.next[i]=this.head[a],this.head[a]=i}near(e,t,n,r){let i=Math.floor((e+n)/Nm),a=Math.floor((t+n)/Nm);for(let o=Math.floor((e-n)/Nm);o<=i;o++)for(let e=Math.floor((t-n)/Nm);e<=a;e++)for(let t=this.head[Um(o,e)];t>=0;t=this.next[t])r(t)}depth(e,t,n){let r=0;return this.near(e,t,n+this.widest+.3,i=>{if(this.own[i]<0)return;let a=this.cr[i]+n-Math.hypot(this.cx[i]-e,this.cz[i]-t);a>r&&(r=a)}),r}touches(e,t,n,r){if(t-r-this.ground(e,n)>4)return!1;let i=!1;return this.near(e,n,r+this.widest+.3,a=>{if(i||this.own[a]<0)return;let o=this.members[this.own[a]];Math.hypot(this.cx[a]-e,this.cz[a]-n)<this.cr[a]+r&&t-r<this.ground(o.x,o.z)+o.tall&&(i=!0)}),i}update(e){for(let t of this.members){let[n,r]=[t.tx-t.px,t.tz-t.pz],i=e>0&&Math.hypot(n,r)<2*t.pace*e?1/e:0;t.ux=n*i,t.uz=r*i,t.best+=Math.hypot(n,r),t.px=t.tx,t.pz=t.tz}e>0&&this.seek(e);let t=Math.max(1,Math.ceil(e/Fm));for(let n=0;n<t;n++)this.step(e/t);this.lay()}seek(e){let t=!1;for(let n of this.members){if(!n.here||n.fixed)continue;if(n.wait=Math.hypot(n.ux,n.uz)>.3?0:n.wait-e,!n.going){n.idle=0,n.best=1/0,n.way.length=0;continue}let[r,i]=n.way[0]??[n.tx,n.tz],a=Math.hypot(r-n.x,i-n.z);if(n.way.length&&a<.6){n.way.shift(),n.best=1/0;continue}if(a<n.best-.15){n.best=a,n.idle=0;continue}if(n.idle+=e,n.idle<1.2||t)continue;t=!0;let o=n.way.length>0;n.way.length=0,n.idle=0,n.best=1/0,!o&&this.solids&&(n.way=this.round(n)),n.way.length||(n.wait=3+n.first%5*.4)}}round(e){let{solids:t}=this,n=Math.hypot(e.tx-e.x,e.tz-e.z);for(let r of e.shape.length>1?[1,.55]:[.42])for(let i=Math.min(1,30/n);i>.3;i-=.15){let n=jm([e.x,e.z],[e.x+(e.tx-e.x)*i,e.z+(e.tz-e.z)*i],(e,n,r)=>t.hit(e,n,r),r,{cell:.6,pad:8});if(n)return n}return[]}step(e){this.lay(),this.tick++;let{members:t}=this,n=this.visitor.here;for(let r=0;r<t.length;r++){let i=t[r];if(!i.here){this.place(i);continue}i.ox=i.x,i.oz=i.z;let a=Math.hypot(i.tx-i.x,i.tz-i.z),o=Math.hypot(i.ux,i.uz),s=i.going;if(i.going=!i.fixed&&e>0&&i.wait<=0&&(s?a>.04||o>.05:a>Hm),!i.going){i.led||(i.vx=i.vz=0),i.open=!1;continue}(!s||(r+this.tick)%Lm===0)&&this.steer(i,e,a,o);let c=Math.min(1,e*9);i.vx+=(i.wx-i.vx)*c,i.vz+=(i.wz-i.vz)*c,n=!0}if(this.face(e),!n)return;for(let n of t)n.going&&this.shift(n,n.vx*e,n.vz*e);let r=this.part(8);if(e>0){for(let n of t)if(!(!n.here||n.x===n.ox&&n.z===n.oz)){if(!n.open&&this.walled(n,n.x,n.z,n.yaw)){if(!this.walled(n,n.ox,n.oz,n.yaw))this.shift(n,n.ox-n.x,n.oz-n.z);else for(let e=0;e<6&&this.free(n);e++);}else r>.03&&n.shape.length>1&&this.squeezes(n)&&this.shift(n,n.ox-n.x,n.oz-n.z);n.vx=(n.x-n.ox)/e,n.vz=(n.z-n.oz)/e,n.stuck=n.going&&Math.hypot(n.wx,n.wz)>.3&&Math.hypot(n.vx,n.vz)<.2?n.stuck+e:Math.max(0,n.stuck-e*2)}}}face(e){for(let t of this.members){if(!t.here)continue;let n=t.going?Math.hypot(t.vx,t.vz):0;if(t.walk+=(n-t.walk)*Math.min(1,e*4),t.fixed)continue;let r=(t.walk>.6&&n>.3?Math.atan2(t.vx,t.vz):t.face)-t.yaw;if(Math.abs(r)<.001)continue;let i=t.yaw+Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,e*t.turn);if(t.shape.length>1&&!t.open&&this.walled(t,t.x,t.z,i)&&!this.walled(t,t.x,t.z,t.yaw))continue;t.yaw=i;let{shape:a,first:o}=t,s=Math.sin(i+t.askew),c=Math.cos(i+t.askew);for(let e=0;e<a.length;e++)this.cx[o+e]=t.x+s*a[e][0],this.cz[o+e]=t.z+c*a[e][0]}}squeezes(e){for(let t=e.first;t<e.first+e.shape.length;t++)if(this.tight[t]>.03)return!0;return!1}free(e){let t=!1;for(let n=e.first;n<e.first+e.shape.length;n++)this.spot.x=this.cx[n],this.spot.z=this.cz[n],this.solids.free(this.spot,this.cr[n])&&(this.shift(e,this.spot.x-this.cx[n],this.spot.z-this.cz[n]),t=!0);return t}walled(e,t,n,r){if(!this.solids)return!1;let i=Math.sin(r+e.askew),a=Math.cos(r+e.askew),{shape:o}=e;for(let e=0;e<o.length;e++)if(this.solids.hit(t+i*o[e][0],n+a*o[e][0],o[e][1]-.02))return!0;return!1}shift(e,t,n){e.x+=t,e.z+=n;for(let r=e.first;r<e.first+e.shape.length;r++)this.cx[r]+=t,this.cz[r]+=n}steer(e,t,n,r){let i=e.way.length>0,a=i?e.way[0][0]-e.x:e.tx+e.ux*.25-e.x,o=i?e.way[0][1]-e.z:e.tz+e.uz*.25-e.z,s=Math.atan2(a,o),c=Math.min(i?1+Math.hypot(a,o)*3:e.pace,e.pace,Math.hypot(a,o)/t,r+Math.min(n*2.5,Math.sqrt(n*5)));i&&(n=Math.hypot(a,o));let l=e.first,u=e.shape.length,{around:d}=this;d.length=0;let f=this.own[l];if(e.stuck<1.2){let t=1.2+c*.6+this.widest,n=Math.floor((e.x+t)/Nm),r=Math.floor((e.z-t)/Nm),i=Math.floor((e.z+t)/Nm);for(let a=Math.floor((e.x-t)/Nm);a<=n;a++)for(let e=r;e<=i;e++)for(let t=this.head[Um(a,e)];t>=0;t=this.next[t])this.own[t]!==f&&d.push(t)}let p=Math.min(n,.8+c*.45),m=!this.solids||!this.solids.hit(e.x,e.z,Math.max(p,Lm*Rm)+.5+e.shape[e.shape.length-1][0]);e.open=m,e.aside-=t*Lm,e.aside<=0&&(e.hand=0);let h=e.hand||1,[g,_]=[0,0];for(let t=-2;t<Im.length*2;t++){let r=t<0?0:e.hand?t<Im.length?Im[t]*h:-Im[t-Im.length]*h:Im[t>>1]*(t%2?-1:1),[i,a]=[Math.sin(s+r),Math.cos(s+r)],o=t===-2?c:t<0?c*.5:Math.min(e.pace,Math.max(c*.7,1));if((m||this.passable(e,i,a,t<0?p:Math.min(p,1.6)))&&this.roomy(l,u,i*o,a*o,n/Math.max(o,.1))){g=i*o,_=a*o,t>=0&&(e.hand=Math.sign(r),e.aside=.7);break}}e.wx=g,e.wz=_}passable(e,t,n,r){if(e.shape.length>1&&this.walled(e,e.x+t*.2,e.z+n*.2,e.yaw))return!1;let i=e.shape[0][1]+.05;r+=e.shape[e.shape.length-1][0];for(let a=Math.min(.3,r);;a=Math.min(r,a+.35)){if(this.solids.hit(e.x+t*a,e.z+n*a,i))return!1;if(a>=r)return!0}}roomy(e,t,n,r,i){let a=Math.min(zm,i);for(let i of this.around){let o=this.own[i],s=n-(o<0?0:this.members[o].vx),c=r-(o<0?0:this.members[o].vz),l=s*s+c*c;if(!(l<1e-4))for(let n=e;n<e+t;n++){let e=this.cx[n]-this.cx[i],t=this.cz[n]-this.cz[i],r=Math.max(0,Math.min(a,-(e*s+t*c)/l));if(r<=0)continue;let o=this.cr[n]+this.cr[i],u=o-Math.hypot(e+s*r,t+c*r);if(u>0&&u>o-Math.hypot(e,t)+.01)return!1}}return!0}part(e){let{cx:t,cz:n,cr:r,own:i,members:a}=this,o=0;for(let s=0;s<e;s++){o=0,this.tight.fill(0);for(let e=0;e<this.n;e++){let s=i[e],c=r[e]+this.widest+Rm,l=Math.floor((t[e]+c)/Nm),u=Math.floor((n[e]-c)/Nm),d=Math.floor((n[e]+c)/Nm);for(let f=Math.floor((t[e]-c)/Nm);f<=l;f++)for(let c=u;c<=d;c++)for(let l=this.head[Um(f,c)];l>=0;l=this.next[l]){if(l<=e||i[l]===s)continue;let c=t[e]-t[l],u=n[e]-n[l],d=r[e]+r[l]+Bm,f=c*c+u*u;if(f>=d*d)continue;let p=i[l],m=this.gives(s),h=this.gives(p);if(m+h===0)continue;let g=Math.sqrt(f),_=d-g;g>1e-4?(c/=g,u/=g):(c=Math.cos(e*2.4),u=Math.sin(e*2.4)),_>o&&(o=_),_>this.tight[e]&&(this.tight[e]=_),_>this.tight[l]&&(this.tight[l]=_);let v=_/(m+h);m&&this.shift(a[s],c*v*m,u*v*m),h&&this.shift(a[p],-c*v*h,-u*v*h)}}if(this.solids)for(let e of a)e.here&&!e.led&&!e.open&&(this.settling||!e.fixed)&&this.free(e);if(o<.004)break}return o}gives(e){if(e<0)return 0;let t=this.members[e];return t.led?0:this.settling?1:t.fixed?0:(t.going?1:.4)*(t.shape.length>1?.3:1)}settle(e=240){this.settling=!0;for(let e of this.members)this.place(e);let t=0;for(let n=0;n<e&&(this.lay(),t=this.part(4),!(t<.004));n+=4);return this.lay(),this.settling=!1,t}};function Gm(e,t){let n=new Wm(t);n.add(e.map(e=>Object.assign(Mm(e.shape,2,1,1),{tx:e.at[0],tz:e.at[1],face:e.yaw,askew:e.askew,here:!0}))),n.settle(1200),e.forEach((e,t)=>{e.at[0]=n.members[t].x,e.at[1]=n.members[t].z})}var Km=e=>new H().setHex(e),qm=new z(0,1,0);function Jm(e,t,n=0,r=0,i=0){e.getAttribute(`uv`)&&e.deleteAttribute(`uv`);let a=e.index?e.toNonIndexed():e;a!==e&&e.dispose();let o=a.getAttribute(`position`).count,s=new Float32Array(o*3),c=new Float32Array(o),l=new Float32Array(o*2);for(let e=0;e<o;e++)s[e*3]=t.r,s[e*3+1]=t.g,s[e*3+2]=t.b,c[e]=n,l[e*2]=r,l[e*2+1]=i;return a.setAttribute(`color`,new U(s,3)),a.setAttribute(`aLeg`,new U(c,1)),a.setAttribute(`aHip`,new U(l,2)),a}var Ym=class{constructor(){K(this,`parts`,[])}ellipsoid(e,t,n,r,i,a,o,s=14){let c=new ca(1,s,Math.max(6,Math.round(s*.7)));return c.scale(e,t,n),c.translate(r,i,a),this.parts.push(Jm(c,o)),this}segment(e,t,n,r,i,a=0,o=0,s=0){let c=new z(...e),l=new z(...t),u=l.clone().sub(c),d=new ta(r,n,u.length(),8,1,!1);return d.applyQuaternion(new Ht().setFromUnitVectors(qm,u.normalize())),d.translate((c.x+l.x)/2,(c.y+l.y)/2,(c.z+l.z)/2),this.parts.push(Jm(d,i,a,o,s)),this}cone(e,t,n,r){let i=new z(...e),a=new z(...t),o=a.clone().sub(i),s=new na(n,o.length(),7);return s.applyQuaternion(new Ht().setFromUnitVectors(qm,o.normalize())),s.translate((i.x+a.x)/2,(i.y+a.y)/2,(i.z+a.z)/2),this.parts.push(Jm(s,r)),this}legs(e,t,n,r,i,a,o,s){let c=[[1,-e,n],[2,e,n],[3,-e,r],[4,e,r]];for(let[e,n,r]of c)this.segment([n,.08,r],[n,t+.08,r],a,i,o,e,t,r),this.segment([n,0,r+.02],[n,.1,r+.02],a*1.15,a*1.05,s,e,t,r);return this}build(){let e=hp(this.parts);for(let e of this.parts)e.dispose();if(!e)throw Error(`animal geometry merge failed`);return e.computeBoundingSphere(),e}},Xm=Km(2761759),Zm=[{name:`goat`,stride:1.1,length:1.1,build(){let e=Km(6047286),t=Km(3878437);return new Ym().ellipsoid(.23,.28,.46,0,.74,0,e).legs(.13,.58,.3,-.3,.055,.04,e,Xm).segment([0,.82,.36],[0,1.02,.5],.09,.07,e).ellipsoid(.08,.1,.18,0,1.05,.62,e).cone([.04,1.14,.58],[.08,1.34,.42],.03,t).cone([-.04,1.14,.58],[-.08,1.34,.42],.03,t).cone([0,.96,.72],[0,.84,.74],.03,t).build()}},{name:`sheep`,stride:1,length:1.1,build(){let e=Km(14735817),t=Km(3814188);return new Ym().ellipsoid(.31,.33,.5,0,.7,0,e,12).legs(.15,.5,.3,-.3,.05,.04,t,Xm).ellipsoid(.1,.12,.18,0,.84,.56,t).ellipsoid(.12,.03,.05,0,.9,.5,t).build()}},{name:`donkey`,stride:1.6,length:1.7,build(){let e=Km(9143161),t=Km(13617339);return new Ym().ellipsoid(.28,.33,.62,0,.98,0,e).legs(.16,.84,.42,-.42,.075,.05,e,Xm).segment([0,1.07,.48],[0,1.42,.74],.13,.09,e).ellipsoid(.09,.12,.26,0,1.43,.94,e).ellipsoid(.07,.07,.07,0,1.36,1.15,t).segment([.05,1.52,.88],[.09,1.82,.84],.035,.02,e).segment([-.05,1.52,.88],[-.09,1.82,.84],.035,.02,e).segment([0,1.08,-.62],[0,.62,-.72],.03,.02,e).build()}}],Qm=`
  if (aLeg > 0.5) {
    // Diagonal pairs move together: front-left with back-right, front-right with back-left.
    float legPhase = (aLeg < 1.5 || aLeg > 3.5) ? 0.0 : 3.14159265;
    float swing = sin(aGait.x + legPhase) * aGait.y * 0.5;
    float dy = transformed.y - aHip.x;
    float dz = transformed.z - aHip.y;
    transformed.y = aHip.x + dy * cos(swing) - dz * sin(swing);
    transformed.z = aHip.y + dy * sin(swing) + dz * cos(swing);
  } else {
    transformed.y += abs(sin(aGait.x)) * aGait.y * 0.035;
  }
`,$m=[[.015,.315,.262,.1,.66],[.09,.318,.262,.1,.8],[.3,.292,.238,.088,.88],[.55,.266,.214,.07,.93],[.8,.236,.186,.05,.96],[.955,.21,.166,.03,.92],[.97,.212,.17,0,.55],[1.03,.212,.17,0,.58],[1.045,.218,.172,.03,.94],[1.18,.24,.178,.028,1],[1.3,.246,.168,.015,1.02],[1.385,.214,.142,0,1],[1.45,.12,.1,0,.8],[1.52,.06,.062,0,.62]],eh=[0,2,4,6,7,9,10,11,13],th=[.9,-.7,.2,.75,-1,.35,-.35,1,-.6,.5,-.9,.1,.8,-.8,.45,-.2,.95,-1,.25,.6,-.55,.7,-.4,-.75];function nh(e=!1){let t=[],n=[],r=[],i=(e,r,i,a)=>(t.push(e,r,i),n.push(a,a,a),t.length/3-1),a=(e,t)=>{for(let n=0;n+1<e.length;n++){let[i,a]=[e[n],e[n+1]],o=i.length;for(let e=0;e<(t?o:o-1);e++){let t=(e+1)%o;r.push(i[e],i[t],a[t],i[e],a[t],a[e])}}},o=(e,n,a,o)=>{let[s,c]=[0,0];for(let n of e)s+=t[n*3]/e.length,c+=t[n*3+2]/e.length;let l=i(s,n,c,a);e.forEach((t,n)=>{let i=e[(n+1)%e.length];o?r.push(t,i,l):r.push(i,t,l)})},s=e?10:24;if(a((e?eh.map(e=>$m[e]):$m).map(([t,n,r,a,o])=>Array.from({length:s},(c,l)=>{let u=l/s*Math.PI*2+(e?0:t*.12),d=th[Math.floor(l*th.length/s)],f=1+d*a;return i(Math.sin(u)*n*f,t,Math.cos(u)*r*f,o*(1+d*a*1.6))})),!0),!e)for(let e of[-1,1])o([0,1,2,3,4,5].map(t=>{let n=t/6*Math.PI*2;return i(e*.1+Math.sin(n)*.05,.005,-.255+Math.cos(n)*.1,.4)}),.075,.5,!0);let c=[[.262,.8,-.115,.082,.78],[.288,.96,-.052,.076,.92],[.287,1.13,0,.072,.98],[.246,1.28,.006,.076,1.02],[.176,1.37,.004,.05,1]],l=e?5:9;for(let t of[-1,1]){let n=(e?[c[0],c[2],c[4]]:c).map(([e,n,r,a,o],s)=>Array.from({length:l},(c,u)=>{let d=u/l*Math.PI*2,f=s<3?1+.08*th[(u*5+s)%th.length]:1;return i(t*e+Math.sin(d)*a*f,n-Math.sin(d)*t*(s>2?a*.45:0),r+Math.cos(d)*a*f,o)}));a(n,!0),o(n[0],c[0][1]+.03,.42,!1)}let u=e?5:9,d=e?7:14,f=[];for(let e=0;e<=u;e++){let t=Math.PI*(1-e/u),n=Math.max(Math.sin(t),.02);f.push(Array.from({length:d},(e,r)=>{let a=r/d*Math.PI*2;return i(Math.sin(a)*n*.102,1.618+Math.cos(t)*.135,Math.cos(a)*n*.115,.92)}))}a(f,!0);let p=[[1.2,.23,.17,.045,1.35,1.12],[1.3,.262,.186,.026,1,1.2],[1.385,.232,.17,.018,.74,1.22],[1.46,.166,.152,.018,.62,1.16],[1.55,.136,.146,.012,.66,1.2],[1.63,.131,.145,.01,.66,1.24],[1.682,.128,.142,.006,.4,1.24],[1.692,.131,.146,.004,0,.5],[1.716,.127,.141,.004,0,.5],[1.726,.12,.133,.004,0,1.26],[1.766,.076,.085,.004,0,1.28],[1.782,.006,.006,.004,0,1.28]],m=e?9:19;a((e?[0,1,3,5,7,9,11]:p.map((e,t)=>t)).map(t=>{let[n,r,a,o,s,c]=p[t];return Array.from({length:m},(l,u)=>{let d=-Math.PI+s+(Math.PI*2-s*2)*u/(m-1),f=t<4&&!e?.05*th[u*3%th.length]:0;return i(Math.sin(d)*r*(1+f),n,Math.cos(d)*a*(1+f)+o,c*(1+f*1.8))})}),!1);let h=new Vr;return h.setAttribute(`position`,new U(new Float32Array(t),3)),h.setAttribute(`color`,new U(new Float32Array(n),3)),h.setAttribute(`aPart`,new U(new Float32Array(t.length/3).map((e,n)=>Math.min(1,t[n*3+1]/1.75)),1)),h.setIndex(r),h.computeVertexNormals(),h.computeBoundingSphere(),h}var rh=[[0,.33]],ih=[[[-.24,.26],[.2,.26],[.6,.16]],[[-.24,.33],[.2,.33],[.56,.16]],[[-.42,.31],[.15,.31],[.85,.22]]],ah=1.25,oh=[1.7,-1.9].map(e=>[Td.center[0]+Math.cos(Td.gapAngle)*(Td.radius+e),Td.center[1]+Math.sin(Td.gapAngle)*(Td.radius+e)]);function sh(e){let t=nh(e).rotateY(Math.PI);return t.deleteAttribute(`aPart`),t}function ch(){let e=rp([[.001,0],[.09,0],[.15,.13],[.12,.3],[.06,.36],[.07,.4]],8);return e.deleteAttribute(`uv`),e}var lh=40,uh=[9136970,7297605,10126438,5981750,8216383,10719090,6966330,5196354],dh=new V,fh=new Ht,ph=new z,mh=new z,hh=new Ht,gh=new z,_h=new z(0,1,0),vh=class{constructor(e){K(this,`object`,new zn),K(this,`interactables`,void 0),K(this,`persons`,[]),K(this,`mesh`,void 0),K(this,`jars`,void 0),K(this,`proxy`,void 0),K(this,`fadeAttr`,void 0),K(this,`jarFade`,void 0),K(this,`material`,void 0),K(this,`jarMat`,void 0),K(this,`animalMat`,void 0),K(this,`proxyMat`,new $r({visible:!1})),K(this,`geometries`,[]),K(this,`animals`,[]),K(this,`solids`,void 0),K(this,`crowd`,void 0),K(this,`her`,Object.assign(Mm(qf,2.45,2,2),{fixed:!0,led:!0})),K(this,`way`,[]),K(this,`spot`,{x:0,z:0}),K(this,`largest`,void 0),K(this,`crowdCenter`,new z),K(this,`crowdVisible`,0),K(this,`lastTime`,0),K(this,`forceSnap`,!0),K(this,`xz`,[0,0]),K(this,`out`,[0,0]),K(this,`look`,[0,0]),this.object.name=`people`,this.solids=e.solids??null;let t=e.quality,n=td(777),r=t.level===`low`?64:92;for(let e=0;e<r;e++){let t=e<8,r=!t&&e<22,i=Dd[Math.floor(n()*Dd.length)],a=n()*Math.PI*2,o=Math.max(i.halfX,i.halfZ)+3+n()*9,s=[i.x+Math.cos(a)*o,i.z+Math.sin(a)*o];e%5==0&&(s=[vd.center[0]+(n()-.5)*30,vd.center[1]+(n()-.5)*30]),e%7==3&&(s=[bd.center[0]+(n()-.5)*18,bd.center[1]+6+n()*8]);let c=n()*100,l=r?1:+(n()<.15),u=.93+n()*.12,d=.05+n()*.85;n(),this.persons.push(Object.assign(Mm(rh,1.95,r?2.6:2,3.5),{home:s,roam:0,phase:c,assembly:!r||e%2==0,wellGroup:e%3==0,plotter:t,believer:r,slot:0,aSlot:0,pSlot:0,drawing:[0,0],watching:[0,0],party:l,scale:u,lifeTh:d,step:n()*6}))}let i=0,a=0,o=0,s=0;for(let e of this.persons)e.plotter?e.slot=o++:e.believer&&(e.slot=s++),e.wellGroup&&!e.plotter&&(e.slot=e.believer?e.slot:a++),e.assembly&&!e.plotter&&!e.believer&&!e.wellGroup&&(e.slot=i++);let c=0,l=[0,0];for(let e of this.persons)e.assembly&&(e.aSlot=c++,e.pSlot=l[e.party]++);this.largest=l,this.placeAtWell();let u=t=>{t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vFade;
uniform float uFlash;`).replace(`#include <clipping_planes_fragment>`,`#include <clipping_planes_fragment>
float thD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (thD > vFade) discard;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * uFlash * 0.9;`),t.uniforms.uFlash=e.uniforms.uFlash},d=(e,t=``)=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nattribute float aFade;\nvarying float vFade;\n${t}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vFade = aFade;`)};this.material=new ya({vertexColors:!0,roughness:.92,metalness:0}),this.material.customProgramCacheKey=()=>`th-person`,this.material.onBeforeCompile=e=>{d(e),u(e)},this.jarMat=new ya({color:new H().setHex(11035967),roughness:.85}),this.jarMat.customProgramCacheKey=()=>`th-jar`,this.jarMat.onBeforeCompile=e=>{d(e),u(e)},this.animalMat=new ya({vertexColors:!0,roughness:.9,metalness:0}),this.animalMat.customProgramCacheKey=()=>`th-animal`,this.animalMat.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aFade;
attribute float aLeg;
attribute vec2 aHip;
attribute vec2 aGait;
varying float vFade;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\nvFade = aFade;\n${Qm}`),u(e)};let f=sh(t.level===`low`);this.fadeAttr=new ki(new Float32Array(r),1),this.fadeAttr.setUsage(nt),f.setAttribute(`aFade`,this.fadeAttr),this.geometries.push(f),this.mesh=new Li(f,this.material,r),this.mesh.instanceMatrix.setUsage(nt),this.mesh.frustumCulled=!1,this.mesh.castShadow=t.shadows,this.mesh.receiveShadow=t.shadows;let p=new H;this.persons.forEach((e,t)=>{let n=e.plotter?3024416:uh[t%uh.length];this.mesh.setColorAt(t,p.setHex(n).multiplyScalar(.9+t*37%10/50))}),this.object.add(this.mesh);let m=ch();this.jarFade=new ki(new Float32Array(r),1),this.jarFade.setUsage(nt),m.setAttribute(`aFade`,this.jarFade),this.geometries.push(m),this.jars=new Li(m,this.jarMat,r),this.jars.instanceMatrix.setUsage(nt),this.jars.frustumCulled=!1,this.jars.castShadow=t.shadows,this.object.add(this.jars);let h=new $i(.7,1.8,.7);h.translate(0,.9,0),this.geometries.push(h),this.proxy=new Li(h,this.proxyMat,r),this.proxy.instanceMatrix.setUsage(nt),this.proxy.frustumCulled=!1,this.object.add(this.proxy);let g=t.level===`low`?10:18;Zm.forEach((e,r)=>{let i=e.name===`donkey`,a=i?3:Math.round(g/2),o=e.build(),s=new ki(new Float32Array(a),1),c=new ki(new Float32Array(a*2),2);s.setUsage(nt),c.setUsage(nt),o.setAttribute(`aFade`,s),o.setAttribute(`aGait`,c),this.geometries.push(o);let l=new Li(o,this.animalMat,a);l.instanceMatrix.setUsage(nt),l.frustumCulled=!1,l.castShadow=t.shadows;let u=[];for(let e=0;e<a;e++){let t;if(i){let n=Dd[(e*3+r)%Dd.length];t=[n.x+n.halfX+2.5,n.z+1+e]}else{let e=n()*Math.PI*2,r=Td.radius+4+n()*18;t=[Td.center[0]+Math.cos(e)*r,Td.center[1]+Math.sin(e)*r]}let a=n()*100,o=a*3.1,s=[Td.center[0]+Math.cos(o)*3.5,Td.center[1]+Math.sin(o)*3.5];u.push(Object.assign(Mm(ih[r],i?1.75:1.3,1.3,2.5),{home:t,roam:0,pen:s,penned:!1,aim:0,phase:a,step:a,donkey:i,face:n()*6.28}))}this.animals.push({mesh:l,fade:s,gait:c,list:u}),this.object.add(l)}),this.settleHomes(),this.crowd=new Wm(this.solids,X),this.crowd.add([...this.persons,...this.animals.flatMap(e=>e.list),this.her]),this.interactables=[{id:`people`,targets:[this.proxy],maxDistance:120,isAvailable:e=>e.blast<.05&&(e.life>.1||e.exodus>0),anchor:(e,t)=>this.crowdVisible<.5||t.crowd<.4?!1:(e.copy(this.crowdCenter),e.y+=3.2,!0)}]}settleHomes(){let e=this.animals.flatMap(e=>e.list),t=(e,t,n=0)=>({at:e,yaw:n,askew:0,shape:t});Gm([...this.persons.map(e=>t(e.home,rh)),...e.map(e=>t(e.home,e.shape,e.face))],this.solids),Gm(e.filter(e=>!e.donkey).map(e=>t(e.pen,e.shape,e.face)),this.solids);let n=(e,t,n)=>t.find(t=>!this.solids?.hit(e[0],e[1],t*1.3+n))??.2;for(let e of this.persons)e.roam=n(e.home,[3.2,2.2,1.2,.6],.4);for(let t of e)t.roam=n(t.home,t.donkey?[1,.5]:[4,2.5,1.2,.5],.9)}placeAtWell(){let[e,t]=bd.center,n=this.persons.filter(e=>e.wellGroup&&!e.plotter),r=[0,0];for(let i of n){let n=xd[i.slot%2+1],a=Math.floor(i.slot/2),o=a*.9;i.drawing=a%3==0?[e+Math.cos(o)*2.6,t+Math.sin(o)*2.6]:[n.x+Math.cos(o)*1.6,n.z+Math.sin(o)*1.6];let s=-2.2+i.slot%14*.2,c=22+i.slot%3*2;i.watching=[e+Math.cos(s)*c,t+Math.sin(s)*c];for(let e=0;e<Nd.length;e+=.5){let t=Nd.at(e,r),n=(i.watching[0]-r[0])*Math.cos(t)-(i.watching[1]-r[1])*Math.sin(t);if(Math.hypot(i.watching[0]-r[0],i.watching[1]-r[1])>2)continue;let a=(n<0?-2:2)-n;i.watching=[i.watching[0]+Math.cos(t)*a,i.watching[1]-Math.sin(t)*a]}}for(let e of[`drawing`,`watching`])Gm(n.map(t=>({at:t[e],yaw:0,askew:0,shape:rh})),this.solids)}target(e,t,n,r,i,a){let o=e.phase+r*.045;i[0]=e.home[0]+Math.sin(o)*e.roam,i[1]=e.home[1]+Math.cos(o*.8)*e.roam,a[0]=i[0]+Math.cos(o)*3,a[1]=i[1]-Math.sin(o*.8)*3;let s=q(2,-8,t.sunElevation),c=e.phase%10<1.2,l=+(t.life>=e.lifeTh),u=l*(c?1:1-s),{aSlot:d}=e;if(e.assembly&&t.crowd>.01){let r=q(0,1,t.crowd),o=Math.floor(d/13),s=(d%13-6)*.13+o%2*.065,c=9+o*1.6,f=yd.center[0]+Math.sin(s)*c,p=yd.center[1]+Math.cos(s)*c,m=yd.center[0],h=yd.center[1];if(t.parties>.01){let n=q(0,1,t.parties),r=e.party===0?-1:1,i=Math.max(6,Math.ceil(this.largest[e.party]/4)),a=vd.center[0]+r*(8.4+Math.floor(e.pSlot/i)*1.4),o=vd.center[1]-2.75+(e.pSlot%i-(i-1)/2)*1.4+ +(e.party===1);f=Zu(f,a,n),p=Zu(p,o,n),m=Zu(m,vd.center[0]-r*10,n),h=Zu(h,o,n)}let g=t.camel>.004?1-q(6,14,t.camelPath):0;if(g>.01){let e=d/40*Math.PI*2+.4,t=11.5+d%3*1.3;f=Zu(f,n.position.x+Math.cos(e)*t,g),p=Zu(p,n.position.z+Math.sin(e)*t*.85,g),m=Zu(m,n.position.x,g),h=Zu(h,n.position.z,g)}i[0]=Zu(i[0],f,r),i[1]=Zu(i[1],p,r),a[0]=Zu(a[0],m,r),a[1]=Zu(a[1],h,r),u=Math.max(u,r*l)}if(e.wellGroup&&Math.abs(t.waterDay)>.01&&!e.plotter){let n=q(0,1,Math.abs(t.waterDay)),[r,o]=bd.center,[s,c]=t.waterDay<0?e.drawing:e.watching;i[0]=Zu(i[0],s,n),i[1]=Zu(i[1],c,n),a[0]=Zu(a[0],r,n),a[1]=Zu(a[1],o,n),u=Math.max(u,n*l)}if(e.plotter&&t.plot>.001){let r=q(0,.15,t.plot)*(1-q(.85,1,t.plot)),o=q(.1,.5,t.plot)*(1-q(.75,.95,t.plot)),s=e.slot/8*1.4-.7,c=Zu(Id.start[0],Id.near[0],o)+Math.cos(s+2.4)*2.4*(1+e.slot%2),l=Zu(Id.start[1],Id.near[1],o)+Math.sin(s+2.4)*2.4*(1+e.slot%2);if(e.slot===0){let e=q(.45,.6,t.plot)*(1-q(.72,.88,t.plot)),r=n.yaw,i=n.position.x-Math.sin(r)*2.2+Math.cos(r)*1.4,a=n.position.z-Math.cos(r)*2.2-Math.sin(r)*1.4;c=Zu(c,i,e),l=Zu(l,a,e)}i[0]=c,i[1]=l,a[0]=n.position.x,a[1]=n.position.z,u=r}if(e.believer&&t.exodus>.001){let n=t.exodus*lh-Math.floor(e.slot/2)*2.2,r=Fd.at(Math.max(0,n),this.xz),o=q(0,.06,t.exodus),s=(e.slot%2==0?1:-1)*.55,c=Math.min(0,n);i[0]=this.xz[0]+Math.cos(r)*s+Math.sin(r)*c,i[1]=this.xz[1]-Math.sin(r)*s+Math.cos(r)*c,a[0]=i[0]+Math.sin(r)*5,a[1]=i[1]+Math.cos(r)*5,u=Math.max(u*(1-o),o*(1-q(.82,1,t.exodus)))}return u*=1-q(.02,.12,t.blast),Xu(u)}snap(){this.forceSnap=!0}against(e,t,n){return this.crowd.depth(e,t,n)}touches(e,t,n,r){return this.crowd.touches(e,t,n,r)}update(e){let t=e.env,n=e.dt,r=e.time,i=this.forceSnap||n<=0||Math.abs(r-this.lastTime)>1;this.forceSnap=!1,this.lastTime=r;let a=0,o=0,s=0;this.leadHer(e.camel,t);for(let a of this.persons){let o=this.target(a,t,e.camel,r,this.out,this.look),[s,c]=this.out;this.send(a,s,c,Math.atan2(this.look[0]-s,this.look[1]-c),o,n,i)}this.sendBeasts(t,r,n,i);let{visitor:c}=this.crowd,l=e.camera.position;c.x=l.x,c.z=l.z,c.here=l.y<X(l.x,l.z)+3.2,i?this.crowd.settle():this.crowd.update(n),this.persons.forEach((e,r)=>{e.step+=n*7*Math.min(1,e.walk);let i=Math.min(1,e.walk),c=Math.abs(Math.sin(e.step))*.05*i,l=Math.sin(e.step)*.04*i,u=X(e.x,e.z);fh.setFromAxisAngle(_h,e.yaw),hh.setFromAxisAngle(gh.set(Math.cos(e.yaw),0,-Math.sin(e.yaw)),l*.3),fh.premultiply(hh),dh.compose(ph.set(e.x,u+c,e.z),fh,mh.setScalar(e.scale)),this.mesh.setMatrixAt(r,dh),this.proxy.setMatrixAt(r,e.fade>.3?dh:dh.makeScale(0,0,0)),this.fadeAttr.setX(r,e.fade);let d=e.wellGroup&&t.waterDay<-.3?e.fade:0;dh.compose(ph.set(e.x+Math.cos(e.yaw)*.22,u+c+1.38*e.scale,e.z-Math.sin(e.yaw)*.22),fh.setFromAxisAngle(_h,e.yaw),mh.setScalar(d>.01?1:1e-4)),this.jars.setMatrixAt(r,dh),this.jarFade.setX(r,d),e.assembly&&e.fade>.5&&t.crowd>.3&&(a+=e.x,o+=e.z,s++)}),this.mesh.instanceMatrix.needsUpdate=!0,this.proxy.instanceMatrix.needsUpdate=!0,this.proxy.computeBoundingSphere(),this.jars.instanceMatrix.needsUpdate=!0,this.fadeAttr.needsUpdate=!0,this.jarFade.needsUpdate=!0,this.crowdVisible=+(s>5),s&&this.crowdCenter.set(a/s,X(a/s,o/s),o/s);for(let e of this.animals)e.list.forEach((t,r)=>{let i=Math.min(1,t.walk*1.2);t.step+=n*6*i,fh.setFromAxisAngle(_h,t.yaw),dh.compose(ph.set(t.x,X(t.x,t.z),t.z),fh,mh.setScalar(1)),e.mesh.setMatrixAt(r,dh),e.fade.setX(r,t.here?t.fade:0),e.gait.setXY(r,t.step,i*.5)}),e.mesh.instanceMatrix.needsUpdate=!0,e.fade.needsUpdate=!0,e.gait.needsUpdate=!0}leadHer(e,t){let{her:n,way:r}=this;if(n.x=n.tx=e.position.x,n.z=n.tz=e.position.z,n.yaw=n.face=e.yaw,n.vx=Math.sin(e.yaw)*e.speed,n.vz=Math.cos(e.yaw)*e.speed,n.fade=e.visible,n.here=e.visible>.3,r.length=0,!n.here||e.speed<.1)return;let i=t.camelPath-(e.behind??0);for(let e=1;e<7;e+=.75){let t=Nd.at(i+e,this.xz);r.push({x:this.xz[0],z:this.xz[1],yaw:t})}}send(e,t,n,r,i,a,o){let{spot:s,solids:c}=this;if(s.x=t,s.z=n,i>.02){let t=e.shape[0][1];for(let e of this.way){let[n,r]=[s.x-e.x,s.z-e.z];if(n*n+r*r>(ah+t)**2)continue;let i=n*Math.cos(e.yaw)-r*Math.sin(e.yaw),a=(i<0?-1:1)*(ah+t)-i;s.x+=Math.cos(e.yaw)*a,s.z-=Math.sin(e.yaw)*a}if(c)for(let e=0;e<4&&c.free(s,t+.06);e++);}this.crowd.send(e,s.x,s.z,r,i,a,o)}sendBeasts(e,t,n,r){let i=q(.02,.12,e.life)*(1-q(.02,.12,e.blast)),a=e.sunElevation<-3;for(let{list:e}of this.animals)for(let o of e){let e=o.phase+t*.05,s=a&&!o.donkey,[c,l]=s?o.pen:[o.home[0]+Math.sin(e)*o.roam,o.home[1]+Math.cos(e*.7)*o.roam];if((r||!o.here)&&(o.penned=s),s!==o.penned){let[e,t]=s?oh:[oh[1],oh[0]],n=Math.hypot(o.x-t[0],o.z-t[1])<.9,r=Math.hypot(o.x-e[0],o.z-e[1])<1.1;n?o.penned=s:r?o.aim=1:Math.hypot(o.x-e[0],o.z-e[1])>5&&(o.aim=0),[c,l]=o.aim?t:e}else o.aim=0;this.send(o,c,l,r?o.face:o.yaw,i,n,r)}}dispose(){for(let e of this.geometries)e.dispose();this.material.dispose(),this.jarMat.dispose(),this.animalMat.dispose(),this.proxyMat.dispose(),this.mesh.dispose(),this.jars.dispose(),this.proxy.dispose();for(let e of this.animals)e.mesh.dispose();this.object.clear()}},yh=`
uniform float uTime;
uniform float uBox;
uniform float uSize;
uniform vec2 uWind;
attribute float aSeed;
varying float vAlpha;
void main() {
  vec3 drift = vec3(uWind.x * 2.0 + 0.15, 0.05 + 0.08 * sin(aSeed * 31.0 + uTime * 0.3), uWind.y * 2.0 + 0.1) * uTime;
  vec3 p = position * uBox + drift;
  vec3 rel = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
  vec3 wp = cameraPosition + rel;
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = length(rel);
  vAlpha = smoothstep(uBox * 0.5, uBox * 0.25, d) * smoothstep(0.3, 1.2, d);
  gl_PointSize = uSize * (0.6 + fract(aSeed * 7.13)) / max(0.5, -mv.z) * 60.0;
}
`,bh=`
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.0, length(c));
  gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
}
`,xh=`
attribute vec2 aPuff; // x: alpha, y: tint (0 dust, 1 smoke)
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
`,Sh=`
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
  float n = vn(p * 2.2 + vSeed * 17.0 + uTime * 0.05) * 0.6 + vn(p * 5.0 - vSeed * 9.0) * 0.4;
  float a = smoothstep(1.0, 0.2, r + (n - 0.5) * 0.6) * vAlpha;
  if (a < 0.004) discard;
  vec3 dust = pow(vec3(0.78, 0.66, 0.5), vec3(2.2));
  vec3 smoke = pow(vec3(0.62, 0.6, 0.58), vec3(2.2));
  vec3 base = mix(dust, smoke, vTint);
  vec3 col = base * (0.18 + 0.9 * uDaylight) * mix(vec3(1.0), uSunColor, 0.5) * (0.75 + 0.35 * (1.0 - vUv.y));
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`,Ch=class{constructor(e){K(this,`object`,new zn),K(this,`motes`,void 0),K(this,`moteMat`,void 0),K(this,`moteGeo`,void 0),K(this,`puffs`,void 0),K(this,`puffMat`,void 0),K(this,`puffGeo`,void 0),K(this,`puffAttr`,void 0),K(this,`capacity`,void 0),K(this,`sources`,[]),K(this,`hearths`,void 0),K(this,`steps`,[]),K(this,`stepHead`,0),K(this,`m4`,new V),K(this,`n`,0),K(this,`time`,0),this.object.name=`effects`;let t=e.quality,n=e.uniforms;this.hearths=e.hearths;let r=t.dustCount,i=new Float32Array(r*3),a=new Float32Array(r),o=td(99);for(let e=0;e<r;e++)i[e*3]=o()-.5,i[e*3+1]=o()-.5,i[e*3+2]=o()-.5,a[e]=o();this.moteGeo=new Vr,this.moteGeo.setAttribute(`position`,new U(i,3)),this.moteGeo.setAttribute(`aSeed`,new U(a,1)),this.moteMat=new _a({vertexShader:yh,fragmentShader:bh,uniforms:{uTime:n.uTime,uWind:n.uWind,uBox:{value:28},uSize:{value:.05},uColor:{value:new z(1,.9,.7)},uOpacity:{value:.3}},transparent:!0,depthWrite:!1,blending:2}),this.motes=new qi(this.moteGeo,this.moteMat),this.motes.frustumCulled=!1,this.object.add(this.motes),this.capacity=t.level===`low`?320:640,this.puffGeo=new oa(1,1),this.puffAttr=new ki(new Float32Array(this.capacity*2),2),this.puffAttr.setUsage(nt),this.puffGeo.setAttribute(`aPuff`,this.puffAttr),this.puffMat=new _a({vertexShader:xh,fragmentShader:Sh,uniforms:ma.merge([G.fog,{}]),transparent:!0,depthWrite:!1,blending:1,fog:!0}),this.puffMat.uniforms.uSunColor=n.uSunColor,this.puffMat.uniforms.uDaylight=n.uDaylight,this.puffMat.uniforms.uTime=n.uTime,this.puffs=new Li(this.puffGeo,this.puffMat,this.capacity),this.puffs.instanceMatrix.setUsage(nt),this.puffs.frustumCulled=!1,this.puffs.renderOrder=5,this.object.add(this.puffs);let s=td(4242);for(let e of Hf)if(e.def.tier===`near`)for(let t of e.facades)for(let e=0;e<2;e++){let e=t.footX+t.nx*(2+s()*3)+t.tx*(s()-.5)*t.def.width,n=t.footZ+t.nz*(2+s()*3)+t.tz*(s()-.5)*t.def.width;this.sources.push({x:e,z:n,y:t.base+1+t.def.height*s()*.6,dist:Math.hypot(e,n),seed:s(),kind:`cliff`})}for(let e of Dd)for(let t=0;t<3;t++){let t=e.x+(s()-.5)*e.halfX*2,n=e.z+(s()-.5)*e.halfZ*2;this.sources.push({x:t,z:n,y:X(t,n)+1.5,dist:Math.hypot(t,n),seed:s(),kind:`house`})}for(let e=0;e<40;e++){let e=s()*Math.PI*2,t=20+s()*260,n=vd.center[0]+40+Math.cos(e)*t,r=vd.center[1]+Math.sin(e)*t*.8;this.sources.push({x:n,z:r,y:X(n,r)+1,dist:Math.hypot(n,r),seed:s(),kind:`ground`})}for(let e=0;e<24;e++)this.steps.push({x:0,y:-1e3,z:0,t:-100})}footfall(e){let t=this.steps[this.stepHead];t.x=e.x,t.y=e.y+.12,t.z=e.z,t.t=this.time,this.stepHead=(this.stepHead+1)%this.steps.length}emit(e,t,n,r,i,a){this.n>=this.capacity||i<.004||r<=0||(this.m4.makeScale(r,r,r),this.m4.setPosition(e,t,n),this.puffs.setMatrixAt(this.n,this.m4),this.puffAttr.setXY(this.n,Math.min(1,i),a),this.n++)}update(e){let t=e.env,n=e.time;this.time=n,this.n=0;let r=q(-6,8,t.sunElevation);this.moteMat.uniforms.uOpacity.value=(.12+t.haze*.4+t.dust*.9+t.quake*.4)*(.25+.75*r),this.hearthSmoke(t,n),this.footPuffs(n),this.fallDust(t,e),this.eventDust(t,n),this.puffs.count=this.n,this.puffs.instanceMatrix.needsUpdate=!0,this.puffAttr.needsUpdate=!0}hearthSmoke(e,t){let n=e.life*(1-q(.05,.2,e.blast));n<.02||this.hearths.forEach((e,r)=>{for(let i=0;i<7;i++){let a=(t+i/7*9+r*1.7)%9/9,o=e.y+a*7.5,s=a*a*4,c=(1-a)*q(0,.08,a)*.22*n;this.emit(e.x+s*.8+Math.sin(t*.7+i)*.2,o,e.z+s*.4,.5+a*2.6,c,1)}})}footPuffs(e){for(let t of this.steps){let n=e-t.t;if(n<0||n>1.6)continue;let r=n/1.6;this.emit(t.x,t.y+r*.3,t.z,.35+r*.7,(1-r)*.28,0)}}fallDust(e,t){let n=e.camelFall;if(n<=.02||e.camel<.05)return;let r=q(.02,.4,n)*(1-q(.85,1,n)*.6),i=t.camel.position;for(let t=0;t<10;t++){let a=t/10*Math.PI*2,o=.9+t%3*.5+n*1.2;this.emit(i.x+Math.cos(a)*o,i.y+.3+n*.6,i.z+Math.sin(a)*o*1.4,1.2+n*1.6,.18*r*e.camel,0)}}eventDust(e,t){let n=e.quake,r=e.blast,i=e.dust;if(n<.01&&r<.01&&i<.01)return;let a=Xu((r-.12)/.5),o=a*520;for(let r of this.sources){let s=q(r.dist-30,r.dist,o),c=s*(.35+.4*(1-a))+i*.22,l=s*(4+r.seed*8)+i*2;if(r.kind===`cliff`&&(c+=n*.35,l+=n*2),r.kind===`house`){let t=q(.3,.5,e.ruin)*(1-q(.65,1,e.ruin));c+=t*.85,l+=t*4}if(c=Xu(c),c<.01)continue;let u=Math.sin(t*.2+r.seed*9)*2,d=6+r.seed*6+l*.8;this.emit(r.x+u,r.y+l*.5,r.z,d,c*.55,.15),this.emit(r.x-u*.6+3,r.y+l*.9+2,r.z+2,d*1.3,c*.35,.2)}}dispose(){this.moteGeo.dispose(),this.moteMat.dispose(),this.puffGeo.dispose(),this.puffMat.dispose(),this.puffs.dispose(),this.object.clear()}};function wh(e,t,n,r,i,a){return i.some(([i,o])=>e(t+Math.sin(r)*i*a,n+Math.cos(r)*i*a,o*a))}var Th=12,Eh=4,Dh=e=>e.kind===`circle`?e.r:Math.hypot(e.halfX,e.halfZ);function Oh(e,t,n){let r=t-e.x,i=n-e.z;if(e.kind===`circle`){let t=Math.max(0,Math.hypot(r,i)-e.r);return t*t}let a=Math.cos(e.yaw),o=Math.sin(e.yaw),s=Math.max(Math.abs(r*a-i*o)-e.halfX,0),c=Math.max(Math.abs(r*o+i*a)-e.halfZ,0);return s*s+c*c}var kh=class{constructor(e,t=[],n=null){K(this,`ground`,void 0),K(this,`land`,void 0),K(this,`grid`,new Map),K(this,`hit`,(e,t,n)=>this.find(e,t,n,e=>!e.over&&!e.o.flat)||!!this.land?.blocked(e,t,n)),K(this,`keepOff`,(e,t,n)=>this.find(e,t,n,e=>!e.over)||!!this.land?.blocked(e,t,n)),this.ground=e,this.land=n,this.add(t)}add(e){for(let t of e){let e=this.ground(t.x,t.z),n={o:t,from:t.from??-1/0,top:t.top??e+Eh,over:t.from!==void 0&&t.from>e+1.95},r=Dh(t);for(let e=Math.floor((t.x-r)/Th);e<=Math.floor((t.x+r)/Th);e++)for(let i=Math.floor((t.z-r)/Th);i<=Math.floor((t.z+r)/Th);i++){let t=(e+4096)*8192+i+4096,r=this.grid.get(t);r?r.push(n):this.grid.set(t,[n])}}}clear(){this.grid.clear()}find(e,t,n,r){for(let i=Math.floor((e-n)/Th);i<=Math.floor((e+n)/Th);i++)for(let a=Math.floor((t-n)/Th);a<=Math.floor((t+n)/Th);a++){let o=this.grid.get((i+4096)*8192+a+4096);if(o)for(let i of o){let a=Oh(i.o,e,t);if((a<n*n||a===0)&&r(i,a)&&(i.o.when?.()??!0))return!0}}return!1}hitAt(e,t,n,r){return this.find(e,n,r,(e,n)=>{let i=Math.max(e.from-t,t-e.top,0);return i===0||n+i*i<r*r})||!!this.land?.blockedAt(e,t,n,r)}free(e,t){let n=!1;return this.find(e.x,e.z,t,({o:r,over:i})=>{if(i||r.when?.()===!1)return!1;let[a,o]=[e.x-r.x,e.z-r.z];if(r.kind===`circle`){let n=Math.hypot(a,o),i=r.r+t-n;if(i<=0)return!1;e.x+=n>1e-6?a/n*i:i,e.z+=n>1e-6?o/n*i:0}else{let n=Math.cos(r.yaw),i=Math.sin(r.yaw),s=a*n-o*i,c=a*i+o*n,[l,u]=[Math.abs(s)-r.halfX,Math.abs(c)-r.halfZ],[d,f]=[0,0];if(l<=0&&u<=0)l>u?d=Math.sign(s||1)*(t-l):f=Math.sign(c||1)*(t-u);else{let[e,n]=[Math.max(l,0),Math.max(u,0)],r=Math.hypot(e,n);if(r>=t)return!1;d=e/r*Math.sign(s)*(t-r),f=n/r*Math.sign(c)*(t-r)}e.x+=d*n+f*i,e.z+=-d*i+f*n}return n=!0,!1}),n}top(e,t,n){let r=-1/0;return this.find(e,t,n,e=>(e.top>r&&(e.o.when?.()??!0)&&(r=e.top),!1)),r}},Ah=.25,jh=24,Mh=[[1,0],[-1,0],[0,1],[0,-1]];function Nh(e,t,n){let r=t instanceof kh?t:new kh(X,t,e);return{groundHeight(t,n){return e.floorAt(t,n)??X(t,n)},blocked(e,t,i){if(r.hit(e,t,i))return!0;let a=n?.();return!!a&&a.visible>.5&&wh((n,r,a)=>Math.hypot(n-e,r-t)<a+i,a.position.x,a.position.z,a.yaw,qf,1)},blockedAt(e,t,n,i){return r.hitAt(e,t,n,i)},free(e,t,n=()=>!0){let{x:i,z:a}=e;for(let o=.2;o<6;o+=.2)for(let s=0;s<6.28;s+=.39)if(!r.hit(i+Math.cos(s)*o,a+Math.sin(s)*o,t)&&n(i+Math.cos(s)*o,a+Math.sin(s)*o))return e.x=i+Math.cos(s)*o,e.z=a+Math.sin(s)*o,!0;return!1},wayOut(e,t,n){let i=(i,a)=>!r.hit(e+i*Ah,t+a*Ah,n+.03);for(let[e,t]of Mh){let n=1;for(;n<=jh&&i(e*n,t*n);)n++;if(n>jh)return!0}let a=new Set,o=[[0,0]];for(let[e,t]of o){if(Math.hypot(e,t)>jh)return!0;for(let[n,r]of Mh){let s=(e+n)*1e3+t+r;a.has(s)||(a.add(s),i(e+n,t+r)&&o.push([e+n,t+r]))}}return!1},indoors(t,n){return e.indoors(t,n)},boundsRadius:_d.playRadius}}var Ph=210,Fh=14,Ih=60;function Lh(e,t,n,r){let i=.9+e*(t?.004:.012),a=vd.center[0]+10,o=vd.center[1]-30,s=a+Math.cos(i)*Ph,c=o+Math.sin(i)*Ph,l=Math.max(X(s,c)+30,48),u=l;for(let e of Hf){if(e.def.tier===`far`)continue;let t=Math.hypot(s-e.cx,c-e.cz)-e.maxRadius;u=Math.max(u,Zu(l,e.def.height+Fh,1-q(0,Ih,t)))}n.set(s,u,c),r.set(a-20,14,o-40)}var Rh=e=>new H().setHex(e),zh={clearZenith:Rh(4881336),clearHorizon:Rh(13489880),duskZenith:Rh(3820152),duskHorizon:Rh(15312746),nightZenith:Rh(395797),nightHorizon:Rh(1581103),dreadZenith:Rh(2759186),dreadHorizon:Rh(7226153),sunNoon:Rh(16773596),sunLow:Rh(16756074),moon:Rh(9676488),groundBounce:Rh(9399370)},Bh=new z(Math.sin(205*Ju)*Math.cos(48*Ju),Math.sin(48*Ju),-Math.cos(205*Ju)*Math.cos(48*Ju)).normalize(),Vh=`
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`,Hh=`
uniform vec3 uSunDir;
uniform vec3 uRealSun;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uMoonDir;
uniform float uNight;
uniform float uDread;
uniform float uHaze;
uniform float uTime;
uniform float uFlash;
uniform vec2 uWind;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 dir = normalize(vDir);
  float up = clamp(dir.y, -1.0, 1.0);
  float g = pow(clamp(up, 0.0, 1.0), 0.5);
  vec3 col = mix(uSkyHorizon, uSkyZenith, g);
  col = mix(col, uSkyHorizon * 0.7, smoothstep(0.0, -0.3, up));

  // Sun disc and glow (hidden by the dread's murk).
  float sd = max(dot(dir, uRealSun), 0.0);
  float sunVis = (1.0 - uNight) * (1.0 - 0.85 * uDread);
  col += uSunColor * (pow(sd, 10.0) * 0.22 + pow(sd, 300.0) * 0.8) * sunVis;
  col += uSunColor * smoothstep(0.99955, 0.99975, sd) * 8.0 * sunVis;

  // Stars and the moon at night.
  if (uNight > 0.01 && up > 0.0) {
    vec2 sp = dir.xz / (up + 0.25) * 140.0;
    vec2 cell = floor(sp);
    float star = step(0.9965, h21(cell)) * smoothstep(0.35, 0.0, length(fract(sp) - 0.5));
    float tw = 0.7 + 0.3 * sin(uTime * 2.0 + h21(cell + 3.1) * 30.0);
    col += vec3(0.85, 0.9, 1.0) * star * tw * uNight * (1.0 - uDread) * smoothstep(0.0, 0.25, up) * 1.4;
    float md = dot(dir, uMoonDir);
    col += vec3(0.85, 0.88, 0.95) * smoothstep(0.99935, 0.9996, md) * uNight * (1.0 - 0.9 * uDread) * 1.6;
    col += vec3(0.25, 0.3, 0.42) * pow(max(md, 0.0), 40.0) * uNight * 0.3;
  }

  // Sparse high cloud; low dark dust clouds with the dread.
  if (up > 0.0) {
    vec2 p = dir.xz / (up + 0.1);
    vec2 drift = uWind * uTime * 0.01 + vec2(uTime * 0.002, 0.0);
    float n = fbm(p * 0.9 + drift);
    float wisps = smoothstep(0.62, 0.85, n) * (1.0 - uDread);
    vec3 lit = mix(vec3(1.0), uSunColor, 0.4) * (0.7 + 0.5 * pow(sd, 4.0)) * (1.0 - uNight * 0.9);
    col = mix(col, lit, wisps * 0.35 * smoothstep(0.0, 0.2, up));
    float murk = smoothstep(0.35, 0.75, fbm(p * 0.45 + drift * 2.0 + uTime * 0.004)) * uDread;
    col = mix(col, uSkyHorizon * 0.55, murk * 0.8 * smoothstep(0.0, 0.25, up));
  }

  col = mix(col, uSkyHorizon, uHaze * (1.0 - smoothstep(0.0, 0.3, abs(up))));
  col += vec3(0.9, 0.92, 1.0) * uFlash * 0.7;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Uh=class{constructor(e){if(K(this,`object`,new zn),K(this,`sun`,new ro(16777215,3)),K(this,`exposure`,1),K(this,`flash`,0),K(this,`scene`,void 0),K(this,`u`,void 0),K(this,`hemi`,new Ha(16777215,9399370,1)),K(this,`fog`,new qn(13489880,5e-4)),K(this,`sky`,void 0),K(this,`skyMat`,void 0),K(this,`realSun`,new z),K(this,`lightDir`,new z),K(this,`tmpColor`,new H),K(this,`tmpColor2`,new H),K(this,`sunCol`,new H),K(this,`moonCol`,new H),K(this,`fogCol`,new H),K(this,`gust`,0),K(this,`shadowExtent`,110),this.scene=e.scene,this.u=e.uniforms,this.object.name=`atmosphere`,this.sun.castShadow=e.quality.shadows,e.quality.shadows){let t=this.sun.shadow;t.mapSize.set(e.quality.shadowMapSize,e.quality.shadowMapSize),this.shadowExtent=e.quality.shadowMapSize>=2048?120:95,t.camera.left=-this.shadowExtent,t.camera.right=this.shadowExtent,t.camera.top=this.shadowExtent,t.camera.bottom=-this.shadowExtent,t.camera.near=10,t.camera.far=900,t.camera.updateProjectionMatrix()}this.object.add(this.sun,this.sun.target,this.hemi),this.skyMat=new _a({vertexShader:Vh,fragmentShader:Hh,uniforms:{uSunDir:this.u.uSunDir,uSunColor:this.u.uSunColor,uSkyZenith:this.u.uSkyZenith,uSkyHorizon:this.u.uSkyHorizon,uTime:this.u.uTime,uWind:this.u.uWind,uFlash:this.u.uFlash,uRealSun:{value:this.realSun},uMoonDir:{value:Bh},uNight:{value:0},uDread:{value:0},uHaze:{value:0}},side:1,depthWrite:!1}),this.sky=new di(new ca(4e3,32,16),this.skyMat),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.object.add(this.sky),this.scene.fog=this.fog}update(e){let t=e.env,n=this.u,r=t.sunElevation,i=t.sunAzimuth*Ju,a=Math.cos(r*Ju);this.realSun.set(Math.sin(i)*a,Math.sin(r*Ju),-Math.cos(i)*a).normalize();let o=q(-6,12,r),s=1-q(-9,-2,r),c=q(25,2,r)*q(-8,2,r),l=Xu(t.dread),u=t.blast,d=e.reducedMotion?.25:.55;this.flash=q(.06,.1,u)*(1-q(.1,.24,u))*d,n.uFlash.value=this.flash;let f=this.tmpColor.copy(zh.clearZenith).lerp(zh.duskZenith,c).lerp(zh.nightZenith,s).lerp(zh.dreadZenith,l*(1-s*.5)),p=this.tmpColor2.copy(zh.clearHorizon).lerp(zh.duskHorizon,c).lerp(zh.nightHorizon,s).lerp(zh.dreadHorizon,l*(1-s*.6));n.uSkyZenith.value.copy(f),n.uSkyHorizon.value.copy(p),this.skyMat.uniforms.uNight.value=s,this.skyMat.uniforms.uDread.value=l,this.skyMat.uniforms.uHaze.value=Xu(t.haze+t.dust*.8);let m=q(-3,8,r);this.lightDir.copy(Bh).lerp(this.realSun,m).normalize(),this.lightDir.y<.05&&(this.lightDir.y=.05),this.lightDir.normalize(),n.uSunDir.value.copy(this.lightDir);let h=this.sunCol.copy(zh.sunNoon).lerp(zh.sunLow,q(30,3,r));h.multiplyScalar(m*(1-.72*l)),h.add(this.moonCol.copy(zh.moon).multiplyScalar((1-m)*.32*(1-.7*l))),n.uSunColor.value.copy(h),this.sun.color.copy(h),this.sun.intensity=3.1+this.flash*2.5,this.hemi.color.copy(p).lerp(f,.4),this.hemi.groundColor.copy(zh.groundBounce).multiplyScalar(.4+.6*o),this.hemi.intensity=(.08+.95*o)*(1-.45*l)+this.flash*1.2;let g=Xu(o*(1-.55*l))+this.flash;n.uDaylight.value=g,n.uNight.value=s;let _=e.camera.position,v=this.shadowExtent*2/Math.max(256,this.sun.shadow.mapSize.x),y=Math.round(_.x/v)*v,b=Math.round(_.z/v)*v;this.sun.target.position.set(y,_.y-5,b),this.sun.position.set(y,_.y-5,b).addScaledVector(this.lightDir,450),this.sun.target.updateMatrixWorld(),uu(this.sun.shadow);let x=this.fogCol.copy(p).multiplyScalar(.85+.15*o);n.uFogColor.value.copy(x),this.fog.color.copy(x);let S=28e-5+t.haze*.0011+t.dust*.0042+l*.0011+t.quake*8e-4;this.fog.density=$u(this.fog.density,S,3,e.dt>0?e.dt:1);let C=q(.1,.25,u)*(1-q(.3,.7,u));this.gust=$u(this.gust,C,4,e.dt>0?e.dt:1);let w=e.time,T=(.22+.12*Math.sin(w*.13))*(1-.85*l)+this.gust*1.6;n.uWind.value.set(Math.cos(.5)*T,Math.sin(.5)*T),this.exposure=1+s*.9+l*.25,this.sky.position.copy(_)}windStrength(){return this.u.uWind.value.length()}setQuality(e){}dispose(){this.sky.geometry.dispose(),this.skyMat.dispose(),this.sun.dispose(),this.hemi.dispose(),this.scene.fog===this.fog&&(this.scene.fog=null),this.object.clear()}};function Wh(e,t,n){let r=Math.floor(e.sampleRate*t),i=e.createBuffer(2,r,e.sampleRate);for(let e=0;e<2;e++){let t=i.getChannelData(e),a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let e=0;e<r;e++){let r=Math.random()*2-1;n===`white`?t[e]=r*.5:n===`brown`?(f=(f+.02*r)/1.02,t[e]=f*3.2):(a=.99886*a+r*.0555179,o=.99332*o+r*.0750759,s=.969*s+r*.153852,c=.8665*c+r*.3104856,l=.55*l+r*.5329522,u=-.7616*u-r*.016898,t[e]=(a+o+s+c+l+u+d+r*.5362)*.11,d=r*.115926)}let p=Math.min(2048,Math.floor(r/8));for(let e=0;e<p;e++){let n=e/p;t[r-p+e]=t[r-p+e]*(1-n)+t[e]*n}}return i}function Gh(e,t,n){let r=Math.floor(e.sampleRate*t),i=e.createBuffer(2,r,e.sampleRate);for(let e=0;e<2;e++){let t=i.getChannelData(e);for(let e=0;e<r;e++)t[e]=(Math.random()*2-1)*(1-e/r)**n}return i}var Kh=class{constructor(){K(this,`state`,`locked`),K(this,`ctx`,null),K(this,`master`,null),K(this,`bus`,null),K(this,`reverbSend`,null),K(this,`noise`,null),K(this,`layers`,{}),K(this,`sources`,[]),K(this,`oscillators`,[]),K(this,`cricketGain`,null),K(this,`drone`,null),K(this,`enabled`,!0),K(this,`volume`,.8),K(this,`suspendedByApp`,!1),K(this,`lastBlast`,0),K(this,`gustTimer`,5),K(this,`gustEnd`,0),K(this,`lifeTimer`,1.5),K(this,`shuffleTimer`,0),K(this,`birdTimer`,2),K(this,`cricketTimer`,0),K(this,`waterTimer`,0),K(this,`stoneTimer`,0),K(this,`grumbleTimer`,8)}async unlock(){try{if(!this.ctx){let e=window,t=e.AudioContext??e.webkitAudioContext;if(!t)return this.state=`unavailable`,!1;this.ctx=new t({latencyHint:`playback`}),this.build(),this.ctx.onstatechange=()=>this.syncState()}return this.ctx.state!==`running`&&!this.suspendedByApp&&await this.ctx.resume(),this.syncState(),this.ctx.state===`running`}catch{return this.syncState(),!1}}syncState(){let e=this.ctx;e&&(this.state=e.state===`running`?`running`:this.suspendedByApp?`suspended`:`locked`)}setEnabled(e){this.enabled=e,this.applyMaster()}setVolume(e){this.volume=Xu(e),this.applyMaster()}applyMaster(){if(this.ctx&&this.master)try{this.master.gain.setTargetAtTime(this.enabled?this.volume:0,this.ctx.currentTime,.15)}catch{}}suspend(){this.suspendedByApp=!0;try{this.ctx?.suspend()}catch{}this.syncState()}resume(){this.suspendedByApp=!1;try{this.ctx&&this.ctx.state!==`running`&&this.ctx.resume()}catch{}this.syncState()}build(){let e=this.ctx;this.master=e.createGain(),this.master.gain.value=0;let t=e.createDynamicsCompressor();t.threshold.value=-16,t.ratio.value=4,this.bus=e.createGain(),this.bus.gain.value=.9,this.bus.connect(t),t.connect(this.master),this.master.connect(e.destination);try{let t=e.createConvolver();t.buffer=Gh(e,3.6,2.4),this.reverbSend=e.createGain(),this.reverbSend.gain.value=.4,this.reverbSend.connect(t),t.connect(this.bus)}catch{this.reverbSend=null}this.noise={white:Wh(e,4,`white`),pink:Wh(e,4,`pink`),brown:Wh(e,5,`brown`)},this.layer(`wind`,`pink`,`bandpass`,900,1.4),this.layer(`crowd`,`pink`,`bandpass`,520,1.3),this.layer(`rumble`,`brown`,`lowpass`,110,.7);let n=e.createOscillator();n.type=`sine`,n.frequency.value=4300;let r=e.createGain();r.gain.value=0;let i=e.createOscillator();i.frequency.value=26;let a=e.createGain();a.gain.value=.5,i.connect(a),a.connect(r.gain),this.cricketGain=e.createGain(),this.cricketGain.gain.value=0,n.connect(r),r.connect(this.cricketGain),this.cricketGain.connect(this.bus),n.start(),i.start(),this.oscillators.push(n,i),this.drone=e.createGain(),this.drone.gain.value=0;let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.value=200;for(let t of[41,41.6,61.5]){let n=e.createOscillator();n.type=`sine`,n.frequency.value=t,n.connect(o),n.start(),this.oscillators.push(n)}o.connect(this.drone),this.drone.connect(this.bus),this.applyMaster()}layer(e,t,n,r,i){let a=this.ctx,o=a.createBufferSource();o.buffer=this.noise[t],o.loop=!0;let s=a.createBiquadFilter();s.type=n,s.frequency.value=r,s.Q.value=i;let c=a.createGain();c.gain.value=0,o.connect(s),s.connect(c),c.connect(this.bus),o.start(0,Math.random()*3),this.sources.push(o),this.layers[e]={gain:c,filter:s,level:0}}set(e,t,n=.4){let r=this.layers[e];if(r&&this.ctx&&!(Math.abs(r.level-t)<.002)){r.level=t;try{r.gain.gain.setTargetAtTime(t,this.ctx.currentTime,n)}catch{}}}update(e,t){let n=this.ctx,r=e.env,i=r.blast>=.07&&this.lastBlast<.07&&r.blast<.4;if(this.lastBlast=r.blast,!n||n.state!==`running`||!this.enabled||!this.bus)return;i&&this.cry();let a=this.bus,o=n.currentTime,s=e.dt,c=e.camera.position,l=e.viewer.indoors,u=q(-4,10,r.sunElevation),d=1-q(-8,-1,r.sunElevation),f=r.life*(1-q(.05,.2,r.blast)),p=r.dread>.3||r.quake>.01||r.blast>.01&&r.blast<.9,m=Math.hypot(c.x-vd.center[0],c.z-vd.center[1]),h=this.layers.wind;if(p&&o<this.gustEnd){let e=h.gain.gain;e.cancelScheduledValues(o),e.setValueAtTime(e.value,o),e.linearRampToValueAtTime(0,o+1.5),this.gustEnd=o}if(this.gustTimer-=s,!p&&this.gustTimer<=0&&o>this.gustEnd){let e=Xu(t*1.5),n=1.5+Math.random()*2.5,r=(.012+.03*e)*(l?.3:1),i=h.gain.gain;i.cancelScheduledValues(o),i.setValueAtTime(i.value,o),i.linearRampToValueAtTime(r,o+2.5),i.setValueAtTime(r,o+2.5+n),i.linearRampToValueAtTime(0,o+6.5+n);let a=h.filter.frequency;a.cancelScheduledValues(o),a.setValueAtTime(700+Math.random()*300,o),a.linearRampToValueAtTime(1100+Math.random()*500,o+2.5+n*.5),a.linearRampToValueAtTime(750,o+6.5+n),this.gustEnd=o+6.5+n,this.gustTimer=6.5+n+(12+Math.random()*18)*(1-.6*e)}let g=f*(1-q(60,260,m))*Xu(u*1.3)*(1-r.crowd*.6)*(l?.4:1);g>.05&&(this.lifeTimer-=s,this.lifeTimer<=0&&(this.lifeTimer=1.6+Math.random()*4.5,this.dailySound(g)));let _=r.crowd*f*(1-q(20,160,m))*(l?.3:1);if(this.set(`crowd`,_*.035,.8),_>.03)for(this.shuffleTimer-=s;this.shuffleTimer<=0;)this.shuffleTimer+=1/(5+20*_),this.envNoise(`pink`,`bandpass`,500+Math.random()*900,1.1,(.01+Math.random()*.018)*_,.004,.05+Math.random()*.06,a,Math.random()*.05);let v=Math.hypot(c.x-bd.center[0],c.z-bd.center[1]),y=Math.max(r.camelDrink*r.camel,r.waterDay<0?-r.waterDay*f:0)*(1-q(8,50,v));if(y>.05&&(this.waterTimer-=s,this.waterTimer<=0&&(this.waterTimer=1.4+Math.random()*3,this.splash(y))),this.cricketTimer-=s,d*f>.2&&!p&&this.cricketTimer<=0&&this.cricketGain){this.cricketTimer=1.2+Math.random()*3.5;let e=.004*d*(l?.4:1),t=.25+Math.random()*.35,n=this.cricketGain.gain;n.cancelScheduledValues(o),n.setValueAtTime(0,o),n.linearRampToValueAtTime(e,o+.03),n.setValueAtTime(e,o+t),n.linearRampToValueAtTime(0,o+t+.05)}if(u>.6&&f>.3&&!p&&(this.birdTimer-=s,this.birdTimer<=0&&(this.birdTimer=2.5+Math.random()*6,this.chirp())),this.drone)try{this.drone.gain.setTargetAtTime(r.dread*.08*(1-q(.3,.8,r.blast)),o,1.2)}catch{}if(this.set(`rumble`,Xu(r.quake*1.2)*.32,.6),(r.quake>.2||r.ruin>.1&&r.ruin<.8)&&(this.stoneTimer-=s,this.stoneTimer<=0)){this.stoneTimer=.2+Math.random()*.6;let e=Math.max(r.quake,.5),t=1+Math.floor(Math.random()*2);for(let n=0;n<t;n++){let t=Math.random()*.2;this.envNoise(`brown`,`lowpass`,300+Math.random()*300,.8,.12*e,.004,.25+Math.random()*.3,a,t),this.envNoise(`white`,`bandpass`,1400+Math.random()*800,1,.03*e,.002,.12,this.reverbSend??a,t)}}let b=Math.hypot(c.x-e.camel.position.x,c.z-e.camel.position.z);r.camel>.8&&r.camelFall<.1&&b<25&&(this.grumbleTimer-=s,this.grumbleTimer<=0&&(this.grumbleTimer=9+Math.random()*12,this.grumble(1-b/25)))}footfall(e){let t=this.ctx;if(!t||t.state!==`running`||!this.enabled||e>40||!this.bus)return;let n=1-e/40;this.envNoise(`pink`,`bandpass`,650,.9,.05*n,.005,.1,this.bus),this.envNoise(`brown`,`lowpass`,180,.7,.05*n,.006,.12,this.bus)}cry(){this.bus&&(this.tone(46,22,.55,.06,5.5,this.bus),this.tone(70,30,.3,.05,3.5,this.bus,`triangle`),this.envNoise(`brown`,`lowpass`,260,.7,.9,.05,6.5,this.bus),this.reverbSend&&(this.envNoise(`pink`,`bandpass`,420,.6,.35,.25,5,this.reverbSend),this.envNoise(`white`,`highpass`,1800,.5,.08,.02,2.4,this.reverbSend)))}dailySound(e){let t=this.bus,n=e*(.5+Math.random()*.5),r=Math.random();if(r<.4){let e=2+Math.floor(Math.random()*4),r=700+Math.random()*500,i=.28+Math.random()*.25;for(let a=0;a<e;a++)this.envNoise(`white`,`bandpass`,r,4,.05*n,.002,.06,t,a*i),this.tone(170+Math.random()*40,120,.025*n,.002,.08,t,`sine`,a*i)}else if(r<.7){let e=1+Math.floor(Math.random()*2);for(let r=0;r<e;r++){let e=1800+Math.random()*1400;this.tone(e,e*.98,.012*n,.001,.12,t,`triangle`,r*.18),this.envNoise(`white`,`bandpass`,e*1.6,6,.012*n,.001,.04,t,r*.18)}}else{let e=3+Math.floor(Math.random()*4);for(let r=0;r<e;r++)this.envNoise(`white`,`bandpass`,2600+Math.random()*800,3,.03*n,.001,.035,this.reverbSend??t,r*(.42+Math.random()*.1))}}chirp(){let e=2+Math.floor(Math.random()*3),t=2600+Math.random()*1600;for(let n=0;n<e;n++)this.tone(t,t*(1.25+Math.random()*.3),.012,.01,.09,this.bus,`sine`,n*.14)}splash(e){let t=e*(.6+Math.random()*.4);this.envNoise(`pink`,`bandpass`,1300+Math.random()*600,1.2,.03*t,.02,.35+Math.random()*.4,this.bus),this.envNoise(`white`,`bandpass`,3200,2,.008*t,.005,.15,this.bus,.05)}grumble(e){let t=this.ctx,n=t.currentTime,r=t.createOscillator();r.type=`sawtooth`,r.frequency.setValueAtTime(92,n),r.frequency.linearRampToValueAtTime(76,n+.9);let i=t.createBiquadFilter();i.type=`bandpass`,i.frequency.value=420,i.Q.value=3;let a=t.createGain();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.03*e,n+.15),a.gain.linearRampToValueAtTime(.018*e,n+.7),a.gain.exponentialRampToValueAtTime(1e-4,n+1.1),r.connect(i),i.connect(a),a.connect(this.bus),r.start(n),r.stop(n+1.2)}envNoise(e,t,n,r,i,a,o,s,c=0){let l=this.ctx;if(!l||!this.noise)return;let u=l.currentTime+c,d=l.createBufferSource();d.buffer=this.noise[e];let f=l.createBiquadFilter();f.type=t,f.frequency.value=n,f.Q.value=r;let p=l.createGain();p.gain.setValueAtTime(1e-4,u),p.gain.linearRampToValueAtTime(i,u+a),p.gain.exponentialRampToValueAtTime(1e-4,u+a+o),d.connect(f),f.connect(p),p.connect(s),d.start(u,Math.random()*2),d.stop(u+a+o+.1)}tone(e,t,n,r,i,a,o=`sine`,s=0){let c=this.ctx;if(!c)return;let l=c.currentTime+s,u=c.createOscillator();u.type=o,u.frequency.setValueAtTime(e,l),u.frequency.exponentialRampToValueAtTime(Math.max(1,t),l+r+i);let d=c.createGain();d.gain.setValueAtTime(1e-4,l),d.gain.linearRampToValueAtTime(n,l+r),d.gain.exponentialRampToValueAtTime(1e-4,l+r+i),u.connect(d),d.connect(a),u.start(l),u.stop(l+r+i+.1)}dispose(){try{for(let e of this.sources)e.stop();for(let e of this.oscillators)e.stop();this.ctx?.close()}catch{}this.ctx=null,this.state=`unavailable`}},qh={walk:[`M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z`,`M9 21l2-6 3 3v3`,`M7 11l3-4 3 1 2 3 3 1`,`M10 7l1 5`],mouse:[`M12 3a6 6 0 0 0-6 6v6a6 6 0 0 0 12 0V9a6 6 0 0 0-6-6z`,`M12 7v4`],plus:[`M12 5v14`,`M5 12h14`],minus:[`M5 12h14`],up:[`M12 19V5`,`M5 12l7-7 7 7`],down:[`M12 5v14`,`M19 12l-7 7-7-7`]},Jh=`http://www.w3.org/2000/svg`;function Yh(e){let t=document.createElementNS(Jh,`svg`);t.setAttribute(`viewBox`,`0 0 24 24`),t.setAttribute(`aria-hidden`,`true`),t.setAttribute(`focusable`,`false`),t.setAttribute(`class`,`hc-icon`);for(let n of qh[e]){let e=document.createElementNS(Jh,`path`);e.setAttribute(`d`,n),t.appendChild(e)}return t}function Xh(e,...t){let n=document.createElement(`div`);return n.className=e,n.append(...t),n}function Zh(e){let t=document.createElement(`button`);if(t.type=`button`,t.className=`hc-button ${e.className??``}`.trim(),e.icon&&t.append(Yh(e.icon)),e.text!==void 0){let n=document.createElement(`span`);n.className=`hc-button__text`,n.textContent=e.text,t.append(n)}return e.label&&t.setAttribute(`aria-label`,e.label),e.onClick&&t.addEventListener(`click`,e.onClick),t}var Qh=class{constructor(e,t,n,r,i,a={}){K(this,`texts`,void 0),K(this,`root`,void 0),K(this,`bottomLeft`,void 0),K(this,`hint`,null),K(this,`crosshair`,void 0),K(this,`mouseLookButton`,null),K(this,`fastButton`,null),K(this,`riseGroup`,null),K(this,`zoomLevel`,void 0),K(this,`zoomIn`,void 0),K(this,`zoomOut`,void 0),K(this,`fast`,!1),this.texts=n,this.bottomLeft=Xh(`hc-bottom-left`);let o=Xh(`hc-bottom-right`);t.isTouch&&(this.fastButton=Zh({text:n.walkFaster,icon:`walk`,onClick:()=>{this.fast=!this.fast,this.fastButton?.setAttribute(`aria-pressed`,String(this.fast)),r.onFastToggle(this.fast)}}),this.fastButton.setAttribute(`aria-pressed`,`false`),this.bottomLeft.append(this.fastButton)),t.hasFinePointer&&(this.hint=Xh(`hc-hint`),this.hint.textContent=a.hint??n.desktopHint,t.pointerLock&&(this.mouseLookButton=Zh({text:n.mouseLook,icon:`mouse`,className:`hc-button--small`,onClick:()=>r.onMouseLook()}),o.append(this.mouseLookButton))),this.zoomIn=Zh({icon:`plus`,className:`hc-button--icon`,label:n.zoomIn,onClick:()=>r.onZoom(Nu.zoomStep)}),this.zoomOut=Zh({icon:`minus`,className:`hc-button--icon`,label:n.zoomOut,onClick:()=>r.onZoom(1/Nu.zoomStep)}),this.zoomLevel=Zh({text:`1×`,className:`hc-button--icon hc-zoom__level`,onClick:()=>r.onZoom(0)}),this.zoomLevel.hidden=!0;let s=Xh(`hc-zoom`,this.zoomIn,this.zoomLevel,this.zoomOut);s.setAttribute(`role`,`group`),s.setAttribute(`aria-label`,n.zoom);let{rise:c}=a,l=r.onRise?.bind(r);t.isTouch&&c&&l?(this.riseGroup=Xh(`hc-zoom`,this.holdButton(`up`,c.up,1,l),this.holdButton(`down`,c.down,-1,l)),o.prepend(Xh(`hc-row`,this.riseGroup,s))):o.prepend(s),this.crosshair=Xh(`hc-crosshair`),this.crosshair.hidden=!0,this.crosshair.setAttribute(`aria-hidden`,`true`),this.root=Xh(`hc-controls`,this.bottomLeft,o,this.crosshair),this.root.dir=i,this.root.classList.toggle(`hc-controls--touch`,t.isTouch),this.hint&&this.root.append(this.hint),this.setZoom(1),e.appendChild(this.root)}holdButton(e,t,n,r){let i=Zh({icon:e,className:`hc-button--icon hc-button--hold`,label:t}),a=()=>r(0);i.addEventListener(`pointerdown`,e=>{e.preventDefault(),r(n)});for(let e of[`pointerup`,`pointercancel`,`pointerleave`,`blur`])i.addEventListener(e,a);return i.addEventListener(`contextmenu`,e=>e.preventDefault()),i}setVisible(e){this.root.hidden=!e}setRiseVisible(e){this.riseGroup&&(this.riseGroup.hidden=!e)}setZoom(e){let t=e<1.05?1:Math.round(e*10)/10;this.zoomLevel.hidden=t===1;let n=`${t}×`,r=this.zoomLevel.querySelector(`.hc-button__text`);r&&r.textContent!==n&&(r.textContent=n),this.zoomLevel.setAttribute(`aria-label`,this.texts.zoomReset.replace(`{level}`,String(t))),this.zoomIn.disabled=e>=Nu.maxZoom-.01,this.zoomOut.disabled=e<=1.01}setPointerLocked(e){this.crosshair.hidden=!e,this.mouseLookButton?.setAttribute(`aria-pressed`,String(e))}setHint(e){this.hint&&(this.hint.textContent=e,this.hint.classList.remove(`is-hidden`))}dismissHint(){this.hint?.classList.add(`is-hidden`)}remove(){this.root.remove()}};function $h(e){try{return typeof window.matchMedia==`function`&&window.matchMedia(e).matches}catch{return!1}}function eg(){let e=navigator.maxTouchPoints>0||`ontouchstart`in window;return{isTouch:e,hasFinePointer:$h(`(any-pointer: fine)`)||!e&&!$h(`(pointer: coarse)`),pointerLock:`requestPointerLock`in Element.prototype}}var tg=class{constructor(e,t){K(this,`onActivity`,void 0),K(this,`element`,void 0),K(this,`x`,0),K(this,`y`,0),K(this,`knob`,void 0),K(this,`pointerId`,null),K(this,`center`,{x:0,y:0}),K(this,`radius`,1),K(this,`controller`,new AbortController),this.onActivity=t,this.element=document.createElement(`div`),this.element.className=`hc-joystick`,this.element.setAttribute(`aria-hidden`,`true`),this.knob=document.createElement(`div`),this.knob.className=`hc-joystick__knob`,this.element.appendChild(this.knob),e.appendChild(this.element)}get active(){return this.pointerId!==null}attach(){let e=this.element,t=this.controller.signal;e.addEventListener(`pointerdown`,t=>{if(this.pointerId!==null)return;this.pointerId=t.pointerId;let n=e.getBoundingClientRect();this.center={x:n.left+n.width/2,y:n.top+n.height/2},this.radius=n.width/2;try{e.setPointerCapture(t.pointerId)}catch{}e.classList.add(`is-active`),this.update(t.clientX,t.clientY),t.preventDefault()},{signal:t}),e.addEventListener(`pointermove`,e=>{e.pointerId===this.pointerId&&this.update(e.clientX,e.clientY)},{signal:t});let n=e=>{e.pointerId===this.pointerId&&this.release()};e.addEventListener(`pointerup`,n,{signal:t}),e.addEventListener(`pointercancel`,n,{signal:t}),e.addEventListener(`lostpointercapture`,n,{signal:t}),e.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1,signal:t}),e.addEventListener(`contextmenu`,e=>e.preventDefault(),{signal:t})}release(){this.pointerId=null,this.x=0,this.y=0,this.knob.style.transform=``,this.element.classList.remove(`is-active`)}setVisible(e){this.element.hidden=!e,e||this.release()}detach(){this.controller.abort(),this.element.remove()}update(e,t){let n=e-this.center.x,r=t-this.center.y,i=Math.hypot(n,r),a=this.radius*.72;i>a&&(n=n/i*a,r=r/i*a),this.knob.style.transform=`translate(${n.toFixed(1)}px, ${r.toFixed(1)}px)`;let o=n/a,s=-r/a,c=Math.hypot(o,s);if(c<Pu.joystickDeadZone)o=0,s=0;else{let e=(c-Pu.joystickDeadZone)/(1-Pu.joystickDeadZone);o=o/c*e,s=s/c*e}this.x=o,this.y=s,this.onActivity()}},ng={KeyW:`forward`,ArrowUp:`forward`,KeyS:`back`,ArrowDown:`back`,KeyA:`left`,ArrowLeft:`left`,KeyD:`right`,ArrowRight:`right`},rg=new Set([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`]);function ig(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}var ag=class{constructor(e,t){K(this,`isBlocked`,void 0),K(this,`onActivity`,void 0),K(this,`pressed`,new Set),K(this,`shift`,!1),K(this,`controller`,new AbortController),this.isBlocked=e,this.onActivity=t}attach(){let e=this.controller.signal;window.addEventListener(`keydown`,e=>{e.key===`Shift`&&(this.shift=!0),!(e.ctrlKey||e.metaKey||e.altKey)&&(ng[e.code]??ng[e.key])&&!this.isBlocked(e)&&(this.pressed.add(ng[e.code]?e.code:e.key),rg.has(e.key)&&e.preventDefault(),this.onActivity())},{signal:e}),window.addEventListener(`keyup`,e=>{e.key===`Shift`&&(this.shift=!1),this.pressed.delete(e.code),this.pressed.delete(e.key)},{signal:e});let t=()=>{this.pressed.clear(),this.shift=!1};window.addEventListener(`blur`,t,{signal:e}),document.addEventListener(`visibilitychange`,t,{signal:e})}reset(){this.pressed.clear()}get active(){return this.pressed.size>0}intent(){let e=0,t=0;for(let n of this.pressed)switch(ng[n]){case`forward`:t+=1;break;case`back`:--t;break;case`left`:--e;break;case`right`:e+=1}return{x:Math.max(-1,Math.min(1,e)),y:Math.max(-1,Math.min(1,t)),fast:this.shift}}detach(){this.controller.abort()}},og=450,sg=12,cg=class{constructor(e,t){K(this,`element`,void 0),K(this,`callbacks`,void 0),K(this,`sensitivity`,1),K(this,`reverse`,!1),K(this,`drag`,null),K(this,`pinch`,null),K(this,`touches`,new Map),K(this,`gestureScale`,1),K(this,`lastClick`,{time:-1/0,x:0,y:0}),K(this,`pendingYaw`,0),K(this,`pendingPitch`,0),K(this,`locked`,!1),K(this,`controller`,new AbortController),this.element=e,this.callbacks=t}get isPointerLocked(){return this.locked}get isDragging(){return this.drag!==null&&this.drag.moved}attach(){let e=this.element,t=this.controller.signal;e.addEventListener(`pointerdown`,e=>this.onPointerDown(e),{signal:t}),e.addEventListener(`pointermove`,e=>this.onPointerMove(e),{signal:t}),e.addEventListener(`pointerup`,e=>this.onPointerUp(e,!0),{signal:t}),e.addEventListener(`pointercancel`,e=>this.onPointerUp(e,!1),{signal:t}),e.addEventListener(`lostpointercapture`,e=>this.onPointerUp(e,!1),{signal:t}),e.addEventListener(`pointerleave`,()=>this.callbacks.onHover(null,null),{signal:t}),e.addEventListener(`contextmenu`,e=>e.preventDefault(),{signal:t}),e.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1,signal:t}),e.addEventListener(`wheel`,e=>{e.preventDefault();let t=e.deltaMode===1?40:e.deltaMode===2?800:1,n=e.ctrlKey?.01:.0015;this.callbacks.onZoom(Math.exp(-e.deltaY*t*n))},{passive:!1,signal:t}),e.addEventListener(`gesturestart`,e=>{e.preventDefault(),this.gestureScale=1},{signal:t}),e.addEventListener(`gesturechange`,e=>{e.preventDefault();let t=e.scale??1;this.touches.size===0&&t>0&&this.callbacks.onZoom(t/this.gestureScale),this.gestureScale=t},{signal:t}),document.addEventListener(`pointerlockchange`,()=>{this.locked=document.pointerLockElement===e,this.callbacks.onPointerLockChange(this.locked)},{signal:t}),document.addEventListener(`mousemove`,e=>this.onLockedMove(e),{signal:t})}consume(){let e={yaw:this.pendingYaw,pitch:this.pendingPitch};return this.pendingYaw=0,this.pendingPitch=0,e}async requestPointerLock(){let e=this.element;if(typeof e.requestPointerLock!=`function`)return!1;try{let t=e.requestPointerLock();return t&&typeof t.then==`function`&&await t,!0}catch{return!1}}exitPointerLock(){document.pointerLockElement===this.element&&document.exitPointerLock?.()}detach(){this.exitPointerLock(),this.controller.abort()}onPointerDown(e){if(this.locked){if(e.button===0){let e=this.element.getBoundingClientRect(),t=e.left+e.width/2,n=e.top+e.height/2;this.callbacks.onTap(t,n,!0),this.registerClick(t,n)}}else if(e.pointerType===`touch`&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.drag){if(e.pointerType===`touch`&&this.drag.pointerType===`touch`&&!this.pinch){let t=this.touches.get(this.drag.pointerId);if(t){this.pinch={a:this.drag.pointerId,b:e.pointerId,distance:Math.hypot(e.clientX-t.x,e.clientY-t.y)},this.drag.moved=!0;try{this.element.setPointerCapture(e.pointerId)}catch{}}}}else if(e.pointerType!==`mouse`||e.button===0||e.button===2){this.drag={pointerId:e.pointerId,pointerType:e.pointerType,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,startTime:performance.now(),moved:!1};try{this.element.setPointerCapture(e.pointerId)}catch{}e.pointerType===`mouse`&&e.preventDefault()}}onPointerMove(e){if(this.locked)return;e.pointerType===`touch`&&this.touches.has(e.pointerId)&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY});let t=this.pinch;if(t){let e=this.touches.get(t.a),n=this.touches.get(t.b);if(e&&n){let r=Math.hypot(e.x-n.x,e.y-n.y);t.distance>0&&r>0&&this.callbacks.onZoom(r/t.distance),t.distance=r,this.callbacks.onActivity()}return}let n=this.drag;if(!n||e.pointerId!==n.pointerId){!n&&e.pointerType===`mouse`&&this.callbacks.onHover(e.clientX,e.clientY);return}let r=e.clientX-n.lastX,i=e.clientY-n.lastY;if(n.lastX=e.clientX,n.lastY=e.clientY,!n.moved&&Math.hypot(e.clientX-n.startX,e.clientY-n.startY)>Pu.tapMaxMove&&(n.moved=!0),!n.moved)return;let a=(n.pointerType===`mouse`?Nu.mouseDragSensitivity:Nu.touchSensitivity)*this.sensitivity*(this.reverse?-1:1);this.pendingYaw-=r*a,this.pendingPitch-=i*a,this.callbacks.onActivity()}onPointerUp(e,t){if(this.touches.delete(e.pointerId),this.pinch&&(e.pointerId===this.pinch.a||e.pointerId===this.pinch.b)){this.pinch=null,this.drag=null;return}let n=this.drag;if(n&&e.pointerId===n.pointerId){this.drag=null;try{this.element.hasPointerCapture(e.pointerId)&&this.element.releasePointerCapture(e.pointerId)}catch{}t&&e.type===`pointerup`&&!n.moved&&performance.now()-n.startTime<Pu.tapMaxMs&&(n.pointerType!==`mouse`||e.button===0)&&(this.callbacks.onTap(e.clientX,e.clientY,n.pointerType!==`touch`),n.pointerType!==`touch`&&this.registerClick(e.clientX,e.clientY))}}registerClick(e,t){let n=performance.now(),r=this.lastClick;n-r.time<og&&Math.hypot(e-r.x,t-r.y)<sg?(this.lastClick={time:-1/0,x:0,y:0},this.callbacks.onDoubleClick(e,t)):this.lastClick={time:n,x:e,y:t}}onLockedMove(e){if(!this.locked)return;let t=Nu.pointerLockSensitivity*this.sensitivity;Math.abs(e.movementX)>300||Math.abs(e.movementY)>300||(this.pendingYaw-=e.movementX*t,this.pendingPitch-=e.movementY*t,this.callbacks.onActivity())}},lg=class{constructor(e,t,n){K(this,`renderer`,void 0),K(this,`scene`,void 0),K(this,`camera`,void 0),K(this,`pixel`,void 0),K(this,`bytes`,void 0),K(this,`eye`,new eo),K(this,`flat`,new to(-1,1,1,-1,0,1)),K(this,`quad`,new Jn),K(this,`material`,void 0),K(this,`geometry`,new oa(2,2)),K(this,`data`,new Uint8Array(4)),this.renderer=e,this.scene=t,this.camera=n;let r=new Xi(1,1,w);this.pixel=new ln(1,1,{depthTexture:r,minFilter:p,magFilter:p}),this.bytes=new ln(1,1,{depthBuffer:!1,minFilter:p,magFilter:p}),this.material=new _a({uniforms:{depth:{value:r}},vertexShader:`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
        uniform highp sampler2D depth;
        void main() {
          highp float v = clamp(texture2D(depth, vec2(0.5)).r, 0.0, 1.0) * 255.0;
          highp vec4 p;
          p.x = min(floor(v), 254.0); v = (v - p.x) * 255.0;
          p.y = min(floor(v), 254.0); v = (v - p.y) * 255.0;
          p.z = min(floor(v), 254.0); v = (v - p.z) * 255.0;
          p.w = floor(v);
          gl_FragColor = p / 255.0;
        }`,depthTest:!1,depthWrite:!1,toneMapped:!1});let i=new di(this.geometry,this.material);i.frustumCulled=!1,this.quad.add(i)}pick(e,t,n){let r=n.getBoundingClientRect();if(r.width===0||r.height===0)return null;let i=(e-r.left)/r.width,a=(t-r.top)/r.height;if(i<0||i>1||a<0||a>1)return null;let{camera:o,eye:s,renderer:c}=this;o.updateMatrixWorld(),s.copy(o,!1);let l=o.view?.enabled?o.view:{fullWidth:r.width,fullHeight:r.height,offsetX:0,offsetY:0,width:r.width,height:r.height},u=l.width/r.width,d=l.height/r.height;s.setViewOffset(l.fullWidth,l.fullHeight,l.offsetX+i*l.width-u/2,l.offsetY+a*l.height-d/2,u,d),s.updateMatrixWorld(!0);let f=c.getRenderTarget(),{autoClear:p}=c,m=c.shadowMap.autoUpdate;c.autoClear=!0,c.shadowMap.autoUpdate=!1;try{c.setRenderTarget(this.pixel),c.render(this.scene,s),c.setRenderTarget(this.bytes),c.render(this.quad,this.flat),c.readRenderTargetPixels(this.bytes,0,0,1,1,this.data)}finally{c.setRenderTarget(f),c.autoClear=p,c.shadowMap.autoUpdate=m}let[h,g,_,v]=this.data,y=h/255+g/255**2+_/255**3+v/255**4;return y>=.9999999?null:new z(0,0,y*2-1).unproject(s)}dispose(){this.pixel.depthTexture?.dispose(),this.pixel.dispose(),this.bytes.dispose(),this.material.dispose(),this.geometry.dispose()}},ug=3.5,dg=1.35,fg=class{constructor(e){K(this,`camera`,void 0),K(this,`yaw`,0),K(this,`pitch`,0),K(this,`rest`,0),K(this,`turned`,!1),K(this,`story`,new Ht),K(this,`euler`,new xn(0,0,0,`YXZ`)),this.camera=e}look(e,t){(e!==0||t!==0)&&(this.yaw+=e,this.pitch+=t,this.rest=ug)}before(){this.turned&&this.camera.quaternion.copy(this.story),this.turned=!1}after(e){if(this.yaw!==0||this.pitch!==0){if(this.rest-=e,this.rest<0){this.yaw=Math.atan2(Math.sin(this.yaw),Math.cos(this.yaw));let t=Math.exp(-2.2*e);if(this.yaw*=t,this.pitch*=t,Math.abs(this.yaw)+Math.abs(this.pitch)<1e-4){this.yaw=this.pitch=0;return}}this.story.copy(this.camera.quaternion),this.turned=!0,this.euler.setFromQuaternion(this.story,`YXZ`),this.pitch=Math.max(-1.35-this.euler.x,Math.min(dg-this.euler.x,this.pitch)),this.euler.x+=this.pitch,this.euler.y+=this.yaw,this.camera.quaternion.setFromEuler(this.euler)}}release(){this.yaw=this.pitch=0,this.turned=!1}},pg={en:{desktopHint:`W A S D to move · drag to look · double-click to walk`,mouseLook:`Mouse look`,mouseLookHint:`Mouse look is on — press Esc to release the pointer.`,mouseLookFailed:`Mouse look is not available here. Click and drag to look around instead.`,walkFaster:`Walk faster`,zoom:`Zoom`,zoomIn:`Zoom in`,zoomOut:`Zoom out`,zoomReset:`Zoom {level}× — reset to normal view`,desktopMove:`Move with W A S D or the arrow keys. Hold Shift to walk faster.`,desktopLook:`Click and drag to look around, or turn on mouse look.`,desktopWalk:`Double-click the ground to walk there.`,desktopZoom:`Zoom with the mouse wheel, a trackpad pinch, the + and − keys or the buttons.`,touchMove:`Use the joystick at the bottom left to walk.`,touchLook:`Drag anywhere else on the screen to look around.`,touchZoom:`Pinch with two fingers, or use the + and − buttons, to zoom.`,speed:`Walking speed`,sensitivity:`Look sensitivity`,reverseDrag:`Reverse drag direction`,cantWalk:`There is no way to walk there from here.`},ckb:{desktopHint:`W A S D بۆ جووڵە · ڕاکێشان بۆ سەیرکردن · دوو کرتە بۆ ڕۆیشتن`,mouseLook:`سەیرکردن بە ماوس`,mouseLookHint:`سەیرکردن بە ماوس هەڵکراوە — بۆ ئازادکردنی نیشاندەر Esc دابگرە.`,mouseLookFailed:`سەیرکردن بە ماوس لێرە بەردەست نییە. لە جیاتی ئەوە کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر.`,walkFaster:`خێراتر بڕۆ`,zoom:`زووم`,zoomIn:`نزیککردنەوە`,zoomOut:`دوورخستنەوە`,zoomReset:`زووم {level}× — گەڕانەوە بۆ دیمەنی ئاسایی`,desktopMove:`بە W A S D یان کلیلە تیرەکان بجووڵێ. Shift دابگرە بۆ ئەوەی خێراتر بڕۆیت.`,desktopLook:`کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر، یان سەیرکردن بە ماوس هەڵبکە.`,desktopWalk:`دوو کرتە لەسەر زەوی بکە تا بڕۆیتە ئەوێ.`,desktopZoom:`بە ویلی ماوس، کۆکردنەوەی پەنجە لەسەر تڕاکپاد، کلیلەکانی + و − یان دوگمەکان زووم بکە.`,touchMove:`بۆ ڕۆیشتن جۆیستیکەکەی خوارەوەی لای چەپ بەکاربهێنە.`,touchLook:`لە هەر شوێنێکی تری شاشەکە پەنجە ڕابکێشە بۆ سەیرکردنی دەوروبەر.`,touchZoom:`بۆ زووم، بە دوو پەنجە کۆی بکەرەوە یان بڵاوی بکەرەوە، یان دوگمەکانی + و − بەکاربهێنە.`,speed:`خێراییی ڕۆیشتن`,sensitivity:`هەستیاریی سەیرکردن`,reverseDrag:`پێچەوانەکردنەوەی ئاراستەی ڕاکێشان`,cantWalk:`لێرەوە هیچ ڕێگەیەک نییە بۆ ئەوەی بە پێ بچیتە ئەوێ.`},ar:{desktopHint:`W A S D للحركة · اسحب للنظر · انقر مرتين للمشي`,mouseLook:`النظر بالفأرة`,mouseLookHint:`النظر بالفأرة مفعّل — اضغط Esc لتحرير المؤشر.`,mouseLookFailed:`النظر بالفأرة غير متاح هنا. انقر واسحب للنظر حولك بدلًا من ذلك.`,walkFaster:`المشي السريع`,zoom:`التكبير`,zoomIn:`تكبير`,zoomOut:`تصغير`,zoomReset:`التكبير {level}× — العودة إلى العرض العادي`,desktopMove:`تحرّك بمفاتيح W A S D أو بمفاتيح الأسهم. واضغط مع الاستمرار على Shift لتمشي أسرع.`,desktopLook:`انقر واسحب للنظر حولك، أو شغّل «النظر بالفأرة».`,desktopWalk:`انقر نقرًا مزدوجًا على الأرض لتمشي إليها.`,desktopZoom:`كبّر أو صغّر بعجلة الفأرة، أو بضمّ الإصبعين على لوحة اللمس، أو بمفتاحي + و−، أو بالأزرار.`,touchMove:`استخدم عصا التحكم في أسفل اليسار للمشي.`,touchLook:`اسحب في أي مكان آخر من الشاشة للنظر حولك.`,touchZoom:`باعِد بين إصبعين أو قرّبهما، أو استخدم زرّي + و−، للتكبير والتصغير.`,speed:`سرعة المشي`,sensitivity:`حساسية النظر`,reverseDrag:`عكس اتجاه السحب`,cantWalk:`لا يوجد طريق للمشي إلى هناك من هنا.`}};function mg(e){let t=e.toLowerCase().split(`-`)[0];return t===`ckb`||t===`ku`?pg.ckb:t===`ar`?pg.ar:pg.en}var hg=.5,gg=45,_g=4e5,vg=600,yg=.6,bg=class{constructor(e,t,n){K(this,`ground`,void 0),K(this,`minX`,void 0),K(this,`minZ`,void 0),K(this,`width`,void 0),K(this,`height`,void 0),K(this,`state`,void 0),this.ground=e,this.minX=Math.min(t.x,n.x)-gg,this.minZ=Math.min(t.z,n.z)-gg,this.width=Math.ceil((Math.abs(t.x-n.x)+90)/hg),this.height=Math.ceil((Math.abs(t.z-n.z)+90)/hg),this.state=new Uint8Array(this.width*this.height)}find(e,t,n=3){let r=this.cellIndex(t);if(r<0)return null;let i=t;if(this.blocked(r)){if(r=this.nearestFree(r,Math.ceil(n/hg)),r<0)return null;i=this.centre(r)}let a=this.cellIndex(e);if(a<0||(this.blocked(a)&&(a=this.nearestFree(a,4)),a<0))return null;if(this.lineClear(e,i))return[i];let o=this.search(a,r);if(!o)return null;let s=o.map(e=>this.centre(e));return s.length===0?[i]:(s[s.length-1]=i,this.straighten(e,s))}blocked(e){if(this.state[e]===0){let t=this.centre(e);this.state[e]=this.ground.isFree(t.x,t.z)?1:2}return this.state[e]===2}canStep(e,t){return this.ground.canStep?this.ground.canStep(e,t):Math.abs(this.ground.groundHeight(t.x,t.z)-this.ground.groundHeight(e.x,e.z))<=yg+Math.hypot(t.x-e.x,t.z-e.z)}lineClear(e,t){let n=Math.max(1,Math.ceil(Math.hypot(t.x-e.x,t.z-e.z)/(hg*.4))),r=e;for(let i=1;i<=n;i++){let a=i/n,o={x:e.x+(t.x-e.x)*a,z:e.z+(t.z-e.z)*a},s=this.cellIndex(o);if(s<0||this.blocked(s))return!1;if(i%2==0||i===n){if(!this.canStep(r,o))return!1;r=o}}return!0}cellIndex(e){let t=Math.floor((e.x-this.minX)/hg),n=Math.floor((e.z-this.minZ)/hg);return t<0||n<0||t>=this.width||n>=this.height?-1:n*this.width+t}centre(e){let t=e%this.width;return{x:this.minX+(t+.5)*hg,z:this.minZ+((e-t)/this.width+.5)*hg}}nearestFree(e,t){let{width:n,height:r}=this,i=e%n,a=(e-i)/n,o=-1,s=1/0;for(let e=1;e<=t&&o<0;e++)for(let t=-e;t<=e;t++)for(let c=-e;c<=e;c++){if(Math.max(Math.abs(c),Math.abs(t))!==e)continue;let l=i+c,u=a+t;if(l<0||u<0||l>=n||u>=r)continue;let d=c*c+t*t;d<s&&!this.blocked(u*n+l)&&(o=u*n+l,s=d)}return o}search(e,t){let{width:n,height:r}=this,i=n*r,a=new Float32Array(i).fill(1/0),o=new Int32Array(i),s=new Uint8Array(i),c=t%n,l=(t-c)/n,u=e=>{let t=e%n,r=Math.abs(t-c),i=Math.abs((e-t)/n-l);return Math.max(r,i)+(Math.SQRT2-1)*Math.min(r,i)},d=performance.now()+vg,f=new xg;a[e]=0,o[e]=-1,f.push(e,u(e));let p=0;for(;f.size>0;){let e=f.pop();if(s[e])continue;if(e===t)return this.unwind(o,t);if(s[e]=1,++p>_g||p%512==0&&performance.now()>d)return null;let i=e%n,c=(e-i)/n,l=this.centre(e);for(let t=-1;t<=1;t++)for(let d=-1;d<=1;d++){if(d===0&&t===0)continue;let p=i+d,m=c+t;if(p<0||m<0||p>=n||m>=r)continue;let h=m*n+p;if(s[h]||this.blocked(h))continue;let g=d!==0&&t!==0;if(g&&(this.blocked(c*n+p)||this.blocked(m*n+i)))continue;let _=a[e]+(g?Math.SQRT2:1);_>=a[h]||!this.canStep(l,this.centre(h))||(a[h]=_,o[h]=e,f.push(h,_+u(h)))}}return null}unwind(e,t){let n=[];for(let r=t;r!==-1;r=e[r])n.push(r);return n.reverse(),n.slice(1)}straighten(e,t){let n=[],r=e,i=0;for(;i<t.length;){let e=i;for(;e+1<t.length&&this.lineClear(r,t[e+1]);)e++;n.push(t[e]),r=t[e],i=e+1}return n}},xg=class{constructor(){K(this,`items`,[]),K(this,`priorities`,[])}get size(){return this.items.length}push(e,t){let{items:n,priorities:r}=this,i=n.length;for(n.push(e),r.push(t);i>0;){let e=i-1>>1;if(r[e]<=t)break;n[i]=n[e],r[i]=r[e],i=e}n[i]=e,r[i]=t}pop(){let{items:e,priorities:t}=this,n=e[0],r=e.pop(),i=t.pop(),a=e.length;if(a>0){let n=0;for(;;){let r=2*n+1,o=r+1,s=n,c=i;if(r<a&&t[r]<c&&(s=r,c=t[r]),o<a&&t[o]<c&&(s=o),s===n)break;e[n]=e[s],t[n]=t[s],n=s}e[n]=r,t[n]=i}return n}},Sg=220,Cg=class{constructor(e){K(this,`options`,void 0),K(this,`picker`,void 0),K(this,`ring`,void 0),K(this,`flatRing`,void 0),K(this,`fade`,void 0),K(this,`timer`,0),this.options=e,this.picker=new lg(e.renderer,e.scene,e.camera),this.ring=new di(new sa(.32,.48,40,1).rotateX(-Math.PI/2),new $r({color:`#f0cf55`,transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1,fog:!1})),this.ring.name=`walk-destination`,this.ring.visible=!1,this.ring.renderOrder=1,this.ring.frustumCulled=!1,this.flatRing=Float32Array.from(this.ring.geometry.getAttribute(`position`).array),e.scene.add(this.ring),this.fade=document.createElement(`div`),this.fade.className=`hc-fade`,this.fade.setAttribute(`aria-hidden`,`true`),e.overlay.prepend(this.fade)}go(e,t){let{options:n}=this,{ground:r,walker:i}=n;this.ring.visible=!1;let a=this.picker.pick(e,t,n.view);if(!a)return!1;let o=a.distanceTo(n.camera.position);if(o>Sg||!(n.isFloor?n.isFloor(a,o):Math.abs(a.y-r.groundHeight(a.x,a.z))<.45+o*.012))return!1;let s=n.position(),c=n.route?.(s,a);if(c===void 0&&(c=new bg(r,s,a).find(s,a)),!c||c.length===0)return n.onNoWay(),!0;let l=c[c.length-1];return n.reducedMotion()?(this.fade.classList.add(`is-active`),window.clearTimeout(this.timer),this.timer=window.setTimeout(()=>{n.place(l),this.fade.classList.remove(`is-active`)},260),!0):(i.walkPath(c),this.layRing(l,n.route&&l.x===a.x&&l.z===a.z?a.y:null),!0)}update(){if(!this.ring.visible)return;this.options.walker.isWalkingPath||(this.ring.visible=!1);let e=this.options.movingDestination?.();e&&this.ring.position.set(e.x,e.y+.05,e.z)}layRing(e,t){let{ground:n}=this.options,r=t??n.groundHeight(e.x,e.z),i=this.ring.geometry.getAttribute(`position`);for(let a=0;a<i.count;a++){let o=this.flatRing[a*3],s=this.flatRing[a*3+2],c=t===null?n.groundHeight(e.x+o,e.z+s)-r:0;i.setY(a,Math.max(-.4,Math.min(.4,c)))}i.needsUpdate=!0,this.ring.position.set(e.x,r+.05,e.z),this.ring.visible=!0}dispose(){window.clearTimeout(this.timer),this.picker.dispose(),this.ring.removeFromParent(),this.ring.geometry.dispose(),this.ring.material.dispose(),this.fade.remove()}},wg=280,Tg=class{constructor(e){K(this,`options`,void 0),K(this,`device`,eg()),K(this,`texts`,void 0),K(this,`buttons`,void 0),K(this,`look`,void 0),K(this,`keyboard`,void 0),K(this,`joystick`,void 0),K(this,`listeners`,new AbortController),K(this,`_mode`,`off`),K(this,`fastToggle`,!1),K(this,`rise`,0),K(this,`zoomTarget`,1),K(this,`walkTo`,null),K(this,`goingTo`,null),K(this,`storyPaused`,!1),K(this,`clickTimer`,0),K(this,`storyRest`,0),this.options=e;let{view:t,camera:n}=e;this.texts=mg(e.language),this.buttons=new Qh(e.overlay,this.device,this.texts,{onMouseLook:()=>{this.look.isPointerLocked?this.look.exitPointerLock():this.look.requestPointerLock().then(t=>{t||e.notify(this.texts.mouseLookFailed)})},onFastToggle:e=>{this.fastToggle=e},onZoom:e=>this.zoomBy(e),onRise:e=>{this.rise=e}},e.direction,e.buttons),this.buttons.setVisible(!1);let r=()=>this.buttons.dismissHint();this.keyboard=new ag(e=>this._mode!==`explore`||ig(e.target),r),this.keyboard.attach(),this.joystick=this.device.isTouch?new tg(this.buttons.bottomLeft,r):null,this.joystick?.attach(),t.classList.add(`hc-view`),this.look=new cg(t,{onTap:(t,n,r)=>{window.clearTimeout(this.clickTimer);let i=()=>{this._mode!==`off`&&e.onTap(t,n)};r&&this._mode===`explore`?this.clickTimer=window.setTimeout(i,wg):i()},onDoubleClick:(t,n)=>{window.clearTimeout(this.clickTimer),this._mode===`explore`&&(this.goTo(t,n)?this.buttons.dismissHint():e.onTap(t,n))},onHover:(t,n)=>e.onHover?.(t,n),onPointerLockChange:t=>{this.buttons.setPointerLocked(t),t&&e.notify(this.texts.mouseLookHint),e.onPointerLockChange?.(t)},onActivity:()=>{this.storyRest=ug,this._mode===`explore`&&r()},onZoom:e=>this.zoomBy(e)}),this.look.attach();let{signal:i}=this.listeners;document.addEventListener(`pointerlockerror`,()=>e.notify(this.texts.mouseLookFailed),{signal:i}),window.addEventListener(`keydown`,e=>{if(!(this._mode===`off`||e.ctrlKey||e.metaKey||e.altKey||ig(e.target))){if(e.key===`+`||e.key===`=`)this.zoomBy(Nu.zoomStep);else if(e.key===`-`||e.key===`_`)this.zoomBy(1/Nu.zoomStep);else return;e.preventDefault()}},{signal:i}),n.zoom=1}enableWalking(e){this.walkTo?.dispose();let{camera:t,view:n,overlay:r,reducedMotion:i,notify:a}=this.options;this.walkTo=new Cg({...e,camera:t,view:n,overlay:r,reducedMotion:i,onNoWay:()=>a(this.texts.cantWalk)})}enableGoingTo(e){this.goingTo?.picker.dispose(),this.goingTo={picker:new lg(e.renderer,e.scene,this.options.camera),when:e.when,go:e.go}}goTo(e,t){if(this.walkTo&&!this.goingTo?.when?.())return this.walkTo.go(e,t);let n=this.goingTo?.picker.pick(e,t,this.options.view);return n?this.goingTo?.go(n)??!1:!1}get mode(){return this._mode}get pointerLocked(){return this.look.isPointerLocked}setMode(e){if(e===this._mode)return;let t=this._mode;this._mode=e,this.options.view.classList.toggle(`is-looking`,e!==`off`),e!==`explore`&&(this.keyboard.reset(),this.joystick?.release(),this.rise=0,this.look.exitPointerLock()),e===`story`&&t===`explore`&&(this.zoomTarget=1),this.look.consume()}setButtonsVisible(e){this.buttons.setVisible(e),e||this.joystick?.release()}setSettings(e,t){this.look.sensitivity=e,this.look.reverse=t}consume(e){let t=this.look.consume();if(this.walkTo?.update(),this._mode===`off`)return{x:0,y:0,fast:!1,yaw:0,pitch:0,rise:0};this.updateZoom(e);let{zoom:n}=this.options.camera,r={x:0,y:0,fast:!1,yaw:t.yaw/n,pitch:t.pitch/n,rise:0};if(this._mode===`explore`){let e=this.keyboard.intent();r.x=Math.max(-1,Math.min(1,e.x+(this.joystick?.x??0))),r.y=Math.max(-1,Math.min(1,e.y+(this.joystick?.y??0))),r.fast=e.fast||this.fastToggle,r.rise=this.rise}return r}get fieldOfView(){return Iu(this.options.camera.aspect)}zoomBy(e){this._mode!==`off`&&(this.zoomTarget=e===0?1:Math.min(Nu.maxZoom,Math.max(1,this.zoomTarget*e)),this.storyRest=ug,this.zoomTarget>1&&this._mode===`explore`&&this.buttons.dismissHint())}resetZoom(){let{camera:e}=this.options;this.zoomTarget=1,e.zoom!==1&&(e.zoom=1,e.updateProjectionMatrix(),this.buttons.setZoom(1))}updateZoom(e){let{camera:t,reducedMotion:n}=this.options;this._mode===`story`&&this.zoomTarget>1&&!this.storyPaused&&(this.storyRest-=e,this.storyRest<0&&(this.zoomTarget=1));let r=t.zoom;if(Math.abs(r-this.zoomTarget)<.001)return;let i=this._mode===`story`&&this.zoomTarget===1?2.2:14;t.zoom=n()||Math.abs(r-this.zoomTarget)<.005?this.zoomTarget:r+(this.zoomTarget-r)*(1-Math.exp(-i*e)),t.updateProjectionMatrix(),this.buttons.setZoom(t.zoom)}exitPointerLock(){this.look.exitPointerLock()}setPickable(e){this.options.view.classList.toggle(`is-pickable`,e)}dispose(){window.clearTimeout(this.clickTimer),this.listeners.abort(),this.walkTo?.dispose(),this.goingTo?.picker.dispose(),this.look.detach(),this.keyboard.detach(),this.joystick?.detach(),this.buttons.remove()}};function Eg(e,t=!0){let n=mg(e);return{desktop:[n.desktopMove,n.desktopLook,...t?[n.desktopWalk]:[],n.desktopZoom],touch:[n.touchMove,n.touchLook,n.touchZoom]}}var Dg=class{constructor(){K(this,`vx`,0),K(this,`vz`,0),K(this,`speedMultiplier`,1),K(this,`path`,null)}get speed(){return Math.hypot(this.vx,this.vz)}get isWalkingPath(){return this.path!==null}walkPath(e){e.length>0&&(this.path={points:e,index:0,autoTurn:!0,best:1/0,stalled:0})}cancelWalk(){this.path=null}looked(){this.path&&(this.path.autoTurn=!1)}stop(){this.vx=this.vz=0,this.path=null}steer(e,t,n,r,i,a=1){let o=Math.min(Math.max(e,0),Mu.maxFrameTime),{x:s,y:c}=t,l=Math.hypot(s,c);l>1&&(s/=l,c/=l);let u=(t.fast?Mu.fastSpeed:Mu.walkSpeed)*this.speedMultiplier*a,d=l>.01;d&&(this.path=null);let f,p,m=d,h=this.path?this.followPath(o,u,n,r,i):null;if(h)f=h.vx,p=h.vz,i=h.yaw,m=!0;else{let e=Math.sin(i),t=Math.cos(i);f=(-e*c+t*s)*u,p=(-t*c-e*s)*u}let g=1-Math.exp(-(m?Mu.acceleration:Mu.deceleration)*o);return this.vx+=(f-this.vx)*g,this.vz+=(p-this.vz)*g,!m&&this.speed<.02&&(this.vx=this.vz=0),i}settle(e,t,n){if(e<=0)return;let r=t/e,i=n/e;Math.hypot(r,i)<this.speed-.05&&(this.vx=r,this.vz=i)}followPath(e,t,n,r,i){let a=this.path;if(!a)return null;let o=a.points[a.index],s=Math.hypot(o.x-n,o.z-r);for(;a.index<a.points.length-1&&s<.7;)o=a.points[++a.index],a.best=1/0,a.stalled=0,s=Math.hypot(o.x-n,o.z-r);let c=a.index===a.points.length-1;if(c&&s<.25)return this.path=null,null;if(s<a.best-.05)a.best=s,a.stalled=0;else if((a.stalled+=e)>1.2)return this.path=null,null;let l=o.x-n,u=o.z-r;a.autoTurn&&s>.3&&(i=Ru(i+Ru(Math.atan2(-l,-u)-i)*(1-Math.exp(-4.5*e))));let d=c?Math.min(t,Math.max(.5,s*2.2)):t;return{vx:l/s*d,vz:u/s*d,yaw:i}}},Og=[.08,.2,.36,.55,.75,.95,1.12,1.26];function kg(e,t,n){if(n(e,t))return!0;if(Math.hypot(e,t)<1e-6)return!1;for(let r of Og){let[i,a]=[Math.cos(r),Math.sin(r)];for(let r of[a,-a])if(n((e*i-t*r)*i,(e*r+t*i)*i))return!0}return!1}var Ag=1.7,jg=.35,Mg=.6,Ng=.2,Pg=class{constructor(e){K(this,`controls`,void 0),K(this,`viewer`,{indoors:!1}),K(this,`eye`,new z),K(this,`pointer`,null),K(this,`onTap`,null),K(this,`onInspect`,null),K(this,`onBlocked`,null),K(this,`camera`,void 0),K(this,`canvas`,void 0),K(this,`walk`,void 0),K(this,`crowd`,void 0),K(this,`getSettings`,void 0),K(this,`walker`,new Dg),K(this,`head`,void 0),K(this,`listeners`,new AbortController),K(this,`x`,0),K(this,`z`,0),K(this,`feet`,0),K(this,`feetSmooth`,0),K(this,`yaw`,0),K(this,`pitch`,0),K(this,`blockedTimer`,0),K(this,`out`,{x:0,z:0}),K(this,`led`,!1),K(this,`lookout`,0),K(this,`euler`,new xn(0,0,0,`YXZ`)),this.camera=e.camera,this.canvas=e.canvas,this.walk=e.walk,this.crowd=e.crowd??(()=>0),this.getSettings=e.getSettings,this.head=new fg(e.camera),this.controls=new Tg({view:e.canvas,overlay:e.touchRoot,camera:e.camera,language:e.language,direction:e.direction,reducedMotion:e.reducedMotion,notify:e.notify,onTap:(e,t)=>{let n=this.toNdc(e,t);this.onTap?.(n.x,n.y)},onHover:(e,t)=>{this.pointer=e===null||t===null?null:this.toNdc(e,t)}}),this.controls.enableWalking({renderer:e.renderer,scene:e.scene,walker:this.walker,ground:{groundHeight:(e,t)=>this.walk.groundHeight(e,t),isFree:(e,t)=>this.inBounds(e,t)&&!this.walk.blocked(e,t,.47)},position:()=>({x:this.x,z:this.z}),place:({x:e,z:t})=>this.stand(e,t)}),window.addEventListener(`keydown`,e=>{e.code!==`KeyE`||e.repeat||e.ctrlKey||e.metaKey||e.altKey||this.controls.mode!==`explore`||e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))||this.onInspect?.()},{signal:this.listeners.signal})}toNdc(e,t){let n=this.canvas.getBoundingClientRect();return{x:(e-n.left)/Math.max(1,n.width)*2-1,y:-((t-n.top)/Math.max(1,n.height)*2-1)}}setMode(e,t){this.controls.setMode(e),this.controls.setButtonsVisible(t),e!==`explore`&&this.controls.setPickable(!1)}spawn(e){let{x:t,z:n}=e;if(!this.isOpen(t,n))search:for(let e=1;e<=30;e+=1)for(let r=0;r<16;r++){let i=r/16*Math.PI*2,a=t+Math.cos(i)*e,o=n+Math.sin(i)*e;if(this.isOpen(a,o)){t=a,n=o;break search}}this.yaw=Ru(e.yaw),this.pitch=Lu(e.pitch??0),this.stand(t,n)}placeAt(e,t,n){let r=this.walk.groundHeight(e.x,e.z);return!this.inBounds(e.x,e.z)||Math.abs(e.y-Ag-r)>5||!this.isOpen(e.x,e.z)?!1:(this.yaw=Ru(t),this.pitch=Lu(n),this.stand(e.x,e.z),!0)}stand(e,t){this.x=e,this.z=t,this.feet=this.feetSmooth=this.walk.groundHeight(e,t),this.led=!1,this.walker.stop(),this.head.release(),this.applyCamera(0)}inBounds(e,t){return Math.hypot(e,t)<this.walk.boundsRadius}isOpen(e,t){return!this.walk.blocked(e,t,jg)&&this.crowd(e,t,jg)===0}followStory(e,t,n){let r=this.getSettings();this.controls.setSettings(r.lookSensitivity,r.reverseDrag);let i=this.controls.consume(e);this.head.look(i.yaw,i.pitch),this.head.before(),n(),this.head.after(t?0:e),this.controls.storyPaused=t}update(e){let{dt:t}=e,{walker:n}=this,r=this.getSettings();this.controls.setSettings(r.lookSensitivity,r.reverseDrag),n.speedMultiplier=r.walkSpeed;let i=this.controls.consume(t);(i.yaw!==0||i.pitch!==0)&&(this.yaw=Ru(this.yaw+i.yaw),this.pitch=Lu(this.pitch+i.pitch),n.looked());let{x:a,z:o}=this;this.yaw=n.steer(t,i,a,o,this.yaw);let s=n.vx*t,c=n.vz*t,l=Math.ceil(Math.hypot(s,c)/Ng);for(let e=0;e<l;e++)this.move(s/l,c/l);this.makeWay(t),n.settle(t,this.x-a,this.z-o),this.feet=this.walk.groundHeight(this.x,this.z),this.blockedTimer=Math.max(0,this.blockedTimer-t),this.viewer.indoors=this.walk.indoors(this.x,this.z),this.applyCamera(t)}makeWay(e){let{out:t,walk:n}=this;if(this.lookout-=e,!this.led){let e=n.blocked(this.x,this.z,jg)||this.crowd(this.x,this.z,jg)>=.12;if(!e&&this.lookout>0||(this.lookout=.5,!e&&n.wayOut(this.x,this.z,jg))||(t.x=this.x,t.z=this.z,this.led=n.free(t,.37,(e,t)=>this.crowd(e,t,jg)===0&&n.wayOut(e,t,jg)),!this.led))return}let r=Math.hypot(t.x-this.x,t.z-this.z),i=Math.min(1,6*e/Math.max(1e-6,r));this.x+=(t.x-this.x)*i,this.z+=(t.z-this.z)*i,this.led=i<1}move(e,t){kg(e,t,(e,t)=>this.tryMove(this.x+e,this.z+t))}tryMove(e,t){let n=this.walk;if(!this.inBounds(e,t))return this.blocked(`edge`),!1;if(n.blocked(e,t,jg))return!1;let r=this.crowd(e,t,jg);if(r>0&&r>=this.crowd(this.x,this.z,jg))return!1;let i=n.groundHeight(e,t);return i-this.feet>Math.max(Mg,Math.hypot(e-this.x,t-this.z)*1.05)?!1:(this.x=e,this.z=t,this.feet=i,!0)}blocked(e){this.blockedTimer>0||(this.blockedTimer=.5,this.onBlocked?.(e))}applyCamera(e){this.feetSmooth=e>0?$u(this.feetSmooth,this.feet,14,e):this.feet,Math.abs(this.feetSmooth-this.feet)>2&&(this.feetSmooth=this.feet),this.eye.set(this.x,this.feetSmooth+Ag,this.z),this.camera.position.copy(this.eye),this.euler.set(this.pitch,this.yaw,0,`YXZ`),this.camera.quaternion.setFromEuler(this.euler);let{fieldOfView:t}=this.controls;Math.abs(this.camera.fov-t)>.01&&(this.camera.fov=t,this.camera.updateProjectionMatrix())}dispose(){this.listeners.abort(),this.controls.dispose()}};function Q(e,t,n=[]){return{kind:e,key:t,refs:n}}var Fg={dwellings:{id:`dwellings`,sections:[Q(`quran`,`a`,[`7:74`]),Q(`quran`,`b`,[`26:149`]),Q(`quran`,`c`,[`15:82`]),Q(`interpretation`,`d`,[`15:80`]),Q(`reconstruction`,`e`)],refs:[`7:74`,`15:80`,`15:82`,`26:149`,`89:9`]},room:{id:`room`,sections:[Q(`summary`,`a`,[`7:74`,`15:82`]),Q(`reconstruction`,`b`),Q(`quran`,`c`,[`11:68`])],refs:[`7:74`,`15:82`,`11:68`]},castles:{id:`castles`,sections:[Q(`quran`,`a`,[`7:74`]),Q(`summary`,`b`,[`7:74`]),Q(`reconstruction`,`c`)],refs:[`7:74`]},rocks:{id:`rocks`,sections:[Q(`quran`,`a`,[`89:9`]),Q(`reconstruction`,`b`)],refs:[`89:9`,`7:74`,`15:82`]},gardens:{id:`gardens`,sections:[Q(`quran`,`a`,[`26:146`]),Q(`quran`,`b`,[`26:147`]),Q(`quran`,`c`,[`26:148`]),Q(`reconstruction`,`d`)],refs:[`26:146`,`26:147`,`26:148`]},fold:{id:`fold`,sections:[Q(`quran`,`a`,[`54:31`]),Q(`interpretation`,`b`,[`54:31`]),Q(`reconstruction`,`c`)],refs:[`54:31`]},square:{id:`square`,sections:[Q(`summary`,`a`,[`7:73`,`11:61`,`26:142`,`27:45`]),Q(`quran`,`b`,[`11:61`]),Q(`reconstruction`,`c`)],refs:[`7:73`,`11:61`,`26:142`,`26:143`,`26:144`,`27:45`]},people:{id:`people`,sections:[Q(`summary`,`a`,[`27:45`]),Q(`quran`,`b`,[`7:76`]),Q(`quran`,`c`,[`54:24`]),Q(`reconstruction`,`d`)],refs:[`7:75`,`7:76`,`27:45`,`54:24`]},"she-camel":{id:`she-camel`,sections:[Q(`quran`,`a`,[`7:73`]),Q(`quran`,`b`,[`54:27`]),Q(`interpretation`,`c`,[`7:73`]),Q(`reconstruction`,`d`)],refs:[`7:73`,`11:64`,`26:155`,`54:27`,`91:13`]},well:{id:`well`,sections:[Q(`quran`,`a`,[`26:155`]),Q(`quran`,`b`,[`54:28`]),Q(`interpretation`,`c`,[`26:155`]),Q(`interpretation`,`d`,[`26:155`]),Q(`reconstruction`,`e`)],refs:[`26:155`,`26:156`,`54:28`,`91:13`]},pasture:{id:`pasture`,sections:[Q(`quran`,`a`,[`11:64`]),Q(`quran`,`b`,[`54:29`]),Q(`summary`,`c`,[`7:77`,`91:14`]),Q(`reconstruction`,`d`)],refs:[`7:77`,`11:64`,`11:65`,`54:29`,`91:12`,`91:14`]},"the-cry":{id:`the-cry`,sections:[Q(`quran`,`a`,[`11:67`]),Q(`quran`,`b`,[`7:78`]),Q(`quran`,`c`,[`41:17`]),Q(`quran`,`d`,[`69:5`]),Q(`interpretation`,`e`,[`11:67`,`7:78`,`41:17`,`69:5`]),Q(`reconstruction`,`f`)],refs:[`7:78`,`11:67`,`15:83`,`41:17`,`51:44`,`54:31`,`69:5`]},ruins:{id:`ruins`,sections:[Q(`quran`,`a`,[`27:52`]),Q(`quran`,`b`,[`11:68`]),Q(`quran`,`c`,[`91:14`]),Q(`interpretation`,`d`),Q(`reconstruction`,`e`)],refs:[`11:68`,`27:52`,`91:14`]},deliverance:{id:`deliverance`,sections:[Q(`quran`,`a`,[`11:66`]),Q(`quran`,`b`,[`41:18`]),Q(`reconstruction`,`c`)],refs:[`11:66`,`27:53`,`41:18`]}},Ig={"the-cry":e=>e.dread>.15||e.blast>.05},Lg=[Q(`summary`,`one`,[`7:73`,`11:61`,`26:142`,`27:45`]),Q(`summary`,`bounty`,[`7:74`,`26:146`,`26:147`,`26:148`,`26:149`]),Q(`summary`,`sign`,[`54:27`,`26:155`,`91:13`]),Q(`summary`,`pride`,[`7:75`,`7:76`,`54:24`,`91:11`]),Q(`summary`,`respite`,[`11:65`,`51:43`,`7:77`]),Q(`summary`,`saved`,[`11:66`,`27:53`,`41:18`]),Q(`summary`,`lesson`,[`26:158`,`27:52`,`11:68`]),Q(`interpretation`,`weeping`)],Rg=32,zg=`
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
`,Bg=`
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
`,Vg=class{constructor(e){K(this,`object`,new zn),K(this,`camera`,void 0),K(this,`items`,[]),K(this,`raycaster`,new So),K(this,`ndc`,new R),K(this,`hits`,[]),K(this,`markers`,void 0),K(this,`markerMat`,void 0),K(this,`markerGeo`,void 0),K(this,`alpha`,void 0),K(this,`scale`,void 0),K(this,`anchor`,new z),K(this,`m4`,new V),K(this,`fades`,new Float32Array(128)),K(this,`result`,{id:`square`,distance:0}),this.object.name=`interactions`,this.camera=e.camera,this.markerGeo=new oa(1,1),this.alpha=new ki(new Float32Array(Rg),1),this.scale=new ki(new Float32Array(Rg).fill(1),1),this.alpha.setUsage(nt),this.scale.setUsage(nt),this.markerGeo.setAttribute(`aAlpha`,this.alpha),this.markerGeo.setAttribute(`aScale`,this.scale),this.markerMat=new _a({vertexShader:zg,fragmentShader:Bg,uniforms:{uTime:{value:0},uPulse:{value:1}},transparent:!0,depthWrite:!1,depthTest:!0,toneMapped:!1,blending:1}),this.markers=new Li(this.markerGeo,this.markerMat,Rg),this.markers.instanceMatrix.setUsage(nt),this.markers.frustumCulled=!1,this.markers.renderOrder=20,this.markers.count=0,this.object.add(this.markers)}register(e){this.items.push(...e)}focusCenter(e){return this.cast(0,0,e)}pickAt(e,t,n){return this.cast(e,t,n)?.id??null}cast(e,t,n){this.ndc.set(e,t),this.camera.updateMatrixWorld(),this.raycaster.setFromCamera(this.ndc,this.camera);let r=this.raycaster.ray,i=null,a=1/0;for(let e of this.items){if(!e.isAvailable(n))continue;this.raycaster.far=e.maxDistance,this.hits.length=0,this.raycaster.intersectObjects(e.targets,!1,this.hits);let t=this.hits[0];t&&t.distance<a&&(a=t.distance,i=e.id)}this.raycaster.far=1/0;let o=i?a:1500,s=this.terrainHit(o);return i&&s<a-1&&(i=null,a=1/0),!i&&r.direction.y>.2&&s>=o&&Ig[`the-cry`](n)&&(i=`the-cry`,a=0),i?(this.result.id=i,this.result.distance=a,this.result):null}terrainHit(e){let t=this.raycaster.ray.origin,n=this.raycaster.ray.direction,r=.5;for(;r<e;){let e=t.x+n.x*r;if(t.y+n.y*r<X(e,t.z+n.z*r))return r;r+=Math.min(8,.6+r*.03)}return e}update(e,t,n){this.markerMat.uniforms.uTime.value=e.time,this.markerMat.uniforms.uPulse.value=+!e.reducedMotion;let r=e.camera.position,i=0;for(let a=0;a<this.items.length&&i<Rg;a++){let o=this.items[a],s=0,c=!1;if(t&&o.anchor&&o.isAvailable(e.env)&&o.anchor(this.anchor,e.env)){let e=this.anchor.distanceTo(r),t=Math.min(1,Math.max(0,(e-3)/4)),a=1-Math.min(1,Math.max(0,(e-o.maxDistance*.75)/(o.maxDistance*.25))),l=n.includes(o.id);s=t*a*(l?.95:.5),c=!0,this.scale.setX(i,l?1.15:.85)}let l=this.fades[a]+(s-this.fades[a])*Math.min(1,e.dt*4);this.fades[a]=e.dt>0?l:s,!(!c||this.fades[a]<.01)&&(this.m4.makeTranslation(this.anchor.x,this.anchor.y,this.anchor.z),this.markers.setMatrixAt(i,this.m4),this.alpha.setX(i,this.fades[a]),i++)}this.markers.count=i,this.markers.instanceMatrix.needsUpdate=!0,this.alpha.needsUpdate=!0,this.scale.needsUpdate=!0}dispose(){this.markerGeo.dispose(),this.markerMat.dispose(),this.object.clear()}},Hg=`Tanzil Quran Text (Uthmani, Version 1.1)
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
 Please check updates at: http://tanzil.net/updates/`,Ug={"7:73":`وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَٰلِحًا ۗ قَالَ يَٰقَوْمِ ٱعْبُدُوا۟ ٱللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُۥ ۖ قَدْ جَآءَتْكُم بَيِّنَةٌ مِّن رَّبِّكُمْ ۖ هَٰذِهِۦ نَاقَةُ ٱللَّهِ لَكُمْ ءَايَةً ۖ فَذَرُوهَا تَأْكُلْ فِىٓ أَرْضِ ٱللَّهِ ۖ وَلَا تَمَسُّوهَا بِسُوٓءٍ فَيَأْخُذَكُمْ عَذَابٌ أَلِيمٌ`,"7:74":`وَٱذْكُرُوٓا۟ إِذْ جَعَلَكُمْ خُلَفَآءَ مِنۢ بَعْدِ عَادٍ وَبَوَّأَكُمْ فِى ٱلْأَرْضِ تَتَّخِذُونَ مِن سُهُولِهَا قُصُورًا وَتَنْحِتُونَ ٱلْجِبَالَ بُيُوتًا ۖ فَٱذْكُرُوٓا۟ ءَالَآءَ ٱللَّهِ وَلَا تَعْثَوْا۟ فِى ٱلْأَرْضِ مُفْسِدِينَ`,"7:75":`قَالَ ٱلْمَلَأُ ٱلَّذِينَ ٱسْتَكْبَرُوا۟ مِن قَوْمِهِۦ لِلَّذِينَ ٱسْتُضْعِفُوا۟ لِمَنْ ءَامَنَ مِنْهُمْ أَتَعْلَمُونَ أَنَّ صَٰلِحًا مُّرْسَلٌ مِّن رَّبِّهِۦ ۚ قَالُوٓا۟ إِنَّا بِمَآ أُرْسِلَ بِهِۦ مُؤْمِنُونَ`,"7:76":`قَالَ ٱلَّذِينَ ٱسْتَكْبَرُوٓا۟ إِنَّا بِٱلَّذِىٓ ءَامَنتُم بِهِۦ كَٰفِرُونَ`,"7:77":`فَعَقَرُوا۟ ٱلنَّاقَةَ وَعَتَوْا۟ عَنْ أَمْرِ رَبِّهِمْ وَقَالُوا۟ يَٰصَٰلِحُ ٱئْتِنَا بِمَا تَعِدُنَآ إِن كُنتَ مِنَ ٱلْمُرْسَلِينَ`,"7:78":`فَأَخَذَتْهُمُ ٱلرَّجْفَةُ فَأَصْبَحُوا۟ فِى دَارِهِمْ جَٰثِمِينَ`,"7:79":`فَتَوَلَّىٰ عَنْهُمْ وَقَالَ يَٰقَوْمِ لَقَدْ أَبْلَغْتُكُمْ رِسَالَةَ رَبِّى وَنَصَحْتُ لَكُمْ وَلَٰكِن لَّا تُحِبُّونَ ٱلنَّٰصِحِينَ`,"11:61":`۞ وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَٰلِحًا ۚ قَالَ يَٰقَوْمِ ٱعْبُدُوا۟ ٱللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُۥ ۖ هُوَ أَنشَأَكُم مِّنَ ٱلْأَرْضِ وَٱسْتَعْمَرَكُمْ فِيهَا فَٱسْتَغْفِرُوهُ ثُمَّ تُوبُوٓا۟ إِلَيْهِ ۚ إِنَّ رَبِّى قَرِيبٌ مُّجِيبٌ`,"11:62":`قَالُوا۟ يَٰصَٰلِحُ قَدْ كُنتَ فِينَا مَرْجُوًّا قَبْلَ هَٰذَآ ۖ أَتَنْهَىٰنَآ أَن نَّعْبُدَ مَا يَعْبُدُ ءَابَآؤُنَا وَإِنَّنَا لَفِى شَكٍّ مِّمَّا تَدْعُونَآ إِلَيْهِ مُرِيبٍ`,"11:63":`قَالَ يَٰقَوْمِ أَرَءَيْتُمْ إِن كُنتُ عَلَىٰ بَيِّنَةٍ مِّن رَّبِّى وَءَاتَىٰنِى مِنْهُ رَحْمَةً فَمَن يَنصُرُنِى مِنَ ٱللَّهِ إِنْ عَصَيْتُهُۥ ۖ فَمَا تَزِيدُونَنِى غَيْرَ تَخْسِيرٍ`,"11:64":`وَيَٰقَوْمِ هَٰذِهِۦ نَاقَةُ ٱللَّهِ لَكُمْ ءَايَةً فَذَرُوهَا تَأْكُلْ فِىٓ أَرْضِ ٱللَّهِ وَلَا تَمَسُّوهَا بِسُوٓءٍ فَيَأْخُذَكُمْ عَذَابٌ قَرِيبٌ`,"11:65":`فَعَقَرُوهَا فَقَالَ تَمَتَّعُوا۟ فِى دَارِكُمْ ثَلَٰثَةَ أَيَّامٍ ۖ ذَٰلِكَ وَعْدٌ غَيْرُ مَكْذُوبٍ`,"11:66":`فَلَمَّا جَآءَ أَمْرُنَا نَجَّيْنَا صَٰلِحًا وَٱلَّذِينَ ءَامَنُوا۟ مَعَهُۥ بِرَحْمَةٍ مِّنَّا وَمِنْ خِزْىِ يَوْمِئِذٍ ۗ إِنَّ رَبَّكَ هُوَ ٱلْقَوِىُّ ٱلْعَزِيزُ`,"11:67":`وَأَخَذَ ٱلَّذِينَ ظَلَمُوا۟ ٱلصَّيْحَةُ فَأَصْبَحُوا۟ فِى دِيَٰرِهِمْ جَٰثِمِينَ`,"11:68":`كَأَن لَّمْ يَغْنَوْا۟ فِيهَآ ۗ أَلَآ إِنَّ ثَمُودَا۟ كَفَرُوا۟ رَبَّهُمْ ۗ أَلَا بُعْدًا لِّثَمُودَ`,"26:141":`كَذَّبَتْ ثَمُودُ ٱلْمُرْسَلِينَ`,"26:142":`إِذْ قَالَ لَهُمْ أَخُوهُمْ صَٰلِحٌ أَلَا تَتَّقُونَ`,"26:143":`إِنِّى لَكُمْ رَسُولٌ أَمِينٌ`,"26:144":`فَٱتَّقُوا۟ ٱللَّهَ وَأَطِيعُونِ`,"26:145":`وَمَآ أَسْـَٔلُكُمْ عَلَيْهِ مِنْ أَجْرٍ ۖ إِنْ أَجْرِىَ إِلَّا عَلَىٰ رَبِّ ٱلْعَٰلَمِينَ`,"26:146":`أَتُتْرَكُونَ فِى مَا هَٰهُنَآ ءَامِنِينَ`,"26:147":`فِى جَنَّٰتٍ وَعُيُونٍ`,"26:148":`وَزُرُوعٍ وَنَخْلٍ طَلْعُهَا هَضِيمٌ`,"26:149":`وَتَنْحِتُونَ مِنَ ٱلْجِبَالِ بُيُوتًا فَٰرِهِينَ`,"26:150":`فَٱتَّقُوا۟ ٱللَّهَ وَأَطِيعُونِ`,"26:151":`وَلَا تُطِيعُوٓا۟ أَمْرَ ٱلْمُسْرِفِينَ`,"26:152":`ٱلَّذِينَ يُفْسِدُونَ فِى ٱلْأَرْضِ وَلَا يُصْلِحُونَ`,"26:153":`قَالُوٓا۟ إِنَّمَآ أَنتَ مِنَ ٱلْمُسَحَّرِينَ`,"26:154":`مَآ أَنتَ إِلَّا بَشَرٌ مِّثْلُنَا فَأْتِ بِـَٔايَةٍ إِن كُنتَ مِنَ ٱلصَّٰدِقِينَ`,"26:155":`قَالَ هَٰذِهِۦ نَاقَةٌ لَّهَا شِرْبٌ وَلَكُمْ شِرْبُ يَوْمٍ مَّعْلُومٍ`,"26:156":`وَلَا تَمَسُّوهَا بِسُوٓءٍ فَيَأْخُذَكُمْ عَذَابُ يَوْمٍ عَظِيمٍ`,"26:157":`فَعَقَرُوهَا فَأَصْبَحُوا۟ نَٰدِمِينَ`,"26:158":`فَأَخَذَهُمُ ٱلْعَذَابُ ۗ إِنَّ فِى ذَٰلِكَ لَـَٔايَةً ۖ وَمَا كَانَ أَكْثَرُهُم مُّؤْمِنِينَ`,"26:159":`وَإِنَّ رَبَّكَ لَهُوَ ٱلْعَزِيزُ ٱلرَّحِيمُ`,"27:45":`وَلَقَدْ أَرْسَلْنَآ إِلَىٰ ثَمُودَ أَخَاهُمْ صَٰلِحًا أَنِ ٱعْبُدُوا۟ ٱللَّهَ فَإِذَا هُمْ فَرِيقَانِ يَخْتَصِمُونَ`,"27:46":`قَالَ يَٰقَوْمِ لِمَ تَسْتَعْجِلُونَ بِٱلسَّيِّئَةِ قَبْلَ ٱلْحَسَنَةِ ۖ لَوْلَا تَسْتَغْفِرُونَ ٱللَّهَ لَعَلَّكُمْ تُرْحَمُونَ`,"27:47":`قَالُوا۟ ٱطَّيَّرْنَا بِكَ وَبِمَن مَّعَكَ ۚ قَالَ طَٰٓئِرُكُمْ عِندَ ٱللَّهِ ۖ بَلْ أَنتُمْ قَوْمٌ تُفْتَنُونَ`,"27:48":`وَكَانَ فِى ٱلْمَدِينَةِ تِسْعَةُ رَهْطٍ يُفْسِدُونَ فِى ٱلْأَرْضِ وَلَا يُصْلِحُونَ`,"27:49":`قَالُوا۟ تَقَاسَمُوا۟ بِٱللَّهِ لَنُبَيِّتَنَّهُۥ وَأَهْلَهُۥ ثُمَّ لَنَقُولَنَّ لِوَلِيِّهِۦ مَا شَهِدْنَا مَهْلِكَ أَهْلِهِۦ وَإِنَّا لَصَٰدِقُونَ`,"27:50":`وَمَكَرُوا۟ مَكْرًا وَمَكَرْنَا مَكْرًا وَهُمْ لَا يَشْعُرُونَ`,"27:51":`فَٱنظُرْ كَيْفَ كَانَ عَٰقِبَةُ مَكْرِهِمْ أَنَّا دَمَّرْنَٰهُمْ وَقَوْمَهُمْ أَجْمَعِينَ`,"27:52":`فَتِلْكَ بُيُوتُهُمْ خَاوِيَةًۢ بِمَا ظَلَمُوٓا۟ ۗ إِنَّ فِى ذَٰلِكَ لَـَٔايَةً لِّقَوْمٍ يَعْلَمُونَ`,"27:53":`وَأَنجَيْنَا ٱلَّذِينَ ءَامَنُوا۟ وَكَانُوا۟ يَتَّقُونَ`,"54:23":`كَذَّبَتْ ثَمُودُ بِٱلنُّذُرِ`,"54:24":`فَقَالُوٓا۟ أَبَشَرًا مِّنَّا وَٰحِدًا نَّتَّبِعُهُۥٓ إِنَّآ إِذًا لَّفِى ضَلَٰلٍ وَسُعُرٍ`,"54:25":`أَءُلْقِىَ ٱلذِّكْرُ عَلَيْهِ مِنۢ بَيْنِنَا بَلْ هُوَ كَذَّابٌ أَشِرٌ`,"54:26":`سَيَعْلَمُونَ غَدًا مَّنِ ٱلْكَذَّابُ ٱلْأَشِرُ`,"54:27":`إِنَّا مُرْسِلُوا۟ ٱلنَّاقَةِ فِتْنَةً لَّهُمْ فَٱرْتَقِبْهُمْ وَٱصْطَبِرْ`,"54:28":`وَنَبِّئْهُمْ أَنَّ ٱلْمَآءَ قِسْمَةٌۢ بَيْنَهُمْ ۖ كُلُّ شِرْبٍ مُّحْتَضَرٌ`,"54:29":`فَنَادَوْا۟ صَاحِبَهُمْ فَتَعَاطَىٰ فَعَقَرَ`,"54:30":`فَكَيْفَ كَانَ عَذَابِى وَنُذُرِ`,"54:31":`إِنَّآ أَرْسَلْنَا عَلَيْهِمْ صَيْحَةً وَٰحِدَةً فَكَانُوا۟ كَهَشِيمِ ٱلْمُحْتَظِرِ`,"91:11":`كَذَّبَتْ ثَمُودُ بِطَغْوَىٰهَآ`,"91:12":`إِذِ ٱنۢبَعَثَ أَشْقَىٰهَا`,"91:13":`فَقَالَ لَهُمْ رَسُولُ ٱللَّهِ نَاقَةَ ٱللَّهِ وَسُقْيَٰهَا`,"91:14":`فَكَذَّبُوهُ فَعَقَرُوهَا فَدَمْدَمَ عَلَيْهِمْ رَبُّهُم بِذَنۢبِهِمْ فَسَوَّىٰهَا`,"91:15":`وَلَا يَخَافُ عُقْبَٰهَا`,"15:80":`وَلَقَدْ كَذَّبَ أَصْحَٰبُ ٱلْحِجْرِ ٱلْمُرْسَلِينَ`,"15:81":`وَءَاتَيْنَٰهُمْ ءَايَٰتِنَا فَكَانُوا۟ عَنْهَا مُعْرِضِينَ`,"15:82":`وَكَانُوا۟ يَنْحِتُونَ مِنَ ٱلْجِبَالِ بُيُوتًا ءَامِنِينَ`,"15:83":`فَأَخَذَتْهُمُ ٱلصَّيْحَةُ مُصْبِحِينَ`,"15:84":`فَمَآ أَغْنَىٰ عَنْهُم مَّا كَانُوا۟ يَكْسِبُونَ`,"41:17":`وَأَمَّا ثَمُودُ فَهَدَيْنَٰهُمْ فَٱسْتَحَبُّوا۟ ٱلْعَمَىٰ عَلَى ٱلْهُدَىٰ فَأَخَذَتْهُمْ صَٰعِقَةُ ٱلْعَذَابِ ٱلْهُونِ بِمَا كَانُوا۟ يَكْسِبُونَ`,"41:18":`وَنَجَّيْنَا ٱلَّذِينَ ءَامَنُوا۟ وَكَانُوا۟ يَتَّقُونَ`,"51:43":`وَفِى ثَمُودَ إِذْ قِيلَ لَهُمْ تَمَتَّعُوا۟ حَتَّىٰ حِينٍ`,"51:44":`فَعَتَوْا۟ عَنْ أَمْرِ رَبِّهِمْ فَأَخَذَتْهُمُ ٱلصَّٰعِقَةُ وَهُمْ يَنظُرُونَ`,"51:45":`فَمَا ٱسْتَطَٰعُوا۟ مِن قِيَامٍ وَمَا كَانُوا۟ مُنتَصِرِينَ`,"69:4":`كَذَّبَتْ ثَمُودُ وَعَادٌۢ بِٱلْقَارِعَةِ`,"69:5":`فَأَمَّا ثَمُودُ فَأُهْلِكُوا۟ بِٱلطَّاغِيَةِ`,"89:9":`وَثَمُودَ ٱلَّذِينَ جَابُوا۟ ٱلصَّخْرَ بِٱلْوَادِ`},Wg={meta:{id:`ckb.hevi`,language:`ckb`,kind:`translation`,title:`وەرگێڕانی هێڤی`,translator:`ئەلەند کاوە عەلی ئەحمەد`,translatorLatin:`Aland Kawa Ali Ahmad`,firstPublished:2024,source:`Hevi database (E_Hevi.db), table Ayats, column hevi`,sourceUrl:``,license:`© Aland Kawa Ali Ahmad. All rights reserved; used in this experience with the translator’s permission.`,retrieved:`2026-10-09`,notice:`Hevi translation of the meanings of the Quran into Central Kurdish (Sorani). Do not copy without the translator’s permission.`},verses:JSON.parse(`{"7:73":"بەرەو سەموودیش، ساڵحی برای خۆیان، گوتی: «ئەی قەومەکەم! بەندایەتی بۆ خودا بکەن، هیچ پەرستراوێکی دیکەتان نییە، بەدەر لەو. بەڕاستی لە پەروەردگارتانەوە بەڵگەیەکی ئاشکراتان بۆ هاتووە: ئەمە وشترمێی خودایە، بۆ ئێوە نیشانەیەکی تایبەتە، دەی لێی گەڕێن لە زەویی خودادا بخوات. بەخراپییش دەستتان پێی مەگەیەنن، ئەگینا ئەشکەنجەیەکی پڕژان دەتانگرێتەوە.","7:74":"یادی ئەوە بکەن دەمێک لەدوای عاد ئێوەی بە چەندان جێنشین دانا و لە زەویدا شوێنی بۆتان دەستنیشان کرد: لە دەشتە پانوبەرینەکانیدا کۆشکی هەمەجۆر دەسازێنن و لە شاخەکاندا شەوگەی هەمەجۆر دادەتاشن. دەی یادی نیعمەتە هەمەجۆرە گەورەکانی خودا بکەن و تێکدەرانە لە زەویدا بڵاو مەبنەوە.»","7:75":"ئەو چاوپڕکەرانەی نێو قەومەکەی کە خۆیان زۆر بەگەورە زانی، بەوانەیان گوت کە لاوازکراو بوون، بەوانەیان کە ئیمانیان هێنابوو: «ئایا دەزانن کە ساڵح پەیامبەرێکە لە پەروەردگاریەوە؟» گوتیان: «بەڕاستی ئەوەی کە پێی نێردراوە ئێمە پێ ئاساییشبەخشین.»","7:76":"ئەوانەی کە خۆیان زۆر بەگەورە زانی گوتیان: «بەدڵنیاییەوە ئەوەی کە ئێوە ئیمانتان پێی هێناوە ئێمەی پێی ڕاستیپۆشین!»","7:77":"ئیدی وشترمێیەکەیان پەلپەل کرد و لە فەرمانی پەروەردگاریان لاسار بوون و گوتیان: «ئەی ساڵح! ئەوەمان بۆ بهێنە کە بەڵێنمان دەدەیتێ ئەگەر لە نێردراوانیت!»","7:78":"سەرئەنجام، هەژینەکە گرتنی و لە خانووەکەیاندا تەخت بوون.","7:79":"ئەوسا ڕووی لێیان وەر گێڕا و گوتی: «ئەی قەومەکەم! بەڕاستی پەیامەکانی پەروەردگارمم پێتان گەیاند و دڵسۆزییم بەرانبەرتان نواند، بەڵام دڵسۆزانتان خۆشناوێت.»","11:61":"بەرەو سەموودیش، (ناردمان) ساڵحی برایان. گوتی: «ئەی قەومەکەم! بەندایەتی بۆ خودا بکەن، هیچ پەرستراوێکتان نییە بەدەر لەو، ئەو ئێوەی لە زەوییەوە پێگەیاندووە و ئێوەی تێدا کردووەتە ئاوەدانکەرەوە، کەوایە داوای چاوپۆشی لێ بکەن، دواتر بەرەو ئەو تۆبە بکەن. بەڕاستی پەروەردگادم زاتێکی زۆر نزیک و زۆر وەڵامگۆیە.»","11:62":"گوتیان: «ئەی ساڵح! بەڕاستی تۆ پێش ئەمە جێی ئومێدی نێومان بوویت. ئایا ڕێگرییمان لێ دەکەیت کە بەندایەتی بۆ ئەوە بکەین کە باوانمان بەندایەتییان بۆی دەکرد؟ ئێمە بەڕاستی لەنێو گومانێکداین لەوەی کە تۆ بەرەو پیری بانگمان دەکەیت، سۆبارین [بەتەواوەتی دوودڵین]!»","11:63":"گوتی: «ئەی قەومەکەم! بیهێننە بەرچاوتان کە ئەگەر لەسەر بەڵگەیەکی ئاشکرای پەروەردگارم بم و لە خۆیەوە میهرێکی تایبەتی دابێتمێ؛ جا کێ لەبەرانبەر خودا سەرکەوتووم ئەکات ئەگەر سەپێچیی ئەو زاتەم کردبێت؟ کەوایە ئێوە هیچ بۆ من زیاد ناکەن، دۆڕان نەبێت.»","11:64":"«ئەی قەومەکەم! ئەمە وشترمێی خودایە، بۆ ئێوە نیشانەیەکی تایبەتە. دەی لێی بگەڕێن لە زەویی خودادا بخوات و بەخراپی دەستی پێ مەگەیەنن، ئەگەرنا ئەشکەنجەیەکی زۆر نزیک دەتانگرێتەوە!»","11:65":"کەچی پەلپەلیان کرد و گوتی: «لە خانووەکەتان سێ ڕۆژ ڕابوێرن. ئەوە بەڵێنێکی بەدرۆنەخراوە.»","11:66":"جا کە فەرمانمان هات، ساڵح و ئەوانەمان لەگەڵیدا ڕزگار کرد کە ئیمانیان هێنابوو بەمیهرێکی تایبەت لە ئێمەوە لەدەست سەرشۆڕیی ئەو ڕۆژە. بەڕاستی پەروەردگارت بەهێز و پڕشکۆیە.","11:67":"ئەوانەیش کە زوڵمیان کرد شاگرمە گرتنی، دەستبەجێ لە خانووەکانیان تەخت بوون.","11:68":"وەک ئەوە بوو کە لەوێدا هەر نەیانگوزەراندبێت. بەدڵنیاییەوە سەموود پەروەردگاریان ژێرەو کرد. ئاگاداری! سەموود لە میهر دوور خرایەوە.","15:80":"بەڕاستی هاودەمانی حیجریش نێردراوەکانیان بەدرۆزن زانی.","15:81":"نیشانەکانی خۆیشمان دانێ، بەڵام ئەوان لێی لالووت بوون.","15:82":"لە شاخەکانیشدا بێباکانە چەندان شەوگەیان دادەتاشی.","15:83":"سەرئەنجام شاگرمەکە لە سوورکەی بەیانیدا گرتنی.","15:84":"ئیدی ئەوە بێنیازی نەکردن کە پەیدایان دەکرد.","26:141":"سەموود پەیامبەرانی بەدرۆزن زانی.","26:142":"دەمێک ساڵحی برایان پێیانی گوت: «ئایا بۆچی خۆتان ناپارێزن؟","26:143":"بەڕاستی من بۆ ئێوە پەیامبەرێکی جێباوەڕم.","26:144":"دەی تەقوای خودا بکەن و خۆویستانە بەگوێم بکەن.","26:145":"لەسەر ئەوە داوای هیچ ڕێزانەیەکیشتان لێ ناکەم؛ بەڕاستی ڕێزانەم تەنیا لەسەر پەروەردگاری جیهانیانە.","26:146":"ئایا ئا لێرەدا ئاساییشدارانە وازتان لێ دەهێنرێت","26:147":"لەنێو باخانێکی چڕوپڕ و کانیاوگەلێکی هەمەجۆر،","26:148":"هەروەها چەندان چنراو و دارخورما کە لقەکەی تێکئاڵاوە؟","26:149":"چەندان شەوگە لە شاخەکان بەلێزانییەوە دادەتاشن.","26:150":"دەی تەقوای خودا بکەن و خۆویستانە بەگوێم بکەن.","26:151":"بەگوێی فەرمانی زیاڕەوان مەکەن:","26:152":"ئەوانەی کە لە زەویدا پشێوی دەنێنەوە و چاکسازی ناکەن.»","26:153":"گوتیان: «بەڕاستی تۆ تەنیا لە جادوولێکراوانیت!","26:154":"تۆ هەر بەشەرێکی وەک خۆمانیت؛ فەرموو نیشانەیەک بهێنە ئەگەر بەڕاستی لە ڕاستگۆیانیت.»","26:155":"گوتی: «ئەمە وشترمێیەکی تایبەتە؛ ڕۆژی ئاوخواردنەوەی خۆی جیاوازە لەو ڕۆژەی کە ئێوە ئاوی تێدا دەخۆنەوە.»","26:156":"بە هەر جۆرە خراپییەکەوە بێت، دەستتان لێی نزیک مەکەنەوە، ئەگینا ئەشکەنجەی ڕۆژێکی مەزن دەتانگرێتەوە!»","26:157":"ئیتر پەلپەلیان کرد، دەستبەجێ پەشیمان بوونەوە.","26:158":"سەرئەنجام ئەشکەنجە گرتنی. بەڕاستی لەوەدا نیشانەیەکی تایبەت هەیە و زۆربەیان ئاساییشبەخش نەبوون.","26:159":"بەدڵنیاییشەوە پەروەردگارت هەر خۆی زۆر شکۆمەند و زۆر میهربەخشە.","27:45":"هەروەها بەڕاستی ناردمان بەرەو سەموود، ساڵحی برای خۆیان: «بەندایەتی بۆ خودا بکەن.» ئیدی بوونە دوو کۆمجیا کە بەگژ یەکدا دەچوون.","27:46":"گوتی: «ئەی قەومەکەم! بۆچی پەلەی دۆخدزێویتانە پێش دۆخجوانی؟ بۆچی داوای چاوپۆشی لە خودا ناکەن بەشکو وەبەر میهر بخرێن؟»","27:47":"گوتیان: «تووشی نەگبەتی بووین بەهۆی خۆت و هەر کەسێکەوە کە لەگەڵتدایە!» گوتی: «نەگبەتیی ئێوە لەلای خودایە، بەڵکو ئێوە قەومێکن کە هەڵدەسەنگێنرێن.»","27:48":"لە شارەکەدا نۆ چەکدار هەبوون کە پشێوییان لە زەوییەکەدا دەنایەوە و چاکسازییان نەدەکرد.","27:49":"گوتیان: «سوێند بە خودا بۆ یەکتر بخۆن کە لە شەودا هێرش بۆ سەر خۆی و خانەوادەی دەکەین، دواتر بە خوێنگرەکەی دەڵێین: ”شایەتیی لەنێوچوونی خانەوادەکەی نەبووین و بەدڵنیاییەوە ڕاستگۆین!“»","27:50":"نەخشەیەکیان کێشا، ئێمەیش نەخشەیەکمان کێشا بەبێ ئەوەی ئەوان هەست بکەن.","27:51":"دەی سەرنج بدە ئەنجامی نەخشەکەیان چۆن بوو؛ بەدڵنیاییەوە خۆیان و قەومیانمان وێران کرد هەموو پێکەوە.","27:52":"دەی ئەوە شەوگەکانیانە، بەهۆی ئەوەوە چۆڵوهۆڵە کە زوڵمیان کرد. بەڕاستی لەوەدا نیشانەیەکی تایبەت بۆ هەر قەومێک هەیە کە بزانن.","27:53":"ئەوانەیشمان ڕزگار کرد کە ئیمانیان هێنابوو و بەبەردەوامی خۆیان دەپاراست.","41:17":"سەبارەت بە سەموودیش، ڕێنموونیانمان کردن، بەڵام کوێرییان بەسەر ڕێبەرییەوە زۆر خۆشویست؛ بۆیە تریشقەی ئەشکەنجەی ڕسواکەر گرتنی بەهۆی ئەوەوە کە پەیدایان دەکرد.","41:18":"ئەوانەیشمان ڕزگار کرد کە ئیمانیان هێنابوو و خۆیان دەپاراست.","51:43":"لە (بەسەرهاتی) سەموودیشدا (پەندگەل هەن) دەمێک پێیان گوترا: «بەشێوەیەکی کاتی خۆشی ببینن.»","51:44":"ئیدی سەرکەشییان لە فەرمانی پەروەردگاریان کرد، بۆیە تریشقە گرتنی لە کاتێکدا سەرنجیان دەدا.","51:45":"ئیدی نە توانای هەستانەوەیان هەبوو و نە خۆسەرخەر بوون.","54:23":"سەموود وریاکەرەوەکانی بەدرۆزن زانی.","54:24":"ئەوە بوو کە گوتیان: «شوێن بەشەرێک لە خۆمان بکەوین؟ ئەگەر وەهایە، ئێمە لە گومڕاییەکی ئاشکرا و شکستداین.","54:25":"ئایا یاد لەنێوماندا هەر بۆ سەر ئەو خراوە؟ بەڵکو ئەو کونەدرۆیەکی لووتبەرزە!»","54:26":"سبەی دەزانن کە کێ کونەدرۆ و لووتبەرزە.","54:27":"«بەدڵنیاییەوە ئێمە نێردەری وشترمێیەکی تایبەتین، وەک هەڵسەنگاندنێکی سەخت بۆیان، دەی (ئەی ساڵح) چاوەڕێیان بکە و خۆت زۆر ڕابگرە.","54:28":"گەرمەهەواڵیان پێ بدە کە ئاوەکە لەنێوانیاندا دابەشکراوە؛ هەریەکەو لە نۆرەنۆشینی خۆیدا ئامادە بێت.»","54:29":"ئیدی بانگی هاودەمەکەیان کرد، دەستبەجێ هەنگاوی نا و پەلپەلی کرد.","54:30":"دەی ئەشکەنجەم و وریاکردنەوەکانم چۆن بوون؟","54:31":"بەدڵنیاییەوە شاگرمەیەکمان بۆ سەریان نارد، ئیدی وەک پووشی ژێرپێی ئاژەڵیان لێ هات.","69:4":"‫سەموود و عاد داخورپێنەکەیان بەدرۆ زانی.‬","69:5":"‫سەبارەت بە سەموود: بە ڕۆچووەکە لەنێو برا.‬","89:9":"ئەو سەموودیانەیش کە لە دۆڵدا بەردیان دەتاشی،","91:11":"سەموود بەهۆی ڕۆچوونی خۆیەوە ڕاستی بەدرۆ زانی؛","91:12":"دەمێک بەدبەخترینەکەی خۆی ئاڕاستە کرد،","91:13":"ئیدی پەیامبەری خودا پێیانی گوت: «(واز لە) وشترمێی خودا و نۆرەی تێراوبوونی (بهێنن).»","91:14":"کەچی بەدرۆزنیان زانی، دەستبەجێ پەلپەلیان کرد؛ سەرئەنجام پەروەردگاریان ئەوانی بەهۆی کلکەتاوانیانەوە کوتی، ئیدی تەختی کرد.","91:15":"لە ئاکامەکەیشی ناترسێت."}`)},Gg={meta:{id:`ar.muyassar`,language:`ar`,kind:`tafsir`,title:`التفسير الميسر`,translator:`مجمع الملك فهد لطباعة المصحف الشريف`,translatorLatin:`King Fahd Glorious Quran Printing Complex`,firstPublished:2009,source:`Tanzil Project translation file ar.muyassar`,sourceUrl:`https://tanzil.net/trans/`,license:`Published by the King Fahd Glorious Quran Printing Complex; distributed by the Tanzil Project for non-commercial use with attribution.`,retrieved:`2026-10-09`,notice:`# --------------------------------------------------------------------
#
#  Quran Translation
#  Name: تفسير المیسر
#  Translator: King Fahad Quran Complex
#  Language: Arabic
#  ID: ar.muyassar
#  Last Update: January 7, 2011
#  Source: Tanzil.net
#
# --------------------------------------------------------------------`},verses:JSON.parse(`{"7:73":"ولقد أرسلنا إلى قبيلة ثمود أخاهم صالحًا لـمَّا عبدوا الأوثان من دون الله تعالى. فقال صالح لهم: يا قوم اعبدوا الله وحده؛ ليس لكم من إله يستحق العبادة غيره جل وعلا، فأخلصوا له العبادة، قد جئتكم بالبرهان على صدق ما أدعوكم إليه، إذ دعوتُ الله أمامكم، فأخرج لكم من الصخرة ناقة عظيمة كما سألتم، فاتركوها تأكل في أرض الله من المراعي، ولا تتعرضوا لها بأي أذى، فيصيبكم بسبب ذلك عذاب موجع.","7:74":"واذكروا نعمة الله عليكم، إذ جعلكم تَخْلُفون في الأرض مَن قبلكم، من بعد قبيلة عاد، ومكَّن لكم في الأرض الطيبة تنزلونها، فتبنون في سهولها البيوت العظيمة، وتنحتون من جبالها بيوتًا أخرى، فاذكروا نِعَمَ الله عليكم، ولا تَسْعَوا في الأرض بالإفساد.","7:75":"قال السادة والكبراء من الذين استعلَوا -من قوم صالح- للمؤمنين الذين استضعفوهم، واستهانوا بهم: أتعلمون حقيقة أن صالحًا قد أرسله الله إلينا؟ قال الذين آمنوا: إنا مصدقون بما أرسله الله به، متَّبعون لشرعه.","7:76":"قال الذين استعلَوْا: إنَّا بالذي صدَّقتم به واتبعتموه من نبوة صالح جاحدون.","7:77":"فنحروا الناقة استخفافا منهم بوعيد صالح، واستكبروا عن امتثال أمر ربهم، وقالوا على سبيل الاستهزاء واستبعاد العذاب: يا صالح ائتنا بما تتوعَّدنا به من العذاب، إن كنت مِن رسل الله.","7:78":"فأخذَت الذين كفروا الزلزلةُ الشديدة التي خلعت قلوبهم، فأصبحوا في بلدهم هالكين، لاصقين بالأرض على رُكَبهم ووجوههم، لم يُفْلِت منهم أحد.","7:79":"فأعرض صالح عليه السلام عن قومه -حين عقروا الناقة وحل بهم الهلاك- وقال لهم: يا قوم لقد أبلغتكم ما أمرني ربي بإبلاغه من أمره ونهيه، وبَذَلْت لكم وسعي في الترغيب والترهيب والنصح، ولكنكم لا تحبون الناصحين، فرددتم قولهم، وأطعتم كل شيطان رجيم.","11:61":"وأرسلنا إلى ثمود أخاهم صالحًا، فقال لهم: يا قوم اعبدوا الله وحده ليس لكم من إله يستحق العبادة غيره جل وعلا، فأخلصوا له العبادة، هو الذي بدأ خَلْقكم من الأرض بخلق أبيكم آدم منها، وجعلكم عُمَّارا لها، فاسألوه أن يغفر لكم ذنوبكم، وارجعوا إليه بالتوبة النصوح. إن ربي قريب لمن أخلص له العبادة، ورغب إليه في التوبة، مجيب له إذا دعاه.","11:62":"قالت ثمود لنبيِّهم صالح: لقد كنا نرجو أن تكون فينا سيدًا مطاعًا قبل هذا القول الذي قلته لنا، أتنهانا أن نعبد الآلهة التي كان يعبدها آباؤنا؟ وإننا لفي شكٍّ مريب مِن دعوتك لنا إلى عبادة الله وحده.","11:63":"قال صالح لقومه: يا قوم أخبروني إن كنت على برهان من الله وآتاني منه النبوة والحكمة، فمن الذي يدفع عني عقاب الله تعالى إن عصيته فلم أبلِّغ الرسالة وأنصحْ لكم؟ فما تزيدونني غير تضليل وإبعاد عن الخير.","11:64":"ويا قوم هذه ناقة الله جعلها لكم حجة وعلامة تدلُّ على صدقي فيما أدعوكم إليه، فاتركوها تأكل في أرض الله فليس عليكم رزقها، ولا تمسُّوها بعَقْر، فإنكم إن فعلتم ذلك يأخذكم من الله عذاب قريب من عَقْرها.","11:65":"فكذَّبوه ونحروا الناقة، فقال لهم صالح: استمتعوا بحياتكم في بلدكم ثلاثة أيام، فإن العذاب نازل بكم بعدها، وذلك وَعْدٌ من الله غير مكذوب، لا بد من وقوعه.","11:66":"فلما جاء أمرنا بهلاك ثمود نجينا صالحًا والذين آمنوا معه من الهلاك برحمة منا، ونجيناهم من هوان ذلك اليوم وذلَّته. إن ربك -أيها الرسول- هو القوي العزيز، ومِن قوته وعزته أن أهلك الأمم الطاغية، ونجَّى الرسل وأتباعهم.","11:67":"وأخذت الصيحة القوية ثمود الظالمين، فأصبحوا في ديارهم موتى هامدين ساقطين على وجوههم لا حِرَاك لهم.","11:68":"كأنهم في سرعة زوالهم وفنائهم لم يعيشوا فيها. ألا إن ثمود جحدوا بآيات ربهم وحججه. ألا بُعْدًا لثمود وطردًا لهم من رحمة الله، فما أشقاهم وأذلَّهم!!","15:80":"ولقد كذَّب سكان \\"وادي الحِجْر\\" صالحًا عليه السلام، وهم ثمود فكانوا بذلك مكذبين لكل المرسلين؛ لأن من كذَّب نبيًا فقد كذَّب الأنبياء كلهم؛ لأنهم على دين واحد.","15:81":"وآتينا قوم صالح آياتنا الدالة على صحة ما جاءهم به صالح من الحق، ومن جملتها الناقة، فلم يعتبروا بها، وكانوا عنها مبتعدين معرضين.","15:82":"وكانوا ينحتون الجبال، فيتخذون منها بيوتًا، وهم آمنون من أن تسقط عليهم أو تخرب.","15:83":"فأخذتهم صاعقة العذاب وقت الصباح مبكرين، فما دفع عنهم عذابَ الله الأموالُ والحصونُ في الجبال، ولا ما أُعطوه من قوة وجاه.","15:84":"فأخذتهم صاعقة العذاب وقت الصباح مبكرين، فما دفع عنهم عذابَ الله الأموالُ والحصونُ في الجبال، ولا ما أُعطوه من قوة وجاه.","26:141":"كذَّبت قبيلة ثمود أخاهم صالحًا في رسالته ودعوته إلى توحيد الله، فكانوا بهذا مكذِّبين لجميع الرسل؛ لأنهم جميعًا يدعون إلى توحيد الله.","26:142":"إذ قال لهم أخوهم صالح: ألا تخشون عقاب الله، فتُفرِدونه بالعبادة؟ إني مرسَل من الله إليكم، حفيظ على هذه الرسالة كما تلقيتها عن الله، فاحذروا عقابه تعالى، وامتثلوا ما دعوتكم إليه. وما أطلب منكم على نصحي وإرشادي لكم أي جزاء، ما جزائي إلا على رب العالمين.","26:143":"إذ قال لهم أخوهم صالح: ألا تخشون عقاب الله، فتُفرِدونه بالعبادة؟ إني مرسَل من الله إليكم، حفيظ على هذه الرسالة كما تلقيتها عن الله، فاحذروا عقابه تعالى، وامتثلوا ما دعوتكم إليه. وما أطلب منكم على نصحي وإرشادي لكم أي جزاء، ما جزائي إلا على رب العالمين.","26:144":"إذ قال لهم أخوهم صالح: ألا تخشون عقاب الله، فتُفرِدونه بالعبادة؟ إني مرسَل من الله إليكم، حفيظ على هذه الرسالة كما تلقيتها عن الله، فاحذروا عقابه تعالى، وامتثلوا ما دعوتكم إليه. وما أطلب منكم على نصحي وإرشادي لكم أي جزاء، ما جزائي إلا على رب العالمين.","26:145":"إذ قال لهم أخوهم صالح: ألا تخشون عقاب الله، فتُفرِدونه بالعبادة؟ إني مرسَل من الله إليكم، حفيظ على هذه الرسالة كما تلقيتها عن الله، فاحذروا عقابه تعالى، وامتثلوا ما دعوتكم إليه. وما أطلب منكم على نصحي وإرشادي لكم أي جزاء، ما جزائي إلا على رب العالمين.","26:146":"أيترككم ربكم فيما أنتم فيه من النعيم مستقرين في هذه الدنيا آمنين من العذاب والزوال والموت؟ في حدائق مثمرة وعيون جارية وزروع كثيرة ونخل ثمرها يانع لين نضيج، وتنحتون من الجبال بيوتًا ماهرين بنحتها، أَشِرين بَطِرين.","26:147":"أيترككم ربكم فيما أنتم فيه من النعيم مستقرين في هذه الدنيا آمنين من العذاب والزوال والموت؟ في حدائق مثمرة وعيون جارية وزروع كثيرة ونخل ثمرها يانع لين نضيج، وتنحتون من الجبال بيوتًا ماهرين بنحتها، أَشِرين بَطِرين.","26:148":"أيترككم ربكم فيما أنتم فيه من النعيم مستقرين في هذه الدنيا آمنين من العذاب والزوال والموت؟ في حدائق مثمرة وعيون جارية وزروع كثيرة ونخل ثمرها يانع لين نضيج، وتنحتون من الجبال بيوتًا ماهرين بنحتها، أَشِرين بَطِرين.","26:149":"أيترككم ربكم فيما أنتم فيه من النعيم مستقرين في هذه الدنيا آمنين من العذاب والزوال والموت؟ في حدائق مثمرة وعيون جارية وزروع كثيرة ونخل ثمرها يانع لين نضيج، وتنحتون من الجبال بيوتًا ماهرين بنحتها، أَشِرين بَطِرين.","26:150":"فخافوا عقوبة الله، واقبلوا نصحي، ولا تنقادوا لأمر المسرفين على أنفسهم المتمادين في معصية الله الذين دأبوا على الإفساد في الأرض إفسادًا لا إصلاح فيه.","26:151":"فخافوا عقوبة الله، واقبلوا نصحي، ولا تنقادوا لأمر المسرفين على أنفسهم المتمادين في معصية الله الذين دأبوا على الإفساد في الأرض إفسادًا لا إصلاح فيه.","26:152":"فخافوا عقوبة الله، واقبلوا نصحي، ولا تنقادوا لأمر المسرفين على أنفسهم المتمادين في معصية الله الذين دأبوا على الإفساد في الأرض إفسادًا لا إصلاح فيه.","26:153":"قالت ثمود لنبيها صالح: ما أنت إلا من الذين سُحروا سِحْرًا كثيرًا، حتى غلب السحر على عقلك. ما أنت إلا فرد مماثل لنا في البشرية من بني آدم، فكيف تتميز علينا بالرسالة؟ فأت بحجة واضحة تدل على ثبوت رسالتك، إن كنت صادقًا في دعواك أن الله أرسلك إلينا.","26:154":"قالت ثمود لنبيها صالح: ما أنت إلا من الذين سُحروا سِحْرًا كثيرًا، حتى غلب السحر على عقلك. ما أنت إلا فرد مماثل لنا في البشرية من بني آدم، فكيف تتميز علينا بالرسالة؟ فأت بحجة واضحة تدل على ثبوت رسالتك، إن كنت صادقًا في دعواك أن الله أرسلك إلينا.","26:155":"قال لهم صالح- وقد أتاهم بناقة أخرجها الله له من الصخرة-: هذه ناقة الله لها نصيب من الماء في يوم معلوم، ولكم نصيب منه في يوم آخر. ليس لكم أن تشربوا في اليوم الذي هو نصيبها، ولا هي تشرب في اليوم الذي هو نصيبكم، ولا تنالوها بشيء مما يسوءها كضَرْبٍ أو قتل أو نحو ذلك، فيهلككم الله بعذابِ يومٍ تعظم شدته؛ بسبب ما يقع فيه من الهول والشدة.","26:156":"قال لهم صالح- وقد أتاهم بناقة أخرجها الله له من الصخرة-: هذه ناقة الله لها نصيب من الماء في يوم معلوم، ولكم نصيب منه في يوم آخر. ليس لكم أن تشربوا في اليوم الذي هو نصيبها، ولا هي تشرب في اليوم الذي هو نصيبكم، ولا تنالوها بشيء مما يسوءها كضَرْبٍ أو قتل أو نحو ذلك، فيهلككم الله بعذابِ يومٍ تعظم شدته؛ بسبب ما يقع فيه من الهول والشدة.","26:157":"فنحروا الناقة، فأصبحوا متحسرين على ما فعلوا لَمَّا أيقنوا بالعذاب، فلم ينفعهم ندمهم.","26:158":"فنزل بهم عذاب الله الذي توعدهم به صالح عليه السلام، فأهلكهم. إن في إهلاك ثمود لَعبرة لمن اعتبر بهذا المصير، وما كان أكثرهم مؤمنين.","26:159":"وإن ربك لهو العزيز القاهر المنتقم من أعدائه المكذبين، الرحيم بمن آمن من خلقه.","27:45":"ولقد أرسلنا إلى ثمود أخاهم صالحًا: أن وحِّدوا الله، ولا تجعلوا معه إلهًا آخر، فلما أتاهم صالحٌ داعيًا إلى توحيد الله وعبادته وحده صار قومه فريقين: أحدهما مؤمن به، والآخر كافر بدعوته، وكل منهم يزعم أن الحق معه.","27:46":"قال صالح للفريق الكافر: لِمَ تبادرون الكفر وعمل السيئات الذي يجلب لكم العذاب، وتؤخرون الإيمان وفِعْل الحسنات الذي يجلب لكم الثواب؟ هلا تطلبون المغفرة من الله ابتداء، وتتوبون إليه؛ رجاء أن ترحموا.","27:47":"قال قوم صالح له: تَشاءَمْنا بك وبمن معك ممن دخل في دينك، قال لهم صالح: ما أصابكم الله مِن خير أو شر فهو مقدِّره عليكم ومجازيكم به، بل أنتم قوم تُخْتَبرون بالسراء والضراء والخير والشر.","27:48":"وكان في مدينة صالح -وهي \\"الحِجْر\\" الواقعة في شمال غرب جزيرة العرب- تسعة رجال، شأنهم الإفساد في الأرض، الذي لا يخالطه شيء من الصلاح.","27:49":"قال هؤلاء التسعة بعضهم لبعض: تقاسموا بالله بأن يحلف كل واحد للآخرين: لنأتينَّ صالحًا بغتة في الليل فنقتله ونقتل أهله، ثم لنقولَنَّ لوليِّ الدم مِن قرابته: ما حضرنا قتلهم، وإنا لصادقون فيما قلناه.","27:50":"ودبَّروا هذه الحيلة لإهلاك صالح وأهله مكرًا منهم، فنصرنا نبينا صالحًا عليه السلام، وأخذناهم بالعقوبة على غِرَّة، وهم لا يتوقعون كيدنا لهم جزاءً على كيدهم.","27:51":"فانظر -أيها الرسول- نظرة اعتبار إلى عاقبة غَدْر هؤلاء الرهط بنبيهم صالح؟ أنا أهلكناهم وقومهم أجمعين.","27:52":"فتلك مساكنهم خالية ليس فيها منهم أحد، أهلكهم الله؛ بسبب ظلمهم لأنفسهم بالشرك، وتكذيب نبيهم. إن في ذلك التدمير والإهلاك لَعظة لقوم يعلمون ما فعلناه بهم، وهذه سنتنا فيمن يكذب المرسلين.","27:53":"وأنجينا مما حلَّ بثمود من الهلاك صالحًا والمؤمنين به، الذين كانوا يتقون بإيمانهم عذاب الله.","41:17":"وأما ثمود قوم صالح فقد بينَّا لهم سبيل الحق وطريق الرشد، فاختاروا العمى على الهدى، فأهلكتهم صاعقة العذاب المهين؛ بسبب ما كانوا يقترفون من الآثام بكفرهم بالله وتكذيبهم رسله.","41:18":"ونجَّينا الذين آمنوا من العذاب الذي أخذ عادًا وثمود، وكان هؤلاء الناجون يخافون الله ويتقونه.","51:43":"وفي شأن ثمود وإهلاكهم آيات وعبر، إذ قيل لهم: انتفعوا بحياتكم حتى تنتهي آجالكم. فعصوا أمر ربهم، فأخذتهم صاعقة العذاب، وهم ينظرون إلى عقوبتهم بأعينهم.","51:44":"وفي شأن ثمود وإهلاكهم آيات وعبر، إذ قيل لهم: انتفعوا بحياتكم حتى تنتهي آجالكم. فعصوا أمر ربهم، فأخذتهم صاعقة العذاب، وهم ينظرون إلى عقوبتهم بأعينهم.","51:45":"فما أمكنهم الهرب ولا النهوض مما هم فيه من العذاب، وما كانوا منتصرين لأنفسهم.","54:23":"كذبت ثمود -وهم قوم صالح- بالآيات التي أُنذرِوا بها، فقالوا: أبشرًا منا واحدًا نتبعه نحن الجماعة الكثيرة وهو واحد؟ إنا إذا لفي بُعْدٍ عن الصواب وجنون.","54:24":"كذبت ثمود -وهم قوم صالح- بالآيات التي أُنذرِوا بها، فقالوا: أبشرًا منا واحدًا نتبعه نحن الجماعة الكثيرة وهو واحد؟ إنا إذا لفي بُعْدٍ عن الصواب وجنون.","54:25":"أأُنزل عليه الوحي وخُصَّ بالنبوة مِن بيننا، وهو واحد منا؟ بل هو كثير الكذب والتجبر. سَيَرون عند نزول العذاب بهم في الدنيا ويوم القيامة مَنِ الكذاب المتجبر؟","54:26":"أأُنزل عليه الوحي وخُصَّ بالنبوة مِن بيننا، وهو واحد منا؟ بل هو كثير الكذب والتجبر. سَيَرون عند نزول العذاب بهم في الدنيا ويوم القيامة مَنِ الكذاب المتجبر؟","54:27":"إنا مخرجو الناقة التي سألوها من الصخرة؛ اختبارًا لهم، فانتظر- يا صالح- ما يحلُّ بهم من العذاب، واصطبر على دعوتك إياهم وأذاهم لك.","54:28":"وأخبرهم أن الماء مقسوم بين قومك والناقة: للناقة يوم، ولهم يوم، كل شِرْب يحضره مَن كانت قسمته، ويُحظر على من ليس بقسمة له.","54:29":"فنادوا صاحبهم بالحض على عقرها، فتناول الناقة بيده، فنحرها فعاقَبْتُهم، فكيف كان عقابي لهم على كفرهم، وإنذاري لمن عصى رسلي؟","54:30":"فنادوا صاحبهم بالحض على عقرها، فتناول الناقة بيده، فنحرها فعاقَبْتُهم، فكيف كان عقابي لهم على كفرهم، وإنذاري لمن عصى رسلي؟","54:31":"إنا أرسلنا عليهم جبريل، فصاح بهم صيحة واحدة، فبادوا عن آخرهم، فكانوا كالزرع اليابس الذي يُجْعل حِظارًا على الإبل والمواشي.","69:4":"كذَّبت ثمود، وهم قوم صالح، وعاد، وهم قوم هود بالقيامة التي تقرع القلوب بأهوالها.","69:5":"فأما ثمود فأهلكوا بالصيحة العظيمة التي جاوزت الحد في شدتها، وأمَّا عاد فأُهلِكوا بريح باردة شديدة الهبوب، سلَّطها الله عليهم سبع ليال وثمانية أيام متتابعة، لا تَفْتُر ولا تنقطع، فترى القوم في تلك الليالي والأيام موتى كأنهم أصول نخل خَرِبة متآكلة الأجواف. فهل ترى لهؤلاء القوم مِن نفس باقية دون هلاك؟","89:9":"وكيف فعل بثمود قوم صالح الذين قطعوا الصخر بالوادي واتخذوا منه بيوتًا؟","91:11":"كذَّبت ثمود نبيها ببلوغها الغاية في العصيان، إذ نهض أكثر القبيلة شقاوة لعقر الناقة، فقال لهم رسول الله صالح عليه السلام: احذروا أن تمسوا الناقة بسوء؛ فإنها آية أرسلها الله إليكم، تدل على صدق نبيكم، واحذروا أن تعتدوا على سقيها، فإن لها شِرْب يوم ولكم شِرْب يوم معلوم. فشق عليهم ذلك، فكذبوه فيما توعَّدهم به فنحروها، فأطبق عليهم ربهم العقوبة بجرمهم، فجعلها عليهم على السواء فلم يُفْلِت منهم أحد. ولا يخاف- جلت قدرته- تبعة ما أنزله بهم من شديد العقاب.","91:12":"كذَّبت ثمود نبيها ببلوغها الغاية في العصيان، إذ نهض أكثر القبيلة شقاوة لعقر الناقة، فقال لهم رسول الله صالح عليه السلام: احذروا أن تمسوا الناقة بسوء؛ فإنها آية أرسلها الله إليكم، تدل على صدق نبيكم، واحذروا أن تعتدوا على سقيها، فإن لها شِرْب يوم ولكم شِرْب يوم معلوم. فشق عليهم ذلك، فكذبوه فيما توعَّدهم به فنحروها، فأطبق عليهم ربهم العقوبة بجرمهم، فجعلها عليهم على السواء فلم يُفْلِت منهم أحد. ولا يخاف- جلت قدرته- تبعة ما أنزله بهم من شديد العقاب.","91:13":"كذَّبت ثمود نبيها ببلوغها الغاية في العصيان، إذ نهض أكثر القبيلة شقاوة لعقر الناقة، فقال لهم رسول الله صالح عليه السلام: احذروا أن تمسوا الناقة بسوء؛ فإنها آية أرسلها الله إليكم، تدل على صدق نبيكم، واحذروا أن تعتدوا على سقيها، فإن لها شِرْب يوم ولكم شِرْب يوم معلوم. فشق عليهم ذلك، فكذبوه فيما توعَّدهم به فنحروها، فأطبق عليهم ربهم العقوبة بجرمهم، فجعلها عليهم على السواء فلم يُفْلِت منهم أحد. ولا يخاف- جلت قدرته- تبعة ما أنزله بهم من شديد العقاب.","91:14":"كذَّبت ثمود نبيها ببلوغها الغاية في العصيان، إذ نهض أكثر القبيلة شقاوة لعقر الناقة، فقال لهم رسول الله صالح عليه السلام: احذروا أن تمسوا الناقة بسوء؛ فإنها آية أرسلها الله إليكم، تدل على صدق نبيكم، واحذروا أن تعتدوا على سقيها، فإن لها شِرْب يوم ولكم شِرْب يوم معلوم. فشق عليهم ذلك، فكذبوه فيما توعَّدهم به فنحروها، فأطبق عليهم ربهم العقوبة بجرمهم، فجعلها عليهم على السواء فلم يُفْلِت منهم أحد. ولا يخاف- جلت قدرته- تبعة ما أنزله بهم من شديد العقاب.","91:15":"كذَّبت ثمود نبيها ببلوغها الغاية في العصيان، إذ نهض أكثر القبيلة شقاوة لعقر الناقة، فقال لهم رسول الله صالح عليه السلام: احذروا أن تمسوا الناقة بسوء؛ فإنها آية أرسلها الله إليكم، تدل على صدق نبيكم، واحذروا أن تعتدوا على سقيها، فإن لها شِرْب يوم ولكم شِرْب يوم معلوم. فشق عليهم ذلك، فكذبوه فيما توعَّدهم به فنحروها، فأطبق عليهم ربهم العقوبة بجرمهم، فجعلها عليهم على السواء فلم يُفْلِت منهم أحد. ولا يخاف- جلت قدرته- تبعة ما أنزله بهم من شديد العقاب."}`)},Kg={id:`en-pickthall`,lang:`en`,name:`The Meaning of the Glorious Koran`,translator:`Mohammed Marmaduke Pickthall`,year:1930,license:`Public domain`,sourceUrl:`https://tanzil.net/trans/en.pickthall`,verses:{"7:73":`And to (the tribe of) Thamud (We sent) their brother Salih. He said: O my people! Serve Allah. Ye have no other Allah save Him. A wonder from your Lord hath come unto you. Lo! this is the camel of Allah, a token unto you; so let her feed in Allah's earth, and touch her not with hurt lest painful torment seize you.`,"7:74":`And remember how He made you viceroys after A'ad and gave you station in the earth. Ye choose castles in the plains and hew the mountains into dwellings. So remember (all) the bounties of Allah and do not evil, making mischief in the earth.`,"7:75":`The chieftains of his people, who were scornful, said unto those whom they despised, unto such of them as believed: Know ye that Salih is one sent from his Lord? They said: Lo! In that wherewith he hath been sent we are believers.`,"7:76":`Those who were scornful said: Lo! in that which ye believe we are disbelievers.`,"7:77":`So they hamstrung the she-camel, and they flouted the commandment of their Lord, and they said: O Salih! Bring upon us that thou threatenest if thou art indeed of those sent (from Allah).`,"7:78":`So the earthquake seized them, and morning found them prostrate in their dwelling-place.`,"7:79":`And (Salih) turned from them and said: O my people! I delivered my Lord's message unto you and gave you good advice, but ye love not good advisers.`,"11:61":`And unto (the tribe of) Thamud (We sent) their brother Salih. He said: O my people! Serve Allah, Ye have no other Allah save Him. He brought you forth from the earth and hath made you husband it. So ask forgiveness of Him and turn unto Him repentant. Lo! my Lord is Nigh, Responsive.`,"11:62":`They said: O Salih! Thou hast been among us hitherto as that wherein our hope was placed. Dost thou ask us not to worship what our fathers worshipped? Lo! we verily are in grave doubt concerning that to which thou callest us.`,"11:63":`He said: O my people! Bethink you: if I am (acting) on clear proof from my Lord and there hath come unto me a mercy from Him, who will save me from Allah if I disobey Him? Ye would add to me naught save perdition.`,"11:64":`O my people! This is the camel of Allah, a token unto you, so suffer her to feed in Allah's earth, and touch her not with harm lest a near torment seize you.`,"11:65":`But they hamstrung her, and then he said: Enjoy life in your dwelling-place three days! This is a threat that will not be belied.`,"11:66":`So, when Our commandment came to pass, We saved Salih, and those who believed with him, by a mercy from Us, from the ignominy of that day. Lo, thy Lord! He is the Strong, the Mighty.`,"11:67":`And the (awful) Cry overtook those who did wrong, so that morning found them prostrate in their dwellings,`,"11:68":`As though they had not dwelt there. Lo! Thamud disbelieved in their Lord. A far removal for Thamud!`,"26:141":`(The tribe of) Thamud denied the messengers (of Allah)`,"26:142":`When their brother Salih said unto them: Will ye not ward off (evil)?`,"26:143":`Lo! I am a faithful messenger unto you,`,"26:144":`So keep your duty to Allah and obey me.`,"26:145":`And I ask of you no wage therefor; my wage is the concern only of the Lord of the Worlds.`,"26:146":`Will ye be left secure in that which is here before us,`,"26:147":`In gardens and watersprings.`,"26:148":`And tilled fields and heavy-sheathed palm-trees,`,"26:149":`Though ye hew out dwellings in the mountain, being skilful?`,"26:150":`Therefor keep your duty to Allah and obey me,`,"26:151":`And obey not the command of the prodigal,`,"26:152":`Who spread corruption in the earth, and reform not.`,"26:153":`They said: Thou art but one of the bewitched;`,"26:154":`Thou art but a mortal like us. So bring some token if thou art of the truthful.`,"26:155":`He said: (Behold) this she-camel. She hath the right to drink (at the well), and ye have the right to drink, (each) on an appointed day.`,"26:156":`And touch her not with ill lest there come on you the retribution of an awful day.`,"26:157":`But they hamstrung her, and then were penitent.`,"26:158":`So the retribution came on them. Lo! herein is indeed a portent, yet most of them are not believers.`,"26:159":`And lo! thy Lord! He is indeed the Mighty, the Merciful.`,"27:45":`And We verily sent unto Thamud their brother Salih, saying: Worship Allah. And lo! they (then became two parties quarrelling.`,"27:46":`He said: O my people! Why will ye hasten on the evil rather than the good? Why will ye not ask pardon of Allah, that ye may receive mercy.`,"27:47":`They said: We augur evil of thee and those with thee. He said: Your evil augury is with Allah. Nay, but ye are folk that are being tested.`,"27:48":`And there were in the city nine persons who made mischief in the land and reformed not.`,"27:49":`They said: Swear one to another by Allah that we verily will attack him and his household by night, and afterward we will surely say unto his friend: We witnessed not the destruction of his household. And lo! we are truthtellers.`,"27:50":`So they plotted a plot: and We plotted a plot, while they perceived not.`,"27:51":`Then see the nature of the consequence of their plotting, for lo! We destroyed them and their people, every one.`,"27:52":`See, yonder are their dwellings empty and in ruins because they did wrong. Lo! herein is indeed a portent for a people who have knowledge.`,"27:53":`And we saved those who believed and used to ward off (evil).`,"54:23":`(The tribe of) Thamud rejected warnings`,"54:24":`For they said; Is it a mortal man, alone among us, that we are to follow? Then indeed we should fall into error and madness.`,"54:25":`Hath the remembrance been given unto him alone among us? Nay, but he is a rash liar.`,"54:26":`(Unto their warner it was said): To-morrow they will know who is the rash liar.`,"54:27":`Lo! We are sending the she-camel as a test for them; so watch them and have patience;`,"54:28":`And inform them that the water is to be shared between (her and) them. Every drinking will be witnessed.`,"54:29":`But they call their comrade and he took and hamstrung (her).`,"54:30":`Then see how (dreadful) was My punishment after My warnings!`,"54:31":`Lo! We sent upon them one Shout, and they became as the dry twigs (rejected by) the builder of a cattle-fold.`,"91:11":`(The tribe of) Thamud denied (the truth) in their rebellious pride,`,"91:12":`When the basest of them broke forth`,"91:13":`And the messenger of Allah said: It is the she-camel of Allah, so let her drink!`,"91:14":`But they denied him, and they hamstrung her, so Allah doomed them for their sin and rased (their dwellings).`,"91:15":`He dreadeth not the sequel (of events).`,"15:80":`And the dwellers in Al-Hijr denied (Our) messengers.`,"15:81":`And we gave them Our revelations, but they were averse to them.`,"15:82":`And they used to hew out dwellings from the hills, (wherein they dwelt) secure.`,"15:83":`But the (Awful) Cry overtook them at the morning hour,`,"15:84":`And that which they were wont to count as gain availed them not.`,"41:17":`And as for Thamud, We gave them guidance, but they preferred blindness to the guidance, so the bolt of the doom of humiliation overtook them because of what they used to earn.`,"41:18":`And We delivered those who believed and used to keep their duty to Allah.`,"51:43":`And in (the tribe of) Thamud (there is a portent) when it was told them: Take your ease awhile.`,"51:44":`But they rebelled against their Lord's decree, and so the thunderbolt overtook them even while they gazed;`,"51:45":`And they were unable to rise up, nor could they help themselves.`,"69:4":`(The tribes of) Thamud and A'ad disbelieved in the judgment to come.`,"69:5":`As for Thamud, they were destroyed by the lightning.`,"89:9":`And with (the tribe of) Thamud, who clove the rocks in the valley;`}},qg={7:{number:7,name:`Al-A'raf`,nameAr:`الأعراف`},11:{number:11,name:`Hud`,nameAr:`هود`},15:{number:15,name:`Al-Hijr`,nameAr:`الحجر`},26:{number:26,name:`Ash-Shu'ara`,nameAr:`الشعراء`},27:{number:27,name:`An-Naml`,nameAr:`النمل`},41:{number:41,name:`Fussilat`,nameAr:`فصلت`},51:{number:51,name:`Adh-Dhariyat`,nameAr:`الذاريات`},54:{number:54,name:`Al-Qamar`,nameAr:`القمر`},69:{number:69,name:`Al-Haqqah`,nameAr:`الحاقة`},89:{number:89,name:`Al-Fajr`,nameAr:`الفجر`},91:{number:91,name:`Ash-Shams`,nameAr:`الشمس`}},Jg=[{surah:7,from:73,to:79},{surah:11,from:61,to:68},{surah:26,from:141,to:159},{surah:27,from:45,to:53},{surah:54,from:23,to:31},{surah:91,from:11,to:15}],Yg=[{surah:15,from:80,to:84},{surah:41,from:17,to:18},{surah:51,from:43,to:45},{surah:69,from:4,to:5},{surah:89,from:9,to:9}];function Xg(e){let t=e.meta;return{id:t.id,lang:t.language,name:t.title,translator:t.translator,year:t.firstPublished,license:t.license,sourceUrl:t.sourceUrl,kind:t.kind===`tafsir`?`tafsir`:`translation`,verses:e.verses}}var Zg={en:Kg,ckb:Xg(Wg),ar:Xg(Gg)};function Qg(e=Y().lang){return Zg[e]??Kg}function $g(e,t){return`${e}:${t}`}function e_(e){let[t,n]=e.split(`:`);return{surah:Number(t),ayah:Number(n)}}function t_(e){return Ug[e]??``}function n_(e,t=Y().lang){return Qg(t).verses[e]??``}function r_(e){let t=[];for(let n=e.from;n<=e.to;n++)t.push($g(e.surah,n));return t}function i_(){return Y().digits===`arab`}function a_(e){return qg[e]?.nameAr??Af(e)}function o_(e){let{surah:t,ayah:n}=e_(e);if(i_())return`${a_(t)}: ${Af(n)}`;let r=qg[t];return`${r?r.name+` `:``}${t}:${n}`}function s_(e){if(i_())return`${a_(e.surah)}: ${Af(e.from)}${e.from===e.to?``:`–${Af(e.to)}`}`;let t=qg[e.surah],n=e.from===e.to?`${e.from}`:`${e.from}–${e.to}`;return`${t?t.name+` `:``}${e.surah}:${n}`}function c_(e){return i_()?Af(e_(e).ayah):e}function l_(e,t,n=Y().lang){let r=e[t+1];if(r===void 0)return!1;let i=n_(e[t],n),a=n_(r,n);return a!==``&&i===a}function u_(e){let t=[],n=0;for(;n<e.length;){let{surah:r,ayah:i}=e_(e[n]),a=i,o=n+1;for(;o<e.length;){let t=e_(e[o]);if(t.surah!==r||t.ayah!==a+1)break;a=t.ayah,o++}i_()?t.push(s_({surah:r,from:i,to:a})):t.push(a===i?`${r}:${i}`:`${r}:${i}–${a}`),n=o}return t.join(i_()?`؛ `:`; `)}function d_(e){let t=[...new Set(e)].sort((e,t)=>{let n=e_(e),r=e_(t);return n.surah-r.surah||n.ayah-r.ayah}),n=[];for(let e of t){let{surah:t,ayah:r}=e_(e),i=n[n.length-1];i&&i.surah===t&&i.to===r-1?i.to=r:n.push({surah:t,from:r,to:r})}return n}function $(e,t={},n=[]){let r=document.createElement(e);if(t.class&&(r.className=t.class),t.id&&(r.id=t.id),t.role&&r.setAttribute(`role`,t.role),t.type&&r.setAttribute(`type`,t.type),t.title&&(r.title=t.title),t.lang&&(r.lang=t.lang),t.dir&&(r.dir=t.dir),t.href&&r.setAttribute(`href`,t.href),t.target&&r.setAttribute(`target`,t.target),t.rel&&r.setAttribute(`rel`,t.rel),t.hidden&&(r.hidden=!0),t.disabled&&r.setAttribute(`disabled`,``),t.tabindex!==void 0&&(r.tabIndex=t.tabindex),t.aria)for(let[e,n]of Object.entries(t.aria))r.setAttribute(`aria-${e}`,n);if(t.data)for(let[e,n]of Object.entries(t.data))r.dataset[e]=n;if(t.on)for(let[e,n]of Object.entries(t.on))r.addEventListener(e,n);return f_(r,n),r}function f_(e,t){for(let n of t)n!=null&&n!==!1&&e.appendChild(typeof n==`string`?document.createTextNode(n):n)}function p_(e){for(;e.firstChild;)e.removeChild(e.firstChild)}function m_(e,t){e.textContent!==t&&(e.textContent=t)}var h_=`http://www.w3.org/2000/svg`,g_={book:[`M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z`,`M20 5.5C20 4.7 19.3 4 18.5 4H13v16h5.5c.8 0 1.5-.7 1.5-1.5z`],list:[`M9 6h11`,`M9 12h11`,`M9 18h11`,`M4.5 6h.01`,`M4.5 12h.01`,`M4.5 18h.01`],help:[`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z`,`M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6`,`M12 17h.01`],gear:[`M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z`,`M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.6-1.5L14.1 2h-4.2l-.4 2.5A7.6 7.6 0 0 0 6.9 6l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4.2l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.3.9 2-3.4z`],pause:[`M8 5v14`,`M16 5v14`],play:[`M7 4.5v15l12-7.5z`],prev:[`M15 6l-6 6 6 6`],next:[`M9 6l6 6-6 6`],replay:[`M4 12a8 8 0 1 0 2.4-5.7`,`M4 4v4h4`],close:[`M6 6l12 12`,`M18 6L6 18`],walk:[`M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z`,`M9.5 21l2-6 2.5 2.5V21`,`M8 10l3-3 3 2 2.5 3`,`M11 7l-1 5 2.5 2`],eye:[`M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z`,`M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z`],home:[`M3 11l9-7 9 7`,`M5 10v10h14V10`],film:[`M4 5h16v14H4z`,`M4 9h16`,`M4 15h16`,`M8 5v4`,`M16 5v4`,`M8 15v4`,`M16 15v4`]};function __(e,t=22){let n=document.createElementNS(h_,`svg`);n.setAttribute(`viewBox`,`0 0 24 24`),n.setAttribute(`width`,String(t)),n.setAttribute(`height`,String(t)),n.setAttribute(`fill`,`none`),n.setAttribute(`stroke`,`currentColor`),n.setAttribute(`stroke-width`,`1.8`),n.setAttribute(`stroke-linecap`,`round`),n.setAttribute(`stroke-linejoin`,`round`),n.setAttribute(`aria-hidden`,`true`),n.setAttribute(`focusable`,`false`);for(let t of g_[e]??[]){let r=document.createElementNS(h_,`path`);r.setAttribute(`d`,t),e===`play`&&r.setAttribute(`fill`,`currentColor`),n.appendChild(r)}return n}function v_(e){return String(e).replace(/[0-9]/g,e=>`٠١٢٣٤٥٦٧٨٩`[Number(e)])}function y_(e){return Array.from(e.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>!e.hidden&&e.offsetParent!==null)}var b_=[`quran`,`summary`,`interpretation`,`reconstruction`],x_=class{constructor(e,t,n,r){K(this,`root`,void 0),K(this,`layer`,void 0),K(this,`handlers`,void 0),K(this,`settings`,void 0),K(this,`opts`,void 0),K(this,`mode`,`loading`),K(this,`chapterIndex`,0),K(this,`playing`,!1),K(this,`stack`,[]),K(this,`panelWasOpen`,!1),K(this,`toastTimer`,0),K(this,`lastCaption`,null),K(this,`screen`,void 0),K(this,`loadingBar`,null),K(this,`loadingMsg`,null),K(this,`hud`,void 0),K(this,`chapterNum`,void 0),K(this,`chapterTitle`,void 0),K(this,`chapterSub`,void 0),K(this,`chapterRefs`,void 0),K(this,`caption`,void 0),K(this,`captionBadge`,void 0),K(this,`captionText`,void 0),K(this,`captionRefs`,void 0),K(this,`prompt`,void 0),K(this,`promptText`,void 0),K(this,`inspectBtn`,void 0),K(this,`transport`,void 0),K(this,`playBtn`,void 0),K(this,`speedBtn`,void 0),K(this,`progressFill`,void 0),K(this,`progress`,void 0),K(this,`freeBar`,void 0),K(this,`dayChip`,void 0),K(this,`toastEl`,void 0),K(this,`dialogs`,void 0),K(this,`onKeyDown`,e=>this.handleKey(e)),this.root=e,this.handlers=t,this.settings=n,this.opts=r;let i=Y().ui;this.layer=$(`div`,{class:`th-ui`}),this.root.appendChild(this.layer),this.root.classList.toggle(`th-touch`,r.touch),this.chapterNum=$(`span`,{class:`th-chapter-num`}),this.chapterTitle=$(`span`,{class:`th-chapter-title`}),this.chapterSub=$(`span`,{class:`th-chapter-sub`}),this.chapterRefs=$(`button`,{class:`th-chapter-refs`,type:`button`,on:{click:()=>this.openChapterVerses()}});let a=$(`div`,{class:`th-chapter-card`},[$(`button`,{class:`th-chapter-head`,type:`button`,aria:{label:i.hud.chapters},on:{click:()=>this.openChapters()}},[this.chapterNum,this.chapterTitle,this.chapterSub]),this.chapterRefs]),o=$(`div`,{class:`th-hud-actions`},[this.iconButton(`book`,i.hud.verses,()=>this.openChapterVerses()),this.iconButton(`list`,i.hud.chapters,()=>this.openChapters()),this.iconButton(`help`,i.hud.help,()=>this.openHelp()),this.iconButton(`gear`,i.hud.settings,()=>this.openSettings()),this.iconButton(`pause`,i.hud.pause,()=>this.userPause())]);this.captionBadge=$(`span`,{class:`th-badge`}),this.captionText=$(`span`,{class:`th-caption-text`}),this.captionRefs=$(`span`,{class:`th-caption-refs`}),this.caption=$(`button`,{class:`th-caption`,type:`button`,aria:{live:`polite`},title:i.hud.captionHint,on:{click:()=>this.openCaptionVerses()}},[this.captionBadge,this.captionText,this.captionRefs]),this.caption.hidden=!0,this.promptText=$(`span`,{class:`th-prompt-text`}),this.prompt=$(`div`,{class:`th-prompt`,aria:{live:`polite`}},[$(`kbd`,{},[i.hud.inspectKey]),this.promptText]),this.prompt.hidden=!0,this.inspectBtn=$(`button`,{class:`th-inspect-btn`,type:`button`,on:{click:()=>this.handlers.inspect()}}),this.inspectBtn.hidden=!0,this.playBtn=this.iconButton(`pause`,i.transport.pause,()=>this.handlers.togglePlay(),`th-tbtn th-tbtn-play`),this.speedBtn=$(`button`,{class:`th-tbtn th-tbtn-speed`,type:`button`,on:{click:()=>this.cycleSpeed()}}),this.progressFill=$(`div`,{class:`th-progress-fill`}),this.progress=$(`div`,{class:`th-progress`,role:`progressbar`,aria:{label:i.transport.progress,valuemin:`0`,valuemax:`100`,valuenow:`0`}},[this.progressFill]),this.transport=$(`div`,{class:`th-transport`,role:`toolbar`,aria:{label:i.hud.narration}},[this.progress,$(`div`,{class:`th-transport-row`},[this.iconButton(`prev`,i.transport.prev,()=>this.handlers.prev(),`th-tbtn th-tbtn-dir`),this.playBtn,this.iconButton(`replay`,i.transport.replay,()=>this.handlers.replay(),`th-tbtn`),this.iconButton(`next`,i.transport.next,()=>this.handlers.next(),`th-tbtn th-tbtn-dir`),this.speedBtn,$(`span`,{class:`th-transport-spacer`}),$(`button`,{class:`th-btn th-btn-ghost th-explore-btn`,type:`button`,title:i.transport.exploreHint,on:{click:()=>this.handlers.exploreHere()}},[__(`walk`,18),$(`span`,{},[i.transport.explore])])])]),this.freeBar=$(`div`,{class:`th-freebar`},[$(`button`,{class:`th-btn th-btn-ghost`,type:`button`,on:{click:()=>this.handlers.watchGuided()}},[__(`film`,18),$(`span`,{},[i.hud.watchChapter])])]),this.dayChip=$(`div`,{class:`th-daychip`,role:`status`,aria:{live:`polite`}}),this.dayChip.hidden=!0,this.hud=$(`div`,{class:`th-hud`},[$(`div`,{class:`th-hud-top`},[$(`div`,{class:`th-hud-left`},[a,this.dayChip]),o]),$(`div`,{class:`th-hud-bottom`},[this.prompt,this.inspectBtn,this.caption,this.transport,this.freeBar])]),this.toastEl=$(`div`,{class:`th-toast`,role:`status`,aria:{live:`polite`}}),this.dialogs=$(`div`,{class:`th-dialogs`}),this.screen=$(`div`,{class:`th-screen`}),f_(this.layer,[this.hud,this.toastEl,this.screen,this.dialogs]),window.addEventListener(`keydown`,this.onKeyDown),this.applySettingsToRoot(),this.updateSpeedButton(),this.setMode(`loading`)}setLoading(e,t){let n=Y().ui;this.loadingBar||(p_(this.screen),this.loadingBar=$(`div`,{class:`th-loading-fill`}),this.loadingMsg=$(`p`,{class:`th-loading-msg`,aria:{live:`polite`}}),this.screen.appendChild($(`div`,{class:`th-loading`},[$(`h1`,{class:`th-title`},[n.app.title]),$(`p`,{class:`th-loading-label`},[n.app.loading.title]),$(`div`,{class:`th-loading-bar`,role:`progressbar`,aria:{label:n.app.loading.title,valuemin:`0`,valuemax:`100`}},[this.loadingBar]),this.loadingMsg])));let r=Math.round(Math.max(0,Math.min(1,e))*100);this.loadingBar.style.width=`${r}%`,this.loadingBar.parentElement?.setAttribute(`aria-valuenow`,String(r)),this.loadingMsg&&m_(this.loadingMsg,t)}showIntro(){let e=Y().ui,t=Y().content;this.loadingBar=null,p_(this.screen);let n=$(`ul`,{class:`th-legend`});for(let e of b_)n.appendChild($(`li`,{},[this.badge(e),$(`span`,{},[t.sourceKinds[e].description])]));let r=$(`button`,{class:`th-btn th-btn-primary th-btn-big`,type:`button`,on:{click:()=>this.handlers.start(`guided`)}},[$(`span`,{class:`th-btn-label`},[e.intro.begin]),$(`span`,{class:`th-btn-hint`},[e.intro.beginHint])]),i=$(`div`,{class:`th-intro`,role:`region`,aria:{label:e.app.title}},[this.languagePicker(),$(`p`,{class:`th-kicker`},[e.intro.kicker]),$(`h1`,{class:`th-title`},[e.app.title]),$(`p`,{class:`th-lead`},[e.intro.lead]),$(`div`,{class:`th-intro-actions`},[r,$(`button`,{class:`th-btn th-btn-secondary th-btn-big`,type:`button`,on:{click:()=>this.handlers.start(`free`)}},[$(`span`,{class:`th-btn-label`},[e.intro.explore]),$(`span`,{class:`th-btn-hint`},[e.intro.exploreHint])])]),$(`div`,{class:`th-intro-links`},[this.textButton(e.intro.chapters,()=>this.openChapters()),this.textButton(e.intro.settings,()=>this.openSettings()),this.textButton(e.intro.controls,()=>this.openHelp()),this.textButton(e.intro.about,()=>this.openAbout())]),$(`details`,{class:`th-intro-details`},[$(`summary`,{},[e.intro.legendTitle]),n,$(`p`,{class:`th-note`},[e.intro.camelNote])]),$(`p`,{class:`th-note`},[e.intro.depiction]),$(`p`,{class:`th-note`},[e.intro.sensitiveNote]),$(`p`,{class:`th-note th-note-dim`},[e.intro.soundNote]),$(`a`,{class:`th-exit-link`,href:this.opts.mainSiteUrl,on:{click:e=>this.exitClick(e)}},[__(`home`,16),e.intro.exit])]);this.screen.appendChild(i),this.setMode(`intro`),requestAnimationFrame(()=>r.focus({preventScroll:!0}))}showFallback(e,t){let n=Y().ui,r=Y().content;this.closePanels(),this.loadingBar=null,p_(this.screen);let i=e===`no-webgl`?n.fallback.noWebglTitle:e===`context-lost`?n.fallback.lostTitle:n.fallback.errorTitle,a=e===`no-webgl`?n.fallback.noWebgl:e===`context-lost`?n.fallback.lost:n.fallback.error,o=$(`div`,{class:`th-story`});Xd.forEach((e,t)=>{let i=r.chapters[e.id],a=$(`section`,{class:`th-story-chapter`},[$(`h3`,{},[`${Af(t+1)}. ${i.title}`]),$(`p`,{class:`th-chapter-sub`},[i.subtitle])]);for(let t of e.cues)a.appendChild(this.sourceBlock(t.kind,i.cues[t.key]??``,t.refs));a.appendChild(this.textButton(n.fallback.readVerses,()=>this.openVerses(e.reading))),o.appendChild(a)});let s=$(`div`,{class:`th-intro-actions`});e!==`no-webgl`&&s.appendChild($(`button`,{class:`th-btn th-btn-primary`,type:`button`,on:{click:()=>window.location.reload()}},[n.fallback.reload])),s.appendChild($(`a`,{class:`th-btn th-btn-secondary`,href:this.opts.mainSiteUrl},[n.intro.exit])),this.screen.appendChild($(`div`,{class:`th-fallback`,role:`region`,aria:{label:i}},[$(`h1`,{class:`th-title`},[i]),$(`p`,{class:`th-lead`},[a]),t?$(`p`,{class:`th-note th-note-dim`},[t]):null,s,$(`h2`,{},[n.fallback.storyTitle]),o])),this.setMode(`fallback`)}showCompletion(){let e=Y().ui;p_(this.screen);let t=$(`button`,{class:`th-btn th-btn-primary`,type:`button`,on:{click:()=>this.handlers.exploreHere()}},[__(`walk`,18),$(`span`,{},[e.complete.explore])]);this.screen.appendChild($(`div`,{class:`th-complete`,role:`region`,aria:{label:e.complete.title}},[$(`h1`,{class:`th-title`},[e.complete.title]),$(`p`,{class:`th-lead`},[e.complete.body]),this.sourceBlock(`quran`,Y().content.chapters.review.cues.v2,[`27:52`]),$(`div`,{class:`th-intro-actions`},[t,$(`button`,{class:`th-btn th-btn-secondary`,type:`button`,on:{click:()=>this.handlers.restartExperience()}},[e.complete.restart])]),$(`div`,{class:`th-intro-links`},[this.textButton(e.complete.passages,()=>this.openVerses(Jg)),this.textButton(e.complete.reflection,()=>this.openReflection()),this.textButton(e.intro.about,()=>this.openAbout()),$(`a`,{class:`th-text-btn`,href:this.opts.mainSiteUrl,on:{click:e=>this.exitClick(e)}},[e.intro.exit])])])),requestAnimationFrame(()=>t.focus({preventScroll:!0}))}setMode(e){this.mode=e,this.root.dataset.mode=e,(e===`guided`||e===`free`)&&p_(this.screen),e!==`guided`&&this.setCaption(null),e!==`free`&&this.setFocus(null)}setChapter(e){this.chapterIndex=e;let t=Xd[e],n=Y().content.chapters[t.id];m_(this.chapterNum,Mf(Y().ui.hud.chapterOf,{n:e+1,total:Xd.length})),m_(this.chapterTitle,n.title),m_(this.chapterSub,n.subtitle),m_(this.chapterRefs,u_(t.refs)),this.chapterRefs.setAttribute(`aria-label`,`${Y().ui.hud.readVerses}: ${u_(t.refs)}`)}setGuidedState(e,t){let n=Y().ui.transport;if(e!==this.playing){this.playing=e,p_(this.playBtn),this.playBtn.appendChild(__(e?`pause`:`play`));let t=e?n.pause:n.play;this.playBtn.setAttribute(`aria-label`,t),this.playBtn.title=t}let r=Math.round(Math.max(0,Math.min(1,t))*1e3)/10;this.progressFill.style.width=`${r}%`,this.progress.setAttribute(`aria-valuenow`,String(Math.round(r))),this.progress.setAttribute(`aria-valuetext`,`${Af(Math.round(r))}%`)}setCaption(e){if(this.lastCaption=e,!e||!e.text){this.caption.hidden=!0;return}p_(this.captionBadge),this.captionBadge.className=`th-badge th-badge-${e.kind}`,m_(this.captionBadge,Y().content.sourceKinds[e.kind].label);let t=e.kind===`quran`;m_(this.captionText,t?jf(e.text):e.text),this.captionText.classList.toggle(`is-quote`,t),m_(this.captionRefs,this.refLabel(e.refs)),this.caption.classList.toggle(`has-refs`,e.refs.length>0),this.caption.hidden=!1,this.caption.classList.remove(`is-new`),this.caption.offsetWidth,this.caption.classList.add(`is-new`)}setFocus(e){if(!(e&&this.mode===`free`)){this.prompt.hidden=!0,this.inspectBtn.hidden=!0;return}let t=Y().content.objects[e].name;this.opts.touch?(m_(this.inspectBtn,Mf(Y().ui.hud.inspectWhat,{name:t})),this.inspectBtn.hidden=!1,this.prompt.hidden=!0):(m_(this.promptText,Mf(Y().ui.hud.inspectWhat,{name:t})),this.prompt.hidden=!1,this.inspectBtn.hidden=!0)}setDayChip(e){e?(m_(this.dayChip,e),this.dayChip.hidden=!1):this.dayChip.hidden=!0}setPaused(e){e&&!this.hasDialog(`pause`)?this.pushDialog(`pause`,this.buildPause(),!1):!e&&this.hasDialog(`pause`)&&this.removeDialog(`pause`,!1)}openInfo(e){let t=Fg[e],n=Y().content.objects[e],r=Y().ui.panels,i=$(`div`,{class:`th-info`});for(let e of t.sections)i.appendChild(this.sectionBlock(e,n.sections[e.key]??``));let a=$(`div`,{class:`th-dialog-actions`},[$(`button`,{class:`th-btn th-btn-primary`,type:`button`,on:{click:()=>this.openVerses(d_(t.refs),t.refs)}},[__(`book`,18),$(`span`,{},[r.infoReadVerses])])]);this.pushDialog(`info`,this.dialog(n.name,[i,a],`th-dialog-info`))}openVerses(e,t){let n=Y().ui.panels,r=e.length?e:Xd[this.chapterIndex].reading,i=$(`div`,{class:`th-verses`}),a=$(`button`,{class:`th-tab`,type:`button`,role:`tab`},[n.versesThisChapter]),o=$(`button`,{class:`th-tab`,type:`button`,role:`tab`},[n.versesAll]),s=$(`button`,{class:`th-tab`,type:`button`,role:`tab`},[n.versesSupporting]),c=(e,t)=>{p_(i);let n=null;for(let r of e){let e=Y().digits===`arab`?null:$(`span`,{lang:`ar`,dir:`rtl`,class:`th-surah-ar`},[qg[r.surah]?.nameAr??``]);i.appendChild($(`h3`,{class:`th-verse-range`},[s_(r),e?` `:null,e]));let a=r_(r);a.forEach((e,r)=>{let{ayah:o}=e_(e),s=!!t&&t.includes(e),c=$(`article`,{class:`th-verse${s?` is-highlight`:``}`,aria:{label:o_(e)}},[$(`p`,{class:`th-arabic`,lang:`ar`,dir:`rtl`},[t_(e),` `,$(`span`,{class:`th-ayah-mark`},[`﴿${v_(o)}﴾`])]),l_(a,r)?null:this.translationBlock(e)]);s&&!n&&(n=c),i.appendChild(c)})}a.setAttribute(`aria-selected`,String(e===r)),o.setAttribute(`aria-selected`,String(e===Jg)),s.setAttribute(`aria-selected`,String(e===Yg)),i.scrollTop=0,n&&requestAnimationFrame(()=>n.scrollIntoView({block:`center`}))};a.addEventListener(`click`,()=>c(r,t)),o.addEventListener(`click`,()=>c(Jg,t)),s.addEventListener(`click`,()=>c(Yg,t));let l=$(`div`,{class:`th-tabs`,role:`tablist`},[a,o,s]),u=$(`div`,{class:`th-sources`},[$(`p`,{},[n.versesArabicSource,` `,$(`a`,{href:`https://tanzil.net`,target:`_blank`,rel:`noopener noreferrer`},[n.tanzilLink])]),$(`p`,{},[n.versesTranslationSource]),$(`p`,{class:`th-note-dim`},[n.versesNote])]);this.pushDialog(`verses`,this.dialog(n.versesTitle,[l,i,u],`th-dialog-verses`)),c(r,t)}openChapters(){let e=Y().ui.panels,t=Y().content,n=$(`ol`,{class:`th-chapters`});Xd.forEach((r,i)=>{let a=t.chapters[r.id],o=i===this.chapterIndex&&(this.mode===`guided`||this.mode===`free`),s=$(`button`,{class:`th-chapter-item${o?` is-current`:``}`,type:`button`,aria:o?{current:`step`,label:Mf(e.chapterGo,{n:i+1})}:{label:Mf(e.chapterGo,{n:i+1})},on:{click:()=>{this.closePanels(),this.handlers.selectChapter(i)}}},[$(`span`,{class:`th-chapter-n`},[Af(i+1)]),$(`span`,{class:`th-chapter-text`},[$(`span`,{class:`th-chapter-title`},[a.title]),$(`span`,{class:`th-chapter-sub`},[a.subtitle]),$(`span`,{class:`th-chapter-refs-small`},[u_(r.refs)])]),o?$(`span`,{class:`th-chapter-current`},[e.chapterCurrent]):null]);n.appendChild($(`li`,{},[s]))}),this.pushDialog(`chapters`,this.dialog(e.chaptersTitle,[n],`th-dialog-chapters`))}openHelp(){let e=Y().ui.help,t=Eg(Ef()),n=e=>$(`ul`,{class:`th-moves`},e.map(e=>$(`li`,{},[e]))),r=e=>$(`table`,{class:`th-keys`},[$(`tbody`,{},e.map(([e,t])=>$(`tr`,{},[$(`th`,{aria:{label:e}},[$(`kbd`,{},[e])]),$(`td`,{},[t])])))]),i=$(`section`,{},[$(`h3`,{},[e.desktop]),n(t.desktop),r(e.rows)]),a=$(`section`,{},[$(`h3`,{},[e.touch]),n(t.touch),r(e.touchRows)]),o=this.opts.touch?[a,i]:[i,a];this.pushDialog(`help`,this.dialog(e.title,[$(`section`,{},[$(`h3`,{},[e.guidedTitle]),$(`p`,{},[e.guided])]),...o,$(`p`,{class:`th-note`},[e.tip])],`th-dialog-help`))}openSettings(){let e=Y().ui.settings,t=mg(Ef()),{speed:n,sensitivity:r}=Fu,i=this.settings,a=(e,t)=>{this.settings={...this.settings,[e]:t},this.applySettingsToRoot(),this.handlers.settingsChanged(this.settings,[e])},o=(e,t,n,r,o)=>{let s=`th-set-${String(e)}`,c=$(`select`,{id:s,on:{change:()=>a(e,r(c.value))}});for(let[t,r]of n){let n=$(`option`,{},[r]);n.value=t,String(i[e])===t&&(n.selected=!0),c.appendChild(n)}let l=$(`label`,{class:`th-field`},[$(`span`,{class:`th-field-label`},[t]),c,o?$(`span`,{class:`th-field-note`},[o]):null]);return l.htmlFor=s,l},s=(e,t)=>{let n=$(`input`,{type:`checkbox`,on:{change:()=>a(e,n.checked)}});return n.checked=i[e],$(`label`,{class:`th-field th-field-check`},[n,$(`span`,{},[t])])},c=(e,t,n,r,o)=>{let s=$(`input`,{type:`range`,on:{input:()=>a(e,Number(s.value))}});return s.min=String(n),s.max=String(r),s.step=String(o),s.value=String(i[e]),$(`label`,{class:`th-field`},[$(`span`,{class:`th-field-label`},[t]),s])};this.pushDialog(`settings`,this.dialog(e.title,[$(`section`,{},[$(`h3`,{},[e.language]),this.languagePicker(),$(`p`,{class:`th-field-note`},[e.languageNote])]),$(`section`,{},[$(`h3`,{},[e.graphics]),o(`quality`,e.quality,[[`auto`,e.qualityAuto],[`low`,e.qualityLow],[`medium`,e.qualityMedium],[`high`,e.qualityHigh]],e=>e,e.qualityNote)]),$(`section`,{},[$(`h3`,{},[e.sound]),s(`soundEnabled`,e.soundOn),c(`volume`,e.volume,0,1,.05)]),$(`section`,{},[$(`h3`,{},[e.comfort]),o(`reducedMotion`,e.motion,[[`system`,e.motionSystem],[`on`,e.motionOn],[`off`,e.motionOff]],e=>e,e.motionNote),c(`walkSpeed`,t.speed,n.min,n.max,n.step),c(`lookSensitivity`,t.sensitivity,r.min,r.max,r.step),s(`reverseDrag`,t.reverseDrag),s(`hotspots`,e.markers),o(`sensitive`,e.sensitive,[[`ask`,e.sensitiveAsk],[`distant`,e.sensitiveDistant],[`hidden`,e.sensitiveHidden]],e=>e),o(`textScale`,e.textSize,[[`1`,e.textNormal],[`1.15`,e.textLarge],[`1.3`,e.textLarger]],e=>Number(e))])],`th-dialog-settings`))}openAbout(){let e=Y().ui.about,t=Y().content,n=$(`ul`,{class:`th-legend`});for(let e of b_)n.appendChild($(`li`,{},[this.badge(e),$(`span`,{},[t.sourceKinds[e].description])]));this.pushDialog(`about`,this.dialog(e.title,[$(`section`,{},[$(`h3`,{},[e.purposeTitle]),$(`p`,{},[e.purpose])]),$(`section`,{},[$(`h3`,{},[e.labelsTitle]),n]),$(`section`,{},[$(`h3`,{},[e.depictionTitle]),$(`p`,{},[e.depiction])]),$(`section`,{},[$(`h3`,{},[e.locationTitle]),$(`p`,{},[e.location])]),$(`section`,{},[$(`h3`,{},[e.textsTitle]),$(`p`,{},[e.arabic,` `,$(`a`,{href:`https://tanzil.net`,target:`_blank`,rel:`noopener noreferrer`},[`tanzil.net`])]),$(`p`,{},[e.translation]),$(`p`,{},[e.hadith]),$(`p`,{class:`th-note-dim`},[e.tanzilNotice]),$(`pre`,{class:`th-notice`,lang:`en`,dir:`ltr`},[Hg])]),$(`section`,{},[$(`h3`,{},[e.assetsTitle]),$(`p`,{},[e.assets])]),$(`section`,{},[$(`h3`,{},[e.limitsTitle]),$(`p`,{},[e.limits])])],`th-dialog-about`))}openSensitiveNotice(){let e=Y().ui.sensitive,t=$(`input`,{type:`checkbox`}),n=!1,r=e=>{n||(n=!0,this.removeDialog(`sensitive`,!1),this.handlers.sensitiveChoice(e,t.checked))},i=(e,t,n)=>$(`button`,{class:`th-btn ${t}`,type:`button`,on:{click:n}},[e]);this.pushDialog(`sensitive`,this.dialog(e.title,[$(`p`,{},[e.body]),$(`div`,{class:`th-menu`},[i(e.watch,`th-btn-primary`,()=>r(`distant`)),i(e.hidden,`th-btn-secondary`,()=>r(`hidden`)),i(e.skip,`th-btn-secondary`,()=>r(`skip`))]),$(`label`,{class:`th-field th-field-check`},[t,$(`span`,{},[e.remember])])],`th-dialog-sensitive`,!0,()=>r(`hidden`)))}openReflection(){let e=Y().ui.panels,t=Y().content,n=$(`div`,{class:`th-info`},[$(`p`,{class:`th-note`},[e.reflectionIntro])]),r=[];for(let e of Lg)n.appendChild(this.sourceBlock(e.kind,t.reflection[e.key]??``,e.refs)),r.push(...e.refs);let i=$(`div`,{class:`th-dialog-actions`},[$(`button`,{class:`th-btn th-btn-primary`,type:`button`,on:{click:()=>this.openVerses(d_(r),r)}},[__(`book`,18),$(`span`,{},[e.infoReadVerses])])]);this.pushDialog(`reflection`,this.dialog(e.reflectionTitle,[n,i],`th-dialog-info`))}closePanels(){for(;this.stack.length;){let e=this.stack[this.stack.length-1];this.removeDialog(e.kind,e.kind===`pause`)}}get panelOpen(){return this.stack.some(e=>e.kind!==`pause`)}toast(e){m_(this.toastEl,e),this.toastEl.classList.add(`is-visible`),window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toastEl.classList.remove(`is-visible`),3400)}setSettings(e){this.settings=e,this.applySettingsToRoot()}dispose(){window.removeEventListener(`keydown`,this.onKeyDown),window.clearTimeout(this.toastTimer),this.layer.remove()}userPause(){(this.mode===`guided`||this.mode===`free`)&&(this.hasDialog(`pause`)||(this.pushDialog(`pause`,this.buildPause(),!1),this.handlers.pauseChanged(!0)))}buildPause(){let e=Y().ui.panels,t=$(`button`,{class:`th-btn th-btn-primary`,type:`button`,on:{click:()=>this.removeDialog(`pause`,!0)}},[__(`play`,18),$(`span`,{},[e.resume])]),n=(e,t)=>$(`button`,{class:`th-btn th-btn-secondary`,type:`button`,on:{click:t}},[e]);return this.dialog(e.pauseTitle,[$(`div`,{class:`th-menu`},[t,n(e.restartChapter,()=>{this.closePanels(),this.handlers.restartChapter()}),n(e.restartAll,()=>{this.closePanels(),this.handlers.restartExperience()}),n(Y().ui.hud.chapters,()=>this.openChapters()),n(Y().ui.hud.settings,()=>this.openSettings()),n(Y().ui.help.title,()=>this.openHelp()),n(Y().ui.about.title,()=>this.openAbout()),n(Y().ui.panels.reflectionTitle,()=>this.openReflection()),n(e.mainMenu,()=>{this.closePanels(),this.handlers.toIntro()}),$(`a`,{class:`th-btn th-btn-ghost`,href:this.opts.mainSiteUrl,on:{click:e=>this.exitClick(e)}},[__(`home`,18),$(`span`,{},[e.exitSite])])])],`th-dialog-pause`,!0,()=>this.removeDialog(`pause`,!0))}exitClick(e){e.preventDefault(),this.handlers.exitToSite()}dialog(e,t,n,r=!0,i){let a=Y().ui.panels,o=`th-dlg-${Math.random().toString(36).slice(2,9)}`,s=$(`button`,{class:`th-icon-btn th-dialog-close`,type:`button`,aria:{label:a.close},title:a.close},[__(`close`)]),c=()=>{i?i():this.popDialog()};s.addEventListener(`click`,c);let l=$(`div`,{class:`th-dialog-body`});f_(l,t);let u=$(`div`,{class:`th-dialog ${n}`,role:`dialog`,aria:{modal:`true`,labelledby:o}},[$(`header`,{class:`th-dialog-head`},[$(`h2`,{id:o},[e]),r?s:null]),l]),d=$(`div`,{class:`th-backdrop`},[u]);return d.addEventListener(`pointerdown`,e=>{e.target===d&&c()}),u.addEventListener(`keydown`,e=>this.trapFocus(e,u)),d}pushDialog(e,t,n=!0){this.hasDialog(e)&&e!==`pause`&&this.removeDialog(e,!1);let r={kind:e,el:t,returnFocus:document.activeElement};for(let e of this.stack)e.el.classList.add(`is-behind`);this.stack.push(r),this.dialogs.appendChild(t);let i=y_(t).find(e=>!e.classList.contains(`th-dialog-close`))??y_(t)[0];requestAnimationFrame(()=>(i??t).focus({preventScroll:!0})),n&&this.notifyPanels()}popDialog(){let e=this.stack[this.stack.length-1];e&&this.removeDialog(e.kind,!0)}hasDialog(e){return this.stack.some(t=>t.kind===e)}removeDialog(e,t){let n=this.stack.map(e=>e.kind).lastIndexOf(e);if(n<0)return;let[r]=this.stack.splice(n,1);r.el.remove();let i=this.stack[this.stack.length-1];i&&i.el.classList.remove(`is-behind`);let a=r.returnFocus;a&&document.contains(a)&&typeof a.focus==`function`&&a.focus({preventScroll:!0}),e===`pause`&&t&&this.handlers.pauseChanged(!1),this.notifyPanels()}notifyPanels(){let e=this.panelOpen;e!==this.panelWasOpen&&(this.panelWasOpen=e,this.handlers.panelChanged(e)),this.root.classList.toggle(`th-has-dialog`,this.stack.length>0)}trapFocus(e,t){if(e.key!==`Tab`)return;let n=y_(t);if(!n.length)return;let r=n[0],i=n[n.length-1];e.shiftKey&&document.activeElement===r?(e.preventDefault(),i.focus()):!e.shiftKey&&document.activeElement===i&&(e.preventDefault(),r.focus())}handleKey(e){if(e.ctrlKey||e.metaKey||e.altKey)return;let t=e.target,n=!!t&&(t.tagName===`INPUT`||t.tagName===`SELECT`||t.tagName===`TEXTAREA`);if(e.key===`Escape`){this.stack.length?(e.preventDefault(),this.popDialog()):(this.mode===`guided`||this.mode===`free`)&&(e.preventDefault(),this.userPause());return}if(n||e.repeat)return;let r=this.mode===`guided`||this.mode===`free`,i=this.stack.length>0;switch(e.code){case`KeyP`:r&&!i&&this.userPause();break;case`KeyH`:this.hasDialog(`help`)||this.openHelp();break;case`KeyV`:!i&&this.mode!==`loading`&&this.openChapterVerses();break;case`KeyC`:!i&&this.mode!==`loading`&&this.mode!==`fallback`&&this.openChapters();break;case`Space`:this.mode===`guided`&&!i&&t?.tagName!==`BUTTON`&&(e.preventDefault(),this.handlers.togglePlay());break;case`KeyN`:this.mode===`guided`&&!i&&this.handlers.next();break;case`KeyB`:this.mode===`guided`&&!i&&this.handlers.prev()}}openChapterVerses(){let e=Xd[this.chapterIndex];this.openVerses(e.reading,e.refs)}openCaptionVerses(){let e=this.lastCaption;!e||e.refs.length===0?this.openChapterVerses():this.openVerses(d_(e.refs),e.refs)}refLabel(e){return e.length?e.length===1?o_(e[0]):u_(e):``}badge(e){return $(`span`,{class:`th-badge th-badge-${e}`},[Y().content.sourceKinds[e].label])}sourceBlock(e,t,n){let r=e===`quran`;return $(`div`,{class:`th-source th-source-${e}`},[this.badge(e),$(r?`blockquote`:`p`,{class:`th-source-text`},[r?jf(t):t]),n.length?$(`p`,{class:`th-source-ref`},[`— ${this.refLabel(n)}`]):null])}translationBlock(e){let t=Qg(),n=t.lang===`ar`||t.lang===`ckb`?`rtl`:`ltr`,r=t.kind===`tafsir`?$(`span`,{class:`th-tafsir-label`},[Y().ui.panels.tafsirLabel]):null;return $(`p`,{class:`th-translation${r?` th-tafsir`:``}`,lang:t.lang,dir:n},[$(`span`,{class:`th-verse-num`},[c_(e)]),` `,r,r?` `:null,n_(e)])}languagePicker(){let e=Y().lang;return $(`div`,{class:`th-lang`,role:`group`,aria:{label:Y().ui.settings.language}},Sf.map(t=>$(`button`,{class:`th-btn th-btn-ghost th-lang-btn${t.code===e?` is-active`:``}`,type:`button`,lang:t.code,dir:t.code===`en`?`ltr`:`rtl`,aria:{pressed:t.code===e?`true`:`false`},on:{click:()=>t.code===e?void 0:Df(t.code)}},[t.name])))}sectionBlock(e,t){return this.sourceBlock(e.kind,t,e.refs)}iconButton(e,t,n,r=`th-icon-btn`){return $(`button`,{class:r,type:`button`,title:t,aria:{label:t},on:{click:n}},[__(e)])}textButton(e,t){return $(`button`,{class:`th-text-btn`,type:`button`,on:{click:t}},[e])}cycleSpeed(){let e=zu.indexOf(this.settings.playbackSpeed);this.settings={...this.settings,playbackSpeed:zu[(e+1)%zu.length]},this.handlers.settingsChanged(this.settings,[`playbackSpeed`]),this.updateSpeedButton()}updateSpeedButton(){let e=this.settings.playbackSpeed,t=Af(e),n=`${t===String(e)?t:t.replace(`.`,`٫`)}×`,r=`${Y().ui.transport.speed}: ${n}`;m_(this.speedBtn,n),this.speedBtn.setAttribute(`aria-label`,r),this.speedBtn.title=r,this.speedBtn.classList.toggle(`is-fast`,e!==1)}applySettingsToRoot(){this.root.style.setProperty(`--th-text-scale`,String(this.settings.textScale)),this.root.classList.toggle(`th-reduce-motion`,Gu(this.settings))}},S_=()=>new Promise(e=>{let t=!1,n=()=>{t||(t=!0,e())};requestAnimationFrame(n),setTimeout(n,60)}),C_=class{constructor(e,t){K(this,`root`,void 0),K(this,`opts`,void 0),K(this,`listeners`,new Ku),K(this,`listenersCleanup`,[]),K(this,`settings`,Hu()),K(this,`touch`,Ou()),K(this,`ui`,void 0),K(this,`renderer`,null),K(this,`scene`,new Jn),K(this,`camera`,new eo(55,1,.3,5e3)),K(this,`uniforms`,Wl()),K(this,`quality`,Du.medium),K(this,`dynRes`,null),K(this,`picture`,null),K(this,`m`,null),K(this,`timeline`,new Nf(Xd)),K(this,`director`,new Kf(this.camera,Hf.filter(e=>e.def.tier===`near`))),K(this,`camelSolver`,new Xf),K(this,`air`,null),K(this,`body`,{x:0,z:0,r:.4}),K(this,`player`,null),K(this,`interactions`,null),K(this,`audio`,new Kh),K(this,`resizeObserver`,null),K(this,`canvasHost`,void 0),K(this,`touchRoot`,void 0),K(this,`fadeEl`,void 0),K(this,`mode`,`loading`),K(this,`paused`,!1),K(this,`running`,!1),K(this,`disposed`,!1),K(this,`reducedMotion`,!1),K(this,`time`,0),K(this,`lastNow`,0),K(this,`holdAfterEnd`,0),K(this,`resumeAfterPanel`,!1),K(this,`panelOpen`,!1),K(this,`transitioning`,!1),K(this,`focusId`,null),K(this,`focusTimer`,0),K(this,`uiTimer`,0),K(this,`lastCueKey`,``),K(this,`lastChip`,``),K(this,`lastToast`,0),K(this,`viewing`,null),K(this,`awaitingNotice`,!1),K(this,`debugView`,null),K(this,`env`,id()),K(this,`viewer`,{indoors:!1}),K(this,`ctx`,void 0),K(this,`tmpV`,new z),this.root=e,this.opts=t,Of(Ef()),this.reducedMotion=Gu(this.settings),this.canvasHost=document.createElement(`div`),this.canvasHost.className=`th-canvas-host`,this.touchRoot=document.createElement(`div`),this.touchRoot.className=`th-touch-root`,this.fadeEl=document.createElement(`div`),this.fadeEl.className=`th-fade`,this.fadeEl.setAttribute(`aria-hidden`,`true`),this.root.append(this.canvasHost,this.touchRoot,this.fadeEl),this.ui=new x_(this.root,this.createHandlers(),this.settings,{mainSiteUrl:t.mainSiteUrl,touch:this.touch}),this.ctx={dt:0,time:0,env:this.env,camel:this.camelSolver.pose,camera:this.camera,quality:this.quality,reducedMotion:this.reducedMotion,viewer:this.viewer}}async boot(){let e=Y().ui.app.loading;this.ui.setMode(`loading`),this.ui.setLoading(0,e.renderer);let t=w_();if(!t.ok)this.ui.showFallback(`no-webgl`);else{try{await this.build(t.gl)}catch(e){console.error(`[thamud] Failed to start`,e),this.ui.showFallback(`error`,e instanceof Error?e.message:String(e)),this.dispose();return}this.disposed||(this.attachGlobalListeners(),this.ui.setLoading(1,e.ready),this.enterIntro(),this.startLoop())}}async build(e){let t=Y().ui.app.loading,n=async(e,t)=>{this.ui.setLoading(e,t),await S_()},r=this.settings.quality===`auto`?ku(e):this.settings.quality;T_(e),this.quality=Au(r),this.ctx.quality=this.quality;let i=new Ul({antialias:this.quality.level===`low`,powerPreference:`high-performance`,alpha:!1,stencil:!1});this.renderer=i,i.outputColorSpace=Xe,i.toneMapping=4,i.toneMappingExposure=1,i.shadowMap.enabled=this.quality.shadows,i.shadowMap.type=1,i.domElement.className=`th-canvas`,i.domElement.setAttribute(`aria-label`,Y().ui.app.title),this.canvasHost.appendChild(i.domElement),this.dynRes=new ju(i,this.quality),this.picture=new lu(i),this.camera.far=this.quality.drawDistance,this.resize();let a=this.quality,o=this.uniforms;await n(.06,t.terrain);let s=new mp({quality:a,uniforms:o});this.scene.add(s.object),await n(.2,t.rocks);let c=new kp({quality:a,uniforms:o});this.scene.add(c.object),await n(.38,t.settlement);let l=new Hp({quality:a,uniforms:o});this.scene.add(l.object),await n(.48,t.vegetation);let u=new Qp({quality:a,uniforms:o});this.scene.add(u.object),await n(.58,t.camel);let d=new km({quality:a,uniforms:o});this.scene.add(d.object),await n(.7,t.people);let f=new kh(X,[...l.obstacles,...u.obstacles,...c.obstacles],c),p=new vh({quality:a,uniforms:o,solids:f}),m=new Ch({quality:a,uniforms:o,hearths:l.hearths});this.scene.add(p.object,m.object),d.onFootfall=(e,t)=>{m.footfall(t),this.audio.footfall(t.distanceTo(this.camera.position))},await n(.78,t.atmosphere);let h=new Uh({scene:this.scene,quality:a,uniforms:o});this.scene.add(h.object),this.m={terrain:s,rocks:c,settlement:l,vegetation:u,camel:d,people:p,effects:m,atmosphere:h},await n(.84,t.audio);let g=Nh(c,f);this.air={blockedAt:(e,t,n,r)=>g.blockedAt(e,t,n,r)||p.touches(e,t,n,r),groundHeight:g.groundHeight},this.director.watch(this.air);let _=new Pg({camera:this.camera,canvas:i.domElement,touchRoot:this.touchRoot,renderer:i,scene:this.scene,walk:g,crowd:(e,t,n)=>p.against(e,t,n),getSettings:()=>this.settings,language:Ef(),direction:document.documentElement.dir===`rtl`?`rtl`:`ltr`,reducedMotion:()=>this.reducedMotion,notify:e=>this.toast(e,!0)});this.player=_,_.onTap=(e,t)=>this.onTap(e,t),_.onInspect=()=>this.inspectFocused(),_.onBlocked=e=>this.onBlocked(e);let v=new Vg({camera:this.camera});v.register([...c.interactables,...l.interactables,...d.interactables,...p.interactables]),this.interactions=v,this.scene.add(v.object),await n(.9,t.shaders),this.timeline.goTo(0,`snap`),this.syncEnv(),this.camelSolver.snap(this.env),this.placeAttractCamera(0),this.updateModules(0);try{this.picture.ready(this.quality.level),gu(this.scene);let e=i.compileAsync(this.scene,this.camera);i.setRenderTarget(null),await e}catch{}}startLoop(){!this.renderer||this.running||this.disposed||(this.running=!0,this.lastNow=performance.now(),this.renderer.setAnimationLoop(e=>this.frame(e)))}stopLoop(){this.running=!1,this.renderer?.setAnimationLoop(null)}frame(e){let t=this.renderer,n=this.m;if(!t||!n)return;let r=e-this.lastNow;this.lastNow=e,this.dynRes?.update(r);let i=this.mode===`guided`&&this.timeline.playing?this.settings.playbackSpeed:1,a=Math.min(Math.max(r/1e3,0)*i,.1);this.time+=a,this.timeline.update(a),this.handleChapterEnd(a),this.syncEnv();let o=this.env,{x:s,z:c}=this.camera.position;this.body.x=s,this.body.z=c;let l=this.camelSolver.update(o,a,this.mode===`free`?this.body:null);if(this.mode===`free`&&this.player)this.player.update(this.fillCtx(a)),this.viewer.indoors=this.player.viewer.indoors;else if(this.debugView)this.camera.position.fromArray(this.debugView.pos),this.camera.lookAt(this.debugView.look[0],this.debugView.look[1],this.debugView.look[2]),this.viewer.indoors=!1;else if(this.mode===`intro`)this.placeAttractCamera(this.time),this.viewer.indoors=!1;else{let e=()=>this.director.update(this.timeline.progress,l,this.time,a,this.reducedMotion);this.player&&this.mode===`guided`?this.player.followStory(Math.min(r/1e3,.1),!this.timeline.playing,e):e(),this.viewer.indoors=!1}this.shakeCamera(o),this.seeClose();let u=this.uniforms;u.uTime.value=this.time,u.uQuake.value=o.quake*(this.reducedMotion?.3:1),u.uRuin.value=o.ruin,u.uLife.value=o.life,u.uDust.value=Xu(o.dust*1.2+o.ruin*.35),this.updateModules(a),this.audio.update(this.ctx,n.atmosphere.windStrength()),this.updateInteractionUI(a),this.draw()}draw(){let{renderer:e,m:t}=this;e&&t&&(e.toneMappingExposure=t.atmosphere.exposure,this.picture?.render(this.scene,this.camera,this.dynRes?.exhausted?`low`:this.quality.level))}redraw(){this.renderer&&this.m&&this.mode!==`loading`&&!this.disposed&&(this.updateModules(0),this.draw())}seeClose(){let{x:e,y:t,z:n}=this.camera.position,r=this.air?.blockedAt(e,t,n,.8)?.12:.3;this.camera.near!==r&&(this.camera.near=r,this.camera.updateProjectionMatrix())}syncEnv(){ad(this.env,this.timeline.env),this.timeline.index===Zd&&(this.mode===`guided`&&this.viewing===`hidden`||this.mode===`free`&&this.settings.sensitive===`hidden`)&&(this.env.camel*=1-q(.38,.48,this.env.plot))}shakeCamera(e){let t=e.quake;if(t<.01)return;let n=t*(this.reducedMotion?.03:.16),r=this.time;this.camera.position.x+=md.noise(r*17,1.1)*n,this.camera.position.y+=md.noise(r*19,4.3)*n*.7,this.camera.position.z+=md.noise(r*15,8.9)*n,this.camera.rotation.z+=md.noise(r*11,2.2)*n*.06}fillCtx(e){let t=this.ctx;return t.dt=e,t.time=this.time,t.reducedMotion=this.reducedMotion,t.quality=this.quality,t}updateModules(e){let t=this.m;if(!t)return;let n=this.fillCtx(e);t.atmosphere.update(n),t.terrain.update(n),t.rocks.update(n),t.settlement.update(n),t.vegetation.update(n),t.camel.update(n),t.people.update(n),t.effects.update(n)}handleChapterEnd(e){let t=this.timeline;this.mode!==`guided`||!t.playing||!t.ended||this.transitioning?this.holdAfterEnd=0:(this.holdAfterEnd+=e,!(this.holdAfterEnd<1.5)&&(this.holdAfterEnd=0,t.isLast?this.complete():this.goToChapter(t.index+1)))}updateInteractionUI(e){let t=this.interactions;if(!t)return;let n=this.env,r=this.settings.hotspots&&(this.mode===`free`||this.mode===`guided`&&!this.timeline.playing);if(t.update(this.ctx,r,this.timeline.chapter.focus),this.focusTimer-=e,this.focusTimer<=0){this.focusTimer=.12;let e=null;this.mode===`free`&&!this.panelOpen&&!this.paused&&(e=this.pointedAt()),this.player?.controls.setPickable(e!==null),e!==this.focusId&&(this.focusId=e,this.ui.setFocus(e))}let i=this.mode===`guided`&&!this.awaitingNotice?this.timeline.activeCue:null,a=i?`${this.timeline.index}:${i.key}`:``;if(a!==this.lastCueKey&&(this.lastCueKey=a,this.ui.setCaption(i?this.captionFor(i):null)),this.uiTimer-=e,this.uiTimer<=0){this.uiTimer=.25,this.mode===`guided`&&this.ui.setGuidedState(this.timeline.playing,this.timeline.progress);let e=this.mode===`guided`||this.mode===`free`?this.dayChip(n):``;e!==this.lastChip&&(this.lastChip=e,this.ui.setDayChip(e||null))}}dayChip(e){let t=Y().ui.hud;return e.waterDay>.5?t.herDay:e.waterDay<-.5?t.theirDay:e.warningDay>=.5&&e.blast<.05&&this.timeline.chapter.id===`warning`?Mf(t.warningDay,{n:Math.min(3,Math.max(1,Math.round(e.warningDay)))}):``}captionFor(e){let t=Y().content.chapters[this.timeline.chapter.id];return{kind:e.kind,text:t.cues[e.key]??``,refs:e.refs}}enterIntro(){this.mode=`intro`,this.timeline.mode=`guided`,this.timeline.playing=!1,this.timeline.goTo(0,`snap`),this.snapWorld(),this.ui.setCaption(null),this.lastCueKey=``,this.ui.setMode(`intro`),this.ui.setChapter(0),this.ui.showIntro(),this.refreshControls()}start(e){this.unlockAudio(),e===`guided`?this.setGuided(0):this.fadeTransition(()=>{this.timeline.goTo(0,`snap`),this.snapWorld(),this.enterFree(!0)}),this.settings.seenHelp||(this.settings.seenHelp=!0,Uu(this.settings),e===`free`&&this.ui.openHelp())}snapWorld(){this.syncEnv(),this.camelSolver.snap(this.env),this.m?.people.snap()}applyChapterCamera(){let e=this.timeline.chapter,t=e.cameraGentle&&this.viewing===`hidden`;this.director.setKeys(t?e.cameraGentle:e.camera)}changeChapterCamera(){let{path:e}=this.director;this.applyChapterCamera(),this.director.path!==e&&this.glide(this.reducedMotion?1:2)}setGuided(e){this.mode=`guided`,this.timeline.mode=`guided`,this.timeline.goTo(e,`smooth`,0),this.timeline.playing=!0,this.prepareChapter(),this.glide(this.reducedMotion?1.2:2.5),this.ui.setMode(`guided`),this.ui.setChapter(this.timeline.index),this.refreshControls()}glide(e){this.director.blendFromCurrent(e,this.camelSolver.pose,this.timeline.progress)||(this.transitioning?this.director.cut():this.fadeTransition(()=>this.director.cut()))}prepareChapter(){if(this.timeline.chapter.sensitive&&this.mode===`guided`){let e=this.settings.sensitive;e===`distant`||e===`hidden`?this.viewing=e:this.viewing||(this.awaitingNotice=!0,this.timeline.playing=!1,this.ui.openSensitiveNotice()),this.viewing===`hidden`&&this.toast(Y().ui.app.toasts.sensitiveHidden,!0)}this.applyChapterCamera()}onSensitiveChoice(e,t){this.awaitingNotice=!1,e===`skip`?(this.viewing=`hidden`,t&&(this.settings.sensitive=`hidden`,Uu(this.settings),this.ui.setSettings(this.settings)),this.goToChapter(this.timeline.index+1)):(this.viewing=e,t&&(this.settings.sensitive=e,Uu(this.settings),this.ui.setSettings(this.settings)),this.changeChapterCamera(),this.mode===`guided`&&(this.timeline.playing=!0),this.resumeAfterPanel=!1,e===`hidden`&&this.toast(Y().ui.app.toasts.sensitiveHidden,!0))}enterFree(e){let t=this.player;if(!t)return;this.mode=`free`,this.timeline.mode=`free`,this.timeline.playing=!0,this.awaitingNotice=!1,this.ui.setCaption(null),this.lastCueKey=``;let n=!1;if(!e){let e=this.camera.getWorldDirection(this.tmpV);n=t.placeAt(this.camera.position,Math.atan2(-e.x,-e.z),0)}n||t.spawn(this.timeline.chapter.spawn),this.ui.setMode(`free`),this.ui.setChapter(this.timeline.index),this.refreshControls()}goToChapter(e){let t=this.timeline;if(e<0||e>=t.count)return;let n=e===t.index+1;this.mode===`guided`?n?(t.goTo(e,`smooth`),t.playing=!0,this.prepareChapter(),this.glide(this.reducedMotion?1:2),this.ui.setChapter(e)):this.fadeTransition(()=>{t.goTo(e,`snap`),t.playing=!0,this.snapWorld(),this.prepareChapter(),this.director.cut(),this.ui.setChapter(e)}):this.mode===`free`?this.fadeTransition(()=>{t.goTo(e,`snap`),t.playing=!0,this.snapWorld(),this.player?.spawn(t.chapter.spawn),this.ui.setChapter(e)}):(this.mode===`complete`||this.mode===`intro`)&&this.fadeTransition(()=>{t.goTo(e,`snap`),this.snapWorld(),this.setGuided(e)})}complete(){this.mode=`complete`,this.timeline.playing=!1,this.ui.setCaption(null),this.lastCueKey=``,this.ui.setMode(`complete`),this.refreshControls(),this.ui.showCompletion()}fadeTransition(e){if(this.transitioning)return;this.transitioning=!0;let t=this.reducedMotion?150:450;this.fadeEl.style.transitionDuration=`${t}ms`,this.fadeEl.classList.add(`is-on`),window.setTimeout(()=>{this.disposed||(e(),requestAnimationFrame(()=>{this.fadeEl.classList.remove(`is-on`),window.setTimeout(()=>{this.transitioning=!1},t)}))},t)}pauseExperience(e){this.paused||(this.paused=!0,this.stopLoop(),this.audio.suspend(),e&&this.ui.setPaused(!0),this.refreshControls())}resumeExperience(){this.paused&&(this.paused=!1,this.audio.resume(),this.startLoop(),this.refreshControls())}onPanelChanged(e){this.panelOpen=e,e?this.mode===`guided`&&this.timeline.playing&&(this.timeline.playing=!1,this.resumeAfterPanel=!0):(this.resumeAfterPanel&&this.mode===`guided`&&!this.awaitingNotice&&(this.timeline.playing=!0),this.resumeAfterPanel=!1),this.refreshControls()}refreshControls(){let{mode:e}=this;this.player?.setMode(this.paused||this.panelOpen?`off`:e===`free`?`explore`:e===`guided`?`story`:`off`,e===`free`),e===`intro`&&this.player?.controls.resetZoom()}onTap(e,t){if(this.panelOpen||this.paused||!this.interactions||this.mode!==`guided`&&this.mode!==`free`)return;let n=this.interactions.pickAt(e,t,this.env);n&&this.ui.openInfo(n)}inspectFocused(){if(this.panelOpen||this.paused)return;let e=this.pointedAt();e&&this.ui.openInfo(e)}pointedAt(){let{player:e,interactions:t}=this;return!e||!t?null:e.controls.device.isTouch||e.controls.pointerLocked?t.focusCenter(this.env)?.id??null:e.pointer?t.pickAt(e.pointer.x,e.pointer.y,this.env):null}onBlocked(e){this.toast(Y().ui.app.toasts.edge)}toast(e,t=!1){let n=performance.now();!t&&n-this.lastToast<2500||(this.lastToast=n,this.ui.toast(e))}async unlockAudio(){if(this.audio.setVolume(this.settings.volume),this.audio.setEnabled(this.settings.soundEnabled),!await this.audio.unlock()&&this.settings.soundEnabled&&this.audio.state===`locked`){let e=()=>{this.audio.unlock()};this.listeners.add(window,`pointerdown`,e,{once:!0}),this.listeners.add(window,`keydown`,e,{once:!0})}}applySettings(e){if(Uu(this.settings),(e.includes(`soundEnabled`)||e.includes(`volume`))&&(this.audio.setVolume(this.settings.volume),this.audio.setEnabled(this.settings.soundEnabled),this.settings.soundEnabled&&this.audio.unlock()),e.includes(`reducedMotion`)&&(this.reducedMotion=Gu(this.settings)),e.includes(`sensitive`)){let e=this.settings.sensitive;this.viewing=e===`ask`?this.viewing:e,this.timeline.chapter.sensitive&&this.mode===`guided`&&this.changeChapterCamera()}if(e.includes(`quality`)){let e=this.settings.quality===`auto`?ku(null):this.settings.quality;this.applyQuality(Au(e))}}applyQuality(e){let t=this.renderer,n=this.m;if(!t||!n||e===this.quality)return;let r=e.terrainSegments!==this.quality.terrainSegments||e.rockCell!==this.quality.rockCell,i=e.shadows!==this.quality.shadows;this.quality=e,this.ctx.quality=e,this.dynRes?.setProfile(e),this.camera.far=e.drawDistance,this.camera.updateProjectionMatrix(),t.shadowMap.enabled=e.shadows,i&&this.scene.traverse(e=>{if(e instanceof di){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e.needsUpdate=!0}}),this.running||this.redraw(),r&&this.toast(Y().ui.app.toasts.qualityReload,!0)}createHandlers(){return{start:e=>this.start(e),pauseChanged:e=>e?this.pauseExperience(!1):this.resumeExperience(),restartChapter:()=>{this.resumeExperience(),this.mode===`guided`||this.mode===`complete`?this.setGuidedReplay():this.mode===`free`&&this.goToChapterForce(this.timeline.index)},restartExperience:()=>{this.resumeExperience(),this.mode===`free`?this.goToChapterForce(0):this.fadeTransition(()=>{this.timeline.goTo(0,`snap`),this.snapWorld(),this.setGuided(0)})},toIntro:()=>{this.resumeExperience(),this.fadeTransition(()=>this.enterIntro())},selectChapter:e=>{this.resumeExperience(),this.mode===`intro`&&this.unlockAudio(),this.goToChapter(e)},togglePlay:()=>{this.mode!==`guided`||this.awaitingNotice||this.timeline.ended&&this.timeline.isLast||(this.timeline.playing=!this.timeline.playing,this.ui.setGuidedState(this.timeline.playing,this.timeline.progress))},next:()=>{this.timeline.isLast?this.complete():this.goToChapter(this.timeline.index+1)},prev:()=>this.goToChapter(this.timeline.index-1),replay:()=>this.setGuidedReplay(),exploreHere:()=>{this.resumeExperience(),this.enterFree(!1)},watchGuided:()=>{this.resumeExperience(),this.fadeTransition(()=>{let e=this.timeline.index;this.timeline.goTo(e,`snap`),this.snapWorld(),this.setGuided(e)})},exitToSite:()=>this.exitToSite(),settingsChanged:(e,t)=>{Object.assign(this.settings,e),this.applySettings(t)},panelChanged:e=>this.onPanelChanged(e),inspect:()=>{this.focusId&&this.ui.openInfo(this.focusId)},sensitiveChoice:(e,t)=>this.onSensitiveChoice(e,t)}}setGuidedReplay(){this.fadeTransition(()=>{let e=this.timeline.index;this.timeline.goTo(e,`snap`),this.snapWorld(),this.setGuided(e)})}goToChapterForce(e){let t=this.timeline;this.fadeTransition(()=>{t.goTo(e,`snap`),t.playing=!0,this.snapWorld(),this.player?.spawn(t.chapter.spawn),this.ui.setChapter(e)})}exitToSite(){let e=this.opts.mainSiteUrl;this.dispose(),window.location.assign(e)}placeAttractCamera(e){Lh(e,this.reducedMotion,this.camera.position,this.tmpV),this.camera.up.set(0,1,0),this.camera.lookAt(this.tmpV),this.camera.fov!==55&&(this.camera.fov=55,this.camera.updateProjectionMatrix())}attachGlobalListeners(){this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(this.root),this.listeners.add(window,`orientationchange`,()=>window.setTimeout(()=>this.resize(),250)),this.listeners.add(document,`visibilitychange`,()=>{document.hidden?this.mode===`guided`||this.mode===`free`?this.pauseExperience(!0):(this.stopLoop(),this.audio.suspend()):this.paused||(this.audio.resume(),this.startLoop())}),this.listeners.add(window,`pagehide`,()=>this.audio.suspend());let e=window.matchMedia?.(`(prefers-reduced-motion: reduce)`);if(e){let t=()=>{this.reducedMotion=Gu(this.settings)};e.addEventListener(`change`,t),this.listenersCleanup.push(()=>e.removeEventListener(`change`,t))}let t=this.renderer?.domElement;t&&this.listeners.add(t,`webglcontextlost`,e=>{e.preventDefault(),this.stopLoop(),this.audio.suspend(),this.ui.showFallback(`context-lost`)})}resize(){let e=this.renderer;if(!e)return;let t=Math.max(1,this.root.clientWidth),n=Math.max(1,this.root.clientHeight);e.setSize(t,n,!1),this.camera.aspect=t/n,this.camera.updateProjectionMatrix(),this.redraw()}dispose(){if(this.disposed)return;this.disposed=!0,this.stopLoop(),this.listeners.removeAll();for(let e of this.listenersCleanup.splice(0))e();this.resizeObserver?.disconnect(),this.player?.dispose(),this.interactions?.dispose(),this.audio.dispose();let e=this.m;if(e)for(let t of[e.terrain,e.rocks,e.settlement,e.vegetation,e.camel,e.people,e.effects,e.atmosphere])try{t.dispose()}catch(e){console.warn(`[thamud] dispose failed`,e)}this.scene.clear(),this.picture?.dispose(),this.renderer?.dispose(),this.renderer?.domElement.remove(),this.renderer=null,this.ui.dispose()}closeForDebug(){this.awaitingNotice=!1,this.ui.closePanels(),this.paused=!1}debug(){let e=this;return{timeline:this.timeline,camel:this.camelSolver.pose,camera:this.camera,scene:this.scene,env:this.env,get renderer(){return e.renderer},get picture(){return e.picture},get modules(){return e.m},get player(){return e.player},get interactions(){return e.interactions},get audio(){return e.audio},mode:()=>this.mode,goTo:e=>this.goToChapter(e),start:e=>this.start(e),setTime:e=>{this.timeline.time=e},setMode:e=>this.ui.setMode(e),view:(e,t)=>{this.debugView=e&&t?{pos:e,look:t}:null},info:e=>this.ui.openInfo(e),step:(e=1,t=16.7)=>{for(let n=0;n<e;n++)this.frame(this.lastNow+t)},chapterAt:(e,t)=>{this.timeline.goTo(e,`snap`,t*Xd[e].duration),this.timeline.playing=!1,this.snapWorld(),this.director.setKeys(Xd[e].camera)},freeze:(e,t,n=90)=>{this.closeForDebug(),this.mode=`guided`,this.timeline.mode=`guided`,this.debugView=null,this.ui.setMode(`guided`),this.refreshControls(),this.ui.setChapter(e),this.timeline.goTo(e,`snap`,Math.max(0,t*Xd[e].duration-n/60)),this.timeline.playing=!0,this.snapWorld(),this.director.setKeys(Xd[e].cameraGentle&&this.viewing===`hidden`?Xd[e].cameraGentle:Xd[e].camera),this.director.cut();for(let e=0;e<n;e++)this.frame(this.lastNow+16.7);return this.timeline.playing=!1,{chapter:e,time:this.timeline.time,camera:this.camera.position.toArray().map(e=>+e.toFixed(2))}},stats:()=>{let t=e.renderer;return t?{calls:t.info.render.calls,triangles:t.info.render.triangles,geometries:t.info.memory.geometries,textures:t.info.memory.textures}:null}}}};function w_(){try{let e=document.createElement(`canvas`).getContext(`webgl2`,{failIfMajorPerformanceCaveat:!1});return{ok:!!e,gl:e}}catch{return{ok:!1,gl:null}}}function T_(e){try{e?.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}}var E_=`/`,D_=document.getElementById(`app`);if(D_){let e=new C_(D_,{mainSiteUrl:E_});e.boot(),new URLSearchParams(window.location.search).has(`debug`)&&(window.__thamud=e.debug()),window.addEventListener(`pagehide`,t=>{t.persisted||e.dispose()})}
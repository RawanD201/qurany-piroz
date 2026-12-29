import{$ as e,A as t,B as n,C as r,D as i,E as a,F as o,G as s,H as c,I as l,J as u,K as d,L as f,M as p,N as m,O as h,P as g,Q as _,R as v,S as y,T as b,U as x,V as S,W as C,X as w,Y as T,Z as E,_ as D,a as ee,at as O,b as te,c as k,ct as ne,d as A,dt as j,et as re,f as ie,ft as ae,g as oe,h as se,i as ce,it as le,j as ue,k as de,l as fe,lt as pe,m as me,n as he,nt as ge,o as _e,ot as ve,p as M,pt as ye,q as be,r as xe,rt as Se,s as Ce,st as we,t as Te,tt as Ee,u as De,ut as Oe,v as ke,w as Ae,x as je,y as Me,z as Ne}from"./three-DBUJ8XC9.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Pe={open:21,close:33},Fe={open:[[.15,.5,.5],[3.1,.3,.3],[5.4,.36,.7],[7.6,.42,.35],[9.7,.4,.65],[12.4,.28,.5]],close:[[1.6,.75,.6],[2.7,.6,.4],[4.1,.42,.55],[6.4,.4,.4],[8.8,.5,.45],[10.9,.72,.4],[12.1,.95,.5],[13.4,.7,.6],[15.2,.45,.6],[17.6,.5,.45],[20.1,.8,.4],[21.4,1,.55],[22.7,.75,.5],[24.6,.45,.6],[27,.25,.4]]};function Ie(e,t){if(e===`open`){let e=Math.min(1,t/9),n=Math.max(0,Math.min(1,(21-t)/9));return[.95*e*e*n,130+430*e*n]}let n=Math.min(1,t/2.5),r=Math.max(0,1-Math.max(0,t-22)/11);return[(.4+.45*Math.exp(-(((t-12.4)/3.4)**2))+.5*Math.exp(-(((t-21.5)/2.8)**2)))*n*r*r,200+330*n*r]}function Le(e,t){let n=Math.floor(t*Pe[e]),r=[new Float32Array(n),new Float32Array(n)],i=e===`open`?4801:7207,a=()=>(i=i*1664525+0x3c6ef35f>>>0,i/4294967296),o=e=>1-Math.exp(-2*Math.PI*e/t);for(let i of r){let r=0,s=0,c=0,l=.8,u=.8,d=0,f=.1;for(let p=0;p<n;p++){if(p%256==0){let[n,r]=Ie(e,p/t);d=n,f=o(r*(.8+.4*l)),p%8192==0&&(u=.5+a()*.8)}l+=(u-l)*(2.4/t),r+=(a()*2-1-r)*f,s+=(r-s)*f,c+=(s-c)*o(26),i[p]+=(s-c)*d*l*1.25/Math.sqrt(f)}}for(let[i,s,c]of Fe[e]){let e=Math.floor(i*t),l=Math.min(n-e,Math.floor(5.5*t)),u=[Math.cos(c*Math.PI/2)*1.35,Math.sin(c*Math.PI/2)*1.35],[d,f]=[[0,0],[0,0]],p=0;for(let n=0;n<l;n++){let i=n/t,c=Math.min(1,i/.09)*(.8*Math.exp(-i/.55)+.5*Math.exp(-i/1.7)),l=o(120+620*Math.exp(-i/.5));p+=2*Math.PI*(27+26*Math.exp(-i/.5))/t;let m=(Math.sin(p)+.4*Math.sin(2*p)+.16*Math.sin(3*p))*Math.min(1,i/.05)*Math.exp(-i/.95)*.5,h=1.15/Math.sqrt(l);for(let t=0;t<2;t++)d[t]+=(a()*2-1-d[t])*l,f[t]+=(d[t]-f[t])*l,r[t][e+n]+=(f[t]*h*c+m)*s*u[t]}}let s=0;for(let e of r)for(let t of e)s=Math.max(s,Math.abs(t));let c=1.5/s,l=Math.tanh(1.5);for(let e of r)for(let r=0;r<n;r++)e[r]=Math.tanh(e[r]*c)/l*.95*Math.min(1,(n-r)/(t*3));return r}var Re=(e,t,n)=>e<t?t:e>n?n:e,N=e=>e<0?0:e>1?1:e,ze=(e,t,n)=>e+(t-e)*n;function P(e,t,n){let r=N((n-e)/(t-e));return r*r*(3-2*r)}var Be=e=>{let t=N(e);return t*t*(3-2*t)},Ve=e=>{let t=N(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2},He=e=>1-(1-N(e))**3,Ue=e=>N(e)**3,We=e=>-(Math.cos(Math.PI*N(e))-1)/2,Ge=(e,t)=>1-Math.exp(-e*t);function Ke(e){let t=e%(Math.PI*2);return t<=-Math.PI&&(t+=Math.PI*2),t>Math.PI&&(t-=Math.PI*2),t}var qe=e=>e*Math.PI/180;function Je(e){"@babel/helpers - typeof";return Je=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},Je(e)}function Ye(e,t){if(Je(e)!=`object`||!e)return e;var n;if(typeof Symbol<`u`&&(n=e[Symbol.toPrimitive])!==void 0){var r=n.call(e,t||`default`);if(Je(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Xe(e){var t=Ye(e,`string`);return Je(t)==`symbol`?t:t+``}function F(e,t,n){return(t=Xe(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function Ze(e,t,n){let r=Math.floor(e.sampleRate*t),i=e.createBuffer(2,r,e.sampleRate);for(let e=0;e<2;e++){let t=i.getChannelData(e),a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let e=0;e<r;e++){let r=Math.random()*2-1;n===`white`?t[e]=r*.5:n===`brown`?(f=(f+.02*r)/1.02,t[e]=f*3.2):(a=.99886*a+r*.0555179,o=.99332*o+r*.0750759,s=.969*s+r*.153852,c=.8665*c+r*.3104856,l=.55*l+r*.5329522,u=-.7616*u-r*.016898,t[e]=(a+o+s+c+l+u+d+r*.5362)*.11,d=r*.115926)}let p=Math.min(2048,Math.floor(r/8));for(let e=0;e<p;e++){let n=e/p;t[r-p+e]=t[r-p+e]*(1-n)+t[e]*n}}return i}function Qe(e,t,n){let r=Math.floor(e.sampleRate*t),i=e.createBuffer(2,r,e.sampleRate);for(let e=0;e<2;e++){let t=i.getChannelData(e);for(let e=0;e<r;e++)t[e]=(Math.random()*2-1)*(1-e/r)**n}return i}var $e=class{constructor(){F(this,`ctx`,null),F(this,`master`,void 0),F(this,`ambience`,void 0),F(this,`effects`,void 0),F(this,`reverb`,void 0),F(this,`reverbSend`,void 0),F(this,`noise`,null),F(this,`layers`,{}),F(this,`roarPan`,void 0),F(this,`swarmOsc`,[]),F(this,`swarmGain`,void 0),F(this,`volumes`,{master:.8,ambience:.8,effects:.9,muted:!1}),F(this,`stepTimer`,0),F(this,`crackleTimer`,0),F(this,`marchPhase`,0),F(this,`stories`,{}),F(this,`story`,null),F(this,`suspended`,!1),F(this,`onGesture`,()=>{this.ctx&&this.ctx.state!==`running`&&!this.suspended&&this.ctx.resume().catch(()=>void 0)})}get unlocked(){return!!this.ctx&&this.ctx.state===`running`}async unlock(){if(!this.ctx){let e=window.AudioContext??window.webkitAudioContext;if(!e)return;this.ctx=new e({latencyHint:`playback`}),this.build(),window.addEventListener(`touchend`,this.onGesture,{passive:!0}),window.addEventListener(`click`,this.onGesture),window.addEventListener(`keydown`,this.onGesture)}if(this.suspended=!1,this.ctx.state!==`running`)try{await this.ctx.resume()}catch{}}build(){let e=this.ctx;this.master=e.createGain(),this.master.gain.value=0;let t=e.createDynamicsCompressor();t.threshold.value=-14,t.ratio.value=3,this.master.connect(t).connect(e.destination),this.ambience=e.createGain(),this.effects=e.createGain(),this.ambience.connect(this.master),this.effects.connect(this.master),this.reverb=e.createConvolver(),this.reverb.buffer=Qe(e,3.2,2.6),this.reverbSend=e.createGain(),this.reverbSend.gain.value=.35,this.reverbSend.connect(this.reverb).connect(this.effects),this.noise={white:Ze(e,4,`white`),pink:Ze(e,4,`pink`),brown:Ze(e,5,`brown`)};let n=(t,n,r,i,a=.7,o=this.ambience)=>{let s=e.createBufferSource();s.buffer=this.noise[n],s.loop=!0,s.loopStart=Math.random();let c=e.createBiquadFilter();c.type=r,c.frequency.value=i,c.Q.value=a;let l=e.createGain();l.gain.value=0,s.connect(c).connect(l).connect(o),s.start(0,Math.random()*3);let u={gain:l,filter:c,src:s,level:0};return this.layers[t]=u,u};n(`wind`,`pink`,`bandpass`,520,.6),n(`windHigh`,`white`,`bandpass`,2400,1.2),n(`sea`,`brown`,`lowpass`,420,.5),n(`surf`,`pink`,`lowpass`,1200,.5),n(`rain`,`white`,`highpass`,2500,.4),n(`fire`,`pink`,`bandpass`,900,.8),n(`march`,`brown`,`lowpass`,160,.7),n(`turbulence`,`brown`,`lowpass`,300,.6);let r=e.createStereoPanner(),i=e.createStereoPanner();r.pan.value=-.75,i.pan.value=.75;let a=e.createGain(),o=e.createGain();a.gain.value=0,o.gain.value=0;for(let[t,n]of[[r,a],[i,o]]){let r=e.createBufferSource();r.buffer=this.noise.brown,r.loop=!0;let i=e.createBiquadFilter();i.type=`lowpass`,i.frequency.value=700;let a=e.createBufferSource();a.buffer=this.noise.pink,a.loop=!0;let o=e.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800,o.Q.value=.5;let s=e.createGain();s.gain.value=.35,r.connect(i).connect(n),a.connect(o).connect(s).connect(n),n.connect(t).connect(this.ambience),r.start(0,Math.random()*4),a.start(0,Math.random()*3)}this.roarPan={left:r,right:i,leftGain:a,rightGain:o},this.swarmGain=e.createGain(),this.swarmGain.gain.value=0;let s=e.createBiquadFilter();s.type=`bandpass`,s.frequency.value=420,s.Q.value=1.4,this.swarmGain.connect(s).connect(this.ambience);for(let t=0;t<6;t++){let n=e.createOscillator();n.type=`sawtooth`,n.frequency.value=170+t*23+Math.random()*9;let r=e.createGain();r.gain.value=.05,n.connect(r).connect(this.swarmGain),n.start(),this.swarmOsc.push(n)}this.applyVolumes(!0),window.setTimeout(()=>this.waters(`open`),400),window.setTimeout(()=>this.waters(`close`),1400)}setVolumes(e){this.volumes={...e},this.applyVolumes(!1)}applyVolumes(e){if(!this.ctx)return;let t=this.ctx.currentTime,n=this.volumes.muted||this.suspended?0:this.volumes.master,r=e?.01:.25;this.master.gain.setTargetAtTime(n,t,r),this.ambience.gain.setTargetAtTime(this.volumes.ambience,t,r),this.effects.gain.setTargetAtTime(this.volumes.effects,t,r)}set(e,t,n=.4){let r=this.layers[e];r&&this.ctx&&(Math.abs(r.level-t)<.002||(r.level=t,r.gain.gain.setTargetAtTime(t,this.ctx.currentTime,n)))}update(e,t){let n=this.ctx;if(!n||n.state!==`running`)return;let r=n.currentTime,i=.75+.25*Math.sin(r*.37)*Math.sin(r*.13+1.7);this.set(`wind`,(.05+.16*e.wind)*i),this.set(`windHigh`,.02*e.wind*i+.03*e.insidePassage*e.seaOpenness),this.layers.wind.filter.frequency.setTargetAtTime(380+420*i,r,.8);let a=N(1-e.distanceToShore/260),o=.6+.4*Math.sin(r*.55+Math.sin(r*.21)*1.5);this.set(`sea`,(.12+.08*(1-e.insidePassage))*(.25+.75*N(1-(e.distanceToShore-200)/900))),this.set(`surf`,a*.22*o,.25);let s=e.seaOpenness>.01?N(1-e.distanceToWall/420):0,c=e.seaOpenness*(.06+.5*s*s)+e.insidePassage*.12,l=e.wallSide;this.roarPan.leftGain.gain.setTargetAtTime(c*(.55-.35*l),r,.35),this.roarPan.rightGain.gain.setTargetAtTime(c*(.55+.35*l),r,.35),this.set(`turbulence`,e.turbulence*.35),this.set(`rain`,e.rain*.22,.8),this.swarmGain.gain.setTargetAtTime(e.swarm*.05,r,.6);let u=e.nearCamp*(1-e.daylight);this.set(`fire`,u*.04),this.crackleTimer-=t,u>.05&&this.crackleTimer<=0&&(this.crackleTimer=.04+Math.random()*.35,this.click(1800+Math.random()*2400,.012+Math.random()*.02,u*(.05+Math.random()*.1),this.ambience)),this.marchPhase+=t*2.6;let d=.55+.45*Math.max(0,Math.sin(this.marchPhase*Math.PI*2));this.set(`march`,e.pursuers*.3*d,.05),e.walkSpeed>.15&&e.surface!==`none`?(this.stepTimer-=t*(1.2+1.6*e.walkSpeed),this.stepTimer<=0&&(this.stepTimer=.62,this.footstep(e.surface,.35+.4*e.walkSpeed))):this.stepTimer=.1}click(e,t,n,r){let i=this.ctx,a=i.currentTime,o=i.createBufferSource();o.buffer=this.noise.white;let s=i.createBiquadFilter();s.type=`bandpass`,s.frequency.value=e,s.Q.value=2;let c=i.createGain();c.gain.setValueAtTime(n,a),c.gain.exponentialRampToValueAtTime(1e-4,a+t),o.connect(s).connect(c).connect(r),o.start(a,Math.random()*2,t+.05)}footstep(e,t){let n=this.ctx,r=n.currentTime,i=n.createBufferSource();i.buffer=this.noise.pink;let a=n.createBiquadFilter(),o=n.createGain(),s=.16;e===`sand`?(a.type=`lowpass`,a.frequency.value=900):e===`seabed`?(a.type=`bandpass`,a.frequency.value=1300,a.Q.value=.9,s=.12):(a.type=`bandpass`,a.frequency.value=2600,a.Q.value=1.6,s=.07),o.gain.setValueAtTime(1e-4,r),o.gain.linearRampToValueAtTime(t*.22,r+.015),o.gain.exponentialRampToValueAtTime(1e-4,r+s),i.connect(a).connect(o).connect(this.effects),i.start(r,Math.random()*3,s+.05)}waters(e){let t=this.stories[e];if(!t){let n=12e3,[r,i]=Le(e,n);t=this.ctx.createBuffer(2,r.length,n),t.copyToChannel(r,0),t.copyToChannel(i,1),this.stories[e]=t}return t}playWaters(e,t){let n=this.ctx;this.hush();let r=n.createBufferSource();r.buffer=this.waters(e);let i=n.createGain();i.gain.value=t,r.connect(i).connect(this.effects);let a=n.createGain();a.gain.value=.18,r.connect(a).connect(this.reverbSend),r.start(),this.story={src:r,gain:i},r.onended=()=>{this.story?.src===r&&(this.story=null)}}hush(){if(!this.story||!this.ctx)return;let{src:e,gain:t}=this.story;t.gain.setTargetAtTime(0,this.ctx.currentTime,.25),e.stop(this.ctx.currentTime+1.2),this.story=null}cue(e){let t=this.ctx;if(!t||t.state!==`running`)return;let n=t.currentTime,r=this.noise,i=(e,t,r,i,a)=>{e.gain.setValueAtTime(1e-4,n),e.gain.linearRampToValueAtTime(t,n+r),e.gain.setValueAtTime(t,n+r+i),e.gain.exponentialRampToValueAtTime(1e-4,n+r+i+a)};switch(e){case`strike`:{let e=t.createOscillator();e.type=`sine`,e.frequency.setValueAtTime(70,n),e.frequency.exponentialRampToValueAtTime(32,n+2.5);let a=t.createGain();i(a,.7,.01,.1,3.5),e.connect(a),a.connect(this.effects),a.connect(this.reverbSend),e.start(n),e.stop(n+4);let o=t.createBufferSource();o.buffer=r.brown;let s=t.createBiquadFilter();s.type=`lowpass`,s.frequency.value=260;let c=t.createGain();i(c,.6,.01,.05,2.2),o.connect(s).connect(c),c.connect(this.effects),c.connect(this.reverbSend),o.start(n,0,2.6);break}case`seaOpen`:this.playWaters(`open`,1);break;case`seaClose`:this.playWaters(`close`,1.25);break;case`thunder`:{let e=t.createBufferSource();e.buffer=r.brown;let a=t.createBiquadFilter();a.type=`lowpass`,a.frequency.setValueAtTime(900,n),a.frequency.exponentialRampToValueAtTime(90,n+4);let o=t.createGain();i(o,.55,.05,.4,4.5),e.connect(a).connect(o),o.connect(this.effects),o.connect(this.reverbSend),e.start(n+Math.random()*.3,0,5);break}case`uiSelect`:case`uiOpen`:case`uiClose`:{let r=t.createOscillator();r.type=`sine`,r.frequency.value=e===`uiClose`?520:e===`uiOpen`?760:660;let i=t.createGain();i.gain.setValueAtTime(1e-4,n),i.gain.linearRampToValueAtTime(.035,n+.01),i.gain.exponentialRampToValueAtTime(1e-4,n+.12),r.connect(i).connect(this.effects),r.start(n),r.stop(n+.15);break}}}suspend(){if(this.suspended=!0,!this.ctx)return;this.applyVolumes(!1);let e=this.ctx;window.setTimeout(()=>{this.suspended&&e.state===`running`&&e.suspend().catch(()=>void 0)},400)}resume(){this.suspended=!1,this.ctx&&(this.ctx.resume().catch(()=>void 0),this.applyVolumes(!1))}dispose(){window.removeEventListener(`touchend`,this.onGesture),window.removeEventListener(`click`,this.onGesture),window.removeEventListener(`keydown`,this.onGesture);for(let e of this.swarmOsc)try{e.stop()}catch{}for(let e of Object.values(this.layers))try{e.src.stop()}catch{}this.ctx?.close().catch(()=>void 0),this.ctx=null,this.layers={}}},et=new Map,tt=null;function nt(e){et.set(e.code,e),tt||(tt=e)}function rt(e){let t=et.get(e);if(!t)throw Error(`Unknown locale ${e}`);return tt=t,t}function I(){if(!tt)throw Error(`No locale registered`);return tt}var it=`٠١٢٣٤٥٦٧٨٩`;function at(e){let t=String(e);return!tt||tt.digits===`latn`?t:t.replace(/[0-9]/g,e=>it[Number(e)]).replace(/%/g,`٪`)}function ot(){return tt?.dir===`rtl`?` • `:` · `}function st(e){return e.join(tt?.dir===`rtl`?`، `:`, `)}function L(e,t){let n=I().ui[e];return n===void 0&&(n=e),t&&(n=n.replace(/\{(\w+)\}/g,(e,n)=>n in t?at(t[n]):e)),n}var ct={code:`ar`,name:`العربية`,dir:`rtl`,digits:`arab`,translationId:`ar.muyassar`,ui:{"app.title":`عبور البحر`,"app.viewport":`المشهد ثلاثي الأبعاد`,"app.subtitle":`تأمل تفاعلي في ما قصّه القرآن عن موسى عليه السلام وانفلاق البحر`,"loading.title":`جارٍ تجهيز المشهد`,"loading.terrain":`تشكيل الأرض وقاع البحر…`,"loading.water":`ملء البحر…`,"loading.people":`جمع المسافرين…`,"loading.effects":`إثارة الرذاذ والضباب…`,"loading.ready":`جاهز`,"intro.lead":`تجوّل في أرض قديمة، وشاهد البحر وهو ينفلق، واعبر بين جدارَي الماء، وتابع ما قصّه القرآن عن نجاة بني إسرائيل من فرعون.`,"intro.noticeTitle":`قبل أن تبدأ`,"intro.notice1":`تُعرض الآيات بنص القرآن العربي مع التفسير الميسر وإحالات المصادر. أما كل ما سوى ذلك — الطبيعة والناس وشكل الماء وحجمه — فهو إعادة بناء فنية، ومُعلَّم بذلك.`,"intro.notice2":`لا يُصوَّر الأنبياء. ويظهر الناس بلا ملامح، ولا يُميَّز منهم أحد.`,"intro.notice3":`موضع العبور بدقة غير معروف؛ ولا تدّعي هذه المحاكاة أنها تعرضه.`,"intro.guided":`ابدأ الرحلة الموجّهة`,"intro.guidedHint":`١٠ فصول قصيرة مع السرد والآيات`,"intro.free":`تجوّل بحرية`,"intro.freeHint":`امشِ حيث شئت، وافلق البحر متى كنت مستعدًا`,"intro.sound":`يبدأ الصوت عند البدء. يُنصح باستخدام السماعات.`,"intro.quality":`الرسومات: {level}`,"common.close":`إغلاق`,"common.back":`رجوع`,"common.on":`تشغيل`,"common.off":`إيقاف`,"common.returnToWebsite":`العودة إلى الموقع`,"hud.menu":`القائمة`,"hud.verses":`الآيات`,"hud.chapters":`الفصول`,"hud.places":`الأماكن`,"hud.settings":`الإعدادات`,"hud.help":`المساعدة`,"hud.mute":`كتم الصوت`,"hud.unmute":`تشغيل الصوت`,"hud.guidedMode":`الرحلة الموجّهة`,"hud.freeMode":`التجوّل الحر`,"hud.chapterOf":`الفصل {n} من {total}`,"guided.timeline":`الخط الزمني للرحلة`,"guided.previous":`الفصل السابق`,"guided.pause":`إيقاف مؤقت`,"guided.resume":`متابعة`,"guided.replay":`إعادة الفصل`,"guided.next":`الفصل التالي`,"guided.exploreHere":`تجوّل من هنا`,"guided.exit":`الخروج من الرحلة الموجّهة`,"guided.autoNext":`الفصل التالي بعد {s} ث`,"guided.continue":`متابعة`,"guided.paused":`متوقف مؤقتًا`,"guided.speed":`سرعة التشغيل`,"guided.narrator":`الراوي`,"guided.references":`المراجع`,"guided.hideText":`إخفاء نص السرد`,"guided.showText":`إظهار نص السرد`,"free.viewpoints":`نقاط المشاهدة`,"free.partSea":`افلق البحر`,"free.parting":`البحر ينفلق…`,"free.calmSea":`أعِد البحر ساكنًا`,"free.replayOpening":`إعادة مشهد الانفلاق`,"free.settling":`البحر يسكن…`,"free.startGuided":`الرحلة الموجّهة`,"free.passageClosed":`لا يمكن دخول الممر إلا والبحر منفلق. اختر «افلق البحر» أولًا.`,"free.inspect":`تفحّص: {name}`,"keyverse.translation":`التفسير الميسر`,"info.role":`في هذه التجربة`,"info.sources":`ما تقوله المصادر، وما أُعيد بناؤه`,"info.openVerses":`اقرأ الآيات`,"info.legend":`كيف تُصنَّف العبارات`,"verses.title":`الآيات`,"verses.passagesTitle":`المقاطع القرآنية`,"verses.arabicSource":`النص العربي: نص القرآن من مشروع تنزيل (الرسم العثماني) منقولًا كما هو — CC BY 3.0، المصدر:`,"verses.translationSource":`التفسير: التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف، عبر مشروع تنزيل. التفسير بيان للمعنى ولا يقوم مقام النص القرآني.`,"verses.allPassages":`كل المقاطع`,"verses.ayah":`الآية {key}`,"verses.tafsirLabel":`التفسير الميسر:`,"pause.title":`متوقف مؤقتًا`,"pause.resume":`متابعة`,"pause.restart":`إعادة التجربة من البداية`,"pause.startGuided":`ابدأ الرحلة الموجّهة`,"pause.exitGuided":`الخروج من الرحلة الموجّهة والتجوّل`,"pause.about":`حول التجربة والمصادر`,"chapters.title":`الفصول`,"chapters.current":`الفصل الحالي`,"places.title":`الأماكن والأشياء`,"places.hint":`اختر مكانًا لتقرأ عنه. وفي المشهد ثلاثي الأبعاد يمكنك النقر أو اللمس على العلامات المضيئة وكثير من الأشياء.`,"settings.title":`الإعدادات`,"settings.graphics":`الرسومات`,"settings.quality":`الجودة`,"settings.quality.auto":`تلقائي ({level})`,"settings.quality.low":`منخفضة`,"settings.quality.medium":`متوسطة`,"settings.quality.high":`عالية`,"settings.resolution":`الدقة`,"settings.adaptive":`خفض الدقة تلقائيًا عند البطء`,"settings.shadows":`الظلال`,"settings.sound":`الصوت`,"settings.master":`مستوى الصوت العام`,"settings.ambience":`أصوات البيئة`,"settings.effects":`المؤثرات`,"settings.muted":`كتم جميع الأصوات`,"settings.accessibility":`سهولة الاستخدام والقراءة`,"settings.reducedMotion":`تقليل الحركة (كاميرا أهدأ، ومؤثرات أقل)`,"settings.largeText":`نص أكبر`,"settings.showArabic":`عرض النص القرآني مع الآيات الرئيسة`,"settings.narrationVoice":`قراءة السرد بصوت مسموع (صوت الجهاز؛ الراوي فقط)`,"settings.autoAdvance":`الانتقال إلى الفصل التالي تلقائيًا`,"settings.controls":`التحكم`,"settings.language":`اللغة`,"settings.languageNote":`تغيير اللغة يعيد تحميل الصفحة ويبدأ التجربة من جديد.`,"help.title":`التحكم والمساعدة`,"help.desktop":`لوحة المفاتيح والفأرة`,"help.desktop.inspect":`انقر على علامة أو شيء — أو اضغط E / Enter — لتقرأ عنه`,"help.touch":`الشاشات اللمسية`,"help.touch.inspect":`المس علامة أو شيئًا — للقراءة عنه`,"help.keys":`الاختصارات`,"help.keys.list":`P — القائمة • Space — إيقاف السرد مؤقتًا • N / B — الفصل التالي / السابق • R — إعادة الفصل • V — الآيات • C — الفصول • ← / → — خمس ثوانٍ إلى الأمام / الخلف • M — كتم الصوت • H — المساعدة`,"help.guided":`في الرحلة الموجّهة تُوجَّه الكاميرا لك. يمكنك إيقاف أي فصل مؤقتًا أو إعادته أو تخطيه، أو اختيار «تجوّل من هنا» لتمشي بحرية في تلك اللحظة.`,"help.respect":`احترامًا، لا يُصوَّر الأنبياء، ولا يُعرض غرق جنود فرعون عرضًا صريحًا. ولا تستخدم التجربة إلا الأصوات الطبيعية.`,"about.title":`حول التجربة والمصادر`,"about.approach":`المنهج`,"about.approachText":`القرآن هو المصدر الأول. وكل عبارة في التجربة مصنّفة: نص قرآني (مع الإحالة إلى الآيات)، أو تفسير، أو إعادة بناء فنية. يلخّص السرد الآيات بكلمات بسيطة ويحيل إليها دائمًا؛ وليس ترجمة.`,"about.sources":`المصادر`,"about.reconstruction":`ما الذي أُعيد بناؤه`,"about.reconstructionText":`موضع العبور، والطبيعة، والمخيم، والمدينة، وهيئة الناس وعددهم، وعرض الطريق، وارتفاع الماء وحركته، وألوان السماء، وجميع الأصوات — كلها اختيارات فنية. ويذكر القرآن البحر باسم «البحر» و«اليمّ»، لكن هذه المقاطع لا تحدد أيّ بحر كان.`,"about.respect":`الاحترام`,"about.respectText":`لا يُصوَّر الأنبياء، ولا يُختلق حوار لأي شخص، ولا توجد موسيقى ولا أداء صوتي. ويمكن لصوت الجهاز — اختياريًا — أن يقرأ نص الراوي.`,"about.assets":`البرمجيات والموارد`,"about.assetsText":`جميع النماذج ثلاثية الأبعاد والخامات والأصوات مولَّدة برمجيًا لهذا المشروع. بُني باستخدام three.js (رخصة MIT). الخط القرآني: Amiri Quran؛ خط الواجهة العربية والكردية: Vazirmatn (كلاهما برخصة SIL Open Font License 1.1).`,"about.privacy":`الخصوصية`,"about.privacyText":`لا حساب ولا تتبّع ولا تحليلات. تُحفظ الإعدادات في هذا المتصفح فقط، إن كان التخزين متاحًا.`,"complete.title":`العبور`,"complete.text":`تابعتَ القصة من بلاط فرعون إلى الشاطئ الآخر. ويقدّمها القرآن آيةً لمن يتفكّر (الشعراء: ٦٧).`,"complete.review":`مراجعة المقاطع القرآنية`,"complete.replayOpening":`مشاهدة انفلاق البحر مرة أخرى`,"complete.restart":`إعادة التجربة من البداية`,"complete.free":`العودة إلى التجوّل الحر`,"error.webglTitle":`لا يستطيع هذا الجهاز عرض المشهد ثلاثي الأبعاد`,"error.webglText":`تحتاج التجربة إلى WebGL 2، وهو غير متاح هنا أو معطّل. جرّب إصدارًا حديثًا من Safari أو Chrome أو Edge أو Firefox، أو فعّل تسريع العتاد.`,"error.contextLostTitle":`انقطعت الرسومات`,"error.contextLostText":`أوقف الجهاز الرسومات ثلاثية الأبعاد (قد يحدث هذا عند انخفاض الذاكرة). أعد تحميل الصفحة للمتابعة.`,"error.genericTitle":`حدث خطأ ما`,"error.genericText":`تعذّر على التجربة المتابعة. غالبًا ما تساعد إعادة تحميل الصفحة.`,"error.reload":`إعادة التحميل`,"toast.muted":`الصوت مكتوم`,"toast.unmuted":`الصوت مُشغَّل`,"toast.qualityLowered":`خُفِّضت الدقة للحفاظ على سلاسة العرض`,"toast.moved":`نُقلتَ إلى أرض آمنة`},chapters:{"moses-and-pharaoh":{title:`موسى وفرعون`,subtitle:`رسالة إلى فرعون وملئه`,narration:[`يقصّ القرآن أن موسى عليه السلام أُرسل مع أخيه هارون عليه السلام إلى فرعون وملئه بآيات بيّنات (الأعراف: ١٠٣؛ يونس: ٧٥).`,`وأعلن موسى أنه رسول من رب العالمين، وطلب أن يُسمح لبني إسرائيل بالخروج معه (الأعراف: ١٠٤–١٠٥؛ الدخان: ١٧–١٨).`,`فردّ فرعون وملؤه الرسالة، وقالوا إنها ليست إلا سحرًا، واستكبروا (يونس: ٧٥–٧٨).`,`ذُكرت مصر في القرآن (يونس: ٨٧)، لكن مدنها لم تُوصف. والمدينة والقصر المعروضان هنا إعادة بناء فنية.`]},"the-signs":{title:`الآيات البيّنات`,subtitle:`آيات أُريها فرعون وقومه`,narration:[`أظهر موسى عليه السلام آياتٍ أمام فرعون، منها عصاه ويده (الأعراف: ١٠٧–١٠٨). ولا تُصوَّر هنا.`,`وجمع فرعون السحرة المهرة، فلما بطل كيدهم خرّوا ساجدين وآمنوا برب موسى وهارون عليهما السلام (الأعراف: ١١٣–١٢٢؛ يونس: ٧٩–٨٢).`,`ثم ابتُلي قوم فرعون بالشدّة، وبآيات مفصّلات متتابعة: ﴿الطُّوفَانَ وَالْجَرَادَ وَالْقُمَّلَ وَالضَّفَادِعَ وَالدَّمَ﴾ (الأعراف: ١٣٠؛ الأعراف: ١٣٣).`,`وكانوا كلما كُشف عنهم البلاء نقضوا عهدهم بأن يُرسلوا بني إسرائيل (الأعراف: ١٣٤–١٣٥).`,`العاصفة وأسراب الحشرات والنهر المحمرّ المعروضة هنا ليست إلا إشارة إلى تلك الآيات؛ فهيئتها لم تُوصف، ولذلك فهذا إعادة بناء فنية.`]},"the-departure":{title:`الخروج`,subtitle:`الخروج ليلًا`,narration:[`أُوحي إلى موسى عليه السلام أن يسري بعباد الله ليلًا، وأُخبر بأنهم سيُتَّبَعون (الشعراء: ٥٢؛ طه: ٧٧؛ الدخان: ٢٣).`,`الخروج ليلًا مذكور في القرآن. أما المخيم والخيام والسُّرُج التي تراها فإعادة بناء فنية.`,`يمضي الركب نازلًا نحو البحر. يمكنك التوقف هنا والتجوّل في المخيم، ثم المتابعة.`]},"approaching-the-sea":{title:`الاقتراب من البحر`,subtitle:`فرعون يحشد جنوده`,narration:[`أرسل فرعون في المدائن حاشرين ليجمعوا جنوده، مستخفًّا ببني إسرائيل بأنهم ﴿لَشِرْذِمَةٌ قَلِيلُونَ﴾ (الشعراء: ٥٣–٥٦).`,`ويذكر القرآن أن المطاردين لحقوا بهم عند الشروق (الشعراء: ٦٠).`,`لا تسمّي هذه المقاطع البحر. وكثيرًا ما يُعرَّف بالبحر الأحمر أو أحد خليجيه، لكن موضع العبور بدقة غير معروف.`]},"the-sea-opens":{title:`انفلاق البحر`,subtitle:`﴿اضْرِبْ بِعَصَاكَ الْبَحْرَ﴾`,narration:[`فلما تراءى الجمعان قال أصحاب موسى عليه السلام إنهم مُدرَكون لا محالة (الشعراء: ٦١).`,`فأجاب موسى بأن ربه معه وسيهديه (الشعراء: ٦٢).`,`ثم أُوحي إلى موسى أن يضرب البحر بعصاه، فانفلق فكان كل فرق ﴿كَالطَّوْدِ الْعَظِيمِ﴾ (الشعراء: ٦٣).`,`لا يصف القرآن هيئة الانفلاق: فارتفاعه وشكله وسرعته هنا إعادة بناء فنية.`]},"entering-the-passage":{title:`دخول الممر`,subtitle:`طريق يابس في البحر`,narration:[`ضُرب لهم في البحر طريق يابس (طه: ٧٧).`,`وقيل لهم ألّا يخافوا أن يُدرَكوا، ولا يخشوا (طه: ٧٧).`,`عرض الطريق اختيار فني؛ أما عمق قاع البحر فيتبع خليج السويس، وهو أحد التعريفات التقليدية لهذا البحر.`]},"the-crossing":{title:`العبور`,subtitle:`بين جدارَي الماء`,narration:[`يذكر القرآن أن الله جاوز ببني إسرائيل البحر (يونس: ٩٠؛ البقرة: ٥٠).`,`ونجّى موسى عليه السلام ومن معه أجمعين (الشعراء: ٦٥).`,`يمكنك مغادرة الرحلة الموجّهة في أي وقت والمشي بنفسك بين جدارَي الماء.`]},"the-pursuit":{title:`مطاردة فرعون`,subtitle:`اتّبعوهم إلى البحر`,narration:[`فأتبعهم فرعون وجنوده ﴿بَغْيًا وَعَدْوًا﴾ (يونس: ٩٠).`,`وقُرِّب الآخرون إلى ذلك المكان (الشعراء: ٦٤).`,`وأضلّ فرعون قومه وما هداهم (طه: ٧٩).`,`لم يصف القرآن عددهم ولا مراكبهم ولا سلاحهم؛ وما يُعرض هنا إعادة بناء فنية.`]},"the-waters-close":{title:`انطباق الماء`,subtitle:`البحر يغشى المطاردين`,narration:[`ثم أُغرق الآخرون، وغشيهم من اليمّ ما غشيهم (الشعراء: ٦٦؛ طه: ٧٨).`,`ولما أدركه الغرق أعلن فرعون أنه آمن بالذي آمنت به بنو إسرائيل (يونس: ٩٠).`,`ويذكر القرآن أن هذا الإعلان المتأخر قوبل بتذكيره بعصيانه وإفساده من قبل (يونس: ٩١).`,`وأن بدنه سيُنجّى ليكون آية لمن خلفه (يونس: ٩٢).`,`لا يُعرض أحد وهو يغرق هنا: إنما ينطبق الماء على الممر فحسب.`]},conclusion:{title:`بعد العبور`,subtitle:`آية لمن يتفكّر`,narration:[`أُمر موسى عليه السلام أن يترك البحر ﴿رَهْوًا﴾ (الدخان: ٢٤). واختلف المفسرون: هل معناه ساكنًا، أم باقيًا على انفلاقه.`,`وأُورث بنو إسرائيل الأرض التي بارك الله فيها، وتمّت كلمة ربك الحسنى عليهم بما صبروا (الأعراف: ١٣٧).`,`ويقدّم القرآن الحدث آيةً، وما كان أكثرهم مؤمنين؛ وإن ربك لهو العزيز الرحيم (الشعراء: ٦٧–٦٨).`,`خذ وقتك في التأمل في البحر من جديد، أو تجوّل بحرية، أو راجع المقاطع القرآنية.`]}},hotspots:{strikePoint:{title:`ضرب البحر`,summary:`الموضع على الشاطئ الذي تمثّل فيه هذه المحاكاة اللحظة التي أُوحي فيها إلى موسى عليه السلام أن يضرب البحر بعصاه.`,role:`يحدد المكان الذي يبدأ فيه البحر بالانفلاق في التسلسل الموجّه (الفصل ٥).`,statements:[{kind:`quran`,text:`أُوحي إلى موسى أن يضرب البحر بعصاه، فانفلق.`,refs:[`26:63`]},{kind:`quran`,text:`ضُرب لهم في البحر طريق يابس.`,refs:[`20:77`]},{kind:`artistic`,text:`لا يُصوَّر موسى. وتُعرض اللحظة بنبضة ضوء خافتة وتموّج على الماء فقط. والموضع بدقة غير معروف.`}],refs:[`26:63`,`20:77`]},shoreline:{title:`شاطئ الخروج`,summary:`شاطئ رملي يجتمع فيه القوم المسافرون قبل العبور.`,role:`نقطة بداية العبور، ونقطة مشاهدة تطلّ على امتداد الممر.`,statements:[{kind:`quran`,text:`لحق المطاردون بهم عند الشروق.`,refs:[`26:60`]},{kind:`quran`,text:`لما تراءى الجمعان خشي أصحاب موسى عليه السلام أن يُدرَكوا.`,refs:[`26:61`]},{kind:`interpretation`,text:`موضع العبور غير معروف. ومن المواضع المقترحة خليج السويس وخليج العقبة والبحيرات القريبة من برزخ السويس؛ ولا يقين في شيء منها.`},{kind:`artistic`,text:`الشاطئ والكثبان والتلال المعروضة هنا إعادة بناء، وليست موضعًا معروفًا.`}],refs:[`26:60-62`]},sea:{title:`البحر`,summary:`مسطّح مائي واسع يفصل شاطئ الخروج عن الشاطئ الآخر.`,role:`البحر الذي ينفلق في المشهد الرئيس.`,statements:[{kind:`quran`,text:`يسمّيه القرآن «البحر»، ويسمّيه أيضًا «اليمّ».`,refs:[`2:50`,`7:136`,`20:78`]},{kind:`interpretation`,text:`لا تسمّي هذه المقاطع هذا المسطّح المائي. وكثيرًا ما يُعرَّف بالبحر الأحمر أو أحد خليجيه، لكن هذا التعريف غير يقيني.`},{kind:`interpretation`,text:`يتبع عمق البحر هنا الأرقام المنشورة لخليج السويس، وهو التعريف التقليدي: نحو ٤٠ م في المتوسط ونحو ٧٠ م في أعمق مواضعه. وهذا رأي من عدة آراء؛ فالقرآن لا يسمّي البحر.`},{kind:`artistic`,text:`عرضه (نحو ٣ كم هنا، بينما يبلغ عرض الخليج الحقيقي ١٩–٣٢ كم) ولونه وأمواجه اختيارات فنية.`}],refs:[`2:50`,`7:136`,`20:77-78`]},opening:{title:`الفُرجة في البحر`,summary:`الشقّ الذي انقسم عنده البحر قسمين، تاركًا ممرًا بينهما.`,role:`مدخل الممر.`,statements:[{kind:`quran`,text:`انفلق البحر فكان كل فرق ﴿كَالطَّوْدِ الْعَظِيمِ﴾.`,refs:[`26:63`]},{kind:`quran`,text:`فرق الله البحر لبني إسرائيل وأنجاهم.`,refs:[`2:50`]},{kind:`artistic`,text:`سرعة الانفلاق والرذاذ والريح والصوت كلها فنية؛ فالقرآن لا يصف العملية الطبيعية.`}],refs:[`26:63`,`2:50`]},waterWalls:{title:`جدارا الماء`,summary:`كتل شاهقة من الماء قائمة على جانبي الممر.`,role:`تحيطان بالممر. يمكنك المشي بجانبهما، لا الدخول فيهما.`,statements:[{kind:`quran`,text:`كان كل فرق ﴿كَالطَّوْدِ الْعَظِيمِ﴾.`,refs:[`26:63`]},{kind:`interpretation`,text:`يُفهم هذا عادةً على أن الماء المنفلق قام عاليًا كالجبال على جانبي الطريق.`},{kind:`artistic`,text:`ارتفاعهما (نحو ٩٥ م هنا) وشكلهما ولونهما وزبدهما وحركتهما إعادة بناء فنية.`}],refs:[`26:63`]},crossingPath:{title:`الطريق اليابس`,summary:`قاع البحر المكشوف الذي يعبر عليه القوم.`,role:`الطريق الذي يمكن المشي عليه بين جدارَي الماء.`,statements:[{kind:`quran`,text:`أُمر موسى أن يضرب لهم ﴿طَرِيقًا فِي الْبَحْرِ يَبَسًا﴾ دون خوف من أن يُدرَكوا.`,refs:[`20:77`]},{kind:`artistic`,text:`عرضه (نحو ٧٠ م) وسطحه الرملي وانحناء الطريق اللطيف اختيارات فنية.`},{kind:`interpretation`,text:`يتبع الطريق قاع البحر، فينحدر برفق إلى نحو ٧٠ م تحت مستوى سطح البحر في الوسط، كما في خليج السويس (وهو أحد التعريفات التقليدية للبحر، لا أمر يقيني).`}],refs:[`20:77`]},farShore:{title:`الشاطئ الآخر`,summary:`الشاطئ الذي يُبلَغ في نهاية العبور.`,role:`حيث يجتمع القوم بعد العبور، ومكان للنظر إلى البحر من جديد.`,statements:[{kind:`quran`,text:`جاوز الله ببني إسرائيل البحر.`,refs:[`10:90`]},{kind:`quran`,text:`نجّى الله موسى عليه السلام ومن معه أجمعين.`,refs:[`26:65`]},{kind:`artistic`,text:`طبيعة الشاطئ الآخر إعادة بناء؛ وموضعه غير معروف.`}],refs:[`10:90`,`26:65`]},encampment:{title:`المخيم`,summary:`خيام قوم مسافرين وأمتعتهم وهم يتهيّؤون للرحيل.`,role:`نقطة بداية الخروج (الفصل ٣).`,statements:[{kind:`quran`,text:`أُمر موسى عليه السلام أن يسري بعباد الله ليلًا.`,refs:[`20:77`,`26:52`,`44:23`]},{kind:`quran`,text:`أُمر موسى وهارون عليهما السلام أن يتّخذا لقومهما بمصر بيوتًا وأن يجعلوها قبلة.`,refs:[`10:87`]},{kind:`artistic`,text:`لا يصف القرآن مخيمًا قبل العبور. والخيام والأمتعة والنيران والملابس إعادة بناء.`}],refs:[`20:77`,`26:52`,`44:23`,`10:87`]},distantLandscape:{title:`المشهد البعيد`,summary:`جبال وصحراء وراء الشاطئ الآخر.`,role:`تمنح إحساسًا بالحجم والمسافة.`,statements:[{kind:`quran`,text:`أُورث القوم الذين كانوا يُستضعَفون مشارق الأرض ومغاربها التي بارك الله فيها.`,refs:[`7:137`]},{kind:`artistic`,text:`الجبال والصحراء إعادة بناء عامة، ولا تمثّل موضعًا معروفًا.`}],refs:[`7:137`]},city:{title:`مدينة فرعون (إعادة بناء)`,summary:`مبانٍ ضخمة على ضفة نهر، ترمز إلى مقرّ سلطان فرعون.`,role:`خلفية الفصلين الأولين.`,statements:[{kind:`quran`,text:`أُرسل موسى وهارون عليهما السلام إلى فرعون وملئه.`,refs:[`7:103`,`10:75`]},{kind:`quran`,text:`ذُكرت مصر في القرآن.`,refs:[`10:87`]},{kind:`quran`,text:`دمّر الله ما كان يصنع فرعون وقومه وما كانوا يعرشون.`,refs:[`7:137`]},{kind:`artistic`,text:`العمارة إعادة بناء عامة؛ فالقرآن لا يصف المدينة.`}],refs:[`7:103`,`10:75`,`10:87`,`7:137`]},israelites:{title:`بنو إسرائيل`,summary:`القوم المسافرون، معروضين بلا ملامح، ولا يُميَّز منهم أحد.`,role:`الذين أسرى بهم موسى عليه السلام ليلًا وعبر بهم البحر.`,statements:[{kind:`quran`,text:`طلب موسى من فرعون أن يُرسل معه بني إسرائيل.`,refs:[`7:105`]},{kind:`quran`,text:`وصفهم حاشرو فرعون بأنهم ﴿لَشِرْذِمَةٌ قَلِيلُونَ﴾.`,refs:[`26:54`]},{kind:`artistic`,text:`لم يُوصف عددهم ولا ملابسهم ولا دوابّهم ولا أمتعتهم. ولا يُصوَّر أي فرد — ولا أي نبي.`}],refs:[`7:105`,`26:52-54`]},pursuers:{title:`جنود فرعون`,summary:`القوات المطاردة، معروضة بلا ملامح وبلا سلاح، وهي تثير الغبار.`,role:`يطاردون بني إسرائيل ويغشاهم البحر.`,statements:[{kind:`quran`,text:`أرسل فرعون في المدائن حاشرين ليجمعوا جنوده.`,refs:[`26:53-56`]},{kind:`quran`,text:`أتبعهم فرعون وجنوده بغيًا وعدوًا.`,refs:[`10:90`]},{kind:`quran`,text:`غشيهم البحر.`,refs:[`20:78`,`26:66`]},{kind:`artistic`,text:`عددهم ومراكبهم وعتادهم وتشكيلهم فنية؛ فالقرآن لا يذكر شيئًا من هذه التفاصيل. ولا يُعرض غرقهم عرضًا صريحًا.`}],refs:[`26:53-56`,`10:90`,`20:78`]},sunrise:{title:`الشروق`,summary:`الشمس تشرق فوق الجانب الآخر من البحر.`,role:`يحدد وقت الفصول التي ينفلق فيها البحر.`,statements:[{kind:`quran`,text:`لحق المطاردون بهم عند الشروق.`,refs:[`26:60`]},{kind:`quran`,text:`كان الخروج ليلًا.`,refs:[`20:77`,`26:52`,`44:23`]},{kind:`artistic`,text:`اتجاه الشروق بالنسبة إلى العبور، وألوان السماء، اختيارات فنية.`}],refs:[`26:60`,`26:52`]}},viewpoints:{camp:`المخيم`,shoreline:`شاطئ الخروج`,overlook:`التلّ المطلّ على البحر`,passage:`داخل الممر`,farShore:`الشاطئ الآخر`,farOverlook:`التلّ على الشاطئ الآخر`},classifications:{quran:{label:`نص قرآني`,description:`ورد في القرآن — انظر الإحالة إلى الآيات.`},interpretation:{label:`تفسير`,description:`استنتاج أو رأي للمفسرين؛ لم يرد صريحًا.`},artistic:{label:`إعادة بناء فنية`,description:`صُنع لهذه التجربة؛ وليس حقيقة ثابتة.`}}},lt={code:`ckb`,name:`کوردی`,dir:`rtl`,digits:`arab`,translationId:`ckb.hevi`,ui:{"app.title":`پەڕینەوە لە دەریا`,"app.viewport":`دیمەنی سێڕەهەندیی شوێنەکە`,"app.subtitle":`تێڕامانێکی کارلێکەر لە گێڕانەوەی قورئان دەربارەی مووسا و لەتبوونی دەریا`,"loading.title":`دیمەنەکە ئامادە دەکرێت`,"loading.terrain":`زەوی و بنی دەریا شێوە دەگرن…`,"loading.water":`دەریاکە پڕ دەکرێت…`,"loading.people":`ڕێبوارەکان کۆ دەکرێنەوە…`,"loading.effects":`پرژەی ئاو و تەم بەرز دەبنەوە…`,"loading.ready":`ئامادەیە`,"intro.lead":`بە نێو سروشتێکی کۆندا بگەڕێ، سەیری لەتبوونی دەریا بکە، لە نێوان دیوارەکانی ئاودا بپەڕەوە و شوێن گێڕانەوەی قورئان بکەوە دەربارەی ڕزگاربوونی نەوەکانی ئیسرائیل لەدەست فیرعەون.`,"intro.noticeTitle":`پێش ئەوەی دەست پێ بکەیت`,"intro.notice1":`ئایەتەکان بە دەقی عەرەبیی قورئان و بە وەرگێڕانی کوردیی هێڤی و ئاماژەی سەرچاوەوە پیشان دەدرێن. هەموو شتەکانی دیکە — سروشتەکە، خەڵکەکە، شێوە و قەبارەی ئاوەکە — بونیادنانەوەی هونەرین و بەو شێوەیە ناونراون.`,"intro.notice2":`هەواڵدەران وێنا ناکرێن. خەڵکەکە بێ ڕوخسار پیشان دەدرێن و هیچ کەسێکیان جیا ناکرێتەوە.`,"intro.notice3":`شوێنی وردی پەڕینەوەکە نەزانراوە؛ ئەم ئەزموونە بانگەشەی پیشاندانی ناکات.`,"intro.guided":`دەستپێکردنی گەشتی ڕێنموونیکراو`,"intro.guidedHint":`١٠ بەشی کورت بە گێڕانەوە و ئایەتەوە`,"intro.free":`گەڕانی ئازاد`,"intro.freeHint":`بە هەر شوێنێکدا بگەڕێ؛ هەر کاتێک ئامادە بوویت دەریاکە لەت بکە`,"intro.sound":`دەنگ لەگەڵ دەستپێکردندا دەست پێ دەکات. گوێگر (هێدفۆن) پێشنیار دەکرێت.`,"intro.quality":`گرافیک: {level}`,"common.close":`داخستن`,"common.back":`گەڕانەوە`,"common.on":`هەڵکراو`,"common.off":`کوژاوە`,"common.returnToWebsite":`گەڕانەوە بۆ ماڵپەڕەکە`,"hud.menu":`لیست`,"hud.verses":`ئایەتەکان`,"hud.chapters":`بەشەکان`,"hud.places":`شوێنەکان`,"hud.settings":`ڕێکخستنەکان`,"hud.help":`یارمەتی`,"hud.mute":`بێدەنگکردن`,"hud.unmute":`هەڵکردنی دەنگ`,"hud.guidedMode":`گەشتی ڕێنموونیکراو`,"hud.freeMode":`گەڕانی ئازاد`,"hud.chapterOf":`بەشی {n} لە {total}`,"guided.timeline":`هێڵی کاتی گەشتەکە`,"guided.previous":`بەشی پێشوو`,"guided.pause":`وەستاندن`,"guided.resume":`بەردەوامبوون`,"guided.replay":`دووبارەکردنەوەی بەش`,"guided.next":`بەشی دواتر`,"guided.exploreHere":`لێرەوە بگەڕێ`,"guided.exit":`دەرچوون لە گەشتی ڕێنموونیکراو`,"guided.autoNext":`بەشی دواتر دوای {s} چرکە`,"guided.continue":`بەردەوامبوون`,"guided.paused":`وەستێنراوە`,"guided.speed":`خێرایی لێدان`,"guided.narrator":`گێڕەرەوە`,"guided.references":`سەرچاوەکان`,"guided.hideText":`شاردنەوەی دەقی گێڕانەوە`,"guided.showText":`پیشاندانی دەقی گێڕانەوە`,"free.viewpoints":`دیمەنگاکان`,"free.partSea":`لەتکردنی دەریا`,"free.parting":`دەریاکە لەت دەبێت…`,"free.calmSea":`ئارامکردنەوەی دەریا`,"free.replayOpening":`دووبارەکردنەوەی لەتبوونەکە`,"free.settling":`دەریاکە ئارام دەبێتەوە…`,"free.startGuided":`گەشتی ڕێنموونیکراو`,"free.passageClosed":`تەنیا کاتێک دەریاکە لەت بووە دەتوانیت بچیتە نێو ڕێڕەوەکەوە. سەرەتا ”لەتکردنی دەریا“ هەڵبژێرە.`,"free.inspect":`سەیرکردن: {name}`,"keyverse.translation":`وەرگێڕان: وەرگێڕانی هێڤی`,"info.role":`لەم ئەزموونەدا`,"info.sources":`ئەوەی سەرچاوەکان دەیڵێن و ئەوەی بونیاد نراوەتەوە`,"info.openVerses":`خوێندنەوەی ئایەتەکان`,"info.legend":`دەستەواژەکان چۆن ناو دەنرێن`,"verses.title":`ئایەتەکان`,"verses.passagesTitle":`دەقە قورئانییەکان`,"verses.arabicSource":`عەرەبی: دەقی قورئانی تەنزیل (عوسمانی)، وەک خۆی — CC BY 3.0، سەرچاوە:`,"verses.translationSource":`کوردی: وەرگێڕانی هێڤی، ئەلەند کاوە عەلی ئەحمەد — بە ڕەزامەندیی وەرگێڕ بەکارهاتووە. وەرگێڕان واتا دەگەیەنێت و ناتوانێت جێگەی دەقی عەرەبی بگرێتەوە.`,"verses.allPassages":`هەموو دەقەکان`,"verses.ayah":`ئایەتی {key}`,"verses.tafsirLabel":`ڕاڤە:`,"pause.title":`وەستێنراوە`,"pause.resume":`بەردەوامبوون`,"pause.restart":`دەستپێکردنەوەی ئەزموونەکە`,"pause.startGuided":`دەستپێکردنی گەشتی ڕێنموونیکراو`,"pause.exitGuided":`دەرچوون لە گەشتی ڕێنموونیکراو و گەڕانی ئازاد`,"pause.about":`دەربارە و سەرچاوەکان`,"chapters.title":`بەشەکان`,"chapters.current":`بەشی ئێستا`,"places.title":`شوێن و شتەکان`,"places.hint":`شوێنێک هەڵبژێرە بۆ خوێندنەوە دەربارەی. لە دیمەنی سێڕەهەندیدا دەتوانیت کرتە لە نیشانە درەوشاوەکان و زۆربەی شتەکان بکەیت یان لێیان بدەیت.`,"settings.title":`ڕێکخستنەکان`,"settings.graphics":`گرافیک`,"settings.quality":`کوالیتی`,"settings.quality.auto":`خۆکار ({level})`,"settings.quality.low":`نزم`,"settings.quality.medium":`مامناوەند`,"settings.quality.high":`بەرز`,"settings.resolution":`ڕوونی`,"settings.adaptive":`کەمکردنەوەی خۆکاری ڕوونی کاتێک خاو دەبێت`,"settings.shadows":`سێبەرەکان`,"settings.sound":`دەنگ`,"settings.master":`دەنگی گشتی`,"settings.ambience":`دەوروبەر`,"settings.effects":`کاریگەرییەکان`,"settings.muted":`بێدەنگکردنی هەموو دەنگەکان`,"settings.accessibility":`دەستگەیشتن و خوێندنەوە`,"settings.reducedMotion":`کەمکردنەوەی جووڵە (کامێرای نەرمتر، کاریگەریی کەمتر)`,"settings.largeText":`دەقی گەورەتر`,"settings.showArabic":`پیشاندانی دەقی عەرەبی لەگەڵ ئایەتە سەرەکییەکان`,"settings.narrationVoice":`خوێندنەوەی گێڕانەوە بە دەنگ (دەنگی ئامێرەکە؛ تەنیا گێڕەرەوە)`,"settings.autoAdvance":`چوونی خۆکار بۆ بەشی دواتر`,"settings.controls":`کۆنترۆڵەکان`,"settings.language":`زمان`,"settings.languageNote":`گۆڕینی زمان پەڕەکە دووبارە بار دەکاتەوە و ئەزموونەکە لە سەرەتاوە دەست پێ دەکاتەوە.`,"help.title":`کۆنترۆڵ و یارمەتی`,"help.desktop":`تەختەکلیل و ماوس`,"help.desktop.inspect":`کرتە لە نیشانەیەک یان شتێک بکە — یان E / Enter دابگرە — بۆ خوێندنەوە دەربارەی`,"help.touch":`شاشەی دەستلێدان`,"help.touch.inspect":`لە نیشانەیەک یان شتێک بدە — خوێندنەوە دەربارەی`,"help.keys":`کورتەڕێکان`,"help.keys.list":`P — لیست • Space — وەستاندنی گێڕانەوە • N / B — بەشی دواتر / پێشوو • R — دووبارەکردنەوەی بەش • V — ئایەتەکان • C — بەشەکان • ← / → — پێنج چرکە بۆ پێشەوە / دواوە • M — بێدەنگکردن • H — یارمەتی`,"help.guided":`لە گەشتی ڕێنموونیکراودا کامێرا بۆت ئاراستە دەکرێت. دەتوانیت هەر بەشێک بوەستێنیت، دووبارەی بکەیتەوە یان تێیپەڕێنیت، یان ”لێرەوە بگەڕێ“ هەڵبژێریت بۆ ئەوەی لەو ساتەدا بە ئازادی بڕۆیت.`,"help.respect":`لەبەر ڕێزگرتن، هەواڵدەران وێنا ناکرێن و نوقمبوونی سەربازەکانی فیرعەون بە شێوەیەکی دڵتەزێن پیشان نادرێت. ئەزموونەکە تەنیا دەنگی سروشتی بەکار دەهێنێت.`,"about.title":`دەربارە و سەرچاوەکان`,"about.approach":`ڕێباز`,"about.approachText":`قورئان سەرچاوەی سەرەکییە. هەر دەستەواژەیەک لەم ئەزموونەدا وەک دەقی قورئان (بە ئاماژەی ئایەتەوە)، ڕاڤە، یان بونیادنانەوەی هونەری ناونراوە. گێڕانەوەکە بە وشەی سادە پوختەی ئایەتەکان دەڵێت و هەمیشە ئاماژەیان پێ دەدات؛ وەرگێڕان نییە.`,"about.sources":`سەرچاوەکان`,"about.reconstruction":`چی بونیاد نراوەتەوە`,"about.reconstructionText":`شوێنی پەڕینەوەکە، سروشتەکە، ئۆردووگاکە، شارەکە، شێوە و ژمارەی خەڵکەکە، پانیی ڕێگاکە، بەرزی و ڕەفتاری ئاوەکە، ڕەنگەکانی ئاسمان و هەموو دەنگەکان هەڵبژاردنی هونەرین. قورئان ناوی دەریا دەهێنێت (”البحر“، ”اليم“) بەڵام ئەم دەقانە دیاری ناکەن کە کام دەریا بووە.`,"about.respect":`ڕێزگرتن`,"about.respectText":`هەواڵدەران وێنا ناکرێن، هیچ گفتوگۆیەک بۆ هیچ کەسێک دانەهێنراوە و هیچ مۆسیقا یان دەنگی ئەکتەرێک نییە. دەنگێکی ئارەزوومەندانەی ئامێرەکە دەتوانێت دەقی گێڕەرەوە بە دەنگ بخوێنێتەوە.`,"about.assets":`نەرمەکاڵا و کەرەستەکان`,"about.assetsText":`هەموو مۆدێلە سێڕەهەندییەکان، ڕووکار و دەنگەکان بۆ ئەم پڕۆژەیە بە کۆد دروست کراون. بە three.js (مۆڵەتی MIT) دروستکراوە. فۆنتی عەرەبی: Amiri Quran؛ فۆنتی کوردی و عەرەبی: Vazirmatn (هەردووکیان SIL Open Font License 1.1).`,"about.privacy":`تایبەتمەندی`,"about.privacyText":`هیچ هەژمار، شوێنکەوتن یان شیکاری نییە. ڕێکخستنەکان تەنیا لەم وێبگەڕەدا هەڵدەگیرێن، ئەگەر هەڵگرتن بەردەست بێت.`,"complete.title":`پەڕینەوەکە`,"complete.text":`شوێن گێڕانەوەکە کەوتیت لە کۆشکی فیرعەونەوە تا کەناری ئەوبەر. قورئان وەک نیشانەیەک بۆ ئەوانەی بیر دەکەنەوە پیشانی دەدات (الشعراء: ٦٧).`,"complete.review":`پێداچوونەوە بە دەقە قورئانییەکاندا`,"complete.replayOpening":`دووبارە سەیرکردنی لەتبوونی دەریا`,"complete.restart":`دەستپێکردنەوەی ئەزموونەکە`,"complete.free":`گەڕانەوە بۆ گەڕانی ئازاد`,"error.webglTitle":`ئەم ئامێرە ناتوانێت دیمەنی سێڕەهەندی پیشان بدات`,"error.webglText":`ئەزموونەکە پێویستی بە WebGL 2 هەیە، کە لێرەدا بەردەست نییە یان ناچالاک کراوە. تکایە وەشانێکی نوێی Safari، Chrome، Edge یان Firefox تاقی بکەرەوە، یان خێراکردنی ڕەقەکاڵا (hardware acceleration) هەڵبکە.`,"error.contextLostTitle":`گرافیکەکە پچڕا`,"error.contextLostText":`ئامێرەکە گرافیکی سێڕەهەندیی وەستاند (ئەمە ڕوو دەدات کاتێک بیرگە کەمە). پەڕەکە دووبارە بار بکەرەوە بۆ بەردەوامبوون.`,"error.genericTitle":`هەڵەیەک ڕووی دا`,"error.genericText":`ئەزموونەکە نەیتوانی بەردەوام بێت. دووبارە بارکردنەوەی پەڕەکە زۆرجار یارمەتیدەرە.`,"error.reload":`دووبارە بارکردنەوە`,"toast.muted":`دەنگ کوژایەوە`,"toast.unmuted":`دەنگ هەڵکرا`,"toast.qualityLowered":`ڕوونی کەم کرایەوە بۆ ئەوەی جووڵە نەرم بمێنێتەوە`,"toast.moved":`گوازرایتەوە بۆ زەوییەکی سەلامەت`},chapters:{"moses-and-pharaoh":{title:`مووسا و فیرعەون`,subtitle:`پەیامێک بۆ فیرعەون و چاوپڕکەرانی`,narration:[`قورئان دەگێڕێتەوە کە مووسا لەگەڵ براکەی هاروون بە نیشانە ئاشکراکانەوە بۆ لای فیرعەون و چاوپڕکەرانی نێردران (الأعراف: ١٠٣؛ يونس: ٧٥).`,`مووسا ڕایگەیاند کە پەیامبەرێکە لە پەروەردگاری جیهانیانەوە و داوای کرد ڕێ بە نەوەکانی ئیسرائیل بدرێت لەگەڵیدا بڕۆن (الأعراف: ١٠٤–١٠٥؛ الدخان: ١٧–١٨).`,`فیرعەون و چاوپڕکەرانی پەیامەکەیان ڕەت کردەوە، بە تەنیا جادوو ناویان برد و خۆیان بەگەورە زانی (يونس: ٧٥–٧٨).`,`ناوی میسڕ لە قورئاندا هاتووە (يونس: ٨٧)، بەڵام شارەکانی وەسف نەکراون. ئەو شار و کۆشکەی لێرەدا دەبینرێن بونیادنانەوەیەکی هونەرین.`]},"the-signs":{title:`نیشانەکان`,subtitle:`ئەو نیشانانەی بە فیرعەون و قەومەکەی پیشان دران`,narration:[`مووسا لەبەردەم فیرعەوندا نیشانەی پیشان دا، لەوانە گۆچانەکەی و دەستی (الأعراف: ١٠٧–١٠٨). لێرەدا وێنا ناکرێن.`,`فیرعەون جادووبازانی شارەزای کۆ کردەوە. کاتێک فێڵەکەیان پووچەڵ بووەوە، کەوتنە سووجدە و ئیمانیان بە پەروەردگاری مووسا و هاروون هێنا (الأعراف: ١١٣–١٢٢؛ يونس: ٧٩–٨٢).`,`پاشان قەومی فیرعەون بە سەختی و بە زنجیرەیەک نیشانەی ئاشکرا تاقی کرانەوە: تۆفان، کوللە، ئەسپێ، بۆق و خوێن (الأعراف: ١٣٠؛ الأعراف: ١٣٣).`,`هەر جارێک ناڕەحەتییەکە لەسەریان لادەبرا، بەڵێنەکەیان دەشکاند کە نەوەکانی ئیسرائیل ڕەوانە بکەن (الأعراف: ١٣٤–١٣٥).`,`ئەو زریان، پۆلە مێروو و ڕووبارە سوورەی لێرەدا پیشان دەدرێن تەنیا ئاماژە بەو نیشانانە دەکەن؛ چۆنیەتیی دەرکەوتنیان وەسف نەکراوە، بۆیە ئەمە بونیادنانەوەیەکی هونەرییە.`]},"the-departure":{title:`ڕۆیشتن`,subtitle:`ڕۆیشتن بە شەو`,narration:[`سرووش بۆ مووسا نێردرا کە بە شەو لەگەڵ بەندەکانی خودادا بکەوێتە ڕێ و پێی گوترا کە شوێنیان دەکەون (الشعراء: ٥٢؛ طه: ٧٧؛ الدخان: ٢٣).`,`ڕۆیشتن بە شەو لە قورئاندا هاتووە. ئەو ئۆردووگا و چادر و چرایانەی دەیانبینیت بونیادنانەوەیەکی هونەرین.`,`ڕیزەکە بەرەو خوار بەرەو دەریا دەڕوات. دەتوانیت لێرەدا بوەستیت و بە نێو ئۆردووگاکەدا بگەڕێیت، پاشان بەردەوام بیت.`]},"approaching-the-sea":{title:`نزیکبوونەوە لە دەریا`,subtitle:`فیرعەون سەربازەکانی کۆ دەکاتەوە`,narration:[`فیرعەون حەشرکەرانی بۆ شارەکان نارد بۆ کۆکردنەوەی سەربازەکانی و نەوەکانی ئیسرائیلی بە دەستەیەکی کەم ناو برد (الشعراء: ٥٣–٥٦).`,`قورئان دەڵێت کە شوێنکەوتووان لە کاتی خۆرهەڵهاتندا پێیان گەیشتن (الشعراء: ٦٠).`,`ئەم دەقانە ناوی دەریاکە نابەن. زۆرجار بە دەریای سوور یان یەکێک لە کەنداوەکانی دەستنیشان دەکرێت، بەڵام شوێنی وردی پەڕینەوەکە نەزانراوە.`]},"the-sea-opens":{title:`دەریا لەت دەبێت`,subtitle:`بە گۆچانەکەت بە دەریاکەدا بکێشە`,narration:[`کاتێک هەردوو کۆمەڵەکە یەکتریان بینی، هاودەمانی مووسا گوتیان کە بێگومان پێیان دەگەن (الشعراء: ٦١).`,`مووسا وەڵامی دایەوە کە پەروەردگاری لەگەڵیدایە و ڕاستەڕێی دەکات (الشعراء: ٦٢).`,`پاشان سرووش بۆ مووسا نێردرا کە بە گۆچانەکەی بە دەریاکەدا بکێشێت، ئیدی لەت بوو و «هەر لایەک وەک شاکێوێکی مەزن بوو» (الشعراء: ٦٣).`,`قورئان وەسفی ناکات کە لەتبوونەکە چۆن دەرکەوت: بەرزی، شێوە و خێراییەکەی لێرەدا بونیادنانەوەیەکی هونەرییە.`]},"entering-the-passage":{title:`چوونە نێو ڕێڕەوەکەوە`,subtitle:`ڕێگەیەکی وشک بە نێو دەریادا`,narration:[`ڕێگەیەکی وشک بە نێو دەریادا بۆیان لێ درا (طه: ٧٧).`,`پێیان گوترا کە نە لە پێگەیشتن بترسن و نە ترسیان هەبێت (طه: ٧٧).`,`پانیی ڕێگاکە هەڵبژاردنێکی هونەرییە؛ قووڵیی بنی دەریاکە شوێن کەنداوی سوێس دەکەوێت، کە یەکێکە لە دەستنیشانکردنە نەریتییەکانی دەریاکە.`]},"the-crossing":{title:`پەڕینەوەکە`,subtitle:`لە نێوان دیوارەکانی ئاودا`,narration:[`قورئان دەڵێت کە خودا نەوەکانی ئیسرائیلی لە دەریاکەدا پەڕاندەوە (يونس: ٩٠؛ البقرة: ٥٠).`,`مووسا و هەموو ئەوانەی لەگەڵیدا بوون ڕزگار کران (الشعراء: ٦٥).`,`هەر کاتێک بتەوێت دەتوانیت گەشتە ڕێنموونیکراوەکە جێ بهێڵیت و خۆت لە نێوان دیوارەکانی ئاودا بڕۆیت.`]},"the-pursuit":{title:`شوێنکەوتنی فیرعەون`,subtitle:`شوێنیان کەوتن بۆ نێو دەریا`,narration:[`فیرعەون و سەربازەکانی بە سنوورشکاندن و دوژمنایەتییەوە شوێنیان کەوتن (يونس: ٩٠).`,`ئەوانی دیکە بۆ ئەو شوێنە نزیک کرانەوە (الشعراء: ٦٤).`,`فیرعەون قەومەکەی گومڕا کرد و ڕاستەڕێی نەکردن (طه: ٧٩).`,`ژمارە، سواری و چەکەکانیان لە قورئاندا وەسف نەکراون؛ ئەوەی لێرەدا دەبینرێت بونیادنانەوەیەکی هونەرییە.`]},"the-waters-close":{title:`ئاوەکان یەک دەگرنەوە`,subtitle:`دەریا شوێنکەوتووان دادەپۆشێت`,narration:[`پاشان ئەوانی دیکە نوقم کران و دەریا دایپۆشین (الشعراء: ٦٦؛ طه: ٧٨).`,`کاتێک نوقمبوون گەیشتە فیرعەون، ڕایگەیاند کە ئیمانی بەو زاتە هێناوە کە نەوەکانی ئیسرائیل ئیمانیان پێی هێناوە (يونس: ٩٠).`,`قورئان تۆمار دەکات کە وەڵامی ئەم ڕاگەیاندنە درەنگە بە بیرخستنەوەی سەرپێچی و تێکدانی پێشووی درایەوە (يونس: ٩١).`,`لاشەکەی دەپارێزرا تا ببێتە نیشانەیەک بۆ ئەوانەی لە دوای ئەوەوە دێن (يونس: ٩٢).`,`لێرەدا کەس لە کاتی نوقمبووندا پیشان نادرێت: تەنیا ئاوەکان بەسەر ڕێڕەوەکەدا یەک دەگرنەوە.`]},conclusion:{title:`دوای پەڕینەوەکە`,subtitle:`نیشانەیەک بۆ ئەوانەی بیر دەکەنەوە`,narration:[`بە مووسا گوترابوو کە دەریاکە «بەڕاوەستاوییەوە» بەجێ بهێڵێت (الدخان: ٢٤). ڕاڤەکاران جیاوازن لەوەی ئایا واتاکەی ئارامە، یان هێشتا لەتبووە.`,`نەوەکانی ئیسرائیل کرانە میراتگری ئەو زەوییانەی خودا بەرەکەتی تێدا ڕشتبوو و وتە جوانەکەی ئەو بەهۆی خۆڕاگرییانەوە بەتەواوەتی هاتە دی (الأعراف: ١٣٧).`,`قورئان ئەم ڕووداوە وەک نیشانەیەک پیشان دەدات، کەچی زۆربەیان ئاساییشبەخش نەبوون؛ پەروەردگاریشت زۆر شکۆمەند و زۆر میهربەخشە (الشعراء: ٦٧–٦٨).`,`کاتی خۆت بگرە بۆ ئاوڕدانەوە لە دەریاکە، بە ئازادی بگەڕێ، یان پێداچوونەوە بە دەقەکاندا بکە.`]}},hotspots:{strikePoint:{title:`لێدانی دەریا`,summary:`ئەو شوێنەی سەر کەنار کە ئەم ئەزموونە تێیدا ئەو ساتە دەنوێنێت کە سرووش بۆ مووسا نێردرا بە گۆچانەکەی بە دەریاکەدا بکێشێت.`,role:`ئەو شوێنە دیاری دەکات کە دەریا لە زنجیرە ڕێنموونیکراوەکەدا (بەشی ٥) دەست بە لەتبوون دەکات.`,statements:[{kind:`quran`,text:`سرووش بۆ مووسا نێردرا کە بە گۆچانەکەی بە دەریاکەدا بکێشێت، ئیدی لەت بوو.`,refs:[`26:63`]},{kind:`quran`,text:`ڕێگەیەکی وشک بە نێو دەریادا بۆیان لێ درا.`,refs:[`20:77`]},{kind:`artistic`,text:`مووسا وێنا ناکرێت. ئەو ساتە تەنیا بە لەرەیەکی نەرمی ڕووناکی و شەپۆلێکی بچووک لەسەر ئاوەکە پیشان دەدرێت. شوێنە وردەکەی نەزانراوە.`}],refs:[`26:63`,`20:77`]},shoreline:{title:`کەناری دەرچوون`,summary:`کەنارێکی لماوی کە کۆمەڵە ڕێبوارەکە پێش پەڕینەوە تێیدا کۆ دەبنەوە.`,role:`خاڵی دەستپێکی پەڕینەوەکە و دیمەنگایەک بەرەو درێژایی ڕێڕەوەکە.`,statements:[{kind:`quran`,text:`شوێنکەوتووان لە کاتی خۆرهەڵهاتندا پێیان گەیشتن.`,refs:[`26:60`]},{kind:`quran`,text:`کاتێک هەردوو کۆمەڵەکە یەکتریان بینی، هاودەمانی مووسا ترسان کە پێیان بگەن.`,refs:[`26:61`]},{kind:`interpretation`,text:`شوێنی پەڕینەوەکە نەزانراوە. ئەو شوێنانەی پێشنیار کراون بریتین لە کەنداوی سوێس، کەنداوی عەقەبە و ئەو دەریاچانەی نزیک تەنگەی سوێسن؛ هیچیان دڵنیا نییە.`},{kind:`artistic`,text:`ئەو کەنار و گردۆڵکەی لم و گردانەی لێرەدا پیشان دەدرێن بونیادنانەوەن، نەک شوێنێکی ناسراو.`}],refs:[`26:60-62`]},sea:{title:`دەریاکە`,summary:`ڕووبەرێکی فراوانی ئاو کە کەناری دەرچوون لە کەناری ئەوبەر جیا دەکاتەوە.`,role:`ئەو دەریایەی لە زنجیرە سەرەکییەکەدا لەت دەبێت.`,statements:[{kind:`quran`,text:`قورئان پێی دەڵێت ”البحر“ (دەریا)؛ هەروەها ”اليم“یشی پێ گوتراوە.`,refs:[`2:50`,`7:136`,`20:78`]},{kind:`interpretation`,text:`ئەم دەقانە ناوی ئەو ئاوە نابەن. زۆرجار بە دەریای سوور یان یەکێک لە کەنداوەکانی دەستنیشان دەکرێت، بەڵام ئەم دەستنیشانکردنە دڵنیا نییە.`},{kind:`interpretation`,text:`قووڵیی دەریاکە لێرەدا شوێن ژمارە بڵاوکراوەکانی کەنداوی سوێس دەکەوێت، کە دەستنیشانکردنی نەریتییە: بە تێکڕا نزیکەی ٤٠ م و لە قووڵترین شوێندا نزیکەی ٧٠ م. ئەمە یەکێکە لە چەند بۆچوونێک؛ قورئان ناوی دەریاکە نابات.`},{kind:`artistic`,text:`پانییەکەی (لێرەدا نزیکەی ٣ کم؛ کەنداوە ڕاستەقینەکە ١٩–٣٢ کم پانە)، ڕەنگ و شەپۆلەکانی هەڵبژاردنی هونەرین.`}],refs:[`2:50`,`7:136`,`20:77-78`]},opening:{title:`کرانەوەی دەریا`,summary:`ئەو درزەی دەریاکە تێیدا بوو بە دوو بەش و ڕێڕەوێکی لە نێوانیاندا بەجێ هێشت.`,role:`دەروازەی ڕێڕەوەکە.`,statements:[{kind:`quran`,text:`دەریاکە لەت بوو و «هەر لایەک وەک شاکێوێکی مەزن بوو».`,refs:[`26:63`]},{kind:`quran`,text:`خودا دەریاکەی بۆ نەوەکانی ئیسرائیل جیا کردەوە و ڕزگاری کردن.`,refs:[`2:50`]},{kind:`artistic`,text:`خێرایی لەتبوونەکە، پرژەی ئاو، با و دەنگەکە هونەرین؛ قورئان پرۆسە فیزیکییەکە وەسف ناکات.`}],refs:[`26:63`,`2:50`]},waterWalls:{title:`دیوارەکانی ئاو`,summary:`بارستەی بەرزی ئاو کە لە هەردوو لای ڕێڕەوەکەوە ڕاوەستاون.`,role:`چوارچێوەی ڕێڕەوەکە پێک دەهێنن. دەتوانیت بە تەنیشتیاندا بڕۆیت، بەڵام ناتوانیت بچیتە نێویانەوە.`,statements:[{kind:`quran`,text:`هەر لایەک «وەک شاکێوێکی مەزن بوو» (”كالطود العظيم“).`,refs:[`26:63`]},{kind:`interpretation`,text:`بە گشتی وا تێگەیشتراوە کە ئاوە لەتبووەکە وەک چیا لە هەردوو لای ڕێگاکەوە بەرز ڕاوەستابوو.`},{kind:`artistic`,text:`بەرزییان (لێرەدا نزیکەی ٩٥ م)، شێوە، ڕەنگ، کەف و جووڵەیان بونیادنانەوەی هونەرین.`}],refs:[`26:63`]},crossingPath:{title:`ڕێگا وشکەکە`,summary:`بنی دەرکەوتووی دەریاکە کە کۆمەڵەکە بەسەریدا دەپەڕنەوە.`,role:`ئەو ڕێگایەی دەتوانیت بەسەریدا بڕۆیت لە نێوان دیوارەکانی ئاودا.`,statements:[{kind:`quran`,text:`بە مووسا گوترا: «ڕێگەیەکی وشکیان لە دەریادا بۆ لێ بدە» (”يبسا“)، بێ ترس لە پێگەیشتن.`,refs:[`20:77`]},{kind:`artistic`,text:`پانییەکەی (نزیکەی ٧٠ م)، ڕووە لماوییەکە و چەمانەوە نەرمەکەی ڕێگاکە هەڵبژاردنی هونەرین.`},{kind:`interpretation`,text:`ڕێگاکە شوێن بنی دەریا دەکەوێت و لە ناوەڕاستدا بە نەرمی تا نزیکەی ٧٠ م ژێر ئاستی دەریا نزم دەبێتەوە، وەک لە کەنداوی سوێسدا (یەکێک لە دەستنیشانکردنە نەریتییەکانی دەریاکە، نەک شتێکی دڵنیا).`}],refs:[`20:77`]},farShore:{title:`کەناری ئەوبەر`,summary:`ئەو کەنارەی لە کۆتایی پەڕینەوەکەدا پێی دەگەن.`,role:`ئەو شوێنەی کۆمەڵەکە دوای پەڕینەوە تێیدا کۆ دەبنەوە و شوێنێک بۆ ئاوڕدانەوە لە دەریاکە.`,statements:[{kind:`quran`,text:`خودا نەوەکانی ئیسرائیلی لە دەریاکەدا پەڕاندەوە.`,refs:[`10:90`]},{kind:`quran`,text:`مووسا و هەموو ئەوانەی لەگەڵیدا بوون ڕزگار کران.`,refs:[`26:65`]},{kind:`artistic`,text:`سروشتی کەناری ئەوبەر بونیادنانەوەیە؛ شوێنەکەی نەزانراوە.`}],refs:[`10:90`,`26:65`]},encampment:{title:`ئۆردووگاکە`,summary:`چادر و کەلوپەلی کۆمەڵێکی ڕێبوار کە خۆیان بۆ ڕۆیشتن ئامادە دەکەن.`,role:`خاڵی دەستپێکی ڕۆیشتنەکە (بەشی ٣).`,statements:[{kind:`quran`,text:`بە مووسا گوترا کە بە شەو لەگەڵ بەندەکانی خودادا بڕوات.`,refs:[`20:77`,`26:52`,`44:23`]},{kind:`quran`,text:`بە مووسا و هاروون گوترا کە لە میسڕدا ماڵ بۆ قەومەکەیان دابین بکەن و بیانکەنە نوێژگە.`,refs:[`10:87`]},{kind:`artistic`,text:`قورئان وەسفی ئۆردووگایەک ناکات پێش پەڕینەوە. چادرەکان، کەلوپەل، ئاگر و جلوبەرگەکان بونیادنانەوەن.`}],refs:[`20:77`,`26:52`,`44:23`,`10:87`]},distantLandscape:{title:`سروشتی دوور`,summary:`چیا و بیابان لە پشت کەناری ئەوبەرەوە.`,role:`هەستی قەبارە و دووری دەبەخشێت.`,statements:[{kind:`quran`,text:`ئەو قەومەی لاواز دەکران کرانە میراتگری ڕۆژهەڵاتەکان و ڕۆژئاواکانی ئەو زەوییەی خودا بەرەکەتی تێدا ڕشتبوو.`,refs:[`7:137`]},{kind:`artistic`,text:`چیا و بیابانەکان بونیادنانەوەی گشتین و شوێنێکی ناسراو نانوێنن.`}],refs:[`7:137`]},city:{title:`شاری فیرعەون (بونیادنانەوە)`,summary:`بینای گەورە لە کەناری ڕووبارێکدا، کە بنکەی دەسەڵاتی فیرعەون دەنوێنن.`,role:`پاشبنەمای دوو بەشی یەکەم.`,statements:[{kind:`quran`,text:`مووسا و هاروون بۆ لای فیرعەون و چاوپڕکەرانی نێردران.`,refs:[`7:103`,`10:75`]},{kind:`quran`,text:`ناوی میسڕ لە قورئاندا هاتووە.`,refs:[`10:87`]},{kind:`quran`,text:`خودا ئەوەی فیرعەون و قەومەکەی دروستیان دەکرد و ئەوەی بنیاتیان دەنا وێران کرد.`,refs:[`7:137`]},{kind:`artistic`,text:`تەلارسازییەکە بونیادنانەوەیەکی گشتییە؛ قورئان وەسفی شارەکە ناکات.`}],refs:[`7:103`,`10:75`,`10:87`,`7:137`]},israelites:{title:`نەوەکانی ئیسرائیل`,summary:`کۆمەڵە ڕێبوارەکە، کە بێ ڕوخسار پیشان دەدرێن و هیچ کەسێکیان جیا ناکرێتەوە.`,role:`ئەوانەی مووسا بە شەو دەری هێنان و بە نێو دەریادا بردنی.`,statements:[{kind:`quran`,text:`مووسا داوای لە فیرعەون کرد کە نەوەکانی ئیسرائیل لەگەڵیدا بنێرێت.`,refs:[`7:105`]},{kind:`quran`,text:`حەشرکەرانی فیرعەون وەسفیان کردن کە «کەسانێکی دابڕدابڕی زۆر کەمن».`,refs:[`26:54`]},{kind:`artistic`,text:`ژمارە، جلوبەرگ، ئاژەڵ و کەلوپەلەکانیان وەسف نەکراون. هیچ تاکێک و هیچ هەواڵدەرێک وێنا ناکرێت.`}],refs:[`7:105`,`26:52-54`]},pursuers:{title:`سەربازەکانی فیرعەون`,summary:`هێزە شوێنکەوتووەکان، کە بێ ڕوخسار و بێ چەک پیشان دەدرێن و تەپوتۆز هەڵدەستێنن.`,role:`شوێن نەوەکانی ئیسرائیل دەکەون و دەریا دایاندەپۆشێت.`,statements:[{kind:`quran`,text:`فیرعەون حەشرکەرانی بۆ شارەکان نارد بۆ کۆکردنەوەی سەربازەکانی.`,refs:[`26:53-56`]},{kind:`quran`,text:`فیرعەون و سەربازەکانی بە سنوورشکاندن و دوژمنایەتییەوە شوێنیان کەوتن.`,refs:[`10:90`]},{kind:`quran`,text:`دەریا دایپۆشین.`,refs:[`20:78`,`26:66`]},{kind:`artistic`,text:`ژمارە، سواری، کەرەستە و ڕیزبەندییان هونەرین؛ قورئان هیچ وردەکارییەکی لەو جۆرە نادات. نوقمبوونیان بە شێوەیەکی دڵتەزێن پیشان نادرێت.`}],refs:[`26:53-56`,`10:90`,`20:78`]},sunrise:{title:`خۆرهەڵهاتن`,summary:`خۆر لە ئەوبەری دەریاکەوە هەڵدێت.`,role:`کاتی ئەو بەشانە دیاری دەکات کە دەریا تێیاندا لەت دەبێت.`,statements:[{kind:`quran`,text:`شوێنکەوتووان لە کاتی خۆرهەڵهاتندا پێیان گەیشتن.`,refs:[`26:60`]},{kind:`quran`,text:`ڕۆیشتنەکە بە شەو بوو.`,refs:[`20:77`,`26:52`,`44:23`]},{kind:`artistic`,text:`ئاراستەی خۆرهەڵهاتن بە بەراورد بە پەڕینەوەکە و ڕەنگەکانی ئاسمان، هەڵبژاردنی هونەرین.`}],refs:[`26:60`,`26:52`]}},viewpoints:{camp:`ئۆردووگاکە`,shoreline:`کەناری دەرچوون`,overlook:`گردی سەر دەریاکە`,passage:`نێو ڕێڕەوەکە`,farShore:`کەناری ئەوبەر`,farOverlook:`گردی کەناری ئەوبەر`},classifications:{quran:{label:`دەقی قورئان`,description:`لە قورئاندا هاتووە — بڕوانە ئاماژەی ئایەتەکان.`},interpretation:{label:`ڕاڤە`,description:`ئەنجامگیرییەک یان بۆچوونی ڕاڤەکاران؛ بە ڕاشکاوی نەهاتووە.`},artistic:{label:`بونیادنانەوەی هونەری`,description:`بۆ ئەم ئەزموونە دروست کراوە؛ ڕاستییەکی سەلمێنراو نییە.`}}},ut={code:`en`,name:`English`,dir:`ltr`,digits:`latn`,translationId:`en.pickthall`,ui:{"app.title":`The Crossing of the Sea`,"app.viewport":`3D view of the scene`,"app.subtitle":`An interactive reflection on the Quranic account of Moses and the parting of the sea`,"loading.title":`Preparing the scene`,"loading.terrain":`Shaping the land and the sea bed…`,"loading.water":`Filling the sea…`,"loading.people":`Gathering the travellers…`,"loading.effects":`Raising spray and mist…`,"loading.ready":`Ready`,"intro.lead":`Walk through an ancient landscape, watch the sea part, cross between the walls of water and follow the Quranic account of the escape of the Children of Israel from Pharaoh.`,"intro.noticeTitle":`Before you begin`,"intro.notice1":`Verses are shown from the Quran in Arabic with an English translation and references. Everything else — the landscape, the people, the shape and size of the water — is an artistic reconstruction, and is labelled as such.`,"intro.notice2":`Prophets are not depicted. People are shown without faces, and no one is singled out.`,"intro.notice3":`The exact place of the crossing is not known; this simulation does not claim to show it.`,"intro.guided":`Begin the guided journey`,"intro.guidedHint":`10 short chapters with narration and verses`,"intro.free":`Explore freely`,"intro.freeHint":`Walk anywhere; part the sea when you are ready`,"intro.sound":`Sound begins when you start. Headphones are recommended.`,"intro.quality":`Graphics: {level}`,"common.close":`Close`,"common.back":`Back`,"common.on":`On`,"common.off":`Off`,"common.returnToWebsite":`Return to the website`,"hud.menu":`Menu`,"hud.verses":`Verses`,"hud.chapters":`Chapters`,"hud.places":`Places`,"hud.settings":`Settings`,"hud.help":`Help`,"hud.mute":`Mute sound`,"hud.unmute":`Turn sound on`,"hud.guidedMode":`Guided journey`,"hud.freeMode":`Free exploration`,"hud.chapterOf":`Chapter {n} of {total}`,"guided.timeline":`Timeline of the journey`,"guided.previous":`Previous chapter`,"guided.pause":`Pause`,"guided.resume":`Resume`,"guided.replay":`Replay chapter`,"guided.next":`Next chapter`,"guided.exploreHere":`Explore from here`,"guided.exit":`Exit guided mode`,"guided.autoNext":`Next chapter in {s} s`,"guided.continue":`Continue`,"guided.paused":`Paused`,"guided.speed":`Playback speed`,"guided.narrator":`Narrator`,"guided.references":`References`,"guided.hideText":`Hide the narration text`,"guided.showText":`Show the narration text`,"free.viewpoints":`Viewpoints`,"free.partSea":`Part the sea`,"free.parting":`The sea is parting…`,"free.calmSea":`Calm the sea`,"free.replayOpening":`Replay the opening`,"free.settling":`The sea is settling…`,"free.startGuided":`Guided journey`,"free.passageClosed":`The passage can only be entered while the sea is parted. Choose “Part the sea” first.`,"free.inspect":`Inspect: {name}`,"keyverse.translation":`Translation: M. M. Pickthall (1930)`,"info.role":`In this experience`,"info.sources":`What the sources say, and what is reconstructed`,"info.openVerses":`Read the verses`,"info.legend":`How statements are labelled`,"verses.title":`Verses`,"verses.passagesTitle":`The Quranic passages`,"verses.arabicSource":`Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, tanzil.net`,"verses.translationSource":`English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.`,"verses.allPassages":`All passages`,"verses.ayah":`Verse {key}`,"verses.tafsirLabel":`Explanation:`,"pause.title":`Paused`,"pause.resume":`Resume`,"pause.restart":`Restart the experience`,"pause.startGuided":`Start the guided journey`,"pause.exitGuided":`Exit guided mode and explore`,"pause.about":`About & sources`,"chapters.title":`Chapters`,"chapters.current":`Current chapter`,"places.title":`Places & objects`,"places.hint":`Select a place to read about it. In the 3D view, glowing markers and many objects can be clicked or tapped.`,"settings.title":`Settings`,"settings.graphics":`Graphics`,"settings.quality":`Quality`,"settings.quality.auto":`Automatic ({level})`,"settings.quality.low":`Low`,"settings.quality.medium":`Medium`,"settings.quality.high":`High`,"settings.resolution":`Resolution`,"settings.adaptive":`Lower resolution automatically when slow`,"settings.shadows":`Shadows`,"settings.sound":`Sound`,"settings.master":`Master volume`,"settings.ambience":`Environment`,"settings.effects":`Effects`,"settings.muted":`Mute all sound`,"settings.accessibility":`Accessibility & reading`,"settings.reducedMotion":`Reduce motion (gentler camera, fewer effects)`,"settings.largeText":`Larger text`,"settings.showArabic":`Show Arabic text with key verses`,"settings.narrationVoice":`Read the narration aloud (device voice; narrator only)`,"settings.autoAdvance":`Continue to the next chapter automatically`,"settings.controls":`Controls`,"settings.language":`Language`,"settings.languageNote":`Changing the language reloads the page and starts the experience again.`,"help.title":`Controls & help`,"help.desktop":`Keyboard and mouse`,"help.desktop.inspect":`Click a marker or object — or press E / Enter — to read about it`,"help.touch":`Touch screens`,"help.touch.inspect":`Tap a marker or object — read about it`,"help.keys":`Shortcuts`,"help.keys.list":`P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verses · C — chapters · ← / → — five seconds back / on · M — mute · H — help`,"help.guided":`In the guided journey the camera is directed for you. You can pause, replay or skip any chapter, or choose “Explore from here” to walk freely at that moment.`,"help.respect":`Out of respect, prophets are not depicted, and the drowning of Pharaoh’s forces is not shown graphically. The experience uses natural sounds only.`,"about.title":`About & sources`,"about.approach":`Approach`,"about.approachText":`The Quran is the primary source. Each statement in the experience is labelled as a Quranic statement (with references), an interpretation, or an artistic reconstruction. Narration summarises the verses in plain words and always points to them; it is not a translation.`,"about.sources":`Sources`,"about.reconstruction":`What is reconstructed`,"about.reconstructionText":`The location of the crossing, the landscape, the encampment, the city, the appearance and number of people, the width of the path, the height and behaviour of the water, the colours of the sky and all sounds are artistic choices. The Quran names the sea (al-baḥr, al-yamm) but these passages do not identify which sea it was.`,"about.respect":`Respect`,"about.respectText":`Prophets are not depicted, no dialogue is invented for any figure, and there is no music or voice acting. An optional device voice can read the narrator’s text aloud.`,"about.assets":`Software and assets`,"about.assetsText":`All 3D models, textures and sounds are generated in code for this project. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1).`,"about.privacy":`Privacy`,"about.privacyText":`No account, tracking or analytics. Settings are stored only in this browser, if storage is available.`,"complete.title":`The crossing`,"complete.text":`You have followed the account from Pharaoh’s court to the far shore. The Quran presents it as a sign for those who reflect (26:67).`,"complete.review":`Review the Quranic passages`,"complete.replayOpening":`Replay the sea opening`,"complete.restart":`Restart the experience`,"complete.free":`Return to free exploration`,"error.webglTitle":`This device cannot show the 3D scene`,"error.webglText":`The experience needs WebGL 2, which is not available here or has been disabled. Please try a recent version of Safari, Chrome, Edge or Firefox, or turn on hardware acceleration.`,"error.contextLostTitle":`The graphics were interrupted`,"error.contextLostText":`The device paused the 3D graphics (this can happen when memory is low). Reload the page to continue.`,"error.genericTitle":`Something went wrong`,"error.genericText":`The experience could not continue. Reloading the page usually helps.`,"error.reload":`Reload`,"toast.muted":`Sound off`,"toast.unmuted":`Sound on`,"toast.qualityLowered":`Resolution lowered to keep things smooth`,"toast.moved":`You were moved to safe ground`},chapters:{"moses-and-pharaoh":{title:`Moses and Pharaoh`,subtitle:`A message to Pharaoh and his chiefs`,narration:[`The Quran recounts that Moses, with his brother Aaron, was sent to Pharaoh and his chiefs with clear signs (7:103, 10:75).`,`Moses declared that he was a messenger from the Lord of the Worlds, and asked that the Children of Israel be allowed to leave with him (7:104–105, 44:17–18).`,`Pharaoh and his chiefs rejected the message, called it mere magic, and behaved with arrogance (10:75–78).`,`Egypt is named in the Quran (10:87), but its cities are not described. The city and palace shown here are an artistic reconstruction.`]},"the-signs":{title:`The signs`,subtitle:`Signs shown to Pharaoh and his people`,narration:[`Moses showed signs before Pharaoh, among them his staff and his hand (7:107–108). They are not depicted here.`,`Pharaoh gathered skilled sorcerers. When their deception was undone, they fell prostrate and believed in the Lord of Moses and Aaron (7:113–122, 10:79–82).`,`Pharaoh’s people were then tried with hardship, and with a succession of clear signs: the flood, locusts, lice, frogs and blood (7:130, 7:133).`,`Each time the distress was lifted, they broke their promise to let the Children of Israel go (7:134–135).`,`The storm, the swarm and the reddened river shown here only suggest these signs; how they appeared is not described, so this is an artistic reconstruction.`]},"the-departure":{title:`The departure`,subtitle:`Leaving by night`,narration:[`Moses was inspired to set out by night with God’s servants, and told that they would be pursued (26:52, 20:77, 44:23).`,`The departure by night is stated in the Quran. The encampment, tents and lamps you see are an artistic reconstruction.`,`The column makes its way down towards the sea. You may pause here and explore the encampment, then continue.`]},"approaching-the-sea":{title:`Approaching the sea`,subtitle:`Pharaoh gathers his forces`,narration:[`Pharaoh sent summoners into the cities to gather his forces, dismissing the Children of Israel as a small band (26:53–56).`,`The Quran states that the pursuers caught up with them at sunrise (26:60).`,`These passages do not name the sea. It is often identified with the Red Sea or one of its gulfs, but the exact place of the crossing is not known.`]},"the-sea-opens":{title:`The sea opens`,subtitle:`Strike the sea with your staff`,narration:[`When the two groups saw each other, the companions of Moses said they would surely be overtaken (26:61).`,`Moses replied that his Lord was with him and would guide him (26:62).`,`Then Moses was inspired to strike the sea with his staff, and it parted, each part like a vast mountain (26:63).`,`The Quran does not describe how the parting looked: its height, shape and speed here are an artistic reconstruction.`]},"entering-the-passage":{title:`Entering the passage`,subtitle:`A dry path through the sea`,narration:[`A dry path was struck for them through the sea (20:77).`,`They were told not to fear being overtaken, nor to be afraid (20:77).`,`The width of the path is an artistic choice; the depth of the sea bed follows the Gulf of Suez, one traditional identification of the sea.`]},"the-crossing":{title:`The crossing`,subtitle:`Between the walls of water`,narration:[`The Quran states that God brought the Children of Israel across the sea (10:90, 2:50).`,`Moses and all who were with him were saved (26:65).`,`You can leave the guided tour at any time and walk between the walls of water yourself.`]},"the-pursuit":{title:`Pharaoh’s pursuit`,subtitle:`Following them into the sea`,narration:[`Pharaoh and his forces followed them, in rebellion and hostility (10:90).`,`The others were brought near to that place (26:64).`,`Pharaoh led his people astray and did not guide them (20:79).`,`Their numbers, mounts and arms are not described in the Quran; what you see here is an artistic reconstruction.`]},"the-waters-close":{title:`The waters close`,subtitle:`The sea covers the pursuers`,narration:[`Then the others were drowned, and the sea covered them (26:66, 20:78).`,`When drowning overtook him, Pharaoh declared that he believed in the One in whom the Children of Israel believed (10:90).`,`The Quran records that this belated declaration was answered with a reminder of his earlier rebellion and corruption (10:91).`,`His body would be preserved as a sign for those who came after him (10:92).`,`No one is shown drowning here: the waters simply close over the passage.`]},conclusion:{title:`After the crossing`,subtitle:`A sign for those who reflect`,narration:[`Moses had been told to leave the sea behind “at rest” (44:24). Commentators differ on whether this means calm, or still parted.`,`The Children of Israel were made to inherit lands that God had blessed, and His fair word was fulfilled because of their patience (7:137).`,`The Quran presents the event as a sign, yet most did not believe; and your Lord is the Mighty, the Merciful (26:67–68).`,`Take your time to look back over the sea, explore freely, or review the passages.`]}},hotspots:{strikePoint:{title:`The striking of the sea`,summary:`The place on the shore where this simulation represents the moment Moses was inspired to strike the sea with his staff.`,role:`Marks where the sea begins to part in the guided sequence (chapter 5).`,statements:[{kind:`quran`,text:`Moses was inspired to strike the sea with his staff, and it parted.`,refs:[`26:63`]},{kind:`quran`,text:`A dry path was struck for them through the sea.`,refs:[`20:77`]},{kind:`artistic`,text:`Moses is not depicted. The moment is shown only by a soft pulse of light and a ripple on the water. The exact spot is unknown.`}],refs:[`26:63`,`20:77`]},shoreline:{title:`The shore of departure`,summary:`A sandy beach where the travelling community gathers before the crossing.`,role:`Starting point of the crossing, and a viewpoint looking along the passage.`,statements:[{kind:`quran`,text:`The pursuers caught up with them at sunrise.`,refs:[`26:60`]},{kind:`quran`,text:`When the two groups saw each other, the companions of Moses feared they would be overtaken.`,refs:[`26:61`]},{kind:`interpretation`,text:`The place of the crossing is not known. Proposals include the Gulf of Suez, the Gulf of Aqaba and lakes near the Isthmus of Suez; none is certain.`},{kind:`artistic`,text:`The beach, dunes and hills shown here are reconstructions, not a known location.`}],refs:[`26:60-62`]},sea:{title:`The sea`,summary:`A vast body of water separating the shore of departure from the far shore.`,role:`The sea that parts in the central sequence.`,statements:[{kind:`quran`,text:`The Quran calls it “the sea” (al-bahr); it is also called al-yamm.`,refs:[`2:50`,`7:136`,`20:78`]},{kind:`interpretation`,text:`These passages do not name the body of water. It is often identified with the Red Sea or one of its gulfs, but this identification is not certain.`},{kind:`interpretation`,text:`The depth of the sea here follows published figures for the Gulf of Suez, the traditional identification: about 40 m on average and about 70 m at most. This is one view among several; the Quran does not name the sea.`},{kind:`artistic`,text:`Its width (about 3 km here; the real gulf is 19–32 km wide), colour and waves are artistic choices.`}],refs:[`2:50`,`7:136`,`20:77-78`]},opening:{title:`The opening in the sea`,summary:`The cleft where the sea divided into two parts, leaving a passage between them.`,role:`The entrance to the passage.`,statements:[{kind:`quran`,text:`The sea parted, and each part was like a vast mountain.`,refs:[`26:63`]},{kind:`quran`,text:`God parted the sea for the Children of Israel and saved them.`,refs:[`2:50`]},{kind:`artistic`,text:`The speed of the parting, the spray, the wind and the sound are artistic; the Quran does not describe the physical process.`}],refs:[`26:63`,`2:50`]},waterWalls:{title:`The walls of water`,summary:`Towering masses of water standing on either side of the passage.`,role:`They frame the passage. You can walk beside them, but not into them.`,statements:[{kind:`quran`,text:`Each part was like a vast mountain (ka-ṭ-ṭawd al-ʿaẓīm).`,refs:[`26:63`]},{kind:`interpretation`,text:`This is commonly understood to mean that the parted water stood high, like mountains, on either side of the path.`},{kind:`artistic`,text:`Their height (about 95 m here), shape, colour, foam and motion are artistic reconstructions.`}],refs:[`26:63`]},crossingPath:{title:`The dry path`,summary:`The exposed floor of the sea along which the community crosses.`,role:`The walkable route between the walls of water.`,statements:[{kind:`quran`,text:`Moses was told to strike for them a dry path (yabas) in the sea, without fear of being overtaken.`,refs:[`20:77`]},{kind:`artistic`,text:`The width (about 70 m), the sandy surface and the gentle curve of the route are artistic choices.`},{kind:`interpretation`,text:`The path follows the sea bed, shelving gently to about 70 m below sea level in the middle, as in the Gulf of Suez (one traditional identification of the sea, not a certainty).`}],refs:[`20:77`]},farShore:{title:`The far shore`,summary:`The shore reached at the end of the crossing.`,role:`Where the community gathers after crossing, and a place to look back over the sea.`,statements:[{kind:`quran`,text:`God brought the Children of Israel across the sea.`,refs:[`10:90`]},{kind:`quran`,text:`Moses and all who were with him were saved.`,refs:[`26:65`]},{kind:`artistic`,text:`The landscape of the far shore is a reconstruction; its location is unknown.`}],refs:[`10:90`,`26:65`]},encampment:{title:`The encampment`,summary:`Tents and belongings of a travelling community preparing to leave.`,role:`Starting point of the departure (chapter 3).`,statements:[{kind:`quran`,text:`Moses was told to travel with God’s servants by night.`,refs:[`20:77`,`26:52`,`44:23`]},{kind:`quran`,text:`Moses and Aaron were told to appoint houses for their people in Egypt and make them places of worship.`,refs:[`10:87`]},{kind:`artistic`,text:`The Quran does not describe a camp before the crossing. The tents, belongings, fires and clothing are reconstructions.`}],refs:[`20:77`,`26:52`,`44:23`,`10:87`]},distantLandscape:{title:`The distant landscape`,summary:`Mountains and desert beyond the far shore.`,role:`Gives a sense of scale and distance.`,statements:[{kind:`quran`,text:`The oppressed people were made to inherit the eastern and western parts of the land which God had blessed.`,refs:[`7:137`]},{kind:`artistic`,text:`The mountains and desert are generic reconstructions and do not represent a known place.`}],refs:[`7:137`]},city:{title:`Pharaoh’s city (reconstruction)`,summary:`Monumental buildings by a river, standing for the seat of Pharaoh’s power.`,role:`Backdrop for the first two chapters.`,statements:[{kind:`quran`,text:`Moses and Aaron were sent to Pharaoh and his chiefs.`,refs:[`7:103`,`10:75`]},{kind:`quran`,text:`Egypt is named in the Quran.`,refs:[`10:87`]},{kind:`quran`,text:`God destroyed what Pharaoh and his people had made and what they had built.`,refs:[`7:137`]},{kind:`artistic`,text:`The architecture is a generic reconstruction; the Quran does not describe the city.`}],refs:[`7:103`,`10:75`,`10:87`,`7:137`]},israelites:{title:`The Children of Israel`,summary:`The travelling community, shown without faces; no one is singled out.`,role:`Those whom Moses led out by night and across the sea.`,statements:[{kind:`quran`,text:`Moses asked Pharaoh to let the Children of Israel go with him.`,refs:[`7:105`]},{kind:`quran`,text:`Pharaoh’s summoners described them as “but a little troop”.`,refs:[`26:54`]},{kind:`artistic`,text:`Their number, clothing, animals and belongings are not described. No individual — and no prophet — is depicted.`}],refs:[`7:105`,`26:52-54`]},pursuers:{title:`Pharaoh’s forces`,summary:`The pursuing forces, shown without faces and without weapons, raising dust.`,role:`They pursue the Children of Israel and are overwhelmed by the sea.`,statements:[{kind:`quran`,text:`Pharaoh sent summoners into the cities to gather his forces.`,refs:[`26:53-56`]},{kind:`quran`,text:`Pharaoh and his forces followed them in rebellion and hostility.`,refs:[`10:90`]},{kind:`quran`,text:`The sea overwhelmed them.`,refs:[`20:78`,`26:66`]},{kind:`artistic`,text:`Their numbers, mounts, equipment and formation are artistic; the Quran gives no such details. Their drowning is not shown graphically.`}],refs:[`26:53-56`,`10:90`,`20:78`]},sunrise:{title:`Sunrise`,summary:`The sun rising over the far side of the sea.`,role:`Sets the time of the chapters in which the sea opens.`,statements:[{kind:`quran`,text:`The pursuers caught up with them at sunrise.`,refs:[`26:60`]},{kind:`quran`,text:`The departure was by night.`,refs:[`20:77`,`26:52`,`44:23`]},{kind:`artistic`,text:`The direction of the sunrise relative to the crossing, and the colours of the sky, are artistic choices.`}],refs:[`26:60`,`26:52`]}},viewpoints:{camp:`The encampment`,shoreline:`Shore of departure`,overlook:`Hill overlooking the sea`,passage:`Inside the passage`,farShore:`The far shore`,farOverlook:`Hill on the far shore`},classifications:{quran:{label:`Quranic statement`,description:`Stated in the Quran — see the verse references.`},interpretation:{label:`Interpretation`,description:`An inference or a view of commentators; not stated explicitly.`},artistic:{label:`Artistic reconstruction`,description:`Created for this simulation; not established fact.`}}},dt=[{code:`en`,name:`English`},{code:`ckb`,name:`کوردی`},{code:`ar`,name:`العربية`}],ft=`quran-3d:language`;function pt(e){if(!e)return null;let t=e.trim().toLowerCase();return t===`en`||t.startsWith(`en-`)?`en`:t===`ckb`||t.startsWith(`ckb-`)||t===`ku-arab`||t===`ku-iq`||t===`ku-ir`||t===`sorani`?`ckb`:t===`ar`||t.startsWith(`ar-`)?`ar`:null}function mt(){try{let e=pt(new URLSearchParams(window.location.search).get(`lang`));if(e)return e}catch{}try{let e=pt(window.localStorage.getItem(ft));if(e)return e}catch{}try{for(let e of navigator.languages??[navigator.language]){let t=pt(e);if(t)return t}}catch{}return`en`}function ht(e){try{window.localStorage.setItem(ft,e)}catch{}let t=new URL(window.location.href);t.searchParams.set(`lang`,e),window.location.replace(t.toString())}function gt(e=mt()){nt(ut),nt(lt),nt(ct);try{rt(e)}catch{rt(`en`)}typeof document<`u`&&(document.documentElement.lang=I().code,document.documentElement.dir=I().dir,I().code!==`en`&&(document.title=I().ui[`app.title`]),document.getElementById(`viewport`)?.setAttribute(`aria-label`,I().ui[`app.viewport`]))}function _t(e,t,n=0){let r=(e|0)*374761393+(t|0)*668265263+(n|0)*0x55fdc781;return r=(r^r>>>13)*0x4bf19f61,r^=r>>>16,(r>>>0)/4294967296}function vt(e,t,n=0){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=_t(r,i,n),u=_t(r+1,i,n),d=_t(r,i+1,n),f=_t(r+1,i+1,n);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}function yt(e,t,n=5,r=0){let i=.5,a=0,o=0,s=e,c=t;for(let e=0;e<n;e++)a+=i*vt(s,c,r+e*17),o+=i,s=s*2.03+17.1,c=c*2.03+9.2,i*=.5;return a/o}function R(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var bt=.5*(Math.sqrt(3)-1),xt=(3-Math.sqrt(3))/6,St=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],z=new class{constructor(e=1){F(this,`perm`,new Uint8Array(512)),F(this,`gully`,[0,0,0]);let t=R(e),n=new Uint8Array(256);for(let e=0;e<256;e++)n[e]=e;for(let e=255;e>0;e--){let r=Math.floor(t()*(e+1)),i=n[e];n[e]=n[r],n[r]=i}for(let e=0;e<512;e++)this.perm[e]=n[e&255]}noise(e,t){let n=this.perm,r=(e+t)*bt,i=Math.floor(e+r),a=Math.floor(t+r),o=(i+a)*xt,s=e-(i-o),c=t-(a-o),l=+(s>c),u=s>c?0:1,d=s-l+xt,f=c-u+xt,p=s-1+2*xt,m=c-1+2*xt,h=i&255,g=a&255,_=0,v=0,y=0,b=.5-s*s-c*c;if(b>0){let e=St[n[h+n[g]]&7];b*=b,_=b*b*(e[0]*s+e[1]*c)}let x=.5-d*d-f*f;if(x>0){let e=St[n[h+l+n[g+u]]&7];x*=x,v=x*x*(e[0]*d+e[1]*f)}let S=.5-p*p-m*m;if(S>0){let e=St[n[h+1+n[g+1]]&7];S*=S,y=S*S*(e[0]*p+e[1]*m)}return 70*(_+v+y)}crests(e,t,n=3,r=.42){let i=1,a=0,o=0,s=e+this.noise(e*.6+5.2,t*.6-1.3)*.22,c=t+this.noise(e*.6-8.1,t*.6+3.7)*.22;for(let e=0;e<n;e++){let e=this.noise(s,c),t=1.06-Math.sqrt(e*e+.03);a+=i*t*t,o+=i,i*=r;let n=(s*.8-c*.6)*2.03+3.1;c=(s*.6+c*.8)*2.03-1.7,s=n}return a/o}furrow(e,t,n,r){let i=Math.floor(e),a=Math.floor(t),o=0,s=0,c=0;for(let l=-1;l<=1;l++)for(let u=-1;u<=1;u++){let d=this.perm[(i+u&255)+this.perm[a+l&255]],f=i+u+.5+(d/255-.5)*.7-e,p=a+l+.5+(this.perm[d+7]/255-.5)*.7-t,m=Math.max(0,1-(f*f+p*p)*.44),h=m*m*m,g=(f*-r+p*n)*Math.PI*2;o+=Math.cos(g)*h,s+=Math.sin(g)*h,c+=h}let l=this.gully;l[0]=o/c,l[1]=s/c*-r,l[2]=s/c*n}erosion(e,t,n,r,i,a){let o=Math.hypot(n,r);if(o<.02)return 0;let s=0,c=n,l=r,u=i,d=Math.min(1,(o-.02)/.4);for(let n=0;n<a;n++){let r=Math.hypot(c,l)||1;this.furrow(e/u+n*17.3,t/u-n*9.1,-c/r,-l/r);let i=u*(.056-n*.007)*d;s+=this.gully[0]*i;let a=i/u*6.28*.8;c+=this.gully[1]*a,l+=this.gully[2]*a,u*=.46}return s}fbm(e,t,n=4,r=2,i=.5){let a=1,o=1,s=0,c=0;for(let l=0;l<n;l++)s+=a*this.noise(e*o,t*o),c+=a,a*=i,o*=r;return s/c}}(1949),B=3e3,Ct=1.25,wt=.6,Tt=12e3,Et=6500,Dt={minX:-760,maxX:760,minS:-980,maxS:3640},Ot=1.7,kt=e=>-e,At=e=>-e,V={camp:{x:-70,z:300},strikePoint:{x:0,z:4},southShore:{x:0,z:0},southOverlook:{x:-265,z:120},northShore:{x:0,z:-3e3},restArea:{x:55,z:-3185},northOverlook:{x:250,z:-3110},pursuerStart:{x:-640,z:860},city:{x:-900,z:2760}},jt=4.2,Mt=5.5;function H(e){let t=Re(e/B,0,1);return 70*Math.sin(Math.PI*t)}function Nt(e){return e<=0||e>=1?0:70*Math.sin(Math.PI*e)**+Ct}function Pt(e){if(e<=0||e>=3e3)return 0;let t=-Nt(e/B),n=Math.min(e,B-e);return t+(+Math.sin(e*.011+1.3)+.6*Math.sin(e*.027))*P(0,400,n)}function Ft(e){let t=new Float64Array(8).fill(NaN),n=new Float64Array(8),r=0;return i=>{for(let e=0;e<8;e++)if(t[e]===i)return n[e];let a=e(i);return t[r]=i,n[r]=a,r=r+1&7,a}}var It=Ft(e=>{let t=P(90,420,Math.abs(e));return t<=0?0:t*(300*(yt(e*.0021+3.1,.5,4,11)-.5)+80*(yt(e*.0093+11,2.5,3,12)-.5))}),Lt=Ft(e=>{let t=P(90,420,Math.abs(e));return t<=0?B:B+t*(320*(yt(e*.0019+7.7,4.5,4,21)-.5)+70*(yt(e*.011+1,6.5,3,22)-.5))}),Rt=[{x:-70,z:300},{x:-58,z:230},{x:-38,z:165},{x:-18,z:100},{x:-6,z:45},{x:0,z:8}],zt=[{x:0,z:-3006},{x:12,z:-3060},{x:35,z:-3125},{x:55,z:-3185}],Bt=[{x:-640,z:860},{x:-480,z:650},{x:-330,z:450},{x:-210,z:262},{x:-80,z:100},{x:0,z:10}];function Vt(e=20){let t=[];for(let n=0;n<=3000.000001;n+=e)t.push({x:H(n),z:At(n)});return t}function Ht(e=20){return[...Rt.slice(0,-1),...Vt(e),...zt.slice(1)]}function Ut(e=20){let t=Vt(e).filter(e=>kt(e.z)<=B*.7);return[...Bt.slice(0,-1),...t]}function Wt(e,t,n){let r=1/0;for(let i=0;i<n.length-1;i++){let a=n[i],o=n[i+1],s=o.x-a.x,c=o.z-a.z,l=s*s+c*c,u=l>0?Re(((e-a.x)*s+(t-a.z)*c)/l,0,1):0,d=e-(a.x+s*u),f=t-(a.z+c*u),p=d*d+f*f;p<r&&(r=p)}return Math.sqrt(r)}function Gt(e,t,n,r,i){let a=e-n.x,o=t-n.z,s=Math.hypot(a,o);if(s>r*2.6)return 0;let c=1-P(.32,1.45,s/(r*(1+.34*z.fbm(e*.011+3,t*.011-7,3)))),l=c*5+z.noise(e*.02,t*.02)*.35;return i*ze(c,Re((Math.floor(l)+P(.25,.8,l-Math.floor(l)))/5,0,1),.55*P(0,.2,c)*(1-P(.86,1,c)))}var Kt=5.2,qt=e=>3040+52*Math.sin(e/520+.6)+16*Math.sin(e/170+2);function Jt(e,t){if(t<1500)return 0;let n=t-qt(e),r=90*z.noise(e*.0016,n*.0011+4);return P(-900+r,-540+r,n)*(1-P(560+r,980+r,n))}function Yt(e,t){return t<2700||t>3400?0:1-P(76,104,Math.abs(t-qt(e))+5*z.noise(e*.013,t*.013))}function Xt(e,t){return 9+(.12+.78*P(0,90,Math.max(Math.abs(e-V.city.x)-330,Math.abs(t-V.city.z)-150,0)))*z.fbm(e*.0042,t*.0042,3)}function Zt(e,t,n,r){let i=-Nt(n/(n+r));return i-=5*(yt(e*.004,t*.004,4,31)-.5)*P(0,150,Math.min(n,r)),Math.min(i,0)}function Qt(e){return 2.6*P(0,80,e)+e*.008}function $t(e,t,n,r,i,a,o){if(o<.02)return r;let s=i*.06,c=(e(t+s,n)-r)/s,l=(e(t,n+s)-r)/s;return r+z.erosion(t,n,c,l,i,a)*o}var en=(e,t)=>128*z.crests(e*82e-5+2.4,t*82e-5,4)**1.35,tn=(e,t)=>66*z.crests(e*.0019+1.3,t*.0019,3),nn=(e,t)=>520*z.crests(e*36e-5+5.1,t*36e-5,5)**1.7;function rn(e,t,n,r){let i=Qt(r),a=.25+.75*P(5,32,Wt(e,t,Rt)),o=(e*.55-t*.83)*.021+1.7*z.noise(e*.0031,t*.0031),s=o-Math.floor(o),c=(s<.7?P(0,.7,s):1-P(.7,1,s))*(.5+.5*z.noise(e*.0048+9,t*.0048));i+=(4.6*c+2.2*(.6+z.fbm(e*.0055,n*.0055,3)))*P(40,230,r)*a;let l=P(300,1050,r);l>0&&(i+=$t(en,e,n,en(e,n),210,3,1.3)*l),i+=.32*z.fbm(e*.031,n*.031,2)*P(5,40,r)*a,i+=Gt(e,t,V.southOverlook,92,52)*P(0,60,r);let u=Jt(e,t);if(u>0){i=ze(i,Xt(e,t),u);let n=Yt(e,t);n>0&&(i=ze(i,.20000000000000018,n))}let d=1-P(97.75,195.5,Math.hypot(e-V.camp.x,t-V.camp.z));return d>0&&(i=ze(i,jt+.5*z.fbm(e*.02,t*.02,3),d)),i}function an(e,t,n,r){let i=Qt(r),a=.3+.7*P(5,30,Wt(e,t,zt));i+=4.5*(.5+z.fbm(e*.0052+20,n*.0052,4))*P(25,220,r)*a;let o=P(230,900,r);o>0&&(i+=$t(tn,e,n,tn(e,n),150,3,1.2)*o);let s=P(700,2600,r);s>0&&(i+=$t(nn,e,n,nn(e,n),760,3,1.25)*s),i+=.32*z.fbm(e*.03,n*.03,2)*P(5,40,r)*a,i+=Gt(e,t,V.northOverlook,84,50)*P(0,60,r);let c=1-P(76,161.5,Math.hypot(e-V.restArea.x,t-V.restArea.z));return c>0&&(i=ze(i,Mt+.5*z.fbm(e*.02,t*.02,3),c)),i}function U(e,t){let n=kt(t),r=n-It(e),i=Lt(e)-n;if(r>0&&i>0){let t=Math.min(r,i),a=Zt(e,n,r,i),o=1-P(39,76,Math.abs(e-H(n)));if(o>0){let r=Pt(n)+.3*(yt(e*.06,n*.06,3,61)-.5)*P(0,30,t);a=ze(a,r,o)}return a}let a=r<=0?rn(e,t,n,-r):an(e,t,n,-i),o=Math.abs(e);return o<=6500?a:ze(a,Math.min(a,-6),P(Et,1e4,o))}function on(e,t,n=.75){let r=U(e-n,t),i=U(e+n,t),a=U(e,t-n),o=U(e,t+n),s=r-i,c=a-o,l=2*n,u=Math.hypot(s,l,c);return{x:s/u,y:l/u,z:c/u}}function sn(e,t){let n=kt(t);return n>It(e)&&n<Lt(e)}var cn=[{x:-78,z:292},{x:-32,z:330},{x:-112,z:340},{x:-50,z:262}],ln=null;function un(){if(ln)return ln;let e=[],t=1234567,n=()=>(t=t*1664525+0x3c6ef35f>>>0,t/4294967296),{x:r,z:i}=V.camp,a=0;for(;e.length<54&&a<4e3;){a++;let t=n()*Math.PI*2,o=Math.sqrt(n())*115*.95,s=r+Math.cos(t)*o,c=i+Math.sin(t)*o;if(Wt(s,c,Rt)<10||cn.some(e=>Math.hypot(e.x-s,e.z-c)<10))continue;let l=.8+n()*.6,u=3.1*l;e.some(e=>Math.hypot(e.x-s,e.z-c)<e.radius+u+2.5)||e.push({x:s,z:c,rotation:n()*Math.PI*2,radius:u,scale:l,tint:n()})}return ln=e,e}var dn=B+420,fn=B+520,pn=()=>({openFront:0,closeFront:0,turbulence:0});function mn(e,t){return Be((t.openFront-e)/420)}function hn(e,t){return Be((t.closeFront-(B-e))/520)}function gn(e){return P(34,34+wt,e)*P(34,34+wt,B-e)}function _n(e,t){return e<0||e>3e3?0:36*mn(e,t)*(1-hn(e,t))}function vn(e,t){if(e<0||e>3e3)return 0;let n=hn(e,t);return 40*gn(e)*mn(e,t)*(1-n*n)}function yn(e,t,n){let r=vn(e,n);return r<=0?0:r*(1-P(26,130,t-_n(e,n)))}function bn(e,t,n,r=0){let i=kt(t);if(i<0||i>3e3)return!1;let a=_n(i,n);return a<=r?!1:Math.abs(e-H(i))<a-r}function xn(e){return N(e.openFront/dn)*(1-N(e.closeFront/fn))}function Sn(e){return e.openFront>=dn-.001&&e.closeFront<=.001}var Cn=1.4,wn=class{constructor(e){F(this,`getSeaState`,void 0),F(this,`tents`,void 0),this.getSeaState=e,this.tents=un()}groundHeight(e,t){return U(e,t)}inOpenPassage(e,t,n=Cn){let r=kt(t);if(r<=0||r>=3e3)return!1;let i=this.getSeaState();if(mn(r,i)<.97||hn(r,i)>.01)return!1;let a=_n(r,i);return Math.abs(e-H(r))<a-n}isWalkable(e,t){let n=kt(t);if(e<Dt.minX||e>Dt.maxX||n<Dt.minS||n>Dt.maxS)return!1;if(this.inOpenPassage(e,t))return!0;let r=U(e,t);if(r<-.45)return!1;if(sn(e,t)&&n>0&&n<3e3){let t=_n(n,this.getSeaState());if(t>.05&&Math.abs(e-H(n))<t+1.4&&r<0)return!1}if(Math.hypot(e-V.camp.x,t-V.camp.z)<160){for(let n of this.tents)if(Math.hypot(e-n.x,t-n.z)<n.radius)return!1}return!0}move(e,t,n,r,i){let a=Math.max(1,Math.ceil(Math.hypot(n,r)/.75)),o=e,s=t,c=n/a,l=r/a;for(let e=0;e<a;e++)if(this.isWalkable(o+c,s+l))o+=c,s+=l;else if(Math.abs(c)>1e-6&&this.isWalkable(o+c,s))o+=c;else if(Math.abs(l)>1e-6&&this.isWalkable(o,s+l))s+=l;else break;return i.x=o,i.z=s,i}nearestWalkable(e,t,n){if(this.isWalkable(e,t))return n.x=e,n.z=t,n;for(let r=2;r<=900;r+=r<40?2:8){let i=Math.max(12,Math.round(r*.6));for(let a=0;a<i;a++){let o=a/i*Math.PI*2,s=e+Math.cos(o)*r,c=t+Math.sin(o)*r;if(this.isWalkable(s,c))return n.x=s,n.z=c,n}}return n.x=6,n.z=24,n}surfaceAt(e,t){return this.inOpenPassage(e,t,0)||U(e,t)<.15?`seabed`:on(e,t,1.5).y<.8?`rock`:`sand`}},Tn=class{constructor(){F(this,`listeners`,new Map)}on(e,t){let n=this.listeners.get(e);return n||(n=new Set,this.listeners.set(e,n)),n.add(t),()=>this.off(e,t)}off(e,t){this.listeners.get(e)?.delete(t)}emit(e,t){let n=this.listeners.get(e);if(n)for(let e of[...n])e(t)}clear(){this.listeners.clear()}},En=class{constructor(){F(this,`fns`,[])}add(e){this.fns.push(e)}listen(e,t,n,r){e.addEventListener(t,n,r),this.fns.push(()=>e.removeEventListener(t,n,r))}dispose(){for(let e=this.fns.length-1;e>=0;e--)try{this.fns[e]()}catch(e){console.warn(`[dispose] cleanup failed`,e)}this.fns=[]}},Dn={walkSpeed:3.2,fastSpeed:7,acceleration:9,deceleration:11,maxSubstep:.2,maxFrameTime:.1},On={fov:68,minHorizontalFov:62,maxFov:92,maxPitch:80*Math.PI/180,mouseDragSensitivity:.0042,pointerLockSensitivity:.0022,touchSensitivity:.0068,maxZoom:4,zoomStep:1.4},kn={tapMaxMove:8,tapMaxMs:450,joystickDeadZone:.12},An={speed:{min:.5,max:1.6,step:.1},sensitivity:{min:.4,max:2.2,step:.1}};function jn(e){let t=Math.PI/180;return 2*Math.atan(Math.tan(On.fov*t/2)*e)/t>=On.minHorizontalFov?On.fov:Math.min(On.maxFov,2*Math.atan(Math.tan(On.minHorizontalFov*t/2)/e)/t)}function Mn(e){return Math.max(-On.maxPitch,Math.min(On.maxPitch,e))}function Nn(e){let t=Math.PI*2,n=(e+Math.PI)%t;return n<0&&(n+=t),n-Math.PI}var Pn={walk:[`M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z`,`M9 21l2-6 3 3v3`,`M7 11l3-4 3 1 2 3 3 1`,`M10 7l1 5`],mouse:[`M12 3a6 6 0 0 0-6 6v6a6 6 0 0 0 12 0V9a6 6 0 0 0-6-6z`,`M12 7v4`],plus:[`M12 5v14`,`M5 12h14`],minus:[`M5 12h14`],up:[`M12 19V5`,`M5 12l7-7 7 7`],down:[`M12 5v14`,`M19 12l-7 7-7-7`]},Fn=`http://www.w3.org/2000/svg`;function In(e){let t=document.createElementNS(Fn,`svg`);t.setAttribute(`viewBox`,`0 0 24 24`),t.setAttribute(`aria-hidden`,`true`),t.setAttribute(`focusable`,`false`),t.setAttribute(`class`,`hc-icon`);for(let n of Pn[e]){let e=document.createElementNS(Fn,`path`);e.setAttribute(`d`,n),t.appendChild(e)}return t}function Ln(e,...t){let n=document.createElement(`div`);return n.className=e,n.append(...t),n}function Rn(e){let t=document.createElement(`button`);if(t.type=`button`,t.className=`hc-button ${e.className??``}`.trim(),e.icon&&t.append(In(e.icon)),e.text!==void 0){let n=document.createElement(`span`);n.className=`hc-button__text`,n.textContent=e.text,t.append(n)}return e.label&&t.setAttribute(`aria-label`,e.label),e.onClick&&t.addEventListener(`click`,e.onClick),t}var zn=class{constructor(e,t,n,r,i,a={}){F(this,`texts`,void 0),F(this,`root`,void 0),F(this,`bottomLeft`,void 0),F(this,`hint`,null),F(this,`crosshair`,void 0),F(this,`mouseLookButton`,null),F(this,`fastButton`,null),F(this,`riseGroup`,null),F(this,`zoomLevel`,void 0),F(this,`zoomIn`,void 0),F(this,`zoomOut`,void 0),F(this,`fast`,!1),this.texts=n,this.bottomLeft=Ln(`hc-bottom-left`);let o=Ln(`hc-bottom-right`);t.isTouch&&(this.fastButton=Rn({text:n.walkFaster,icon:`walk`,onClick:()=>{this.fast=!this.fast,this.fastButton?.setAttribute(`aria-pressed`,String(this.fast)),r.onFastToggle(this.fast)}}),this.fastButton.setAttribute(`aria-pressed`,`false`),this.bottomLeft.append(this.fastButton)),t.hasFinePointer&&(this.hint=Ln(`hc-hint`),this.hint.textContent=a.hint??n.desktopHint,t.pointerLock&&(this.mouseLookButton=Rn({text:n.mouseLook,icon:`mouse`,className:`hc-button--small`,onClick:()=>r.onMouseLook()}),o.append(this.mouseLookButton))),this.zoomIn=Rn({icon:`plus`,className:`hc-button--icon`,label:n.zoomIn,onClick:()=>r.onZoom(On.zoomStep)}),this.zoomOut=Rn({icon:`minus`,className:`hc-button--icon`,label:n.zoomOut,onClick:()=>r.onZoom(1/On.zoomStep)}),this.zoomLevel=Rn({text:`1×`,className:`hc-button--icon hc-zoom__level`,onClick:()=>r.onZoom(0)}),this.zoomLevel.hidden=!0;let s=Ln(`hc-zoom`,this.zoomIn,this.zoomLevel,this.zoomOut);s.setAttribute(`role`,`group`),s.setAttribute(`aria-label`,n.zoom);let{rise:c}=a,l=r.onRise?.bind(r);t.isTouch&&c&&l?(this.riseGroup=Ln(`hc-zoom`,this.holdButton(`up`,c.up,1,l),this.holdButton(`down`,c.down,-1,l)),o.prepend(Ln(`hc-row`,this.riseGroup,s))):o.prepend(s),this.crosshair=Ln(`hc-crosshair`),this.crosshair.hidden=!0,this.crosshair.setAttribute(`aria-hidden`,`true`),this.root=Ln(`hc-controls`,this.bottomLeft,o,this.crosshair),this.root.dir=i,this.root.classList.toggle(`hc-controls--touch`,t.isTouch),this.hint&&this.root.append(this.hint),this.setZoom(1),e.appendChild(this.root)}holdButton(e,t,n,r){let i=Rn({icon:e,className:`hc-button--icon hc-button--hold`,label:t}),a=()=>r(0);i.addEventListener(`pointerdown`,e=>{e.preventDefault(),r(n)});for(let e of[`pointerup`,`pointercancel`,`pointerleave`,`blur`])i.addEventListener(e,a);return i.addEventListener(`contextmenu`,e=>e.preventDefault()),i}setVisible(e){this.root.hidden=!e}setRiseVisible(e){this.riseGroup&&(this.riseGroup.hidden=!e)}setZoom(e){let t=e<1.05?1:Math.round(e*10)/10;this.zoomLevel.hidden=t===1;let n=`${t}×`,r=this.zoomLevel.querySelector(`.hc-button__text`);r&&r.textContent!==n&&(r.textContent=n),this.zoomLevel.setAttribute(`aria-label`,this.texts.zoomReset.replace(`{level}`,String(t))),this.zoomIn.disabled=e>=On.maxZoom-.01,this.zoomOut.disabled=e<=1.01}setPointerLocked(e){this.crosshair.hidden=!e,this.mouseLookButton?.setAttribute(`aria-pressed`,String(e))}setHint(e){this.hint&&(this.hint.textContent=e,this.hint.classList.remove(`is-hidden`))}dismissHint(){this.hint?.classList.add(`is-hidden`)}remove(){this.root.remove()}};function Bn(e){try{return typeof window.matchMedia==`function`&&window.matchMedia(e).matches}catch{return!1}}function Vn(){let e=navigator.maxTouchPoints>0||`ontouchstart`in window;return{isTouch:e,hasFinePointer:Bn(`(any-pointer: fine)`)||!e&&!Bn(`(pointer: coarse)`),pointerLock:`requestPointerLock`in Element.prototype}}var Hn=class{constructor(e,t){F(this,`onActivity`,void 0),F(this,`element`,void 0),F(this,`x`,0),F(this,`y`,0),F(this,`knob`,void 0),F(this,`pointerId`,null),F(this,`center`,{x:0,y:0}),F(this,`radius`,1),F(this,`controller`,new AbortController),this.onActivity=t,this.element=document.createElement(`div`),this.element.className=`hc-joystick`,this.element.setAttribute(`aria-hidden`,`true`),this.knob=document.createElement(`div`),this.knob.className=`hc-joystick__knob`,this.element.appendChild(this.knob),e.appendChild(this.element)}get active(){return this.pointerId!==null}attach(){let e=this.element,t=this.controller.signal;e.addEventListener(`pointerdown`,t=>{if(this.pointerId!==null)return;this.pointerId=t.pointerId;let n=e.getBoundingClientRect();this.center={x:n.left+n.width/2,y:n.top+n.height/2},this.radius=n.width/2;try{e.setPointerCapture(t.pointerId)}catch{}e.classList.add(`is-active`),this.update(t.clientX,t.clientY),t.preventDefault()},{signal:t}),e.addEventListener(`pointermove`,e=>{e.pointerId===this.pointerId&&this.update(e.clientX,e.clientY)},{signal:t});let n=e=>{e.pointerId===this.pointerId&&this.release()};e.addEventListener(`pointerup`,n,{signal:t}),e.addEventListener(`pointercancel`,n,{signal:t}),e.addEventListener(`lostpointercapture`,n,{signal:t}),e.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1,signal:t}),e.addEventListener(`contextmenu`,e=>e.preventDefault(),{signal:t})}release(){this.pointerId=null,this.x=0,this.y=0,this.knob.style.transform=``,this.element.classList.remove(`is-active`)}setVisible(e){this.element.hidden=!e,e||this.release()}detach(){this.controller.abort(),this.element.remove()}update(e,t){let n=e-this.center.x,r=t-this.center.y,i=Math.hypot(n,r),a=this.radius*.72;i>a&&(n=n/i*a,r=r/i*a),this.knob.style.transform=`translate(${n.toFixed(1)}px, ${r.toFixed(1)}px)`;let o=n/a,s=-r/a,c=Math.hypot(o,s);if(c<kn.joystickDeadZone)o=0,s=0;else{let e=(c-kn.joystickDeadZone)/(1-kn.joystickDeadZone);o=o/c*e,s=s/c*e}this.x=o,this.y=s,this.onActivity()}},Un={KeyW:`forward`,ArrowUp:`forward`,KeyS:`back`,ArrowDown:`back`,KeyA:`left`,ArrowLeft:`left`,KeyD:`right`,ArrowRight:`right`},Wn=new Set([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`]);function Gn(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}var Kn=class{constructor(e,t){F(this,`isBlocked`,void 0),F(this,`onActivity`,void 0),F(this,`pressed`,new Set),F(this,`shift`,!1),F(this,`controller`,new AbortController),this.isBlocked=e,this.onActivity=t}attach(){let e=this.controller.signal;window.addEventListener(`keydown`,e=>{e.key===`Shift`&&(this.shift=!0),e.ctrlKey||e.metaKey||e.altKey||(Un[e.code]??Un[e.key])&&!this.isBlocked(e)&&(this.pressed.add(Un[e.code]?e.code:e.key),Wn.has(e.key)&&e.preventDefault(),this.onActivity())},{signal:e}),window.addEventListener(`keyup`,e=>{e.key===`Shift`&&(this.shift=!1),this.pressed.delete(e.code),this.pressed.delete(e.key)},{signal:e});let t=()=>{this.pressed.clear(),this.shift=!1};window.addEventListener(`blur`,t,{signal:e}),document.addEventListener(`visibilitychange`,t,{signal:e})}reset(){this.pressed.clear()}get active(){return this.pressed.size>0}intent(){let e=0,t=0;for(let n of this.pressed)switch(Un[n]){case`forward`:t+=1;break;case`back`:--t;break;case`left`:--e;break;case`right`:e+=1}return{x:Math.max(-1,Math.min(1,e)),y:Math.max(-1,Math.min(1,t)),fast:this.shift}}detach(){this.controller.abort()}},qn=450,Jn=12,Yn=class{constructor(e,t){F(this,`element`,void 0),F(this,`callbacks`,void 0),F(this,`sensitivity`,1),F(this,`reverse`,!1),F(this,`drag`,null),F(this,`pinch`,null),F(this,`touches`,new Map),F(this,`gestureScale`,1),F(this,`lastClick`,{time:-1/0,x:0,y:0}),F(this,`pendingYaw`,0),F(this,`pendingPitch`,0),F(this,`locked`,!1),F(this,`controller`,new AbortController),this.element=e,this.callbacks=t}get isPointerLocked(){return this.locked}get isDragging(){return this.drag!==null&&this.drag.moved}attach(){let e=this.element,t=this.controller.signal;e.addEventListener(`pointerdown`,e=>this.onPointerDown(e),{signal:t}),e.addEventListener(`pointermove`,e=>this.onPointerMove(e),{signal:t}),e.addEventListener(`pointerup`,e=>this.onPointerUp(e,!0),{signal:t}),e.addEventListener(`pointercancel`,e=>this.onPointerUp(e,!1),{signal:t}),e.addEventListener(`lostpointercapture`,e=>this.onPointerUp(e,!1),{signal:t}),e.addEventListener(`pointerleave`,()=>this.callbacks.onHover(null,null),{signal:t}),e.addEventListener(`contextmenu`,e=>e.preventDefault(),{signal:t}),e.addEventListener(`touchmove`,e=>e.preventDefault(),{passive:!1,signal:t}),e.addEventListener(`wheel`,e=>{e.preventDefault();let t=e.deltaMode===1?40:e.deltaMode===2?800:1,n=e.ctrlKey?.01:.0015;this.callbacks.onZoom(Math.exp(-e.deltaY*t*n))},{passive:!1,signal:t}),e.addEventListener(`gesturestart`,e=>{e.preventDefault(),this.gestureScale=1},{signal:t}),e.addEventListener(`gesturechange`,e=>{e.preventDefault();let t=e.scale??1;this.touches.size===0&&t>0&&this.callbacks.onZoom(t/this.gestureScale),this.gestureScale=t},{signal:t}),document.addEventListener(`pointerlockchange`,()=>{this.locked=document.pointerLockElement===e,this.callbacks.onPointerLockChange(this.locked)},{signal:t}),document.addEventListener(`mousemove`,e=>this.onLockedMove(e),{signal:t})}consume(){let e={yaw:this.pendingYaw,pitch:this.pendingPitch};return this.pendingYaw=0,this.pendingPitch=0,e}async requestPointerLock(){let e=this.element;if(typeof e.requestPointerLock!=`function`)return!1;try{let t=e.requestPointerLock();return t&&typeof t.then==`function`&&await t,!0}catch{return!1}}exitPointerLock(){document.pointerLockElement===this.element&&document.exitPointerLock?.()}detach(){this.exitPointerLock(),this.controller.abort()}onPointerDown(e){if(this.locked){if(e.button===0){let e=this.element.getBoundingClientRect(),t=e.left+e.width/2,n=e.top+e.height/2;this.callbacks.onTap(t,n,!0),this.registerClick(t,n)}}else if(e.pointerType===`touch`&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.drag){if(e.pointerType===`touch`&&this.drag.pointerType===`touch`&&!this.pinch){let t=this.touches.get(this.drag.pointerId);if(t){this.pinch={a:this.drag.pointerId,b:e.pointerId,distance:Math.hypot(e.clientX-t.x,e.clientY-t.y)},this.drag.moved=!0;try{this.element.setPointerCapture(e.pointerId)}catch{}}}}else if(e.pointerType!==`mouse`||e.button===0||e.button===2){this.drag={pointerId:e.pointerId,pointerType:e.pointerType,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,startTime:performance.now(),moved:!1};try{this.element.setPointerCapture(e.pointerId)}catch{}e.pointerType===`mouse`&&e.preventDefault()}}onPointerMove(e){if(this.locked)return;e.pointerType===`touch`&&this.touches.has(e.pointerId)&&this.touches.set(e.pointerId,{x:e.clientX,y:e.clientY});let t=this.pinch;if(t){let e=this.touches.get(t.a),n=this.touches.get(t.b);if(e&&n){let r=Math.hypot(e.x-n.x,e.y-n.y);t.distance>0&&r>0&&this.callbacks.onZoom(r/t.distance),t.distance=r,this.callbacks.onActivity()}return}let n=this.drag;if(!n||e.pointerId!==n.pointerId){!n&&e.pointerType===`mouse`&&this.callbacks.onHover(e.clientX,e.clientY);return}let r=e.clientX-n.lastX,i=e.clientY-n.lastY;if(n.lastX=e.clientX,n.lastY=e.clientY,!n.moved&&Math.hypot(e.clientX-n.startX,e.clientY-n.startY)>kn.tapMaxMove&&(n.moved=!0),!n.moved)return;let a=(n.pointerType===`mouse`?On.mouseDragSensitivity:On.touchSensitivity)*this.sensitivity*(this.reverse?-1:1);this.pendingYaw-=r*a,this.pendingPitch-=i*a,this.callbacks.onActivity()}onPointerUp(e,t){if(this.touches.delete(e.pointerId),this.pinch&&(e.pointerId===this.pinch.a||e.pointerId===this.pinch.b)){this.pinch=null,this.drag=null;return}let n=this.drag;if(n&&e.pointerId===n.pointerId){this.drag=null;try{this.element.hasPointerCapture(e.pointerId)&&this.element.releasePointerCapture(e.pointerId)}catch{}t&&e.type===`pointerup`&&!n.moved&&performance.now()-n.startTime<kn.tapMaxMs&&(n.pointerType!==`mouse`||e.button===0)&&(this.callbacks.onTap(e.clientX,e.clientY,n.pointerType!==`touch`),n.pointerType!==`touch`&&this.registerClick(e.clientX,e.clientY))}}registerClick(e,t){let n=performance.now(),r=this.lastClick;n-r.time<qn&&Math.hypot(e-r.x,t-r.y)<Jn?(this.lastClick={time:-1/0,x:0,y:0},this.callbacks.onDoubleClick(e,t)):this.lastClick={time:n,x:e,y:t}}onLockedMove(e){if(!this.locked)return;let t=On.pointerLockSensitivity*this.sensitivity;Math.abs(e.movementX)>300||Math.abs(e.movementY)>300||(this.pendingYaw-=e.movementX*t,this.pendingPitch-=e.movementY*t,this.callbacks.onActivity())}},Xn=class{constructor(e,t,n){F(this,`renderer`,void 0),F(this,`scene`,void 0),F(this,`camera`,void 0),F(this,`pixel`,void 0),F(this,`bytes`,void 0),F(this,`eye`,new s),F(this,`flat`,new C(-1,1,1,-1,0,1)),F(this,`quad`,new Se),F(this,`material`,void 0),F(this,`geometry`,new d(2,2)),F(this,`data`,new Uint8Array(4)),this.renderer=e,this.scene=t,this.camera=n;let r=new D(1,1,pe);this.pixel=new ye(1,1,{depthTexture:r,minFilter:c,magFilter:c}),this.bytes=new ye(1,1,{depthBuffer:!1,minFilter:c,magFilter:c}),this.material=new le({uniforms:{depth:{value:r}},vertexShader:`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
        uniform highp sampler2D depth;
        void main() {
          highp float v = clamp(texture2D(depth, vec2(0.5)).r, 0.0, 1.0) * 255.0;
          highp vec4 p;
          p.x = min(floor(v), 254.0); v = (v - p.x) * 255.0;
          p.y = min(floor(v), 254.0); v = (v - p.y) * 255.0;
          p.z = min(floor(v), 254.0); v = (v - p.z) * 255.0;
          p.w = floor(v);
          gl_FragColor = p / 255.0;
        }`,depthTest:!1,depthWrite:!1,toneMapped:!1});let i=new f(this.geometry,this.material);i.frustumCulled=!1,this.quad.add(i)}pick(e,t,n){let r=n.getBoundingClientRect();if(r.width===0||r.height===0)return null;let i=(e-r.left)/r.width,a=(t-r.top)/r.height;if(i<0||i>1||a<0||a>1)return null;let{camera:o,eye:s,renderer:c}=this;o.updateMatrixWorld(),s.copy(o,!1);let l=o.view?.enabled?o.view:{fullWidth:r.width,fullHeight:r.height,offsetX:0,offsetY:0,width:r.width,height:r.height},u=l.width/r.width,d=l.height/r.height;s.setViewOffset(l.fullWidth,l.fullHeight,l.offsetX+i*l.width-u/2,l.offsetY+a*l.height-d/2,u,d),s.updateMatrixWorld(!0);let f=c.getRenderTarget(),{autoClear:p}=c,m=c.shadowMap.autoUpdate;c.autoClear=!0,c.shadowMap.autoUpdate=!1;try{c.setRenderTarget(this.pixel),c.render(this.scene,s),c.setRenderTarget(this.bytes),c.render(this.quad,this.flat),c.readRenderTargetPixels(this.bytes,0,0,1,1,this.data)}finally{c.setRenderTarget(f),c.autoClear=p,c.shadowMap.autoUpdate=m}let[h,g,_,v]=this.data,y=h/255+g/255**2+_/255**3+v/255**4;return y>=.9999999?null:new j(0,0,y*2-1).unproject(s)}dispose(){this.pixel.depthTexture?.dispose(),this.pixel.dispose(),this.bytes.dispose(),this.material.dispose(),this.geometry.dispose()}},Zn=3.5,Qn=1.35,$n=class{constructor(e){F(this,`camera`,void 0),F(this,`yaw`,0),F(this,`pitch`,0),F(this,`rest`,0),F(this,`turned`,!1),F(this,`story`,new T),F(this,`euler`,new te(0,0,0,`YXZ`)),this.camera=e}look(e,t){(e!==0||t!==0)&&(this.yaw+=e,this.pitch+=t,this.rest=Zn)}before(){this.turned&&this.camera.quaternion.copy(this.story),this.turned=!1}after(e){if(this.yaw!==0||this.pitch!==0){if(this.rest-=e,this.rest<0){this.yaw=Math.atan2(Math.sin(this.yaw),Math.cos(this.yaw));let t=Math.exp(-2.2*e);if(this.yaw*=t,this.pitch*=t,Math.abs(this.yaw)+Math.abs(this.pitch)<1e-4){this.yaw=this.pitch=0;return}}this.story.copy(this.camera.quaternion),this.turned=!0,this.euler.setFromQuaternion(this.story,`YXZ`),this.pitch=Math.max(-1.35-this.euler.x,Math.min(Qn-this.euler.x,this.pitch)),this.euler.x+=this.pitch,this.euler.y+=this.yaw,this.camera.quaternion.setFromEuler(this.euler)}}release(){this.yaw=this.pitch=0,this.turned=!1}},er={en:{desktopHint:`W A S D to move · drag to look · double-click to walk`,mouseLook:`Mouse look`,mouseLookHint:`Mouse look is on — press Esc to release the pointer.`,mouseLookFailed:`Mouse look is not available here. Click and drag to look around instead.`,walkFaster:`Walk faster`,zoom:`Zoom`,zoomIn:`Zoom in`,zoomOut:`Zoom out`,zoomReset:`Zoom {level}× — reset to normal view`,desktopMove:`Move with W A S D or the arrow keys. Hold Shift to walk faster.`,desktopLook:`Click and drag to look around, or turn on mouse look.`,desktopWalk:`Double-click the ground to walk there.`,desktopZoom:`Zoom with the mouse wheel, a trackpad pinch, the + and − keys or the buttons.`,touchMove:`Use the joystick at the bottom left to walk.`,touchLook:`Drag anywhere else on the screen to look around.`,touchZoom:`Pinch with two fingers, or use the + and − buttons, to zoom.`,speed:`Walking speed`,sensitivity:`Look sensitivity`,reverseDrag:`Reverse drag direction`,cantWalk:`There is no way to walk there from here.`},ckb:{desktopHint:`W A S D بۆ جووڵە · ڕاکێشان بۆ سەیرکردن · دوو کرتە بۆ ڕۆیشتن`,mouseLook:`سەیرکردن بە ماوس`,mouseLookHint:`سەیرکردن بە ماوس هەڵکراوە — بۆ ئازادکردنی نیشاندەر Esc دابگرە.`,mouseLookFailed:`سەیرکردن بە ماوس لێرە بەردەست نییە. لە جیاتی ئەوە کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر.`,walkFaster:`خێراتر بڕۆ`,zoom:`زووم`,zoomIn:`نزیککردنەوە`,zoomOut:`دوورخستنەوە`,zoomReset:`زووم {level}× — گەڕانەوە بۆ دیمەنی ئاسایی`,desktopMove:`بە W A S D یان کلیلە تیرەکان بجووڵێ. Shift دابگرە بۆ ئەوەی خێراتر بڕۆیت.`,desktopLook:`کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر، یان سەیرکردن بە ماوس هەڵبکە.`,desktopWalk:`دوو کرتە لەسەر زەوی بکە تا بڕۆیتە ئەوێ.`,desktopZoom:`بە ویلی ماوس، کۆکردنەوەی پەنجە لەسەر تڕاکپاد، کلیلەکانی + و − یان دوگمەکان زووم بکە.`,touchMove:`بۆ ڕۆیشتن جۆیستیکەکەی خوارەوەی لای چەپ بەکاربهێنە.`,touchLook:`لە هەر شوێنێکی تری شاشەکە پەنجە ڕابکێشە بۆ سەیرکردنی دەوروبەر.`,touchZoom:`بۆ زووم، بە دوو پەنجە کۆی بکەرەوە یان بڵاوی بکەرەوە، یان دوگمەکانی + و − بەکاربهێنە.`,speed:`خێراییی ڕۆیشتن`,sensitivity:`هەستیاریی سەیرکردن`,reverseDrag:`پێچەوانەکردنەوەی ئاراستەی ڕاکێشان`,cantWalk:`لێرەوە هیچ ڕێگەیەک نییە بۆ ئەوەی بە پێ بچیتە ئەوێ.`},ar:{desktopHint:`W A S D للحركة · اسحب للنظر · انقر مرتين للمشي`,mouseLook:`النظر بالفأرة`,mouseLookHint:`النظر بالفأرة مفعّل — اضغط Esc لتحرير المؤشر.`,mouseLookFailed:`النظر بالفأرة غير متاح هنا. انقر واسحب للنظر حولك بدلًا من ذلك.`,walkFaster:`المشي السريع`,zoom:`التكبير`,zoomIn:`تكبير`,zoomOut:`تصغير`,zoomReset:`التكبير {level}× — العودة إلى العرض العادي`,desktopMove:`تحرّك بمفاتيح W A S D أو بمفاتيح الأسهم. واضغط مع الاستمرار على Shift لتمشي أسرع.`,desktopLook:`انقر واسحب للنظر حولك، أو شغّل «النظر بالفأرة».`,desktopWalk:`انقر نقرًا مزدوجًا على الأرض لتمشي إليها.`,desktopZoom:`كبّر أو صغّر بعجلة الفأرة، أو بضمّ الإصبعين على لوحة اللمس، أو بمفتاحي + و−، أو بالأزرار.`,touchMove:`استخدم عصا التحكم في أسفل اليسار للمشي.`,touchLook:`اسحب في أي مكان آخر من الشاشة للنظر حولك.`,touchZoom:`باعِد بين إصبعين أو قرّبهما، أو استخدم زرّي + و−، للتكبير والتصغير.`,speed:`سرعة المشي`,sensitivity:`حساسية النظر`,reverseDrag:`عكس اتجاه السحب`,cantWalk:`لا يوجد طريق للمشي إلى هناك من هنا.`}};function tr(e){let t=e.toLowerCase().split(`-`)[0];return t===`ckb`||t===`ku`?er.ckb:t===`ar`?er.ar:er.en}var nr=.5,rr=45,ir=4e5,ar=600,or=.6,sr=class{constructor(e,t,n){F(this,`ground`,void 0),F(this,`minX`,void 0),F(this,`minZ`,void 0),F(this,`width`,void 0),F(this,`height`,void 0),F(this,`state`,void 0),this.ground=e,this.minX=Math.min(t.x,n.x)-rr,this.minZ=Math.min(t.z,n.z)-rr,this.width=Math.ceil((Math.abs(t.x-n.x)+90)/nr),this.height=Math.ceil((Math.abs(t.z-n.z)+90)/nr),this.state=new Uint8Array(this.width*this.height)}find(e,t,n=3){let r=this.cellIndex(t);if(r<0)return null;let i=t;if(this.blocked(r)){if(r=this.nearestFree(r,Math.ceil(n/nr)),r<0)return null;i=this.centre(r)}let a=this.cellIndex(e);if(a<0||(this.blocked(a)&&(a=this.nearestFree(a,4)),a<0))return null;if(this.lineClear(e,i))return[i];let o=this.search(a,r);if(!o)return null;let s=o.map(e=>this.centre(e));return s.length===0?[i]:(s[s.length-1]=i,this.straighten(e,s))}blocked(e){if(this.state[e]===0){let t=this.centre(e);this.state[e]=this.ground.isFree(t.x,t.z)?1:2}return this.state[e]===2}canStep(e,t){return this.ground.canStep?this.ground.canStep(e,t):Math.abs(this.ground.groundHeight(t.x,t.z)-this.ground.groundHeight(e.x,e.z))<=or+Math.hypot(t.x-e.x,t.z-e.z)}lineClear(e,t){let n=Math.max(1,Math.ceil(Math.hypot(t.x-e.x,t.z-e.z)/(nr*.4))),r=e;for(let i=1;i<=n;i++){let a=i/n,o={x:e.x+(t.x-e.x)*a,z:e.z+(t.z-e.z)*a},s=this.cellIndex(o);if(s<0||this.blocked(s))return!1;if(i%2==0||i===n){if(!this.canStep(r,o))return!1;r=o}}return!0}cellIndex(e){let t=Math.floor((e.x-this.minX)/nr),n=Math.floor((e.z-this.minZ)/nr);return t<0||n<0||t>=this.width||n>=this.height?-1:n*this.width+t}centre(e){let t=e%this.width;return{x:this.minX+(t+.5)*nr,z:this.minZ+((e-t)/this.width+.5)*nr}}nearestFree(e,t){let{width:n,height:r}=this,i=e%n,a=(e-i)/n,o=-1,s=1/0;for(let e=1;e<=t&&o<0;e++)for(let t=-e;t<=e;t++)for(let c=-e;c<=e;c++){if(Math.max(Math.abs(c),Math.abs(t))!==e)continue;let l=i+c,u=a+t;if(l<0||u<0||l>=n||u>=r)continue;let d=c*c+t*t;d<s&&!this.blocked(u*n+l)&&(o=u*n+l,s=d)}return o}search(e,t){let{width:n,height:r}=this,i=n*r,a=new Float32Array(i).fill(1/0),o=new Int32Array(i),s=new Uint8Array(i),c=t%n,l=(t-c)/n,u=e=>{let t=e%n,r=Math.abs(t-c),i=Math.abs((e-t)/n-l);return Math.max(r,i)+(Math.SQRT2-1)*Math.min(r,i)},d=performance.now()+ar,f=new cr;a[e]=0,o[e]=-1,f.push(e,u(e));let p=0;for(;f.size>0;){let e=f.pop();if(s[e])continue;if(e===t)return this.unwind(o,t);if(s[e]=1,++p>ir||p%512==0&&performance.now()>d)return null;let i=e%n,c=(e-i)/n,l=this.centre(e);for(let t=-1;t<=1;t++)for(let d=-1;d<=1;d++){if(d===0&&t===0)continue;let p=i+d,m=c+t;if(p<0||m<0||p>=n||m>=r)continue;let h=m*n+p;if(s[h]||this.blocked(h))continue;let g=d!==0&&t!==0;if(g&&(this.blocked(c*n+p)||this.blocked(m*n+i)))continue;let _=a[e]+(g?Math.SQRT2:1);_>=a[h]||!this.canStep(l,this.centre(h))||(a[h]=_,o[h]=e,f.push(h,_+u(h)))}}return null}unwind(e,t){let n=[];for(let r=t;r!==-1;r=e[r])n.push(r);return n.reverse(),n.slice(1)}straighten(e,t){let n=[],r=e,i=0;for(;i<t.length;){let e=i;for(;e+1<t.length&&this.lineClear(r,t[e+1]);)e++;n.push(t[e]),r=t[e],i=e+1}return n}},cr=class{constructor(){F(this,`items`,[]),F(this,`priorities`,[])}get size(){return this.items.length}push(e,t){let{items:n,priorities:r}=this,i=n.length;for(n.push(e),r.push(t);i>0;){let e=i-1>>1;if(r[e]<=t)break;n[i]=n[e],r[i]=r[e],i=e}n[i]=e,r[i]=t}pop(){let{items:e,priorities:t}=this,n=e[0],r=e.pop(),i=t.pop(),a=e.length;if(a>0){let n=0;for(;;){let r=2*n+1,o=r+1,s=n,c=i;if(r<a&&t[r]<c&&(s=r,c=t[r]),o<a&&t[o]<c&&(s=o),s===n)break;e[n]=e[s],t[n]=t[s],n=s}e[n]=r,t[n]=i}return n}},lr=220,ur=class{constructor(e){F(this,`options`,void 0),F(this,`picker`,void 0),F(this,`ring`,void 0),F(this,`flatRing`,void 0),F(this,`fade`,void 0),F(this,`timer`,0),this.options=e,this.picker=new Xn(e.renderer,e.scene,e.camera),this.ring=new f(new Ee(.32,.48,40,1).rotateX(-Math.PI/2),new v({color:`#f0cf55`,transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1,fog:!1})),this.ring.name=`walk-destination`,this.ring.visible=!1,this.ring.renderOrder=1,this.ring.frustumCulled=!1,this.flatRing=Float32Array.from(this.ring.geometry.getAttribute(`position`).array),e.scene.add(this.ring),this.fade=document.createElement(`div`),this.fade.className=`hc-fade`,this.fade.setAttribute(`aria-hidden`,`true`),e.overlay.prepend(this.fade)}go(e,t){let{options:n}=this,{ground:r,walker:i}=n;this.ring.visible=!1;let a=this.picker.pick(e,t,n.view);if(!a)return!1;let o=a.distanceTo(n.camera.position);if(o>lr||!(n.isFloor?n.isFloor(a,o):Math.abs(a.y-r.groundHeight(a.x,a.z))<.45+o*.012))return!1;let s=n.position(),c=n.route?.(s,a);if(c===void 0&&(c=new sr(r,s,a).find(s,a)),!c||c.length===0)return n.onNoWay(),!0;let l=c[c.length-1];return n.reducedMotion()?(this.fade.classList.add(`is-active`),window.clearTimeout(this.timer),this.timer=window.setTimeout(()=>{n.place(l),this.fade.classList.remove(`is-active`)},260),!0):(i.walkPath(c),this.layRing(l,n.route&&l.x===a.x&&l.z===a.z?a.y:null),!0)}update(){if(!this.ring.visible)return;this.options.walker.isWalkingPath||(this.ring.visible=!1);let e=this.options.movingDestination?.();e&&this.ring.position.set(e.x,e.y+.05,e.z)}layRing(e,t){let{ground:n}=this.options,r=t??n.groundHeight(e.x,e.z),i=this.ring.geometry.getAttribute(`position`);for(let a=0;a<i.count;a++){let o=this.flatRing[a*3],s=this.flatRing[a*3+2],c=t===null?n.groundHeight(e.x+o,e.z+s)-r:0;i.setY(a,Math.max(-.4,Math.min(.4,c)))}i.needsUpdate=!0,this.ring.position.set(e.x,r+.05,e.z),this.ring.visible=!0}dispose(){window.clearTimeout(this.timer),this.picker.dispose(),this.ring.removeFromParent(),this.ring.geometry.dispose(),this.ring.material.dispose(),this.fade.remove()}},dr=280,fr=class{constructor(e){F(this,`options`,void 0),F(this,`device`,Vn()),F(this,`texts`,void 0),F(this,`buttons`,void 0),F(this,`look`,void 0),F(this,`keyboard`,void 0),F(this,`joystick`,void 0),F(this,`listeners`,new AbortController),F(this,`_mode`,`off`),F(this,`fastToggle`,!1),F(this,`rise`,0),F(this,`zoomTarget`,1),F(this,`walkTo`,null),F(this,`goingTo`,null),F(this,`storyPaused`,!1),F(this,`clickTimer`,0),F(this,`storyRest`,0),this.options=e;let{view:t,camera:n}=e;this.texts=tr(e.language),this.buttons=new zn(e.overlay,this.device,this.texts,{onMouseLook:()=>{this.look.isPointerLocked?this.look.exitPointerLock():this.look.requestPointerLock().then(t=>{t||e.notify(this.texts.mouseLookFailed)})},onFastToggle:e=>{this.fastToggle=e},onZoom:e=>this.zoomBy(e),onRise:e=>{this.rise=e}},e.direction,e.buttons),this.buttons.setVisible(!1);let r=()=>this.buttons.dismissHint();this.keyboard=new Kn(e=>this._mode!==`explore`||Gn(e.target),r),this.keyboard.attach(),this.joystick=this.device.isTouch?new Hn(this.buttons.bottomLeft,r):null,this.joystick?.attach(),t.classList.add(`hc-view`),this.look=new Yn(t,{onTap:(t,n,r)=>{window.clearTimeout(this.clickTimer);let i=()=>{this._mode!==`off`&&e.onTap(t,n)};r&&this._mode===`explore`?this.clickTimer=window.setTimeout(i,dr):i()},onDoubleClick:(t,n)=>{window.clearTimeout(this.clickTimer),this._mode===`explore`&&(this.goTo(t,n)?this.buttons.dismissHint():e.onTap(t,n))},onHover:(t,n)=>e.onHover?.(t,n),onPointerLockChange:t=>{this.buttons.setPointerLocked(t),t&&e.notify(this.texts.mouseLookHint),e.onPointerLockChange?.(t)},onActivity:()=>{this.storyRest=Zn,this._mode===`explore`&&r()},onZoom:e=>this.zoomBy(e)}),this.look.attach();let{signal:i}=this.listeners;document.addEventListener(`pointerlockerror`,()=>e.notify(this.texts.mouseLookFailed),{signal:i}),window.addEventListener(`keydown`,e=>{if(!(this._mode===`off`||e.ctrlKey||e.metaKey||e.altKey||Gn(e.target))){if(e.key===`+`||e.key===`=`)this.zoomBy(On.zoomStep);else if(e.key===`-`||e.key===`_`)this.zoomBy(1/On.zoomStep);else return;e.preventDefault()}},{signal:i}),n.zoom=1}enableWalking(e){this.walkTo?.dispose();let{camera:t,view:n,overlay:r,reducedMotion:i,notify:a}=this.options;this.walkTo=new ur({...e,camera:t,view:n,overlay:r,reducedMotion:i,onNoWay:()=>a(this.texts.cantWalk)})}enableGoingTo(e){this.goingTo?.picker.dispose(),this.goingTo={picker:new Xn(e.renderer,e.scene,this.options.camera),when:e.when,go:e.go}}goTo(e,t){if(this.walkTo&&!this.goingTo?.when?.())return this.walkTo.go(e,t);let n=this.goingTo?.picker.pick(e,t,this.options.view);return n?this.goingTo?.go(n)??!1:!1}get mode(){return this._mode}get pointerLocked(){return this.look.isPointerLocked}setMode(e){if(e===this._mode)return;let t=this._mode;this._mode=e,this.options.view.classList.toggle(`is-looking`,e!==`off`),e!==`explore`&&(this.keyboard.reset(),this.joystick?.release(),this.rise=0,this.look.exitPointerLock()),e===`story`&&t===`explore`&&(this.zoomTarget=1),this.look.consume()}setButtonsVisible(e){this.buttons.setVisible(e),e||this.joystick?.release()}setSettings(e,t){this.look.sensitivity=e,this.look.reverse=t}consume(e){let t=this.look.consume();if(this.walkTo?.update(),this._mode===`off`)return{x:0,y:0,fast:!1,yaw:0,pitch:0,rise:0};this.updateZoom(e);let{zoom:n}=this.options.camera,r={x:0,y:0,fast:!1,yaw:t.yaw/n,pitch:t.pitch/n,rise:0};if(this._mode===`explore`){let e=this.keyboard.intent();r.x=Math.max(-1,Math.min(1,e.x+(this.joystick?.x??0))),r.y=Math.max(-1,Math.min(1,e.y+(this.joystick?.y??0))),r.fast=e.fast||this.fastToggle,r.rise=this.rise}return r}get fieldOfView(){return jn(this.options.camera.aspect)}zoomBy(e){this._mode!==`off`&&(this.zoomTarget=e===0?1:Math.min(On.maxZoom,Math.max(1,this.zoomTarget*e)),this.storyRest=Zn,this.zoomTarget>1&&this._mode===`explore`&&this.buttons.dismissHint())}resetZoom(){let{camera:e}=this.options;this.zoomTarget=1,e.zoom!==1&&(e.zoom=1,e.updateProjectionMatrix(),this.buttons.setZoom(1))}updateZoom(e){let{camera:t,reducedMotion:n}=this.options;this._mode===`story`&&this.zoomTarget>1&&!this.storyPaused&&(this.storyRest-=e,this.storyRest<0&&(this.zoomTarget=1));let r=t.zoom;if(Math.abs(r-this.zoomTarget)<.001)return;let i=this._mode===`story`&&this.zoomTarget===1?2.2:14;t.zoom=n()||Math.abs(r-this.zoomTarget)<.005?this.zoomTarget:r+(this.zoomTarget-r)*(1-Math.exp(-i*e)),t.updateProjectionMatrix(),this.buttons.setZoom(t.zoom)}exitPointerLock(){this.look.exitPointerLock()}setPickable(e){this.options.view.classList.toggle(`is-pickable`,e)}dispose(){window.clearTimeout(this.clickTimer),this.listeners.abort(),this.walkTo?.dispose(),this.goingTo?.picker.dispose(),this.look.detach(),this.keyboard.detach(),this.joystick?.detach(),this.buttons.remove()}};function pr(e,t=!0){let n=tr(e);return{desktop:[n.desktopMove,n.desktopLook,...t?[n.desktopWalk]:[],n.desktopZoom],touch:[n.touchMove,n.touchLook,n.touchZoom]}}var mr=class{constructor(){F(this,`vx`,0),F(this,`vz`,0),F(this,`speedMultiplier`,1),F(this,`path`,null)}get speed(){return Math.hypot(this.vx,this.vz)}get isWalkingPath(){return this.path!==null}walkPath(e){e.length>0&&(this.path={points:e,index:0,autoTurn:!0,best:1/0,stalled:0})}cancelWalk(){this.path=null}looked(){this.path&&(this.path.autoTurn=!1)}stop(){this.vx=this.vz=0,this.path=null}steer(e,t,n,r,i,a=1){let o=Math.min(Math.max(e,0),Dn.maxFrameTime),{x:s,y:c}=t,l=Math.hypot(s,c);l>1&&(s/=l,c/=l);let u=(t.fast?Dn.fastSpeed:Dn.walkSpeed)*this.speedMultiplier*a,d=l>.01;d&&(this.path=null);let f,p,m=d,h=this.path?this.followPath(o,u,n,r,i):null;if(h)f=h.vx,p=h.vz,i=h.yaw,m=!0;else{let e=Math.sin(i),t=Math.cos(i);f=(-e*c+t*s)*u,p=(-t*c-e*s)*u}let g=1-Math.exp(-(m?Dn.acceleration:Dn.deceleration)*o);return this.vx+=(f-this.vx)*g,this.vz+=(p-this.vz)*g,!m&&this.speed<.02&&(this.vx=this.vz=0),i}settle(e,t,n){if(e<=0)return;let r=t/e,i=n/e;Math.hypot(r,i)<this.speed-.05&&(this.vx=r,this.vz=i)}followPath(e,t,n,r,i){let a=this.path;if(!a)return null;let o=a.points[a.index],s=Math.hypot(o.x-n,o.z-r);for(;a.index<a.points.length-1&&s<.7;)o=a.points[++a.index],a.best=1/0,a.stalled=0,s=Math.hypot(o.x-n,o.z-r);let c=a.index===a.points.length-1;if(c&&s<.25)return this.path=null,null;if(s<a.best-.05)a.best=s,a.stalled=0;else if((a.stalled+=e)>1.2)return this.path=null,null;let l=o.x-n,u=o.z-r;a.autoTurn&&s>.3&&(i=Nn(i+Nn(Math.atan2(-l,-u)-i)*(1-Math.exp(-4.5*e))));let d=c?Math.min(t,Math.max(.5,s*2.2)):t;return{vx:l/s*d,vz:u/s*d,yaw:i}}},hr={KeyP:`pause`,KeyM:`mute`,KeyC:`chapters`,KeyV:`verses`,KeyE:`interact`,KeyN:`skip`,KeyB:`prev`,KeyR:`replay`,KeyH:`help`};function gr(e){if(!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`SELECT`||t===`TEXTAREA`||e.isContentEditable}function _r(e){return e instanceof HTMLElement?gr(e)||e.tagName===`BUTTON`||e.tagName===`A`||e.getAttribute(`role`)===`button`||e.tabIndex>=0&&e!==document.body:!1}var vr=class{constructor(e){F(this,`controls`,void 0),F(this,`el`,void 0),F(this,`d`,new En),F(this,`_mode`,`menu`),F(this,`selectCbs`,new Set),F(this,`hoverCbs`,new Set),F(this,`lockCbs`,new Set),F(this,`shortcutCbs`,new Set),F(this,`onKeyDown`,e=>{if(gr(e.target)||e.ctrlKey||e.metaKey||e.altKey)return;let{code:t}=e,n=!_r(e.target)||e.target instanceof Node&&this.el.contains(e.target);this._mode===`cinematic`&&(t===`ArrowLeft`||t===`ArrowRight`)?(e.preventDefault(),this.emitShortcut(t===`ArrowLeft`?`back`:`forward`)):e.repeat||(hr[t]?this.emitShortcut(hr[t]):t===`Slash`&&e.shiftKey?this.emitShortcut(`help`):t===`Enter`&&n?this.emitShortcut(`interact`):t===`Escape`&&!this.pointerLocked?this.emitShortcut(`escape`):t===`Space`&&n&&(e.preventDefault(),this.emitShortcut(`togglePlay`)))}),this.el=e.view,this.controls=new fr({...e,onTap:(e,t)=>{for(let n of[...this.selectCbs])n(e,t)},onHover:(e,t)=>{for(let n of[...this.hoverCbs])n(e,t)},onPointerLockChange:e=>{for(let t of[...this.lockCbs])t(e)}}),this.d.listen(window,`keydown`,this.onKeyDown)}get mode(){return this._mode}get pointerLocked(){return this.controls.pointerLocked}get touchActive(){return this.controls.device.isTouch}setMode(e){e!==this._mode&&(this._mode=e,this.controls.setMode(e===`free`?`explore`:e===`cinematic`?`story`:`off`),e!==`menu`&&this.controls.setButtonsVisible(e===`free`),e!==`free`&&this.controls.setPickable(!1))}setLookSettings(e,t){this.controls.setSettings(e,t)}consume(e){let t=this.controls.consume(e);return{moveX:t.x,moveY:t.y,run:t.fast,lookYaw:t.yaw,lookPitch:t.pitch}}exitPointerLock(){this.controls.exitPointerLock()}onSelect(e){return this.selectCbs.add(e),()=>this.selectCbs.delete(e)}onHover(e){return this.hoverCbs.add(e),()=>this.hoverCbs.delete(e)}onPointerLockChange(e){return this.lockCbs.add(e),()=>this.lockCbs.delete(e)}onShortcut(e){return this.shortcutCbs.add(e),()=>this.shortcutCbs.delete(e)}emitShortcut(e){for(let t of[...this.shortcutCbs])t(e)}dispose(){this.d.dispose(),this.controls.dispose(),this.selectCbs.clear(),this.hoverCbs.clear(),this.lockCbs.clear(),this.shortcutCbs.clear()}},yr=3.2,br=.15,xr=class{constructor(e,t){F(this,`camera`,void 0),F(this,`collision`,void 0),F(this,`position`,new j(6,Ot,24)),F(this,`yaw`,0),F(this,`pitch`,0),F(this,`walker`,new mr),F(this,`tmp`,{x:0,z:0}),F(this,`_speed`,0),F(this,`_surface`,`sand`),F(this,`surfaceTimer`,0),F(this,`euler`,new te(0,0,0,`YXZ`)),this.camera=e,this.collision=t,this.position.y=t.groundHeight(this.position.x,this.position.z)+Ot}get speed(){return this._speed}get walkIntensity(){return Re(this._speed/yr,0,1.6)/1.6}get surface(){return this._surface}get walking(){let{collision:e}=this;return{walker:this.walker,ground:{groundHeight:(t,n)=>e.groundHeight(t,n),isFree:(t,n)=>e.isWalkable(t,n)&&e.isWalkable(t+br,n)&&e.isWalkable(t-br,n)&&e.isWalkable(t,n+br)&&e.isWalkable(t,n-br)},position:()=>({x:this.position.x,z:this.position.z}),place:({x:e,z:t})=>this.teleport(e,t,this.yaw,this.pitch)}}update(e,t){let{walker:n,position:r}=this;if((t.lookYaw!==0||t.lookPitch!==0)&&(this.yaw=Nn(this.yaw+t.lookYaw),this.pitch=Mn(this.pitch+t.lookPitch),n.looked()),e>0){let{x:i,z:a}=r;this.yaw=n.steer(e,{x:t.moveX,y:t.moveY,fast:t.run},i,a,this.yaw),this.collision.move(i,a,n.vx*e,n.vz*e,this.tmp);let o=this.tmp.x-i,s=this.tmp.z-a;n.settle(e,o,s),r.x=this.tmp.x,r.z=this.tmp.z,this._speed=Math.hypot(o,s)/e;let c=this.collision.groundHeight(r.x,r.z)+Ot;c>r.y?r.y+=(c-r.y)*Ge(25,e):r.y+=(c-r.y)*Ge(12,e),r.y=Math.max(r.y,c-.25),this.surfaceTimer-=e,this.surfaceTimer<=0&&(this._surface=this.collision.surfaceAt(r.x,r.z),this.surfaceTimer=.25)}this.writeCamera()}writeCamera(){this.camera.position.copy(this.position),this.euler.set(this.pitch,this.yaw,0,`YXZ`),this.camera.quaternion.setFromEuler(this.euler)}standAt(e,t){this.collision.nearestWalkable(e,t,this.tmp),this.position.set(this.tmp.x,this.collision.groundHeight(this.tmp.x,this.tmp.z)+Ot,this.tmp.z),this.walker.stop(),this._speed=0}teleport(e,t,n,r=0){this.standAt(e,t),this.yaw=n,this.pitch=Mn(r),this.writeCamera()}syncFromCamera(e){this.euler.setFromQuaternion(e.quaternion,`YXZ`),this.yaw=this.euler.y,this.pitch=Mn(this.euler.x),this.standAt(e.position.x,e.position.z),this.writeCamera()}ensureValidPosition(){return!this.collision.isWalkable(this.position.x,this.position.z)&&(this.standAt(this.position.x,this.position.z),!0)}},Sr=Math.PI*2,Cr=class{constructor(e){F(this,`gx`,new Float32Array(4096)),F(this,`gy`,new Float32Array(4096));let t=R(e);for(let e=0;e<4096;e++){let n=t()*Sr;this.gx[e]=Math.cos(n),this.gy[e]=Math.sin(n)}}at(e,t,n,r=n){let i=Math.floor(e),a=Math.floor(t),o=e-i,s=t-a,c=(i%n+n)%n,l=(a%r+r)%r,u=(c+1)%n,d=(l+1)%r,f=(e,t,r,i)=>{let a=e*73+t*1579+n*31&4095;return this.gx[a]*r+this.gy[a]*i},p=o*o*o*(o*(o*6-15)+10),m=s*s*s*(s*(s*6-15)+10),h=f(c,l,o,s),g=f(u,l,o-1,s),_=f(c,d,o,s-1),v=f(u,d,o-1,s-1);return(h+(g-h)*p+(_-h+(h-g-_+v)*p)*m)*1.5}fbm(e,t,n,r,i=.5){let a=0,o=1,s=0,c=n;for(let n=0;n<r;n++)a+=o*this.at(e*c,t*c,c),s+=o,o*=i,c*=2;return a/s}},wr=class{constructor(e,t){F(this,`n`,void 0),F(this,`px`,void 0),F(this,`py`,void 0),F(this,`faces`,void 0),F(this,`out`,[0,0]),this.n=e;let n=R(t);this.px=new Float32Array(e*e),this.py=new Float32Array(e*e);for(let t=0;t<e*e;t++)this.px[t]=n(),this.py[t]=n();this.faces=new Float32Array(e*e*3);for(let e=0;e<this.faces.length;e++)this.faces[e]=n()*2-1}face(e,t){let n=this.n,r=e*n,i=t*n,a=Math.floor(r),o=Math.floor(i),s=9,c=9,l=0,u=0,d=0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let f=((o+e)%n+n)%n*n+((a+t)%n+n)%n,p=a+t+this.px[f]-r,m=o+e+this.py[f]-i,h=Math.max(Math.abs(p),Math.abs(m))*.6+Math.hypot(p,m)*.4;h<s?(c=s,s=h,l=f,u=p,d=m):h<c&&(c=h)}this.out[0]=s,this.out[1]=c;let f=this.faces;return f[l*3]*.5+(f[l*3+1]*u+f[l*3+2]*d)*.9}at(e,t){let n=this.n,r=e*n,i=t*n,a=Math.floor(r),o=Math.floor(i),s=9,c=9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let l=((a+t)%n+n)%n,u=((o+e)%n+n)%n*n+l,d=a+t+this.px[u]-r,f=o+e+this.py[u]-i,p=d*d+f*f;p<s?(c=s,s=p):p<c&&(c=p)}return this.out[0]=Math.sqrt(s),this.out[1]=Math.sqrt(c),this.out}};function Tr(e,t,n){let r=new se(e,t,t,E,ne);return r.wrapS=re,r.wrapT=re,r.magFilter=m,r.minFilter=g,r.generateMipmaps=!0,r.anisotropy=n,r.needsUpdate=!0,r}var Er=e=>Math.round(N(e)*255);function Dr(e,t,n,r,i){let a=new Uint8Array(e*e*4);for(let o=0;o<e;o++){let s=(o+1)%e*e,c=(o+e-1)%e*e;for(let l=0;l<e;l++){let u=(l+1)%e,d=(l+e-1)%e,f=(t[o*e+d]-t[o*e+u])*i,p=(t[c+l]-t[s+l])*i,m=1/Math.sqrt(f*f+p*p+1),h=(o*e+l)*4;a[h]=Er(f*m*.5+.5),a[h+1]=Er(p*m*.5+.5),a[h+2]=Er(n[o*e+l]),a[h+3]=Er(r[o*e+l])}}return a}function Or(e=256){let t=e*e,n=new Cr(101),r=new Cr(202),i=new wr(8,303),a=new wr(18,404),o=new Uint8Array(t*4);for(let t=0,a=0;t<e;t++){let s=t/e;for(let t=0;t<e;t++,a+=4){let c=t/e;o[a]=Er(n.fbm(c,s,4,5,.55)*.85+.5),o[a+1]=Er(r.fbm(c,s,6,5,.55)*.85+.5),o[a+2]=Er(i.at(c,s)[0]),o[a+3]=Er(r.fbm(c,s,32,3,.6)*.8+.5)}}let s=new wr(15,505),c=new Float32Array(t),l=new Float32Array(t),u=new Float32Array(t);for(let t=0,i=0;t<e;t++){let o=t/e;for(let t=0;t<e;t++,i++){let d=t/e,f=n.fbm(d,o,6,5,.62),[p]=a.at(d+f*.01,o),m=(1-P(.1,.27,p+r.at(d*24,o*24,24)*.12))*(r.at(d*9+3.3,o*9,9)>.12),h=r.fbm(d+.4,o,40,3,.7),g=s.face(d+f*.02,o+f*.02),_=P(0,.16,s.out[1]-s.out[0]);c[i]=f*.42+m*.4+h*.2+g*.1+_*.06,l[i]=N(.5+f*.42+h*.42+g*.1-(1-_)*.14),u[i]=m}}let d=Dr(e,c,l,u,5.5),f=new wr(5,909),p=new wr(11,910),m=new wr(29,911);for(let t=0,i=0;t<e;t++){let a=t/e;for(let t=0;t<e;t++,i++){let o=t/e,s=o+n.fbm(o,a,6,4)*.035,d=a+r.fbm(o,a,6,4)*.03,h=n.fbm(s,d,8,5,.62),g=f.face(s,d),_=P(0,.07,f.out[1]-f.out[0]+h*.03),v=p.face(s+.37,d+.11),y=P(0,.1,p.out[1]-p.out[0]+h*.05),b=m.face(s,d+.23),x=P(-.25,.2,r.at(o*4+.6,a*4,4)),S=Math.min(1-(1-_)*(.35+.65*x),1-(1-y)*.6*x);c[i]=g*.42+v*.24+b*.07+h*.3+S*.14,l[i]=N(.5+g*.16+v*.13+b*.08+h*.42-(1-S)*.12),u[i]=S}}let h=Dr(e,c,l,u,6);{let t=R(606),i=[];for(let e=0;e<40;e++){let e=(t()-.5)*4.6+.6,n=2+t()**1.4*17,r=Math.round(Math.cos(e)*n),a=Math.round(Math.sin(e)*n),o=Math.hypot(r,a)||1;i.push([r*Sr,a*Sr,t()*Sr,1/o**1.05])}let a=new wr(7,707),o=new wr(17,808);for(let t=0,s=0;t<e;t++){let d=t/e;for(let t=0;t<e;t++,s++){let f=t/e,p=0;for(let[e,t,n,r]of i){let i=Math.sin(e*f+t*d+n);p+=r*(i*.55+(1-Math.abs(i))*.6-.22)}c[s]=p*.4;let m=f+n.at(f*8,d*8,8)*.045,h=d+r.at(f*8,d*8,8)*.045,[g,_]=a.at(m,h),v=1-P(.02,.3,_-g),[y,b]=o.at(m,h),x=1-P(.02,.42,b-y),S=n.fbm(f,d,5,4,.55)*.5+.5;l[s]=N(v*.5+x*.34+(S-.35)*.55),u[s]=p*.25+.5}}}let g=Dr(e,c,l,u,6);return{noise:Tr(o,e,2),ground:Tr(d,e,4),rock:Tr(h,e,4),water:Tr(g,e,4)}}function kr(e){e.noise.dispose(),e.ground.dispose(),e.rock.dispose(),e.water.dispose()}ce.fog_pars_vertex=`
#ifdef USE_FOG
  varying vec3 vFogRay;
#endif
`,ce.fog_vertex=`
#ifdef USE_FOG
  vFogRay = transpose(mat3(viewMatrix)) * mvPosition.xyz;
#endif
`,ce.fog_pars_fragment=`
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying vec3 vFogRay;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  uniform vec3 uFogSun;
  uniform vec3 uFogSunColor;
  uniform float uFogBase;
  /** rgb: fog colour toward this fragment, a: how much of it covers the fragment. */
  vec4 atmosphericFog() {
    #ifdef FOG_EXP2
      float fd = length(vFogRay);
      vec3 dir = vFogRay / max(fd, 1e-3);
      const float FALL = 0.0052;
      float k = vFogRay.y * FALL;
      float thin = abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0;
      float start = exp(-max(cameraPosition.y - uFogBase, 0.0) * FALL);
      float amount = 1.0 - exp(-fogDensity * fd * start * thin);
      float toSun = max(dot(dir, uFogSun), 0.0);
      return vec4(fogColor + uFogSunColor * (pow(toSun, 6.0) * 0.55 + pow(toSun, 2.0) * 0.12), amount);
    #else
      return vec4(fogColor, smoothstep(fogNear, fogFar, length(vFogRay)));
    #endif
  }
#endif
`,ce.fog_fragment=`
#ifdef USE_FOG
  vec4 fogC = atmosphericFog();
  #ifdef FOG_ADDITIVE
    gl_FragColor.rgb *= 1.0 - fogC.a;
  #else
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogC.rgb, fogC.a);
  #endif
#endif
`;var Ar=new WeakSet;function jr(e){return{uFogSun:e.uFogSun,uFogSunColor:e.uFogSunColor,uFogBase:e.uFogBase}}function Mr(e,t){let n=jr(t);e.traverse(e=>{if(!(e instanceof f||e instanceof u))return;let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t){if(Ar.has(e))continue;if(Ar.add(e),e instanceof le){Object.assign(e.uniforms,n);continue}let t=e.onBeforeCompile.bind(e);e.onBeforeCompile=(e,r)=>{t(e,r),Object.assign(e.uniforms,n)};let r=e.uuid;e.customProgramCacheKey=()=>`nf-${r}`}})}var Nr=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Pr=`
uniform sampler2D tDepth;
uniform vec2 uNearFar;
uniform vec2 uTan;
float viewZ(vec2 uv) {
  float d = texture2D(tDepth, uv).r;
  return uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
}
`,Fr=`
varying vec2 vUv;
uniform vec2 uTexel;
${Pr}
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
`,Ir=`
varying vec2 vUv;
uniform sampler2D tAo;
uniform vec2 uTexel;
${Pr}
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
`,Lr=`
varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
uniform float uThreshold;
vec3 tap(vec2 o) { return min(texture2D(tMap, vUv + o * uTexel).rgb, vec3(24.0)); }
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
`,Rr=`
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
`,zr=`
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
`,Br=`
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
    c += uShaft * s * 0.05;
  }
#endif
  c = aces(c * uExposure);

  // Grade: a touch of contrast and warmth in fair weather, cooler and quieter at night.
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, mix(1.1, 0.94, uCool));
  c = mix(c, c * c * (3.0 - 2.0 * c), mix(0.16, 0.1, uCool));
  vec3 shadowTint = mix(vec3(0.985, 0.995, 1.02), vec3(0.955, 1.0, 1.035), uCool);
  vec3 lightTint = mix(vec3(1.02, 1.005, 0.975), vec3(0.99, 1.0, 1.01), uCool);
  c *= mix(shadowTint, lightTint, smoothstep(0.1, 0.75, l));

  vec2 q = (vUv - 0.5) * vec2(mix(1.0, uAspect, 0.35), 1.0);
  c *= 1.0 - smoothstep(0.25, 1.05, length(q)) * 0.42;

  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`,Vr=5,Hr=class{static supported(e){return e.extensions.has(`EXT_color_buffer_float`)||e.extensions.has(`EXT_color_buffer_half_float`)}constructor(t,n){F(this,`renderer`,void 0),F(this,`scene`,void 0),F(this,`ao`,null),F(this,`aoBlur`,null),F(this,`down`,[]),F(this,`up`,[]),F(this,`quad`,new xe),F(this,`aoMat`,void 0),F(this,`aoBlurMat`,void 0),F(this,`brightMat`,void 0),F(this,`downMat`,void 0),F(this,`upMat`,void 0),F(this,`compositeMat`,void 0),F(this,`size`,new Oe),F(this,`sun`,new j),F(this,`width`,0),F(this,`height`,0),this.renderer=t;let r=n.level===`high`;this.scene=new ye(4,4,{type:a,format:E,minFilter:m,magFilter:m,samples:4,depthBuffer:!0,stencilBuffer:!1}),this.scene.depthTexture=new D(4,4,pe),this.scene.depthTexture.minFilter=c,this.scene.depthTexture.magFilter=c;let i={type:a,format:E,minFilter:m,magFilter:m,wrapS:ie,wrapT:ie,depthBuffer:!1};for(let e=0;e<Vr;e++)this.down.push(new ye(4,4,i));for(let e=0;e<4;e++)this.up.push(new ye(4,4,i));let o={type:ne,format:e,minFilter:m,magFilter:m,depthBuffer:!1};this.ao=new ye(4,4,o),this.aoBlur=new ye(4,4,o);let s=(e,t,n={})=>new le({vertexShader:Nr,fragmentShader:e,uniforms:t,defines:n,depthTest:!1,depthWrite:!1,blending:0,toneMapped:!1}),l={value:new Oe(.3,5e3)},u={value:new Oe(1,1)},d={value:this.scene.depthTexture},f={value:new Oe};this.aoMat=s(Fr,{tDepth:d,uNearFar:l,uTan:u,uTexel:f},{AO_SAMPLES:r?11:7}),this.aoBlurMat=s(Ir,{tDepth:d,uNearFar:l,uTan:u,uTexel:f,tAo:{value:this.ao.texture}}),this.brightMat=s(Lr,{tMap:{value:this.scene.texture},uTexel:{value:new Oe},uThreshold:{value:.95}}),this.downMat=s(Rr,{tMap:{value:null},uTexel:{value:new Oe}}),this.upMat=s(zr,{tMap:{value:null},tFine:{value:null},uTexel:{value:new Oe}});let p={USE_AO:``};r&&(p.USE_SHAFTS=``),this.compositeMat=s(Br,{uPixel:{value:new Oe(1,1)},tMap:{value:this.scene.texture},tBloom:{value:this.up[0].texture},tAo:{value:this.aoBlur.texture},uExposure:{value:1},uBloom:{value:.3},uCool:{value:0},uAspect:{value:1},uSunUv:{value:new Oe},uShaft:{value:new M(0,0,0)}},p)}get target(){return this.scene}resize(){this.renderer.getDrawingBufferSize(this.size);let e=Math.max(8,Math.floor(this.size.x)),t=Math.max(8,Math.floor(this.size.y));if(e===this.width&&t===this.height)return;this.width=e,this.height=t,this.scene.setSize(e,t);let n=Math.ceil(e/2),r=Math.ceil(t/2);this.ao?.setSize(n,r),this.aoBlur?.setSize(n,r),this.aoMat.uniforms.uTexel.value.set(1/n,1/r);for(let e=0;e<Vr;e++)this.down[e].setSize(Math.max(2,n>>e),Math.max(2,r>>e));for(let e=0;e<4;e++)this.up[e].setSize(Math.max(2,n>>e),Math.max(2,r>>e))}pass(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.quad.render(this.renderer)}render(e,t,n){this.resize();let r=this.renderer;r.setRenderTarget(this.scene),r.render(e,t);let i=r.info.autoReset;r.info.autoReset=!1;let a=Math.tan(t.fov*Math.PI/360)/t.zoom;this.aoMat.uniforms.uTan.value.set(a*t.aspect,a),this.aoMat.uniforms.uNearFar.value.set(t.near,t.far),this.ao&&this.aoBlur&&(this.pass(this.aoMat,this.ao),this.pass(this.aoBlurMat,this.aoBlur)),this.brightMat.uniforms.uTexel.value.set(1/this.width,1/this.height),this.pass(this.brightMat,this.down[0]);for(let e=1;e<Vr;e++){let t=this.down[e-1];this.downMat.uniforms.tMap.value=t.texture,this.downMat.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.downMat,this.down[e])}for(let e=3;e>=0;e--){let t=e===3?this.down[4]:this.up[e+1];this.upMat.uniforms.tMap.value=t.texture,this.upMat.uniforms.tFine.value=this.down[e].texture,this.upMat.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.upMat,this.up[e])}let o=this.compositeMat.uniforms;o.uPixel.value.set(1/this.width,1/this.height),o.uExposure.value=n.exposure,o.uCool.value=N(n.cool),o.uAspect.value=this.width/this.height,o.uBloom.value=.22+N(n.cool)*.1,this.sun.copy(n.sunDir).multiplyScalar(1e3).add(t.position).project(t);let s=+(this.sun.z<1&&n.sunDir.y>0),c=1-P(.9,1.7,Math.max(Math.abs(this.sun.x),Math.abs(this.sun.y)));o.uSunUv.value.set(this.sun.x*.5+.5,this.sun.y*.5+.5),o.uShaft.value.copy(n.sunColor).multiplyScalar(s*c*(1-P(.2,.9,n.veil))),this.pass(this.compositeMat,null),r.info.autoReset=i}dispose(){this.scene.depthTexture?.dispose(),this.scene.dispose(),this.ao?.dispose(),this.aoBlur?.dispose();for(let e of[...this.down,...this.up])e.dispose();for(let e of[this.aoMat,this.aoBlurMat,this.brightMat,this.downMat,this.upMat,this.compositeMat])e.dispose();this.quad.dispose()}},Ur=1e3,Wr=4,Gr=48,Kr=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];function qr(e,t,n){let r=0;for(;r<e.length-2&&n>e[r+1];)r++;let i=n=>(t[n+1]-t[n])/(e[n+1]-e[n]),a=t=>{if(t===0)return i(0);if(t===e.length-1)return i(t-1);let n=i(t-1),r=i(t);return n*r<=0?0:2*n*r/(n+r)},o=e[r+1]-e[r],s=Math.min(1,Math.max(0,(n-e[r])/o)),c=s*s,l=c*s;return(2*l-3*c+1)*t[r]+(l-2*c+s)*o*a(r)+(3*c-2*l)*t[r+1]+(l-c)*o*a(r+1)}var Jr=class{constructor(){F(this,`volumes`,[]),F(this,`grounded`,!1)}add(e){return this.volumes.push(e),this}limb(e,t,n,r,i){let[a,o,s]=e,c=i.flat??1,l=1/c,u=(t[0]-a)*l,d=t[1]-o,f=t[2]-s,p=u*u+d*d+f*f||1e-6;return this.add({...i,k:i.k??.08,cx:(a+t[0])/2,cy:(o+t[1])/2,cz:(s+t[2])/2,cr:Math.sqrt(p)/2+Math.max(n,r),dist:(e,t,i)=>{let m=(e-a)*l,h=t-o,g=i-s,_=Math.min(1,Math.max(0,(m*u+h*d+g*f)/p)),v=m-u*_,y=h-d*_,b=g-f*_,x=Math.sqrt(v*v+y*y+b*b),S=c===1||x<1e-6?1:Math.sqrt(v*v*c*c+y*y+b*b)/x;return(x-(n+(r-n)*_))*S}})}blob(e,t,n,r=0){let i=Math.cos(r),a=Math.sin(r),[o,s,c]=[1/t[0],1/t[1],1/t[2]],l=-Math.min(t[0],t[1],t[2]);return this.add({...n,k:n.k??.08,cx:e[0],cy:e[1],cz:e[2],cr:Math.max(t[0],t[1],t[2]),dist:(t,n,r)=>{let u=(t-e[0])*o,d=n-e[1],f=r-e[2],p=(d*i+f*a)*s,m=(f*i-d*a)*c,h=Math.sqrt(u*u+p*p+m*m),g=u*o,_=p*s,v=m*c,y=Math.sqrt(g*g+_*_+v*v);return y<1e-6?l:h*(h-1)/y}})}loft(e,t,n,r){let i=Math.hypot(t[0],t[1],t[2]),[a,o,s]=[t[0]/i,t[1]/i,t[2]/i],c=Math.sqrt(1-a*a),[l,u,d]=[c,-o*a/c,-s*a/c],[f,p,m]=[o*d-s*u,s*l-a*d,a*u-o*l],[h,g,_]=e,v=n.map(e=>e[0]),y=v[0],b=v[v.length-1],x=Gr,S=new Float32Array(49),C=new Float32Array(49),w=new Float32Array(49),T=new Float32Array(49),E=0,[D,ee,O]=[1,2,3].map(e=>n.map(t=>t[e]));for(let e=0;e<=x;e++){let t=y+(b-y)*e/x,n=qr(v,D,t),r=qr(v,ee,t);S[e]=(n+r)/2,C[e]=Math.max(.004,(n-r)/2),w[e]=Math.max(.004,qr(v,O,t)),E=Math.max(E,Math.abs(n),Math.abs(r),w[e])}let te=(b-y)/x;for(let e=0;e<=x;e++){let t=Math.max(0,e-1),n=Math.min(x,e+1),r=(n-t)*te,i=Math.max(Math.abs(C[n]-C[t])+Math.abs(S[n]-S[t]),Math.abs(w[n]-w[t]))/r;T[e]=1/Math.sqrt(1+i*i)}let k=(y+b)/2;return this.add({...r,k:r.k??.08,cx:h+a*k,cy:g+o*k,cz:_+s*k,cr:Math.hypot((b-y)/2,E),dist:(e,t,n)=>{let r=e-h,i=t-g,c=n-_,v=r*a+i*o+c*s,E=Math.min(x,Math.max(0,(v-y)/te)),D=Math.min(47,E|0),ee=E-D,O=w[D]+(w[D+1]-w[D])*ee,k=C[D]+(C[D+1]-C[D])*ee,ne=S[D]+(S[D+1]-S[D])*ee,A=(r*l+i*u+c*d)/O,j=(r*f+i*p+c*m-ne)/k,re=Math.sqrt(A*A+j*j),ie=Math.sqrt(A*A/(O*O)+j*j/(k*k)),ae=(ie<1e-6?-Math.min(O,k):re*(re-1)/ie)*(T[D]+(T[D+1]-T[D])*ee),oe=v<y?y-v:v-b;return oe<=0?Math.max(ae,oe):ae>0?Math.sqrt(ae*ae+oe*oe):oe}})}field(e,t,n,r){let i=Ur;for(let a of e){let e=a.dist(a.mirror&&t<0?-t:t,n,r);if(a.relief&&Math.abs(e)<.14&&(e+=a.relief(t,n,r)),a.carve){let t=Math.max(a.k-Math.abs(i+e),0)/a.k;i=Math.max(i,-e)+t*t*a.k*.25}else{let t=Math.max(a.k-Math.abs(i-e),0)/a.k;i=Math.min(i,e)-t*t*a.k*.25}}return this.grounded?Math.max(i,-n):i}near(e,t,n,r,i){return this.volumes.filter(a=>{let o=(a.mirror?Math.abs(e):e)-a.cx,s=t-a.cy,c=n-a.cz;return Math.sqrt(o*o+s*s+c*c)-a.cr<i+r+a.k+.05})}build(e){this.grounded=e.grounded??!1;let t=[],n=[],r=[],i=[],a=[];e.parts.forEach((o,s)=>this.mesh(o,e.parts.slice(0,s),e,t,n,r,i,a));let o=new fe;return o.setAttribute(`position`,new k(new Float32Array(t),3)),o.setAttribute(`normal`,new k(new Float32Array(n),3)),o.setAttribute(`color`,new k(new Float32Array(r),3)),e.tagName&&o.setAttribute(e.tagName,new k(new Float32Array(i),4)),o.setIndex(a),o}mesh(e,t,n,r,i,a,o,s){let{cell:c}=e,l=n.symmetric??!1,u=Math.ceil(e.hi[0]/c),d=l?[-u*c,e.lo[1],e.lo[2]]:e.lo,f=l?u*2+1:Math.ceil((e.hi[0]-d[0])/c)+1,p=Math.ceil((e.hi[1]-d[1])/c)+1,m=Math.ceil((e.hi[2]-d[2])/c)+1,h=l?u:0,g=(e,t,n)=>(n*p+t)*f+e,_=new Float32Array(f*p*m),v=Math.ceil((f-h)/Wr),y=Math.ceil(p/Wr),b=Math.ceil(m/Wr),x=Array(v*y*b),S=Wr/2*c*Math.sqrt(3),C=1.5;for(let e=0;e<b;e++)for(let t=0;t<y;t++)for(let n=0;n<v;n++){let[r,i,a]=[h+n*Wr,t*Wr,e*Wr],o=d[0]+(r+C)*c,s=d[1]+(i+C)*c,u=d[2]+(a+C)*c,b=this.field(this.volumes,o,s,u),w=Math.abs(b)>S*2+.03?void 0:this.near(o,s,u,S*2,Math.max(b,0)+S);w&&(x[(e*y+t)*v+n]=w);for(let e=a;e<Math.min(m,a+Wr);e++)for(let t=i;t<Math.min(p,i+Wr);t++)for(let n=r;n<Math.min(f,r+Wr);n++){let r=w?this.field(w,d[0]+n*c,d[1]+t*c,d[2]+e*c):b;_[g(n,t,e)]=r,l&&(_[g(f-1-n,t,e)]=r)}}let w=(e,n,r)=>t.some(t=>{let i=c*1.8;return e>t.lo[0]+i&&e<t.hi[0]-i&&n>t.lo[1]+i&&n<t.hi[1]-i&&r>t.lo[2]+i&&r<t.hi[2]-i}),T=new Int32Array(f*p*m).fill(-1),E=r.length/3,D=[],ee=[],O=new Float32Array(8);for(let e=0;e<m-1;e++)for(let n=0;n<p-1;n++)for(let r=h;r<f-1;r++){let i=0;for(let t=0;t<8;t++)O[t]=_[g(r+(t&1),n+(t>>1&1),e+(t>>2))],O[t]<0&&(i|=1<<t);if(i===0||i===255||t.length&&w(d[0]+(r+.5)*c,d[1]+(n+.5)*c,d[2]+(e+.5)*c))continue;let a=0,o=0,s=0,l=0;for(let[e,t]of Kr){let n=O[e],r=O[t];if(n<0==r<0)continue;let i=n/(n-r);a+=(e&1)+((t&1)-(e&1))*i,o+=(e>>1&1)+((t>>1&1)-(e>>1&1))*i,s+=(e>>2)+((t>>2)-(e>>2))*i,l++}T[g(r,n,e)]=D.length/3,D.push(d[0]+(r+a/l)*c,d[1]+(n+o/l)*c,d[2]+(e+s/l)*c),ee.push((e/Wr|0)*(y*v)+(n/Wr|0)*v+((r-h)/Wr|0))}let te=D.length/3,k=c*.55,ne=Math.max(4*Math.max(...n.parts.map(e=>e.cell)),.09),A={x:0,y:0,z:0,nx:0,ny:0,nz:0,color:new M,tags:[0,0,0,0]};for(let e=0;e<te;e++){let t=D[e*3],s=D[e*3+1],l=D[e*3+2],u=x[ee[e]]??this.volumes,d=this.field(u,t,s,l),f=this.field(u,t+k,s,l)-d,p=this.field(u,t,s+k,l)-d,m=this.field(u,t,s,l+k)-d,h=Math.hypot(f,p,m)||1;A.nx=f/h,A.ny=p/h,A.nz=m/h;let g=Math.min(c*.4,Math.max(-c*.4,d));t=A.x=Math.sign(t)*Math.max(0,Math.abs(t-A.nx*g)),s=A.y=s-A.ny*g,l=A.z=l-A.nz*g;let _=0,[v,y,b]=[0,0,0];A.tags.fill(0);for(let e of u){let n=Math.abs(e.dist(e.mirror?Math.abs(t):t,s,l));if(e.carve&&n>c)continue;let r=Math.exp(-Math.max(n-.004,0)/e.k*6)+1e-9;if(_+=r,v+=e.color.r*r,y+=e.color.g*r,b+=e.color.b*r,e.tags)for(let t=0;t<4;t++)A.tags[t]+=e.tags[t]*r}A.color.setRGB(v/_,y/_,b/_);for(let e=0;e<4;e++)A.tags[e]/=_;n.finish?.(A);let S=.42+.58*Math.min(1,Math.max(0,this.field(u,t+A.nx*ne,s+A.ny*ne,l+A.nz*ne)/ne));r.push(t,s,l),i.push(A.nx,A.ny,A.nz),a.push(A.color.r*S,A.color.g*S,A.color.b*S),o.push(...A.tags)}if(l){for(let e=0;e<te;e++){let t=(E+e)*3;r.push(-r[t],r[t+1],r[t+2]),i.push(-i[t],i[t+1],i[t+2]),a.push(a[t],a[t+1],a[t+2]);let n=(E+e)*4;o.push(o[n],o[n+1],o[n+2],o[n+3])}for(let e=0;e<m-1;e++)for(let t=0;t<p-1;t++)for(let n=h;n<f-1;n++){let r=T[g(n,t,e)];r>=0&&(T[g(f-2-n,t,e)]=r+te)}}let j=(e,t,n,r,i)=>{e<0||t<0||n<0||r<0||(i?s.push(E+e,E+n,E+t,E+t,E+n,E+r):s.push(E+e,E+t,E+n,E+t,E+r,E+n))};for(let e=0;e<m-1;e++)for(let t=0;t<p-1;t++)for(let n=0;n<f-1;n++){let r=_[g(n,t,e)]<0;t>0&&e>0&&r!==_[g(n+1,t,e)]<0&&j(T[g(n,t-1,e-1)],T[g(n,t,e-1)],T[g(n,t-1,e)],T[g(n,t,e)],!r),n>0&&e>0&&r!==_[g(n,t+1,e)]<0&&j(T[g(n-1,t,e-1)],T[g(n,t,e-1)],T[g(n-1,t,e)],T[g(n,t,e)],r),n>0&&t>0&&r!==_[g(n,t,e+1)]<0&&j(T[g(n-1,t-1,e)],T[g(n,t-1,e)],T[g(n-1,t,e)],T[g(n,t,e)],!r)}}},Yr={hide:-1,hair:0,wool:1,horn:2,eye:3},Xr=class{constructor(){F(this,`geometries`,[])}push(e,t,n,r,i,a){let o=e.length/3,s=new fe;s.setAttribute(`position`,new k(new Float32Array(e),3)),s.setAttribute(`normal`,new k(new Float32Array(t),3)),s.setAttribute(`color`,new k(new Float32Array(n),3));let c=new Float32Array(o*4),l=new Float32Array(o);for(let e=0;e<o;e++)c.set(i,e*4),l[e]=typeof a==`number`?a:a[e];s.setAttribute(`aTag`,new k(c,4)),s.setAttribute(`aTail`,new k(l,1)),s.setIndex(r),this.geometries.push(s)}tube(e,t,n){let r=new De(e.map(e=>new j(...e))),i=n.steps??e.length*5,a=r.computeFrenetFrames(i),o=new j,s=new M;for(let e of n.both?[1,-1]:[1]){let c=[],l=[],u=[],d=[],f=[];for(let p=0;p<=i;p++){let m=p/i;r.getPointAt(m,o);let h=m*(t.length-1),g=Math.min(t.length-2,Math.floor(h)),_=t[g]+(t[g+1]-t[g])*(h-g);n.rings&&(_*=1+(n.ringDepth??.1)*Math.abs(Math.sin(m*Math.PI*n.rings))*(1-m));let v=a.normals[p],y=a.binormals[p];s.copy(n.color),n.tip&&s.lerp(n.tip,N((m-.55)/.4));for(let t=0;t<=9;t++){let r=t/9*Math.PI*2,[a,h]=[Math.cos(r),Math.sin(r)*(n.flat??1)];if(c.push((o.x+(v.x*a+y.x*h)*_)*e,o.y+(v.y*a+y.y*h)*_,o.z+(v.z*a+y.z*h)*_),l.push((v.x*a+y.x*h)*e,v.y*a+y.y*h,v.z*a+y.z*h),u.push(s.r,s.g,s.b),f.push(n.tail?m:0),p<i&&t<9){let n=p*10+t,r=n+9+1;e>0?d.push(n,n+1,r,n+1,r+1,r):d.push(n,r,n+1,n+1,r,r+1)}}}this.push(c,l,u,d,[0,0,n.coat??Yr.hair,0],f)}return this}ear(e,t,n,r,i){let a=new j(t[0]-e[0],t[1]-e[1],t[2]-e[2]),o=a.length();a.normalize();let s=new j(...r);s.addScaledVector(a,-s.dot(a)).normalize();let c=new j().crossVectors(a,s),l=i.curl??1.15,u=i.shape??.4,d=new j;for(let t of[1,-1])for(let r of[1,-1]){let f=[],p=[],m=[],h=[];for(let g=0;g<=9;g++){let _=g/9,v=(_<u?.55+.45*Math.sin(_/u*Math.PI/2):Math.cos((_-u)/(1-u)*Math.PI/2)**(i.round??.8))*n+.0015,y=l*(1.35-_*.7),b=(i.bend??0)*_*_*o;for(let n=0;n<=8;n++){let l=n/8*2-1,u=l*y,x=v/Math.max(.6,Math.sin(Math.min(y,Math.PI/2))),S=Math.sin(u)*x,C=(1-Math.cos(u))*x-.0035*r,w=e[0]+a.x*_*o+c.x*S+s.x*C,T=e[1]+a.y*_*o+c.y*S+s.y*C-b,E=e[2]+a.z*_*o+c.z*S+s.z*C;d.set(0,0,0).addScaledVector(c,Math.sin(u)).addScaledVector(s,-Math.cos(u)).multiplyScalar(r),f.push(w*t,T,E),p.push(d.x*t,d.y,d.z);let D=r>0?i.outer:i.inner,ee=r>0?1:.55+.45*Math.abs(l);if(m.push(D.r*ee,D.g*ee,D.b*ee),g<9&&n<8){let e=g*9+n,i=e+8+1;t*r>0?h.push(e,i,e+1,e+1,i,i+1):h.push(e,e+1,i,e+1,i+1,i)}}}this.push(f,p,m,h,[0,0,Yr.hair,0],0)}return this}eyes(e,t,n,r,i){let a=new j(...n).normalize(),o=new j,[s,c]=[12,18];for(let n of[1,-1]){let l=[],u=[],d=[],f=[],p=new j(0,1,0).cross(a).normalize(),m=new j().crossVectors(a,p);for(let h=0;h<=s;h++){let g=h/s*Math.PI;for(let _=0;_<=c;_++){let v=_/c*Math.PI*2;o.copy(a).multiplyScalar(Math.cos(g)).addScaledVector(p,Math.sin(g)*Math.cos(v)).addScaledVector(m,Math.sin(g)*Math.sin(v)),l.push((e[0]+o.x*t)*n,e[1]+o.y*t,e[2]+o.z*t),u.push(o.x*n,o.y,o.z);let y=i&&h>2&&h<6?i:r;if(d.push(y.r,y.g,y.b),h<s&&_<c){let e=h*(c+1)+_,t=e+c+1;n>0?f.push(e,t,e+1,e+1,t,t+1):f.push(e,e+1,t,e+1,t+1,t)}}}this.push(l,u,d,f,[0,0,Yr.eye,0],0)}return this}locks(e,t,n,r,i,a){let o=new De(e.map(e=>new j(...e))),s=R(a.seed??7),c=[],l=[],u=[],d=[],f=[],p=new j,m=new j,h=new M;for(let e=0;e<t;e++){let g=(e+s()*.9)/t,_=e%2?1:-1;o.getPointAt(N(g),p),o.getTangentAt(N(g),m);let v=n[0]+(n[1]-n[0])*s(),y=(a.spread??.05)*(.5+s()*.7)*_,b=r*(.7+s()*.6),x=s()*6,S=.75+s()*.4,C=c.length/3;for(let e=0;e<=4;e++){let t=e/4,n=Math.sin(Math.min(1,t*1.7)*(Math.PI/2)),r=p.x+y*n+Math.sin(x+t*3)*.004,o=p.y+i[1]*v*t+(a.lie??.02)*Math.sin(t*Math.PI)*.8,s=p.z+i[2]*v*t+Math.sin(x*2+t*4)*.012,g=b*(1-t*t*.92)*.5;c.push(r,o-m.y*g,s-m.z*g,r,o+m.y*g,s+m.z*g),l.push(_*.95,.3-t*.2,-m.z*.25,_*.95,.3-t*.2,m.z*.25),h.copy(a.color).lerp(a.tip??a.color,t).multiplyScalar(S*(.72+.4*t)),u.push(h.r,h.g,h.b,h.r,h.g,h.b);let w=a.tail??0;if(f.push(w,w),e<4){let t=C+e*2;_>0?d.push(t,t+1,t+2,t+1,t+3,t+2):d.push(t,t+2,t+1,t+1,t+2,t+3)}}}return this.push(c,l,u,d,a.tag??[0,0,Yr.hair,0],f),this}brush(e,t,n,r,i,a,o=3){let s=R(o),c=[],l=[],u=[],d=[],f=[];for(let o=0;o<r;o++){let p=o/r*Math.PI*2+s()*.6,m=s()*.45,h=.75+s()*.35,g=n*(.5+s()*.4),_=.7+s()*.5,v=c.length/3,[y,b]=[Math.cos(p),Math.sin(p)];for(let r=0;r<=6;r++){let o=r/6,p=m+(h-m)*o,x=n*Math.sin(Math.min(1,.12+o*.95)*Math.PI)**.7*(.65+s()*.1),S=e[0]+(t[0]-e[0])*p+y*x,C=e[1]+(t[1]-e[1])*p,w=e[2]+(t[2]-e[2])*p+b*x,T=g*(1-o*.85)*.5;c.push(S-b*T,C,w+y*T,S+b*T,C,w-y*T),l.push(y,.15,b,y,.15,b);let E=_*(.8+o*.35);u.push(i.r*E,i.g*E,i.b*E,i.r*E,i.g*E,i.b*E);let D=a+(1.25-a)*p;if(f.push(D,D),r<6){let e=v+r*2;d.push(e,e+2,e+1,e+1,e+2,e+3)}}}return this.push(c,l,u,d,[0,0,Yr.hair,0],f),this}flap(e,t,n,r,i){let[a,o]=[14,16],s=new M;for(let c of[1,-1]){let l=[],u=[],d=[],f=[];for(let p=0;p<=a;p++){let m=p/a;for(let h=0;h<=o;h++){let g=h/o,_=.5-.1*m-.28*m**4,v=(_+(-.42-.34*Math.sin(Math.min(1,m*1.15)*Math.PI)*(1-m*.35)+.1*m-_)*g)*t,y=m*n*(1-.22*(2*g-.8)**2),b=Math.sin(g*9+m*3)*.03*m*m+Math.sin(g*17-m*4)*.012*m,x=.1*Math.sin(m*1.9)+m*m*.1+b;if(l.push((e[0]+x*1.3)*c,e[1]+v,e[2]-y*.86),s.copy(r).lerp(i,N(m*1.3-.6)*(.5+.5*Math.sin(g*21+m*13))),u.push(s.r,s.g,s.b),f.push(m),p<a&&h<o){let e=p*(o+1)+h,t=e+o+1;c>0?d.push(e,t,e+1,e+1,t,t+1):d.push(e,e+1,t,e+1,t+1,t)}}}let p=new fe;p.setAttribute(`position`,new k(new Float32Array(l),3)),p.setIndex(d),p.computeVertexNormals(),this.push(l,Array.from(p.getAttribute(`normal`).array),u,d,[0,0,Yr.hide,0],0);let m=this.geometries[this.geometries.length-1].getAttribute(`aTag`);f.forEach((e,t)=>m.setW(t,e))}return this}rig(e,t){e.setAttribute(`aTail`,new k(new Float32Array(e.getAttribute(`position`).count),1));let n=[e,...this.geometries],r=Te(n);for(let e of n)e.dispose();if(!r)throw Error(`animal geometry merge failed`);let i=r.getAttribute(`position`),a=r.getAttribute(`aTag`),o=r.getAttribute(`aTail`),s=i.count,c=new Float32Array(s*4),l=new Float32Array(s*2),u=new Float32Array(s*4),d=new Float32Array(s*4),f=t.poll[0]-t.neck[0],p=t.poll[1]-t.neck[1],m=f*f+p*p,h=[t.front,t.back].map((e,t)=>{let n=-1/0,r=1/0,o=0,c=0,l=0,u=0;for(let d=0;d<s;d++){if((t?a.getY(d):a.getX(d))<.9)continue;let s=i.getY(d);s<e.ankle*.22&&(n=Math.max(n,i.getZ(d)),r=Math.min(r,i.getZ(d)),l+=Math.abs(i.getX(d)),u++),Math.abs(s-e.ankle)<e.ankle*.25&&(o+=i.getZ(d),c++)}if(!u||!c)throw Error(`no foot under the leg`);let d=[e.ankle,o/c],f=e.hip[1]+(d[1]-e.hip[1])*(e.hip[0]-e.knee[0])/(e.hip[0]-d[0]),p=e.fold??(t?-1:1),m=f+p*Math.max(p*(e.knee[1]-f),.014*e.hip[0]);return{hip:e.hip,knee:[e.knee[0],m],ankle:d,toe:n,heel:r,x:l/u}}),g={x:[h[0].x,h[1].x],z:[(h[0].toe+h[0].heel)/2,(h[1].toe+h[1].heel)/2],half:[(h[0].toe-h[0].heel)/2,(h[1].toe-h[1].heel)/2],legs:[h[0],h[1]]};for(let e=0;e<s;e++){let n=a.getX(e),r=a.getY(e),s=Math.max(n,r),g=n>=r?h[0]:h[1];s>.02&&(c.set([(n>=r?1:3)+(i.getX(e)>0?0:1),g.ankle[0],g.ankle[1],g.knee[1]],e*4),l.set([g.toe,g.heel],e*2),u.set([g.hip[0],g.hip[1],g.knee[0],N(s)],e*4));let _=N(((i.getY(e)-t.neck[0])*f+(i.getZ(e)-t.neck[1])*p)/m),v=i.getZ(e),y=t.carried===void 0?_:N((v-t.neck[1])/(t.carried-t.neck[1])),b=v>t.neck[1]-.45*Math.sqrt(m)?y*y*(3-2*y)*(1-N(s))*(t.nod??1):0;d.set([b,o.getX(e),a.getZ(e),a.getW(e)],e*4)}return r.deleteAttribute(`aTag`),r.deleteAttribute(`aTail`),r.setAttribute(`aLeg`,new k(c,4)),r.setAttribute(`aSole`,new k(l,2)),r.setAttribute(`aHip`,new k(u,4)),r.setAttribute(`aMove`,new k(d,4)),r.computeBoundingSphere(),r.userData.stance=g,r}};function Zr(e,t){let n=t[1]-e[1],r=t[2]-e[2],i=Math.hypot(n,r),[a,o]=[n/i,r/i];return{origin:e,dir:[0,a,o],at:(t,n=0,r=0)=>[r,e[1]+a*t+o*n,e[2]+o*t-a*n]}}function Qr(e,t){let{x:n,front:r,back:i,elbow:a,stifle:o,bone:s}=t,c=s*t.muscle,l=t.coat??0,u=(e,n)=>({color:t.upper,mirror:!0,k:n,tags:[e,0,l,0],relief:t.relief}),d=(e,n)=>({color:t.upper,mirror:!0,k:n,tags:[0,e,l,0],relief:t.relief}),f=(e,n,r=1)=>({color:t.lower,mirror:!0,k:n,flat:r,tags:e?[0,1,0,0]:[1,0,0,0]}),p=t.withers-a;return e.limb([n*.92,a+p*.78,r-a*.13],[n*1.14,a+p*.28,r+a*.14],c*2.7,c*3.4,{...u(.22,c*3),flat:.55}),e.limb([n*1.16,a+p*.3,r+a*.13],[n*1.1,+a,r-a*.09],c*3.3,c*2.8,{...u(.6,c*2.6),flat:.6}),e.limb([n*1.08,a*.99,r-a*.05],[n,a*.58,r+a*.018],c*2.75,s*1.45,{...u(1,c*1.8),flat:.8}),e.blob([n*1.1,a*.88,r+a*.015],[c*1.75,a*.15,c*2.3],u(1,c*1.4)),e.blob([n,a*.548,r+a*.024],[s*1.42,a*.056,s*1.55],f(0,s*1.2)),e.limb([n,a*.51,r+a*.014],[n,a*.2,r],s*1.02,s*.94,f(0,s,.88)),e.limb([n,a*.5,r-a*.02],[n,a*.2,r-a*.026],s*.62,s*.62,f(0,s*.9)),$r(e,n,r,a,s,t,f(0,s)),e.blob([n*.92,t.croup-o*.2,i+o*.13],[c*3.7,o*.22,o*.25],d(.2,c*3),.3),e.limb([n*.98,t.croup-o*.3,i+o*.03],[n*1.12,o*.99,i+o*.25],c*5,c*4.1,{...d(.6,c*3.4),flat:.55}),e.limb([+n,o*1.12,i-o*.03],[n*1.06,o*.9,i+o*.07],c*3.7,c*2.4,{...d(.8,c*3.6),flat:.6}),e.limb([n*1.1,o*.97,i+o*.25],[n,o*.62,i-o*.012],c*3.3,s*1.46,{...d(1,c*3.6),flat:.72}),e.blob([n*1.08,o*.84,i+o*.13],[c*1.5,o*.15,c*2.1],d(1,c*2),-.55),e.limb([n*1.02,o*.88,i+o*.05],[n,o*.65,i-o*.066],c*1.9,Math.max(s*.74,.0125),f(1,s*1.6)),e.blob([n,o*.592,i-o*.018],[s*1.3,o*.058,s*1.75],f(1,s*1.2)),e.limb([n,o*.65,i-o*.07],[n,o*.54,i-o*.046],s*.72,s*.86,f(1,s)),e.limb([n,o*.55,i-o*.022],[n,o*.19,i-o*.004],s*1.12,+s,f(1,s,.88)),e.limb([n,o*.54,i-o*.05],[n,o*.19,i-o*.03],s*.66,s*.62,f(1,s*.9)),$r(e,n,i,a,s,t,f(1,s)),{front:{hip:[a*1.12,r+a*.02],knee:[a*.548,r+a*.024],ankle:a*.18},back:{hip:[o*1.22,i+o*.1],knee:[o*.595,i-o*.03],ankle:a*.18}}}function $r(e,t,n,r,i,a,o){e.blob([t,r*.18,n-r*.004],[i*1.22,i*1.4,i*1.36],o),e.limb([t,r*.165,n+r*.004],[t,r*.075,n+r*.045],i*.98,i*1.14,o);let s=a.hoof,c=o.tags??[0,0,0,0],l={color:a.horn,mirror:!0,k:i*.35,tags:[c[0],c[1],Yr.horn,0]},u=Math.min(r*.075,s*1.25);if(a.cloven)for(let a of[-1,1])e.limb([t+a*s*.4,u,n+r*.045],[t+a*s*.46,0,n+r*.05+s*.35],s*.52,s*.62,l),e.blob([t+a*i*.7,r*.13,n-r*.035],[i*.45,i*.6,i*.45],l);else e.limb([t,u,n+r*.045],[t,0,n+r*.045+s*.3],s*.82,s*1.05,l)}function ei(e,t){let{x:n,front:r,back:i,elbow:a,stifle:o,bone:s}=t,c=s*t.muscle,l=(e,n)=>({color:t.color,mirror:!0,k:n,tags:[e,0,0,0],relief:t.relief}),u=(e,n)=>({color:t.color,mirror:!0,k:n,tags:[0,e,0,0],relief:t.relief}),d=t.withers-a;e.limb([n*.82,a+d*.86,r-a*.16],[n*1.05,a+d*.36,r+a*.16],c*1.9,c*2.3,{...l(.25,c*2),flat:.6}),e.limb([n*1.06,a+d*.36,r+a*.14],[n*1.06,a*.98,r-a*.14],c*2.2,c*1.95,{...l(.65,c*1.6),flat:.7}),e.limb([n*1.05,a*.96,r-a*.12],[n,a*.3,r-a*.02],c*1.9,s*1.05,l(1,c*1.2)),e.limb([n,a*.32,r-a*.02],[n,t.paw[1]*1.1,r],s*1.04,s*1.08,l(1,s*.8)),ti(e,n,r,t,[1,0,0,0]);let f=o*(.5-.3*t.flatFooted);return e.blob([n*.86,t.croup-o*.24,i+o*.2],[c*2.1,o*.32,o*.34],u(.25,c*2),.3),e.limb([n*.98,t.croup-o*.34,i+o*.12],[n*1.08,o*.98,i+o*.36],c*3,c*2.2,{...u(.65,c*2),flat:.6}),e.limb([n*1.06,o*.98,i+o*.32],[n,f,i-o*.12],c*1.9,s*.98,{...u(1,c*1.4),flat:.8}),e.limb([n,f*1.06,i-o*.15],[n,f*.9,i-o*.11],s*.72,s*.9,u(1,s*.8)),e.limb([n,f,i-o*.12],[n,t.paw[1]*1.05,i-o*.01],s*.9,s*.98,u(1,s*.8)),ti(e,n,i,t,[0,1,0,0]),{front:{hip:[a*1.15,r],knee:[a*.55,r-a*.05],ankle:a*.16},back:t.flatFooted>.5?{hip:[o*1.2,i+o*.2],knee:[o*.7,i+o*.16],ankle:o*.14,fold:1}:{hip:[o*1.2,i+o*.2],knee:[f,i-o*.12],ankle:o*.14}}}function ti(e,t,n,r,i){let[a,o,s]=r.paw,c={color:r.pawColor,mirror:!0,k:o*.55,tags:i};e.blob([t,o*.75,n+s*.1],[a*.95,o*.95,s*.8],c);for(let l=0;l<4;l++){let u=(l-1.5)/1.5,d=t+u*a*.7,f=n+s*(.82-.16*u*u);e.blob([d,o*.58,f],[a*.29,o*.62,s*.34],{...c,k:o*.16}),e.limb([d,o*.55,f+s*.26],[d,o*.2,f+s*.42],o*.16,o*.07,{color:r.claw,mirror:!0,k:o*.08,tags:[i[0],i[1],Yr.horn,0]})}}var W=e=>new M().setHex(e),ni=W(854022),ri=W(1708816),ii=(e,t,n=1)=>(r,i,a)=>-e*(.5+.55*z.noise(r*t+5+a*t*.4,(i*n+a*.35)*t)+.45*z.noise(a*t*1.7+3,(i*n-r)*t*1.7+9)),ai=(e,t)=>(n,r,i)=>-e*(.5+.5*(z.noise(n*t+5,r*t)+z.noise(r*t+31,i*t)+z.noise(i*t+57,n*t))),oi=(e,t,n,r=.6)=>1-P(n*r,n,Math.hypot(Math.abs(e.x)-t[0],e.y-t[1],e.z-t[2]));function si(e,t,n,r,i,a){let o=N(-e.ny*.9+.1)*(1-P(i,a,e.y));e.color.lerp(n,o*r),e.color.lerp(t,P(.45,1,e.ny)*.35*r)}function ci(e,t){let{line:n,stations:r,color:i}=t,a=r[r.length-1][0];e.loft(n.origin,n.dir,r,{color:i,k:.03});let[o,s,c,l]=t.eye;e.blob(n.at(o*.92,s-l*3.6,c*.72),[l*1.6,l*3.3,l*3.6],{color:i,mirror:!0,k:l*1.5}),e.blob(n.at(o-l*.25,s+l*1,c*.94),[l*.8,l*.6,l*1.7],{color:i,mirror:!0,k:l*.7}),e.blob(n.at(o,s,c*1.06),[l*.8,l*.85,l*1.15],{color:ri,mirror:!0,k:l*.6,carve:!0});let[u,d,f,p]=t.nostril;e.blob(n.at(u-p*.4,d+p*.5,f*.9),[p*1.2,p*1.5,p*1.7],{color:t.muzzle,mirror:!0,k:p}),e.blob(n.at(u+p*.5,d,f*1.12),[p*.75,p*1.05,p*.6],{color:ri,mirror:!0,k:p*.4,carve:!0});let[m,h]=t.mouth;e.limb(n.at(a*m,h*.9,c*.95),n.at(+a,h,.01),.004,.005,{color:ri,mirror:!0,k:.008,carve:!0})}function li(e,t,n,r=2.4){let{origin:i,dir:a}=t.line,o=(e.y-i[1])*a[1]+(e.z-i[2])*a[2],s=(e.y-i[1])*a[2]-(e.z-i[2])*a[1];Math.abs(s)<t.stations[t.stations.length-1][0]*.24&&e.color.lerp(t.muzzle,P(t.muzzleFrom,t.muzzleFrom+.07,o)),n&&e.color.lerp(n,.85*oi(e,t.line.at(t.eye[0],t.eye[1],t.eye[2]),t.eye[3]*r))}function ui(e,t,n=.25,r){let[i,a,o,s]=t.eye;return e.eyes(t.line.at(i,a,o-s*.42),s,[1,.12,n],ni,r)}function di(e,t,n,r){let[i,a,o]=t.hi;return e.build({parts:[{...t.head,cell:t.head.cell*n},{lo:[-i,0,t.loZ],hi:[i,t.feet.top,o],cell:t.feet.cell*n},{lo:[-i,0,t.loZ],hi:[i,a,o],cell:t.cell*n}],symmetric:!0,grounded:!0,tagName:`aTag`,finish:r})}function fi(e,t){let{q:n,donkey:r}=e,i=(e,t,r=0)=>[r*n,e*n,t*n],a=e=>e.map(([e,t,r,i])=>[e*n,t*n,r*n,i*n]),o=new Jr,s=t=>({color:e.body,k:t*n}),c=r?.035:0;o.loft([0,0,0],[0,0,1],a([[-.81,1.2,1.08,.04],[-.75,1.33,.99,.13],[-.62,1.43,.94,.215],[-.44,1.485,.9,.25],[-.22,1.455,.86-c,.25],[0,1.41,.79-c,.27+c],[.18,1.42,.75-c*.6,.262+c],[.35,1.48-c,.745,.222],[.5,1.46-c,.78,.19],[.63,1.36,.88,.165],[.72,1.22,1,.07]]),s(.08));let l=Zr(i(1.2,.46),i(r?1.84:1.92,r?.98:1));o.loft(l.origin,l.dir,a([[0,.29,-.25,.14],[.2,.25,-.215,.112],[.42,.2,-.16,.085],[.64,.145,-.115,.068],[.82,.11,-.09,.06],[.92,.06,-.06,.045]]),s(.09)),o.blob(i(1.1,.62,.075),i(.17,.13,.085),{...s(.07),mirror:!0}),o.blob(i(1.36,-.36,.17),i(.05,.09,.05),{...s(.08),mirror:!0}),o.blob(i(1.18,-.24,.3),i(.12,.08,.05),{...s(.08),mirror:!0,carve:!0});let u=r?1.08:1,d={line:Zr(i(r?1.86:1.95,r?1:1.01),i(r?1.36:1.42,r?1.38:1.4)),stations:a([[-.02,.03,-.05,.035],[.05,.075,-.115,.072],[.14,.088,-.15,.083],[.24,.085,-.148,.081],[.34,.07,-.112,.066],[.45,.058,-.078,.05],[.54,.054,-.062,.047],[.6*u,.05,-.06,.052],[.645*u,.03,-.045,.04],[.665*u,.005,-.02,.02]]),color:e.body,muzzle:e.muzzle,muzzleFrom:.47*n,nostril:[.6*u*n,.018*n,.042*n,.015*n],eye:[.2*n,.04*n,.078*n,.021*n],mouth:[.83,-.022*n]};ci(o,d);let f=Qr(o,{x:.135*n,front:.42*n,back:-.66*n,elbow:.89*n,stifle:.97*n,withers:1.46*n,croup:1.45*n,bone:(r?.027:.0285)*n,muscle:r?.86:1,hoof:(r?.046:.056)*n,upper:e.body,lower:e.points,horn:W(2827294)}),p={neck:[1.2*n,.46*n],poll:[1.95*n,+n],nod:.75,...f},m=W(0xd6cdbd),h=di(o,{hi:i(2.1,1.52,.34),loZ:-.94*n,cell:.027*n,head:{lo:i(1.3,.92,-.16),hi:i(2.12,1.54,.16),cell:.0125*n},feet:{top:.86*n,cell:.0175*n}},t,t=>{if(r){si(t,e.mane,m,.95,.72*n,1.02*n);let r=1-P(.012,.03,Math.abs(t.x));t.z<.5*n&&t.y>1.2*n&&t.color.lerp(e.mane,r*.85);let i=1-P(.014,.036,Math.abs(t.z-.36*n));t.color.lerp(e.mane,i*P(1.02*n,1.12*n,t.y)*.85),li(t,d,W(0xb3aa9b),2.3)}else si(t,e.points,W(8017467),.5,.85*n,1.1*n),t.color.lerp(e.points,Math.max(t.tags[0],t.tags[1])*(1-P(.42*n,.68*n,t.y))*.9),li(t,d,e.points,2.2)}),g=ui(new Xr,d),_=d.line;return r?(g.ear(_.at(.03*n,.06*n,.045*n),i(2.15,.93,.12),.043*n,[.55,.05,.8],{outer:e.body.clone().multiplyScalar(.85),inner:W(0xb7a999),shape:.5,curl:1.25}),g.locks([i(1.55,.42),i(1.72,.66),i(1.9,.86),i(1.98,.98)],90,[.05*n,.075*n],.03*n,[0,-1,0],{color:e.mane,spread:.014,lie:.1}),g.tube([i(1.38,-.78),i(1.3,-.88),i(1,-.92),i(.72,-.91)],[.032*n,.026*n,.018*n,.014*n],{color:e.body,tail:!0}),g.brush(i(.82,-.915),i(.46,-.91),.034*n,26,e.mane,.8)):(g.ear(_.at(.02*n,.062*n,.045*n),i(2.13,.985,.065),.03*n,[.45,0,.9],{outer:e.body,inner:W(3811872),shape:.42,curl:1.3}),g.locks([i(1.52,.4),i(1.7,.6),i(1.92,.8),i(2.02,.94)],330,[.2*n,.37*n],.036*n,[0,-.95,.06],{color:e.mane,spread:.082*n,lie:.03,tip:e.mane.clone().multiplyScalar(1.5)}),g.locks([i(2.03,.98),i(2.03,1.06)],22,[.16*n,.24*n],.026*n,[0,-.8,.52],{color:e.mane,spread:.028,seed:12}),g.tube([i(1.39,-.76),i(1.4,-.85),i(1.27,-.93),i(1.05,-.95)],[.036*n,.034*n,.03*n,.02*n],{color:e.mane,tail:!0}),g.brush(i(1.4,-.86),i(.5,-.99),.075*n,74,e.mane,.1)),g.rig(h,p)}var pi=[{name:`camel`,stride:1.9,print:`camel`,length:2.6,neck:[1.45,.6],pair:[0xffffff,0xe6d8c6],build(e=1){let t=W(0xad8a5e),n=W(8150075),r=W(0xc2a57c),i=new Jr,a=ai(.014,16);i.loft([0,0,0],[0,0,1],[[-.82,1.48,1.34,.04],[-.72,1.62,1.22,.13],[-.54,1.74,1.22,.19],[-.32,1.84,1.16,.235],[-.05,1.88,1.04,.28],[.2,1.86,.97,.28],[.42,1.81,.98,.235],[.58,1.72,1.06,.19],[.7,1.58,1.2,.12],[.76,1.44,1.3,.04]],{color:t,k:.1}),i.loft([0,1.84,-.06],[0,1,-.12],[[-.12,.42,-.4,.23],[.05,.32,-.33,.19],[.2,.2,-.22,.13],[.3,.1,-.13,.08],[.35,.03,-.05,.03]],{color:t.clone().lerp(n,.6),k:.2,relief:a}),i.blob([0,1.01,.44],[.1,.09,.13],{color:n,k:.08});let o=(e,t,n,r,a)=>i.limb(e,t,n,r,{color:a,k:.09,flat:.62});o([0,1.5,.56],[0,1.38,.86],.235,.17,t),o([0,1.38,.86],[0,1.5,1.14],.17,.135,t),o([0,1.5,1.14],[0,1.78,1.32],.135,.11,t),o([0,1.78,1.32],[0,2.1,1.38],.11,.092,t),i.limb([0,1.24,.82],[0,1.4,1.2],.08,.075,{color:n,k:.08,relief:ii(.03,14,.4),flat:.7}),i.limb([0,1.4,1.2],[0,1.8,1.42],.07,.05,{color:n,k:.06,relief:ii(.025,14,.4),flat:.7});let s={line:Zr([0,2.17,1.36],[0,2.02,1.84]),stations:[[-.05,.03,-.05,.035],[.03,.075,-.1,.07],[.12,.082,-.115,.078],[.21,.068,-.1,.066],[.3,.056,-.078,.05],[.39,.055,-.07,.05],[.46,.05,-.07,.056],[.505,.03,-.055,.046],[.525,0,-.03,.02]],color:t,muzzle:W(0xa58460),muzzleFrom:.4,nostril:[.45,.03,.034,.014],eye:[.155,.032,.072,.022],mouth:[.62,-.03]};ci(i,s),i.blob(s.line.at(.02,.085,0),[.045,.03,.06],{color:n,k:.03,relief:ii(.012,26)});let c=Qr(i,{x:.155,front:.46,back:-.56,elbow:1.14,stifle:1.2,withers:1.74,croup:1.72,bone:.036,muscle:.86,hoof:.07,upper:t,lower:r,horn:W(7164212)});for(let[e,t]of[[.46,0],[-.56,1]]){let r=t?[0,1,0,0]:[1,0,0,0];i.blob([.155,.035,e+.09],[.088,.042,.115],{color:W(9071173),mirror:!0,k:.03,tags:r}),i.blob([.17,.62,t?e+.02:e+.055],[.036,.05,.034],{color:n,mirror:!0,k:.03,tags:r})}let l=di(i,{hi:[.4,2.36,1.92],loZ:-.9,cell:.032,head:{lo:[-.15,1.92,1.27],hi:[.15,2.34,1.93],cell:.0125},feet:{top:1.06,cell:.022}},e,e=>{si(e,n,r,.55,1,1.5),li(e,s,r,2.2),e.tags[2]=Math.max(e.tags[2],P(1.98,2.1,e.y)*(e.z<.4?.5:0))});return ui(new Xr,s).ear(s.line.at(0,.06,.055),[.105,2.33,1.3],.026,[.7,0,.7],{outer:n,inner:W(4863268),shape:.55}).tube([[0,1.56,-.78],[0,1.45,-.88],[0,1.2,-.9],[0,1,-.89]],[.036,.028,.02,.014],{color:t,tail:!0}).brush([0,1.1,-.9],[0,.82,-.9],.03,24,n,.7).rig(l,{neck:[1.45,.6],poll:[2.15,1.36],nod:.35,...c})}},{name:`cattle`,stride:1.25,print:`cloven`,length:2.4,neck:[1.12,.6],pair:[0xffffff,0xd9b48c],build(e=1){let t=W(6044971),n=W(3022874),r=W(0xb08b68),i=new Jr;i.loft([0,0,0],[0,0,1],[[-.88,1.24,1.12,.04],[-.82,1.32,1,.14],[-.64,1.36,.88,.215],[-.42,1.35,.76,.275],[-.15,1.31,.66,.325],[.12,1.31,.62,.32],[.36,1.37,.63,.262],[.52,1.36,.64,.22],[.66,1.28,.7,.17],[.75,1.15,.8,.07]],{color:t,k:.09}),i.blob([.2,1.31,-.46],[.055,.05,.09],{color:t,mirror:!0,k:.09}),i.blob([.085,1.33,-.8],[.04,.04,.05],{color:t,mirror:!0,k:.06}),i.blob([.33,1.14,-.36],[.05,.11,.1],{color:t,mirror:!0,k:.1,carve:!0}),i.blob([0,1.38,.42],[.09,.08,.2],{color:n,k:.12});let a=Zr([0,1.1,.5],[0,1.32,1.06]);i.loft(a.origin,a.dir,[[0,.27,-.36,.165],[.18,.225,-.31,.135],[.36,.17,-.22,.115],[.52,.13,-.15,.1],[.6,.08,-.08,.07]],{color:n,k:.1}),i.limb([0,1.08,.98],[0,.82,.68],.1,.17,{color:n,k:.14,flat:.24});let o={line:Zr([0,1.46,1.08],[0,1.07,1.44]),stations:[[-.03,.03,-.06,.06],[.04,.07,-.12,.108],[.14,.082,-.14,.116],[.24,.076,-.13,.098],[.35,.066,-.095,.078],[.44,.062,-.075,.074],[.5,.054,-.07,.078],[.54,.03,-.05,.062],[.56,0,-.02,.03]],color:n,muzzle:W(2759961),muzzleFrom:.46,nostril:[.505,.022,.05,.017],eye:[.17,.042,.104,.023],mouth:[.72,-.03]};ci(i,o),i.blob(o.line.at(-.02,.05,0),[.1,.045,.05],{color:n,k:.04,relief:ii(.012,24)});let s=Qr(i,{x:.185,front:.42,back:-.68,elbow:.75,stifle:.82,withers:1.34,croup:1.36,bone:.034,muscle:.98,hoof:.066,cloven:!0,upper:t,lower:n,horn:W(2300952)}),c=W(0xcdb393),l=W(0xcfc4a8),u=di(i,{hi:[.42,1.62,1.55],loZ:-.98,cell:.03,head:{lo:[-.2,.98,1],hi:[.2,1.6,1.56],cell:.0145},feet:{top:.7,cell:.0195}},e,e=>{si(e,n,r,.6,.66,.95),li(e,o,void 0);let t=(e.y-o.line.origin[1])*o.line.dir[1]+(e.z-o.line.origin[2])*o.line.dir[2];e.z>1.2&&e.color.lerp(c,P(.385,.42,t)*(1-P(.455,.48,t))*.8);let i=Math.max(e.tags[0],e.tags[1]);e.color.lerp(n,i*(1-P(.3,.6,e.y))*.6)});return ui(new Xr,o,.3).tube([o.line.at(0,.035,.085),[.2,1.52,1.08],[.33,1.58,1.13],[.39,1.72,1.2],[.35,1.87,1.24]],[.04,.038,.032,.022,.004],{color:l,tip:n,coat:Yr.horn,both:!0,rings:9,ringDepth:.05,steps:26}).ear(o.line.at(.05,0,.1),[.31,1.38,1],.052,[.1,-.25,.95],{outer:t,inner:W(0x9a7a60),shape:.5,curl:1}).tube([[0,1.32,-.84],[0,1.27,-.93],[0,.95,-.95],[0,.6,-.93]],[.036,.03,.02,.014],{color:t,tail:!0}).brush([0,.72,-.935],[0,.32,-.92],.042,34,n,.8).rig(u,{neck:[1.12,.6],poll:[1.42,1.08],nod:.55,...s})}},{name:`horse`,stride:1.5,print:`hoof`,length:2.3,neck:[1.2,.46],pair:[0xffffff,0xcfa27c],build:(e=1)=>fi({q:1,body:W(5978663),points:W(1774866),muzzle:W(2760732),mane:W(1380623),donkey:!1},e)},{name:`donkey`,stride:1.08,print:`hoof`,length:1.7,neck:[.88,.34],pair:[0xffffff,0xd8c6b0],build:(e=1)=>fi({q:.735,body:W(8747888),points:W(9800574),muzzle:W(0xc4bcae),mane:W(3025189),donkey:!0},e)},{name:`sheep`,stride:.72,print:`cloven`,length:1.1,neck:[.6,.3],pair:[0xffffff,0xeadfcb],build(e=1){let t=W(0xc9bfa8),n=W(5913126),r=new Jr,i={color:t,k:.06,relief:ai(.011,18),tags:[0,0,1,0]};r.loft([0,0,0],[0,0,1],[[-.43,.62,.5,.05],[-.38,.73,.39,.145],[-.22,.765,.32,.195],[0,.755,.29,.215],[.18,.75,.3,.195],[.31,.73,.37,.15],[.38,.66,.5,.06]],i),r.limb([0,.62,.26],[0,.8,.45],.145,.09,{...i,k:.1,flat:.86}),r.blob([0,.5,-.45],[.115,.16,.06],{...i,k:.05}),r.blob([.045,.39,-.46],[.055,.07,.045],{...i,mirror:!0,k:.03});let a={line:Zr([0,.885,.49],[0,.7,.7]),stations:[[-.03,.02,-.03,.03],[.02,.043,-.055,.05],[.07,.05,-.066,.052],[.13,.048,-.056,.044],[.19,.04,-.042,.034],[.24,.03,-.036,.031],[.265,.014,-.024,.022],[.275,0,-.01,.01]],color:n,muzzle:W(3876896),muzzleFrom:.215,nostril:[.252,.012,.016,.006],eye:[.085,.022,.047,.0125],mouth:[.76,-.012]};ci(r,a),r.blob([0,.905,.465],[.055,.035,.05],{...i,k:.03,relief:ai(.009,24)});let o=Qr(r,{x:.092,front:.22,back:-.29,elbow:.42,stifle:.45,withers:.7,croup:.72,bone:.0155,muscle:.85,hoof:.027,cloven:!0,upper:n,lower:n,horn:W(2366487)}),s=di(r,{hi:[.26,1.06,.8],loZ:-.55,cell:.0165,head:{lo:[-.1,.6,.45],hi:[.1,1,.79],cell:.0082},feet:{top:.36,cell:.0098}},e,e=>{li(e,a),e.tags[2]>.5&&e.color.multiplyScalar(.86+.16*P(.35,.7,e.y))});return ui(new Xr,a,.2).ear(a.line.at(.02,.012,.045),[.15,.765,.49],.03,[.2,-.3,.9],{outer:n,inner:W(9069392),shape:.55,bend:.25}).rig(s,{neck:[.6,.3],poll:[.87,.49],nod:.6,...o})}},{name:`goat`,stride:.76,print:`cloven`,length:1.1,neck:[.62,.26],pair:[0xffffff,0xe0b48c],build(e=1){let t=W(3023648),n=W(7031861),r=W(7826008),i=new Jr,a={color:t,k:.05,relief:ii(.007,30,.35)};i.loft([0,0,0],[0,0,1],[[-.42,.66,.56,.03],[-.37,.72,.48,.09],[-.22,.745,.41,.125],[0,.725,.36,.15],[.17,.735,.36,.14],[.29,.745,.4,.108],[.36,.67,.5,.05]],a);let o=Zr([0,.62,.25],[0,.95,.46]);i.loft(o.origin,o.dir,[[0,.13,-.13,.085],[.14,.095,-.1,.065],[.28,.07,-.075,.052],[.4,.045,-.05,.042]],{...a,k:.06});let s={line:Zr([0,.985,.455],[0,.835,.67]),stations:[[-.03,.02,-.03,.028],[.02,.045,-.052,.045],[.07,.048,-.062,.048],[.13,.038,-.05,.038],[.19,.03,-.038,.029],[.235,.026,-.034,.029],[.258,.012,-.022,.02],[.268,0,-.01,.01]],color:t,muzzle:n,muzzleFrom:.18,nostril:[.246,.01,.016,.006],eye:[.08,.022,.044,.0125],mouth:[.76,-.012]};ci(i,s);let c=Qr(i,{x:.085,front:.24,back:-.3,elbow:.44,stifle:.47,withers:.72,croup:.73,bone:.0152,muscle:.92,hoof:.026,cloven:!0,upper:t,lower:t,horn:W(1840402)}),l=di(i,{hi:[.22,1.1,.78],loZ:-.5,cell:.0155,head:{lo:[-.09,.76,.41],hi:[.09,1.09,.77],cell:.0082},feet:{top:.35,cell:.0095}},e,e=>{li(e,s),e.color.lerp(n,.8*oi(e,s.line.at(.13,.03,.026),.055,.3)),e.color.lerp(n,Math.max(e.tags[0],e.tags[1])*(1-P(.16,.3,e.y))*.8)});return ui(new Xr,s,.2,W(0xa9782f)).tube([s.line.at(.02,.035,.022),[.034,1.11,.44],[.055,1.22,.36],[.085,1.27,.24],[.12,1.24,.13]],[.023,.021,.018,.012,.003],{color:r,tip:ri,coat:Yr.horn,both:!0,rings:16,ringDepth:.16,flat:.62,steps:34}).ear(s.line.at(.03,.01,.042),[.125,.79,.475],.032,[.15,.1,1],{outer:t,inner:n,shape:.6,bend:.1}).locks([s.line.at(.15,-.045),s.line.at(.215,-.03)],16,[.09,.15],.016,[0,-1,.05],{color:t,spread:.008,tip:n}).locks([[0,.7,-.38],[0,.69,-.1],[0,.69,.12],[0,.7,.32]],230,[.16,.27],.017,[0,-1,-.12],{color:t,spread:.142,seed:21,lie:.02}).locks([[0,.58,-.36],[0,.54,-.1],[0,.53,.14],[0,.57,.31]],240,[.15,.28],.016,[0,-1,-.12],{color:t,spread:.15,seed:22,tip:n.clone().multiplyScalar(.45),lie:.02}).locks([[0,.92,.4],[0,.78,.3],[0,.72,.2]],120,[.12,.2],.015,[0,-1,-.1],{color:t,spread:.08,seed:23,lie:.02}).tube([[0,.7,-.39],[0,.78,-.44],[0,.85,-.44]],[.02,.018,.012],{color:t,tail:!0}).brush([0,.74,-.42],[0,.9,-.47],.02,20,t,.3).rig(l,{neck:[.62,.26],poll:[.97,.45],nod:.6,...c})}},{name:`gazelle`,stride:.92,print:`cloven`,length:1.2,neck:[.74,.26],pair:[0xffffff,0xf1dcc0],build(e=1){let t=W(0xa8804f),n=W(0xe8dfcd),r=W(4992795),i=new Jr,a={color:t,k:.05};i.loft([0,0,0],[0,0,1],[[-.41,.76,.68,.025],[-.36,.84,.6,.08],[-.22,.87,.57,.11],[-.04,.85,.52,.12],[.13,.85,.49,.118],[.26,.86,.51,.093],[.34,.78,.61,.04]],a);let o=Zr([0,.75,.24],[0,1.13,.44]);i.loft(o.origin,o.dir,[[0,.115,-.115,.07],[.14,.075,-.08,.05],[.28,.052,-.055,.038],[.43,.036,-.04,.032]],{...a,k:.05});let s={line:Zr([0,1.165,.435],[0,1.045,.62]),stations:[[-.025,.018,-.025,.024],[.018,.038,-.042,.038],[.06,.042,-.05,.041],[.11,.033,-.042,.031],[.16,.026,-.031,.023],[.2,.022,-.026,.022],[.218,.01,-.017,.015],[.226,0,-.008,.008]],color:t,muzzle:r,muzzleFrom:.196,nostril:[.208,.009,.013,.005],eye:[.068,.017,.038,.0125],mouth:[.8,-.01]};ci(i,s);let c=Qr(i,{x:.068,front:.24,back:-.29,elbow:.56,stifle:.6,withers:.83,croup:.84,bone:.0112,muscle:1.12,hoof:.0185,cloven:!0,upper:t,lower:t,horn:ri}),l=di(i,{hi:[.17,1.24,.71],loZ:-.47,cell:.0145,head:{lo:[-.075,.98,.38],hi:[.075,1.23,.71],cell:.007},feet:{top:.55,cell:.0088}},e,e=>{let t=1-Math.max(e.tags[0],e.tags[1]),i=.615+.05*Math.max(0,-e.z-.05),a=1-P(i-.02,i+.004,e.y),o=+(e.z<.3&&e.z>-.33);e.color.lerp(r,o*t*P(i-.02,i,e.y)*(1-P(i+.05,i+.085,e.y))*.85),e.color.lerp(n,a*t),e.color.lerp(n,P(.35,.8,-e.nz)*P(-.32,-.37,e.z)*P(.5,.62,e.y)),e.color.lerp(n,P(.3,.8,-Math.sign(e.x)*e.nx)*.9*(1-t)),e.color.lerp(n,P(.5,.9,e.nz)*P(.3,.42,e.z)*(1-P(.9,1.05,e.y))*.85);let c=(e.y-s.line.origin[1])*s.line.dir[1]+(e.z-s.line.origin[2])*s.line.dir[2];if(c>-.02&&e.y>.98){let t=P(0,.05,c)*P(.99,1.07,e.y),i=(e.y-s.line.origin[1])*s.line.dir[2]-(e.z-s.line.origin[2])*s.line.dir[1],a=1-P(.006,.012,Math.abs(i-(.034-c*.09))),o=1-P(.005,.011,Math.abs(i-(.014-c*.09)));e.color.lerp(r,o*P(.07,.09,c)*.8),e.color.lerp(n,a*.8*t),e.color.lerp(n,(1-P(-.03,-.018,i))*.85*t)}li(e,s,n,1.9)});return ui(new Xr,s,.2).tube([s.line.at(.02,.028,.017),[.028,1.28,.4],[.055,1.39,.33],[.07,1.48,.32],[.052,1.55,.35]],[.0135,.0135,.011,.008,.002],{color:W(2826780),tip:ri,coat:Yr.horn,both:!0,rings:18,ringDepth:.22,steps:40}).ear(s.line.at(0,.014,.033),[.1,1.28,.375],.027,[.75,0,.65],{outer:t,inner:n,shape:.5,curl:1.1}).tube([[0,.82,-.38],[0,.79,-.42],[0,.72,-.43]],[.012,.01,.007],{color:r,tail:!0}).brush([0,.8,-.42],[0,.66,-.43],.014,16,ri,.3).rig(l,{neck:[.74,.26],poll:[1.15,.44],nod:.5,...c})}},{name:`lion`,stride:1.08,print:`paw`,length:2,neck:[.88,.5],pair:[0xffffff,0xf0e0c4],build(e=1){let t=W(0xa68252),n=W(5979426),r=W(2891027),i=W(0xdcc49a),a=new Jr,o={color:t,k:.08};a.loft([0,0,0],[0,0,1],[[-.8,.9,.78,.035],[-.73,.98,.68,.11],[-.55,1.03,.63,.155],[-.3,1.01,.62,.165],[-.02,.985,.55,.19],[.22,1.01,.51,.195],[.42,1.06,.52,.17],[.58,1.02,.62,.13],[.66,.92,.74,.05]],o),a.limb([0,.92,.5],[0,1.1,.82],.19,.13,{...o,flat:.85});let s=ii(.055,10,.55),c=(e,t=n)=>({color:t,k:e,relief:s,tags:[0,0,.35,1]});a.blob([0,1.08,.74],[.21,.255,.155],c(.06),-.25),a.blob([0,1.08,.55],[.19,.2,.2],c(.08)),a.blob([0,.84,.66],[.165,.2,.15],c(.07,r)),a.blob([0,.66,.54],[.12,.14,.14],c(.07,r));let l={color:t,k:.035};a.loft([0,1.15,.78],[0,-.22,1],[[0,.1,-.11,.1],[.08,.108,-.115,.108],[.17,.085,-.11,.098],[.25,.052,-.1,.072],[.32,.042,-.09,.062],[.37,.032,-.078,.052],[.395,.01,-.05,.03]],l);let u=Zr([0,1.15,.78],[0,1.15-.22*.4,1.18]);a.blob(u.at(.15,-.045,.075),[.034,.055,.06],{...l,mirror:!0}),a.blob(u.at(.325,-.026,.034),[.036,.032,.048],{color:i,k:.02,mirror:!0}),a.blob(u.at(.335,-.082,0),[.036,.024,.036],{color:i,k:.02}),a.blob(u.at(.385,.018,0),[.027,.017,.016],{color:r,k:.008,tags:[0,0,1.6,0]}),a.blob(u.at(.19,.062,.054),[.026,.011,.034],{...l,mirror:!0,k:.022}),a.blob(u.at(.226,.036,.06),[.016,.011,.014],{color:r,mirror:!0,k:.01,carve:!0}),a.limb(u.at(.392,-.004,0),u.at(.38,-.045,0),.004,.004,{color:r,k:.008,carve:!0}),a.limb(u.at(.378,-.05,.004),u.at(.29,-.066,.064),.005,.004,{color:r,mirror:!0,k:.009,carve:!0});let d=ei(a,{x:.135,front:.4,back:-.6,elbow:.62,stifle:.62,withers:1.02,croup:1.02,bone:.052,muscle:1,paw:[.068,.062,.1],flatFooted:0,color:t,pawColor:t,claw:W(3812384)}),f=di(a,{hi:[.32,1.46,1.24],loZ:-.88,cell:.0225,head:{lo:[-.15,.94,.86],hi:[.15,1.36,1.24],cell:.0098},feet:{top:.24,cell:.0115}},e,e=>{let t=1-e.tags[3];si(e,n,i,.7*t,.6,.95),e.color.lerp(i,.55*t*oi(e,u.at(.24,.016,.06),.036,.2)),e.color.lerp(r,.9*t*oi(e,u.at(.215,.044,.05),.014,.3))});return new Xr().eyes(u.at(.211,.036,.051),.0165,[.42,.02,.9],ni,W(0xc48a2a)).ear(u.at(.055,.08,.085),[.142,1.29,.815],.034,[.35,0,.94],{outer:t.clone().multiplyScalar(.8),inner:t.clone().multiplyScalar(.45),shape:.66,curl:.85,round:.5}).tube([[0,.95,-.76],[0,.86,-.88],[0,.58,-.96],[0,.36,-1],[0,.32,-1.12]],[.034,.028,.022,.018,.014],{color:t,tail:!0}).brush([0,.34,-1.04],[0,.31,-1.3],.05,40,r,.8).rig(f,{neck:[.88,.5],poll:[1.13,.8],nod:.55,...d})}},{name:`bear`,stride:.9,print:`paw`,length:1.9,neck:[.8,.52],pair:[0xffffff,0xd9c2a4],build(e=1){let t=W(6112561),n=W(3943457),r=W(0xa98a63),i=new Jr,a=ai(.013,24),o={color:t,k:.1,relief:a,tags:[0,0,.3,0]};i.loft([0,0,0],[0,0,1],[[-.76,.82,.68,.05],[-.68,.94,.56,.17],[-.45,1.01,.45,.27],[-.15,1.02,.37,.305],[.14,1.05,.37,.29],[.36,1.1,.43,.24],[.52,1.06,.52,.2],[.64,.95,.64,.1]],o),i.blob([0,1.05,.34],[.15,.1,.18],o),i.limb([0,.86,.5],[0,.93,.82],.23,.155,{...o,flat:.88});let s={color:t,k:.05,relief:ai(.004,40),tags:[0,0,.2,0]},c=Zr([0,.97,.78],[0,.83,1.22]);i.loft(c.origin,c.dir,[[-.02,.1,-.12,.11],[.08,.125,-.13,.135],[.18,.108,-.12,.122],[.25,.06,-.1,.085],[.33,.048,-.076,.058],[.41,.044,-.064,.048],[.455,.03,-.05,.038],[.475,.005,-.03,.018]],s),i.blob(c.at(.12,-.02,.1),[.05,.09,.08],{...s,mirror:!0}),i.blob(c.at(.462,.018,0),[.03,.024,.022],{color:ri,k:.012,tags:[0,0,1.6,0]}),i.blob(c.at(.478,.012,.015),[.008,.008,.012],{color:ri,mirror:!0,k:.004,carve:!0}),i.blob(c.at(.225,.064,.052),[.026,.011,.03],{...s,mirror:!0,k:.026}),i.limb(c.at(.46,-.026,0),c.at(.31,-.034,.062),.005,.004,{color:ri,mirror:!0,k:.01,carve:!0});let l=ei(i,{x:.185,front:.4,back:-.5,elbow:.52,stifle:.52,withers:1,croup:.98,bone:.082,muscle:.92,paw:[.095,.068,.15],flatFooted:1,color:t,pawColor:n,claw:W(9206370),relief:a}),u=di(i,{hi:[.42,1.26,1.32],loZ:-.86,cell:.026,head:{lo:[-.19,.7,.86],hi:[.19,1.16,1.32],cell:.0115},feet:{top:.2,cell:.0145}},e,e=>{si(e,W(8216902),n,.7,.45,.8),e.color.lerp(n,Math.max(e.tags[0],e.tags[1])*(1-P(.2,.6,e.y))*.8),e.color.lerp(r,.75*P(1.05,1.13,e.z)*(1-P(1.195,1.215,e.z)))});return new Xr().eyes(c.at(.262,.044,.058),.0135,[.62,.1,.78],ni,W(3809296)).ear(c.at(.05,.1,.098),[.15,1.13,.805],.05,[.4,0,.92],{outer:t,inner:n,shape:.66,curl:.75,round:.5}).brush([0,.88,-.74],[0,.78,-.82],.03,18,t,.2).rig(u,{neck:[.8,.52],poll:[.95,.84],nod:.6,...l})}},{name:`elephant`,stride:2.1,print:`pad`,length:3.6,neck:[1.95,.85],pair:[0xffffff,0xe9dfd4],build(e=1){let t=W(7301474),n=W(5196357),r=W(0x9a8175),i=W(0xe2d8bf),a=new Jr,o=[0,0,Yr.hide,0],s={color:t,k:.2,tags:o};a.loft([0,0,0],[0,0,1],[[-1.36,2.05,1.8,.08],[-1.26,2.24,1.5,.28],[-1,2.48,1.24,.5],[-.6,2.66,1.08,.64],[-.15,2.7,1,.7],[.3,2.62,1.02,.66],[.7,2.5,1.14,.56],[1,2.4,1.36,.4],[1.16,2.24,1.6,.2]],s),a.blob([0,2.36,1.38],[.36,.44,.36],{...s,k:.16}),a.blob([.13,2.7,1.32],[.17,.19,.22],{...s,k:.12,mirror:!0}),a.blob([.2,2.12,1.5],[.16,.24,.2],{...s,k:.12,mirror:!0}),a.blob([.4,2.42,1.56],[.07,.12,.09],{...s,k:.09,mirror:!0,carve:!0}),a.blob([.265,2.4,1.62],[.075,.05,.075],{...s,k:.04,mirror:!0}),a.limb([0,2,1.52],[0,1.72,1.76],.15,.06,{...s,k:.1,color:n});let c=(e,t,n)=>.0045*Math.sin((t*.98-n*.12)*88+Math.sin(e*9)*.6),l=(e,n,r,i,s,l=t)=>a.limb(e,n,r,i,{color:l,k:s,tags:o,relief:c});l([0,2.42,1.62],[0,1.96,1.9],.24,.185,.14),l([0,1.96,1.9],[0,1.42,1.99],.185,.135,.06),l([0,1.42,1.99],[0,.88,1.95],.135,.1,.05),l([0,.88,1.95],[0,.48,1.93],.1,.078,.04,n),l([0,.48,1.93],[0,.33,2.06],.078,.062,.04,n),l([0,.33,2.06],[0,.37,2.17],.062,.052,.03,n);for(let[e,r]of[[.72,0],[-.84,1]]){let i=(e,n)=>({color:t,mirror:!0,k:n,tags:r?[0,e,-1,0]:[e,0,-1,0]}),o=r?1.72:1.66;a.limb([.36,o+.28,e+(r?-.02:.06)],[.39,1.25,e+(r?.1:0)],.36,.25,{...i(.45,.2),flat:.72}),a.limb([.39,1.28,e+(r?.1:0)],[.37,.76,e+(r?.05:.03)],.245,.182,i(1,.12)),a.limb([.37,.76,e+(r?.05:.03)],[.36,.26,e-(r?.05:0)],.182,.168,i(1,.08)),a.limb([.36,.2,e],[.36,0,e+.03],.178,.205,{...i(1,.06),color:n});for(let t=0;t<4;t++){let n=(t-1.4)*.52;a.blob([.36+Math.sin(n)*.185,.065,e+.03+Math.cos(n)*.185],[.036,.045,.026],{color:W(0xa79a86),mirror:!0,k:.012,tags:r?[0,1,1.6,0]:[1,0,1.6,0]})}}let u=di(a,{hi:[.86,2.96,2.26],loZ:-1.46,cell:.058,head:{lo:[-.5,.24,1.44],hi:[.5,2.94,2.27],cell:.03},feet:{top:.3,cell:.03}},e,e=>{si(e,n,W(8747888),.6,1,1.7);let t=z.noise(e.x*9+4,e.y*8+e.z*6);e.color.lerp(r,N(t*1.5-.25)*P(1.35,1.7,e.z)*.6),e.color.multiplyScalar(.9+.12*z.noise(e.z*2.3,e.y*2.1+e.x))}),d=W(2301209);return new Xr().eyes([.283,2.375,1.655],.03,[.85,0,.5],ni,W(5913116)).tube([[.17,2,1.74],[.22,1.78,1.9],[.27,1.6,2.12],[.27,1.56,2.36],[.23,1.64,2.56]],[.06,.058,.052,.04,.012],{color:i,coat:Yr.horn,both:!0,steps:22}).flap([.33,2.32,1.33],1.04,.64,t,r).tube([[0,2.2,-1.3],[0,1.95,-1.44],[0,1.45,-1.47],[0,.98,-1.44]],[.06,.05,.034,.024],{color:t,coat:Yr.hide,tail:!0}).brush([0,1.06,-1.445],[0,.72,-1.44],.03,18,d,.85).rig(u,{neck:[1.95,.85],poll:[2.35,1.4],carried:1.42,nod:.3,front:{hip:[1.62,.74],knee:[.76,.76],ankle:.22},back:{hip:[1.6,-.78],knee:[.76,-.74],ankle:.22,fold:1}})}}],mi=.62,hi=[.25,.75,0,.5],gi=[0,.5],_i=e=>e*mi/2;function vi(e){if(e<.62)return 1-2*e/mi;let t=(e-mi)/.38;return 6*t*t-4*t*t*t-1+-.76/mi*(2*t*t*t-3*t*t+t)}var yi=[.5,.45,0],bi=[.6,.3,.22],xi=.34,Si=.055,Ci=.115,wi=.075,Ti=e=>e.toFixed(5),Ei=`
// Turns v about a point in the plane (up, forward); positive swings the lower end forward.
vec2 turn(vec2 v, vec2 c, float a) {
  float s = sin(a), k = cos(a);
  v -= c;
  return c + vec2(v.x * k + v.y * s, v.y * k - v.x * s);
}
vec2 turnDir(vec2 v, float a) {
  float s = sin(a), k = cos(a);
  return vec2(v.x * k + v.y * s, v.y * k - v.x * s);
}
// See gait.ts: footAlong, footLift, footPitch.
float footAlong(float p) {
  if (p < ${Ti(mi)}) return 1.0 - 2.0 * p / ${Ti(mi)};
  float t = (p - ${Ti(mi)}) / ${Ti(.38)};
  return 6.0 * t * t - 4.0 * t * t * t - 1.0 + ${Ti(-.76/mi)} * (2.0 * t * t * t - 3.0 * t * t + t);
}
float footLift(float p) {
  if (p < ${Ti(mi)}) return 0.0;
  float t = (p - ${Ti(mi)}) / ${Ti(.38)};
  return pow(max(4.0 * t * (1.0 - t), 0.0), 1.5);
}
float footPitch(float p, vec3 k) {
  float s = p / ${Ti(mi)};
  if (s < 1.0) {
    float off = max(0.0, (s - 0.6) / 0.4);
    return k.z * (1.0 - smoothstep(0.0, 0.16, s)) - k.x * off * off;
  }
  float t = (p - ${Ti(mi)}) / ${Ti(.38)};
  float h = sin(3.14159265 * t);
  return -k.x * (1.0 - smoothstep(0.0, 0.75, t)) - k.y * h * h * (1.0 - 0.6 * t) + k.z * smoothstep(0.6, 1.0, t);
}
float boneAngle(vec2 v) { return atan(v.y, -v.x); }
// Moves a point of the leg (q, and its normal m) so that the sole comes to the
// ground at 'along', rolled by 'pitch' over its toe or heel. H, K, A: hip, knee
// and ankle at rest as (up, forward); low, below: does the point belong to the
// foot, and to the leg below the knee.
void stepLeg(inout vec2 q, inout vec2 m, vec2 H, vec2 K, vec2 A, vec2 sole, float along, float lift, float pitch, float ground, float sink, float slide, float low, float below) {
  vec2 A1 = turn(A, vec2(0.0, pitch > 0.0 ? sole.y : sole.x), pitch) + vec2(ground + lift, along);
  float l1 = distance(K, H), l2 = distance(A, K);
  float most = max(distance(A, H), (l1 + l2) * 0.9998);
  vec2 H1 = H + vec2(-sink, slide * along);
  float reach = A1.y - H1.y;
  // The hip comes down as far as the leg needs to reach the ground.
  H1.x = min(H1.x, A1.x + sqrt(max(most * most - reach * reach, 1e-4)));
  float r1 = boneAngle(K - H), r2 = boneAngle(A - K);
  float bend = r1 < boneAngle(A - H) ? -1.0 : 1.0;
  float d = clamp(distance(A1, H1), abs(l1 - l2) + 1e-3, most);
  float a1 = boneAngle(A1 - H1) + bend * acos(clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0));
  vec2 K1 = H1 + l1 * vec2(-cos(a1), sin(a1));
  float hipTurn = a1 - r1;
  float shin = boneAngle(A1 - K1) - r2;
  float a = (pitch - shin) * low;
  q = turn(q, A, a); m = turnDir(m, a);
  a = (shin - hipTurn) * below;
  q = turn(q, K, a); m = turnDir(m, a);
  q = turn(q, H, hipTurn) + H1 - H; m = turnDir(m, hipTurn);
}
`,Di=`
vec3 bumped(vec3 N, vec3 P, float h) {
  vec3 dx = dFdx(P), dy = dFdy(P);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * N - g + N * 1e-9);
}
`,Oi=`
float nsHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
// One layer of stars: at most one in each small cell of direction.
vec3 starLayer(vec3 d, float cells, float density, float size, float time) {
  vec3 p = d * cells;
  vec3 i = floor(p);
  float r = nsHash(i);
  if (r > density) return vec3(0.0);
  float k = r / density;
  vec3 at = i + 0.25 + 0.5 * vec3(nsHash(i + 7.1), nsHash(i + 13.7), nsHash(i + 29.3));
  // Distance on the sky, not through the shell of cells.
  float off = length(cross(normalize(at), d)) * cells;
  float mag = pow(1.0 - k, 3.0);
  float s = size * (0.55 + 0.75 * mag);
  // Never thinner than a pixel; what is lost in size is lost in brightness instead.
  float px = max(fwidth(p.x) + fwidth(p.y) + fwidth(p.z), 1e-4) * 0.45;
  float w = max(s, px);
  float core = exp(-off * off / (w * w)) * (s * s) / (w * w);
  float twinkle = 0.82 + 0.18 * sin(time * (1.4 + k * 3.7) + k * 91.0);
  vec3 tint = mix(vec3(1.0, 0.82, 0.62), vec3(0.72, 0.84, 1.0), smoothstep(0.15, 0.85, nsHash(i + 3.3)));
  return tint * core * twinkle * (0.25 + 2.4 * mag);
}
vec3 starField(vec3 d, float time) {
  vec3 s = starLayer(d, 46.0, 0.05, 0.05, time) * 1.5;
  s += starLayer(d.zxy, 95.0, 0.075, 0.085, time);
  s += starLayer(d.yzx, 190.0, 0.12, 0.13, time) * 0.55;
  return s;
}
/** The band of our galaxy, with its dark lanes. */
vec3 milkyWay(vec3 d) {
  const vec3 pole = vec3(0.7071, 0.2425, -0.6643);
  const vec3 ax = vec3(-0.2, 0.963, 0.1386);
  float across = dot(d, pole);
  vec3 bi = cross(pole, ax);
  float along = atan(dot(d, bi), dot(d, ax));
  vec2 uv = vec2(along * 0.55, across * 0.85);
  float n1 = texture2D(uNoiseTex, uv * 0.42 + 0.13).r;
  float n2 = texture2D(uNoiseTex, uv * 1.15 + 0.4).g;
  float n3 = texture2D(uNoiseTex, uv * 3.1).r;
  float core = 0.65 + 0.35 * cos(along - 0.6);
  float band = exp(-across * across * mix(30.0, 15.0, core));
  float cloud = smoothstep(0.24, 0.8, n1 * 0.55 + n2 * 0.3 + n3 * 0.15) * band * core;
  float lane = smoothstep(0.42, 0.66, n2 * 0.6 + n1 * 0.4) * exp(-across * across * 130.0);
  vec3 c = mix(vec3(0.34, 0.42, 0.62), vec3(0.78, 0.68, 0.58), core * band) * cloud * (1.0 - lane * 0.7);
  return c + band * vec3(0.05, 0.065, 0.1);
}
/** phase: 0 new .. 1 full; the lit side faces +x of the disc (turn it with phase < 0). */
vec4 moonDisc(vec3 d, vec3 m, float radius, float phase) {
  float c = dot(d, m);
  if (c < 0.9) return vec4(0.0);
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), m));
  vec3 y = cross(m, x);
  vec2 q = vec2(dot(d, x), dot(d, y)) / radius;
  float r = length(q);
  float aa = max(fwidth(r), 1e-4);
  float cover = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
  if (cover <= 0.0) return vec4(0.0);
  float z = sqrt(max(1.0 - r * r, 0.0));
  vec3 n = vec3(q, z);
  float a = acos(clamp(2.0 * abs(phase) - 1.0, -1.0, 1.0));
  vec3 sun = vec3(sin(a) * (phase < 0.0 ? -1.0 : 1.0), 0.0, cos(a));
  float lit = smoothstep(-0.02, 0.22, dot(n, sun));
  float seas = smoothstep(0.46, 0.64, texture2D(uNoiseTex, q * 0.13 + vec2(0.31, 0.62)).r * 0.65 + texture2D(uNoiseTex, q * 0.31 + 0.2).g * 0.35);
  float rough = texture2D(uNoiseTex, q * 0.85).a;
  vec3 face = mix(vec3(1.0, 0.97, 0.9), vec3(0.56, 0.58, 0.62), seas * 0.75) * (0.85 + rough * 0.3) * (0.72 + 0.28 * z);
  return vec4(face * lit + vec3(0.012, 0.016, 0.026), cover);
}
`,ki=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`, `)})`,Ai=`
attribute vec4 aFade;
attribute vec4 aGait;
attribute vec4 aFeet;
attribute vec4 aLeg;
attribute vec2 aSole;
attribute vec4 aHip;
attribute vec4 aMove;
uniform float uTime;
varying float vFade;
${Ei}
void move(inout vec3 p, inout vec3 n) {
  float seed = aFade.w * 6.2831853;
  float go = aGait.y;
  float cyc = aGait.x * 0.15915494;
  float leg = aHip.w;
  // The lioness has no mane: it is drawn in to the neck beneath it.
  if (gl_InstanceID == 1 && aMove.w > 0.0 && aMove.z > 0.0) {
    vec2 dir = vec2(0.515, 0.857);
    vec2 c = vec2(0.86, 0.42) + dir * clamp(dot(p.yz - vec2(0.86, 0.42), dir), 0.0, 0.46);
    vec3 d = normalize(vec3(p.x, p.yz - c));
    p = mix(p, vec3(d.x * 0.105, c + d.yz * 0.128), aMove.w);
    n = normalize(mix(n, d, aMove.w));
  }
  float sink = go * aGait.z * ${Si.toFixed(4)};
  if (leg > 0.0) {
    float hind = step(2.5, aLeg.x);
    float right = 1.0 - step(0.25, fract(aLeg.x * 0.5));
    float ph = fract(cyc + right * 0.5 + (1.0 - hind) * 0.25);
    float ground = hind > 0.5 ? (right > 0.5 ? aFeet.w : aFeet.z) : (right > 0.5 ? aFeet.y : aFeet.x);
    vec2 q = p.yz;
    vec2 m = n.yz;
    stepLeg(q, m, aHip.xy, vec2(aHip.z, aLeg.w), aLeg.yz, aSole,
      footAlong(ph) * aGait.z * go + aGait.w, footLift(ph) * ${Ci.toFixed(4)} * aHip.x * go, footPitch(ph, ${ki(yi)}) * go,
      ground, sink, ${xi.toFixed(4)},
      1.0 - smoothstep(aLeg.y * 0.8, aLeg.y * 1.15, p.y), 1.0 - smoothstep(aHip.z * 0.88, aHip.z * 1.1, p.y));
    p.y -= sink;
    p.yz = mix(p.yz, q, leg);
    n.yz = mix(n.yz, m, leg);
  } else p.y -= sink;
  // Tail: swings from side to side, now and then a flick.
  float t = aMove.y;
  if (t > 0.0) {
    float flick = pow(max(sin(uTime * 0.7 + seed * 3.0), 0.0), 8.0);
    float s = sin(uTime * (1.1 + flick * 0.4) + seed) * (0.06 + 0.16 * flick) + sin(aGait.x + 0.6) * 0.07 * go;
    p.x += s * t * t * p.y * 0.8;
    p.z -= t * t * 0.03 * go;
  }
  // Breathing.
  p.x *= 1.0 + 0.012 * sin(uTime * 1.5 + seed * 2.0) * (1.0 - leg) * (1.0 - aMove.x);
  // Head: nods with the stride; at rest it looks about and sometimes sinks.
  float h = aMove.x;
  if (h > 0.0) {
    float rest = 1.0 - go;
    float a = -sin(aGait.x * 2.0 + 0.9) * 0.055 * go
      - rest * (0.05 * sin(uTime * 0.53 + seed) + 0.34 * smoothstep(0.35, 0.95, sin(uTime * 0.17 + seed * 2.3)));
    float yaw = rest * 0.42 * h * (smoothstep(0.1, 0.8, sin(uTime * 0.21 + seed * 1.7)) - smoothstep(0.1, 0.8, sin(uTime * 0.16 + seed * 4.1)));
    p.yz = turn(p.yz, aFade.yz, a * h);
    n.yz = turnDir(n.yz, a * h);
    float s = sin(yaw), k = cos(yaw);
    p.z -= aFade.z;
    p.xz = vec2(p.x * k + p.z * s, p.z * k - p.x * s);
    p.z += aFade.z;
    n.xz = vec2(n.x * k + n.z * s, n.z * k - n.x * s);
  }
  // An elephant's ears fan slowly.
  if (aMove.w > 0.0 && aMove.z < 0.0) p.x += sign(position.x) * aMove.w * aMove.w * (0.09 + 0.1 * sin(uTime * 1.25 + seed));
  // The trunk of the body rises and sways with each step.
  p.y += sin(aGait.x * 2.0) * 0.008 * go * p.y * (1.0 - leg);
  p.x += sin(aGait.x) * 0.012 * go * (1.0 - leg);
}
`,ji=`
attribute vec4 aFade;
attribute vec4 aGait;
attribute vec4 aFeet;
attribute vec4 aLimb;
uniform float uTime;
uniform vec2 uWindV;
varying float vFade;
${Ei}
void move(inout vec3 p, inout vec3 n) {
  float seed = aFade.w * 6.2831853;
  float go = aGait.y;
  float cyc = aGait.x * 0.15915494;
  const vec2 hip = vec2(0.92, 0.0);
  if (aLimb.y > 0.0) {
    // The robe follows whichever leg is nearer; the feet follow their own.
    float side = aLimb.x == 0.0 ? smoothstep(-0.13, 0.13, p.x) : step(0.0, aLimb.x);
    float phL = fract(cyc), phR = fract(cyc + 0.5);
    vec2 q = p.yz;
    vec2 m = n.yz;
    if (aLimb.x != 0.0) {
      float ph = side > 0.5 ? phR : phL;
      stepLeg(q, m, hip, vec2(0.49, 0.015), vec2(0.09, -0.03), vec2(0.155, -0.07),
        footAlong(ph) * aGait.z * go, footLift(ph) * ${wi.toFixed(4)} * go, footPitch(ph, ${ki(bi)}) * go,
        side > 0.5 ? aFeet.y : aFeet.x, 0.0, 0.0,
        1.0 - smoothstep(0.07, 0.115, p.y), 1.0 - smoothstep(0.42, 0.56, p.y));
    } else {
      float reach = mix(footAlong(phL), footAlong(phR), side) * aGait.z * 1.06 * go;
      float up = mix(footLift(phL), footLift(phR), side) * go;
      float knee = -up * 0.6 * (1.0 - smoothstep(0.42, 0.56, p.y));
      q = turn(q, vec2(0.49, 0.02), knee); m = turnDir(m, knee);
      float a = reach + up * 0.16;
      q = turn(q, hip, a); m = turnDir(m, a);
      q.x += mix(aFeet.x, aFeet.y, side) * 0.7;
    }
    p.yz = mix(p.yz, q, aLimb.y);
    n.yz = mix(n.yz, m, aLimb.y);
  }
  if (aLimb.z != 0.0) {
    float a = -sin(aGait.x) * sign(aLimb.z) * 0.3 * go + 0.03 * sin(uTime * 0.6 + seed) * (1.0 - go);
    p.yz = mix(p.yz, turn(p.yz, vec2(1.4, -0.01), a), abs(aLimb.z));
  }
  // Wind in loose cloth, breathing, and shifting weight while standing.
  float w = aLimb.w * aLimb.w;
  vec2 windL = vec2(dot(instanceMatrix[0].xz, uWindV), dot(instanceMatrix[2].xz, uWindV));
  p.x += w * windL.x * 0.09 * (0.6 + sin(uTime * 2.7 + p.y * 5.0 + seed));
  p.z += w * windL.y * 0.09 * (0.6 + sin(uTime * 2.3 + p.y * 4.0 + p.x * 6.0 + seed));
  float rise = clamp(p.y / 1.5, 0.0, 1.0);
  p.x += rise * rise * (0.012 * sin(uTime * 0.45 + seed) * (1.0 - go) + 0.014 * sin(aGait.x) * go);
  p.y += rise * cos(aGait.x * 2.0) * 0.014 * go;
}
`,Mi=`
if (vFade < 0.999) {
  float dth = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
  if (dth > vFade) discard;
}
`,Ni=`
varying float vFade;
varying vec3 vAt;
varying vec3 vFacing;
varying vec4 vSkin;
varying float vPart;
uniform sampler2D uNoiseTex;
float gRough;
float gSheen;
${Di}
float gHeight;
`,Pi=`
#include <color_fragment>
{
  vec3 w = abs(vFacing);
  w = w * w * w; w /= w.x + w.y + w.z;
  // Hair lies back along the body and down the legs.
  float down = clamp(vPart * 1.5, 0.0, 1.0);
  vec3 q = vAt;
  float side = mix(texture2D(uNoiseTex, vec2(q.z * 0.7 + q.y * 0.3, q.y * 3.9 - q.z * 0.8)).a, texture2D(uNoiseTex, vec2(q.y * 0.7, q.z * 3.9)).a, down);
  float top = texture2D(uNoiseTex, vec2(q.z * 0.7, q.x * 3.9)).a;
  float front = texture2D(uNoiseTex, vec2(q.y * 0.7, q.x * 3.9)).a;
  float hair = side * w.x + top * w.y + front * w.z;
  float broad = texture2D(uNoiseTex, vec2(q.z * 0.21 + q.x * 0.13, q.y * 0.24)).r;
  float isHide = vSkin.x, isWool = vSkin.y, isHorn = vSkin.z, isEye = vSkin.w;
  float isHair = max(1.0 - isHide - isWool - isHorn - isEye, 0.0);
  // Wool: small tight locks. Hide: a net of creases, closer on the legs and trunk.
  float locks = 1.0 - (texture2D(uNoiseTex, q.zy * vec2(2.3, 2.7) + q.x * 0.6).b * w.x + texture2D(uNoiseTex, q.zx * 2.4).b * w.y + texture2D(uNoiseTex, q.xy * 2.5).b * w.z);
  float crease = texture2D(uNoiseTex, vec2(q.z * 0.55, q.y * 0.95)).b * w.x + texture2D(uNoiseTex, q.zx * 0.7).b * w.y + texture2D(uNoiseTex, vec2(q.x * 0.6, q.y * 1.0)).b * w.z;
  float fine = 1.0 - texture2D(uNoiseTex, vec2(q.z + q.x, q.y * 1.7) * 2.6).b;
  crease = 1.0 - smoothstep(0.42, 0.8, crease);
  diffuseColor.rgb *= 1.0 + isHair * ((hair - 0.5) * 0.42 + (broad - 0.5) * 0.3)
    + isWool * ((locks - 0.6) * 0.75 + (broad - 0.5) * 0.2)
    + isHide * ((crease - 0.8) * 0.16 + (fine - 0.6) * 0.3 + (broad - 0.5) * 0.35);
  gHeight = isHair * hair * 0.0015 + isWool * locks * 0.012 + isHide * (crease * 0.004 + fine * 0.0045);
  gRough = isHair * (0.66 - 0.12 * hair) + isWool * 0.96 + isHide * 0.8 + isHorn * 0.42 + isEye * 0.06;
  gSheen = isHair * 0.5 + isWool * 0.75 + isHide * 0.12;
}
`,Fi=`
#include <color_fragment>
{
  float cloth = vSkin.x;
  float around = atan(vAt.x, vAt.z) * 0.24;
  float slub = texture2D(uNoiseTex, vec2(around * 0.8, vAt.y * 5.2)).a;
  float warp = texture2D(uNoiseTex, vec2(around * 6.4, vAt.y * 0.7)).a;
  float worn = texture2D(uNoiseTex, vec2(around * 0.8, vAt.y * 0.7) + vSkin.w).r;
  diffuseColor.rgb *= 1.0 + cloth * ((slub - 0.5) * 0.2 + (warp - 0.5) * 0.18 + (worn - 0.5) * 0.36);
  // Dust of the road on the hem.
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.19, 0.12), cloth * 0.45 * (1.0 - smoothstep(0.04, 0.42, vAt.y + worn * 0.2)));
  gHeight = cloth * (slub + warp) * 0.0011;
  gRough = mix(0.62, 0.95, cloth);
  gSheen = cloth * 0.35;
}
`,Ii=`varying vec3 vAt;
varying vec3 vFacing;
varying vec4 vSkin;
varying float vPart;
`,Li=`#ifdef USE_INSTANCING_COLOR
vColor.rgb = color.rgb * mix(vec3(1.0), instanceColor.rgb, aCloth);
#endif`,Ri=`float coat = aMove.z;
vSkin = coat > 2.5 ? vec4(0.0, 0.0, 0.0, 1.0) : coat > 1.3 ? vec4(0.0, 0.0, 1.0, 0.0) : vec4(max(-coat, 0.0), max(coat, 0.0), 0.0, 0.0);
vPart = aHip.w;`,zi=`if (gl_InstanceID == 1 && aMove.w > 0.0 && aMove.z > 0.0) vColor.rgb = mix(vColor.rgb, vec3(0.36, 0.215, 0.085), aMove.w);`;function Bi(e,t,n,r,i=``){let a=new S({vertexColors:!0,roughness:1,side:2});return a.shadowSide=1,a.onBeforeCompile=a=>{a.uniforms.uTime=e.uTime,a.uniforms.uWindV=e.uWindV,a.uniforms.uNoiseTex=e.uNoiseTex,a.vertexShader=a.vertexShader.replace(`#include <common>`,`#include <common>\n${Ii}${t}`).replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>\nvFade = aFade.x;\nvAt = position;\nvFacing = normal;\n${r}\nvec3 moved = position;\nmove(moved, objectNormal);`).replace(`#include <begin_vertex>`,`vec3 transformed = moved;`).replace(`#include <color_vertex>`,`#include <color_vertex>\n${i}`),a.fragmentShader=a.fragmentShader.replace(`#include <common>`,`#include <common>\n${Ni}`).replace(`#include <clipping_planes_fragment>`,`#include <clipping_planes_fragment>\n${Mi}`).replace(`#include <color_fragment>`,n).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = clamp(gRough, 0.05, 1.0);`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
normal = bumped(normal, -vViewPosition, gHeight);`).replace(`#include <opaque_fragment>`,`{
  vec3 V = normalize(vViewPosition);
  // Light caught by the tips of hair and fibres at the edge of the body.
  outgoingLight *= 1.0 + gSheen * pow(1.0 - clamp(dot(normal, V), 0.0, 1.0), 2.5);
  // The sky mirrored in the eyes.
  if (gRough < 0.1) {
    vec3 R = reflect(-V, normal);
    float up = dot(R, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    float sky = smoothstep(0.25, 0.55, up) * (1.0 - smoothstep(0.75, 0.95, up));
    outgoingLight += reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(0.004)) * 0.007 * sky;
  }
}
#include <opaque_fragment>`)},a}function Vi(e,t){let n=new Ne({depthPacking:w,side:2});return n.onBeforeCompile=n=>{n.uniforms.uTime=e.uTime,n.uniforms.uWindV=e.uWindV,n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>\n${t}`).replace(`#include <begin_vertex>`,`vFade = aFade.x;
vec3 transformed = position;
vec3 unusedNormal = vec3(0.0, 1.0, 0.0);
move(transformed, unusedNormal);`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vFade;`).replace(`#include <clipping_planes_fragment>`,`#include <clipping_planes_fragment>\n${Mi}`)},n}function Hi(e){let t=Bi(e,Ai,Pi,Ri,zi),n=Bi(e,`attribute float aCloth;\n${ji}`,Fi,`vSkin = vec4(aCloth, 0.0, 0.0, aFade.w);
vPart = 0.0;`,Li),r=Vi(e,Ai),i=Vi(e,ji);return{animal:t,animalDepth:r,person:n,personDepth:i,all:[t,r,n,i]}}var Ui=e=>new M().setHex(e),Wi=e=>new M(e,e*.985,e*.96),Gi=Ui(8016441),Ki=Ui(2827040),qi=Ui(9275004),Ji=Ui(4008990),Yi=Ui(6047022),Xi=[0xcfc4ad,0xb9aa8c,0x9d8a6b,8284752,6443583,9143155,0xaa9b80,0xc4b496,7562837,5194549],Zi=(e,t,n,r,i)=>(a,o,s)=>{let c=Math.atan2(a,s),l=Math.min(1,Math.max(0,(n-o)/(n-r))),u=z.noise(c*.9+i,o*1.3+i)*1.6;return((Math.sin(c*e+i+u)*.62+Math.sin(c*e*1.63+i*2.1-u*1.3)*.38)*(.25+.75*l)+.4*z.noise(c*1.7+i*3,o*4.2))*t},Qi=(e,t,n=.3,r)=>({color:e,k:t,relief:r,tags:[0,0,n,1]}),$i={right:[[.245,1.12,-.02],[.24,.885,.085]],left:[[-.245,1.12,-.025],[-.235,.88,.07]]};function ea(e,t){let{hem:n,seed:r}=t,i=Zi(9,.021,1.02,n,r);e.loft([0,0,0],[0,1,0],[[n,.168,-.174,.226],[n+.1,.162,-.168,.216],[.55,.145,-.148,.192],[.82,.13,-.128,.176],[.97,.112,-.11,.16],[1.03,.104,-.104,.152],[1.1,.114,-.12,.165],[1.24,.118,-.122,.18],[1.35,.098,-.095,.188],[1.425,.068,-.062,.14],[1.465,.045,-.04,.06]],Qi(t.tunic,.04,.35,i));for(let[n,i]of[[1,t.pose.right],[-1,t.pose.left]]){let[a,o]=i,s=[.17*n,1.385,-.012],c=(e,t)=>[0,n,e,t];e.limb(s,a,.057,.057,{color:t.tunic,k:.05,tags:c(.25,1),relief:Zi(4,.008,1.4,1,r+n)});let l=[a[0]+(o[0]-a[0])*.4,a[1]+(o[1]-a[1])*.4,a[2]+(o[2]-a[2])*.4];e.limb(a,l,.053,.062,{color:t.tunic,k:.03,tags:c(.35,1),relief:Zi(4,.008,1.2,.9,r-n)}),e.limb(a,o,.037,.024,{color:Gi,k:.012,tags:c(0,0)});let u=[o[0]-a[0],o[1]-a[1],o[2]-a[2]],d=Math.hypot(u[0],u[1],u[2]),f=e=>[o[0]+u[0]/d*e,o[1]+u[1]/d*e,o[2]+u[2]/d*e];e.limb(f(.02),f(.075),.027,.024,{color:Gi,k:.02,flat:.55,tags:c(0,0)}),e.limb(f(.08),f(.135),.021,.013,{color:Gi,k:.012,flat:.55,tags:c(0,0)}),e.limb([o[0]*.98,o[1]-.02,o[2]+.02],[o[0]*.95,o[1]-.065,o[2]+.045],.011,.009,{color:Gi,k:.012,tags:c(0,0)})}for(let t of[1,-1]){let n=(e,n)=>({color:e,k:n,tags:[t,0,0,0]});e.limb([.085*t,.5,0],[.082*t,.1,-.025],.052,.033,n(Gi,.02)),e.limb([.082*t,.055,-.035],[.088*t,.036,.09],.036,.032,n(Gi,.03)),e.limb([.088*t,.032,.09],[.094*t,.026,.15],.034,.024,n(Gi,.02)),e.limb([.082*t,.006,-.04],[.092*t,.006,.155],.04,.042,{...n(Ji,.008),relief:(e,t)=>Math.max(0,t-.018)*2})}e.limb([0,1.42,-.012],[0,1.52,.004],.056,.052,{color:Gi,k:.03})}function ta(e,t){e.blob([0,1.618,-.004],[.07,.094,.09],{color:Gi,k:.006}),e.limb([0,1.585,.03],[0,1.545,.043],.054,.04,{color:Gi,k:.03}),t&&(e.limb([0,1.55,.042],[0,1.482,.066],.056,.024,{color:t,k:.012,relief:(e,t,n)=>.004*z.noise(e*60,t*22+n*9)}),e.limb([.054,1.6,.026],[.044,1.55,.05],.02,.026,{color:t,k:.012,mirror:!0}))}var na=[0,1.592,.1];function ra(e,t,n){let r=e.y-1.585,i=1-P(.86,1.02,Math.hypot(e.x/t,r/(n?.112:.09),(e.z-.075)/.062));if(i<=0||e.nz<-.1)return;let a=n?P(-.004,-.02,r-Math.abs(e.x)*.55):0;e.color.lerp(a>0&&n?Gi.clone().lerp(n,a):Gi,i),i>.5&&(e.tags[3]=0)}function ia(e,t,n){e.blob([0,1.642,-.014],[.098,.105,.116],Qi(t,.02,.1,Zi(5,.004,1.8,1.4,n))),e.limb([0,1.57,-.045],[0,1.4,-.065],.108,.135,{...Qi(t,.05,.6,Zi(7,.011,1.6,1.3,n))}),e.limb([.085,1.56,.012],[.1,1.36,.055],.03,.042,{...Qi(t,.035,.6,Zi(6,.007,1.6,1.3,n+2)),mirror:!0,flat:.8}),e.blob(na,[.057,.088,.062],{color:Gi,k:.012,carve:!0})}function aa(e,t,n=0,r=0){e.deleteAttribute(`uv`);let i=e.getAttribute(`position`).count,a=new Float32Array(i*3),o=new Float32Array(i*4);for(let e=0;e<i;e++)a.set([t.r,t.g,t.b],e*3),o[e*4+2]=r;return e.setAttribute(`color`,new k(a,3)),e.setAttribute(`aCloth`,new k(new Float32Array(i).fill(n),1)),e.setAttribute(`aLimb`,new k(o,4)),e}var oa=(e,t,n,r,i=0,a=0)=>new we(1,r/t,6,22).rotateX(Math.PI/2).scale(t,t,n).rotateX(a).translate(0,e,i);function sa(e,t,n,r,i,a,o,s=1.86){let c=e.build({parts:[{lo:[-.17,1.4,-.19],hi:[.17,1.78,.19],cell:.0125*t},{lo:[-.46,0,-.4],hi:[.46,s,.42],cell:.0215*t}],grounded:!0,tagName:`aTag`,finish:e=>{e.y>1.45&&e.z>0&&ra(e,a,o)}}),l=c.getAttribute(`position`),u=c.getAttribute(`aTag`),d=l.count,f=new Float32Array(d*4),p=new Float32Array(d);for(let e=0;e<d;e++){let t=l.getY(e),n=u.getX(e),a=u.getY(e),o=u.getW(e);p[e]=o;let s=Math.abs(n)>.4&&o<.5;f[e*4]=s?Math.sign(n):0,f[e*4+1]=s?1:o*(1-P(i+.05,.96,t))*.8,f[e*4+2]=a*(a>0?r[0]:r[1])*P(1.42,1.2,t),f[e*4+3]=o*Math.max(u.getZ(e),.55*(1-P(i,i+.45,t)))}c.deleteAttribute(`aTag`),c.setAttribute(`aCloth`,new k(p,1)),c.setAttribute(`aLimb`,new k(f,4));let m=[c,...n],h=Te(m);for(let e of m)e.dispose();if(!h)throw Error(`person geometry merge failed`);return h.computeBoundingSphere(),h}var G={man:0,woman:1,elder:2,bearer:3,torch:4,jar:5,soldier:6},ca=[.315,2.06,.42];function la(e=1){let t=Wi(1),n=Wi(.78),r=Wi(1.22),i=new Jr;ea(i,{hem:.2,tunic:t,seed:.4,pose:$i}),ia(i,r,.8),ta(i,Ki);let a=(e=1.03)=>[aa(oa(e,.166,.118,.016,.002),Ji),aa(new me(.014,.01,.2,6).scale(1,1,.5).translate(.05,e-.1,.128),Ji)],o=(e,r,i)=>{let a=new Jr,o=r?-1:1;return ea(a,{hem:.09,tunic:n,seed:i,pose:e}),a.blob([0,1.645,-.014],[.1,.106,.12],Qi(t,.03,.08,Zi(4,.005,1.8,1.4,5))).loft([0,0,-.02],[0,1,0],[[.42,.19,0,.225],[.45,.2,-.01,.238],[.8,.17,-.03,.235],[1.1,.145,-.055,.232],[1.3,.13,-.062,.214],[1.42,.12,-.05,.158],[1.52,.115,-.045,.112],[1.62,.11,-.05,.098]],Qi(t,.04,.6,Zi(7,.016,1.45,.42,6.1))).limb([o*.095,1.5,.03],[o*.15,1.12,.115],.036,.05,{...Qi(t,.04,.5,Zi(6,.008,1.5,1,7)),mirror:!r,flat:.7}).limb([o*.15,1.12,.115],[o*.17,.62,.105],.05,.055,{...Qi(t,.04,.8,Zi(6,.01,1.2,.5,8)),mirror:!r,flat:.7}).blob(na,[.052,.082,.062],{color:Gi,k:.014,carve:!0}),ta(a),a},s=o({right:[[.22,1.13,.03],[.07,1.06,.17]],left:[[-.22,1.12,.03],[-.06,1.02,.17]]},!1,2.3),c=new Jr;ea(c,{hem:.12,tunic:r,seed:4.2,pose:$i}),ia(c,r,3.6),ta(c,qi),c.loft([0,0,-.035],[0,1,0],[[.3,.17,.02,.21],[.33,.182,.01,.228],[.8,.15,-.01,.222],[1.15,.125,-.03,.222],[1.33,.115,-.035,.215],[1.42,.09,-.02,.17],[1.46,.06,0,.1]],Qi(Wi(.72),.03,.75,Zi(6,.02,1.4,.3,4.4))),c.limb([.13,1.4,.02],[.19,.5,.06],.045,.05,{...Qi(Wi(.72),.03,.7,Zi(5,.01,1.4,.4,9)),mirror:!0,flat:.75});let l=new Jr;ea(l,{hem:.36,tunic:t,seed:6.6,pose:{right:[[.27,1.32,.13],[.19,1.53,.16]],left:$i.left}}),l.blob([0,1.658,-.012],[.094,.088,.112],Qi(r,.015,.05,Zi(4,.009,1.75,1.55,2))),l.blob([0,1.585,.1],[.06,.07,.06],{color:Gi,k:.012,carve:!0}),ta(l,Ki),l.limb([.03,1.5,-.16],[.25,1.58,.1],.13,.115,{color:Wi(.85),k:.02,tags:[0,0,0,1],relief:Zi(5,.012,1.8,1.3,1.5)}),l.blob([-.04,1.43,-.2],[.1,.13,.09],{color:Wi(.85),k:.09,tags:[0,0,0,1]});let u=new Jr;ea(u,{hem:.24,tunic:t,seed:8.8,pose:{right:[[.29,1.19,.12],[.3,1.4,.3]],left:$i.left}}),ia(u,r,5.2),ta(u,Ki);let d=[aa(new me(.02,.016,.82,7).rotateX(.12).translate(.305,1.52,.355),Yi),aa(new me(.036,.026,.15,9).rotateX(.12).translate(.312,1.97,.41),Ui(1905936))],f=new Jr;ea(f,{hem:.46,tunic:t,seed:10.1,pose:$i}),ia(f,r,6.4),ta(f,Ki);let m=o({right:[[.33,1.5,.02],[.2,1.75,.035]],left:[[-.245,1.12,0],[-.2,.9,.12]]},!0,3.7),h=[[.045,0],[.09,.02],[.155,.12],[.165,.2],[.13,.29],[.062,.34],[.055,.385],[.078,.405],[.07,.41],[.046,.385]].map(([e,t])=>new Oe(e,t)),g=[aa(new we(.072,.024,7,18).rotateX(Math.PI/2).translate(0,1.76,-.01),Ui(9075294)),aa(new p(h,20).translate(0,1.765,-.01).toNonIndexed(),Ui(0x9a6242))].map(e=>e.index?e:he(e));return[sa(i,e,[...a(),aa(oa(1.672,.099,.117,.011,-.014,-.12),Ji)],[1,1],.2,.056,Ki),sa(s,e,[],[0,0],.09,.052),sa(c,e,[aa(oa(1.672,.099,.117,.01,-.014,-.12),Ui(4864811))],[.8,.7],.12,.056,qi),sa(l,e,a(),[0,1],.36,.06,Ki),sa(u,e,[...a(),...d],[0,1],.24,.056,Ki),sa(m,e,g,[0,.8],.09,.052,void 0,1.96),sa(f,e,a(),[1,1],.46,.056,Ki)]}function ua(e,t){let n=e.index;if(!n)return e;let r=Object.keys(e.attributes),i=e.attributes.position,a=r.filter(e=>e.startsWith(`a`)).map(t=>e.attributes[t]),o=new Map,s=new Uint32Array(i.count),c=[],l=[],u=e.attributes.normal;for(let e=0;e<i.count;e++){let n=[i.getX(e),i.getY(e),i.getZ(e)],r=n.map(e=>Math.round(e/t)).join();for(let t of a)r+=`|${Math.round(t.getX(e))}`;let d=o.get(r);d===void 0&&(d=c.length,o.set(r,d),c.push(e),l.push([0,0,0,0,0,0,0])),s[e]=d;let f=l[d];f[0]+=n[0],f[1]+=n[1],f[2]+=n[2],f[3]+=u.getX(e),f[4]+=u.getY(e),f[5]+=u.getZ(e),f[6]++}let d=[];for(let e=0;e<n.count;e+=3){let[t,r,i]=[s[n.getX(e)],s[n.getX(e+1)],s[n.getX(e+2)]];t!==r&&r!==i&&t!==i&&d.push(t,r,i)}let f=new fe;for(let t of r){let n=e.attributes[t],r=n.itemSize,i=new Float32Array(c.length*r);c.forEach((e,a)=>{let o=l[a],s=Math.hypot(o[3],o[4],o[5])||1;for(let c=0;c<r;c++)i[a*r+c]=t===`position`?o[c]/o[6]:t===`normal`?o[3+c]/s:n.getComponent(e,c)}),f.setAttribute(t,new k(i,r))}return f.setIndex(d),f.userData=e.userData,f.computeBoundingSphere(),f}var da=.075;function fa(e){return[...e,ua(e[e.length-1],da)]}var pa=Math.PI*2;function ma(e,t=1){return{x:0,z:0,yaw:0,scale:t,fade:1,step:e*pa,gait:0,stride:1.26,seed:e,steps:[0,0,0,0]}}var ha=e=>Math.min(1.75,Math.max(.95,.62+.5*e));function ga(e,t,n){if(n<=0)return;let r=+(t/n>.12);e.step+=t/(e.stride*e.scale)*pa,e.gait+=(r-e.gait)*(1-Math.exp(-7*n))}function _a(e,t=4){let n=[e,2.9,4.6,7.2].slice(0,t).map(t=>la(Math.max(t,e)));return[`man`,`woman`,`elder`,`bearer`,`torch`,`jar`,`soldier`].map((e,t)=>({name:e,tiers:n.map(e=>e[t]),stride:1.26,print:`sandal`,neck:[1.45,0],stance:null}))}function va(e,t,n=2.2){let r=pi.find(t=>t.name===e);if(!r)throw Error(`no such animal: ${e}`);let i=fa([t,Math.max(t,n)].map(e=>r.build(e)));return{name:e,tiers:i,stride:r.stride,print:r.print,neck:r.neck,stance:i[0].userData.stance}}var ya={x:.088,z:.043,half:.112},ba=60,xa=class{constructor(e){F(this,`o`,void 0),F(this,`object`,new b),F(this,`meshes`,[]),F(this,`materials`,void 0),F(this,`slots`,void 0),F(this,`frustum`,new Ae),F(this,`ball`,new O(new j,1.6)),F(this,`cam`,new j),F(this,`time`,0),F(this,`m`,new l),F(this,`q`,new T),F(this,`e`,new te),F(this,`v`,new j),F(this,`s`,new j),F(this,`under`,new Float32Array(4)),this.o=e,this.materials=e.materials??Hi(e.uniforms);let t=new M(1,1,1);this.slots=e.models.map(n=>n.tiers.map((r,i)=>{let a=r.clone(),o=()=>new de(new Float32Array(e.capacity*4),4).setUsage(Me),s={mesh:new ue(a,n.stance?this.materials.animal:this.materials.person,e.capacity),fade:o(),gait:o(),feet:o(),n:0};a.setAttribute(`aFade`,s.fade),a.setAttribute(`aGait`,s.gait),a.setAttribute(`aFeet`,s.feet);let{mesh:c}=s;return c.name=`${n.name}-${i}`,c.setColorAt(0,t),c.instanceMatrix.setUsage(Me),c.customDepthMaterial=n.stance?this.materials.animalDepth:this.materials.personDepth,c.castShadow=e.shadows&&i<3,c.receiveShadow=e.shadows&&i<2,c.frustumCulled=!1,c.boundingSphere=new O(new j,1e5),c.count=0,c.visible=!1,this.meshes.push(c),this.object.add(c),s}))}strideOf(e){return this.o.models[e].stride}begin(e,t){for(let e of this.slots)for(let t of e)t.n=0;this.cam.setFromMatrixPosition(e.matrixWorld),this.frustum.setFromProjectionMatrix(this.m.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)),this.time=t}add(e,t,n){let{ground:r}=this.o,i=this.o.models[e],{stance:a}=i,o=r(t.x,t.z);if(t.fade<=0)return o;let s=Math.hypot(t.x-this.cam.x,o-this.cam.y,t.z-this.cam.z);if(this.ball.center.set(t.x,o+1,t.z),s>45&&!this.frustum.intersectsSphere(this.ball))return o;let c=Math.sin(t.yaw),l=Math.cos(t.yaw),u=this.under.fill(0),d=_i(t.stride),f=0,p=0;if(this.v.set(t.x,o,t.z),a){let[e,n]=[a.z[0]*t.scale,a.z[1]*t.scale],i=r(t.x+c*e,t.z+l*e),o=r(t.x+c*n,t.z+l*n);f=Math.atan2(i-o,e-n),this.v.y=o+(i-o)*-n/(e-n),p=-Math.tan(f)*a.legs[0].hip[0]*.5}if(s<ba){let e=a?hi:gi;for(let n=0;n<e.length;n++){let o=t.step/pa+e[n],s=Math.floor(o),m=n>>1,h=((a?n%2==0:n===1)?1:-1)*(a?a.x[m]:ya.x)*(a?1:-1)*t.scale,g=(a?a.z[m]:ya.z)+vi(o-s)*d*t.gait+p,_=g*t.scale*Math.cos(f),v=t.x+c*_+l*h,y=t.z+l*_-c*h;u[n]=((r(v,y)-this.v.y)/t.scale-g*Math.sin(f))*Math.cos(f);let b=s-t.steps[n];b>0&&b<3&&t.gait>.6&&t.fade>.9&&this.o.prints?.press(i.print,v,y,t.yaw,(a?a.half[m]:ya.half)*t.scale,.8,h>0,this.time),t.steps[n]=s}}let m=0;for(;m<i.tiers.length-1&&s>this.o.distances[m];)m++;let h=this.slots[e][m];if(h.n>=this.o.capacity)return o;let g=h.n++;return f?this.q.setFromEuler(this.e.set(-f,t.yaw,0,`YXZ`)):this.q.set(0,Math.sin(t.yaw/2),0,Math.cos(t.yaw/2)),h.mesh.setMatrixAt(g,this.m.compose(this.v,this.q,this.s.setScalar(t.scale))),h.mesh.setColorAt(g,n),h.fade.setXYZW(g,t.fade,i.neck[0],i.neck[1],t.seed),h.gait.setXYZW(g,t.step,t.gait,d,p),h.feet.setXYZW(g,u[0],u[1],u[2],u[3]),o}end(){for(let e of this.slots)for(let t of e)if(t.mesh.count=t.n,t.mesh.visible=t.n>0,t.n)for(let e of[t.mesh.instanceMatrix,t.mesh.instanceColor,t.fade,t.gait,t.feet])e&&(e.clearUpdateRanges(),e.addUpdateRange(0,t.n*e.itemSize),e.needsUpdate=!0)}dispose(){for(let e of this.meshes)e.geometry.dispose(),e.dispose();if(!this.o.materials)for(let e of this.materials.all)e.dispose();this.object.removeFromParent()}},Sa={sandal:0,cloven:1,hoof:2,paw:3,pad:4,camel:5},Ca=1.35,wa=.12,Ta=`
attribute vec4 aPrint; // kind, time it was made, strength, which side (−1 / +1)
uniform float uTime;
varying vec2 vAt;
varying float vKind;
varying float vHold;
varying vec2 vSun;
uniform vec3 uSunDir;
void main() {
  vAt = vec2(position.x * aPrint.w, position.z) * ${Ca.toFixed(2)} * 2.0;
  vKind = aPrint.x;
  float life = 150.0;
  vec4 world = instanceMatrix * vec4(position, 1.0);
  float far = distance(world.xyz, cameraPosition);
  vHold = aPrint.z * (1.0 - smoothstep(life * 0.45, life, uTime - aPrint.y)) * (1.0 - smoothstep(38.0, 62.0, far));
  // Direction of the light in the print's own frame.
  vec3 s = transpose(mat3(instanceMatrix)) * uSunDir;
  vSun = normalize(s.xz + vec2(1e-4)) * vec2(aPrint.w, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
  if (vHold <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`,Ea=`
uniform float uHazed;
uniform vec3 uSunDir;
varying vec2 vAt;
varying float vKind;
varying float vHold;
varying vec2 vSun;

float oval(vec2 p, vec2 c, vec2 r) { p = (p - c) / r; return (length(p) - 1.0) * min(r.x, r.y); }
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }

/** Distance to the outline (negative inside); y runs forward, the print is 2 long. */
float outline(vec2 p) {
  if (vKind < 0.5) { // sandal: ball, instep and heel; the inner side is hollow
    float d = join(oval(p, vec2(0.0, 0.46), vec2(0.37, 0.52)), oval(p, vec2(0.02, -0.64), vec2(0.28, 0.34)), 0.42);
    return max(d, -oval(p, vec2(-0.5, -0.12), vec2(0.27, 0.42)));
  }
  if (vKind < 1.5) { // two pointed toes
    vec2 q = vec2(abs(p.x), p.y);
    q.x -= 0.4 - 0.1 * p.y;
    float w = 0.34 * (1.0 - 0.32 * smoothstep(-0.2, 1.0, p.y));
    return oval(q, vec2(0.0), vec2(w, 0.98));
  }
  if (vKind < 2.5) { // round hoof with a notch behind
    float d = oval(p, vec2(0.0, 0.0), vec2(0.86, 0.98));
    return max(d, 0.17 - abs(p.x) - max(0.0, p.y + 0.62) * 0.55);
  }
  if (vKind < 3.5) { // pad and four toes
    float d = join(oval(p, vec2(0.0, -0.42), vec2(0.62, 0.36)), oval(p, vec2(0.0, -0.14), vec2(0.36, 0.3)), 0.2);
    vec2 q = vec2(abs(p.x), p.y);
    d = min(d, oval(q, vec2(0.25, 0.62), vec2(0.19, 0.29)));
    return min(d, oval(q, vec2(0.65, 0.26), vec2(0.18, 0.27)));
  }
  if (vKind < 4.5) return oval(p, vec2(0.0), vec2(0.9, 0.97)); // an elephant's sole
  // a camel's: broad and soft, parted in front
  float d = oval(vec2(abs(p.x), p.y), vec2(0.34, 0.0), vec2(0.52, 0.94));
  return max(d, 0.07 - abs(p.x) - max(0.0, 0.32 - p.y) * 0.4);
}

/** Height of the earth: pressed down inside, pushed up around the edge. */
float earth(vec2 p, float soft) {
  float d = outline(p);
  float floorAt = -smoothstep(soft, -0.16, d);
  // A hoof bears on its rim, an elephant's sole is cracked.
  if (vKind > 1.5 && vKind < 2.5) floorAt *= 0.55 + 0.45 * smoothstep(-0.45, -0.12, d);
  if (vKind > 3.5 && vKind < 4.5) floorAt *= 0.86 + 0.14 * smoothstep(0.0, 0.25, abs(sin(p.x * 7.0 + sin(p.y * 5.0)) * sin(p.y * 6.0 + p.x * 3.0)));
  return floorAt + 0.32 * smoothstep(0.34, 0.06, d) * smoothstep(-0.06, 0.08, d);
}

void main() {
  float soft = clamp(fwidth(vAt.y) * 1.2, 0.03, 0.5);
  float h = earth(vAt, soft);
  float slope = (earth(vAt + vSun * 0.09, soft) - h) / 0.09;
  // Full sun rakes across the print; under cloud it is only darker inside.
  float sun = (1.0 - uHazed) * clamp(1.4 - uSunDir.y, 0.4, 1.0);
  float f = 1.0 + min(h, 0.0) * 0.34 + max(h, 0.0) * 0.22 - clamp(slope, -1.6, 1.6) * mix(0.05, 0.13, sun);
  gl_FragColor = vec4(vec3(mix(1.0, clamp(f, 0.3, 1.35), vHold)), 1.0);
  #include <colorspace_fragment>
}
`,Da=class{constructor(e,t,n,r=()=>1){F(this,`ground`,void 0),F(this,`soft`,void 0),F(this,`hazed`,{value:0}),F(this,`mesh`,void 0),F(this,`info`,void 0),F(this,`capacity`,void 0),F(this,`next`,0),F(this,`used`,0),F(this,`byCell`,new Map),F(this,`cellOf`,void 0),F(this,`changed`,!1),F(this,`m`,new l),F(this,`q`,new T),F(this,`turnBy`,new T),F(this,`n`,new j),F(this,`at`,new j),F(this,`size`,new j),F(this,`up`,new j(0,1,0)),this.ground=n,this.soft=r,this.capacity=e,this.cellOf=new Float64Array(e).fill(NaN);let i=new d(1,1).rotateX(-Math.PI/2);this.info=new de(new Float32Array(e*4),4).setUsage(Me),i.setAttribute(`aPrint`,this.info);let a=new le({vertexShader:Ta,fragmentShader:Ea,uniforms:{uTime:t.uTime,uSunDir:t.uSunDir,uHazed:this.hazed},transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,blending:5,blendEquation:100,blendSrc:208,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201});this.mesh=new ue(i,a,e),this.mesh.instanceMatrix.setUsage(Me),this.mesh.name=`footprints`,this.mesh.frustumCulled=!1,this.mesh.count=0,this.mesh.renderOrder=1}press(e,t,n,r,i,a,o,s){let c=a*this.soft(t,n);if(c<.05)return;let l=Math.round(t/wa)*65536+Math.round(n/wa),u=this.byCell.get(l)??-1;if(u<0){u=this.next,this.next=(this.next+1)%this.capacity,this.used=Math.max(this.used,u+1);let e=this.cellOf[u];!Number.isNaN(e)&&this.byCell.get(e)===u&&this.byCell.delete(e),this.byCell.set(l,u),this.cellOf[u]=l}let d=this.ground(t,n);this.n.set(this.ground(t-.3,n)-this.ground(t+.3,n),.6,this.ground(t,n-.3)-this.ground(t,n+.3)).normalize(),this.q.setFromUnitVectors(this.up,this.n).multiply(this.turnBy.setFromAxisAngle(this.up,r)),this.at.set(t,d,n).addScaledVector(this.n,.012),this.size.set(i*2*Ca,1,i*2*Ca),this.mesh.setMatrixAt(u,this.m.compose(this.at,this.q,this.size)),this.info.setXYZW(u,Sa[e],s,c,o?-1:1),this.changed=!0}clear(){this.byCell.clear(),this.cellOf.fill(NaN),this.next=0,this.used=0,this.changed=!0}update(){this.mesh.count=this.used,this.mesh.visible=this.used>0,this.changed&&(this.changed=!1,this.mesh.instanceMatrix.needsUpdate=!0,this.info.needsUpdate=!0)}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.mesh.dispose()}},Oa=class{constructor(e){F(this,`object`,new b),F(this,`pickables`,[]),F(this,`markers`,[]),F(this,`geometry`,new d(1,1.3).translate(0,.625,0)),F(this,`hitGeometry`,new ve(1,10,8)),F(this,`hitMaterial`,new v({visible:!1})),F(this,`highlighted`,null),F(this,`tmpUp`,new j),F(this,`visible`,!0),F(this,`getSeaState`,void 0),this.object.name=`HotspotMarkers`,this.getSeaState=e.getSeaState;for(let t of e.defs){if(!t.marker)continue;let n={uHighlight:{value:0},uOpacity:{value:1},uTime:e.shared.uTime},r=new le({name:`Marker:${t.id}`,uniforms:n,vertexShader:`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,fragmentShader:`
          uniform float uHighlight;
          uniform float uOpacity;
          uniform float uTime;
          varying vec2 vUv;
          // A location pin: round head with an inner dot and a point at the bottom.
          void main() {
            vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y * 2.6 - 0.6);
            vec2 headC = vec2(0.0, 1.25);
            float dHead = length(p - headC) - 0.62;
            // Tapered tail from the head down to the tip at (0, -0.55).
            float tailT = clamp((headC.y - p.y) / 1.8, 0.0, 1.0);
            float tailW = mix(0.5, 0.0, tailT);
            float dTail = abs(p.x) - tailW;
            float inTail = step(-0.55, p.y) * step(p.y, headC.y);
            float d = min(dHead, mix(1.0, dTail, inTail));
            float aa = 0.06;
            float body = 1.0 - smoothstep(-aa, aa, d);
            float outline = 1.0 - smoothstep(-aa, aa, d - 0.1);
            float inner = 1.0 - smoothstep(0.22 - aa, 0.22 + aa, length(p - headC));
            float pulse = 0.5 + 0.5 * sin(uTime * 2.0);
            float halo = (1.0 - smoothstep(0.62, 1.05 + 0.1 * pulse, length(p - headC))) * 0.25 * (1.0 - body);
            vec3 gold = mix(vec3(0.86, 0.62, 0.24), vec3(0.98, 0.8, 0.42), uHighlight);
            vec3 col = mix(vec3(0.08, 0.06, 0.03), gold, body);
            col = mix(col, vec3(0.08, 0.06, 0.03), inner);
            float a = max(max(outline, body), halo) * uOpacity;
            if (a < 0.01) discard;
            col = mix(gold * 0.8, col, step(0.001, outline));
            gl_FragColor = vec4(col * a, a);
            #include <colorspace_fragment>
          }
        `,toneMapped:!1,transparent:!0,depthWrite:!1,depthTest:!0,premultipliedAlpha:!0,fog:!1}),i=new f(this.geometry,r);i.renderOrder=40,i.frustumCulled=!1,i.userData.hotspot=t.id;let a=new f(this.hitGeometry,this.hitMaterial);a.userData.hotspot=t.id,a.visible=!0;let o=new j(t.x,U(t.x,t.z)+t.lift,t.z);(t.id===`sea`||t.id===`opening`||t.id===`waterWalls`)&&(o.y=Math.max(o.y,t.lift)),i.position.copy(o),a.position.copy(o),this.object.add(i,a),this.pickables.push(a),this.markers.push({def:t,sprite:i,hit:a,uniforms:n,base:o,opacity:1})}}setHighlighted(e){this.highlighted=e}setVisible(e){this.visible=e}update(e){let t=e.camera,n=this.getSeaState(),r=Sn(n),i=n.openFront<=0&&n.closeFront<=0,a=2*Math.tan(t.fov*Math.PI/360);for(let n of this.markers){let o=this.visible&&(n.def.visibleWhen===`always`||n.def.visibleWhen===`seaOpen`&&r||n.def.visibleWhen===`seaCalm`&&i),s=t.position.distanceTo(n.base),c=n.def.id===`city`||n.def.id===`distantLandscape`?9e3:2600;n.opacity+=((o&&s>6&&s<c?1:0)-n.opacity)*Math.min(1,e.realDt*4);let l=n.opacity>.02;if(n.sprite.visible=l,n.hit.visible=l&&n.opacity>.5,!l)continue;let u=+(this.highlighted===n.def.id);n.uniforms.uHighlight.value+=(u-n.uniforms.uHighlight.value)*Math.min(1,e.realDt*8),n.uniforms.uOpacity.value=n.opacity;let d=s*a*(.034+.008*n.uniforms.uHighlight.value),f=e.reducedMotion?0:Math.sin(e.time*1.4+n.base.x)*d*.08;n.sprite.position.set(n.base.x,n.base.y+f,n.base.z),n.sprite.quaternion.copy(t.quaternion),n.sprite.scale.setScalar(d),this.tmpUp.set(0,1,0).applyQuaternion(t.quaternion),n.hit.position.copy(n.sprite.position).addScaledVector(this.tmpUp,d*.9),n.hit.scale.setScalar(d*.55)}}dispose(){for(let e of this.markers)e.sprite.material.dispose();this.geometry.dispose(),this.hitGeometry.dispose(),this.hitMaterial.dispose(),this.object.removeFromParent()}},ka=new Set([`shoreline`,`sea`,`opening`,`waterWalls`,`crossingPath`,`distantLandscape`,`encampment`,`city`,`israelites`,`pursuers`,`farShore`,`strikePoint`,`sunrise`]),Aa=class{constructor(e){F(this,`opts`,void 0),F(this,`raycaster`,new _),F(this,`ndc`,new Oe),this.opts=e,this.raycaster.params.Points={threshold:0}}pick(e,t,n){this.ndc.set(e,t),this.raycaster.setFromCamera(this.ndc,n),this.raycaster.far=8e3;let r=this.raycaster.ray,i=null,a=this.opts.getObjects().filter(e=>e.visible),s=this.raycaster.intersectObjects(a,!1);for(let e of s){let t=e.object;for(;t&&!t.userData.hotspot;)t=t.parent;let n=t?.userData.hotspot;if(n&&ka.has(n)){i={hotspot:n,point:e.point.clone(),distance:e.distance};break}}let c=this.march(r.origin,r.direction,i?i.distance:8e3);if(c&&(!i||c.distance<i.distance)&&(i=c),i)return i;let l=this.opts.getSunDir();return l.y>-.03&&r.direction.angleTo(l)<o.degToRad(6)?{hotspot:`sunrise`,point:r.origin.clone().addScaledVector(r.direction,3e3),distance:3e3}:null}march(e,t,n){let r=this.opts.getSeaState(),i=.3,a=new j,o=i;for(;i<n;){if(a.copy(e).addScaledVector(t,i),a.y>450&&t.y>=0)return null;let n=this.classify(a,r);if(n){let s=o,c=i;for(let n=0;n<8;n++){let n=(s+c)/2;a.copy(e).addScaledVector(t,n),this.classify(a,r)?c=n:s=n}return a.copy(e).addScaledVector(t,c),{hotspot:this.classify(a,r)??n,point:a.clone(),distance:c}}o=i,i+=Math.max(.4,i*.012)}return null}classify(e,t){let n=kt(e.z),r=U(e.x,e.z),i=n>0&&n<3e3,a=Math.abs(e.x-H(n)),o=i?_n(n,t):0;if(i&&o>.5&&a<o)return e.y<=r?`crossingPath`:null;if(i&&o>.5&&a<o+8&&e.y>r&&e.y<vn(n,t)+1)return`waterWalls`;if(sn(e.x,e.z)){let s=i?yn(n,a,t):0;return e.y<=Math.max(s,r)?e.y<=r&&r>-.2?this.landKind(e):s>1.5?a<o+40?`waterWalls`:`opening`:Math.hypot(e.x-V.strikePoint.x,e.z-V.strikePoint.z)<14?`strikePoint`:`sea`:null}return e.y<=r?this.landKind(e):null}landKind(e){let t=kt(e.z);return Math.hypot(e.x-V.strikePoint.x,e.z-V.strikePoint.z)<14?`strikePoint`:Math.hypot(e.x-V.camp.x,e.z-V.camp.z)<138?`encampment`:Math.hypot(e.x-V.city.x,e.z-V.city.z)<420?`city`:t<0&&t>-240&&Math.abs(e.x)<700?`shoreline`:t>3e3&&t<3320&&Math.abs(e.x)<700?`farShore`:`distantLandscape`}},ja=55,Ma=700;function Na(e,t){switch(e??`inOut`){case`linear`:return N(t);case`in`:return Ue(t);case`out`:return He(t);default:return Ve(t)}}var Pa=class{constructor(e){F(this,`opts`,void 0),F(this,`reducedMotion`,!1),F(this,`shots`,[]),F(this,`time`,0),F(this,`total`,0),F(this,`blendIn`,2),F(this,`_active`,!1),F(this,`fromPos`,new j),F(this,`fromQuat`,new T),F(this,`fromFov`,ja),F(this,`pos`,new j),F(this,`target`,new j),F(this,`tmp`,new j),F(this,`lookObj`,new x),F(this,`followPos`,new j),F(this,`followTarget`,new j),F(this,`followInit`,!1),F(this,`fov`,ja),F(this,`captured`,!1),this.opts=e}get active(){return this._active}resolve(e,t=new j){let[n,r,i]=e,a=typeof r==`number`?r:this.opts.groundHeight(n,i)+r.ground;return t.set(n,a,i)}play(e,t={}){let n=0;this.shots=e.map(e=>{let t={shot:e,start:n,end:n+e.duration};if(n+=e.duration,e.kind===`path`){let n=e.points.map(e=>this.resolve(e));if(t.posCurve=new De(n.length>1?n:[n[0],n[0].clone()],!1,`centripetal`),e.targets!==`ahead`){let n=e.targets.map(e=>this.resolve(e));t.targetCurve=new De(n.length>1?n:[n[0],n[0].clone()],!1,`centripetal`)}}else e.kind===`static`?(t.position=this.resolve(e.position),t.target=this.resolve(e.target)):e.kind===`orbit`&&(t.center=this.resolve(e.center));return t}),this.total=n,this.time=t.startTime??0,this.blendIn=this.reducedMotion?Math.min(.8,t.blendIn??2):t.blendIn??2,this._active=this.shots.length>0,this.captured=!1,this.followInit=!1}stop(){this._active=!1,this.shots=[]}evaluate(e,t){let n=Math.min(e,Math.max(0,this.total-1e-4)),r=this.shots.find(e=>n>=e.start&&n<e.end)??this.shots[this.shots.length-1],i=r.shot,a=i.duration>0?N((n-r.start)/i.duration):1;this.fov=i.fov??ja;let o=this.reducedMotion;switch(i.kind){case`static`:this.pos.copy(r.position),this.target.copy(r.target);break;case`path`:{let e=o?.85+.15*a:Na(i.ease,a),t=r.posCurve;t.getPoint(e,this.pos),r.targetCurve?r.targetCurve.getPoint(e,this.target):(t.getPoint(Math.min(1,e+.02),this.tmp),this.target.copy(this.tmp).sub(this.pos).normalize().multiplyScalar(50).add(this.pos),this.target.y=this.pos.y+(this.tmp.y-this.pos.y)*.5);break}case`orbit`:{let e=o?.5:Na(i.ease,a),t=(i.fromDeg+(i.toDeg-i.fromDeg)*e)*Math.PI/180,n=r.center;this.pos.set(n.x+Math.cos(t)*i.radius,n.y+i.height,n.z-Math.sin(t)*i.radius),this.target.copy(n);break}case`follow`:{this.opts.getFocus(i.subject,this.tmp);let[e,n,r]=i.offset,[a,s,c]=i.lookOffset??[0,0,0],l=new j(this.tmp.x+e,this.tmp.y+n,this.tmp.z+r),u=new j(this.tmp.x+a,this.tmp.y+s,this.tmp.z+c),d=this.opts.groundHeight(l.x,l.z)+1.2;l.y<d&&(l.y=d),this.followInit||(this.followPos.copy(l),this.followTarget.copy(u),this.followInit=!0);let f=1-Math.exp(-(o?.8:1.6)*t);this.followPos.lerp(l,f),this.followTarget.lerp(u,f),this.pos.copy(this.followPos),this.target.copy(this.followTarget);break}}let s=this.opts.groundHeight(this.pos.x,this.pos.z)+.8;this.pos.y<s&&(this.pos.y=s)}update(e,t){if(!this._active)return!1;this.captured||(this.fromPos.copy(t.position),this.fromQuat.copy(t.quaternion),this.fromFov=t.fov,this.captured=!0),this.time+=e,this.evaluate(this.time,e),this.lookObj.position.copy(this.pos),this.lookObj.lookAt(this.target),this.lookObj.rotateY(Math.PI),this.blendIn>0&&this.fromPos.distanceTo(this.pos)>Ma&&(this.blendIn=0);let n=this.blendIn>0?Be(this.time/this.blendIn):1;t.position.copy(this.fromPos).lerp(this.pos,n),t.quaternion.copy(this.fromQuat).slerp(this.lookObj.quaternion,n);let r=this.fromFov+(this.fov-this.fromFov)*n;return Math.abs(t.fov-r)>.01&&(t.fov=r,t.updateProjectionMatrix()),!0}},K=(e,t,n=0)=>[H(e)+n,{ground:t},At(e)],q=(e,t,n=0)=>[H(e)+n,t,At(e)],Fa=V.northShore,Ia=[{id:`moses-and-pharaoh`,duration:46,initial:{timeOfDay:`afternoon`,sea:`calm`,crowd:`camp`,pursuers:`hidden`,rain:0,swarm:0},shots:[{kind:`path`,duration:12,points:[[-1195,9,2990],[-1070,8.2,2962]],targets:[[-900,15,2815],[-900,19,2800]],fov:46},{kind:`path`,duration:11,points:[[-906,{ground:2.4},2886],[-899,{ground:3},2852]],targets:[[-900,20,2800],[-900,23,2790]],fov:56},{kind:`path`,duration:12,points:[[-931,45,2821],[-884,39,2815]],targets:[[-903,12,2730],[-900,13,2705]],fov:52},{kind:`path`,duration:16,points:[[-655,62,3040],[-770,84,3075]],targets:[[-905,6,2790],[-915,4,2770]],fov:48}],events:[{at:10,type:`keyVerse`,ref:`7:105`},{at:30,type:`keyVerse`,ref:null}],narrationTimes:[1.5,11,22,33],refs:[`7:103-106`,`10:75-78`,`44:17-21`],exploreSpawn:{x:-45,z:245,yawDeg:8}},{id:`the-signs`,duration:54,initial:{timeOfDay:`afternoon`,sea:`calm`,crowd:`camp`,pursuers:`hidden`,rain:0,swarm:0},shots:[{kind:`path`,duration:18,points:[[-555,{ground:2},2884],[-590,{ground:3.4},2882]],targets:[[-890,27,2812],[-900,30,2810]],fov:50},{kind:`path`,duration:13,points:[[-1022,9.4,2972],[-990,8.6,2952]],targets:[[-880,21,2840],[-885,20,2835]],fov:56},{kind:`path`,duration:11,points:[[-1206,29,2905],[-1130,24,2896]],targets:[[-1010,9,2770],[-985,12,2780]],fov:52},{kind:`path`,duration:16,points:[[-1105,8,2985],[-1040,8.6,2968]],targets:[[-900,18,2815],[-900,19,2810]],fov:46}],events:[{at:1,type:`timeOfDay`,name:`storm`,seconds:8},{at:8,type:`rain`,amount:1,fade:5},{at:12,type:`audio`,cue:`thunder`},{at:20,type:`keyVerse`,ref:`7:133`},{at:21,type:`swarm`,amount:.9,fade:4},{at:22,type:`river`,amount:1,fade:7},{at:27,type:`audio`,cue:`thunder`},{at:36,type:`keyVerse`,ref:null},{at:38,type:`rain`,amount:0,fade:6},{at:38,type:`river`,amount:0,fade:6},{at:40,type:`swarm`,amount:0,fade:5},{at:42,type:`timeOfDay`,name:`dusk`,seconds:10}],narrationTimes:[1.5,11,21,31,42],refs:[`7:107-108`,`7:113-122`,`7:130-135`,`10:79-82`],exploreSpawn:{x:-45,z:245,yawDeg:8}},{id:`the-departure`,duration:42,initial:{timeOfDay:`night`,sea:`calm`,crowd:`camp`,pursuers:`hidden`,rain:0,swarm:0},shots:[{kind:`orbit`,duration:16,center:[-66,{ground:1.6},290],radius:44,height:6.5,fromDeg:205,toDeg:250,fov:50},{kind:`path`,duration:14,points:[[-69,{ground:1.9},190],[-58,{ground:2.3},160]],targets:[[-35,{ground:1.5},160],[-22,{ground:1.4},130]],fov:52},{kind:`path`,duration:16,points:[[-96,{ground:15},218],[-78,{ground:11},178]],targets:[[-16,2,60],[0,2,-10]],fov:50}],events:[{at:4,type:`crowd`,formation:`departing`},{at:16,type:`crowd`,formation:`departing`,instant:!0},{at:8,type:`keyVerse`,ref:`26:52`},{at:22,type:`keyVerse`,ref:null}],narrationTimes:[1.5,13,26],refs:[`20:77`,`26:52`,`44:23`],exploreSpawn:{x:-60,z:262,yawDeg:0}},{id:`approaching-the-sea`,duration:44,initial:{timeOfDay:`predawn`,sea:`calm`,crowd:`departing`,pursuers:`distant`,rain:0,swarm:0},shots:[{kind:`path`,duration:16,points:[[-120,{ground:17},150],[-78,{ground:9},96]],targets:[[0,2,-30],[10,2,-160]],fov:50},{kind:`path`,duration:15,points:[[-306,{ground:2.2},470],[-292,{ground:2.6},452]],targets:[[-420,{ground:3},590],[-392,{ground:2.4},556]],fov:48},{kind:`path`,duration:18,points:[[46,{ground:3.4},8],[38,{ground:4.4},14]],targets:[[-90,7,190],[-130,11,250]],fov:50}],events:[{at:1,type:`crowd`,formation:`shore`},{at:16,type:`pursuers`,formation:`approaching`,instant:!0},{at:18,type:`timeOfDay`,name:`sunrise`,seconds:20},{at:20,type:`keyVerse`,ref:`26:60`},{at:34,type:`keyVerse`,ref:null}],narrationTimes:[1.5,15,28],refs:[`26:53-60`],exploreSpawn:{x:6,z:40,yawDeg:0}},{id:`the-sea-opens`,duration:54,initial:{timeOfDay:`sunrise`,sea:`calm`,crowd:`shore`,pursuers:`approaching`,rain:0,swarm:0},shots:[{kind:`static`,duration:13,position:[-40,{ground:5},75],target:[25,6,-500],fov:50},{kind:`path`,duration:24,points:[[0,{ground:38},175],[6,{ground:22},70]],targets:[q(1300,0),q(1e3,5)],fov:55},{kind:`path`,duration:20,points:[K(-25,2.2,6),K(40,2,4)],targets:[q(400,22),q(500,26)],fov:62}],events:[{at:7,type:`keyVerse`,ref:`26:62`},{at:13,type:`keyVerse`,ref:`26:63`},{at:14,type:`strike`,x:V.strikePoint.x,z:V.strikePoint.z},{at:15,type:`seaOpen`,duration:18},{at:33,type:`keyVerse`,ref:null},{at:30,type:`pursuers`,formation:`atShore`}],narrationTimes:[1.5,7,13,36],refs:[`26:61-63`,`2:50`,`20:77`],exploreSpawn:{x:6,z:30,yawDeg:0}},{id:`entering-the-passage`,duration:42,initial:{timeOfDay:`sunrise`,sea:`open`,crowd:`shore`,pursuers:`distant`,rain:0,swarm:0},shots:[{kind:`follow`,duration:18,subject:`crowd`,offset:[-14,16,52],lookOffset:[0,4,-60],fov:58},{kind:`path`,duration:24,points:[K(132,2.4,25),K(176,2.8,23)],targets:[K(188,5,-4),K(246,9,-2)],ease:`linear`,fov:64}],events:[{at:1,type:`crowd`,formation:`entering`},{at:4,type:`keyVerse`,ref:`20:77`},{at:18,type:`crowd`,formation:`entering`,instant:!0},{at:20,type:`keyVerse`,ref:null},{at:22,type:`pursuers`,formation:`approaching`}],narrationTimes:[1.5,12,27],refs:[`20:77`,`2:50`],exploreSpawn:{x:H(90),z:At(90),yawDeg:0}},{id:`the-crossing`,duration:46,initial:{timeOfDay:`sunrise`,sea:`open`,crowd:`crossing`,pursuers:`atShore`,rain:0,swarm:0},shots:[{kind:`path`,duration:16,points:[K(1455,3.4,24),K(1480,3.8,21)],targets:[K(1530,8,-4),K(1570,11,-2)],fov:62},{kind:`path`,duration:15,points:[q(1180,128,-96),q(1500,140,-74)],targets:[q(1400,-30),q(1780,-25)],fov:50},{kind:`path`,duration:15,points:[K(1546,2,-23),K(1560,2.2,-22)],targets:[K(1620,7,8),K(1640,9,6)],fov:60}],events:[{at:0,type:`timeOfDay`,name:`morning`,seconds:40},{at:12,type:`keyVerse`,ref:`26:65`},{at:28,type:`keyVerse`,ref:null}],narrationTimes:[1.5,14,30],refs:[`10:90`,`26:65`,`2:50`],exploreSpawn:{x:H(1500),z:At(1500),yawDeg:0}},{id:`the-pursuit`,duration:48,initial:{timeOfDay:`morning`,sea:`open`,crowd:`leaving`,pursuers:`atShore`,rain:0,swarm:0},shots:[{kind:`static`,duration:14,position:[-70,{ground:24},140],target:q(350,-5),fov:50},{kind:`path`,duration:16,points:[K(640,2.3,25),K(622,2.8,23)],targets:[K(588,4,-4),K(566,4,-2)],fov:58},{kind:`path`,duration:18,points:[q(470,122,66),q(790,130,74)],targets:[q(660,-6),q(990,-6)],fov:46}],events:[{at:2,type:`pursuers`,formation:`entering`},{at:8,type:`keyVerse`,ref:`26:64`},{at:14,type:`pursuers`,formation:`inPassage`,instant:!0},{at:22,type:`keyVerse`,ref:`20:79`},{at:34,type:`keyVerse`,ref:null},{at:30,type:`crowd`,formation:`farShore`}],narrationTimes:[1.5,12,23,35],refs:[`10:90`,`26:64`,`20:78-79`],exploreSpawn:{x:H(B-300),z:At(B-300),yawDeg:180}},{id:`the-waters-close`,duration:58,initial:{timeOfDay:`morning`,sea:`open`,crowd:`farShore`,pursuers:`inPassage`,rain:0,swarm:0},shots:[{kind:`path`,duration:11,points:[[176,{ground:56},Fa.z-96],[150,{ground:50},Fa.z-80]],targets:[q(B-150,12),q(B-330,8)],fov:54},{kind:`path`,duration:10,points:[q(1640,66,128),q(1600,60,120)],targets:[q(1960,8),q(1330,2)],fov:56},{kind:`path`,duration:10,points:[[-96,{ground:44},96],[-84,{ground:38},84]],targets:[q(330,10),q(200,6)],fov:54},{kind:`path`,duration:12,points:[q(900,20,74),q(860,27,84)],targets:[q(560,0),q(470,0)],fov:54},{kind:`static`,duration:15,position:[10,{ground:26},Fa.z-90],target:q(1500,-2),fov:46}],events:[{at:4,type:`seaClose`,duration:26},{at:4,type:`audio`,cue:`seaClose`},{at:6,type:`keyVerse`,ref:`20:78`},{at:20,type:`keyVerse`,ref:`10:90`},{at:31,type:`keyVerse`,ref:`10:91`},{at:42,type:`keyVerse`,ref:`10:92`},{at:54,type:`keyVerse`,ref:null}],narrationTimes:[3,19,30,41,50],refs:[`26:66`,`20:78`,`10:90-92`,`2:50`,`7:136`],exploreSpawn:{x:22,z:Fa.z-40,yawDeg:180}},{id:`conclusion`,duration:48,initial:{timeOfDay:`morning`,sea:`calm`,crowd:`farShore`,pursuers:`hidden`,rain:0,swarm:0},shots:[{kind:`orbit`,duration:24,center:[30,{ground:3},Fa.z-120],radius:110,height:34,fromDeg:40,toDeg:110,fov:50},{kind:`static`,duration:28,position:[20,{ground:3},Fa.z-50],target:[0,4,-1200],fov:50}],events:[{at:3,type:`keyVerse`,ref:`44:24`},{at:14,type:`keyVerse`,ref:`7:137`},{at:26,type:`keyVerse`,ref:`26:67`},{at:40,type:`keyVerse`,ref:null}],narrationTimes:[2,13,25,37],refs:[`44:24`,`7:137`,`26:67-68`,`2:49-50`],exploreSpawn:{x:20,z:Fa.z-60,yawDeg:180}}],La=Ia.findIndex(e=>e.id===`the-sea-opens`),Ra=class{constructor(e){F(this,`chapters`,void 0),F(this,`autoAdvance`,!0),F(this,`world`,void 0),F(this,`rig`,void 0),F(this,`emitter`,new Tn),F(this,`delay`,void 0),F(this,`fired`,new Set),F(this,`countdown`,null),F(this,`st`,{active:!1,chapterIndex:-1,chapterId:null,time:0,duration:0,paused:!1,narrationIndex:-1,finished:!1,chapterEnded:!1}),this.chapters=e.chapters,this.world=e.world,this.rig=e.rig,this.delay=e.autoAdvanceDelay??7}get state(){return this.st}get autoAdvanceIn(){return this.countdown}on(e,t){return this.emitter.on(e,t)}emitState(){this.emitter.emit(`state`,{...this.st})}start(e=0){this.st.active=!0,this.st.finished=!1,this.goTo(e)}goTo(e){let t=Math.max(0,Math.min(this.chapters.length-1,e)),n=this.chapters[t];this.st.active=!0,this.st.chapterIndex=t,this.st.chapterId=n.id,this.st.time=0,this.st.duration=n.duration,this.st.paused=!1,this.st.narrationIndex=-1,this.st.chapterEnded=!1,this.st.finished=!1,this.countdown=null,this.fired=new Set,this.world.applySnapshot(n.initial),this.rig.play(n.shots,{blendIn:2.5}),this.emitter.emit(`chapterStart`,{index:t}),this.processTimeline(),this.emitState()}seek(e,t){let n=Math.max(0,Math.min(this.chapters.length-1,e)),r=this.chapters[n],i=Math.max(0,Math.min(r.duration-.1,t));this.st.active=!0,this.st.chapterIndex=n,this.st.chapterId=r.id,this.st.time=i,this.st.duration=r.duration,this.st.narrationIndex=-1,this.st.chapterEnded=!1,this.st.finished=!1,this.countdown=null,this.fired=new Set,this.world.applySnapshot(r.initial);let a=r.events.map((e,t)=>({e,k:t})).filter(({e})=>e.at<=i);a.sort((e,t)=>e.e.at-t.e.at);let o=0;for(let{e,k:t}of a)this.world.pass(e.at-o),o=e.at,this.fired.add(t),this.world.runEvent(e);this.world.pass(i-o),this.rig.play(r.shots,{blendIn:0,startTime:i}),this.emitter.emit(`chapterStart`,{index:n}),this.processTimeline(),this.emitState()}pause(){this.st.active&&!this.st.paused&&(this.st.paused=!0,this.emitState())}resume(){this.st.active&&this.st.paused&&(this.st.paused=!1,this.emitState())}togglePause(){this.st.paused?this.resume():this.pause()}next(){this.st.active&&(this.st.chapterIndex>=this.chapters.length-1?this.finish():this.goTo(this.st.chapterIndex+1))}prev(){this.st.active&&this.goTo(Math.max(0,this.st.chapterIndex-1))}replay(){this.st.active&&this.goTo(this.st.chapterIndex)}stop(){this.st.active=!1,this.st.paused=!1,this.countdown=null,this.rig.stop(),this.emitState()}finish(){this.st.finished=!0,this.st.chapterEnded=!0,this.countdown=null,this.emitter.emit(`finished`,{}),this.emitState()}processTimeline(){let e=this.chapters[this.st.chapterIndex];e.events.forEach((e,t)=>{!this.fired.has(t)&&e.at<=this.st.time&&(this.fired.add(t),this.world.runEvent(e))});let t=-1;e.narrationTimes.forEach((e,n)=>{e<=this.st.time&&(t=n)}),t!==this.st.narrationIndex&&(this.st.narrationIndex=t,t>=0&&this.emitter.emit(`narration`,{chapterIndex:this.st.chapterIndex,lineIndex:t}))}update(e,t){if(this.st.active){if(!this.st.paused){let t=this.chapters[this.st.chapterIndex];this.st.time=Math.min(this.st.time+e,t.duration+3600),this.processTimeline(),!this.st.chapterEnded&&this.st.time>=t.duration?(this.st.chapterEnded=!0,this.emitter.emit(`chapterEnd`,{index:this.st.chapterIndex}),this.st.chapterIndex>=this.chapters.length-1?this.finish():this.autoAdvance&&(this.countdown=this.delay),this.emitState()):this.countdown!==null&&(this.autoAdvance?(this.countdown-=e,this.countdown<=0&&(this.countdown=null,this.next())):this.countdown=null)}this.rig.update(this.st.paused?0:e,t)}}dispose(){this.emitter.clear(),this.rig.stop()}},za=[{id:`strikePoint`,x:V.strikePoint.x,z:V.strikePoint.z,lift:2.6,marker:!0,visibleWhen:`always`},{id:`shoreline`,x:64,z:14,lift:3,marker:!0,visibleWhen:`always`},{id:`sea`,x:-170,z:-140,lift:7,marker:!0,visibleWhen:`always`},{id:`opening`,x:H(45),z:At(45),lift:9,marker:!0,visibleWhen:`seaOpen`},{id:`waterWalls`,x:H(170)-31,z:At(170),lift:14,marker:!0,visibleWhen:`seaOpen`},{id:`crossingPath`,x:H(330),z:At(330),lift:2.4,marker:!0,visibleWhen:`seaOpen`},{id:`farShore`,x:14,z:V.northShore.z-14,lift:4,marker:!0,visibleWhen:`always`},{id:`encampment`,x:V.camp.x,z:V.camp.z,lift:9,marker:!0,visibleWhen:`always`},{id:`distantLandscape`,x:420,z:-1700,lift:60,marker:!0,visibleWhen:`always`},{id:`city`,x:V.city.x,z:V.city.z,lift:95,marker:!0,visibleWhen:`always`},{id:`israelites`,x:V.camp.x,z:V.camp.z,lift:3,marker:!1,visibleWhen:`always`},{id:`pursuers`,x:V.pursuerStart.x,z:V.pursuerStart.z,lift:3,marker:!1,visibleWhen:`always`},{id:`sunrise`,x:0,z:-3e3,lift:100,marker:!1,visibleWhen:`always`}];za.map(e=>e.id);var Ba=[{id:`camp`,x:-45,z:245,yawDeg:8,pitchDeg:-3,requiresOpenSea:!1},{id:`shoreline`,x:6,z:24,yawDeg:0,pitchDeg:2,requiresOpenSea:!1},{id:`overlook`,x:V.southOverlook.x,z:V.southOverlook.z,yawDeg:-32,pitchDeg:-8,requiresOpenSea:!1},{id:`passage`,x:H(260),z:At(260),yawDeg:0,pitchDeg:8,requiresOpenSea:!0},{id:`farShore`,x:22,z:V.northShore.z-32,yawDeg:180,pitchDeg:2,requiresOpenSea:!1},{id:`farOverlook`,x:V.northOverlook.x,z:V.northOverlook.z,yawDeg:154,pitchDeg:-8,requiresOpenSea:!1}],Va=Ba.map(e=>e.id),Ha={meta:{id:`tanzil-uthmani`,title:`Tanzil Quran Text (Uthmani)`,version:`1.1`,source:`Tanzil Project`,sourceUrl:`https://tanzil.net`,updatesUrl:`https://tanzil.net/updates/`,license:`Creative Commons Attribution 3.0 (verbatim copies only; changing the text is not allowed)`,options:`Uthmani script with pause marks, sajdah signs, rub-el-hizb signs and superscript alif`,retrieved:`2026-10-09`,notice:`# PLEASE DO NOT REMOVE OR CHANGE THIS COPYRIGHT BLOCK
#====================================================================
#
#  Tanzil Quran Text (Uthmani, Version 1.1)
#  Copyright (C) 2007-2026 Tanzil Project
#  License: Creative Commons Attribution 3.0
#
#  This copy of the Quran text is carefully produced, highly 
#  verified and continuously monitored by a group of specialists 
#  at Tanzil Project.
#
#  TERMS OF USE:
#
#  - Permission is granted to copy and distribute verbatim copies 
#    of this text, but CHANGING IT IS NOT ALLOWED.
#
#  - This Quran text can be used in any website or application, 
#    provided that its source (Tanzil Project) is clearly indicated, 
#    and a link is made to tanzil.net to enable users to keep
#    track of changes.
#
#  - This copyright notice shall be included in all verbatim copies 
#    of the text, and shall be reproduced appropriately in all files 
#    derived from or containing substantial portion of this text.
#
#  Please check updates at: http://tanzil.net/updates/
#
#====================================================================`},verses:JSON.parse(`{"2:49":"وَإِذْ نَجَّيْنَٰكُم مِّنْ ءَالِ فِرْعَوْنَ يَسُومُونَكُمْ سُوٓءَ ٱلْعَذَابِ يُذَبِّحُونَ أَبْنَآءَكُمْ وَيَسْتَحْيُونَ نِسَآءَكُمْ ۚ وَفِى ذَٰلِكُم بَلَآءٌ مِّن رَّبِّكُمْ عَظِيمٌ","2:50":"وَإِذْ فَرَقْنَا بِكُمُ ٱلْبَحْرَ فَأَنجَيْنَٰكُمْ وَأَغْرَقْنَآ ءَالَ فِرْعَوْنَ وَأَنتُمْ تَنظُرُونَ","7:103":"ثُمَّ بَعَثْنَا مِنۢ بَعْدِهِم مُّوسَىٰ بِـَٔايَٰتِنَآ إِلَىٰ فِرْعَوْنَ وَمَلَإِي۟هِۦ فَظَلَمُوا۟ بِهَا ۖ فَٱنظُرْ كَيْفَ كَانَ عَٰقِبَةُ ٱلْمُفْسِدِينَ","7:104":"وَقَالَ مُوسَىٰ يَٰفِرْعَوْنُ إِنِّى رَسُولٌ مِّن رَّبِّ ٱلْعَٰلَمِينَ","7:105":"حَقِيقٌ عَلَىٰٓ أَن لَّآ أَقُولَ عَلَى ٱللَّهِ إِلَّا ٱلْحَقَّ ۚ قَدْ جِئْتُكُم بِبَيِّنَةٍ مِّن رَّبِّكُمْ فَأَرْسِلْ مَعِىَ بَنِىٓ إِسْرَٰٓءِيلَ","7:106":"قَالَ إِن كُنتَ جِئْتَ بِـَٔايَةٍ فَأْتِ بِهَآ إِن كُنتَ مِنَ ٱلصَّٰدِقِينَ","7:107":"فَأَلْقَىٰ عَصَاهُ فَإِذَا هِىَ ثُعْبَانٌ مُّبِينٌ","7:108":"وَنَزَعَ يَدَهُۥ فَإِذَا هِىَ بَيْضَآءُ لِلنَّٰظِرِينَ","7:109":"قَالَ ٱلْمَلَأُ مِن قَوْمِ فِرْعَوْنَ إِنَّ هَٰذَا لَسَٰحِرٌ عَلِيمٌ","7:110":"يُرِيدُ أَن يُخْرِجَكُم مِّنْ أَرْضِكُمْ ۖ فَمَاذَا تَأْمُرُونَ","7:111":"قَالُوٓا۟ أَرْجِهْ وَأَخَاهُ وَأَرْسِلْ فِى ٱلْمَدَآئِنِ حَٰشِرِينَ","7:112":"يَأْتُوكَ بِكُلِّ سَٰحِرٍ عَلِيمٍ","7:113":"وَجَآءَ ٱلسَّحَرَةُ فِرْعَوْنَ قَالُوٓا۟ إِنَّ لَنَا لَأَجْرًا إِن كُنَّا نَحْنُ ٱلْغَٰلِبِينَ","7:114":"قَالَ نَعَمْ وَإِنَّكُمْ لَمِنَ ٱلْمُقَرَّبِينَ","7:115":"قَالُوا۟ يَٰمُوسَىٰٓ إِمَّآ أَن تُلْقِىَ وَإِمَّآ أَن نَّكُونَ نَحْنُ ٱلْمُلْقِينَ","7:116":"قَالَ أَلْقُوا۟ ۖ فَلَمَّآ أَلْقَوْا۟ سَحَرُوٓا۟ أَعْيُنَ ٱلنَّاسِ وَٱسْتَرْهَبُوهُمْ وَجَآءُو بِسِحْرٍ عَظِيمٍ","7:117":"۞ وَأَوْحَيْنَآ إِلَىٰ مُوسَىٰٓ أَنْ أَلْقِ عَصَاكَ ۖ فَإِذَا هِىَ تَلْقَفُ مَا يَأْفِكُونَ","7:118":"فَوَقَعَ ٱلْحَقُّ وَبَطَلَ مَا كَانُوا۟ يَعْمَلُونَ","7:119":"فَغُلِبُوا۟ هُنَالِكَ وَٱنقَلَبُوا۟ صَٰغِرِينَ","7:120":"وَأُلْقِىَ ٱلسَّحَرَةُ سَٰجِدِينَ","7:121":"قَالُوٓا۟ ءَامَنَّا بِرَبِّ ٱلْعَٰلَمِينَ","7:122":"رَبِّ مُوسَىٰ وَهَٰرُونَ","7:123":"قَالَ فِرْعَوْنُ ءَامَنتُم بِهِۦ قَبْلَ أَنْ ءَاذَنَ لَكُمْ ۖ إِنَّ هَٰذَا لَمَكْرٌ مَّكَرْتُمُوهُ فِى ٱلْمَدِينَةِ لِتُخْرِجُوا۟ مِنْهَآ أَهْلَهَا ۖ فَسَوْفَ تَعْلَمُونَ","7:124":"لَأُقَطِّعَنَّ أَيْدِيَكُمْ وَأَرْجُلَكُم مِّنْ خِلَٰفٍ ثُمَّ لَأُصَلِّبَنَّكُمْ أَجْمَعِينَ","7:125":"قَالُوٓا۟ إِنَّآ إِلَىٰ رَبِّنَا مُنقَلِبُونَ","7:126":"وَمَا تَنقِمُ مِنَّآ إِلَّآ أَنْ ءَامَنَّا بِـَٔايَٰتِ رَبِّنَا لَمَّا جَآءَتْنَا ۚ رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ","7:127":"وَقَالَ ٱلْمَلَأُ مِن قَوْمِ فِرْعَوْنَ أَتَذَرُ مُوسَىٰ وَقَوْمَهُۥ لِيُفْسِدُوا۟ فِى ٱلْأَرْضِ وَيَذَرَكَ وَءَالِهَتَكَ ۚ قَالَ سَنُقَتِّلُ أَبْنَآءَهُمْ وَنَسْتَحْىِۦ نِسَآءَهُمْ وَإِنَّا فَوْقَهُمْ قَٰهِرُونَ","7:128":"قَالَ مُوسَىٰ لِقَوْمِهِ ٱسْتَعِينُوا۟ بِٱللَّهِ وَٱصْبِرُوٓا۟ ۖ إِنَّ ٱلْأَرْضَ لِلَّهِ يُورِثُهَا مَن يَشَآءُ مِنْ عِبَادِهِۦ ۖ وَٱلْعَٰقِبَةُ لِلْمُتَّقِينَ","7:129":"قَالُوٓا۟ أُوذِينَا مِن قَبْلِ أَن تَأْتِيَنَا وَمِنۢ بَعْدِ مَا جِئْتَنَا ۚ قَالَ عَسَىٰ رَبُّكُمْ أَن يُهْلِكَ عَدُوَّكُمْ وَيَسْتَخْلِفَكُمْ فِى ٱلْأَرْضِ فَيَنظُرَ كَيْفَ تَعْمَلُونَ","7:130":"وَلَقَدْ أَخَذْنَآ ءَالَ فِرْعَوْنَ بِٱلسِّنِينَ وَنَقْصٍ مِّنَ ٱلثَّمَرَٰتِ لَعَلَّهُمْ يَذَّكَّرُونَ","7:131":"فَإِذَا جَآءَتْهُمُ ٱلْحَسَنَةُ قَالُوا۟ لَنَا هَٰذِهِۦ ۖ وَإِن تُصِبْهُمْ سَيِّئَةٌ يَطَّيَّرُوا۟ بِمُوسَىٰ وَمَن مَّعَهُۥٓ ۗ أَلَآ إِنَّمَا طَٰٓئِرُهُمْ عِندَ ٱللَّهِ وَلَٰكِنَّ أَكْثَرَهُمْ لَا يَعْلَمُونَ","7:132":"وَقَالُوا۟ مَهْمَا تَأْتِنَا بِهِۦ مِنْ ءَايَةٍ لِّتَسْحَرَنَا بِهَا فَمَا نَحْنُ لَكَ بِمُؤْمِنِينَ","7:133":"فَأَرْسَلْنَا عَلَيْهِمُ ٱلطُّوفَانَ وَٱلْجَرَادَ وَٱلْقُمَّلَ وَٱلضَّفَادِعَ وَٱلدَّمَ ءَايَٰتٍ مُّفَصَّلَٰتٍ فَٱسْتَكْبَرُوا۟ وَكَانُوا۟ قَوْمًا مُّجْرِمِينَ","7:134":"وَلَمَّا وَقَعَ عَلَيْهِمُ ٱلرِّجْزُ قَالُوا۟ يَٰمُوسَى ٱدْعُ لَنَا رَبَّكَ بِمَا عَهِدَ عِندَكَ ۖ لَئِن كَشَفْتَ عَنَّا ٱلرِّجْزَ لَنُؤْمِنَنَّ لَكَ وَلَنُرْسِلَنَّ مَعَكَ بَنِىٓ إِسْرَٰٓءِيلَ","7:135":"فَلَمَّا كَشَفْنَا عَنْهُمُ ٱلرِّجْزَ إِلَىٰٓ أَجَلٍ هُم بَٰلِغُوهُ إِذَا هُمْ يَنكُثُونَ","7:136":"فَٱنتَقَمْنَا مِنْهُمْ فَأَغْرَقْنَٰهُمْ فِى ٱلْيَمِّ بِأَنَّهُمْ كَذَّبُوا۟ بِـَٔايَٰتِنَا وَكَانُوا۟ عَنْهَا غَٰفِلِينَ","7:137":"وَأَوْرَثْنَا ٱلْقَوْمَ ٱلَّذِينَ كَانُوا۟ يُسْتَضْعَفُونَ مَشَٰرِقَ ٱلْأَرْضِ وَمَغَٰرِبَهَا ٱلَّتِى بَٰرَكْنَا فِيهَا ۖ وَتَمَّتْ كَلِمَتُ رَبِّكَ ٱلْحُسْنَىٰ عَلَىٰ بَنِىٓ إِسْرَٰٓءِيلَ بِمَا صَبَرُوا۟ ۖ وَدَمَّرْنَا مَا كَانَ يَصْنَعُ فِرْعَوْنُ وَقَوْمُهُۥ وَمَا كَانُوا۟ يَعْرِشُونَ","10:75":"ثُمَّ بَعَثْنَا مِنۢ بَعْدِهِم مُّوسَىٰ وَهَٰرُونَ إِلَىٰ فِرْعَوْنَ وَمَلَإِي۟هِۦ بِـَٔايَٰتِنَا فَٱسْتَكْبَرُوا۟ وَكَانُوا۟ قَوْمًا مُّجْرِمِينَ","10:76":"فَلَمَّا جَآءَهُمُ ٱلْحَقُّ مِنْ عِندِنَا قَالُوٓا۟ إِنَّ هَٰذَا لَسِحْرٌ مُّبِينٌ","10:77":"قَالَ مُوسَىٰٓ أَتَقُولُونَ لِلْحَقِّ لَمَّا جَآءَكُمْ ۖ أَسِحْرٌ هَٰذَا وَلَا يُفْلِحُ ٱلسَّٰحِرُونَ","10:78":"قَالُوٓا۟ أَجِئْتَنَا لِتَلْفِتَنَا عَمَّا وَجَدْنَا عَلَيْهِ ءَابَآءَنَا وَتَكُونَ لَكُمَا ٱلْكِبْرِيَآءُ فِى ٱلْأَرْضِ وَمَا نَحْنُ لَكُمَا بِمُؤْمِنِينَ","10:79":"وَقَالَ فِرْعَوْنُ ٱئْتُونِى بِكُلِّ سَٰحِرٍ عَلِيمٍ","10:80":"فَلَمَّا جَآءَ ٱلسَّحَرَةُ قَالَ لَهُم مُّوسَىٰٓ أَلْقُوا۟ مَآ أَنتُم مُّلْقُونَ","10:81":"فَلَمَّآ أَلْقَوْا۟ قَالَ مُوسَىٰ مَا جِئْتُم بِهِ ٱلسِّحْرُ ۖ إِنَّ ٱللَّهَ سَيُبْطِلُهُۥٓ ۖ إِنَّ ٱللَّهَ لَا يُصْلِحُ عَمَلَ ٱلْمُفْسِدِينَ","10:82":"وَيُحِقُّ ٱللَّهُ ٱلْحَقَّ بِكَلِمَٰتِهِۦ وَلَوْ كَرِهَ ٱلْمُجْرِمُونَ","10:83":"فَمَآ ءَامَنَ لِمُوسَىٰٓ إِلَّا ذُرِّيَّةٌ مِّن قَوْمِهِۦ عَلَىٰ خَوْفٍ مِّن فِرْعَوْنَ وَمَلَإِي۟هِمْ أَن يَفْتِنَهُمْ ۚ وَإِنَّ فِرْعَوْنَ لَعَالٍ فِى ٱلْأَرْضِ وَإِنَّهُۥ لَمِنَ ٱلْمُسْرِفِينَ","10:84":"وَقَالَ مُوسَىٰ يَٰقَوْمِ إِن كُنتُمْ ءَامَنتُم بِٱللَّهِ فَعَلَيْهِ تَوَكَّلُوٓا۟ إِن كُنتُم مُّسْلِمِينَ","10:85":"فَقَالُوا۟ عَلَى ٱللَّهِ تَوَكَّلْنَا رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِّلْقَوْمِ ٱلظَّٰلِمِينَ","10:86":"وَنَجِّنَا بِرَحْمَتِكَ مِنَ ٱلْقَوْمِ ٱلْكَٰفِرِينَ","10:87":"وَأَوْحَيْنَآ إِلَىٰ مُوسَىٰ وَأَخِيهِ أَن تَبَوَّءَا لِقَوْمِكُمَا بِمِصْرَ بُيُوتًا وَٱجْعَلُوا۟ بُيُوتَكُمْ قِبْلَةً وَأَقِيمُوا۟ ٱلصَّلَوٰةَ ۗ وَبَشِّرِ ٱلْمُؤْمِنِينَ","10:88":"وَقَالَ مُوسَىٰ رَبَّنَآ إِنَّكَ ءَاتَيْتَ فِرْعَوْنَ وَمَلَأَهُۥ زِينَةً وَأَمْوَٰلًا فِى ٱلْحَيَوٰةِ ٱلدُّنْيَا رَبَّنَا لِيُضِلُّوا۟ عَن سَبِيلِكَ ۖ رَبَّنَا ٱطْمِسْ عَلَىٰٓ أَمْوَٰلِهِمْ وَٱشْدُدْ عَلَىٰ قُلُوبِهِمْ فَلَا يُؤْمِنُوا۟ حَتَّىٰ يَرَوُا۟ ٱلْعَذَابَ ٱلْأَلِيمَ","10:89":"قَالَ قَدْ أُجِيبَت دَّعْوَتُكُمَا فَٱسْتَقِيمَا وَلَا تَتَّبِعَآنِّ سَبِيلَ ٱلَّذِينَ لَا يَعْلَمُونَ","10:90":"۞ وَجَٰوَزْنَا بِبَنِىٓ إِسْرَٰٓءِيلَ ٱلْبَحْرَ فَأَتْبَعَهُمْ فِرْعَوْنُ وَجُنُودُهُۥ بَغْيًا وَعَدْوًا ۖ حَتَّىٰٓ إِذَآ أَدْرَكَهُ ٱلْغَرَقُ قَالَ ءَامَنتُ أَنَّهُۥ لَآ إِلَٰهَ إِلَّا ٱلَّذِىٓ ءَامَنَتْ بِهِۦ بَنُوٓا۟ إِسْرَٰٓءِيلَ وَأَنَا۠ مِنَ ٱلْمُسْلِمِينَ","10:91":"ءَآلْـَٰٔنَ وَقَدْ عَصَيْتَ قَبْلُ وَكُنتَ مِنَ ٱلْمُفْسِدِينَ","10:92":"فَٱلْيَوْمَ نُنَجِّيكَ بِبَدَنِكَ لِتَكُونَ لِمَنْ خَلْفَكَ ءَايَةً ۚ وَإِنَّ كَثِيرًا مِّنَ ٱلنَّاسِ عَنْ ءَايَٰتِنَا لَغَٰفِلُونَ","20:77":"وَلَقَدْ أَوْحَيْنَآ إِلَىٰ مُوسَىٰٓ أَنْ أَسْرِ بِعِبَادِى فَٱضْرِبْ لَهُمْ طَرِيقًا فِى ٱلْبَحْرِ يَبَسًا لَّا تَخَٰفُ دَرَكًا وَلَا تَخْشَىٰ","20:78":"فَأَتْبَعَهُمْ فِرْعَوْنُ بِجُنُودِهِۦ فَغَشِيَهُم مِّنَ ٱلْيَمِّ مَا غَشِيَهُمْ","20:79":"وَأَضَلَّ فِرْعَوْنُ قَوْمَهُۥ وَمَا هَدَىٰ","26:52":"۞ وَأَوْحَيْنَآ إِلَىٰ مُوسَىٰٓ أَنْ أَسْرِ بِعِبَادِىٓ إِنَّكُم مُّتَّبَعُونَ","26:53":"فَأَرْسَلَ فِرْعَوْنُ فِى ٱلْمَدَآئِنِ حَٰشِرِينَ","26:54":"إِنَّ هَٰٓؤُلَآءِ لَشِرْذِمَةٌ قَلِيلُونَ","26:55":"وَإِنَّهُمْ لَنَا لَغَآئِظُونَ","26:56":"وَإِنَّا لَجَمِيعٌ حَٰذِرُونَ","26:57":"فَأَخْرَجْنَٰهُم مِّن جَنَّٰتٍ وَعُيُونٍ","26:58":"وَكُنُوزٍ وَمَقَامٍ كَرِيمٍ","26:59":"كَذَٰلِكَ وَأَوْرَثْنَٰهَا بَنِىٓ إِسْرَٰٓءِيلَ","26:60":"فَأَتْبَعُوهُم مُّشْرِقِينَ","26:61":"فَلَمَّا تَرَٰٓءَا ٱلْجَمْعَانِ قَالَ أَصْحَٰبُ مُوسَىٰٓ إِنَّا لَمُدْرَكُونَ","26:62":"قَالَ كَلَّآ ۖ إِنَّ مَعِىَ رَبِّى سَيَهْدِينِ","26:63":"فَأَوْحَيْنَآ إِلَىٰ مُوسَىٰٓ أَنِ ٱضْرِب بِّعَصَاكَ ٱلْبَحْرَ ۖ فَٱنفَلَقَ فَكَانَ كُلُّ فِرْقٍ كَٱلطَّوْدِ ٱلْعَظِيمِ","26:64":"وَأَزْلَفْنَا ثَمَّ ٱلْـَٔاخَرِينَ","26:65":"وَأَنجَيْنَا مُوسَىٰ وَمَن مَّعَهُۥٓ أَجْمَعِينَ","26:66":"ثُمَّ أَغْرَقْنَا ٱلْـَٔاخَرِينَ","26:67":"إِنَّ فِى ذَٰلِكَ لَـَٔايَةً ۖ وَمَا كَانَ أَكْثَرُهُم مُّؤْمِنِينَ","26:68":"وَإِنَّ رَبَّكَ لَهُوَ ٱلْعَزِيزُ ٱلرَّحِيمُ","44:17":"۞ وَلَقَدْ فَتَنَّا قَبْلَهُمْ قَوْمَ فِرْعَوْنَ وَجَآءَهُمْ رَسُولٌ كَرِيمٌ","44:18":"أَنْ أَدُّوٓا۟ إِلَىَّ عِبَادَ ٱللَّهِ ۖ إِنِّى لَكُمْ رَسُولٌ أَمِينٌ","44:19":"وَأَن لَّا تَعْلُوا۟ عَلَى ٱللَّهِ ۖ إِنِّىٓ ءَاتِيكُم بِسُلْطَٰنٍ مُّبِينٍ","44:20":"وَإِنِّى عُذْتُ بِرَبِّى وَرَبِّكُمْ أَن تَرْجُمُونِ","44:21":"وَإِن لَّمْ تُؤْمِنُوا۟ لِى فَٱعْتَزِلُونِ","44:22":"فَدَعَا رَبَّهُۥٓ أَنَّ هَٰٓؤُلَآءِ قَوْمٌ مُّجْرِمُونَ","44:23":"فَأَسْرِ بِعِبَادِى لَيْلًا إِنَّكُم مُّتَّبَعُونَ","44:24":"وَٱتْرُكِ ٱلْبَحْرَ رَهْوًا ۖ إِنَّهُمْ جُندٌ مُّغْرَقُونَ"}`)},Ua={meta:{id:`en.pickthall`,language:`en`,title:`The Meaning of the Glorious Koran`,translator:`Mohammed Marmaduke William Pickthall`,firstPublished:1930,source:`Tanzil Project translation file en.pickthall`,sourceUrl:`https://tanzil.net/trans/`,license:`The 1930 translation is in the public domain in the United States (published 1930) and in countries whose copyright term is the author's life plus 70 years or less (the translator died in 1936). The digitised text is distributed by the Tanzil Project for non-commercial use.`,retrieved:`2026-10-09`,notice:`# --------------------------------------------------------------------
#
#  Quran Translation
#  Name: Pickthall
#  Translator: Mohammed Marmaduke William Pickthall
#  Language: English
#  ID: en.pickthall
#  Last Update: September 4, 2010
#  Source: Tanzil.net
#
# --------------------------------------------------------------------`},verses:{"2:49":`And (remember) when We did deliver you from Pharaoh's folk, who were afflicting you with dreadful torment, slaying your sons and sparing your women: that was a tremendous trial from your Lord.`,"2:50":`And when We brought you through the sea and rescued you, and drowned the folk of Pharaoh in your sight.`,"7:103":`Then, after them, We sent Moses with our tokens unto Pharaoh and his chiefs, but they repelled them. Now, see the nature of the consequence for the corrupters!`,"7:104":`Moses said: O Pharaoh! Lo! I am a messenger from the Lord of the Worlds,`,"7:105":`Approved upon condition that I speak concerning Allah nothing but the truth. I come unto you (lords of Egypt) with a clear proof from your Lord. So let the Children of Israel go with me.`,"7:106":`(Pharaoh) said: If thou comest with a token, then produce it, if thou art of those who speak the truth.`,"7:107":`Then he flung down his staff and lo! it was a serpent manifest;`,"7:108":`And he drew forth his hand (from his bosom), and lo! it was white for the beholders.`,"7:109":`The chiefs of Pharaoh's people said: Lo! this is some knowing wizard,`,"7:110":`Who would expel you from your land. Now what do ye advise?`,"7:111":`They said (unto Pharaoh): Put him off (a while) - him and his brother - and send into the cities summoners,`,"7:112":`To bring each knowing wizard unto thee.`,"7:113":`And the wizards came to Pharaoh, saying: Surely there will be a reward for us if we are victors.`,"7:114":`He answered: Yes, and surely ye shall be of those brought near (to me).`,"7:115":`They said: O Moses! Either throw (first) or let us be the first throwers?`,"7:116":`He said: Throw! And when they threw they cast a spell upon the people's eyes, and overawed them, and produced a mighty spell.`,"7:117":`And We inspired Moses (saying): Throw thy staff! And lo! it swallowed up their lying show.`,"7:118":`Thus was the Truth vindicated and that which they were doing was made vain.`,"7:119":`Thus were they there defeated and brought low.`,"7:120":`And the wizards fell down prostrate,`,"7:121":`Crying: We believe in the Lord of the Worlds,`,"7:122":`The Lord of Moses and Aaron.`,"7:123":`Pharaoh said: Ye believe in Him before I give you leave! Lo! this is the plot that ye have plotted in the city that ye may drive its people hence. But ye shall come to know!`,"7:124":`Surely I shall have your hands and feet cut off upon alternate sides. Then I shall crucify you every one.`,"7:125":`They said: Lo! We are about to return unto our Lord!`,"7:126":`Thou takest vengeance on us only forasmuch as we believed the tokens of our Lord when they came unto us. Our Lord! Vouchsafe unto us steadfastness and make us die as men who have surrendered (unto Thee).`,"7:127":`The chiefs of Pharaoh's people said: (O King), wilt thou suffer Moses and his people to make mischief in the land, and flout thee and thy gods? He said: We will slay their sons and spare their women, for lo! we are in power over them.`,"7:128":`And Moses said unto his people: Seek help in Allah and endure. Lo! the earth is Allah's. He giveth it for an inheritance to whom He will. And lo! the sequel is for those who keep their duty (unto Him).`,"7:129":`They said: We suffered hurt before thou camest unto us, and since thou hast come unto us. He said: It may be that your Lord is going to destroy your adversary and make you viceroys in the earth, that He may see how ye behave.`,"7:130":`And we straitened Pharaoh's folk with famine and dearth of fruits, that peradventure they might heed.`,"7:131":`But whenever good befell them, they said: This is ours; and whenever evil smote them they ascribed it to the evil auspices of Moses and those with him. Surely their evil auspice was only with Allah. But most of them knew not.`,"7:132":`And they said: Whatever portent thou bringest wherewith to bewitch us, we shall not put faith in thee.`,"7:133":`So We sent against them the flood and the locusts and the vermin and the frogs and the blood - a succession of clear signs. But they were arrogant and became a guilty folk.`,"7:134":`And when the terror fell on them they cried: O Moses! Pray for us unto thy Lord, because He hath a covenant with thee. If thou removest the terror from us we verily will trust thee and will let the Children of Israel go with thee.`,"7:135":`But when We did remove from them the terror for a term which they must reach, behold! they broke their covenant.`,"7:136":`Therefore We took retribution from them; therefore We drowned them in the sea: because they denied Our revelations and were heedless of them.`,"7:137":`And We caused the folk who were despised to inherit the eastern parts of the land and the western parts thereof which We had blessed. And the fair word of thy Lord was fulfilled for the Children of Israel because of their endurance; and We annihilated (all) that Pharaoh and his folk had done and that they had contrived.`,"10:75":`Then, after them, We sent Moses and Aaron unto Pharaoh and his chiefs with Our revelations, but they were arrogant and were a guilty folk.`,"10:76":`And when the Truth from Our presence came unto them, they said: Lo! this is mere magic.`,"10:77":`Moses said: Speak ye (so) of the Truth when it hath come unto you? Is this magic? Now magicians thrive not.`,"10:78":`They said: Hast thou come unto us to pervert us from that (faith) in which we found our fathers, and that you two may own the place of greatness in the land? We will not believe you two.`,"10:79":`And Pharaoh said: Bring every cunning wizard unto me.`,"10:80":`And when the wizards came, Moses said unto them: Cast your cast!`,"10:81":`And when they had cast, Moses said: That which ye have brought is magic. Lo! Allah will make it vain. Lo! Allah upholdeth not the work of mischief-makers.`,"10:82":`And Allah will vindicate the Truth by His words, however much the guilty be averse.`,"10:83":`But none trusted Moses, save some scions of his people, (and they were) in fear of Pharaoh and their chiefs, that he would persecute them. Lo! Pharaoh was verily a tyrant in the land, and lo! he verily was of the wanton.`,"10:84":`And Moses said: O my people! If ye have believed in Allah then put trust in Him, if ye have indeed surrendered (unto Him)!`,"10:85":`They said: In Allah we put trust. Our Lord! Oh, make us not a lure for the wrongdoing folk;`,"10:86":`And, of Thy mercy, save us from the folk that disbelieve.`,"10:87":`And We inspired Moses and his brother, (saying): Appoint houses for your people in Egypt and make your houses oratories, and establish worship. And give good news to the believers.`,"10:88":`And Moses said: Our Lord! Lo! Thou hast given Pharaoh and his chiefs splendour and riches in the life of the world, Our Lord! that they may lead men astray from Thy way. Our Lord! Destroy their riches and harden their hearts so that they believe not till they see the painful doom.`,"10:89":`He said: Your prayer is heard. Do ye twain keep to the straight path, and follow not the road of those who have no knowledge.`,"10:90":`And We brought the Children of Israel across the sea, and Pharaoh with his hosts pursued them in rebellion and transgression, till, when the (fate of) drowning overtook him, he exclaimed: I believe that there is no Allah save Him in Whom the Children of Israel believe, and I am of those who surrender (unto Him).`,"10:91":`What! Now! When hitherto thou hast rebelled and been of the wrong-doers?`,"10:92":`But this day We save thee in thy body that thou mayst be a portent for those after thee. Lo! most of mankind are heedless of Our portents.`,"20:77":`And verily We inspired Moses, saying: Take away My slaves by night and strike for them a dry path in the sea, fearing not to be overtaken, neither being afraid (of the sea).`,"20:78":`Then Pharaoh followed them with his hosts and there covered them that which did cover them of the sea.`,"20:79":`And Pharaoh led his folk astray, he did not guide them.`,"26:52":`And We inspired Moses, saying: Take away My slaves by night, for ye will be pursued.`,"26:53":`Then Pharaoh sent into the cities summoners,`,"26:54":`(Who said): Lo! these indeed are but a little troop,`,"26:55":`And lo! they are offenders against us.`,"26:56":`And lo! we are a ready host.`,"26:57":`Thus did We take them away from gardens and watersprings,`,"26:58":`And treasures and a fair estate.`,"26:59":`Thus (were those things taken from them) and We caused the Children of Israel to inherit them.`,"26:60":`And they overtook them at sunrise.`,"26:61":`And when the two hosts saw each other, those with Moses said: Lo! we are indeed caught.`,"26:62":`He said: Nay, verily! for lo! my Lord is with me. He will guide me.`,"26:63":`Then We inspired Moses, saying: Smite the sea with thy staff. And it parted, and each part was as a mountain vast.`,"26:64":`Then brought We near the others to that place.`,"26:65":`And We saved Moses and those with him, every one;`,"26:66":`And We drowned the others.`,"26:67":`Lo! herein is indeed a portent, yet most of them are not believers.`,"26:68":`And lo, thy Lord! He is indeed the Mighty, the Merciful.`,"44:17":`And verily We tried before them Pharaoh's folk, when there came unto them a noble messenger,`,"44:18":`Saying: Give up to me the slaves of Allah. Lo! I am a faithful messenger unto you.`,"44:19":`And saying: Be not proud against Allah. Lo! I bring you a clear warrant.`,"44:20":`And lo! I have sought refuge in my Lord and your Lord lest ye stone me to death.`,"44:21":`And if ye put no faith in me, then let me go.`,"44:22":`And he cried unto his Lord, (saying): These are guilty folk.`,"44:23":`Then (his Lord commanded): Take away My slaves by night. Lo! ye will be followed,`,"44:24":`And leave the sea behind at rest, for lo! they are a drowned host.`}},Wa={meta:{id:`ckb.hevi`,language:`ckb`,kind:`translation`,title:`وەرگێڕانی هێڤی`,translator:`ئەلەند کاوە عەلی ئەحمەد`,translatorLatin:`Aland Kawa Ali Ahmad`,firstPublished:2024,source:`Hevi database (E_Hevi.db), table Ayats, column hevi`,sourceUrl:``,license:`© Aland Kawa Ali Ahmad. All rights reserved; used in this experience with the translator’s permission.`,retrieved:`2026-10-09`,notice:`Hevi translation of the meanings of the Quran into Central Kurdish (Sorani). Do not copy without the translator’s permission.`},verses:JSON.parse(`{"2:49":"دەمێکیش لەدەست فیرعەونییەکان ئێوەمان ڕزگار کرد كه خراپترین ئەشکەنجەیان بە ئێوە دەچەشت: کوڕانی ئێوەیان بەخراپی سەردەبڕی و ژنانی ئێوەیان لە ژیاندا بەئاوڕووبردنەوە دەهێشتەوە. ئه‌وە بۆ ئێوە‌ له‌لایه‌ن پەروەردگارتانەوە هەڵسەنگاندنێکی مەزن بوو.","2:50":"دەمێکیش دەریاکەمان بە ئێوە جیا کردەوە و ڕزگارمان كردن و فیرعەونییەکانمان نوقم كرد، لە کاتێکدا خۆتان سەرنجتان دەدا.","7:103":"دواتر لەدوای ئەوان مووسامان بەنیشانەکانمانەوە  ئاڕاستەی فیرعەون و چاوپڕکەرانی کرد، بەڵام زوڵمیان لێی کرد. دەی سەرنج بدە چۆن بوو ئەنجامی یاخیبووان.","7:104":"مووسا گوتی: «ئەی فیرعەون! بەڕاستی من پەیامبەرێکم لە پەروەردگاری جیهانیانەوە.","7:105":"وەها شیاوە کە تەنیا ڕاستی بەدەم خوداوە بڵێم، بەدڵنیاییەوە بەبەڵگەیەکی ئاشکرای پەروەردگارتانەوە بۆ لاتان هاتووم، دەسا نەوەکانی ئیسرائیل لەگەڵمدا بنێرە.»","7:106":"گوتی: «ئەگەر بەڕاستی نیشانەیەکت هێناوە، فەرموو بیخە ڕوو ئەگەر لە ڕاستگۆیانیت.»","7:107":"ئیدی گۆچانەکەی خست، دەستبەجێ بوو بە ئەژدیهایەکی ئاشکرا؛","7:108":"دەستیشی (لە بن باخەڵیەوە) دەر هێنا، دەستبەجێ  بووە سپیەکی پڕشنگدار بۆ سەرنجدەران.","7:109":"چاوپڕکەرانی قەومی فیرعەون گوتیان: «بەڕاستی ئەمە جادووبازێکی زۆرزانە!","7:110":"گەرەکیەتی کە لە زەوییەکەتاندا وەدەرتان بنێت، کەوایە فەرمانی چی دەدەن؟»","7:111":"گوتیان: «(دۆسیەی) خۆی و براکەی دوابخە؛ حەشرکەران [شاندەکان] ڕەوانەی شارەکان بکە","7:112":"با هەموو جادووبازێکی فرەزانت بۆ بهێنن.»","7:113":"جادووبازان بۆ لای فیرعەون هاتن، گوتیان: «بێگومان ئێمە پاداشتێکمان بۆ دەبێت ئەگەر ئێمە زاڵ بووین.»","7:114":"گوتی: «بێگومان! بەڕاستی لە نزیککراوانیش دەبن.»","7:115":"گوتیان: «ئەی مووسا! یان تۆ بیخە، یان ئێمە بخەر دەبین.»","7:116":"گوتی: «بیخەن.» جا کە خستیان، جادوویان لە چاوی خەڵک کرد و دایچڵەکاندن و جادوویەکی مەزنیان هێنایە ئاراوە.","7:117":"سرووشمان بەرەو مووسا نارد: «گۆچانەکەت بخە.» ئیدی دەستبەجێ هەرچییەک کە چەواشەیان پێ دەکرد هەڵیلووشی.","7:118":"سەرئەنجام ڕاستی داکەوت، ئەوەی کە ئەوانیش دەیانکرد هەڵوەشایەوە.","7:119":"لەوێدا ژێر خران و بەکزۆڵییەوە هەڵگەڕانەوە،","7:120":"جادووبازەکانیش خرانە سووجدەوە،","7:121":"گوتیان: «ئیمانمان بە پەروەردگاری جیهانیان هێنا،","7:122":"پەروەردگاری مووسا و هاروون.»","7:123":"گوتی: «ئایا ئیمانتان پێی هێنا پێش ئەوەی من ئیزنتان بدەم؟ ئەمە نەخشەیەکە ئێوە لە شارەکەدا نەخشاندووتانە تا دانیشتووانەکەی لێ وەدەر بنێن، دەی بەم زووانە دەزانن!","7:124":"سوێند بێت دەستتان و پێتان بەپێچەوانەوە بقرتێنم، دواتر لەخاچتان بدەم، هەموو پێکەوە!»","7:125":"گوتیان: «بەدڵنیاییەوە ئێمە هەر بەرەو پەروەردگارمان دەگەڕێینەوە؛","7:126":"تەنیا لەبەر ئەوە ڕقت لێمانە کە ئیمانمان بە نیشانەکانی پەروەردگارمان هێناوە کە بۆمان هاتووە. پەروەردگارمان! خۆڕاگرییەکی تایبەت بەسەرمانەوە بڕژێنە، بەموسڵمانییشەوە کۆتایی بە ژیانمان بهێنە.»","7:127":"چاوپڕکەرانی قەومەکەی فیرعەون گوتیان: «ئایا لە مووسا و قەومەکەی دەگەڕێیت پشێوی لە زەویدا  بنێنەوە و لە خۆت و پەرستراوەکەت گەڕێت؟» گوتی: «کوڕانیان دەکوژین و خانمانیان لە ژیاندا بەبێشەرمی دەهێڵینەوە. ئێمە بەدڵنیاییەوە لەسەروویانەوە باڵادەستین.»","7:128":"مووسا بە قەومەکەی خۆی گوت: «داوای یارمەتی لە خودا بکەن و خۆتان ڕابگرن. بەدڵنیاییەوە زەوی بۆ خودایە، کێی بوێت لە بەندەکانی دەیکاتە میراتگری؛ لووتکەی سەرکەوتنیش بۆ خۆپارێزانە.»","7:129":"گوتیان: «پێش ئەوەی تۆ بۆ لامان بێیت، دوای ئەوەیش کە بۆ لامان هاتوویت، ئێمە هەر ئازارمان چەشتووە!» گوتی: «جێی ئومێدە کە پەروەردگارتان دوژمنەکەتان لەنێو ببات و ئێوە لە زەویدا بە جێنشین دابنێت. دواتر سەرنج دەدات ئێوە چۆن کار دەکەن.»","7:130":"بەڕاستی فیرعەونییەکانمان گیرۆدەی وشکەساڵی و کەمبوونەوەی بەروبوومەکان کرد بەشکو بەبیریاندا بێتەوە.","7:131":"جا کاتێک بارودۆخێکی خۆشیان بۆ بچووایە، دەیانگوت: «ئەمە بۆ ئێمەیە!» ئەگەریش تووشی بارودۆخێکی خراپ ببوونایە، بە شوومی مووسا و ئەوانەیان دەزانی کە لەگەڵ ئەودان. بەدڵنیاییەوە شوومیی خۆیان لەلای خودایە، بەڵام زۆربەیان نازانن.","7:132":"گوتیشیان: «هەرچەند هەر نیشانەیەکمان بۆ بهێنیت، تا بەهۆیەوە جادوومان لێ بکەیت، ئەوا ئێمە هەرگیز باوەڕت پێ ناکەین!»","7:133":"ئیدی تۆفان و جۆرەها کوللە و ئەسپێ و جۆرەها بۆق و خوێنمان بۆ سەریان نارد کە چەندان نیشانەی شیکراو بوون، کەچی خۆیان زۆر بەگەورە زانی و قەومێکی چاکەبڕ بوون.","7:134":"کە ئەو سزا بلەرێنەیش بەسەریاندا داکەوت، گوتیان: «ئەی مووسا! بانگی پەروەردگارت بکە بۆمان وەک پەیمانی داویتەتێ. ئەگەر ئەم سزا بلەرێنە لەسەرمان لا بدات، باوەڕت پێ دەکەین و نەوەکانی ئیسرائیل لەگەڵت ڕەوانە دەکەین.»","7:135":"جا کە ئەو سزا بلەرێنەی بەسەریانەوە لابرد، تا بە ئاکامێک دەگەیشتن، دەسبەجێ پەیمانەکەیان هەڵدەوەشاندەوە.","7:136":"بۆیە تۆڵەمان لێیان سەند، ئیدی بۆ نێو دەریاکە نوقممان کردن بەهۆی ئەوەوە کە نیشانەکانی ئێمەیان بەدرۆ زانی و لێی بێئاگا بوون.","7:137":"ئەو قەومەیش کە لاواز دەکران بە میراتگری ڕۆژهەڵاتەکانی و ڕۆژئاواکانی ئەو زەوییەمان دانان کە بەرەکەتمان تێیدا ڕشت. جوانترین ڕستەی پەروەردگارت بۆ نەوەکانی ئیسرائیل بەتەواوەتی چووە جێ بەهۆی ئەوەوە کە خۆیان ڕاگرتبوو. ئەوەیش کە فیرعەون و قەومەکەی چێیان دەکرد وێرانمان کرد، هەرچییەکیش کە کەپریان بۆی دەکرد.","10:75":"دواتر لەدوای ئەوان، مووسا و هاروونمان بەنیشانەکانمانەوە بەرەو فیرعەون و چاوپڕکەرانی ئاڕاستە کرد، بەڵام خۆیان زۆر بەگەورە زانی و قەومێکی چاکەبڕ بوون.","10:76":"جا کە لەلایەن ئێمەوە ڕاستییان بۆ چوو، گوتیان: «بەڕاستی ئەمە جادوویەکی ئاشکرایە!»","10:77":"مووسا گوتی: «ئایا بەو ڕاستییە دەڵێن جادوو کە بۆتان هاتووە لە کاتێکدا جادووبازان کامەران نابن؟»","10:78":"گوتیان: «ئایا بۆیە بۆ لامان هاتوویت تا لەوە لامان بدەیت کە باوانمان لەسەری بوون و لە زەویدا گەورەیی بۆ هەردووکتان بێت؟ ئێمە هەرگیز باوەڕ بەم دووانەتان ناکەین!»","10:79":"فیرعەون گوتی: «هەرچی جادووبازی فرەزانە بۆم بهێنن!»","10:80":"جا کە دادووبازەکان هاتن، مووسا پێیانی گوت: «بیخەن ئەوەی کە ئێوە بخەریانن.»","10:81":"ئیدی کە خستیان، مووسا گوتی: «ئەوەی کە هێناوتانە تەنیا جادوویەکە. بەدڵنیاییەوە خودا هەڵیدەوەشێنێتەوە. بەڕاستی خودا کردەوەی تێکدەران چاک ناکات.","10:82":"خودا بە وشەکانی خۆی ڕاستی دەچەسپێنێت؛ هەرچەند چاکەبڕان پێیان ناخۆش بێت.»","10:83":"ئیدی کەس متمانەی بە مووسا نەکرد، چەند زارۆیەکی قەومەکەی خۆی نەبێت بەترسەوە، لەدەست فیرعەون و چاوپڕکەرانی کە بیانچەوسێننەوە. بەڕاستی فیرعەون لە زەویدا خۆبڵندبین بوو، بەڕاستی لە سنووردەرچووان بوو.","10:84":"مووسا گوتی: «ئەی قەومەکەم! ئەگەر بەڕاستی ئیمانتان بە خودا هێناوە، دەی خۆتانی پێ بسپێرن ئەگەر بەڕاستی موسڵمانن.»","10:85":"دەستبەجێ گوتیان: «خۆمان تەنیا بە خودا سپاردووە، پەروەردگارمان! بە فیتنەمان مەگێڕە بۆ قەومی زاڵمان،","10:86":"بە میهری خۆیشت ڕزگارمان بکە لەدەست قەومی ڕاستیپۆشان.»","10:87":"سرووشمان بۆ مووسا و براکەی نارد: «چەند شەوگەیەک لە میسڕدا بۆ قەومەکەتان پێک بهێنن؛ شەوگەکانتان بە نوێژگە بگێڕن؛ نوێژ بەڕێکی و بەبەردەوامی جێبەجێ بکەن. مژدەی ڕوخۆشکەر بە ئاساییشبەخشان بدە.»","10:88":"مووسا گوتی: «پەروەردگارمان! بەڕاستی ڕازاوەییەکی تایبەت و پارەگەلێکت لە ژیانی دونیادا بە فیرعەون و چاوپڕکەرانی داوە. پەروەردگارمان! تا کەسانی دیکە لە ڕێگەکەت گومڕا بکەن. پەروەردگارمان! پارەکانیان داماڵێنە و دڵیان بەتەواوەتی توند بکە، چونکە ئەوانە ئیمان ناهێنن تا ئەشکەنجەی پڕژان نەبینن.»","10:89":"فەرمووی: «بێگومان دوعاکەی هەردووکتان وەڵام درایەوە، کەوایە هەردووکتان بەبەردەوامی ڕاستڕەو بن و شوێن ڕێی ئەوانە مەکەون کە شارەزا نین.»","10:90":"نەوەکانی ئیسرائیلمان لە دەریاکەدا پەڕاندەوە، دەستبەجێ فیرعەون و سەربازەکانی بۆ سنوورشکاندن و دوژمنایەتی شوێنیان کەوتن. تا دەمێک خەریک بوو نوقم دەبوو، گوتی: «ئیمانم بەو زاتە هێناوە کە هیچ پەرستراوێک نییە جگە لەوەی کە نەوەکانی ئیسرائیل ئیمانیان پێی هێناوە و من لە موسڵمانانم.»","10:91":"«ئا ئێستا؟ لە کاتێکدا پێشتر سەرپێچیت کرد و لە تێکدەران بوویت.","10:92":"بەڵام ئەمڕۆ بەلاشەتەوە ڕزگار دەکەین تا ببیتە نیشانەیەک بۆ هەرکێ کە لەدوای خۆتەوە دێت. بەڕاستی زۆرێک لە خەڵک لە نیشانەکانمان بێئاگان.","20:77":"بەڕاستی سرووشمان بەرەو مووسا نارد: «شەوڕەوی بە بەندەکانم بکە، ڕێگەیەکی وشکیان لە دەریادا بۆ لێ بدە؛ مەترسە لە هیچ دەستپێگەیشتنێت و مەزنەترست نەبێت.»","20:78":"ئیدی فیرعەون بەلەشکرەکانیەوە شوێنیان کەوتن، سەرئەنجام لە دەریادا دایانیپۆشی ئەوەی کە دایانیپۆشی!","20:79":"فیرعەون قەومەکەی گومڕا کرد؛ ڕاستەڕێیانی نەکرد.","26:52":"سرووشمان بەرەو مووسا نارد: «شەوڕەوی بە بەندەکانم بکە، بەڕاستی ئێوە بەدواکەوتوون.»","26:53":"ئیدی فیرعەون حەشرکەرانی بۆ شارەکان نارد:","26:54":"«بەڕاستی ئەمانە کەسانێکی دابڕدابڕی زۆر کەمن!","26:55":"بەڕاستی ئەوان بۆ ئێمە هەڵچووێنن.","26:56":"لە کاتێکدا بەڕاستی ئێمە کۆمەڵێکی بەحەزەرین.»","26:57":"سەرئەنجام لە باخانێکی چڕوپڕ و کانیاوگەلێکی تایبەتەوە دەرمانهێنان،","26:58":"لە گەنجینەگەلێکی تایبەت و پێگەیەکی نایابیشەوە؛","26:59":"نەوەکانی ئیسرائیلمان بە میراتگری هاوشێوەی ئەوە گێڕا.","26:60":"ئیدی لە کاتی خۆرهەڵهاتندا شوێنیان کەوتن،","26:61":"جا کە دوو کۆمەڵەکە یەکتریان بینی، هاودەمانی مووسا گوتیان: «تەواو گیراین!»","26:62":"گوتی: «هەرگیز! بەدڵنیاییەوە پەروەردگارم لەگەڵمە، بەزوویی ڕاستەڕێم دەکات.»","26:63":"دەستبەجێ سرووشمان بەرەو مووسا نارد: «بەگۆچانەکەت بە دەریاکەدا بکێشە.» ئیدی لەت بوو، هەر لایەک وەک شاکێوێکی مەزن بوو،","26:64":"دواتر ئەوانی دیکەمان نزیک کردەوە،","26:65":"مووسا و هەر کەسێکیش کە لەگەڵیدا بووبێت پێکەوە ڕزگارمان کرد.","26:66":"دواتر ئەوانی دیکەمان نوقم کرد.","26:67":"بەڕاستی لەوەدا نیشانەیەکی تایبەت هەیە و زۆربەیان ئاساییشبەخش نەبوون.","26:68":"بەدڵنیاییشەوە پەروەردگارت هەر خۆی زۆر شکۆمەند و زۆر میهربەخشە.","44:17":"بەدڵنیاییەوە قەومی فیرعەونمان پێش خۆیان بەسەختی هەڵسەنگاند و پەیامبەرێکی پڕبایەخیان بۆ چوو.","44:18":"«بەندەکانی خودام بۆ بگەڕێننەوە؛ بەدڵنیاییەوە من بۆ ئێوە پەیامبەرێکی جێباوەڕم.","44:19":"خۆتان لەئاست خودا بەبڵند مەزانن؛ بەدڵنیاییەوە من بۆ ئێوە هێنەری بەڵگەیەکی بەهێز و ئاشکرام.","44:20":"بەڕاستی پەنام بە پەروەردگارم و پەروەردگارتان گرتووە لەوە کە ئێوە بەردەبارانم بکەن.","44:21":"ئەگەریش بەشوێنکەوتنەوە ئیمانم پێ ناهێنن، ئەوا خۆتان لە من دابڕێنن.»","44:22":"ئیدی بانگی پەروەردگاری کرد: «ئەمانە قەومێکی چاکەبڕن!»","44:23":"«کەوایە لە شەوێکدا شەوڕەی بە بەندەکانم بکە، بەدڵنیاییەوە ئێوە بەشوێنکەوتوون.","44:24":"دەریا بەڕاوەستاوییەوە بەجێبهێڵە؛ ئەوانە لەشکرێکی نوقمبوو دەبن.»"}`)},Ga={meta:{id:`ar.muyassar`,language:`ar`,kind:`tafsir`,title:`التفسير الميسر`,translator:`مجمع الملك فهد لطباعة المصحف الشريف`,translatorLatin:`King Fahd Glorious Quran Printing Complex`,firstPublished:2009,source:`Tanzil Project translation file ar.muyassar`,sourceUrl:`https://tanzil.net/trans/`,license:`Published by the King Fahd Glorious Quran Printing Complex; distributed by the Tanzil Project for non-commercial use with attribution.`,retrieved:`2026-10-09`,notice:`# --------------------------------------------------------------------
#
#  Quran Translation
#  Name: تفسير المیسر
#  Translator: King Fahad Quran Complex
#  Language: Arabic
#  ID: ar.muyassar
#  Last Update: January 7, 2011
#  Source: Tanzil.net
#
# --------------------------------------------------------------------`},verses:JSON.parse(`{"2:49":"واذكروا نعمتنا عليكم حين أنقذناكم من بطش فرعون وأتباعه، وهم يُذيقونكم أشدَّ العذاب، فيُكثِرون مِن ذَبْح أبنائكم، وترك بناتكم للخدمة والامتهان. وفي ذلك اختبار لكم من ربكم، وفي إنجائكم منه نعمة عظيمة، تستوجب شكر الله تعالى في كل عصوركم وأجيالكم.","2:50":"واذكروا نعمتنا عليكم، حين فَصَلْنا بسببكم البحر، وجعلنا فيه طرقًا يابسةً، فعبرتم، وأنقذناكم من فرعون وجنوده، ومن الهلاك في الماء. فلما دخل فرعون وجنوده طرقكم أهلكناهم في الماء أمام أعينكم.","7:103":"ثم بعثنا من بعد الرسل المتقدم ذِكْرهم موسى بن عمران بمعجزاتنا البينة إلى فرعون وقومه، فجحدوا وكفروا بها ظلمًا منهم وعنادًا، فانظر -أيها الرسول- متبصرًا كيف فعلنا بهم وأغرقناهم عن آخرهم بمرأى من موسى وقومه؟ وتلك نهاية المفسدين.","7:104":"وقال موسى لفرعون محاورًا مبلِّغًا: إني رسولٌ من الله خالق الخلق أجمعين، ومدبِّر أحوالهم ومآلهم.","7:105":"جدير بأن لا أقول على الله إلا الحق، وحريٌّ بي أن ألتزمه، قد جئتكم ببرهان وحجة باهرة من ربكم على صِدْق ما أذكره لكم، فأطلق -يا فرعون- معي بني إسرائيل مِن أَسْرك وقَهْرك، وخلِّ سبيلهم لعبادة الله.","7:106":"قال فرعرن لموسى: إن كنتَ جئتَ بآية حسب زعمك فأتني بها، وأحضرها عندي؛ لتصحَّ دعواك ويثبت صدقك، إن كنت صادقًا فيما ادَّعيت أنك رسول رب العالمين.","7:107":"فألقى موسى عصاه، فتحولت حيَّة عظيمة ظاهرة للعيان.","7:108":"وجذب يده من جيبه أو من جناحه فإذا هي بيضاء كاللبن من غير برص آية لفرعون، فإذا ردَّها عادت إلى لونها الأول، كسائر بدنه.","7:109":"قال الأشراف من قوم فرعون: إن موسى لساحر يأخذ بأعين الناس بخداعه إياهم، حتى يخيل إليهم أن العصا حية، والشيء بخلاف ما هو عليه، وهو واسع العلم بالسحر ماهر به.","7:110":"يريد أن يخرجكم جميعًا من أرضكم، قال فرعون: فبماذا تشيرون عليَّ أيها الملأ في أمر موسى؟","7:111":"قال مَن حضر مناظرة موسى مِن سادة قوم فرعون وكبرائهم: أَخِّر موسى وأخاه هارون، وابعث في مدائن \\"مصر\\" وأقاليمها الشُّرَط.","7:112":"ليجمعوا لك كل ساحر واسع العلم بالسحر.","7:113":"وجاء السحرة فرعون قالوا: أئنَّ لنا لجائزة ومالا إن غَلَبْنا موسى؟","7:114":"قال فرعون: نعم لكم الأجر والقرب مني إن غَلَبْتُموه.","7:115":"قال سحرة فرعون لموسى على سبيل التكبر وعدم المبالاة: يا موسى اختر أن تُلقي عصاك أولا أو نُلقي نحن أولا.","7:116":"قال موسى للسحرة: ألقوا أنتم، فلما ألقَوا الحبال والعصيَّ سحروا أعين الناس، فخُيِّل إلى الأبصار أن ما فعلوه حقيقة، ولم يكن إلا مجرد صنعة وخيال، وأرهبوا الناس إرهابًا شديدًا، وجاؤوا بسحر قوي كثير.","7:117":"وأوحى الله إلى عبده ورسوله موسى عليه السلام في ذلك الموقف العظيم الذي فرَّق الله فيه بين الحق والباطل، يأمره بأن يُلقي ما في يمينه وهي عصاه، فألقاها فإذا هي تبلع ما يلقونه، ويوهمون الناس أنه حق وهو باطل.","7:118":"فظهر الحق واستبان لمن شهده وحضره في أمر موسى عليه السلام، وأنه رسول الله يدعو إلى الحق، وبطل الكذب الذي كانوا يعملونه.","7:119":"فغُلِبَ جميع السحرة في مكان اجتماعهم، وانصرف فرعون وقومه أذلاء مقهورين مغلوبين.","7:120":"وخَرَّ السحرة سُجَّدًا على وجوههم لله رب العالمين لِمَا عاينوا من عظيم قدرة الله.","7:121":"قالوا: آمنا برب العالمين.","7:122":"وهو رب موسى وهارون، وهو الذي يجب أن تصرف له العبادة وحده دون مَن سواه.","7:123":"قال فرعون للسحرة: آمنتم بالله قبل أن آذن لكم بالإيمان به؟ إن إيمانكم بالله وتصديقكم لموسى وإقراركم بنبوته لحيلة احتلتموها أنتم وموسى؛ لتخرجوا أهل مدينتكم منها، وتكونوا المستأثرين بخيراتها، فسوف تعلمون -أيها السحرة- ما يحلُّ بكم من العذاب والنكال.","7:124":"لأقطعنَّ أيديكم وأرجلكم -أيها السحرة- من خلاف: بقطع اليد اليمنى والرجل اليسرى، أو اليد اليسرى والرجل اليمنى، ثم لأعلقنَّكم جميعًا على جذوع النخل؛ تنكيلا بكم وإرهابًا للناس.","7:125":"قال السحرة لفرعون: قد تحققنا أنَّا إلى الله راجعون، وأن عذابه أشد من عذابك، فلنصبرنَّ اليوم على عذابك؛ لِننجو من عذاب الله يوم القيامة.","7:126":"ولستَ تعيب منا وتنكر -يا فرعون- إلا إيماننا وتصديقنا بحجج ربنا وأدلته التي جاء بها موسى ولا تقدر على مثلها أنت ولا أحد آخر سوى الله الذي له ملك السموات والأرض، ربنا أَفِضْ علينا صبرًا عظيمًا وثباتا عليه، وتوفَّنا منقادين لأمرك متبعين رسولك.","7:127":"وقال السادة والكبراء من قوم فرعون لفرعون: أَتَدَعُ موسى وقومه من بني إسرائيل ليفسدوا الناس في أرض \\"مصر\\" بتغيير دينهم بعبادة الله وحده لا شريك له، وترك عبادتك وعبادة آلهتك؟ قال فرعون: سنُقَتِّل أبناء بني إسرائيل ونستبقي نساءهم أحياء للخدمة، وإنَّا عالون عليهم بقهر المُلْكِ والسلطان.","7:128":"قال موسى لقومه -من بني إسرائيل-: استعينوا بالله على فرعون وقومه، واصبروا على ما نالكم من فرعون من المكاره في أنفسكم وأبنائكم. إن الأرض كلها لله يورثها من يشاء من عباده، والعاقبة المحمودة لمن اتقى الله ففعل أوامره واجتنب نواهيه.","7:129":"قال قوم موسى -من بني إسرائيل- لنبيهم موسى: ابتُلينا وأُوذينا بذبح أبنائنا واستحياء نسائنا على يد فرعون وقومه، من قبل أن تأتينا، ومن بعد ما جئتنا، قال موسى لهم: لعل ربكم أن يهلك عدوكم فرعون وقومه، ويستخلفكم في أرضهم بعد هلاكهم، فينظر كيف تعملون، هل تشكرون أو تكفرون؟","7:130":"ولقد ابتلينا فرعون وقومه بالقحط والجدب، ونَقْص ثمارهم وغَلاتهم؛ ليتذكروا، وينزجروا عن ضلالاتهم، ويفزعوا إلى ربهم بالتوبة.","7:131":"فإذا جاء فرعونَ وقومَه الخِصْبُ والرزقُ قالوا: هذا لنا بما نستحقه، وإن يُصِبْهم جدب وقحط يتشاءموا، ويقولوا: هذا بسبب موسى ومَن معه. ألا إنَّ ما يصيبهم من الجدب والقحط إنما هو بقضاء الله وقدره، وبسبب ذنوبهم وكفرهم، ولكن أكثر قوم فرعون لا يعلمون ذلك؛ لانغمارهم في الجهل والضلال.","7:132":"وقال قوم فرعون لموسى: أي آية تأتِنا بها، ودلالة وحجة أقمتها لتصرفنا عما نحن عليه من دين فرعون، فما نحن لك بمصدِّقين.","7:133":"فأرسلنا عليهم سيلا جارفًا أغرق الزروع والثمار، وأرسلنا الجراد، فأكل زروعهم وثمارهم وأبوابهم وسقوفهم وثيابهم، وأرسلنا القُمَّل الذي يفسد الثمار ويقضي على الحيوان والنبات، وأرسلنا الضفادع فملأت آنيتهم وأطعمتهم ومضاجعهم، وأرسلنا أيضًا الدم فصارت أنهارهم وآبارهم دمًا، ولم يجدوا ماء صالحًا للشرب، هذه آيات من آيات الله لا يقدر عليها غيره، مفرقات بعضها عن بعض، ومع كل هذا ترفَّع قوم فرعون، فاستكبروا عن الإيمان بالله، وكانوا قومًا يعملون بما ينهى الله عنه من المعاصي والفسق عتوًّا وتمردًا.","7:134":"ولما نزل العذاب على فرعون وقومه فزعوا إلى موسى وقالوا: يا موسى ادع لنا ربك بما أوحى به إليك مِن رَفْع العذاب بالتوبة، لئن رفعت عنا العذاب الذي نحن فيه لنصدِّقنَّ بما جئت به، ونتبع ما دعوت إليه، ولنطلقنَّ معك بني إسرائيل، فلا نمنعهم من أن يذهبوا حيث شاؤوا.","7:135":"فلما رفع الله عنهم العذاب الذى أنزله بهم إلى أجلٍ هم بالغوه لا محالة فيعذبون فيه، لا ينفعهم ما تقدَّم لهم من الإمهال وكَشْفِ العذاب إلى حلوله، إذا هم ينقضون عهودهم التي عاهدوا عليها ربهم وموسى، ويقيمون على كفرهم وضلالهم.","7:136":"فانتقمنا منهم حين جاء الأجل المحدد لإهلاكهم، وذلك بإحلال نقمتنا عليهم، وهي إغراقهم في البحر؛ بسبب تكذيبهم بالمعجزات التي ظهرت على يد موسى، وكانوا عن هذه المعجزات غافلين، وتلك الغفلة هي سبب التكذيب.","7:137":"وأررثنا بني إسرائيل الذين كانوا يُستَذَلُّون للخدمة، مشارق الأرض ومغاربها (وهي بلاد \\"الشام\\") التي باركنا فيها، بإخراج الزروع والثمار والأنهار، وتمت كلمة ربك -أيها الرسول- الحسنى على بني إسرائيل بالتمكين لهم في الأرض؛ بسبب صبرهم على أذى فرعون وقومه، ودمَّرنا ما كان يصنع فرعون وقومه من العمارات والمزارع، وما كانوا يبنون من الأبنية والقصور وغير ذلك.","10:75":"ثم بعثنا مِن بعد أولئك الرسل موسى وهارون عليهما السلام إلى فرعون وأشراف قومه بالمعجزات الدالة على صدقهما، فاستكبروا عن قَبول الحق، وكانوا قومًا مشركين مجرمين مكذبين.","10:76":"فلما أتى فرعونَ وقومَه الحقُّ الذي جاء به موسى قالوا: إن الذي جاء به موسى من الآيات إنما هو سحر ظاهر.","10:77":"قال لهم موسى متعجبًا مِن قولهم: أتقولون للحق لما جاءكم: إنه سحر مبين؟ انظروا وَصْفَ ما جاءكم وما اشتمل عليه تجدوه الحق. ولا يفلح الساحرون، ولا يفوزون في الدنيا ولا في الآخرة.","10:78":"قال فرعون وملؤه لموسى: أجئتنا لتصرفنا عما وجدنا عليه آباءنا من عبادة غير الله، وتكون لكما أنت وهارون العظمة والسلطان في أرض \\"مصر\\"؟ وما نحن لكما بمقرِّين بأنكما رسولان أُرسلتما إلينا؛ لنعبد الله وحده لا شريك له.","10:79":"وقال فرعون: جيئوني بكل ساحر متقن للسحر.","10:80":"فلما جاء السحرة فرعون قال لهم موسى: ألقوا على الأرض ما معكم من حبالكم وعصيِّكم.","10:81":"فلما ألقَوا حبالهم وعصيَّهم قال لهم موسى: إنَّ الذي جئتم به وألقيتموه هو السحر، إن الله سيُذْهب ما جئتم به وسيُبطله، إن الله لا يصلح عمل مَن سعى في أرض الله بما يكرهه، وأفسد فيها بمعصيته.","10:82":"ويثبِّت الله الحق الذي جئتكم به من عنده فيُعليه على باطلكم بكلماته وأمره، ولو كره المجرمون أصحاب المعاصي مِن آل فرعون.","10:83":"فما آمن لموسى عليه السلام مع ما أتاهم به من الحجج والأدلة إلا ذرية من قومه من بني إسرائيل، وهم خائفون من فرعون وملئه أن يفتنوهم بالعذاب، فيصدُّوهم عن دينهم، وإن فرعون لَجبار مستكبر في الأرض، وإنه لمن المتجاوزين الحد في الكفر والفساد.","10:84":"وقال موسى: يا قومي إن صدقتم بالله -جلَّ وعلا- وامتثلتم شرعه فثقوا به، وسلِّموا لأمره، وعلى الله توكلوا إن كنتم مذعنين له بالطاعة.","10:85":"فقال قوم موسى له: على الله وحده لا شريك له اعتمدنا، وإليه فوَّضنا أمرنا، ربنا لا تنصرهم علينا فيكون ذلك فتنة لنا عن الدين، أو يُفتن الكفارُ بنصرهم، فيقولوا: لو كانوا على حق لما غُلبوا.","10:86":"ونجِّنا برحمتك من القوم الكافرين فرعون وملئه؛ لأنهم كانوا يأخذونهم بالأعمال الشاقة.","10:87":"وأوحينا إلى موسى وأخيه هارون أن اتخذا لقومكما بيوتًا في \\"مصر\\" تكون مساكن وملاجئ تعتصمون بها، واجعلوا بيوتكم أماكن تصلُّون فيها عند الخوف، وأدُّوا الصلاة المفروضة في أوقاتها. وبشِّر المؤمنين المطيعين لله بالنصر المؤزر، والثواب الجزيل منه سبحانه وتعالى.","10:88":"وقال موسى: ربنا إنك أعطيت فرعون وأشراف قومه زينة من متاع الدنيا؛ فلم يشكروا لك، وإنما استعانوا بها على الإضلال عن سبيلك، ربنا اطمس على أموالهم، فلا ينتفعوا بها، واختم على قلوبهم حتى لا تنشرح للإيمان، فلا يؤمنوا حتى يروا العذاب الشديد الموجع.","10:89":"قال الله تعالى لهما: قد أجيبت دعوتكما في فرعون وملئه وأموالهم -وكان موسى يدعو، وهارون يؤمِّن على دعائه، فمن هنا نسبت الدعوة إلى الاثنين- فاستقيما على دينكما، واستمرَّا على دعوتكما فرعون وقومه إلى توحيد الله وطاعته، ولا تسلكا طريق مَن لا يعلم حقيقة وعدي ووعيدي.","10:90":"وقطَعْنا ببني إسرائيل البحر حتى جاوزوه، فأتبعهم فرعون وجنوده ظلمًا وعدوانًا، فسلكوا البحر وراءهم، حتى إذا أحاط بفرعون الغرق قال: آمنتُ أنه لا إله إلا الذي آمنتْ به بنو إسرائيل، وأنا من الموحدين المستسلمين بالانقياد والطاعة.","10:91":"آلآن يا فرعون، وقد نزل بك الموت تقرُّ لله بالعبودية، وقد عصيته قبل نزول عذابه بك، وكنت من المفسدين الصادين عن سبيله!! فلا تنفعك التوبة ساعة الاحتضار ومشاهدة الموت والعذاب.","10:92":"فاليوم نجعلك على مرتفع من الأرض ببدنك، ينظر إليك من كذَّب بهلاكك؛ لتكون لمن بعدك من الناس عبرة يعتبرون بك. فإن كثيرًا من الناس عن حججنا وأدلتنا لَغافلون، لا يتفكرون فيها ولا يعتبرون.","20:77":"ولقد أوحينا إلى موسى: أن اخرُج ليلا بعبادي من بني إسرائيل من \\"مصر\\"، فاتِّخِذْ لهم في البحر طريقًا يابسًا، لا تخاف من فرعون وجنوده أن يلحقوكم فيدركوكم، ولا تخشى في البحر غرقًا.","20:78":"فأسرى موسى ببني إسرائيل، وعبر بهم طريقًا في البحر، فأتبعهم فرعون بجنوده، فغمرهم من الماء ما لا يعلم كنهه إلا الله، فغرقوا جميعًا ونجا موسى وقومه.","20:79":"وأضلَّ فرعون قومه بما زيَّنه لهم من الكفر والتكذيب، وما سلك بهم طريق الهداية.","26:52":"وأوحى الله إلى موسى عليه السلام: أَنْ سِرْ ليلا بمن آمن من بني إسرائيل؛ لأن فرعون وجنوده متبعوكم حتى لا يدركوكم قبل وصولكم إلى البحر.","26:53":"فأرسل فرعون جنده- حين بلغه مسير بني إسرائيل- يجمعون جيشه من مدائن مملكته.","26:54":"قال فرعون: إن بني إسرائيل الذين فرُّوا مع موسى لَطائفة حقيرة قليلة العدد، وإنهم لمالئون صدورنا غيظًا؛ حيث خالفوا ديننا، وخرجوا بغير إذننا، وإنا لجميع متيقظون مستعدون لهم.","26:55":"قال فرعون: إن بني إسرائيل الذين فرُّوا مع موسى لَطائفة حقيرة قليلة العدد، وإنهم لمالئون صدورنا غيظًا؛ حيث خالفوا ديننا، وخرجوا بغير إذننا، وإنا لجميع متيقظون مستعدون لهم.","26:56":"قال فرعون: إن بني إسرائيل الذين فرُّوا مع موسى لَطائفة حقيرة قليلة العدد، وإنهم لمالئون صدورنا غيظًا؛ حيث خالفوا ديننا، وخرجوا بغير إذننا، وإنا لجميع متيقظون مستعدون لهم.","26:57":"فأخرج الله فرعون وقومه من أرض \\"مصر\\" ذات البساتين وعيون الماء وخزائن المال والمنازل الحسان. وكما أخرجناهم، جعلنا هذه الديار من بعدهم لبني إسرائيل.","26:58":"فأخرج الله فرعون وقومه من أرض \\"مصر\\" ذات البساتين وعيون الماء وخزائن المال والمنازل الحسان. وكما أخرجناهم، جعلنا هذه الديار من بعدهم لبني إسرائيل.","26:59":"فأخرج الله فرعون وقومه من أرض \\"مصر\\" ذات البساتين وعيون الماء وخزائن المال والمنازل الحسان. وكما أخرجناهم، جعلنا هذه الديار من بعدهم لبني إسرائيل.","26:60":"فلحق فرعون وجنده موسى ومَن معه وقت شروق الشمس.","26:61":"فلما رأى كل واحد من الفريقين الآخر قال أصحاب موسى: إنَّ جَمْعَ فرعون مُدْرِكنا ومهلكنا.","26:62":"قال موسى لهم: كلا ليس الأمر كما ذكرتم فلن تُدْرَكوا؛ إن معي ربي بالنصر، سيهديني لما فيه نجاتي ونجاتكم.","26:63":"فأوحينا إلى موسى أن اضرب بعصاك البحر، فضرب، فانفلق البحر إلى اثني عشر طريقًا بعدد قبائل بني إسرائيل، فكانت كل قطعة انفصلت من البحر كالجبل العظيم.","26:64":"وقرَّبْنا هناك فرعون وقومه حتى دخلوا البحر، وأنجينا موسى ومَن معه أجمعين. فاستمر البحر على انفلاقه حتى عبروا إلى البر، ثم أغرقنا فرعون ومن معه بإطباق البحر عليهم بعد أن دخلوا فيه متبعين موسى وقومه.","26:65":"وقرَّبْنا هناك فرعون وقومه حتى دخلوا البحر، وأنجينا موسى ومَن معه أجمعين. فاستمر البحر على انفلاقه حتى عبروا إلى البر، ثم أغرقنا فرعون ومن معه بإطباق البحر عليهم بعد أن دخلوا فيه متبعين موسى وقومه.","26:66":"وقرَّبْنا هناك فرعون وقومه حتى دخلوا البحر، وأنجينا موسى ومَن معه أجمعين. فاستمر البحر على انفلاقه حتى عبروا إلى البر، ثم أغرقنا فرعون ومن معه بإطباق البحر عليهم بعد أن دخلوا فيه متبعين موسى وقومه.","26:67":"إن في ذلك الذي حدث لَعبرة عجيبة دالة على قدرة الله، وما صار أكثر أتباع فرعون مؤمنين مع هذه العلامة الباهرة.","26:68":"وإن ربك لهو العزيز الرحيم، بعزته أهلك الكافرين المكذبين، وبرحمته نجَّى موسى ومَن معه أجمعين.","44:17":"ولقد اختبرنا وابتلينا قبل هؤلاء المشركين قوم فرعون، وجاءهم رسول كريم، وهو موسى عليه السلام، فكذبوه فهلكوا، فهكذا نفعل بأعدائك أيها الرسول، إن لم يؤمنوا.","44:18":"وقال لهم موسى: أن سلِّموا إليَّ عباد الله من بني إسرائيل وأرسلوهم معي؛ ليعبدوا الله وحده لا شريك له، إني لكم رسول أمين على وحيه ورسالته.","44:19":"وألا تتكبروا على الله بتكذيب رسله، إني آتيكم ببرهان واضح على صدق رسالتي، إني استجرت بالله ربي وربكم أن تقتلوني رجمًا بالحجارة، وإن لم تصدقوني على ما جئتكم به فخلُّوا سبيلي، وكفُّوا عن أذاي.","44:20":"وألا تتكبروا على الله بتكذيب رسله، إني آتيكم ببرهان واضح على صدق رسالتي، إني استجرت بالله ربي وربكم أن تقتلوني رجمًا بالحجارة، وإن لم تصدقوني على ما جئتكم به فخلُّوا سبيلي، وكفُّوا عن أذاي.","44:21":"وألا تتكبروا على الله بتكذيب رسله، إني آتيكم ببرهان واضح على صدق رسالتي، إني استجرت بالله ربي وربكم أن تقتلوني رجمًا بالحجارة، وإن لم تصدقوني على ما جئتكم به فخلُّوا سبيلي، وكفُّوا عن أذاي.","44:22":"فدعا موسى ربه- حين كذبه فرعون وقومه ولم يؤمنوا به- قائلا إن هؤلاء قوم مشركون بالله كافرون.","44:23":"فأَسْر- يا موسى- بعبادي- الذين صَدَّقوك، وآمنوا بك، واتبعوك، دون الذين كذبوك منهم- ليلا إنكم متبعون من فرعون وجنوده فتنجون، ويغرق فرعون وجنوده.","44:24":"واترك البحر كما هو على حالته التي كان عليها حين سلكته، ساكنًا غير مضطرب، إن فرعون وجنوده مغرقون في البحر."}`)},Ka=Ha,qa={"en.pickthall":Ua,"ckb.hevi":Wa,"ar.muyassar":Ga},Ja={2:{number:2,arabic:`البقرة`,transliteration:`Al-Baqarah`,english:`The Cow`},7:{number:7,arabic:`الأعراف`,transliteration:`Al-A'raf`,english:`The Heights`},10:{number:10,arabic:`يونس`,transliteration:`Yunus`,english:`Jonah`},20:{number:20,arabic:`طه`,transliteration:`Ta-Ha`,english:`Ta-Ha`},26:{number:26,arabic:`الشعراء`,transliteration:`Ash-Shu'ara`,english:`The Poets`},44:{number:44,arabic:`الدخان`,transliteration:`Ad-Dukhan`,english:`The Smoke`}},Ya=/^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/;function Xa(e){let t=Ya.exec(e.trim());if(!t)throw Error(`Malformed verse reference: ${e}`);let n=Number(t[1]),r=Number(t[2]),i=t[3]?Number(t[3]):r;if(i<r)throw Error(`Malformed verse range: ${e}`);return{surah:n,from:r,to:i}}function Za(e){let{surah:t,from:n,to:r}=Xa(e),i=[];for(let e=n;e<=r;e++)i.push(`${t}:${e}`);return i}function Qa(e,t=`en.pickthall`){let n=Ka.verses[e];if(n===void 0)return null;let r=qa[t]??qa[`en.pickthall`],[i,a]=e.split(`:`).map(Number);return{key:e,surah:i,ayah:a,arabic:n,translation:r.verses[e]??``}}function $a(e,t=`en.pickthall`){return Za(e).map(e=>Qa(e,t)).filter(e=>e!==null)}function eo(){try{return I().digits===`arab`}catch{return!1}}function to(e){let{surah:t,from:n,to:r}=Xa(e);return eo()?`${Ja[t]?.arabic??at(t)}: ${at(n)}${r===n?``:`–${at(r)}`}`:`${Ja[t]?.transliteration??`Surah ${t}`} ${t}:${n}${r===n?``:`–${r}`}`}function no(){return Object.keys(Ka.verses).sort((e,t)=>{let[n,r]=e.split(`:`).map(Number),[i,a]=t.split(`:`).map(Number);return n-i||r-a})}function ro(){let e=[];for(let t of no()){let[n,r]=t.split(`:`).map(Number),i=e[e.length-1];i&&i.surah===n&&i.to===r-1?i.to=r:e.push({surah:n,from:r,to:r})}return e}var io=Ka.meta;function ao(e=`en.pickthall`){return(qa[e]??qa[`en.pickthall`]).meta}function oo(e){return eo()?at(e.ayah):e.key}function so(e,t){let n=e[t+1];return n!==void 0&&n.translation!==``&&n.translation===e[t].translation}function J(e,t={},...n){let r=document.createElement(e);if(t.class&&(r.className=t.class),t.text!==void 0&&(r.textContent=t.text),t.attrs)for(let[e,n]of Object.entries(t.attrs))n!==void 0&&n!==!1&&r.setAttribute(e,n===!0?``:String(n));if(t.on)for(let[e,n]of Object.entries(t.on))n&&r.addEventListener(e,n);return co(r,...n),r}function co(e,...t){for(let n of t)n!=null&&n!==!1&&e.appendChild(typeof n==`string`||typeof n==`number`?document.createTextNode(String(n)):n)}function lo(e){for(;e.firstChild;)e.removeChild(e.firstChild)}function uo(e,t){e.textContent!==t&&(e.textContent=t)}var fo=`http://www.w3.org/2000/svg`,po={menu:`M3 6h18M3 12h18M3 18h18`,book:`M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20`,list:`M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01`,pin:`M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z`,sliders:`M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4`,help:`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.6M12 17h.01`,sound:`M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13`,mute:`M11 5L6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6`,prev:`M18 19L8 12l10-7zM6 5v14`,next:`M6 5l10 7-10 7zM18 5v14`,play:`M7 4.5l13 7.5-13 7.5z`,pause:`M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z`,replay:`M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5`,close:`M18 6L6 18M6 6l12 12`,walk:`M13 5.5a1.6 1.6 0 1 0 0-.01M10 21l2-5.5 2.5 2V21M9.5 13l1.5-5 3.5 2.5 3 1M8 10.5l3-2.5`,eye:`M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z`,waves:`M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2`,exit:`M9 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4M15 16l4-4-4-4M19 12H9`,info:`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01`,home:`M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5`,compass:`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z`};function mo(e,t=20){let n=document.createElementNS(fo,`svg`);n.setAttribute(`viewBox`,`0 0 24 24`),n.setAttribute(`width`,String(t)),n.setAttribute(`height`,String(t)),n.setAttribute(`aria-hidden`,`true`),n.setAttribute(`focusable`,`false`),n.setAttribute(`class`,`cos-icon`);let r=document.createElementNS(fo,`path`);return r.setAttribute(`d`,po[e]),r.setAttribute(`fill`,e===`play`||e===`pause`||e===`prev`||e===`next`?`currentColor`:`none`),r.setAttribute(`stroke`,`currentColor`),r.setAttribute(`stroke-width`,`1.8`),r.setAttribute(`stroke-linecap`,`round`),r.setAttribute(`stroke-linejoin`,`round`),n.appendChild(r),n}function ho(e,t,n,r={}){let i=J(`button`,{class:`cos-btn cos-icon-btn ${r.class??``}`.trim(),attrs:{type:`button`,"aria-label":t,title:t},on:{click:()=>n()}});return i.appendChild(mo(e)),r.showLabel&&i.appendChild(J(`span`,{class:`cos-btn-label`,text:t})),i}function Y(e,t,n=``){return J(`button`,{class:`cos-btn ${n}`.trim(),text:e,attrs:{type:`button`},on:{click:()=>t()}})}function go(e){return[...e.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)].filter(e=>e.offsetParent!==null||e===document.activeElement)}var _o=`crossing-of-the-sea:settings:v1`,vo=[1,1.5,2];function yo(){try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function bo(){return{quality:`auto`,resolutionScale:1,adaptiveResolution:!0,shadows:!0,reducedMotion:yo(),masterVolume:.8,ambienceVolume:.8,effectsVolume:.9,muted:!1,narrationVoice:!1,autoAdvance:!0,playbackSpeed:1,largeText:!1,showArabic:!0,lookSensitivity:1,walkSpeed:1,reverseDrag:!1,language:`en`}}function xo(e){let t=bo();if(!e||typeof e!=`object`)return t;let n=e,r=(e,t,n,r)=>typeof e==`number`&&Number.isFinite(e)?Re(e,t,n):r,i=(e,t)=>typeof e==`boolean`?e:t;return{quality:n.quality===`low`||n.quality===`medium`||n.quality===`high`||n.quality===`auto`?n.quality:t.quality,resolutionScale:r(n.resolutionScale,.5,1,t.resolutionScale),adaptiveResolution:i(n.adaptiveResolution,t.adaptiveResolution),shadows:i(n.shadows,t.shadows),reducedMotion:i(n.reducedMotion,t.reducedMotion),masterVolume:r(n.masterVolume,0,1,t.masterVolume),ambienceVolume:r(n.ambienceVolume,0,1,t.ambienceVolume),effectsVolume:r(n.effectsVolume,0,1,t.effectsVolume),muted:i(n.muted,t.muted),narrationVoice:i(n.narrationVoice,t.narrationVoice),autoAdvance:i(n.autoAdvance,t.autoAdvance),playbackSpeed:typeof n.playbackSpeed==`number`&&vo.includes(n.playbackSpeed)?n.playbackSpeed:t.playbackSpeed,largeText:i(n.largeText,t.largeText),showArabic:i(n.showArabic,t.showArabic),lookSensitivity:r(n.lookSensitivity,An.sensitivity.min,An.sensitivity.max,t.lookSensitivity),walkSpeed:r(n.walkSpeed,An.speed.min,An.speed.max,t.walkSpeed),reverseDrag:i(n.reverseDrag,t.reverseDrag),language:typeof n.language==`string`&&/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(n.language)?n.language:t.language}}function So(){try{let e=window.localStorage.getItem(_o);return e?xo(JSON.parse(e)):bo()}catch{return bo()}}function Co(e){try{window.localStorage.setItem(_o,JSON.stringify(e))}catch{}}var wo=4e3,To=[`quran`,`interpretation`,`artistic`],Eo=class{constructor(e){F(this,`root`,void 0),F(this,`actions`,void 0),F(this,`settings`,void 0),F(this,`chapters`,void 0),F(this,`viewpoints`,void 0),F(this,`hotspots`,void 0),F(this,`websiteUrl`,void 0),F(this,`_mode`,`loading`),F(this,`touch`,void 0),F(this,`chapterIndex`,0),F(this,`narrationIndex`,null),F(this,`keyVerseRef`,null),F(this,`seaPhase`,`calm`),F(this,`infoId`,null),F(this,`modals`,[]),F(this,`lastGuided`,``),F(this,`pointer`,{x:0,y:0}),F(this,`toastTimer`,0),F(this,`listeners`,[]),F(this,`qualityLabel`,``),F(this,`loading`,void 0),F(this,`loadingBar`,void 0),F(this,`loadingLabel`,void 0),F(this,`hud`,void 0),F(this,`hudMode`,void 0),F(this,`hudChapter`,void 0),F(this,`soundBtn`,void 0),F(this,`narration`,void 0),F(this,`narrationTitle`,void 0),F(this,`narrationCount`,void 0),F(this,`narrationText`,void 0),F(this,`narrationRefs`,void 0),F(this,`scrub`,void 0),F(this,`scrubTip`,void 0),F(this,`segments`,[]),F(this,`fills`,[]),F(this,`titleCard`,void 0),F(this,`scrubbing`,!1),F(this,`idle`,!1),F(this,`lastActive`,0),F(this,`narrationStatus`,void 0),F(this,`playBtn`,void 0),F(this,`speedBtn`,void 0),F(this,`prevBtn`,void 0),F(this,`nextBtn`,void 0),F(this,`collapseBtn`,void 0),F(this,`keyVerse`,void 0),F(this,`freeTools`,void 0),F(this,`seaBtn`,void 0),F(this,`replayOpeningBtn`,void 0),F(this,`infoPanel`,void 0),F(this,`hoverLabel`,void 0),F(this,`centred`,!1),F(this,`toastEl`,void 0),F(this,`modalLayer`,void 0),F(this,`live`,void 0),this.root=e.root,this.actions=e.actions,this.settings={...e.settings},this.chapters=e.chapters,this.viewpoints=e.viewpoints,this.hotspots=e.hotspots,this.websiteUrl=e.websiteUrl,this.touch=e.isTouch,this.root.classList.add(`cos-ui`),this.root.setAttribute(`lang`,I().code),this.root.setAttribute(`dir`,I().dir),this.live=J(`div`,{class:`cos-sr-only`,attrs:{"aria-live":`polite`,role:`status`}}),this.loadingBar=J(`div`,{class:`cos-loading-bar-fill`}),this.loadingLabel=J(`p`,{class:`cos-loading-label`,text:L(`loading.title`)}),this.loading=J(`div`,{class:`cos-loading`,attrs:{role:`progressbar`,"aria-valuemin":0,"aria-valuemax":100,"aria-label":L(`loading.title`)}},J(`h1`,{class:`cos-title`,text:L(`app.title`)}),J(`div`,{class:`cos-loading-bar`},this.loadingBar),this.loadingLabel),this.hudMode=J(`span`,{class:`cos-hud-mode`}),this.hudChapter=J(`span`,{class:`cos-hud-chapter`}),this.soundBtn=ho(`sound`,L(`hud.mute`),()=>this.toggleMute()),this.hud=J(`header`,{class:`cos-hud`,attrs:{"aria-label":L(`app.title`)}},J(`div`,{class:`cos-hud-left`},this.hudMode,this.hudChapter),J(`nav`,{class:`cos-hud-right`,attrs:{"aria-label":L(`hud.menu`)}},ho(`book`,L(`hud.verses`),()=>this.openVersesForContext(),{showLabel:!0,class:`cos-hide-narrow`}),ho(`list`,L(`hud.chapters`),()=>this.openChapters(),{showLabel:!0,class:`cos-hide-narrow`}),ho(`pin`,L(`hud.places`),()=>this.openPlaces(),{showLabel:!0,class:`cos-hide-narrow`}),this.soundBtn,ho(`help`,L(`hud.help`),()=>this.openHelp()),ho(`menu`,L(`hud.menu`),()=>this.actions.openPause(),{showLabel:!0}))),this.narrationCount=J(`span`,{class:`cos-narr-count`}),this.narrationTitle=J(`h2`,{class:`cos-narr-title`}),this.narrationText=J(`p`,{class:`cos-narr-text`}),this.narrationRefs=J(`div`,{class:`cos-narr-refs`,attrs:{"aria-label":L(`guided.references`)}}),this.scrubTip=J(`div`,{class:`cos-scrub-tip`,attrs:{"aria-hidden":`true`,hidden:!0}}),this.scrub=J(`div`,{class:`cos-scrub`,attrs:{role:`slider`,tabindex:`0`,"aria-label":L(`guided.timeline`),"aria-valuemin":`0`,"aria-valuemax":`100`,"aria-valuenow":`0`},on:{pointerdown:e=>this.scrubStart(e),pointermove:e=>this.scrubMove(e),pointerup:e=>this.scrubEnd(e),pointercancel:()=>this.scrubCancel(),pointerleave:()=>this.scrubCancel()}});for(let e of this.chapters){let t=J(`div`,{class:`cos-seg-fill`}),n=J(`div`,{class:`cos-seg`},J(`div`,{class:`cos-seg-track`},t));n.style.flexGrow=String(e.duration),this.fills.push(t),this.segments.push(n),this.scrub.appendChild(n)}this.scrub.appendChild(this.scrubTip),this.titleCard=J(`div`,{class:`cos-title-card`,attrs:{"aria-hidden":`true`}}),this.narrationStatus=J(`span`,{class:`cos-narr-status`,attrs:{"aria-live":`polite`}}),this.prevBtn=ho(`prev`,L(`guided.previous`),()=>this.actions.guidedPrev()),this.playBtn=ho(`pause`,L(`guided.pause`),()=>this.actions.guidedTogglePause()),this.speedBtn=J(`button`,{class:`cos-btn cos-speed`,attrs:{type:`button`},on:{click:()=>this.cycleSpeed()}}),this.nextBtn=ho(`next`,L(`guided.next`),()=>this.actions.guidedNext(),{class:`cos-next`}),this.collapseBtn=J(`button`,{class:`cos-btn cos-icon-btn cos-collapse`,text:`–`,attrs:{type:`button`,"aria-label":L(`guided.hideText`),"aria-expanded":`true`,title:L(`guided.hideText`)},on:{click:()=>{let e=this.narration.classList.toggle(`cos-collapsed`);this.collapseBtn.setAttribute(`aria-expanded`,String(!e)),this.collapseBtn.textContent=e?`+`:`–`;let t=L(e?`guided.showText`:`guided.hideText`);this.collapseBtn.setAttribute(`aria-label`,t),this.collapseBtn.title=t}}}),this.narration=J(`section`,{class:`cos-narration`,attrs:{"aria-label":L(`hud.guidedMode`)}},J(`div`,{class:`cos-narr-head`},this.narrationCount,J(`span`,{class:`cos-narr-head-end`},this.narrationStatus,this.speedBtn)),this.narrationTitle,J(`p`,{class:`cos-narr-speaker`,text:L(`guided.narrator`)}),this.narrationText,this.narrationRefs,this.scrub,J(`div`,{class:`cos-narr-controls`},this.prevBtn,this.playBtn,ho(`replay`,L(`guided.replay`),()=>this.actions.guidedReplay()),this.nextBtn,ho(`book`,L(`hud.verses`),()=>this.openVersesForContext(),{class:`cos-show-narrow`}),J(`span`,{class:`cos-spacer`}),this.collapseBtn,ho(`walk`,L(`guided.exploreHere`),()=>this.actions.exploreHere(),{showLabel:!0}),ho(`exit`,L(`guided.exit`),()=>this.actions.exitGuided(),{class:`cos-hide-narrow`}))),this.keyVerse=J(`aside`,{class:`cos-keyverse`,attrs:{"aria-live":`polite`}}),this.seaBtn=J(`button`,{class:`cos-btn cos-tool`,attrs:{type:`button`},on:{click:()=>this.onSeaButton()}}),this.replayOpeningBtn=J(`button`,{class:`cos-btn cos-tool`,attrs:{type:`button`},on:{click:()=>this.actions.freeSea(`replayOpening`)}}),this.freeTools=J(`div`,{class:`cos-free-tools`},ho(`eye`,L(`free.viewpoints`),()=>this.openViewpoints(),{showLabel:!0,class:`cos-tool`}),this.seaBtn,this.replayOpeningBtn,ho(`compass`,L(`free.startGuided`),()=>this.actions.selectChapter(0),{showLabel:!0,class:`cos-tool`})),this.infoPanel=J(`aside`,{class:`cos-info`,attrs:{"aria-live":`polite`,hidden:!0}}),this.hoverLabel=J(`div`,{class:`cos-hover-label`,attrs:{"aria-hidden":`true`,hidden:!0}}),this.toastEl=J(`div`,{class:`cos-toast`,attrs:{role:`status`,hidden:!0}}),this.modalLayer=J(`div`,{class:`cos-modal-layer`}),co(this.root,this.live,this.titleCard,this.hud,this.keyVerse,this.narration,this.freeTools,this.infoPanel,this.hoverLabel,this.toastEl,this.modalLayer,this.loading);let t=e=>{this.pointer.x=e.clientX,this.pointer.y=e.clientY,this.wake()},n=e=>{this.wake(),this.onKeyDown(e)},r=()=>this.wake();window.addEventListener(`pointerdown`,r,{passive:!0,capture:!0}),this.listeners.push(()=>window.removeEventListener(`pointerdown`,r,!0)),window.addEventListener(`pointermove`,t,{passive:!0}),window.addEventListener(`keydown`,n,!0),this.listeners.push(()=>window.removeEventListener(`pointermove`,t)),this.listeners.push(()=>window.removeEventListener(`keydown`,n,!0)),this.setSettings(this.settings),this.setTouchActive(this.touch),this.setFreeSeaState(`calm`),this.setMode(`loading`)}get mode(){return this._mode}get infoOpen(){return this.infoId!==null}get blocking(){return this.modals.length>0||this._mode===`loading`||this._mode===`intro`||this._mode===`error`}setQualityLabel(e){this.qualityLabel=e}announce(e){this.live.textContent=``,window.setTimeout(()=>this.live.textContent=e,30)}onKeyDown(e){let t=this.modals[this.modals.length-1];if(t){if(e.key===`Escape`&&!t.sticky)e.preventDefault(),e.stopPropagation(),this.closeTopModal();else if(e.key===`Tab`){let n=go(t.node);if(n.length===0)return;let r=n[0],i=n[n.length-1];e.shiftKey&&document.activeElement===r?(e.preventDefault(),i.focus()):!e.shiftKey&&document.activeElement===i&&(e.preventDefault(),r.focus())}}}handleEscape(){let e=this.modals[this.modals.length-1];return e&&!e.sticky?(this.closeTopModal(),!0):this.infoId?(this.closeInfo(),!0):!1}openModal(e,t,n={}){let r=`cos-dlg-${Math.random().toString(36).slice(2,8)}`,i=n.sticky?null:ho(`close`,L(`common.close`),()=>this.closeTopModal(),{class:`cos-dialog-close`}),a=J(`div`,{class:`cos-dialog ${n.wide?`cos-dialog-wide`:``} ${n.className??``}`.trim(),attrs:{role:`dialog`,"aria-modal":`true`,"aria-labelledby":r}},J(`div`,{class:`cos-dialog-head`},J(`h2`,{class:`cos-dialog-title`,text:e,attrs:{id:r}}),i),J(`div`,{class:`cos-dialog-body`},...t)),o=J(`div`,{class:`cos-scrim`},a);o.addEventListener(`click`,e=>{e.target===o&&!n.sticky&&this.closeTopModal()});let s=this.modals[this.modals.length-1];return s&&(s.node.hidden=!0),this.modalLayer.appendChild(o),this.modals.push({node:o,restoreFocus:document.activeElement,onClose:n.onClose,sticky:n.sticky}),this.actions.overlayChanged(!0),window.setTimeout(()=>{let e=go(a);(e.find(e=>!e.classList.contains(`cos-dialog-close`))??e[0]??a).focus()},20),a}closeTopModal(){let e=this.modals.pop();if(!e)return;e.node.remove();let t=this.modals[this.modals.length-1];t&&(t.node.hidden=!1),e.onClose?.(),e.restoreFocus instanceof HTMLElement&&document.contains(e.restoreFocus)&&e.restoreFocus.focus(),this.actions.overlayChanged(this.blocking)}closeAllModals(){for(;this.modals.length;)this.modals.pop().node.remove();this.actions.overlayChanged(this.blocking)}setLoading(e,t){let n=Math.round(Math.max(0,Math.min(1,e))*100);this.loadingBar.style.width=`${n}%`,this.loading.setAttribute(`aria-valuenow`,String(n)),uo(this.loadingLabel,t)}hideLoading(){this.loading.classList.add(`cos-fade-out`),window.setTimeout(()=>this.loading.hidden=!0,600)}setMode(e){(e===`guided`||e===`free`)&&this.modals.length&&this.closeAllModals(),this._mode=e,this.root.dataset.mode=e,this.wake(),e!==`guided`&&this.hideTitle();let t=e===`guided`||e===`free`;this.hud.hidden=!t,this.narration.hidden=e!==`guided`,this.freeTools.hidden=e!==`free`,e!==`guided`&&this.showKeyVerse(null),uo(this.hudMode,e===`guided`?L(`hud.guidedMode`):e===`free`?L(`hud.freeMode`):``),this.hudChapter.hidden=e!==`guided`,t||this.setHoverLabel(null),this.actions.overlayChanged(this.blocking)}showIntro(){this.closeAllModals(),this.setMode(`intro`);let e=[this.languagePicker(),J(`p`,{class:`cos-intro-sub`,text:L(`app.subtitle`)}),J(`p`,{class:`cos-intro-lead`,text:L(`intro.lead`)}),J(`div`,{class:`cos-actions cos-intro-actions`},J(`button`,{class:`cos-btn cos-primary cos-big`,attrs:{type:`button`},on:{click:()=>this.actions.startGuided()}},J(`span`,{class:`cos-big-label`,text:L(`intro.guided`)}),J(`span`,{class:`cos-big-hint`,text:L(`intro.guidedHint`)})),J(`button`,{class:`cos-btn cos-big`,attrs:{type:`button`},on:{click:()=>this.actions.startFree()}},J(`span`,{class:`cos-big-label`,text:L(`intro.free`)}),J(`span`,{class:`cos-big-hint`,text:L(`intro.freeHint`)}))),J(`section`,{class:`cos-notice`,attrs:{"aria-label":L(`intro.noticeTitle`)}},J(`h3`,{text:L(`intro.noticeTitle`)}),J(`p`,{text:L(`intro.notice1`)}),J(`p`,{text:L(`intro.notice2`)}),J(`p`,{text:L(`intro.notice3`)})),J(`div`,{class:`cos-actions cos-actions-secondary`},Y(L(`hud.help`),()=>this.openHelp()),Y(L(`hud.settings`),()=>this.openSettings()),Y(L(`pause.about`),()=>this.openAbout()),J(`a`,{class:`cos-btn cos-link`,text:L(`common.returnToWebsite`),attrs:{href:this.websiteUrl}})),J(`p`,{class:`cos-small`,text:`${L(`intro.sound`)} ${this.qualityLabel?ot().trimStart()+L(`intro.quality`,{level:this.qualityLabel}):``}`})];this.openModal(L(`app.title`),e,{sticky:!0,wide:!0,className:`cos-intro`}),this.actions.overlayChanged(!0)}showError(e,t){this.closeAllModals(),this.loading.hidden=!0,this.setMode(`error`);let n=e===`webgl`?`error.webglTitle`:e===`context-lost`?`error.contextLostTitle`:`error.genericTitle`,r=[J(`p`,{text:L(e===`webgl`?`error.webglText`:e===`context-lost`?`error.contextLostText`:`error.genericText`)})];t&&r.push(J(`p`,{class:`cos-small`,text:t})),r.push(J(`div`,{class:`cos-actions`},e===`webgl`?null:Y(L(`error.reload`),()=>window.location.reload(),`cos-primary`),J(`a`,{class:`cos-btn`,text:L(`common.returnToWebsite`),attrs:{href:this.websiteUrl}}))),this.openModal(L(n),r,{sticky:!0})}showCompletion(){this.closeAllModals(),this.setMode(`complete`),this.openModal(L(`complete.title`),[J(`p`,{text:L(`complete.text`)}),J(`div`,{class:`cos-actions cos-actions-column`},Y(L(`complete.review`),()=>this.openPassages(),`cos-primary`),Y(L(`complete.replayOpening`),()=>{this.closeAllModals(),this.actions.replaySeaOpening()}),Y(L(`complete.restart`),()=>{this.closeAllModals(),this.actions.restart()}),Y(L(`complete.free`),()=>{this.closeAllModals(),this.actions.exploreHere()}),J(`a`,{class:`cos-btn cos-link`,text:L(`common.returnToWebsite`),attrs:{href:this.websiteUrl}}))],{onClose:()=>{this._mode===`complete`&&this.actions.exploreHere()}})}openPause(){if(this.modals.length)return;let e=this._mode===`guided`;this.openModal(L(`pause.title`),[J(`div`,{class:`cos-actions cos-actions-column`},Y(L(`pause.resume`),()=>this.closePause(),`cos-primary`),e?Y(L(`pause.exitGuided`),()=>{this.closeAllModals(),this.actions.exitGuided()}):Y(L(`pause.startGuided`),()=>{this.closeAllModals(),this.actions.selectChapter(0)}),Y(L(`hud.chapters`),()=>this.openChapters()),Y(L(`verses.allPassages`),()=>this.openPassages()),Y(L(`hud.settings`),()=>this.openSettings()),Y(L(`hud.help`),()=>this.openHelp()),Y(L(`pause.about`),()=>this.openAbout()),Y(L(`pause.restart`),()=>{this.closeAllModals(),this.actions.restart()}),J(`a`,{class:`cos-btn cos-link`,text:L(`common.returnToWebsite`),attrs:{href:this.websiteUrl}}))],{onClose:()=>this.actions.resume()})}get pauseOpen(){return this.modals.length>0}closePause(){this.closeAllModals(),this.actions.resume()}setChapter(e){this.chapterIndex=e;let t=this.chapters[e],n=I().chapters[t.id];uo(this.narrationTitle,n.title),uo(this.narrationCount,L(`hud.chapterOf`,{n:e+1,total:this.chapters.length})),uo(this.hudChapter,`${at(e+1)}. ${n.title}`),lo(this.narrationRefs);for(let e of t.refs)this.narrationRefs.appendChild(J(`button`,{class:`cos-chip`,text:to(e),attrs:{type:`button`,title:L(`info.openVerses`)},on:{click:()=>this.openVerses([e])}}));this.narrationIndex=null,uo(this.narrationText,``),this.lastGuided=``}updateGuided(e){let t=`${e.chapterIndex}|${e.paused}|${e.chapterEnded}|${e.autoAdvanceIn===null?`n`:Math.ceil(e.autoAdvanceIn)}|${e.canPrev}|${e.canNext}`;if(this.updateTimeline(e),this.updateIdle(!e.paused&&!e.chapterEnded),t===this.lastGuided)return;this.lastGuided=t,lo(this.playBtn),this.playBtn.appendChild(mo(e.paused?`play`:`pause`));let n=e.paused?L(`guided.resume`):L(`guided.pause`);this.playBtn.setAttribute(`aria-label`,n),this.playBtn.title=n,this.prevBtn.disabled=!e.canPrev,this.nextBtn.disabled=!e.canNext&&!e.chapterEnded;let r=``;e.paused?r=L(`guided.paused`):e.autoAdvanceIn!==null&&(r=L(`guided.autoNext`,{s:Math.max(1,Math.ceil(e.autoAdvanceIn))})),uo(this.narrationStatus,r),this.narration.classList.toggle(`cos-ended`,e.chapterEnded)}showTitle(e){let t=I().chapters[this.chapters[e].id];lo(this.titleCard),co(this.titleCard,J(`span`,{class:`cos-title-num`,text:L(`hud.chapterOf`,{n:e+1,total:this.chapters.length})}),J(`span`,{class:`cos-title-name`,text:t.title}),J(`span`,{class:`cos-title-sub`,text:t.subtitle})),this.titleCard.classList.remove(`cos-playing`),this.titleCard.offsetWidth,this.titleCard.classList.add(`cos-playing`)}hideTitle(){this.titleCard.classList.remove(`cos-playing`)}updateTimeline(e){let t=Math.max(0,Math.min(1,e.progress)),n=0,r=0;this.chapters.forEach((i,a)=>{let o=a<e.chapterIndex?1:a===e.chapterIndex?t:0;this.fills[a].style.width=`${Math.round(o*1e3)/10}%`,this.segments[a].classList.toggle(`cos-current`,a===e.chapterIndex),n+=o*i.duration,r+=i.duration});let i=String(Math.round(n/r*100));this.scrub.getAttribute(`aria-valuenow`)!==i&&(this.scrub.setAttribute(`aria-valuenow`,i),this.scrub.setAttribute(`aria-valuetext`,this.hudChapter.textContent??``))}scrubAt(e){let t=I().dir===`rtl`,n=this.scrub.getBoundingClientRect(),r=0;this.segments.forEach((n,i)=>{let a=n.getBoundingClientRect();(t?e.clientX<=a.right:e.clientX>=a.left)&&(r=i)});let i=this.segments[r].getBoundingClientRect(),a=(t?i.right-e.clientX:e.clientX-i.left)/Math.max(1,i.width);return{index:r,u:Math.max(0,Math.min(1,a)),x:Math.max(0,Math.min(n.width,e.clientX-n.left))}}scrubStart(e){e.button===0&&(this.scrubbing=!0,this.scrub.setPointerCapture(e.pointerId),this.scrubMove(e))}scrubMove(e){if(e.pointerType===`touch`&&!this.scrubbing)return;let t=this.scrubAt(e);uo(this.scrubTip,`${at(t.index+1)}. ${I().chapters[this.chapters[t.index].id].title}`),this.scrubTip.hidden=!1;let n=Math.min(this.scrubTip.offsetWidth,this.scrub.clientWidth)/2;this.scrubTip.style.left=`${Math.max(n,Math.min(this.scrub.clientWidth-n,t.x))}px`,this.segments.forEach((e,n)=>e.classList.toggle(`cos-over`,n===t.index))}scrubEnd(e){if(!this.scrubbing)return;let t=this.scrubAt(e);this.scrubCancel(),this.actions.seek(t.index,t.u)}scrubCancel(){this.scrubbing=!1,this.scrubTip.hidden=!0;for(let e of this.segments)e.classList.remove(`cos-over`)}wake(){this.lastActive=performance.now(),this.idle&&(this.idle=!1,this.root.classList.remove(`cos-idle`))}updateIdle(e){let t=e&&this.modals.length===0&&this.infoId===null&&!this.scrubbing&&performance.now()-this.lastActive>wo&&(this.touch||!this.root.querySelector(`.cos-hud:hover, .cos-narration:hover`))&&!this.root.querySelector(`:focus-visible`);t!==this.idle&&(this.idle=t,this.root.classList.toggle(`cos-idle`,t))}showNarration(e){if(e===this.narrationIndex)return;this.narrationIndex=e;let t=this.chapters[this.chapterIndex],n=I().chapters[t.id].narration,r=e!==null&&e>=0?n[e]??``:``;this.narrationText.classList.remove(`cos-fade-in`),this.narrationText.offsetWidth,this.narrationText.classList.add(`cos-fade-in`),uo(this.narrationText,r),r&&this.announce(r)}narrationLine(e,t){let n=this.chapters[e];return I().chapters[n.id].narration[t]??``}showKeyVerse(e){if(e===this.keyVerseRef)return;if(this.keyVerseRef=e,lo(this.keyVerse),!e){this.keyVerse.classList.remove(`cos-visible`);return}let t=$a(e,I().translationId),n=J(`div`,{class:`cos-keyverse-card`});t.forEach((e,r)=>{this.settings.showArabic&&n.appendChild(J(`p`,{class:`cos-arabic`,text:e.arabic,attrs:{lang:`ar`,dir:`rtl`}})),so(t,r)||n.appendChild(this.translationText(e.translation))}),n.appendChild(J(`p`,{class:`cos-keyverse-ref`},J(`button`,{class:`cos-chip`,text:to(e),attrs:{type:`button`},on:{click:()=>this.openVerses([e])}}),J(`span`,{class:`cos-small`,text:L(`keyverse.translation`)}))),this.keyVerse.appendChild(n),this.keyVerse.classList.add(`cos-visible`)}openInfo(e){let t=I().hotspots[e];if(!t)return;this.infoId=e,lo(this.infoPanel);let n=I().classifications,r=J(`ul`,{class:`cos-statements`});for(let e of To)for(let i of t.statements.filter(t=>t.kind===e)){let e=J(`li`,{class:`cos-statement cos-kind-${i.kind}`},J(`span`,{class:`cos-tag cos-tag-${i.kind}`,text:n[i.kind].label}),J(`span`,{class:`cos-statement-text`,text:i.text}));if(i.refs?.length){let t=J(`span`,{class:`cos-statement-refs`});for(let e of i.refs)t.appendChild(J(`button`,{class:`cos-chip cos-chip-small`,text:to(e),attrs:{type:`button`},on:{click:()=>this.openVerses([e])}}));e.appendChild(t)}r.appendChild(e)}co(this.infoPanel,J(`div`,{class:`cos-info-head`},J(`h2`,{class:`cos-info-title`,text:t.title}),ho(`close`,L(`common.close`),()=>this.closeInfo(),{class:`cos-info-close`})),J(`div`,{class:`cos-info-body`},J(`p`,{class:`cos-info-summary`,text:t.summary}),J(`h3`,{text:L(`info.role`)}),J(`p`,{text:t.role}),J(`h3`,{text:L(`info.sources`)}),r,t.refs.length?Y(L(`info.openVerses`),()=>this.openVerses(t.refs),`cos-primary cos-small-btn`):null,this.legend())),this.infoPanel.hidden=!1,this.infoPanel.classList.add(`cos-visible`),this.announce(t.title)}closeInfo(){this.infoId=null,this.infoPanel.classList.remove(`cos-visible`),this.infoPanel.hidden=!0}legend(){let e=I().classifications;return J(`details`,{class:`cos-legend`},J(`summary`,{text:L(`info.legend`)}),J(`ul`,{},...To.map(t=>J(`li`,{},J(`span`,{class:`cos-tag cos-tag-${t}`,text:e[t].label}),J(`span`,{text:` ${e[t].description}`})))))}verseList(e){let t=J(`div`,{class:`cos-verses`});for(let n of e){let e=J(`section`,{class:`cos-verse-group`},J(`h3`,{class:`cos-verse-group-title`,text:to(n)})),r=$a(n,I().translationId);r.forEach((t,n)=>{e.appendChild(J(`article`,{class:`cos-verse`},J(`p`,{class:`cos-verse-key`,text:L(`verses.ayah`,{key:oo(t)})}),J(`p`,{class:`cos-arabic`,text:t.arabic,attrs:{lang:`ar`,dir:`rtl`}}),so(r,n)?null:this.translationText(t.translation)))}),t.appendChild(e)}return t}translationText(e){let t=ao(I().translationId),n=t.language??I().code,r=n===`ar`||n===`ckb`?`rtl`:`ltr`;return t.kind===`tafsir`?J(`p`,{class:`cos-translation cos-tafsir`,attrs:{lang:n,dir:r}},J(`span`,{class:`cos-tafsir-label`,text:L(`verses.tafsirLabel`)}),` `,e):J(`p`,{class:`cos-translation`,text:e,attrs:{lang:n,dir:r}})}languagePicker(){let e=I().code;return J(`div`,{class:`cos-lang`,attrs:{role:`group`,"aria-label":L(`settings.language`)}},...dt.map(t=>J(`button`,{class:`cos-btn cos-lang-btn${t.code===e?` cos-active`:``}`,text:t.name,attrs:{type:`button`,lang:t.code,dir:t.code===`en`?`ltr`:`rtl`,"aria-pressed":t.code===e?`true`:`false`},on:{click:()=>t.code===e?void 0:ht(t.code)}})))}attribution(){return J(`footer`,{class:`cos-attribution`},J(`p`,{},L(`verses.arabicSource`),` `,J(`a`,{text:`tanzil.net`,attrs:{href:io.sourceUrl,target:`_blank`,rel:`noopener noreferrer`}})),J(`p`,{text:L(`verses.translationSource`)}),J(`p`,{class:`cos-small`,text:`${io.title} ${io.version??``}${ot()}${ao(I().translationId).translator??``}`}))}openVerses(e,t){this.openModal(t??L(`verses.title`),[this.verseList(e),Y(L(`verses.allPassages`),()=>this.openPassages()),this.attribution()],{wide:!0})}openVersesForContext(){if(this._mode===`guided`){let e=this.chapters[this.chapterIndex];this.openVerses(e.refs,I().chapters[e.id].title)}else this.openPassages()}openPassages(){let e=ro(),t=J(`div`,{class:`cos-tabs`,attrs:{role:`tablist`}}),n=J(`div`,{class:`cos-tab-panel`,attrs:{role:`tabpanel`}}),r=r=>{[...t.children].forEach((e,t)=>e.setAttribute(`aria-selected`,String(r===t))),lo(n);let i=e[r];n.appendChild(this.verseList([`${i.surah}:${i.from}-${i.to}`])),n.scrollTop=0};e.forEach((e,n)=>{t.appendChild(J(`button`,{class:`cos-tab`,text:to(`${e.surah}:${e.from}-${e.to}`),attrs:{type:`button`,role:`tab`,"aria-selected":`false`},on:{click:()=>r(n)}}))}),this.openModal(L(`verses.passagesTitle`),[t,n,this.attribution()],{wide:!0}),r(Math.max(0,e.findIndex(e=>e.surah===26)))}openChapters(){let e=J(`ol`,{class:`cos-chapter-list`});this.chapters.forEach((t,n)=>{let r=I().chapters[t.id],i=this._mode===`guided`&&n===this.chapterIndex;e.appendChild(J(`li`,{},J(`button`,{class:`cos-chapter ${i?`cos-current`:``}`,attrs:{type:`button`,"aria-current":i?`step`:void 0},on:{click:()=>{this.closeAllModals(),this.actions.selectChapter(n)}}},J(`span`,{class:`cos-chapter-num`,text:at(n+1)}),J(`span`,{class:`cos-chapter-text`},J(`span`,{class:`cos-chapter-title`,text:r.title}),J(`span`,{class:`cos-chapter-sub`,text:`${r.subtitle}${ot()}${st(t.refs.map(e=>to(e)))}`})))))}),this.openModal(L(`chapters.title`),[e],{wide:!0})}openPlaces(){let e=J(`ul`,{class:`cos-place-list`});for(let t of this.hotspots){let n=I().hotspots[t.id];e.appendChild(J(`li`,{},J(`button`,{class:`cos-place`,attrs:{type:`button`},on:{click:()=>{this.closeAllModals(),this.actions.openHotspot(t.id)}}},J(`span`,{class:`cos-place-title`,text:n.title}),J(`span`,{class:`cos-place-sub`,text:n.summary}))))}this.openModal(L(`places.title`),[J(`p`,{class:`cos-small`,text:L(`places.hint`)}),e],{wide:!0})}openViewpoints(){let e=I().viewpoints,t=J(`div`,{class:`cos-actions cos-actions-column`});for(let n of this.viewpoints)t.appendChild(Y(e[n],()=>{this.closeAllModals(),this.actions.goToViewpoint(n)}));this.openModal(L(`free.viewpoints`),[t])}openSettings(){let e=this.settings,t=e=>{this.settings={...this.settings,...e},this.actions.settingsChanged({...this.settings})},n=tr(I().code),{speed:r,sensitivity:i}=An,a=(n,r)=>{let i=`cos-set-${String(n)}`,a=J(`input`,{attrs:{type:`checkbox`,id:i},on:{change:()=>t({[n]:a.checked})}});return a.checked=!!e[n],J(`div`,{class:`cos-field cos-field-check`},a,J(`label`,{text:r,attrs:{for:i}}))},o=(n,r,i,a,o,s)=>{let c=`cos-set-${String(n)}`,l=J(`output`,{text:s(Number(e[n])),attrs:{for:c}}),u=J(`input`,{attrs:{type:`range`,id:c,min:i,max:a,step:o},on:{input:()=>{l.textContent=s(Number(u.value)),t({[n]:Number(u.value)})}}});return u.value=String(e[n]),J(`div`,{class:`cos-field cos-field-range`},J(`label`,{text:r,attrs:{for:c}}),u,l)},s=e=>at(`${Math.round(e*100)}%`),c=`cos-set-quality`,l=J(`select`,{attrs:{id:c},on:{change:()=>t({quality:l.value})}},J(`option`,{text:L(`settings.quality.auto`,{level:this.qualityLabel||``}),attrs:{value:`auto`}}),J(`option`,{text:L(`settings.quality.low`),attrs:{value:`low`}}),J(`option`,{text:L(`settings.quality.medium`),attrs:{value:`medium`}}),J(`option`,{text:L(`settings.quality.high`),attrs:{value:`high`}}));l.value=e.quality,this.openModal(L(`settings.title`),[J(`fieldset`,{class:`cos-fieldset`},J(`legend`,{text:L(`settings.graphics`)}),J(`div`,{class:`cos-field`},J(`label`,{text:L(`settings.quality`),attrs:{for:c}}),l),o(`resolutionScale`,L(`settings.resolution`),.5,1,.05,s),a(`adaptiveResolution`,L(`settings.adaptive`)),a(`shadows`,L(`settings.shadows`))),J(`fieldset`,{class:`cos-fieldset`},J(`legend`,{text:L(`settings.sound`)}),o(`masterVolume`,L(`settings.master`),0,1,.05,s),o(`ambienceVolume`,L(`settings.ambience`),0,1,.05,s),o(`effectsVolume`,L(`settings.effects`),0,1,.05,s),a(`muted`,L(`settings.muted`))),J(`fieldset`,{class:`cos-fieldset`},J(`legend`,{text:L(`settings.accessibility`)}),a(`reducedMotion`,L(`settings.reducedMotion`)),a(`largeText`,L(`settings.largeText`)),a(`showArabic`,L(`settings.showArabic`)),a(`narrationVoice`,L(`settings.narrationVoice`)),a(`autoAdvance`,L(`settings.autoAdvance`))),J(`fieldset`,{class:`cos-fieldset`},J(`legend`,{text:L(`settings.controls`)}),o(`walkSpeed`,n.speed,r.min,r.max,r.step,e=>at(`${e.toFixed(1)}×`)),o(`lookSensitivity`,n.sensitivity,i.min,i.max,i.step,e=>at(`${e.toFixed(1)}×`)),a(`reverseDrag`,n.reverseDrag)),J(`fieldset`,{class:`cos-fieldset`},J(`legend`,{text:L(`settings.language`)}),this.languagePicker(),J(`p`,{class:`cos-small`,text:L(`settings.languageNote`)}))],{wide:!0})}openHelp(){let e=pr(I().code),t=e=>J(`li`,{text:e});this.openModal(L(`help.title`),[J(`h3`,{text:L(`help.desktop`)}),J(`ul`,{class:`cos-help-list`},...e.desktop.map(t),t(L(`help.desktop.inspect`))),J(`h3`,{text:L(`help.touch`)}),J(`ul`,{class:`cos-help-list`},...e.touch.map(t),t(L(`help.touch.inspect`))),J(`h3`,{text:L(`help.keys`)}),J(`p`,{text:L(`help.keys.list`)}),J(`p`,{text:L(`help.guided`)}),J(`p`,{class:`cos-small`,text:L(`help.respect`)})],{wide:!0})}openAbout(){let e=io,t=ao(I().translationId);this.openModal(L(`about.title`),[J(`h3`,{text:L(`about.approach`)}),J(`p`,{text:L(`about.approachText`)}),this.legend(),J(`h3`,{text:L(`about.sources`)}),J(`ul`,{class:`cos-help-list`},J(`li`,{},`${e.title} (${e.version??``}) — ${e.license}. `,J(`a`,{text:e.sourceUrl,attrs:{href:e.sourceUrl,target:`_blank`,rel:`noopener noreferrer`}})),J(`li`,{text:`${t.translator??``}, ${t.title} (${t.firstPublished??``}) — ${t.license}`})),J(`h3`,{text:L(`about.reconstruction`)}),J(`p`,{text:L(`about.reconstructionText`)}),J(`h3`,{text:L(`about.respect`)}),J(`p`,{text:L(`about.respectText`)}),J(`h3`,{text:L(`about.assets`)}),J(`p`,{text:L(`about.assetsText`)}),J(`h3`,{text:L(`about.privacy`)}),J(`p`,{text:L(`about.privacyText`)})],{wide:!0})}setFreeSeaState(e){this.seaPhase=e,lo(this.seaBtn),this.seaBtn.appendChild(mo(`waves`));let t,n=!1;switch(e){case`calm`:t=L(`free.partSea`);break;case`opening`:t=L(`free.parting`),n=!0;break;case`open`:t=L(`free.calmSea`);break;default:t=L(`free.settling`),n=!0}this.seaBtn.appendChild(J(`span`,{class:`cos-btn-label`,text:t})),this.seaBtn.disabled=n,lo(this.replayOpeningBtn),this.replayOpeningBtn.appendChild(mo(`replay`)),this.replayOpeningBtn.appendChild(J(`span`,{class:`cos-btn-label`,text:L(`free.replayOpening`)})),this.replayOpeningBtn.hidden=e!==`open`}onSeaButton(){this.seaPhase===`calm`?this.actions.freeSea(`open`):this.seaPhase===`open`&&this.actions.freeSea(`calm`)}setHoverLabel(e){if(!e){this.hoverLabel.hidden=!0;return}uo(this.hoverLabel,e),this.hoverLabel.hidden=!1;let{centred:t}=this,n=t?window.innerWidth/2:this.pointer.x,r=t?window.innerHeight/2+26:this.pointer.y+22;this.hoverLabel.style.transform=`translate(${Math.round(n)}px, ${Math.round(r)}px) translateX(-50%)`}setCrosshair(e){this.centred=e}setTouchActive(e){this.touch=e,this.root.classList.toggle(`cos-touch`,e)}cycleSpeed(){let e=vo.indexOf(this.settings.playbackSpeed);this.settings={...this.settings,playbackSpeed:vo[(e+1)%vo.length]},this.actions.settingsChanged({...this.settings})}updateSpeedButton(){let e=this.settings.playbackSpeed,t=at(e),n=`${t===String(e)?t:t.replace(`.`,`٫`)}×`,r=`${L(`guided.speed`)}: ${n}`;uo(this.speedBtn,n),this.speedBtn.setAttribute(`aria-label`,r),this.speedBtn.title=r,this.speedBtn.classList.toggle(`cos-speed-fast`,e!==1)}setSettings(e){this.settings={...e},this.updateSpeedButton(),this.root.classList.toggle(`cos-large-text`,e.largeText),this.root.classList.toggle(`cos-reduced-motion`,e.reducedMotion),lo(this.soundBtn),this.soundBtn.appendChild(mo(e.muted?`mute`:`sound`));let t=e.muted?L(`hud.unmute`):L(`hud.mute`);this.soundBtn.setAttribute(`aria-label`,t),this.soundBtn.title=t;let n=this.keyVerseRef;this.keyVerseRef=null,this.showKeyVerse(n)}toggleMute(){let e=!this.settings.muted;this.settings={...this.settings,muted:e},this.actions.settingsChanged({...this.settings}),this.toast(L(e?`toast.muted`:`toast.unmuted`))}toast(e){uo(this.toastEl,e),this.toastEl.hidden=!1,this.toastEl.classList.add(`cos-visible`),this.announce(e),window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toastEl.classList.remove(`cos-visible`),window.setTimeout(()=>this.toastEl.hidden=!0,300)},3200)}refreshText(){this.updateSpeedButton(),this._mode===`guided`&&this.setChapter(this.chapterIndex),this.infoId&&this.openInfo(this.infoId),this.setFreeSeaState(this.seaPhase)}dispose(){for(let e of this.listeners)e();window.clearTimeout(this.toastTimer),lo(this.root)}},Do=e=>new M().setHex(e),Oo=Do(0xc9bda3),ko=Do(9073754),Ao=Do(4864814),jo=Do(4928546),Mo=Do(8016441),No=(e,t)=>(n,r,i)=>e*(z.noise(n*t+i*t*.7,r*t*.8)+.5*z.noise(i*t*2.1,r*t*1.7+n*3));function Po(e,t,n){let r=t.build({parts:[n],symmetric:!1}),i=r.getAttribute(`position`).count;for(let e of Object.keys(r.attributes))[`position`,`normal`,`color`].includes(e)||r.deleteAttribute(e);r.setAttribute(`aLeg`,new k(new Float32Array(i*4),4)),r.setAttribute(`aSole`,new k(new Float32Array(i*2),2)),r.setAttribute(`aHip`,new k(new Float32Array(i*4),4));let a=new Float32Array(i*4);for(let e=0;e<i;e++)a[e*4+2]=.45;r.setAttribute(`aMove`,new k(a,4));let o=Te([e,r]);if(!o)throw Error(`load does not fit the animal`);return o.userData={...e.userData},o.computeBoundingSphere(),e.dispose(),r.dispose(),o}var Fo=(e,t,n,r,i)=>({...t,name:e,tiers:fa(t.tiers.slice(0,2).map((e,t)=>Po(e,...n(t?Math.max(i,r):r))))});function Io(e,t,n,r){let i=new Jr,a=(t,n=.03,r=.012)=>({color:t,k:n*e,relief:No(r*e,7/e)});i.loft([0,t,-.42*e],[0,0,1],[[0,.05*e,-.42*e,n*1.06],[.1*e,.07*e,-.5*e,n*1.12],[.74*e,.06*e,-.5*e,n*1.12],[.84*e,.03*e,-.42*e,n*1.05]],a(ko,.02,.006)),i.blob([0,t-.32*e,0],[n*.9,.42*e,.5*e],{color:ko,k:.03*e,carve:!0});for(let o of[1,-1])i.blob([o*(n+.13*e),t-.3*e,.17*e],[.17*e,.27*e,.22*e],a(Oo)),i.blob([o*(n+.14*e),t-.28*e,-.22*e],[.18*e,.29*e,.21*e],a(Oo.clone().multiplyScalar(.8))),i.limb([n*.72*o,t+r*.55+.05*e,-.55*e],[n*.72*o,t+r*.55+.05*e,.5*e],.105*e,.105*e,a(Ao,.015,.01));for(let a of[-.3,.02,.32])i.limb([+-n,t+r*.55+.14*e,a*e],[+n,t+r*.55+.14*e,a*e],.018*e,.018*e,{color:jo,k:.012*e});return i}function Lo(){let e=new Jr,t=(e,t=.04,n=.012)=>({color:e,k:t,relief:No(n,9)});e.loft([0,1.42,-.34],[0,0,1],[[0,.05,-.36,.265],[.08,.06,-.42,.292],[.6,.05,-.42,.29],[.68,.03,-.36,.26]],t(ko,.02,.005)),e.blob([0,1.1,-.02],[.262,.33,.6],{color:ko,k:.02,carve:!0}),e.loft([0,0,0],[0,1,0],[[1.42,.15,-.17,.2],[1.52,.15,-.165,.2],[1.7,.112,-.115,.16],[1.78,.108,-.112,.154],[1.95,.12,-.125,.182],[2.06,.098,-.1,.19],[2.13,.066,-.064,.14],[2.17,.045,-.04,.06]],t(Oo)),e.limb([-.15,1.75,0],[.15,1.75,0],.112,.112,{color:jo,k:.01,flat:1});for(let n of[1,-1])e.limb([.1*n,1.5,.05],[.31*n,1.3,.27],.105,.085,t(Oo,.06)),e.limb([.31*n,1.3,.27],[.335*n,1.08,.18],.078,.066,t(Oo,.04)),e.limb([.33*n,1.1,.19],[.335*n,.86,.1],.048,.034,{color:Mo,k:.02}),e.limb([.335*n,.83,.08],[.35*n,.8,.23],.04,.028,{color:jo,k:.02}),e.limb([.17*n,2.09,-.01],[.245*n,1.84,.08],.058,.054,t(Oo,.05)),e.limb([.245*n,1.84,.08],[.09*n,1.72,.32],.042,.026,{color:Mo,k:.02}),e.blob([.075*n,1.715,.35],[.032,.03,.045],{color:Mo,k:.02}),e.limb([.07*n,1.71,.36],[.06*n,1.62,.98],.009,.009,{color:jo,k:.004});return e.blob([0,2.322,0],[.07,.094,.09],{color:Mo,k:.006}),e.blob([0,2.345,-.014],[.098,.105,.116],t(Oo.clone().multiplyScalar(1.12),.02,.004)),e.limb([0,2.27,-.045],[0,2.1,-.07],.108,.135,t(Oo.clone().multiplyScalar(1.12),.05,.01)),e.blob([0,2.295,.1],[.055,.084,.06],{color:Mo,k:.012,carve:!0}),e.limb([0,2.05,-.12],[0,1.6,-.36],.12,.2,{...t(Ao,.05,.02),flat:1.5}),e}function Ro(e,t=2.4){return Fo(`packed camel`,va(`camel`,e,t),e=>[Io(1.12,1.86,.27,.32),{lo:[-.72,1.1,-.72],hi:[.72,2.4,.66],cell:.034*e}],e,t)}function zo(e,t=2.4){return Fo(`packed donkey`,va(`donkey`,e,t),e=>[Io(.68,1.07,.19,.04),{lo:[-.48,.6,-.46],hi:[.48,1.4,.42],cell:.026*e}],e,t)}function Bo(e,t=2.4){return Fo(`rider`,va(`horse`,e,t),e=>[Lo(),{lo:[-.42,.72,-.72],hi:[.42,2.5,1.04],cell:.0225*e}],e,t)}var Vo=new l,Ho=class{constructor(e,t){F(this,`capacity`,void 0),F(this,`mesh`,void 0),F(this,`n`,0),this.capacity=t;let n=new le({name:`Flames`,uniforms:{uTime:e.uTime,uNoiseTex:e.uNoiseTex,uWindV:e.uWindV},vertexShader:`
uniform float uTime;
uniform vec2 uWindV;
varying vec2 vAt;
varying float vSeed;
varying float vFar;
void main() {
  vec3 c = instanceMatrix[3].xyz;
  float s = instanceMatrix[0].x;
  vSeed = fract(c.x * 0.37 + c.z * 0.71 + instanceMatrix[1].x);
  vec3 toCam = cameraPosition - c;
  vFar = length(toCam);
  vec3 side = normalize(vec3(toCam.z, 0.0, -toCam.x) + vec3(1e-5, 0.0, 0.0));
  vAt = position.xy;
  float lean = max(position.y, 0.0);
  vec3 p = c + side * position.x * s + vec3(0.0, position.y * s, 0.0);
  p.xz += uWindV * lean * lean * s * (0.35 + 0.2 * sin(uTime * 5.0 + vSeed * 40.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,fragmentShader:`
uniform float uTime;
uniform sampler2D uNoiseTex;
varying vec2 vAt;
varying float vSeed;
varying float vFar;
void main() {
  // y: 0 at the wick .. 1 at the tip of a steady flame.
  float y = vAt.y;
  vec2 q = vec2(vAt.x * 0.34 + vSeed * 7.0, y * 0.3 - uTime * 0.62 + vSeed * 3.0);
  float n = texture2D(uNoiseTex, q).r;
  float n2 = texture2D(uNoiseTex, q * vec2(2.3, 2.1) + 0.37).b;
  float sway = (n - 0.5) * 0.6 * clamp(y, 0.0, 1.2);
  float tall = 0.86 + 0.24 * sin(uTime * 9.0 + vSeed * 50.0) * n2 + (n - 0.5) * 0.5;
  float w = 0.25 * sqrt(clamp((y + 0.1) * 5.0, 0.0, 1.0)) * (1.0 - smoothstep(0.1, 1.0, y / tall));
  float body = 1.0 - smoothstep(w * 0.45, w + 0.03, abs(vAt.x + sway));
  body *= 1.0 - smoothstep(0.55, 1.05, y / tall - (n2 - 0.5) * 0.4);
  float core = body * (1.0 - smoothstep(0.0, 0.62, y)) * (1.0 - smoothstep(0.0, w * 0.8 + 0.01, abs(vAt.x + sway)));
  float halo = exp(-dot(vAt - vec2(0.0, 0.3), vAt - vec2(0.0, 0.3)) * 5.5) * 0.09;
  halo *= 1.0 - smoothstep(0.55, 0.85, length(vAt - vec2(0.0, 0.3)));
  vec3 col = mix(vec3(1.0, 0.24, 0.03), vec3(1.0, 0.66, 0.22), smoothstep(0.9, 0.1, y)) * body * 2.6 + vec3(1.0, 0.86, 0.6) * core * 3.0 + vec3(1.0, 0.45, 0.14) * halo;
  // Far off a flame is a point of light: keep it from vanishing between pixels.
  col *= 1.0 + smoothstep(40.0, 200.0, vFar) * 1.6;
  if (max(col.r, col.g) < 0.004) discard;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,transparent:!0,depthWrite:!1,blending:2,fog:!1});this.mesh=new ue(new d(1.7,1.9).translate(0,.42,0),n,Math.max(1,t)),this.mesh.instanceMatrix.setUsage(Me),this.mesh.frustumCulled=!1,this.mesh.renderOrder=31,this.mesh.count=0,this.mesh.name=`Flames`}begin(){this.n=0}add(e,t,n,r,i=0){this.n>=this.capacity||(Vo.makeScale(r,r,r).setPosition(e,t,n),Vo.elements[4]=i,this.mesh.setMatrixAt(this.n++,Vo))}end(){this.mesh.count=this.n,this.mesh.visible=this.n>0,this.mesh.instanceMatrix.needsUpdate=!0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.mesh.dispose()}};function Uo(){let e=new se(new Uint8Array([0,0,0,255]),1,1);return e.needsUpdate=!0,e.userData.shared=!0,{uTime:{value:0},uCameraPos:{value:new j},uCorridorFactor:{value:0},uQuality:{value:2},uOpenFront:{value:0},uCloseFront:{value:0},uTurbulence:{value:0},uRipple:{value:new ae(0,0,-1e3,0)},uSunDir:{value:new j(.3,.5,-.8).normalize()},uMoonDir:{value:new j(-.4,.6,.6).normalize()},uLightDir:{value:new j(.3,.5,-.8).normalize()},uLightColor:{value:new M(2.6,2.4,2.1)},uSkyZenith:{value:new M(.12,.28,.62)},uSkyHorizon:{value:new M(.62,.7,.8)},uSkyGround:{value:new M(.35,.38,.42)},uSunGlow:{value:new M(1,.8,.55)},uSunDisc:{value:new M(20,18,15)},uMoonVisibility:{value:0},uStarVisibility:{value:0},uAmbientSky:{value:new M(.45,.55,.7)},uAmbientGround:{value:new M(.35,.3,.25)},uFogColor:{value:new M(.62,.7,.8)},uFogDensity:{value:28e-5},uCloudCover:{value:.2},uStorm:{value:0},uWind:{value:new j(.6,-.8,.3)},uNoiseTex:{value:null},uGroundTex:{value:null},uRockTex:{value:null},uWaterTex:{value:null},uWindV:{value:new Oe(.2,-.3)},uFogSun:{value:new j(0,1,0)},uFogSunColor:{value:new M(0,0,0)},uFogBase:{value:0},uSunColor:{value:new M(1,.95,.85)},uCloudLit:{value:new M(1,1,1)},uHeightTex:{value:e},uHeightBounds:{value:new ae(-1,-1,2,2)},uFoamTex:{value:e}}}function Wo(e){return{uTime:e.uTime,uNoiseTex:e.uNoiseTex,uGroundTex:e.uGroundTex,uRockTex:e.uRockTex,uWindV:e.uWindV,uFogSun:e.uFogSun,uFogSunColor:e.uFogSunColor,uFogBase:e.uFogBase,uSunDir:e.uLightDir,uSunColor:e.uSunColor,uSkyColor:e.uAmbientSky,uFogColor:e.uFogColor,uFogDensity:e.uFogDensity}}var Go=e=>Number.isInteger(e)?e.toFixed(1):String(e),Ko=`
uniform float uTime;
uniform vec3 uCameraPos;
uniform float uCorridorFactor;
uniform float uQuality;
uniform float uOpenFront;
uniform float uCloseFront;
uniform float uTurbulence;
uniform vec4 uRipple;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyGround;
uniform vec3 uSunGlow;
uniform vec3 uSunDisc;
uniform float uMoonVisibility;
uniform float uStarVisibility;
uniform vec3 uAmbientSky;
uniform vec3 uAmbientGround;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uCloudCover;
uniform float uStorm;
uniform vec3 uWind;
uniform sampler2D uHeightTex;
uniform vec4 uHeightBounds;
uniform sampler2D uFoamTex;
uniform sampler2D uNoiseTex;
uniform sampler2D uWaterTex;
uniform vec3 uFogSun;
uniform vec3 uFogSunColor;
uniform float uFogBase;
uniform vec3 uCloudLit;
`,qo=`
#ifndef CROSSING_COMMON
#define CROSSING_COMMON
#ifndef PI
#define PI 3.141592653589793
#endif
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 fr = fract(p);
  vec2 u = fr * fr * (3.0 - 2.0 * fr);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm3(vec2 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s / 0.875;
}
float fbm5(vec2 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s / 0.96875;
}
/** Cheap animated caustic pattern in [0,1]. */
float caustic(vec2 p, float t) {
  vec2 q = p;
  float c = 0.0;
  for (int i = 0; i < 2; i++) {
    q += vec2(sin(q.y * 1.7 + t * 0.9), cos(q.x * 1.3 - t * 0.7)) * 0.55;
    c += abs(sin(q.x * 2.1 + q.y * 1.4 + t));
  }
  c = 1.0 - c * 0.5;
  return pow(clamp(c, 0.0, 1.0), 4.0);
}
float luminance3(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y);
  return mix(a, b, u.z);
}
float fbm3d(vec3 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * vnoise3(p); p = p * 2.07 + vec3(11.3, 7.1, 3.7); a *= 0.5; }
  return s / 0.875;
}
#endif
`,Jo=`
#ifndef CROSSING_SEA
#define CROSSING_SEA
const float PASSAGE_LENGTH = ${Go(B)};
const float PASSAGE_HALF_WIDTH = ${Go(36)};
const float CORRIDOR_BEND = ${Go(70)};
const float WALL_HEIGHT = ${Go(40)};
const float SHORE_RAMP = ${Go(wt)};
const float WATER_EDGE_S = ${Go(34)};
const float OPEN_BAND = ${Go(420)};
const float CLOSE_BAND = ${Go(520)};
const float RIDGE_PLATEAU = ${Go(26)};
const float RIDGE_FALLOFF = ${Go(104)};
const float PATH_MAX_DEPTH = ${Go(70)};
const float SEABED_SHAPE = ${Go(Ct)};
const float END_ROUND = ${Go(24)};

float smooth01(float t) { float c = clamp(t, 0.0, 1.0); return c * c * (3.0 - 2.0 * c); }
/** s = -z */
float alongS(float z) { return -z; }
float corridorCenterX(float s) {
  float t = clamp(s / PASSAGE_LENGTH, 0.0, 1.0);
  return CORRIDOR_BEND * sin(3.141592653589793 * t);
}
/** Smooth passage floor height (mirrors passageFloorY in layout.ts exactly). */
float passageFloorY(float s) {
  if (s <= 0.0 || s >= PASSAGE_LENGTH) return 0.0;
  float base = -PATH_MAX_DEPTH * pow(sin(3.141592653589793 * s / PASSAGE_LENGTH), SEABED_SHAPE);
  float d = min(s, PASSAGE_LENGTH - s);
  return base + (1.0 * sin(s * 0.011 + 1.3) + 0.6 * sin(s * 0.027)) * smoothstep(0.0, 400.0, d);
}
float seaOpen(float s) { return smooth01((uOpenFront - s) / OPEN_BAND); }
float seaClose(float s) { return smooth01((uCloseFront - (PASSAGE_LENGTH - s)) / CLOSE_BAND); }
/** Length of the slope into which an end of the parted water (sheer until then) slumps as the sea closes. */
float slumpLength(float s) {
  return 90.0 * sqrt(smoothstep(0.0, 0.5, seaClose(s < PASSAGE_LENGTH * 0.5 ? WATER_EDGE_S + 3.0 : PASSAGE_LENGTH - WATER_EDGE_S - 3.0)));
}
float shoreRamp(float s) {
  return smoothstep(WATER_EDGE_S, WATER_EDGE_S + SHORE_RAMP + slumpLength(s), min(s, PASSAGE_LENGTH - s));
}
float corridorHalfWidth(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  return PASSAGE_HALF_WIDTH * seaOpen(s) * (1.0 - seaClose(s));
}
float wallTopY(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  float c = seaClose(s);
  return WALL_HEIGHT * shoreRamp(s) * seaOpen(s) * (1.0 - c * c);
}
/** lateral = abs(x - corridorCenterX(s)) */
float ridgeHeight(float s, float lateral) {
  float top = wallTopY(s);
  if (top <= 0.0) return 0.0;
  float d = lateral - corridorHalfWidth(s);
  return top * (1.0 - smoothstep(RIDGE_PLATEAU, RIDGE_PLATEAU + RIDGE_FALLOFF, d));
}
/**
 * What makes the parted water look like a mountain instead of a built wall: a crest
 * that rises and falls, and bays and spurs along the face. Drawn detail only (the CPU
 * uses the smooth shape); requires GLSL_COMMON.
 */
float crestShape(float s, float side) {
  float m = vnoise(vec2(s * 0.0125 + side * 23.0, uTime * 0.02)) * 0.62 + vnoise(vec2(s * 0.037 - side * 11.0, uTime * 0.05)) * 0.38;
  return 0.8 + 0.46 * m;
}
/** Metres from the even edge of the passage to where the face stands (0..9) and its crest has rolled back (4 more). */
const float CREST_ROLL = 4.0;
float wallBay(float s, float side) {
  float n = vnoise(vec2(s * 0.019 + side * 17.0, uTime * 0.025)) * 0.6 + vnoise(vec2(s * 0.055 - side * 9.0, uTime * 0.06)) * 0.4;
  float ends = smoothstep(WATER_EDGE_S, WATER_EDGE_S + 40.0, min(s, PASSAGE_LENGTH - s));
  return (9.0 * smoothstep(0.18, 0.85, n) + CREST_ROLL) * ends * seaOpen(s) * (1.0 - seaClose(s));
}
/** While the sea closes the crest leads the face: 0 = above it .. 1 = it has met the other side. */
float crestLead(float s) {
  float c = seaClose(s);
  return mix(c, smooth01(c * 1.7), smoothstep(WATER_EDGE_S, WATER_EDGE_S + 70.0, min(s, PASSAGE_LENGTH - s)));
}
/** Distance of the crest from the centre-line; the sea behind reaches this far. */
float crestHalfWidth(float s) {
  float lead = crestLead(s);
  return PASSAGE_HALF_WIDTH * seaOpen(s) * (1.0 - lead) - 5.0 * lead;
}
/** 0 at the two ends of the parted water, 1 from 70 m inside. */
float awayFromEnds(float s) {
  return smoothstep(WATER_EDGE_S + SHORE_RAMP, WATER_EDGE_S + SHORE_RAMP + 70.0, min(s, PASSAGE_LENGTH - s));
}
/** While closing, the crest heaves up, uneven, before it falls. */
float crestHeave(float s, float side) {
  return WALL_HEIGHT * (0.16 + 0.22 * vnoise(vec2(s * 0.022 + side * 5.0, uTime * 0.4))) * sin(3.14159 * clamp(seaClose(s) * 1.3, 0.0, 1.0)) * shoreRamp(s) * seaOpen(s) * awayFromEnds(s);
}
/** Height of the heaped water as drawn: an uneven crest, and spurs and hollows down its back. */
float heapHeight(float s, float side, float lat) {
  // The foot of the slope wanders in and out instead of running in a straight line.
  lat += vnoise(vec2(s * 0.011 + side * 23.0, 4.0)) * 46.0 * smoothstep(12.0, 60.0, lat - corridorHalfWidth(s));
  float rh = ridgeHeight(s, lat);
  if (rh <= 0.02) return 0.0;
  float top = wallTopY(s);
  float k = rh / max(top, 1.0);
  vec2 p = vec2(corridorCenterX(s) + side * lat, -s);
  float spur = vnoise(vec2(p.y * 0.021 + side * 7.0, lat * 0.012 - uTime * 0.04)) * 0.6 + vnoise(p * 0.05 + vec2(-side * uTime * 0.35, 0.0)) * 0.4;
  rh *= mix(1.0, crestShape(s, side), smoothstep(0.0, 0.25, k));
  rh += (spur - 0.5) * 13.0 * k * (1.0 - k * 0.55) * smoothstep(14.0, 40.0, lat - corridorHalfWidth(s)) * min(top / 20.0, 1.0);
  rh += (vnoise3(vec3(p * 0.11, uTime * 0.4)) - 0.5) * 2.2 * k;
  return max(rh, 0.0);
}
/**
 * Terrain height from the baked height map (see heightTexture.ts).
 * Outside the baked area the edge texels are reused (clamped), which keeps
 * coastlines continuous towards the horizon.
 */
float terrainHeightTex(vec2 xz) {
  vec2 uv = (xz - uHeightBounds.xy) / uHeightBounds.zw;
  return texture2D(uHeightTex, clamp(uv, vec2(0.0), vec2(1.0))).r;
}
#endif
`,Yo=`
#ifndef CROSSING_SKY
#define CROSSING_SKY
vec3 skyColor(vec3 dir, float detail) {
  dir = normalize(dir);
  float up = max(dir.y, 0.0);
  float toZenith = 1.0 - exp(-up * 3.1);
  vec3 col = mix(uSkyHorizon, uSkyZenith, toZenith);
  vec3 sun = normalize(uSunDir);
  float sd = max(dot(dir, sun), 0.0);
  float low = 1.0 - smoothstep(0.0, 0.5, abs(sun.y));
  float side = max(dot(normalize(dir.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
  col += uSunGlow * smoothstep(-0.25, 0.0, sun.y) * (pow(sd, 3.0) * 0.24 * (0.3 + low) * (1.0 - toZenith * 0.7) + pow(sd, 16.0) * 0.26 + pow(sd, 180.0) * 0.7 + low * side * side * exp(-up * 6.5) * 0.3);
  if (detail > 0.5 && up > 0.0) {
    vec2 p = dir.xz / (up + 0.13) * 2.3;
    vec2 drift = vec2(0.0011, 0.0006) * uTime;
    vec2 w = texture2D(uNoiseTex, p * 0.038 + drift * 0.4).rg - 0.5;
    vec2 q = p * 0.085 + w * 0.13 + drift;
    float n = texture2D(uNoiseTex, q).r * 0.6 + texture2D(uNoiseTex, q * 2.6 + 0.31).g * 0.26 + 0.08;
    float edge = mix(0.585, 0.3, smoothstep(0.1, 0.95, uCloudCover));
    float dens = smoothstep(edge, edge + 0.22, n) * smoothstep(0.0, 0.13, up);
    col = mix(col, mix(uCloudLit, uSkyHorizon, 0.35 + 0.5 * uStorm), dens * 0.75);
    vec3 moon = normalize(uMoonDir);
    float md = max(dot(dir, moon), 0.0);
    col += vec3(0.32, 0.4, 0.58) * uMoonVisibility * (pow(md, 24.0) * 0.08 + pow(md, 420.0) * 0.6);
  }
  col = mix(col, uFogColor, 0.62 * exp(-up * 8.5));
  return mix(col, uSkyGround, smoothstep(0.0, -0.12, dir.y));
}
#endif
`,Xo=`
#ifndef CROSSING_FOG
#define CROSSING_FOG
/** rgb: colour of the haze toward this point, a: how much of it covers the point. */
vec4 hazeAt(vec3 worldPos) {
  vec3 ray = worldPos - uCameraPos;
  float fd = length(ray);
  vec3 dir = ray / max(fd, 1e-3);
  const float FALL = 0.0052;
  float k = ray.y * FALL;
  float thin = abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0;
  float start = exp(-max(uCameraPos.y - uFogBase, 0.0) * FALL);
  float amount = 1.0 - exp(-uFogDensity * fd * start * thin);
  float toSun = max(dot(dir, uFogSun), 0.0);
  return vec4(uFogColor + uFogSunColor * (pow(toSun, 6.0) * 0.55 + pow(toSun, 2.0) * 0.12), amount);
}
vec3 applyFog(vec3 col, vec3 worldPos) {
  vec4 f = hazeAt(worldPos);
  return mix(col, f.rgb, f.a);
}
#endif
`,Zo=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`,Qo=`
#ifndef CROSSING_WALL_SHADOW_FN
#define CROSSING_WALL_SHADOW_FN
float wallShadow(vec3 p, vec3 L) {
  float s = -p.z;
  if (s <= 0.0 || s >= PASSAGE_LENGTH) return 1.0;
  float top = wallTopY(s);
  if (top <= 0.05) return 1.0;
  float hw = corridorHalfWidth(s);
  float lat = p.x - corridorCenterX(s);
  if (abs(lat) > hw + 1.0) return 1.0;
  if (L.y <= 0.0) return 0.0;
  float side = L.x >= 0.0 ? 1.0 : -1.0;
  float dx = max(side * hw - lat, 0.0);
  float t = dx / max(abs(L.x), 1e-3);
  float hAtWall = p.y + t * L.y;
  return smoothstep(top - 2.0, top + 2.0, hAtWall);
}
float corridorDepthFactor(vec3 p) {
  float s = -p.z;
  if (s <= 0.0 || s >= PASSAGE_LENGTH) return 0.0;
  float top = wallTopY(s);
  if (top <= 0.05) return 0.0;
  float hw = corridorHalfWidth(s);
  float lat = abs(p.x - corridorCenterX(s));
  if (lat > hw + 1.0) return 0.0;
  float h = max(top - p.y, 0.0);
  // The mouths of the passage still lie open to the sky.
  float within = smoothstep(4.0, 75.0, min(s, PASSAGE_LENGTH - s));
  return clamp(h / (h + hw * 1.2 + 1.0), 0.0, 1.0) * within;
}
float corridorAO(vec3 p) {
  return 1.0 - 0.38 * corridorDepthFactor(p);
}
vec3 corridorBounce(vec3 p) {
  float k = corridorDepthFactor(p);
  if (k <= 0.0) return vec3(0.0);
  float s = -p.z;
  float hw = corridorHalfWidth(s);
  float lat = abs(p.x - corridorCenterX(s));
  float nearWall = smoothstep(hw - 8.0, hw, lat);
  vec3 tint = vec3(0.06, 0.15, 0.17) * (0.22 + 0.78 * nearWall);
  return tint * k * (0.05 + luminance3(uLightColor) * 0.05 + luminance3(uAmbientSky) * 0.22);
}
/** Warm light reflected down into the passage from sunlit crests and sand (keeps the path readable). */
vec3 corridorFill(vec3 p) {
  float k = corridorDepthFactor(p);
  if (k <= 0.0) return vec3(0.0);
  float day = clamp(luminance3(uLightColor) * 0.35 + luminance3(uAmbientSky) * 0.4, 0.0, 1.5);
  return vec3(0.34, 0.27, 0.19) * k * day * 0.62;
}
#endif
`,$o=Ko.replace(/uniform \w+ uFog(Sun|SunColor|Base);\n/g,``);function es(e){let t=new Set;return e.replace(/^[ \t]*uniform\s+\w+\s+(\w+)\s*;[ \t]*$/gm,(e,n)=>t.has(n)?``:(t.add(n),e))}var ts=`getDirectionalLightInfo( directionalLight, directLight );`;function ns(e,t,n){let r=n.passageLighting!==!1,i=e.onBeforeCompile.bind(e);return e.onBeforeCompile=(e,a)=>{i(e,a),Object.assign(e.uniforms,t,n.uniforms??{}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nvarying vec3 vCrossWorldPos;\n${$o}\n${n.vertexPars??``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\n${n.vertexTransform??``}`).replace(`#include <project_vertex>`,`#include <project_vertex>
        {
          vec4 crossWP = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          crossWP = instanceMatrix * crossWP;
          #endif
          vCrossWorldPos = (modelMatrix * crossWP).xyz;
        }`);let o=e.fragmentShader.replace(`#include <common>`,`#include <common>
      varying vec3 vCrossWorldPos;
      ${$o}
      ${qo}
      ${Jo}
      ${Qo}
      ${n.fragmentPars??``}`);if(n.colorFragment&&(o=o.replace(`#include <color_fragment>`,`#include <color_fragment>\n${n.colorFragment}`)),n.roughnessFragment&&(o=o.replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>\n${n.roughnessFragment}`)),n.normalFragment&&(o=o.replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
         {
           vec3 crossWorldNormalOffset = vec3(0.0);
           ${n.normalFragment}
           normal = normalize(normal + (viewMatrix * vec4(crossWorldNormalOffset, 0.0)).xyz);
         }`)),n.emissiveFragment&&(o=o.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>\n${n.emissiveFragment}`)),r){let e=ce.lights_fragment_begin.replace(ts,`${ts}\n directLight.color *= crossingWallShadow;`);o=o.replace(`#include <lights_fragment_begin>`,`float crossingWallShadow = wallShadow(vCrossWorldPos, normalize(uLightDir));
           ${e}`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
           reflectedLight.indirectDiffuse *= corridorAO(vCrossWorldPos);
           reflectedLight.indirectDiffuse += corridorBounce(vCrossWorldPos) * diffuseColor.rgb;
           reflectedLight.indirectDiffuse += corridorFill(vCrossWorldPos) * diffuseColor.rgb;`)}e.fragmentShader=es(o),e.vertexShader=es(e.vertexShader)},e.customProgramCacheKey=()=>`crossing:${n.key}`,e.needsUpdate=!0,e}function rs(e){let{left:t,right:n,near:r,far:i}=e.camera,a=(n-t)/e.mapSize.x;e.bias=-(.01+a*.12)/(i-r),e.normalBias=a*.35}var is=new WeakMap;function as(e){let{material:t}=e;if(Array.isArray(t)||t.side!==2||e.customDepthMaterial)return;let n=is.get(t);if(!n){let e=new Ne({polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:4});t.addEventListener(`dispose`,()=>e.dispose()),is.set(t,e),n=e}e.customDepthMaterial=n}var os={wheel:.48,floor:.66,horses:[.44,2.35]},ss=6966062,cs=3811609,ls=9071432,us=4929574;function ds(e,t){e.deleteAttribute(`uv`);let n=e.getAttribute(`position`).count,r=new M(t),i=new Float32Array(n*3);for(let e=0;e<n;e++)i.set([r.r,r.g,r.b],e*3);return e.setAttribute(`color`,new k(i,3)),e}function fs(e,t,n,r,i=n){let a=new j(...e),o=new j(...t),s=o.clone().sub(a),c=new me(i,n,s.length(),6,1);return c.applyQuaternion(new T().setFromUnitVectors(new j(0,1,0),s.clone().normalize())),c.translate((a.x+o.x)/2,(a.y+o.y)/2,(a.z+o.z)/2),ds(c,r)}function ps(e){let t=Te(e);if(!t)throw Error(`cart geometry merge failed`);for(let t of e)t.dispose();return t}function ms(){let e=os.floor,t=[];t.push(ds(new Ce(1,.06,.62).translate(0,e,.1),ss)),t.push(ds(new me(.5,.5,.06,18,1,!1,-Math.PI/2,Math.PI).scale(1,1,.7).translate(0,e,.4),ss)),t.push(ds(new me(.5,.48,.66,20,3,!0,-Math.PI/2,Math.PI).scale(1,1,.7).translate(0,e+.35,.4),ls)),t.push(ds(new we(.5,.022,6,20,Math.PI).rotateX(Math.PI/2).scale(1,1,.7).translate(0,e+.7,.4),cs));for(let n of[-.5,.5])t.push(fs([n,e+.7,.4],[n,e+.62,-.2],.02,cs),fs([n,e+.62,-.2],[n,e,-.2],.02,cs)),t.push(fs([n*.2,1.62,.62],[n*.7,1.42,3.05],.008,us));return t.push(fs([-.86,os.wheel,0],[.86,os.wheel,0],.035,cs)),t.push(fs([0,e-.05,.2],[0,.78,1.5],.04,ss),fs([0,.78,1.5],[0,1.36,2.85],.034,ss,.026)),t.push(fs([-.72,1.5,2.8],[.72,1.5,2.8],.03,ss),fs([0,1.34,2.82],[0,1.52,2.8],.028,cs)),ps(t)}function hs(){let e=os.wheel,t=[ds(new we(e-.03,.03,6,26).rotateY(Math.PI/2),cs),ds(new me(.07,.07,.2,10).rotateZ(Math.PI/2),ss)];for(let n=0;n<6;n++){let r=n/6*Math.PI*2;t.push(fs([0,0,0],[0,Math.cos(r)*(e-.03),Math.sin(r)*(e-.03)],.022,ss,.016))}return ps(t)}var gs=class{constructor(e,t,n){F(this,`capacity`,void 0),F(this,`object`,new b),F(this,`meshes`,void 0),F(this,`bodies`,void 0),F(this,`wheels`,void 0),F(this,`material`,void 0),F(this,`n`,0),F(this,`m`,new l),F(this,`w`,new l),F(this,`q`,new T),F(this,`e`,new te),F(this,`at`,new j),F(this,`one`,new j),this.capacity=t,this.object.name=`Carts`,this.material=ns(new S({vertexColors:!0,roughness:.85,side:2,name:`Carts`}),e,{key:`carts`}),this.bodies=new ue(ms(),this.material,t),this.wheels=new ue(hs(),this.material,t*2),this.meshes=[this.bodies,this.wheels];for(let e of this.meshes)e.frustumCulled=!1,e.castShadow=n,as(e),e.instanceMatrix.setUsage(Me),e.boundingSphere=new O(new j,1e5),e.count=0,this.object.add(e)}begin(){this.n=0}add(e,t,n,r,i,a){if(!(this.n>=this.capacity)){this.m.compose(this.at.set(e,t,n),this.q.setFromEuler(this.e.set(-i,r,0,`YXZ`)),this.one.setScalar(1)),this.bodies.setMatrixAt(this.n,this.m);for(let e of[0,1])this.w.makeRotationX(a/os.wheel).setPosition(e?.72:-.72,os.wheel,0),this.wheels.setMatrixAt(this.n*2+e,this.w.premultiply(this.m));this.n++}}end(){this.bodies.count=this.n,this.wheels.count=this.n*2;for(let e of this.meshes)e.visible=this.n>0,e.instanceMatrix.needsUpdate=!0}dispose(){for(let e of this.meshes)e.geometry.dispose(),e.dispose();this.material.dispose()}},_s=class{constructor(e){F(this,`points`,void 0),F(this,`cumulative`,void 0),F(this,`length`,void 0);let t=[];for(let n of e){let e=t[t.length-1];(!e||Math.hypot(e.x-n.x,e.z-n.z)>.001)&&t.push({x:n.x,z:n.z})}this.points=t,this.cumulative=new Float64Array(t.length);for(let e=1;e<t.length;e++)this.cumulative[e]=this.cumulative[e-1]+Math.hypot(t[e].x-t[e-1].x,t[e].z-t[e-1].z);this.length=this.cumulative[t.length-1]}segment(e){let t=0,n=this.points.length-2;for(;t<n;){let r=t+n+1>>1;this.cumulative[r]<=e?t=r:n=r-1}return t}sample(e,t){let n=Math.min(Math.max(e,0),this.length),r=this.segment(n),i=this.points[r],a=this.points[r+1]??i,o=this.cumulative[r+1]-this.cumulative[r]||1,s=(n-this.cumulative[r])/o;t.x=i.x+(a.x-i.x)*s,t.z=i.z+(a.z-i.z)*s;let c=Math.hypot(a.x-i.x,a.z-i.z)||1;return t.tx=(a.x-i.x)/c,t.tz=(a.z-i.z)/c,t}project(e,t){let n=1/0,r=0;for(let i=0;i<this.points.length-1;i++){let a=this.points[i],o=this.points[i+1],s=o.x-a.x,c=o.z-a.z,l=s*s+c*c||1,u=Math.min(1,Math.max(0,((e-a.x)*s+(t-a.z)*c)/l)),d=a.x+s*u,f=a.z+c*u,p=(e-d)**2+(t-f)**2;p<n&&(n=p,r=this.cumulative[i]+Math.sqrt(l)*u)}return r}},vs=3.4,ys=Math.PI*2,bs=(e,t)=>(.5+e*t)%1,xs=class{constructor(e,t,n,r,i,a,o,s){F(this,`cast`,void 0),F(this,`horse`,void 0),F(this,`group`,new b),F(this,`route`,void 0),F(this,`meshes`,void 0),F(this,`agents`,[]),F(this,`spec`,{mode:`hidden`}),F(this,`tmp`,{x:0,z:0,tx:0,tz:0}),F(this,`company`,void 0),F(this,`drivers`,null),F(this,`carts`,null),F(this,`flames`,void 0),F(this,`night`,!1),F(this,`coverTest`,null),this.cast=e,this.horse=r;let{shared:c,quality:l}=e;this.route=new _s(t);let u=Wo(c),d=l.level===`high`?[16,46,130]:l.level===`medium`?[11,34,95]:[8,26,70],f={uniforms:u,materials:e.materials,distances:d,shadows:l.shadows,prints:e.prints};this.company=new xa({...f,models:n,capacity:a+40,ground:e.ground}),this.group.add(this.company.object);let p=R(o),m=i.reduce((e,t)=>e+t.weight,0),h=0;for(let e of i){let t=Math.max(1,Math.round(a*e.weight/m)),n=0,r=0;for(let i=0;i<t;i++){e.flock&&i%e.flock!==0||(h++,n=bs(h,.7548776662),r=bs(h,.569840291)*2-1);let t=+!!e.flock,a=ma(p(),e.scale[0]+p()*(e.scale[1]-e.scale[0]));this.agents.push({kind:e,w:a,tint:new M().setHex(e.tints[Math.floor(p()*e.tints.length)]).multiplyScalar(.84+p()*.3),rank:Re(n+t*(p()-.5)*.02,0,.9999),lateral:Re(r*(t?.85:1)+(p()-.5)*(t?.24:.08),-1,1),u:0,speedK:t?1:.92+p()*.16,vis:0,visTarget:0,scatterX:0,scatterZ:0,scatterYaw:p()*ys,y:-1e3,moving:0,covered:!1,wait:0,joining:!1,fresh:!0,rolled:p()*3,team:e.model===`cart`?[ma(p(),1),ma(p(),.98)]:null})}}let g=this.agents.filter(e=>e.team).length;g&&(this.carts=new gs(c,g,l.shadows),this.drivers=new xa({...f,models:[n[G.man]],capacity:g,ground:(t,n)=>e.ground(t,n)+os.floor}),this.group.add(this.carts.object,this.drivers.object)),this.flames=new Ho(u,Math.max(1,this.agents.filter(e=>e.kind.night!==void 0).length)),this.group.add(this.flames.mesh),this.meshes=[...this.company.meshes,...this.carts?.meshes??[],...this.drivers?.meshes??[]];for(let e of this.meshes)e.userData.hotspot=s}prepareScatter(e,t,n,r,i){let a=R(i),o=[],s=null;this.agents.forEach((i,c)=>{let l=!!i.kind.flock||typeof i.kind.model==`number`&&i.kind.model>G.soldier,u=!l&&n.length&&a()<.42?n[Math.floor(a()*n.length)]:null;i.kind.flock&&c%i.kind.flock===0&&(s=null);for(let n=0;n<40;n++){let n=a()*ys,c=u??(i.kind.flock&&s?s:e),d=u?2.5+a()*5.5:i.kind.flock&&s?1+a()*6.5:Math.sqrt(a())*t,f=c.x+Math.cos(n)*d,p=c.z+Math.sin(n)*d,m=l?1.3:.75;if(r(f,p)&&!o.some(e=>Math.hypot(e.x-f,e.z-p)<m)){i.scatterX=f,i.scatterZ=p,u&&(i.scatterYaw=Math.atan2(u.x-f,u.z-p)+(a()-.5)*.5),o.push({x:f,z:p}),i.kind.flock&&!s&&(s={x:f,z:p});break}}})}targetU(e,t){return t.mode===`flow`||t.mode===`idle`?t.tail+e.rank*(t.head-t.tail):e.u}applyFormation(e,t){let n=this.spec.mode;this.spec=e;for(let r of this.agents)r.covered=!1,r.wait=0,r.joining=!1,e.mode===`hidden`?(r.visTarget=0,t&&(r.vis=0)):(r.visTarget=1,t?(r.vis=1,r.u=this.targetU(r,e),r.w.gait=+(e.mode===`flow`),r.moving=r.w.gait,this.place(r)):r.vis<.05?(r.u=this.targetU(r,e),this.place(r)):n===`scatter`&&e.mode===`flow`&&(r.u=Re(this.route.project(r.w.x,r.w.z),e.tail,e.head),r.wait=r.rank*9,r.joining=!0))}place(e){let{spec:t,tmp:n}=this;if(e.fresh=!0,t.mode===`scatter`)e.w.x=e.scatterX,e.w.z=e.scatterZ;else if(t.mode!==`hidden`){this.route.sample(e.u,n);let r=e.lateral*t.width(e.u)*.5;e.w.x=n.x-n.tz*r,e.w.z=n.z+n.tx*r}e.y=this.cast.ground(e.w.x,e.w.z)}setNight(e){this.night=e}focus(e){let t=0,n=0,r=0,i=0;for(let e of this.agents)e.vis<.3||(t+=e.w.x,n+=e.y,r+=e.w.z,i++);return i===0?e:e.set(t/i,n/i+1,r/i)}get visibleFraction(){let e=0;for(let t of this.agents)e+=t.vis;return this.agents.length?e/this.agents.length:0}get movingFraction(){let e=0;for(let t of this.agents)e+=t.moving*t.vis;return this.agents.length?e/this.agents.length:0}sampleMoving(e){let t=Math.max(1,Math.floor(this.agents.length/e.length)),n=0;for(let r=0;r<this.agents.length&&n<e.length;r+=t){let t=this.agents[r];t.vis>.5&&t.moving>.3&&e[n++].set(t.w.x,t.y,t.w.z)}return n}update(e,t,n){let r=this.spec,i=this.tmp;this.company.begin(n,t),this.drivers?.begin(n,t),this.carts?.begin(),this.flames.begin();for(let t of this.agents){if(t.vis+=(t.visTarget-t.vis)*Ge(t.visTarget>t.vis?2.5:4,e),t.vis<.004&&t.visTarget===0){t.vis=0;continue}let n,a,o;if(t.wait>0){t.wait-=e,this.step(t,t.w.x,t.w.z,t.w.yaw,e),this.draw(t);continue}let s=t.speedK*(t.kind.pace??1);if(r.mode===`scatter`)n=t.scatterX,a=t.scatterZ,o=t.scatterYaw;else{if(r.mode===`flow`){if(t.u<r.tail-5||t.u>r.head+5){let n=Re(t.u,r.tail,r.head)-t.u;t.u+=Math.sign(n)*Math.min(Math.abs(n),vs*s*e)}else t.u+=r.speed*s*e,t.u>r.head&&(t.u-=r.head-r.tail,t.vis=0,t.fresh=!0)}else if(r.mode===`idle`){let n=this.targetU(t,r)-t.u;Math.abs(n)>.05&&(t.u+=Math.sign(n)*Math.min(Math.abs(n),vs*s*e))}this.route.sample(t.u,i);let c=t.lateral*(r.mode===`hidden`?0:r.width(t.u))*.5;n=i.x-i.tz*c,a=i.z+i.tx*c,o=Math.atan2(i.tx,i.tz),r.mode===`idle`&&r.face&&(o=Math.atan2(r.face.x-n,r.face.z-a)+Math.sin(t.w.seed*40)*.5)}if(t.joining){let[r,i]=[n-t.w.x,a-t.w.z],o=Math.hypot(r,i),c=2.3*s*e;o<=c*1.5?t.joining=!1:(n=t.w.x+r/o*c,a=t.w.z+i/o*c)}this.step(t,n,a,o,e),this.coverTest&&!t.covered&&t.vis>.1&&this.coverTest(n,a)&&(t.covered=!0,t.visTarget=0),this.draw(t)}this.company.end(),this.drivers?.end(),this.carts?.end(),this.flames.end()}step(e,t,n,r,i){let{w:a}=e,o=e.fresh||Math.hypot(t-a.x,n-a.z)>6;e.fresh=!1;let s=o?0:t-a.x,c=o?0:n-a.z,l=Math.hypot(s,c),u=i>0?l/i:0,d=u>.15;o?a.yaw=r:a.yaw+=Ke((d?Math.atan2(s,c):r)-a.yaw)*Ge(d?4:2,i),a.x=t,a.z=n;let{model:f}=e.kind,p=f===`cart`?1.4:this.company.strideOf(f);if(d&&(a.stride+=(Math.min(p*1.75,p*(.5+.42*(u/a.scale/p)**.8))-a.stride)*Ge(3,i)),o||(ga(a,l,i),e.rolled+=l),e.moving+=(+!!d-e.moving)*Ge(4,i),a.fade=Re(e.vis*1.05,0,1),e.team){let[t,n]=os.horses,r=Math.sin(a.yaw),s=Math.cos(a.yaw);e.team.forEach((e,c)=>{let d=c?t:-t;e.x=a.x+r*n+s*d,e.z=a.z+s*n-r*d,e.yaw=a.yaw,e.fade=a.fade,e.stride=Math.min(2.7,1.5*(.5+.42*(u/1.5)**.8)),o||ga(e,l,i)})}}draw(e){let{w:t,kind:n}=e;if(n.model===`cart`&&e.team){if(e.y=this.cast.ground(t.x,t.z),t.fade<.4)return;let n=this.cast.ground(t.x+Math.sin(t.yaw)*2.6,t.z+Math.cos(t.yaw)*2.6);this.carts?.add(t.x,e.y,t.z,t.yaw,Math.atan2(n-e.y,2.6),e.rolled);let r=t.gait;t.gait=0;let i={x:t.x,z:t.z};t.x+=Math.sin(t.yaw)*.22,t.z+=Math.cos(t.yaw)*.22,this.drivers?.add(0,t,e.tint),Object.assign(t,i,{gait:r});for(let t of e.team)this.company.add(this.horse,t,e.tint);return}let r=this.night&&n.night!==void 0;if(e.y=this.company.add(r?n.night:n.model,t,e.tint),r&&t.fade>.5){let[n,r,i]=ca,a=t.scale,o=Math.sin(t.yaw),s=Math.cos(t.yaw);this.flames.add(t.x+(s*n+o*i)*a,e.y+r*a,t.z+(s*i-o*n)*a,.34,t.seed)}}dispose(){this.company.dispose(),this.drivers?.dispose(),this.carts?.dispose(),this.flames.dispose(),this.group.removeFromParent()}},Ss=[0xffffff,0xe6d8c6,0xcdb79c,0xf2e8da],Cs=class{constructor(e){F(this,`object`,new b),F(this,`t`,void 0),F(this,`_formation`,`hidden`),F(this,`specs`,void 0),this.object.name=`Crowd`;let{quality:t}=e,n=t.level===`high`?1.35:t.level===`medium`?1.7:2.3,r=G.soldier,i=[...e.people.slice(0,r),Ro(n),zo(n),va(`sheep`,n,2.8),va(`goat`,n,2.8)];this.t=new xs(e,Ht(20),i,0,[{model:G.man,weight:.24,tints:Xi,scale:[.95,1.05]},{model:G.man,night:G.torch,weight:.06,tints:Xi,scale:[.95,1.05]},{model:G.woman,weight:.26,tints:Xi,scale:[.91,.98]},{model:G.bearer,weight:.1,tints:Xi,scale:[.95,1.05]},{model:G.jar,weight:.04,tints:Xi,scale:[.91,.98]},{model:G.man,weight:.05,tints:Xi,scale:[.58,.75]},{model:G.woman,weight:.05,tints:Xi,scale:[.56,.74]},{model:r,weight:.04,tints:Ss,scale:[.95,1.05],flock:3},{model:r+1,weight:.05,tints:Ss,scale:[.95,1.08],flock:2},{model:r+2,weight:.07,tints:Ss,scale:[.9,1.05],flock:9},{model:r+3,weight:.04,tints:Ss,scale:[.9,1.05],flock:7}],t.crowdCount,7001,`israelites`),this.object.add(this.t.group);let a=e.getSeaState;a&&(this.t.coverTest=(e,t)=>U(e,t)<-.45&&!bn(e,t,a(),0));let o=this.t.route,s=o.project(0,0),c=o.project(V.northShore.x,V.northShore.z),l=o.length,u=un();this.t.prepareScatter(V.camp,109.25,cn,(e,t)=>u.every(n=>Math.hypot(n.x-e,n.z-t)>n.radius+.8)&&cn.every(n=>Math.hypot(n.x-e,n.z-t)>2.2),7002),this.specs={camp:{mode:`scatter`},departing:{mode:`flow`,tail:8,head:s-25,width:()=>11,speed:1.35},shore:{mode:`idle`,tail:s-170,head:s-30,width:e=>30+84*P(s-170,s-34,e),face:{x:0,z:-400}},entering:{mode:`flow`,tail:s-120,head:s+480,width:e=>e<s?46:58,speed:1.55},crossing:{mode:`flow`,tail:s+1240,head:s+1860,width:()=>58,speed:1.7},leaving:{mode:`flow`,tail:c-420,head:c+90,width:e=>e<c-10?58:70,speed:1.7},farShore:{mode:`idle`,tail:c+6,head:l,width:e=>70+40*P(c,l,e),face:{x:0,z:-1800}}}}get formation(){return this._formation}get pickables(){return this.t.meshes}get movingFraction(){return this.t.movingFraction}setFormation(e,t=!1){this._formation=e,this.t.applyFormation(e===`hidden`?{mode:`hidden`}:this.specs[e],t)}getFocus(e){return this.t.focus(e)}setNight(e){this.t.setNight(e>.45)}update(e){this.t.update(e.dt,e.time,e.camera)}dispose(){this.t.dispose(),this.object.removeFromParent()}};function ws(){return{uPxScale:{value:800},uMaxPx:{value:160},uViewport:{value:new Oe(1280,800)},uIntensity:{value:1},uWindowS:{value:0},uCalm:{value:0}}}var Ts=`
uniform float uPxScale;
uniform float uMaxPx;
uniform vec2 uViewport;
uniform float uIntensity;
uniform float uWindowS;
uniform float uCalm;
`;function Es(e,t,n){let r=n.shape??`mist`,i=r===`mist`?`
        // Irregular wisp: rotated, noise-eroded, thinning as it ages. Never a clean circle.
        float ang = vSeed * 6.2831 + vAge * (vSeed - 0.5) * 2.0;
        mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
        vec2 q = rot * c;
        q.x *= 0.75 + 0.5 * fract(vSeed * 7.3);
        float r = length(q);
        vec2 drift = vec2(vSeed * 17.1, vSeed * 9.7) + vAge * vec2(0.6, -0.9);
        float n = vnoise(q * 1.7 + drift) * 0.55 + vnoise(q * 3.9 - drift * 1.3) * 0.3 + vnoise(q * 8.3 + drift * 2.1) * 0.15;
        float edge = 1.0 - smoothstep(0.35, 1.0, r);
        float thresh = mix(0.42, 0.72, vAge);
        float a = smoothstep(thresh, thresh + 0.28, n * (0.55 + 0.45 * edge) + edge * 0.25) * edge;
        a *= 0.65 + 0.35 * vnoise(q * 14.0 + drift * 3.0);
      `:r===`drop`?`
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float a = pow(1.0 - r2, 1.5);
      `:`
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float a = smoothstep(1.0, 0.3, r2);
      `;return new le({name:n.name,uniforms:{...e,...t,...n.extraUniforms??{}},vertexShader:`
      ${Ko}
      ${qo}
      ${Jo}
      ${Qo}
      ${Ts}
      attribute vec4 aSeed;
      varying float vAlpha;
      varying vec3 vColor;
      varying float vSeed;
      varying float vAge;
      varying vec3 vWorld;
      ${n.vertexPars??``}
      void main() {
        vec3 pos = vec3(0.0);
        float sizeM = 1.0;
        float alpha = 0.0;
        float ageOut = 0.5;
        vec3 color = vec3(1.0);
        ${n.vertexBody}
        vec4 mv = viewMatrix * vec4(pos, 1.0);
        float dist = max(-mv.z, 0.1);
        float px = sizeM * uPxScale / dist;
        // Fade particles that would be sub-pixel or huge (fill-rate).
        alpha *= smoothstep(0.6, 2.0, px) * (1.0 - smoothstep(uMaxPx * 0.75, uMaxPx * 1.6, px) * 0.6);
        // Fade mist that is right in front of the camera (avoids smearing the lens).
        alpha *= smoothstep(1.5, 8.0, dist);
        gl_PointSize = clamp(px, 0.0, uMaxPx);
        vAlpha = alpha * uIntensity;
        vColor = color;
        vSeed = aSeed.w;
        vAge = clamp(ageOut, 0.0, 1.0);
        vWorld = pos;
        gl_Position = projectionMatrix * mv;
        if (vAlpha < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }
    `,fragmentShader:`
      ${Ko}
      ${qo}
      ${Xo}
      varying float vAlpha;
      varying vec3 vColor;
      varying float vSeed;
      varying float vAge;
      varying vec3 vWorld;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        ${i}
        float alpha = vAlpha * a;
        if (alpha < 0.003) discard;
        vec3 col = applyFog(vColor, vWorld);
        // Tone and encode the plain colour first, and thin it out afterwards.
        gl_FragColor = vec4(col, 1.0);
        ${Zo}
        gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
      }
    `,transparent:!0,depthWrite:!1,depthTest:!0,premultipliedAlpha:!0,blending:n.blending??1})}function Ds(e,t){let n=new fe;return n.setAttribute(`position`,new k(new Float32Array(e*3),3)),n.setAttribute(`aSeed`,new k(Os(e,t),4)),n.boundingSphere=new O(new j,1e6),n}function Os(e,t){let n=t>>>0||1,r=new Float32Array(e*4);for(let t=0;t<e*4;t++)n^=n<<13,n^=n>>>17,n^=n<<5,r[t]=(n>>>0)/4294967296;return r}function ks(e,t,n){return new le({name:n.name,uniforms:{...e,...t,...n.extraUniforms??{}},vertexShader:`
      ${Ko}
      ${qo}
      ${Jo}
      ${Qo}
      ${Ts}
      attribute vec2 corner;
      attribute vec4 aSeed;
      varying float vAlpha;
      varying vec3 vColor;
      varying vec2 vUv;
      varying vec3 vWorld;
      ${n.vertexPars??``}
      void particleAt(float T, out vec3 pos, out float widthM, out float alpha, out vec3 color, out float seq) {
        pos = vec3(0.0); widthM = 0.1; alpha = 0.0; color = vec3(1.0); seq = 0.0;
        ${n.particleFn}
      }
      void main() {
        vec3 p1; float w; float a; vec3 col; float seq1;
        particleAt(uTime, p1, w, a, col, seq1);
        vec3 p0; float w0; float a0; vec3 col0; float seq0;
        particleAt(uTime - ${n.blur.toFixed(4)}, p0, w0, a0, col0, seq0);
        if (seq0 != seq1) p0 = p1 + vec3(0.0, 0.01, 0.0);
        vec4 c1 = projectionMatrix * viewMatrix * vec4(p1, 1.0);
        vec4 c0 = projectionMatrix * viewMatrix * vec4(p0, 1.0);
        if (c0.w < 0.2) c0 = c1;
        vec2 half_ = uViewport * 0.5;
        vec2 s1 = c1.xy / max(c1.w, 0.2) * half_;
        vec2 s0 = c0.xy / max(c0.w, 0.2) * half_;
        vec2 d = s1 - s0;
        float len = length(d);
        vec2 dir = len > 1e-3 ? d / len : vec2(0.0, 1.0);
        vec2 nrm = vec2(-dir.y, dir.x);
        float wPx = w * uPxScale / max(c1.w, 0.2);
        a *= clamp(wPx, 0.0, 1.0);           // sub-pixel droplets fade instead of aliasing
        wPx = clamp(wPx, 1.0, 24.0);
        float minLen = wPx * ${(n.minAspect??1.5).toFixed(2)};
        if (len < minLen) { s0 = s1 - dir * minLen; }
        a *= clamp(minLen / max(len, minLen), 0.25, 1.0);  // long streaks spread their light
        vec2 tail = s0 - dir * wPx * 0.5;
        vec2 head = s1 + dir * wPx * 0.5;
        vec2 sp = mix(tail, head, corner.y) + nrm * corner.x * wPx * 0.5;
        vec4 c = mix(c0, c1, corner.y);
        gl_Position = vec4(sp / half_ * c.w, c.z, c.w);
        vAlpha = a * uIntensity;
        vColor = col;
        vUv = corner;
        vWorld = mix(p0, p1, corner.y);
        if (vAlpha < 0.002 || c1.w < 0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }
    `,fragmentShader:`
      ${Ko}
      ${qo}
      ${Xo}
      varying float vAlpha;
      varying vec3 vColor;
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        float across = 1.0 - smoothstep(0.2, 1.0, abs(vUv.x));
        float along = smoothstep(0.0, 0.55, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y) * 0.4);
        float alpha = vAlpha * across * along;
        if (alpha < 0.003) discard;
        vec3 col = applyFog(vColor, vWorld);
        // Tone and encode the plain colour first, and thin it out afterwards.
        gl_FragColor = vec4(col, 1.0);
        ${Zo}
        gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
      }
    `,transparent:!0,depthWrite:!1,depthTest:!0,premultipliedAlpha:!0,blending:n.blending??1})}function As(e,n){let r=new t;return r.setAttribute(`position`,new je([-1,0,0,1,0,0,1,1,0,-1,1,0],3)),r.setAttribute(`corner`,new je([-1,0,1,0,1,1,-1,1],2)),r.setIndex([0,1,2,0,2,3]),r.setAttribute(`aSeed`,new de(Os(e,n),4)),r.instanceCount=e,r.boundingSphere=new O(new j,1e6),r}var js=`
vec3 sprayLight(vec3 pos, float bright) {
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(uCameraPos - pos);
  float sunK = luminance3(uLightColor);
  float skyK = luminance3(uAmbientSky);
  float vis = wallShadow(pos, L);
  float forward = pow(max(dot(-V, L), 0.0), 6.0);
  vec3 base = vec3(0.78, 0.84, 0.87) * (skyK * 0.62 + sunK * 0.16 * vis + 0.03);
  return base * bright + uLightColor * forward * vis * 0.06;
}
/** Droplets glint when the light is behind them. */
vec3 dropletLight(vec3 pos, float bright) {
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(uCameraPos - pos);
  float vis = wallShadow(pos, L);
  float glint = pow(max(dot(-V, L), 0.0), 12.0);
  return sprayLight(pos, bright) + uLightColor * glint * vis * 0.25;
}
`,Ms=[0xffffff,0xd9b494,0xf3dcc4,0xb58f74],Ns=12,Ps=`
  uniform vec3 uEmitters[${Ns}];
  uniform float uEmitterCount;
  uniform float uDust;
`,Fs=`
  float idx = floor(aSeed.x * uEmitterCount);
  vec3 base = uEmitters[0];
  for (int i = 1; i < ${Ns}; i++) { if (float(i) == idx) base = uEmitters[i]; }
  float life = mix(3.0, 6.0, aSeed.w);
  float age = fract(uTime / life + aSeed.z);
  float tsec = age * life;
  vec2 dir = normalize(vec2(aSeed.y - 0.5, aSeed.w - 0.5) + 0.001);
  pos = base + vec3(dir.x * (2.0 + tsec * 2.5), 0.4 + tsec * mix(0.8, 2.2, aSeed.y), dir.y * (2.0 + tsec * 2.5));
  pos.xz += uWind.xy * tsec * 2.0;
  sizeM = mix(3.0, 8.0, aSeed.y) * (0.5 + age * 1.5);
  ageOut = age;
  alpha = sin(3.14159 * age) * 0.16 * uDust * step(idx, uEmitterCount - 0.5);
  color = vec3(0.62, 0.52, 0.4) * (luminance3(uAmbientSky) * 0.7 + luminance3(uLightColor) * 0.2 + 0.03);
`,Is=class{constructor(e){F(this,`object`,new b),F(this,`t`,void 0),F(this,`_formation`,`hidden`),F(this,`specs`,void 0),F(this,`dust`,void 0),F(this,`dustMaterial`,void 0),F(this,`pu`,ws()),F(this,`dustU`,{uEmitters:{value:Array.from({length:Ns},()=>new j)},uEmitterCount:{value:0},uDust:{value:0}}),this.object.name=`Pursuers`;let{quality:t}=e,n=t.level===`high`?1.35:t.level===`medium`?1.7:2.3,r=G.soldier+1,i=[...e.people,va(`horse`,n,2.4),Bo(n)];this.t=new xs(e,Ut(20),i,r,[{model:G.soldier,weight:.52,tints:Xi,scale:[.97,1.07],pace:.62},{model:r+1,weight:.4,tints:Ms,scale:[.95,1.05]},{model:`cart`,weight:.08,tints:Ms,scale:[1,1],pace:1.06}],t.pursuerCount,9001,`pursuers`),this.object.add(this.t.group);let a=e.getSeaState;this.t.coverTest=(e,t)=>{let n=kt(t);if(n<=2||n>=3e3)return!1;let r=a();return hn(n,r)>.32||mn(n,r)<.5&&r.closeFront>0};let o=this.t.route.project(0,0);this.specs={distant:{mode:`idle`,tail:0,head:70,width:()=>60,face:{x:0,z:0}},approaching:{mode:`flow`,tail:40,head:o-140,width:()=>40,speed:4.6},atShore:{mode:`idle`,tail:o-190,head:o-12,width:()=>90,face:{x:0,z:-600}},entering:{mode:`flow`,tail:o-120,head:o+520,width:e=>60,speed:5},inPassage:{mode:`flow`,tail:o+420,head:o+1120,width:()=>60,speed:5}},this.dustMaterial=Es(e.shared,this.pu,{name:`Dust`,vertexPars:Ps,vertexBody:Fs,shape:`mist`,extraUniforms:this.dustU}),this.dust=new u(Ds(Math.round(1400*e.quality.particleScale)+100,4242),this.dustMaterial),this.dust.frustumCulled=!1,this.dust.renderOrder=33,this.dust.name=`Dust`,this.object.add(this.dust)}get formation(){return this._formation}get pickables(){return this.t.meshes}get visibleFraction(){return this.t.visibleFraction}get movingFraction(){return this.t.movingFraction}setFormation(e,t=!1){this._formation=e,this.t.applyFormation(e===`hidden`?{mode:`hidden`}:this.specs[e],t)}getFocus(e){return this.t.focus(e)}setViewport(e,t,n=1280,r=800){this.pu.uPxScale.value=e,this.pu.uMaxPx.value=t,this.pu.uViewport.value.set(n,r)}update(e){this.t.update(e.dt,e.time,e.camera);let t=this.t.sampleMoving(this.dustU.uEmitters.value);this.dustU.uEmitterCount.value=t;let n=this._formation===`approaching`||this._formation===`atShore`||this._formation===`entering`||this._formation===`distant`,r=t>0&&n?Math.min(1,this.t.movingFraction*2.5+.15):0;this.dustU.uDust.value+=(r-this.dustU.uDust.value)*Math.min(1,e.dt*1.5),this.dust.visible=this.dustU.uDust.value>.01}dispose(){this.t.dispose(),this.dust.geometry.dispose(),this.dustMaterial.dispose(),this.object.removeFromParent()}},Ls=`
float windowS(float seed, float win, out float edge) {
  float f = fract(seed - uWindowS / win);
  edge = 1.0 - smoothstep(0.36, 0.5, abs(f - 0.5));
  return uWindowS + (f - 0.5) * win;
}
/** Where along the crest a burst of spray is happening right now (0..1). Bursts come and go. */
float jetActivity(float s, float side, float T) {
  float a = vnoise(vec2(s * 0.045 + side * 17.0, T * 0.45));
  float b = vnoise(vec2(s * 0.13 + side * 5.0, T * 1.3));
  return smoothstep(0.45, 0.85, a * 0.7 + b * 0.3);
}
`+js,Rs=`
  float edge;
  float s = windowS(aSeed.x, 1100.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(4.0, 8.0, aSeed.w);
  float tt = uTime * (1.0 - 0.6 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 91.7, cycle));
  float r2 = hash12(vec2(aSeed.z * 53.3, cycle + 7.0));
  s += (r1 - 0.5) * 10.0;
  float o = seaOpen(s);
  float cl = seaClose(s);
  float top = wallTopY(s) * crestShape(s, side);
  float hw = corridorHalfWidth(s) + wallBay(s, side);
  float tsec = age * life;
  vec2 wind = uWind.xy * (2.0 + 9.0 * uWind.z);
  vec3 p0 = vec3(corridorCenterX(s) + side * (hw + r2 * 6.0 - 2.0), top + 1.0, -s);
  pos = p0 + vec3(-side * (0.6 + r2 * 2.5), 1.2 + r1 * 2.6, (r2 - 0.5) * 1.5) * tsec + vec3(wind.x, 0.0, wind.y) * tsec * 0.8;
  pos.y -= 0.12 * tsec * tsec;
  sizeM = mix(3.0, 9.0, r2) * (0.6 + age * 1.6);
  ageOut = age;
  float jet = 0.35 + 0.65 * jetActivity(s, side, uTime);
  alpha = smoothstep(0.0, 0.18, age) * (1.0 - smoothstep(0.55, 1.0, age)) * 0.075 * jet * o * (1.0 - cl) * smoothstep(2.0, 12.0, top) * edge;
  color = sprayLight(pos, 0.95);
`,zs=`
  float edge;
  float s = windowS(aSeed.x, 900.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(9.0, 16.0, aSeed.w);
  float tt = uTime * (1.0 - 0.5 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 17.3, cycle));
  float r2 = hash12(vec2(aSeed.z * 29.1, cycle + 11.0));
  float o = seaOpen(s);
  float cl = seaClose(s);
  float hw = corridorHalfWidth(s) + wallBay(s, side);
  float floorY = passageFloorY(s);
  float tsec = age * life;
  float lateral = r1 < 0.8 ? hw - 1.5 - r2 * 8.0 : (r2 - 0.5) * 2.0 * hw;
  pos = vec3(corridorCenterX(s) + side * lateral, floorY + 1.2 + r2 * 5.0 + tsec * 0.3, -s + (uWind.y * 0.8 - 0.4) * tsec);
  sizeM = mix(6.0, 15.0, r2);
  ageOut = age * 0.7;
  alpha = sin(3.14159 * age) * 0.09 * o * (1.0 - cl) * edge * smoothstep(3.0, 15.0, wallTopY(s));
  color = sprayLight(pos, 0.9);
`,Bs=`
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(2.5, 5.0, aSeed.w);
  float tt = uTime / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 13.7, cycle));
  float r2 = hash12(vec2(aSeed.w * 41.3, cycle + 5.0));
  float s = uOpenFront - OPEN_BAND * (0.05 + 0.85 * r1);
  float o = seaOpen(s);
  float front = smoothstep(0.02, 0.25, o) * (1.0 - smoothstep(0.55, 0.95, o)) * step(0.0, s) * step(s, PASSAGE_LENGTH);
  float hw = corridorHalfWidth(s);
  float tsec = age * life;
  vec3 p0 = vec3(corridorCenterX(s) + side * (hw + r2 * 6.0), max(wallTopY(s), 0.0) + 1.0, -s);
  pos = p0 + vec3(side * mix(-3.0, 4.0, r2), mix(4.0, 12.0, r1 * r2 + 0.2), (r1 - 0.5) * 4.0) * tsec;
  pos.y -= 0.6 * tsec * tsec;
  sizeM = mix(5.0, 16.0, r2) * (0.6 + age * 1.5);
  ageOut = age;
  alpha = smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(0.5, 1.0, age)) * 0.12 * front;
  color = sprayLight(pos, 1.0);
`,Vs=`
  float life = mix(3.0, 6.0, aSeed.w);
  float tt = uTime / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 19.7, cycle));
  float r2 = hash12(vec2(aSeed.w * 23.3, cycle + 2.0));
  float r3 = hash12(vec2(aSeed.y * 31.1, cycle + 5.0));
  float s = PASSAGE_LENGTH - uCloseFront + CLOSE_BAND * (r1 - 0.35);
  float cl = seaClose(s);
  float surge = sin(3.14159 * cl) * step(0.0, s) * step(s, PASSAGE_LENGTH) * shoreRamp(s);
  float tsec = age * life;
  float lateral = (r2 * 2.0 - 1.0) * PASSAGE_HALF_WIDTH * 1.3;
  vec3 p0 = vec3(corridorCenterX(s) + lateral, wallTopY(s) * (0.35 + 0.5 * r3), -s);
  pos = p0 + vec3((r3 - 0.5) * 10.0, mix(4.0, 18.0, pow(r1 * r2, 0.6)), (r2 - 0.5) * 8.0) * tsec;
  pos.y -= 0.8 * tsec * tsec;
  sizeM = mix(8.0, 22.0, r3) * (0.6 + age * 1.4);
  ageOut = age;
  alpha = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.5, 1.0, age)) * 0.32 * surge;
  color = sprayLight(pos, 1.05);
`,Hs=`
  float edge;
  float s = windowS(aSeed.x, 700.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(1.3, 2.8, aSeed.w);
  float tt = T * (1.0 - 0.6 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 91.7, seq));
  float r2 = hash12(vec2(aSeed.z * 53.3, seq + 7.0));
  float r3 = hash12(vec2(aSeed.w * 11.1, seq + 3.0));
  s += (r1 - 0.5) * 4.0;
  float o = seaOpen(s);
  float cl = seaClose(s);
  float top = wallTopY(s) * crestShape(s, side);
  float hw = corridorHalfWidth(s) + wallBay(s, side);
  float jet = jetActivity(s, side, T - age * life);
  float tsec = age * life;
  vec2 wind = uWind.xy * (2.0 + 8.0 * uWind.z);
  vec3 p0 = vec3(corridorCenterX(s) + side * (hw + r2 * 3.0 - 0.5), top + 0.5, -s);
  float up = mix(3.0, 15.0, r1 * r1) * (0.5 + 0.7 * jet);
  vec3 v0 = vec3(-side * mix(-1.5, 6.0, r3), up, (r2 - 0.5) * 3.0);
  pos = p0 + v0 * tsec + vec3(wind.x, 0.0, wind.y) * tsec * 0.5;
  pos.y -= 0.5 * 9.81 * tsec * tsec;
  pos.y = max(pos.y, passageFloorY(s));
  widthM = mix(0.05, 0.16, r2);
  alpha = 0.55 * jet * o * (1.0 - cl) * smoothstep(3.0, 12.0, top) * edge * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.75, 1.0, age));
  color = dropletLight(pos, 1.1);
`,Us=`
  float edge;
  float s = windowS(aSeed.x, 600.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(2.4, 4.2, aSeed.w);
  float tt = T * (1.0 - 0.6 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 33.1, seq));
  float r2 = hash12(vec2(aSeed.w * 71.9, seq + 3.0));
  s += (r1 - 0.5) * 3.0;
  float o = seaOpen(s);
  float cl = seaClose(s);
  float top = wallTopY(s) * crestShape(s, side);
  float floorY = passageFloorY(s);
  float hw = corridorHalfWidth(s) + wallBay(s, side);
  float tsec = age * life;
  float y = top - r1 * 8.0 - 0.5 * 9.81 * 0.85 * tsec * tsec;
  float drift = mix(0.6, 2.6, r2) * tsec;
  pos = vec3(corridorCenterX(s) + side * (hw - 1.6 - drift), y, -s);
  widthM = mix(0.06, 0.2, r2);
  alpha = 0.4 * o * (1.0 - cl) * step(floorY + 0.3, y) * smoothstep(0.0, 0.06, age) * edge * smoothstep(3.0, 12.0, top);
  color = dropletLight(pos, 1.05);
`,Ws=`
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(1.5, 3.2, aSeed.w);
  float tt = T / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 13.7, seq));
  float r2 = hash12(vec2(aSeed.w * 41.3, seq + 5.0));
  float r3 = hash12(vec2(aSeed.y * 7.7, seq + 9.0));
  float s = (uOpenFront - (T - uTime) * 0.0) - OPEN_BAND * (0.05 + 0.85 * r1);
  float o = seaOpen(s);
  float front = smoothstep(0.02, 0.25, o) * (1.0 - smoothstep(0.55, 0.95, o)) * step(0.0, s) * step(s, PASSAGE_LENGTH);
  float hw = corridorHalfWidth(s);
  float tsec = age * life;
  vec3 p0 = vec3(corridorCenterX(s) + side * (hw + r2 * 5.0), max(wallTopY(s), 0.0) + 0.5, -s);
  vec3 v0 = vec3(side * mix(-8.0, 10.0, r3), mix(8.0, 30.0, r1 * r2 + 0.15), (r1 - 0.5) * 8.0);
  pos = p0 + v0 * tsec;
  pos.y -= 0.5 * 9.81 * tsec * tsec;
  widthM = mix(0.08, 0.22, r3);
  alpha = 0.6 * front * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.75, 1.0, age));
  color = dropletLight(pos, 1.1);
`,Gs=`
  float life = mix(1.8, 3.6, aSeed.w);
  float tt = T / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 19.7, seq));
  float r2 = hash12(vec2(aSeed.w * 23.3, seq + 2.0));
  float r3 = hash12(vec2(aSeed.y * 31.1, seq + 5.0));
  float s = PASSAGE_LENGTH - uCloseFront + CLOSE_BAND * (r1 - 0.35);
  float cl = seaClose(s);
  float surge = sin(3.14159 * cl) * step(0.0, s) * step(s, PASSAGE_LENGTH) * shoreRamp(s);
  float tsec = age * life;
  vec3 p0 = vec3(corridorCenterX(s) + (r2 * 2.0 - 1.0) * PASSAGE_HALF_WIDTH * 1.2, wallTopY(s) * (0.3 + 0.6 * r3), -s);
  vec3 v0 = vec3((r3 - 0.5) * 22.0, mix(6.0, 32.0, pow(r1 * r2, 0.5)), (r2 - 0.5) * 16.0);
  pos = p0 + v0 * tsec;
  pos.y -= 0.5 * 9.81 * tsec * tsec;
  widthM = mix(0.1, 0.3, r3);
  alpha = 0.55 * surge * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.75, 1.0, age));
  color = dropletLight(pos, 1.1);
`,Ks=`
  uniform float uRain;
`,qs=`
  float W = 70.0;
  float H = 45.0;
  float fx = fract(aSeed.x - uCameraPos.x / W) - 0.5;
  float fz = fract(aSeed.z - uCameraPos.z / W) - 0.5;
  float ft = aSeed.y - T * 15.0 / H;
  float fall = fract(ft);
  seq = floor(ft);
  pos = vec3(uCameraPos.x + fx * W, uCameraPos.y - H * 0.35 + fall * H, uCameraPos.z + fz * W);
  pos.xz += uWind.xy * (fall - 0.5) * 7.0;
  widthM = 0.025;
  alpha = 0.32 * uRain * step(aSeed.w, uRain * 1.2 + 0.1) * smoothstep(0.0, 0.08, fall) * (1.0 - smoothstep(0.92, 1.0, fall));
  color = vec3(0.62, 0.66, 0.72) * (luminance3(uAmbientSky) * 0.9 + 0.08);
`,Js=`
  uniform float uSwarm;
  uniform vec3 uSwarmCenter;
`,Ys=`
  float t = uTime * (1.0 - 0.6 * uCalm);
  float a = aSeed.x * 6.2831 + t * (0.08 + aSeed.w * 0.12);
  float r = 40.0 + aSeed.y * 220.0;
  vec3 off = vec3(cos(a) * r, 8.0 + aSeed.z * 45.0 + sin(t * 0.7 + aSeed.x * 20.0) * 6.0, sin(a) * r * 0.6);
  off.xz += vec2(vnoise(vec2(aSeed.x * 9.0, t * 0.3)), vnoise(vec2(aSeed.y * 9.0, t * 0.3))) * 40.0 - 20.0;
  pos = uSwarmCenter + off;
  sizeM = 1.1;
  alpha = 0.85 * uSwarm * step(aSeed.w, uSwarm * 1.1);
  color = vec3(0.05, 0.045, 0.03);
`,Xs=`
  uniform vec3 uFires[4];
  uniform float uNight;
`,Zs=`
  int idx = int(floor(aSeed.x * 3.999));
  vec3 base = uFires[0];
  if (idx == 1) base = uFires[1];
  if (idx == 2) base = uFires[2];
  if (idx == 3) base = uFires[3];
  float life = mix(1.5, 3.5, aSeed.w);
  float age = fract(uTime / life + aSeed.z);
  float tsec = age * life;
  pos = base + vec3((aSeed.y - 0.5) * 0.8, 0.5 + tsec * mix(1.2, 2.8, aSeed.y), (aSeed.w - 0.5) * 0.8);
  pos.xz += vec2(sin(tsec * 3.0 + aSeed.x * 30.0), cos(tsec * 2.3 + aSeed.y * 20.0)) * 0.35 * tsec + uWind.xy * tsec * 0.8;
  sizeM = 0.12;
  alpha = (1.0 - age) * uNight * 0.9;
  color = vec3(1.6, 0.55, 0.12);
`,Qs={x:-930,z:2900},$s=class{constructor(e){F(this,`object`,new b),F(this,`pu`,ws()),F(this,`systems`,[]),F(this,`getSeaState`,void 0),F(this,`quality`,void 0),F(this,`rainU`,{uRain:{value:0}}),F(this,`swarmU`,{uSwarm:{value:0},uSwarmCenter:{value:new j(Qs.x,34,Qs.z)}}),F(this,`emberU`,{uFires:{value:cn.map(e=>new j(e.x,U(e.x,e.z),e.z))},uNight:{value:0}}),F(this,`campCentre`,new j(V.camp.x,0,V.camp.z)),F(this,`bufferHeight`,800),F(this,`rain`,{cur:0,target:0,rate:1}),F(this,`swarm`,{cur:0,target:0,rate:1}),F(this,`strike`,void 0),this.object.name=`Effects`,this.getSeaState=e.getSeaState,this.quality=e.quality;let t=e.shared;this.addPoints(t,`CrestMist`,1500,11,Ls,Rs,`mist`,`walls`),this.addPoints(t,`BaseMist`,600,13,Ls,zs,`mist`,`walls`),this.addPoints(t,`FrontMist`,1700,14,Ls,Bs,`mist`,`opening`),this.addPoints(t,`CloseMist`,900,15,Ls,Vs,`mist`,`closing`),this.addStreaks(t,`CrestJets`,16e3,21,Ls,Hs,.045,`walls`),this.addStreaks(t,`FaceStreaks`,9e3,22,Ls,Us,.05,`walls`),this.addStreaks(t,`FrontJets`,9e3,23,Ls,Ws,.04,`opening`),this.addStreaks(t,`CloseJets`,12e3,24,Ls,Gs,.04,`closing`),this.addStreaks(t,`Rain`,7e3,25,Ks,qs,.035,`rain`,this.rainU),this.addPoints(t,`Swarm`,5e3,17,Js,Ys,`speck`,`swarm`,this.swarmU),this.addPoints(t,`Embers`,220,18,Xs,Zs,`drop`,`embers`,this.emberU,2);let n={uAge:{value:10}},r=e=>new le({name:e,uniforms:{...t,...n},vertexShader:`
        varying vec2 vUv;
        varying vec3 vWorld;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        ${Ko}
        ${qo}
        ${Xo}
        uniform float uAge;
        varying vec2 vUv;
        varying vec3 vWorld;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float radius = clamp(uAge / 3.0, 0.0, 1.0);
          float ring = exp(-pow((r - radius) * 14.0, 2.0)) * (1.0 - radius);
          float core = exp(-r * r * 30.0) * exp(-uAge * 1.5);
          float a = clamp(ring * 0.8 + core, 0.0, 1.0);
          if (a < 0.003) discard;
          vec3 col = vec3(1.0, 0.95, 0.85) * a * 2.2;
          gl_FragColor = vec4(col, a);
          ${Zo}
        }
      `,transparent:!0,depthWrite:!1,blending:2}),i=r(`StrikeRing`),a=new f(new d(240,240),i);a.rotation.x=-Math.PI/2,a.renderOrder=45,a.visible=!1,a.frustumCulled=!1;let o=r(`StrikeGlow`),s=new f(new d(30,30),o);s.renderOrder=46,s.visible=!1,s.frustumCulled=!1,this.object.add(a,s),this.strike={mesh:a,glow:s,uniforms:n,age:10},this.applyQuality()}addPoints(e,t,n,r,i,a,o,s,c,l){let d=Es(e,this.pu,{name:t,vertexPars:i,vertexBody:a,shape:o,extraUniforms:c,blending:l}),f=new u(Ds(n,r*7919),d);f.name=t,f.frustumCulled=!1,f.renderOrder=30+this.systems.length,this.object.add(f),this.systems.push({object:f,material:d,maxCount:n,when:s})}addStreaks(e,t,n,r,i,a,o,s,c){let l=ks(e,this.pu,{name:t,vertexPars:i,particleFn:a,blur:o,extraUniforms:c}),u=new f(As(n,r*7919),l);u.name=t,u.frustumCulled=!1,u.renderOrder=30+this.systems.length,this.object.add(u),this.systems.push({object:u,material:l,maxCount:n,when:s})}applyQuality(){for(let e of this.systems){let n=Math.max(32,Math.round(e.maxCount*this.quality.particleScale)),r=e.object.geometry;r instanceof t?r.instanceCount=n:r.setDrawRange(0,n)}}setViewport(e,t,n=256,r=e*1.6){this.bufferHeight=e,this.pu.uPxScale.value=e/(2*Math.tan(t*Math.PI/360)),this.pu.uMaxPx.value=Math.min(n,Math.max(64,e*.2)),this.pu.uViewport.value.set(r,e)}setRain(e,t=3){this.rain.target=N(e),this.rain.rate=1/Math.max(.05,t)}setSwarm(e,t=3){this.swarm.target=N(e),this.swarm.rate=1/Math.max(.05,t)}get rainAmount(){return this.rain.cur}get swarmAmount(){return this.swarm.cur}setNight(e){this.emberU.uNight.value=N(e)}burstStrike(e,t){let n=Math.max(.15,U(e,t)+.15);this.strike.mesh.position.set(e,.2,t-60),this.strike.glow.position.set(e,n+1.5,t),this.strike.age=0}update(e){let t=this.getSeaState(),n=-e.camera.position.z;this.pu.uWindowS.value=Re(n,0,B),this.pu.uCalm.value=+!!e.reducedMotion,this.pu.uPxScale.value=this.bufferHeight/(2*Math.tan(e.camera.fov*Math.PI/360));let r=t.openFront>1&&t.closeFront<fn-1,i=t.openFront>0&&t.openFront<dn-1&&t.closeFront<=0,a=t.closeFront>0&&t.closeFront<fn,o=t=>{let n=t.target-t.cur;t.cur+=Math.sign(n)*Math.min(Math.abs(n),t.rate*Math.max(e.dt,e.realDt*.5))};o(this.rain),o(this.swarm),this.rainU.uRain.value=this.rain.cur,this.swarmU.uSwarm.value=this.swarm.cur;for(let t of this.systems){let n;switch(t.when){case`walls`:n=r;break;case`opening`:n=i;break;case`closing`:n=a;break;case`rain`:n=this.rain.cur>.001;break;case`swarm`:n=this.swarm.cur>.001;break;case`embers`:n=this.emberU.uNight.value>.02&&e.camera.position.distanceTo(this.campCentre)<700}t.object.visible=n}this.strike.age<6?(this.strike.age+=e.dt,this.strike.uniforms.uAge.value=this.strike.age,this.strike.mesh.visible=!0,this.strike.glow.visible=this.strike.age<2.5,this.strike.glow.quaternion.copy(e.camera.quaternion)):(this.strike.mesh.visible=!1,this.strike.glow.visible=!1)}setQuality(e){this.quality=e,this.applyQuality()}dispose(){for(let e of this.systems)e.object.geometry.dispose(),e.material.dispose();this.strike.mesh.geometry.dispose(),this.strike.mesh.material.dispose(),this.strike.glow.geometry.dispose(),this.strike.glow.material.dispose(),this.object.removeFromParent()}},ec=`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`,tc=`
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uFogColor;
uniform vec3 uSunColor;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uSunSize;
uniform float uStars;
uniform float uMoon;
uniform float uCloudCover;
uniform vec3 uCloudLit;
uniform vec3 uCloudShadow;
uniform float uTime;
uniform sampler2D uNoiseTex;
varying vec3 vDir;
${Oi}

float cloudField(vec2 p, vec2 drift) {
  vec2 w = texture2D(uNoiseTex, p * 0.038 + drift * 0.4).rg - 0.5;
  vec2 q = p * 0.085 + w * 0.13 + drift;
  float n = texture2D(uNoiseTex, q).r * 0.56 + texture2D(uNoiseTex, q * 2.6 + 0.31).g * 0.26;
#if CLOUD_OCTAVES > 3
  n += texture2D(uNoiseTex, q * 6.1 - drift * 1.5).r * 0.13;
#else
  n += 0.065;
#endif
#if CLOUD_OCTAVES > 4
  n += texture2D(uNoiseTex, q * 13.0 + 0.7).a * 0.05;
#else
  n += 0.025;
#endif
  return n;
}

void main() {
  vec3 d = normalize(vDir);
  vec3 sun = normalize(uSunDir);
  float up = max(d.y, 0.0);
  float toZenith = 1.0 - exp(-up * 3.1);
  vec3 col = mix(uHorizon, uZenith, toZenith);

  // The glow around the sun, and along the horizon beneath it when it is low.
  float sd = max(dot(d, sun), 0.0);
  float low = 1.0 - smoothstep(0.0, 0.5, abs(sun.y));
  float risen = smoothstep(-0.25, 0.0, sun.y);
  float halo = pow(sd, 3.0) * 0.24 * (0.3 + low) * (1.0 - toZenith * 0.7) + pow(sd, 16.0) * 0.26 + pow(sd, 180.0) * 0.7;
  float side = max(dot(normalize(d.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
  col += uGlowColor * uGlow * risen * (halo + low * side * side * exp(-up * 6.5) * 0.3);
  float disc = 1.0 - smoothstep(uSunSize * 0.86, uSunSize, acos(clamp(dot(d, sun), -1.0, 1.0)));
  disc *= smoothstep(-0.03, 0.01, sun.y) * smoothstep(-0.02, 0.02, d.y) * 16.0;

  float open = 1.0;
  if (d.y > 0.0) {
    vec2 p = d.xz / (up + 0.13) * 2.3;
    vec2 drift = vec2(0.0011, 0.0006) * uTime;
    // High, thin cirrus.
    float cirrus = texture2D(uNoiseTex, vec2(p.x * 0.018 + p.y * 0.012, p.y * 0.075 - p.x * 0.03) + drift * 0.3).g;
    cirrus *= texture2D(uNoiseTex, p * 0.03 + 0.4).r * 2.0;
    float thin = smoothstep(0.4, 0.95, cirrus) * smoothstep(0.04, 0.26, up) * 0.42;
    vec3 veil = mix(uCloudLit, uGlowColor, risen * low * 0.4 * side) + uGlowColor * uGlow * pow(sd, 6.0) * 0.5;
    col = mix(col, veil, thin);
    open *= 1.0 - thin * 0.8;

    float n = cloudField(p, drift);
    float edge = mix(0.585, 0.3, smoothstep(0.1, 0.95, uCloudCover));
    float dens = smoothstep(edge, edge + 0.15 + uCloudCover * 0.1, n);
    if (dens > 0.001 && uCloudCover > 0.01) {
      // Self-shadowing: how much cloud lies between this point and the light.
      vec3 L = sun.y > -0.12 ? sun : normalize(uMoonDir);
      vec2 toLight = L.xz / (max(L.y, 0.0) + 0.35);
      float shadow = 0.0;
      for (int i = 1; i <= CLOUD_STEPS; i++) shadow += smoothstep(edge, edge + 0.3, cloudField(p + toLight * float(i) * 0.34, drift));
      shadow *= 3.0 / float(CLOUD_STEPS);
      float light = exp(-shadow * 0.75) * 0.88 + 0.12 * (1.0 - dens);
      vec3 cloud = mix(uCloudShadow, uCloudLit, light);
      cloud += uGlowColor * uGlow * risen * (pow(sd, 5.0) * 0.9 * (1.0 - dens * 0.75) + low * side * light * 0.12);
      float fade = smoothstep(0.0, 0.13, up);
      col = mix(col, cloud, dens * fade * 0.96);
      disc *= 1.0 - dens * fade;
      open *= 1.0 - dens * fade;
    }
    if (uStars > 0.001) {
      float high = smoothstep(0.01, 0.3, up);
      col += (starField(d, uTime) * 0.95 + milkyWay(d) * 0.075) * uStars * open * high;
    }
    if (uMoon > 0.001) {
      vec3 m = normalize(uMoonDir);
      float md = max(dot(d, m), 0.0);
      col += vec3(0.32, 0.4, 0.58) * (pow(md, 24.0) * 0.05 + pow(md, 420.0) * 0.22) * uMoon * (0.4 + 0.6 * open);
      vec4 disk = moonDisc(d, m, 0.0125, 0.93);
      col = mix(col, disk.rgb * 1.9, disk.a * uMoon * mix(0.35, 1.0, open));
    }
  }
  col += uSunColor * disc;
  // Haze gathers along the horizon and hides what is below it (it matches the fog).
  col = mix(col, uFogColor, 0.62 * exp(-up * 8.5));
  col = mix(col, uFogColor, smoothstep(0.0, -0.05, d.y));
  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,nc=class{constructor(e,t,n){F(this,`mesh`,void 0),F(this,`uniforms`,void 0),this.uniforms={uSunDir:{value:new j(0,1,0)},uMoonDir:{value:new j(0,1,0)},uZenith:{value:new M},uHorizon:{value:new M},uFogColor:{value:new M},uSunColor:{value:new M},uGlowColor:{value:new M},uGlow:{value:.5},uSunSize:{value:.0125},uStars:{value:0},uMoon:{value:0},uCloudCover:{value:.3},uCloudLit:{value:new M(1,1,1)},uCloudShadow:{value:new M(.5,.5,.55)},uTime:e};let r=new le({name:`Sky`,uniforms:{...this.uniforms,uNoiseTex:t},defines:{CLOUD_OCTAVES:3+n,CLOUD_STEPS:2+n},vertexShader:ec,fragmentShader:tc,side:1,depthWrite:!1,depthTest:!0,fog:!1});this.mesh=new f(new ve(9e3,48,24),r),this.mesh.name=`Sky`,this.mesh.renderOrder=20,this.mesh.frustumCulled=!1}update(e){this.mesh.position.copy(e.position)}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.mesh.removeFromParent()}},rc=`
uniform sampler2D uNoiseTex;
varying vec3 vSetPos;
varying vec3 vSetNor;
varying vec2 vSetUv;
varying float vAbove; // metres above the ground
${Di}
float gHeight;
float gRough;
float setHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`,ic={adobe:`
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  float broad = texture2D(uNoiseTex, w * 0.047 + 0.3).r;
  float mid = texture2D(uNoiseTex, w * 0.21).g;
  float trowel = texture2D(uNoiseTex, w * vec2(0.42, 0.85)).r;
  float grain = texture2D(uNoiseTex, w * 1.15).a;
  float straw = smoothstep(0.7, 0.86, texture2D(uNoiseTex, w * vec2(0.55, 2.3) + broad).a);
  // Courses of brick where the plaster has fallen.
  float gone = smoothstep(0.605, 0.63, texture2D(uNoiseTex, w * 0.083 + 0.71).r + (mid - 0.5) * 0.3) * wall;
  vec2 b = vec2(w.x / 0.38, w.y / 0.135);
  b.x += mod(floor(b.y), 2.0) * 0.5;
  vec2 f = fract(b);
  vec2 edge = smoothstep(vec2(0.0), vec2(0.05, 0.12), f) * smoothstep(vec2(0.0), vec2(0.05, 0.12), 1.0 - f);
  float near = 1.0 - smoothstep(0.25, 0.7, fwidth(b.y));
  float brick = mix(0.85, edge.x * edge.y, near);
  float each = setHash(floor(b));
  vec3 plaster = diffuseColor.rgb * (0.8 + broad * 0.36) * (0.9 + trowel * 0.2) * (0.92 + grain * 0.16) * (1.0 + straw * 0.14);
  vec3 bricks = diffuseColor.rgb * vec3(0.86, 0.8, 0.74) * mix(1.0, 0.8 + each * 0.34, near) * (0.62 + 0.38 * brick) * (0.9 + grain * 0.2);
  diffuseColor.rgb = mix(plaster, bricks, gone);
  // Rain has run down from the roof beams; earth has splashed up from the street.
  float run = texture2D(uNoiseTex, vec2(w.x * 0.72, w.y * 0.045)).a;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.52, 0.8, run);
  float up = vAbove;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.5 * (1.0 - smoothstep(0.0, 0.85, up + mid * 0.6 - 0.2)));
  gHeight = mix(trowel * 0.02 + grain * 0.004 + straw * 0.002, brick * 0.012 * near + grain * 0.004 - 0.012, gone);
  gRough = 0.96;
}
`,masonry:`
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  vec2 size = mix(vec2(1.15, 1.15), vec2(1.05, 0.52), wall);
  vec2 b = w / size;
  float row = floor(b.y);
  b.x = b.x + setHash(vec2(row, 7.0)) * 3.0;
  float wide = 0.8 + 0.5 * setHash(vec2(row, 21.0));
  b.x /= wide;
  vec2 f = fract(b);
  vec2 e = min(f, 1.0 - f) * size * vec2(wide, 1.0);
  float near = 1.0 - smoothstep(0.12, 0.5, fwidth(b.y));
  float broad = texture2D(uNoiseTex, w * 0.041 + 0.17).r;
  float mid = texture2D(uNoiseTex, w * 0.23).g;
  float grain = texture2D(uNoiseTex, w * 1.3).a;
  float edge = min(e.x, e.y) + (mid - 0.5) * 0.03;
  float block = mix(0.85, smoothstep(0.006, 0.05, edge), near);
  float each = setHash(floor(b));
  diffuseColor.rgb *= (0.8 + broad * 0.36) * (0.86 + mid * 0.28) * (0.9 + grain * 0.2);
  diffuseColor.rgb *= mix(1.0, 0.84 + each * 0.3, near) * (0.6 + 0.4 * block);
  float run = texture2D(uNoiseTex, vec2(w.x * 0.5, w.y * 0.035)).a;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.5, 0.8, run);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.19, 0.125), 0.4 * wall * (1.0 - smoothstep(0.0, 0.8, vAbove + mid * 0.5 - 0.2)));
  gHeight = block * 0.022 * near + mid * 0.01 + grain * 0.003;
  gRough = 0.92;
}
`,wood:`
#include <color_fragment>
{
  vec2 w = vSetUv;
  float grain = texture2D(uNoiseTex, vec2(w.x * 2.3, w.y * 0.21)).a;
  float cross = texture2D(uNoiseTex, vec2(w.x * 0.21, w.y * 2.3)).a;
  float broad = texture2D(uNoiseTex, w * 0.31).r;
  float g = mix(cross, grain, 0.6);
  diffuseColor.rgb *= (0.66 + g * 0.6) * (0.8 + broad * 0.4);
  gHeight = g * 0.004;
  gRough = 0.86;
}
`,cloth:`
#include <color_fragment>
{
  vec2 w = vSetPos.xz + vSetPos.y * vec2(0.7, 0.4);
  float a = texture2D(uNoiseTex, w * vec2(0.4, 3.3)).a;
  float b = texture2D(uNoiseTex, w * vec2(3.3, 0.4)).a;
  float worn = texture2D(uNoiseTex, w * 0.18).r;
  diffuseColor.rgb *= (0.8 + (a + b) * 0.2) * (0.78 + worn * 0.44);
  gHeight = (a + b) * 0.0025;
  gRough = 0.97;
}
`,stone:`
#include <color_fragment>
{
  vec2 w = vSetUv;
  float broad = texture2D(uNoiseTex, w * 0.12).r;
  float mid = texture2D(uNoiseTex, w * 0.6).g;
  float grain = texture2D(uNoiseTex, w * 2.1).a;
  diffuseColor.rgb *= (0.74 + broad * 0.5) * (0.86 + mid * 0.28) * (0.88 + grain * 0.24);
  float up = vAbove;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.4 * (1.0 - smoothstep(0.0, 0.4, up + mid * 0.3 - 0.1)));
  gHeight = mid * 0.012 + grain * 0.004;
  gRough = 0.9;
}
`,clay:`
#include <color_fragment>
{
  float ring = texture2D(uNoiseTex, vec2(vSetPos.x * 0.08, vSetPos.y * 1.7)).a;
  float mottled = texture2D(uNoiseTex, vSetPos.xy * 0.7 + vSetPos.z * 0.6).r;
  diffuseColor.rgb *= (0.88 + ring * 0.2) * (0.72 + mottled * 0.56);
  float up = vAbove;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.175, 0.11), 0.5 * (1.0 - smoothstep(0.0, 0.3, up)));
  gHeight = ring * 0.002;
  gRough = 0.78;
}
`,dark:`
#include <color_fragment>
gHeight = 0.0;
gRough = 1.0;
`},ac=new Set([`cloth`,`clay`]);function oc(e,t,n){let r=new S({vertexColors:!0,roughness:1,metalness:0,side:ac.has(t)?2:0});return r.name=`surface-${t}`,r.onBeforeCompile=r=>{Object.assign(r.uniforms,{uNoiseTex:e.uNoiseTex,...n.uniforms}),r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>\nvarying vec3 vSetPos;\nvarying vec3 vSetNor;\nvarying vec2 vSetUv;\nvarying float vAbove;\n${n.vertexPars??``}`).replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>\n${n.vertexNormal??``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\nvSetPos = position;\nvSetNor = normal;\nvSetUv = uv;\nvAbove = ${n.above};\n${n.vertexPosition??``}`),r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>\n${rc}\n${n.fragmentPars??``}`).replace(`#include <color_fragment>`,ic[t]).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = gRough;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
normal = bumped(normal, -vViewPosition, gHeight);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>\n${n.emissive??``}`)},r}function sc(e,t,n){let r=Math.cos(n),i=Math.sin(n);return[e*r+t*i,-e*i+t*r]}function X(e,t,n=!1){let r=e.getAttribute(`position`),i=r.count,a=new Float32Array(i*3);for(let e=0;e<i;e++)t.toArray(a,e*3);if(e.setAttribute(`color`,new je(a,3)),!n){let t=e.getAttribute(`normal`),n=new Float32Array(i*2);for(let e=0;e<i;e++){let[i,a]=[t.getX(e),t.getZ(e)],o=Math.hypot(i,a),s=Math.abs(t.getY(e))>.72;n[e*2]=s?r.getX(e):(r.getZ(e)*i-r.getX(e)*a)/(o||1),n[e*2+1]=s?r.getZ(e):r.getY(e)}e.setAttribute(`uv`,new je(n,2))}return e.index||e.setIndex(Array.from({length:i},(e,t)=>t)),e}function Z(e,t,n,r,i,a,o,s){let c=new Ce(e,t,n);return c.rotateY(o),c.translate(r,i+t/2,a),X(c,s)}function Q(e,t,n,r,i,a=7){let[o,s,c]=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],l=Math.hypot(o,s,c),u=new me(r,n,l,a,1);return u.translate(0,l/2,0),u.rotateX(Math.acos(Math.max(-1,Math.min(1,s/l)))),u.rotateY(Math.atan2(o,c)),u.translate(e[0],e[1],e[2]),X(u,i)}function cc(e,t,n,r){let i=[],a=e/2-n,o=t/2-n,s=[[a,o,0],[-a,o,1],[-a,-o,2],[a,-o,3]];for(let e=0;e<4;e++){let[t,a,o]=s[e];for(let e=0;e<=2;e++){let r=(o+e/2)*(Math.PI/2);i.push([t+Math.cos(r)*n,a+Math.sin(r)*n,Math.cos(r),Math.sin(r)])}let[c,l]=s[(e+1)%4],u=(o+1)*(Math.PI/2),d=Math.hypot(c-t,l-a),f=Math.floor(d/r);for(let e=1;e<f;e++){let r=e/f;i.push([t+(c-t)*r+Math.cos(u)*n,a+(l-a)*r+Math.sin(u)*n,Math.cos(u),Math.sin(u)])}}return i}function lc(e,t,n,r,i,a){let{w:o,d:s,rings:c,radius:l=.14,wobble:u=.035,ragged:d=0,step:f=1.4}=e,p=cc(o,s,Math.min(l,o/2-.01,s/2-.01),f);p.push(p[0]);let m=p.length,h=[t*1.3+r*2.1];for(let e=1;e<m;e++)h.push(h[e-1]+Math.hypot(p[e][0]-p[e-1][0],p[e][1]-p[e-1][1]));let g=[],_=[],v=[],y=Math.cos(i),b=Math.sin(i),x=(e,i,a)=>{g.push(t+e*y+a*b,n+i,r-e*b+a*y)};c.forEach(([e,i],a)=>{let o=a/(c.length-1);for(let s=0;s<m;s++){let[c,l,f,m]=p[s],g=z.noise((t+c)*.7+a*.13,(r+l)*.7+i*.5)*u-e,v=z.noise((t+c)*1.1+40,(r+l)*1.1)*(u*.8+d)*o,y=Math.abs(c)<1e-6?0:c+f*Math.max(g,-Math.abs(c)),b=Math.abs(l)<1e-6?0:l+m*Math.max(g,-Math.abs(l));x(y,i+v,b),_.push(h[s],n+i)}});for(let e=0;e<c.length-1;e++)for(let t=0;t<m-1;t++){let n=e*m+t,r=n+1;v.push(n,n+m,r,r,n+m,r+m)}let S=(c.length-1)*m,C=g.length/3,w=0;for(let e=0;e<m;e++)g.push(g[(S+e)*3],g[(S+e)*3+1],g[(S+e)*3+2]),_.push(g[(S+e)*3],g[(S+e)*3+2]),w+=g[(S+e)*3+1]/m;x(0,w-n,0),_.push(t,r);for(let e=0;e<m-1;e++)v.push(C+e,C+m,C+e+1);let T=new fe;T.setAttribute(`position`,new je(g,3)),T.setAttribute(`uv`,new je(_,2)),T.setIndex(v),T.computeVertexNormals();let E=T.getAttribute(`normal`);for(let e=0;e<c.length;e++){let t=e*m,n=t+m-1,r=[E.getX(t)+E.getX(n),E.getY(t)+E.getY(n),E.getZ(t)+E.getZ(n)],i=Math.hypot(r[0],r[1],r[2])||1;E.setXYZ(t,r[0]/i,r[1]/i,r[2]/i),E.setXYZ(n,r[0]/i,r[1]/i,r[2]/i)}return X(T,a,!0)}function uc(e,t,n,r){let i=t+n;return[[0,e],[r*.55,e+(t-e)*.55],[r,i-.12],[r+.05,i-.03],[r+.13,i],[r+.22,i-.04],[r+.27,i-.14],[r+.3,t]]}function dc(e,t,n,r){return[[0,e],[n,t-r],[n+r*.3,t-r*.3],[n+r,t]]}function fc(e,t,n,r,i){let a=[],o=[],[s,c,l,u]=e,d=(e,t,n)=>(s[n]*(1-e)+c[n]*e)*(1-t)+(u[n]*(1-e)+l[n]*e)*t;for(let e=0;e<=11;e++){let r=Math.max(0,(e-1)/10);for(let o=0;o<=14;o++){let s=o/14,c=4*s*(1-s),l=t*(c*.45+4*r*(1-r)*.25+c*4*r*(1-r)*.5),u=z.noise(s*5+i,r*3+i*1.7)*.05,f=.06*Math.sin(Math.PI*s),p=d(s,r,1)-l+u,m=d(s,r,0)+(d(s,.5,0)-d(s,r,0))*f,h=d(s,r,2)+(d(s,.5,2)-d(s,r,2))*f;a.push(m,e===0?p-n*(.8+.35*z.noise(s*9+i,3)):p,h)}}for(let e=0;e<=10;e++)for(let t=0;t<14;t++){let n=e*15+t;o.push(n,n+1,n+15,n+1,n+15+1,n+15)}let f=new fe;return f.setAttribute(`position`,new je(a,3)),f.setIndex(o),f.computeVertexNormals(),X(f,r)}var pc=[[[.001,0],[.14,0],[.22,.09],[.31,.28],[.335,.46],[.29,.66],[.18,.82],[.13,.88],[.135,.94],[.175,.985],[.165,1],[.12,.965],[.105,.88],[.001,.8]],[[.001,0],[.09,0],[.13,.06],[.24,.3],[.265,.5],[.2,.7],[.095,.81],[.075,.9],[.085,.96],[.12,1],[.105,1],[.06,.93],[.001,.86]],[[.001,0],[.2,0],[.34,.14],[.44,.38],[.42,.62],[.34,.74],[.36,.8],[.4,.83],[.38,.845],[.3,.76],[.3,.66],[.001,.6]]];function mc(e,t,n,r,i,a,o,s=16){let c=pc[e%pc.length],l=[X(new p(c.map(([e,t])=>new Oe(e,t)),s),o)];if(e===1)for(let e of[-1,1]){let t=[[e*.08,.93,0],[e*.19,.92,0],[e*.225,.82,0],[e*.18,.7,0]];for(let e=0;e<3;e++)l.push(Q(t[e],t[e+1],.02,.02,o,5))}let u=l.length>1?Te(l)??l[0]:l[0];if(l.length>1)for(let e of l)e.dispose();return u.scale(i,i,i),u.rotateY(a),u.translate(t,n,r),u}function hc(e,t,n,r,i,a){let o=new p([[.001,.02],[.78,0],[.92,.4],[1,.92],[1.05,1],[.98,1.02],[.93,.9],[.001,.72]].map(([e,t])=>new Oe(e*r,t*i)),16);return o.translate(e,t,n),X(o,a)}function gc(e,t,n,r,i){let a=new ve(.34,14,10),o=a.getAttribute(`position`);for(let e=0;e<o.count;e++){let t=o.getY(e)/.34,n=Math.atan2(o.getZ(e),o.getX(e)),r=(t>.7?1-(t-.7)*2.2:1)*(t<0?1.12:1)*(1+Math.sin(n*7)*.05*Math.max(0,t));o.setXYZ(e,o.getX(e)*r,Math.max(o.getY(e)*1.3,-.3)+.3,o.getZ(e)*r)}return a.computeVertexNormals(),a.scale(r,r,r),a.translate(e,t,n),X(a,i)}function _c(e,t,n,r,i,a,o,s){let c=[];for(let l=0;l<i;l++)for(let u=0;u<i+2-l;u++){let d=(u-(i+1-l)/2)*.17,f=a*(.86+s()*.24),[p,m]=sc(-f/2,d+(s()-.5)*.04,r),[h,g]=sc(f/2,d+(s()-.5)*.04,r),_=t+.08+l*.145,v=.062+s()*.028;c.push(Q([e+p,_,n+m],[e+h,_,n+g],v,v*.92,o.clone().multiplyScalar(.75+s()*.4),6))}return c}function vc(e,t,n){let r=Math.cos(e.rot),i=Math.sin(e.rot);return[e.x+t*r+n*i,e.z-t*i+n*r]}var yc=(e,t,n,r=0)=>t>e.x0-r&&t<e.x1+r&&n>e.z0-r&&n<e.z1+r,bc=-900,xc=10.5,Sc={x0:-1e3,x1:-800,z0:2606,z1:2820},Cc={x0:-950,x1:-850,z0:2752,z1:2812},wc={x0:-934,x1:-866,z0:2690,z1:2746},Tc={x0:-838,x1:-806,z0:2664,z1:2812},Ec={x0:-829,x1:-815,z0:2706,z1:2772},$={x0:-972,x1:-828,z0:2884,z1:2908},Dc=9.35,Oc=9.32,kc=[{x0:-1196,x1:-1016,z0:2628,z1:2872},{x0:-784,x1:-604,z0:2628,z1:2872}];function Ac(e,t,n){return yc($,t,n)?Math.max(e,Dc):yc(Sc,t,n)?xc:Math.abs(t- -900)<7&&n>=Sc.z1&&n<$.z0?Math.max(Oc,xc-(n-Sc.z1)/17*1.75):e}function jc(e,t){let n=1/0;for(let r of[...kc,Sc])n=Math.min(n,Math.max(r.x0-e,e-r.x1,r.z0-t,t-r.z1));return e>kc[0].x0&&e<kc[1].x1&&(n=Math.min(n,Math.abs(t-2878)-3.5)),n<2?1:n>9?0:1-(n-2)/7}function Mc(e,t,n=0){return yc(Sc,e,t,n)||yc($,e,t,n)||kc.some(r=>yc(r,e,t,n))||Math.abs(e- -900)<10+n&&t>Sc.z1&&t<$.z1}var Nc=4.6,Pc=32,Fc=36;function Ic(e){let t=[],n=[];for(let n=e.x0;n<=e.x1+1;n+=36.6)t.push(n-Nc/2);for(let t=e.z0;t<=e.z1+1;t+=40.6)n.push(t-Nc/2);return{xs:t,zs:n}}function Lc(e,t,n,r,i,a,o){let s=[];return[{lx:0,lz:-t/2+r/2,along:e,horiz:!0},{lx:e/2-r/2,lz:0,along:t,horiz:!1},{lx:0,lz:t/2-r/2,along:e,horiz:!0},{lx:-e/2+r/2,lz:0,along:t,horiz:!1}].forEach((e,t)=>{let c=e.horiz?e.along:e.along-2*r,l=t===i?[[-c/2,a-o/2],[a+o/2,c/2]]:[[-c/2,c/2]];for(let[t,i]of l){if(i-t<.3)continue;let a=(t+i)/2;s.push(e.horiz?{lx:a,lz:e.lz,w:i-t,d:r,h:n}:{lx:e.lx,lz:a,w:r,d:i-t,h:n})}}),s}function Rc(e,t,n,r,i,a,o=0){let s=e===0||e===2,c=(s?t:n)-2*r-2*o,l=e===1||e===2?1:-1;return s?{lx:0,lz:l*(n/2-r-i/2),w:c,d:i,h:a}:{lx:l*(t/2-r-i/2),lz:0,w:i,d:c,h:a}}var zc=null;function Bc(e){if(zc)return zc;let t=R(31415),n=[],r=[],i=(r,i,a,o,s,c)=>{let l={id:n.length,kind:c?`compound`:`house`,x:r,z:i,rot:(t()-.5)*.05,w:a,d:o,baseY:0,rooms:[],walls:[],doorSide:s,doorOffset:(t()-.5)*Math.max(0,a-3.2)*.6,seed:t()};if(c){let e=3+t()*.9,n=3.6+t()*1.2;l.walls=Lc(a,o,2.4+t()*.6,.5,s,l.doorOffset,1.6),l.rooms.push(Rc((s+2)%4,a,o,.5,n,e)),t()<.55&&l.rooms.push(Rc((s+(t()<.5?1:3))%4,a,o,.5,3.2+t(),e-.3,n))}else{let e=t();l.rooms.push({lx:0,lz:0,w:a,d:o,h:3+t()*1.1+(e<.3?2.9:0)+(e<.06?2.8:0)})}l.baseY=Math.min(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([t,n])=>e(r+t*a/2,i+n*o/2)))-.2,n.push(l)};for(let e of kc)for(let n=e.x0;n+Pc<=e.x1+1;n+=36.6)for(let a=e.z0;a+Fc<=e.z1+1;a+=40.6){if(t()<.06){for(let e=0;e<5;e++)r.push({x:n+4+t()*24,z:a+4+t()*28});continue}let e=[[a+5.6,10.6,0],[a+Fc/2,11,t()<.5?0:2],[a+Fc-5.6,10.6,2]];for(let[a,o,s]of e){let e=n;for(;e<n+Pc-6;){let c=t()<.34,l=Math.min(c?11+t()*4:6.4+t()*3,n+Pc-e),u=c?o-t()*.8:Math.min(o,5.6+t()*3.2);if(l<5)break;t()<.05?r.push({x:e+l/2,z:a}):i(e+l/2,a+(s===0?-1:1)*((o-u)/2)*.9,l-.25,u,s,c&&l>9.5),e+=l+.1}}}return zc={houses:n,yards:r}}var Vc=e=>new M().setHex(e),Hc=[0xb79c74,0xa98d66,0xc3aa83,0x9f8762,0xcdb793,0xd6c6a6].map(Vc),Uc=Vc(0xd3c1a0),Wc=[0xc9bb9e,5720893,0xa38c6c,9274743,7562320,0xb7a68a].map(Vc),Gc=[0xa8764e,0xb48a63,9397317,0xc09c78].map(Vc),Kc=Vc(7032888),qc=Vc(9071432),Jc=Vc(1183242),Yc=Vc(0xb39a63),Xc=Vc(9800314),Zc=[0xc2a05e,4991514,9071170,0xa77a4d,5915446].map(Vc),Qc=[Math.PI,Math.PI/2,0,-Math.PI/2],$c=class{constructor(e,t,n,r){F(this,`out`,void 0),F(this,`ground`,void 0),F(this,`level`,void 0),F(this,`smoke`,[]),F(this,`rng`,R(1)),F(this,`step`,void 0),this.out=e,this.ground=t,this.level=n,this.step=n===`low`?3.5:1.7;for(let e of r)this.building(e)}pick(e){return e[Math.floor(this.rng()*e.length)]}add(e,t,n=`main`,r=0){this.out.add(e,t,n,r)}face(e,t,n){let[r,i]=vc(e,t.lx+(n===1?t.w/2:n===3?-t.w/2:0),t.lz+(n===2?t.d/2:n===0?-t.d/2:0));return{x:r,z:i,yaw:e.rot+Qc[n],len:n%2==0?t.w:t.d,sign:n<2?-1:1}}at(e,t,n){let[r,i]=sc(t,n,e.yaw);return[e.x+r,e.z+i]}building(e){this.rng=R(Math.floor(e.seed*1e9)+e.id*7919);let{rng:t}=this;this.out.at(e.x,e.z);let n=this.pick(Hc).clone().multiplyScalar(.92+t()*.14);e.kind===`house`?this.house(e,n):this.courtyard(e,n)}body(e,t,n,r){let[i,a]=vc(e,t.lx,t.lz),o=.07+this.rng()*.06;return this.add(`adobe`,lc({w:t.w,d:t.d,step:this.step,rings:uc(0,t.h+.8,r,o)},i,e.baseY-.8,a,e.rot,n)),o}house(e,t){let{rng:n}=this,r=e.rooms[0],i=this.level===`low`,a=e.baseY+r.h,o=this.body(e,r,t,.36+n()*.16),s=this.face(e,r,e.doorSide),c=s.sign*e.doorOffset,l=n()<.55;this.door(s,c,-o*.4,void 0,l),this.windows(e,r,e.doorSide,c,o,a),this.beams(s,a,.55),r.h>5.4&&(i||this.beams(s,e.baseY+r.h*.52,1));let u=!1;if(n()<.34&&r.h<5.5&&r.w>5.6&&r.d>5){u=!0;let[i,o]=[n()<.5?-1:1,n()<.5?-1:1],s=r.w*.46,c=r.d*.48,l={lx:r.lx+i*(r.w/2-s/2-.22),lz:r.lz+o*(r.d/2-c/2-.22),w:s,d:c,h:2.35},[d,f]=vc(e,l.lx,l.lz);this.add(`adobe`,lc({w:s,d:c,step:this.step,rings:uc(0,2.4,.3,.06)},d,a-.05,f,e.rot,t.clone().lerp(Uc,.25))),this.door(this.face(e,l,o<0?2:0),0,-.03,a,!1)}if(i)return;u||this.roofThings(e,r,a);let d=n();if(d<.24?this.porch(s,c,r,e.baseY):d<.75&&this.byTheDoor(s,c),n()<.2){let t=this.face(e,r,(e.doorSide+(n()<.5?1:3))%4),i=(n()-.5)*(t.len-2.4),[a,o]=this.at(t,i,.5),s=this.ground(a,o);for(let e of _c(a,s,o,t.yaw,2+Math.floor(n()*3),1.4,qc,n))this.add(`wood`,e,`fine`)}}door(e,t,n,r,i){let{rng:a}=this,[o,s]=this.at(e,t,n),c=r??this.ground(...this.at(e,t,.3)),l=.98,u=r===void 0?2.02:1.72,d=a(),f=d<.55;this.add(`dark`,Z(l,u,.2,o,c,s,e.yaw,Jc),`main`,!f&&i?.5:0);for(let r of[-1,1]){let[i,a]=this.at(e,t+r*.55,n);this.add(`wood`,Z(.14,u+.06,.34,i,c-.05,a,e.yaw,Kc))}this.add(`wood`,Z(1.6400000000000001,.17,.38,o,c+u,s,e.yaw,qc));let[p,m]=this.at(e,t,n+.22);if(this.add(`stone`,Z(1.43,.2,.62,p,c-.12,m,e.yaw,Xc)),f){let r=.7+a()*.4;if(this.level===`low`){let[i,a]=this.at(e,t,n+.11);this.add(`wood`,Z(l,u-.04,.05,i,c+.02,a,e.yaw,qc.clone().multiplyScalar(r)));return}for(let i=0;i<5;i++){let[o,s]=this.at(e,t-l/2+.196*(i+.5),n+.11);this.add(`wood`,Z(.184,u-.05-a()*.03,.05,o,c+.03,s,e.yaw,qc.clone().multiplyScalar(r*(.85+a()*.3))))}for(let r of[.35,u-.45]){let[i,a]=this.at(e,t,n+.145);this.add(`wood`,Z(.9199999999999999,.11,.04,i,c+r,a,e.yaw,Kc),`fine`)}}else if(d<.85){let r=this.at(e,t-l/2,n+.13),i=this.at(e,t+l/2,n+.13),o=this.at(e,t+l/2-.08,n+.18),s=this.at(e,t-l/2+.05,n+.18);this.add(`cloth`,fc([[r[0],c+u-.02,r[1]],[i[0],c+u-.02,i[1]],[o[0],c+.2,o[1]],[s[0],c+.16,s[1]]],.03,0,this.pick(Wc),a()*50))}}windows(e,t,n,r,i,a){let{rng:o}=this;for(let a=0;a<4;a++){let s=this.face(e,t,a),c=Math.min(2,Math.floor(s.len/3.4)),l=t.h>5.4?[2,t.h-1.55]:[Math.min(t.h-1.35,2.05)];for(let u of l)for(let l=0;l<c;l++){if(o()<.4)continue;let d=((l+.5)/c-.5)*s.len*.78+(o()-.5)*.4;a===n&&u<2.4&&Math.abs(d-r)<1.35||this.window(s,d,-i*(.4+.55*u/t.h),e.baseY+u,+(o()<.5))}}}window(e,t,n,r,i){let[a,o]=this.at(e,t,n);if(this.add(`dark`,Z(.6,.55,.1,a,r,o,e.yaw,Jc),`main`,i),this.add(`wood`,Z(.9,.09,.24,a,r+.55,o,e.yaw,Kc)),this.level!==`low`){this.add(`wood`,Z(.8,.07,.26,a,r-.07,o,e.yaw,Kc),`fine`);for(let i=0;i<4;i++){let[a,o]=this.at(e,t-.21+i*.14,n+.075);this.add(`wood`,Q([a,r-.02,o],[a,r+.57,o],.016,.016,qc,5),`fine`)}}}beams(e,t,n){let{rng:r}=this;if(r()>n+.35)return;let i=Math.floor(e.len/.85);for(let n=0;n<i;n++){let i=-e.len/2+.5+n*.85+(r()-.5)*.15;if(i>e.len/2-.3)break;let[a,o]=this.at(e,i,-.35),[s,c]=this.at(e,i+(r()-.5)*.08,.16+r()*.26),l=t-.24+(r()-.5)*.05,u=.062+r()*.03;this.add(`wood`,Q([a,l,o],[s,l-.02,c],u,u*.92,Kc,this.level===`high`?6:5),this.level===`low`?`fine`:`main`)}}roofThings(e,t,n){let{rng:r}=this,i=(n,r)=>vc(e,t.lx+n,t.lz+r);if(r()<.4){let[a,o]=i((r()-.5)*(t.w-3),(r()-.5)*(t.d-3)),s=e.rot+(r()-.5)*.3;this.add(`cloth`,Z(1.7,.03,1.1,a,n+.02,o,s,Yc.clone().multiplyScalar(.8+r()*.3)),`fine`),this.add(`clay`,Z(1.2,.035,.7,a,n+.045,o,s,this.pick(Zc)),`fine`)}if(r()<.5){let e=1+Math.floor(r()*3);for(let a=0;a<e;a++){let[e,o]=i(t.w/2-.85-a*.55,-t.d/2+.85+r()*.3);this.add(`clay`,mc(Math.floor(r()*3),e,n,o,.5+r()*.35,r()*6,this.pick(Gc),8),`fine`)}}if(r()<.16&&t.w>5.5){let[e,a]=[2.6,2.2],[o,s]=[(r()-.5)*(t.w-e-1),(r()-.5)*(t.d-a-1)],c=[];for(let[t,r,l]of[[-1,1,1.75],[1,1,1.7],[1,-1,1.95],[-1,-1,2]]){let[u,d]=i(o+t*e/2,s+r*a/2);this.add(`wood`,Q([u,n-.1,d],[u,n+l+.08,d],.045,.035,Kc,5)),c.push([u,n+l,d])}this.add(`cloth`,fc(c,.3,.15,this.pick(Wc),r()*50))}r()<.3&&this.ladder(this.face(e,t,(e.doorSide+1)%4),n)}ladder(e,t){let{rng:n}=this,r=(n()-.5)*Math.max(0,e.len-2.4),i=this.at(e,r,.95),a=this.ground(i[0],i[1]),o=t+1.1-a;for(let t of[-.24,.24]){let n=this.at(e,r+t,.95),i=this.at(e,r+t*.85,-.12);this.add(`wood`,Q([n[0],a-.05,n[1]],[i[0],a+o,i[1]],.045,.035,qc,6),`fine`)}for(let t=1;t<o/.34;t++){let n=t*.34/o,i=this.at(e,r-.28,.95-1.07*n),s=this.at(e,r+.28,.95-1.07*n);this.add(`wood`,Q([i[0],a+o*n,i[1]],[s[0],a+o*n,s[1]],.026,.026,qc,5),`fine`)}}porch(e,t,n,r){let{rng:i}=this,a=Math.min(1.6,e.len*.36),o=Re(t,-e.len/2+a,e.len/2-a),s=r+Math.min(2.62,n.h-.35),c=1.45,l=this.at(e,o-a,c),u=this.at(e,o+a,c),d=this.at(e,o+a,-.05),f=this.at(e,o-a,-.05);for(let e of[l,u])this.add(`wood`,Q([e[0],this.ground(e[0],e[1])-.2,e[1]],[e[0],s-.12,e[1]],.07,.055,Kc));this.add(`wood`,Q([l[0],s-.15,l[1]],[u[0],s-.15,u[1]],.055,.05,Kc)),this.add(`cloth`,fc([[l[0],s-.05,l[1]],[u[0],s-.05,u[1]],[d[0],s+.25,d[1]],[f[0],s+.25,f[1]]],.24,.22,this.pick(Wc),i()*50));let p=t>o?-1:1;Math.abs(o+p*a-t)>1.4&&this.bench(e,o+p*(a-.5),1)}bench(e,t,n){let[r,i]=this.at(e,t,.22);this.add(`adobe`,lc({w:n,d:.48,radius:.07,wobble:.02,step:9,rings:dc(0,.75,.02,.05)},r,this.ground(r,i)-.3,i,e.yaw,Uc),`fine`)}byTheDoor(e,t){let{rng:n}=this,r=t>0?-1:1;if(n()<.3&&Math.abs(t+r*2.2)<e.len/2-.4){this.bench(e,t+r*1.75,1.5);return}let i=1+Math.floor(n()*3);for(let a=0;a<i;a++){let i=t+r*(1.1+a*.58);if(Math.abs(i)>e.len/2-.25)break;let[o,s]=this.at(e,i,.34+n()*.12),c=this.ground(o,s);n()<.25?this.add(`clay`,hc(o,c-.02,s,.27,.32,Yc),`fine`):this.add(`clay`,mc(Math.floor(n()*3),o,c-.03,s,.5+n()*.45,n()*6,this.pick(Gc),10),`fine`)}}courtyard(e,t){let{rng:n}=this;for(let n of e.walls){let[r,i]=vc(e,n.lx,n.lz),a=n.w>=n.d;this.add(`adobe`,lc({w:n.w+(a?0:.06),d:n.d+(a?0:.5),step:this.step,radius:.1,ragged:.07,rings:dc(0,n.h+.8,.05,.13)},r,e.baseY-.8,i,e.rot,t))}let r=this.face(e,{lx:0,lz:0,w:e.w,d:e.d},e.doorSide),i=r.sign*e.doorOffset,a=e.walls[0]?.h??2.5;if(this.gateway(r,i,1.6,a,.5,e.baseY),e.rooms.forEach((r,i)=>{let a=this.body(e,r,t.clone().multiplyScalar(.96+n()*.08),.34+n()*.12),o=Math.abs(r.lz)>Math.abs(r.lx)?r.lz>0?0:2:r.lx>0?3:1,s=this.face(e,r,o),c=(n()-.5)*Math.max(0,s.len-2.5)*.6;this.door(s,c,-a*.4,void 0,!0),this.windows(e,r,o,c,a,e.baseY+r.h),this.beams(s,e.baseY+r.h,1),this.level!==`low`&&this.roofThings(e,r,e.baseY+r.h),i===0&&s.len>6&&this.veranda(s,r,e.baseY)}),this.smoke.length<16&&n()<.3){let[t,n]=vc(e,e.rooms[0].lx,e.rooms[0].lz);this.smoke.push([t,e.baseY+e.rooms[0].h+.6,n])}let o=(t,n)=>{let[r,i]=vc(e,t,n);return[r,this.ground(r,i),i]},s=this.freeCorner(e);if(s){let[t,r,i]=o(s[0],s[1]);if(this.add(`adobe`,lc({w:1.15,d:1.15,radius:.5,wobble:.03,step:9,rings:[[0,0],[.02,.45],[.12,.8],[.27,.98],[.33,.98]]},t,r-.1,i,.3,Vc(0x9d7f5c))),this.add(`dark`,X(new A(.24,14).rotateX(-Math.PI/2).translate(t,r+.892,i),Jc),`main`,1),this.level!==`low`){let t=[Math.sign(-s[0]),Math.sign(-s[1])];for(let e=0;e<3;e++){let[r,i,a]=o(s[0]+t[0]*(1.05+e*.52),s[1]-t[1]*.12);this.add(`clay`,mc(e,r,i-.03,a,.55+n()*.4,n()*6,this.pick(Gc),10),`fine`)}let[r,i,a]=o(s[0]-t[0]*.02,s[1]+t[1]*1.3);for(let t of _c(r,i,a,e.rot+Math.PI/2,2,.9,qc,n))this.add(`wood`,t,`fine`)}}}freeCorner(e){for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let r=t*(e.w/2-1.35),i=n*(e.d/2-1.35),a=e.rooms.some(e=>Math.abs(r-e.lx)<e.w/2+.8&&Math.abs(i-e.lz)<e.d/2+.8),o=e.doorSide,s=o%2==0?n===(o===0?-1:1)&&Math.abs(r-e.doorOffset)<2.2:t===(o===1?1:-1)&&Math.abs(i-e.doorOffset)<2.2;if(!a&&!s)return[r,i]}return null}gateway(e,t,n,r,i,a){let o=Math.min(2.3,r-.05);if(Math.max(...[-1,0,1].map(r=>this.ground(...this.at(e,t+n/2*r,-i/2))))>a+o-1.1)return;for(let r of[-1,1]){let[s,c]=this.at(e,t+r*(n/2-.02),-i/2);this.add(`wood`,Z(.17,a+o-this.ground(s,c)+.2,i+.1,s,this.ground(s,c)-.2,c,e.yaw,Kc))}let[s,c]=this.at(e,t,-i/2);this.add(`wood`,Z(n+.9,.2,i+.16,s,a+o,c,e.yaw,qc)),this.add(`adobe`,lc({w:n+.9,d:i+.04,radius:.1,wobble:.03,step:1.2,rings:dc(0,.42,.03,.12)},s,a+o+.19,c,e.yaw,Uc));let l=this.ground(s,c);if(this.add(`stone`,Z(n+.1,.16,i+.3,s,l-.1,c,e.yaw,Xc)),this.level!==`low`)for(let r of[-1,1]){let a=n/2-.04;for(let s=0;s<4;s++){let c=a/4,[u,d]=this.at(e,t+r*(n/2+.12+c*(s+.5)),-i-.09);this.add(`wood`,Z(c-.012,o-.14,.055,u,l+.06,d,e.yaw,qc.clone().multiplyScalar(.72+this.rng()*.3)))}for(let s of[.4,o-.55]){let[o,c]=this.at(e,t+r*(n/2+.12+a/2),-i-.135);this.add(`wood`,Z(a-.05,.12,.05,o,l+s,c,e.yaw,Kc),`fine`)}}}veranda(e,t,n){let{rng:r}=this;if(this.level===`low`||r()<.35)return;let i=e.len/2-.7,a=n+Math.min(2.55,t.h-.45),o=1.7,s=Math.max(2,Math.round(i*2/2.4))+1;for(let t=0;t<s;t++){let[n,r]=this.at(e,-i+t*2*i/(s-1),o);this.add(`wood`,Q([n,this.ground(n,r)-.2,r],[n,a-.05,r],.08,.065,Kc,7))}let c=this.at(e,-i-.3,o),l=this.at(e,i+.3,o);this.add(`wood`,Q([c[0],a,c[1]],[l[0],a,l[1]],.085,.075,Kc,7));let u=Math.floor(i*2/.6);for(let t=0;t<=u;t++){let n=-i+t*2*i/u,o=this.at(e,n,-.1),s=this.at(e,n+(r()-.5)*.1,2+r()*.2);this.add(`wood`,Q([o[0],a+.16,o[1]],[s[0],a+.11,s[1]],.045,.04,qc,5),`fine`)}let d=this.at(e,0,o/2);this.add(`cloth`,lc({w:i*2+.3,d:2.05,radius:.08,wobble:.06,ragged:.05,step:.9,rings:[[0,0],[.02,.09],[.1,.13]]},d[0],a+.18,d[1],e.yaw,Yc.clone().multiplyScalar(.72)))}},el=[[.22,.97,61,.36],[-.38,.92,37,.24],[.66,.75,23,.15],[-.81,.59,14.5,.09],[.08,1,9.1,.055],[.93,.37,5.7,.034],[-.52,.85,3.7,.021]],tl=4,nl=`
#ifndef CROSSING_WAVES
#define CROSSING_WAVES
const int WAVES = ${el.length};
const vec4 TRAIN[WAVES] = vec4[WAVES](${el.map(([e,t,n,r])=>{let i=Math.hypot(e,t);return`vec4(${[e/i,t/i,n,r].map(e=>e.toFixed(4)).join(`, `)})`}).join(`, `)});

/** Wave height from wind and storm. */
float waveScale() {
  return 0.5 + uWind.z * 1.1 + uStorm * 0.9;
}
/** Gusts: the sea is rougher in some places than in others. */
float seaPatch(vec2 p) {
  return 0.55 + 0.9 * texture2D(uNoiseTex, p * 0.0013 + uTime * 0.0008).r;
}
/** Crests of real waves bend and break off: the trains run through a gently crumpled plane. */
vec2 waveWarp(vec2 p) {
  return p + (texture2D(uNoiseTex, p * 0.0031 + 0.13).rg - 0.5) * 46.0 + (texture2D(uNoiseTex, p.yx * 0.011 + 0.57).gb - 0.5) * 13.0;
}
/** Trains are strong in some places and faint in others; one look at the noise serves two of them. */
vec2 trainsAt(vec2 p, int i) {
  vec4 n = texture2D(uNoiseTex, p * (0.0027 + 0.0011 * float(i)) + float(i) * 0.37);
  return 0.35 + 1.3 * smoothstep(0.3, 0.72, n.rg);
}
float waveHeight(vec2 at, float amp) {
  vec2 p = waveWarp(at);
  float h = 0.0;
  vec2 here = vec2(0.0);
  for (int i = 0; i < ${tl}; i++) {
    if (i % 2 == 0) here = trainsAt(at, i);
    float k = 6.2831853 / TRAIN[i].z;
    float f = k * dot(TRAIN[i].xy, p) - sqrt(9.81 * k) * uTime + float(i) * 1.7;
    float sn = sin(f);
    // Sharper crests, flatter troughs.
    h += (i % 2 == 0 ? here.x : here.y) * TRAIN[i].w * (sn + 0.22 * (sn * sn - 0.5));
  }
  return h * amp;
}
/**
 * Slope of the waves (xy) and how sharply they crest (z). Each train fades out as its
 * length nears the size of a pixel, so the far sea never shimmers.
 */
vec3 waveSlope(vec2 at, float amp, float foot) {
  vec2 p = waveWarp(at);
  vec2 g = vec2(0.0);
  float crest = 0.0;
  vec2 here = vec2(1.0);
  for (int i = 0; i < WAVES; i++) {
    float len = TRAIN[i].z;
    // From here on every train is finer than a pixel.
    if (foot > len * 0.5) break;
    if (i % 2 == 0) here = trainsAt(at, i);
    float k = 6.2831853 / len;
    // The short waves are bent less, or they would curl into rings.
    float f = k * dot(TRAIN[i].xy, i < ${tl} ? p : mix(at, p, 0.3)) - sqrt(9.81 * k) * uTime + float(i) * 1.7;
    float a = (i % 2 == 0 ? here.x : here.y) * TRAIN[i].w * k * amp * (1.0 - smoothstep(len * 0.12, len * 0.5, foot));
    g += a * cos(f) * TRAIN[i].xy;
    crest += a * sin(f);
  }
  return vec3(g, crest);
}
/** Wind ripples: three scales of a tileable normal map sliding over each other. */
vec2 rippleSlope(vec2 p, float foot, float dist, float rough) {
  vec2 r1 = texture2D(uWaterTex, p * 0.043 + vec2(0.0062, 0.0041) * uTime).rg - 0.5;
  vec2 r2 = texture2D(uWaterTex, vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) * 0.131 - vec2(0.013, -0.019) * uTime).rg - 0.5;
  vec2 g = r1 * 0.75 * (1.0 - smoothstep(0.9, 5.0, foot)) + r2 * 0.4 * (1.0 - smoothstep(0.3, 1.6, foot));
  if (dist < 90.0) g += (texture2D(uWaterTex, p * 0.47 + vec2(-0.052, 0.061) * uTime).rg - 0.5) * 0.3 * (1.0 - smoothstep(20.0, 90.0, dist));
  return -g * rough;
}
/** Lacy foam pattern, 0..1; close by it breaks up into bubbles. */
float foamLace(vec2 p, float dist) {
  float a = texture2D(uWaterTex, p * 0.055 + vec2(0.004, -0.003) * uTime).b;
  float b = texture2D(uWaterTex, p * 0.171 - vec2(0.007, 0.005) * uTime).b;
  float near = 1.0 - smoothstep(14.0, 60.0, dist);
  if (near <= 0.0) return a * 0.55 + b * 0.45;
  float c = texture2D(uWaterTex, p.yx * 0.61 + vec2(0.011, -0.009) * uTime).b;
  return mix(a * 0.55 + b * 0.45, a * 0.36 + b * 0.3 + c * 0.34, near);
}
/** Turns "how much foam there is here" into broken, lacy patches of it. */
float foamCover(float amount, float lace) {
  float edge = mix(0.98, 0.12, clamp(amount, 0.0, 1.0));
  return smoothstep(edge, edge + 0.3, lace) * smoothstep(0.0, 0.12, amount);
}
#endif
`,rl=`
attribute vec2 aBank; // metres from the nearer bank, 1 where the water flows
varying vec3 vWorld;
varying vec2 vBank;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vBank = aBank;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,il=`
${Ko}
${qo}
${Yo}
${Xo}
${nl}
uniform float uRed;
varying vec3 vWorld;
varying vec2 vBank;
void main() {
  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec2 p = vWorld.xz;
  float foot = max(length(fwidth(p)), 1e-4);
  float flow = vBank.y;
  // The current carries the ripples along; eddies turn beside the banks.
  vec2 q = p - vec2(0.9, 0.0) * uTime * flow;
  vec4 broad = texture2D(uNoiseTex, q * vec2(0.0045, 0.011));
  float rough = mix(0.05, 0.13 + uWind.z * 0.12 + uStorm * 0.14, flow) * (0.55 + 0.9 * broad.r);
  vec2 g = rippleSlope(q, foot, dist, rough);
  vec2 long1 = texture2D(uWaterTex, q * vec2(0.012, 0.031)).rg - 0.5;
  g += long1 * 0.09 * flow * (1.0 - smoothstep(6.0, 30.0, foot));
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 L = normalize(uLightDir);
  float F = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  F *= mix(1.0, 0.72, smoothstep(80.0, 900.0, dist));
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  vec3 refl = skyColor(R, uQuality > 0.4 ? 1.0 : 0.0);
  // The far bank with its trees lies dark in the water at low angles.
  float bankK = (1.0 - smoothstep(0.03, 0.16, R.y)) * flow;
  refl = mix(refl, vec3(0.1, 0.11, 0.06) * (uAmbientSky + uLightColor * 0.12), bankK * 0.6);
  // Brown-green with the silt it carries, clearer in the shallows.
  float deep = smoothstep(0.0, 26.0, vBank.x);
  vec3 body = mix(vec3(0.16, 0.14, 0.08), vec3(0.062, 0.078, 0.05), deep) * (0.8 + 0.4 * broad.g);
  body = mix(body, vec3(0.03, 0.085, 0.07), 1.0 - flow);
  // One of the signs was blood (7:133). Only the colour of the water hints at it, in drifting stains.
  float stain = smoothstep(0.0, 0.7, uRed * 1.5 - 0.6 + texture2D(uNoiseTex, q * 0.006 + 0.31).r * 0.9) * step(0.001, uRed);
  body = mix(body, vec3(0.17, 0.022, 0.016), stain * uRed * 0.9);
  vec3 light = uAmbientSky * 0.6 + uLightColor * max(L.y, 0.0) * 0.3;
  vec3 col = mix(body * light, refl, F);
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  col += uLightColor * min(pow(ndh, 420.0) * 2.4 + pow(ndh, 40.0) * 0.05, 4.0) * smoothstep(-0.02, 0.05, L.y) * (1.0 - uStorm * 0.85);
  // Lines of froth near the banks.
  float lace = foamLace(q * vec2(0.7, 1.6), dist);
  float froth = foamCover((1.0 - smoothstep(0.0, 2.4, vBank.x)) * 0.5 * flow, lace) * 0.5;
  col = mix(col, vec3(0.5, 0.47, 0.38) * light, froth);
  float edge = smoothstep(0.0, 1.6, vBank.x);
  gl_FragColor = vec4(applyFog(col, vWorld), mix(0.45, 1.0, edge));
  ${Zo}
}
`,al=class{constructor(e){F(this,`object`,new b),F(this,`material`,void 0),F(this,`red`,{value:0}),F(this,`target`,0),F(this,`rate`,1),this.object.name=`River`,this.material=new le({name:`River`,uniforms:{...e,uRed:this.red},vertexShader:rl,fragmentShader:il,transparent:!0});let t=[];for(let e=-7e3;e<5200;e+=e>-1900&&e<100?14:90)t.push(e);let n=[-1.3,-1.1,-1,-.92,-.8,-.55,-.25,0,.25,.55,.8,.92,1,1.1,1.3],r=[],i=[],a=[];t.forEach((e,t)=>{n.forEach((o,s)=>{if(r.push(e,Kt,qt(e)+o*92),i.push((1.02-Math.abs(o))*92,1),t&&s){let e=t*n.length+s,r=n.length;a.push(e-r-1,e-r,e-1,e-r,e,e-1)}})}),this.add(r,i,a,`river`);let{x0:o,x1:s,z0:c,z1:l}=Ec,u=xc+.28;this.add([o,u,c,s,u,c,s,u,l,o,u,l],[9,0,9,0,9,0,9,0],[0,2,1,0,3,2],`pool`)}add(e,t,n,r){let i=new fe;i.setAttribute(`position`,new je(e,3)),i.setAttribute(`aBank`,new je(t,2)),i.setIndex(n);let a=new f(i,this.material);a.name=r,a.renderOrder=9,a.userData.hotspot=`city`,this.object.add(a)}setRed(e,t){this.target=e,this.rate=1/Math.max(.05,t)}update(e){let t=this.target-this.red.value;this.red.value+=Math.sign(t)*Math.min(Math.abs(t),this.rate*e)}dispose(){for(let e of this.object.children)e.geometry.dispose();this.material.dispose()}},ol=G.soldier+1,sl=class{constructor(e){F(this,`object`,new b),F(this,`meshes`,void 0),F(this,`company`,void 0),F(this,`list`,[]);let{quality:t}=e,n=t.level===`high`?1.5:t.level===`medium`?1.9:2.5,r=[...e.people,zo(n),va(`cattle`,n,2.6),va(`goat`,n,2.8)],i=t.level===`high`?190:t.level===`medium`?120:60;this.company=new xa({uniforms:Wo(e.shared),models:r,capacity:i,distances:t.level===`high`?[14,40,110]:[9,28,80],shadows:t.shadows,ground:e.floor,materials:e.materials}),this.object.add(this.company.object),this.meshes=this.company.meshes;for(let e of this.meshes)e.userData.hotspot=`city`;let a=R(909),o=[[{x:$.x0+4,z:2893},{x:$.x1-4,z:2893}],[{x:$.x0+4,z:2901},{x:$.x1-4,z:2901}],[{x:bc-3,z:Sc.z1+3},{x:bc-3,z:$.z0+4}],[{x:bc+3,z:Sc.z1+3},{x:bc+3,z:$.z0+4}],[{x:-1190,z:2878},{x:bc,z:2877},{x:-610,z:2878}]],s=[3,2,3,3,5];for(let e of kc){let{xs:t,zs:n}=Ic(e);for(let n of t)o.push([{x:n,z:e.z0},{x:n,z:e.z1}]);for(let t of n)o.push([{x:e.x0,z:t},{x:e.x1,z:t}])}for(;s.length<o.length;)s.push(1);let c=s.reduce((e,t)=>e+t,0),l=()=>new M().setHex(Xi[Math.floor(a()*Xi.length)]).multiplyScalar(.9+a()*.25),u=Math.round(i*.14);for(let e=0;e<i-u-30;e++){let e=a()*c,t=0;for(;(e-=s[t])>0;)t++;let n=o[t],r=a(),i=r<.4?G.man:r<.62?G.woman:r<.78?G.jar:r<.92?G.bearer:ol,u=ma(a(),.94+a()*.12),d=Math.floor(a()*(n.length-1)),f=a(),p=.85+a()*.6;u.x=n[d].x+(n[d+1].x-n[d].x)*f,u.z=n[d].z+(n[d+1].z-n[d].z)*f,u.gait=1,i!==ol&&(u.stride=ha(p));let m=a()<.5?1:-1;this.list.push({w:u,model:i,tint:i===ol?new M(0xe6dccd):l(),path:n,leg:m>0?d+1:d,way:m,speed:p,side:(a()-.35)*1.7,still:!1})}let d=(e,t,n,r,i,o=1)=>{let s=ma(a(),o);[s.x,s.z,s.yaw]=[e,t,n],this.list.push({w:s,model:r,tint:i,path:null,leg:0,way:1,speed:0,side:0,still:!0})};for(let e=0;e<12;e++){let t=e%2?1:-1;d(bc+t*(6.8+(e>5?3:0)),Sc.z1+6+(e%6>>1)*4.4,-t*(Math.PI/2)*.8,G.soldier,l())}for(let e=0;e<18;e++){let t=e%2?1:-1;d(bc+t*(38+a()*9),Cc.z0+6+a()*46,-t*(Math.PI/2)+(a()-.5)*1.6,a()<.7?G.man:G.woman,l())}for(let e=0;e<u;e++){let t=e%3==2,n=(e%2?-1330:-470)+(a()-.5)*90;d(n,qt(n)-118-a()*34,a()*6.28,t?ol+2:ol+1,new M(t?0xe0d2c0:[0xffffff,0xd8b99a,0xb79a84][e%3]),.92+a()*.14)}}update(e,t,n){this.company.begin(n,t);for(let t of this.list)t.path&&e>0&&this.walk(t,e),this.company.add(t.model,t.w,t.tint);this.company.end()}walk(e,t){let n=e.path,{w:r}=e,i=n[e.leg],a=n[e.leg-e.way]??i,o=Math.hypot(i.x-a.x,i.z-a.z)||1,[s,c]=[(i.x-a.x)/o,(i.z-a.z)/o],[l,u]=[i.x-c*e.side,i.z+s*e.side],[d,f]=[l-r.x,u-r.z];if(Math.hypot(d,f)<1.2){let t=e.leg+e.way;t<0||t>=n.length?(e.way=e.way>0?-1:1,e.leg+=e.way):e.leg=t;return}r.yaw+=Ke(Math.atan2(d,f)-r.yaw)*Math.min(1,t*2.4);let p=e.speed*t;r.x+=Math.sin(r.yaw)*p,r.z+=Math.cos(r.yaw)*p,ga(r,p,t)}dispose(){this.company.dispose()}},cl=e=>new M().setHex(e),ll=cl(9070660),ul=cl(5980716),dl=cl(0xa58c52),fl=cl(0x9a8560),pl=cl(0xd6cab0),ml={length:15,beam:4.4,depth:1.5,rise:2.5,draft:.62},hl={length:5.6,beam:1.15,depth:.42,rise:.95,draft:.13},gl=(e,t)=>e.depth-e.draft+(e.rise-e.depth+e.draft)*Math.abs(t)**2.6,_l=(e,t)=>e.beam/2*Math.max(.02,1-Math.abs(t)**2.4),vl=(e,t)=>-e.draft+(e.rise*.86+e.draft)*Math.abs(t)**3.4;function yl(e,t,n){let r=Math.round(26*n),i=Math.round(12*n),a=[],o=[],s=e===hl?.1:.07;for(let t of[0,1])for(let n=0;n<=r;n++){let o=-1+2*n/r,c=_l(e,o)-t*Math.min(s,_l(e,o)*.5),l=gl(e,o),u=vl(e,o)+t*s;for(let t=0;t<=i;t++){let n=t/i*Math.PI;a.push(-Math.cos(n)*c,l-(l-u)*Math.sin(n)**.75,o*e.length/2)}}let c=i+1,l=(r+1)*c;for(let e of[0,1])for(let t=0;t<r;t++)for(let n=0;n<i;n++){let r=e*l+t*c+n;e?o.push(r,r+c,r+1,r+1,r+c,r+c+1):o.push(r,r+1,r+c,r+1,r+c+1,r+c)}for(let e of[0,i])for(let t=0;t<r;t++){let[n,r]=[t*c+e,(t+1)*c+e];e?o.push(n,n+l,r,r,n+l,r+l):o.push(n,r,n+l,r,r+l,n+l)}let u=new fe;return u.setAttribute(`position`,new je(a,3)),u.setIndex(o),u.computeVertexNormals(),X(u,t)}function bl(e,t,n,r,i,a){let o=Math.round(16*a),s=Math.round(12*a),c=[],l=[];for(let a=0;a<=s;a++)for(let u=0;u<=o;u++){let[d,f]=[u/o*2-1,a/s],p=n*(1-.08*f),m=(1-d*d)*Math.sin(Math.PI*(.12+f*.8));if(c.push(d*p,e+(t-e)*f-.12*(1-d*d)*(1-f),r+i*m),u<o&&a<s){let e=a*(o+1)+u;l.push(e,e+1,e+o+1,e+1,e+o+2,e+o+1)}}let u=new fe;return u.setAttribute(`position`,new je(c,3)),u.setIndex(l),u.computeVertexNormals(),X(u,pl)}function xl(e){let t=Te(e);for(let t of e)t.dispose();if(!t)throw Error(`boat geometry merge failed`);return t}function Sl(e,t){let n=ml,r=[yl(n,ll,t)],i=[],a=n.depth-n.draft-.42;for(let e=0;e<19;e++){let t=-.72+e/18*1.44;r.push(Z(_l(n,t)*1.86,.05,.54,0,a+Math.max(0,gl(n,t)-gl(n,0))*.7,t*n.length/2,0,ll.clone().multiplyScalar(.78+e*37%10*.035)))}for(let e of[-1,1])for(let t=0;t<20;t++){let[i,a]=[-.96+t*.096,-.96+(t+1)*.096];r.push(Q([e*_l(n,i),gl(n,i),i*n.length/2],[e*_l(n,a),gl(n,a),a*n.length/2],.075,.075,ul,6))}r.push(Q([0,0,1.1],[0,9.6,1],.15,.085,ul,9));for(let[e,t]of[[1.9,-1.6],[-1.9,-1.6],[0,6.9],[0,-6.8]])r.push(Q([e,gl(n,t*2/n.length),t],[0,9.3,1],.02,.02,fl,4));e?(r.push(Q([-4.1,9,1.28],[4.1,9,1.28],.09,.07,ul,7),Q([-4.3,2.35,1.28],[4.3,2.35,1.28],.08,.07,ul,7)),i.push(bl(2.4,8.95,4.15,1.35,1.15,t))):(r.push(Q([-4.1,2.6,1.3],[4.1,2.75,1.3],.09,.07,ul,7)),i.push(X(new me(.23,.2,7.8,9,10).rotateZ(Math.PI/2).translate(0,2.92,1.32),pl.clone().multiplyScalar(.86)))),i.push(Z(2.3,1.45,2.8,0,a+.05,-3.4,0,dl)),r.push(Z(2.5,.1,3,0,a+1.5,-3.4,0,ul));for(let e=0;e<6;e++)r.push(e%2?gc(-1+e%3*.95,a+.05,3.2+Math.floor(e/3)*.9,1,pl.clone().multiplyScalar(.75)):mc(e,-1+e%3*.95,a+.05,3.2+Math.floor(e/3)*.9,.95,e,cl(0xa8764e),10));for(let e of[-1,1])r.push(Q([e*1.1,2.7,-5.6],[e*1.75,-.5,-7.7],.055,.05,ul,6)),r.push(Z(.06,1.1,.42,e*1.78,-.75,-7.75,0,ul));return{wood:xl(r),cloth:xl(i)}}function Cl(e){let t=hl,n=[yl(t,dl,e)];for(let e=-3;e<=3;e++){let r=e*.24,i=_l(t,r)+.015;n.push(Q([-i,gl(t,r)+.015,r*t.length/2],[i,gl(t,r)+.015,r*t.length/2],.025,.025,fl,5))}return xl(n)}var wl=e=>new M().setHex(e),Tl=wl(0xd2bf9b),El=wl(0xe0d2b4),Dl=wl(0xddcfb3),Ol=wl(0xb59a72),kl=wl(0xbfab88),Al=wl(7032888),jl=wl(8148534),Ml=wl(854536),Nl=[0xd8ccb2,0xc3b394,0xb7a68a].map(wl),Pl=wl(0xa87f4c);function Fl(e,t,n,r){let i=r*1.25;return[[0,e],[n*.5,e+(t-i-e)*.5],[n,t-i-.25],[n-.14,t-i-.17],[n-.14,t-i-.03],[n,t-i],[n-r*.08,t-i*.7],[n-r*.3,t-i*.38],[n-r*.72,t-i*.12],[n-r,t],[n-r,t+r*.42],[n-r+.08,t+r*.42+.02]]}function Il(e,t,n,r,i,a,o){let s=[[i*1.5,0],[i*1.5,.2],[i*1.42,.27],[i*.93,.28],[i*1.02,.09*r],[i,.3*r],[i*.86,.74*r],[i*.93,.745*r],[i*.93,.76*r],[i*.84,.77*r],[i*.92,.79*r],[i*.92,.805*r],[i*.84,.81*r]];a?s.push([i*.9,.85*r],[i*1.12,.91*r],[i*1.62,.955*r],[i*1.66,.965*r],[i*.9,.968*r]):s.push([i*1.18,.84*r],[i*1.12,.89*r],[i*.82,.965*r]);let c=new p(s.map(([e,t])=>new Oe(e,t)),o),l=c.getAttribute(`position`);if(o>=20){for(let e=0;e<l.count;e++){let t=l.getY(e);if(t<.3||t>.965*r)continue;let n=Math.atan2(l.getZ(e),l.getX(e)),i=1+.045*Math.abs(Math.cos(n*4))-.03;l.setX(e,l.getX(e)*i),l.setZ(e,l.getZ(e)*i)}c.computeVertexNormals()}c.translate(e,t,n);let u=new Ce(i*1.7,.045*r,i*1.7).translate(e,t+.985*r,n);return[X(c,Tl),X(u,El)]}function Ll(e,t){let n=R(4096),r=t===`high`?24:t===`medium`?14:9,i=t===`low`?14:5,a=(t,n,r,a,o,s=Tl,c=.12)=>e.add(`masonry`,lc({w:t,d:n,rings:o,radius:c,wobble:.015,step:i},r,0,a,0,s)),o=(t,n,r,a,o,s=Dl)=>e.add(`adobe`,lc({w:t,d:n,rings:o,radius:.2,wobble:.03,step:i},r,0,a,0,s)),s=xc,c=Sc,l=bc;e.at(l,2740),a(c.x1-c.x0+6,c.z1-c.z0+6,l,(c.z0+c.z1)/2,[[0,6],[.35,s-.12],[.5,s]],kl);{let t=new Ce(12,3,17,1,1,8),n=t.getAttribute(`position`);for(let e=0;e<n.count;e++)n.getY(e)>0&&n.setY(e,1.5-(n.getZ(e)+8.5)/17*1.75);t.computeVertexNormals(),e.add(`masonry`,X(t.translate(l,s-1.49,c.z1+8.4),kl))}let u=s+8.2,d=(t,n,r,i)=>{let a=Math.hypot(r-t,i-n),s=Math.max(1,Math.round(a/34));for(let c=0;c<s;c++){let[l,d]=[t+(r-t)*(c+.5)/s,n+(i-n)*(c+.5)/s];e.at(l,d);let f=Math.abs(r-t)>Math.abs(i-n),p=a/s+.2;o(f?p:3,f?3:p,l,d,dc(7,u,.35,.3),Ol);let[m,h]=[t+(r-t)*c/s,n+(i-n)*c/s];o(4.4,4.4,m,h,dc(7,u+1.1,.4,.3),Ol)}};d(c.x0,c.z0,c.x1,c.z0),d(c.x1,c.z0,c.x1,c.z1),d(c.x0,c.z1,c.x0,c.z0),d(c.x1,c.z1,l+34,c.z1),d(l-34,c.z1,c.x0,c.z1),e.at(l,c.z1);for(let t of[-1,1]){a(31,9.5,l+t*20.5,c.z1-1,Fl(s-1.6,s+24,2.1,1.15),Tl,.3);for(let n of[12,27]){let r=l+t*n,i=c.z1+4.4;e.add(`wood`,Q([r,s-1.5,i],[r,s+31,i-.6],.24,.12,jl,9));let a=fc([[r+.1,s+26.2,i-.5],[r+.1,s+30.6,i-.6],[r+3.4,s+29.4,i-.2],[r+3.7,s+25.7,i+.2]],.35,0,Nl[0],t*n);e.add(`cloth`,a)}}a(11.5,7.6,l,c.z1-1,Fl(s+12.6,s+17.4,0,.8));for(let t of[-1,1]){a(1.4,7.4,l+t*5.6,c.z1-1,[[0,s-.5],[0,s+12.8]],El);for(let r=0;r<6;r++)e.add(`wood`,Z(.16,11.6,.62,l+t*4.75,s,c.z1-3.9+r*.66,0,jl.clone().multiplyScalar(.8+n()*.35)))}let f=Cc,p=8.6,m=[];for(let e=f.x0;e<=f.x1+.1;e+=100/15)m.push([e,f.z0]),Math.abs(e-l)>9&&m.push([e,f.z1]);for(let e=f.z0+7.5;e<f.z1-4;e+=7.5)m.push([f.x0,e],[f.x1,e]);for(let[t,n]of m){e.at(t,n);for(let i of Il(t,s,n,p,.62,!1,r))e.add(`stone`,i)}e.at(l,(f.z0+f.z1)/2);let h=(e,t,n,r)=>a(e,t,n,r,Fl(s+p,s+p+1.7,0,.35),El);h(f.x1-f.x0+9,5.4,l,f.z0-1.6);for(let e of[-1,1])h(5.4,f.z1-f.z0+2,l+e*((f.x1-f.x0)/2+1.8),(f.z0+f.z1)/2),h((f.x1-f.x0)/2-7,5,l+e*((f.x1-f.x0)/4+5),f.z1+1.2),o(1.4,f.z1-f.z0+4,l+e*((f.x1-f.x0)/2+5),(f.z0+f.z1)/2,dc(s-.5,s+p+.2,.1,.1));let g=wc;e.at(l,(g.z0+g.z1)/2);let _=g.x1-g.x0;a(_,g.z1-g.z0-9,l,(g.z0+g.z1)/2-4.5,Fl(s-.5,s+13.8,.8,.9),Tl,.2),a(_*.4,g.z1-g.z0-4,l,(g.z0+g.z1)/2-1,Fl(s+13,s+19.4,.3,.9),El,.2);for(let t=0;t<9;t++){let n=g.x0+5+t*(_-10)/8,i=Math.abs(t-4)<1.5;for(let t of Il(n,s,g.z1-2.6,i?17:12,i?1.25:.95,!0,r))e.add(`stone`,t);t!==4&&e.add(`dark`,Z(2.6,1.6,.3,n,s+9.6,g.z1-9.05,0,Ml),`main`,.5)}a(_*.4,5,l,g.z1-2.6,Fl(s+17,s+19.4,0,.9),El,.2);for(let e of[-1,1])a(_*.3+.4,5,l+e*_*.35,g.z1-2.6,Fl(s+12,s+13.8,0,.7),El,.2);e.add(`dark`,Z(6.2,10.5,.4,l,s,g.z1-8.95,0,Ml),`main`,.8),a(8.6,1,l,g.z1-8.9,Fl(s+10.4,s+12.6,0,.5),El);for(let e of[-1,1])a(1.2,1,l+e*3.7,g.z1-8.9,[[0,s-.2],[0,s+10.5]],El);for(let e=0;e<3;e++)a(16-e*1.4,2.4,l,g.z1+1.8-e*.55,[[0,s-.3],[0,s+.16*(e+1)]],El);let v=(t,r,a,c,l,u,d)=>{e.at(t,r),o(a,c,t,r,[[0,l],[.12,l+u*.6],[.2,l+u+.55],[.2,l+u+.95],[.32,l+u+1.02],[.62,l+u+1],[.68,l+u]]),e.add(`masonry`,lc({w:a+.12,d:c+.12,radius:.2,wobble:0,step:i,rings:[[0,l+u-.05],[-.12,l+u+.3],[-.12,l+u+.42],[.3,l+u+.42]]},t,0,r,0,Pl.clone().lerp(Dl,.45)));for(let i of d){let o=i%2==0,d=o?a:c,f=Math.floor(d/3.6);for(let p=0;p<f;p++){let m=-d/2+d*(p+.5)/f,h=(o?c:a)/2-.05,[g,_]=i===0?[t+m,r-h]:i===2?[t+m,r+h]:i===1?[t+h,r+m]:[t-h,r+m],v=o?0:Math.PI/2,y=+(n()<.6),b=l<=s+.1&&p===Math.floor(f/2),[x,S,C]=b?[1.5,2.6,0]:[.95,1.15,u*.52];if(e.add(`dark`,Z(x,S,.16,g,l+C,_,v,Ml),`main`,y),e.add(`stone`,Z(x+.5,.24,.42,g,l+C+S,_,v,El),`fine`),!b){e.add(`stone`,Z(x+.4,.14,.4,g,l+C-.14,_,v,El),`fine`);for(let t of[-.24,0,.24])e.add(`wood`,Z(o?.05:.22,S,o?.22:.05,o?g+t:g,l+C,o?_:_+t,0,jl),`fine`)}}}},y=(t,n,r,i,a,o)=>{e.at(t,n);let s=[];for(let[o,c]of[[-1,1],[1,1],[1,-1],[-1,-1]]){let[l,u]=[t+o*r/2,n+c*i/2];e.add(`wood`,Q([l,a-.05,u],[l,a+2.7-c*.15,u],.09,.07,jl,7)),s.push([l,a+2.66-c*.15,u])}e.add(`cloth`,fc(s,.42,.32,Nl[o%Nl.length],o*3.1))};for(let t of[-1,1]){v(l+t*32,2648,44,26,s,6.2,[0,1,2,3]),v(l+t*38,2645,24,18,s+6.2,4.6,[0,1,2,3]),y(l+t*19,2648,9,6,s+6.2,2+t),y(l+t*41,2643,8,7,s+10.8,5+t),v(l+t*68,2640,17,40,s,5.2,[1,2,3]),e.at(l+t*32,2664);for(let n=0;n<7;n++)for(let i of Il(l+t*32-18+n*6,s,2664.6,4.9,.34,!0,Math.max(8,r-8)))e.add(`stone`,i);a(40,4.4,l+t*32,2663.4,Fl(s+4.9,s+5.8,0,.25),El)}v(l,2632,18,16,s,9.4,[0,1,2,3]),y(l,2632,9,8,s+9.4,1);for(let r=0;r<7;r++){let i=2690+r*7.4;e.at(-977,i);let a=new me(3.4,3.4,30,t===`low`?10:18,6,!1,-Math.PI/2,Math.PI).rotateX(-Math.PI/2).rotateY(Math.PI/2);a.scale(1,.72,1),e.add(`adobe`,X(a.translate(-977,s+2.5,i),Ol)),o(30.4,7.2,-977,i,dc(s-.4,s+2.7,.02,.1),Ol),e.add(`dark`,Z(1.3,2.1,.2,-961.75,s,i,Math.PI/2,Ml),`main`,0);for(let t=0;t<3;t++)e.add(`clay`,mc(t,-960.6+n()*.5,s,i+1.4+t*.8,.8+n()*.4,n()*6,Pl,12),`fine`)}e.at((Ec.x0+Ec.x1)/2,(Ec.z0+Ec.z1)/2);let[b,x]=[Ec.x1-Ec.x0,Ec.z1-Ec.z0],[S,C]=[(Ec.x0+Ec.x1)/2,(Ec.z0+Ec.z1)/2];for(let e of[-1,1])a(1.2,x+2.4,S+e*(b/2+.6),C,dc(s-.5,s+.5,.02,.08),El),a(b,1.2,S,C+e*(x/2+.6),dc(s-.5,s+.5,.02,.08),El);e.at(l,2856),e.add(`masonry`,Z(14,.4,$.z0-c.z1-12,l,Oc-.4,($.z0+c.z1)/2+7,0,kl));for(let t=0;t<4;t++){let n=($.x1-$.x0)/4,r=$.x0+n*(t+.5);e.at(r,$.z1),a(n+.05,$.z1-$.z0,r,($.z0+$.z1)/2,[[0,Kt-4],[.12,Dc-.3],[-.12,Dc-.28],[-.12,Dc-.03],[0,Dc]],kl,.05)}e.at(l,$.z1);for(let e=0;e<12;e++)a(18,.62,l,$.z1+.25+e*.55,[[0,Kt-3],[0,Dc-.36*(e+1)]],Tl,.03);for(let t=0;t<12;t++){let n=$.x0+6+t*12;Math.abs(n-l)<11||(e.at(n,$.z1),e.add(`wood`,Q([n,Dc-.4,$.z1-.7],[n,Dc+.95,$.z1-.7],.17,.14,Al,9)),e.add(`wood`,X(new we(.19,.035,6,14).rotateX(Math.PI/2).translate(n,Dc+.55,$.z1-.7),wl(0x9a8560)),`fine`))}for(let t=0;t<16;t++){let t=$.x0+8+n()*($.x1-$.x0-16);if(Math.abs(t-l)<12)continue;let r=$.z0+3+n()*11;e.at(t,r);for(let i=0;i<5;i++)e.add(`clay`,mc(i,t+i%3*.72,Dc-.01,r+Math.floor(i/3)*.7,.75+n()*.35,n()*6,[Pl,wl(0xa8764e),wl(9397317)][i%3],12),`fine`)}}var Rl=78,zl=class{constructor(){F(this,`groups`,new Map),F(this,`key`,`0,0`)}at(e,t){this.key=`${Math.round(e/Rl)},${Math.round(t/Rl)}`}add(e,t,n=`main`,r=0){e===`dark`&&t.setAttribute(`aGlow`,new k(new Float32Array(t.getAttribute(`position`).count).fill(r),1));let i=`${this.key}|${e}|${n}`,a=this.groups.get(i);a||this.groups.set(i,a={kind:e,tier:n,list:[]}),a.list.push(t)}build(){let e=[];for(let{kind:t,tier:n,list:r}of this.groups.values()){let i=Te(r);for(let e of r)e.dispose();if(!i)throw Error(`could not merge ${t}`);i.computeBoundingSphere(),e.push({kind:t,tier:n,geometry:i})}return this.groups.clear(),e}},Bl=2300,Vl=150,Hl=class{constructor(e,t,n){F(this,`shared`,void 0),F(this,`quality`,void 0),F(this,`object`,new b),F(this,`pickables`,[]),F(this,`river`,void 0),F(this,`folk`,null),F(this,`fine`,[]),F(this,`materials`,[]),F(this,`glow`,{value:0}),F(this,`boats`,[]),F(this,`boatMeshes`,[]),F(this,`floor`,void 0),F(this,`m`,new l),F(this,`q`,new T),F(this,`e`,new te),F(this,`at`,new j),F(this,`one`,new j(1,1,1)),this.shared=e,this.quality=t,this.object.name=`City`,this.floor=(e,t)=>Ac(n(e,t),e,t);let r=new zl;new $c(r,n,t.level,Bc(n).houses),Ll(r,t.level);let i=new Map;for(let{kind:e,tier:n,geometry:a}of r.build()){let r=i.get(e);r||i.set(e,r=this.surface(e));let o=new f(a,r);o.name=`city-${e}`,o.castShadow=t.shadows&&n===`main`&&e!==`dark`&&e!==`clay`,as(o),o.receiveShadow=!0,o.userData.hotspot=`city`,this.object.add(o),n===`fine`?this.fine.push(o):this.pickables.push(o)}this.river=new al(e),this.object.add(this.river.object),this.makeBoats()}surface(e,t=`position.y - ${9 .toFixed(1)}`){let n=e===`dark`,r=oc(Wo(this.shared),e,{above:t,...n&&{vertexPars:`attribute float aGlow;
varying float vGlow;`,vertexPosition:`vGlow = aGlow;`,fragmentPars:`varying float vGlow;
uniform float uLamp;`,emissive:`totalEmissiveRadiance += vec3(1.0, 0.5, 0.18) * 1.5 * vGlow * uLamp;`,uniforms:{uLamp:this.glow}}});return r.customProgramCacheKey=()=>`city:${e}:${t}`,this.materials.push(r),r}populate(e,t){this.folk?.dispose(),this.folk=new sl({shared:this.shared,quality:this.quality,materials:t,people:e,floor:this.floor}),this.object.add(this.folk.object)}makeBoats(){let e=this.quality.level===`high`?1.2:this.quality.level===`medium`?.9:.6,t=this.surface(`wood`,`position.y + 0.5`),n=this.surface(`cloth`,`position.y + 0.5`),r=R(6060);for(let e=0;e<6;e++)this.boats.push({kind:0,x:-1575+e*235+r()*40,off:e%2?-14-r()*20:8+r()*34,yaw:0,speed:(e%2?1:-1)*(1.1+r()*.7),seed:r()*9});for(let e of[-960,-938,-862,-840])this.boats.push({kind:1,x:e,off:$.z1+3.1-qt(e),yaw:Math.PI/2+(r()-.5)*.06,speed:0,seed:r()*9});for(let e=0;e<11;e++)this.boats.push({kind:2,x:-1640+e*142+r()*60,off:(r()<.6?-1:1)*(52+r()*24),yaw:r()*6.28,speed:e%3?0:.35,seed:r()*9});[Sl(!0,e),Sl(!1,e),{wood:Cl(e),cloth:null}].forEach((e,r)=>{let i=this.boats.filter(e=>e.kind===r).length,a=[];for(let[o,s]of[[e.wood,t],[e.cloth,n]]){if(!o)continue;let e=new ue(o,s,i);e.frustumCulled=!1,e.castShadow=this.quality.shadows,as(e),e.receiveShadow=!0,e.name=`boat-${r}`,e.userData.hotspot=`city`,this.object.add(e),a.push(e)}this.boatMeshes.push(a)})}sail(e,t){let n=[0,0,0];for(let r of this.boats){r.x+=r.speed*e,r.x>-80&&(r.x=-1720),r.x<-1720&&(r.x=-80);let i=(qt(r.x+4)-qt(r.x-4))/8,a=r.speed?r.speed>0?Math.atan2(1,i):Math.atan2(-1,-i):r.yaw+.04*Math.sin(t*.23+r.seed),o=.022*Math.sin(t*.9+r.seed)+(r.kind===0?.03:0);this.q.setFromEuler(this.e.set(.012*Math.sin(t*.7+r.seed*2),a,o,`YXZ`)),this.at.set(r.x,Kt+.05*Math.sin(t*.8+r.seed),qt(r.x)+r.off),this.m.compose(this.at,this.q,this.one);for(let e of this.boatMeshes[r.kind])e.setMatrixAt(n[r.kind],this.m);n[r.kind]++}for(let e of this.boatMeshes)for(let t of e)t.instanceMatrix.needsUpdate=!0,t.boundingSphere=null}update(e,t){let n=e.camera.position,{x:r,z:i}=V.city;if(this.object.visible=Math.hypot(n.x-r,n.z-i)<Bl,this.object.visible){this.glow.value=t,this.river.update(e.dt),this.sail(e.dt,e.time),this.folk?.update(e.dt,e.time,e.camera);for(let e of this.fine){let t=e.geometry.boundingSphere;e.visible=t.center.distanceTo(n)<t.radius+Vl}}}dispose(){this.folk?.dispose(),this.river.dispose(),this.object.traverse(e=>{let t=e;t.isMesh&&t.geometry.dispose(),e.isInstancedMesh&&e.dispose()});for(let e of this.materials)e.dispose();this.object.removeFromParent()}},Ul=e=>new M().setHex(e),Wl=Ul(7296057),Gl=Ul(9271900),Kl=[0xa8764e,0xb48a63,9397317].map(Ul),ql=[0xc9bb9e,0xa38c6c,0xb7a68a,9274743].map(Ul),Jl=Ul(0xb39a63),Yl=[8020814,9270363,0xa98f70,0xc2ad90,0xd6c5a6,9931130,6706245],Xl=[{length:6.2,depth:3.9,ridge:2.15,front:1.55,back:.7,ridgeAt:.35,poles:3,closed:.18},{length:4,depth:3.4,ridge:2.05,front:.55,back:.35,ridgeAt:0,poles:2,closed:.5},{length:4.9,depth:4.6,ridge:2.2,front:1.85,back:.85,ridgeAt:-.2,poles:2,closed:.28}];function Zl(e,t,n,r){let i=[],a=[],o=[];for(let o=0;o<=t;o++)for(let s=0;s<=e;s++){i.push(...n(s/e,o/t));let c=r(s/e,o/t);a.push(c,c,c)}let s=e+1;for(let n=0;n<t;n++)for(let t=0;t<e;t++){let e=n*s+t;o.push(e,e+s,e+1,e+1,e+s,e+s+1)}let c=new fe;return c.setAttribute(`position`,new je(i,3)),c.setIndex(o),c.computeVertexNormals(),X(c,new M(1,1,1)),c.setAttribute(`color`,new je(a,3)),c}function Ql(e,t,n,r){let i=R(t),{length:a,depth:o,ridge:s,front:c,back:l,ridgeAt:u,poles:d,closed:f}=e,p=u,[m,h]=[o/2,-o/2],g=Array.from({length:d},(e,t)=>-a/2+.55+t*(a-1.1)/Math.max(1,d-1)),_=(a-1.1)/Math.max(1,d-1),v=e=>{let t=(e+a/2-.55)/_,n=Math.max(0,Math.abs(e)-(a/2-.55))/.55;return s-.2*Math.sin(Math.PI*Math.min(1,Math.max(0,t-Math.floor(t))))**2*(t>0&&t<d-1)-n*n*.42},y=(e,t)=>{let n=Math.max(2,Math.round(a/2)),r=(e+a/2)/a*n;return t-.13*Math.sin(Math.PI*(r-Math.floor(r)))*Math.min(1,t)},b=(e,n)=>{let r=n>=p,i=r?(n-p)/(m-p):(p-n)/(p-h),a=v(e);return a+(y(e,r?c:l)-a)*(1-(1-i)**1.35)+(z.noise(e*1.1+t,n*1.4)*.05+z.noise(e*3.1,n*2.3+t)*.018)*Math.min(1,i*3+.3)},x=e=>{let n=Math.floor((e+9)/.56),r=(e+9)/.56-n;return(.86+.26*((n*.618+t*.37)%1+0))*(r<.09?.72:1)};r(`cloth`,Zl(Math.round(18*n),Math.round(16*n),(e,t)=>{let n=(e-.5)*a,r=h+t*o;return[n*(1-.05*Math.sin(Math.PI*t)),b(n,r),r*(1-.045*Math.sin(Math.PI*e))]},(e,t)=>x(h+t*o)));let S=(e,i,a,o=0)=>{let s=Math.hypot(i[0]-e[0],i[1]-e[1]),[c,l]=[(i[1]-e[1])/s,-(i[0]-e[0])/s];r(`cloth`,Zl(Math.max(4,Math.round(s*6*n)),Math.max(3,Math.round(6*n)),(n,r)=>{let u=e[0]+(i[0]-e[0])*n,d=e[1]+(i[1]-e[1])*n,f=b(u,d)-.02,p=(Math.sin(n*s*a+t)*.055+z.noise(n*s*1.7+t,r*1.2)*.07)*r+o*r*r;return[u+c*(p+.1*r),f*(1-r)-.04*r,d+l*(p+.1*r)]},(e,n)=>.94+.12*Math.sin(e*s*a+t)*n-.1*n))},C=a/2-.04;S([C,m-.05],[C,h+.05],5.5),S([-C,h+.05],[-C,m-.05],5),S([C,h+.04],[-C,h+.04],5.2);let w=a*f;f>=.5?(S([-C,m-.04],[-.45,m-.04],5.4),S([.62,m-.04],[C,m-.04],6.2,.35)):w>.3&&(S([-C,m-.04],[-C+w,m-.04],6),S([C-w*.7,m-.04],[C,m-.04],5.6,.2));for(let e of g)r(`wood`,Q([e+.03,-.1,p],[e,v(e)+.1,p],.05,.038,Wl,7));let T=Math.max(2,Math.round(a/2));for(let e=0;e<=T;e++){let t=-a/2+e/T*a;for(let[e,n,i]of[[m,c,1],[h,l,-1]]){let a=b(t,e);n>.9&&r(`wood`,Q([t,-.1,e],[t,a+.03,e],.036,.03,Wl,6));let o=.8+n*.75,s=t*(1+.08*Math.sign(t));r(`wood`,Q([t,a,e],[s,.05,e+i*o],.011,.011,Gl,4)),r(`wood`,Q([s,-.1,e+i*o],[s,.17,e+i*(o+.07)],.024,.02,Wl,5))}}for(let e of[-1,1])r(`wood`,Q([e*a/2,b(e*a/2,p),p],[e*(a/2+1.5),.05,p],.011,.011,Gl,4)),r(`wood`,Q([e*(a/2+1.5),-.1,p],[e*(a/2+1.57),.17,p],.024,.02,Wl,5));r(`wood`,Z(a*.72,.03,o*.6,0,0,-.15,0,Jl.clone().multiplyScalar(.82)));for(let e=0;e<3;e++)r(`wood`,X(new me(.17,.17,.95,10).rotateZ(Math.PI/2).translate(-a/2+.95+e%2*.1,.18+(e===2?.28:0),h+.62+(e===1?.36:e===2?.18:0)),ql[e%ql.length]));for(let e=0;e<3;e++)r(`wood`,gc(a/2-.65-e*.5,0,h+.6+i()*.25,.8+i()*.35,ql[Math.floor(i()*ql.length)]));let E=m+.35;for(let e=0;e<3;e++)r(`clay`,mc(Math.floor(i()*3),a/2-.5-e*.52,-.02,E+i()*.3,.5+i()*.32,i()*6,Kl[Math.floor(i()*Kl.length)],12));r(`clay`,hc(-a/2+.6,-.01,E+.2,.28,.3,Jl))}var $l=e=>new M().setHex(e),eu=class{constructor(e,t,n){F(this,`shared`,void 0),F(this,`ground`,void 0),F(this,`object`,new b),F(this,`pickables`,[]),F(this,`materials`,new Map),F(this,`flames`,void 0),F(this,`lights`,[]),this.shared=e,this.ground=n,this.object.name=`Camp`;let r=t.level===`high`?1.25:t.level===`medium`?.9:.6;this.tents(t,r),this.hearths(t),this.flames=new Ho(Wo(e),cn.length*5),this.object.add(this.flames.mesh)}material(e){let t=this.materials.get(e);return t||(t=ns(oc(Wo(this.shared),e,{above:`position.y`}),this.shared,{key:`camp-${e}`,passageLighting:!1}),this.materials.set(e,t)),t}add(e,t){e.castShadow=t,as(e),e.receiveShadow=!0,e.userData.hotspot=`encampment`,this.object.add(e),this.pickables.push(e)}tents(e,t){let n=new l,r=new j,i=new T,a=new j,o=new j(0,1,0),s=new M,c=un();Xl.forEach((l,u)=>{let d=c.filter((e,t)=>t%Xl.length===u),f=new Map;Ql(l,11+u*7,t,(e,t)=>{let n=f.get(e);n?n.push(t):f.set(e,[t])});for(let[t,c]of f){let l=Te(c);for(let e of c)e.dispose();if(!l)throw Error(`tent geometry merge failed`);let f=new ue(l,this.material(t),d.length);d.forEach((e,c)=>{n.compose(r.set(e.x,this.ground(e.x,e.z)-.03,e.z),i.setFromAxisAngle(o,e.rotation),a.setScalar(e.scale)),f.setMatrixAt(c,n),t===`cloth`&&f.setColorAt(c,s.setHex(Yl[Math.floor(e.tint*Yl.length)%Yl.length]))}),f.computeBoundingSphere(),f.name=`tent-${u}-${t}`,this.add(f,e.shadows&&t!==`clay`)}})}hearths(e){let t=R(77),n={stone:[],wood:[],clay:[]};cn.forEach((e,r)=>{let i=this.ground(e.x,e.z);for(let a=0;a<11;a++){let o=a/11*Math.PI*2+t()*.2,s=new h(.15+t()*.07,2),c=s.getAttribute(`position`),[l,u,d]=[.8+t()*.6,.6+t()*.4,.8+t()*.5];for(let e=0;e<c.count;e++){let t=1+.12*Math.sin(c.getX(e)*23+a)*Math.cos(c.getZ(e)*19+r);c.setXYZ(e,c.getX(e)*l*t,c.getY(e)*u*t,c.getZ(e)*d*t)}s.computeVertexNormals(),s.translate(e.x+Math.cos(o)*.82,i+.05,e.z+Math.sin(o)*.82),n.stone.push(X(s,$l(7300699).multiplyScalar(.7+t()*.5)))}for(let t=0;t<5;t++){let r=t/5*Math.PI*2+.4;n.wood.push(Q([e.x+Math.cos(r)*.55,i+.03,e.z+Math.sin(r)*.55],[e.x+Math.cos(r+2.7)*.1,i+.34,e.z+Math.sin(r+2.7)*.1],.055,.045,$l(2892058),7))}n.wood.push(..._c(e.x+2.1,i,e.z-1.3,.6+r,2,.9,$l(8020036),t)),n.clay.push(mc(2,e.x-1.2,i-.02,e.z+.7,.55,1,$l(8215104),16),mc(1,e.x-1.65,i-.02,e.z+.2,.62,2,$l(0xa8764e),14))});for(let e of[`stone`,`wood`,`clay`]){let t=Te(n[e]);for(let t of n[e])t.dispose();if(!t)throw Error(`hearth geometry merge failed`);let r=new f(t,this.material(e));r.name=`hearth-${e}`,this.add(r,!1)}for(let t of cn.slice(0,e.level===`low`?1:3)){let e=new be(0xff9a4a,0,60,1.7);e.position.set(t.x,this.ground(t.x,t.z)+1.7,t.z),this.lights.push(e),this.object.add(e)}}update(e,t,n){let r=Math.hypot(n.x+70,n.z-300)<1500;this.object.visible=r,this.flames.begin(),r&&t>.05&&cn.forEach((e,n)=>{let r=this.ground(e.x,e.z)+.12;for(let i=0;i<5;i++){let a=i/5*Math.PI*2+n,o=i?.27:0;this.flames.add(e.x+Math.cos(a)*o,r,e.z+Math.sin(a)*o,(i?.85:1.5)*Math.min(1,t*1.6),(n*.31+i*.17)%1)}}),this.flames.end(),this.lights.forEach((n,r)=>{n.intensity=t*95*(.82+.14*Math.sin(e*9.1+r*1.7)*Math.sin(e*5.3+r*3.6)+.06*Math.sin(e*23+r))})}dispose(){this.flames.dispose();for(let e of this.object.children){let t=e;t.isMesh&&t.geometry.dispose(),e.isInstancedMesh&&e.dispose(),e.isPointLight&&e.dispose()}for(let e of this.materials.values())e.dispose();this.object.removeFromParent()}},tu=`
uniform sampler2D uNoiseTex;
uniform sampler2D uGroundTex;
uniform sampler2D uRockTex;
vec3 gdBump;
float gdNear, gdMid, gdClose, gdTussock, gdRockiness;
vec4 gdBroad, gdPatchy, gd0, gd1, gd2;
vec2 gdP, gdP2;

void gdInit(vec3 p, float camD) {
  gdP = p.xz;
  gdP2 = vec2(p.x * 0.8 - p.z * 0.6, p.x * 0.6 + p.z * 0.8);
  gdNear = 1.0 - smoothstep(18.0, 120.0, camD);
  gdMid = 1.0 - smoothstep(160.0, 900.0, camD);
  gdClose = 1.0 - smoothstep(6.0, 38.0, camD);
  gdBroad = texture2D(uNoiseTex, gdP * 0.0061);
  gdPatchy = texture2D(uNoiseTex, gdP * 0.037 + gdBroad.rg * 0.2);
  gd1 = texture2D(uGroundTex, gdP * 0.31);
  gd2 = texture2D(uGroundTex, gdP2 * 0.067);
  gd0 = texture2D(uGroundTex, gdP2 * 1.07);
  gdTussock = texture2D(uNoiseTex, gdP2 * 0.19).a;
  gdRockiness = 0.0;
}

/** Colour of soil and low growth. grass: how much is covered here; lawn: how closely. */
vec3 gdSoil(vec3 cover, vec3 soilA, vec3 soilB, float grass, float lawn) {
  vec3 soil = mix(soilA, soilB, gdPatchy.r);
  vec3 c = cover * mix(vec3(0.8, 0.86, 0.74), vec3(1.2, 1.11, 1.0), smoothstep(0.25, 0.75, gdBroad.g));
  vec3 ground = mix(mix(c, soil, lawn * 0.75), c, grass);
  ground *= mix(1.0, 0.68 + gd1.b * 0.64, gdNear) * mix(1.0, 0.8 + gd2.b * 0.4, gdMid) * mix(1.0, 0.72 + gd0.b * 0.56, gdClose);
  ground *= mix(1.0, 0.74 + gdTussock * 0.52, gdMid * grass * lawn);
  vec3 pebble = mix(soilA, soilB, gdPatchy.a) * vec3(1.02, 1.06, 1.14) * (0.75 + gd1.b * 0.6);
  ground = mix(ground, pebble, gd1.a * gdNear * (1.0 - grass) * 0.55);
  ground = mix(ground, pebble * 0.95, gd0.a * gdClose * (1.0 - grass) * 0.4);
  gdBump = vec3(gd1.r - 0.5, 0.0, gd1.g - 0.5) * gdNear * mix(0.62, 0.5, grass);
  gdBump += vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * gdMid * 0.6 + vec3(gd0.r - 0.5, 0.0, gd0.g - 0.5) * gdClose * 0.55;
  return ground;
}

/** Layered, cracked rock: projected from the two steepest sides and from above. */
void gdRock(vec3 p, vec3 N, float rock, vec3 dark, vec3 pale, inout vec3 ground) {
  gdRockiness = rock;
  if (rock < 0.002) return;
  vec3 an = abs(N);
  an = an * an * an;
  an /= an.x + an.y + an.z;
  vec4 rx = texture2D(uRockTex, p.zy * vec2(0.021, 0.027));
  vec4 rz = texture2D(uRockTex, p.xy * vec2(0.021, 0.027));
  vec4 ry = texture2D(uRockTex, p.xz * 0.026);
  vec4 r = rx * an.x + rz * an.z + ry * an.y;
  vec4 fx = texture2D(uRockTex, p.zy * 0.117);
  vec4 fz = texture2D(uRockTex, p.xy * 0.117);
  vec4 fine = mix(fz, fx, an.x / max(an.x + an.z, 1e-3));
  // Beds of harder and softer stone: the hard ones stand out as ledges.
  float bedY = p.y * 0.021 + (gdBroad.r - 0.5) * 0.45 + gdPatchy.r * 0.04;
  float bed = smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY)).r);
  float fold = texture2D(uNoiseTex, p.xz * 0.0027, 3.0).r - 0.5;
  float thinY = p.y * 0.094 + fold * 2.6 + (r.b - 0.5) * 0.06;
  float thinBeds = texture2D(uNoiseTex, vec2(0.57, thinY)).g;
  float thinAbove = texture2D(uNoiseTex, vec2(0.57, thinY + 0.02)).g;
  float bedAbove = smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY + 0.016)).r);
  float ledges = (bed - bedAbove) * 0.9 + (thinBeds - thinAbove) * 1.9 * gdMid;
  vec3 stone = mix(dark, pale, bed) * (0.5 + r.b * 0.95) * mix(1.0, 0.6 + fine.b * 0.8, gdNear) * (0.88 + thinBeds * 0.24);
  stone *= mix(0.55, 1.0, r.a) * mix(1.0, mix(0.65, 1.0, fine.a), gdNear) * (1.0 + clamp(ledges, -0.45, 0.3));
  stone = mix(stone, stone * vec3(1.18, 0.98, 0.8), smoothstep(0.45, 0.75, gdPatchy.g));
  // Soil and scree settle on the flatter shelves.
  float shelf = smoothstep(0.8, 0.94, N.y) * smoothstep(0.35, 0.65, gdPatchy.g + gd2.b * 0.3);
  gdRockiness *= 1.0 - shelf * 0.75;
  ground = mix(ground, stone, gdRockiness);
  vec3 rb = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y;
  vec3 rf = vec3(0.0, fx.g - 0.5, fx.r - 0.5) * an.x + vec3(fz.r - 0.5, fz.g - 0.5, 0.0) * an.z;
  gdBump = mix(gdBump, rb * 1.5 * mix(0.4, 1.0, gdMid) + rf * gdNear * 0.9 + vec3(0.0, ledges * 0.7, 0.0), gdRockiness);
}
`;function nu(e,t,n){let r=new Float32Array(e.length*t.length);for(let i=0;i<e.length;i++)for(let a=0;a<t.length;a++)r[a*e.length+i]=n(e[i],t[a]);return{xs:Float64Array.from(e),zs:Float64Array.from(t),h:r}}function ru(e,t){let n=0,r=e.length-1;if(t<=e[0])return 0;if(t>=e[r])return r-1;for(;r-n>1;){let i=n+r>>1;e[i]<=t?n=i:r=i}return n}var iu=(e,t,n,r=0)=>t>e.xs[0]+r&&t<e.xs[e.xs.length-1]-r&&n>e.zs[0]+r&&n<e.zs[e.zs.length-1]-r;function au(e,t,n){let r=e.xs.length,i=ru(e.xs,t),a=ru(e.zs,n),o=Math.min(1,Math.max(0,(t-e.xs[i])/(e.xs[i+1]-e.xs[i]))),s=Math.min(1,Math.max(0,(n-e.zs[a])/(e.zs[a+1]-e.zs[a]))),c=e.h[a*r+i],l=e.h[a*r+i+1],u=e.h[(a+1)*r+i],d=e.h[(a+1)*r+i+1];return o+s<=1?c+(l-c)*o+(u-c)*s:d+(u-d)*(1-o)+(l-d)*(1-s)}function ou(e,t,n,r){let i=[];e.forEach(([e,t,n],r)=>{let a=Math.max(1,Math.round((t-e)/n));for(let n=r===0?0:1;n<=a;n++)i.push(e+(t-e)*n/a)});let a=e[0],o=e[e.length-1],s=[],c=a[2],l=a[0];for(;l>n;)c*=t,l=Math.max(n,l-c),s.push(l);let u=[];for(c=o[2],l=o[1];l<r;)c*=t,l=Math.min(r,l+c),u.push(l);return[...s.reverse(),...i,...u]}var su={minX:-1760,maxX:-40,minZ:2360,maxZ:3640},cu=e=>new M(e),lu=cu(0xdcc49a),uu=cu(0xe8d5ae),du=cu(0xc9a877),fu=cu(0x9c8a6b),pu=cu(0xb09d7c),mu=cu(8747620),hu=cu(0xc9b48c),gu=cu(0xbd9f74),_u=cu(0xb89c72),vu=cu(0xc0a274),yu=cu(0xa98260),bu=cu(0x9b9360),xu=cu(0x9c7f58),Su=cu(7568444),Cu={rock:0,grass:0,sand:0};function wu(e,t,n,r,i){let a=kt(t),o=z.fbm(e*.0055+11,t*.0055-4,2)*.5+.5,s=z.noise(e*.034,t*.034)*.5+.5;if(Cu.grass=0,sn(e,t)&&n<.4){let t=1-P(34,46,Math.abs(e-H(a)));i.copy(pu).lerp(mu,N(-n/34)),i.lerp(hu,t*.75),i.lerp(fu,(1-P(0,.5,Math.abs(n-.1)))*.6*(1-t)),i.multiplyScalar(.88+.24*o),Cu.rock=0,Cu.sand=1;return}let c=1-r,l=P(B+300,B+1500,a),u=P(.07,.2,c+(s-.5)*.09);u=Math.max(u,P(70,170,n+(o-.5)*60)*.75);let d=Jt(e,t),f=(1-u)*(1-P(.02,.35,d));i.copy(lu).lerp(uu,N((o-.35)*1.8)).lerp(du,P(6,26,n)*.6*s),i.lerp(vu,P(14,60,n)*.7),i.lerp(fu,(1-P(.05,.9,n))*.75),l>0&&i.lerp(yu,l*P(10,60,n)*.8);let p=N((o-.5)*2.4+(s-.5))*.4*P(1.6,5,n)*(1-P(30,70,n));if(d>0){i.lerp(xu,d);let n=1-P(152,620,Math.abs(t-qt(e))+(o-.5)*160);p=Math.max(p,P(.4,.9,d)*(.2+.8*n)*N(.35+s*.8));let r=Math.abs(t-V.city.z)<200&&Math.abs(e-V.city.x)<330?jc(e,t):0;p*=1-r,i.lerp(Su,p*d*.75),i.lerp(gu,r*.75)}i.lerp(bu,p*(1-d)*.7);let m=1-P(69,132.25,Math.hypot(e-V.camp.x,t-V.camp.z));if(i.lerp(_u,m*.55),Math.abs(e)<220&&(t>-20&&t<340||a>2980&&a<3230)){let n=1-P(2,7.5,Math.min(Wt(e,t,Rt),Wt(e,t,zt)));i.lerp(gu,n*.7),p*=1-n}Cu.rock=u*(1-m),Cu.grass=p*(1-u)*(1-m*.8),Cu.sand=f}function Tu(e,t){return wu(e,t,U(e,t),1,Eu),Cu.grass}var Eu=new M,Du=`
varying vec3 vGN;
varying vec4 vSurf; // open sky, rock, growth, sand
float gRough;
float gWet;
/** Height above which the sand is dry; below it, wet from the swash (moves with the waves). */
float wetLine(vec2 xz) {
  float s = -xz.y;
  float toward = s < PASSAGE_LENGTH * 0.5 ? 1.0 : -1.0;
  float ph = dot(xz, vec2(0.12, toward)) * 0.11 - uTime * 0.85 + vnoise(xz * 0.02) * 4.0;
  return 0.18 + 0.2 * pow(0.5 + 0.5 * sin(ph), 3.0) + 0.25 * vnoise(xz * 0.07);
}
/** Wind ripples: slope of wavy ridges lying across the wind, and how strong they are here. */
vec3 sandRipples(vec2 q, float camD) {
  const vec2 dir = vec2(0.5524, -0.8336);
  float ph = dot(q, dir) * 23.0 + gdPatchy.r * 7.0 + (gd2.b - 0.5) * 4.5 + texture2D(uNoiseTex, q * 0.19).g * 4.0;
  float seen = 1.0 - smoothstep(0.7, 2.2, fwidth(ph));
  float k = smoothstep(0.44, 0.7, gdPatchy.g * 0.6 + gd2.r * 0.4) * seen;
  // Steeper on the lee side.
  return vec3(dir * (cos(ph) + 0.35 * cos(ph * 2.0 + 0.8)) * 0.15, 0.5 + 0.5 * sin(ph)) * vec3(k, k, k);
}
`,Ou=`
attribute vec4 aSurf;
varying vec3 vGN;
varying vec4 vSurf;
`,ku=`
#ifdef VALLEY
  {
    vec2 q = vec2(wp.x + 0.2 * wp.z, wp.z - 0.12 * wp.x);
    vec2 size = vec2(74.0, 46.0);
    float lane = floor(q.y / size.y);
    q.x += hash12(vec2(lane, 4.0)) * 60.0;
    vec2 id = floor(q / size);
    vec2 e = (0.5 - abs(fract(q / size) - 0.5)) * size;
    float edge = min(e.x, e.y) + (gd2.b - 0.5) * 1.6 + (gdPatchy.g - 0.5) * 2.0;
    float kind = hash12(id + 7.0);
    float field = smoothstep(0.24, 0.5, vSurf.z) * smoothstep(1.0, 2.6, edge) * step(kind, 0.86) * smoothstep(${(Kt+2.4).toFixed(1)}, ${(Kt+3).toFixed(1)}, wp.y);
    float ang = hash12(id + 2.0) < 0.5 ? 0.12 : 1.69;
    vec2 across = vec2(sin(ang), cos(ang));
    float rowAt = dot(wp.xz, across) / 1.05;
    float seen = 1.0 - smoothstep(0.25, 0.7, fwidth(rowAt));
    float ridge = 0.5 + 0.5 * cos(rowAt * 6.2831853);
    float plot = hash12(id + 13.0);
    float ripe = step(0.52, kind) * (1.0 - step(0.72, kind));
    float bare = step(0.72, kind);
    vec3 crop = mix(mix(mix(vec3(0.085, 0.12, 0.03), vec3(0.15, 0.19, 0.055), plot), mix(vec3(0.42, 0.3, 0.11), vec3(0.54, 0.42, 0.19), plot), ripe), mix(vec3(0.17, 0.115, 0.07), vec3(0.27, 0.19, 0.12), plot), bare);
    crop *= mix(0.86, 0.6 + 0.6 * ridge, seen) * (0.74 + 0.52 * gdPatchy.g) * (0.82 + gd2.b * 0.36);
    ground = mix(ground, crop, field);
    gdBump.xz += across * sin(rowAt * 6.2831853) * seen * field * 0.24;
    // Irrigation: narrow ditches along the lanes, dark with water.
    float ditch = (1.0 - smoothstep(0.45, 1.0, e.y)) * smoothstep(0.24, 0.5, vSurf.z) * step(${(Kt+2.4).toFixed(1)}, wp.y);
    ground = mix(ground, vec3(0.05, 0.055, 0.045), ditch * 0.85);
    gWet = max(gWet, ditch);
    // Mud along the river's edge.
    float mudK = 1.0 - smoothstep(${(Kt+.1).toFixed(1)}, ${(Kt+1.5).toFixed(1)}, wp.y + (gdPatchy.r - 0.5) * 0.9);
    ground = mix(ground, vec3(0.13, 0.095, 0.062) * (0.75 + gd1.b * 0.5), mudK * 0.9);
    gWet = max(gWet, mudK * 0.7);
  }
#endif
`,Au=`
{
  vec3 wp = vCrossWorldPos;
  #ifndef VALLEY
  if (wp.x > ${(su.minX+6).toFixed(1)} && wp.x < ${(su.maxX-6).toFixed(1)} && wp.z > ${(su.minZ+6).toFixed(1)} && wp.z < ${(su.maxZ-6).toFixed(1)}) discard;
  #endif
  float s = -wp.z;
  #ifndef VALLEY
  // The bed under deep water is hardly seen: it needs no detail.
  if (wp.y < -14.0 && uCameraPos.y > -1.0) {
    float open = corridorHalfWidth(s);
    if (open < 0.1 || abs(wp.x - corridorCenterX(s)) > open + 20.0) {
      gl_FragColor = vec4(vec3(0.09, 0.12, 0.1) * (uAmbientSky + uLightColor * 0.3), 1.0);
      return;
    }
  }
  #endif
  vec3 N = normalize(vGN);
  float camD = length(vViewPosition);
  gdInit(wp, camD);
  gRough = 0.96;
  gWet = 0.0;
  float hw = corridorHalfWidth(s);
  float lat = abs(wp.x - corridorCenterX(s));
  float inside = hw > 0.1 ? (1.0 - smoothstep(hw + 9.0, hw + 12.0, lat)) * smoothstep(6.0, 60.0, min(s, PASSAGE_LENGTH - s) + (gdPatchy.r - 0.5) * 30.0) : 0.0;

  // Soil and thin growth
  float grass = smoothstep(0.32, 0.62, vSurf.z * 0.95 + (gdPatchy.g - 0.5) * 1.1 + (gd2.b - 0.5) * 0.5);
  vec3 ground = gdSoil(diffuseColor.rgb, vec3(0.37, 0.27, 0.17), vec3(0.55, 0.43, 0.285), grass, vSurf.z);

  // Sand: smooth, sorted by the wind into paler and darker patches, rippled close by.
  float sandy = smoothstep(0.3, 0.7, vSurf.w + (gdPatchy.r - 0.5) * 0.5) * (1.0 - grass * 0.7);
  vec3 sand = diffuseColor.rgb * mix(vec3(0.86, 0.85, 0.83), vec3(1.13, 1.12, 1.1), smoothstep(0.25, 0.75, gdBroad.g)) * (0.9 + 0.2 * gdPatchy.g);
  sand *= 1.0 + (gd0.b - 0.5) * 0.24 * gdClose + (gd1.b - 0.5) * 0.12 * gdNear;
  vec3 rip = sandRipples(wp.xz, camD);
  sand *= 1.0 - 0.09 * rip.z;
  // Grit, pebbles and bits of shell, washed together in places.
  float grit = gd1.a * gdNear * smoothstep(0.52, 0.7, gdPatchy.a + (1.0 - smoothstep(0.4, 3.5, abs(wp.y - 0.6))) * 0.14);
  sand = mix(sand, mix(vec3(0.34, 0.27, 0.2), vec3(0.74, 0.68, 0.58), step(0.55, gdTussock)) * (0.7 + gd1.b * 0.6), grit * 0.55);
  vec3 sandBump = vec3(rip.x, 0.0, rip.y) + vec3(gd1.r - 0.5, 0.0, gd1.g - 0.5) * gdNear * (0.14 + 0.5 * grit) + vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * gdMid * 0.22;

  // The bed of the sea laid dry ("a dry path", 20:77; how it looked is artistic): firm, pale sand,
  // dried mud cracked into plates, and dark weed left lying toward the foot of the water.
  if (inside > 0.0) {
    float plates = smoothstep(0.5, 0.62, gdBroad.a * 0.55 + gdPatchy.b * 0.5) ;
    vec4 cr = texture2D(uRockTex, wp.xz * 0.19);
    vec4 cr2 = texture2D(uRockTex, wp.zx * 0.061 + 0.3);
    float crack = (1.0 - cr.a) * gdNear * 0.8 + (1.0 - cr2.a) * gdMid * 0.5;
    vec3 mudC = vec3(0.45, 0.375, 0.28) * (0.82 + cr.b * 0.36) * (0.9 + gdPatchy.r * 0.2);
    mudC = mix(mudC, vec3(0.17, 0.13, 0.095), clamp(crack, 0.0, 1.0) * 0.75);
    sand = mix(sand, mudC, plates * inside * 0.9);
    sandBump = mix(sandBump, vec3(cr.r - 0.5, 0.0, cr.g - 0.5) * gdNear * 0.5, plates * inside * 0.8);
    // Weed lies in ragged drifts, thickest by the walls, thinning to a few strands in the middle.
    vec2 wq = wp.xz + (vec2(texture2D(uNoiseTex, wp.xz * 0.031).r, texture2D(uNoiseTex, wp.zx * 0.027).g) - 0.5) * 26.0;
    float drift = texture2D(uNoiseTex, wq * 0.047).r * 0.5 + texture2D(uNoiseTex, wq.yx * 0.13).g * 0.3 + gd1.b * 0.2;
    float weed = smoothstep(0.58, 0.7, drift + smoothstep(hw - 24.0, hw - 3.0, lat) * 0.13 - 0.05);
    sand = mix(sand, mix(vec3(0.12, 0.1, 0.052), vec3(0.2, 0.13, 0.075), gdPatchy.b) * (0.5 + gd1.b), weed * inside * 0.7);
    // Damp where the water stands.
    float damp = smoothstep(hw - 7.0 - gdPatchy.r * 5.0, hw - 0.5, lat) * inside;
    sand *= mix(vec3(1.0), vec3(0.55, 0.56, 0.56), damp);
    gWet = max(gWet, damp * 0.8);
  }
  ground = mix(ground, sand, sandy);
  gdBump = mix(gdBump, sandBump, sandy);

  float rock = smoothstep(0.36, 0.62, vSurf.y + (gdPatchy.r - 0.5) * 0.7 + (gd2.b - 0.5) * 0.45);
  float farShore = smoothstep(PASSAGE_LENGTH + 200.0, PASSAGE_LENGTH + 1400.0, s);
  gdRock(wp, N, rock, mix(vec3(0.3, 0.215, 0.145), vec3(0.235, 0.145, 0.105), farShore), mix(vec3(0.6, 0.47, 0.33), vec3(0.47, 0.325, 0.235), farShore), ground);
  ${ku}

  // Tide line: a ragged band of dried weed and debris just above the reach of the waves.
  float tide = 1.0 - smoothstep(0.0, 0.12, abs(wp.y - 0.62 - 0.12 * vnoise(wp.xz * 0.05)));
  tide *= smoothstep(0.45, 0.7, vnoise(wp.xz * vec2(0.6, 0.25)) + 0.15 * vnoise(wp.xz * 3.0)) * (1.0 - inside);
  ground = mix(ground, vec3(0.13, 0.115, 0.075), tide * 0.7 * step(wp.y, 2.0));
  // Wet sand below the swash line: darker and more saturated.
  #ifndef VALLEY
  float wl = wetLine(wp.xz);
  float wet = 1.0 - smoothstep(wl - 0.05, wl + 0.08, wp.y);
  float shoreK = step(-0.2, wp.y) * (1.0 - inside);
  ground *= mix(vec3(1.0), vec3(0.58, 0.55, 0.5), max(wet * 0.85, (1.0 - smoothstep(0.35, 0.9, wp.y)) * 0.35) * shoreK);
  gWet = max(gWet, wet * shoreK);

  // Ground under water: the water surface absorbs the light; here only a gentle green cast.
  if (wp.y < 0.0) ground = mix(ground, ground * vec3(0.55, 0.78, 0.76), (1.0 - exp(wp.y * 0.2)) * (1.0 - inside));
  #endif
  gRough = mix(0.96, 0.4, clamp(gWet, 0.0, 1.0));
  gdBump *= 1.0 - 0.6 * gWet;
  diffuseColor.rgb = ground * vSurf.x;
}
`,ju=`
#ifndef VALLEY
{
  vec3 wp = vCrossWorldPos;
  float s = -wp.z;
  float hw = corridorHalfWidth(s);
  float lat = abs(wp.x - corridorCenterX(s));
  float inside = hw > 0.1 ? (1.0 - smoothstep(hw + 9.0, hw + 12.0, lat)) * smoothstep(6.0, 60.0, min(s, PASSAGE_LENGTH - s) + (gdPatchy.r - 0.5) * 30.0) : 0.0;
  // Wet sand mirrors the sky at low angles (a thin, uneven film of water).
  if (gWet > 0.02) {
    vec3 Vw = normalize(uCameraPos - wp);
    vec2 jit = (gd1.rg - 0.5) * 0.12 * gdNear + (gd2.rg - 0.5) * 0.1;
    vec3 Rw = reflect(-Vw, normalize(vec3(jit.x, 1.0, jit.y)));
    float Fw = 0.02 + 0.98 * pow(1.0 - max(Vw.y, 0.0), 5.0);
    totalEmissiveRadiance += min(skyColor(Rw, 0.0), vec3(1.6)) * Fw * gWet * 0.42;
  }
  float dayK = clamp(luminance3(uLightColor) * 0.3 + luminance3(uAmbientSky) * 0.4, 0.0, 1.3);
  // Light that has come through the walls of water, dancing on the floor of the passage.
  if (inside > 0.0) {
    float reach = smoothstep(hw - 24.0, hw - 1.0, lat);
    float c = caustic(wp.xz * 0.16, uTime * 0.8);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.5, 0.82, 0.78) * c * reach * inside * 0.6 * dayK * wallTopY(s) / WALL_HEIGHT;
  }
  float depth = -wp.y;
  if (depth > 0.05 && depth < 7.0) {
    float c = caustic(wp.xz * 0.3 + uWind.xy * uTime * 0.2, uTime * 1.1);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.75, 1.0, 0.9) * c * (1.0 - smoothstep(0.5, 7.0, depth)) * smoothstep(0.05, 0.5, depth) * 0.5 * dayK * (1.0 - inside);
  }
}
#endif
`,Mu=5,Nu=13,Pu=class{constructor(e,t){F(this,`mesh`,new b),F(this,`grid`,void 0),F(this,`valley`,void 0),F(this,`materials`,void 0),F(this,`ground`,(e,t)=>au(iu(this.valley,e,t,8)?this.valley:this.grid,e,t)),this.mesh.name=`Terrain`,this.materials=[this.material(e,!1),this.material(e,!0)],this.build(t)}material(e,t){let n=new S({vertexColors:!0,roughness:.96,metalness:0,name:t?`Valley`:`Terrain`});return t&&(n.defines={...n.defines,VALLEY:``}),ns(n,e,{key:t?`valley`:`terrain`,passageLighting:!t,vertexPars:Ou,vertexTransform:`vGN = normal;
vSurf = aSurf;`,fragmentPars:Yo+tu+Du,colorFragment:Au,roughnessFragment:`roughnessFactor = gRough;`,normalFragment:`crossWorldNormalOffset = gdBump;`,emissiveFragment:ju})}build(e){let t=e.terrainSpacing,n=B,r=1+.036*t,i=ou([[-300,300,2.8*t]],r,-Tt,Tt),a=ou([[-(n+380),-(n-300),3.4*t],[-(n-300),-300,13*t],[-300,420,3.4*t]],r,-(n+Tt),Tt);this.grid=nu(i,a,U),this.add(this.grid,this.materials[0],Mu,Nu);let o=su,s=7*t,c=(e,t)=>{let n=Math.round((t-e)/s);return Array.from({length:n+1},(r,i)=>e+(t-e)*i/n)};this.valley=nu(c(o.minX,o.maxX),c(o.minZ,o.maxZ),U),this.add(this.valley,this.materials[1],3,3)}add(e,t,n,r){for(let i of Iu(Fu(e),e,n,r)){let e=new f(i,t);e.name=`Terrain`,e.receiveShadow=!0,e.renderOrder=1,e.userData.hotspot=`terrain`,this.mesh.add(e)}}setQuality(e){this.clear(),this.build(e)}clear(){for(let e of[...this.mesh.children])e.geometry.dispose(),e.removeFromParent()}dispose(){this.clear();for(let e of this.materials)e.dispose()}};function Fu(e){let t=e.xs.length,n=e.zs.length,r=t*n,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Uint8Array(r*4),s=new Uint8Array(r*4),c=new M,l=e=>Math.round(N(e)*255),u=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],d=[2,6,14];for(let r=0;r<t;r++)for(let f=0;f<n;f++){let p=f*t+r,[m,h,g]=[e.xs[r],e.zs[f],e.h[p]];i.set([m,g,h],p*3);let _=Math.max(0,r-1),v=Math.min(t-1,r+1),y=Math.max(0,f-1),b=Math.min(n-1,f+1),x=(e.h[f*t+v]-e.h[f*t+_])/(e.xs[v]-e.xs[_]),S=(e.h[b*t+r]-e.h[y*t+r])/(e.zs[b]-e.zs[y]),C=Math.hypot(x,1,S);a.set([-x/C,1/C,-S/C],p*3),wu(m,h,g,1/C,c),o.set([l(c.r),l(c.g),l(c.b),255],p*4);let w=1;if(g>4){let i=0;for(let[a,o]of u){let s=0;for(let i of d){let c=Math.min(t-1,Math.max(0,r+a*i)),l=Math.min(n-1,Math.max(0,f+o*i)),u=Math.hypot(e.xs[c]-m,e.zs[l]-h);u>0&&(s=Math.max(s,(e.h[l*t+c]-g)/u))}i+=s/Math.sqrt(1+s*s)}w=1-i/8}s.set([l(.45+.55*P(.42,.97,w)),l(Cu.rock),l(Cu.grass),l(Cu.sand)],p*4)}let f=new fe;return f.setAttribute(`position`,new k(i,3)),f.setAttribute(`normal`,new k(a,3)),f.setAttribute(`color`,new k(o,4,!0)),f.setAttribute(`aSurf`,new k(s,4,!0)),f}function Iu(e,t,n,r){let i=t.xs.length,a=t.zs.length,o=[],s=new _e,c=new j;for(let l=0;l<r;l++)for(let u=0;u<n;u++){let d=Math.floor(u*(i-1)/n),f=Math.floor((u+1)*(i-1)/n),p=Math.floor(l*(a-1)/r),m=Math.floor((l+1)*(a-1)/r),h=new Uint32Array((f-d)*(m-p)*6),g=0;s.makeEmpty();for(let e=p;e<m;e++)for(let n=d;n<f;n++){let r=e*i+n,a=r+i;h.set([r,a,r+1,r+1,a,a+1],g),g+=6,s.expandByPoint(c.set(t.xs[n],t.h[r],t.zs[e]))}s.expandByPoint(c.set(t.xs[f],t.h[m*i+f],t.zs[m]));let _=new fe;for(let t of[`position`,`normal`,`color`,`aSurf`])_.setAttribute(t,e.getAttribute(t));_.setIndex(new k(h,1)),_.boundingBox=s.clone(),_.boundingSphere=s.getBoundingSphere(new O),o.push(_)}return o}var Lu={afternoon:{sun:[33,144],moon:[-30,0],key:[33,144],keyColor:0xffecd0,keyIntensity:3.5,ambientSky:0xa9c6ea,ambientGround:0x9a8160,ambient:.95,zenith:2909098,horizon:0xbfd4e2,ground:9340274,fog:0xc9d2d4,fogDensity:12e-5,glow:0xffe6bc,glowAmount:.45,clouds:.3,cloudLit:0xffffff,cloudShadow:9412014,stars:0,moonVis:0,storm:0,exposure:.88,wind:.35,daylight:1},dusk:{sun:[1.5,196],moon:[12,60],key:[8,196],keyColor:0xffa670,keyIntensity:1.9,ambientSky:8754358,ambientGround:6968386,ambient:1,zenith:2771576,horizon:0xe0a56c,ground:6113856,fog:0xa08c7a,fogDensity:2e-4,glow:0xffa050,glowAmount:.9,clouds:.38,cloudLit:0xe8ae7e,cloudShadow:5263978,stars:.1,moonVis:0,storm:0,exposure:1.02,wind:.3,daylight:.5},storm:{sun:[24,150],moon:[-30,0],key:[38,150],keyColor:0xd6dbe0,keyIntensity:1.35,ambientSky:9148068,ambientGround:6248268,ambient:1.25,zenith:3752526,horizon:8226444,ground:4670783,fog:7963007,fogDensity:34e-5,glow:0x9aa0a4,glowAmount:.25,clouds:.92,cloudLit:0x9aa3a8,cloudShadow:3028028,stars:0,moonVis:0,storm:1,exposure:1.02,wind:.95,daylight:.62},night:{sun:[-28,180],moon:[36,-38],key:[36,-38],keyColor:0xa6bff2,keyIntensity:1.55,ambientSky:4875162,ambientGround:2763574,ambient:.85,zenith:661046,horizon:2834280,ground:725020,fog:1911625,fogDensity:18e-5,glow:0,glowAmount:0,clouds:.26,cloudLit:6715551,cloudShadow:1317939,stars:1,moonVis:1,storm:0,exposure:1.2,wind:.35,daylight:.04},predawn:{sun:[-6,14],moon:[22,-72],key:[18,4],keyColor:0xa9b8e2,keyIntensity:1.15,ambientSky:7110576,ambientGround:4078146,ambient:1.1,zenith:1454172,horizon:0x9a8f96,ground:2303278,fog:6122112,fogDensity:17e-5,glow:0xe8a56c,glowAmount:.7,clouds:.32,cloudLit:0x9a98a4,cloudShadow:2765387,stars:.5,moonVis:.6,storm:0,exposure:1.2,wind:.4,daylight:.22},sunrise:{sun:[5,13],moon:[10,-80],key:[7,13],keyColor:0xffb87c,keyIntensity:3.3,ambientSky:0x9fb0d0,ambientGround:8810586,ambient:1.05,zenith:3497884,horizon:0xf2c390,ground:6970710,fog:0xcfb496,fogDensity:14e-5,glow:0xffb468,glowAmount:1.05,clouds:.38,cloudLit:0xffd0a2,cloudShadow:7630986,stars:0,moonVis:0,storm:0,exposure:.95,wind:.5,daylight:.75},morning:{sun:[24,34],moon:[-20,0],key:[24,34],keyColor:0xffe6c4,keyIntensity:3.4,ambientSky:0xa6c2e4,ambientGround:9929578,ambient:1,zenith:3107248,horizon:0xc9d9e2,ground:8025192,fog:0xc9d4d8,fogDensity:11e-5,glow:0xffdcae,glowAmount:.6,clouds:.32,cloudLit:0xffffff,cloudShadow:9675188,stars:0,moonVis:0,storm:0,exposure:.9,wind:.4,daylight:1}},Ru=[`sun`,`moon`,`key`],zu=[`keyColor`,`ambientSky`,`ambientGround`,`zenith`,`horizon`,`ground`,`fog`,`glow`,`cloudLit`,`cloudShadow`],Bu=[`keyIntensity`,`ambient`,`fogDensity`,`glowAmount`,`clouds`,`stars`,`moonVis`,`storm`,`exposure`,`wind`,`daylight`];function Vu([e,t]){let n=qe(e),r=qe(t);return new j(Math.sin(r)*Math.cos(n),Math.sin(n),-Math.cos(r)*Math.cos(n)).normalize()}function Hu(e){let t={};for(let n of Ru)t[n]=Vu(e[n]);for(let n of zu)t[n]=new M(e[n]);for(let n of Bu)t[n]=e[n];return t}function Uu(e){let t={};for(let n of Ru)t[n]=e[n].clone();for(let n of zu)t[n]=e[n].clone();for(let n of Bu)t[n]=e[n];return t}function Wu(e,t,n,r){for(let i of Ru)e[i].copy(t[i]).lerp(n[i],r).normalize();for(let i of zu)e[i].copy(t[i]).lerp(n[i],r);for(let i of Bu)e[i]=ze(t[i],n[i],r)}var Gu=new M(6262676),Ku=new M(7963007),qu=class{constructor(e,t,n,a){F(this,`shared`,void 0),F(this,`sky`,void 0),F(this,`renderer`,void 0),F(this,`keyLight`,void 0),F(this,`hemiLight`,void 0),F(this,`fog`,void 0),F(this,`shaftDir`,new j(0,1,0)),F(this,`shaftColor`,new M),F(this,`name`,`morning`),F(this,`from`,void 0),F(this,`to`,void 0),F(this,`cur`,void 0),F(this,`t`,1),F(this,`duration`,0),F(this,`stormOverride`,0),F(this,`tmp`,new M),this.shared=e,this.sky=t,this.renderer=n,this.cur=Hu(Lu.morning),this.from=Uu(this.cur),this.to=Uu(this.cur),this.keyLight=new ke(0xffffff,1),this.keyLight.name=`keyLight`,this.hemiLight=new i(0xffffff,4473924,1),this.hemiLight.name=`hemiLight`,this.fog=new r(0xcdd6dc,2e-4),a.fog=this.fog,this.apply(0)}get current(){return this.name}get daylight(){return this.cur.daylight}get wind(){return this.cur.wind}get exposure(){return this.cur.exposure}get cool(){return N(1-this.cur.daylight*1.6)}get veil(){return Math.max(this.cur.storm,this.stormOverride)}set(e,t=0){this.name=e,this.from=Uu(this.cur),this.to=Hu(Lu[e]),this.duration=Math.max(0,t),this.t=this.duration>0?0:1,this.duration===0&&Wu(this.cur,this.from,this.to,1)}setStormOverride(e){this.stormOverride=N(e)}update(e,t){this.t<1&&(this.t=Math.min(1,this.t+(this.duration>0?e/this.duration:1)),Wu(this.cur,this.from,this.to,Be(this.t))),this.apply(t)}apply(e){let t=this.cur,n=this.shared,r=Math.max(t.storm,this.stormOverride),i=Math.max(0,r-t.storm);this.tmp.copy(t.fog).lerp(Gu,e*.28*(.25+.75*t.daylight)).lerp(Ku,i*.8*t.daylight),this.fog.color.copy(this.tmp),this.fog.density=Math.max(t.fogDensity,i*34e-5)*(1-e*.25),this.keyLight.color.copy(t.keyColor),this.keyLight.intensity=t.keyIntensity*(1-.55*i),this.hemiLight.color.copy(t.ambientSky),this.hemiLight.groundColor.copy(t.ambientGround),this.hemiLight.intensity=t.ambient,this.renderer.toneMappingExposure=t.exposure;let a=this.sky.uniforms;a.uSunDir.value.copy(t.sun),a.uMoonDir.value.copy(t.moon),a.uZenith.value.copy(t.zenith).multiplyScalar(1-.45*i),a.uHorizon.value.copy(t.horizon).lerp(this.fog.color,i*.7),a.uFogColor.value.copy(this.fog.color),a.uSunColor.value.copy(t.keyColor).multiplyScalar(1-r),a.uGlowColor.value.copy(t.glow),a.uGlow.value=t.glowAmount*(1-.6*i),a.uStars.value=t.stars*(1-r),a.uMoon.value=t.moonVis*(1-r*.9),a.uCloudCover.value=Math.min(.95,Math.max(t.clouds,r*.92)),a.uCloudLit.value.copy(t.cloudLit),a.uCloudShadow.value.copy(t.cloudShadow),n.uSunDir.value.copy(t.sun),n.uMoonDir.value.copy(t.moon),n.uLightDir.value.copy(t.key),n.uLightColor.value.copy(this.keyLight.color).multiplyScalar(this.keyLight.intensity),n.uSunColor.value.copy(n.uLightColor.value).multiplyScalar(1/3),n.uSkyZenith.value.copy(a.uZenith.value),n.uSkyHorizon.value.copy(a.uHorizon.value),n.uSkyGround.value.copy(t.ground),n.uSunGlow.value.copy(t.glow).multiplyScalar(a.uGlow.value),n.uSunDisc.value.copy(t.keyColor).multiplyScalar(t.sun.y>-.02?16*(1-r):0),n.uMoonVisibility.value=a.uMoon.value,n.uStarVisibility.value=a.uStars.value,n.uAmbientSky.value.copy(t.ambientSky).multiplyScalar(t.ambient),n.uAmbientGround.value.copy(t.ambientGround).multiplyScalar(t.ambient),n.uCloudCover.value=a.uCloudCover.value,n.uCloudLit.value.copy(t.cloudLit),n.uStorm.value=r;let o=Math.max(t.wind,r*.9);n.uWind.value.set(.55,-.83,o),n.uWindV.value.set(.55*o,-.83*o),n.uFogColor.value.copy(this.fog.color),n.uFogDensity.value=this.fog.density;let s=N((t.sun.y+.16)/.2)*(1-.7*r);n.uFogSun.value.copy(t.moonVis>.5?t.moon:t.sun),n.uFogSunColor.value.copy(t.glow).multiplyScalar(t.glowAmount*s*.7),t.moonVis>0&&n.uFogSunColor.value.add(this.tmp.setRGB(.09,.12,.18).multiplyScalar(t.moonVis*(1-s))),this.shaftDir.copy(t.sun),this.shaftColor.copy(t.glow).multiplyScalar(t.glowAmount*s)}placeKeyLight(e,t=700){let n=this.shared.uLightDir.value;this.keyLight.target.position.copy(e),this.keyLight.position.copy(e).addScaledVector(n,t),this.keyLight.target.updateMatrixWorld()}},Ju={broad:[.004,.004,.496,.496],small:[.504,.004,.996,.496],frond:[.004,.51,.996,.8],bark:[.004,.84,.996,.98]};function Yu(e=512){let t=e,n=new Uint8Array(t*t*4);for(let e=0;e<t*t;e++)n.set([168,172,140,0],e*4);let r=R(5150),i=(e,r,i,a)=>{if(a<=0||e<0||r<0||e>=t||r>=t)return;let o=(r*t+e)*4,s=n[o+3]/255,c=Math.max(a,s)<=0?0:a/Math.max(a,s*(1-a)+a),l=[+i,i*1.02,i*.86];for(let e=0;e<3;e++)n[o+e]=Math.round(n[o+e]*(1-c)+N(l[e])*255*c);n[o+3]=Math.round(N(s+a*(1-s))*255)},a=(e,t,n,r,a,o,s)=>{let c=Math.cos(n),l=Math.sin(n),u=Math.max(s[0],Math.floor(Math.min(e,e+c*r)-a-1)),d=Math.min(s[2],Math.ceil(Math.max(e,e+c*r)+a+1)),f=Math.max(s[1],Math.floor(Math.min(t,t+l*r)-a-1)),p=Math.min(s[3],Math.ceil(Math.max(t,t+l*r)+a+1));for(let n=f;n<=p;n++)for(let s=u;s<=d;s++){let u=((s-e)*c+(n-t)*l)/r;if(u<0||u>1)continue;let d=(n-t)*c-(s-e)*l,f=N(a*Math.sin(Math.PI*Math.min(1,u*.92+.06))**.75-Math.abs(d)+.5);if(f<=0)continue;let p=Math.exp(-Math.abs(d)*1.3)*.12;i(s,n,o*(.88+u*.16+(d>0?.05:-.05))+p,f)}},o=(e,n,i,o)=>{let s=[e[0]*t,e[1]*t,e[2]*t,e[3]*t].map(Math.round),c=(s[0]+s[2])/2,l=(s[1]+s[3])/2,u=(s[2]-s[0])/2;for(let e=0;e<n;e++){let t=Math.sqrt(1-e/n)*(u-i*.72),d=r()*Math.PI*2;a(c+Math.cos(d)*t,l+Math.sin(d)*t,d+(r()-.5)*2.2,i*(.75+r()*.45),o*(.8+r()*.4),.5+r()*.42,s)}};o(Ju.broad,150,t*.066,t*.0135),o(Ju.small,260,t*.036,t*.0072);{let[e,n,o,s]=Ju.frond,c=[e*t,n*t,o*t,s*t].map(Math.round),l=(c[1]+c[3])/2,u=(c[3]-c[1])/2,d=c[2]-c[0];for(let e=0;e<74;e++){let n=e/74,i=u*(.35+.75*Math.sin(Math.PI*Math.min(1,n*.8+.22)));for(let e of[1,-1]){let o=e*(.95-n*.55+(r()-.5)*.12);a(c[0]+d*(.05+n*.9),l,o,i/Math.max(.45,Math.abs(Math.sin(o))),t*.0046,.6+r()*.3,c)}}for(let e=c[0];e<c[2];e++){let t=2.4*(1-(e-c[0])/d)+.7;for(let n=-3;n<=3;n++)i(e,Math.round(l+n),.92,N(t-Math.abs(n)+.5))}}{let e=Math.round(.82*t);for(let r=e;r<t;r++)for(let e=0;e<t;e++){let i=z.noise(e*.02,r*.16)*.5+z.noise(e*.09+9,r*.35)*.35,a=Math.round(N(.72+i*.4)*255);n.set([a,a,a,255],(r*t+e)*4)}}let s=new se(n,t,t,E,ne);return s.colorSpace=ge,s.wrapS=ie,s.wrapT=ie,s.magFilter=m,s.minFilter=g,s.generateMipmaps=!0,s.anisotropy=4,s.needsUpdate=!0,s}var Xu=e=>new M().setHex(e),Zu=class{constructor(){F(this,`pos`,[]),F(this,`nrm`,[]),F(this,`col`,[]),F(this,`uv`,[]),F(this,`leaf`,[]),F(this,`idx`,[])}vertex(e,t,n,r,i,a,o){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.col.push(n.r*r,n.g*r,n.b*r),this.uv.push(i,a),this.leaf.push(o),this.leaf.length-1}tri(e,t,n){this.idx.push(e,t,n)}limb(e,t,n,r,i=7,a=0){let o=e.length,s=new j,c=new j,l=new j,u=new j,d=new j,[f,p,m,h]=Ju.bark,g=[],_=0;for(let v=0;v<o;v++){let y=e[Math.max(0,v-1)],b=e[Math.min(o-1,v+1)];l.set(b[0]-y[0],b[1]-y[1],b[2]-y[2]).normalize(),u.set(0,0,1),Math.abs(l.z)>.9&&u.set(1,0,0),u.cross(l).normalize(),d.crossVectors(l,u),v>0&&(_+=Math.hypot(e[v][0]-e[v-1][0],e[v][1]-e[v-1][1],e[v][2]-e[v-1][2]));let x=t+(n-t)*v/(o-1),S=[];for(let t=0;t<=i;t++){let n=t/i*Math.PI*2;c.copy(u).multiplyScalar(Math.cos(n)).addScaledVector(d,Math.sin(n)),s.set(...e[v]).addScaledVector(c,x*(a&&v%2?1.12:1));let o=(a&&v%2?1-a:1)*.95;S.push(this.vertex(s,c,r,o,f+(_*.3%1*.9+.05)*(m-f),p+t/i*(h-p),0))}if(v>0)for(let e=0;e<i;e++)this.tri(g[e],g[e+1],S[e]),this.tri(g[e+1],S[e+1],S[e]);g=S}}card(e,t,n,r,i,a,o,s,c=1){let l=new j(0,1,0);Math.abs(t.y)>.9&&l.set(1,0,0);let u=new j().crossVectors(l,t).normalize(),d=new j().crossVectors(t,u),f=Math.cos(i)*r*.5,p=Math.sin(i)*r*.5,m=new j,h=[];for(let[t,r]of[[-1,-1],[1,-1],[1,1],[-1,1]])m.copy(e).addScaledVector(u,t*f-r*p).addScaledVector(d,t*p+r*f),h.push(this.vertex(m,n,a,o*(.94+r*.06),t<0?s[0]:s[2],r<0?s[1]:s[3],c));this.tri(h[0],h[1],h[2]),this.tri(h[0],h[2],h[3])}core(e,t,n,r){let i=he(Qu(new h(1,1))),a=i.getAttribute(`position`),o=this.leaf.length,s=new j,c=new j,l=(Ju.bark[0]+Ju.bark[2])/2,u=(Ju.bark[1]+Ju.bark[3])/2;for(let i=0;i<a.count;i++)c.fromBufferAttribute(a,i).normalize(),s.copy(c).multiply(t).add(e),this.vertex(s,c,n,r,l,u,.5);let d=i.index;for(let e=0;e<d.count;e+=3)this.tri(o+d.getX(e),o+d.getX(e+1),o+d.getX(e+2));i.dispose()}build(){let e=new fe;return e.setAttribute(`position`,new k(new Float32Array(this.pos),3)),e.setAttribute(`normal`,new k(new Float32Array(this.nrm),3)),e.setAttribute(`color`,new k(new Float32Array(this.col),3)),e.setAttribute(`uv`,new k(new Float32Array(this.uv),2)),e.setAttribute(`aLeaf`,new k(new Float32Array(this.leaf),1)),e.setIndex(this.idx),e}};function Qu(e){return e.deleteAttribute(`uv`),e.deleteAttribute(`normal`),e}function $u(e=19){let t=new Zu,n=R(88),r=Xu(8219221),i=[],a=e=>e**2*1.1;for(let e=0;e<=22;e++)i.push([a(e/22),e/22*9,0]);t.limb(i,.33,.2,r,8,.32);let o=new j(a(1),9,0),[s,c,l,u]=Ju.frond,d=Xu(7178812),f=Xu(0xa08b52),p=(e,n,r,i,a,d)=>{let f=new j(Math.cos(e),0,Math.sin(e)),p=new j(-f.z,0,f.x),m=new j,h=new j,g=[],_=n;m.copy(o).addScaledVector(f,.12);for(let e=0;e<=7;e++)g.push(m.clone()),m.addScaledVector(f,Math.cos(_)*r/7),m.y+=Math.sin(_)*r/7,_-=i/7;let v=[];for(let e=0;e<=7;e++){let n=e/7,r=[];for(let i of[-1,0,1]){let o=g[e].clone().addScaledVector(p,i*.62);o.y+=Math.abs(i)*.16*(1-n*1.4),h.set(f.x*.25*n+p.x*i*-.35,1,f.z*.25*n+p.z*i*-.35).normalize(),r.push(t.vertex(o,h,a,d*(.62+.42*n),s+n*(l-s),c+(i*.5+.5)*(u-c),1))}if(e>0)for(let e=0;e<2;e++)t.tri(v[e],v[e+1],r[e]),t.tri(v[e+1],r[e+1],r[e]);v=r}};for(let t=0;t<e;t++){let r=t/e;p(t*2.39996+n()*.2,1.25-r*1.35,3.6+n()*.9,1.5+n()*.5,d,.85+n()*.3)}for(let t=0;t<Math.round(e*.35);t++)p(t*2.39996+1,-.75-n()*.35,2.5+n()*.6,.7,f,.7+n()*.2);let m=Xu(0x9a5a24);for(let e=0;e<4;e++){let n=e*1.7+.4;t.core(new j(o.x+Math.cos(n)*.5,8.45,Math.sin(n)*.5),new j(.15,.32,.15),m,1)}return t.build()}function ed(e,t,n,r,i,a,o,s,c){let l=R(s),u=t.reduce((e,t)=>e+t.r[0]*t.r[1],0),d=Math.min(...t.map(e=>e.c[1]-e.r[1])),f=Math.max(...t.map(e=>e.c[1]+e.r[1])),p=new M;for(let{c:s,r:m}of t){let t=new j(...s);c>0&&e.core(t,new j(...m).multiplyScalar(c),a,.62);let h=Math.round(n*m[0]*m[1]/u);for(let n=0;n<h;n++){let s=1-2*(n+.5)/h;if(s<-.75)continue;let c=n*2.39996+l()*.5,u=Math.sqrt(1-s*s),g=new j(Math.cos(c)*u,s,Math.sin(c)*u),_=g.clone().multiply(new j(...m)).multiplyScalar(.78+l()*.26).add(t),v=Math.min(1,Math.max(0,(_.y-d)/(f-d)));p.copy(a).lerp(o,v*.75+l()*.25);let y=new j(l()-.5,l()-.5,l()-.5).multiplyScalar(1.5).add(g).normalize();e.card(_,y,g,r*(.8+l()*.45),l()*6.28,p,.62+.42*v+l()*.12,i)}}}function td(e=150,t=0){let n=new Zu,r=Xu(7034950),i=t?-.5:.35;n.limb([[0,-.3,0],[.05,.8,.03],[i*.4,2,.1],[i,3.4,0]],.4,.22,r,8);let a=t?[{c:[-.6,5,.1],r:[2.5,1.5,2.3]},{c:[1.1,4.5,.9],r:[1.8,1.15,1.6]},{c:[.3,5.9,-.8],r:[1.7,1.15,1.7]},{c:[-2.1,4.2,-.9],r:[1.4,.9,1.4]}]:[{c:[.2,5.4,0],r:[2.2,1.8,2.2]},{c:[1.7,4.6,.8],r:[1.6,1.2,1.6]},{c:[-1.4,4.7,-.8],r:[1.75,1.3,1.7]},{c:[.4,6.7,-.4],r:[1.4,1.05,1.4]}];for(let{c:e}of a)n.limb([[i*.7,2.7,.05],[(i+e[0])*.5,(3.2+e[1])*.5,e[2]*.4],[e[0]*.92,e[1],e[2]*.9]],.15,.05,r,5);return ed(n,a,e,1.75,Ju.broad,Xu(4872746),Xu(t?9212240:8360003),17+t*5,.66),n.build()}function nd(e=34){let t=new Zu;return ed(t,[{c:[-.4,.42,.1],r:[.75,.52,.7]},{c:[.45,.36,-.15],r:[.65,.44,.65]},{c:[.05,.62,-.1],r:[.5,.42,.5]}],e,.78,Ju.small,Xu(5595194),Xu(9737308),41,.6),t.build()}function rd(e=11){let t=new Zu,n=R(64),r=Xu(5595180),i=Xu(0xb3a765),a=(Ju.bark[1]+Ju.bark[3])/2,o=new M,s=new j,c=new j;for(let l=0;l<e;l++){let e=l*2.4,u=.55+n()*.5,d=.12+n()*.34,f=.022,p=Math.cos(e*1.7)*.1,m=Math.sin(e*1.7)*.1,h=[];for(let n=0;n<=3;n++){let l=n/3,g=d*l*l;o.copy(r).lerp(i,l);let _=[];for(let r of n===3?[0]:[-1,1])c.set(p+Math.cos(e)*g-Math.sin(e)*r*f*(1-l*.7),u*l,m+Math.sin(e)*g+Math.cos(e)*r*f*(1-l*.7)),s.set(Math.cos(e)*.4,1,Math.sin(e)*.4).normalize(),_.push(t.vertex(c,s,o,.6+.4*l,.5,a,.5));n>0&&(t.tri(h[0],h[1],_[0]),_.length>1&&t.tri(h[1],_[1],_[0])),h=_}}return t.build()}function id(e=18){let t=new Zu,n=R(91),r=Xu(5201706),i=Xu(0x9aa35a),a=Xu(7227948),o=(Ju.bark[1]+Ju.bark[3])/2,s=new M,c=new j,l=new j;for(let u=0;u<e;u++){let d=u*2.4+n()*.5,f=Math.sqrt((u+.5)/e)*.75,p=Math.cos(d*1.3)*f,m=Math.sin(d*1.3)*f,h=1.35+n()*.95,g=u%3!=0,_=g?.25+n()*.55:.05+n()*.12,v=g?.026:.013,y=[];for(let e=0;e<=4;e++){let a=e/4,u=_*a*a;s.copy(r).lerp(i,a*.8+n()*.2);let f=[];for(let n of g&&e===4?[0]:[-1,1]){let e=n*v*(g?1-a*.6:1);l.set(p+Math.cos(d)*u-Math.sin(d)*e,h*(a-(g?a*a*a*.16:0)),m+Math.sin(d)*u+Math.cos(d)*e),c.set(Math.cos(d)*.5,.9,Math.sin(d)*.5).normalize(),f.push(t.vertex(l,c,s,.5+.5*a,.5,o,.5))}e>0&&(t.tri(y[0],y[1],f[0]),f.length>1&&t.tri(y[1],f[1],f[0])),y=f}g||t.limb([[p+Math.cos(d)*_*.8,h*.94,m+Math.sin(d)*_*.8],[p+Math.cos(d)*_,h*1.1,m+Math.sin(d)*_]],.036,.03,a,5)}return t.build()}function ad(e){let t=R(77),n=he(Qu(new h(1,e))),r=n.getAttribute(`position`),i=Array.from({length:9},()=>({n:new j(t()*2-1,t()*1.6-.5,t()*2-1).normalize(),d:.62+t()*.26})),a=new j,o=new Float32Array(r.count*3),s=Xu(0x9a8f7f),c=Xu(6248268),l=new M;for(let e=0;e<r.count;e++){a.fromBufferAttribute(r,e),a.multiplyScalar(1+z.noise(a.x*1.4+3,a.z*1.4+a.y*1.1)*.22);for(let e of i){let t=a.dot(e.n)-e.d;t>0&&a.addScaledVector(e.n,-t*.92)}a.multiplyScalar(1+z.noise(a.x*5,a.z*5+a.y*4)*.04),a.y*=.72,r.setXYZ(e,a.x,a.y,a.z),l.copy(c).lerp(s,Math.min(1,Math.max(0,.45+a.y*.8))),o.set([l.r,l.g,l.b],e*3)}return n.computeVertexNormals(),n.setAttribute(`color`,new k(o,3)),n}function od(e,t,n){return r=>{Object.assign(r.uniforms,{uTime:e.uTime,uWindV:e.uWindV,uNoiseTex:e.uNoiseTex,uSunDir:e.uSunDir,uSunColor:e.uSunColor}),r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aLeaf;
uniform float uTime;
uniform vec2 uWindV;
varying float vLeaf;
varying vec3 vPlant;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vLeaf = aLeaf;
vec3 vegOrigin = instanceMatrix[3].xyz;
float vegH = clamp(position.y / ${n.toFixed(2)}, 0.0, 1.5);
float vegPhase = vegOrigin.x * 0.13 + vegOrigin.z * 0.17;
float vegW = length(uWindV);
float vegGust = sin(uTime * (1.1 + vegW * 1.6) + vegPhase) * 0.6 + sin(uTime * 2.7 + vegPhase * 1.7) * 0.25;
vec2 vegDir = vegW > 0.001 ? uWindV / vegW : vec2(1.0, 0.0);
transformed.xz += vegDir * vegH * vegH * ${t.toFixed(3)} * (0.15 + vegW * 1.4) * (0.6 + vegGust);
// Leaves flutter on their own, each a little out of step.
float flutter = step(0.75, aLeaf) * (0.02 + vegW * 0.075) * ${(n/6).toFixed(3)};
transformed += flutter * vec3(sin(uTime * 5.1 + position.x * 7.0 + vegPhase), sin(uTime * 6.3 + position.z * 6.0), cos(uTime * 4.7 + position.y * 6.0));
vPlant = (instanceMatrix * vec4(transformed, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uNoiseTex;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
varying float vLeaf;
varying vec3 vPlant;`).replace(`#include <map_fragment>`,`#include <map_fragment>
#ifdef USE_MAP
// Distant sprigs average out to thin alpha: keep their cover.
diffuseColor.a = vLeaf > 0.75 ? min(1.0, diffuseColor.a * (1.0 + 0.55 * smoothstep(40.0, 260.0, length(vViewPosition)))) : 1.0;
#endif`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb *= 0.72 + texture2D(uNoiseTex, vPlant.xz * 0.06 + vPlant.y * 0.05).r * 0.56;`).replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
if (vLeaf > 0.25) normal = normalize(vNormal);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
if (vLeaf > 0.2) {
  // Light that has bounced and filtered through the crown keeps its shaded side green.
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.95, 1.1, 0.5) * uSunColor * (max(uSunDir.y, 0.0) * 0.13 + 0.03);
}
if (vLeaf > 0.75) {
  // Sunlight coming through the leaves when looking toward the sun.
  vec3 toEye = transpose(mat3(viewMatrix)) * normalize(vViewPosition);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.1, 1.15, 0.5) * uSunColor * pow(max(dot(-toEye, uSunDir), 0.0), 3.0) * 0.55;
}`)}}function sd(e){return t=>{t.uniforms.uRockTex=e.uRockTex,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vRockP;
varying vec3 vRockN;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vRockP = (instanceMatrix * vec4(transformed, 1.0)).xyz;
vRockN = normalize(mat3(instanceMatrix) * normal);`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uRockTex;
varying vec3 vRockP;
varying vec3 vRockN;
vec3 rockBump;`).replace(`#include <color_fragment>`,`#include <color_fragment>
{
  vec3 an = pow(abs(normalize(vRockN)), vec3(3.0));
  an /= an.x + an.y + an.z;
  vec4 rx = texture2D(uRockTex, vRockP.zy * 0.27);
  vec4 ry = texture2D(uRockTex, vRockP.xz * 0.27);
  vec4 rz = texture2D(uRockTex, vRockP.xy * 0.27);
  vec4 r = rx * an.x + ry * an.y + rz * an.z;
  diffuseColor.rgb *= (0.45 + r.b * 1.05) * mix(0.6, 1.0, r.a);
  rockBump = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z;
}`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
normal = normalize(normal + mat3(viewMatrix) * rockBump * 1.3);`)}}var cd=class{constructor(e){F(this,`object`,new b),F(this,`patches`,[]),F(this,`geometries`,[]),F(this,`materials`,[]),F(this,`leaves`,void 0),F(this,`farAt`,void 0),this.object.name=`Flora`,this.farAt=e.far??130;let t=e.chunk??260,n=e.level===`low`,r=e.level===`high`,i=e.uniforms;this.leaves=Yu(n?256:512);let a=(e,t,r)=>{let a=new S({vertexColors:!0,roughness:.85,side:2,...r?{map:this.leaves,alphaTest:.42,alphaToCoverage:!n}:{}});return a.onBeforeCompile=od(i,e,t),a.customProgramCacheKey=()=>`plant:${e}:${t}`,this.materials.push(a),a},o={palm:{near:()=>[$u(n?13:19)],far:()=>[$u(12)],mat:()=>a(1.1,9,!0),cast:!0,sink:.12},tree:{near:()=>n?[td(70,0)]:[td(150,0),td(150,1)],far:()=>[td(64,0),td(64,1)],mat:()=>a(.4,7,!0),cast:!0,sink:.12},shrub:{near:()=>[nd(n?18:34)],far:()=>[nd(15)],mat:()=>a(.16,1.3,!0),cast:r,sink:.12},tuft:{near:()=>[rd(n?7:11)],far:null,mat:()=>a(.3,.8,!1),cast:!1,sink:.12},reed:{near:()=>[id(n?9:18)],far:()=>[id(8)],mat:()=>a(.32,2.2,!1),cast:r,sink:.12},rock:{near:()=>[ad(n?1:3)],far:()=>[ad(1)],mat:()=>{let e=new S({vertexColors:!0,roughness:.93});return e.onBeforeCompile=sd(i),this.materials.push(e),e},cast:!0,sink:.28}},s=new l,c=new T,u=new te,d=new j,f=new j,p=new M,m=(e,t,n)=>{let r=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return r-Math.floor(r)};for(let r of Object.keys(o)){let i=e.plants[r];if(!i?.length)continue;let a=o[r],l=a.near(),h=n||!a.far?null:a.far();this.geometries.push(...l,...h??[]);let g=a.mat();e.finish?.(g,r);let _=e.shadows&&a.cast,v=new Map;i.forEach((e,n)=>{let r=`${n%l.length},${Math.floor(e.x/t)},${Math.floor(e.z/t)}`,i=v.get(r);i||v.set(r,i=[]),i.push(e)});for(let[t,n]of v){let i=Number(t.split(`,`)[0]),o=new ue(l[i],g,n.length);n.forEach((t,n)=>{let i=(m(t.x,t.z,1)-.5)*(r===`rock`?.7:.12);c.setFromEuler(u.set(i,t.rot,i*.5)),d.set(t.x,e.ground(t.x,t.z)-a.sink*(r===`rock`?t.scale:1),t.z);let l=m(t.x,t.z,2);f.set(t.scale,t.scale*(r===`palm`?1:.86+m(t.x,t.z,3)*.24),t.scale*(r===`rock`?.75+l*.5:1)),o.setMatrixAt(n,s.compose(d,c,f)),o.setColorAt(n,p.setRGB(.8+l*.36,.84+l*.24,.78+(1-l)*.24))}),o.computeBoundingSphere(),o.castShadow=_,as(o),o.receiveShadow=!0,o.name=`flora-${r}`,this.object.add(o);let v=null;h&&(v=new ue(h[i],g,n.length),v.instanceMatrix.copy(o.instanceMatrix),v.instanceColor=o.instanceColor,v.boundingSphere=o.boundingSphere,v.castShadow=_&&(r===`palm`||r===`tree`),as(v),v.receiveShadow=!0,v.name=`${o.name}-far`,v.visible=!1,this.object.add(v));let y=o.boundingSphere;this.patches.push({near:o,far:v,x:y.center.x,y:y.center.y,z:y.center.z,r:y.radius})}}}update(e){for(let t of this.patches){if(!t.far)continue;let n=Math.hypot(t.x-e.x,t.y-e.y,t.z-e.z)>t.r+this.farAt;t.near.visible=!n,t.far.visible=n}}dispose(){for(let e of this.patches)e.near.dispose(),e.far?.dispose();for(let e of this.geometries)e.dispose();for(let e of this.materials)e.dispose();this.leaves.dispose(),this.object.removeFromParent()}},ld=[34,110,300],ud=75,dd=[.05,.4,.03],fd=class{constructor(e){F(this,`o`,void 0),F(this,`mesh`,void 0),F(this,`geometry`,void 0),F(this,`material`,void 0),this.o=e;let r=2718,i=()=>(r=r*48271%0x7fffffff,r/0x7fffffff),a=[],o=[],s=[],c=[];for(let e=0;e<6;e++){let t=e*2.4+i()*.6,n=.24+i()*.2,r=.05+i()*.17,l=Math.cos(t*1.9)*(.04+i()*.13),u=Math.sin(t*1.9)*(.04+i()*.13),d=.011+i()*.006,f=s.length;for(let e=0;e<=2;e++){let i=e/2;for(let c of e===2?[0]:[-1,1])a.push(l+Math.cos(t)*r*i*i-Math.sin(t)*c*d*(1-i*.55),n*i,u+Math.sin(t)*r*i*i+Math.cos(t)*c*d*(1-i*.55)),o.push(Math.cos(t)*.3,1,Math.sin(t)*.3),s.push(i)}c.push(f,f+1,f+2,f+1,f+3,f+2,f+2,f+3,f+4)}if(e.flowers){let[e,t,n]=dd,r=s.length,i=(e,t,n,r)=>{a.push(e,t,n),o.push(0,1,0),s.push(r)};i(e,t-.012,n,3);for(let r=0;r<6;r++)i(e+Math.cos(r/6*6.2832)*.042,t+.012,n+Math.sin(r/6*6.2832)*.042,2);for(let e=0;e<6;e++)c.push(r,r+1+(e+1)%6,r+1+e);let l=s.length;i(e-.004,0,n,0),i(e+.004,0,n,0),i(e,t,n,1),c.push(l,l+1,l+2)}let l=new t;l.setAttribute(`position`,new k(new Float32Array(a),3)),l.setAttribute(`normal`,new k(new Float32Array(o),3)),l.setAttribute(`aTip`,new k(new Float32Array(s),1)),l.setIndex(c);let u=new Float32Array(e.count*4);for(let t=0;t<e.count;t++)u.set([i(),i(),.7+i()*.75,t<e.count*.4?0:t<e.count*.7?1:2],t*4);l.setAttribute(`aSeed`,new de(u,4)),l.instanceCount=e.count,this.geometry=l;let d=e.uniforms,{minX:p,minZ:m,size:h}=e.bounds,g=e=>e.toFixed(4);this.material=new n({side:2}),this.material.onBeforeCompile=t=>{Object.assign(t.uniforms,{uGrassMap:{value:e.map},uNoiseTex:d.uNoiseTex,uTime:d.uTime,uWindV:d.uWindV},e.hook?.uniforms),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 aSeed; // x, z offset 0..1 · size · layer
attribute float aTip;
uniform sampler2D uGrassMap;
uniform sampler2D uNoiseTex;
uniform float uTime;
uniform vec2 uWindV;
varying vec3 vGrass;
varying float vTip;
varying vec3 vPetal;
varying float vCrop;
vec3 grassAt;
float grassBloom;
float grassSize;
float grassYaw;
float grassCrop;
vec4 grassGround;
${e.hook?.pars??``}`).replace(`#include <beginnormal_vertex>`,`{
  float span = aSeed.w < 0.5 ? ${g(ld[0])} : aSeed.w < 1.5 ? ${g(ld[1])} : ${g(ld[2])};
  vec2 xz = (floor((cameraPosition.xz - aSeed.xy * span) / span + 0.5) + aSeed.xy) * span;
  grassCrop = 0.0;
  ${e.hook?.place??``}
  vec2 mapUv = (xz - vec2(${g(p)}, ${g(m)})) / ${g(h)};
  grassGround = texture2D(uGrassMap, mapUv);
  float inside = step(0.0, min(mapUv.x, mapUv.y)) * step(max(mapUv.x, mapUv.y), 1.0);
  vec4 n = texture2D(uNoiseTex, xz * 0.037);
  float cover = smoothstep(0.34, 0.6, grassGround.g * 0.95 + (n.g - 0.5) * 1.2) * inside;
  float dist = distance(xz, cameraPosition.xz);
  float edge = 1.0 - smoothstep(span * 0.36, span * 0.49, dist);
  // The widest layer stands in only where the finer ones have thinned out.
  if (aSeed.w > 1.5) edge *= smoothstep(${g(ld[1]*.3)}, ${g(ld[1]*.45)}, dist);
  grassSize = aSeed.z * cover * edge * (aSeed.w < 0.5 ? 0.75 : aSeed.w < 1.5 ? 1.5 : 2.1);
  grassSize *= step(aSeed.z * 0.7, cover + 0.1);
  grassYaw = aSeed.x * 91.0 + aSeed.y * 57.0;
  vec3 lush = vec3(0.115, 0.165, 0.045);
  vec3 dry = vec3(0.37, 0.3, 0.135);
  vGrass = mix(lush, dry, clamp(grassGround.b + (n.r - 0.5) * 0.7 + (aSeed.z - 1.0) * 0.4, 0.0, 1.0));
  // Flowers in drifts of one colour: poppies, yellow daisies, white camomile.
  float drift = texture2D(uNoiseTex, xz * 0.019 + 0.6).r;
  float pick = fract(aSeed.x * 53.7 + aSeed.y * 19.3);
  grassBloom = step(0.8, pick) * smoothstep(0.5, 0.62, texture2D(uNoiseTex, xz * 0.028 + 0.17).g) * step(0.4, cover);
  vPetal = drift < 0.44 ? vec3(0.62, 0.045, 0.018) : drift < 0.55 ? vec3(0.78, 0.5, 0.03) : vec3(0.72, 0.71, 0.62);
  ${e.hook?.ground??``}
  grassBloom *= 1.0 - step(0.5, grassCrop);
  grassAt = vec3(xz.x, grassGround.r - 0.03, xz.y);
}
#include <beginnormal_vertex>
objectNormal = normalize(vec3(objectNormal.x, 1.6, objectNormal.z));`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
{
  float c = cos(grassYaw);
  float s = sin(grassYaw);
  bool petal = aTip > 1.5;
  vec3 p = position;
  // Tufts without a flower fold its petals into the tip of their first blade.
  if (petal) p = mix(vec3(${dd.map(e=>e.toFixed(3)).join(`, `)}), p, grassBloom);
  // Corn stands taller and straighter than grass.
  p *= mix(vec3(1.0), vec3(0.8, 1.75, 0.8), grassCrop);
  p *= grassSize;
  p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
  float w = length(uWindV);
  float gust = texture2D(uNoiseTex, grassAt.xz * 0.012 - uWindV * uTime * 0.035).r;
  float along = min(aTip, 1.0);
  float bend = along * along * grassSize * (0.05 + w * 0.42 * gust + sin(uTime * 2.6 + grassAt.x * 0.8 + grassAt.z * 0.6) * 0.045 * (0.4 + w));
  p.xz += (w > 0.001 ? uWindV / w : vec2(1.0, 0.0)) * bend;
  p.y -= bend * 0.35;
  transformed = grassAt + p;
  vTip = aTip;
  vCrop = grassCrop;
}`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vGrass;
varying float vTip;
varying vec3 vPetal;
varying float vCrop;`).replace(`#include <color_fragment>`,`diffuseColor.rgb = vTip > 1.5 ? mix(vPetal, vec3(0.3, 0.2, 0.02), smoothstep(2.55, 2.75, vTip)) : vGrass * (0.42 + vTip * 0.95) * (1.0 + vCrop * 0.3 * smoothstep(0.7, 0.9, vTip));`).replace(`#include <normal_fragment_begin>`,`vec3 normal = normalize(vNormal);
vec3 nonPerturbedNormal = normal;`)},this.mesh=new f(l,this.material),this.mesh.name=`Grass`,this.mesh.frustumCulled=!1,this.mesh.receiveShadow=!0}update(e){this.mesh.visible=e.y-this.o.ground(e.x,e.z)<ud}dispose(){this.geometry.dispose(),this.material.dispose(),this.mesh.removeFromParent()}};function pd(e,t,n){let r=R(4242),i={palm:[],tree:[],shrub:[],tuft:[],reed:[],rock:[]},a=(e,t,n,a)=>void i[e].push({x:t,z:n,scale:a,rot:r()*Math.PI*2}),o=un(),s=(e,t,n,r)=>Wt(e,t,Rt)>n&&Wt(e,t,zt)>n&&(r<=0||Math.hypot(e-V.camp.x,t-V.camp.z)>r)&&!o.some(n=>Math.hypot(n.x-e,n.z-t)<n.radius+1.2),c={rock:620*e,shrub:430*e,tuft:950*e};for(let e=0;e<9e3&&(i.rock.length<c.rock||i.shrub.length<c.shrub||i.tuft.length<c.tuft);e++){let e=r()<.3,n=(r()-.5)*(e?2400:760),o=r()<.45?At(B+10+r()*(e?760:420)):10+r()*(e?1050:520);if(sn(n,o))continue;let l=t(n,o);if(l<1.5)continue;let u=z.noise(n*.013,o*.013),d=r();if(d<.32&&i.rock.length<c.rock){if(!s(n,o,6,115))continue;let e=1-on(n,o).y;a(`rock`,n,o,r()<.1+e*1.6?1+r()*2.2:.18+r()*r()*.8)}else d<.55&&l<45&&u>-.1&&i.shrub.length<c.shrub?s(n,o,5,92)&&a(`shrub`,n,o,.55+r()*.8):l<50&&u>0&&i.tuft.length<c.tuft&&s(n,o,3.5,115*.55)&&a(`tuft`,n,o,.7+r()*.8)}for(let t=0;t<260*e;t++){let e=30+r()*(B-60),t=r()<.5?-1:1;a(`rock`,H(e)+t*(31+r()*8),At(e),.16+r()*r()*.7)}for(let[e,t,n]of[[-165,335,9],[25,355,7],[-150,215,6],[-10,430,6],[90,At(B+230),7]])for(let i=0;i<n;i++){let n=r()*Math.PI*2,i=4+r()*22,[o,c]=[e+Math.cos(n)*i,t+Math.sin(n)*i];s(o,c,4,0)&&a(`palm`,o,c,.8+r()*.45)}for(let e=0;e<400&&i.tree.length<40;e++){let e=(r()-.5)*900,n=At(B+60+r()*520),i=t(e,n);!sn(e,n)&&i>2&&i<34&&s(e,n,8,0)&&a(`tree`,e,n,.5+r()*.35)}for(let n of[-1,1]){for(let e=-1740;e<-60;e+=5+r()*9){let t=z.noise(e*.009,n*7),i=105+r()*r()*75,o=qt(e)+n*i;r()>.62+t*.6||Mc(e,o,4)||(a(`palm`,e,o,.85+r()*.55),t>.2&&a(`palm`,e+3+r()*5,o+(r()-.5)*9,.6+r()*.5))}let i=1.1/Math.max(.35,e);for(let e=-1750;e<-50;e+=i*(.6+r()*.8)){if(z.noise(e*.021,n*3+.5)<-.12)continue;let i=83+r()*14,o=qt(e)+n*i,s=t(e,o);s>4.45&&s<5.7&&!Mc(e,o,2)&&a(`reed`,e,o,.8+r()*.6)}}for(let t=0;t<900*e;t++){let e=-1750+r()*1700,t=qt(e)+(r()<.6?-1:1)*(112+r()*430);if(Mc(e,t,5)||n(e,t)<.3)continue;let i=r();i<.13?a(`tree`,e,t,.75+r()*.5):i<.2?a(`palm`,e,t,.8+r()*.5):i<.55?a(`shrub`,e,t,.7+r()*.8):a(`tuft`,e,t,.9+r())}for(let e=Sc.z1+17;e<2882;e+=7.4)for(let t of[-1,1])a(`palm`,bc+t*9.6,e,.92+r()*.12);for(let e=Ec.z0-26;e<Ec.z1+34;e+=6.2)for(let t of[Tc.x0+1.5,Tc.x1-1.5])e<Tc.z0||e>Tc.z1-3||(a(r()<.6?`palm`:`tree`,t+(r()-.5),e,.62+r()*.25),a(`shrub`,t+(r()-.5)*3,e+3,.8+r()*.4));for(let e of Bc(t).yards)r()<.75&&a(r()<.7?`palm`:`tree`,e.x,e.z,.6+r()*.45);return i}var md=1900,hd={minX:-1760,minZ:2140,size:1720},gd=class{constructor(e,t,n,r){F(this,`ground`,void 0),F(this,`object`,new b),F(this,`shores`,void 0),F(this,`valley`,void 0),F(this,`grass`,void 0),F(this,`map`,null),this.ground=n,this.object.name=`Vegetation`;let i=Wo(e),a=(e,t)=>e>Sc.x0&&e<Sc.x1&&t>Sc.z0&&t<Sc.z1?xc:n(e,t),o=pd(t.vegetationScale,a,r),s=(n,r)=>new cd({uniforms:i,level:t.level,shadows:t.shadows,ground:a,plants:Object.fromEntries(Object.entries(o).map(([e,t])=>[e,t.filter(r)])),finish:(t,r)=>ns(t,e,{key:`${n}-${r}`,passageLighting:n===`shores`})});this.shores=s(`shores`,e=>e.z<md),this.valley=s(`valley`,e=>e.z>=md),this.object.add(this.shores.object,this.valley.object);let c=t.level===`high`?24e3:t.level===`medium`?1e4:0;if(c){let e=new Float32Array(473344);for(let t=0;t<344;t++)for(let i=0;i<344;i++){let a=hd.minX+(i+.5)/344*hd.size,o=hd.minZ+(t+.5)/344*hd.size;e.set([n(a,o),Mc(a,o,3)?0:r(a,o),.35,1],(t*344+i)*4)}this.map=new se(e,344,344,E,y),this.map.minFilter=this.map.magFilter=m,this.map.needsUpdate=!0,this.grass=new fd({uniforms:i,count:c,map:this.map,bounds:hd,flowers:!1,ground:n}),this.object.add(this.grass.mesh)}else this.grass=null}update(e){let t=e.camera.position;this.valley.object.visible=t.z>1200,this.shores.object.visible=t.z<2100,this.valley.object.visible&&this.valley.update(t),this.shores.object.visible&&this.shores.update(t),this.grass&&(this.grass.mesh.visible=Math.hypot(t.x-V.city.x,t.z-V.city.z)<1100&&t.y-this.ground(t.x,t.z)<48,this.grass.mesh.visible&&this.grass.update(t))}dispose(){this.shores.dispose(),this.valley.dispose(),this.grass?.dispose(),this.map?.dispose(),this.object.removeFromParent()}},_d=class{constructor(e){F(this,`object`,new b),F(this,`timeOfDay`,void 0),F(this,`sky`,void 0),F(this,`terrain`,void 0),F(this,`camp`,void 0),F(this,`city`,void 0),F(this,`plants`,void 0),F(this,`quality`,void 0),F(this,`shadowsEnabled`,void 0),F(this,`focus`,new j),F(this,`cast`,null),F(this,`shared`,void 0),F(this,`corridorFactor`,0),this.quality=e.quality,this.shared=e.shared,this.object.name=`Environment`,this.sky=new nc(e.shared.uTime,e.shared.uNoiseTex,e.quality.level===`high`?2:+(e.quality.level===`medium`)),this.timeOfDay=new qu(e.shared,this.sky,e.renderer,e.scene),this.terrain=new Pu(e.shared,e.quality),this.furnish(),this.object.add(this.sky.mesh,this.terrain.mesh,this.timeOfDay.keyLight,this.timeOfDay.keyLight.target,this.timeOfDay.hemiLight),this.shadowsEnabled=e.quality.shadows,this.configureShadows()}furnish(){let{shared:e,quality:t}=this,n=(e,t)=>this.terrain.ground(e,t);this.camp=new eu(e,t,n),this.city=new Hl(e,t,n),this.plants=new gd(e,t,n,Tu),this.cast&&this.city.populate(this.cast.people,this.cast.materials),this.object.add(this.camp.object,this.city.object,this.plants.object)}clear(){this.camp.dispose(),this.city.dispose(),this.plants.dispose()}populate(e,t){this.cast={people:e,materials:t},this.city.populate(e,t)}setRiver(e,t){this.city.river.setRed(e,t)}ground(e,t){return this.terrain.ground(e,t)}get keyLight(){return this.timeOfDay.keyLight}get pickables(){return[...this.camp.pickables,...this.city.pickables]}configureShadows(){let e=this.timeOfDay.keyLight,t=this.shadowsEnabled&&this.quality.shadows;if(e.castShadow=t,t){let t=this.quality.shadowMapSize;e.shadow.mapSize.x!==t&&(e.shadow.mapSize.set(t,t),e.shadow.map?.dispose(),e.shadow.map=null);let n=e.shadow.camera,r=this.quality.level===`high`?110:80;n.left=-r,n.right=r,n.top=r,n.bottom=-r,n.near=10,n.far=1500,n.updateProjectionMatrix(),rs(e.shadow)}}setShadowsEnabled(e){this.shadowsEnabled=e,this.configureShadows()}update(e){this.timeOfDay.update(e.dt>0?e.dt:e.realDt,this.corridorFactor),this.sky.update(e.camera),e.camera.getWorldDirection(this.focus),this.focus.y=0,this.focus.normalize().multiplyScalar(40).add(e.camera.position);let t=this.quality.level===`high`?2:4;this.focus.set(Math.round(this.focus.x/t)*t,Math.round(this.focus.y/t)*t,Math.round(this.focus.z/t)*t),this.timeOfDay.placeKeyLight(this.focus);let n=1-Math.min(1,this.timeOfDay.daylight*1.6);this.camp.update(e.time,n,e.camera.position),this.city.update(e,n),this.plants.update(e)}setQuality(e){let t=e.level!==this.quality.level;this.quality=e,t&&(this.clear(),this.terrain.setQuality(e),this.furnish()),this.configureShadows()}dispose(){this.sky.dispose(),this.terrain.dispose(),this.clear(),this.timeOfDay.keyLight.shadow.dispose(),this.timeOfDay.keyLight.dispose(),this.timeOfDay.hemiLight.dispose(),this.object.removeFromParent()}},vd={minX:-1400,minZ:-B-900,sizeX:2800,sizeZ:B+1800};function yd(t=512){let{minX:n,minZ:r,sizeX:i,sizeZ:o}=vd,s=t,c=Math.min(4096,Math.round(t*o/i/4)*4),l=new Uint16Array(s*c);for(let e=0;e<c;e++){let t=r+(e+.5)/c*o;for(let r=0;r<s;r++){let a=n+(r+.5)/s*i;l[e*s+r]=oe.toHalfFloat(U(a,t))}}let u=new se(l,s,c,e,a);return u.minFilter=m,u.magFilter=m,u.wrapS=ie,u.wrapT=ie,u.generateMipmaps=!1,u.needsUpdate=!0,u.userData.shared=!0,u}function bd(){let{minX:e,minZ:t,sizeX:n,sizeZ:r}=vd;return new ae(e,t,n,r)}var xd=`
${Ko}
${qo}
${Jo}
${nl}
varying vec3 vWorld;
varying float vDepth;
varying float vFoam;
varying float vLat;
varying float vS;
varying float vRidgeK;
varying float vAmp;
varying vec2 vHeap; // slope of everything but the waves

/** The raised water beside the passage, the closing surge, the swell after it and the ring of the strike. */
float extraHeight(vec2 p, out float foam) {
  float s = -p.y;
  float side = p.x < corridorCenterX(s) ? -1.0 : 1.0;
  float lat = abs(p.x - corridorCenterX(s));
  float h = 0.0;
  foam = 0.0;
  if (uOpenFront <= 0.0 && uTurbulence <= 0.0 && uRipple.w <= 0.0) return h;
  if (s > 0.0 && s < PASSAGE_LENGTH && lat < 420.0) {
    float top = wallTopY(s);
    float hw = corridorHalfWidth(s);
    h += heapHeight(s, side, lat);
    h += crestHeave(s, side) * exp(-max(lat - crestHalfWidth(s), 0.0) / 24.0);
    float edge = lat - hw;
    foam += (1.0 - smoothstep(0.0, 10.0, edge - wallBay(s, side))) * smoothstep(0.5, 3.0, top);
    float o = seaOpen(s);
    // Leading edge of the parting
    foam += smoothstep(0.01, 0.25, o) * (1.0 - smoothstep(0.55, 1.0, o)) * exp(-max(edge, 0.0) / 45.0) * 1.2;
    // Closing surge: a mound of water where the walls meet, plus heavy foam
    float c = seaClose(s);
    float surge = sin(3.14159 * c) * shoreRamp(s);
    h += surge * awayFromEnds(s) * 9.0 * exp(-lat / 45.0) * (0.6 + 0.8 * vnoise(vec2(s * 0.03, uTime * 0.5)));
    foam += surge * exp(-lat / 80.0) * 2.1;
    // Toward each shore the sea laid open is shallow: the water stands in a low bank there.
    if (hw > 0.0 && top < 0.1) h += (terrainHeightTex(vec2(corridorCenterX(s), p.y)) - 0.05) * (1.0 - smoothstep(0.0, 9.0, edge));
  }
  // The ends of the parted water break on the beach.
  float endS = min(s, PASSAGE_LENGTH - s);
  if (endS > -30.0 && endS < 70.0 && uCloseFront > 0.0) {
    float ce = seaClose(s < 1500.0 ? WATER_EDGE_S + 3.0 : PASSAGE_LENGTH - WATER_EDGE_S - 3.0);
    float broken = smoothstep(0.08, 0.5, ce) * exp(-abs(endS - 16.0) / 15.0) * (1.0 - smoothstep(110.0, 190.0, lat));
    foam += broken * (0.8 + 0.5 * vnoise(p * 0.06 + uTime * 0.2));
  }
  // Swell after the waters close
  float window = smoothstep(-60.0, 40.0, s) * (1.0 - smoothstep(PASSAGE_LENGTH - 40.0, PASSAGE_LENGTH + 60.0, s));
  float tb = uTurbulence * window;
  if (tb > 0.0) {
    float n = vnoise(p * 0.012 + uTime * 0.05);
    // Where the sea is shallow the swell is low: it never bares the bed.
    float room = smoothstep(1.0, 11.0, -terrainHeightTex(p));
    h += tb * room * (3.4 * sin(lat * 0.075 - uTime * 1.7 + n * 5.0) * exp(-lat / 300.0) + 1.8 * sin(s * 0.05 + uTime * 0.9 + n * 6.0) * exp(-lat / 160.0) + (n - 0.5) * 3.0 * exp(-lat / 220.0));
    foam += tb * (exp(-lat / 150.0) * (0.35 + 0.9 * n) + exp(-lat / 38.0) * 0.5);
  }
  // Ring ripple from the strike point
  if (uRipple.w > 0.0) {
    float age = uTime - uRipple.z;
    float r = length(p - uRipple.xy);
    float front = age * 24.0;
    float ring = exp(-pow((r - front) / 7.0, 2.0)) * uRipple.w * exp(-age * 0.3) * step(0.0, age);
    h += ring * 0.9;
    foam += ring * 0.7;
  }
  return h;
}

void main() {
  vec3 pos = position;
  vec2 p = pos.xz;
  float s = -p.y;
  float lat = abs(p.x - corridorCenterX(s));
  float ground = terrainHeightTex(p);

  // Waves shrink in shallow water and on the raised crest beside the passage.
  float depth0 = -ground;
  float top = wallTopY(s);
  float plateau = top > 0.1 ? ridgeHeight(s, lat) / top : 0.0;
  float amp = waveScale() * seaPatch(p) * clamp(depth0 / 7.0, 0.1, 1.0) * (1.0 - 0.75 * plateau);
  float wave = waveHeight(p, amp);
  // Swash: small waves arriving on the beaches run up and back down the sand.
  float shallowK = 1.0 - smoothstep(0.0, 2.6, depth0);
  float towardShore = s < PASSAGE_LENGTH * 0.5 ? 1.0 : -1.0;
  float swPhase = dot(p, vec2(0.12, towardShore)) * 0.11 - uTime * 0.85 + vnoise(p * 0.02) * 4.0;
  wave += pow(0.5 + 0.5 * sin(swPhase), 3.0) * 0.22 * shallowK * (0.6 + 0.4 * uWind.z);

  float foam;
  float f1;
  const float e = 2.0;
  float hx = extraHeight(p, foam);
  vHeap = vec2(extraHeight(p + vec2(e, 0.0), f1) - hx, extraHeight(p + vec2(0.0, e), f1) - hx) / e;

  pos.y = wave + hx;
  vWorld = (modelMatrix * vec4(pos, 1.0)).xyz;
  vDepth = pos.y - ground;
  vFoam = clamp(foam, 0.0, 2.0);
  vLat = lat;
  vS = s;
  vRidgeK = top > 0.1 ? clamp(hx / max(top, 1.0), 0.0, 1.3) : 0.0;
  vAmp = amp;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}
`,Sd=`
${Ko}
${qo}
${Jo}
${Yo}
${Xo}
${nl}
varying vec3 vWorld;
varying float vDepth;
varying float vFoam;
varying float vLat;
varying float vS;
varying float vRidgeK;
varying float vAmp;
varying vec2 vHeap;

void main() {
  float hwNow = corridorHalfWidth(vS);
  float side = vWorld.x < corridorCenterX(vS) ? -1.0 : 1.0;
  if (hwNow > 0.0 && vLat < 60.0 && vLat < min(hwNow, crestHalfWidth(vS)) + wallBay(vS, side)) discard;

  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec2 p = vWorld.xz;
  float t = uTime;
  float foot = max(length(fwidth(p)), 1e-4);
  float depth = max(vDepth, 0.0);
  float steep = length(vHeap);

  // On the running slopes of the heap the small waves are lost in the churn.
  vec3 w = waveSlope(p, vAmp, steep > 0.3 ? max(foot, 4.7) : foot);
  vec2 g = w.xy + vHeap + rippleSlope(p, foot, dist, 0.2 + uWind.z * 0.22 + uStorm * 0.2);

  vec3 L = normalize(uLightDir);
  float sunK = luminance3(uLightColor);
  vec3 light = uAmbientSky * 0.55 + uLightColor * max(L.y, 0.0) * 0.27 * (1.0 - 0.6 * uStorm);

  // --- Foam -------------------------------------------------------------------------------
  float lace = foamLace(p, dist);
  vec4 broad = texture2D(uNoiseTex, p * 0.0077 + t * 0.0018);
  float amount = smoothstep(0.17, 0.42, w.z + (broad.r - 0.5) * 0.35) * smoothstep(0.25, 0.8, uWind.z) * 0.75;
  // Long streaks of old foam lying along the wind.
  vec2 wd = normalize(uWind.xy);
  float streak = texture2D(uNoiseTex, vec2(dot(p, wd) * 0.004, dot(p, vec2(-wd.y, wd.x)) * 0.034) + t * 0.0016).g;
  amount = max(amount, smoothstep(0.6, 0.8, streak) * uWind.z * 0.3);
  // Small breakers: lines of foam moving in toward the beach.
  float breaker = pow(0.5 + 0.5 * sin(depth * 2.6 + t * 0.85 + (broad.g - 0.5) * 9.0), 5.0);
  float shallow = smoothstep(0.05, 0.4, depth) * (1.0 - smoothstep(1.2, 3.4, depth));
  amount = max(amount, breaker * shallow * (0.5 + 0.35 * uWind.z));
  amount = max(amount, (1.0 - smoothstep(0.0, 0.3, depth)) * (0.45 + 0.3 * sin(t * 0.7 + broad.b * 12.0)));

  // The heaped water: white water breaks from the crest and runs down its back in ropes.
  float rk = clamp(vRidgeK, 0.0, 1.0);
  float churn = 0.0;
  if (rk > 0.004 || steep > 0.06) {
    vec2 down = steep > 1e-3 ? -vHeap / steep : vec2(side, 0.0);
    float wx = down.x * down.x;
    vec2 warp = (broad.rg - 0.5) * 22.0;
    vec2 qa = vec2(p.y, p.x * sign(down.x + 1e-4)) + warp;
    vec2 qb = vec2(p.x, p.y * sign(down.y + 1e-4)) + warp;
    // Along x and along z, blended only where the water runs down between the two.
    wx = smoothstep(0.3, 0.7, wx);
    float ropes = 0.0;
    float fine = 0.0;
    if (wx > 0.0) {
      ropes += textureGrad(uFoamTex, vec2(qa.x / 21.0, qa.y / 58.0 - t * 0.11), foot * vec2(0.048, 0.0), foot * vec2(0.0, 0.017)).r * wx;
      fine += textureGrad(uFoamTex, vec2(qa.x / 6.0, qa.y / 15.0 - t * 0.38) + 0.3, foot * vec2(0.166, 0.0), foot * vec2(0.0, 0.066)).r * wx;
    }
    if (wx < 1.0) {
      ropes += textureGrad(uFoamTex, vec2(qb.x / 21.0, qb.y / 58.0 - t * 0.11), foot * vec2(0.048, 0.0), foot * vec2(0.0, 0.017)).r * (1.0 - wx);
      fine += textureGrad(uFoamTex, vec2(qb.x / 6.0, qb.y / 15.0 - t * 0.38) + 0.3, foot * vec2(0.166, 0.0), foot * vec2(0.0, 0.066)).r * (1.0 - wx);
    }
    float body = texture2D(uNoiseTex, vec2(p.y * 0.006, p.x * 0.003 - side * t * 0.004)).b;
    churn = smoothstep(0.05, 0.5, steep) * smoothstep(0.0, 0.05, rk);
    float run = churn * smoothstep(0.38, 0.68, body + 0.22 * steep) * 0.62;
    float toe = smoothstep(0.004, 0.05, rk) * (1.0 - smoothstep(0.07, 0.25, rk)) * 0.5;
    float white = max(max(run, toe), smoothstep(0.8, 1.0, rk) * 0.32);
    float mixLace = ropes * 0.5 + fine * 0.5;
    lace = mix(lace, mixLace, smoothstep(0.02, 0.2, steep));
    amount = max(amount, white);
    // Lumps and hollows of running water.
    vec2 r = texture2D(uWaterTex, vec2(qa.x / 17.0, qa.y / 34.0 - t * 0.17)).rg - 0.5;
    g -= vec2(r.y * down.x, r.x) * 0.9 * churn * (1.0 - smoothstep(1.5, 6.0, foot));
  }
  amount = max(amount, clamp(vFoam, 0.0, 1.0) * (0.55 + 0.6 * broad.a));
  float foam = foamCover(amount, lace) * (1.0 - smoothstep(900.0, 2600.0, dist) * 0.7);

  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));

  // --- Optics -----------------------------------------------------------------------------
  // Fresnel decides how much of the sky is mirrored; what is not reflected enters the water and
  // is absorbed along the (slanted) path to the sea bed. Output is premultiplied: the sea bed
  // drawn underneath shows through only where light really gets through.
  float cosV = clamp(dot(N, V), 0.0, 1.0);
  float F = 0.02 + 0.98 * pow(1.0 - cosV, 5.0);
  // Far away many small waves share a pixel: together they mirror less at grazing angles.
  F *= mix(1.0, 0.6, smoothstep(60.0, 1500.0, dist) * (0.4 + 0.6 * smoothstep(0.2, 0.7, uWind.z)));
  F *= 1.0 - 0.45 * churn;
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  // Clouds are looked up only where enough of them would be seen.
  vec3 refl = skyColor(R, uQuality > 0.4 && F > 0.045 ? 1.0 : 0.0);
  float path = depth / max(V.y, 0.16);
  // Red goes first, then green: shallows are turquoise, the deep is blue.
  vec3 through = exp(-path * vec3(0.42, 0.13, 0.12));
  vec3 bodyShallow = vec3(0.03, 0.2, 0.18);
  vec3 bodyDeep = vec3(0.005, 0.046, 0.068);
  vec3 body = mix(bodyShallow, bodyDeep, 1.0 - exp(-depth * 0.09)) * (0.86 + 0.28 * broad.b);
  // Air beaten into the water turns it paler and greener; so does a storm.
  body = mix(body, vec3(0.05, 0.155, 0.15), clamp(churn * 0.55 + rk * 0.25, 0.0, 0.8));
  // A steep slope is thin water with light behind it, like the faces of the passage.
  body = mix(body, vec3(0.035, 0.2, 0.185), smoothstep(0.45, 1.5, steep) * 0.75);
  body = mix(body, vec3(0.075, 0.115, 0.112), uStorm * 0.75);
  // Where the two sides have met, the sea is full of air: pale, and white in the thick of it.
  body = mix(body, vec3(0.17, 0.3, 0.28), clamp(vFoam - 0.12, 0.0, 1.0) * (0.35 + 0.5 * broad.r));
  body *= light;
  // Light carried through the thin tops of the waves and over the crest of the heap.
  float back = pow(clamp(dot(-V, L) * 0.5 + 0.5, 0.0, 1.0), 4.0) * smoothstep(-0.05, 0.1, L.y);
  body += vec3(0.03, 0.2, 0.17) * back * sunK * (clamp(w.z * 1.6, 0.0, 0.5) + rk * rk * 0.16);
  float gone = 1.0 - (through.r + through.g + through.b) / 3.0;
  vec3 col = refl * F + body * (1.0 - F) * (1.0 - through);
  float alpha = 1.0 - (1.0 - F) * (1.0 - gone);

  // Sun and moon glitter: a broad, broken path of light.
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float e = mix(620.0, 110.0, smoothstep(10.0, 900.0, dist));
  float spec = pow(ndh, e) * (e + 8.0) / 170.0 + pow(ndh, 30.0) * 0.035;
  col += uLightColor * min(spec, 5.0) * smoothstep(-0.02, 0.05, L.y) * (1.0 - uStorm * 0.85) * (1.0 - foam);

  // Foam, shaded by the slope it lies on.
  float ndl = max(dot(N, L), 0.0);
  vec3 foamCol = vec3(0.82, 0.86, 0.86) * (uAmbientSky * 0.62 + uLightColor * (0.06 + 0.24 * ndl)) * (0.62 + 0.38 * lace);
  float fa = foam * 0.9;
  col = mix(col, foamCol, fa);
  alpha = mix(alpha, 1.0, fa);

  // Feather the very edge of the water against the sand.
  float edgeK = smoothstep(-0.03, 0.06, vDepth);
  col *= edgeK;
  alpha *= edgeK;

  // Haze (the sea bed underneath has its own).
  vec4 haze = hazeAt(vWorld);
  float cover = clamp(mix(alpha, 1.0, haze.a), 0.0, 1.0);
  gl_FragColor = vec4(mix(col, haze.rgb, haze.a) / max(cover, 1e-3), 1.0);
  ${Zo}
  gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
}
`,Cd=class e{constructor(e,t){F(this,`mesh`,new b),F(this,`material`,void 0),this.material=new le({name:`Ocean`,uniforms:{...e},vertexShader:xd,fragmentShader:Sd,transparent:!0,depthWrite:!0,premultipliedAlpha:!0}),this.mesh.name=`Ocean`,this.build(t)}build(t){for(let n of e.buildGeometry(t)){let e=new f(n,this.material);e.name=`Ocean`,e.renderOrder=10,e.userData.hotspot=`sea`,this.mesh.add(e)}}static buildGeometry(e){let t=e.waterSpacing,n=B,r=ou([[-210,280,3*t]],1.045,-Tt,Tt),i=ou([[-(n+120),-(n-320),3*t],[-(n-320),-320,7.5*t],[-320,120,3*t]],1.06,-(n+Tt),Tt);for(let e of[33.7,34,34+wt,n-34-wt,n-34,n-34+.3])i.push(-e);i.sort((e,t)=>e-t);for(let e=i.length-1;e>0;e--)i[e]-i[e-1]<.05&&i.splice(e,1);let a=r.length,o=i.length,s=new Float32Array(a*o*3);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=(e*a+t)*3;s[n]=r[t],s[n+1]=0,s[n+2]=i[e]}let c=new k(s,3),l=new Uint8Array(a*o);i.forEach((e,t)=>{e<40&&e>-(n+40)||r.forEach((n,r)=>{U(n,e)>7&&(l[t*a+r]=1)})});let u=[];for(let e=0;e<11;e++)for(let t=0;t<5;t++){let[n,s]=[Math.floor(t*(a-1)/5),Math.floor((t+1)*(a-1)/5)],[d,f]=[Math.floor(e*(o-1)/11),Math.floor((e+1)*(o-1)/11)],p=[];for(let e=d;e<f;e++)for(let t=n;t<s;t++){let n=e*a+t;l[n]&&l[n+1]&&l[n+a]&&l[n+a+1]||p.push(n,n+a,n+1,n+1,n+a,n+a+1)}if(!p.length)continue;let m=new fe;m.setAttribute(`position`,c),m.setIndex(new k(new Uint32Array(p),1)),m.boundingBox=new _e(new j(r[n],-8,i[d]),new j(r[s],64,i[f])),m.boundingSphere=m.boundingBox.getBoundingSphere(new O),u.push(m)}return u}setQuality(e){this.clear(),this.build(e)}clear(){for(let e of[...this.mesh.children])e.geometry.dispose(),e.removeFromParent()}dispose(){this.clear(),this.material.dispose()}},wd=22,Td=class{constructor(e){F(this,`shared`,void 0),F(this,`st`,pn()),F(this,`ph`,`calm`),F(this,`anim`,null),F(this,`settle`,0),F(this,`time`,0),F(this,`listeners`,new Set),this.shared=e,this.write()}get state(){return this.st}get phase(){return this.ph}get openness(){return xn(this.st)}get isFullyOpen(){return Sn(this.st)}get animationProgress(){return this.anim?N(this.anim.t):1}onPhaseChange(e){return this.listeners.add(e),()=>this.listeners.delete(e)}setPhase(e){if(e!==this.ph){this.ph=e;for(let t of[...this.listeners])t(e)}}setCalm(){this.anim=null,this.st.openFront=0,this.st.closeFront=0,this.st.turbulence=0,this.settle=0,this.write(),this.setPhase(`calm`)}setOpen(){this.anim=null,this.st.openFront=dn,this.st.closeFront=0,this.st.turbulence=0,this.settle=0,this.write(),this.setPhase(`open`)}open(e=14){(this.ph===`closing`||this.ph===`settling`)&&(this.st.closeFront=0,this.st.openFront=0,this.st.turbulence=0),this.isFullyOpen?this.setPhase(`open`):(this.anim={kind:`open`,t:0,duration:Math.max(.1,e),from:this.st.openFront},this.setPhase(`opening`))}close(e=9){this.ph!==`calm`&&this.ph!==`settling`&&(this.isFullyOpen||(this.st.openFront=dn),this.anim={kind:`close`,t:0,duration:Math.max(.1,e),from:0},this.st.closeFront=0,this.setPhase(`closing`))}triggerRipple(e,t){this.shared.uRipple.value.set(e,t,this.time,1)}update(e,t){this.time=t;let n=this.anim;n?(n.t=Math.min(1,n.t+e/n.duration),n.kind===`open`?(this.st.openFront=n.from+(dn-n.from)*We(n.t),n.t>=1&&(this.anim=null,this.st.openFront=dn,this.setPhase(`open`))):(this.st.closeFront=fn*(n.t+.45*(We(n.t)-n.t)),this.st.turbulence=Math.max(this.st.turbulence,N(n.t*1.4)),n.t>=1&&(this.anim=null,this.st.openFront=0,this.st.closeFront=0,this.st.turbulence=1,this.settle=0,this.setPhase(`settling`)))):this.ph===`settling`&&(this.settle+=e,this.st.turbulence=1-N(this.settle/wd),this.st.turbulence<=0&&(this.st.turbulence=0,this.setPhase(`calm`)));let r=this.shared.uRipple.value;r.w>0&&t-r.z>10&&(r.w=0),this.write()}write(){this.shared.uOpenFront.value=this.st.openFront,this.shared.uCloseFront.value=this.st.closeFront,this.shared.uTurbulence.value=this.st.turbulence}dispose(){this.listeners.clear()}},Ed=`
float wallTurb(vec2 q, float t) {
  vec2 w = vec2(vnoise3(vec3(q * 0.035, t * 0.22)), vnoise3(vec3(q.yx * 0.05 + 5.2, t * 0.2))) - 0.5;
  float big = vnoise3(vec3(q.x * 0.06 + w.x * 2.0, q.y * 0.034 + t * 0.55 + w.y * 1.6, t * 0.22));
  return big * 0.72 + vnoise3(vec3(q.x * 0.15, q.y * 0.075 + t * 1.1, t * 0.5)) * 0.28;
}
`,Dd=`
/** Wall point at along-coordinate s, height parameter v (0 floor .. 1 crest). */
vec3 wallPoint(float s, float v, float side) {
  // Heights and widths come from the full-height part of the passage, so the walls
  // stand at full height right up to the end cliffs.
  float sP = s;
  // 0 at the ends of the walls (where they meet the end faces), 1 from 30 m inside.
  float endK = smoothstep(WATER_EDGE_S, WATER_EDGE_S + 30.0, min(sP, PASSAGE_LENGTH - sP));
  s = clamp(s, WATER_EDGE_S + SHORE_RAMP + 0.05, PASSAGE_LENGTH - WATER_EDGE_S - SHORE_RAMP - 0.05);
  float o = seaOpen(s);
  float c = seaClose(s);
  float W0 = PASSAGE_HALF_WIDTH * o;
  float bay = wallBay(sP, side);
  float rollK = min(bay / CREST_ROLL, 1.0);
  bay -= CREST_ROLL * rollK;
  float bottomX = W0 * (1.0 - c) + bay;
  // While closing, the crest leads: it curls inwards and meets the other side first.
  float topX = crestHalfWidth(s) + bay;
  float floorY = passageFloorY(s) - 2.5;
  float topY = heapHeight(s, side, corridorHalfWidth(s) + bay + CREST_ROLL * rollK) + 0.25;
  topY += crestHeave(sP, side);
  float y = mix(floorY, topY, v);
  float x = mix(bottomX, topX, smoothstep(0.0, 1.0, v));
  // The crest rolls back into the heaped water behind it.
  float yr = clamp((y - (topY - 9.0)) / 9.0, 0.0, 1.0);
  x += CREST_ROLL * rollK * (1.0 - sqrt(max(1.0 - yr * yr, 0.0)));
  // Churning foot spreading a little into the passage.
  float up = max(y - floorY - 2.0, 0.0);
  x -= (2.2 + 2.0 * vnoise(vec2(s * 0.12 + side * 9.0, uTime * 0.7))) * exp(-up * 0.55) * o * (1.0 - c) * endK;
  // Heaving: broad bulges in and out of the face, and upright folds like the ribs of a cliff.
  float sv = smoothstep(0.0, 0.08, v) * (1.0 - smoothstep(0.9, 1.0, v));
  float heave = (wallTurb(vec2(s + side * 41.0, y), uTime) - 0.5) * 6.0;
  heave += (vnoise(vec2(s * 0.085 + side * 13.0 + y * 0.012, uTime * 0.1)) - 0.5) * 4.2;
  x += heave * sv * o * (1.0 - c) * endK;
  // Collapse to an invisible line where the sea is not parted.
  float alive = step(0.0008, o * (1.0 - c * c * c));
  y = mix(floorY, y, alive);
  x = mix(0.0, x, alive);
  return vec3(corridorCenterX(sP) + side * x, y, -sP);
}
`,Od=`
${Ko}
${qo}
${Jo}
${Ed}
${Dd}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vTop;
varying float vFloor;
varying float vU;
varying float vInside;
varying vec3 vAlong;
void main() {
  float s = position.x;
  float v = position.y;
  float side = position.z;
  vec3 P = wallPoint(s, v, side);
  vec3 Ps1 = wallPoint(s + 1.2, v, side);
  vec3 Pv1 = wallPoint(s, min(v + 0.012, 1.0), side);
  vec3 Pv0 = wallPoint(s, max(v - 0.012, 0.0), side);
  vec3 N = cross(Ps1 - P, Pv1 - Pv0);
  N = length(N) > 1e-6 ? normalize(N) * -side : vec3(-side, 0.0, 0.0);
  vNormal = N;
  vWorld = P;
  float sH = clamp(s, WATER_EDGE_S + SHORE_RAMP + 0.05, PASSAGE_LENGTH - WATER_EDGE_S - SHORE_RAMP - 0.05);
  vS = sH;
  vSide = side;
  vTop = wallTopY(sH) * crestShape(sH, side);
  vFloor = passageFloorY(s);
  vU = s + side * 41.0;
  vInside = smoothstep(WATER_EDGE_S, WATER_EDGE_S + 24.0, min(s, PASSAGE_LENGTH - s));
  vAlong = vec3(0.0, 0.0, -1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,kd=`
${Ko}
${qo}
${Jo}
${Ed}
${Dd}
attribute vec2 aCap;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vTop;
varying float vFloor;
varying float vU;
varying float vInside;
varying vec3 vAlong;

/**
 * Outline of an end, in (lateral distance from the passage centre, depth d into the sea
 * from the face's base line). u = 0 is the end of the passage wall at d = END_ROUND;
 * the outline turns through a quarter circle of radius END_ROUND to d = 0, then runs
 * straight out across the heaped water.
 */
void capOutline(float u, float W, out float lat, out float d, out float cT, out float sT, out float arcLen) {
  float span = RIDGE_PLATEAU + RIDGE_FALLOFF;
  float R = END_ROUND;
  float arc = 1.5707963 * R;
  float total = arc + span - R;
  float uA = arc / total;
  float th = 1.5707963 * clamp(u / uA, 0.0, 1.0);
  cT = cos(th);
  sT = sin(th);
  lat = W + R - R * cT + max(u - uA, 0.0) * total;
  d = R - R * sT;
  arcLen = u * total;
}

vec3 capPoint(float u, float v, float side, float endDir, out float top, out float floorY) {
  float sWeld = endDir > 0.0 ? WATER_EDGE_S : PASSAGE_LENGTH - WATER_EDGE_S;
  float sBase = sWeld - endDir * END_ROUND;
  float sIn = sWeld + endDir * (SHORE_RAMP + 2.0);
  float o = seaOpen(sIn);
  float c = seaClose(sIn);
  float lat;
  float d;
  float cT;
  float sT;
  float arcLen;
  capOutline(u, corridorHalfWidth(sIn), lat, d, cT, sT, arcLen);
  // As the sea closes the face leans back over the slope behind it and is soon swallowed by it:
  // from then on the surface of the sea itself runs down to the beach.
  float slump = slumpLength(sWeld);
  top = heapHeight(sIn + endDir * slump, side, lat) * (1.0 - 0.75 * smoothstep(5.0, 26.0, slump));
  // Where the heap runs out the face ends below the surface.
  top += mix(-4.5, 0.6, smoothstep(0.5, 8.0, top));
  float sPt = sBase + endDir * d;
  float cx = corridorCenterX(sPt);
  floorY = min(terrainHeightTex(vec2(cx + side * lat, -sPt)), 0.0) - 1.2;
  // Weld the start of the outline to the end of the passage wall (same function, same points).
  vec3 Wend = wallPoint(sWeld, v, side);
  float weld = 1.0 - smoothstep(0.0, 0.035, u);
  floorY = mix(floorY, passageFloorY(sIn) - 2.5, weld);
  float y = mix(floorY, top, v);
  lat = mix(lat, side * (Wend.x - cx), weld);
  y = mix(y, Wend.y, weld);
  // The crest rolls over and back into the sea (towards the heaped water behind), so the
  // top meets the raised sea surface instead of ending in a knife edge.
  float Bv = min(END_ROUND, 0.6 * max(top - floorY, 0.0));
  float yr = clamp((y - (top - Bv)) / max(Bv, 1e-3), 0.0, 1.0);
  float roll = 1.0 - sqrt(max(1.0 - yr * yr, 0.0));
  d += roll * (END_ROUND + 0.8 + slump) * sT;
  // Heave: spurs and bulges out of the face (never back into the water behind it).
  float heave = clamp((wallTurb(vec2(arcLen, y), uTime) - 0.35) * 5.0, 0.0, 3.0);
  heave += vnoise(vec2(arcLen * 0.045 + side * 3.0 + endDir * 7.0, uTime * 0.06)) * 7.0;
  float away = smoothstep(0.02, 0.12, u);
  float sv = (1.0 - smoothstep(0.7, 0.97, v)) * away;
  heave *= sv * o * (1.0 - c);
  lat -= heave * cT;
  d -= heave * sT;
  float alive = step(0.5, top - 0.6);
  // Where there is no heap the face stays buried in the ground.
  y = mix(floorY - 30.0, y, alive);
  return vec3(cx + side * lat, y, -(sBase + endDir * d));
}

void main() {
  float u = position.x;
  float v = position.y;
  float side = aCap.x;
  float endDir = aCap.y;
  float top;
  float floorY;
  float t2;
  float f2;
  vec3 P = capPoint(u, v, side, endDir, top, floorY);
  vec3 Pu = capPoint(min(u + 0.004, 1.0), v, side, endDir, t2, f2);
  vec3 Pu0 = capPoint(max(u - 0.004, 0.0), v, side, endDir, t2, f2);
  vec3 Pv = capPoint(u, min(v + 0.008, 1.0), side, endDir, t2, f2);
  vec3 Pv0 = capPoint(u, max(v - 0.008, 0.0), side, endDir, t2, f2);
  float lat;
  float d;
  float cT;
  float sT;
  float arcLen;
  float sWeld = endDir > 0.0 ? WATER_EDGE_S : PASSAGE_LENGTH - WATER_EDGE_S;
  float sIn = sWeld + endDir * (SHORE_RAMP + 2.0);
  capOutline(u, corridorHalfWidth(sIn), lat, d, cT, sT, arcLen);
  // Outward direction of the outline (towards the beach and the passage) in world space.
  vec3 outward = vec3(-side * cT, 0.0, endDir * sT);
  vec3 N = cross(Pu - Pu0, Pv - Pv0);
  N = length(N) > 1e-6 ? normalize(N) : outward;
  if (dot(N, outward) < 0.0) N = -N;
  vNormal = N;
  vWorld = P;
  vS = sIn;
  vSide = side;
  vTop = top;
  vFloor = floorY + 1.2;
  // Texture coordinate and flow direction continue seamlessly from the passage wall.
  vU = sWeld + side * 41.0 - endDir * arcLen;
  vAlong = -endDir * vec3(side * sT, 0.0, endDir * cT);
  vInside = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,Ad=`
${Ko}
${qo}
${Jo}
${Yo}
${Xo}
${Qo}
${nl}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vTop;
varying float vFloor;
varying float vU;
varying float vInside; // 1 between the two faces, 0 on the ends that look at the beach
varying vec3 vAlong;
uniform float uCalmFlow;

void main() {
  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec3 N0 = normalize(vNormal);
  bool outer = dot(N0, V) < 0.0;
  if (outer) N0 = -N0;

  float y = vWorld.y;
  float belowCrest = max(vTop - y, 0.0);
  float aboveFloor = max(y - vFloor, 0.0);
  vec3 L = normalize(uLightDir);
  float sunK = luminance3(uLightColor);
  float c = seaClose(vS);
  float t = uTime * (1.0 - 0.6 * uCalmFlow);
  vec2 q = vec2(vU, y);
  float foot = max(length(fwidth(q)), 1e-4);
  float near = 1.0 - smoothstep(25.0, 150.0, dist);

  // --- White water -------------------------------------------------------------------
  // Veils run down from the crest, long in some places and short in others, drawn out into
  // threads as they fall; between them the water is clear.
  vec4 broad = texture2D(uNoiseTex, vec2(q.x * 0.0092, q.y * 0.0031 + t * 0.004));
  vec4 bend = texture2D(uNoiseTex, vec2(q.x * 0.021 + 0.4, q.y * 0.012 + t * 0.013));
  vec2 qf = q + vec2((bend.r - 0.5) * 9.0, 0.0);
  float threads = texture2D(uFoamTex, vec2(qf.x / 34.0, qf.y / 95.0 + t * 0.085)).b * 0.55 + texture2D(uFoamTex, vec2(qf.x / 12.0 + 0.37, qf.y / 44.0 + t * 0.19)).b * 0.45;
  float laceA = texture2D(uFoamTex, vec2(qf.x / 15.0, qf.y / 41.0 + t * 0.17)).r;
  float laceB = texture2D(uFoamTex, vec2(qf.x / 4.4 + 0.71, qf.y / 11.0 + t * 0.55)).r;
  float pattern = threads * 0.5 + laceA * 0.27 + mix(0.4, laceB, near) * 0.23;
  // The ends, open to the beach, are torn into falling water almost from top to bottom.
  float reach = mix(2.5, 30.0, smoothstep(0.42, 0.74, broad.r)) + (1.0 - vInside) * (7.0 + 26.0 * smoothstep(0.35, 0.62, broad.g));
  float veil = exp(-belowCrest / reach);
  float footH = 1.6 + 6.0 * bend.g * bend.g;
  float boil = 1.0 - smoothstep(0.0, footH * 1.6, aboveFloor);
  // Where the water beats against the ground the foam churns every way instead of falling in threads.
  float churn = texture2D(uWaterTex, vec2(q.x / 9.5 + bend.r, q.y / 7.0 - t * 0.09)).b * 0.55 + texture2D(uWaterTex, vec2(q.x / 3.1 - t * 0.05, q.y / 2.6 + t * 0.16)).b * 0.45;
  pattern = mix(pattern, churn * 1.08, smoothstep(0.1, 0.7, boil));
  // The falling faces break up into broad patches of white water.
  float burst = texture2D(uWaterTex, vec2(q.x / 31.0 + bend.r * 0.6, q.y / 24.0 + t * 0.06)).b * 0.68 + churn * 0.32;
  pattern = mix(pattern, burst, smoothstep(0.1, 0.6, c));
  float amount = max(veil * (0.62 + 0.4 * broad.b), boil * 0.95);
  amount = max(amount, smoothstep(0.5, 0.75, broad.g) * 0.36);
  amount = clamp(max(amount, c * 0.9), 0.0, 1.0);
  float edge = mix(0.84, 0.16, amount);
  float white = smoothstep(edge, edge + 0.3, pattern) * smoothstep(0.02, 0.2, amount);
  // The crest of an end lies back into the sea and looks like it; when the sea swallows the end
  // it tears into lace.
  float lying = 0.0;
  if (vInside < 0.01) {
    lying = smoothstep(0.2, 0.75, N0.y);
    white *= 1.0 - 0.75 * lying;
    float torn = smoothstep(3.0, 24.0, slumpLength(vS));
    if (torn > 0.0) {
      if (burst < 0.12 + torn * 0.75) discard;
      white = max(white, smoothstep(0.0, 0.25, torn) * smoothstep(0.35, 0.0, burst - 0.12 - torn * 0.75));
    }
  }
  // Air beaten into the water around the foam turns it milky.
  float aer = smoothstep(edge - 0.3, edge + 0.12, pattern) * (1.0 - white) * smoothstep(0.1, 0.6, amount);

  // --- Relief ------------------------------------------------------------------------
  vec2 r1 = texture2D(uWaterTex, vec2(q.x / 26.0, q.y / 44.0 + t * 0.05)).rg - 0.5;
  vec2 r2 = texture2D(uWaterTex, vec2(q.x / 8.5 + 0.2, q.y / 17.0 + t * 0.21)).rg - 0.5;
  vec2 r3 = texture2D(uWaterTex, vec2(q.x / 2.6 + 0.5, q.y / 5.0 + t * 0.7)).rg - 0.5;
  // Broad folds, as in a hanging curtain, so that even from afar the face never looks smooth.
  vec2 r0 = texture2D(uWaterTex, vec2(q.x / 83.0 + 0.11, q.y / 210.0 + t * 0.012)).rg - 0.5;
  vec2 slope = r0 * vec2(2.6, 0.7) * (1.6 - 0.6 * vInside) + r1 * 1.5 * (1.0 - smoothstep(2.0, 9.0, foot)) + r2 * 1.0 * (1.0 - smoothstep(0.7, 3.0, foot)) + r3 * 0.7 * near;
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 along = normalize(vAlong - N0 * dot(vAlong, N0));
  vec3 N = normalize(N0 + along * slope.x + up * slope.y);

  // --- Light -------------------------------------------------------------------------
  float vis = wallShadow(vWorld + N0 * 1.0, L);
  float lightAbove = smoothstep(-0.05, 0.1, L.y);
  float backlit = pow(max(dot(-V, L), 0.0), 2.5) * lightAbove;
  float ndl = max(dot(N, L), 0.0);
  float wrap = max(dot(N, L) * 0.5 + 0.5, 0.0);
  vec3 sky = uAmbientSky;
  // Between the faces less of the sky is seen, the deeper the less.
  float open = mix(1.0, clamp(1.0 - 0.6 * belowCrest / (belowCrest + 60.0), 0.0, 1.0), vInside);

  // Clear water: bright turquoise where it is thin at the crest, blue-green below, dark at the foot.
  float top = exp(-belowCrest / 11.0);
  float mid = exp(-belowCrest / 46.0);
  vec3 tint = mix(vec3(0.004, 0.026, 0.036), vec3(0.016, 0.115, 0.125), mid);
  tint = mix(tint, vec3(0.06, 0.29, 0.26), top * 0.75);
  tint = mix(tint, vec3(0.012, 0.075, 0.082), lying * 0.85);
  vec3 water = tint * (sky * 0.95 * open + uLightColor * (0.1 + 0.14 * ndl * vis) + 0.02);
  // Shafts of daylight sinking into the water from above, and slow clouds of bubbles inside it.
  vec3 ray = -V;
  float cosIn = max(dot(ray, -N0), 0.3);
  vec3 in1 = vWorld + ray * (5.0 / cosIn);
  float u1 = dot(in1, vAlong) + vSide * 41.0;
  float shaft = texture2D(uNoiseTex, vec2((u1 + in1.y * 0.22) * 0.0135 + t * 0.0012, 0.37 + t * 0.002)).r;
  shaft = smoothstep(0.5, 0.78, shaft) * exp(-belowCrest / 38.0) * (1.0 - lying);
  float cloud = smoothstep(0.52, 0.82, texture2D(uNoiseTex, vec2(u1 * 0.017, in1.y * 0.012 + t * 0.008)).g) * exp(-belowCrest / 60.0);
  float day = clamp(luminance3(sky) * 0.7 + sunK * 0.2, 0.0, 1.4);
  water += vec3(0.05, 0.26, 0.23) * (shaft * 0.5 + cloud * 0.22) * day;
  // Sun behind the water shines through its upper part.
  water += vec3(0.05, 0.3, 0.24) * uLightColor * backlit * (0.4 * top + 0.16 * mid);

  // Aerated water and foam.
  vec3 milky = vec3(0.2, 0.42, 0.4) * (sky * 0.75 * open + uLightColor * 0.16 * wrap * mix(1.0, vis, 0.7) + 0.02);
  vec3 foamC = vec3(0.86, 0.9, 0.9) * (sky * 0.8 * open * (0.7 + 0.3 * N.y) + uLightColor * (0.27 * ndl * vis + 0.035) + 0.015);
  foamC += vec3(0.4, 0.75, 0.68) * uLightColor * backlit * 0.12;
  foamC *= 0.7 + 0.3 * smoothstep(0.35, 0.85, pattern);
  vec3 col = mix(water, milky, aer * 0.6);
  col = mix(col, foamC, white * 0.88);

  // The wet face mirrors what stands before it: the opposite face, and the sky above it.
  vec3 R = reflect(-V, N);
  float rise = y + R.y / max(length(R.xz), 0.05) * PASSAGE_HALF_WIDTH * 2.0;
  float seesSky = mix(smoothstep(-0.06, 0.06, R.y), smoothstep(vTop - 12.0, vTop + 14.0, rise), vInside);
  vec3 low = mix(vec3(0.3, 0.24, 0.17) * (sky * 0.7 + uLightColor * 0.12), vec3(0.012, 0.085, 0.09) * (sky + uLightColor * 0.1), vInside);
  R.y = abs(R.y) + 0.02;
  vec3 mirror = mix(low, skyColor(R, uQuality > 0.4 ? 1.0 : 0.0), seesSky);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float clear = (1.0 - white) * (1.0 - 0.6 * aer);
  col = mix(col, mirror, min(F, 0.75) * 0.8 * clear);
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  col += uLightColor * (pow(ndh, 260.0) * 1.1 + pow(ndh, 40.0) * 0.05) * vis * lightAbove * clear;

  if (outer) col *= 0.75;
  gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
  ${Zo}
}
`,jd=class e{constructor(t,n){F(this,`mesh`,void 0),F(this,`caps`,void 0),F(this,`material`,void 0),F(this,`capMaterial`,void 0),F(this,`calmFlow`,{value:0}),this.material=new le({name:`WaterWalls`,uniforms:{...t,uCalmFlow:this.calmFlow},vertexShader:Od,fragmentShader:Ad,side:2}),this.mesh=new f(e.buildGeometry(n),this.material),this.mesh.name=`WaterWalls`,this.mesh.renderOrder=0,this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.userData.hotspot=`waterWalls`,this.capMaterial=new le({name:`WaterWallCaps`,uniforms:{...t,uCalmFlow:this.calmFlow},vertexShader:kd,fragmentShader:Ad,side:2}),this.caps=new f(e.buildCapGeometry(n),this.capMaterial),this.caps.name=`WaterWallCaps`,this.caps.renderOrder=0,this.caps.frustumCulled=!1,this.caps.userData.hotspot=`waterWalls`}static buildCapGeometry(e){let t=Math.max(16,Math.round(84/e.wallSpacing)),n=Math.max(16,Math.round(40/e.wallSpacing)),r=[],i=[],a=[],o=0;for(let e of[1,-1])for(let s of[-1,1]){for(let a=0;a<=t;a++){let o=(a/t)**1.3;for(let t=0;t<=n;t++)r.push(o,.5-.5*Math.cos(Math.PI*t/n),0),i.push(s,e)}for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=o+e*(n+1)+t,i=r+1,s=r+n+1,c=s+1;a.push(r,s,i,i,s,c)}o+=(t+1)*(n+1)}let s=new fe;return s.setAttribute(`position`,new je(r,3)),s.setAttribute(`aCap`,new je(i,2)),s.setIndex(a),s.boundingSphere=new O(new j(0,0,-B/2),B),s}static buildGeometry(e){let t=Math.max(240,Math.round(B/(2.2*e.wallSpacing))),n=Math.max(18,Math.round(52/e.wallSpacing)),r=[];for(let e=0;e<=n;e++){let t=e/n;r.push(.5-.5*Math.cos(Math.PI*t))}let i=(t+1)*(n+1),a=new Float32Array(i*2*3),o=new Uint32Array(t*n*6*2),s=0,c=0;for(let e of[-1,1]){for(let i=0;i<=t;i++){let o=34+(B-68)*i/t;for(let t=0;t<=n;t++){let c=(s+i*(n+1)+t)*3;a[c]=o,a[c+1]=r[t],a[c+2]=e}}for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=s+e*(n+1)+t,i=r+1,a=r+n+1,l=a+1;o[c++]=r,o[c++]=a,o[c++]=i,o[c++]=i,o[c++]=a,o[c++]=l}s+=i}let l=new fe;return l.setAttribute(`position`,new k(a,3)),l.setIndex(new k(o,1)),l.boundingSphere=new O(new j(0,0,-B/2),B),l}setQuality(t){let n=this.mesh.geometry;this.mesh.geometry=e.buildGeometry(t),n.dispose();let r=this.caps.geometry;this.caps.geometry=e.buildCapGeometry(t),r.dispose()}set visible(e){this.mesh.visible=e,this.caps.visible=e}dispose(){this.mesh.geometry.dispose(),this.material.dispose(),this.caps.geometry.dispose(),this.capMaterial.dispose()}},Md=class{constructor(e){F(this,`object`,new b),F(this,`sea`,void 0),F(this,`ocean`,void 0),F(this,`walls`,void 0),F(this,`pickables`,[]),F(this,`quality`,void 0),this.quality=e.quality,this.object.name=`Water`,this.sea=new Td(e.shared),this.ocean=new Cd(e.shared,e.quality),this.walls=new jd(e.shared,e.quality),this.object.add(this.ocean.mesh,this.walls.mesh,this.walls.caps)}update(e){this.sea.update(e.dt,e.time),this.walls.calmFlow.value=+!!e.reducedMotion,this.walls.visible=this.sea.phase!==`calm`&&this.sea.phase!==`settling`}setQuality(e){e.waterSpacing!==this.quality.waterSpacing&&this.ocean.setQuality(e),e.wallSpacing!==this.quality.wallSpacing&&this.walls.setQuality(e),this.quality=e}dispose(){this.ocean.dispose(),this.walls.dispose(),this.sea.dispose(),this.object.removeFromParent()}},Nd=`

${qo}
float hashP(vec2 c, vec2 P) { return hash12(mod(c, P) + 0.17); }
vec2 hash2P(vec2 c, vec2 P) { return hash22(mod(c, P) + 0.31); }
float vnoiseP(vec2 p, vec2 P) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hashP(i, P), hashP(i + vec2(1.0, 0.0), P), u.x),
             mix(hashP(i + vec2(0.0, 1.0), P), hashP(i + vec2(1.0, 1.0), P), u.x), u.y);
}
float fbmP(vec2 uv, float base) {
  float s = 0.0; float a = 0.5; float n = base; float norm = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoiseP(uv * n, vec2(n)); norm += a; n *= 2.0; a *= 0.5; }
  return s / norm;
}
/** Periodic Worley noise: x = distance to nearest feature, y = to second nearest. */
vec2 worleyP(vec2 uv, float cells) {
  vec2 p = uv * cells;
  vec2 i = floor(p);
  vec2 f = fract(p);
  float F1 = 8.0;
  float F2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 n = vec2(float(x), float(y));
      vec2 o = hash2P(i + n, vec2(cells));
      vec2 d = n + o - f;
      float dd = dot(d, d);
      if (dd < F1) { F2 = F1; F1 = dd; } else if (dd < F2) { F2 = dd; }
    }
  }
  return sqrt(vec2(F1, F2));
}

varying vec2 vUv;
void main() {
  vec2 uv = vUv;
  float dens = fbmP(uv + 0.13, 4.0);
  // Lace: bright filaments along the borders of foam cells, at two scales.
  vec2 w1 = worleyP(uv, 7.0);
  vec2 w2 = worleyP(uv + 0.37, 19.0);
  float lace1 = 1.0 - smoothstep(0.0, 0.16, w1.y - w1.x);
  float lace2 = 1.0 - smoothstep(0.0, 0.12, w2.y - w2.x);
  // Bubbles: small dark holes inside the foam.
  vec2 w3 = worleyP(uv + 0.71, 52.0);
  float holes = smoothstep(0.12, 0.3, w3.x);
  float patches = smoothstep(0.55, 0.78, dens);
  float foam = clamp((lace1 * 0.65 + lace2 * 0.55) * smoothstep(0.25, 0.6, dens) + patches, 0.0, 1.0);
  foam *= 0.55 + 0.45 * holes;
  float height = foam * 0.7 + (1.0 - w2.x) * 0.3;
  // Streaks of falling sheets: stretched vertically.
  float streak = vnoiseP(vec2(uv.x * 64.0, uv.y * 3.0), vec2(64.0, 3.0)) * 0.7 + vnoiseP(vec2(uv.x * 23.0, uv.y * 2.0 + 0.5), vec2(23.0, 2.0)) * 0.3;
  gl_FragColor = vec4(foam, height, streak, fbmP(uv + 0.61, 2.0));
}
`,Pd=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;function Fd(e,t,n){let r=new ye(n,n,{type:ne,format:E,generateMipmaps:!0,minFilter:g,magFilter:m,wrapS:re,wrapT:re,depthBuffer:!1,stencilBuffer:!1});r.texture.anisotropy=Math.min(4,e.capabilities.getMaxAnisotropy()),r.texture.colorSpace=``;let i=new le({vertexShader:Pd,fragmentShader:t,depthTest:!1,depthWrite:!1}),a=new f(new d(2,2),i),o=new Se;o.add(a);let s=new C(-1,1,1,-1,0,1),c=e.getRenderTarget(),l=e.toneMapping;return e.toneMapping=0,e.setRenderTarget(r),e.render(o,s),e.setRenderTarget(c),e.toneMapping=l,a.geometry.dispose(),i.dispose(),r}function Id(e,t=1024){let n=Fd(e,Nd,t);return n.texture.userData.shared=!0,{foam:n.texture,dispose(){n.dispose()}}}var Ld=/swiftshader|llvmpipe|software|basic render|mali-(4|t)|mali-g(31|51|52|57)\b|adreno \(tm\) ([1-5]\d\d|6[01]\d)\b|powervr|apple a([7-9]|10)\b|intel(\(r\))? hd graphics( [2-5]\d{2,3})?\b(?! 6)/i,Rd=``;function zd(){return document.createElement(`canvas`).getContext(`webgl2`)}function Bd(e){let t=navigator;try{let t=!e&&!Rd?zd():null,n=e??t;if(n){let e=n.getExtension(`WEBGL_debug_renderer_info`);Rd=String(n.getParameter(e?e.UNMASKED_RENDERER_WEBGL:n.RENDERER)||``)}t?.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}let n;try{n=window.matchMedia(`(pointer: coarse)`).matches||t.maxTouchPoints>1&&/Android|iPhone|iPad|iPod|Mobile|Macintosh/i.test(t.userAgent)}catch{n=t.maxTouchPoints>1}let[r,i]=[window.screen?.width??1024,window.screen?.height??768],a=n&&Math.min(r,i)<600,o=/iPhone OS (\d+)_/.exec(t.userAgent),s=!!o&&Number(o[1])<17&&Math.max(r,i)<=736;return{phone:a,touch:n,weak:s||Ld.test(Rd),cores:t.hardwareConcurrency||4,memory:typeof t.deviceMemory==`number`?t.deviceMemory:null}}function Vd(e){return e.weak||e.cores<=2||e.memory!==null&&e.memory<=2?`low`:e.touch?Gd()?`low`:`medium`:e.cores>=6&&(e.memory===null||e.memory>=8)?`high`:`medium`}function Hd(e,t=Bd()){if(!t.phone)return e;let[n,r]=e.level===`low`?[.85,1.5]:e.level===`medium`?[1.1,2]:[1.25,2.5];return{...e,minPixelRatio:n,maxPixelRatio:r}}var Ud=`simulation-drawing:${typeof location>`u`?``:location.pathname}`,Wd=null;function Gd(){if(Wd!==null)return Wd;Wd=!1;try{let e=sessionStorage.getItem(Ud);Wd=e===`drawing`||e===`fallen`,sessionStorage.setItem(Ud,Wd?`fallen`:`drawing`),Wd||(window.addEventListener(`pagehide`,()=>sessionStorage.removeItem(Ud)),window.addEventListener(`pageshow`,e=>{e.persisted&&sessionStorage.setItem(Ud,`drawing`)}))}catch{}return Wd}var Kd=class{constructor(e=.6){F(this,`minScale`,void 0),F(this,`avg`,1/60),F(this,`cooldown`,1.5),F(this,`ceiling`,1),F(this,`held`,0),F(this,`useless`,0),F(this,`before`,null),F(this,`long`,0),F(this,`halting`,0),F(this,`scale`,1),F(this,`exhausted`,!1),this.minScale=e}reset(){this.scale=1,this.exhausted=!1,this.halting=0,this.settle(1.5),this.held=this.useless=0,this.before=null}setMin(e){this.minScale=Math.min(1,e),this.scale=Math.max(this.scale,this.minScale)}settle(e){this.avg=1/60,this.cooldown=e}update(e){if(e<=0||e>.5||(this.long=e>.12?this.long+1:0,this.long>0&&this.long<5)||(this.avg+=(e-this.avg)*.05,this.cooldown-=e,this.held-=e,this.useless-=e,this.cooldown>0))return!1;let t=1/this.avg,n=this.scale<=this.minScale+.001||this.useless>0;this.halting=t<26&&n?this.halting+e:0,this.halting>5&&(this.exhausted=!0);let{before:r}=this;if(r&&(this.before=null,t<52&&t<r.fps*1.03))return this.scale=r.scale,this.useless=25,this.settle(1.5),!0;if(t<52&&this.scale>this.minScale&&this.useless<=0)return this.before={scale:this.scale,fps:t},this.scale=Math.max(this.minScale,Math.min(this.scale-.08,this.scale*Math.sqrt(t/66))),this.ceiling=this.scale,this.held=14,this.settle(1.2),!0;let i=this.held>0?this.ceiling:1;return t>57&&this.scale<i-.01&&(this.scale=Math.min(i,this.scale+.05),this.settle(2),!0)}},qd={low:{level:`low`,maxPixelRatio:1.25,minPixelRatio:.6,shadows:!1,shadowMapSize:1024,terrainSpacing:2.2,waterSpacing:2,wallSpacing:2,particleScale:.35,crowdCount:160,pursuerCount:90,vegetationScale:.4,heightTexSize:320},medium:{level:`medium`,maxPixelRatio:1.6,minPixelRatio:.75,shadows:!0,shadowMapSize:1024,terrainSpacing:1.5,waterSpacing:1.4,wallSpacing:1.4,particleScale:.65,crowdCount:320,pursuerCount:160,vegetationScale:.7,heightTexSize:448},high:{level:`high`,maxPixelRatio:2,minPixelRatio:.85,shadows:!0,shadowMapSize:2048,terrainSpacing:1,waterSpacing:1,wallSpacing:1,particleScale:1,crowdCount:520,pursuerCount:240,vegetationScale:1,heightTexSize:512}};function Jd(e){let t=navigator,n;try{n=window.matchMedia(`(pointer: coarse)`).matches||navigator.maxTouchPoints>0}catch{n=navigator.maxTouchPoints>0}let r=navigator.userAgent||``,i=/Android|iPhone|iPad|iPod|Mobile/i.test(r)||/Macintosh/.test(r)&&navigator.maxTouchPoints>1,a=Math.min(window.screen?.width??1024,window.screen?.height??768)<600;return{touch:n,smallScreen:a,mobileUA:i,lowMemory:typeof t.deviceMemory==`number`&&t.deviceMemory<=4,cores:navigator.hardwareConcurrency||4,dpr:window.devicePixelRatio||1,maxTextureSize:e?e.getParameter(e.MAX_TEXTURE_SIZE):4096}}function Yd(e){return Vd(Bd(e))}function Xd(e){return Hd(qd[e])}var Zd=()=>new Promise(e=>{let t=!1,n=()=>{t||(t=!0,e())};requestAnimationFrame(n),window.setTimeout(n,60)}),Qd=`/`,$d=class{constructor(e){F(this,`opts`,void 0),F(this,`renderer`,void 0),F(this,`post`,null),F(this,`scene`,new Se),F(this,`camera`,new s(68,1,.5,3e4)),F(this,`head`,new $n(this.camera)),F(this,`shared`,Uo()),F(this,`settings`,So()),F(this,`device`,void 0),F(this,`quality`,qd.medium),F(this,`autoLevel`,`medium`),F(this,`ui`,void 0),F(this,`env`,void 0),F(this,`water`,void 0),F(this,`effects`,void 0),F(this,`crowd`,void 0),F(this,`pursuers`,void 0),F(this,`prints`,void 0),F(this,`markers`,void 0),F(this,`input`,void 0),F(this,`collision`,void 0),F(this,`player`,void 0),F(this,`picker`,void 0),F(this,`rig`,void 0),F(this,`director`,void 0),F(this,`audio`,new $e),F(this,`adaptive`,new Kd),F(this,`d`,new En),F(this,`mode`,`loading`),F(this,`time`,0),F(this,`last`,0),F(this,`raf`,0),F(this,`running`,!1),F(this,`hoverTimer`,0),F(this,`hoverPos`,null),F(this,`hovered`,null),F(this,`failed`,!1),F(this,`unheard`,!1),F(this,`tmpV`,new j),F(this,`tmpV2`,new j),F(this,`pursuerFocus`,new j),F(this,`swarmCentre`,new j(Qs.x,34,Qs.z)),F(this,`debugCam`,null),F(this,`world`,{applySnapshot:e=>{this.env.timeOfDay.set(e.timeOfDay,0),e.sea===`open`?this.water.sea.setOpen():this.water.sea.setCalm(),this.crowd.setFormation(e.crowd,!0),this.pursuers.setFormation(e.pursuers,!0),this.effects.setRain(e.rain,.05),this.effects.setSwarm(e.swarm,.05),this.env.setRiver(0,.05),this.audio.hush(),this.ui?.showKeyVerse(null)},runEvent:e=>{switch(e.type){case`seaOpen`:this.water.sea.open(e.duration),this.cue(`seaOpen`);break;case`seaClose`:this.water.sea.close(e.duration);break;case`seaCalm`:this.water.sea.setCalm();break;case`seaOpenInstant`:this.water.sea.setOpen();break;case`ripple`:this.water.sea.triggerRipple(e.x,e.z);break;case`strike`:this.water.sea.triggerRipple(e.x,e.z),this.effects.burstStrike(e.x,e.z),this.cue(`strike`);break;case`crowd`:this.crowd.setFormation(e.formation,e.instant);break;case`pursuers`:this.pursuers.setFormation(e.formation,e.instant);break;case`rain`:this.effects.setRain(e.amount,e.fade);break;case`river`:this.env.setRiver(e.amount,e.fade??4);break;case`swarm`:this.effects.setSwarm(e.amount,e.fade);break;case`timeOfDay`:this.env.timeOfDay.set(e.name,e.seconds??0);break;case`audio`:this.cue(e.cue);break;case`keyVerse`:this.ui.showKeyVerse(e.ref)}},pass:e=>{this.unheard=!0;for(let t=e;t>.001;){let e=Math.min(t,.15);this.time+=e,this.advance(e,e),t-=e}this.unheard=!1},getFocus:(e,t)=>e===`crowd`?this.crowd.getFocus(t):this.pursuers.getFocus(t),groundHeight:(e,t)=>U(e,t)}),F(this,`actions`,{startGuided:()=>this.startGuided(0),startFree:()=>{this.enterFree({x:-30,z:90,yawDeg:-12})},resume:()=>{this.updateInputMode(),this.audio.resume()},openPause:()=>{this.ui.openPause(),this.updateInputMode()},restart:()=>{this.water.sea.setCalm(),this.startGuided(0)},exitGuided:()=>this.enterFree(),exploreHere:()=>{let e=this.director.state,t=e.chapterIndex>=0?Ia[e.chapterIndex]:null;this.enterFree(t?t.exploreSpawn:void 0),this.player.ensureValidPosition()&&this.ui.toast(L(`toast.moved`))},selectChapter:e=>this.startGuided(e),guidedTogglePause:()=>{this.director.togglePause(),this.director.state.paused&&this.speak(null)},guidedNext:()=>this.director.next(),guidedPrev:()=>this.director.prev(),guidedReplay:()=>this.director.replay(),seek:(e,t)=>this.seek(e,t*Ia[e].duration),returnToWebsite:()=>window.location.assign(Qd),goToViewpoint:e=>{let t=Ba.find(t=>t.id===e);t&&(t.requiresOpenSea&&!this.water.sea.isFullyOpen?this.ui.toast(L(`free.passageClosed`)):this.player.teleport(t.x,t.z,qe(t.yawDeg),qe(t.pitchDeg)))},freeSea:e=>{this.audio.unlock(),e===`open`?(this.water.sea.open(16),this.audio.cue(`seaOpen`)):e===`calm`?(this.water.sea.setCalm(),this.moveCrowdOutOfSea(),this.player.ensureValidPosition()&&this.ui.toast(L(`toast.moved`))):(this.water.sea.setCalm(),this.moveCrowdOutOfSea(),this.player.teleport(6,60,0,qe(4)),this.water.sea.triggerRipple(V.strikePoint.x,V.strikePoint.z),this.effects.burstStrike(V.strikePoint.x,V.strikePoint.z),this.audio.cue(`strike`),window.setTimeout(()=>{this.water.sea.phase===`calm`&&(this.water.sea.open(16),this.audio.cue(`seaOpen`))},900)),this.ui.setFreeSeaState(this.water.sea.phase)},replaySeaOpening:()=>this.startGuided(La),openHotspot:e=>{this.ui.openInfo(e),this.audio.cue(`uiOpen`)},settingsChanged:e=>this.applySettings(e,!1),overlayChanged:()=>{this.ui&&(this.updateInputMode(),this.ui.blocking&&(this.mode===`free`||this.mode===`guided`)?this.audio.suspend():this.audio.resume())}}),F(this,`frame`,e=>{if(!this.running)return;this.raf=requestAnimationFrame(this.frame);let t=Math.min(.25,Math.max(0,(e-this.last)/1e3));this.last=e;try{this.tick(t)}catch(e){this.failed||(this.failed=!0,console.error(e),this.running=!1,this.mode=`error`,this.ui.showError(`generic`,String(e)))}}),this.opts=e,gt()}async init(){if(this.ui=new Eo({root:this.opts.uiRoot,actions:this.actions,settings:this.settings,isTouch:!1,chapters:Ia,viewpoints:Va,hotspots:za,websiteUrl:Qd}),!this.opts.webgl.ok){this.mode=`error`,this.ui.showError(`webgl`,I().code===`en`?this.opts.webgl.reason:void 0);return}this.ui.setLoading(.03,L(`loading.title`)),await Zd();let e=this.settings.quality===`auto`?Yd():this.settings.quality;try{this.renderer=new ee({antialias:e===`low`,powerPreference:`high-performance`,stencil:!1,alpha:!1})}catch(e){this.mode=`error`,this.ui.showError(`webgl`,String(e));return}let t=this.renderer.getContext();this.device=Jd(t),this.autoLevel=Yd(t),this.quality=this.resolveQuality(),this.adaptive.setMin(this.quality.minPixelRatio/this.quality.maxPixelRatio),this.ui.setQualityLabel(L(`settings.quality.${this.autoLevel}`)),this.renderer.toneMapping=4,this.renderer.outputColorSpace=ge,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.renderer.domElement.setAttribute(`aria-hidden`,`true`),this.opts.viewport.appendChild(this.renderer.domElement),this.applyPixelRatio(),this.shared.uQuality.value=this.quality.level===`low`?0:this.quality.level===`medium`?1:2,this.ui.setLoading(.12,L(`loading.terrain`)),await Zd();let n=Or(this.quality.level===`low`?256:512);this.shared.uNoiseTex.value=n.noise,this.shared.uGroundTex.value=n.ground,this.shared.uRockTex.value=n.rock,this.shared.uWaterTex.value=n.water,this.d.add(()=>kr(n));let r=yd(this.quality.heightTexSize);this.shared.uHeightTex.value=r,this.shared.uHeightBounds.value.copy(bd()),this.d.add(()=>r.dispose());let i=Id(this.renderer,this.quality.level===`low`?512:1024);this.shared.uFoamTex.value=i.foam,this.d.add(()=>i.dispose()),this.env=new _d({shared:this.shared,quality:this.quality,renderer:this.renderer,scene:this.scene}),this.env.setShadowsEnabled(this.settings.shadows),this.scene.add(this.env.object),this.ui.setLoading(.45,L(`loading.water`)),await Zd(),this.water=new Md({shared:this.shared,quality:this.quality}),this.scene.add(this.water.object);let a=()=>this.water.sea.state;this.ui.setLoading(.6,L(`loading.people`)),await Zd();let{level:o}=this.quality,s=(e,t)=>this.env.ground(e,t),c=_a(o===`high`?1.3:o===`medium`?1.6:2.1),l=Hi(Wo(this.shared));for(let e of[l.person,l.animal])ns(e,this.shared,{key:`figures`});this.prints=new Da(o===`high`?6144:o===`medium`?3072:900,{uTime:this.shared.uTime,uSunDir:this.shared.uLightDir},s),this.env.populate(c,l);let u={shared:this.shared,quality:this.quality,materials:l,prints:this.prints,ground:s,people:c,getSeaState:a};this.crowd=new Cs(u),this.pursuers=new Is(u),this.scene.add(this.prints.mesh),this.scene.add(this.crowd.object,this.pursuers.object),this.ui.setLoading(.75,L(`loading.effects`)),await Zd(),this.effects=new $s({shared:this.shared,quality:this.quality,getSeaState:a}),this.markers=new Oa({shared:this.shared,defs:za,getSeaState:a}),this.scene.add(this.effects.object,this.markers.object),this.collision=new wn(a);let d=I();this.input=new vr({view:this.opts.viewport,overlay:this.opts.touchLayer,camera:this.camera,language:d.code,direction:d.dir,reducedMotion:()=>this.settings.reducedMotion,notify:e=>this.ui.toast(e)}),this.input.setLookSettings(this.settings.lookSensitivity,this.settings.reverseDrag),this.ui.setTouchActive(this.input.touchActive),this.player=new xr(this.camera,this.collision),this.input.controls.enableWalking({renderer:this.renderer,scene:this.scene,...this.player.walking}),this.player.walker.speedMultiplier=this.settings.walkSpeed,this.picker=new Aa({getSeaState:a,getObjects:()=>[...this.markers.pickables,...this.crowd.pickables,...this.pursuers.pickables,...this.env.pickables],getSunDir:()=>this.shared.uSunDir.value}),this.rig=new Pa({groundHeight:(e,t)=>U(e,t),getFocus:(e,t)=>this.world.getFocus(e,t)}),this.rig.reducedMotion=this.settings.reducedMotion,this.director=new Ra({chapters:Ia,world:this.world,rig:this.rig}),this.director.autoAdvance=this.settings.autoAdvance,this.wireDirector(),this.wireInput(),this.wirePage(),this.world.applySnapshot({timeOfDay:`sunrise`,sea:`calm`,crowd:`shore`,pursuers:`hidden`,rain:0,swarm:0}),this.player.teleport(-30,90,qe(-12),qe(2)),this.resize(),this.ui.setLoading(.92,L(`loading.effects`)),await Zd(),this.assemblePicture();try{this.renderer.setRenderTarget(this.post?.target??null),this.renderer.compile(this.scene,this.camera)}catch{}this.renderer.setRenderTarget(null),this.ui.setLoading(1,L(`loading.ready`)),this.applySettings(this.settings,!0),this.ui.hideLoading(),this.setMode(`intro`),this.ui.showIntro(),this.last=performance.now(),this.running=!0,this.raf=requestAnimationFrame(this.frame)}assemblePicture(){Mr(this.scene,this.shared),this.post?.dispose(),this.post=this.quality.level!==`low`&&Hr.supported(this.renderer)?new Hr(this.renderer,this.quality):null}draw(){let e=this.env.timeOfDay;this.post&&!this.adaptive.exhausted?this.post.render(this.scene,this.camera,{exposure:e.exposure,cool:e.cool,veil:e.veil,sunDir:e.shaftDir,sunColor:e.shaftColor}):this.renderer.render(this.scene,this.camera)}resolveQuality(){let e=Xd(this.settings.quality===`auto`?this.autoLevel:this.settings.quality);return{...e,shadows:e.shadows&&this.settings.shadows}}applyPixelRatio(){let e=this.device?.dpr??window.devicePixelRatio??1,t=this.settings.resolutionScale*(this.settings.adaptiveResolution?this.adaptive.scale:1),n=Re(Math.min(e,this.quality.maxPixelRatio)*t,.5,3);Math.abs(this.renderer.getPixelRatio()-n)>.01&&(this.renderer.setPixelRatio(n),this.resize())}setMode(e){this.mode=e,this.ui.setMode(e),this.markers?.setVisible(e===`free`),this.updateInputMode(),e!==`free`&&this.ui.setCrosshair(!1)}updateInputMode(){if(!this.input||!this.ui)return;this.ui.blocking||this.mode===`loading`||this.mode===`error`||this.mode===`complete`||this.mode===`intro`?this.input.setMode(`menu`):this.mode===`guided`?this.input.setMode(`cinematic`):this.input.setMode(`free`);let e=this.mode===`free`&&!this.ui.blocking;this.ui.setCrosshair(e&&this.input.pointerLocked)}startGuided(e){this.audio.unlock(),this.ui.closeInfo(),this.setMode(`guided`),this.director.start(e),this.ui.setChapter(this.director.state.chapterIndex)}lookFreely(){this.head.release(),this.camera.fov=jn(this.camera.aspect),this.camera.updateProjectionMatrix()}enterFree(e){this.audio.unlock(),this.director.stop(),this.speak(null),this.ui.showKeyVerse(null),this.lookFreely(),e?this.player.teleport(e.x,e.z,qe(e.yawDeg),0):this.player.syncFromCamera(this.camera),this.setMode(`free`),this.ui.setFreeSeaState(this.water.sea.phase)}moveCrowdOutOfSea(){let e=this.crowd.formation;(e===`entering`||e===`crossing`)&&this.crowd.setFormation(`shore`,!0)}applySettings(e,t){let n=this.settings;if(this.settings={...e},Co(this.settings),this.ui.setSettings(this.settings),this.audio.setVolumes({master:e.masterVolume,ambience:e.ambienceVolume,effects:e.effectsVolume,muted:e.muted}),this.input?.setLookSettings(e.lookSensitivity,e.reverseDrag),this.player&&(this.player.walker.speedMultiplier=e.walkSpeed),this.rig&&(this.rig.reducedMotion=e.reducedMotion),this.director&&(this.director.autoAdvance=e.autoAdvance),e.narrationVoice||this.speak(null),this.env){if(!t&&(n.quality!==e.quality||n.shadows!==e.shadows)){let t=this.resolveQuality(),n=t.level!==this.quality.level;this.quality=t,this.shared.uQuality.value=t.level===`low`?0:t.level===`medium`?1:2,n&&(this.env.setQuality(t),this.water.setQuality(t),this.effects.setQuality(t),this.assemblePicture()),this.env.setShadowsEnabled(e.shadows),this.adaptive.setMin(t.minPixelRatio/t.maxPixelRatio)}e.adaptiveResolution||this.adaptive.reset(),this.applyPixelRatio()}}wireDirector(){this.director.on(`chapterStart`,({index:e})=>{this.ui.setChapter(e),this.director.state.time<1?this.ui.showTitle(e):this.ui.hideTitle(),this.speak(null)}),this.director.on(`narration`,({chapterIndex:e,lineIndex:t})=>{this.ui.showNarration(t),this.settings.narrationVoice&&this.speak(this.ui.narrationLine(e,t))}),this.director.on(`finished`,()=>{this.speak(null),this.mode=`complete`,this.ui.showCompletion(),this.updateInputMode()})}wireInput(){let e=(e,t)=>{let n=this.renderer.domElement.getBoundingClientRect();return{nx:(e-n.left)/n.width*2-1,ny:-((t-n.top)/n.height*2-1)}};this.input.onSelect((t,n)=>{if(this.mode!==`free`&&this.mode!==`guided`||this.ui.blocking)return;this.audio.unlock();let{nx:r,ny:i}=e(t,n),a=this.picker.pick(r,i,this.camera);a&&(this.ui.openInfo(a.hotspot),this.audio.cue(`uiOpen`))}),this.input.onHover((e,t)=>{this.hoverPos=e===null||t===null?null:{x:e,y:t}}),this.input.onPointerLockChange(()=>this.updateInputMode()),this.input.onShortcut(e=>this.onShortcut(e))}seek(e,t){this.mode===`guided`&&(this.speak(null),this.director.seek(e,t))}seekBy(e){let t=this.director.state,n=Math.min(t.time,t.duration)+e;n<0&&t.chapterIndex>0?this.seek(t.chapterIndex-1,Ia[t.chapterIndex-1].duration+n):n>=t.duration&&t.chapterIndex<Ia.length-1?this.seek(t.chapterIndex+1,0):this.seek(t.chapterIndex,n)}onShortcut(e){if(this.mode!==`loading`&&this.mode!==`error`){if(e===`escape`)this.ui.handleEscape()||this.mode!==`free`&&this.mode!==`guided`||this.actions.openPause();else if(!(this.ui.blocking&&e!==`mute`))switch(e){case`pause`:(this.mode===`free`||this.mode===`guided`)&&this.actions.openPause();break;case`help`:this.ui.openHelp();break;case`mute`:this.applySettings({...this.settings,muted:!this.settings.muted},!1),this.ui.toast(this.settings.muted?L(`toast.muted`):L(`toast.unmuted`));break;case`chapters`:this.ui.openChapters();break;case`verses`:if(this.mode===`guided`){let e=Ia[this.director.state.chapterIndex];this.ui.openVerses(e.refs,I().chapters[e.id].title)}else this.ui.openPassages();break;case`interact`:if(this.mode===`free`){let e=this.picker.pick(0,0,this.camera);e&&this.ui.openInfo(e.hotspot)}break;case`skip`:this.mode===`guided`&&this.director.next();break;case`prev`:this.mode===`guided`&&this.director.prev();break;case`replay`:this.mode===`guided`&&this.director.replay();break;case`togglePlay`:this.mode===`guided`&&this.actions.guidedTogglePause();break;case`back`:case`forward`:this.mode===`guided`&&this.seekBy(e===`back`==(I().dir===`rtl`)?5:-5)}}}wirePage(){this.d.listen(window,`resize`,()=>this.resize()),this.d.listen(window,`orientationchange`,()=>window.setTimeout(()=>this.resize(),250)),this.d.listen(document,`visibilitychange`,()=>{document.hidden?(this.audio.suspend(),this.speak(null),this.mode===`guided`&&!this.director.state.paused&&this.director.pause()):(this.last=performance.now(),this.ui.blocking||this.audio.resume())}),this.d.listen(window,`pagehide`,()=>this.audio.suspend());let e=this.renderer.domElement;this.d.listen(e,`webglcontextlost`,(e=>{e.preventDefault(),this.running=!1,cancelAnimationFrame(this.raf),this.audio.suspend(),this.mode=`error`,this.ui.showError(`context-lost`)}))}resize(){if(!this.renderer)return;let e=this.opts.viewport.clientWidth||window.innerWidth,t=this.opts.viewport.clientHeight||window.innerHeight;if(this.camera.aspect=e/Math.max(1,t),this.mode!==`guided`&&this.mode!==`complete`&&(this.camera.fov=jn(this.camera.aspect)),this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t,!1),this.effects){let n=this.renderer.getContext(),r=n.getParameter(n.ALIASED_POINT_SIZE_RANGE),i=r?r[1]:128,a=t*this.renderer.getPixelRatio(),o=e*this.renderer.getPixelRatio();this.effects.setViewport(a,this.camera.fov,i,o),this.pursuers.setViewport(a/(2*Math.tan(this.camera.fov*Math.PI/360)),Math.min(i,256),o,a)}}speak(e){let t=typeof window<`u`?window.speechSynthesis:void 0;if(t)try{if(t.cancel(),!e||!this.settings.narrationVoice||this.settings.muted)return;let n=new SpeechSynthesisUtterance(e);n.lang=I().code,n.rate=.95*this.settings.playbackSpeed,n.volume=N(this.settings.masterVolume),t.speak(n)}catch{}}step(e=0,t=30){let n=Math.max(1,Math.round(e*t));for(let e=0;e<n;e++)this.tick(1/t,e===n-1)}tick(e,t=!0){let n=this.mode===`free`||this.mode===`guided`||this.mode===`intro`||this.mode===`complete`,r=this.ui.blocking&&this.mode!==`intro`,i=this.mode===`guided`&&this.director.state.paused,a=this.mode===`guided`?this.settings.playbackSpeed:1,o=!n||r||i?0:Math.min(e*a,.1);this.time+=o;let s=this.input.consume(e);if(this.mode===`guided`){this.head.look(s.lookYaw,s.lookPitch),this.head.before(),this.director.update(r?0:Math.min(e*a,.1),this.camera),this.head.after(this.director.state.paused?0:e),this.input.controls.storyPaused=this.director.state.paused;let t=this.director.state,n={chapterIndex:t.chapterIndex,chapterCount:Ia.length,paused:t.paused,progress:t.duration>0?t.time/t.duration:0,chapterEnded:t.chapterEnded,autoAdvanceIn:this.director.autoAdvanceIn===null?null:this.director.autoAdvanceIn/a,canPrev:t.chapterIndex>0,canNext:t.chapterIndex<Ia.length-1};this.ui.updateGuided(n)}else this.mode===`free`?(this.player.update(o,s),o>0&&this.player.ensureValidPosition()&&this.ui.toast(L(`toast.moved`))):this.mode===`intro`&&!this.settings.reducedMotion&&(this.player.yaw+=e*.012,this.player.update(0,{moveX:0,moveY:0,run:!1,lookYaw:0,lookPitch:0}));this.advance(o,e);let c=this.camera.position,l=kt(c.z),{hw:u,lateral:d}=this.passageAt(c.x,l);this.mode===`free`?(this.ui.setFreeSeaState(this.water.sea.phase),this.updateHover(e)):this.hovered&&(this.hovered=null,this.markers.setHighlighted(null),this.ui.setHoverLabel(null)),this.updateAudio(e,u,d,l),this.settings.adaptiveResolution&&(this.mode===`free`||this.mode===`guided`)&&o>0&&this.adaptive.update(e)&&this.applyPixelRatio(),t&&this.draw()}passageAt(e,t){return{hw:t>0&&t<3e3?_n(t,this.water.sea.state):0,lateral:Math.abs(e-H(t))}}advance(e,t){let n=this.camera.position;this.shared.uTime.value=this.time,this.shared.uCameraPos.value.copy(n);let r=kt(n.z),{hw:i,lateral:a}=this.passageAt(n.x,r),o=+(i>1&&a<i)*N((vn(r,this.water.sea.state)-n.y)/30);this.shared.uCorridorFactor.value+=(o-this.shared.uCorridorFactor.value)*Ge(3,t),this.env.corridorFactor=this.shared.uCorridorFactor.value;let s={dt:e,time:this.time,realDt:t,camera:this.camera,reducedMotion:this.settings.reducedMotion},c=1-Math.min(1,this.env.timeOfDay.daylight*1.6);this.env.timeOfDay.setStormOverride(this.effects.rainAmount),this.effects.setNight(c),this.crowd.setNight(c),this.water.update(s),this.env.update(s),this.effects.update(s),this.crowd.update(s),this.pursuers.update(s),this.prints.hazed.value=N(1-this.env.timeOfDay.daylight*1.4+this.env.timeOfDay.veil*.7),this.prints.update(),this.markers.update(s)}cue(e){this.unheard||this.audio.cue(e)}updateHover(e){if(this.hoverTimer-=e,this.hoverTimer>0||(this.hoverTimer=.12,this.ui.blocking))return;let t=null,n=null;if(this.input.pointerLocked)t=0,n=0;else if(this.hoverPos){let e=this.renderer.domElement.getBoundingClientRect();t=(this.hoverPos.x-e.left)/e.width*2-1,n=-((this.hoverPos.y-e.top)/e.height*2-1)}let r=t===null||n===null?null:this.picker.pick(t,n,this.camera),i=r&&r.distance<4e3?r.hotspot:null;i!==this.hovered&&(this.hovered=i,this.markers.setHighlighted(i)),this.ui.setHoverLabel(i?L(`free.inspect`,{name:I().hotspots[i].title}):null),this.input.controls.setPickable(i!==null)}updateAudio(e,t,n,r){let i=this.camera.position,a=1/0,o=0;if(t>1&&r>0&&r<3e3){let e=H(r),s=n<t;a=s?t-n:n-t;let c=e+Math.sign(i.x-e||1)*t;this.camera.getWorldDirection(this.tmpV),this.tmpV2.set(-this.tmpV.z,0,this.tmpV.x).normalize(),o=Re((c-i.x)*this.tmpV2.x*.1,-1,1),s&&(o*=.6)}else if(this.water.sea.openness>0){let e=Re(r,0,B);a=Math.hypot(i.x-H(e),i.z+e)}let s=Math.min(Math.abs(r-It(i.x)),Math.abs(Lt(i.x)-r)),c=N(1-cn.reduce((e,t)=>Math.min(e,Math.hypot(t.x-i.x,t.z-i.z)),1/0)/220),l=0;this.pursuers.visibleFraction>.05&&(this.pursuers.getFocus(this.pursuerFocus),l=N(1-i.distanceTo(this.pursuerFocus)/1400)*(.3+.7*this.pursuers.movingFraction)*this.pursuers.visibleFraction),this.camera.getWorldDirection(this.tmpV),this.audio.update({listener:i,forward:this.tmpV,seaOpenness:this.water.sea.openness,distanceToWall:a,wallSide:o,insidePassage:this.shared.uCorridorFactor.value,distanceToShore:s+Math.max(0,i.y-Ot-3)*2,daylight:this.env.timeOfDay.daylight,wind:this.env.timeOfDay.wind,nearCamp:c,pursuers:l,turbulence:this.water.sea.state.turbulence,rain:this.effects.rainAmount,swarm:this.effects.swarmAmount*P(3500,600,i.distanceTo(this.swarmCentre)),walkSpeed:this.mode===`free`?this.player.walkIntensity:0,surface:this.mode===`free`?this.player.surface:`none`},e)}dispose(){this.running=!1,cancelAnimationFrame(this.raf),this.speak(null),this.d.dispose(),this.director?.dispose(),this.input?.dispose(),this.markers?.dispose(),this.effects?.dispose(),this.crowd?.dispose(),this.pursuers?.dispose(),this.prints?.dispose(),this.water?.dispose(),this.env?.dispose(),this.post?.dispose(),this.audio.dispose(),this.ui?.dispose(),this.renderer?.dispose(),this.renderer?.domElement.remove()}};function ef(){try{let e=document.createElement(`canvas`).getContext(`webgl2`,{failIfMajorPerformanceCaveat:!1});if(!e)return{ok:!1,reason:`WebGL 2 is not available in this browser or it has been disabled.`,renderer:``};let t=``,n=e.getExtension(`WEBGL_debug_renderer_info`);return n&&(t=String(e.getParameter(n.UNMASKED_RENDERER_WEBGL))),e.getExtension(`WEBGL_lose_context`)?.loseContext(),{ok:!0,reason:``,renderer:t}}catch(e){return{ok:!1,reason:`WebGL 2 could not be initialised (${String(e)}).`,renderer:``}}}function tf(e){let t=document.getElementById(`ui`)??document.body,n=document.createElement(`div`);n.className=`cos-fatal`;let r=document.createElement(`h1`);r.textContent=`The Crossing of the Sea`;let i=document.createElement(`p`);i.textContent=e;let a=document.createElement(`a`);a.href=`/`,a.textContent=`Return to the main website`,n.append(r,i,a),t.appendChild(n)}async function nf(){let e=ef();await new $d({viewport:document.getElementById(`viewport`),touchLayer:document.getElementById(`touch-controls`),uiRoot:document.getElementById(`ui`),webgl:e}).init()}nf().catch(e=>{console.error(e),tf(`The experience could not start on this device or browser. Please try a recent version of Safari, Chrome, Edge or Firefox with WebGL 2 enabled.`)});
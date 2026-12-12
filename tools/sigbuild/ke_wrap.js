/*! Karly & Elli Workshop · 공방 시그니처 v__VER__ */
(function(){
'use strict';
var SRC=(document.currentScript&&document.currentScript.src)||'',BASE=SRC?SRC.replace(/[^\/]*$/,''):'',SELF=document.currentScript;
__DATA__
__SCENE__
const TR={en:{'히익!':'Eek!','폰트 정하기':'pick fonts','엘리 간식 ✓':'Elli snack ✓','로고 쾅!':'stamp it!','도장 쾅!':'stamp!','여기 조심!!':'careful!!','눌러서 시작':'TAP TO START','누르면 건너뛰기':'tap to skip'}};
function makeSX(VOL,LS){
__SX__
 return mkSX(true)}
function hasGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
function loadEngine(url){return new Promise(res=>{if(window.MDGL)return res(true);const s=document.createElement('script');s.src=url;s.async=true;s.onload=()=>res(!!window.MDGL);s.onerror=()=>res(false);document.head.appendChild(s);setTimeout(()=>res(!!window.MDGL),8000)})}
function audioBlocked(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;const a=new A(),b=a.state!=='running';a.close&&a.close();return b}catch(e){return false}}
let busy=null;
function play(o){
 if(busy)return busy;
 o=Object.assign({sound:true,gate:'auto',easterEgg:0,meltdown:false,lang:'auto',quality:'auto',volume:1,skip:true,zIndex:2147483000,engine:BASE+'ke-engine.js',onDone:null,onCue:null},o||{});
 const lang=o.lang==='auto'?((navigator.language||'').toLowerCase().indexOf('ko')===0?'ko':'en'):o.lang,tr=x=>(lang==='en'&&TR.en[x])||x;
 busy=new Promise(res=>{
  const root=document.createElement('div');root.className='ke-sig';root.setAttribute('aria-label','Karly & Elli Workshop');
  root.style.cssText='position:fixed;inset:0;z-index:'+o.zIndex+';background:#050302;overflow:hidden;opacity:1;transition:opacity .45s;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(root);
  let done=false,G=null,SX=null,endDump=null,started=false;
  const finish=()=>{if(done)return;done=true;try{SX&&SX.close(1600)}catch(e){}root.style.opacity='0';removeEventListener('keydown',onKey,true);setTimeout(()=>{try{G&&G.stop()}catch(e){}root.remove();busy=null;try{o.onDone&&o.onDone()}catch(e){}res()},460)};
  const sx=(k,...a)=>{if(SX)try{SX[k](...a)}catch(e){}};
  const onKey=e=>{if(!started){begin();return}if(o.skip&&e.timeStamp>startAt+250){e.preventDefault();finish()}};
  addEventListener('keydown',onKey,true);
  let startAt=0;
  root.addEventListener('pointerdown',e=>{e.preventDefault();if(started&&o.skip&&e.timeStamp>startAt+250)finish()});
  root.addEventListener('pointerup',e=>{e.preventDefault();if(!started)begin()});
  // 글리치 글자 비 (이스터에그)
  function dump(){const W_=innerWidth,H_=innerHeight,nz=document.createElement('canvas');nz.width=160;nz.height=90;nz.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;mix-blend-mode:screen;pointer-events:none;opacity:0';root.appendChild(nz);const nc=nz.getContext('2d');
   const pre=document.createElement('pre');pre.style.cssText='position:absolute;inset:0;margin:0;padding:4px 6px;overflow:hidden;font:12px/14px ui-monospace,Menlo,Consolas,monospace;color:rgba(255,80,80,.62);text-shadow:0 0 6px rgba(255,40,40,.5);white-space:pre;pointer-events:none;mix-blend-mode:screen';root.appendChild(pre);
   const cols=Math.ceil(W_/7.3),rows=Math.ceil(H_/14)+2,HX='0123456789ABCDEF',MSG=o.meltdown?['!! CORE-13 MEMORY FAULT !!','KARLY.EXE · ELLI.EXE ESCAPED','!! CONTAINMENT BREACH !!','ERR 0xDEAD_BEEF','FATAL: WORKSHOP.SYS']:['KARLY.EXE · ELLI.EXE ESCAPED','!! WORKSHOP.SYS FAULT !!','ERR 0xDEAD_BEEF','INK OVERFLOW','STAMP.DLL NOT RESPONDING'];
   const line=n=>{let s='';while(s.length<cols){if(Math.random()<.04*n)s+=' '+MSG[Math.random()*MSG.length|0]+' ';else{s+='0x';for(let i=0;i<4;i++)s+=HX[Math.random()*16|0];s+=Math.random()<.3?'█▓▒░'[Math.random()*4|0]:' '}}return s.slice(0,cols)};
   const L=[],t0=performance.now();let live=true;
   (function f(){if(done||!live)return;const e=(performance.now()-t0)/1000,img=nc.createImageData(160,90);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255*(Math.random()<.5?1:.25);img.data[i]=v;img.data[i+1]=v*.55;img.data[i+2]=v*.5;img.data[i+3]=255}nc.putImageData(img,0,0);
    nz.style.opacity=(.04+Math.min(.22,e*.1)*Math.random()).toFixed(2);if(e>1.2){const add=Math.min(4,1+(e-1.2)*2.6|0);for(let i=0;i<add;i++)L.push(line(e*.7));while(L.length>rows)L.shift();pre.textContent=L.join('\n')}requestAnimationFrame(f)})();
   return ()=>{live=false;nz.remove();pre.remove()}}
  const cue=c=>{if(done)return;try{o.onCue&&o.onCue(c)}catch(e){}
   if(c==='whoosh1')sx('whoosh',1);else if(c==='slide')sx('slide',1.9);else if(c==='lampOn'){sx('room');sx('lampOn')}
   else if(c==='glitch'){sx('roomOff',.15);sx('static',3.2);endDump=dump()}else if(c==='pop'){sx('pop');sx('pop',1)}else if(c==='cut'){sx('cut');endDump&&endDump()}else sx(c)};
  // WebGL이 없을 때: 간단한 글자 로고
  function fallback(){const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#e8364f;font:900 clamp(28px,7vw,64px)/1 "Trebuchet MS",sans-serif;opacity:0;transition:opacity .8s';
   d.innerHTML='<div>Karly <span style="color:#ffc446">&amp;</span> Elli</div><div style="font:700 clamp(12px,2.4vw,20px)/1 \'Trebuchet MS\',sans-serif;letter-spacing:.5em;padding-left:.5em">WORKSHOP</div>';root.appendChild(d);
   requestAnimationFrame(()=>d.style.opacity='1');setTimeout(()=>{d.style.opacity='0'},2400);setTimeout(finish,3300)}
  function begin(){if(started)return;started=true;startAt=performance.now();if(gateEl)gateEl.remove();
   const bad=o.easterEgg===true||(typeof o.easterEgg==='number'&&Math.random()<o.easterEgg);
   SX=o.sound?makeSX({intro:o.volume},{get:()=>null}):null;
   if(o.skip){const h=document.createElement('div');h.textContent=tr('누르면 건너뛰기');h.style.cssText='position:absolute;right:14px;bottom:12px;z-index:2;font:11px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:rgba(255,230,200,.35);pointer-events:none';root.appendChild(h)}
   loadEngine(o.engine).then(ok=>{if(done)return;if(!ok||!hasGL())return fallback();
    const host=document.createElement('div');host.style.cssText='position:absolute;inset:0';root.prepend(host);
    const q=o.quality==='auto'?((Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4)?.75:1):(o.quality==='low'?.75:1);
    try{G=mdSigGL(host,{q,bad,meltdown:o.meltdown,tr,isDone:()=>done,onCue:cue})}catch(e){console.warn('KESignature',e);host.remove();return fallback()}
    G.play(1,()=>{if(done)return;endDump&&endDump();finish()})})}
  // 소리 시작 화면: 브라우저가 소리를 막을 때만 (gate:'auto')
  let gateEl=null;
  const needGate=o.gate===true||(o.gate==='auto'&&o.sound&&audioBlocked());
  if(needGate){gateEl=document.createElement('div');gateEl.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:rgba(255,230,200,.85);font:700 13px/1 ui-monospace,Menlo,monospace;letter-spacing:.35em';
   gateEl.innerHTML='<div style="width:14px;height:14px;border-radius:50%;background:#ffc070;box-shadow:0 0 24px 6px rgba(255,190,110,.55);animation:keP 1.6s ease-in-out infinite"></div><div>'+tr('눌러서 시작')+'</div><style>@keyframes keP{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}</style>';root.appendChild(gateEl)}
  else begin();
 });
 return busy}
window.KESignature={play,version:'__VER__'};
// <script src="ke-signature.js" data-autoplay data-meltdown data-egg="0.35"> 로 자동 재생
if(SELF&&SELF.hasAttribute('data-autoplay')){const go=()=>play({meltdown:SELF.hasAttribute('data-meltdown'),easterEgg:SELF.hasAttribute('data-egg')?(+SELF.getAttribute('data-egg')||0):0,lang:SELF.getAttribute('data-lang')||'auto'});document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go()}
})();

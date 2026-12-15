// ---------- 해상도 · 화면 모드 (PC 전용, 다른 어떤 스크립트보다 먼저 실행) ----------
// 창모드 / 전체화면: 이 페이지를 "고정 해상도 게임 틀"로 바꾸고, 진짜 게임은 그 해상도 크기의 iframe(?mdf=1) 안에서 돌림.
//   창 크기를 바꾸면 그림만 통째로 확대·축소(남는 곳은 검은 띠) → 배치가 흐트러지지 않음
// 창모드 전체화면: 지금처럼 창을 꽉 채움(창 크기를 따라감)
// 앱 설치 신호(beforeinstallprompt)는 페이지가 다 읽히기 전에 올 수 있어서 맨 처음에 받아 둠
try{window.__mdDIP=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mdDIP=e});addEventListener('appinstalled',function(){window.__mdDIP=null})}catch(e){}
(function(){
 var LSg=function(k){try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}};
 var q=location.search,inFrame=/[?&]mdf=1/.test(q);
 if(inFrame){
  // ── 틀 안의 게임: 틀이 알려주는 배율만큼 선명하게 그리고, 전체화면 요청은 틀에 넘김
  window.__mdFrame=1;var base=window.devicePixelRatio||1,S=1,FS=false;
  try{Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:function(){return Math.min(3,base*S)}})}catch(e){}
  try{Object.defineProperty(Document.prototype,'fullscreenElement',{configurable:true,get:function(){return FS?document.documentElement:null}});
   Object.defineProperty(Document.prototype,'webkitFullscreenElement',{configurable:true,get:function(){return FS?document.documentElement:null}});
   Element.prototype.requestFullscreen=function(){parent.postMessage({md:'fs',on:1},'*');return Promise.resolve()};
   Element.prototype.webkitRequestFullscreen=Element.prototype.requestFullscreen;
   Document.prototype.exitFullscreen=function(){parent.postMessage({md:'fs',on:0},'*');return Promise.resolve()};
   Document.prototype.webkitExitFullscreen=Document.prototype.exitFullscreen}catch(e){}
  addEventListener('message',function(e){var d=e.data;if(!d||e.source!==parent)return;
   if(d.md==='scale'&&d.s>0&&Math.abs(d.s-S)>.01){S=d.s;dispatchEvent(new Event('resize'))}
   if(d.md==='fsState'&&!!d.on!==FS){FS=!!d.on;document.dispatchEvent(new Event('fullscreenchange'))}});
  var g=function(e){if(e.type==='keydown'&&e.key==='Escape')return;parent.postMessage({md:'gesture'},'*')};
  addEventListener('pointerdown',g,true);addEventListener('keydown',g,true);
  return}
 var coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches}catch(e){}
 var mode=LSg('disp')||'borderless';
 if(window.MD_WP||/[?&]wallpaper\b/.test(q)||top!==window||coarse||mode==='borderless'||(mode!=='win'&&mode!=='full'))return;
 var rs=(LSg('res')||'1920x1080').split('x'),RW=Math.max(640,+rs[0]||1920),RH=Math.max(360,+rs[1]||1080);
 // 나머지 HTML은 읽지 않음(게임은 틀 안에서 한 번만 돌아감)
 document.write('<plaintext id="mdDrop" style="display:none">');
 function host(){var drop=document.getElementById('mdDrop');if(drop)drop.remove();
  document.querySelectorAll('body>*:not(#mdHostF)').forEach(function(n){n.remove()});
  var st=document.createElement('style');st.textContent='html,body{margin:0;height:100%;background:#000;overflow:hidden}#mdHostF{position:fixed;left:50%;top:50%;border:0;background:#000;transform-origin:50% 50%;display:block}';document.head.appendChild(st);
  document.title='PROJECT MELTDOWN · 멜트다운 사운드 신시사이저';
  [['manifest','manifest.webmanifest'],['icon','icons/favicon-64.png'],['apple-touch-icon','icons/apple-touch-icon.png']].forEach(function(x){var l=document.createElement('link');l.rel=x[0];l.href=x[1];document.head.appendChild(l)});
  try{if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}
  var f=document.createElement('iframe');f.id='mdHostF';f.title='PROJECT MELTDOWN';f.setAttribute('allow','fullscreen; autoplay; clipboard-write; pointer-lock; screen-wake-lock');
  f.width=RW;f.height=RH;f.style.width=RW+'px';f.style.height=RH+'px';
  f.src=location.pathname+'?mdf=1'+location.hash;document.body.appendChild(f);
  var fit=function(){var s=Math.min(innerWidth/RW,innerHeight/RH);f.style.transform='translate(-50%,-50%) scale('+s+')';try{f.contentWindow.postMessage({md:'scale',s:s},'*')}catch(e){}};
  fit();addEventListener('resize',fit);f.addEventListener('load',function(){fit();sendFs();try{f.contentWindow.focus()}catch(e){}});
  var fsEl=function(){return document.fullscreenElement||document.webkitFullscreenElement};
  var sendFs=function(){try{f.contentWindow.postMessage({md:'fsState',on:!!fsEl()},'*')}catch(e){}};
  var goFs=function(on){try{if(on&&!fsEl()){var r=document.documentElement,p=(r.requestFullscreen||r.webkitRequestFullscreen).call(r);if(p&&p.catch)p.catch(function(){})}else if(!on&&fsEl()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}}catch(e){}};
  document.addEventListener('fullscreenchange',function(){sendFs();setTimeout(fit,60)});document.addEventListener('webkitfullscreenchange',function(){sendFs();setTimeout(fit,60)});
  var first=true;
  addEventListener('message',function(e){var d=e.data;if(!d||e.source!==f.contentWindow)return;
   if(d.md==='gesture'&&first){first=false;if(mode==='full')goFs(true)}
   if(d.md==='fs')goFs(!!d.on);
   if(d.md==='disp'){if(d.mode==='borderless'){location.href=location.pathname;return}
    mode=d.mode;var r=String(d.res||(RW+'x'+RH)).split('x');RW=+r[0]||RW;RH=+r[1]||RH;f.width=RW;f.height=RH;f.style.width=RW+'px';f.style.height=RH+'px';fit();
    if(mode==='full')goFs(true);else goFs(false)}});
  addEventListener('focus',function(){try{f.contentWindow.focus()}catch(e){}})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',host);else host();
})();

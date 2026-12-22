// 설치 앱과 브라우저 모두 최상위 창에서만 업데이트를 관리한다.
(function(){
 if(top!==self||!('serviceWorker' in navigator)||!location.hostname.endsWith('.github.io')||window.MD_WP||/[?&]wallpaper\b/.test(location.search))return;
 addEventListener('load',async()=>{
  const sw=navigator.serviceWorker;
  let reg;try{reg=await sw.register('sw.js',{updateViaCache:'none'})}catch{return}
  let shown=null,applying=false,previous=0,banner;
  const notice=worker=>{
   if(!worker||!sw.controller||shown===worker)return;
   shown=worker;
   banner?.remove();
   const box=banner=document.createElement('aside');
   box.setAttribute('role','status');
   box.style.cssText='position:fixed;z-index:2147483647;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(410px,94vw);padding:16px;border:1px solid #8eb694;background:#09140f;color:#e0eee1;font:14px/1.6 sans-serif;box-shadow:0 8px 32px #0009';
   box.innerHTML='<strong>PROJECT MELTDOWN · 업데이트 준비 완료</strong><div>적용하면 앱이 다시 열립니다. 진행 중인 게임과 저장하지 않은 작업은 사라집니다.</div><button>지금 적용</button> <button>나중에</button>';
   const [apply,later]=box.querySelectorAll('button');
   for(const b of [apply,later])b.style.cssText='margin:10px 6px 0 0;padding:10px 16px;border:1px solid #779887;color:#dbf8dc;background:#163626;cursor:pointer';
   later.onclick=()=>box.remove();
   apply.onclick=()=>{
    if(!confirm('게임 진행과 저장하지 않은 작업을 종료하고 업데이트할까요?'))return;
    if(!reg.waiting){location.reload();return}
    applying=true;apply.disabled=true;later.disabled=true;apply.textContent='적용 중…';
    reg.waiting.postMessage({md:'apply-patch'});
    setTimeout(()=>{if(applying){applying=false;apply.disabled=later.disabled=false;apply.textContent='다시 시도'}},15000)
   };
   document.body.appendChild(box)
  };
  sw.addEventListener('controllerchange',()=>{
   if(applying){applying=false;location.reload()}
   else if(shown){shown=null;banner?.remove();notice(sw.controller)}
  });
  const watch=()=>{
   const worker=reg.installing;
   if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed')notice(worker)})
  };
  reg.addEventListener('updatefound',watch);watch();notice(reg.waiting);
  const check=()=>{
   if(document.hidden||!navigator.onLine||Date.now()-previous<30000)return;
   previous=Date.now();
   if(reg.waiting){if(!banner?.isConnected)shown=null;notice(reg.waiting)}
   else reg.update().catch(()=>{})
  };
  setInterval(check,300000);addEventListener('online',check);document.addEventListener('visibilitychange',check)
 })
})();
// 앱 설치 신호(beforeinstallprompt)는 페이지가 다 읽히기 전에 올 수 있어서 맨 처음에 받아 둠
try{window.__mdInstalled=['standalone','minimal-ui','window-controls-overlay'].some(m=>matchMedia('(display-mode: '+m+')').matches);window.__mdDIP=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mdDIP=e});addEventListener('appinstalled',function(){window.__mdInstalled=true;window.__mdDIP=null})}catch(e){}
(function(){
 var LSg=function(k){try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}};
 var q=location.search,inFrame=top!==window&&/[?&]mdf=1/.test(q);
 if(inFrame){
  // ── 틀 안의 게임: 틀이 알려주는 배율만큼 선명하게 그리고, 전체화면 요청은 틀에 넘김
  window.__mdFrame=1;var base=window.devicePixelRatio||1,S=1,FS=false,fixed=/^(1280x720|1600x900|1920x1080|2560x1440)$/.test(LSg('res'));
  try{Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:function(){return fixed?1:Math.min(3,base*S)}})}catch(e){}
  try{Object.defineProperty(Document.prototype,'fullscreenElement',{configurable:true,get:function(){return FS?document.documentElement:null}});
   Object.defineProperty(Document.prototype,'webkitFullscreenElement',{configurable:true,get:function(){return FS?document.documentElement:null}});
   Element.prototype.requestFullscreen=function(){parent.postMessage({md:'fs',on:1},'*');return Promise.resolve()};
   Element.prototype.webkitRequestFullscreen=Element.prototype.requestFullscreen;
   Document.prototype.exitFullscreen=function(){parent.postMessage({md:'fs',on:0},'*');return Promise.resolve()};
   Document.prototype.webkitExitFullscreen=Document.prototype.exitFullscreen}catch(e){}
  addEventListener('message',function(e){var d=e.data;if(!d||e.source!==parent)return;
   if(d.md==='scale'&&d.s>0&&(fixed!==d.fixed||Math.abs(d.s-S)>.01)){fixed=d.fixed;S=d.s;dispatchEvent(new Event('resize'))}
   if(d.md==='modeChange')window.mdDisp?.sync(d.mode);
   if(d.md==='fsState'&&!!d.on!==FS){FS=!!d.on;document.dispatchEvent(new Event('fullscreenchange'))}});
  var g=function(e){if(e.type==='keydown'&&e.key==='Escape')return;if(parent.mdFirstGesture)parent.mdFirstGesture()};
  addEventListener('pointerdown',g,true);addEventListener('keydown',g,true);
  return}
 var coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches}catch(e){}
 var mode=LSg('disp16')||'win';
 if(window.MD_WP||/[?&]wallpaper\b/.test(q)||top!==window||coarse)return;
 // 나머지 HTML은 읽지 않음(게임은 틀 안에서 한 번만 돌아감)
 document.write('<plaintext id="mdDrop" style="display:none">');
 function host(){var drop=document.getElementById('mdDrop');if(drop)drop.remove();
  document.querySelectorAll('body>*:not(#mdHostF)').forEach(function(n){n.remove()});
  var st=document.createElement('style');st.textContent='html,body{margin:0;height:100%;background:#000;overflow:hidden}#mdHostF{position:fixed;left:50%;top:50%;border:0;background:#000;transform-origin:50% 50%;display:block}';document.head.appendChild(st);
  document.title='PROJECT MELTDOWN · 멜트다운 사운드 신시사이저';
  [['icon','icons/favicon-64.png'],['apple-touch-icon','icons/apple-touch-icon.png']].forEach(function(x){var l=document.createElement('link');l.rel=x[0];l.href=x[1];document.head.appendChild(l)});
  var f=document.createElement('iframe');f.id='mdHostF';f.title='PROJECT MELTDOWN';f.setAttribute('allow','fullscreen; autoplay; clipboard-write; pointer-lock; screen-wake-lock');
  const src=new URL(location.href);src.searchParams.set('mdf','1');f.src=src.href;document.body.appendChild(f);
  function dimensions(value){
   const m=/^(1280x720|1600x900|1920x1080|2560x1440)$/.exec(value);
   return m?m[0].split('x').map(Number):null
  }
  let chosen=dimensions(LSg('res')),active=false;
  function fit(){
   const win=mode==='win',w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
   // 창 모드는 OS의 창틀을 그대로 쓴다. 테두리 없음은 화면 비율에 맞게 다시 배치한다.
   let [rw,rh]=chosen||[w,h];
   const fluid=mode!=='full';
   if(fluid&&chosen)rh=Math.max(1,Math.round(h*rw/w));
   const sx=w/rw,sy=h/rh,s=Math.min(sx,sy);
   f.style.width=rw+'px';f.style.height=rh+'px';
   f.style.transform='translate(-50%,-50%) scale('+(fluid?sx+','+sy:s)+')';
   f.style.outline='none';
   document.body.style.background=win?'#101712':'#000';
   f.contentWindow.postMessage({md:'scale',s:chosen?1:s,fixed:!!chosen},'*')
  }
  const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
  function sync(){
   const on=!!fsEl();
   if(active&&!on&&mode!=='win')fallback();
   active=on;fit();f.contentWindow.postMessage({md:'fsState',on},'*')
  }
  function fallback(){
   mode='win';
   try{localStorage.setItem('mdv2-disp16',mode)}catch{}
   f.contentWindow.postMessage({md:'modeChange',mode},'*');fit()
  }
  async function goFs(on){
   try{
    if(on&&!fsEl()){
     const root=document.documentElement;
     if(root.requestFullscreen)await root.requestFullscreen({navigationUI:mode==='borderless'?'hide':'auto'});
     else await root.webkitRequestFullscreen()
    }else if(!on&&fsEl())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   }catch{
    if(on&&mode!=='win'){fallback();alert('브라우저에서 전체화면 요청을 허용하지 않아 창모드로 돌아왔습니다.')}
    else if(!on&&fsEl())alert('Esc로 전체화면을 종료해 주세요.')
   }
   sync()
  }
  let first=true;
  window.mdApplyDisplay=(next,res)=>{
   if(!['win','full','borderless'].includes(next))return;
   first=false;mode=next;chosen=dimensions(res);fit();goFs(mode!=='win')
  };
  window.mdFirstGesture=()=>{if(first){first=false;if(mode!=='win')goFs(true)}};
  fit();addEventListener('resize',fit);f.addEventListener('load',()=>{sync();try{f.contentWindow.focus()}catch{}});
  document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);
  addEventListener('message',e=>{
   if(e.source!==f.contentWindow||e.origin!==location.origin)return;
   if(e.data?.md==='fs')goFs(!!e.data.on)
  });
  addEventListener('focus',function(){try{f.contentWindow.focus()}catch(e){}})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',host);else host();
})();

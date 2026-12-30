// ---------- 지하 연구소 이스터에그 입구 ----------
// 입구 ①: 부팅 중 "! SENSOR #4 응답 없음" 줄을 누르면 → 현장 점검으로 내려감 (from=sensor)
// 입구 ②: 멜트다운 뒤 꺼진 화면에서 B 키를 누르거나 화면을 1.2초 길게 누르면 → 비상 채널로 내려감 (from=melt)
// 이스터에그 본체는 lab/index.html (별도 페이지, 들어갈 때만 불러옴). 나올 땐 postMessage({md:'lab-exit'})
(function(){
 let open_=null;
 const pauseMain=()=>{if(window.__mdAR?.enterOverlay)return {token:window.__mdAR.enterOverlay()};const s=[];try{if(typeof AC!=='undefined'&&AC&&AC.state==='running'){AC.suspend();s.push(AC)}}catch(e){}try{if(typeof IDLE!=='undefined'&&IDLE.ac&&IDLE.ac.state==='running'){IDLE.ac.suspend();s.push(IDLE.ac)}}catch(e){}return s};
 function openLab(from,stay){if(open_)return;const susp=pauseMain();
  const mobile=!window.mdDesktop&&(matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
  if(mobile)window.C3D?.suspendForLab?.();
  const w=document.createElement('div');w.id='mdLab';w.innerHTML='<div class="ml-fade"></div>';document.body.appendChild(w);
  const scan=document.createElement('div');
  scan.style.cssText='position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:10px;font:14px/2 monospace;letter-spacing:2px;color:#91b9a7;pointer-events:none;background:repeating-linear-gradient(#07100c 0 2px,#040906 2px 4px)';
  const label=document.createElement('small'),line=document.createElement('div');
  label.textContent='B - 04    /    02 : 40 : 00';label.style.color='#bc9769';
  let history;
  try{history=window.mdStorage?.read()?.data}catch{}
  line.textContent=history?.ledger&8?'퇴실  02   ·   잔류  00':history?.ledger?'퇴실 반려   /   먹지 한 장 남음':from==='melt'?'전원 차단   /   타각기 작동 중':'카드 한 장   /   입실 두 명';
  scan.append(label,line);w.appendChild(scan);
  requestAnimationFrame(()=>w.classList.add('on'));
  const f=document.createElement('iframe');f.title='B-WING';f.setAttribute('allow','autoplay; fullscreen; pointer-lock');f.src='lab/index.html?fixed='+(window.mdDisp&&mdDisp.ok()&&mdDisp.res()!=='auto'?1:0)+'&from='+encodeURIComponent(from)+'&lang='+encodeURIComponent(window.MD_LANG||'ko');
  setTimeout(()=>{if(open_?.f!==f)return;f.addEventListener('load',()=>{if(open_?.f!==f)return;scan.remove();w.classList.add('ready');if(!mobile)try{f.focus()}catch(e){}},{once:true});w.appendChild(f)},1550);
  let nw=false;try{nw=window.mdFound?mdFound(from):false}catch(e){}open_={w,f,from,susp,stay:!!stay,nw,mobile};document.body.classList.add('lab-on')}
 function closeLab(){if(!open_)return;const {w,from,susp,stay,nw,echo,mobile}=open_;
  if(echo){
   const el=document.createElement('div');
   el.style.cssText='position:fixed;bottom:12%;left:50%;transform:translateX(-50%);width:min(90vw,440px);z-index:2147483200;background:#060c09ed;color:#b4d7be;padding:15px;border-left:2px solid #be9862;pointer-events:none;text-align:center;font:14px/1.6 monospace;transition:opacity 1.5s';
   el.textContent=echo;document.body.appendChild(el);setTimeout(()=>el.style.opacity='0',5800);setTimeout(()=>el.remove(),7500)
  }
  open_=null;w.classList.remove('ready');w.classList.add('out');
  setTimeout(()=>{w.remove();if(!open_){document.body.classList.remove('lab-on');if(mobile)window.C3D?.resumeAfterLab?.();}
   try{if(typeof AM!=='undefined'&&AM&&typeof AC!=='undefined'&&AC){const t=AC.currentTime,v=AM.gain.value>0.001?AM.gain.value:.55*Math.min(1.5,VOL.intro);AM.gain.cancelScheduledValues(t);AM.gain.setValueAtTime(.0001,t);AM.gain.linearRampToValueAtTime(v,t+2.5)}}catch(e){}
   if(susp?.token!=null)window.__mdAR?.leaveOverlay?.(susp.token);else if(!open_)susp.forEach(c=>{try{c.resume()}catch(e){}});
   if(nw&&window.mdFoundToast)setTimeout(()=>mdFoundToast(nw),900);if(from==='melt'){window.__mdLabClosing=1;try{window.mdMelt&&window.mdMelt.reset()}catch(e){}window.__mdLabClosing=0}
   else if(from==='sensor'&&!stay){try{window.mdJumpTitle&&window.mdJumpTitle()}catch(e){}}},700)}
 addEventListener('message',e=>{const d=e.data;if(open_&&e.source===open_.f.contentWindow&&d?.md==='lab-receipt'&&Number.isInteger(d.k))
   open_.echo=['B-04   /   도시의 마지막 수신음은 네 발소리였다.','B-04   /   전기가 끊긴 뒤에도 타각기가 한 번 울렸다.','B-04   /   다음 근무자가 계단을 내려오고 있다.','B-04   /   퇴실  02:40   ·   문은 밖에서 잠겼다.'][d.k];
  if(d&&d.md==='lab-exit'&&open_&&e.source===open_.f.contentWindow)closeLab()});
 window.mdLabOpen=openLab;

 // 입구 ①: 부팅 글자 속 SENSOR #4
 document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#term .s4');if(!s||open_)return;
  if(typeof booting==='undefined'||!booting)return;e.stopPropagation();
  try{booting=false;T.forEach(clearTimeout)}catch(e2){}try{idleIntroEnd()}catch(e2){}
  try{S_.bad()}catch(e2){}try{shakeCrt(2)}catch(e2){}
  try{buf+='\n<span class="warn">&gt; SENSOR #4 신호 추적… B동 지하</span>\n';draw()}catch(e2){}
  setTimeout(()=>openLab('sensor'),700)},true);

 // 입구 ②: 멜트다운 뒤 꺼진 화면
 const after=()=>document.querySelector('.mm-after.on');
 addEventListener('keydown',e=>{if(open_||!after())return;if(e.code==='KeyB'&&!e.repeat){e.preventDefault();e.stopPropagation();openLab('melt')}},true);
 let pressT=0,pressTimer=0;
 document.addEventListener('pointerdown',e=>{if(open_||!after()||!e.target.closest('.mm-after'))return;pressT=performance.now();clearTimeout(pressTimer);
  pressTimer=setTimeout(()=>{if(pressT&&after()){pressT=0;openLab('melt')}},1200);
  e.stopImmediatePropagation()},true);
 document.addEventListener('pointerup',e=>{if(!pressT)return;const held=performance.now()-pressT;pressT=0;clearTimeout(pressTimer);
  if(held<1200&&after()){try{window.mdMelt&&window.mdMelt.reset()}catch(e2){}}},true);
 document.addEventListener('pointercancel',()=>{const held=pressT?performance.now()-pressT:9e9;pressT=0;clearTimeout(pressTimer);if(held<1200&&after()){try{window.mdMelt&&window.mdMelt.reset()}catch(e2){}}},true);
 // 혹시 pointerup을 못 받는 브라우저(iOS 앱 안 웹뷰 등)용 대비: 클릭으로도 재가동
 document.addEventListener('click',e=>{if(open_||!after()||!e.target.closest||!e.target.closest('.mm-after'))return;if(window.mdMelt&&window.mdMelt.state==='after')window.mdMelt.reset()},true);

 // 입구 ③: 화면을 돌아다니던 칼리가 가끔 떠나지 않고 바닥 해치로 쏙 들어감 → 해치를 누르면 따라 내려감 (from=karly)
 const LURE_P=.3;let hatch=null;
 function lure(){if(hatch||open_||typeof PET==='undefined'||PET.mode==='off')return false;
  const x=Math.max(40,Math.min(innerWidth-40,PET.x+PET.dir*PW*.9)),y=PET.y;
  PET.mode='idle';PET.act=1e9;PET.dir=x>PET.x?1:-1;
  const h=document.createElement('button');h.id='kHatch';h.type='button';h.title=KL('칼리를 따라가기','Follow Karly');h.setAttribute('aria-label',h.title);
  h.style.left=x+'px';h.style.top=Math.min(y,innerHeight-2)+'px';h.innerHTML='<i></i>';document.body.appendChild(h);hatch=h;requestAnimationFrame(()=>h.classList.add('on'));
  try{snd&&snd('key')}catch(e){}
  setTimeout(()=>{if(PET.mode!=='idle')return;petSay(KL('쉿… 따라올래요?','Psst… wanna follow me?'),1700)},300);
  setTimeout(()=>{if(PET.mode!=='idle'||!PET.el)return;PET.el.classList.add('kdive');setTimeout(()=>{if(PET.el)PET.el.classList.remove('kdive');petHide()},650)},2200);
  h.onclick=e=>{e.stopPropagation();const hh=hatch;hatch=null;hh.classList.add('go');setTimeout(()=>hh.remove(),500);try{if(PET.mode!=='off'){PET.el&&PET.el.classList.remove('kdive');petHide()}}catch(e2){}openLab('karly')};
  setTimeout(()=>{if(hatch===h){hatch=null;h.classList.remove('on');setTimeout(()=>h.remove(),600)}},16000);return true}
 window.mdKarlyLure=lure;
 const lure_try=()=>{if(Math.random()<LURE_P)return lure();if(Math.random()<.25){try{petSay(KL('…바닥 아래에서 무슨 소리가 나요','…there\'s a sound under the floor'),1800)}catch(e){}}return true};
 let lastMode='off';
 setInterval(()=>{if(typeof PET==='undefined')return;const m=PET.mode;
  if(m==='exit'&&lastMode!=='exit'&&!(typeof WP!=='undefined'&&WP.on)&&!open_&&!(window.mdPlaying&&mdPlaying())&&!lure_try())0;
  lastMode=PET.mode},120);
})();

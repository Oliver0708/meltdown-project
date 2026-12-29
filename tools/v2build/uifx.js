// ---------- 높음 설정 전용 화면 디테일: 창 모서리 표식 · 제목줄 상태등 · 왼쪽 원격 측정 기록 ----------
(function(){
 const B=document.body;let on=false;
 // 시작 화면 크레딧: 공방 이름을 맨 위에(칼리 · 엘리 도트 얼굴과 함께)
 {const cr=document.querySelector('#intro .ititle .cred');if(cr){cr.innerHTML='<div class="wsln"><canvas class="ck" width="16" height="18"></canvas><span>a <b>KARLY &amp; ELLI WORKSHOP</b> production</span><canvas class="ce" width="16" height="18"></canvas></div><div>made by <b>elio_pm</b> · Discord <b>elio_pm</b></div>';
  const paint=()=>{try{karPaint(cr.querySelector('.ck'),'happy',false);karPaint(cr.querySelector('.ce'),'stand',false,undefined,ELLI)}catch(e){}};paint();setInterval(()=>{if(document.getElementById('intro'))paint()},1500)}}
 // 시작 화면 버튼: 단말기 명령처럼 조용하게
 {const g=document.getElementById('goB');if(g){g.innerHTML='<span class="gk">&gt;</span> SYSTEM START<i class="gcur">_</i>';g.setAttribute('aria-label',window.MD_LANG==='en'?'Start':'시작하기')}}
 let logOn=false;function sync(){const wp=typeof WP!=='undefined'&&WP.on,hi=!!(window.MDP&&MDP.cur==='hi')&&!wp;if(hi!==on){on=hi;B.classList.toggle('gfx-hi',hi)}
  const lg=wp?window.__wpLog!==false&&!window.__wpCity:hi;if(lg!==logOn){logOn=lg;B.classList.toggle('gfx-log',lg)}}
 // 창마다 네 모서리 표식 하나씩 (CSS로 켜고 끔)
 document.querySelectorAll('.vwin').forEach(w=>{if(w.querySelector(':scope>.vcb'))return;const d=document.createElement('i');d.className='vcb';d.setAttribute('aria-hidden','true');d.innerHTML='<b></b><b></b><b></b><b></b>';w.appendChild(d)});
 // 제목줄 왼쪽 작은 상태등(각자 다른 박자로 깜빡)
 document.querySelectorAll('.vtbar').forEach((t,i)=>{if(t.querySelector('.vled'))return;const l=document.createElement('i');l.className='vled';l.style.animationDelay=(-i*.37)+'s';l.style.animationDuration=(1.4+i*.31)+'s';t.insertBefore(l,t.firstChild)});
 // 원격 측정 기록: 노심 상태에 맞춰 한 줄씩 올라감
 const log=document.createElement('div');log.id='vLog';log.setAttribute('aria-hidden','true');B.appendChild(log);
 const p2=n=>String(n).padStart(2,'0'),ts=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())};
 const R=a=>a[Math.random()*a.length|0],hx=()=>'0x'+(Math.random()*65535|0).toString(16).toUpperCase().padStart(4,'0');
 function line(){const h=typeof heat==='number'?heat:0,t=Math.round(290+h*900),play=(typeof isPlaying==='function'&&isPlaying())||(typeof WP!=='undefined'&&WP.on&&WP.live&&WP.musT>0);
  if(h>.78&&Math.random()<.6)return['!! CORE TEMP '+t+'°C · LIMIT','!! ROD BANK '+(1+Math.random()*4|0)+' NO RESPONSE','!! PRESSURE '+(150+h*90|0)+' BAR','!! SCRAM REQUEST '+hx()][Math.random()*4|0];
  return R(['COOLANT LOOP '+R(['A','B','C','D'])+'  ΔT +'+(h*3+Math.random()).toFixed(1)+'°C','FLUX '+(h*100).toFixed(1)+'%  '+(h>.6?'HIGH':'NOMINAL'),'ROD BANK '+(1+Math.random()*4|0)+' → '+Math.round(96-h*90)+'% IN',
   'GRID LOAD '+Math.round(12+h*80)+'%  '+(play?'SYNC':'IDLE'),'PUMP '+(1+Math.random()*3|0)+'  '+Math.round(1450+Math.random()*40)+' RPM','TURBINE '+(play?'SPOOL ':'HOLD ')+Math.round(h*3000)+' RPM','DOSIMETER '+(Math.random()*.4+h*2).toFixed(2)+' mSv/h','CRC '+hx()+'  OK'])}
 const L=[];function push(){if(!logOn||!B.classList.contains('ui-in')||document.hidden)return;if(typeof WP!=='undefined'&&WP.on){const hp=window.__wpClock&&__wpClock.pos;log.style.top='24px';log.style.left=hp==='tl'?'auto':'24px';log.style.right=hp==='tl'?'24px':'auto'}else{const s=document.getElementById('vState');if(s){const r=s.getBoundingClientRect();if(r.bottom>0)log.style.top=Math.round(r.bottom+16)+'px'}}L.push('['+ts()+'] '+line());while(L.length>9)L.shift();
  log.innerHTML=L.map((s,i)=>`<div style="opacity:${(.25+.75*(i+1)/L.length).toFixed(2)}"${s.includes('!!')?' class="w"':''}>${s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</div>`).join('')}
 (function loop(){sync();push();window.__mdLogSync=sync;const h=typeof heat==='number'?heat:0;setTimeout(loop,(h>.7?450:1100)+Math.random()*900)})();
 if(window.MDP)MDP.on(sync);
})();

// 로고 글자 맞춤: 폰에서 버튼(전문가 등)이 넓어지면 PROJECT MELTDOWN 글자를 줄여 상자 안에 둠
(function(){const fit=()=>{const b=document.querySelector('.vbrand b');if(!b)return;b.style.removeProperty('font-size');b.style.removeProperty('letter-spacing');
 let fs=parseFloat(getComputedStyle(b).fontSize)||12,n=0;while((b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.parentElement.clientHeight)&&fs>8&&n++<20){fs-=.5;b.style.setProperty('font-size',fs+'px','important');if(n===1)b.style.setProperty('letter-spacing','0','important')}};
 let t=0;const q=()=>{clearTimeout(t);t=setTimeout(fit,60)};addEventListener('resize',q);document.fonts&&document.fonts.ready.then(q);
 new MutationObserver(q).observe(document.body,{attributes:true,attributeFilter:['class']});setTimeout(q,300);window.mdFitBrand=fit})();

// iOS: 가로↔세로 돌릴 때 resize 시점의 innerWidth가 옛 값인 경우가 있어서, 돌린 뒤 한 번 더 크기 맞춤
(function(){let last=innerWidth+'x'+innerHeight;const kick=()=>{const k=innerWidth+'x'+innerHeight;if(k!==last){last=k;dispatchEvent(new Event('resize'))}};
 addEventListener('orientationchange',()=>{[250,600,1100].forEach(t=>setTimeout(kick,t))});
 addEventListener('resize',()=>{last=innerWidth+'x'+innerHeight;setTimeout(kick,500)})})();

// ---------- 3.0 terminal motion: UI feedback only; no playback or layout state ----------
(function(){
 const B=document.body;
 const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
 const live=new Map();let entered=false;
 const motionOK=()=>!document.hidden&&!reduced?.matches&&!window.mdFx?.calm?.()&&!(typeof WP!=='undefined'&&WP.on)&&!B.classList.contains('lab-on');
 function sync(){const on=motionOK();B.classList.toggle('md-ui-motion',on);if(!on){for(const a of live.values())a.cancel();live.clear()}return on}
 function play(el,frames,options){if(!el||!sync()||typeof el.animate!=='function'||el.hidden)return;
  const old=live.get(el);if(old)old.cancel();let a;try{a=el.animate(frames,{fill:'none',easing:'cubic-bezier(.22,.75,.25,1)',...options})}catch(_){return}
  live.set(el,a);const done=()=>{if(live.get(el)===a)live.delete(el)};a.onfinish=done;a.oncancel=done;
 }
 function reveal(el,delay=0,direction=1){play(el,[{opacity:.35,transform:`translateY(${6*direction}px)`},{opacity:1,transform:'translateY(0)'}],{duration:230,delay})}
 function visibleChildren(root){return root?Array.from(root.children).filter(e=>!e.hidden&&e.getClientRects().length):[]}
 function cascade(root){if(!sync()||!root)return;const low=window.MDP?.cur==='lo';const list=visibleChildren(root).slice(0,low?3:7);if(!list.length){reveal(root);return}list.forEach((el,i)=>reveal(el,i*(low?12:22)))}
 function currentPane(){return document.querySelector('#vBody>.pane:not([hidden])')||document.querySelector('#vBody .pane:not([hidden])')}
 function ready(){sync();if(entered||document.getElementById('mdWarn')||document.getElementById('mdSplash')||(!B.classList.contains('ui-in')&&document.getElementById('intro'))||!B.classList.contains('md-ready'))return;
  entered=true;if(!motionOK())return;
  const elems=['.vhead .vbrand','.vhead .vhbtns','.vhud','.veq','#vPanel>.vtbar','#vPanel>.vgrip','#vPanel>.vseg','#vTr','#vPanel>.vbody','.vtab'];
  elems.map(s=>document.querySelector(s)).filter(e=>e&&e.getClientRects().length).forEach((e,i)=>reveal(e,i*27,i===0?-1:1));
 }
 // Observe only actual state changes; no animation loop and no per-frame queries.
 const state=new MutationObserver(ready);state.observe(B,{attributes:true,attributeFilter:['class'],childList:true});
 for(const key of ['vFx','vFlash']){const e=document.getElementById(key);if(e)state.observe(e,{attributes:true,attributeFilter:['class']})}
 if(reduced?.addEventListener)reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 const scope='.vhead,#vPanel,#vTr,.vtab,.vsheet';
 document.addEventListener('click',e=>{const b=e.target?.closest?.('button');if(!b||b.disabled||b.getAttribute('aria-disabled')==='true'||!b.closest(scope))return;
  // Never animate rhythmic pads, the piano keys or step-sequencer grid: input stays immediate.
  if(b.closest('.cell,.key,.fx,.ed-cv')||b.matches('button[data-d],button[data-b],button[data-fx]'))return;
  if(!sync())return;
  play(b,[{transform:'translateY(1px) scale(.98)'},{transform:'translateY(0) scale(1.012)',offset:.64},{transform:'translateY(0) scale(1)'}],{duration:185});
  if(b.closest('#vSeg1,#vSeg2,#vSub'))requestAnimationFrame(()=>{cascade(currentPane());const label=document.querySelector('#vPanel>.vtbar');if(label)reveal(label,0,-1)});
  else if(b.closest('#vSetTabs'))requestAnimationFrame(()=>cascade(document.querySelector('#vSetS .vspane.on')));
  else if(b.id==='vGrip')requestAnimationFrame(()=>{if(!document.getElementById('vPanel')?.classList.contains('min'))cascade(currentPane())});
 },{passive:true});
 for(const id of ['vSetS','vExpS']){const sheet=document.getElementById(id);if(!sheet)continue;let open=sheet.classList.contains('on');new MutationObserver(()=>{const next=sheet.classList.contains('on');if(next===open)return;open=next;if(next){reveal(sheet.querySelector('.vtbar'),30);cascade(sheet.querySelector('.vspane.on')||sheet.querySelector('.vsb'))}}).observe(sheet,{attributes:true,attributeFilter:['class']})}
 ready();
})();

// ---------- 3.0 lobby telemetry: use the existing game readouts, never invent measurements ----------
(function(){
 const hud=document.querySelector('.vhud'),pow=document.getElementById('vPw'),temp=document.getElementById('vTp'),state=document.getElementById('vState'),lever=document.getElementById('vLv'),tr=document.getElementById('vTr');
 if(!hud||!pow||!temp||!state||!lever||!tr)return;
 hud.classList.add('md3-telemetry');
 pow.parentElement.classList.add('md3-meter','md3-meter-power');temp.parentElement.classList.add('md3-meter','md3-meter-temp');
 const clamp=v=>Math.max(0,Math.min(1,v)),num=e=>Number((e.textContent||'').replace(/[^0-9.]/g,''))||0;
 let prev='';
 function update(){const p=clamp(num(pow)/100),t=clamp((num(temp)-290)/2510),l=clamp(num(lever)/100),s=state.textContent||'',k=[p,t,l,s].join('|');if(k===prev)return;prev=k;
  hud.style.setProperty('--md3-power',p);hud.style.setProperty('--md3-temp',t);tr.style.setProperty('--md3-lever',l);hud.classList.toggle('md3-hot',p>=.78||s==='MELTDOWN');
 }
 const ob=new MutationObserver(update);for(const el of [pow,temp,state,lever])ob.observe(el,{childList:true,characterData:true,subtree:true});update();
})();

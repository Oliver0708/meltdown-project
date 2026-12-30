// ---------- 멜트다운 순간 연출 ----------
// ① 직전 빌드업(폭발 3초 전: 화면이 노심 쪽으로 어두워지며 빨려 듦)
// ② 폭발(섬광 · 창 일그러짐 · CRT 과부하 노이즈) → ③ 옛날 TV처럼 가로줄로 접히며 꺼짐
// ④ 여파(어둠 속 노심 잔상 + 붉은 사고 보고서) → 화면을 누르거나 잠시 뒤 재가동
// 겹들은 <html> 바로 아래에 둠: 꺼짐 연출에서 body 전체를 접어도 함께 접히지 않게
window.mdMelt=(()=>{const H=document.documentElement,B=document.body,RM=matchMedia('(prefers-reduced-motion: reduce)');
 // 사파리 엔진(아이폰 · 아이패드 · 맥 사파리 · 앱 안 화면): body 전체에 밝기 필터를 애니메이션하면 끝난 뒤 글자 층을 다시 안 그려
 // 글자가 비거나 검은 막대로 남는 버그가 있음 → 필터 없이 접고 펴기만 하고, 끝나면 화면 전체를 한 번 새로 그림
 const SAF=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|CriOS|Edg|OPR|Android/.test(navigator.userAgent);
 const kf=a=>SAF?a.map(k=>{const o=Object.assign({},k);delete o.filter;return o}):a;
 const repaint=()=>{try{B.getAnimations().forEach(a=>{try{a.cancel()}catch(e){}})}catch(e){}B.style.transform='';B.style.filter='';B.style.transformOrigin='';B.style.willChange='';
  if(SAF){const d=B.style.display;B.style.display='none';void B.offsetHeight;B.style.display=d;requestAnimationFrame(()=>{B.style.transform='translateZ(0)';requestAnimationFrame(()=>{B.style.transform=''})})}};
 window.__mdRepaint=repaint;
 const el=(c,html)=>{const e=document.createElement('div');e.className=c;e.setAttribute('aria-hidden','true');if(html)e.innerHTML=html;H.appendChild(e);return e};
 const pre=el('mm-pre');
 const fl=el('mm-flash'),tear=el('mm-tear'),dot=el('mm-dot');
 const nz=document.createElement('canvas');nz.className='mm-noise';nz.width=240;nz.height=136;H.appendChild(nz);const ng=nz.getContext('2d');
 const af=el('mm-after','<i class="mm-burn"></i><pre class="mm-rep"></pre><div class="mm-tap"></div>'),burn=af.querySelector('.mm-burn'),rep=af.querySelector('.mm-rep'),tap=af.querySelector('.mm-tap');
 const tr=x=>window.mdTr?mdTr(x):x,isOn=id=>{const b=document.getElementById(id);return !b||b.classList.contains('on')};
 const perfLo=()=>window.MDP&&MDP.cur==='lo';
 let tok=0,T=[],state='idle',nzRaf=0,collapsed=false;
 const BASE={'--acc':'','--accA':'','--accD':''};setInterval(()=>{if(state!=='idle')return;const cs=getComputedStyle(H);for(const k in BASE){const x=cs.getPropertyValue(k).trim();if(x)BASE[k]=x}},800);
 const later=(f,ms)=>{const k=tok;T.push(setTimeout(()=>{if(k===tok)f()},ms))};
 // ── 효과음: 엔진 소리 길(N.out)로 내보내서 쇼츠 녹화에도 담김. 엔진이 꺼져 있으면 조작음 컨텍스트로
 const eng=()=>{try{if(typeof ctx!=='undefined'&&ctx&&ctx.state!=='closed'&&N&&N.out)return {c:ctx,o:N.out}}catch(e){}try{if(typeof ua==='function'){const c=ua();if(c)return {c,o:c.destination}}}catch(e){}return null};
 let hum=null;
 const nbuf=(c,s)=>{const b=c.createBuffer(1,c.sampleRate*s|0,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
 const env=(c,g,t,a,v,r)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+r)};
 function sfx(k){const E=eng();if(!E)return;const c=E.c,o=E.o,t=c.currentTime+.01;
  if(k==='collapse'){
   // 지직 → 쿵(브라운관 꺼짐) → 고주파 휘파람이 떨어지며 사라짐
   const n=c.createBufferSource();n.buffer=nbuf(c,.3);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3200;bp.Q.value=.8;const ng=c.createGain();env(c,ng,t,.005,.35,.18);n.connect(bp).connect(ng).connect(o);n.start(t);
   const th=c.createOscillator();th.type='sine';th.frequency.setValueAtTime(140,t+.05);th.frequency.exponentialRampToValueAtTime(32,t+.5);const tg=c.createGain();env(c,tg,t+.05,.006,.9,.45);th.connect(tg).connect(o);th.start(t+.05);th.stop(t+.7);
   const wh=c.createOscillator();wh.type='triangle';wh.frequency.setValueAtTime(8200,t+.1);wh.frequency.exponentialRampToValueAtTime(2400,t+1.6);const wg=c.createGain();env(c,wg,t+.1,.02,.05,1.5);wh.connect(wg).connect(o);wh.start(t+.1);wh.stop(t+1.8);
   const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;const n2=c.createBufferSource();n2.buffer=nbuf(c,.5);const g2=c.createGain();env(c,g2,t+.05,.01,.5,.35);n2.connect(lp).connect(g2).connect(o);n2.start(t+.05)}
  else if(k==='hum'){humOff();
   // 꺼진 모니터에 남은 전원 웅웅거림 + 가끔 타닥
   const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.8);g.connect(o);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.connect(g);
   const os=[60,120,180].map((f,i)=>{const x=c.createOscillator();x.type=i?'sine':'sawtooth';x.frequency.value=f;const xg=c.createGain();xg.gain.value=[.5,.35,.2][i];x.connect(xg).connect(lp);x.start(t);return x});
   const cr=c.createBufferSource();cr.buffer=(()=>{const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<14;i++){const p0=Math.random()*d.length|0;for(let k=0;k<160&&p0+k<d.length;k++)d[p0+k]=(Math.random()*2-1)*Math.pow(1-k/160,3)*.8}return b})();cr.loop=true;const cg=c.createGain();cg.gain.value=.18;cr.connect(cg).connect(g);cr.start(t);
   hum={g,os,cr,c}}
  else if(k==='tick'){
   // 보고서 찍히는 소리 (도트 프린터처럼 짧게 탁)
   const n=c.createBufferSource();n.buffer=TB(c);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200+Math.random()*1400;bp.Q.value=2.5;const g=c.createGain();g.gain.value=.07+Math.random()*.05;n.connect(bp).connect(g).connect(o);n.start(t)}
  else if(k==='boot'){
   // 재가동: 쿵 + 고주파가 차오름 + 소자(디가우스) 웅~
   const th=c.createOscillator();th.type='sine';th.frequency.setValueAtTime(45,t);th.frequency.exponentialRampToValueAtTime(90,t+.25);const tg=c.createGain();env(c,tg,t,.01,.7,.4);th.connect(tg).connect(o);th.start(t);th.stop(t+.6);
   const wh=c.createOscillator();wh.type='sine';wh.frequency.setValueAtTime(3000,t);wh.frequency.exponentialRampToValueAtTime(8600,t+.5);const wg=c.createGain();env(c,wg,t+.02,.25,.03,.6);wh.connect(wg).connect(o);wh.start(t);wh.stop(t+1);
   const dg=c.createOscillator();dg.type='sawtooth';dg.frequency.value=60;const am=c.createGain();env(c,am,t+.08,.03,.22,.75);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;const lfo=c.createOscillator();lfo.frequency.value=9;const lg=c.createGain();lg.gain.value=.1;lfo.connect(lg).connect(am.gain);dg.connect(lp).connect(am).connect(o);dg.start(t+.08);lfo.start(t+.08);dg.stop(t+1);lfo.stop(t+1)}}
 let tbC=null,tbB=null;const TB=c=>{if(tbC!==c){tbC=c;const b=c.createBuffer(1,c.sampleRate*.012|0,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,5);tbB=b}return tbB};
 function humOff(){if(!hum)return;const h=hum;hum=null;try{const t=h.c.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setTargetAtTime(0,t,.08);setTimeout(()=>{try{h.os.forEach(x=>x.stop());h.cr.stop()}catch(e){}},600)}catch(e){}}

 const xy=()=>{const c=window.mdCoreXY||{x:innerWidth/2,y:innerHeight*.45,R:Math.min(innerWidth,innerHeight)*.25};return c};

 // ① 빌드업: p 0→1, left = 폭발까지 남은 초
 function preF(p,left){if(state!=='idle'&&state!=='pre')return;
  if(p<=0){if(state==='pre'){state='idle';pre.classList.remove('on');B.classList.remove('mm-pre-on')}return}
  state='pre';const c=xy();pre.classList.add('on');B.classList.add('mm-pre-on');
  pre.style.setProperty('--mx',c.x+'px');pre.style.setProperty('--my',c.y+'px');pre.style.setProperty('--mr',(c.R*1.35)+'px');pre.style.setProperty('--mp',(p*p).toFixed(3))}

 function noise(dur){if(perfLo())return;const t0=performance.now();nz.classList.add('on');const id=ng.createImageData(nz.width,nz.height),d=id.data;let f=0;
  (function st(t){const k=(t-t0)/dur;if(k>1||state!=='boom'){nz.classList.remove('on');return}
   if((f++&1)===0){for(let i=0;i<d.length;i+=4){const v=Math.random()<.5?0:Math.random()*255;d[i]=v;d[i+1]=v*(.85+Math.random()*.3);d[i+2]=v;d[i+3]=255}
    const y=Math.random()*nz.height|0;for(let x=0;x<nz.width;x++){const i=(y*nz.width+x)*4;d[i]=d[i+1]=d[i+2]=255}ng.putImageData(id,0,0)}
   nz.style.opacity=(.12+.5*k*k).toFixed(3);nzRaf=requestAnimationFrame(st)})(t0)}

 // ② 폭발 순간
 function go(){if(state==='boom'||state==='after')return;tok++;T.forEach(clearTimeout);T=[];state='boom';
  pre.classList.remove('on');B.classList.remove('mm-pre-on');
  const FL=isOn('vFlash'),FX=isOn('vFx')&&!RM.matches,RF=!window.MDO||MDO.redfx;
  fl.className='mm-flash '+(FL?'w':'r');void fl.offsetWidth;fl.classList.add('on');
  B.classList.add('mm-boom');if(FX&&!perfLo())B.classList.add('mm-warp');tear.classList.add('on');noise(2100);
  later(()=>B.classList.add('mm-over'),900);
  // ③ 꺼짐: body 전체를 가로줄로 접고 → 점으로
  later(collapse,2150);
  // ④ 여파
  later(()=>after(RF),2650)}

 function collapse(){sfx('collapse');B.classList.remove('mm-warp');tear.classList.remove('on');nz.classList.remove('on');
  if(RM.matches){B.style.transition='opacity .4s';B.style.opacity='0';collapsed=true;return}
  B.style.transformOrigin='50% 50%';collapsed=true;
  try{B.animate(kf([{transform:'scale(1,1)',filter:'brightness(1)'},{transform:'scale(1,.004)',filter:'brightness(2.4)',offset:.55},{transform:'scale(.0,.004)',filter:'brightness(3)'}]),{duration:420,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'})}catch(e){B.style.transform='scale(0,.004)'}
  dot.classList.remove('on');void dot.offsetWidth;dot.classList.add('on')}

 function after(RF){state='after';sfx('hum');af.classList.toggle('green',!RF);Object.entries(BASE).forEach(([k,v])=>v&&af.style.setProperty(k,v));const c=xy();
  burn.style.setProperty('--mx',c.x+'px');burn.style.setProperty('--my',c.y+'px');burn.style.setProperty('--mr',c.R+'px');
  af.classList.add('on');rep.textContent='';tap.textContent='';
  const t=new Date(),ts=t.toTimeString().slice(0,8);
  const L=['*** REACTOR PROTECTION SYSTEM FAILURE ***','',
   `  ${ts}  CORE MELTDOWN · ${tr('노심 용융')}`,
   '  CORE TEMP ........ 3,412 °C   ▲▲▲',
   '  CONTAINMENT ...... BREACHED',
   '  CONTROL RODS ..... NO RESPONSE',
   '  RADIATION ........ ∞ mSv/h','',
   '> SYSTEM HALTED_'];
  let li=0,ci=0;const k=tok;
  function ty(){if(k!==tok)return;if(li>=L.length){tap.textContent=tr('화면을 누르면 재가동')+' ▸';tap.classList.add('on');later(()=>{if(state==='after'){rep.innerHTML+='\n\n<span class="mm-b">'+tr('> B동 비상 회선 1개 응답 중…')+'</span>';sfx('tick')}},2200);later(reboot,9000);return}
   const line=L[li];ci=Math.min(line.length,ci+3);rep.textContent=L.slice(0,li).join('\n')+(li?'\n':'')+line.slice(0,ci);
   if(line.length&&(ci%6<3))sfx('tick');if(ci>=line.length){li++;ci=0;T.push(setTimeout(ty,li===1?260:90))}else T.push(setTimeout(ty,14))}
  // Print only after the soft CRT afterglow has faded entirely.
  later(ty,560);
  af.onpointerdown=()=>{if(state==='after')reboot()}}

 // 재가동: 점 → 가로줄 → 화면 (CRT 켜짐)
 function reboot(){if(state==='idle')return;if(document.body.classList.contains('lab-on')&&!window.__mdLabClosing)return;humOff();const wasAfter=state==='after'||collapsed;if(wasAfter)sfx('boot');try{if(typeof ctx!=='undefined'&&ctx&&typeof boomed!=='undefined'&&boomed&&typeof stop==='function')setTimeout(()=>{try{if(ctx&&boomed)stop()}catch(e){}},1150)}catch(e){}tok++;T.forEach(clearTimeout);T=[];cancelAnimationFrame(nzRaf);const was=state;state='idle';
  af.classList.remove('on');af.onpointerdown=null;tap.classList.remove('on');pre.classList.remove('on');tear.classList.remove('on');nz.classList.remove('on');dot.classList.remove('on');
  B.classList.remove('mm-boom','mm-warp','mm-over','mm-pre-on');
  if(collapsed){collapsed=false;B.getAnimations().forEach(a=>{try{a.cancel()}catch(e){}});B.style.transform='';B.style.filter='';
   if(RM.matches){B.style.opacity='';setTimeout(()=>B.style.transition='',450)}
   else try{const an=B.animate(kf([{transform:'scale(.6,.004)',filter:'brightness(3)'},{transform:'scale(1,.004)',filter:'brightness(2.4)',offset:.35},{transform:'scale(1,1)',filter:'brightness(1)'}]),{duration:480,easing:'cubic-bezier(.2,.8,.3,1)'});const fin=()=>{try{repaint()}catch(e){}};an.finished.then(fin,fin);setTimeout(fin,900)}catch(e){repaint()}}}

 return {pre:preF,go,reset:reboot,get state(){return state}}})();
